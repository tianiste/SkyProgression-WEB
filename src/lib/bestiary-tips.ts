// The Bestiary guide's tips per family, shared by the player Bestiary tab and the /bestiary/ planner. The tips are
// the first line of each mob in the guide, matched to NEU's families by name within the guide sections for that island,
// so the guide stays the only copy of the authors' text. Build time only (astro:content).
import { getEntry, render } from "astro:content";
import { ISLANDS, familyKey } from "./bestiary";

export interface Tip {
  text: string;
  anchor: string;
}

/** Guide sections per NEU island. Islands added after the guide have none. */
const SECTIONS: Record<string, string[]> = {
  dynamic: ["Private Island"],
  hub: ["Hub"],
  farming_1: ["Farming Islands"],
  garden: ["Garden"],
  combat_1: ["Spider's Den"],
  combat_3: ["The End"],
  crimson_isle: ["Crimson Isle"],
  mining_2: ["Deep Caverns"],
  mining_3: ["Dwarven Mines"],
  crystal_hollows: ["Crystal Hollows"],
  foraging_1: ["The Park"],
  spooky_festival: ["Spooky Festival"],
  catacombs: ["The Catacombs (dungeons)"],
  kuudra: ["Kuudra"],
  mythological_creatures: ["Mythological"],
  jerry: ["Jerry"],
  "fishing/fishing": ["Water Fishing", "Hotspot Fishing"],
  "fishing/lava": ["Lava Fishing", "Hotspot Fishing"],
  "fishing/winter": ["Winter Fishing"],
  "fishing/fishing_festival": ["Fishing Festival (Sharks)"],
  "fishing/spooky_festival": ["Spooky Festival fishing"],
  "fishing/backwater_bayou": ["Backwater Bayou Fishing"],
};

/** The guide's name for a family the game has since renamed, or that NEU spells differently. */
const ALIASES: Record<string, string> = {
  "Brood Mother": "Broodmother",
  "Gravel Skeleton": "Flint Skeleton",
  "Endstone Protector": "End Stone Protector",
  Watcher: "Seer",
  "Millenia-Aged Blaze": "Millennia-Aged Blaze",
  Worm: "Stoneworm",
  "Angry Archeologist": "Angry Archaeologist",
  "Crypt Undead": "Undead",
  "Crypt Soulstealer": "Crypt Souleater",
  Phlegblast: "Plhlegblast",
  "Night Squid": "Inkling",
};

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
