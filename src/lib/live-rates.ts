/**
 * Coins beside a guide's rates, from the Hypixel Bazaar read by this browser. The page's [data-live] lines carry the
 * items; the Bazaar is fetched once, when the rates come on screen, and NPC prices need no request.
 */
import { BAZAAR } from "../accessories/prices";
import { MODES, coins, value, type Mode, type Part, type Quote } from "./sell";

const KEY = "sell-mode";
const lines = [...document.querySelectorAll<HTMLElement>("[data-live]")];
const select = document.querySelector<HTMLSelectElement>("[data-live-mode]");
const note = document.querySelector<HTMLElement>("[data-live-note]");

let quotes: Record<string, Quote> | undefined;
let at = 0;
let failed = false;

function mode(): Mode {
  return MODES.find((m) => m.id === select?.value)?.id ?? "instant";
}

function render() {
  const m = mode();
  for (const line of lines) {
    const out = line.querySelector<HTMLElement>("[data-live-value]")!;
    const detail = line.querySelector<HTMLElement>("[data-live-detail]")!;
    const parts = JSON.parse(line.dataset.live!) as Part[];
    line.hidden = false;
    if (m !== "npc" && !quotes) {
      out.textContent = failed ? "Bazaar price unavailable" : "Loading price…";
      detail.textContent = "";
      continue;
    }
    const v = value(parts, quotes ?? {}, m);
    if (v.missing.length) {
      out.textContent = m === "npc" ? "No NPC price" : "Price unknown";
      detail.textContent = "";
      continue;
    }
    const range = coins(v.min) === coins(v.max) ? coins(v.min) : `${coins(v.min)} to ${coins(v.max)}`;
    out.textContent = `≈ ${range} coins${line.dataset.per ?? " per hour"}`;
    const notes = [v.forms.length ? `sold as ${[...new Set(v.forms)].join(", ")}` : "", v.thin ? "sell offer may not fill" : ""];
    detail.textContent = notes.filter(Boolean).join("; ");
  }
  if (note) {
    const minutes = Math.max(0, Math.round((Date.now() - at) / 60_000));
    note.textContent = m === "npc" ? "NPC prices, before the daily NPC sell limit." : at ? `Bazaar prices ${minutes < 1 ? "just now" : `${minutes} min old`}, before tax.` : "";
  }
}

async function load() {
  try {
    const r = await fetch(BAZAAR);
    if (!r.ok) throw new Error(`Bazaar HTTP ${r.status}`);
    const j = (await r.json()) as { lastUpdated?: number; products?: Record<string, { sell_summary?: { pricePerUnit: number }[]; buy_summary?: { pricePerUnit: number }[] }> };
    quotes = {};
    for (const [id, p] of Object.entries(j.products ?? {})) quotes[id] = { sell: p.sell_summary?.[0]?.pricePerUnit, offer: p.buy_summary?.[0]?.pricePerUnit };
    at = j.lastUpdated ?? Date.now();
  } catch {
    failed = true;
  }
  render();
}

if (lines.length && select) {
  try {
    const saved = localStorage.getItem(KEY);
    if (MODES.some((m) => m.id === saved)) select.value = saved!;
  } catch {
    // Storage blocked: the default mode.
  }
  select.closest<HTMLElement>("[data-live-controls]")!.hidden = false;
  select.addEventListener("change", () => {
    try {
      localStorage.setItem(KEY, select.value);
    } catch {
      // Not remembered.
    }
    render();
  });
  render();
  const seen = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    seen.disconnect();
    void load();
  });
  seen.observe(select.closest(".rates-box")!);
}
