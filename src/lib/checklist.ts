/**
 * The player checklist: POST /checklist with a guide's requirements (the site serves them as JSON), and writing the
 * answer into a static page, whose to-do rows carry data-requirement. Used by guide pages and by a skill's player page.
 */
import { SITE } from "../config";
import { rememberName } from "./me";
import { LookupError, SERVER_DOWN, lookupError, type ProfileInfo } from "./player";

export type State = "owned" | "partial" | "missing" | "unknown" | "manual";
interface Part { part: string; modifier?: number; text: string; have?: string }
export interface Result {
  id: string;
  state: State;
  text?: string;
  have?: number;
  need?: number;
  missing?: Part[];
  unchecked?: Part[];
  where?: string[];
  coveredBy?: string;
  api?: string;
  options?: Result[];
  chosen?: number;
}
export interface Answer {
  player?: string;
  uuid: string;
  profile: ProfileInfo;
  profiles: ProfileInfo[];
  fetchedAt: string;
  api: { inventory: boolean; vault: boolean; collections: boolean; skills: boolean };
  results: Result[];
  /** The HOTM tree tiles' own results, kept out of the guide's counts. */
  tree: Result[];
}

const LABEL: Record<State, string> = {
  owned: "Done.",
  partial: "Partly done.",
  missing: "Missing.",
  unknown: "Unknown.",
  manual: "Check yourself.",
};
export const API_NAMES: Record<string, string> = { inventory: "Inventory API", collections: "Collections API", skills: "Skills API" };
const NOT_AVAILABLE = "Lookup unavailable.";

const requirements = new Map<string, unknown[]>();

/** Checks a player against a guide. Errors are LookupErrors with the text to show. */
export async function requestChecklist(guide: string, player: string, profile = "", signal?: AbortSignal): Promise<Answer> {
  if (!requirements.has(guide)) {
    const r = await fetch(`/guides/${guide}.json`, { signal });
    requirements.set(guide, ((await r.json()) as { requirements: unknown[] }).requirements);
  }
  // The page's HOTM trees are checked in the same request: one entry per tile the tree takes.
  const tiles = [...document.querySelectorAll<HTMLElement>("figure.hotm [data-perk]")].map((el) => ({
    id: el.getAttribute("popovertarget")!,
    kind: "hotm",
    perk: el.dataset.perk,
    ...(el.dataset.target === "max" ? {} : { level: Number(el.dataset.target) }),
  }));
  const tileIds = new Set(tiles.map((t) => t.id));
  let response: Response;
  try {
    response = await fetch(`${SITE.api}/checklist`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ign: player, profile, requirements: [...requirements.get(guide)!, ...tiles] }),
      signal,
    });
  } catch (e) {
    if (signal?.aborted) throw e;
    // No answer: the server is down, or a failed answer came without CORS headers.
    throw new LookupError(SERVER_DOWN);
  }
  const body = (await response.json().catch(() => ({}))) as Partial<Answer> & { error?: string; code?: string };
  if (!response.ok) throw lookupError(response.status, body.code, body.error, player, NOT_AVAILABLE);
  rememberName(body.player);
  const all = body.results ?? [];
  return { ...body, results: all.filter((r) => !tileIds.has(r.id)), tree: all.filter((r) => tileIds.has(r.id)) } as Answer;
}

export interface Next { id: string; name: string; state: "partial" | "missing"; detail: string }

/** What to get next: the budget setup before the max one, required before recommended, started before not started. */
export function nextUp(results: Result[], limit = 5): Next[] {
  const rank: Record<string, number> = { required: 0, recommended: 1 };
  return results
    .flatMap((r, order) => {
      if (r.state !== "partial" && r.state !== "missing") return [];
      const row = document.querySelector<HTMLElement>(`[data-requirement="${CSS.escape(r.id)}"]`);
      const name = row?.querySelector("[data-name]")?.textContent?.trim();
      if (!row || !name || row.dataset.priority === "optional") return [];
      // Staged guides: an earlier stage comes before anything later.
      const stage = [...document.querySelectorAll(".stage")].indexOf(row.closest(".stage")!);
      const key = [stage, row.dataset.tier === "max" ? 1 : 0, rank[row.dataset.priority ?? "required"] ?? 0, r.state === "partial" ? 0 : 1, order];
      return [{ key, item: { id: r.id, name, state: r.state, detail: detail(r, row) } }];
    })
    .sort((a, b) => a.key.reduce((d, v, i) => d || v - b.key[i]!, 0))
    .slice(0, limit)
    .map((x) => x.item);
}

export interface Counts {
  owned: number;
  partial: number;
  missing: number;
  unknown: number;
  manual: number;
  tiers: { label: string; done: number; total: number }[];
}

export function count(results: Result[], names = ["Budget setup", "Max setup"]): Counts {
  const c: Counts = { owned: 0, partial: 0, missing: 0, unknown: 0, manual: 0, tiers: [] };
  for (const r of results) c[r.state]++;
  // Untiered entries belong to both setups.
  const tiers = new Map<string, { done: number; total: number }>([["budget", { done: 0, total: 0 }], ["max", { done: 0, total: 0 }]]);
  for (const r of results) {
    const tier = document.querySelector<HTMLElement>(`[data-requirement="${CSS.escape(r.id)}"]`)?.dataset.tier;
    for (const [k, t] of tiers) if (!tier || tier === k) { t.total++; if (r.state === "owned") t.done++; }
  }
  const hasTiers = results.some((r) => document.querySelector<HTMLElement>(`[data-requirement="${CSS.escape(r.id)}"]`)?.dataset.tier);
  if (hasTiers) c.tiers = [{ label: names[0]!, ...tiers.get("budget")! }, { label: names[1]!, ...tiers.get("max")! }];
  return c;
}

/** How full the XP bar is: partly done rows count for half. */
export function progressPercent(c: Counts, total: number): number {
  return (100 * (c.owned + c.partial / 2)) / Math.max(1, total);
}

/** Writes the answer into the static page: row states and status lines, unmet upgrades, the XP bar, section counts. */
export function apply(a: Answer) {
  reset();
  for (const r of a.results) {
    for (const row of document.querySelectorAll<HTMLElement>(`[data-requirement="${CSS.escape(r.id)}"]`)) {
      row.dataset.state = r.state;
      for (const p of r.missing ?? []) if (p.modifier !== undefined) row.querySelectorAll(`[data-mod="${p.modifier}"]`).forEach((el) => el.setAttribute("data-unmet", ""));
      if (r.chosen !== undefined && (r.state === "owned" || r.state === "partial")) row.querySelector(`[data-option="${r.chosen}"]`)?.setAttribute("data-chosen", "");
      const status = row.querySelector<HTMLElement>("[data-status]");
      if (!status) continue;
      const label = document.createElement("b");
      label.textContent = LABEL[r.state];
      status.replaceChildren(label, " " + detail(r, row));
      status.hidden = false;
    }
  }
  applyTrees(a.tree);
  const bar = document.querySelector<HTMLElement>(".progress .xp span");
  if (bar && a.results.length > 0) {
    bar.style.width = `${progressPercent(count(a.results), a.results.length)}%`;
    bar.parentElement!.hidden = false;
  }
  for (const scope of document.querySelectorAll<HTMLElement>("[data-progress-scope]")) {
    const out = scope.querySelector<HTMLElement>("[data-progress]");
    const rows = [...scope.querySelectorAll<HTMLElement>("[data-requirement][data-state]")];
    if (!out || rows.length === 0) continue;
    const done = rows.filter((r) => r.dataset.state === "owned").length;
    out.innerHTML = "";
    const bar = document.createElement("span");
    bar.className = "bar";
    bar.setAttribute("aria-hidden", "true");
    const fill = document.createElement("span");
    fill.style.width = `${(100 * done) / rows.length}%`;
    bar.append(fill);
    out.append(`${done} of ${rows.length} done`, bar);
    out.hidden = false;
  }
}

/** Each tile gets the player's level as a badge and in its popover; each tree gets its own count. */
function applyTrees(results: Result[]) {
  const byId = new Map(results.map((r) => [r.id, r]));
  for (const figure of document.querySelectorAll<HTMLElement>("figure.hotm")) {
    let done = 0;
    let known = 0;
    let total = 0;
    for (const cell of figure.querySelectorAll<HTMLElement>("[data-perk]")) {
      const id = cell.getAttribute("popovertarget")!;
      const r = byId.get(id);
      if (!r || r.state === "manual") continue;
      total++;
      if (r.state !== "unknown") known++;
      if (r.state === "owned") done++;
      cell.dataset.youState = r.state;
      cell.dataset.youBadge = r.state === "owned" ? "✓" : r.state === "unknown" ? "?" : String(r.have ?? 0);
      const text = r.state === "unknown" ? "Your level: unknown." : `Your level: ${r.have ?? 0}, the tree has ${r.need}.`;
      const you = document.getElementById(id)?.querySelector<HTMLElement>("[data-you]");
      if (you) {
        you.textContent = text;
        you.hidden = false;
      }
      cell.setAttribute("aria-description", text);
    }
    const out = figure.parentElement?.querySelector<HTMLElement>("[data-tree-progress]");
    if (out && total > 0) {
      out.textContent = known === 0 ? "Your tree: unknown." : `Your tree: ${done} of ${total} perks at this level. A number on a tile is your level.`;
      out.hidden = false;
    }
  }
}

export function reset() {
  for (const cell of document.querySelectorAll<HTMLElement>("figure.hotm [data-you-state]")) {
    delete cell.dataset.youState;
    delete cell.dataset.youBadge;
    cell.removeAttribute("aria-description");
  }
  document.querySelectorAll<HTMLElement>("[data-you], [data-tree-progress]").forEach((el) => { el.hidden = true; el.textContent = ""; });
  for (const row of document.querySelectorAll<HTMLElement>("[data-requirement][data-state]")) delete row.dataset.state;
  document.querySelectorAll("[data-unmet]").forEach((el) => el.removeAttribute("data-unmet"));
  document.querySelectorAll("[data-chosen]").forEach((el) => el.removeAttribute("data-chosen"));
  document.querySelectorAll<HTMLElement>("[data-status], [data-progress]").forEach((el) => { el.hidden = true; el.replaceChildren(); });
  const bar = document.querySelector<HTMLElement>(".progress .xp span");
  if (bar) {
    bar.style.width = "0";
    bar.parentElement!.hidden = true;
  }
}

/** The status line after the state word: what is still needed, and where the counted copy is. */
function detail(r: Result, row: HTMLElement): string {
  const where = r.where?.length ? ` In ${r.where.join(", ")}.` : "";
  if (r.state === "unknown") {
    const setting = r.api ? API_NAMES[r.api] : undefined;
    return setting ? `${setting} off.` : "No data from Hypixel.";
  }
  if (r.state === "manual") return "";
  if (r.options && r.chosen !== undefined) {
    const option = r.options[r.chosen]!;
    const name = row.querySelector(`[data-option="${r.chosen}"]`)?.textContent?.trim();
    return `${name ? `${name}. ` : ""}${detail(option, row)}`.trim();
  }
  if (r.coveredBy) return `${r.text ?? ""}${where}`;
  if (r.missing?.length) {
    const parts = r.missing.map((p) => {
      const text = p.modifier !== undefined ? row.querySelector(`[data-mod="${p.modifier}"]`)?.textContent?.trim() || p.text : p.text;
      return p.have ? `${text}, now ${p.have}` : text;
    });
    return `Needs: ${parts.join("; ")}.${where}`;
  }
  if (r.state === "missing" && r.text && r.need === undefined) return "Not found.";
  const unchecked = r.unchecked?.length ? ` Not checked: ${r.unchecked.map((p) => row.querySelector(`[data-mod="${p.modifier}"]`)?.textContent?.trim() || p.text).join(", ")}.` : "";
  return `${r.need !== undefined ? (r.text ?? "") : ""}${where}${unchecked}`.trim();
}
