// Live prices for the accessory page, read by the browser: Hypixel's Bazaar (instant-buy) and the Auction House lowest
// BIN of every item in one file from lb.tricked.dev (a public lowest-BIN feed). Bazaar wins where both have an item.
import type { Quotes } from "./calc";

export const LOWEST_BIN = "https://lb.tricked.dev/lowestbins";
export const BAZAAR = "https://api.hypixel.net/v2/skyblock/bazaar";

export interface PriceState {
  quotes: Quotes;
  /** When the Bazaar answer was made (ISO), or "" before the first load. */
  bazaarAt: string;
  /** When the Auction House prices were fetched (ISO), or "" when they did not load. */
  ahAt: string;
  errors: string[];
  loading: boolean;
}

export const emptyPrices = (): PriceState => ({ quotes: {}, bazaarAt: "", ahAt: "", errors: [], loading: true });

async function bazaar(): Promise<{ quotes: Quotes; at: string }> {
  const r = await fetch(BAZAAR);
  if (!r.ok) throw new Error(`Bazaar HTTP ${r.status}`);
  const j = (await r.json()) as { lastUpdated?: number; products?: Record<string, { buy_summary?: { pricePerUnit: number }[] }> };
  const quotes: Quotes = {};
  for (const [id, p] of Object.entries(j.products ?? {})) {
    // buy_summary holds sell offers: its first entry is the instant-buy price.
    const buy = p.buy_summary?.[0]?.pricePerUnit ?? 0;
    if (buy > 0) quotes[id] = { buy, market: "bazaar" };
  }
  return { quotes, at: new Date(j.lastUpdated ?? Date.now()).toISOString() };
}

async function lowestBins(): Promise<Quotes> {
  const r = await fetch(LOWEST_BIN);
  if (!r.ok) throw new Error(`Auction House prices HTTP ${r.status}`);
  const j = (await r.json()) as Record<string, number>;
  const quotes: Quotes = {};
  for (const [id, buy] of Object.entries(j)) if (typeof buy === "number" && buy > 0 && !id.includes(";")) quotes[id] = { buy, market: "ah" };
  return quotes;
}

export async function loadPrices(): Promise<PriceState> {
  const [bz, ah] = await Promise.allSettled([bazaar(), lowestBins()]);
  const errors: string[] = [];
  const quotes: Quotes = {};
  if (ah.status === "fulfilled") Object.assign(quotes, ah.value);
  else errors.push("Auction House prices did not load");
  if (bz.status === "fulfilled") Object.assign(quotes, bz.value.quotes);
  else errors.push("Bazaar prices did not load");
  return {
    quotes,
    bazaarAt: bz.status === "fulfilled" ? bz.value.at : "",
    ahAt: ah.status === "fulfilled" ? new Date().toISOString() : "",
    errors,
    loading: false,
  };
}
