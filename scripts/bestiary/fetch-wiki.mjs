// Downloads what scripts/import-bestiary.mjs reads from the Official Hypixel SkyBlock Wiki into a raw folder:
// the mob_bestiary and mob_stats buckets, and the wikitext (with revision id) of every page the Bestiary bucket names.
// Usage: node scripts/bestiary/fetch-wiki.mjs <raw folder>
// One request at a time with a pause; pages already in the folder are not fetched again (delete one to refetch).
import fs from "node:fs";
import path from "node:path";

const [raw] = process.argv.slice(2);
if (!raw) {
  console.error("Usage: node scripts/bestiary/fetch-wiki.mjs <raw folder>");
  process.exit(1);
}
const API = "https://hypixelskyblock.minecraft.wiki/api.php";
const UA = "SkyProgression-site-importer/1.0 (https://skyprogression.dev)";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(params) {
  const r = await fetch(`${API}?${new URLSearchParams({ format: "json", formatversion: "2", ...params })}`, { headers: { "User-Agent": UA } });
  if (!r.ok) throw new Error(`${r.status} for ${JSON.stringify(params)}`);
  const body = await r.json();
  await sleep(1500);
  return body;
}

async function bucket(name, fields) {
  const query = `bucket('${name}').select(${fields.map((f) => `'${f}'`).join(",")}).limit(5000).run()`;
  const body = await get({ action: "bucket", query });
  if (body.error) throw new Error(`${name}: ${JSON.stringify(body.error)}`);
  return body.bucket;
}

const pagesDir = path.join(raw, "pages");
fs.mkdirSync(pagesDir, { recursive: true });

const bestiary = await bucket("mob_bestiary", ["page_name", "name", "family", "main", "section", "bracket", "max_tier"]);
const stats = await bucket("mob_stats", ["page_name", "mob", "levels", "stats_json", "spawn_location", "spawn_condition"]);
fs.writeFileSync(path.join(raw, "buckets.json"), JSON.stringify({ fetched: new Date().toISOString(), mob_bestiary: bestiary, mob_stats: stats }));

const file = (title) => path.join(pagesDir, `${encodeURIComponent(title)}.json`);
const todo = [...new Set(bestiary.map((r) => r.page_name))].filter((t) => !fs.existsSync(file(t)));
for (let i = 0; i < todo.length; i += 50) {
  const body = await get({ action: "query", prop: "revisions", rvprop: "content|ids", rvslots: "main", redirects: "1", titles: todo.slice(i, i + 50).join("|") });
  // A redirected title is saved under the name the bucket uses, so the importer finds it.
  const from = new Map((body.query.redirects ?? []).map((r) => [r.to, r.from]));
  for (const p of body.query.pages) {
    if (p.missing) { console.warn(`missing page: ${p.title}`); continue; }
    const rev = p.revisions[0];
    fs.writeFileSync(file(from.get(p.title) ?? p.title), JSON.stringify({ title: p.title, revid: rev.revid, text: rev.slots.main.content }));
  }
}
console.log(`${bestiary.length} Bestiary rows, ${stats.length} stat rows, ${todo.length} pages fetched`);
