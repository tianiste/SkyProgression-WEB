/** @jsxImportSource react */
/**
 * The armor sets page: a grid to pick up to four sets, a comparison dialog, and the cited upgrade order per use. Built from
 * shadcn/ui components (React source, run on Preact through preact/compat; see docs/DESIGN.md). The props carry only the
 * set index; stats and set bonuses come from /gear/sets.json once a set is picked (src/gear/split.ts).
 */
import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { ArrowLeftRightIcon, PlusIcon, XIcon } from "lucide-react";
import { Toggle as TogglePrimitive } from "radix-ui";
import type { Stats, Step, UseCase } from "@/gear/model";
import { SLOTS, USES, titleCase } from "@/gear/model";
import type { ComparedSet, IconTable, SetDetail, SetSummary } from "@/gear/split";
import { matchesQuery, readDetails, unpackIndex } from "@/gear/split";
import { STAT_ICON, STAT_LABEL, WIKI_ICON } from "@/gear/stats";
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

/** 8x8 pixel-art helmet silhouette for armor sets without a mapped texture. */
const HELMET_PATH =
  "M2 1h4v1h1v4H6V4H2v2H1V2h1V1zm1 2h2v1H3V3z";

function Item({ id, icons, size = 32, rarity }: { id?: string; icons: IconTable; size?: 16 | 32; rarity?: string }) {
  const t = id ? icons[id] : undefined;
  return (
    <span className="slot" aria-hidden="true">
      {t ? (
        <img className={t.smooth ? undefined : "pixelated"} src={t.src} width={size} height={size} alt="" loading="lazy" decoding="async" />
      ) : (
        <svg
          width={size}
          height={size}
          viewBox="0 0 8 8"
          shapeRendering="crispEdges"
          className="block opacity-70"
          style={{ color: rarityColor(rarity) ?? "var(--muted)" }}
        >
          <path fill="currentColor" fillRule="evenodd" d={HELMET_PATH} />
        </svg>
      )}
    </span>
  );
}

/** Numbered tiers of one set (Perfect 1 to 13) share a tile: "Perfect" and a tier picker. Three or more make a family. */
const TIER = /^(.+?) (\d+)$/;
type Tile = { kind: "set"; set: SetSummary } | { kind: "tiers"; name: string; tiers: SetSummary[] };
function tilesOf(sets: SetSummary[]): Tile[] {
  const families = new Map<string, SetSummary[]>();
  for (const s of sets) {
    const m = TIER.exec(s.name);
    if (m && !s.single) families.set(m[1]!, [...(families.get(m[1]!) ?? []), s]);
  }
  const tiles: Tile[] = [];
  const placed = new Set<string>();
  for (const s of sets) {
    const base = TIER.exec(s.name)?.[1];
    const family = base ? families.get(base) : undefined;
    if (!family || family.length < 3) tiles.push({ kind: "set", set: s });
    else if (!placed.has(base!)) {
      placed.add(base!);
      tiles.push({ kind: "tiers", name: base!, tiers: [...family].sort((a, b) => Number(TIER.exec(a.name)![2]) - Number(TIER.exec(b.name)![2])) });
    }
  }
  return tiles;
}
const tierOf = (s: SetSummary) => TIER.exec(s.name)?.[2] ?? s.name;

/** One choice out of a few (filter, stats view, focused set): a single-select toggle group that wraps on phones. */
function Choice({ label, value, options, onPick, className = "flex-wrap" }: { label: string; value: string; options: [string, string][]; onPick: (v: string) => void; className?: string }) {
  return (
    <ToggleGroup type="single" variant="outline" size="sm" spacing={2} aria-label={label} value={value} onValueChange={(v) => v && onPick(v)} className={cn("w-auto", className)}>
      {options.map(([v, text]) => (
        <ToggleGroupItem key={v} value={v} className="px-2.5 data-[state=on]:border-primary">
          {text}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

/** Stats and set bonuses for every set, fetched once; null until then. */
type Details = Record<string, SetDetail> | "loading" | "error" | null;

export default function ArmorSets(props: { index: string }) {
  const { index: data, icons } = useMemo(() => unpackIndex(props.index), [props.index]);
  const byId = useMemo(() => new Map(data.sets.map((s) => [s.id, s])), [data]);
  const [picked, setPicked] = useState<string[]>([]);
  const [use, setUse] = useState("");
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");

  const [open, setOpen] = useState(false);
  const [details, setDetails] = useState<Details>(null);
  // Fetched once the first set is picked (or a shared link names some); retry puts it back to null.
  const want = picked.length > 0;
  useEffect(() => {
    if (!want || details !== null) return;
    setDetails("loading");
    fetch("/gear/sets.json")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((x) => setDetails(readDetails(x)))
      .catch(() => setDetails("error"));
  }, [want, details]);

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
  // Single pieces (Warden Helmet) show under their own filter, and in any search.
  const matches = (s: SetSummary) => (filter === "single" ? s.single : (filter === "all" || s.uses.includes(filter)) && (!s.single || !!q)) && matchesQuery(s, q);
  const tiles = useMemo(() => tilesOf(data.sets), [data]);
  // A tier family shows when any of its tiers matches ("perfect 12" finds tier 12); its picker lists only those tiers.
  const shown = tiles
    .map((t): Tile | null => {
      if (t.kind === "set") return matches(t.set) ? t : null;
      const family = t.tiers.filter(matches);
      return family.length > 0 ? { ...t, tiers: family } : null;
    })
    .filter((t): t is Tile => !!t);
  const hasSingles = data.sets.some((s) => s.single);
  const sets = picked.map((id) => byId.get(id)).filter((s): s is SetSummary => !!s);
  const compared = sets.map((s): ComparedSet => (typeof details === "object" && details ? { ...s, detail: details[s.id] } : s));

  if (data.sets.length === 0) return <p>No armor data yet.</p>;

  return (
    <TooltipProvider delayDuration={200}>
      <div className="gr-ui flex flex-col gap-8">
        <section aria-labelledby="gr-sets" className="flex flex-col gap-3">
          <h2 id="gr-sets" className="visually-hidden">
            Armor sets
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <Input id="gr-search" type="search" placeholder="Search" aria-label="Search sets" value={query} onInput={(e) => setQuery((e.target as HTMLInputElement).value)} className="w-full sm:w-56" />
            <Choice label="Filter by use" value={filter} options={[["all", "All sets"], ...useIds.map((u): [string, string] => [u, useName(u)]), ...(hasSingles ? [["single", "Single pieces"] as [string, string]] : [])]} onPick={setFilter} />
          </div>
          <p className="flex min-h-8 items-center gap-2 text-sm text-muted-foreground" aria-live="polite">
            {shown.length} {(filter === "single" ? "piece" : q ? "result" : "set") + (shown.length === 1 ? "" : "s")} · {picked.length}/{MAX} picked
            {picked.length > 0 && (
              <Button variant="link" size="sm" className="px-2" onClick={() => update([])}>
                Clear
              </Button>
            )}
          </p>
          <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))]">
            {shown.map((t) => {
              if (t.kind === "tiers") return <TierTile key={t.name} name={t.name} tiers={t.tiers} picked={picked} full={picked.length >= MAX} toggle={toggle} icons={icons} />;
              const s = t.set;
              const on = picked.includes(s.id);
              return (
                <li key={s.id} className="flex">
                  {/* The outline Toggle's look as one class (.gr-tile in gear-ui.css), to keep the grid's HTML small. */}
                  <TogglePrimitive.Root
                    pressed={on}
                    disabled={!on && picked.length >= MAX}
                    onPressedChange={() => toggle(s.id)}
                    aria-label={s.full === s.name || s.full === `${s.name} Armor` ? undefined : `${s.name} (${s.full})`}
                    className="gr-tile w-full"
                  >
                    <Item id={s.icon} icons={icons} rarity={s.rarity} />
                    <span className="min-w-0 font-semibold [overflow-wrap:anywhere]" style={{ color: rarityColor(s.rarity) }}>
                      {s.name}
                    </span>
                  </TogglePrimitive.Root>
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
            sets={compared}
            status={typeof details === "string" ? details : details ? "ready" : "loading"}
            retry={() => setDetails(null)}
            icons={icons}
            open={open}
            onOpenChange={show}
            swap={() => update([...picked].reverse())}
            pick={() => {
              show(false);
              setTimeout(() => document.getElementById("gr-search")?.focus(), 50);
            }}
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

/**
 * One tile for a numbered family (Perfect 1 to 13): the toggle picks the tier shown in the picker beside it, so several
 * tiers can still be compared. The picker opens on the highest picked tier, else the top one.
 */
function TierTile({ name, tiers, picked, full, toggle, icons }: { name: string; tiers: SetSummary[]; picked: string[]; full: boolean; toggle: (id: string) => void; icons: IconTable }) {
  const pickedHere = tiers.filter((s) => picked.includes(s.id));
  const [focus, setFocus] = useState<string>("");
  const current = tiers.find((s) => s.id === focus) ?? pickedHere.at(-1) ?? tiers.at(-1)!;
  const on = picked.includes(current.id);
  const others = pickedHere.filter((s) => s.id !== current.id);
  return (
    <li className="flex gap-1">
      <TogglePrimitive.Root
        pressed={on}
        disabled={!on && full}
        onPressedChange={() => toggle(current.id)}
        aria-label={`${current.name} (${current.full})`}
        className="gr-tile min-w-0 flex-1"
      >
        <Item id={current.icon} icons={icons} rarity={current.rarity} />
        <span className="flex flex-col">
          <span className="font-semibold" style={{ color: rarityColor(current.rarity) }}>
            {name}
          </span>
          {others.length > 0 && <span className="text-xs text-muted-foreground">also {others.map(tierOf).join(", ")}</span>}
        </span>
      </TogglePrimitive.Root>
      {tiers.length > 1 ? (
        <select
          aria-label={`${name} tier`}
          value={current.id}
          onChange={(e) => setFocus(e.target.value)}
          className="w-14 shrink-0 cursor-pointer rounded-md border border-input bg-transparent px-1 text-center text-sm font-semibold tabular-nums shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          {tiers.map((s) => (
            <option key={s.id} value={s.id}>
              {tierOf(s)}
            </option>
          ))}
        </select>
      ) : (
        <span className="flex w-14 shrink-0 items-center justify-center rounded-md border border-input text-sm font-semibold tabular-nums">{tierOf(current)}</span>
      )}
    </li>
  );
}

const muted = (t: string) => <span className="text-muted-foreground">{t}</span>;

/** Bonus text with the wiki's private-use stat icons shown as Hypixel's symbols in their colours. */
function GameText({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  let buf = "";
  for (const ch of text) {
    const cp = ch.codePointAt(0)!;
    if (cp < 0xe000 || cp > 0xf8ff) {
      buf += ch;
      continue;
    }
    const icon = WIKI_ICON[cp];
    if (!icon?.sym) continue;
    if (buf) parts.push(buf);
    buf = "";
    parts.push(
      <span key={parts.length} className="gr-sym" role="img" aria-label={icon.name} style={{ color: `var(--mc-${icon.color})` }}>
        {icon.sym}
      </span>,
    );
  }
  if (buf) parts.push(buf);
  return <>{parts}</>;
}

/** A stat's name in its Hypixel colour after its in-game symbol; the symbol carries the name for screen readers. */
function StatLabel({ k }: { k: string }) {
  const icon = STAT_ICON[k];
  const name = statName(k);
  return (
    <span className="flex items-center gap-1.5" style={icon ? { color: `var(--mc-${icon.color})` } : undefined}>
      {icon?.sym ? (
        <span className="gr-sym inline-block w-5 shrink-0 text-center text-base leading-none" role="img" aria-label={name}>
          {icon.sym}
        </span>
      ) : (
        <span className="inline-block w-5 shrink-0" aria-hidden="true" />
      )}
      <span aria-hidden={icon?.sym ? true : undefined}>{name}</span>
    </span>
  );
}


type Tab = "set" | (typeof SLOTS)[number];

/** Short text with a "more" button when it runs past two lines' worth. */
function Short({ children, long, lines = "line-clamp-2" }: { children: ReactNode; long: boolean; lines?: string }) {
  const [more, setMore] = useState(false);
  if (!long) return <>{children}</>;
  return (
    <>
      <span className={more ? "block" : cn("block", lines)}>{children}</span>
      <Button variant="link" size="sm" className="h-auto p-0 text-xs" aria-expanded={more} onClick={() => setMore(!more)}>
        {more ? "less" : "more"}
      </Button>
    </>
  );
}

/**
 * The comparison in a dialog: a column per set plus an "Add armor set" slot, one row per stat at least one set has
 * (Hypixel's symbol and colour, the highest marked, deltas against a chosen baseline), then the set bonus as small
 * cards and the set's other facts. The part tabs switch the rows to that piece's own stats.
 */
/** A set with no entry in /gear/sets.json: every fact unknown. */
const NO_DETAIL: SetDetail = { stats: null, pieces: [], bonus: [], gemSlots: [], obtain: [], sources: [] };
const detailOf = (s: ComparedSet) => s.detail ?? NO_DETAIL;

function Compare(props: {
  sets: ComparedSet[];
  /** Whether /gear/sets.json has arrived; until it has, the table shows the picked sets' names only. */
  status: "loading" | "error" | "ready";
  retry: () => void;
  icons: IconTable;
  open: boolean;
  onOpenChange: (o: boolean) => void;
  remove: (id: string) => void;
  swap: () => void;
  pick: () => void;
  useName: (id: string) => string;
}) {
  const { sets, icons, remove, useName } = props;
  const [tab, setTab] = useState<Tab>("set");
  // A single piece is compared on its own slot's tab: a helmet against a set's helmet, not its full-set total.
  const singleSlots = [...new Set(sets.filter((s) => s.single).map((s) => s.detail?.pieces[0]?.slot))];
  const slotKey = singleSlots.join();
  useEffect(() => {
    if (singleSlots.length === 1 && SLOTS.includes(singleSlots[0] as never)) setTab(singleSlots[0] as Tab);
  }, [slotKey]);
  const [diffs, setDiffs] = useState(true);
  const [baseId, setBaseId] = useState("");
  const base = sets.find((s) => s.id === baseId) ?? sets[0];
  // undefined: the set has no such piece; null: the piece's stats are unknown.
  const statsOf = (s: ComparedSet): Stats | null | undefined => {
    if (tab === "set") return detailOf(s).stats;
    const p = detailOf(s).pieces.find((x) => x.slot === tab);
    return p ? p.stats : undefined;
  };
  const all = sets.map(statsOf);
  const order = Object.keys(STAT_LABEL);
  const keys = [...new Set(all.flatMap((st) => (st ? Object.keys(st) : [])))]
    .filter((k) => all.some((st) => (st?.[k] ?? 0) !== 0))
    .sort((a, b) => ((order.indexOf(a) + 999) % 999) - ((order.indexOf(b) + 999) % 999) || a.localeCompare(b));
  const value = (i: number, k: string) => (all[i] ? (all[i]![k] ?? 0) : null);
  const bi = sets.indexOf(base);
  const num = (k: string, v: number) => `${fmt(v)}${STAT_ICON[k]?.pct ? "%" : ""}`;
  const tabs: [Tab, string][] = [["set", "Full set"], ...SLOTS.map((sl): [Tab, string] => [sl, titleCase(sl)])];
  const add = sets.length < MAX;
  const pad = "px-2.5 py-2 sm:px-3";
  const colW = "min-w-[8.5rem] sm:min-w-[11rem]";
  const addCell = add ? <td className={cn("hidden align-top text-muted-foreground sm:table-cell", pad)}>–</td> : null;
  const rowHead = (title: string, sub?: string) => (
    <th scope="row" className={cn("sticky left-0 z-[1] w-32 bg-card pl-4 text-left align-top font-normal max-sm:max-w-[8.5rem]", pad)}>
      <span className="font-semibold">{title}</span>
      {sub && <span className="block text-xs text-muted-foreground">{sub}</span>}
    </th>
  );

  const facts: { key: string; label: string; cell: (s: SetDetail) => ReactNode }[] = [
    { key: "gems", label: "Gem slots", cell: (s) => (s.gemSlots.length ? s.gemSlots.map((g) => <p key={g}>{g}</p>) : muted("None")) },
    { key: "stars", label: "Stars", cell: (s) => s.stars ?? muted("None") },
    { key: "get", label: "How to get", cell: (s) => (s.obtain.length ? <Short long={s.obtain.join(" ").length > 60}>{s.obtain.join("; ")}</Short> : muted("?")) },
    { key: "src", label: "Sources", cell: (s) => <Sources list={s.sources} /> },
  ];
  const ready = props.status === "ready";

  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent
        aria-describedby={undefined}
        // There is no Radix trigger, so return focus to the Compare button ourselves (or to search once it is gone).
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          (document.getElementById("gr-compare") ?? document.getElementById("gr-search"))?.focus();
        }}
        className="inset-0 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:max-h-[calc(100dvh-4rem)] sm:w-[min(64rem,calc(100vw-2rem))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-lg sm:border"
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b py-3 pr-14 pl-4">
          <DialogTitle className="text-base tracking-wide uppercase">Compare</DialogTitle>
          <Badge variant="secondary" className="tabular-nums">
            {sets.length}/{MAX} sets
          </Badge>
          <div className="order-last -mx-4 w-[calc(100%+2rem)] overflow-x-auto px-4 sm:order-none sm:mx-0 sm:w-auto sm:px-0">
            <Choice label="Part" value={tab} options={tabs} onPick={(v) => setTab(v as Tab)} className="flex-nowrap" />
          </div>
          <Toggle variant="outline" size="sm" pressed={diffs} onPressedChange={setDiffs} className="ml-auto px-2.5 data-[state=on]:border-primary data-[state=on]:text-primary">
            Deltas
          </Toggle>
        </div>
        <div className="min-h-0 flex-1 overflow-auto overscroll-contain focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--text)]" tabIndex={0} role="region" aria-label="Comparison table">
          <table className="w-full border-separate border-spacing-0 text-sm [&_td]:border-b [&_th]:border-b">
            <thead>
              <tr>
                <th className={cn("sticky top-0 left-0 z-20 bg-card pl-4 text-left align-top font-normal", pad)}>
                  <span className="font-semibold">{tab === "set" ? "Base stats" : titleCase(tab)}</span>
                  <span className="block text-xs text-muted-foreground">{tab === "set" ? "Full set totals" : "This piece"}</span>
                </th>
                {sets.map((s) => (
                  <th key={s.id} scope="col" className={cn("sticky top-0 z-10 bg-card text-left align-top font-normal", pad, colW)}>
                    <span className="flex items-start gap-2">
                      <Item id={s.icon} icons={icons} rarity={s.rarity} />
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="leading-tight font-semibold" style={{ color: rarityColor(s.rarity) }} title={s.full !== s.name ? s.full : undefined}>
                          {s.name}
                          {s.full !== s.name && <span className="visually-hidden"> ({s.full})</span>}
                        </span>
                        <span className="text-xs text-muted-foreground">{s.uses.map(useName).join(" · ") || "–"}</span>
                      </span>
                      <Button variant="ghost" size="icon" className="-mt-1 -mr-1 size-8 shrink-0 text-muted-foreground" aria-label={`Remove ${s.name}`} onClick={() => remove(s.id)}>
                        <XIcon />
                      </Button>
                    </span>
                    <span className="mt-1.5 flex flex-wrap items-center gap-1">
                      {s === base ? (
                        <Badge variant="outline" className="h-6 border-primary text-primary">
                          Baseline
                        </Badge>
                      ) : (
                        <Button variant="outline" size="sm" className="h-6 px-1.5 text-xs" onClick={() => setBaseId(s.id)}>
                          Set baseline
                        </Button>
                      )}
                      {s.rarity && (
                        <Badge variant="outline" className="h-6" style={{ color: rarityColor(s.rarity) }}>
                          {titleCase(s.rarity)}
                        </Badge>
                      )}
                    </span>
                  </th>
                ))}
                {add && (
                  <th className={cn("sticky top-0 z-10 hidden bg-card text-left align-top font-normal sm:table-cell", pad, colW)}>
                    <Button variant="outline" className="h-auto w-full flex-col items-start gap-0.5 border-dashed px-3 py-2.5" onClick={props.pick}>
                      <span className="flex items-center gap-1.5 font-semibold text-primary">
                        <PlusIcon /> Add armor set
                      </span>
                      <span className="text-xs font-normal text-muted-foreground">Compare up to {MAX}</span>
                    </Button>
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {!ready && (
                <tr>
                  <td colSpan={sets.length + 1 + (add ? 1 : 0)} className={cn(pad, "pl-4 text-muted-foreground")} aria-live="polite">
                    {props.status === "error" ? (
                      <span className="flex items-center gap-2">
                        Couldn't load the stats.
                        <Button variant="outline" size="sm" onClick={props.retry}>
                          Try again
                        </Button>
                      </span>
                    ) : (
                      "Loading stats…"
                    )}
                  </td>
                </tr>
              )}
              {ready && keys.map((k) => {
                const vals = sets.map((_, i) => value(i, k));
                const known = vals.filter((v): v is number => v !== null);
                const top = known.length > 1 && known.some((v) => v !== Math.max(...known)) ? Math.max(...known) : null;
                const b = value(bi, k);
                return (
                  <tr key={k}>
                    <th scope="row" className={cn("sticky left-0 z-[1] bg-card pl-4 text-left align-top font-normal max-sm:max-w-[8.5rem]", pad)}>
                      <StatLabel k={k} />
                    </th>
                    {sets.map((s, i) => {
                      const v = vals[i];
                      const best = top !== null && v === top;
                      const d = diffs && i !== bi && v !== null && b !== null ? v - b : 0;
                      return (
                        <td key={s.id} className={cn("align-top tabular-nums", pad)}>
                          <span className="flex items-center justify-between gap-2 whitespace-nowrap">
                            {all[i] === undefined ? (
                              muted("—")
                            ) : v === null ? (
                              muted("?")
                            ) : (
                              <span className={best ? "font-semibold text-xp" : undefined}>
                                {best && <span aria-hidden="true">▲ </span>}
                                {num(k, v)}
                                {best && <span className="visually-hidden"> (highest)</span>}
                              </span>
                            )}
                            {d !== 0 && (
                              <span
                                className="rounded-sm px-1 py-px text-xs font-semibold"
                                style={{
                                  color: d > 0 ? "var(--xp)" : "var(--mc-red)",
                                  background: `color-mix(in srgb, ${d > 0 ? "var(--xp)" : "var(--mc-red)"} 15%, transparent)`,
                                }}
                              >
                                {d > 0 ? "+" : "−"}
                                {num(k, Math.abs(d))}
                                <span className="visually-hidden"> vs {base.name}</span>
                              </span>
                            )}
                          </span>
                        </td>
                      );
                    })}
                    {addCell}
                  </tr>
                );
              })}
              {ready && keys.length === 0 && (
                <tr>
                  <td colSpan={sets.length + 1 + (add ? 1 : 0)} className={cn(pad, "pl-4 text-muted-foreground")}>
                    {all.every((st) => st === undefined) ? "No set has this piece." : "No stats known."}
                  </td>
                </tr>
              )}
              {ready && (
                <tr>
                  {rowHead("Set bonus", sets.some((s) => detailOf(s).bonus.some((b) => /tier/i.test(b.kind ?? ""))) ? "Tiered abilities" : undefined)}
                  {sets.map((s) => (
                    <td key={s.id} className={cn("align-top", pad)}>
                      {detailOf(s).bonus.length ? (
                        <ul className="flex flex-col gap-1.5">
                          {detailOf(s).bonus.map((b, n) => (
                            <li key={n} className="rounded-md border bg-secondary/40 px-2.5 py-2 text-[0.8125rem] leading-snug">
                              <p className="font-semibold text-primary">
                                {b.name ?? "Bonus"}
                                {b.kind && b.kind !== "Full Set Bonus" && <span className="font-normal text-muted-foreground"> · {b.kind.toLowerCase()}</span>}
                              </p>
                              <p>
                                <Short long={b.text.length > 110} lines="line-clamp-3">
                                  <GameText text={b.text} />
                                </Short>
                              </p>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        muted("None")
                      )}
                    </td>
                  ))}
                  {addCell}
                </tr>
              )}
              {ready && facts.map((r) => (
                <tr key={r.key}>
                  {rowHead(r.label)}
                  {sets.map((s) => (
                    <td key={s.id} className={cn("align-top text-[0.8125rem] leading-snug [&_p+p]:mt-1", pad)}>
                      {r.cell(detailOf(s))}
                    </td>
                  ))}
                  {addCell}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t px-4 py-2.5 text-xs text-muted-foreground">
          <span>
            <span className="text-xp" aria-hidden="true">▲</span> Highest in row
          </span>
          <span aria-hidden="true">·</span>
          <span>Base stats: no stars, reforges or enchants</span>
          {add && (
            <Button variant="link" size="sm" className="h-auto p-0 text-xs sm:hidden" onClick={props.pick}>
              <PlusIcon /> Add set
            </Button>
          )}
          {sets.length > 1 && (
            <Button variant="ghost" size="sm" className="ml-auto h-7 text-xs text-primary" onClick={props.swap}>
              <ArrowLeftRightIcon /> Swap columns
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** Floats at the bottom right while the set list is on screen; it rests at the end of the island, above the footer. */
function CompareBar({ count, onOpen, onClear }: { count: number; onOpen: () => void; onClear: () => void }) {
  // Styled like the site's Modrinth button: square corners, accent fill and a hard pixel shadow that drops when pressed.
  const press = "rounded-[var(--radius)] active:translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[var(--text)] focus-visible:ring-0";
  return (
    <div className="pointer-events-none sticky bottom-4 z-40 -mt-4 flex justify-end">
      <div className="pointer-events-auto flex items-center gap-2">
        <Button
          variant="outline"
          size="icon"
          className={cn("size-11 bg-card shadow-[0_4px_0_var(--line)] hover:bg-secondary active:shadow-[0_2px_0_var(--line)]", press)}
          aria-label="Clear selection"
          onClick={onClear}
        >
          <XIcon className="size-5" />
        </Button>
        <Button
          className={cn(
            "h-11 gap-2 px-4 text-base font-bold text-[var(--accent-ink)] shadow-[0_4px_0_var(--accent-deep)] hover:bg-[var(--accent-hover)] active:shadow-[0_2px_0_var(--accent-deep)]",
            press,
          )}
          id="gr-compare"
          onClick={onOpen}
        >
          Compare
          <span className="min-w-6 rounded-[2px] bg-[var(--accent-deep)] px-1.5 text-sm leading-6 tabular-nums">
            {count}
          </span>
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
  sets: SetSummary[];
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
              <span key={o} className="flex min-w-0 items-center gap-1">
                {i > 0 && <span aria-hidden="true" className="text-muted-foreground">→</span>}
                <Badge variant="secondary" className="shrink whitespace-normal">{o}</Badge>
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
