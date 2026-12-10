// Builds src/data/accessories.json: every accessory in SkyBlock with its rarity, family, how to get it and its recipe.
// Usage: node scripts/import-accessories.mjs
// Sources, all public:
// - Hypixel's items resource (api.hypixel.net/v2/resources/skyblock/items): which items are accessories, their rarity,
//   whether they are soulbound (quest and milestone rewards: never on the market) and Hypixel's own "obtainment" text.
// - NotEnoughUpdates-REPO constants/misc.json: accessory families (talisman_upgrades: only the best of a family counts)
//   and the accessories that give no Magical Power (ignored_talisman).
// - NotEnoughUpdates-REPO items/<ID>.json: crafting, forge and shop recipes, and the wiki link.
// Prices are not stored here: the page reads them live. Run again (or let .github/workflows/accessories.yml run it) to
// pick up new accessories.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const out = path.join(root, "src/data/accessories.json");
const NEU = "https://raw.githubusercontent.com/NotEnoughUpdates/NotEnoughUpdates-REPO/master";
const UA = { "User-Agent": "SkyProgression-WEB accessory import (github.com/tianiste/SkyProgression-WEB)" };

async function getJson(url, { optional = false } = {}) {
  for (let attempt = 1; ; attempt++) {
    const r = await fetch(url, { headers: UA });
    if (r.ok) return r.json();
    if (optional && r.status === 404) return null;
    if (attempt >= 3) throw new Error(`${url}: HTTP ${r.status}`);
    await new Promise((done) => setTimeout(done, 1000 * attempt));
  }
}

const RARITIES = ["COMMON", "UNCOMMON", "RARE", "EPIC", "LEGENDARY", "MYTHIC", "DIVINE", "SPECIAL", "VERY_SPECIAL"];

const hypixel = await getJson("https://api.hypixel.net/v2/resources/skyblock/items");
if (!hypixel?.success || !Array.isArray(hypixel.items)) throw new Error("Hypixel items resource: unexpected answer");
const names = new Map(hypixel.items.map((i) => [i.id, i.name]));
// Hypixel lists a few internal test items as accessories (TEST_BUCKET_PLEASE_IGNORE).
const accessories = hypixel.items.filter((i) => i.category === "ACCESSORY" && !/PLEASE_IGNORE|^TEST_/.test(i.id));
const misc = await getJson(`${NEU}/constants/misc.json`);
const upgrades = misc.talisman_upgrades ?? {};
const ignored = new Set(misc.ignored_talisman ?? []);

const title = (s) => s.toLowerCase().replace(/_/g, " ").replace(/\b([a-z])/g, (c) => c.toUpperCase());
/** Hypixel's obtainment markup ({item:ID|s}, {zone:x}, %%colour%%) as plain text. */
function plain(text, requirement) {
  if (!text) return "";
  return text
    .replace(/\{obfuscated\}/g, "")
    .replace(/\{(\w+):([^}|]*)(?:\|([^}]*))?\}/g, (_, kind, value, suffix = "") => {
      const v = value.replace(/%%\w+%%/g, "");
      switch (kind) {
        case "item":
          return (names.get(v) ?? title(v)) + suffix;
        case "recipe_unlock":
          return requirement ?? "a collection or skill milestone";
        case "slayer":
          return `${title(v)} Slayer${suffix}`;
        default:
          return title(v) + suffix;
      }
    })
    .replace(/%%\w+%%/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** "ID:qty" entries summed into { id: qty }; coins become the COINS entry. */
function addPart(parts, entry) {
  if (!entry) return;
  const at = entry.lastIndexOf(":");
  const id = at > 0 ? entry.slice(0, at) : entry;
  const qty = at > 0 ? Number(entry.slice(at + 1)) : 1;
  if (!id || !(qty > 0)) return;
  const key = id === "SKYBLOCK_COIN" ? "COINS" : id;
  parts[key] = (parts[key] ?? 0) + qty;
}
const GRID = ["A1", "A2", "A3", "B1", "B2", "B3", "C1", "C2", "C3"];
function recipesOf(neu) {
  const list = [];
  const grid = (r) => {
    const parts = {};
    for (const k of GRID) addPart(parts, r[k]);
    return parts;
  };
  if (neu.recipe) list.push({ kind: "craft", parts: grid(neu.recipe) });
  for (const r of neu.recipes ?? []) {
    const parts = {};
    if (r.type === "crafting" || (!r.type && r.A1 !== undefined)) list.push({ kind: "craft", parts: grid(r) });
    else if (r.type === "forge") {
      for (const p of r.inputs ?? []) addPart(parts, p);
      list.push({ kind: "forge", parts, hours: r.duration ? Math.round((r.duration / 3600) * 10) / 10 : undefined });
    } else if (r.type === "npc_shop") {
      for (const p of [r.cost ?? []].flat()) addPart(parts, p);
      list.push({ kind: "shop", parts });
    }
    // "trade" entries are left out: they price Dark Auction and event-drop accessories at a few emeralds (the Ender
    // Artifact at 312 Enchanted Emeralds), which the wiki does not list and the Auction House prices contradict.
  }
  // One of each identical recipe.
  const seen = new Set();
  return list.filter((r) => Object.keys(r.parts).length > 0 && !seen.has(JSON.stringify(r)) && seen.add(JSON.stringify(r)));
}

const neuItems = new Map();
const queue = accessories.map((a) => a.id);
await Promise.all(
  Array.from({ length: 8 }, async () => {
    for (let id = queue.shift(); id !== undefined; id = queue.shift()) neuItems.set(id, await getJson(`${NEU}/items/${id}.json`, { optional: true }));
  }),
);

const ingredientIds = new Set();
const items = accessories
  .map((a) => {
    const neu = neuItems.get(a.id);
    const requirement = /^Requires:\s*(.+)$/.exec(neu?.crafttext ?? "")?.[1]?.trim();
    const recipes = neu ? recipesOf(neu) : [];
    for (const r of recipes) for (const p of Object.keys(r.parts)) ingredientIds.add(p);
    const rarity = RARITIES.includes(a.tier) ? a.tier : a.tier === "SUPREME" ? "DIVINE" : "COMMON";
    const wiki = neu?.infoType === "WIKI_URL" ? (neu.info ?? []).find((u) => u.includes("wiki")) : undefined;
    return {
      id: a.id,
      name: a.name,
      rarity,
      ...(a.soulbound ? { soulbound: a.soulbound === "COOP" ? "coop" : "solo" } : {}),
      ...(ignored.has(a.id) ? { noMp: true } : {}),
      ...(a.museum ? { museum: true } : {}),
      ...(a.origin === "RIFT" || a.rift_transferrable ? { rift: true } : {}),
      obtain: plain(a.obtainment ?? "", requirement),
      ...(requirement ? { requirement } : {}),
      ...(recipes.length ? { recipes } : {}),
      ...(wiki ? { wiki } : {}),
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

// Families: connected groups of talisman_upgrades (Talisman -> Ring -> Artifact -> Relic), plus accessories crafted
// from one copy of another accessory: talisman_upgrades misses some chains (Fish Affinity, Haste, Wolf, Crux), and
// without the link an owned lower tier would not count towards the tier above it. Ids the items resource does not list
// (colour variants of Party Hats) stay in, so an owned variant still maps to its family.
const accessoryIds = new Set(items.map((a) => a.id));
/** id -> the ids directly below it. */
const lower = new Map();
const link = (low, high) => {
  if (!lower.has(high)) lower.set(high, new Set());
  lower.get(high).add(low);
};
for (const [base, ups] of Object.entries(upgrades)) for (const u of ups) link(base, u);
for (const a of items)
  for (const r of a.recipes ?? [])
    if (r.kind === "craft") for (const [part, qty] of Object.entries(r.parts)) if (qty === 1 && part !== a.id && accessoryIds.has(part)) link(part, a.id);
const parent = new Map();
const find = (x) => {
  while (parent.get(x) !== x) x = parent.get(x);
  return x;
};
const union = (a, b) => {
  for (const x of [a, b]) if (!parent.has(x)) parent.set(x, x);
  const ra = find(a), rb = find(b);
  if (ra !== rb) parent.set(rb, ra);
};
for (const [high, lows] of lower) for (const low of lows) union(low, high);
const groups = new Map();
for (const id of parent.keys()) {
  const r = find(id);
  if (!groups.has(r)) groups.set(r, []);
  groups.get(r).push(id);
}
// Order each family from lowest to highest: an item is above every item that lists it as an upgrade, and above the
// chain of accessories it is crafted from (whichever puts it higher).
const below = (id) => Object.entries(upgrades).filter(([, ups]) => ups.includes(id)).length;
const craftedFrom = new Map();
for (const a of items)
  for (const r of a.recipes ?? [])
    if (r.kind === "craft") for (const [part, qty] of Object.entries(r.parts)) if (qty === 1 && part !== a.id && accessoryIds.has(part)) craftedFrom.set(a.id, part);
const craftDepth = (id, steps = 0) => (craftedFrom.has(id) && steps < 20 ? craftDepth(craftedFrom.get(id), steps + 1) : steps);
const rank = (id) => Math.max(below(id), craftDepth(id));
const families = [...groups.values()].map((g) => g.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))).sort((a, b) => a[0].localeCompare(b[0]));

const ingredientNames = {};
for (const id of [...ingredientIds].sort()) if (id !== "COINS") ingredientNames[id] = names.get(id) ?? title(id);

fs.writeFileSync(
  out,
  JSON.stringify(
    {
      generatedAt: new Date().toISOString().slice(0, 10),
      sources: ["Hypixel items resource", "NotEnoughUpdates-REPO (families, recipes)"],
      families: families.filter((f) => f.length > 1),
      items,
      ingredientNames,
    },
    null,
    1,
  ) + "\n",
);
console.log(`${items.length} accessories, ${families.length} families, ${ingredientIds.size} recipe ingredients -> ${path.relative(root, out)}`);
