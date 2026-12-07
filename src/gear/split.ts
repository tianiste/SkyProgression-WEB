/**
 * The armor page ships in two parts. The island's props carry only a small index: what the grid, search, filter and
 * Progression panel need. Stats, set bonuses and the other facts the comparison shows are a static JSON file
 * (/gear/sets.json) the island fetches once a set is picked. Type-only imports keep this file runnable by `npm test`.
 */
import type { ArmorSet, GearData, Source, Stats, Step, UseCase } from "./model";

/** One set as the grid knows it. */
export interface SetSummary {
  id: string;
  name: string;
  full: string;
  rarity?: string;
  uses: string[];
  icon?: string;
  single?: boolean;
  /** Lower-cased piece names, joined by "|", for search. */
  pieces: string;
}

/** What the comparison shows for one set; empty lists and unknown values are left out of the file. */
export interface SetDetail {
  stats: Stats | null;
  /** Each piece's slot and stats, for the part tabs. */
  pieces: { slot: string; stats: Stats | null }[];
  bonus: ArmorSet["bonus"];
  stars?: string;
  gemSlots: string[];
  obtain: string[];
  sources: Source[];
}

export interface GearIndex {
  sets: SetSummary[];
  uses: UseCase[];
  setNotes: Record<string, Step[]>;
}

export type IconTable = Record<string, { src: string; smooth: boolean }>;

/**
 * The index and icon table as the island's one string prop. Sets and icons are tab-separated rows rather than JSON
 * objects: Astro writes props into an HTML attribute, where every quote becomes "&quot;", and the rows have none.
 */
export function packIndex(index: GearIndex, icons: IconTable): string {
  const rows = (r: string[][]) => r.map((f) => f.map(field).join("\t")).join("\n");
  return JSON.stringify({
    sets: rows(index.sets.map((s) => [s.id, s.name, s.full === s.name ? "" : s.full, s.rarity ?? "", s.uses.join(","), s.icon ?? "", s.single ? "1" : "", s.pieces])),
    icons: rows(Object.entries(icons).map(([id, t]) => [id, t.src, t.smooth ? "1" : ""])),
    uses: index.uses,
    setNotes: index.setNotes,
  });
}

export function unpackIndex(packed: string): { index: GearIndex; icons: IconTable } {
  const p = JSON.parse(packed) as { sets: string; icons: string; uses: UseCase[]; setNotes: Record<string, Step[]> };
  const rows = (t: string) => (t ? t.split("\n").map((l) => l.split("\t")) : []);
  const sets = rows(p.sets).map(([id = "", name = "", full, rarity, uses, icon, single, pieces = ""]): SetSummary => {
    const s: SetSummary = { id, name, full: full || name, uses: uses ? uses.split(",") : [], pieces };
    if (rarity) s.rarity = rarity;
    if (icon) s.icon = icon;
    if (single) s.single = true;
    return s;
  });
  const icons: IconTable = {};
  for (const [id = "", src = "", smooth] of rows(p.icons)) icons[id] = { src, smooth: !!smooth };
  return { index: { sets, uses: p.uses, setNotes: p.setNotes }, icons };
}

/** A separator inside a field would shift the columns; none of the data has one, but a stray one becomes a space. */
const field = (f: string) => f.replace(/[\t\n]/g, " ");
const item = (f: string) => f.replace(/[\t\n|,]/g, " ");

/** A set as the comparison uses it: the summary plus its detail once loaded. */
export type ComparedSet = SetSummary & { detail?: SetDetail };

export function gearIndex(data: GearData): GearIndex {
  return {
    sets: data.sets.map((s) => {
      const out: SetSummary = {
        id: s.id,
        name: s.name,
        full: s.full,
        uses: s.uses.map(item),
        pieces: s.pieces.map((p) => item(p.name.toLowerCase())).join("|"),
      };
      if (s.rarity) out.rarity = s.rarity;
      if (s.icon) out.icon = s.icon;
      if (s.single) out.single = true;
      return out;
    }),
    uses: data.uses,
    setNotes: data.setNotes,
  };
}

/** Every item the index names (set icons and advice items), so the props carry only those textures. */
export function indexItems(index: GearIndex): Set<string> {
  const ids = new Set<string>();
  for (const s of index.sets) if (s.icon) ids.add(s.icon);
  for (const st of [...index.uses.flatMap((u) => u.steps), ...Object.values(index.setNotes).flat()]) st.items.forEach((i) => ids.add(i));
  return ids;
}

export function gearDetails(data: GearData): Record<string, SetDetail> {
  const out: Record<string, SetDetail> = {};
  for (const s of data.sets) {
    out[s.id] = {
      stats: s.stats,
      pieces: s.pieces.map((p) => ({ slot: p.slot, stats: p.stats })),
      bonus: s.bonus,
      ...(s.stars ? { stars: s.stars } : {}),
      gemSlots: s.gemSlots,
      obtain: s.obtain,
      sources: s.sources,
    };
  }
  return out;
}

/** Reads /gear/sets.json leniently: a set missing from it, or with a malformed entry, simply has no detail. */
export function readDetails(x: unknown): Record<string, SetDetail> {
  if (!x || typeof x !== "object" || Array.isArray(x)) return {};
  const out: Record<string, SetDetail> = {};
  for (const [id, v] of Object.entries(x as Record<string, unknown>)) {
    if (!v || typeof v !== "object") continue;
    const d = v as Partial<SetDetail>;
    out[id] = {
      stats: d.stats ?? null,
      pieces: Array.isArray(d.pieces) ? d.pieces : [],
      bonus: Array.isArray(d.bonus) ? d.bonus : [],
      ...(typeof d.stars === "string" ? { stars: d.stars } : {}),
      gemSlots: Array.isArray(d.gemSlots) ? d.gemSlots : [],
      obtain: Array.isArray(d.obtain) ? d.obtain : [],
      sources: Array.isArray(d.sources) ? d.sources : [],
    };
  }
  return out;
}

/** The search the grid runs: set name, official name or any piece name contains the query. */
export const matchesQuery = (s: SetSummary, q: string) => !q || s.name.toLowerCase().includes(q) || s.full.toLowerCase().includes(q) || s.pieces.includes(q);
