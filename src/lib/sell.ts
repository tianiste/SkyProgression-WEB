/**
 * What a guide's items per hour are worth: each item sold in its best form (raw or compacted), at one of the mod's three
 * price modes (its docs/CALCULATIONS.md, "Prices"). A price that is not there makes the whole figure unknown, never 0.
 */

export type Mode = "instant" | "offer" | "npc";

export const MODES: { id: Mode; label: string }[] = [
  { id: "instant", label: "Instant-sell" },
  { id: "offer", label: "Sell offer" },
  { id: "npc", label: "NPC" },
];

/** Bazaar top of book: `sell` is the highest buy order, `offer` the lowest sell offer. */
export interface Quote { sell?: number; offer?: number }

/** An item (or the cheapest of several) and how many per hour or per unit: negative for something that has to be bought. */
export interface Part { id: string | string[]; qty: number | [number, number] }

export interface Value {
  min: number;
  max: number;
  /** The form each sold item was valued in, when it is not the item itself. */
  forms: string[];
  /** Ids without a price in this mode. When not empty, min and max mean nothing. */
  missing: string[];
  /** A sell offer more than twice the buy order: the offer may not fill. */
  thin: boolean;
}

interface Form { id: string; units: number; npc?: number; name?: string }

/** Compacted forms (NotEnoughUpdates-REPO recipes) and NPC prices (api.hypixel.net items resource), 2026-12-24. */
const FORMS: Record<string, Form[]> = {
  COAL: forms("COAL", 1, "Coal", [["ENCHANTED_COAL", 160, 160], ["ENCHANTED_COAL_BLOCK", 25_600, 25_600]]),
  COBBLESTONE: forms("COBBLESTONE", 1, "Cobblestone", [["ENCHANTED_COBBLESTONE", 160]]),
  DIAMOND: forms("DIAMOND", 8, "Diamond", [["ENCHANTED_DIAMOND", 160, 1280], ["ENCHANTED_DIAMOND_BLOCK", 25_600, 204_800]]),
  ENDER_STONE: forms("ENDER_STONE", 2, "End Stone", [["ENCHANTED_ENDSTONE", 160, 320]]),
  OBSIDIAN: forms("OBSIDIAN", 7, "Obsidian", [["ENCHANTED_OBSIDIAN", 160, 1120]]),
  MYCEL: forms("MYCEL", 5, "Mycelium", [["ENCHANTED_MYCELIUM", 160, 800], ["ENCHANTED_MYCELIUM_CUBE", 25_600, 128_000]]),
  "SAND:1": forms("SAND:1", 5, "Red Sand", [["ENCHANTED_RED_SAND", 160, 800], ["ENCHANTED_RED_SAND_CUBE", 25_600, 128_000]]),
  FIG_LOG: forms("FIG_LOG", 8, "Fig Log", [["ENCHANTED_FIG_LOG", 160, 1280]]),
  MANGROVE_LOG: forms("MANGROVE_LOG", 14, "Mangrove Log", [["ENCHANTED_MANGROVE_LOG", 160, 2240]]),
  HELIX_LOG: forms("HELIX_LOG", 20, "Helix Log", [["ENCHANTED_HELIX_LOG", 160, 3200]]),
};

/** NPC prices of items sold as they are. Flawless gems: the resource's price (the Rough gem's x 512,000). */
const NPC: Record<string, number> = {
  FLAWLESS_RUBY_GEM: 1_536_000,
  FLAWLESS_AMBER_GEM: 2_048_000,
  FLAWLESS_SAPPHIRE_GEM: 2_048_000,
  FLAWLESS_JADE_GEM: 2_048_000,
  FLAWLESS_AMETHYST_GEM: 2_048_000,
  FLAWLESS_TOPAZ_GEM: 2_560_000,
  FLAWLESS_JASPER_GEM: 3_072_000,
  REFINED_UMBER: 256_000,
  REFINED_TUNGSTEN: 256_000,
  BEJEWELED_HANDLE: 100,
};

function forms(base: string, npc: number, name: string, compacted: [string, number, number?][]): Form[] {
  return [
    { id: base, units: 1, npc, name },
    ...compacted.map(([id, units, price]) => ({
      id,
      units,
      npc: price,
      name: `Enchanted ${name}${units > 160 ? (name === "Mycelium" || name === "Red Sand" ? " Cube" : " Block") : ""}`,
    })),
  ];
}

function price(f: Form, quotes: Record<string, Quote>, mode: Mode): number | undefined {
  const p = mode === "npc" ? f.npc : mode === "instant" ? quotes[f.id]?.sell : quotes[f.id]?.offer;
  return p !== undefined && p > 0 ? p : undefined;
}

/** Coins for one base item in its best form. */
function unit(id: string, quotes: Record<string, Quote>, mode: Mode): { coins: number; form?: Form; thin: boolean } | undefined {
  const list = FORMS[id] ?? [{ id, units: 1, npc: NPC[id] }];
  let best: { coins: number; form?: Form; thin: boolean } | undefined;
  for (const f of list) {
    const p = price(f, quotes, mode);
    if (p === undefined) continue;
    const q = quotes[f.id];
    const coins = p / f.units;
    if (!best || coins > best.coins) {
      best = { coins, form: f.units > 1 ? f : undefined, thin: mode === "offer" && !!q?.offer && q.offer > 2 * (q.sell ?? 0) };
    }
  }
  return best;
}

export function value(parts: Part[], quotes: Record<string, Quote>, mode: Mode): Value {
  const out: Value = { min: 0, max: 0, forms: [], missing: [], thin: false };
  for (const part of parts) {
    const [low, high] = typeof part.qty === "number" ? [part.qty, part.qty] : part.qty;
    const ids = typeof part.id === "string" ? [part.id] : part.id;
    let coins: number | undefined;
    if (low < 0) {
      // A cost is paid at the sell offer (instant-buy) whatever the sale mode.
      coins = quotes[ids[0]!]?.offer;
    } else {
      // Of several possible items, the cheapest, so the figure is not flattering. All need a price.
      const all = ids.map((id) => unit(id, quotes, mode));
      if (all.every((u) => u !== undefined)) {
        const u = all.reduce((a, b) => (b!.coins < a!.coins ? b : a))!;
        coins = u.coins;
        if (u.form?.name) out.forms.push(u.form.name);
        out.thin ||= u.thin;
      }
    }
    if (coins === undefined) {
      out.missing.push(ids[0]!);
      continue;
    }
    out.min += coins * low;
    out.max += coins * high;
  }
  return out;
}

export function coins(n: number): string {
  const a = Math.abs(n);
  const sign = n < 0 ? "−" : "";
  if (a >= 1e6) return `${sign}${(a / 1e6).toFixed(a >= 1e8 ? 0 : 1)}M`;
  if (a >= 1e3) return `${sign}${(a / 1e3).toFixed(a >= 1e5 ? 0 : 1)}k`;
  return `${sign}${Math.round(a)}`;
}
