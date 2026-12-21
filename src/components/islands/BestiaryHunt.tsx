import type { ComponentChildren } from "preact";
import { useEffect, useReducer, useRef, useState } from "preact/hooks";
import type { ProfilesAnswer } from "../../magic-find/profile";
import { levelFromXp, loadProfiles } from "../../magic-find/profile";
import { BESTIARY_MF_PER_TIER } from "../../magic-find/progress";
import { LookupError, NAME, age, profileLabel } from "../../lib/player";
import { ACTIVITIES, FAMILIES, USED_ACTIVITIES, activityName, family, familyByName, familyInputs, familyKills } from "../../bestiary/families";
import type { FamilyIcons } from "../../bestiary/icons";
import { hasMobIcon } from "../../bestiary/mob-icons";
import { MobIcon } from "../MobIcon";
import type { Tip } from "../../lib/bestiary-tips";
import type { Filters, Goal, Hunt, Sort, Status } from "../../bestiary/hunt";
import { HUNT_MAX_MIN, NO_FILTERS, TIER_MAX_MIN, minutesText, optionCounts, sortHunts, tierOf, view, whyText } from "../../bestiary/hunt";
import type { HuntState } from "../../bestiary/state";
import { effectiveKills, loadHunt, saveHunt } from "../../bestiary/state";

type Update = (change: (s: HuntState) => void) => void;

const GOALS: { id: Goal; name: string; title: string }[] = [
  { id: "fast", name: "Fastest", title: "Most tiers per minute" },
  { id: "mf", name: "Magic Find", title: "The mob you farm first: its Bestiary adds Magic Find on its drops" },
  { id: "island", name: "One island", title: "The place with the most cheap tiers first, less travel" },
];
const STATUSES: { id: Status; name: string; title: string }[] = [
  { id: "unfinished", name: "Unfinished", title: "Not maxed yet" },
  { id: "almost", name: "Almost there", title: "The next tier is under 5 minutes away" },
  { id: "maxed", name: "Maxed", title: "Every tier done" },
];
const SORTS: { id: Sort; name: string }[] = [
  { id: "time", name: "Next tier soonest" },
  { id: "left", name: "Most tiers left" },
  { id: "az", name: "A to Z" },
];

const fmt = (n: number) => (n < 10 && n % 1 ? n.toFixed(1) : Math.round(n).toLocaleString("en-US"));
const inputValue = (e: Event) => (e.currentTarget as HTMLInputElement).value;
const nameOf = (h: Hunt) => h.family.name ?? h.family.id;
const doingOf = (activity: string | null) => (activity ? (ACTIVITIES.find((a) => a.id === activity)?.doing ?? "") : "");
const GUIDE = "/guides/bestiary/";
const GRID_STEP = 48;
const isDefault = (f: Filters) => !f.activity && !f.island && f.status === "unfinished" && !f.search.trim();

/** The Bestiary next-hunt guide: one hunt in front, the next four after it, every family below, all filtered together. */
export default function BestiaryHunt({ icons, tips }: { icons: FamilyIcons; tips: Record<string, Tip> }) {
  const [s] = useState<HuntState>(loadHunt);
  const [, rerender] = useReducer((n: number) => n + 1, 0);
  const [why, setWhy] = useState(false);
  const [tipOpen, setTipOpen] = useState(false);
  const [limit, setLimit] = useState(GRID_STEP);
  const update: Update = (change) => {
    change(s);
    saveHunt(s);
    setWhy(false);
    setTipOpen(false);
    rerender(0);
  };
  // /bestiary/?mob=<name> (the site search links here) shows that family.
  useEffect(() => {
    const mob = new URLSearchParams(location.search).get("mob")?.slice(0, 40);
    if (!mob) return;
    update((st) => {
      st.filters = { ...NO_FILTERS, search: mob };
      st.pinned = familyByName(mob)?.id ?? null;
    });
  }, []);
  // The activity row scrolls sideways on phones: keep the picked activity in view.
  const actsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = actsRef.current;
    const on = row?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (row && on) row.scrollLeft = Math.max(0, on.offsetLeft - row.offsetLeft - 16);
  }, [s.filters.activity]);
  const setFilter = (change: (f: Filters) => void) => update((st) => change(st.filters));
  const clearFilters = () => update((st) => (st.filters = { ...NO_FILTERS }));

  const f = s.filters;
  const choice = { goal: s.goal, farm: s.farm, pinned: s.pinned };
  const { all, shown, queue } = view(familyInputs(effectiveKills(s), s.kph, s.fishing), choice, f);
  const next = queue[0];
  const then = queue.slice(1, 5);
  const firstFive = queue.slice(0, 5);
  const total = firstFive.reduce((t, h) => t + h.minutes, 0);
  const tiers = firstFive.reduce((t, h) => t + h.to - h.cur, 0);
  const doing = doingOf(f.activity);
  const grid = sortHunts(shown, s.sort);
  const filterKey = `${f.activity ?? ""}|${f.island ?? ""}|${f.status}|${f.search}|${s.sort}`;
  const [limitKey, setLimitKey] = useState(filterKey);
  if (limitKey !== filterKey) {
    setLimitKey(filterKey);
    if (limit !== GRID_STEP) setLimit(GRID_STEP);
  }
  const visibleGrid = grid.slice(0, limit);
  const remaining = grid.length - visibleGrid.length;

  const actCounts = optionCounts(all, f, "activity");
  const islandCounts = optionCounts(all, f, "island");
  const statusCounts = optionCounts(all, f, "status");
  const allCount = [...actCounts.values()].reduce((a, b) => a + b, 0);
  const islands = [...new Set(FAMILIES.filter((x) => !f.activity || x.activity === f.activity).map((x) => x.island))].sort();
  // A family's tag says what the current view doesn't: its activity in All, its place inside one activity.
  const tagOf = (h: Hunt) => (f.activity ? h.family.island : activityName(h.family.activity ?? ""));

  // The family's head from the mob sheet first (in a slot, or bare in the hero's portrait, which is one), then the
  // site's item icon, then its initial.
  const Icon = ({ id, size }: { id: string; size: number }) => {
    if (hasMobIcon(id)) return size >= 64 ? <span class="bh-icon" aria-hidden="true"><MobIcon id={id} size={size} bare /></span> : <MobIcon id={id} size={size} />;
    const t = icons[id];
    return (
      <span class="bh-icon" style={{ width: `${size}px`, height: `${size}px` }} aria-hidden="true">
        {t ? <img class={t.smooth ? "" : "pixelated"} src={t.src} width={size} height={size} alt="" loading="lazy" /> : <span class="bh-initial">{(family(id)?.name ?? id)[0]}</span>}
      </span>
    );
  };
  const pick = (id: string) => update((st) => (st.pinned = id));

  const chips: { label: string; clear: () => void }[] = [];
  if (f.activity) chips.push({ label: activityName(f.activity), clear: () => setFilter((x) => ((x.activity = null), (x.island = null))) });
  if (f.island) chips.push({ label: f.island, clear: () => setFilter((x) => (x.island = null)) });
  if (f.status !== "unfinished") chips.push({ label: STATUSES.find((x) => x.id === f.status)!.name, clear: () => setFilter((x) => (x.status = "unfinished")) });
  if (f.search.trim()) chips.push({ label: `“${f.search.trim()}”`, clear: () => setFilter((x) => (x.search = "")) });

  return (
    <div class="bh">
      <ProfileBox s={s} update={update} />

      <div class="bh-filters">
        <div class="bh-activities" role="group" aria-label="Activity" ref={actsRef}>
          <button type="button" aria-pressed={!f.activity} onClick={() => setFilter((x) => ((x.activity = null), (x.island = null)))} title={`${allCount} families`}>
            All
          </button>
          {USED_ACTIVITIES.map((a) => {
            const n = actCounts.get(a.id) ?? 0;
            return (
              <button
                key={a.id}
                type="button"
                aria-pressed={f.activity === a.id}
                disabled={n === 0 && f.activity !== a.id}
                title={`${n} ${n === 1 ? "family" : "families"}`}
                onClick={() =>
                  setFilter((x) => {
                    x.activity = a.id;
                    if (x.island && !FAMILIES.some((y) => y.activity === a.id && y.island === x.island)) x.island = null;
                  })
                }
              >
                {a.name}
              </button>
            );
          })}
        </div>
        <div class="bh-filter-row">
          <label class="bh-select">
            <span class="visually-hidden">Island or place</span>
            <select value={f.island ?? ""} onChange={(e) => setFilter((x) => (x.island = inputValue(e) || null))}>
              <option value="">Every place</option>
              {islands.map((i) => {
                const n = islandCounts.get(i) ?? 0;
                return (
                  <option key={i} value={i} disabled={n === 0 && f.island !== i}>
                    {i} ({n})
                  </option>
                );
              })}
            </select>
          </label>
          <div class="bh-seg" role="group" aria-label="Status">
            {STATUSES.map((st) => {
              const n = statusCounts.get(st.id) ?? 0;
              return (
                <button key={st.id} type="button" title={`${st.title}: ${n}`} aria-pressed={f.status === st.id} disabled={n === 0 && f.status !== st.id} onClick={() => setFilter((x) => (x.status = st.id))}>
                  {st.name}
                </button>
              );
            })}
          </div>
          <label class="bh-search">
            <span class="visually-hidden">Find a mob</span>
            <input type="search" placeholder="Find a mob" maxLength={40} value={f.search} onInput={(e) => setFilter((x) => (x.search = inputValue(e)))} />
          </label>
        </div>
        {chips.length > 0 && (
          <div class="bh-chips" aria-label="Active filters">
            {chips.map((c) => (
              <button key={c.label} type="button" class="bh-chip" onClick={c.clear} aria-label={`Remove filter ${c.label}`}>
                {c.label} <span aria-hidden="true">×</span>
              </button>
            ))}
            <button type="button" class="link-button bh-clear" onClick={clearFilters}>
              Clear
            </button>
          </div>
        )}
      </div>

      {f.status !== "maxed" && (
        <div class="bh-goals">
          <div class="bh-seg" role="group" aria-label="Goal">
            {GOALS.map((g) => (
              <button
                key={g.id}
                type="button"
                title={g.title}
                aria-pressed={s.goal === g.id}
                onClick={() =>
                  update((st) => {
                    st.goal = g.id;
                    st.pinned = null;
                  })
                }
              >
                {g.name}
              </button>
            ))}
          </div>
          {s.goal === "mf" && (
            <label class="bh-farm">
              <span>I farm</span>
              <select
                value={s.farm}
                onChange={(e) =>
                  update((st) => {
                    st.farm = inputValue(e);
                    st.pinned = null;
                  })
                }
              >
                {USED_ACTIVITIES.map((a) => (
                  <optgroup key={a.id} label={a.name}>
                    {FAMILIES.filter((x) => x.activity === a.id).map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.name} ({x.island})
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>
          )}
        </div>
      )}

      {shown.length === 0 ? (
        <p class="bh-empty">
          {f.status === "unfinished" && (statusCounts.get("maxed") ?? 0) > 0 ? "Everything here is maxed." : "Nothing matches these filters."}{" "}
          {!isDefault(f) && (
            <button type="button" class="bh-btn" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </p>
      ) : f.status === "maxed" ? (
        <p class="bh-empty">
          {shown.length} maxed {shown.length === 1 ? "family" : "families"}.
        </p>
      ) : !next ? (
        <p class="bh-empty">Nothing here you can hunt yet: the rest needs a higher Fishing level.</p>
      ) : (
        next && (
          <Hero
            h={next}
            s={s}
            doing={doing}
            tag={f.activity ? next.family.island : `${activityName(next.family.activity ?? "")} · ${next.family.island}`}
            why={why}
            setWhy={setWhy}
            tip={(() => {
              const info = family(next.family.id);
              return info ? tips[`${info.islandId}|${info.name}`] : undefined;
            })()}
            tipOpen={tipOpen}
            setTipOpen={setTipOpen}
            icon={<Icon id={next.family.id} size={64} />}
            reached={() =>
              update((st) => {
                st.manualKills[next.family.id] = Math.max(st.manualKills[next.family.id] ?? 0, next.family.thresholds[next.to - 1]!);
                if (st.pinned === next.family.id) st.pinned = null;
              })
            }
            skip={() => update((st) => (st.pinned = queue[1]?.family.id ?? null))}
            choice={choice}
          />
        )
      )}

      {then.length > 0 && f.status !== "maxed" && (
        <>
          <h2 class="bh-h">
            Then <span>{`${firstFive.length} hunts, ${tiers} tiers, about ${minutesText(total)}${doing ? ` ${doing}` : ""}`}</span>
          </h2>
          <ol class="bh-queue">
            {then.map((h, i) => (
              <li key={h.family.id}>
                <button type="button" class="bh-q" onClick={() => pick(h.family.id)}>
                  <Icon id={h.family.id} size={32} />
                  <span>
                    <b>{nameOf(h)}</b>
                    <span class="bh-t">
                      Tier {h.cur} → {h.to} · {tagOf(h)}
                    </span>
                  </span>
                  <span class="bh-qr">
                    <span class="bh-n">#{i + 2}</span>
                    <span class="bh-m">{minutesText(h.minutes)}</span>
                  </span>
                  <span class="visually-hidden">. Hunt it next</span>
                </button>
              </li>
            ))}
          </ol>
        </>
      )}

      {shown.length > 0 && (
        <>
          <div class="bh-h">
            <h2>
              {f.activity ? activityName(f.activity) : "All mobs"} <span>{shown.length}</span>
            </h2>
            <label class="bh-sort">
              <span>Sort</span>
              <select value={s.sort} onChange={(e) => update((st) => (st.sort = inputValue(e) as Sort))}>
                {SORTS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div class="bh-grid">
            {visibleGrid.map((h) => {
              const place = queue.indexOf(h);
              const isNext = place === 0;
              const need = family(h.family.id)?.fishing;
              const status = h.maxed ? "Maxed" : h.family.locked ? `Fishing ${need}` : isNext ? "Next" : place >= 0 && place < 5 ? `#${place + 1}` : minutesText(h.firstMinutes);
              return (
                <button
                  key={h.family.id}
                  type="button"
                  class={`bh-tile${isNext ? " next" : ""}${h.maxed ? " max" : ""}`}
                  disabled={h.maxed}
                  onClick={() => pick(h.family.id)}
                >
                  <Icon id={h.family.id} size={32} />
                  <b>{nameOf(h)}</b>
                  <span class="bh-tag">{tagOf(h)}</span>
                  <span class="bh-bar">
                    <i style={{ width: `${((h.cur / h.cap) * 100).toFixed(1)}%` }} />
                  </span>
                  <span class="bh-t">
                    {h.cur} / {h.cap}
                    <span class="visually-hidden"> tiers</span>
                  </span>
                  <span class={`bh-st ${h.maxed ? "max" : place >= 0 && place < 5 ? "go" : "later"}`}>{status}</span>
                </button>
              );
            })}
          </div>
          {remaining > 0 && (
            <div class="bh-more">
              <button type="button" class="bh-btn" onClick={() => setLimit((n) => n + GRID_STEP)}>
                Show {Math.min(GRID_STEP, remaining)} more ({remaining} left)
              </button>
              <button type="button" class="link-button" onClick={() => setLimit(grid.length)}>
                Show all {grid.length}
              </button>
            </div>
          )}
          <RatesBox s={s} update={update} hunts={grid} />
        </>
      )}
    </div>
  );
}

function Hero({
  h,
  s,
  doing,
  tag,
  why,
  setWhy,
  tip,
  tipOpen,
  setTipOpen,
  icon,
  reached,
  skip,
  choice,
}: {
  h: Hunt;
  s: HuntState;
  doing: string;
  tag: string;
  why: boolean;
  setWhy: (v: boolean) => void;
  tip: Tip | undefined;
  tipOpen: boolean;
  setTipOpen: (v: boolean) => void;
  icon: ComponentChildren;
  reached: () => void;
  skip: () => void;
  choice: { goal: Goal; farm: string; pinned: string | null };
}) {
  const name = nameOf(h);
  const estimate = s.kph[h.family.id] === undefined;
  const flag = ((h.to - 0.5) / h.cap) * 100;
  return (
    <section class="bh-hero" aria-live="polite">
      <div class="bh-portrait">{icon}</div>
      <div class="bh-body">
        <div class="bh-name">
          <h2>{name}</h2>
          <span class="bh-tag">{tag}</span>
          {s.pinned === h.family.id && <span class="bh-tag">Picked</span>}
        </div>
        <p class="bh-jump">
          Tier {h.cur} → {h.to} <small>of {h.cap}</small>
        </p>
        <div class="bh-track" role="img" aria-label={`Tier ${h.cur} done, hunt to tier ${h.to} of ${h.cap}`}>
          <span class="bh-flag" style={{ left: `${flag.toFixed(2)}%` }}>
            stop
          </span>
          {Array.from({ length: h.cap }, (_, i) => {
            const t = i + 1;
            return <span key={t} class={`bh-pip${t <= h.cur ? " done" : t <= h.to ? " now" : ""}`} />;
          })}
        </div>
        <div class="bh-legend" aria-hidden="true">
          <span>
            <i class="done" />
            Done
          </span>
          <span>
            <i class="now" />
            This hunt
          </span>
          <span>
            <i />
            Later
          </span>
        </div>
        <div class="bh-facts">
          <div class="bh-fact">
            <b>{fmt(h.killsLeft)}</b>
            <span>kills</span>
          </div>
          <div class="bh-fact">
            <b>{minutesText(h.minutes)}</b>
            <span>
              {doing && `${doing}, `}at {fmt(h.family.kph)}/h{estimate && " (estimate)"}
            </span>
          </div>
          <div class="bh-fact">
            <b class="bh-mf">+{(h.to - h.cur) * BESTIARY_MF_PER_TIER}</b>
            <span title="Not checked since the 0.27.3 Magic Find rework">Magic Find on {name} (+3/tier, unverified)</span>
          </div>
        </div>
        <div class="bh-acts">
          <button type="button" class="bh-btn main" onClick={reached}>
            ✓ Reached tier {h.to}
          </button>
          <button type="button" class="bh-btn" onClick={skip}>
            Skip
          </button>
          <button type="button" class="bh-btn" aria-expanded={why} onClick={() => setWhy(!why)}>
            Why?
          </button>
          {tip && (
            <button type="button" class="bh-btn" aria-expanded={tipOpen} onClick={() => setTipOpen(!tipOpen)} title="From the Bestiary guide">
              Tip
            </button>
          )}
        </div>
        {why && <p class="bh-why">{whyText(h, choice, name, h.family.island, BESTIARY_MF_PER_TIER)}</p>}
        {tip && tipOpen && (
          <p class="bh-why">
            {tip.text} <a href={`${GUIDE}#${tip.anchor}`}>Guide</a>
          </p>
        )}
      </div>
    </section>
  );
}

function ProfileBox({ s, update }: { s: HuntState; update: Update }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [answer, setAnswer] = useState<ProfilesAnswer | null>(null);
  const [profileId, setProfileId] = useState("");
  const [message, setMessage] = useState("");

  function apply(a: ProfilesAnswer, id: string) {
    const p = a.profiles.find((x) => x.profile_id === id);
    const member = p?.members?.[a.uuid] as
      | { bestiary?: { kills?: Record<string, number> }; player_data?: { experience?: { SKILL_FISHING?: number } } }
      | undefined;
    const kills = member?.bestiary?.kills;
    // Fishing level caps at 50, as on the player tab, which reads it the same way.
    const fishingXp = member?.player_data?.experience?.SKILL_FISHING;
    let sum = 0;
    update((st) => {
      if (st.player.toLowerCase() !== a.player.toLowerCase()) st.manualKills = {};
      st.player = a.player;
      st.fetchedAt = a.fetchedAt;
      st.fishing = typeof fishingXp === "number" ? Math.min(50, levelFromXp(fishingXp)) : null;
      st.profileKills = {};
      st.pinned = null;
      if (kills && typeof kills === "object")
        for (const f of FAMILIES) {
          const k = familyKills(f, kills);
          if (k > 0) st.profileKills[f.id] = k;
          sum += tierOf(k, f.thresholds);
        }
    });
    setMessage(kills && typeof kills === "object" ? `${sum} tiers across ${FAMILIES.length} families.` : "No Bestiary on this profile; counting from 0.");
  }

  // /bestiary/?name=<player> (the player Bestiary tab links here) loads that player once.
  useEffect(() => {
    const wanted = new URLSearchParams(location.search).get("name") ?? "";
    if (!NAME.test(wanted) || wanted.toLowerCase() === s.player.toLowerCase()) return;
    update((st) => (st.name = wanted));
    void load();
  }, []);

  async function load(e?: Event) {
    e?.preventDefault();
    const name = s.name.trim();
    if (!NAME.test(name)) {
      setError("Enter a Minecraft name.");
      return;
    }
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const a = await loadProfiles(name);
      const first = a.profiles.find((p) => p.selected) ?? a.profiles[0];
      if (!first) throw new LookupError(`${a.player} has no SkyBlock profiles.`);
      setAnswer(a);
      setProfileId(first.profile_id);
      apply(a, first.profile_id);
    } catch (err) {
      setAnswer(null);
      setError(err instanceof LookupError ? err.message : "The profile server is down. Try again later.");
    } finally {
      setLoading(false);
    }
  }

  const marked = Object.keys(s.manualKills).length;
  return (
    <section class={`bh-profile${s.player ? "" : " empty"}`} aria-labelledby="bh-profile">
      <h2 id="bh-profile" class="visually-hidden">
        Profile
      </h2>
      <form class="lookup-form" onSubmit={(e) => void load(e)}>
        <label for="bh-name" class="visually-hidden">
          Minecraft name
        </label>
        <div class="lookup-row">
          <input
            id="bh-name"
            type="text"
            autocomplete="off"
            spellcheck={false}
            maxLength={16}
            placeholder="Minecraft name"
            value={s.name}
            onInput={(e) => update((st) => (st.name = inputValue(e).trim()))}
          />
          <button type="submit" disabled={loading}>
            {loading ? "Loading…" : s.player ? "Reload" : "Load"}
          </button>
        </div>
      </form>
      {answer && answer.profiles.length > 1 && (
        <label class="lookup-who small">
          <span>Profile</span>
          <select
            value={profileId}
            onChange={(e) => {
              const id = inputValue(e);
              setProfileId(id);
              apply(answer, id);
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
      {error && <p class="lookup-error small">{error}</p>}
      <p class="bh-note" aria-live="polite">
        {s.player ? (
          <>
            {s.player}'s kills, {age(s.fetchedAt)}. {message}
            {s.fishing !== null && s.fishing < 50 && ` Sea creatures above Fishing ${s.fishing} wait until you can fish them.`}{" "}
            <a href={`/player/${encodeURIComponent(s.player)}/bestiary/`}>{s.player}'s Bestiary tab</a>.
            {marked > 0 && " Your “Reached tier” marks count where they are higher."}
          </>
        ) : (
          <>
            <strong>No profile loaded.</strong> Every family starts at tier 0{marked > 0 && ", plus your “Reached tier” marks"}. Load your name to start from your real kills.
          </>
        )}
      </p>
    </section>
  );
}

function RatesBox({ s, update, hunts }: { s: HuntState; update: Update; hunts: Hunt[] }) {
  return (
    <details class="bh-rates">
      <summary>Kills per hour</summary>
      <p class="bh-note">
        Estimates, not measured: there is no data source for kill rates yet, and they differ a lot by activity. Set your own and the plan follows. These are the {hunts.length}{" "}
        {hunts.length === 1 ? "family" : "families"} shown. A hunt takes every tier that costs at most {TIER_MAX_MIN} minutes on its own, up to about {HUNT_MAX_MIN} minutes.
      </p>
      <div class="bh-rate-list">
        {hunts.map((h) => {
          const f = family(h.family.id)!;
          const own = s.kph[f.id];
          return (
            <label key={f.id} class="bh-rate">
              <span>
                {f.name} <span class="bh-t">{f.island}</span>
              </span>
              <input
                type="number"
                min="0"
                step="any"
                value={own ?? f.guessKph}
                onChange={(e) =>
                  update((st) => {
                    const n = Number(inputValue(e));
                    if (Number.isFinite(n) && n > 0 && n !== f.guessKph) st.kph[f.id] = n;
                    else delete st.kph[f.id];
                  })
                }
              />
              <span class="bh-t">{own === undefined ? "estimate" : "yours"}</span>
            </label>
          );
        })}
      </div>
      {Object.keys(s.manualKills).length > 0 && (
        <button type="button" class="link-button" onClick={() => update((st) => (st.manualKills = {}))}>
          Clear my “Reached tier” marks
        </button>
      )}
    </details>
  );
}
