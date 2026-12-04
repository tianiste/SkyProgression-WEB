// Builds the curated SkyBlock dataset in src/data/skyblock from a folder of raw downloads.
// Usage: node scripts/import-skyblock.mjs <raw folder>
//
// The raw folder holds (see src/data/skyblock/README.md for URLs and how to fetch them):
//   hypixel/items.json, hypixel/bazaar.json      Hypixel API resources (official, no key)
//   neu-repo/                                     a checkout of NotEnoughUpdates-REPO (MIT, Moulberry)
//   wiki/pages/*.json, wiki/guides/*.json         cached Official Hypixel SkyBlock Wiki pages (wikitext + revision)
// Trust order: Hypixel first (pieces, stats, rarity, stars, gem slots, requirements), then NEU (in-game tooltip
// text for set bonuses and enchanted books, reforge tables, recipes), then the wiki (set grouping, obtaining
// methods, use). Values no source gives are left out; nothing is guessed. Hand-written, cited advice lives in
// scripts/skyblock/use-cases.curated.json and is copied into use-cases.json after its ids are checked.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const [raw] = process.argv.slice(2);
if (!raw || !fs.existsSync(path.join(raw, "hypixel/items.json"))) {
  console.error("Usage: node scripts/import-skyblock.mjs <raw folder>");
  process.exit(1);
}
const root = path.resolve(import.meta.dirname, "..");
const outDir = path.join(root, "src/data/skyblock");
fs.mkdirSync(outDir, { recursive: true });
const readJson = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const strip = (s) => s.replace(/§./g, "").trim();
const neuDir = path.join(raw, "neu-repo");
const neuItem = (id) => {
  const f = path.join(neuDir, "items", `${id}.json`);
  return fs.existsSync(f) ? readJson(f) : null;
};
let neuCommit = null;
try {
  neuCommit = execFileSync("git", ["-C", neuDir, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
} catch {}

const hypixel = readJson(path.join(raw, "hypixel/items.json"));
const bazaar = readJson(path.join(raw, "hypixel/bazaar.json"));
const items = new Map(hypixel.items.map((i) => [i.id, i]));
const SLOTS = ["HELMET", "CHESTPLATE", "LEGGINGS", "BOOTS"];
const armor = hypixel.items.filter((i) => SLOTS.includes(i.category));
const WIKI = "https://hypixelskyblock.minecraft.wiki/w/";
const wikiUrl = (t) => WIKI + encodeURIComponent(t.replaceAll(" ", "_")).replaceAll("%2F", "/");
const fetchedOn = (p) => (p.fetched ?? "").slice(0, 10);

// ---------- wiki pages ----------
const wikiPages = [];
for (const dir of ["pages", "guides", "tutorials"]) {
  const d = path.join(raw, "wiki", dir);
  if (!fs.existsSync(d)) continue;
  for (const f of fs.readdirSync(d)) wikiPages.push({ dir, ...readJson(path.join(d, f)) });
}
const wikiByTitle = new Map(wikiPages.filter((p) => !p.missing).flatMap((p) => [[p.requested, p], [p.title, p]])); // requested name or redirect target
const sectionOf = (w, re) => {
  const heads = [...w.matchAll(/^(==+)\s*(.+?)\s*==+\s*$/gm)];
  const i = heads.findIndex((h) => re.test(h[2]));
  if (i < 0) return null;
  const lvl = heads[i][1].length;
  const next = heads.slice(i + 1).find((h) => h[1].length <= lvl);
  return w.slice(heads[i].index + heads[i][0].length, next ? next.index : w.length);
};
// Set pages: infobox item ids per tab (helmet_id, helmet_id2, ...), museum category, obtaining sub-headings.
// Obtaining sub-headings that split a recipe by piece or list totals rather than name a way to get the set.
const NOT_A_METHOD = /^(Helmets?|Chestplates?|Leggings|Boots|Cumulative Materials|Total|Materials|Raw Materials|Equipment)$/i;
const wikiSets = [];
const armorByName = new Map();
for (const i of armor) armorByName.set(i.name, [...(armorByName.get(i.name) ?? []), i.id]);
for (const [k, v] of armorByName) if (v.length > 1) armorByName.delete(k);
for (const p of wikiPages) {
  if (p.dir !== "pages" || p.missing || !p.wikitext) continue;
  if (/^(Armor|Helmets|Chestplates|Leggings|Boots|Exotics|Secret Armor Sets)$|^Armor\//.test(p.title)) continue; // overview pages
  const w = p.wikitext;
  const tabs = new Map();
  for (const m of w.matchAll(/^\|\s*(helmet|chestplate|leggings|boots)_id(\d*)\s*=\s*([A-Za-z0-9_]+)\s*$/gm)) {
    const n = m[2] || "1";
    if (!tabs.has(n)) tabs.set(n, []);
    tabs.get(n).push(m[3].toUpperCase());
  }
  // Pages without item ids: match the piece names the page lists (SetInfo pieces, infobox slot icons) to Hypixel names.
  if (!tabs.size) {
    const names = [...w.matchAll(/^\s*\|\s*name\s*=\s*(.+?)\s*$/gm), ...w.matchAll(/\{\{Slot\|([^}|]+)/g)].map((m) => m[1].trim());
    const ids = [...new Set(names.flatMap((nm) => armorByName.get(nm) ?? []))];
    if (ids.length >= 2) tabs.set("1", ids);
  }
  if (!tabs.size) continue;
  const param = (k) => w.match(new RegExp(`^\\|\\s*${k}\\s*=\\s*(.*?)\\s*$`, "m"))?.[1] ?? null;
  const obtaining = sectionOf(w, /^Obtaining$/);
  const methods = obtaining ? [...obtaining.matchAll(/^===+\s*(.+?)\s*===+\s*$/gm)].map((m) => m[1]).filter((h) => !NOT_A_METHOD.test(h)) : [];
  const bonusNames = [...w.matchAll(/^\|\s*(?:full_set_bonus_name|tiered_bonus_name|piece_bonus_name)\s*=\s*(.+?)\s*$/gm)].map((m) => m[1]);
  for (const [n, ids] of tabs) {
    wikiSets.push({
      title: p.title,
      tab: n === "1" ? null : param(`tab${n}`),
      ids: ids.filter((id) => items.has(id)),
      unknownIds: ids.filter((id) => !items.has(id)),
      museumCategory: param("museum_category")?.toLowerCase() ?? null,
      categories: p.categories.map((c) => c.replace(/^Category:/, "")),
      obtaining: methods,
      bonusNames,
      revid: p.revid,
      timestamp: p.timestamp,
      fetched: fetchedOn(p),
    });
  }
}

// ---------- set grouping ----------
// 1) Hypixel museum armor sets (official keys), 2) wiki infobox ids, 3) same id with the slot suffix stripped.
const groups = new Map();
const owner = new Map(); // first group of each piece; a piece may sit in several sets (Monster Hunter / Monster Raider)
const addGroup = (key, ids, from) => {
  let g = groups.get(key);
  if (!g) groups.set(key, (g = { key, ids: [], from: new Set(), wiki: null }));
  for (const id of ids) {
    if (!g.ids.includes(id)) g.ids.push(id);
    if (!owner.has(id)) owner.set(id, key);
  }
  g.from.add(from);
  return g;
};
for (const i of armor) {
  for (const k of Object.keys(i.museum_data?.armor_set_donation_xp ?? {})) addGroup(k, [i.id], "hypixel-museum").museumKey = true;
}
// Museum sets also list pieces of other sets (Monster Raider uses Tarantula Boots, which the museum files only under
// Monster Raider): a wiki page joins the existing group that matches it best, or starts a new one.
const baseOf = (id) => id.replace(/_(HELMET|CHESTPLATE|LEGGINGS|BOOTS)(_\d+)?$/, "$2");
for (const ws of wikiSets) {
  if (!ws.ids.length) continue;
  const overlap = (g) => g.ids.filter((id) => ws.ids.includes(id)).length;
  const fits = [...groups.values()].filter((g) => overlap(g) && (g.ids.every((id) => ws.ids.includes(id)) || ws.ids.every((id) => g.ids.includes(id))));
  const best = fits.sort((a, b) => overlap(b) - overlap(a) || Math.abs(a.ids.length - ws.ids.length) - Math.abs(b.ids.length - ws.ids.length))[0];
  let key = best?.key ?? null;
  if (!key) {
    const bases = [...new Set(ws.ids.map(baseOf))];
    key = bases.length === 1 ? bases[0] : ws.title.toUpperCase().replace(/[^A-Z0-9]+/g, "_").replace(/^_|_$/g, "");
  }
  const g = addGroup(key, ws.ids, "wiki-infobox");
  if (!g.wiki) g.wiki = ws;
}
const leftovers = new Map();
for (const i of armor) {
  if (owner.has(i.id)) continue;
  const b = baseOf(i.id);
  if (b === i.id) continue;
  if (!leftovers.has(b)) leftovers.set(b, []);
  leftovers.get(b).push(i.id);
}
for (const [b, ids] of leftovers) if (ids.length >= 2) addGroup(b, ids, "id-pattern");
// A group holding several tiers (Fervor, Hot Fervor, ...; Perfect tiers I-XI) has more than one piece per slot:
// split it by id stem so each tier is its own set.
for (const g of [...groups.values()]) {
  const slots = g.ids.map((id) => items.get(id).category);
  if (new Set(slots).size === slots.length) continue;
  const parts = new Map();
  for (const id of g.ids) parts.set(baseOf(id), [...(parts.get(baseOf(id)) ?? []), id]);
  for (const [b, ids] of parts) {
    const ss = ids.map((id) => items.get(id).category);
    if (b === g.key || ids.length < 2 || new Set(ss).size !== ss.length || parts.size < 2) continue;
    const key = groups.has(b) ? `${b}_SET` : b;
    g.ids = g.ids.filter((id) => !ids.includes(id));
    for (const id of ids) owner.delete(id);
    const n = addGroup(key, ids, "split-by-tier");
    for (const fr of g.from) n.from.add(fr);
    n.splitFrom = g.key;
    n.wikiPage = g.wiki;
  }
}
// Two keys for the same pieces (the museum files Blaze Armor under BLAZE and CRIMSON_HUNTER; the Perfect tier split
// recreates PERFECT_TIER_12): keep one set, preferring a museum key and a wiki page, and record the other as an alias.
for (const g of [...groups.values()]) {
  if (!groups.has(g.key) || !g.ids.length) continue;
  const same = [...groups.values()].filter((o) => o !== g && o.ids.length === g.ids.length && o.ids.every((id) => g.ids.includes(id)));
  for (const o of same) {
    const score = (x) => (x.museumKey ? 2 : 0) + (x.wiki ? 1 : 0);
    const [keep, drop] = score(o) > score(g) ? [o, g] : [g, o];
    keep.wiki ??= drop.wiki;
    keep.wikiPage ??= drop.wikiPage;
    for (const fr of drop.from) keep.from.add(fr);
    keep.aliases = [...(keep.aliases ?? []), drop.key];
    groups.delete(drop.key);
    if (drop === g) break;
  }
}

// ---------- per-piece data ----------
const texMap = fs.existsSync(path.join(root, "public/armor/map.json")) ? readJson(path.join(root, "public/armor/map.json")) : {};
const iconItems = readJson(path.join(root, "src/data/icons.generated.json")).items ?? {};
// Stat keys in Hypixel's spelling (NEU's reforge tables write crit_chance, speed, trophy_chance, ...).
const STAT_ALIAS = { CRIT_CHANCE: "CRITICAL_CHANCE", CRIT_DAMAGE: "CRITICAL_DAMAGE", SPEED: "WALK_SPEED", TROPHY_CHANCE: "TROPHY_FISH_CHANCE", ABILITY_DAMAGE: "ABILITY_DAMAGE_PERCENT" };
const upper = (o) => o && Object.fromEntries(Object.entries(o).map(([k, v]) => [STAT_ALIAS[k.toUpperCase()] ?? k.toUpperCase(), v]));
const cost = (c) =>
  c.type === "ESSENCE" ? `essence:${c.essence_type}:${c.amount}`
  : c.type === "COINS" ? `coins:${c.coins}`
  : c.type === "ITEM" ? `${c.item_id}:${c.amount ?? 1}`
  : JSON.stringify(c);
// Headers are gold when active and dark grey when not (Kuudra's Tiered Bonus); the text may span paragraphs and ends
// at the next header or the tooltip footer (reforge note, requirements, rarity line).
const BONUS_HEAD = /^§[0-9a-f](Full Set Bonus|Tiered Bonus|Piece Bonus|2-Piece Set Bonus|Extra Bonus|Ability):\s*(.*)$/;
const LORE_END = (raw, s) => BONUS_HEAD.test(raw) || /^§[0-9a-f]§l/.test(raw) || /This item can be reforged|^❣|Requires |^Soulbound|^Gear Score|^Cannot be/.test(s);
const loreBonuses = (lore) => {
  const out = [];
  for (let i = 0; i < lore.length; i++) {
    const m = lore[i].match(BONUS_HEAD);
    if (!m) continue;
    const head = strip(m[2]);
    const count = head.match(/\((\d+)\/(\d+)\)\s*$/);
    const name = head.replace(/\s*\(\d+\/\d+\)\s*$/, "").replace(/\s+(RIGHT|LEFT) CLICK.*$/, "").replace(/\s+SNEAK.*$/, "").trim();
    const text = [];
    for (let j = i + 1; j < lore.length && !LORE_END(lore[j], strip(lore[j])); j++) text.push(strip(lore[j]));
    out.push({ kind: m[1], name, ...(count ? { pieces: +count[2] } : {}), text: text.join(" ").replace(/\s+/g, " ").trim() });
  }
  return out;
};
// Stat names as the tooltip writes them, for pulling numbers out of bonus text.
const STAT_WORDS = {
  "Health": "HEALTH", "Defense": "DEFENSE", "Strength": "STRENGTH", "Intelligence": "INTELLIGENCE",
  "Crit Damage": "CRITICAL_DAMAGE", "Crit Chance": "CRITICAL_CHANCE", "Speed": "WALK_SPEED", "Ferocity": "FEROCITY",
  "Magic Find": "MAGIC_FIND", "True Defense": "TRUE_DEFENSE", "Health Regen": "HEALTH_REGEN", "Vitality": "VITALITY",
  "Mending": "MENDING", "Attack Speed": "ATTACK_SPEED", "Bonus Attack Speed": "ATTACK_SPEED", "Ability Damage": "ABILITY_DAMAGE_PERCENT",
  "Mining Speed": "MINING_SPEED", "Mining Fortune": "MINING_FORTUNE", "Gemstone Fortune": "GEMSTONE_FORTUNE",
  "Ore Fortune": "ORE_FORTUNE", "Block Fortune": "BLOCK_FORTUNE", "Pristine": "PRISTINE", "Mining Spread": "MINING_SPREAD",
  "Heat Resistance": "HEAT_RESISTANCE", "Cold Resistance": "COLD_RESISTANCE", "Farming Fortune": "FARMING_FORTUNE",
  "Foraging Fortune": "FORAGING_FORTUNE", "Sweep": "SWEEP", "Fishing Speed": "FISHING_SPEED",
  "Sea Creature Chance": "SEA_CREATURE_CHANCE", "Treasure Chance": "TREASURE_CHANCE", "Trophy Fish Chance": "TROPHY_FISH_CHANCE",
  "Double Hook Chance": "DOUBLE_HOOK_CHANCE", "Bonus Pest Chance": "BONUS_PEST_CHANCE", "Pet Luck": "PET_LUCK",
  "Combat Wisdom": "COMBAT_WISDOM", "Mining Wisdom": "MINING_WISDOM", "Farming Wisdom": "FARMING_WISDOM",
  "Fishing Wisdom": "FISHING_WISDOM", "Foraging Wisdom": "FORAGING_WISDOM", "Fear": "FEAR", "Damage": "DAMAGE",
};
const statWordRe = new RegExp(
  `([+-]\\d[\\d,]*(?:\\.\\d+)?)(%?)\\s*(?:[^\\sA-Za-z0-9.,()]+\\s*)?(${Object.keys(STAT_WORDS).sort((a, b) => b.length - a.length).join("|")})\\b`,
  "g",
);
const parseNumbers = (text) =>
  [...text.matchAll(statWordRe)].filter((m) => +m[1].replaceAll(",", "") !== 0).map((m) => ({ stat: STAT_WORDS[m[3]], value: +m[1].replaceAll(",", ""), ...(m[2] ? { percent: true } : {}) }));
const recipeOf = (n) => {
  const out = [];
  const grid = (r) => {
    const c = {};
    for (const [k, v] of Object.entries(r)) {
      if (!/^[A-C][1-3]$/.test(k) || !v) continue;
      const [id, amt] = v.split(":");
      c[id] = (c[id] ?? 0) + +(amt ?? 1);
    }
    return c;
  };
  if (n?.recipe) out.push({ method: "craft", inputs: grid(n.recipe) });
  for (const r of n?.recipes ?? []) {
    if (r.type === "crafting") out.push({ method: "craft", inputs: grid(r) });
    else if (r.type === "forge")
      out.push({ method: "forge", inputs: Object.fromEntries((r.inputs ?? []).map((s) => [s.split(":")[0], +(s.split(":")[1] ?? 1)])), ...(r.duration ? { seconds: r.duration } : {}) });
    else if (r.type === "npc_shop")
      out.push({ method: "npc", cost: Object.fromEntries((r.cost ?? []).map((s) => [s.split(":")[0], +(s.split(":")[1] ?? 1)])) });
    else if (r.type === "trade") out.push({ method: "trade", cost: r.cost });
    else out.push({ method: r.type });
  }
  const seen = new Set();
  return out.filter((r) => !seen.has(JSON.stringify(r)) && seen.add(JSON.stringify(r)));
};
// Stars as {essence, amounts, extra: {star: [other costs]}} when every star costs one kind of essence, else raw steps.
const compactStars = (uc) => {
  if (!uc) return null;
  const types = new Set(uc.map((s) => s.filter((c) => c.type === "ESSENCE").map((c) => c.essence_type).join()));
  if (types.size !== 1 || [...types][0].includes(",") || ![...types][0]) return { steps: uc.map((s) => s.map(cost)) };
  const extra = {};
  uc.forEach((s, k) => {
    const o = s.filter((c) => c.type !== "ESSENCE").map(cost);
    if (o.length) extra[k + 1] = o;
  });
  return { essence: [...types][0], amounts: uc.map((s) => s.find((c) => c.type === "ESSENCE").amount), ...(Object.keys(extra).length ? { extra } : {}) };
};
const req = (r) => [r.type, ...Object.entries(r).filter(([k]) => k !== "type").map(([, v]) => (typeof v === "object" ? JSON.stringify(v) : v))].join(":");
const essenceCosts = readJson(path.join(neuDir, "constants/essencecosts.json"));
let starChecks = 0, starMismatch = [];
const neuWiki = (n) => (n?.infoType === "WIKI_URL" ? n.info?.find((u) => u.includes("hypixelskyblock.minecraft.wiki")) ?? null : null);
const piece = (id) => {
  const i = items.get(id);
  const n = neuItem(id);
  const stars = compactStars(i.upgrade_costs);
  if (stars && essenceCosts[id]) {
    starChecks++;
    const e = essenceCosts[id];
    const neuAmounts = Object.keys(e).filter((k) => /^\d+$/.test(k)).sort((a, b) => a - b).map((k) => e[k]);
    const ours = i.upgrade_costs.map((s) => s.find((c) => c.type === "ESSENCE")?.amount);
    if (JSON.stringify(neuAmounts) !== JSON.stringify(ours.slice(0, neuAmounts.length))) starMismatch.push(id);
  }
  return {
    id,
    name: i.name,
    slot: i.category,
    rarity: i.tier ?? null,
    stats: upper(i.stats) ?? {},
    ...(i.tiered_stats ? { tieredStats: upper(i.tiered_stats) } : {}),
    ...(i.dungeon_item ? { dungeon: true } : {}),
    ...(i.requirements ? { requirements: i.requirements.map(req) } : {}),
    ...(i.catacombs_requirements ? { catacombsRequirements: i.catacombs_requirements.map(req) } : {}),
    ...(stars ? { stars } : {}),
    ...(i.dungeon_item_conversion_cost ? { dungeonize: cost({ type: "ESSENCE", ...i.dungeon_item_conversion_cost }) } : {}),
    ...(i.prestige ? { prestige: { to: i.prestige.item_id, costs: i.prestige.costs.map(cost) } } : {}),
    ...(i.gemstone_slots ? { gemSlots: i.gemstone_slots.map((s) => ({ type: s.slot_type, ...(s.costs?.length ? { unlock: s.costs.map(cost) } : {}) })) } : {}),
    ...(i.soulbound ? { soulbound: i.soulbound } : {}),
    obtain: recipeOf(n),
    bonuses: n ? loreBonuses(n.lore) : null,
    ...(n ? {} : { notInNeu: true }),
    ...(neuWiki(n) ? { _wiki: neuWiki(n) } : {}),
    ...(texMap[id] ? {} : { noTexture: true }),
    ...(iconItems[id] ? {} : { noIcon: true }),
  };
};

// ---------- use ----------
const USE_BY_MUSEUM = { dungeoneering: "dungeons", mining: "mining", farming: "farming", fishing: "fishing", foraging: "foraging", combat: "combat" };
const USE_BY_REQ = { SLAYER: "slayer", DUNGEON_TIER: "dungeons", DUNGEON_SKILL: "dungeons", DUNGEON_BOSS_COLLECTION: "dungeons", KUUDRA_COMPLETION: "kuudra", TROPHY_FISHING: "fishing", HEART_OF_THE_MOUNTAIN: "mining", GARDEN_LEVEL: "farming" };
const USE_BY_WIKI_CAT = { Dungeons: "dungeons", Catacombs: "dungeons", Slayer: "slayer", Kuudra: "kuudra", Fishing: "fishing", Mining: "mining", Farming: "farming", Foraging: "foraging", "Crimson Isle": "crimson-isle", "The Rift": "rift", Events: "event" };
const STAT_FOCUS = [
  ["mining", ["MINING_SPEED", "MINING_FORTUNE", "PRISTINE", "GEMSTONE_FORTUNE", "ORE_FORTUNE", "BLOCK_FORTUNE", "HEAT_RESISTANCE", "COLD_RESISTANCE"]],
  ["farming", ["FARMING_FORTUNE", "BONUS_PEST_CHANCE"]],
  ["fishing", ["SEA_CREATURE_CHANCE", "FISHING_SPEED", "TREASURE_CHANCE", "TROPHY_FISH_CHANCE", "DOUBLE_HOOK_CHANCE"]],
  ["foraging", ["FORAGING_FORTUNE", "SWEEP"]],
  ["rift", ["RIFT_TIME", "RIFT_INTELLIGENCE", "RIFT_HEALTH", "RIFT_DAMAGE", "RIFT_WALK_SPEED", "RIFT_MANA_REGEN"]],
  ["combat", ["STRENGTH", "CRITICAL_DAMAGE", "CRITICAL_CHANCE", "FEROCITY", "ATTACK_SPEED", "ABILITY_DAMAGE_PERCENT"]],
];

// ---------- build sets ----------
const pretty = (key) => key.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
const SLOT_WORD = /\s+(Helmet|Hat|Hood|Mask|Crown|Cap|Head|Chestplate|Tunic|Robes|Jacket|Vest|Leggings|Trousers|Pants|Boots|Shoes|Galoshes|Slippers|Sandals)$/;
const setName = (g, ps) => {
  // STARRED_* ids are the Fragged/starred dungeon variants; Hypixel gives them the same names as the base pieces.
  if (g.key.startsWith("STARRED_")) return `${setName({ ...g, key: g.key.slice(8), wiki: null }, ps)} (starred variant)`;
  if (g.wiki) return g.wiki.tab ? `${g.wiki.tab} ${g.wiki.title}` : g.wiki.title;
  const stems = [...new Set(ps.map((p) => p.name.replace(SLOT_WORD, "")))];
  if (stems.length === 1 && stems[0] !== ps[0].name) return `${stems[0]} Armor`;
  const mid = [...new Set(ps.map((p) => p.name.replace(/(Helmet|Chestplate|Leggings|Boots)/, "Armor")))];
  return mid.length === 1 && mid[0] !== ps[0].name ? mid[0] : pretty(g.key);
};
const order = (a, b) => SLOTS.indexOf(a.slot) - SLOTS.indexOf(b.slot) || a.id.localeCompare(b.id);
const sets = [];
for (const g of groups.values()) {
  const ps = g.ids.map(piece).sort(order);
  if (ps.length < 2) continue; // one-piece "sets" (Party Top Hat) are listed with the single pieces
  const first = {};
  for (const p of ps) first[p.slot] ??= p;
  const full = {};
  for (const p of Object.values(first)) for (const [k, v] of Object.entries(p.stats)) full[k] = Math.round(((full[k] ?? 0) + v) * 100) / 100;
  const bonuses = [];
  const seen = new Set();
  for (const p of ps) {
    for (const b of p.bonuses ?? []) {
      const k = b.kind + b.name + b.text;
      if (seen.has(k)) continue;
      seen.add(k);
      const bp = bonuses.find((x) => x.kind === b.kind && x.name === b.name);
      if (bp) { (bp.variants ??= []).push(b.text); continue; }
      bonuses.push({ ...b, pieceIds: ps.filter((q) => q.bonuses?.some((x) => x.kind === b.kind && x.name === b.name)).map((q) => q.id), statMentions: parseNumbers(b.text) });
    }
  }
  const uses = new Set();
  const usesFrom = new Set();
  for (const p of ps) {
    const mc = items.get(p.id).museum_data?.category?.toLowerCase();
    if (mc && USE_BY_MUSEUM[mc]) { uses.add(USE_BY_MUSEUM[mc]); usesFrom.add("hypixel-museum-category"); }
    if (p.dungeon) { uses.add("dungeons"); usesFrom.add("hypixel-dungeon-item"); }
    for (const r of p.requirements ?? []) if (USE_BY_REQ[r.type]) { uses.add(USE_BY_REQ[r.type]); usesFrom.add("hypixel-requirement"); }
  }
  if (g.wiki) {
    if (g.wiki.museumCategory && USE_BY_MUSEUM[g.wiki.museumCategory]) { uses.add(USE_BY_MUSEUM[g.wiki.museumCategory]); usesFrom.add("wiki-museum-category"); }
    for (const c of g.wiki.categories) if (USE_BY_WIKI_CAT[c]) { uses.add(USE_BY_WIKI_CAT[c]); usesFrom.add("wiki-category"); }
  }
  const statFocus = STAT_FOCUS.filter(([, ks]) => ks.some((k) => k in full)).map(([u]) => u);
  const essence = [...new Set(ps.map((p) => p.stars?.essence).filter(Boolean))];
  const rarities = [...new Set(ps.map((p) => p.rarity).filter(Boolean))];
  const variantOf = (() => {
    if (g.key.startsWith("STARRED_") && groups.has(g.key.slice(8))) return g.key.slice(8);
    if (g.wiki?.tab) {
      const base = [...groups.values()].find((o) => o.wiki?.title === g.wiki.title && !o.wiki.tab);
      return base?.key ?? null;
    }
    return null;
  })();
  const prestigeFrom = [...groups.values()].find((o) => o !== g && o.ids.some((id) => items.get(id).prestige && g.ids.includes(items.get(id).prestige.item_id)))?.key ?? null;
  sets.push({
    id: g.key,
    name: setName(g, ps),
    rarity: rarities.length === 1 ? rarities[0] : rarities,
    uses: [...uses].sort(),
    usesFrom: [...usesFrom].sort(),
    statFocus,
    pieceCount: ps.length,
    ...(Object.keys(first).length !== ps.length ? { extraPieces: true } : {}),
    pieces: ps.map(({ bonuses: _b, _wiki: _w, ...p }) => p),
    fullSetStats: full,
    bonuses,
    ...(g.wiki?.bonusNames?.length && !bonuses.length ? { wikiBonusNames: g.wiki.bonusNames } : {}),
    starEssence: essence,
    dungeon: ps.some((p) => p.dungeon),
    obtain: [...new Set(ps.flatMap((p) => p.obtain.map((o) => o.method)))],
    ...(g.wiki?.obtaining.length ? { wikiObtaining: g.wiki.obtaining } : {}),
    ...(variantOf ? { variantOf } : g.splitFrom && groups.get(g.splitFrom)?.ids.length ? { variantOf: g.splitFrom } : {}),
    ...(prestigeFrom ? { prestigeFrom } : {}),
    ...(g.aliases ? { aliases: g.aliases } : {}),
    grouping: [...g.from].sort(),
    sources: {
      ...((g.wiki ?? g.wikiPage) ? { wiki: wikiUrl((g.wiki ?? g.wikiPage).title), wikiRevision: (g.wiki ?? g.wikiPage).revid, wikiAccessed: (g.wiki ?? g.wikiPage).fetched }
        : ps.find((p) => p._wiki) ? { wiki: ps.find((p) => p._wiki)._wiki, wikiFrom: "neu-item-link" } : {}),
    },
  });
}
sets.sort((a, b) => a.name.localeCompare(b.name));
// Tiers and starred copies with no use of their own (Hot Fervor, Perfect I-XI) take their base set's use.
for (const s of sets) {
  const base = s.variantOf && sets.find((o) => o.id === s.variantOf);
  if (!s.uses.length && base?.uses.length) Object.assign(s, { uses: base.uses, usesFrom: ["variant-of"] });
}
// Short display names: "Necron's Armor" -> "Necron", "Armor of Divan" -> "Divan", "Perfect Armor - Tier IX" -> "Perfect 9".
// `name` keeps the official name (for search and the tooltip). Hypixel names a few distinct sets identically; those
// get a fixed qualifier here, and the import fails if two sets still share a short name.
const SHORT_FIXED = {
  SALMON: "Salmon (old)", // the epic set with no way to get it; SALMON_NEW is the craftable one
  GENERALS_ARMOR_OF_THE_RESISTANCE: "Rising Sun (General's)", // second Rising Sun set, named after its GENERALS_ id
};
const NUMERAL = { I: 1, V: 5, X: 10 };
const roman = (r) => [...r].reduce((n, c, i) => n + (NUMERAL[c] < (NUMERAL[r[i + 1]] ?? 0) ? -NUMERAL[c] : NUMERAL[c]), 0);
const shortName = (s) => {
  if (SHORT_FIXED[s.id]) return SHORT_FIXED[s.id];
  const tier = /^Perfect Armor - Tier ([IVX]+)$/.exec(s.name);
  if (tier) return `Perfect ${roman(tier[1])}`;
  const n = s.name.replace(/\s*\(starred variant\)$/, "").replace(/^Armor of (the )?/, "").replace(/\s+(Armor|Set)$/, "").replace(/'s$/, "");
  return s.id.startsWith("STARRED_") ? `Starred ${n}` : n;
};
for (const [i, s] of sets.entries()) {
  const { id, name, ...rest } = s;
  sets[i] = { id, name: name.replace(/\s*\(starred variant\)$/, ""), short: shortName(s), ...rest };
}
const clash = sets.filter((s) => sets.some((o) => o !== s && o.short.toLowerCase() === s.short.toLowerCase()));
if (clash.length) throw new Error(`Sets share a short name: ${clash.map((s) => `${s.id}=${s.short}`).join(", ")}`);
sets.sort((a, b) => a.short.localeCompare(b.short, "en", { numeric: true }));
const inSets = new Set(sets.flatMap((s) => s.pieces.map((p) => p.id)));
const singles = armor.filter((i) => !inSets.has(i.id)).map((i) => {
  const p = piece(i.id);
  const { bonuses, _wiki, ...rest } = p;
  return { ...rest, ...(bonuses?.length ? { bonuses: bonuses.map((b) => ({ ...b, statMentions: parseNumbers(b.text) })) } : {}) };
}).sort((a, b) => a.name.localeCompare(b.name));

// ---------- enchantments ----------
const ench = readJson(path.join(neuDir, "constants/enchants.json"));
const ROMAN = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8, IX: 9, X: 10 };
const romanRange = (s) => {
  const [a, b] = s.split("-").map((x) => ROMAN[x.trim()]);
  if (!a) return null;
  return Array.from({ length: (b ?? a) - a + 1 }, (_, k) => a + k);
};
const armorEnchants = new Map();
for (const slot of SLOTS) for (const e of ench.enchants[slot] ?? []) {
  const id = e.toLowerCase();
  if (!armorEnchants.has(id)) armorEnchants.set(id, []);
  armorEnchants.get(id).push(slot);
}
// NEU's per-slot lists miss a few armor enchantments that the book tooltips do list ("Applied To: Armor").
for (const f of fs.readdirSync(path.join(neuDir, "items")).filter((f) => f.endsWith(";1.json"))) {
  const n = readJson(path.join(neuDir, "items", f));
  const L = n.lore.map(strip);
  const at = L.indexOf("Applied To:");
  if (at < 0) continue;
  const targets = [];
  for (let j = at + 1; j < L.length && L[j]; j++) targets.push(L[j].replace(/^-\s*/, "").toUpperCase());
  const slots = targets.includes("ARMOR") ? SLOTS : SLOTS.filter((s) => targets.includes(s));
  const id = f.replace(";1.json", "").toLowerCase();
  if (!slots.length || armorEnchants.has(id)) continue;
  armorEnchants.set(id, slots);
}
const bazaarIds = new Set(Object.keys(bazaar.products ?? {}));
const enchants = [];
for (const [id, slots] of armorEnchants) {
  const levels = [];
  for (let n = 1; n <= 10; n++) {
    const it = neuItem(`${id.toUpperCase()};${n}`);
    if (it) levels.push([n, it]);
  }
  const top = levels.at(-1)?.[1];
  const lore = top?.lore ?? [];
  const nameLine = strip(lore.find((l) => /^§[9d]/.test(l) && /\b[IVX]+$/.test(strip(l))) ?? "");
  const sources = [];
  const si = lore.findIndex((l) => strip(l) === "Sources:");
  if (si >= 0) for (let j = si + 1; j < lore.length && strip(lore[j]); j++) {
    const m = strip(lore[j]).match(/^-\s*(.+?)(?:\s*\(([IVX\-, ]+)\))?$/);
    if (m) sources.push({ from: m[1], levels: m[2] ? m[2].split(",").flatMap((r) => romanRange(r) ?? []) : null });
  }
  const reqI = lore.findIndex((l) => strip(l) === "Requirements:");
  const requirements = [];
  if (reqI >= 0) for (let j = reqI + 1; j < lore.length && strip(lore[j]); j++) requirements.push(strip(lore[j]).replace(/^-\s*/, ""));
  const effect = (it) => {
    const L = it.lore.map(strip);
    const start = L.findIndex((l) => /\b[IVX]+$/.test(l) && l !== "");
    const out = [];
    for (let j = start + 1; j < L.length && L[j]; j++) out.push(L[j]);
    return out.join(" ");
  };
  const conflicts = [...new Set(ench.enchant_pools.filter((p) => p.map((x) => x.toLowerCase()).includes(id)).flat().map((x) => x.toLowerCase()).filter((x) => x !== id && armorEnchants.has(x)))];
  const bz = levels.map(([n]) => n).filter((n) => bazaarIds.has(`ENCHANTMENT_${id.toUpperCase()}_${n}`));
  enchants.push({
    id,
    name: nameLine.replace(/\s+[IVX]+$/, "") || pretty(id),
    ultimate: id.startsWith("ultimate_"),
    slots: SLOTS.every((s) => slots.includes(s)) ? ["ARMOR"] : slots,
    maxLevel: levels.at(-1)?.[0] ?? null,
    tableMaxLevel: ench.max_xp_table_levels?.[id] ?? null,
    conflicts,
    levels: levels.map(([n, it]) => ({ level: n, effect: effect(it), rarity: strip(it.lore.at(-1) ?? "") || null, ...(bz.includes(n) ? { bazaar: true } : {}) })),
    obtain: sources,
    requirements,
    wiki: top?.infoType === "WIKI_URL" ? top.info?.[0] ?? null : null,
  });
}
enchants.sort((a, b) => a.ultimate - b.ultimate || a.name.localeCompare(b.name));

// ---------- reforges ----------
const RARITIES = ["COMMON", "UNCOMMON", "RARE", "EPIC", "LEGENDARY", "MYTHIC", "DIVINE", "SPECIAL", "VERY_SPECIAL"];
const armorIds = new Set(armor.map((i) => i.id));
const reforges = [];
const fromTable = (r, kind) => {
  const t = r.itemTypes;
  let appliesTo = null;
  if (typeof t === "string") {
    const types = t.split("/");
    if (types.includes("ARMOR")) appliesTo = ["ARMOR"];
    else if (types.some((x) => SLOTS.includes(x))) appliesTo = types.filter((x) => SLOTS.includes(x));
  } else if (t?.internalName?.some((id) => armorIds.has(id))) appliesTo = t.internalName.filter((id) => armorIds.has(id));
  if (!appliesTo) return;
  const stats = {};
  for (const rar of RARITIES) if (r.reforgeStats?.[rar]) stats[rar] = upper(r.reforgeStats[rar]);
  const stone = r.internalName ?? null;
  reforges.push({
    name: r.reforgeName,
    kind,
    appliesTo,
    ...(stone ? { stone, stoneName: items.get(stone)?.name ?? strip(neuItem(stone)?.displayname ?? "") ?? null } : {}),
    rarities: r.requiredRarities ?? null,
    stats,
    ...(r.reforgeAbility ? { ability: typeof r.reforgeAbility === "string" ? strip(r.reforgeAbility) : Object.fromEntries(Object.entries(r.reforgeAbility).map(([k, v]) => [k, strip(v)])) } : {}),
    ...(r.reforgeCosts ? { applyCost: r.reforgeCosts } : {}),
  });
};
for (const r of Object.values(readJson(path.join(neuDir, "constants/reforges.json")))) fromTable(r, "basic");
for (const r of Object.values(readJson(path.join(neuDir, "constants/reforgestones.json")))) fromTable(r, "stone");
reforges.sort((a, b) => a.kind.localeCompare(b.kind) || a.name.localeCompare(b.name));

// ---------- upgrades ----------
const itemText = (id) => {
  const n = neuItem(id);
  if (!n) return null;
  const L = n.lore.map(strip);
  const out = [];
  for (const l of L.slice(L[0] === "Combinable in Anvil" ? 1 : 0)) {
    if (!l) { if (out.length) break; continue; }
    out.push(l);
  }
  return out.join(" ");
};
const gem = readJson(path.join(neuDir, "constants/gemstones.json"));
const upgradeItem = (id, extra) => ({ id, name: items.get(id)?.name ?? null, rarity: items.get(id)?.tier ?? null, tooltip: itemText(id), ...extra });
const wikiRef = (title) => {
  const p = wikiByTitle.get(title);
  return p ? { url: wikiUrl(title), revision: p.revid, accessed: fetchedOn(p) } : { url: wikiUrl(title) };
};
const upgrades = {
  items: [
    upgradeItem("RECOMBOBULATOR_3000", { effect: { rarityUpgrade: 1 }, maxPerItem: 1 }),
    upgradeItem("HOT_POTATO_BOOK", { effect: { armor: { DEFENSE: 2, HEALTH: 4 } }, maxPerItem: 10 }),
    upgradeItem("FUMING_POTATO_BOOK", { effect: { armor: { DEFENSE: 2, HEALTH: 4 } }, maxPerItem: 5, note: "Counts after the 10 Hot Potato Books (15 books in total)." }),
    upgradeItem("THE_ART_OF_PEACE", { effect: { armor: { HEALTH: 40 } }, maxPerItem: 1 }),
    ...["FIRST", "SECOND", "THIRD", "FOURTH", "FIFTH"].map((w, k) =>
      upgradeItem(`${w}_MASTER_STAR`, { effect: { masterModeStatsPercent: 5 }, order: k + 1, requires: k === 0 ? "5 essence stars" : `${["FIRST", "SECOND", "THIRD", "FOURTH"][k - 1]}_MASTER_STAR` }),
    ),
  ].map((u) => ({ ...u, source: u.tooltip ? `NotEnoughUpdates-REPO@${neuCommit?.slice(0, 10)} items/${u.id}.json` : null })),
  stars: {
    dungeonStatsPercentPerStar: 10,
    maxDungeonStars: 5,
    outsideDungeonStatsPercentPerStar: 2,
    masterStarStatsPercent: 5,
    note: "Per-piece costs are in armor-sets.json (pieces[].stars, from Hypixel upgrade_costs). Kuudra armor takes up to 10 stars (15 on Infernal) paid in Crimson Essence and Heavy Pearls.",
    source: wikiRef("Star Upgrades"),
  },
  dungeonize: { note: "Some non-dungeon items can be turned into dungeon items for essence; per-piece cost is pieces[].dungeonize.", source: wikiRef("Dungeon Items") },
  kuudraPrestige: { note: "Kuudra armor moves up a tier (Basic, Hot, Burning, Fiery, Infernal) once fully starred; per-piece cost is pieces[].prestige.", source: wikiRef("Kuudra Follower Armor") },
  gemstones: {
    types: Object.fromEntries(Object.entries(gem.gemstoneTypes).map(([k, v]) => [k, { stat: v.statName, values: v.stats }])),
    valuesBy: "quality (ROUGH..PERFECT) then item rarity",
    slotTypes: {
      COMBAT: ["RUBY", "AMETHYST", "SAPPHIRE", "JASPER", "ONYX", "OPAL"],
      DEFENSIVE: ["RUBY", "AMETHYST", "OPAL"],
      MINING: ["JADE", "AMBER", "TOPAZ"],
      UNIVERSAL: "any",
      note: "A slot named after one gemstone (RUBY, JASPER, PERIDOT, ...) takes only that gemstone.",
    },
    source: { values: `NotEnoughUpdates-REPO@${neuCommit?.slice(0, 10)} constants/gemstones.json`, slots: wikiRef("Gemstone Slot") },
  },
  enchanting: { note: "See enchants.json. Hypixel and NEU list which enchantments each armor slot accepts; books combine in an anvil." },
  reforging: { note: "See reforges.json. Basic reforges roll at the Blacksmith; stone reforges use a reforge stone at the Reforge Anvil." },
  notCovered: [
    "Attributes (Kuudra armor, Hunting/shard system): data in NEU constants/attribute_shards.json is not curated here yet.",
    "Dyes, skins and runes (cosmetic only).",
  ],
};

// ---------- use cases (curated, cited) ----------
const curated = readJson(path.join(root, "scripts/skyblock/use-cases.curated.json"));
const known = { set: new Set(sets.map((s) => s.id)), enchant: new Set(enchants.map((e) => e.id)), reforge: new Set(reforges.map((r) => r.name)), item: new Set(items.keys()) };
const problems = [];
const check = (kind, v, where) => { if (!known[kind].has(v)) problems.push(`${where}: unknown ${kind} ${v}`); };
for (const [use, u] of Object.entries(curated.uses)) {
  for (const r of u.recommendations ?? []) {
    for (const s of r.sets ?? []) check("set", s, use);
    for (const e of r.enchants ?? []) check("enchant", e, use);
    for (const f of r.reforges ?? []) check("reforge", f, use);
    for (const i of r.items ?? []) check("item", i, use);
    for (const src of r.sources ?? []) {
      const p = wikiByTitle.get(src.page);
      if (!p) problems.push(`${use}: source page not cached: ${src.page}`);
      else Object.assign(src, { url: wikiUrl(p.title), revision: p.revid, edited: p.timestamp?.slice(0, 10), accessed: fetchedOn(p) });
    }
  }
}
for (const n of curated.setNotes ?? []) {
  check("set", n.set, "setNotes");
  for (const r of n.reforges ?? []) check("reforge", r, "setNotes");
  const p = wikiByTitle.get(n.source);
  if (p) Object.assign(n, { url: wikiUrl(p.title), revision: p.revid, accessed: fetchedOn(p) });
  else problems.push(`setNotes: source page not cached: ${n.source}`);
}
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}

// ---------- write ----------
const meta = {
  generated: new Date().toISOString().slice(0, 10),
  hypixelItemsLastUpdated: new Date(hypixel.lastUpdated).toISOString().slice(0, 10),
  neuCommit,
  sources: {
    hypixel: "https://api.hypixel.net/v2/resources/skyblock/items",
    neu: `https://github.com/NotEnoughUpdates/NotEnoughUpdates-REPO/tree/${neuCommit}`,
    wiki: "https://hypixelskyblock.minecraft.wiki",
  },
  license: "Hypixel data: Hypixel API resources. NEU data: MIT, (c) 2020 Moulberry. Wiki facts: CC BY-NC-SA 3.0, paraphrased with page links.",
};
const write = (file, data) => fs.writeFileSync(path.join(outDir, file), JSON.stringify({ meta, ...data }) + "\n");
write("armor-sets.json", { sets, singlePieces: singles });
write("enchants.json", { enchants });
write("reforges.json", { reforges });
write("upgrades.json", upgrades);
// Also give each use a flat "steps" list (topic as title, text as detail) for readers that want one list per use.
const stepKind = (r) => (/gem/i.test(r.topic) ? "gems" : r.enchants?.length ? "enchant" : r.reforges?.length ? "reforge" : r.sets?.length ? "sets" : "note");
for (const [use, u] of Object.entries(curated.uses)) {
  u.name = use[0].toUpperCase() + use.slice(1);
  u.steps = u.recommendations.map((r) => ({
    kind: stepKind(r),
    title: r.topic,
    detail: r.order ? `${r.text} Order: ${r.order.join(" → ")}.` : r.text,
    items: r.items ?? [],
    sources: r.sources.map((x) => ({ label: `Hypixel SkyBlock Wiki: ${x.page}${x.section ? ` (${x.section})` : ""}`, url: x.url })),
  }));
}
write("use-cases.json", curated);

const pieces = sets.reduce((n, s) => n + s.pieces.length, 0);
console.log(`sets ${sets.length} (pieces ${pieces}), single pieces ${singles.length}, armor items ${armor.length}`);
console.log(`enchants ${enchants.length} (${enchants.filter((e) => e.ultimate).length} ultimate), reforges ${reforges.length} (${reforges.filter((r) => r.kind === "stone").length} stone)`);
console.log(`star costs checked against NEU essencecosts: ${starChecks}, differing: ${starMismatch.length}${starMismatch.length ? " " + starMismatch.slice(0, 10).join(" ") : ""}`);
console.log(`sets by grouping: ${JSON.stringify(sets.reduce((m, s) => ((m[s.grouping.join("+")] = (m[s.grouping.join("+")] ?? 0) + 1), m), {}))}`);
console.log(`sets without wiki page: ${sets.filter((s) => !s.sources.wiki).length}; without use: ${sets.filter((s) => !s.uses.length).length}`);
console.log(`sets missing a 3D texture: ${sets.filter((s) => s.pieces.some((p) => p.noTexture)).length}; missing an item icon: ${sets.filter((s) => s.pieces.some((p) => p.noIcon)).length}`);
for (const f of fs.readdirSync(outDir).filter((f) => f.endsWith(".json"))) console.log(f, (fs.statSync(path.join(outDir, f)).size / 1024).toFixed(0) + " KB");
