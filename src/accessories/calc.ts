// Magical Power per coin: which accessory to get next. Pure functions over the catalog (src/data/accessories.json),
// live prices and what the player owns, so they can be tested without a browser.

export type Rarity = "COMMON" | "UNCOMMON" | "RARE" | "EPIC" | "LEGENDARY" | "MYTHIC" | "DIVINE" | "SPECIAL" | "VERY_SPECIAL";
export type RecipeKind = "craft" | "forge" | "shop" | "trade";

export interface Recipe {
  kind: RecipeKind;
  /** Ingredient id -> quantity; COINS is a coin cost. */
  parts: Record<string, number>;
  hours?: number;
}

export interface Accessory {
  id: string;
  name: string;
  rarity: Rarity;
  /** Soulbound: a quest, race or milestone reward that can never be bought from another player. */
  soulbound?: "solo" | "coop";
  /** Gives no Magical Power (NotEnoughUpdates' ignored list). */
  noMp?: boolean;
  /** Hypixel's "how to get it" line, as plain text. */
  obtain: string;
  requirement?: string;
  recipes?: Recipe[];
  wiki?: string;
}

export interface Catalog {
  generatedAt: string;
  families: string[][];
  items: Accessory[];
  ingredientNames: Record<string, string>;
}

/** Magical Power by rarity (Hypixel wiki, Accessory Bag). */
export const MP: Record<Rarity, number> = {
  COMMON: 3,
  UNCOMMON: 5,
  RARE: 8,
  EPIC: 12,
  LEGENDARY: 16,
  MYTHIC: 22,
  DIVINE: 22,
  SPECIAL: 3,
  VERY_SPECIAL: 5,
};
export const RARITY_ORDER: Rarity[] = ["COMMON", "UNCOMMON", "RARE", "EPIC", "LEGENDARY", "MYTHIC", "DIVINE", "SPECIAL", "VERY_SPECIAL"];
/** The rarity a Recombobulator 3000 gives. */
export const RECOMB_NEXT: Partial<Record<Rarity, Rarity>> = { COMMON: "UNCOMMON", UNCOMMON: "RARE", RARE: "EPIC", EPIC: "LEGENDARY", LEGENDARY: "MYTHIC", MYTHIC: "DIVINE", SPECIAL: "VERY_SPECIAL" };
export const RECOMBOBULATOR = "RECOMBOBULATOR_3000";

/** Magical Power of one accessory at a rarity. The Hegemony Artifact counts twice; the Rift Prism is a flat 11. */
export function mpOf(id: string, rarity: Rarity, noMp = false): number {
  if (noMp) return 0;
  if (id === "RIFT_PRISM") return 11;
  return (MP[rarity] ?? 0) * (id === "HEGEMONY_ARTIFACT" ? 2 : 1);
}

export type Market = "bazaar" | "ah";
export interface Quote {
  /** Instant-buy price per unit. */
  buy: number;
  market: Market;
}
export type Quotes = Record<string, Quote>;

/** One accessory the player has: in the bag (counts) or stored elsewhere (counts once moved into the bag). */
export interface OwnedCopy {
  id: string;
  rarity?: Rarity;
  recombobulated: boolean;
  where: string;
}

export interface Owned {
  /** Copies in the accessory bag. */
  bag: OwnedCopy[];
  /** Copies anywhere else that was readable (inventory, ender chest, backpacks, vault). */
  elsewhere: OwnedCopy[];
}

export type Method = "stored" | "bazaar" | "ah" | RecipeKind | "earn" | "recomb" | "none";

export interface CostLine {
  id: string;
  name: string;
  qty: number;
  /** Total for the line; 0 for an item the player already has. */
  coins: number;
  /** "owned": the player has it but it has no market price, so it is counted as 0. */
  how: "bazaar" | "ah" | "craft" | "owned" | "coins";
  /** The player already has this ingredient; it still costs what it would sell for. */
  yours?: boolean;
}

export interface Row {
  key: string;
  id: string;
  name: string;
  rarity: Rarity;
  /** Magical Power it adds now, after what the family already gives. */
  gain: number;
  /** Cheapest coin cost; null when nothing could price it. */
  cost: number | null;
  method: Method;
  /** What the cheapest way is made of (recipes) or a note. */
  lines: CostLine[];
  /** Buying it outright: the Auction House lowest BIN or the Bazaar instant-buy price; null when it isn't sold. */
  buy: number | null;
  buyMarket?: Market;
  perMp: number | null;
  family: string;
  /** Owned family member this replaces, if any. */
  replaces?: string;
  soulbound?: "solo" | "coop";
  obtain: string;
  requirement?: string;
  wiki?: string;
  where?: string;
  /** Recombobulate rows: how many owned accessories this applies to. */
  count?: number;
}

export interface Result {
  /** Magical Power of the accessories in the bag (one per family). */
  bagMp: number;
  counted: number;
  /** Rows that cost coins or are stored elsewhere. */
  rows: Row[];
  /** Soulbound accessories the player lacks: quests, races, milestones. */
  earn: Row[];
  /** Accessories in the bag that a family member above them makes useless. */
  duplicates: { id: string; name: string; by: string }[];
}

export class Index {
  readonly byId = new Map<string, Accessory>();
  readonly familyOf = new Map<string, string>();
  readonly familyMembers = new Map<string, string[]>();
  readonly catalog: Catalog;
  constructor(catalog: Catalog) {
    this.catalog = catalog;
    for (const a of catalog.items) this.byId.set(a.id, a);
    for (const f of catalog.families) {
      for (const id of f) this.familyOf.set(id, f[0]!);
      this.familyMembers.set(f[0]!, f);
    }
  }
  family(id: string): string {
    return this.familyOf.get(id) ?? id;
  }
  name(id: string): string {
    return this.byId.get(id)?.name ?? this.catalog.ingredientNames[id] ?? id;
  }
}

/** Best Magical Power each family has in the bag, the copy giving it, and the copies it makes useless. */
export function bagFamilies(ix: Index, bag: OwnedCopy[]) {
  const best = new Map<string, { copy: OwnedCopy; mp: number }>();
  const duplicates: Result["duplicates"] = [];
  for (const copy of bag) {
    const a = ix.byId.get(copy.id);
    const mp = mpOf(copy.id, copy.rarity ?? a?.rarity ?? "COMMON", a?.noMp);
    const fam = ix.family(copy.id);
    const old = best.get(fam);
    if (!old || mp > old.mp) {
      if (old && old.copy.id !== copy.id) duplicates.push({ id: old.copy.id, name: ix.name(old.copy.id), by: ix.name(copy.id) });
      best.set(fam, { copy, mp });
    } else if (old.copy.id !== copy.id) duplicates.push({ id: copy.id, name: ix.name(copy.id), by: ix.name(old.copy.id) });
  }
  return { best, duplicates };
}

/** Unit price: Bazaar instant-buy first, then the Auction House lowest BIN. */
function unit(quotes: Quotes, id: string): Quote | undefined {
  const q = quotes[id];
  return q && q.buy > 0 ? q : undefined;
}

interface Priced {
  coins: number;
  method: Method;
  lines: CostLine[];
}

/**
 * Cheapest way to have one accessory: owned elsewhere, buy it, or make it with the cheapest recipe (ingredients bought,
 * or crafted in turn, up to four levels: Relic -> Artifact -> Ring -> Talisman). Every ingredient costs its market price,
 * also one the player already owns (the lower tier being upgraded): using it gives up what it would sell for. Only an
 * owned ingredient with no price and no recipe counts as 0.
 */
export function cheapest(ix: Index, id: string, quotes: Quotes, have: Set<string>, depth = 0): Priced | null {
  const a = ix.byId.get(id);
  const options: Priced[] = [];
  const q = unit(quotes, id);
  if (q) options.push({ coins: q.buy, method: q.market, lines: [] });
  if (a && depth < 4) {
    for (const r of a.recipes ?? []) {
      let total = 0;
      const lines: CostLine[] = [];
      let ok = true;
      for (const [part, qty] of Object.entries(r.parts)) {
        if (part === "COINS") {
          total += qty;
          lines.push({ id: part, name: "Coins", qty, coins: qty, how: "coins" });
          continue;
        }
        const pq = unit(quotes, part);
        const sub = ix.byId.has(part) ? cheapest(ix, part, quotes, have, depth + 1) : null;
        const buyCost = pq ? pq.buy * qty : Infinity;
        const subCost = sub ? sub.coins * qty : Infinity;
        const yours = have.has(part) || undefined;
        if (!Number.isFinite(buyCost) && !Number.isFinite(subCost)) {
          if (yours) {
            lines.push({ id: part, name: ix.name(part), qty, coins: 0, how: "owned", yours });
            continue;
          }
          ok = false;
          break;
        }
        if (buyCost <= subCost) lines.push({ id: part, name: ix.name(part), qty, coins: buyCost, how: pq!.market, yours });
        else lines.push({ id: part, name: ix.name(part), qty, coins: subCost, how: "craft", yours });
        total += Math.min(buyCost, subCost);
      }
      if (ok) options.push({ coins: total, method: r.kind, lines });
    }
  }
  if (!options.length) return null;
  return options.reduce((x, y) => (y.coins < x.coins ? y : x));
}

export function evaluate(ix: Index, owned: Owned, quotes: Quotes): Result {
  const { best, duplicates } = bagFamilies(ix, owned.bag);
  const bagMp = [...best.values()].reduce((t, b) => t + b.mp, 0);
  const inBag = new Set(owned.bag.map((c) => c.id));
  const stored = new Map<string, OwnedCopy>();
  for (const c of owned.elsewhere) if (!inBag.has(c.id) && !stored.has(c.id)) stored.set(c.id, c);
  const have = new Set([...inBag, ...stored.keys()]);
  const rows: Row[] = [];
  const earn: Row[] = [];

  for (const a of ix.catalog.items) {
    if (a.noMp || inBag.has(a.id)) continue;
    const fam = ix.family(a.id);
    const current = best.get(fam);
    const copy = stored.get(a.id);
    const mp = mpOf(a.id, copy?.rarity ?? a.rarity);
    const gain = mp - (current?.mp ?? 0);
    if (gain <= 0) continue;
    const base: Row = {
      key: a.id,
      id: a.id,
      name: a.name,
      rarity: copy?.rarity ?? a.rarity,
      gain,
      cost: null,
      method: "none",
      lines: [],
      buy: null,
      perMp: null,
      family: fam,
      replaces: current ? ix.name(current.copy.id) : undefined,
      soulbound: a.soulbound,
      obtain: a.obtain,
      requirement: a.requirement,
      wiki: a.wiki,
    };
    if (copy) {
      rows.push({ ...base, cost: 0, perMp: 0, method: "stored", where: copy.where });
      continue;
    }
    if (a.soulbound) {
      earn.push({ ...base, method: "earn" });
      continue;
    }
    // Owned ingredients (the family's lower tier) are marked as yours but still priced at market value.
    const priced = cheapest(ix, a.id, quotes, have);
    const q = unit(quotes, a.id);
    rows.push(
      priced
        ? { ...base, cost: priced.coins, method: priced.method, lines: priced.lines, buy: q ? q.buy : null, buyMarket: q?.market, perMp: priced.coins / gain }
        : base,
    );
  }

  // Recombobulating what is already in the bag: one row per rarity (the Hegemony Artifact on its own: it counts twice).
  const recomb = unit(quotes, RECOMBOBULATOR);
  const groups = new Map<string, { rarity: Rarity; gain: number; ids: string[] }>();
  for (const { copy } of best.values()) {
    const a = ix.byId.get(copy.id);
    if (!a || a.noMp || copy.recombobulated || copy.id === "RIFT_PRISM") continue;
    const rarity = copy.rarity ?? a.rarity;
    const next = RECOMB_NEXT[rarity];
    if (!next) continue;
    const gain = mpOf(copy.id, next) - mpOf(copy.id, rarity);
    const key = copy.id === "HEGEMONY_ARTIFACT" ? `recomb:${copy.id}` : `recomb:${rarity}`;
    const g = groups.get(key) ?? { rarity, gain, ids: [] };
    g.ids.push(copy.id);
    groups.set(key, g);
  }
  for (const [key, g] of groups) {
    const one = g.ids.length === 1;
    rows.push({
      key,
      id: RECOMBOBULATOR,
      name: one ? `Recombobulate ${ix.name(g.ids[0]!)}` : `Recombobulate a ${title(g.rarity)} accessory`,
      rarity: g.rarity,
      gain: g.gain,
      cost: recomb ? recomb.buy : null,
      method: "recomb",
      lines: [],
      buy: recomb ? recomb.buy : null,
      buyMarket: recomb?.market,
      perMp: recomb ? recomb.buy / g.gain : null,
      family: key,
      obtain: one ? "One Recombobulator 3000 raises it one rarity." : `${g.ids.length} in your bag: ${g.ids.map((id) => ix.name(id)).join(", ")}.`,
      count: g.ids.length,
    });
  }
  return { bagMp, counted: best.size, rows, earn, duplicates };
}

export const title = (r: string) => r.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

export type SortKey = "perMp" | "gain" | "cost" | "name";
export type SourceFilter = "bazaar" | "ah" | "craft" | "recomb" | "stored";

export interface Filters {
  sort: SortKey;
  rarities: Rarity[];
  sources: SourceFilter[];
  /** Highest cost shown; 0 = any. */
  maxCost: number;
  search: string;
  /** Keep only the best row of each family (by the chosen sort). */
  onePerFamily: boolean;
  /** Show rows nothing could price. */
  unpriced: boolean;
}

export const DEFAULT_FILTERS: Filters = { sort: "perMp", rarities: [], sources: [], maxCost: 0, search: "", onePerFamily: true, unpriced: false };

export function sourceOf(r: Row): SourceFilter | null {
  switch (r.method) {
    case "bazaar":
    case "ah":
    case "recomb":
    case "stored":
      return r.method;
    case "craft":
    case "forge":
    case "shop":
    case "trade":
      return "craft";
    default:
      return null;
  }
}

const SORTS: Record<SortKey, (a: Row, b: Row) => number> = {
  perMp: (a, b) => (a.perMp ?? Infinity) - (b.perMp ?? Infinity) || b.gain - a.gain,
  gain: (a, b) => b.gain - a.gain || (a.perMp ?? Infinity) - (b.perMp ?? Infinity),
  cost: (a, b) => (a.cost ?? Infinity) - (b.cost ?? Infinity) || b.gain - a.gain,
  name: (a, b) => a.name.localeCompare(b.name),
};

export function applyFilters(rows: Row[], f: Filters): Row[] {
  const q = f.search.trim().toLowerCase();
  let out = rows.filter((r) => {
    if (r.cost === null && !f.unpriced) return false;
    if (f.rarities.length && !f.rarities.includes(r.rarity)) return false;
    if (f.sources.length) {
      const s = sourceOf(r);
      if (!s || !f.sources.includes(s)) return false;
    }
    if (f.maxCost > 0 && (r.cost ?? Infinity) > f.maxCost) return false;
    if (q && !r.name.toLowerCase().includes(q)) return false;
    return true;
  });
  out = out.sort(SORTS[f.sort]);
  if (f.onePerFamily) {
    const seen = new Set<string>();
    out = out.filter((r) => !seen.has(r.family) && seen.add(r.family));
  }
  return out;
}

/** Soulbound rows, most Magical Power first. */
export function sortEarn(rows: Row[], f: Pick<Filters, "rarities" | "search" | "onePerFamily">): Row[] {
  const q = f.search.trim().toLowerCase();
  let out = rows
    .filter((r) => (!f.rarities.length || f.rarities.includes(r.rarity)) && (!q || r.name.toLowerCase().includes(q)))
    .sort((a, b) => b.gain - a.gain || a.name.localeCompare(b.name));
  if (f.onePerFamily) {
    // Families earned step by step (Odger's teeth, Trophy Fishing) show their next step: the lowest tier still missing.
    const next = new Map<string, Row>();
    for (const r of [...out].sort((a, b) => a.gain - b.gain)) if (!next.has(r.family)) next.set(r.family, r);
    out = out.filter((r) => next.get(r.family) === r);
  }
  return out;
}

export interface Plan {
  /** The picks that count: one per family, the one adding the most. */
  counted: Row[];
  /** Picks a better pick of the same family makes pointless; they add no Magical Power and no cost. */
  covered: { row: Row; by: Row }[];
  gain: number;
  /** Cheapest way to get every counted pick that has a price. */
  cost: number;
  /** Counted picks that cost coins but nothing could price. */
  unpriced: number;
  /** Counted picks with no price because they are soulbound: earned, not bought. */
  earned: number;
}

/** What getting all the picked rows would add and cost. */
export function plan(rows: Row[], picked: ReadonlySet<string>): Plan {
  const best = new Map<string, Row>();
  const chosen = rows.filter((r) => picked.has(r.key));
  for (const r of chosen) {
    const old = best.get(r.family);
    if (!old || r.gain > old.gain || (r.gain === old.gain && (r.cost ?? Infinity) < (old.cost ?? Infinity))) best.set(r.family, r);
  }
  const counted = chosen.filter((r) => best.get(r.family) === r);
  return {
    counted,
    covered: chosen.filter((r) => best.get(r.family) !== r).map((row) => ({ row, by: best.get(row.family)! })),
    gain: counted.reduce((t, r) => t + r.gain, 0),
    cost: counted.reduce((t, r) => t + (r.cost ?? 0), 0),
    unpriced: counted.filter((r) => r.cost === null && r.method !== "earn").length,
    earned: counted.filter((r) => r.method === "earn").length,
  };
}
