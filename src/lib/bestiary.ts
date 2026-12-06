/**
 * The Bestiary engine. Tiers come from a profile's kill counts (member.bestiary.kills) and NotEnoughUpdates' table in
 * src/data/bestiary.json: a family's tier is the number of its kill thresholds the summed kills of its keys have
 * reached. The ranking uses only facts from that file (kill thresholds, the wiki's mob health and fishing levels). No
 * source gives kill rates, so there is no time estimate: "least health" is the damage the next tier takes, not hours.
 */
import table from "../data/bestiary.json";

/** Facts about a family's mobs from the Official Hypixel SkyBlock Wiki, at the page revision given. */
export interface WikiFacts {
  page: string;
  revid?: number;
  /** Lowest and highest mob level and health across the family's mobs. */
  level?: [number, number];
  health?: [number, number];
  where?: string;
  /** Slayer tier, dungeon floor or other requirement for the mob to spawn. */
  condition?: string;
  sea?: { fishing?: number; weight?: number; rarity?: string; bait?: string };
}
export interface Family { name: string; keys: string[]; tiers: number[]; wiki?: WikiFacts }
export interface Island { id: string; name: string; families: Family[] }

export const ISLANDS = table.islands as Island[];
export const WIKI = "https://hypixelskyblock.minecraft.wiki";

/** Family tiers per Bestiary milestone (the wiki's Bestiary page). */
export const TIERS_PER_MILESTONE = 10;

export interface FamilyProgress {
  island: string;
  family: Family;
  kills: number;
  tier: number;
  max: number;
  /** Kills the next tier needs in all, or null when maxed. */
  next: number | null;
}

export function familyProgress(island: Island, f: Family, kills: Record<string, number>): FamilyProgress {
  const total = f.keys.reduce((n, k) => n + (Number(kills[k]) || 0), 0);
  const tier = f.tiers.filter((t) => total >= t).length;
  return { island: island.id, family: f, kills: total, tier, max: f.tiers.length, next: f.tiers[tier] ?? null };
}

export function allProgress(kills: Record<string, number>): FamilyProgress[] {
  return ISLANDS.flatMap((i) => i.families.map((f) => familyProgress(i, f, kills)));
}

export const killsLeft = (p: FamilyProgress) => (p.next === null ? 0 : p.next - p.kills);

/** Health to deal for the next tier: kills left times the family's weakest mob. Null when the wiki has no health. */
export const healthLeft = (p: FamilyProgress) => (p.family.wiki?.health ? killsLeft(p) * p.family.wiki.health[0] : null);

export type Order = "kills" | "health";

/**
 * Unfinished families the player can reach, best first. "kills": fewest kills to the next tier. "health": least
 * total health to the next tier, families without a wiki health last. Ties go to fewer kills, then island order.
 * A sea creature above the player's fishing level is out unless `locked` is set.
 */
export function rank(progress: FamilyProgress[], order: Order, fishing: number | null, locked = false): FamilyProgress[] {
  const open = progress.filter((p) => p.next !== null && (locked || !isLocked(p, fishing)));
  const key = (p: FamilyProgress) => (order === "health" ? (healthLeft(p) ?? Infinity) : killsLeft(p));
  return open
    .map((p, i) => ({ p, i }))
    .sort((a, b) => key(a.p) - key(b.p) || killsLeft(a.p) - killsLeft(b.p) || a.i - b.i)
    .map(({ p }) => p);
}

/** A sea creature the player cannot fish up yet. Unknown fishing level locks nothing. */
export function isLocked(p: FamilyProgress, fishing: number | null): boolean {
  const need = p.family.wiki?.sea?.fishing;
  return fishing !== null && need !== undefined && fishing < need;
}

/** Same-family key in a guide: lower case, letters only, no plural s. */
export const familyKey = (name: string) => name.toLowerCase().replace(/[^a-z]/g, "").replace(/s$/, "");
