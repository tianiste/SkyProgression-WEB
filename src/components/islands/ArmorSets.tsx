import { useEffect, useMemo, useState } from "preact/hooks";
import type { ComponentChildren } from "preact";
import type { ArmorSet, GearData, Stats, Step, UseCase } from "../../gear/model";
import { SLOTS, USES, titleCase } from "../../gear/model";
import type { IconTable } from "../../gear/load";
import { STAT_LABEL } from "../../gear/stats";

const MAX = 4;
const rarityVar = (r?: string) => (r ? `var(--r-${r.toLowerCase().replace(/_/g, "-")}, var(--text))` : undefined);
const fmt = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 1 });
const statName = (k: string) => STAT_LABEL[k] ?? titleCase(k);

function readUrl(ids: Set<string>) {
  const q = new URLSearchParams(location.search);
  const sets = (q.get("sets") ?? "").split(",").filter((s) => ids.has(s)).slice(0, MAX);
  return { sets, use: q.get("use") ?? "" };
}
function writeUrl(sets: string[], use: string) {
  const q = new URLSearchParams(location.search);
  sets.length ? q.set("sets", sets.join(",")) : q.delete("sets");
  use ? q.set("use", use) : q.delete("use");
  const s = q.toString();
  history.replaceState(null, "", `${location.pathname}${s ? `?${s}` : ""}${location.hash}`);
}

function Item({ id, icons, size = 32 }: { id?: string; icons: IconTable; size?: 16 | 32 }) {
  const t = id ? icons[id] : undefined;
  return (
    <span class="slot" aria-hidden="true">
      {t ? <img class={t.smooth ? undefined : "pixelated"} src={t.src} width={size} height={size} alt="" loading="lazy" decoding="async" /> : <span class="gr-none" style={`width:${size}px;height:${size}px`} />}
    </span>
  );
}

/** Pressed-state buttons for one choice (the grid filter, the compare view, the progression use). */
function Choice({ label, value, options, onPick }: { label: string; value: string; options: [string, string][]; onPick: (v: string) => void }) {
  return (
    <div class="gr-choice" role="group" aria-label={label}>
      {options.map(([v, text]) => (
        <button type="button" aria-pressed={v === value} onClick={() => onPick(v)}>
          {text}
        </button>
      ))}
    </div>
  );
}

export default function ArmorSets({ data, icons }: { data: GearData; icons: IconTable }) {
  const byId = useMemo(() => new Map(data.sets.map((s) => [s.id, s])), [data]);
  const [picked, setPicked] = useState<string[]>([]);
  const [use, setUse] = useState("");
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const u = readUrl(new Set(byId.keys()));
    setPicked(u.sets);
    setUse(u.use);
  }, []);
  const update = (sets: string[], u = use) => {
    setPicked(sets);
    setUse(u);
    writeUrl(sets, u);
  };
  const toggle = (id: string) => update(picked.includes(id) ? picked.filter((p) => p !== id) : picked.length < MAX ? [...picked, id] : picked);

  // The main uses first, then any other the data names (Kuudra, Crimson Isle, events).
  const useIds = [...new Set([...USES, ...data.sets.flatMap((s) => s.uses), ...data.uses.map((u) => u.id)])].filter(
    (u) => data.sets.some((s) => s.uses.includes(u)) || data.uses.some((x) => x.id === u),
  );
  const useName = (id: string) => data.uses.find((u) => u.id === id)?.name ?? titleCase(id);
  const q = query.trim().toLowerCase();
  const shown = data.sets.filter((s) => (filter === "all" || s.uses.includes(filter)) && (!q || s.name.toLowerCase().includes(q) || s.pieces.some((p) => p.name.toLowerCase().includes(q))));
  const sets = picked.map((id) => byId.get(id)).filter((s): s is ArmorSet => !!s);

  if (data.sets.length === 0) return <p class="gr-empty">No armor data yet.</p>;

  return (
    <div class="gr">
      <section aria-labelledby="gr-sets">
        <h2 id="gr-sets" class="visually-hidden">
          Armor sets
        </h2>
        <div class="gr-tools">
          <label class="gr-search">
            <span class="visually-hidden">Search sets</span>
            <input type="search" placeholder="Search" value={query} onInput={(e) => setQuery((e.target as HTMLInputElement).value)} />
          </label>
          <Choice label="Filter by use" value={filter} options={[["all", "All"], ...useIds.map((u): [string, string] => [u, useName(u)])]} onPick={setFilter} />
        </div>
        <p class="gr-count small muted" aria-live="polite">
          {shown.length} sets · {picked.length}/{MAX} picked
          {picked.length > 0 && (
            <button type="button" class="gr-link" onClick={() => update([])}>
              Clear
            </button>
          )}
        </p>
        <ul class="gr-grid">
          {shown.map((s) => {
            const on = picked.includes(s.id);
            return (
              <li key={s.id}>
                <button type="button" class="gr-tile" aria-pressed={on} disabled={!on && picked.length >= MAX} onClick={() => toggle(s.id)}>
                  <Item id={s.icon} icons={icons} />
                  <span class="gr-name" style={{ color: rarityVar(s.rarity) }}>
                    {s.name}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        {shown.length === 0 && <p class="muted">No sets match.</p>}
      </section>

      {sets.length > 0 && <Compare sets={sets} icons={icons} remove={(id) => update(picked.filter((p) => p !== id))} />}
      {sets.length > 0 && <Progression sets={sets} uses={data.uses} useIds={useIds} useName={useName} use={use} setUse={(u) => update(picked, u)} icons={icons} />}
    </div>
  );
}

type View = "set" | (typeof SLOTS)[number];

function statsFor(s: ArmorSet, view: View): Stats | null {
  if (view === "set") return s.stats;
  const p = s.pieces.find((x) => x.slot === view);
  return p ? p.stats : null;
}

function Compare({ sets, icons, remove }: { sets: ArmorSet[]; icons: IconTable; remove: (id: string) => void }) {
  const [view, setView] = useState<View>("set");
  const all = sets.map((s) => statsFor(s, view));
  const keys = [...new Set(all.flatMap((st) => (st ? Object.keys(st) : [])))].sort((a, b) => {
    const order = Object.keys(STAT_LABEL);
    return (order.indexOf(a) + 999) % 999 - (order.indexOf(b) + 999) % 999 || a.localeCompare(b);
  });
  // A set with known stats but no entry for a stat has 0 of it; unknown stats stay null.
  const value = (i: number, k: string) => (all[i] ? (all[i]![k] ?? 0) : null);
  const best = (k: string) => {
    const vals = sets.map((_, i) => value(i, k)).filter((v): v is number => v !== null);
    const top = Math.max(...vals);
    return vals.length > 1 && vals.some((v) => v !== top) ? top : null;
  };
  const rows: { label: string; cell: (s: ArmorSet, i: number) => ComponentChildren; best?: (i: number) => boolean }[] = [
    ...keys.map((k) => {
      const b = best(k);
      return {
        label: statName(k),
        cell: (_: ArmorSet, i: number) => {
          const v = value(i, k);
          return v === null ? <span class="muted">?</span> : fmt(v);
        },
        best: (i: number) => b !== null && value(i, k) === b,
      };
    }),
    ...(keys.length === 0 ? [{ label: "Stats", cell: () => <span class="muted">Unknown</span> }] : []),
  ];
  const extra: { label: string; cell: (s: ArmorSet) => ComponentChildren }[] = [
    { label: "Set bonus", cell: (s) => (s.bonus.length
          ? s.bonus.map((b) => (
              <p>
                {b.name && <b>{b.name}</b>}
                {b.kind && b.kind !== "Full Set Bonus" && <span class="muted"> ({b.kind.toLowerCase()})</span>}
                {b.name && ": "}
                {b.text}
              </p>
            ))
          : <span class="muted">None</span>) },
    { label: "Stars", cell: (s) => s.stars ?? <span class="muted">None</span> },
    { label: "Gem slots", cell: (s) => (s.gemSlots.length ? s.gemSlots.map((g) => <p>{g}</p>) : <span class="muted">None</span>) },
    { label: "How to get", cell: (s) => (s.obtain.length ? s.obtain.map((o) => <p>{o}</p>) : <span class="muted">?</span>) },
    { label: "Sources", cell: (s) => <Sources list={s.sources} /> },
  ];
  const viewOptions: [string, string][] = [["set", "Full set"], ...SLOTS.filter((sl) => sets.some((s) => s.pieces.some((p) => p.slot === sl))).map((sl): [string, string] => [sl, titleCase(sl)])];

  return (
    <section class="gr-compare" aria-labelledby="gr-compare">
      <h2 id="gr-compare">Compare</h2>
      <Choice label="Stats for" value={view} options={viewOptions} onPick={(v) => setView(v as View)} />
      <div class="gr-table-wrap">
        <table class="gr-table">
          <thead>
            <tr>
              <td />
              {sets.map((s) => (
                <th scope="col">
                  <SetHead s={s} icons={icons} remove={remove} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr>
                <th scope="row">{r.label}</th>
                {sets.map((s, i) => (
                  <td class="num" data-best={r.best?.(i) || undefined}>
                    {r.cell(s, i)}
                    {r.best?.(i) && <span class="visually-hidden"> (best)</span>}
                  </td>
                ))}
              </tr>
            ))}
            {extra.map((r) => (
              <tr>
                <th scope="row">{r.label}</th>
                {sets.map((s) => (
                  <td class="gr-text">{r.cell(s)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div class="gr-cards">
        {sets.map((s, i) => (
          <article class="gr-card">
            <SetHead s={s} icons={icons} remove={remove} />
            <dl>
              {rows.map((r) => (
                <div data-best={r.best?.(i) || undefined}>
                  <dt>{r.label}</dt>
                  <dd class="num">
                    {r.cell(s, i)}
                    {r.best?.(i) && <span class="gr-best">best</span>}
                  </dd>
                </div>
              ))}
              {extra.map((r) => (
                <div class="gr-wide">
                  <dt>{r.label}</dt>
                  <dd>{r.cell(s)}</dd>
                </div>
              ))}
            </dl>
          </article>
        ))}
      </div>
    </section>
  );
}

function SetHead({ s, icons, remove }: { s: ArmorSet; icons: IconTable; remove: (id: string) => void }) {
  return (
    <div class="gr-head">
      <span class="gr-pieces">
        {s.pieces.map((p) => (
          <Item id={p.id} icons={icons} size={16} />
        ))}
      </span>
      <span class="gr-head-name" style={{ color: rarityVar(s.rarity) }}>
        {s.name}
      </span>
      {s.rarity && <span class="tag">{titleCase(s.rarity)}</span>}
      <button type="button" class="gr-link" aria-label={`Remove ${s.name}`} onClick={() => remove(s.id)}>
        Remove
      </button>
    </div>
  );
}

function Sources({ list }: { list: { label: string; url?: string }[] }) {
  if (list.length === 0) return <span class="muted">?</span>;
  return (
    <span class="gr-sources">
      {list.map((s, i) => (
        <>
          {i > 0 && ", "}
          {s.url ? <a href={s.url}>{s.label}</a> : s.label}
        </>
      ))}
    </span>
  );
}

function Progression(props: { sets: ArmorSet[]; uses: UseCase[]; useIds: string[]; useName: (id: string) => string; use: string; setUse: (u: string) => void; icons: IconTable }) {
  const { sets, uses, useIds, useName, icons } = props;
  const [focus, setFocus] = useState(sets[0].id);
  const set = sets.find((s) => s.id === focus) ?? sets[0];
  const use = props.use || set.uses.find((u) => uses.some((x) => x.id === u)) || uses[0]?.id || "";
  const advice = uses.find((u) => u.id === use);
  const steps: Step[] = advice ? (advice.sets[set.id] ?? advice.steps).filter((st) => applies(st, set)) : [];

  return (
    <section class="gr-progress" aria-labelledby="gr-progress">
      <h2 id="gr-progress">Upgrade order</h2>
      {sets.length > 1 && <Choice label="Set" value={set.id} options={sets.map((s) => [s.id, s.name])} onPick={setFocus} />}
      {uses.length > 0 && <Choice label="Use" value={use} options={useIds.filter((u) => uses.some((x) => x.id === u)).map((u) => [u, useName(u)])} onPick={props.setUse} />}
      {steps.length > 0 ? (
        <ol class="gr-steps">
          {steps.map((st) => (
            <li>
              <span class="gr-step-items">
                {st.items.filter((i) => icons[i]).slice(0, 3).map((i) => (
                  <Item id={i} icons={icons} size={16} />
                ))}
              </span>
              <span>
                <b>{st.title}</b>
                {st.detail && <span class="muted"> {st.detail}</span>}
                {st.sources.length > 0 && (
                  <span class="small muted gr-src">
                    {" "}
                    <Sources list={st.sources} />
                  </span>
                )}
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p class="muted">{use ? `No advice for ${useName(use).toLowerCase()} yet.` : "No upgrade advice yet."}</p>
      )}
      {advice && advice.sources.length > 0 && (
        <p class="small muted">
          From <Sources list={advice.sources} />.
        </p>
      )}
    </section>
  );
}

/** Steps for gems or stars only show for sets that have gem slots or can be starred. */
function applies(st: Step, s: ArmorSet) {
  if (/gem/.test(st.kind)) return s.gemSlots.length > 0;
  if (/star|essence/.test(st.kind)) return !!s.stars;
  return true;
}

