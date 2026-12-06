// Writes src/data/bestiary.json from NotEnoughUpdates-REPO's constants/bestiary.json: every Bestiary family with its
// island, kill cap, kill thresholds and the API kill keys that count for it. Head textures are dropped.
// Usage: node scripts/import-bestiary.mjs <NotEnoughUpdates-REPO constants/bestiary.json> <NEU commit>
import fs from "node:fs";
import path from "node:path";

const [file, commit] = process.argv.slice(2);
if (!file || !commit) {
  console.error("Usage: node scripts/import-bestiary.mjs <NotEnoughUpdates-REPO constants/bestiary.json> <NEU commit>");
  process.exit(1);
}
const neu = JSON.parse(fs.readFileSync(file, "utf8"));
const root = path.resolve(import.meta.dirname, "..");

/** Minecraft colour and format codes (§a, §l) out of a name. */
const plain = (s) => s.replace(/§./g, "").trim();

function families(mobs) {
  return mobs.map((m) => {
    const thresholds = m.bracketType ? neu.bracketSets[m.bracketType][m.bracket] : neu.brackets[m.bracket];
    if (!thresholds) throw new Error(`No bracket ${m.bracketType ?? ""} ${m.bracket} for ${m.name}`);
    // A family's last tier is the last threshold within its cap.
    return { name: plain(m.name), keys: m.mobs, tiers: thresholds.filter((t) => t <= m.cap) };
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
  _source: `NotEnoughUpdates-REPO constants/bestiary.json at commit ${commit} (MIT, Copyright (c) 2020 Moulberry), head textures dropped. Regenerate with scripts/import-bestiary.mjs.`,
  islands,
};
fs.writeFileSync(path.join(root, "src/data/bestiary.json"), JSON.stringify(out) + "\n");
console.log(`${islands.length} islands, ${islands.reduce((n, i) => n + i.families.length, 0)} families`);
