// The Bestiary "next hunt" planner: which family to hunt next and to which tier. Pure functions, no imports, so
// `npm test` runs them in Node as they are.

/** A tier is worth taking in this hunt when it costs at most this many minutes on its own… */
export const TIER_MAX_MIN = 10;
/** …and the whole hunt stays within about this many minutes. */
export const HUNT_MAX_MIN = 40;
/** Minutes of travel counted per hunt, so tiny hunts don't always win. */
export const TRAVEL_MIN = 3;
/** "Almost there": the next tier is less than this many minutes away. */
export const ALMOST_MIN = 5;

export interface FamilyInput {
  id: string;
  /** Shown name and search text; the id when missing. */
  name?: string;
  /** Activity id, for the activity filter. */
  activity?: string;
  /** Place, for the island filter and the One island goal. */
  island: string;
  /** Set when the player cannot get kills yet (a sea creature above their Fishing level): never a next hunt. */
  locked?: boolean;
  /** Kills per hour the player gets on this family. 0 or less means unknown: the hunt sorts last. */
  kph: number;
  /** Kills so far, summed over the family's mobs. */
  kills: number;
  /** Total kills needed for each tier, up to the family's cap (index 0 is tier 1). */
  thresholds: number[];
}

export interface Hunt {
  family: FamilyInput;
  /** Tier now. */
  cur: number;
  /** Highest tier. */
  cap: number;
  /** Tier this hunt stops at (cur when maxed). */
  to: number;
  /** Kills still needed to reach `to`. */
  killsLeft: number;
  /** Minutes to reach `to` (Infinity when kills per hour is unknown). */
  minutes: number;
  /** Minutes the tier after `to` would take on its own; 0 at the cap. */
  nextMinutes: number;
  /** Minutes to the next tier (cur + 1); 0 when maxed. */
  firstMinutes: number;
  maxed: boolean;
}

export type Goal = "fast" | "mf" | "island";

export interface Choice {
  goal: Goal;
  /** Family the player farms, put first by the Magic Find goal. */
  farm?: string;
  /** Family the player tapped: always the next hunt unless maxed. */
  pinned?: string | null;
}

export function tierOf(kills: number, thresholds: number[]): number {
  let t = 0;
  while (t < thresholds.length && kills >= thresholds[t]!) t++;
  return t;
}

/** One hunt on a family: every tier that costs at most TIER_MAX_MIN on its own, up to HUNT_MAX_MIN in all. */
export function planHunt(f: FamilyInput): Hunt {
  const th = f.thresholds;
  const cap = th.length;
  const cur = tierOf(f.kills, th);
  if (cur >= cap) return { family: f, cur, cap, to: cur, killsLeft: 0, minutes: 0, nextMinutes: 0, firstMinutes: 0, maxed: true };
  // Minutes to reach tier i + 1 from the kills now.
  const at = (i: number) => (f.kph > 0 ? (Math.max(0, th[i]! - f.kills) / f.kph) * 60 : Infinity);
  let to = cur + 1;
  while (to < cap && at(to) - at(to - 1) <= TIER_MAX_MIN && at(to) <= HUNT_MAX_MIN) to++;
  const minutes = at(to - 1);
  const nextMinutes = to < cap ? at(to) - minutes : 0;
  return {
    family: f,
    cur,
    cap,
    to,
    killsLeft: th[to - 1]! - f.kills,
    minutes,
    nextMinutes: Number.isNaN(nextMinutes) ? Infinity : nextMinutes,
    firstMinutes: at(cur),
    maxed: false,
  };
}

/** Tiers per minute, with TRAVEL_MIN of travel per hunt. */
export function score(h: Hunt): number {
  if (h.maxed) return -1;
  return (h.to - h.cur) / (h.minutes + TRAVEL_MIN);
}

/**
 * Plans every family and orders the ones not maxed for the goal: Fastest by score; Magic Find puts the farmed family
 * first; One island puts the island with the most tiers in its hunts first. A pinned family goes to the front.
 * `hunts` keeps the input order; `queue` is the order to hunt in.
 */
export function orderHunts(families: FamilyInput[], choice: Choice): { hunts: Hunt[]; queue: Hunt[] } {
  const hunts = families.map(planHunt);
  return { hunts, queue: rankHunts(hunts, choice) };
}

/** The hunts not maxed or locked, in the order to hunt them for the goal (see orderHunts). */
export function rankHunts(hunts: Hunt[], choice: Choice): Hunt[] {
  // Stable sort by score, ties by name, so the page doesn't reshuffle equal hunts.
  let queue = hunts.filter((h) => !h.maxed && !h.family.locked).sort((a, b) => score(b) - score(a) || a.family.id.localeCompare(b.family.id));
  const toFront = (pick: (h: Hunt) => boolean) => (queue = [...queue.filter(pick), ...queue.filter((h) => !pick(h))]);
  if (choice.goal === "island" && queue.length) {
    const tiers = new Map<string, number>();
    for (const h of queue) tiers.set(h.family.island, (tiers.get(h.family.island) ?? 0) + (Number.isFinite(h.minutes) ? h.to - h.cur : 0));
    const best = [...tiers].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]![0];
    toFront((h) => h.family.island === best);
  }
  if (choice.goal === "mf" && choice.farm) toFront((h) => h.family.id === choice.farm);
  if (choice.pinned) toFront((h) => h.family.id === choice.pinned);
  return queue;
}

export type Status = "unfinished" | "almost" | "maxed";

export interface Filters {
  /** Activity id, or null for all. */
  activity: string | null;
  /** Place, or null for all. */
  island: string | null;
  status: Status;
  /** Part of a family name, any case. */
  search: string;
}

export const NO_FILTERS: Filters = { activity: null, island: null, status: "unfinished", search: "" };

export function statusOf(h: Hunt): Status | "slow" {
  if (h.maxed) return "maxed";
  return h.firstMinutes < ALMOST_MIN ? "almost" : "slow";
}

/** Whether a hunt passes the filters; `skip` leaves one filter out (to count that filter's options). */
export function matches(h: Hunt, f: Filters, skip?: keyof Filters): boolean {
  if (skip !== "activity" && f.activity && h.family.activity !== f.activity) return false;
  if (skip !== "island" && f.island && h.family.island !== f.island) return false;
  if (skip !== "status") {
    const s = statusOf(h);
    if (f.status === "maxed" ? s !== "maxed" : f.status === "almost" ? s !== "almost" : s === "maxed") return false;
  }
  const q = f.search.trim().toLowerCase();
  if (skip !== "search" && q && !(h.family.name ?? h.family.id).toLowerCase().includes(q)) return false;
  return true;
}

/** How many hunts each option of one filter would leave, with the other filters as they are. */
export function optionCounts(hunts: Hunt[], f: Filters, key: "activity" | "island" | "status"): Map<string, number> {
  const out = new Map<string, number>();
  for (const h of hunts) {
    if (!matches(h, f, key)) continue;
    const values = key === "activity" ? [h.family.activity ?? ""] : key === "island" ? [h.family.island] : statusValues(h);
    for (const v of values) out.set(v, (out.get(v) ?? 0) + 1);
  }
  return out;
}

/** The status options a hunt shows under: an almost-there family is also unfinished. */
function statusValues(h: Hunt): Status[] {
  const s = statusOf(h);
  return s === "maxed" ? ["maxed"] : s === "almost" ? ["unfinished", "almost"] : ["unfinished"];
}

/** Plans every family (`all`), keeps the ones that pass the filters (`shown`) and ranks those for the goal (`queue`). */
export function view(families: FamilyInput[], choice: Choice, f: Filters): { all: Hunt[]; shown: Hunt[]; queue: Hunt[] } {
  const all = families.map(planHunt);
  const shown = all.filter((h) => matches(h, f));
  return { all, shown, queue: rankHunts(shown, choice) };
}

export type Sort = "time" | "left" | "az";

/** Grid order: time to the next tier (maxed last), most tiers left, or A to Z. */
export function sortHunts(hunts: Hunt[], sort: Sort): Hunt[] {
  const name = (h: Hunt) => h.family.name ?? h.family.id;
  const time = (h: Hunt) => (h.maxed ? Number.MAX_VALUE : h.firstMinutes);
  const by: Record<Sort, (a: Hunt, b: Hunt) => number> = {
    time: (a, b) => time(a) - time(b),
    left: (a, b) => b.cap - b.cur - (a.cap - a.cur),
    az: () => 0,
  };
  return [...hunts].sort((a, b) => by[sort](a, b) || name(a).localeCompare(name(b)));
}

/** "<1 min", "12 min", "1.5 h" or "?" when unknown. Pixelify Sans draws "~" like a minus, so times carry no tilde. */
export function minutesText(m: number): string {
  if (!Number.isFinite(m)) return "?";
  if (m < 1) return "<1 min";
  if (m < 60) return `${Math.round(m)} min`;
  return `${(m / 60).toFixed(1)} h`;
}

/** The one line behind "Why?". */
export function whyText(h: Hunt, choice: Choice, name: string, island: string, mfPerTier: number): string {
  if (h.maxed) return `${name} is maxed.`;
  const lead =
    choice.pinned === h.family.id
      ? "You picked it. "
      : choice.goal === "mf" && choice.farm === h.family.id
        ? `It is the mob you farm, so each tier adds about +${mfPerTier} Magic Find on its drops. `
        : choice.goal === "island"
          ? `${island} has the most cheap tiers, so it comes first. `
          : "";
  if (!Number.isFinite(h.minutes)) return `${lead}Set your kills per hour for ${name} to time it.`;
  const n = h.to - h.cur;
  const took = `${n} tier${n === 1 ? "" : "s"} in ${"about " + minutesText(h.minutes)}.`;
  const stop =
    h.to >= h.cap
      ? " That is the last tier."
      : h.nextMinutes > TIER_MAX_MIN
        ? ` Stop at tier ${h.to}: tier ${h.to + 1} alone takes about ${minutesText(h.nextMinutes)}.`
        : ` Stop at tier ${h.to}: tier ${h.to + 1} would take the hunt past about ${HUNT_MAX_MIN} min.`;
  return lead + took + stop;
}
