/**
 * Player pages: the API answers (GET /player, computed by the mod's engine on the relay), the URL scheme and number
 * formatting. Pages live at /player/<name>/<view>/ with profile, method, price and god in the query; Cloudflare Pages
 * rewrites them to the static shells under /player-page/ (public/_redirects), the dev server does the same in middleware.
 */
import { SITE } from "../config";
import { rememberName } from "./me";

export const VIEWS = [
  { id: "overview", label: "Overview" },
  { id: "gear", label: "Gear" },
  { id: "upgrades", label: "Upgrades" },
  { id: "methods", label: "Methods" },
  { id: "start", label: "Best owned" },
  { id: "hotm", label: "HOTM" },
] as const;
export type View = (typeof VIEWS)[number]["id"];

export interface ProfileInfo { id: string; name: string; mode: string; selected: boolean }
export interface Option { id: string; label: string; meaning?: string }
export interface ArmorPiece { slot: "helmet" | "chestplate" | "leggings" | "boots"; id: string; name: string; material: string | null; color: string | null; texture: string | null }
export interface Ability { name: string; boostPercent: number | null; duration: number | null; cooldown: number | null; fortunePerBlock: number | null }
export interface LoadoutPiece { key: string; name: string; location: string; id: string }

export interface Common {
  view: View;
  player: string;
  uuid: string;
  fetchedAt: string;
  pricesAt: string;
  profile: ProfileInfo;
  profiles: ProfileInfo[];
  api: { inventory: boolean; vault: boolean; collections: boolean; skills: boolean; pets: boolean };
  method: string;
  methodLabel: string;
  methods: Option[];
  priceMode: string;
  priceModes: Option[];
  /** How purchases are priced; missing from relays that predate the option. */
  costMode?: string;
  costModes?: Option[];
  godPotion: boolean;
  efficiency: number;
  model: {
    skin: { hash: string; slim: boolean } | null;
    /** What is worn now. */
    armor: ArmorPiece[];
    /**
     * The armor the page's stats use (best owned for the method), same shape; absent from older services, when the stats
     * use the worn gear, or when the inventory cannot be read.
     */
    usedArmor?: ArmorPiece[];
    /** True when usedArmor is the worn armor. */
    usedArmorWorn?: boolean;
  };
}

export interface Source {
  source: string;
  category: string;
  value: number | null;
  maximum: number | null;
  share: number | null;
  additive: boolean;
  state: "COUNTED" | "SITUATIONAL" | "MISSING" | "TEMPORARY" | "UNTRACKABLE";
  confidence: "KNOWN" | "UNKNOWN" | "MANUAL";
  condition: string;
  note: string;
}
export interface LedgerHead { stat: string; label: string; percent: boolean; total: number; attainable: number | null; attainableKnown: number; complete: boolean; wikiMax?: number | null }

export interface DropValue {
  drop: { name: string; unit: string; perHour: number | null; source: string };
  coinsPerUnit: number | null;
  coinsPerHour: number | null;
  atLeast: boolean;
  note: string;
}
export interface MethodRow {
  method: string;
  label: string;
  item: string;
  itemsPerHour: number | null;
  coinsPerItem: number | null;
  coinsPerHour: number | null;
  totalCoinsPerHour: number | null;
  priceNote: string;
  efficiency: number;
  model: string;
  window: string;
  drops: string;
  lowerBound: boolean;
  statsComplete: boolean;
  tool: string;
  zone: string;
  error: string;
  secondary: DropValue[];
}
export interface Comparison { godPotion: boolean; rows: MethodRow[] }

/** icon: the item the entry is about (a gem, book, part, shard, powder...), "" for the item's own icon; older relays omit it. */
export interface UpgradeItem { id: string; name: string; group: string; category: string; modification: boolean; source: string; location: string; icon?: string }
export interface Upgrade {
  item: UpgradeItem;
  current: UpgradeItem | null;
  delta: Record<string, number>;
  cooldownFactor: number;
  cost: number | null;
  gain: number;
  costPerUnit: number | null;
  owned: boolean;
  blocked: string;
  rateBefore: number | null;
  rateAfter: number | null;
  grind: boolean;
  priceSource: string;
  bestGain?: number | null;
  /** Gain % per 100M coins; null when the cost is unknown or free. Older services omit it. */
  gainPer100m?: number | null;
}
export interface Step {
  upgrade: Upgrade;
  totalGain: number;
  totalCost: number;
  rate: number | null;
  /** The earlier step this one depends on, and its note ("Needs step N" or ""). Older services omit them. */
  needsStep?: number | null;
  needsNote?: string;
}

export interface Rate {
  supported: boolean;
  unit: string;
  lowerBound: boolean;
  model: string;
  window: string;
  perHour: number | null;
  coinsEach: number | null;
  coinsPerHour: number | null;
  priceSource: string;
  error?: string;
}

export interface Overview extends Common {
  stats: (LedgerHead & { top: Source[] })[];
  rate: Rate;
  tool: string;
  loadout: LoadoutPiece[];
  next: Step | null;
  comparison: Comparison;
}
export interface Ledger extends LedgerHead {
  flat: number;
  multiplier: number;
  equipped: number | null;
  bestOwned: number | null;
  unknownMaxima: number;
  notes: string[];
  sources: Source[];
}
export interface Gear extends Common {
  bestGear: boolean;
  tool: string;
  loadout: LoadoutPiece[];
  accessories: number;
  hotmTree: string;
  hotmTrees: number;
  ability: Ability | null;
  relevant: string[];
  groups: Record<string, string[]>;
  breakingPower: number | null;
  ledgers: Ledger[];
}
export interface OtherEntry {
  id: string;
  name: string;
  group: string;
  delta: Record<string, number>;
  gain: number | null;
  cost: number | null;
  effect: string;
  requirement: string;
  distance: string;
  how: string;
  note: string;
}
export interface Upgrades extends Common {
  rated: boolean;
  rateModel: boolean;
  unit: string;
  windowHours: number;
  coinsEach: number | null;
  bestMethod: { id: string; label: string; coinsPerHour: number } | null;
  ranked: Upgrade[];
  plan: Step[];
  /** Captions saying how Plan and All upgrades count gains. Older services omit them. */
  planGainBasis?: string;
  rankedGainBasis?: string;
  other: {
    unchecked: OtherEntry[];
    grinding: OtherEntry[];
    stage: { name: string; because: string[]; next: string; nextItems: string[] };
    rated: boolean;
    hidden: number;
  };
  /** The item each Other entry is about, by entry id; older relays omit it. */
  otherIcons?: Record<string, string>;
}
export interface Methods extends Common {
  comparison: Comparison;
  detail: {
    supported: boolean;
    zone: string;
    tool: string;
    ability: Ability | null;
    kind?: "gem" | "block";
    gem?: { gem: { name: string; strength: number; guideFlawlessPerHour: number; guideEfficiency: number; guideNote: string }; speed: number; ticks: number; boostedTicks: number; uptime: number; blocksPerHour: number; roughPerBlock: number; flawlessPerHour: number; kept: number; assumptions: string[] };
    block?: { block: { name: string; strength: number; instamineFactor: number; unit: string; window: string; abilityCycle: boolean; guideNote: string }; speed: number; groundTicks: number; airTicks: number; boostedGroundTicks: number; boostedAirTicks: number; uptime: number; blocksPerHour: number; dropsPerBlock: number; perHour: number; windowHours: number; kept: number; assumptions: string[] };
    perWindow?: number;
    nextTick?: number | null;
    nextTicks?: number | null;
    nextGround?: number | null;
    nextAir?: number;
    instamineInAbility?: number;
    perHour?: number;
    /** The unit of perHour, e.g. "Flawless Amber/h". Older services omit it. */
    perHourUnit?: string;
    coins?: { mode: string; label: string; each: number | null; perHour: number | null; source: string }[];
    secondary?: DropValue[];
    error?: string;
  };
  sameChange: { method: string; label: string; fortune: number | null; speed: number | null; coinsPerHour: number | null }[];
}
export interface Piece { slot: string; key: string; id: string; name: string; location: string; detail: string; worn: boolean }
export interface Scenario { stats: Record<string, number>; complete: boolean; ability: Ability | null; rate: number | null }
export interface Start extends Common {
  inventoryKnown: boolean;
  petsKnown: boolean;
  hotmTree: string;
  hotmTrees: number;
  otherAccessories: number;
  best: Piece[];
  unit: string;
  lowerBound: boolean;
  coinsEach: number | null;
  current: Scenario | null;
  bestOwned: Scenario | null;
  swaps: { slot: string; from: Piece | null; to: Piece; rate: number | null; delta: Record<string, number>; ability: Ability | null }[];
  wornBest: { id: string; label: string; coinsPerHour: number } | null;
  notes: string[];
}
/** Powder per type (MITHRIL, GEMSTONE, GLACITE); a type that is missing is unknown, null means unknown. */
export type PowderMap = Record<string, number | null>;
export interface PlannedTree { levels: Record<string, number>; ability: string; rate: number | null; powder: PowderMap; tokens: number }
/** The mod's HOTM planner (HotmPlanner.Plan): rates per hour of `unit`. */
export interface HotmPlan {
  unit: string;
  before: number | null;
  now: PlannedTree | null;
  target: PlannedTree;
  other: PlannedTree | null;
  need: PowderMap;
  have: PowderMap;
  missing: PowderMap;
  tokens: number;
  changes: { id: string; name: string; from: number; to: number; disabled: boolean }[];
  reset: boolean;
  notes: string[];
  /** Missing from relays older than the community comparison. */
  community?: { id: string; title: string; ability: string; rate: number | null; powder: PowderMap; tokens: number; tier: number; fits: boolean; missing: PowderMap }[];
}
export interface Hotm extends Common {
  tier: number;
  powder: Record<string, { unspent: number; spent: number }>;
  trees: { label: string; levels: Record<string, number>; off: string[] }[];
  tokensSpent: number;
  /** Null when the tree, the HOTM XP or the method's rate model is missing. */
  planner: HotmPlan | null;
}

/** What the page asks for, from its URL. The view is an engine view or a skill's own page. */
export interface Query { name: string; view: string; profile: string; method: string; price: string; cost: string; god: boolean; gear: string }

export const NOT_AVAILABLE = "Player pages are not available yet.";
export const NAME = /^[A-Za-z0-9_]{1,16}$/;

export function readQuery(view: string): Query {
  const parts = location.pathname.split("/").filter(Boolean);
  // /player/<name>/<view>/; the dev shells are also reachable as /player-page/<view>/?name=.
  const q = new URLSearchParams(location.search);
  const name = parts[0] === "player" && parts[1] ? decodeURIComponent(parts[1]) : (q.get("name") ?? "");
  return { name, view, profile: q.get("profile") ?? "", method: q.get("method") ?? "", price: q.get("price") ?? "", cost: q.get("cost") ?? "", god: q.get("god") !== "false", gear: q.get("gear") ?? "" };
}

/** The page's own URL for a query (only options that differ from the defaults are written). */
export function pageUrl(q: Query): string {
  const params = new URLSearchParams();
  if (q.profile) params.set("profile", q.profile);
  if (q.method) params.set("method", q.method);
  if (q.price && q.price !== "INSTANT_SELL") params.set("price", q.price);
  if (q.cost && q.cost !== "INSTANT_BUY") params.set("cost", q.cost);
  if (!q.god) params.set("god", "false");
  if (q.gear === "equipped" && q.view === "gear") params.set("gear", "equipped");
  const search = params.toString();
  return `/player/${encodeURIComponent(q.name)}/${q.view === "overview" ? "" : `${q.view}/`}${search ? `?${search}` : ""}`;
}

/**
 * Why a lookup failed, from the API's status and code. "outage": the server can't read Hypixel (its development key
 * lapsed: code bad_key) or the profile server is down (relay, upstream, 5xx, no answer). The rest are about the request.
 */
export type LookupKind = "outage" | "not_found" | "rate_limited" | "busy" | "unavailable" | "invalid";

export class LookupError extends Error {
  constructor(message: string, readonly retry = true, readonly kind: LookupKind = "outage") { super(message); }
}

export function lookupKind(status: number, code: string | undefined): LookupKind {
  if (code === "unavailable" || code === "unknown_endpoint" || status === 403) return "unavailable";
  if (status === 404) return "not_found";
  if (status === 429) return "rate_limited";
  if (code === "prices_loading") return "busy";
  if (status === 400 || status === 413) return "invalid";
  return "outage";
}

/** Shown when the server can't be reached at all (no answer, or the browser blocked a failed one). */
export const SERVER_DOWN = "Can't reach the profile server. Try again later, or use the mod's local companion.";

const cache = new Map<string, Common>();

export async function load<T extends Common>(q: Query, signal?: AbortSignal): Promise<T> {
  const params = new URLSearchParams({ ign: q.name, view: q.view });
  if (q.profile) params.set("profile", q.profile);
  if (q.method) params.set("method", q.method);
  if (q.price) params.set("price", q.price);
  if (q.cost) params.set("cost", q.cost);
  if (!q.god) params.set("god", "false");
  if (q.gear) params.set("gear", q.gear);
  const url = `${SITE.api}/player?${params}`;
  const hit = cache.get(url);
  if (hit) {
    rememberName((hit as T).player);
    return hit as T;
  }
  let response: Response;
  try {
    response = await fetch(url, { signal });
  } catch (e) {
    if (signal?.aborted) throw e;
    // No answer: the server is down, or a failed answer came without CORS headers.
    throw new LookupError(SERVER_DOWN);
  }
  const body = (await response.json().catch(() => ({}))) as Partial<T> & { error?: string; code?: string };
  if (!response.ok) throw lookupError(response.status, body.code, body.error, q.name);
  if (cache.size > 24) cache.clear();
  cache.set(url, body as T);
  rememberName(body.player);
  return body as T;
}

/** A friendly line for an API error answer (also used by the Magic Find planner and the guide checklist). */
export function lookupMessage(status: number, code: string | undefined, error: string | undefined, player: string, unavailable = NOT_AVAILABLE): string {
  switch (lookupKind(status, code)) {
    case "unavailable":
      return unavailable;
    case "not_found":
      return error && !/^(Minecraft )?player not found/i.test(error) ? `${error}.`.replace(/\.\.$/, ".") : `No Minecraft player is called ${player}.`;
    case "rate_limited":
      return "Too many lookups right now. Try again in a minute.";
    case "busy":
      return "Prices are still loading on the server. Try again in a few minutes.";
    case "invalid":
      return error ?? "That request was not valid.";
    case "outage":
      // The hosted API runs on a Hypixel development key that lapses every few days until it is renewed by hand.
      return code === "bad_key"
        ? "The server's Hypixel API key has lapsed. Try again later, or use the mod's local companion."
        : "The profile server is down. Try again later, or use the mod's local companion.";
  }
}

/** The LookupError for an API error answer: its text, whether trying again can help, and its kind. */
export function lookupError(status: number, code: string | undefined, error: string | undefined, player: string, unavailable = NOT_AVAILABLE): LookupError {
  const kind = lookupKind(status, code);
  return new LookupError(lookupMessage(status, code, error, player, unavailable), kind !== "not_found" && kind !== "invalid", kind);
}

// Numbers.
const GROUPED = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const ONE = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });

export function num(n: number | null | undefined, digits = 2): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return "?";
  return (digits === 1 ? ONE : digits === 0 ? new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }) : GROUPED).format(n);
}

/** Coins as SkyBlock writes them: 24.3M, 850k or 1.2B. */
export function coins(n: number | null | undefined): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return "?";
  const a = Math.abs(n);
  if (a >= 1e9) return `${ONE.format(n / 1e9)}B`;
  if (a >= 1e6) return `${ONE.format(n / 1e6)}M`;
  if (a >= 1e4) return `${Math.round(n / 1e3)}k`;
  return GROUPED.format(Math.round(n));
}

export function amount(n: number | null | undefined, percent: boolean): string {
  return `${num(n)}${percent ? "%" : ""}`;
}

export function signed(n: number, percent = false): string {
  return `${n >= 0 ? "+" : "−"}${num(Math.abs(n))}${percent ? "%" : ""}`;
}

export function age(at: string): string {
  const minutes = Math.round((Date.now() - Date.parse(at)) / 60_000);
  if (!Number.isFinite(minutes)) return "unknown";
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  return `${hours} h ago`;
}

export function profileLabel(p: ProfileInfo): string {
  const mode = p.mode === "ironman" ? " (Ironman)" : p.mode === "island" ? " (Stranded)" : p.mode === "bingo" ? " (Bingo)" : "";
  return p.name + mode + (p.selected ? " (active)" : "");
}

export function abilityText(a: Ability | null): string {
  return a === null ? "none shown" : `${a.name}${a.cooldown === null ? "" : `, ${num(a.cooldown)} s cooldown`}`;
}
