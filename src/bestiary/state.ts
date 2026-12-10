// Saved Bestiary guide settings (localStorage "bestiary-hunt", apart from the site's other keys).
import type { Filters, Goal, Sort, Status } from "./hunt";
import { NO_FILTERS } from "./hunt";
import { ACTIVITIES, FAMILIES, family, familyByName } from "./families";
import { rememberedName } from "../lib/me";

export interface HuntState {
  goal: Goal;
  /** Family id the player farms (Magic Find goal). */
  farm: string;
  /** Family id tapped as the next hunt, or null. */
  pinned: string | null;
  filters: Filters;
  sort: Sort;
  /** Minecraft name typed into the profile box. */
  name: string;
  /** Player the profile kills belong to ("" for none loaded). */
  player: string;
  fetchedAt: string;
  /** Fishing level read from the profile, or null. */
  fishing: number | null;
  /** Kills per family id read from the profile. */
  profileKills: Record<string, number>;
  /** Kills per family id the player marked with "Reached tier"; the higher of the two counts. */
  manualKills: Record<string, number>;
  /** Kills per hour per family id, set by the player. Missing = the estimate. */
  kph: Record<string, number>;
}

const KEY = "bestiary-hunt";
const GOALS: Goal[] = ["fast", "mf", "island"];
const STATUSES: Status[] = ["unfinished", "almost", "maxed"];
const SORTS: Sort[] = ["time", "left", "az"];
const ISLANDS = new Set(FAMILIES.map((f) => f.island));
const isFamily = (v: unknown): v is string => typeof v === "string" && family(v) !== undefined;

/** The family of the Magic Find planner's picked mob, when it has one. */
function plannerFarm(): string | undefined {
  try {
    const mf = JSON.parse(localStorage.getItem("mf-planner") ?? "null") as { mob?: string } | null;
    const names: Record<string, string> = { inquisitor: "Minos Inquisitor", champion: "Minos Champion", thunder: "Thunder", jawbus: "Lord Jawbus", gws: "Great White Shark", ghost: "Ghost" };
    const name = mf?.mob ? names[mf.mob] : undefined;
    return name ? familyByName(name)?.id : undefined;
  } catch {
    return undefined;
  }
}

function numbers(raw: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (raw && typeof raw === "object") for (const [k, v] of Object.entries(raw)) if (isFamily(k) && typeof v === "number" && Number.isFinite(v) && v >= 0) out[k] = v;
  return out;
}

function filters(raw: unknown): Filters {
  const f: Filters = { ...NO_FILTERS };
  if (!raw || typeof raw !== "object") return f;
  const r = raw as Record<string, unknown>;
  if (ACTIVITIES.some((a) => a.id === r.activity)) f.activity = r.activity as string;
  if (typeof r.island === "string" && ISLANDS.has(r.island)) f.island = r.island;
  if (STATUSES.includes(r.status as Status)) f.status = r.status as Status;
  if (typeof r.search === "string") f.search = r.search.slice(0, 40);
  return f;
}

export function loadHunt(): HuntState {
  const s: HuntState = {
    goal: "fast",
    farm: plannerFarm() ?? familyByName("Ghost")?.id ?? FAMILIES[0]!.id,
    pinned: null,
    filters: { ...NO_FILTERS },
    sort: "time",
    name: "",
    player: "",
    fetchedAt: "",
    fishing: null,
    profileKills: {},
    manualKills: {},
    kph: {},
  };
  let raw: Record<string, unknown> | null = null;
  try {
    raw = JSON.parse(localStorage.getItem(KEY) ?? "null");
  } catch {
    raw = null;
  }
  if (!raw || typeof raw !== "object") {
    s.name = rememberedName();
    return s;
  }
  if (GOALS.includes(raw.goal as Goal)) s.goal = raw.goal as Goal;
  if (isFamily(raw.farm)) s.farm = raw.farm;
  if (isFamily(raw.pinned)) s.pinned = raw.pinned;
  s.filters = filters(raw.filters);
  if (SORTS.includes(raw.sort as Sort)) s.sort = raw.sort as Sort;
  s.name = (typeof raw.name === "string" && raw.name) || rememberedName();
  if (typeof raw.player === "string") s.player = raw.player;
  if (typeof raw.fetchedAt === "string") s.fetchedAt = raw.fetchedAt;
  if (typeof raw.fishing === "number" && raw.fishing >= 0 && raw.fishing <= 60) s.fishing = raw.fishing;
  s.profileKills = numbers(raw.profileKills);
  s.manualKills = numbers(raw.manualKills);
  s.kph = numbers(raw.kph);
  return s;
}

export function saveHunt(s: HuntState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    // Storage blocked: settings just won't persist.
  }
}

/** Kills that count: the profile's or the player's own marks, whichever is higher. */
export function effectiveKills(s: HuntState): Record<string, number> {
  const out: Record<string, number> = { ...s.profileKills };
  for (const [k, v] of Object.entries(s.manualKills)) out[k] = Math.max(out[k] ?? 0, v);
  return out;
}
