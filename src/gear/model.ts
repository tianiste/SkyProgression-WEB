/**
 * The armor page's model, read from src/data/skyblock/*.json (built by scripts/import-skyblock.mjs from Hypixel's
 * resources, the NEU repo and the wiki). The readers are lenient: a missing field stays unknown (null or empty), never 0,
 * so the page can show partial data while it is being collected.
 */

export type Stats = Record<string, number>;
export interface Source {
  label: string;
  url?: string;
}
export interface Piece {
  slot: string;
  /** Essence per star, by essence type; null when the piece can't be starred or it is unknown. */
  stars: { essence: string; amounts: number[] } | null;
  id: string;
  name: string;
  rarity?: string;
  /** null when unknown; an empty object when the piece has no stats. */
  stats: Stats | null;
  gemSlots: string[];
}
export interface ArmorSet {
  id: string;
  name: string;
  rarity?: string;
  uses: string[];
  pieces: Piece[];
  stats: Stats | null;
  bonus: { name?: string; kind?: string; text: string }[];
  stars?: string;
  /** Lines such as "Each piece: Jasper, Combat". */
  gemSlots: string[];
  obtain: string[];
  sources: Source[];
  /** Item shown for the set: the chestplate, else the first piece. */
  icon?: string;
}
export interface Step {
  kind: string;
  title: string;
  detail?: string;
  items: string[];
  sources: Source[];
}
export interface UseCase {
  id: string;
  name: string;
  steps: Step[];
  /** Advice for one set for this use, replacing the general steps. */
  sets: Record<string, Step[]>;
  sources: Source[];
}
export interface GearData {
  sets: ArmorSet[];
  uses: UseCase[];
}

export const SLOTS = ["helmet", "chestplate", "leggings", "boots"] as const;
export const USES = ["dungeons", "slayer", "mining", "farming", "fishing", "foraging", "general"] as const;

type Raw = Record<string, unknown>;
const obj = (x: unknown): Raw => (x && typeof x === "object" && !Array.isArray(x) ? (x as Raw) : {});
const str = (x: unknown): string | undefined => (typeof x === "string" && x.trim() ? x.trim() : typeof x === "number" ? String(x) : undefined);
const list = (x: unknown): unknown[] => (Array.isArray(x) ? x : x == null ? [] : [x]);
const strs = (x: unknown): string[] =>
  list(x)
    .map((v) => str(v) ?? str(obj(v).name) ?? str(obj(v).type) ?? str(obj(v).text) ?? str(obj(v).id))
    .filter((v): v is string => !!v);
const first = (o: Raw, ...keys: string[]) => keys.map((k) => o[k]).find((v) => v !== undefined);

export const titleCase = (s: string) => s.toLowerCase().replace(/[_-]/g, " ").replace(/^\w/, (c) => c.toUpperCase());

function stats(x: unknown): Stats | null {
  if (!x || typeof x !== "object") return null;
  const out: Stats = {};
  if (Array.isArray(x)) {
    for (const e of x) {
      const o = obj(e);
      const k = str(first(o, "stat", "id", "name"));
      const v = first(o, "value", "amount");
      if (k && typeof v === "number") out[k.toUpperCase()] = v;
    }
  } else {
    for (const [k, v] of Object.entries(x)) if (typeof v === "number") out[k.toUpperCase()] = v;
  }
  return out;
}

/** Labels for a { key: url } sources object; other keys (revision, access date) are not shown. */
const SOURCE_KEYS: Record<string, [string, string?]> = {
  hypixel: ["Hypixel API"],
  wiki: ["Wiki"],
  neu: ["NEU repo", "https://github.com/NotEnoughUpdates/NotEnoughUpdates-REPO"],
};

function sources(x: unknown): Source[] {
  if (x && typeof x === "object" && !Array.isArray(x) && !("url" in x) && !("label" in x)) {
    return Object.entries(x as Raw)
      .filter(([k, v]) => SOURCE_KEYS[k] && str(v))
      .map(([k, v]) => {
        const [label, fallback] = SOURCE_KEYS[k];
        const url = str(v)!;
        return { label, url: /^https?:/.test(url) ? url : fallback };
      });
  }
  return list(x)
    .map((v): Source | undefined => {
      if (typeof v === "string") return /^https?:/.test(v) ? { label: new URL(v).hostname.replace(/^www\./, ""), url: v } : { label: v };
      const o = obj(v);
      const url = str(first(o, "url", "href", "link"));
      const label = str(first(o, "label", "name", "title", "source")) ?? (url ? new URL(url).hostname.replace(/^www\./, "") : undefined);
      return label ? { label, url } : undefined;
    })
    .filter((s): s is Source => !!s);
}

function piece(x: unknown, i: number): Piece | undefined {
  const o = obj(x);
  const id = str(first(o, "id", "itemId", "item"));
  if (!id) return undefined;
  return {
    slot: (str(first(o, "slot", "type", "category")) ?? SLOTS[i] ?? "").toLowerCase(),
    id,
    name: str(o.name) ?? titleCase(id),
    rarity: str(first(o, "rarity", "tier")),
    stats: stats(first(o, "stats", "baseStats")),
    gemSlots: strs(first(o, "gemSlots", "gemstoneSlots", "gemstone_slots")),
    stars: pieceStars(o.stars),
  };
}

/** { essence, amounts } or a list of stars, each a list of "essence:<TYPE>:<amount>" costs. */
function pieceStars(x: unknown): Piece["stars"] {
  const o = obj(x);
  const essence = str(o.essence);
  if (essence && Array.isArray(o.amounts)) return { essence, amounts: o.amounts.filter((n): n is number => typeof n === "number") };
  if (!Array.isArray(x)) return null;
  let type: string | undefined;
  const amounts: number[] = [];
  for (const star of x) {
    let n = 0;
    for (const cost of list(star)) {
      const m = /^essence:([A-Z_]+):(\d+)$/.exec(String(cost));
      if (m) {
        type = m[1];
        n += Number(m[2]);
      }
    }
    amounts.push(n);
  }
  return type ? { essence: type, amounts } : null;
}

/** Essence for every star on every piece, e.g. "5 stars, 6,250 Wither essence". */
function starsText(pieces: Piece[]): string | undefined {
  const starred = pieces.filter((p) => p.stars && p.stars.amounts.length);
  if (starred.length === 0) return undefined;
  const total = new Map<string, number>();
  for (const p of starred) total.set(p.stars!.essence, (total.get(p.stars!.essence) ?? 0) + p.stars!.amounts.reduce((a, b) => a + b, 0));
  const count = Math.max(...starred.map((p) => p.stars!.amounts.length));
  return `${count} stars, ${[...total].map(([e, n]) => `${n.toLocaleString("en-US")} ${titleCase(e)}`).join(" + ")} essence`;
}

/** Gem slots per piece, or one list when every piece has the same. */
function gemText(pieces: Piece[]): string[] {
  const withGems = pieces.filter((p) => p.gemSlots.length);
  if (withGems.length === 0) return [];
  const names = (p: Piece) => p.gemSlots.map(titleCase).join(", ");
  if (withGems.length === pieces.length && new Set(pieces.map(names)).size === 1) return [`Each piece: ${names(pieces[0])}`];
  return withGems.map((p) => `${titleCase(p.slot)}: ${names(p)}`);
}

const SLOT_WORDS = new Set(["helmet", "chestplate", "leggings", "boots", "equipment", "cumulative materials", "upgrading"]);

function armorSet(x: unknown): ArmorSet | undefined {
  const o = obj(x);
  const id = str(o.id);
  const name = str(o.name);
  if (!id || !name) return undefined;
  const pieces = list(first(o, "pieces", "items"))
    .map(piece)
    .filter((p): p is Piece => !!p)
    .sort((a, b) => SLOTS.indexOf(a.slot as never) - SLOTS.indexOf(b.slot as never));
  const bonus = list(first(o, "bonuses", "setBonus", "bonus", "setBonuses"))
    .map((b) => (typeof b === "string" ? { text: b } : { name: str(obj(b).name), kind: str(obj(b).kind), text: str(first(obj(b), "text", "description")) ?? "" }))
    .filter((b) => b.text || b.name);
  const obtain = strs(first(o, "wikiObtaining")).filter((w) => !SLOT_WORDS.has(w.toLowerCase()));
  return {
    id,
    name,
    rarity: str(first(o, "rarity", "tier")) ?? pieces.find((p) => p.rarity)?.rarity,
    uses: strs(first(o, "uses", "use", "mainUse", "category")).map((u) => u.toLowerCase()),
    pieces,
    stats: stats(first(o, "stats", "fullSetStats", "totalStats")) ?? sumStats(pieces),
    bonus,
    stars: starsText(pieces),
    gemSlots: gemText(pieces),
    obtain: obtain.length ? obtain : strs(first(o, "obtain", "howToObtain", "obtaining")).map(titleCase),
    sources: sources(o.sources),
    icon: (pieces.find((p) => p.slot === "chestplate") ?? pieces[0])?.id,
  };
}

/** The full set's stats from its pieces, only when every piece's stats are known. */
function sumStats(pieces: Piece[]): Stats | null {
  if (pieces.length === 0 || pieces.some((p) => !p.stats)) return null;
  const out: Stats = {};
  for (const p of pieces) for (const [k, v] of Object.entries(p.stats!)) out[k] = (out[k] ?? 0) + v;
  return out;
}

function step(x: unknown): Step | undefined {
  if (typeof x === "string") return { kind: "note", title: x, items: [], sources: [] };
  const o = obj(x);
  const title = str(first(o, "title", "label", "name", "text"));
  if (!title) return undefined;
  return {
    kind: (str(first(o, "kind", "type")) ?? "note").toLowerCase(),
    title,
    detail: str(first(o, "detail", "note", "description")),
    items: strs(first(o, "items", "item", "itemIds")),
    sources: sources(first(o, "sources", "source")),
  };
}
const steps = (x: unknown) => list(x).map(step).filter((s): s is Step => !!s);

function useCase(x: unknown, key?: string): UseCase | undefined {
  const o = obj(x);
  const id = (str(o.id) ?? key)?.toLowerCase();
  if (!id) return undefined;
  const sets: Record<string, Step[]> = {};
  for (const [k, v] of Object.entries(obj(first(o, "sets", "perSet")))) sets[k] = steps(Array.isArray(v) ? v : first(obj(v), "steps", "order"));
  return {
    id,
    name: str(o.name) ?? titleCase(id),
    steps: steps(first(o, "steps", "order", "upgradeOrder")),
    sets,
    sources: sources(o.sources),
  };
}

/** Accepts an array, an object keyed by id, or either wrapped in { sets } / { uses }. */
function entries(x: unknown, wrap: string): [unknown, string | undefined][] {
  const inner = Array.isArray(x) ? x : (obj(x)[wrap] ?? x);
  if (Array.isArray(inner)) return inner.map((v) => [v, undefined]);
  return Object.entries(obj(inner))
    .filter(([k]) => !k.startsWith("_"))
    .map(([k, v]) => [{ id: k, ...obj(v) }, k]);
}

export function readGear(armor: unknown, uses: unknown): GearData {
  const sets = entries(armor, "sets")
    .map(([v]) => armorSet(v))
    .filter((s): s is ArmorSet => !!s)
    .sort((a, b) => a.name.localeCompare(b.name));
  const useList = entries(uses, "uses")
    .map(([v, k]) => useCase(v, k))
    .filter((u): u is UseCase => !!u)
    .sort((a, b) => (USES.indexOf(a.id as never) + 99) % 99 - (USES.indexOf(b.id as never) + 99) % 99);
  return { sets, uses: useList };
}
