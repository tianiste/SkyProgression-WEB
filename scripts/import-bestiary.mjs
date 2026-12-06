// Writes src/data/bestiary.json: every Bestiary family with its island, kill thresholds and the API kill keys that
// count for it (NotEnoughUpdates-REPO constants/bestiary.json), plus facts about its mobs from the Official Hypixel
// SkyBlock Wiki (level, health, where and when it spawns; for sea creatures the fishing level, weight and bait).
// Usage: node scripts/import-bestiary.mjs <NEU constants/bestiary.json> <NEU commit> <wiki raw folder>
// The wiki raw folder comes from scripts/bestiary/fetch-wiki.mjs. Only facts are stored, each family with the page
// and revision it came from; values the wiki does not give are left out.
import fs from "node:fs";
import path from "node:path";

const [file, commit, raw] = process.argv.slice(2);
if (!file || !commit || !raw) {
  console.error("Usage: node scripts/import-bestiary.mjs <NEU constants/bestiary.json> <NEU commit> <wiki raw folder>");
  process.exit(1);
}
const neu = JSON.parse(fs.readFileSync(file, "utf8"));
const wiki = JSON.parse(fs.readFileSync(path.join(raw, "buckets.json"), "utf8"));
const root = path.resolve(import.meta.dirname, "..");

/** Minecraft colour and format codes (§a, §l) out of a name. */
const plain = (s) => s.replace(/§./g, "").trim();

/** Readable text from wikitext: templates become their positional arguments, links their label, HTML goes. */
function text(s) {
  if (!s) return undefined;
  let t = s;
  for (let i = 0; i < 10 && /\{\{[^{}]*\}\}/.test(t); i++) {
    t = t.replace(/\{\{([^{}]*)\}\}/g, (_, body) => {
      const [, ...args] = body.split("|");
      const named = Object.fromEntries(args.filter((a) => a.includes("=")).map((a) => a.split("=").map((x) => x.trim())));
      const positional = args.filter((a) => !a.includes("=")).map((a) => a.trim()).filter(Boolean);
      return named.text ?? positional.join(" ");
    });
  }
  t = t
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/^\*\s*/gm, "")
    .replace(/\s*\n\s*/g, ", ")
    .replace(/\s+/g, " ")
    .trim();
  return t || undefined;
}
const number = (s) => {
  const n = Number(String(s ?? "").replace(/,/g, ""));
  return Number.isFinite(n) && n > 0 ? n : undefined;
};

const pageFile = (title) => path.join(raw, "pages", `${encodeURIComponent(title)}.json`);
const pages = new Map();
for (const r of wiki.mob_bestiary) {
  if (!pages.has(r.page_name) && fs.existsSync(pageFile(r.page_name))) pages.set(r.page_name, JSON.parse(fs.readFileSync(pageFile(r.page_name), "utf8")));
}
const familyOf = new Map(wiki.mob_bestiary.map((r) => [r.page_name, r.family]));
const pagesOf = new Map();
for (const r of wiki.mob_bestiary) pagesOf.set(r.family, [...new Set([...(pagesOf.get(r.family) ?? []), r.page_name])]);
/** Wiki mob id (an API kill key in upper case) -> page. */
const pageById = new Map();
for (const [title, p] of pages) for (const m of p.text.matchAll(/\|\s*id\s*=\s*([A-Za-z0-9_]+)/g)) pageById.set(m[1].toLowerCase(), title);
const norm = (s) => s.toLowerCase().replace(/[^a-z]/g, "");
const familyByName = new Map([...pagesOf.keys()].map((f) => [norm(f), f]));

const field = (box, key) => new RegExp(`\\|\\s*${key}\\s*=\\s*([\\s\\S]*?)(?=\\n\\|[a-z_]+\\s*=|$)`).exec(box)?.[1]?.trim() || undefined;

/** Facts about a NEU family from its wiki family: the mobs' level and health range, spawn place and condition. */
function facts(f) {
  const hit = f.keys.map((k) => pageById.get(k)).find(Boolean);
  const family = hit ? familyOf.get(hit) : familyByName.get(norm(f.name));
  if (!family) return undefined;
  const titles = pagesOf.get(family) ?? [];
  const stats = wiki.mob_stats.filter((s) => titles.includes(s.page_name));
  const healths = stats.map((s) => number(JSON.parse(s.stats_json || "{}").health)).filter(Boolean);
  const levels = stats.flatMap((s) => String(s.levels ?? "").split(/[,\s]+/).map(number)).filter(Boolean);
  const main = pages.get(titles.find((t) => t === family) ?? titles[0]);
  const out = {
    page: main?.title ?? family,
    revid: main?.revid,
    level: levels.length ? [Math.min(...levels), Math.max(...levels)] : undefined,
    health: healths.length ? [Math.min(...healths), Math.max(...healths)] : undefined,
    where: text(stats.map((s) => s.spawn_location).find(Boolean)),
    condition: text(stats.map((s) => s.spawn_condition).find(Boolean)),
  };
  const sea = main && /\{\{Infobox\/Sea creature([\s\S]*?)\n\}\}/.exec(main.text)?.[1];
  if (sea) {
    out.sea = {
      fishing: number(field(sea, "sc_fishing_req")),
      weight: number(field(sea, "sc_weight")),
      rarity: text(field(sea, "sc_rarity")),
      bait: text(field(sea, "sc_bait")),
    };
    out.where = text(field(sea, "sc_location")) ?? out.where;
  }
  return JSON.parse(JSON.stringify(out));
}

let matched = 0;
function families(mobs) {
  return mobs.map((m) => {
    const thresholds = m.bracketType ? neu.bracketSets[m.bracketType][m.bracket] : neu.brackets[m.bracket];
    if (!thresholds) throw new Error(`No bracket ${m.bracketType ?? ""} ${m.bracket} for ${m.name}`);
    const f = { name: plain(m.name), keys: m.mobs, tiers: thresholds.filter((t) => t <= m.cap) };
    const wikiFacts = facts(f);
    if (wikiFacts) matched++;
    else console.warn(`no wiki family for ${f.name}`);
    // A family's last tier is the last threshold within its cap.
    return wikiFacts ? { ...f, wiki: wikiFacts } : f;
  });
}

const islands = [];
for (const [id, v] of Object.entries(neu)) {
  if (id === "brackets" || id === "bracketSets") continue;
  if (v.hasSubcategories) {
    for (const [sub, s] of Object.entries(v)) {
      if (!s || !Array.isArray(s.mobs)) continue;
      // NEU names the main subcategory after its parent (Fishing: Fishing); that one keeps the parent's name.
      const name = plain(s.name) === plain(v.name) ? plain(v.name) : `${plain(v.name)}: ${plain(s.name)}`;
      islands.push({ id: `${id}/${sub}`, name, families: families(s.mobs) });
    }
  } else islands.push({ id, name: plain(v.name), families: families(v.mobs) });
}

const out = {
  _source: `NotEnoughUpdates-REPO constants/bestiary.json at commit ${commit} (MIT, Copyright (c) 2020 Moulberry), head textures dropped. Mob facts ("wiki") from the Official Hypixel SkyBlock Wiki (https://hypixelskyblock.minecraft.wiki, CC BY-NC-SA 3.0): its mob_bestiary and mob_stats buckets and each family's page at the revision given, fetched ${wiki.fetched.slice(0, 10)}. Regenerate with scripts/bestiary/fetch-wiki.mjs and scripts/import-bestiary.mjs.`,
  islands,
};
fs.writeFileSync(path.join(root, "src/data/bestiary.json"), JSON.stringify(out) + "\n");
console.log(`${islands.length} islands, ${islands.reduce((n, i) => n + i.families.length, 0)} families, ${matched} with wiki facts`);
