/**
 * Build-time loading of the armor data. The files are optional so the site builds before they exist; the page then
 * shows an empty state.
 */
import { readGear } from "./model";
import type { GearData } from "./model";
import generated from "../data/icons.generated.json";

const files = import.meta.glob<unknown>("../data/skyblock/{armor-sets,use-cases,enchants}.json", { eager: true, import: "default" });

export function loadGear(): GearData {
  const armor = files["../data/skyblock/armor-sets.json"];
  const uses = files["../data/skyblock/use-cases.json"];
  return readGear(armor, uses, files["../data/skyblock/enchants.json"]);
}

export type IconTable = Record<string, { src: string; smooth: boolean }>;

/** Textures for every item the page names, so the island ships only those. */
export function gearIcons(data: GearData): IconTable {
  const items = generated.items as Record<string, { file: string; size: number; source?: string }>;
  const ids = new Set<string>();
  for (const s of data.sets) for (const p of s.pieces) ids.add(p.id);
  for (const st of [...data.uses.flatMap((u) => u.steps), ...Object.values(data.setNotes).flat()]) st.items.forEach((i) => ids.add(i));
  const out: IconTable = {};
  for (const id of ids) {
    const t = items[id];
    if (t) out[id] = { src: `/icons/${t.file}`, smooth: t.source === "head" };
  }
  return out;
}
