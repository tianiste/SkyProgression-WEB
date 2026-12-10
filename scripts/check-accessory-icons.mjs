// Lists the accessories on /accessories/ that have no icon in src/data/icons.generated.json (they show an empty slot).
// In GitHub Actions each one is a warning annotation. Exits 1 only with --strict.
// Usage: node scripts/check-accessory-icons.mjs [--strict]
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), "utf8"));
const icons = read("src/data/icons.generated.json").items;
const accessories = read("src/data/accessories.json").items;

const missing = [...accessories.map((a) => a.id), "RECOMBOBULATOR_3000"].filter((id) => !icons[id]);
if (missing.length === 0) {
  console.log(`All ${accessories.length} accessories have an icon.`);
} else {
  for (const id of missing) {
    console.log(process.env.GITHUB_ACTIONS ? `::warning title=Accessory without icon::${id} has no icon; map it to a texture in src/data/icon-map.json` : `No icon: ${id}`);
  }
  console.log(`${missing.length} of ${accessories.length} accessories have no icon.`);
  if (process.argv.includes("--strict")) process.exit(1);
}
