/**
 * Bestiary tiers from a profile's kill counts (member.bestiary.kills), with NotEnoughUpdates' table in
 * src/data/bestiary.json (scripts/import-bestiary.mjs). A family's tier is the number of its kill thresholds the summed
 * kills of its keys have reached. This is a table lookup, not a rate model: kills say nothing about how long a mob takes.
 */
import table from "../data/bestiary.json";

export interface Family { name: string; keys: string[]; tiers: number[] }
export interface Island { id: string; name: string; families: Family[] }

export const ISLANDS = table.islands as Island[];

export interface FamilyProgress {
  island: string;
  name: string;
  kills: number;
  tier: number;
  max: number;
  /** Kills the next tier needs in all, or null when maxed. */
  next: number | null;
}

export function familyProgress(island: Island, f: Family, kills: Record<string, number>): FamilyProgress {
  const total = f.keys.reduce((n, k) => n + (Number(kills[k]) || 0), 0);
  const tier = f.tiers.filter((t) => total >= t).length;
  return { island: island.id, name: f.name, kills: total, tier, max: f.tiers.length, next: f.tiers[tier] ?? null };
}

export function allProgress(kills: Record<string, number>): FamilyProgress[] {
  return ISLANDS.flatMap((i) => i.families.map((f) => familyProgress(i, f, kills)));
}

/** Unfinished families, fewest kills to their next tier first. */
export function easiest(progress: FamilyProgress[]): FamilyProgress[] {
  return progress.filter((p) => p.next !== null).sort((a, b) => a.next! - a.kills - (b.next! - b.kills));
}

/** Same-family key in a guide: lower case, letters only, no plural s. */
export const familyKey = (name: string) => name.toLowerCase().replace(/[^a-z]/g, "").replace(/s$/, "");
