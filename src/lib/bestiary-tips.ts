// The Bestiary guide's tips per family, shared by the player Bestiary tab and the /bestiary/ planner. The tips are
// the first line of each mob in the guide, matched to NEU's families by name within the guide sections for that island,
// so the guide stays the only copy of the authors' text. Build time only (astro:content).
import { getEntry, render } from "astro:content";
import { ISLANDS, familyKey } from "./bestiary";
import { ALIASES, SECTIONS } from "../bestiary/guide-sections";

export interface Tip {
  text: string;
  anchor: string;
}

/**
 * Tips keyed "<island id>|<family name>" and the guide section (anchor) of each island it covers.
 */
export async function guideTips(): Promise<{ tips: Record<string, Tip>; sections: Record<string, string> }> {
  const guide = (await getEntry("guides", "bestiary"))!;
  const { headings } = await render(guide);
  // "- **Name** - tip" lines, by the section they are in.
  const bySection = new Map<string, Map<string, string>>();
  let section = "";
  for (const line of (guide.body ?? "").split("\n")) {
    const h = /^#{2,3} (.+)$/.exec(line);
    if (h) section = h[1]!.trim();
    const m = /^- \*\*(.+?)\*\* - (.+)$/.exec(line);
    if (m && section) {
      if (!bySection.has(section)) bySection.set(section, new Map());
      bySection.get(section)!.set(familyKey(ALIASES[m[1]!] ?? m[1]!), m[2]!.trim());
    }
  }
  // Rendered headings have typographic apostrophes (Spider’s Den).
  const slug = (text: string) => headings.find((h) => h.text.replace(/’/g, "'") === text)?.slug;

  const tips: Record<string, Tip> = {};
  const sections: Record<string, string> = {};
  for (const island of ISLANDS) {
    const names = SECTIONS[island.id] ?? [];
    const first = names.map(slug).find(Boolean);
    if (first) sections[island.id] = first;
    for (const f of island.families) {
      for (const name of names) {
        const text = bySection.get(name)?.get(familyKey(f.name));
        if (text) {
          tips[`${island.id}|${f.name}`] = { text, anchor: slug(name) ?? "" };
          break;
        }
      }
    }
  }
  return { tips, sections };
}
