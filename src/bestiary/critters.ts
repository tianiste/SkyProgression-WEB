// Which Bestiary families are critters. No imports, so `npm test` runs it in Node as it is.

/**
 * NotEnoughUpdates' CRITTERS bracket sets (constants/bestiary.json "bracketSets"): critters, caught with Hunting tools,
 * use these and no other family does, so a family whose tiers start one of them is a critter. The table has no
 * bracket type of its own.
 */
const CRITTER_SETS = [
  [1, 5, 10, 20, 35, 50, 65, 85, 105, 125],
  [1, 5, 10, 15, 25, 40, 55, 70, 85, 100],
  [1, 5, 10, 15, 20, 25, 35, 45, 60, 75],
  [1, 3, 6, 10, 15, 20, 25, 30, 40, 50],
  [1, 2, 3, 4, 6, 8, 10, 15, 20, 25],
];
export const isCritter = (tiers: number[]) => tiers.length >= 5 && CRITTER_SETS.some((set) => tiers.every((t, i) => set[i] === t));
