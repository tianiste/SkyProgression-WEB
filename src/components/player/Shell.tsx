import type { ComponentChildren } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { ItemIcon } from "./ItemIcon";
import { VIEWS, age, load, pageUrl, profileLabel, readQuery, LookupError, NAME, type Common, type Option, type Query, type View } from "../../lib/player";
import { SKILLS } from "../../lib/skills";
import { SITE } from "../../config";

/** Where the local companion is set up; SITE.companion once the config has it. */
export const COMPANION = (SITE as { companion?: string }).companion ?? "https://github.com/tianiste/SkyProgression/blob/main/docs/SETUP.md#local-companion";

/** The page's query, its answer, and a setter that updates the URL and loads again. */
export function usePlayer<T extends Common>(view: View) {
  const [q, setQ] = useState<Query | null>(null);
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<LookupError | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => setQ(readQuery(view)), []);
  useEffect(() => {
    if (!q) return;
    if (!NAME.test(q.name)) { setError(new LookupError("Not a Minecraft name.", false)); return; }
    const controller = new AbortController();
    setBusy(true);
    setError(null);
    load<T>(q, controller.signal)
      .then((d) => {
        setData(d);
        document.title = `${d.player || q.name}: ${VIEWS.find((v) => v.id === view)!.label} | SkyProgression`;
      })
      .catch((e: unknown) => { if (!controller.signal.aborted) setError(e instanceof LookupError ? e : new LookupError(String(e))); })
      .finally(() => { if (!controller.signal.aborted) setBusy(false); });
    return () => controller.abort();
  }, [q && pageUrl(q)]);

  function update(change: Partial<Query>) {
    if (!q) return;
    const next = { ...q, ...change };
    history.replaceState(null, "", pageUrl(next));
    setQ(next);
  }
  return { q, data, error, busy, update };
}

interface Props<T extends Common> {
  view: View;
  state: ReturnType<typeof usePlayer<T>>;
  /** Selectors the page uses (the method is always shown, prices only where coins appear). */
  prices?: boolean;
  /** The purchase cost mode, where upgrade costs appear. */
  cost?: boolean;
  god?: boolean;
  children?: ComponentChildren;
}

const API_NAMES: Record<string, string> = { inventory: "Inventory API", collections: "Collections API", skills: "Skills API", vault: "Personal Vault API" };

/** The method menu's groups, by where each method is mined; a method the API adds later lands in "Other". */
const METHOD_GROUPS: [string, string[]][] = [
  ["Crystal Hollows", ["GROTTO", "MF_GEMS", "MF_RUBY", "MF_TOPAZ"]],
  ["Glacite Tunnels", ["UMBER", "TUNGSTEN", "SHAFTING"]],
  ["Ores", ["COAL", "GOLD"]],
  ["Blocks", ["OBSIDIAN", "COBBLESTONE", "END_STONE", "MYCELIUM", "RED_SAND"]],
];

function methodGroups(methods: Option[]): [string, Option[]][] {
  const byId = new Map(methods.map((m) => [m.id, m]));
  const placed = new Set(METHOD_GROUPS.flatMap(([, ids]) => ids));
  const groups = METHOD_GROUPS.map(([label, ids]) => [label, ids.flatMap((id) => byId.get(id) ?? [])] as [string, Option[]]);
  groups.push(["Other", methods.filter((m) => !placed.has(m.id))]);
  return groups.filter(([, list]) => list.length > 0);
}

/** True on phones, where the page's options fold behind one "Options" summary. */
function usePhone(): boolean {
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const media = matchMedia("(max-width: 640px)");
    setPhone(media.matches);
    const change = () => setPhone(media.matches);
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);
  return phone;
}

export function Shell<T extends Common>({ view, state, prices = false, cost = false, god = false, children }: Props<T>) {
  const { q, data, error, busy, update } = state;
  const name = data?.player || q?.name || "";
  const off = data ? (["inventory", "collections", "skills"] as const).filter((k) => !data.api[k]) : [];
  const vaultOff = data !== null && data.api.inventory && !data.api.vault;
  // An API or relay without the cost option ignores it: no control then, and a note if one was asked for.
  const costModes = cost && data?.costModes?.length ? data.costModes : null;
  const costIgnored = costModes !== null && !!q?.cost && q.cost !== data!.costMode;
  const tab = (id: View) => (q ? pageUrl({ ...q, view: id }) : "#");
  // No tabs for a player that does not exist or has no profiles.
  const known = data || !error || error.retry;
  const phone = usePhone();
  const [optionsOpen, setOptionsOpen] = useState(false);
  // The page tabs scroll sideways on phones: keep the current one in view.
  const tabsRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const row = tabsRef.current?.querySelector<HTMLElement>("ul");
    const on = row?.querySelector<HTMLElement>('[aria-current="page"]');
    if (row && on) row.scrollLeft = Math.max(0, on.offsetLeft - row.offsetLeft - 16);
  }, [view, known]);
  const methodId = view === "hotm" ? q?.method || "MF_GEMS" : data?.method;
  const summary = data ? [
    data.methods.find((m) => m.id === methodId)?.label,
    prices ? data.priceModes.find((m) => m.id === data.priceMode)?.label : null,
    god && data.godPotion ? "God Potion" : null,
  ].filter(Boolean).join(" · ") : "";

  return (
    <div class="player" aria-busy={busy}>
      <header class="player-head">
        <h1 class="player-name">{name || "Player"}</h1>
        {known && <SkillTabs q={q} current="mining" />}
        {data && (
          <details class="player-options" open={!phone || optionsOpen} onToggle={(e) => phone && setOptionsOpen((e.currentTarget as HTMLDetailsElement).open)}>
            <summary><span>Options</span> <span class="muted">{summary}</span></summary>
            <div class="player-controls">
              {data.profiles.length > 1 && (
                <label>
                  <span>Profile</span>
                  <select value={data.profile.id} disabled={busy} onChange={(e) => {
                    const p = data.profiles.find((x) => x.id === (e.target as HTMLSelectElement).value);
                    if (p) update({ profile: p.selected ? "" : p.name });
                  }}>
                    {data.profiles.map((p) => <option value={p.id} key={p.id}>{profileLabel(p)}</option>)}
                  </select>
                </label>
              )}
              {(
                <label>
                  <span>Method</span>
                  <select value={methodId} disabled={busy} onChange={(e) => update({ method: (e.target as HTMLSelectElement).value })}>
                    {methodGroups(data.methods).map(([label, list]) => (
                      <optgroup label={label} key={label}>
                        {list.map((m) => <option value={m.id} key={m.id}>{m.label}</option>)}
                      </optgroup>
                    ))}
                  </select>
                </label>
              )}
              {prices && (
                <label>
                  <span>Price</span>
                  <select value={data.priceMode} disabled={busy} onChange={(e) => update({ price: (e.target as HTMLSelectElement).value })}>
                    {data.priceModes.map((m) => <option value={m.id} key={m.id} title={m.meaning}>{m.label}</option>)}
                  </select>
                </label>
              )}
              {costModes && (
                <label title={costModes.find((m) => m.id === data.costMode)?.meaning}>
                  <span>Cost</span>
                  <select value={data.costMode} disabled={busy} onChange={(e) => update({ cost: (e.target as HTMLSelectElement).value })}>
                    {costModes.map((m) => <option value={m.id} key={m.id} title={m.meaning}>{m.label}</option>)}
                  </select>
                </label>
              )}
              {god && (
                <label class="check">
                  <input type="checkbox" checked={data.godPotion} disabled={busy} onChange={(e) => update({ god: (e.target as HTMLInputElement).checked })} />
                  <span>God Potion</span>
                </label>
              )}
            </div>
          </details>
        )}
        {data && (
          <p class="player-age">
            {data.profiles.length === 1 && <>{profileLabel(data.profile)} · </>}
            Profile {age(data.fetchedAt)}{data.pricesAt ? <> · prices {age(data.pricesAt)}</> : null}
            {costIgnored && <> · costs at instant-buy</>}
          </p>
        )}
        {known && <nav class="player-tabs" aria-label="Mining pages" ref={tabsRef}>
          <ul>
            {VIEWS.map((v) => (
              <li key={v.id}><a href={tab(v.id)} aria-current={v.id === view ? "page" : undefined}>{v.label}</a></li>
            ))}
          </ul>
        </nav>}
      </header>

      <div aria-live="polite">
        {error && (
          <div class="player-error" role="alert">
            <p><strong>{error.message}</strong></p>
            {error.retry && <p><button type="button" class="link-button" onClick={() => q && update({})}>Try again</button></p>}
            {(error as LookupError & { kind?: string }).kind === "outage" && <p><a href={COMPANION}>Set up the companion</a></p>}
            <p><a href="/player/">Other player</a></p>
          </div>
        )}
        {!error && !data && <p class="player-loading">Loading {q?.name ?? "the player"}…</p>}
      </div>

      {data && off.length === 0 && vaultOff && (
        <p class="muted small">Personal Vault API off: vault not counted.</p>
      )}
      {data && off.length > 0 && (
        <div class="api-help">
          <p>
            <strong>API off:</strong> {joinList([...off.map((k) => API_NAMES[k]!), ...(vaultOff ? ["Personal Vault API"] : [])])}. Those values show as unknown.
          </p>
          <p>
            Turn on: <strong>SkyBlock Menu → Settings → API Settings</strong>.
          </p>
        </div>
      )}

      {data && <div class={busy ? "player-body stale" : "player-body"}>{children}</div>}
    </div>
  );
}

/** One tab per skill with a player page, keeping the profile and the mining options in the link. */
export function SkillTabs({ q, current }: { q: Query | null; current: string }) {
  return (
    <nav class="skill-tabs" aria-label="Skills">
      <ul>
        {SKILLS.filter((s) => s.page).map((s) => (
          <li key={s.id}>
            <a href={q ? pageUrl({ ...q, view: s.page! }) : "#"} aria-current={s.id === current ? "true" : undefined}>
              <ItemIcon id={s.icon} />
              {s.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function joinList(items: string[]): string {
  return items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
}
