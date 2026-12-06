// Builds the Bestiary mob icons: one sprite sheet of every family's head (public/bestiary/mobs.<hash>.png) and its
// index (src/data/bestiary-icons.json), read by the player Bestiary tab, the /bestiary/ planner and the Bestiary guide.
// Usage: node scripts/bestiary/import-mob-icons.mjs <NEU constants/bestiary.json> <NEU commit> [<skin cache folder>]
//
// Each family's icon is the one Hypixel shows in its in-game Bestiary menu, as NotEnoughUpdates-REPO records it: a
// player head skin (its face with the hat layer, 8x8 drawn at 2x into a 16x16 tile, scripts/lib/head-iso.mjs) or, for a
// few families, a Minecraft item, from the site's own Minecraft textures (public/icons); an item the
// site has no texture for is left out, and the pages show an empty slot. One sheet, so the pages make one request for
// every mob instead of hundreds. Skins are downloaded from textures.minecraft.net once and kept in the cache folder.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { PNG } from "pngjs";
import { renderFace } from "../lib/head-iso.mjs";

const [file, commit, cacheDir] = process.argv.slice(2);
if (!file || !commit) {
  console.error("Usage: node scripts/bestiary/import-mob-icons.mjs <NEU constants/bestiary.json> <NEU commit> [<skin cache folder>]");
  process.exit(1);
}
const root = path.resolve(import.meta.dirname, "../..");
const neu = JSON.parse(fs.readFileSync(file, "utf8"));
const TILE = 16;
const COLS = 16;

/** NEU item ids (Minecraft names) of families shown by an item -> the site's texture of that item. */
const ITEMS = {
  obsidian: "minecraft/block_obsidian.png",
  packed_ice: "minecraft/packed_ice.png",
};

/** Minecraft colour and format codes out of a name, as scripts/import-bestiary.mjs does. */
const plain = (s) => s.replace(/§./g, "").trim();

/** Families in src/data/bestiary.json order: [family id, NEU mob entry]. */
const families = [];
for (const [id, v] of Object.entries(neu)) {
  if (id === "brackets" || id === "bracketSets") continue;
  const subs = v.hasSubcategories ? Object.entries(v).filter(([, s]) => s && Array.isArray(s.mobs)).map(([k, s]) => [`${id}/${k}`, s]) : [[id, v]];
  for (const [island, s] of subs) for (const m of s.mobs) families.push([`${island}/${plain(m.name)}`, m]);
}

const skinUrl = (texture) => {
  const url = JSON.parse(Buffer.from(texture, "base64").toString("utf8")).textures?.SKIN?.url;
  return url ? url.replace(/^http:/, "https:") : null;
};

async function skin(url) {
  const hash = url.split("/").pop();
  const cached = cacheDir && path.join(cacheDir, `${hash}.png`);
  if (cached && fs.existsSync(cached)) return fs.readFileSync(cached);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} for ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (cached) fs.mkdirSync(cacheDir, { recursive: true }), fs.writeFileSync(cached, buf);
  return buf;
}

/** A 16x16 item texture as a tile (drawn at TILE / its size, a whole number). */
function itemTile(rel) {
  const src = PNG.sync.read(fs.readFileSync(path.join(root, "public/icons", rel)));
  const out = new PNG({ width: TILE, height: TILE });
  const k = TILE / src.width;
  for (let y = 0; y < TILE; y++)
    for (let x = 0; x < TILE; x++) src.data.copy(out.data, (y * TILE + x) * 4, (Math.floor(y / k) * src.width + Math.floor(x / k)) * 4, (Math.floor(y / k) * src.width + Math.floor(x / k)) * 4 + 4);
  return out;
}

// One tile per distinct picture: families sharing a skin share a tile.
const tiles = [];
const tileOf = new Map();
const index = {};
const missing = [];
for (const [id, m] of families) {
  const key = m.texture ? skinUrl(m.texture) : ITEMS[m.item] ? `item:${m.item}` : null;
  if (!key) {
    missing.push(`${id} (${m.item ?? "no texture"})`);
    continue;
  }
  if (!tileOf.has(key)) {
    tileOf.set(key, tiles.length);
    tiles.push(key.startsWith("item:") ? itemTile(ITEMS[m.item]) : renderFace(await skin(key), 2));
  }
  const i = tileOf.get(key);
  index[id] = [i % COLS, Math.floor(i / COLS)];
}

const rows = Math.ceil(tiles.length / COLS);
const sheet = new PNG({ width: COLS * TILE, height: rows * TILE });
tiles.forEach((t, i) => PNG.bitblt(t, sheet, 0, 0, TILE, TILE, (i % COLS) * TILE, Math.floor(i / COLS) * TILE));
const bytes = PNG.sync.write(sheet, { deflateLevel: 9 });
const name = `mobs.${crypto.createHash("sha256").update(bytes).digest("hex").slice(0, 8)}.png`;
const outDir = path.join(root, "public/bestiary");
fs.mkdirSync(outDir, { recursive: true });
for (const f of fs.readdirSync(outDir)) if (/^mobs\.[0-9a-f]+\.png$/.test(f)) fs.rmSync(path.join(outDir, f));
fs.writeFileSync(path.join(outDir, name), bytes);

const out = {
  _source: `Bestiary menu icons from NotEnoughUpdates-REPO constants/bestiary.json at commit ${commit} (MIT, Copyright (c) 2020 Moulberry): head skin faces from textures.minecraft.net, and Minecraft item textures from public/icons. Regenerate with scripts/bestiary/import-mob-icons.mjs.`,
  file: `/bestiary/${name}`,
  tile: TILE,
  cols: COLS,
  rows,
  /** Family id ("<island id>/<name>") -> [column, row] in the sheet. */
  families: index,
};
fs.writeFileSync(path.join(root, "src/data/bestiary-icons.json"), JSON.stringify(out) + "\n");
console.log(`${families.length} families, ${Object.keys(index).length} with icons in ${tiles.length} tiles, ${bytes.length} bytes`);
if (missing.length) console.log(`No icon: ${missing.join(", ")}`);
