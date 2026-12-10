/** The fields of a stat ledger a bar's maximum depends on (a subset of LedgerHead in ./player). */
interface Head { stat: string; attainable: number | null; attainableKnown: number; wikiMax?: number | null }

/**
 * The community wiki's theoretical maximum for the whole account (every best source at once), from each stat page's
 * "Theoretical maximum" section on hypixelskyblock.minecraft.wiki, read 2026-12-10. The service sends the same numbers as
 * `wikiMax`; this copy covers a service that predates the field. Mining Speed is flat (45,760 with Mining Speed Boost).
 * Gemstone Spread (a formula), Block Fortune, Mining Wisdom, Heat Resistance, cooldown and powder have no wiki total.
 */
const WIKI_MAX: Record<string, number> = {
  MINING_SPEED: 11440, MINING_FORTUNE: 3530.5, GEMSTONE_FORTUNE: 589, ORE_FORTUNE: 370, DWARVEN_METAL_FORTUNE: 150,
  MINING_SPREAD: 1964.76, PRISTINE: 21.35, COLD_RESISTANCE: 210.65, BREAKING_POWER: 12,
};

/** The wiki maximum a bar ends at when this loadout's own maximum is unknown; null when that is known or the wiki has none. */
export function wikiMaxOf(l: Head): number | null {
  if (l.attainable !== null) return null;
  const wiki = l.wikiMax ?? WIKI_MAX[l.stat] ?? null;
  return wiki === null ? null : Math.max(wiki, l.attainableKnown);
}

/** The end of a stat's bar: this loadout's maximum, else the wiki maximum, else the known lower bound. */
export function maxOf(l: Head): number {
  return l.attainable ?? wikiMaxOf(l) ?? l.attainableKnown;
}
