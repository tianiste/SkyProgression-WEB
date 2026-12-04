/** @jsxImportSource react */
/**
 * The armor sets page: a grid to pick up to four sets, a comparison dialog, and the cited upgrade order per use. Built from
 * shadcn/ui components (React source, run on Preact through preact/compat; see docs/DESIGN.md).
 */
import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { XIcon } from "lucide-react";
import type { ArmorSet, GearData, Step, UseCase } from "@/gear/model";
import { SLOTS, USES, titleCase } from "@/gear/model";
import type { IconTable } from "@/gear/load";
import { STAT_ICON, STAT_LABEL } from "@/gear/stats";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/gear-ui/ui/badge";
import { Button } from "@/components/gear-ui/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/gear-ui/ui/card";
import { Dialog, DialogContent, DialogTitle } from "@/components/gear-ui/ui/dialog";
import { Input } from "@/components/gear-ui/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/gear-ui/ui/tabs";
import { Toggle } from "@/components/gear-ui/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "@/components/gear-ui/ui/toggle-group";
import { TooltipProvider } from "@/components/gear-ui/ui/tooltip";

const MAX = 4;
const rarityColor = (r?: string) => (r ? `var(--r-${r.toLowerCase().replace(/_/g, "-")}, var(--text))` : undefined);
const fmt = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 1 });
const statName = (k: string) => STAT_LABEL[k] ?? titleCase(k);

function readUrl(ids: Set<string>) {
  const q = new URLSearchParams(location.search);
  const sets = (q.get("sets") ?? "").split(",").filter((s) => ids.has(s)).slice(0, MAX);
  return { sets, use: q.get("use") ?? "", open: q.has("compare") };
}
/** The picked sets, use and open comparison live in the URL, so a copied link shows the same comparison. */
function writeUrl(sets: string[], use: string, open: boolean) {
  const q = new URLSearchParams(location.search);
  sets.length ? q.set("sets", sets.join(",")) : q.delete("sets");
  use ? q.set("use", use) : q.delete("use");
  open ? q.set("compare", "1") : q.delete("compare");
  const s = q.toString();
  history.replaceState(null, "", `${location.pathname}${s ? `?${s}` : ""}${location.hash}`);
}

function Item({ id, icons, size = 32 }: { id?: string; icons: IconTable; size?: 16 | 32 }) {
  const t = id ? icons[id] : undefined;
  return (
    <span className="slot" aria-hidden="true">
      {t ? (
        <img className={t.smooth ? undefined : "pixelated"} src={t.src} width={size} height={size} alt="" loading="lazy" decoding="async" />
      ) : (
        <span className="block" style={{ width: size, height: size }} />
      )}
    </span>
  );
}

/** One choice out of a few (filter, stats view, focused set): a single-select toggle group that wraps on phones. */
function Choice({ label, value, options, onPick }: { label: string; value: string; options: [string, string][]; onPick: (v: string) => void }) {
  return (
    <ToggleGroup type="single" variant="outline" size="sm" spacing={2} aria-label={label} value={value} onValueChange={(v) => v && onPick(v)} className="w-auto flex-wrap">
      {options.map(([v, text]) => (
        <ToggleGroupItem key={v} value={v} className="px-2.5 data-[state=on]:border-primary">
          {text}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

export default function ArmorSets({ data, icons }: { data: GearData; icons: IconTable }) {
  const byId = useMemo(() => new Map(data.sets.map((s) => [s.id, s])), [data]);
  const [picked, setPicked] = useState<string[]>([]);
  const [use, setUse] = useState("");
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");

  const [open, setOpen] = useState(false);

  useEffect(() => {
    const u = readUrl(new Set(byId.keys()));
    setPicked(u.sets);
    setUse(u.use);
    setOpen(u.open && u.sets.length > 0);
  }, []);
  const update = (sets: string[], u = use, o = open && sets.length > 0) => {
    setPicked(sets);
    setUse(u);
    setOpen(o);
    writeUrl(sets, u, o);
  };
  const show = (o: boolean) => update(picked, use, o && picked.length > 0);
  const toggle = (id: string) => update(picked.includes(id) ? picked.filter((p) => p !== id) : picked.length < MAX ? [...picked, id] : picked);

  // The main uses first, then any other the data names.
  const useIds = [...new Set([...USES, ...data.sets.flatMap((s) => s.uses), ...data.uses.map((u) => u.id)])].filter(
    (u) => data.sets.some((s) => s.uses.includes(u)) || data.uses.some((x) => x.id === u),
  );
  const useName = (id: string) => data.uses.find((u) => u.id === id)?.name ?? titleCase(id);
  const q = query.trim().toLowerCase();
  const shown = data.sets.filter(
    (s) => (filter === "all" || s.uses.includes(filter)) && (!q || s.name.toLowerCase().includes(q) || s.full.toLowerCase().includes(q) || s.pieces.some((p) => p.name.toLowerCase().includes(q))),
  );
  const sets = picked.map((id) => byId.get(id)).filter((s): s is ArmorSet => !!s);

  if (data.sets.length === 0) return <p>No armor data yet.</p>;

  return (
    <TooltipProvider delayDuration={200}>
      <div className="gr-ui flex flex-col gap-8">
        <section aria-labelledby="gr-sets" className="flex flex-col gap-3">
          <h2 id="gr-sets" className="visually-hidden">
            Armor sets
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <Input type="search" placeholder="Search" aria-label="Search sets" value={query} onInput={(e) => setQuery((e.target as HTMLInputElement).value)} className="w-full sm:w-56" />
            <Choice label="Filter by use" value={filter} options={[["all", "All"], ...useIds.map((u): [string, string] => [u, useName(u)])]} onPick={setFilter} />
          </div>
          <p className="flex min-h-8 items-center gap-2 text-sm text-muted-foreground" aria-live="polite">
            {shown.length} sets · {picked.length}/{MAX} picked
            {picked.length > 0 && (
              <Button variant="link" size="sm" className="px-2" onClick={() => update([])}>
                Clear
              </Button>
            )}
          </p>
          <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))]">
            {shown.map((s) => {
              const on = picked.includes(s.id);
              return (
                <li key={s.id} className="flex">
                  <Toggle
                    variant="outline"
                    pressed={on}
                    disabled={!on && picked.length >= MAX}
                    onPressedChange={() => toggle(s.id)}
                    aria-label={s.full === s.name || s.full === `${s.name} Armor` ? undefined : `${s.name} (${s.full})`}
                    className="h-auto w-full justify-start gap-2 p-1.5 text-left whitespace-normal data-[state=on]:border-primary"
                  >
                    <Item id={s.icon} icons={icons} />
                    <span className="font-semibold" style={{ color: rarityColor(s.rarity) }}>
                      {s.name}
                    </span>
                  </Toggle>
                </li>
              );
            })}
          </ul>
          {shown.length === 0 && (
            <p className="flex items-center gap-2 text-muted-foreground">
              No sets match.
              <Button variant="outline" size="sm" onClick={() => { setQuery(""); setFilter("all"); }}>
                Show all
              </Button>
            </p>
          )}
        </section>

        {sets.length > 0 && <Progression sets={sets} uses={data.uses} setNotes={data.setNotes} useIds={useIds} useName={useName} use={use} setUse={(u) => update(picked, u)} icons={icons} />}
        {sets.length >= 2 && <CompareBar count={sets.length} onOpen={() => show(true)} onClear={() => update([])} />}
        {sets.length > 0 && (
          <Compare
            sets={sets}
            icons={icons}
            open={open}
            onOpenChange={show}
            clear={() => update([])}
            useName={useName}
            remove={(id) => {
              const rest = picked.filter((p) => p !== id);
              update(rest, use, rest.length > 0 && open);
            }}
          />
        )}
      </div>
    </TooltipProvider>
  );
}

const muted = (t: string) => <span className="text-muted-foreground">{t}</span>;

/** A stat's name in its Hypixel colour after its in-game symbol; the symbol carries the name for screen readers. */
function StatLabel({ k }: { k: string }) {
  const icon = STAT_ICON[k];
  const name = statName(k);
  return (
    <span className="flex items-center gap-1.5" style={icon ? { color: `var(--mc-${icon.color})` } : undefined}>
      {icon?.sym ? (
        <span className="gr-sym inline-block w-4 shrink-0 text-center" role="img" aria-label={name}>
          {icon.sym}
        </span>
      ) : (
        <span className="inline-block w-4 shrink-0" aria-hidden="true" />
      )}
      <span aria-hidden={icon?.sym ? true : undefined}>{name}</span>
    </span>
  );
}


type Tab = "set" | (typeof SLOTS)[number];

/** Short text with a "more" button when it runs past two lines' worth. */
function Short({ children, long }: { children: ReactNode; long: boolean }) {
  const [more, setMore] = useState(false);
  if (!long) return <>{children}</>;
  return (
    <>
      <span className={more ? undefined : "line-clamp-2"}>{children}</span>
      <Button variant="link" size="sm" className="h-auto p-0 text-xs" aria-expanded={more} onClick={() => setMore(!more)}>
        {more ? "less" : "more"}
      </Button>
    </>
  );
}

/**
 * The comparison in a dialog: a column per set (empty slots up to four), one row per stat at least one set has, each
 * with Hypixel's symbol and colour, differences against a chosen baseline set, then the set's other facts.
 */
function Compare(props: {
  sets: ArmorSet[];
  icons: IconTable;
  open: boolean;
  onOpenChange: (o: boolean) => void;
  remove: (id: string) => void;
  clear: () => void;
  useName: (id: string) => string;
}) {
  const { sets, icons, remove, useName } = props;
  const [tab, setTab] = useState<Tab>("set");
  const [diffs, setDiffs] = useState(true);
  const [baseId, setBaseId] = useState("");
  const base = sets.find((s) => s.id === baseId) ?? sets[0];
  const statsOf = (s: ArmorSet) => (tab === "set" ? s.stats : (s.pieces.find((p) => p.slot === tab)?.stats ?? null));
  const all = sets.map(statsOf);
  const order = Object.keys(STAT_LABEL);
  const keys = [...new Set(all.flatMap((st) => (st ? Object.keys(st) : [])))]
    .filter((k) => all.some((st) => (st?.[k] ?? 0) !== 0))
    .sort((a, b) => ((order.indexOf(a) + 999) % 999) - ((order.indexOf(b) + 999) % 999) || a.localeCompare(b));
  // A set with known stats but no entry for a stat has 0 of it; unknown stats stay null.
  const value = (i: number, k: string) => (all[i] ? (all[i]![k] ?? 0) : null);
  const bi = sets.indexOf(base);
  const num = (k: string, v: number) => `${fmt(v)}${STAT_ICON[k]?.pct ? "%" : ""}`;
  const tabs: [Tab, string][] = [["set", "Full set"], ...SLOTS.filter((sl) => sets.some((s) => s.pieces.some((p) => p.slot === sl))).map((sl): [Tab, string] => [sl, titleCase(sl)])];
  const empty = MAX - sets.length;
  const pad = "px-2 py-2 sm:px-3";
  const colW = "min-w-[7.5rem] sm:min-w-[9rem]";

  type Row = { label: ReactNode; key: string; cell: (s: ArmorSet, i: number) => ReactNode };
  const facts: Row[] = [
    {
      key: "bonus",
      label: "Set bonus",
      cell: (s) =>
        s.bonus.length
          ? s.bonus.map((b, n) => (
              <p key={n}>
                <Short long={(b.name?.length ?? 0) + b.text.length > 70}>
                  {b.name && <b>{b.name}: </b>}
                  {b.text}
                </Short>
              </p>
            ))
          : muted("None"),
    },
    { key: "stars", label: "Stars", cell: (s) => s.stars ?? muted("None") },
    { key: "gems", label: "Gem slots", cell: (s) => (s.gemSlots.length ? s.gemSlots.map((g) => <p key={g}>{g}</p>) : muted("None")) },
    { key: "get", label: "How to get", cell: (s) => (s.obtain.length ? <Short long={s.obtain.join(" ").length > 60}>{s.obtain.join("; ")}</Short> : muted("?")) },
    { key: "src", label: "Sources", cell: (s) => <Sources list={s.sources} /> },
  ];

  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent
        aria-describedby={undefined}
        className="inset-0 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:max-h-[calc(100dvh-4rem)] sm:w-[min(60rem,calc(100vw-2rem))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-lg sm:border"
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b py-3 pr-14 pl-4">
          <DialogTitle>Compare</DialogTitle>
          <span className="text-sm text-muted-foreground tabular-nums">
            {sets.length}/{MAX} picked
          </span>
          <span className="ml-auto flex items-center gap-1">
            <Toggle variant="outline" size="sm" pressed={diffs} onPressedChange={setDiffs} className="px-2.5 data-[state=on]:border-primary">
              Show diffs
            </Toggle>
            <Button variant="ghost" size="sm" onClick={props.clear}>
              Clear
            </Button>
          </span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-3">
          <Choice label="Stats for" value={tab} options={tabs} onPick={(v) => setTab(v as Tab)} />
          <span className="text-xs text-muted-foreground">
            <span className="text-xp" aria-hidden="true">▲</span> Highest stat in row
          </span>
        </div>
        <div className="mt-3 min-h-0 flex-1 overflow-auto overscroll-contain border-t">
          <table className="w-full border-separate border-spacing-0 text-sm">
            <thead>
              <tr>
                <th className="sticky top-0 left-0 z-20 border-b bg-card pl-4 text-left align-bottom text-xs font-normal text-muted-foreground">
                  <span className={pad}>{tab === "set" ? "Full set" : titleCase(tab)}</span>
                </th>
                {sets.map((s) => (
                  <th key={s.id} scope="col" className={cn("sticky top-0 z-10 border-b bg-card text-left align-top font-normal", pad, colW)}>
                    <span className="flex flex-col items-start gap-1">
                      <Item id={s.icon} icons={icons} />
                      <span className="leading-tight font-semibold" style={{ color: rarityColor(s.rarity) }} title={s.full !== s.name ? s.full : undefined}>
                        {s.name}
                        {s.full !== s.name && <span className="visually-hidden"> ({s.full})</span>}
                      </span>
                      <span className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
                        {s.rarity && (
                          <Badge variant="outline" className="px-1 py-0 text-[0.6875rem]" style={{ color: rarityColor(s.rarity) }}>
                            {titleCase(s.rarity)}
                          </Badge>
                        )}
                        {s.uses.map(useName).join(" · ")}
                      </span>
                      <span className="flex flex-wrap items-center gap-1">
                        {sets.length > 1 &&
                          (s === base ? (
                            <Badge variant="outline" className="border-primary text-primary">
                              Baseline
                            </Badge>
                          ) : (
                            <Button variant="outline" size="sm" className="h-6 px-1.5 text-xs" onClick={() => setBaseId(s.id)}>
                              Set baseline
                            </Button>
                          ))}
                        <Button variant="ghost" size="sm" className="h-6 px-1.5 text-xs" onClick={() => remove(s.id)}>
                          Remove<span className="visually-hidden"> {s.name}</span>
                        </Button>
                      </span>
                    </span>
                  </th>
                ))}
                {Array.from({ length: empty }, (_, n) => (
                  <th key={`e${n}`} className={cn("sticky top-0 z-10 hidden border-b bg-card text-left align-top font-normal sm:table-cell", pad, colW)}>
                    <Button variant="outline" size="sm" className="h-auto w-full flex-col items-start gap-0.5 border-dashed py-2" onClick={() => props.onOpenChange(false)}>
                      Pick armor set
                      <span className="text-xs text-muted-foreground">
                        Slot {sets.length + n + 1} of {MAX}
                      </span>
                    </Button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="[&_td]:border-b [&_th]:border-b">
              {keys.map((k) => {
                const vals = sets.map((_, i) => value(i, k));
                const known = vals.filter((v): v is number => v !== null);
                const top = known.length > 1 && known.some((v) => v !== Math.max(...known)) ? Math.max(...known) : null;
                const b = value(bi, k);
                return (
                  <tr key={k}>
                    <th scope="row" className={cn("sticky left-0 z-[1] bg-card pl-4 text-left align-top font-normal max-sm:max-w-[9rem]", pad)}>
                      <StatLabel k={k} />
                    </th>
                    {sets.map((s, i) => {
                      const v = vals[i];
                      const best = top !== null && v === top;
                      const d = diffs && i !== bi && v !== null && b !== null ? v - b : 0;
                      return (
                        <td key={s.id} className={cn("align-top whitespace-nowrap tabular-nums", pad)}>
                          {v === null ? (
                            muted("?")
                          ) : (
                            <span className={best ? "font-semibold text-xp" : undefined}>
                              {num(k, v)}
                              {best && (
                                <>
                                  <span aria-hidden="true"> ▲</span>
                                  <span className="visually-hidden"> (highest)</span>
                                </>
                              )}
                            </span>
                          )}
                          {d !== 0 && (
                            <span
                              className="ml-1.5 rounded-sm px-1 py-px text-xs font-semibold"
                              style={{ color: d > 0 ? "var(--xp)" : "var(--mc-red)", background: d > 0 ? "color-mix(in srgb, var(--xp) 14%, transparent)" : "color-mix(in srgb, var(--mc-red) 14%, transparent)" }}
                            >
                              {d > 0 ? "+" : "−"}
                              {num(k, Math.abs(d))}
                              <span className="visually-hidden"> vs {base.name}</span>
                            </span>
                          )}
                        </td>
                      );
                    })}
                    {Array.from({ length: empty }, (_, n) => (
                      <td key={`e${n}`} className={cn("hidden text-muted-foreground sm:table-cell", pad)}>
                        –
                      </td>
                    ))}
                  </tr>
                );
              })}
              {keys.length === 0 && (
                <tr>
                  <td colSpan={sets.length + 1 + empty} className={cn(pad, "pl-4 text-muted-foreground")}>
                    No stats known.
                  </td>
                </tr>
              )}
              {facts.map((r) => (
                <tr key={r.key}>
                  <th scope="row" className={cn("sticky left-0 z-[1] bg-card pl-4 text-left align-top font-normal text-muted-foreground", pad)}>
                    {r.label}
                  </th>
                  {sets.map((s, i) => (
                    <td key={s.id} className={cn("align-top text-[0.8125rem] leading-snug [&_p+p]:mt-1", pad)}>
                      {r.cell(s, i)}
                    </td>
                  ))}
                  {Array.from({ length: empty }, (_, n) => (
                    <td key={`e${n}`} className={cn("hidden text-muted-foreground sm:table-cell", pad)}>
                      –
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** Floats at the bottom right while the set list is on screen; it rests at the end of the island, above the footer. */
function CompareBar({ count, onOpen, onClear }: { count: number; onOpen: () => void; onClear: () => void }) {
  return (
    <div className="pointer-events-none sticky bottom-4 z-40 -mt-4 flex justify-end">
      <div className="pointer-events-auto flex items-center gap-1 rounded-full border bg-card p-1 shadow-lg">
        <Button variant="ghost" size="icon" className="size-9 rounded-full" aria-label="Clear selection" onClick={onClear}>
          <XIcon />
        </Button>
        <Button className="h-9 rounded-full px-4 font-semibold" onClick={onOpen}>
          Compare ({count})
        </Button>
      </div>
    </div>
  );
}

function Sources({ list }: { list: { label: string; url?: string }[] }) {
  if (list.length === 0) return muted("?");
  return (
    <span>
      {list.map((s, i) => (
        <span key={i}>
          {i > 0 && ", "}
          {s.url ? <a href={s.url}>{s.label}</a> : s.label}
        </span>
      ))}
    </span>
  );
}

function Progression(props: {
  sets: ArmorSet[];
  uses: UseCase[];
  setNotes: Record<string, Step[]>;
  useIds: string[];
  useName: (id: string) => string;
  use: string;
  setUse: (u: string) => void;
  icons: IconTable;
}) {
  const { sets, uses, useIds, useName, icons } = props;
  const [focus, setFocus] = useState(sets[0].id);
  const set = sets.find((s) => s.id === focus) ?? sets[0];
  const use = props.use || set.uses.find((u) => uses.some((x) => x.id === u)) || uses[0]?.id || "";
  const advice = uses.find((u) => u.id === use);
  // Notes on this set first, then advice that names it, then general advice, then advice about other sets.
  const rank = (st: Step) => (st.sets.length === 0 ? 1 : st.sets.includes(set.id) ? 0 : 2);
  const steps = [...(props.setNotes[set.id] ?? []), ...[...(advice?.steps ?? [])].sort((a, b) => rank(a) - rank(b))];
  const useOptions = useIds.filter((u) => uses.some((x) => x.id === u));

  const list =
    steps.length > 0 ? (
      <ol className="flex flex-col gap-2">
        {steps.map((st, n) => (
          <li key={n}>
            <StepCard st={st} setId={set.id} icons={icons} n={n + 1} />
          </li>
        ))}
      </ol>
    ) : (
      <p className="text-muted-foreground">{use ? `No cited advice for ${useName(use).toLowerCase()} yet.` : "No cited advice yet."}</p>
    );

  return (
    <section aria-labelledby="gr-progress">
    <Card className="gap-4 py-4 sm:py-6">
      <CardHeader className="px-4 sm:px-6">
        <CardTitle>
          <h2 id="gr-progress">Upgrades</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 px-4 sm:px-6">
        {sets.length > 1 && <Choice label="Set" value={set.id} options={sets.map((s) => [s.id, s.name])} onPick={setFocus} />}
        {useOptions.length > 0 ? (
          <Tabs value={use} onValueChange={props.setUse}>
            <TabsList aria-label="Use" className="max-w-full flex-wrap justify-start group-data-[orientation=horizontal]/tabs:h-auto">
              {useOptions.map((u) => (
                <TabsTrigger key={u} value={u} className="flex-none">
                  {useName(u)}
                </TabsTrigger>
              ))}
            </TabsList>
            {useOptions.map((u) => (
              <TabsContent key={u} value={u}>
                {u === use && list}
              </TabsContent>
            ))}
          </Tabs>
        ) : (
          list
        )}
      </CardContent>
    </Card>
    </section>
  );
}

function StepCard({ st, setId, icons, n }: { st: Step; setId: string; icons: IconTable; n: number }) {
  const hasChips = st.order.length + st.reforges.length + st.enchants.length + st.items.length > 0;
  return (
    <Card className="gap-2 py-3 shadow-none">
      <CardHeader className="px-3">
        <CardTitle className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted-foreground tabular-nums">{n}.</span>
          {st.title}
        </CardTitle>
        {st.sets.includes(setId) && st.title !== "For this set" && (
          <CardAction>
            <Badge variant="outline" className="border-gold text-gold">
              This set
            </Badge>
          </CardAction>
        )}
      </CardHeader>
      <CardContent className="flex flex-col gap-2 px-3 text-sm">
        {st.order.length > 0 ? (
          <p className="flex flex-wrap items-center gap-1">
            {st.order.map((o, i) => (
              <span key={o} className="flex items-center gap-1">
                {i > 0 && <span aria-hidden="true" className="text-muted-foreground">→</span>}
                <Badge variant="secondary">{o}</Badge>
              </span>
            ))}
          </p>
        ) : (
          st.reforges.length > 0 && <Chips label="Reforge" list={st.reforges} />
        )}
        {st.enchants.length > 0 && <Chips label="Enchant" list={st.enchants} />}
        {st.items.length > 0 && (
          <p className="flex flex-wrap gap-1">
            {st.items.map((i) => (
              <Badge key={i} variant="secondary" className="gap-1 py-0 pl-0.5">
                {icons[i] && <Item id={i} icons={icons} size={16} />}
                {titleCase(i.replace(/_3000$/, ""))}
              </Badge>
            ))}
          </p>
        )}
        {/* The text sits behind "Details" when chips already say what to apply. */}
        {st.text && !hasChips && <p>{st.text}</p>}
        {st.text && hasChips && (
          <details>
            <summary className="cursor-pointer text-muted-foreground">Details</summary>
            <p className="mt-1">{st.text}</p>
          </details>
        )}
        {st.sources.length > 0 && (
          <p className="text-xs text-muted-foreground">
            <Sources list={st.sources} />
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function Chips({ label, list }: { label: string; list: string[] }) {
  return (
    <p className="flex flex-wrap items-center gap-1">
      <span className="mr-1 text-xs text-muted-foreground">{label}</span>
      {list.map((x) => (
        <Badge key={x} variant="secondary">
          {x}
        </Badge>
      ))}
    </p>
  );
}
