// Downloads the raw sources that scripts/import-skyblock.mjs reads into <raw folder>.
// Usage: node scripts/skyblock/fetch-raw.mjs <raw folder> [neu commit]
// - Hypixel API resources (no key): items, skills, collections, election, bazaar.
// - NotEnoughUpdates-REPO checked out at a pinned commit (git must be installed).
// - Official Hypixel SkyBlock Wiki pages through its api.php: one request at a time with a pause, cached per page
//   (an existing file is never fetched again; delete it to refresh).
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const [raw, neuCommit = "034bfc5dca192a75d1a7d7d14d42173468343f77"] = process.argv.slice(2);
if (!raw) {
  console.error("Usage: node scripts/skyblock/fetch-raw.mjs <raw folder> [neu commit]");
  process.exit(1);
}
const UA = "SkyProgression-data-import/0.1 (+https://skyprogression.dev)";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = async (url) => {
  const r = await fetch(url, { headers: { "User-Agent": UA } });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.text();
};

// Hypixel
fs.mkdirSync(path.join(raw, "hypixel"), { recursive: true });
for (const [file, url] of [
  ["items", "https://api.hypixel.net/v2/resources/skyblock/items"],
  ["skills", "https://api.hypixel.net/v2/resources/skyblock/skills"],
  ["collections", "https://api.hypixel.net/v2/resources/skyblock/collections"],
  ["election", "https://api.hypixel.net/v2/resources/skyblock/election"],
  ["bazaar", "https://api.hypixel.net/v2/skyblock/bazaar"],
]) {
  fs.writeFileSync(path.join(raw, "hypixel", `${file}.json`), await get(url));
  console.log("hypixel", file);
}

// NEU repo at the pinned commit
const neu = path.join(raw, "neu-repo");
if (!fs.existsSync(neu)) execFileSync("git", ["clone", "-q", "https://github.com/NotEnoughUpdates/NotEnoughUpdates-REPO.git", neu]);
execFileSync("git", ["-C", neu, "fetch", "-q", "origin", neuCommit]);
execFileSync("git", ["-C", neu, "checkout", "-q", neuCommit]);
console.log("neu", neuCommit);

// Wiki
const API = "https://hypixelskyblock.minecraft.wiki/api.php";
const wiki = async (params) => {
  await sleep(1500);
  return JSON.parse(await get(`${API}?${new URLSearchParams({ format: "json", formatversion: "2", ...params })}`));
};
const cache = async (dir, titles) => {
  fs.mkdirSync(dir, { recursive: true });
  const file = (t) => path.join(dir, t.replace(/[\\/:*?"<>|]/g, "_") + ".json");
  const todo = titles.filter((t) => !fs.existsSync(file(t)));
  for (let i = 0; i < todo.length; i += 50) {
    const j = await wiki({ action: "query", prop: "revisions|categories", rvprop: "content|timestamp|ids", rvslots: "main", cllimit: "max", redirects: "1", titles: todo.slice(i, i + 50).join("|") });
    const back = Object.fromEntries([...(j.query.redirects ?? []), ...(j.query.normalized ?? [])].map((x) => [x.to, x.from]));
    for (const p of j.query.pages) {
      let req = p.title;
      while (back[req] && back[req] !== req) req = back[req];
      const rev = p.revisions?.[0];
      fs.writeFileSync(file(req), JSON.stringify({ requested: req, title: p.title, missing: !!p.missing, revid: rev?.revid, timestamp: rev?.timestamp, fetched: new Date().toISOString(), categories: (p.categories ?? []).map((c) => c.title), wikitext: rev?.slots?.main?.content ?? null }));
    }
    console.log("wiki", path.basename(dir), Math.min(i + 50, todo.length), "/", todo.length);
  }
};
const wikiDir = path.join(raw, "wiki");
fs.mkdirSync(wikiDir, { recursive: true });
const cat = await wiki({ action: "query", list: "categorymembers", cmtitle: "Category:Armor_Sets", cmlimit: "500", cmnamespace: "0" });
fs.writeFileSync(path.join(wikiDir, "armor-sets-category.json"), JSON.stringify(cat));
const guides = ["Armor/Sets", "Star Upgrades", "Dungeon Items", "Gemstone Slot", "Kuudra Follower Armor", "Recombobulator 3000", "Hot Potato Book", "Fuming Potato Book", "Master Star", "Reforging", "Enchantments", "Essence"];
await cache(path.join(wikiDir, "guides"), guides);
const setsPage = JSON.parse(fs.readFileSync(path.join(wikiDir, "guides", "Armor_Sets.json"), "utf8")).wikitext ?? "";
const listed = [...setsPage.matchAll(/^\|\s*\[\[(?!File:)([^\]|#]+)(?:[|#][^\]]*)?\]\]/gm)].map((m) => m[1].trim());
await cache(path.join(wikiDir, "pages"), [...new Set([...cat.query.categorymembers.map((m) => m.title), ...listed])]);
await cache(path.join(wikiDir, "tutorials"), ["Tutorials/Maxing Items", "Tutorials/Reforging Guide", "Tutorials/Fishing", "Tutorials/Berserk Guide", "Tutorials/Archer Guide", "Tutorials/Mage Guide", "Tutorials/Tank Guide", "Tutorials/Healer Guide", "Tutorials/Farming Guide", "Tutorials/Slayer Guide", "Tutorials/Dungeon Ultimate Guide", "Tutorials/Armor Guide"]);
console.log("done");
