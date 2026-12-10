// Copies the item textures the site uses into public/icons and writes src/data/icons.generated.json.
// Usage: node scripts/import-icons.mjs <FurfSky Reborn pack> [<Hypixel SkyBlock pack>] [<Minecraft client jar contents>]
//        [<the mod's src/main/resources/skyprogression-item-icons.json>]
// (packs unzipped). Sources, in order: FurfSky Reborn, the official Hypixel SkyBlock Resource Pack, the face of the item's
// player head skin from Hypixel's public items resource (or the mod's table: NEU heads for pets, shards and essences),
// then Minecraft's own texture where icon-map.json names one or the item is a plain Minecraft item in game (dyed leather
// is tinted like in game); anything else gets the site's own fallback icon. Files keep their native size (animated
// textures keep their first frame). After copying, the script builds the site and removes every texture the built
// pages do not use, except the items of the mod's table and icon-map.json "player": the player pages show those from
// API answers, so they are not in the built HTML.
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { PNG } from "pngjs";
import { renderHead } from "./lib/head-iso.mjs";

const [furfsky, hypixel, minecraft, modTable] = process.argv.slice(2);
if (!furfsky || !fs.existsSync(path.join(furfsky, "assets"))) {
  console.error("Usage: node scripts/import-icons.mjs <FurfSky Reborn pack> [<Hypixel SkyBlock pack>] [<Minecraft client jar contents>] [<mod item icon table>]");
  process.exit(1);
}
const root = path.resolve(import.meta.dirname, "..");
const outDir = path.join(root, "public", "icons");
const map = JSON.parse(fs.readFileSync(path.join(root, "src/data/icon-map.json"), "utf8"));
/** The mod's icon table: item ID -> { m: 1.8 material, d: damage, c: leather "r,g,b", t: head texture hash }. */
const modItems = modTable ? JSON.parse(fs.readFileSync(modTable, "utf8")).items : {};
/** Items the player pages can show; kept even though no built page uses them. */
const playerItems = new Set([...Object.keys(modItems), ...(map.player ?? [])]);

/** Item IDs the site can show: everything in guide data, the icon map and the accessory list (/accessories/). */
function wantedItems() {
  const ids = new Set();
  for (const f of fs.readdirSync(path.join(root, "src/content/guides"))) {
    const text = fs.readFileSync(path.join(root, "src/content/guides", f), "utf8");
    for (const m of text.matchAll(/\b(?:item|type|collection): ([A-Z0-9_]+)/g)) ids.add(m[1]);
    for (const m of text.matchAll(/gem: ([A-Z]+), quality: ([A-Z]+)/g)) ids.add(`${m[2]}_${m[1]}_GEM`);
  }
  for (const [k, v] of Object.entries(map)) {
    if (k.startsWith("_")) continue;
    for (const id of Array.isArray(v) ? v : Object.values(v)) if (!id.startsWith("#")) ids.add(id);
  }
  for (const id of playerItems) ids.add(id);
  const accessories = JSON.parse(fs.readFileSync(path.join(root, "src/data/accessories.json"), "utf8"));
  for (const a of accessories.items) ids.add(a.id);
  ids.add("RECOMBOBULATOR_3000");
  return [...ids].sort();
}

/** Resolves model references to the first layer0 texture file, following parents, within the given namespaces. */
function textureResolver(assets, allowedNamespaces) {
  const split = (ref) => (ref.includes(":") ? ref.split(":") : ["minecraft", ref]);
  const readModel = (ref) => {
    const [ns, rest] = split(ref);
    const file = path.join(assets, ns, "models", `${rest}.json`);
    return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : null;
  };
  return (modelRef) => {
    for (let ref = modelRef, depth = 0; ref && depth < 8; depth++) {
      const model = readModel(ref);
      if (!model) return null;
      const layer = model.textures?.layer0;
      if (layer) {
        const [ns, rest] = split(layer);
        if (!allowedNamespaces.includes(ns)) return null;
        const file = path.join(assets, ns, "textures", `${rest}.png`);
        return fs.existsSync(file) ? file : null;
      }
      ref = model.parent;
    }
    return null;
  };
}

function readPng(buf) {
  const end = buf.indexOf("IEND");
  if (end > 0) buf = buf.subarray(0, end + 8);
  return { png: PNG.sync.read(buf), bytes: buf };
}

function writePng(png, dest, original) {
  const encoded = PNG.sync.write(png, { deflateLevel: 9 });
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, original && original.length <= encoded.length ? original : encoded);
}

/** Writes the texture's first square frame; keeps the original bytes when nothing needs cropping and they are smaller. */
function copyTexture(src, dest) {
  const { png, bytes } = readPng(fs.readFileSync(src));
  const size = png.width;
  if (png.height > size) {
    const frame = new PNG({ width: size, height: size });
    png.data.copy(frame.data, 0, 0, size * size * 4);
    writePng(frame, dest);
  } else writePng(png, dest, bytes);
  return size;
}

/** A head skin as a 32x32 isometric cube (scripts/lib/head-iso.mjs), written to dest. */
function headIso(skin, dest) {
  writePng(renderHead(skin), dest);
  return 32;
}

// FurfSky Reborn: firmskyblock/models/item/<id>.json per SkyBlock ID.
const furfAssets = path.join(furfsky, "assets");
const furfTexture = textureResolver(furfAssets, ["firmskyblock", "cittofirmgenerated"]);
const fromFurfsky = (id) => furfTexture(`firmskyblock:item/${id.toLowerCase()}`);

// Hypixel SkyBlock Resource Pack: the item definition the items resource names as the item's item_model
// (hypixel_skyblock:item/<path> -> hypixel_skyblock/items/item/<path>.json), else hypixel_skyblock/items/item/**/<id>.json.
// Only Hypixel's own namespace is used; the vanilla Minecraft files in the pack are not.
let fromHypixel = () => null;
if (hypixel) {
  const hypAssets = path.join(hypixel, "assets");
  const itemsDir = path.join(hypAssets, "hypixel_skyblock/items/item");
  const index = new Map();
  for (const f of fs.readdirSync(itemsDir, { recursive: true })) if (f.endsWith(".json")) index.set(path.basename(f, ".json"), path.join(itemsDir, f));
  const hypTexture = textureResolver(hypAssets, ["hypixel_skyblock"]);
  const firstModel = (node) => {
    if (!node || typeof node !== "object") return null;
    // Item definitions name the type with or without the minecraft: namespace.
    if ((node.type === "minecraft:model" || node.type === "model") && typeof node.model === "string") return node.model;
    for (const v of Object.values(node)) {
      const found = firstModel(v);
      if (found) return found;
    }
    return null;
  };
  fromHypixel = (id) => {
    const named = apiItems.get(id)?.im;
    const byModel = named?.startsWith("hypixel_skyblock:item/") ? path.join(itemsDir, `${named.slice("hypixel_skyblock:item/".length)}.json`) : null;
    const file = byModel && fs.existsSync(byModel) ? byModel : index.get(id.toLowerCase());
    if (!file) return null;
    const model = firstModel(JSON.parse(fs.readFileSync(file, "utf8")));
    return model?.startsWith("hypixel_skyblock:") ? hypTexture(model) : null;
  };
}

// Minecraft textures, named in icon-map.json as minecraft:<path> (for example minecraft:block/cobblestone), or as a
// plain item minecraft:<item> (the mod's icon IDs, for example minecraft:pink_dye): its item texture, else its block's.
const fromMinecraft = (ref) => {
  if (!minecraft || !ref?.startsWith("minecraft:")) return null;
  const name = ref.slice("minecraft:".length);
  const tries = name.includes("/") ? [name] : [`item/${name}`, `block/${name}`];
  for (const t of tries) {
    const file = path.join(minecraft, "assets/minecraft/textures", `${t}.png`);
    if (fs.existsSync(file)) return file;
  }
  return null;
};

/** Minecraft 1.8 material names (the items resource) that differ from today's item names; "NAME:damage" wins. */
const LEGACY = {
  "SKULL_ITEM:0": "skeleton_skull", "SKULL_ITEM:2": "zombie_head", "SKULL_ITEM:4": "creeper_head", "CARPET:14": "red_carpet",
  "STAINED_CLAY:14": "red_terracotta", "STAINED_GLASS:14": "red_stained_glass", "RED_ROSE:3": "azure_bluet", COOKED_FISH: "cooked_cod",
  RAW_FISH: "cod", FIREWORK: "firework_rocket", GOLD_BARDING: "golden_horse_armor", IRON_BARDING: "iron_horse_armor", LEAVES: "oak_leaves",
  WATER_LILY: "lily_pad", WOOD_PICKAXE: "wooden_pickaxe", YELLOW_FLOWER: "dandelion", MYCEL: "mycelium", GOLD_HELMET: "golden_helmet",
  GOLD_CHESTPLATE: "golden_chestplate", GOLD_LEGGINGS: "golden_leggings", GOLD_BOOTS: "golden_boots", GOLD_PICKAXE: "golden_pickaxe",
  GOLD_AXE: "golden_axe", GOLD_SWORD: "golden_sword", GOLD_HOE: "golden_hoe", GOLD_SPADE: "golden_shovel", WOOD_SWORD: "wooden_sword",
};

/**
 * The Minecraft item an item is in game (the mod's table, else the items resource), as a texture written to dest: leather dyed with its colour
 * (base layer tinted, overlay on top), anything else as is. Paper and textureless heads are left out: in game those are
 * drawn by Hypixel's pack or a skin, so a sheet of paper or a Steve head would be the wrong picture.
 */
function vanillaTexture(id, dest) {
  const e = modItems[id] ?? apiItems.get(id);
  if (!e || e.m === "PAPER" || e.m === "SKULL_ITEM") return null;
  const name = LEGACY[`${e.m}:${e.d ?? 0}`] ?? LEGACY[e.m] ?? e.m.toLowerCase();
  const tex = fromMinecraft(`minecraft:${name}`);
  if (!tex) return null;
  if (!name.startsWith("leather_") || !e.c) return copyTexture(tex, dest);
  const rgb = e.c.split(",").map((v) => Number(v.trim()));
  const { png } = readPng(fs.readFileSync(tex));
  const overlay = fromMinecraft(`minecraft:${name}_overlay`);
  const top = overlay ? readPng(fs.readFileSync(overlay)).png : null;
  for (let i = 0; i < png.data.length; i += 4) {
    for (let k = 0; k < 3; k++) png.data[i + k] = Math.round((png.data[i + k] * rgb[k]) / 255);
    if (top && top.data[i + 3]) {
      const a = top.data[i + 3] / 255;
      for (let k = 0; k < 3; k++) png.data[i + k] = Math.round(top.data[i + k] * a + png.data[i + k] * (1 - a));
      png.data[i + 3] = Math.max(png.data[i + 3], top.data[i + 3]);
    }
  }
  writePng(png, dest);
  return png.width;
}

// Player head skins and base materials from Hypixel's public items resource (no API key needed).
const skins = new Map();
/** Item ID -> { m, d, c } like the mod's table (for items the mod does not list), and im: the item's resource-pack model. */
const apiItems = new Map();
const items = await (await fetch("https://api.hypixel.net/v2/resources/skyblock/items")).json();
for (const item of items.items ?? []) {
  apiItems.set(item.id, { m: item.material, d: item.durability, c: item.color, im: item.item_model });
  if (!item.skin?.value) continue;
  try {
    const url = JSON.parse(Buffer.from(item.skin.value, "base64").toString("utf8")).textures?.SKIN?.url;
    if (url?.startsWith("http://textures.minecraft.net/texture/")) skins.set(item.id, url.replace("http://", "https://"));
  } catch {}
}

// Pet heads: SkyCrypt's pet table (MIT) lists the head skin of every pet type; pinned to one commit.
const SKYCRYPT_COMMIT = "48fc9bfb4b774768ef9aee1ff7a1002fd3a254e0";
const petsSource = await (await fetch(`https://raw.githubusercontent.com/SkyCryptWebsite/SkyCrypt/${SKYCRYPT_COMMIT}/src/constants/pets.js`)).text();
const petHead = (type) => {
  const at = petsSource.indexOf(`\n  ${type}: {`);
  const m = at < 0 ? null : /\/head\/([0-9a-f]+)/.exec(petsSource.slice(at, at + 2000));
  return m ? `https://textures.minecraft.net/texture/${m[1]}` : null;
};

fs.rmSync(outDir, { recursive: true, force: true });
const manifest = {
  sources: {
    furfsky: "FurfSky Reborn v1.9.2 (Modrinth version 8DzcDe5O)",
    hypixel: "Hypixel SkyBlock Resource Pack (Hypixel API /v2/resources/packs)",
    head: "Player head skins from the Hypixel API items resource (/v2/resources/skyblock/items); pet heads from SkyCrypt's pet table",
    minecraft: "Minecraft 26.3 client textures",
  },
  items: {},
  hotm: {},
};
const missing = [];

for (const id of wantedItems()) {
  if (id.startsWith("minecraft:")) {
    const tex = fromMinecraft(id);
    if (!tex) {
      missing.push(id);
      continue;
    }
    const file = `minecraft/${id.slice("minecraft:".length).replaceAll("/", "_")}.png`;
    manifest.items[id] = { file, size: copyTexture(tex, path.join(outDir, file)), source: "minecraft" };
    continue;
  }
  const name = `${id.toLowerCase()}.png`;
  const furf = fromFurfsky(id);
  const hyp = furf ? null : fromHypixel(id);
  if (furf || hyp) {
    const source = furf ? "furfsky" : "hypixel";
    const file = `${source === "furfsky" ? "items" : "hypixel"}/${name}`;
    manifest.items[id] = { file, size: copyTexture(furf ?? hyp, path.join(outDir, file)), source };
  } else if (skins.has(id) || petHead(id) || modItems[id]?.t) {
    const file = `heads/${name}`;
    const res = await fetch(skins.get(id) ?? petHead(id) ?? `https://textures.minecraft.net/texture/${modItems[id].t}`);
    if (!res.ok) {
      missing.push(id);
      continue;
    }
    manifest.items[id] = { file, size: headIso(Buffer.from(await res.arrayBuffer()), path.join(outDir, file)), source: "head" };
  } else if (fromMinecraft(map.vanilla?.[id])) {
    const file = `minecraft/${map.vanilla[id].slice("minecraft:".length).replace("/", "_")}.png`;
    manifest.items[id] = { file, size: copyTexture(fromMinecraft(map.vanilla[id]), path.join(outDir, file)), source: "minecraft" };
  } else {
    const file = `vanilla/${name}`;
    const size = vanillaTexture(id, path.join(outDir, file));
    if (size) manifest.items[id] = { file, size, source: "minecraft" };
    else missing.push(id);
  }
}

// HOTM tiles: FurfSky draws abilities, Core of the Mountain and a few key perks as nodes (one per tree position, tier
// 1-10 and column 1-7, and state); other perks are connector lines, which the site does not use.
const layout = path.join(furfAssets, "cittofirmgenerated/models/item/ui/skyblock_menu");
for (const f of fs.readdirSync(layout).filter((f) => /^hotm_\d+_\d+_[a-z]+\.json$/.test(f))) {
  const tex = furfTexture(`cittofirmgenerated:item/ui/skyblock_menu/${f.replace(".json", "")}`);
  if (!tex || !/^hotm_(\d+_\d+|core)_/.test(path.basename(tex))) continue;
  const file = `hotm/${path.basename(tex)}`;
  if (!fs.existsSync(path.join(outDir, file))) copyTexture(tex, path.join(outDir, file));
  manifest.hotm[f.replace(/^hotm_|\.json$/g, "")] = file;
}

const writeManifest = () => fs.writeFileSync(path.join(root, "src/data/icons.generated.json"), JSON.stringify(manifest, null, 1) + "\n");
writeManifest();

// Keep only what the built site references.
execSync("npx astro build", { cwd: root, stdio: "ignore" });
const used = new Set();
for (const f of fs.readdirSync(path.join(root, "dist"), { recursive: true }).filter((f) => f.endsWith(".html"))) {
  for (const m of fs.readFileSync(path.join(root, "dist", f), "utf8").matchAll(/\/icons\/([a-z0-9_/.-]+\.png)/g)) used.add(m[1]);
}
for (const [id, t] of Object.entries(manifest.items)) if (playerItems.has(id)) used.add(t.file);
for (const [id, t] of Object.entries(manifest.items)) if (!used.has(t.file)) delete manifest.items[id];
for (const [key, file] of Object.entries(manifest.hotm)) if (!used.has(file)) delete manifest.hotm[key];
for (const f of fs.readdirSync(outDir, { recursive: true }).filter((f) => f.endsWith(".png"))) {
  if (!used.has(f.split(path.sep).join("/"))) fs.rmSync(path.join(outDir, f));
}
writeManifest();

const files = fs.readdirSync(outDir, { recursive: true }).filter((f) => f.endsWith(".png"));
const bytes = files.reduce((n, f) => n + fs.statSync(path.join(outDir, f)).size, 0);
const count = (s) => Object.values(manifest.items).filter((t) => t.source === s).length;
console.log(
  `Used: ${count("furfsky")} FurfSky, ${count("hypixel")} Hypixel pack, ${count("head")} head skins, ${count("minecraft")} Minecraft, ${Object.keys(manifest.hotm).length} HOTM tiles; ${files.length} files, ${bytes} bytes`,
);
console.log(`In no source (fallback icon): ${missing.join(", ")}`);
