import { useEffect, useMemo, useState } from "preact/hooks";
import { levelFromXp, loadProfiles, type Profile, type ProfilesAnswer } from "../../../magic-find/profile";
import { ISLANDS, TIERS_PER_MILESTONE, WIKI, allProgress, healthLeft, isLocked, killsLeft, rank, type FamilyProgress, type Order } from "../../../lib/bestiary";
import { LookupError, NAME, age, pageUrl, profileLabel, readQuery, type ProfileInfo, type Query } from "../../../lib/player";
import { SkillTabs } from "../../player/Shell";
import { MobIcon } from "../../MobIcon";
import { mobKey } from "../../../bestiary/mob-icons";

export interface Tip { text: string; anchor: string }

interface Props {
  /** The guide's line for a family, keyed "<island id>|<family name>". */
  tips: Record<string, Tip>;
  /** The guide section of each island it covers. */
  sections: Record<string, string>;
}

const GUIDE = "/guides/bestiary/";
const SHOWN = 20;
const ISLAND_NAME = new Map(ISLANDS.map((i) => [i.id, i.name]));
const n = (x: number) => x.toLocaleString("en-US");
const short = (x: number) => (x >= 1e9 ? `${+(x / 1e9).toFixed(1)}B` : x >= 1e6 ? `${+(x / 1e6).toFixed(1)}M` : x >= 1e4 ? `${+(x / 1e3).toFixed(1)}k` : n(x));
const range = ([a, b]: [number, number], f = n) => (a === b ? f(a) : `${f(a)}–${f(b)}`);
const tipKey = (p: FamilyProgress) => `${p.island}|${p.family.name}`;

/**
 * The Bestiary tab: the profile's kill counts through the API's /magic-find/profile (the planner's route, which returns
 * whole profiles), ranked by the engine in lib/bestiary.ts. It never calls GET /player, which only answers for mining.
 */
export default function BestiaryPage({ tips, sections }: Props) {
  const [q, setQ] = useState<Query | null>(null);
  const [answer, setAnswer] = useState<ProfilesAnswer | null>(null);
  const [error, setError] = useState<LookupError | null>(null);
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => setQ(readQuery("bestiary")), []);
  useEffect(() => {
    if (!q) return;
    if (!NAME.test(q.name)) { setError(new LookupError("Not a Minecraft name.", false)); return; }
    let live = true;
    setBusy(true);
    setError(null);
    loadProfiles(q.name)
      .then((a) => {
        if (!live) return;
        if (a.profiles.length === 0) throw new LookupError(`${a.player} has no SkyBlock profiles.`, false);
        setAnswer(a);
        document.title = `${a.player}: Bestiary | SkyProgression`;
      })
      .catch((e: unknown) => {
        if (!live) return;
        setAnswer(null);
        setError(e instanceof LookupError ? e : new LookupError(String(e)));
      })
      .finally(() => { if (live) setBusy(false); });
    return () => { live = false; };
  }, [q?.name, attempt]);

  const profile = answer && q ? pickProfile(answer.profiles, q.profile) : null;
  const member = profile?.members?.[answer!.uuid] as
    | { bestiary?: { kills?: Record<string, number> }; player_data?: { experience?: { SKILL_FISHING?: number } } }
    | undefined;
  const kills = member?.bestiary?.kills;
  const fishingXp = member?.player_data?.experience?.SKILL_FISHING;
  const fishing = typeof fishingXp === "number" ? Math.min(50, levelFromXp(fishingXp)) : null;
  const progress = useMemo(() => (kills ? allProgress(kills) : null), [kills]);

  function pick(p: Profile) {
    if (!q) return;
    const change = { ...q, profile: p.selected ? "" : (p.cute_name ?? "") };
    history.replaceState(null, "", pageUrl(change));
    setQ(change);
  }

  const name = answer?.player || q?.name || "";
  const known = !error || error.retry;

  return (
    <div class="player bestiary" aria-busy={busy}>
      <header class="player-head">
        <h1 class="player-name">{name || "Player"}</h1>
        {known && <SkillTabs q={q} current="bestiary" />}
        {answer && profile && answer.profiles.length > 1 && (
          <div class="player-controls">
            <label>
              <span>Profile</span>
              <select value={profile.profile_id} disabled={busy} onChange={(e) => {
                const p = answer.profiles.find((x) => x.profile_id === (e.target as HTMLSelectElement).value);
                if (p) pick(p);
              }}>
                {answer.profiles.map((p) => <option value={p.profile_id} key={p.profile_id}>{profileLabel(info(p))}</option>)}
              </select>
            </label>
          </div>
        )}
        {answer && profile && (
          <p class="player-age">
            {answer.profiles.length === 1 && <>{profileLabel(info(profile))} · </>}
            Profile {age(answer.fetchedAt)}
          </p>
        )}
      </header>

      <div aria-live="polite">
        {error && (
          <div class="player-error" role="alert">
            <p><strong>{error.message}</strong></p>
            {error.retry && <p><button type="button" class="link-button" onClick={() => setAttempt(attempt + 1)}>Try again</button></p>}
            <p><a href="/player/">Other player</a></p>
          </div>
        )}
        {!error && !answer && <p class="player-loading">Loading {q?.name ?? "the player"}…</p>}
        {answer && !progress && <p class="player-error">No Bestiary kills in this profile's API data.</p>}
      </div>

      {progress && <Summary progress={progress} />}
      {progress && <Closest progress={progress} tips={tips} sections={sections} fishing={fishing} />}
      {progress && <ByIsland progress={progress} sections={sections} />}
      {known && (
        <p class="small muted bestiary-sources">
          Kill tables: NotEnoughUpdates. Mob levels, health, spawns and fishing levels:{" "}
          <a href={WIKI}>Official Hypixel SkyBlock Wiki</a> (CC BY-NC-SA 3.0). Tips: the <a href={GUIDE}>Bestiary guide</a>.
        </p>
      )}
    </div>
  );
}

function Summary({ progress }: { progress: FamilyProgress[] }) {
  const tiers = progress.reduce((t, p) => t + p.tier, 0);
  const max = progress.reduce((t, p) => t + p.max, 0);
  const maxed = progress.filter((p) => p.next === null).length;
  return (
    <section class="panel skill-progress" aria-labelledby="bestiary-total">
      <h2 id="bestiary-total">{n(tiers)} of {n(max)} tiers</h2>
      <div class="xp" aria-hidden="true"><span style={{ width: `${(100 * tiers) / Math.max(1, max)}%` }} /></div>
      <p class="small">
        Milestone {Math.floor(tiers / TIERS_PER_MILESTONE)} · next in {TIERS_PER_MILESTONE - (tiers % TIERS_PER_MILESTONE)} tiers ·{" "}
        {maxed} of {progress.length} families maxed
      </p>
    </section>
  );
}

// Least health first: kills alone put one-kill bosses (Dragon, Ashfang) on top, and a kill is not the effort.
const ORDERS: { id: Order; label: string; note: string }[] = [
  { id: "health", label: "Least health", note: "Kills to the next tier × the mob's health (wiki): the damage the tier takes. Not time: no source has spawn or kill rates." },
  { id: "kills", label: "Fewest kills", note: "Kills to the next tier." },
];

function Closest({ progress, tips, sections, fishing }: { progress: FamilyProgress[]; tips: Record<string, Tip>; sections: Record<string, string>; fishing: number | null }) {
  const [order, setOrder] = useState<Order>("health");
  const [island, setIsland] = useState("");
  const [locked, setLocked] = useState(false);
  const all = rank(progress, order, fishing, locked).filter((p) => !island || p.island === island);
  const rows = all.slice(0, SHOWN);
  const hidden = fishing === null ? 0 : progress.filter((p) => p.next !== null && isLocked(p, fishing)).length;
  return (
    <section class="panel bestiary-closest" aria-labelledby="bestiary-closest">
      <h2 id="bestiary-closest">Next tiers</h2>
      <div class="player-controls">
        <label title={ORDERS.find((o) => o.id === order)?.note}>
          <span>Order</span>
          <select value={order} onChange={(e) => setOrder((e.target as HTMLSelectElement).value as Order)}>
            {ORDERS.map((o) => <option value={o.id} key={o.id}>{o.label}</option>)}
          </select>
        </label>
        <label>
          <span>Island</span>
          <select value={island} onChange={(e) => setIsland((e.target as HTMLSelectElement).value)}>
            <option value="">All islands</option>
            {ISLANDS.map((i) => <option value={i.id} key={i.id}>{i.name}</option>)}
          </select>
        </label>
        {hidden > 0 && (
          <label class="check">
            <input type="checkbox" checked={locked} onChange={(e) => setLocked((e.target as HTMLInputElement).checked)} />
            Above Fishing {fishing} ({hidden})
          </label>
        )}
      </div>
      <p class="small muted">{ORDERS.find((o) => o.id === order)!.note}</p>
      <p class="small">
        Which to hunt next and to which tier, with times: <a href={`/bestiary/?name=${encodeURIComponent(readQuery("bestiary").name)}`}>Bestiary planner</a>
      </p>
      {rows.length === 0 ? (
        <p>Nothing left here.</p>
      ) : (
        <ol class="bestiary-list">
          {rows.map((p) => <Row p={p} tip={tips[tipKey(p)]} guided={sections[p.island] !== undefined} order={order} fishing={fishing} key={tipKey(p)} />)}
        </ol>
      )}
    </section>
  );
}

function Row({ p, tip, guided, order, fishing }: { p: FamilyProgress; tip?: Tip; guided: boolean; order: Order; fishing: number | null }) {
  const w = p.family.wiki;
  const left = killsLeft(p);
  const health = healthLeft(p);
  const facts = [
    w?.level && `Lv ${range(w.level)}`,
    w?.health && `${range(w.health, short)} HP`,
    w?.where,
    w?.condition && `Needs ${w.condition}`,
    w?.sea?.fishing !== undefined && `Fishing ${w.sea.fishing}`,
    w?.sea?.weight !== undefined && `weight ${w.sea.weight}`,
    w?.sea?.bait,
  ].filter(Boolean);
  return (
    <li class={isLocked(p, fishing) ? "locked" : undefined}>
      <p class="bestiary-row">
        <span class="bestiary-name">
          <MobIcon id={mobKey(p.island, p.family.name)} />
          <strong>{p.family.name}</strong>
        </span>
        <span class="muted"> {ISLAND_NAME.get(p.island)}</span>
        <span class="bestiary-left">
          {n(left)} {left === 1 ? "kill" : "kills"}
          {order === "health" && health !== null && <> · {short(health)} HP</>} to tier {p.tier + 1}/{p.max}
        </span>
      </p>
      {facts.length > 0 && (
        <p class="small muted">
          {facts.join(" · ")}
          {w && <> · <a href={`${WIKI}/w/${encodeURIComponent(w.page.replace(/ /g, "_"))}`}>Wiki</a></>}
        </p>
      )}
      {tip ? <p class="small">{tip.text} <a href={`${GUIDE}#${tip.anchor}`}>Guide</a></p> : !guided && <p class="small muted">Not in the guide yet.</p>}
    </li>
  );
}

function ByIsland({ progress, sections }: { progress: FamilyProgress[]; sections: Record<string, string> }) {
  return (
    <section class="bestiary-islands" aria-labelledby="bestiary-islands">
      <h2 id="bestiary-islands">By island</h2>
      {ISLANDS.map((i) => {
        const rows = progress.filter((p) => p.island === i.id);
        const tiers = rows.reduce((t, p) => t + p.tier, 0);
        const max = rows.reduce((t, p) => t + p.max, 0);
        return (
          <details class="panel" key={i.id}>
            <summary>
              <strong>{i.name}</strong> <span class="muted">{tiers} of {max} tiers</span>
            </summary>
            {sections[i.id] && <p class="small"><a href={`${GUIDE}#${sections[i.id]}`}>{i.name} in the guide</a></p>}
            <table class="table">
              <thead>
                <tr><th>Family</th><th class="num">Tier</th><th class="num">Kills</th><th class="num">Next tier at</th><th class="num">Health</th></tr>
              </thead>
              <tbody>
                {rows.map((p) => (
                  <tr key={p.family.name}>
                    <td><span class="bestiary-name"><MobIcon id={mobKey(p.island, p.family.name)} />{p.family.name}</span></td>
                    <td class="num">{p.tier} / {p.max}</td>
                    <td class="num">{n(p.kills)}</td>
                    <td class="num">{p.next === null ? "Maxed" : n(p.next)}</td>
                    <td class="num">{p.family.wiki?.health ? range(p.family.wiki.health, short) : "–"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        );
      })}
    </section>
  );
}

/** The profile named in the address, else the active one, else the first. */
function pickProfile(profiles: Profile[], name: string): Profile | null {
  const wanted = name.toLowerCase();
  return (wanted && profiles.find((p) => p.cute_name?.toLowerCase() === wanted)) || profiles.find((p) => p.selected) || profiles[0] || null;
}

function info(p: Profile): ProfileInfo {
  return { id: p.profile_id, name: p.cute_name ?? "Profile", mode: p.game_mode ?? "", selected: p.selected === true };
}
