/** @jsxImportSource react */
/**
 * The armor sets page: a grid to pick up to four sets, a comparison, and the cited upgrade order per use. Built from
 * shadcn/ui components (React source, run on Preact through preact/compat; see docs/DESIGN.md).
 */
import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { XIcon } from "lucide-react";
import type { ArmorSet, GearData, Stats, Step, UseCase } from "@/gear/model";
import { SLOTS, USES, titleCase } from "@/gear/model";
import type { IconTable } from "@/gear/load";
import { STAT_LABEL } from "@/gear/stats";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/gear-ui/ui/badge";
import { Button } from "@/components/gear-ui/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/gear-ui/ui/card";
import { Input } from "@/components/gear-ui/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/gear-ui/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/gear-ui/ui/tabs";
import { Toggle } from "@/components/gear-ui/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "@/components/gear-ui/ui/toggle-group";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/gear-ui/ui/tooltip";

const MAX = 4;
const rarityColor = (r?: string) => (r ? `var(--r-${r.toLowerCase().replace(/_/g, "-")}, var(--text))` : undefined);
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

        {sets.length > 0 && <Compare sets={sets} icons={icons} useName={useName} remove={(id) => update(picked.filter((p) => p !== id))} />}
        {sets.length > 0 && <Progression sets={sets} uses={data.uses} setNotes={data.setNotes} useIds={useIds} useName={useName} use={use} setUse={(u) => update(picked, u)} icons={icons} />}
      </div>
    </TooltipProvider>
  );
}

type View = "set" | (typeof SLOTS)[number];

function statsFor(s: ArmorSet, view: View): Stats | null {
  if (view === "set") return s.stats;
  const p = s.pieces.find((x) => x.slot === view);
  return p ? p.stats : null;
}

const muted = (t: string) => <span className="text-muted-foreground">{t}</span>;

function Compare({ sets, icons, useName, remove }: { sets: ArmorSet[]; icons: IconTable; useName: (id: string) => string; remove: (id: string) => void }) {
  const [view, setView] = useState<View>("set");
  const all = sets.map((s) => statsFor(s, view));
  const order = Object.keys(STAT_LABEL);
  const keys = [...new Set(all.flatMap((st) => (st ? Object.keys(st) : [])))].sort(
    (a, b) => ((order.indexOf(a) + 999) % 999) - ((order.indexOf(b) + 999) % 999) || a.localeCompare(b),
  );
  // A set with known stats but no entry for a stat has 0 of it; unknown stats stay null.
  const value = (i: number, k: string) => (all[i] ? (all[i]![k] ?? 0) : null);
  const best = (k: string) => {
    const vals = sets.map((_, i) => value(i, k)).filter((v): v is number => v !== null);
    const top = Math.max(...vals);
    return vals.length > 1 && vals.some((v) => v !== top) ? top : null;
  };
  type Row = { label: string; cell: (s: ArmorSet, i: number) => ReactNode; best?: (i: number) => boolean; num?: boolean };
  const rows: Row[] = [
    ...keys.map((k): Row => {
      const b = best(k);
      return {
        label: statName(k),
        num: true,
        cell: (_, i) => {
          const v = value(i, k);
          return v === null ? muted("?") : fmt(v);
        },
        best: (i) => b !== null && value(i, k) === b,
      };
    }),
    ...(keys.length === 0 ? [{ label: "Stats", cell: () => muted("Unknown") }] : []),
    {
      label: "Set bonus",
      cell: (s) =>
        s.bonus.length
          ? s.bonus.map((b, i) => (
              <p key={i}>
                {b.name && <b>{b.name}</b>}
                {b.kind && b.kind !== "Full Set Bonus" && <span className="text-muted-foreground"> ({b.kind.toLowerCase()})</span>}
                {b.name && ": "}
                {b.text}
              </p>
            ))
          : muted("None"),
    },
    { label: "Uses", cell: (s) => (s.uses.length ? <span className="flex flex-wrap gap-1">{s.uses.map((u) => <Badge key={u} variant="secondary">{useName(u)}</Badge>)}</span> : muted("?")) },
    { label: "Stars", cell: (s) => s.stars ?? muted("None") },
    { label: "Gem slots", cell: (s) => (s.gemSlots.length ? s.gemSlots.map((g) => <p key={g}>{g}</p>) : muted("None")) },
    { label: "How to get", cell: (s) => (s.obtain.length ? s.obtain.map((o) => <p key={o}>{o}</p>) : muted("?")) },
    { label: "Sources", cell: (s) => <Sources list={s.sources} /> },
  ];
  const viewOptions: [string, string][] = [
    ["set", "Full set"],
    ...SLOTS.filter((sl) => sets.some((s) => s.pieces.some((p) => p.slot === sl))).map((sl): [string, string] => [sl, titleCase(sl)]),
  ];
  const cell = (r: Row, s: ArmorSet, i: number) => (
    <>
      {r.cell(s, i)}
      {r.best?.(i) && (
        <>
          <span aria-hidden="true"> ▲</span>
          <span className="visually-hidden"> (best)</span>
        </>
      )}
    </>
  );

  return (
    <section aria-labelledby="gr-compare">
    <Card className="gap-4 py-4 sm:py-6">
      <CardHeader className="px-4 sm:px-6">
        <CardTitle>
          <h2 id="gr-compare">Compare</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 px-4 sm:px-6">
        <Choice label="Stats for" value={view} options={viewOptions} onPick={(v) => setView(v as View)} />
        <div className="hidden min-[640px]:block">
          <Table className="table-fixed">
            <TableHeader>
              <TableRow>
                <TableHead className="w-36">
                  <span className="visually-hidden">Stat</span>
                </TableHead>
                {sets.map((s) => (
                  <TableHead key={s.id} scope="col" className="h-auto py-2 align-top whitespace-normal">
                    <SetHead s={s} icons={icons} remove={remove} />
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.label}>
                  <TableHead scope="row" className={cn("font-normal text-muted-foreground", !r.num && "align-top")}>
                    {r.label}
                  </TableHead>
                  {sets.map((s, i) => (
                    <TableCell
                      key={s.id}
                      className={r.num ? "tabular-nums" : "align-top whitespace-normal [&_p+p]:mt-1"}
                      data-best={r.best?.(i) || undefined}
                    >
                      <span className={r.best?.(i) ? "font-semibold text-xp" : undefined}>{cell(r, s, i)}</span>
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <div className="flex flex-col gap-3 min-[640px]:hidden">
          {sets.map((s, i) => (
            <Card key={s.id} className="gap-2 py-3 shadow-none">
              <CardHeader className="px-3">
                <SetHead s={s} icons={icons} remove={remove} />
              </CardHeader>
              <CardContent className="px-3">
                <dl className="grid grid-cols-[auto_1fr] text-sm">
                  {rows.map((r) => (
                    <div key={r.label} className={r.num ? "col-span-2 grid grid-cols-subgrid border-t py-1" : "col-span-2 flex flex-col gap-0.5 border-t py-1.5 [&_p+p]:mt-1"}>
                      <dt className="text-muted-foreground">{r.label}</dt>
                      <dd className={r.num ? "text-right tabular-nums" : undefined}>
                        <span className={r.best?.(i) ? "font-semibold text-xp" : undefined}>{cell(r, s, i)}</span>
                      </dd>
                    </div>
                  ))}
                </dl>
              </CardContent>
            </Card>
          ))}
        </div>
      </CardContent>
    </Card>
    </section>
  );
}

function SetHead({ s, icons, remove }: { s: ArmorSet; icons: IconTable; remove: (id: string) => void }) {
  const name = (
    <span className="font-semibold" style={{ color: rarityColor(s.rarity) }}>
      {s.name}
    </span>
  );
  return (
    <div className="flex flex-col items-start gap-1.5">
      <div className="flex w-full items-start justify-between gap-1">
        <span className="flex gap-0.5">
          {s.pieces.map((p) => (
            <Item key={p.id} id={p.id} icons={icons} size={16} />
          ))}
        </span>
        <Button variant="ghost" size="icon" className="-mt-1 -mr-1 size-8" aria-label={`Remove ${s.name}`} onClick={() => remove(s.id)}>
          <XIcon />
        </Button>
      </div>
      {s.full === s.name ? (
        name
      ) : (
        <Tooltip>
          <TooltipTrigger className="cursor-help rounded-sm text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
            {name}
            <span className="visually-hidden"> ({s.full})</span>
          </TooltipTrigger>
          <TooltipContent>{s.full}</TooltipContent>
        </Tooltip>
      )}
      {s.rarity && (
        <Badge variant="outline" style={{ color: rarityColor(s.rarity) }}>
          {titleCase(s.rarity)}
        </Badge>
      )}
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
