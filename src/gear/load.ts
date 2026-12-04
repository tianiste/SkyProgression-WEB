/**
 * Build-time loading of the armor data. The files are optional so the site builds before they exist; the page then
 * shows an empty state. In `astro dev` only, a Git-ignored .gear-fixture/ folder with the same files stands in for missing
 * ones, for working on the page without the real data; it is never committed or built.
 */
import { readGear } from "./model";
import type { GearData } from "./model";
import generated from "../data/icons.generated.json";

const files = import.meta.glob<unknown>("../data/skyblock/{armor-sets,use-cases}.json", { eager: true, import: "default" });
const dev = import.meta.env.DEV ? import.meta.glob<unknown>("../../.gear-fixture/*.json", { eager: true, import: "default" }) : {};
const fixture = (name: string) => dev[`../../.gear-fixture/${name}`];

export function loadGear(): GearData {
  const armor = files["../data/skyblock/armor-sets.json"] ?? fixture("armor-sets.json");
  const uses = files["../data/skyblock/use-cases.json"] ?? fixture("use-cases.json");
  return readGear(armor, uses);
}

export type IconTable = Record<string, { src: string; smooth: boolean }>;

/** Textures for every item the page names, so the island ships only those. */
export function gearIcons(data: GearData): IconTable {
  const items = generated.items as Record<string, { file: string; size: number; source?: string }>;
  const ids = new Set<string>();
  for (const s of data.sets) for (const p of s.pieces) ids.add(p.id);
  for (const u of data.uses) for (const st of [...u.steps, ...Object.values(u.sets).flat()]) st.items.forEach((i) => ids.add(i));
  const out: IconTable = {};
  for (const id of ids) {
    const t = items[id];
    if (t) out[id] = { src: `/icons/${t.file}`, smooth: t.source === "head" };
  }
  return out;
}
