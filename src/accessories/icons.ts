// Accessory icons resolved at build time from the site's texture table, so the page ships only the ones it shows.
import generated from "../data/icons.generated.json";
import type { Catalog } from "./calc";
import { RECOMBOBULATOR } from "./calc";

type Entry = { file: string; size: number; source?: string };
export type IconTable = Record<string, { src: string; smooth: boolean }>;

export function accessoryIcons(catalog: Catalog): IconTable {
  const site = generated.items as Record<string, Entry>;
  const out: IconTable = {};
  for (const id of [...catalog.items.map((a) => a.id), RECOMBOBULATOR]) {
    const s = site[id];
    if (s) out[id] = { src: `/icons/${s.file}`, smooth: s.source === "head" };
  }
  return out;
}
