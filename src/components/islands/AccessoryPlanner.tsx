import { useEffect, useMemo, useState } from "preact/hooks";
import type { Catalog, Filters, Rarity, Row, SortKey, SourceFilter } from "../../accessories/calc";
import { DEFAULT_FILTERS, Index, RARITY_ORDER, applyFilters, cumulative, evaluate, sortEarn, title } from "../../accessories/calc";
import type { OwnedScan } from "../../accessories/owned";
import { scanOwned } from "../../accessories/owned";
import type { PriceState } from "../../accessories/prices";
import { emptyPrices, loadPrices } from "../../accessories/prices";
import type { IconTable } from "../../accessories/icons";
import type { ProfilesAnswer } from "../../magic-find/profile";
import { loadProfiles } from "../../magic-find/profile";
import { rememberedName } from "../../lib/me";
import { LookupError, NAME, age, coins, num, profileLabel } from "../../lib/player";
import { SITE } from "../../config";
import data from "../../data/accessories.json";

const catalog = data as Catalog;

const SAVE_KEY = "sp-accessories";
const PAGE = 60;

const SORTS: { id: SortKey; label: string }[] = [
  { id: "perMp", label: "Cheapest per MP" },
  { id: "gain", label: "Most MP per accessory" },
  { id: "cost", label: "Cheapest" },
  { id: "name", label: "Name" },
];
const SOURCES: { id: SourceFilter; label: string }[] = [
  { id: "ah", label: "Auction House" },
  { id: "bazaar", label: "Bazaar" },
  { id: "craft", label: "Craft or forge" },
  { id: "recomb", label: "Recombobulate" },
  { id: "stored", label: "Already yours" },
];
const RARITIES: Rarity[] = RARITY_ORDER.filter((r) => r !== "DIVINE" && r !== "VERY_SPECIAL");
const METHOD: Record<string, string> = {
  stored: "Move to bag",
  bazaar: "Bazaar",
  ah: "Auction House",
  craft: "Craft",
  forge: "Forge",
  shop: "NPC shop",
  trade: "NPC trade",
  recomb: "Recombobulator",
  none: "No price",
};
const HOW: Record<string, string> = { bazaar: "Bazaar", ah: "AH", craft: "craft", owned: "yours", coins: "" };

function loadFilters(): Filters {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVE_KEY) ?? "{}") as Partial<Filters>;
    return { ...DEFAULT_FILTERS, ...raw, search: "" };
  } catch {
    return { ...DEFAULT_FILTERS };
  }
}

/** "1.5m", "200k", "2b" or a plain number; 0 when empty or unreadable. */
export function parseCoins(text: string): number {
  const m = /^\s*([0-9]+(?:[.,][0-9]+)?)\s*([kmb])?\s*$/i.exec(text);
  if (!m) return 0;
  const n = Number(m[1]!.replace(",", "."));
  return Math.round(n * ({ k: 1e3, m: 1e6, b: 1e9 }[(m[2] ?? "").toLowerCase() as "k" | "m" | "b"] ?? 1));
}

function Icon({ icons, id }: { icons: IconTable; id: string }) {
  const t = icons[id];
  return (
    <span class="slot" aria-hidden="true">
      {t ? <img class={t.smooth ? "" : "pixelated"} src={t.src} width={16} height={16} alt="" loading="lazy" /> : <span class="acc-noicon" />}
    </span>
  );
}

const rarityClass = (r: Rarity) => `acc-r acc-r-${r.toLowerCase()}`;

function Details({ row, ix }: { row: Row; ix: Index }) {
  return (
    <div class="acc-details">
      {row.lines.length > 0 && (
        <ul>
          {row.lines.map((l) => (
            <li key={l.id}>
              {l.id === "COINS" ? `${coins(l.qty)} coins` : `${num(l.qty, 0)} × ${l.name}`}
              {l.id !== "COINS" && (
                <span class="muted">
                  {" "}
                  {l.how === "owned" ? "(yours, no market price)" : `${coins(l.coins)} ${HOW[l.how]}${l.yours ? ", you have one" : ""}`}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
      {row.buy !== null && row.method !== "ah" && row.method !== "bazaar" && row.method !== "recomb" && <p class="muted">Buying it: {coins(row.buy)}.</p>}
      {row.where && <p>It is in your {row.where}. Put it in the accessory bag.</p>}
      {row.obtain && <p>{row.obtain}</p>}
      {row.requirement && <p class="muted">Requires {row.requirement}.</p>}
      {row.replaces && <p class="muted">Replaces your {row.replaces} (same family: only the best counts).</p>}
      {row.wiki && (
        <p>
          <a href={row.wiki} rel="noopener">
            Wiki page
          </a>
        </p>
      )}
      {row.method === "none" && !row.obtain && <p class="muted">No listing and no priced recipe right now. {ix.name(row.id)} may only drop or come from an event.</p>}
    </div>
  );
}

function BuyTable({ rows, icons, ix, sort }: { rows: Row[]; icons: IconTable; ix: Index; sort: SortKey }) {
  const [shown, setShown] = useState(PAGE);
  const totals = cumulative(rows);
  useEffect(() => setShown(PAGE), [rows.length, sort]);
  if (!rows.length) return <p class="muted">Nothing matches these filters.</p>;
  return (
    <>
      <table class="table acc-table">
        <thead>
          <tr>
            <th scope="col">Accessory</th>
            <th scope="col" class="num">MP</th>
            <th scope="col" class="num">Cost</th>
            <th scope="col" class="num">Per MP</th>
            <th scope="col">How</th>
            <th scope="col" class="num">Running total</th>
          </tr>
        </thead>
        <tbody>
          {rows.slice(0, shown).map((r, i) => (
            <tr key={r.key}>
              <td data-label="Accessory">
                <span class="acc-name">
                  <Icon icons={icons} id={r.id} />
                  <span>
                    <span class={rarityClass(r.rarity)}>{r.name}</span>
                    <span class="acc-sub">
                      {title(r.rarity)}
                      {r.count && r.count > 1 ? ` · ${r.count} in bag` : ""}
                    </span>
                  </span>
                </span>
              </td>
              <td data-label="MP" class="num acc-mp">
                +{r.gain}
              </td>
              <td data-label="Cost" class="num acc-coin">
                {r.cost === null ? "?" : r.cost === 0 ? "free" : coins(r.cost)}
              </td>
              <td data-label="Per MP" class="num">
                {r.perMp === null ? "?" : coins(r.perMp)}
              </td>
              <td data-label="How">
                <details>
                  <summary>{METHOD[r.method] ?? r.method}</summary>
                  <Details row={r} ix={ix} />
                </details>
              </td>
              <td data-label="Running total" class="num muted">
                {coins(totals[i]!.cost)} · +{totals[i]!.gain}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length > shown && (
        <button type="button" class="acc-more" onClick={() => setShown(shown + PAGE)}>
          Show {Math.min(PAGE, rows.length - shown)} more of {rows.length - shown}
        </button>
      )}
    </>
  );
}

function EarnList({ rows, icons }: { rows: Row[]; icons: IconTable }) {
  if (!rows.length) return <p class="muted">Nothing left to earn with these filters.</p>;
  return (
    <ul class="acc-earn">
      {rows.map((r) => (
        <li key={r.key}>
          <Icon icons={icons} id={r.id} />
          <div>
            <p>
              <span class={rarityClass(r.rarity)}>{r.name}</span> <span class="acc-mp">+{r.gain} MP</span>
              {r.soulbound === "coop" && <span class="acc-sub"> · shared with your co-op</span>}
            </p>
            <p class="small">{r.obtain || "Hypixel gives no description."}</p>
            {r.requirement && <p class="small muted">Requires {r.requirement}.</p>}
            {r.wiki && (
              <p class="small">
                <a href={r.wiki} rel="noopener">
                  Wiki page
                </a>
              </p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function AccessoryPlanner({ icons }: { icons: IconTable }) {
  const ix = useMemo(() => new Index(catalog), []);
  const ids = useMemo(() => new Set(catalog.items.map((a) => a.id)), []);
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [maxText, setMaxText] = useState("");
  const [prices, setPrices] = useState<PriceState>(emptyPrices);
  const [name, setName] = useState("");
  const [answer, setAnswer] = useState<ProfilesAnswer | null>(null);
  const [profileId, setProfileId] = useState("");
  const [scan, setScan] = useState<OwnedScan | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [outage, setOutage] = useState(false);

  const setF = (change: Partial<Filters>) =>
    setFilters((f) => {
      const next = { ...f, ...change };
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify({ ...next, search: "" }));
      } catch {
        /* Private mode: filters just are not remembered. */
      }
      return next;
    });

  useEffect(() => {
    const f = loadFilters();
    setFilters(f);
    if (f.maxCost) setMaxText(coins(f.maxCost));
    const refresh = () => void loadPrices().then(setPrices);
    refresh();
    const timer = setInterval(refresh, 5 * 60_000);
    const fromUrl = new URLSearchParams(location.search).get("name") ?? "";
    if (NAME.test(fromUrl)) {
      setName(fromUrl);
      void lookup(fromUrl);
    } else {
      setName(rememberedName());
    }
    return () => clearInterval(timer);
  }, []);

  async function applyProfile(a: ProfilesAnswer, id: string) {
    const p = a.profiles.find((x) => x.profile_id === id);
    setScan(null);
    if (!p) return;
    try {
      setScan(await scanOwned(p.members?.[a.uuid], ids));
    } catch {
      setError("Could not read this profile's inventories.");
    }
  }

  async function lookup(who: string) {
    if (!NAME.test(who)) {
      setError("Enter a Minecraft name.");
      return;
    }
    setLoading(true);
    setError("");
    setOutage(false);
    try {
      const a = await loadProfiles(who);
      const first = a.profiles.find((p) => p.selected) ?? a.profiles[0];
      if (!first) throw new LookupError(`${a.player} has no SkyBlock profiles.`);
      setAnswer(a);
      setProfileId(first.profile_id);
      history.replaceState(null, "", `?name=${encodeURIComponent(a.player)}`);
      await applyProfile(a, first.profile_id);
    } catch (err) {
      setAnswer(null);
      setScan(null);
      setError(err instanceof LookupError ? err.message : "The profile server is down. Try again later.");
      setOutage(!(err instanceof LookupError) || err.kind === "outage");
    } finally {
      setLoading(false);
    }
  }

  const result = useMemo(() => evaluate(ix, scan ?? { bag: [], elsewhere: [] }, prices.quotes), [ix, scan, prices]);
  const rows = useMemo(() => applyFilters(result.rows, filters), [result, filters]);
  const earn = useMemo(() => sortEarn(result.earn, filters), [result, filters]);
  const unpriced = result.rows.filter((r) => r.cost === null).length;
  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const priceLine = prices.loading
    ? "Loading prices…"
    : [
        prices.bazaarAt && `Bazaar ${age(prices.bazaarAt)}`,
        prices.ahAt && "Auction House lowest BIN from lb.tricked.dev",
        ...prices.errors,
      ]
        .filter(Boolean)
        .join(". ") + ".";

  return (
    <div class="acc">
      <section class="acc-top">
        <form
          class="lookup-form acc-lookup"
          onSubmit={(e) => {
            e.preventDefault();
            void lookup(name.trim());
          }}
        >
          <label for="acc-name">Your accessories (optional)</label>
          <div class="lookup-row">
            <input
              id="acc-name"
              type="text"
              autocomplete="off"
              spellcheck={false}
              maxLength={16}
              placeholder="Minecraft name"
              value={name}
              onInput={(e) => setName((e.currentTarget as HTMLInputElement).value)}
            />
            <button type="submit" disabled={loading}>
              {loading ? "Loading…" : "Load"}
            </button>
          </div>
          {error && (
            <p class="lookup-error small" role="alert">
              {error}
              {outage && (
                <>
                  {" "}
                  <a href={SITE.companion}>Set up the companion</a>.
                </>
              )}
            </p>
          )}
          {answer && answer.profiles.length > 1 && (
            <label class="lookup-who small">
              <span>Profile</span>
              <select
                value={profileId}
                onChange={(e) => {
                  const id = (e.currentTarget as HTMLSelectElement).value;
                  setProfileId(id);
                  void applyProfile(answer, id);
                }}
              >
                {answer.profiles.map((p) => (
                  <option key={p.profile_id} value={p.profile_id}>
                    {profileLabel({ id: p.profile_id, name: p.cute_name ?? p.profile_id, mode: p.game_mode ?? "", selected: !!p.selected })}
                  </option>
                ))}
              </select>
            </label>
          )}
        </form>
        <div class="acc-summary" aria-live="polite">
          {!answer && <p class="muted small">Without a name every accessory is listed as missing. With one, owned accessories and their families are left out.</p>}
          {answer && scan && !scan.inventoryApi && <p class="small">{answer.player}'s Inventory API is off, so the accessory bag can't be read. Turn it on in SkyBlock Menu → Settings → API Settings.</p>}
          {answer && scan?.inventoryApi && (
            <>
              <p>
                <span class="acc-big acc-mp">{result.bagMp} MP</span> <span class="muted">from {result.counted} accessories in the bag</span>
              </p>
              <p class="small muted">
                {answer.player}, data {age(answer.fetchedAt)}.{scan.highestMp !== undefined && ` Hypixel's highest recorded: ${scan.highestMp} MP.`}
                {scan.unreadable.length > 0 && ` Could not read: ${scan.unreadable.join(", ")}.`}
              </p>
              {result.duplicates.length > 0 && (
                <p class="small">Not counted (same family as a better one): {result.duplicates.map((d) => `${d.name} (by ${d.by})`).join(", ")}.</p>
              )}
            </>
          )}
        </div>
      </section>

      <section class="acc-filters" aria-label="Sort and filter">
        <label class="acc-field">
          <span>Sort</span>
          <select value={filters.sort} onChange={(e) => setF({ sort: (e.currentTarget as HTMLSelectElement).value as SortKey })}>
            {SORTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <label class="acc-field">
          <span>Max price</span>
          <input
            type="text"
            inputMode="decimal"
            placeholder="any, e.g. 2m"
            value={maxText}
            onInput={(e) => {
              const t = (e.currentTarget as HTMLInputElement).value;
              setMaxText(t);
              setF({ maxCost: parseCoins(t) });
            }}
          />
        </label>
        <label class="acc-field">
          <span>Search</span>
          <input type="search" placeholder="Name" value={filters.search} onInput={(e) => setF({ search: (e.currentTarget as HTMLInputElement).value })} />
        </label>
        <div class="acc-checks">
          <label>
            <input type="checkbox" checked={filters.onePerFamily} onChange={() => setF({ onePerFamily: !filters.onePerFamily })} /> One per family
          </label>
          <label>
            <input type="checkbox" checked={filters.unpriced} onChange={() => setF({ unpriced: !filters.unpriced })} /> Show unpriced ({unpriced})
          </label>
        </div>
        <div class="chips" role="group" aria-label="Rarity">
          {RARITIES.map((r) => (
            <button type="button" key={r} aria-pressed={filters.rarities.includes(r)} onClick={() => setF({ rarities: toggle(filters.rarities, r) })}>
              <span class={rarityClass(r)}>{title(r)}</span>
            </button>
          ))}
        </div>
        <div class="chips" role="group" aria-label="Where from">
          {SOURCES.map((s) => (
            <button type="button" key={s.id} aria-pressed={filters.sources.includes(s.id)} onClick={() => setF({ sources: toggle(filters.sources, s.id) })}>
              {s.label}
            </button>
          ))}
        </div>
      </section>

      <h2 id="buy">
        Buy or craft <span class="acc-count">{rows.length}</span>
      </h2>
      <p class="small muted acc-explain">
        Cost per Magical Power gained: the cheapest of buying it and crafting it, after what its family already gives you. Crafting costs every ingredient at market price, including ones you already have.
      </p>
      <BuyTable rows={rows} icons={icons} ix={ix} sort={filters.sort} />

      <h2 id="earn">
        Earn it yourself <span class="acc-count">{earn.length}</span>
      </h2>
      <p class="small muted acc-explain">
        Soulbound: quest, race, milestone and shop rewards that can't be bought from other players, so they have no price. Most Magical Power first.
      </p>
      <EarnList rows={earn} icons={icons} />

      <p class="small muted acc-prices">{priceLine}</p>
    </div>
  );
}
