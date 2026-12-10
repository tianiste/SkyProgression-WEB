import type { ComponentChildren } from "preact";
import { ItemIcon } from "./ItemIcon";
import { rateText } from "../../lib/rate";
import { ESTIMATE } from "../../config";
import { age, amount, coins, num, signed, type LedgerHead, type MethodRow, type Source, type Upgrade } from "../../lib/player";

/**
 * "estimate" beside a number the site has not measured, linking to the known limitations: rates and coins/h (no rate
 * model checked against a measured session yet) or stat totals (checked against one profile).
 */
export function Estimate({ of }: { of: "rates" | "stats" }) {
  const e = ESTIMATE[of];
  return <a class="estimate" href={e.href} title={e.title}>estimate</a>;
}

/** A panel heading with an optional "i" that opens a short explanation on tap, and an optional "estimate" label. */
export function Head({ id, info, estimate, children }: { id: string; info?: ComponentChildren; estimate?: "rates" | "stats"; children: ComponentChildren }) {
  return (
    <div class="panel-head">
      <h2 id={id}>{children}{estimate && <Estimate of={estimate} />}</h2>
      {info && (
        <details class="info">
          <summary aria-label="About this">i</summary>
          <p>{info}</p>
        </details>
      )}
    </div>
  );
}

/** What a counted source adds to the total, as the mod shows it: additive % sources as their percentage. */
export function sourceValue(l: { percent: boolean }, s: Source): string {
  if (s.value === null) return "?";
  return s.additive ? `+${num(s.value)}%` : signed(s.value, l.percent);
}

import { maxOf, wikiMaxOf } from "../../lib/wiki-max";
export { maxOf, wikiMaxOf };

/**
 * Where the known maximum sits on a bar whose maximum is only a lower bound (some sources' maxima are unknown): the
 * rest of the bar is a hatched "unknown" end, so a total at the known maximum never reads as maxed.
 */
export const OPEN_END = 0.88;

/** A rate per hour: whole numbers from 100 up, one decimal below. The same number reads the same on every card. */
export function perHour(n: number | null | undefined): string {
  return rateText(n);
}

/**
 * A rate unit in the one form the pages use: "Flawless Amber/h", "Umber/h". Takes a bare item ("Flawless Amber"), the
 * older "Flawless / hour" or the newer "Flawless Amber/h"; another window ("Coal / 30 min") stays as it is.
 */
export function rateUnit(unit: string): string {
  const u = unit.replace(/ ?\/ ?hour$/, "/h").replace(/ per hour$/, "/h");
  return u.endsWith("/h") || u.includes(" / ") ? u : `${u}/h`;
}

/** A price note with its ISO timestamps written as the header writes times ("4 min ago"). */
export function stamped(text: string): string {
  return text.replace(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})/g, (t) => age(t));
}

/** The gain 100M coins buy at this upgrade's price, so a cheap small gain compares with a dear big one. */
export function perHundredM(gain: number, cost: number | null, given?: number | null): string | null {
  if (given !== undefined) return given === null || given <= 0 ? null : `${num(given)}% per 100M`;
  if (cost === null || cost <= 0 || gain <= 0) return null;
  return `${num((gain * 1e8) / cost)}% per 100M`;
}

/**
 * One stat as an XP bar: the total now against the best attainable with this loadout. A full bar is maxed; the
 * top sources open below it (no information only on hover).
 */
export function Meter({ ledger: l, sources, more }: { ledger: LedgerHead; sources: Source[]; more?: string }) {
  const max = maxOf(l);
  const maxed = l.attainable !== null && l.total >= l.attainable - 1e-9;
  const wiki = wikiMaxOf(l) !== null;
  const open = l.attainable === null && !wiki;
  const share = max > 0 ? Math.min(1, l.total / Math.max(l.total, max)) : 0;
  const fill = open ? share * OPEN_END : share;
  return (
    <details class={maxed ? "meter maxed" : "meter"}>
      <summary>
        <span class="meter-label">{l.label}</span>
        <span class="meter-value">
          {l.complete ? "" : "≥ "}<strong>{amount(l.total, l.percent)}</strong>
          <span class="muted"> of {open ? "≥ " : ""}{amount(max, l.percent)}{wiki && " wiki max"}</span>
          {maxed && <span class="tick" aria-label="maxed"> ✔</span>}
        </span>
        {open ? (
          <span class="xp-row">
            <span class="xp open" role="img" aria-label={`${Math.round(share * 100)}% of the known maximum`}>
              <span style={{ width: `${fill * 100}%` }} />
              <span class="xp-unknown" />
            </span>
            <span class="muted small">max unknown</span>
          </span>
        ) : (
          <span class="xp" role="img" aria-label={`${Math.round(fill * 100)}% of ${wiki ? "the wiki maximum" : "attainable"}`}><span style={{ width: `${fill * 100}%` }} /></span>
        )}
      </summary>
      <ul class="sources">
        {sources.map((s, i) => (
          <li key={i}><span>{s.source}<span class="muted small"> {s.category}</span></span><span class="num">{sourceValue(l, s)}</span></li>
        ))}
        {sources.length === 0 && <li class="muted">No counted sources.</li>}
      </ul>
      {more && <p class="small"><a href={more}>All sources</a></p>}
    </details>
  );
}

export function changes(u: Upgrade): string {
  const parts = Object.entries(u.delta).map(([stat, v]) => `${signed(v)} ${stat}`);
  if (u.cooldownFactor !== 1) parts.push(`ability cooldown ×${num(u.cooldownFactor)}`);
  return parts.join(", ");
}

export function costText(u: Upgrade): string {
  if (u.owned) return u.item.group === "HOTM" ? "Powder ready" : "Owned";
  if (u.cost === null) return u.grind ? "Grinding" : "Price unknown";
  return u.cost === 0 ? "Free" : `${coins(u.cost)} coins`;
}

/** An upgrade: icon, name, what it replaces or changes, the gain and the cost; details open below. */
export function UpgradeLine({ u, rank, unit, focus }: { u: Upgrade; rank?: number; unit?: string; focus?: string }) {
  const icon = u.item.icon || (u.item.modification && u.current ? u.current.id : u.item.id);
  const sub = u.blocked || (u.current ? `${u.item.modification ? "On" : "Replaces"} ${u.current.name}` : changes(u));
  const value = u.owned ? null : perHundredM(u.gain, u.cost, u.gainPer100m);
  return (
    <details class={u.blocked ? "upgrade blocked" : "upgrade"}>
      <summary>
        <ItemIcon id={icon.startsWith("profile:") ? undefined : icon} />
        <span class="upgrade-name">
          <span>{rank !== undefined && <span class="muted">{rank}. </span>}{u.item.name}</span>
          <span class="muted small">{sub}</span>
        </span>
        <span class="upgrade-gain">{focus ?? `+${num(u.gain)}%`}</span>
        <span class={u.cost === null && !u.owned ? "upgrade-cost muted" : "upgrade-cost"}>
          {costText(u)}
          {value && <span class="per-coin muted small">{value}</span>}
        </span>
      </summary>
      <dl class="facts">
        {changes(u) && <><dt>Changes</dt><dd>{changes(u)}</dd></>}
        {u.rateBefore !== null && u.rateAfter !== null && <><dt>Rate</dt><dd>{perHour(u.rateBefore)} to {perHour(u.rateAfter)} {unit ? rateUnit(unit) : "per hour"}</dd></>}
        {u.cost !== null && u.costPerUnit !== null && u.gain > 0 && <><dt>Cost per 1%</dt><dd>{coins(u.costPerUnit)} coins</dd></>}
        {u.bestGain !== undefined && u.bestGain !== null && <><dt>Best method</dt><dd>{u.bestGain > 0 ? `+${num(u.bestGain * 100)}%` : "no rate change"}</dd></>}
        {u.blocked && <><dt>Blocked</dt><dd>{u.blocked}</dd></>}
        <dt>Price</dt><dd>{stamped(u.priceSource || u.item.source)}</dd>
      </dl>
    </details>
  );
}

/** Coins / hour of every method as bars: the best is diamond blue, the selected one gold; picking a row selects it. */
export function MethodChart({ rows, selected, onPick }: { rows: MethodRow[]; selected: string; onPick: (method: string) => void }) {
  const known = rows.filter((r) => r.totalCoinsPerHour !== null);
  const top = Math.max(1, ...known.map((r) => r.totalCoinsPerHour!));
  const best = known[0]?.method;
  return (
    <ol class="chart">
      {rows.map((r) => {
        const v = r.totalCoinsPerHour;
        const cls = ["chart-row", r.method === best ? "best" : "", r.method === selected ? "selected" : ""].join(" ").trim();
        return (
          <li key={r.method} class={cls}>
            <button type="button" onClick={() => onPick(r.method)} aria-pressed={r.method === selected}>
              <span class="chart-label">{r.label}</span>
              <span class="chart-bar" aria-hidden="true"><span style={{ width: `${v === null ? 0 : (100 * v) / top}%` }} /></span>
              <span class="chart-value">{v === null ? "?" : coins(v)}</span>
            </button>
            <p class="chart-note muted small">
              {r.error ? `Rate unavailable: ${r.error}` : `${r.lowerBound || !r.statsComplete ? "≥ " : ""}${perHour(r.itemsPerHour)} ${r.item}/h`}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
