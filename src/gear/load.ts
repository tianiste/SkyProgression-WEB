/**
 * Build-time loading of the armor data. The files are optional so the site builds before they exist; the page then
 * shows an empty state.
 */
import { readGear } from "./model";
import type { GearData } from "./model";
import { indexItems } from "./split";
import type { GearIndex, IconTable } from "./split";
import generated from "../data/icons.generated.json";

export type { IconTable } from "./split";

const files = import.meta.glob<unknown>("../data/skyblock/{armor-sets,use-cases,enchants}.json", { eager: true, import: "default" });

export function loadGear(): GearData {
  const armor = files["../data/skyblock/armor-sets.json"];
  const uses = files["../data/skyblock/use-cases.json"];
  return readGear(armor, uses, files["../data/skyblock/enchants.json"]);
}

/** Textures for every item the index names, so the island ships only those. */
export function gearIcons(index: GearIndex): IconTable {
  const items = generated.items as Record<string, { file: string; size: number; source?: string }>;
  const out: IconTable = {};
  for (const id of indexItems(index)) {
    const t = items[id];
    if (t) out[id] = { src: `/icons/${t.file}`, smooth: t.source === "head" };
  }
  return out;
}
