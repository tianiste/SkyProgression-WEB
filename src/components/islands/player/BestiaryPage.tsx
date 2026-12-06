import { useEffect, useMemo, useState } from "preact/hooks";
import { loadProfiles, type Profile, type ProfilesAnswer } from "../../../magic-find/profile";
import { ISLANDS, allProgress, easiest, type FamilyProgress } from "../../../lib/bestiary";
import { LookupError, NAME, age, pageUrl, profileLabel, readQuery, type ProfileInfo, type Query } from "../../../lib/player";
import { SkillTabs } from "../../player/Shell";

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

/**
 * The Bestiary tab: the profile's kill counts through the API's /magic-find/profile (the planner's route, which returns
 * whole profiles), turned into tiers with NEU's table. It never calls GET /player, which only answers for mining.
 */
export default function BestiaryPage({ tips, sections }: Props) {
  const [q, setQ] = useState<Query | null>(null);
  const [answer, setAnswer] = useState<ProfilesAnswer | null>(null);
  const [error, setError] = useState<LookupError | null>(null);
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [island, setIsland] = useState("");
  const [tipped, setTipped] = useState(false);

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
  const kills = (profile?.members?.[answer!.uuid] as { bestiary?: { kills?: Record<string, number> } } | undefined)?.bestiary?.kills;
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

      {known && (
        <p class="skill-note">
          Sorted by kills to the next tier, not by how hard the mob is. Tips from the <a href={GUIDE}>Bestiary guide</a>,
          which predates the Foraging update.
        </p>
      )}

      {progress && <Summary progress={progress} />}
      {progress && (
        <Closest progress={progress} tips={tips} sections={sections} island={island} setIsland={setIsland} tipped={tipped} setTipped={setTipped} />
      )}
      {progress && <ByIsland progress={progress} sections={sections} />}
    </div>
  );
}

function Summary({ progress }: { progress: FamilyProgress[] }) {
  const tiers = progress.reduce((n, p) => n + p.tier, 0);
  const max = progress.reduce((n, p) => n + p.max, 0);
  const maxed = progress.filter((p) => p.next === null).length;
  return (
    <section class="panel skill-progress" aria-labelledby="bestiary-total">
      <h2 id="bestiary-total">{tiers.toLocaleString("en-US")} of {max.toLocaleString("en-US")} tiers</h2>
      <div class="xp" aria-hidden="true"><span style={{ width: `${(100 * tiers) / Math.max(1, max)}%` }} /></div>
      <p class="small">
{maxed} of {progress.length} families maxed
      </p>
    </section>
  );
}

interface ClosestProps {
  progress: FamilyProgress[];
  tips: Record<string, Tip>;
  sections: Record<string, string>;
  island: string;
  setIsland: (id: string) => void;
  tipped: boolean;
  setTipped: (on: boolean) => void;
}

function Closest({ progress, tips, sections, island, setIsland, tipped, setTipped }: ClosestProps) {
  const rows = easiest(progress)
    .filter((p) => !island || p.island === island)
    .filter((p) => !tipped || tips[`${p.island}|${p.name}`])
    .slice(0, SHOWN);
  return (
    <section class="panel bestiary-closest" aria-labelledby="bestiary-closest">
      <h2 id="bestiary-closest">Closest tiers</h2>
      <div class="player-controls">
        <label>
          <span>Island</span>
          <select value={island} onChange={(e) => setIsland((e.target as HTMLSelectElement).value)}>
            <option value="">All islands</option>
            {ISLANDS.map((i) => <option value={i.id} key={i.id}>{i.name}</option>)}
          </select>
        </label>
        <label class="check">
          <input type="checkbox" checked={tipped} onChange={(e) => setTipped((e.target as HTMLInputElement).checked)} />
          Only mobs the guide covers
        </label>
      </div>
      {rows.length === 0 ? (
        <p>Nothing left here.</p>
      ) : (
        <ol class="bestiary-list">
          {rows.map((p) => {
            const tip = tips[`${p.island}|${p.name}`];
            const left = p.next! - p.kills;
            return (
              <li key={`${p.island}|${p.name}`}>
                <p class="bestiary-row">
                  <strong>{p.name}</strong>
                  <span class="muted"> {ISLAND_NAME.get(p.island)}</span>
                  <span class="bestiary-left">
                    {left.toLocaleString("en-US")} {left === 1 ? "kill" : "kills"} to tier {p.tier + 1} of {p.max}
                  </span>
                </p>
                {tip ? (
                  <p class="small">{tip.text} <a href={`${GUIDE}#${tip.anchor}`}>Guide</a></p>
                ) : (
                  sections[p.island] === undefined && <p class="small muted">Not in the guide yet.</p>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

function ByIsland({ progress, sections }: { progress: FamilyProgress[]; sections: Record<string, string> }) {
  return (
    <section class="bestiary-islands" aria-labelledby="bestiary-islands">
      <h2 id="bestiary-islands">By island</h2>
      {ISLANDS.map((i) => {
        const rows = progress.filter((p) => p.island === i.id);
        const tiers = rows.reduce((n, p) => n + p.tier, 0);
        const max = rows.reduce((n, p) => n + p.max, 0);
        return (
          <details class="panel" key={i.id}>
            <summary>
              <strong>{i.name}</strong> <span class="muted">{tiers} of {max} tiers</span>
            </summary>
            {sections[i.id] && <p class="small"><a href={`${GUIDE}#${sections[i.id]}`}>{i.name} in the guide</a></p>}
            <table class="table">
              <thead>
                <tr><th>Family</th><th class="num">Tier</th><th class="num">Kills</th><th class="num">Next tier at</th></tr>
              </thead>
              <tbody>
                {rows.map((p) => (
                  <tr key={p.name}>
                    <td>{p.name}</td>
                    <td class="num">{p.tier} / {p.max}</td>
                    <td class="num">{p.kills.toLocaleString("en-US")}</td>
                    <td class="num">{p.next === null ? "Maxed" : p.next.toLocaleString("en-US")}</td>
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
