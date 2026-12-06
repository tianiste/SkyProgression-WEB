// The Bestiary families the planner uses: every family in src/data/bestiary.json (read through ISLANDS in
// src/lib/bestiary.ts, the same table as the player Bestiary tab), with the site's own activity, starting kills per hour
// and icon for each.
//
// Kills per hour are not measured: there is no data source for them yet. They are rough estimates that every player
// should replace with their own (the page lets them).
import { ISLANDS } from "../lib/bestiary";
import { MOBS } from "../magic-find/mobs";
import type { FamilyInput } from "./hunt";
import { isCritter } from "./critters";


export type ActivityId = "combat" | "dungeons" | "kuudra" | "mining" | "foraging" | "hunting" | "farming" | "fishing" | "events" | "other";

/** Activities in button order. `doing` finishes "20 min …" in that activity's terms. */
export const ACTIVITIES: { id: ActivityId; name: string; doing: string }[] = [
  { id: "combat", name: "Combat", doing: "fighting" },
  { id: "dungeons", name: "Dungeons", doing: "in Dungeons" },
  { id: "kuudra", name: "Kuudra", doing: "in Kuudra" },
  { id: "mining", name: "Mining", doing: "in the mines" },
  { id: "foraging", name: "Foraging", doing: "on foraging islands" },
  { id: "hunting", name: "Hunting", doing: "hunting" },
  { id: "farming", name: "Farming", doing: "killing pests" },
  { id: "fishing", name: "Fishing", doing: "fishing" },
  { id: "events", name: "Events", doing: "at the event" },
  { id: "other", name: "Other", doing: "" },
];

/**
 * Island id in src/data/bestiary.json -> the activity a player is doing to get those kills, and the place name the page
 * shows. One table, so a new island is one line. Critters are Hunting wherever they live.
 *   - Every fishing/* island is Fishing, including the Spooky Festival and Winter sea creatures: you fish them.
 *   - The Farming Islands' animals are killed with a weapon, so they are Combat; Farming is the Garden's pests.
 *   - Mining and Foraging are the mobs of those islands, fought while you are there.
 *   - Lotus Atoll: left as Other; which activity its mobs belong to is not clear.
 */
const LOCATION: Record<string, { activity: ActivityId; place?: string }> = {
  dynamic: { activity: "combat" },
  hub: { activity: "combat" },
  farming_1: { activity: "combat" },
  combat_1: { activity: "combat" },
  combat_3: { activity: "combat" },
  crimson_isle: { activity: "combat" },
  catacombs: { activity: "dungeons" },
  kuudra: { activity: "kuudra" },
  mining_2: { activity: "mining" },
  mining_3: { activity: "mining" },
  crystal_hollows: { activity: "mining" },
  foraging_1: { activity: "foraging" },
  foraging_2: { activity: "foraging" },
  foraging_3: { activity: "foraging" },
  garden: { activity: "farming" },
  "fishing/fishing": { activity: "fishing", place: "Water" },
  "fishing/lava": { activity: "fishing", place: "Lava" },
  "fishing/spooky_festival": { activity: "fishing", place: "Spooky Festival" },
  "fishing/fishing_festival": { activity: "fishing", place: "Fishing Festival" },
  "fishing/winter": { activity: "fishing", place: "Winter" },
  "fishing/backwater_bayou": { activity: "fishing", place: "Backwater Bayou" },
  mythological_creatures: { activity: "events", place: "Mythological (Diana)" },
  spooky_festival: { activity: "events" },
  jerry: { activity: "events", place: "Jerry's Workshop" },
  "safari/cavern_biome": { activity: "hunting", place: "Safari: Cavern" },
  "safari/forest_biome": { activity: "hunting", place: "Safari: Forest" },
  "safari/haunted_biome": { activity: "hunting", place: "Safari: Haunted" },
  "safari/icy_biome": { activity: "hunting", place: "Safari: Icy" },
  lotus_atoll: { activity: "other" },
};

/**
 * Starting kills per hour (estimates, not measured): about the family's last tier over this many hours, so rare families
 * with low caps come out slow. Private Island and Farming Islands mobs are plentiful, so they max in an hour or two.
 */
const HOURS_TO_MAX: Record<string, number> = { dynamic: 1, farming_1: 2 };
const DEFAULT_HOURS = 60;
const CRITTER_HOURS = 10;

/** Hand estimates by family name, where cap over hours is far off. Magic Find mobs use their mobs.ts guess. */
const KPH: Record<string, number> = {
  "Minos Hunter": 40,
  Minotaur: 25,
  "Gaia Construct": 25,
  Sphinx: 10,
  Harpy: 25,
  "Stranded Nymph": 30,
  Manticore: 2,
  "King Minos": 1,
  "Fiery Scuttler": 15,
  Ragnarok: 1,
  Plhlegblast: 1,
  "Tiger Shark": 20,
};

/** Icons the site already has, by family name. Everything else shows its initial. */
const ICON: Record<string, string> = {
  Ghost: "SORROW",
  "Minos Hunter": "MINOS_HUNTER_HELMET",
  Minotaur: "SHARD_MINOTAUR",
  "Minos Champion": "MINOS_RELIC",
  Manticore: "MANTICORE_CLAW",
  Thunder: "THUNDER_HELMET",
  "Great White Shark": "SHARK_SCALE_HELMET",
  "Tiger Shark": "SHARP_SHARK_TOOTH_NECKLACE",
  Bal: "SHARD_BAL",
  Flitter: "SHARD_FLITTER",
  Gemzie: "SHARD_GEMZIE",
  Hideonleaf: "SHARD_HIDEONLEAF",
  Hideonsun: "SHARD_HIDEONSUN",
  Snoozle: "SHARD_SNOOZLE",
  Hewver: "SHARD_HEWVER",
  Chuckwalla: "SHARD_CHUCKWALLA",
  Hivethief: "SHARD_HIVETHIEF",
  Hideonfloor: "SHARD_HIDEONFLOOR",
  Hideonwall: "SHARD_HIDEONWALL",
  Hideyho: "SHARD_HIDEYHO",
  Parakeet: "SHARD_PARAKEET",
  Billygoat: "SHARD_BILLYGOAT",
};

export interface FamilyInfo {
  /** "<island id>/<name>": names repeat across islands (Bat, Enderman). */
  id: string;
  /** Island id in src/data/bestiary.json; with the name, the key of the guide's tip. */
  islandId: string;
  /** Fishing level a sea creature needs (the wiki's, through src/data/bestiary.json). */
  fishing?: number;
  name: string;
  activity: ActivityId;
  /** Place shown on the card and used by the island filter and the One island goal. */
  island: string;
  /** Starting estimate, not measured. */
  guessKph: number;
  icon?: string;
  thresholds: number[];
  keys: string[];
}

const round = (n: number) => (n >= 10 ? Math.round(n) : Math.max(0.5, Math.round(n * 2) / 2));

export const FAMILIES: FamilyInfo[] = ISLANDS.flatMap((island) =>
  island.families.map((f) => {
    const loc = LOCATION[island.id] ?? { activity: "other" as const };
    const critter = isCritter(f.tiers);
    const mob = MOBS.find((m) => m.bestiary === f.name);
    const hours = critter ? CRITTER_HOURS : (HOURS_TO_MAX[island.id] ?? DEFAULT_HOURS);
    const last = f.tiers[f.tiers.length - 1] ?? 1;
    return {
      id: `${island.id}/${f.name}`,
      islandId: island.id,
      name: f.name,
      ...(f.wiki?.sea?.fishing ? { fishing: f.wiki.sea.fishing } : {}),
      activity: critter ? "hunting" : loc.activity,
      island: loc.place ?? island.name,
      guessKph: KPH[f.name] ?? mob?.killsPerHour ?? round(last / hours),
      ...(ICON[f.name] ? { icon: ICON[f.name] } : {}),
      thresholds: f.tiers,
      keys: f.keys,
    };
  }),
);

const BY_ID = new Map(FAMILIES.map((f) => [f.id, f]));
export const family = (id: string) => BY_ID.get(id);
export const activityName = (id: string) => ACTIVITIES.find((a) => a.id === id)?.name ?? id;

/** Activities that have families, in button order. */
export const USED_ACTIVITIES = ACTIVITIES.filter((a) => FAMILIES.some((f) => f.activity === a.id));

/** The family of a Magic Find planner mob (mobs.ts names its family by name). */
export const familyByName = (name: string) => FAMILIES.find((f) => f.name === name);

/** Kills on a family summed over its mobs, from the profile's bestiary.kills. */
export function familyKills(f: FamilyInfo, kills: Record<string, unknown>): number {
  return f.keys.reduce((t, k) => t + (Number(kills[k]) || 0), 0);
}

/**
 * Planner input for every family from kills and kills per hour (the player's or the estimate). Sea creatures above the
 * player's Fishing level are locked, as on the player tab; an unknown level locks nothing.
 */
export function familyInputs(kills: Record<string, number>, kph: Record<string, number>, fishing: number | null = null): FamilyInput[] {
  return FAMILIES.map((f) => ({
    id: f.id,
    name: f.name,
    activity: f.activity,
    island: f.island,
    kph: kph[f.id] ?? f.guessKph,
    kills: kills[f.id] ?? 0,
    thresholds: f.thresholds,
    ...(fishing !== null && f.fishing !== undefined && fishing < f.fishing ? { locked: true } : {}),
  }));
}
