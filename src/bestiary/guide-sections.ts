// Where the Bestiary guide covers each NEU island, and the guide's spelling of renamed families. Shared by the tips
// (src/lib/bestiary-tips.ts) and the guide's mob icons (src/lib/rehype-bestiary-icons.ts); no astro:content here, so the
// Markdown plugin can load it.

/** Guide sections per NEU island. Islands added after the guide have none. */
export const SECTIONS: Record<string, string[]> = {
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
export const ALIASES: Record<string, string> = {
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
