import { useEffect, useState } from "preact/hooks";
import { API_NAMES, apply, count, nextUp, progressPercent, requestChecklist, reset, type Answer, type Next } from "../../lib/checklist";
import { LookupError, profileLabel, type LookupKind } from "../../lib/player";
import { SITE } from "../../config";
import { rememberedName } from "../../lib/me";

/**
 * "Check a player" on a guide page: sends the guide's requirements and a player name to the API, then ticks off the
 * page's to-do squares (data-requirement rows), fills the XP bar and the section counts, and explains unknown data.
 * Player and profile live in the URL query (?player=&profile=) so a checked guide can be shared.
 */

interface Props {
  guide: string;
  total: number;
  /** The guide's names for its two setups. */
  tiers?: string[];
  /** The link to the player's page for this guide's skill. */
  playerLink?: { path: string; label: string };
}

const NO_AUTO = "no-auto-check";

export default function PlayerLookup({ guide, total, tiers = ["Budget setup", "Max setup"], playerLink }: Props) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ message: string; kind?: LookupKind } | null>(null);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [next, setNext] = useState<Next[]>([]);
  const [hideDone, setHideDone] = useState(false);

  useEffect(() => {
    document.querySelector("article")?.toggleAttribute("data-hide-done", hideDone && answer !== null);
  }, [hideDone, answer]);

  /** `quiet`: the page's own check of the remembered name, which leaves the address alone. */
  async function check(player: string, profile = "", quiet = false) {
    player = player.trim();
    if (!/^[A-Za-z0-9_]{1,16}$/.test(player)) {
      setError({ message: "Not a Minecraft name." });
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const a = await requestChecklist(guide, player, profile);
      setAnswer(a);
      apply(a);
      setNext(nextUp(a.results));
      if (quiet) return;
      const url = new URL(location.href);
      url.searchParams.set("player", a.player ?? player);
      if (a.profile.selected) url.searchParams.delete("profile");
      else url.searchParams.set("profile", a.profile.name);
      history.replaceState(null, "", url);
    } catch (e) {
      setError(e instanceof LookupError ? { message: e.message, kind: e.kind } : { message: e instanceof Error ? e.message : String(e) });
    } finally {
      setBusy(false);
    }
  }

  function clear() {
    setAnswer(null);
    setNext([]);
    // Cleared: don't check the remembered name again on the next guide of this visit.
    try { sessionStorage.setItem(NO_AUTO, "1"); } catch { /* not remembered */ }
    setError(null);
    reset();
    const url = new URL(location.href);
    url.searchParams.delete("player");
    url.searchParams.delete("profile");
    history.replaceState(null, "", url);
  }

  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const player = q.get("player");
    if (player) {
      setName(player);
      void check(player, q.get("profile") ?? "");
    } else {
      const remembered = rememberedName();
      setName(remembered);
      let skip = false;
      try { skip = sessionStorage.getItem(NO_AUTO) === "1"; } catch { /* check anyway */ }
      if (remembered && !skip) void check(remembered, "", true);
    }
  }, []);

  const counts = answer ? count(answer.results, tiers) : null;
  const off = answer ? Object.entries(API_NAMES).filter(([k]) => !answer.api[k as keyof Answer["api"]]).map(([, v]) => v) : [];
  const vaultOff = answer !== null && answer.api.inventory && !answer.api.vault;
  const unknown = counts?.unknown ?? 0;

  return (
    <div class="lookup-island">
      <form
        class="lookup-form"
        method="get"
        onSubmit={(e) => {
          e.preventDefault();
          void check(name);
        }}
      >
        <label for="lookup-player">Check your progress</label>
        <div class="lookup-row">
          <input
            id="lookup-player"
            name="player"
            type="text"
            autocomplete="off"
            spellcheck={false}
            placeholder="Minecraft name"
            maxLength={16}
            value={name}
            onInput={(e) => setName((e.target as HTMLInputElement).value)}
            required
          />
          <button type="submit" disabled={busy}>{busy ? "Checking…" : "Check"}</button>
        </div>
      </form>

      <div aria-live="polite">
        {error && (
          <p class="lookup-error" role="alert">
            {error.message}
            {error.kind === "outage" && <> <a href={SITE.companion}>Set up the companion</a>.</>}
          </p>
        )}
        {!answer && !error && (
          <p class="lookup-hint">
            {/* Not "0 of N": nothing is checked yet, so a count of zero would read as real progress. */}
            {total > 0 ? <><strong>{total}</strong> {total === 1 ? "item" : "items"} to check</> : "See your perk levels on the tree below."}
          </p>
        )}
        {answer && counts && (
          <div class="lookup-result">
            <p class="lookup-who">
              <strong>{answer.player ?? "This player"}</strong>
              {answer.profiles.length > 1 ? (
                <>
                  {" on "}
                  <label class="visually-hidden" for="lookup-profile">Profile</label>
                  <select id="lookup-profile" value={answer.profile.id} disabled={busy} onChange={(e) => {
                    const p = answer.profiles.find((x) => x.id === (e.target as HTMLSelectElement).value);
                    if (p) void check(answer.player ?? name, p.id);
                  }}>
                    {answer.profiles.map((p) => <option value={p.id} key={p.id}>{profileLabel(p)}</option>)}
                  </select>
                </>
              ) : (
                <> on {profileLabel(answer.profile)}</>
              )}
              {playerLink && <a href={`/player/${encodeURIComponent(answer.player ?? name)}/${playerLink.path}`}>{playerLink.label}</a>}
              <button type="button" class="link-button" onClick={clear}>Clear</button>
            </p>
            {total > 0 && <p class="lookup-counts">
              <strong>{Math.round(progressPercent(counts, total))}%</strong> · <strong>{counts.owned} of {total} done</strong>
              {counts.partial > 0 && <>, {counts.partial} partly done</>}
              {counts.missing > 0 && <>, {counts.missing} missing</>}.
              {counts.manual > 0 && <> {counts.manual} to check yourself.</>}
              {unknown > 0 && <> {unknown} unknown.</>}
            </p>}
            {total === 0 && <p class="lookup-counts">Your perk levels are on the tree below.</p>}
            {counts.tiers.length > 0 && (
              <p class="lookup-tiers">
                {counts.tiers.map((t) => (
                  <span class="section-progress" key={t.label}>
                    {t.label} {t.done} of {t.total}
                    <span class="bar" aria-hidden="true"><span style={{ width: `${(100 * t.done) / Math.max(1, t.total)}%` }} /></span>
                  </span>
                ))}
              </p>
            )}
            {next.length > 0 && (
              <div class="next-up">
                <h3>Do next</h3>
                <ol>
                  {next.map((n) => (
                    <li key={n.id}>
                      <a href={`#req-${n.id}`}>{n.name}</a> <span class="muted small">{n.detail}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
            {counts.owned > 0 && (
              <label class="hide-done">
                <input type="checkbox" checked={hideDone} onChange={(e) => setHideDone((e.target as HTMLInputElement).checked)} /> Hide what is done
              </label>
            )}
            <p class="lookup-age">{age(answer.fetchedAt)}</p>
            {(off.length > 0 || unknown > 0 || vaultOff) && (
              <div class="api-help">
                <p>
                  <strong>{off.length > 0 || vaultOff ? "API off:" : "Some data missing."}</strong>{" "}
                  {off.length > 0 && <>{joinList(off)}. </>}
                  {vaultOff && <>Personal Vault not counted. </>}
                  Unknown rows don't count as missing.
                </p>
                {(off.length > 0 || vaultOff) && (
                  <p>
                    Turn on: <strong>SkyBlock Menu → Settings → API Settings</strong>.
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function age(at: string): string {
  const minutes = Math.round((Date.now() - Date.parse(at)) / 60_000);
  if (!Number.isFinite(minutes)) return "";
  if (minutes < 1) return "Updated just now";
  if (minutes < 60) return `Updated ${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  return `Updated ${hours} h ago`;
}

function joinList(items: string[]): string {
  return items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
}
