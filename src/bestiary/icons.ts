// Family icons, resolved at build time like the Magic Find planner's (src/magic-find/icons.ts): the site's own
// texture first, then the planner's extra icons. Families with no fitting item show their initial instead.
import generated from "../data/icons.generated.json";
import extra from "../magic-find/icons.json";
import { FAMILIES } from "./families";

type Entry = { file: string; size: number; source?: string };
export type FamilyIcons = Record<string, { src: string; smooth: boolean }>;

export function familyIcons(): FamilyIcons {
  const site = generated.items as Record<string, Entry>;
  const own = extra.items as Record<string, Entry>;
  const out: FamilyIcons = {};
  for (const f of FAMILIES) {
    if (!f.icon) continue;
    const s = site[f.icon];
    const o = own[f.icon];
    if (s) out[f.id] = { src: `/icons/${s.file}`, smooth: s.source === "head" };
    else if (o) out[f.id] = { src: `/magic-find/icons/${o.file}`, smooth: o.source === "head" };
  }
  return out;
}
