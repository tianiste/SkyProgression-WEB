// Downloads what scripts/import-icons.mjs reads, checksum-verified, into <dir>: furfsky.zip, hypixel.zip, client.jar
// and mod-icons.json. Unzip the three archives yourself (the accessories workflow does).
// Usage: node scripts/fetch-icon-sources.mjs <dir>
// Versions come from the "sources" of src/data/icons.generated.json, so the icons stay on the same FurfSky Reborn and
// Minecraft versions until someone changes them there: FurfSky from its Modrinth version ID, the Minecraft client from
// Mojang's version manifest. The Hypixel pack is always the newest one the Hypixel API lists (highest pack format),
// and the mod's table is the one on the mod's main branch.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const dir = process.argv[2];
if (!dir) {
  console.error("Usage: node scripts/fetch-icon-sources.mjs <dir>");
  process.exit(1);
}
fs.mkdirSync(dir, { recursive: true });
const root = path.resolve(import.meta.dirname, "..");
const { sources } = JSON.parse(fs.readFileSync(path.join(root, "src/data/icons.generated.json"), "utf8"));

const furfsky = /Modrinth version (\w+)/.exec(sources.furfsky)?.[1];
const minecraft = /Minecraft (\S+) client/.exec(sources.minecraft)?.[1];
if (!furfsky || !minecraft) throw new Error(`Cannot read the FurfSky or Minecraft version from: ${JSON.stringify(sources)}`);

async function json(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res.json();
}

/** Downloads url to dir/name; sha1, when given, must match. */
async function download(url, name, sha1) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  const bytes = Buffer.from(await res.arrayBuffer());
  const got = crypto.createHash("sha1").update(bytes).digest("hex");
  if (sha1 && got !== sha1) throw new Error(`${name}: SHA-1 ${got}, expected ${sha1}`);
  fs.writeFileSync(path.join(dir, name), bytes);
  console.log(`${name}: ${bytes.length} bytes from ${url}`);
}

const furfFiles = (await json(`https://api.modrinth.com/v2/version/${furfsky}`)).files;
const furf = furfFiles.find((f) => f.primary) ?? furfFiles[0];
if (!furf) throw new Error(`Modrinth version ${furfsky} has no primary file`);
await download(furf.url, "furfsky.zip", furf.hashes.sha1);

const pack = (await json("https://api.hypixel.net/v2/resources/packs")).packs.find((p) => p.id === "SkyBlock");
const newest = pack?.versions.toSorted((a, b) => b.packFormat - a.packFormat)[0];
if (!newest) throw new Error("The Hypixel API lists no SkyBlock pack");
await download(newest.url, "hypixel.zip", newest.hash);

const manifest = await json("https://piston-meta.mojang.com/mc/game/version_manifest_v2.json");
const version = manifest.versions.find((v) => v.id === minecraft);
if (!version) throw new Error(`Minecraft ${minecraft} is not in Mojang's version manifest`);
const client = (await json(version.url)).downloads.client;
await download(client.url, "client.jar", client.sha1);

await download("https://raw.githubusercontent.com/tianiste/SkyProgression/main/src/main/resources/skyprogression-item-icons.json", "mod-icons.json");
