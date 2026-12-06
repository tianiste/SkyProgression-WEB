/**
 * Whether the hosted API can look players up right now, asked of GET /health at most once per browser session (the
 * answer is kept in sessionStorage). The API's /health reports `lookups`: "ok", or the code of the last lookup failure
 * it saw ("bad_key": its Hypixel development key lapsed; "relay": the profile relay is down), for as long as that is
 * recent. Its older answers have no `lookups` (and no CORS headers) and are taken as healthy.
 */
import { SITE } from "../config";
import { lookupKind, type LookupKind } from "./player";

export interface Health {
  /** "outage" when lookups fail right now (the only kind that shows the notice), else null. */
  kind: LookupKind | null;
  /** The API's code: bad_key, relay, or "unreachable" when /health gave no answer. */
  code?: string;
}

const KEY = "sp-api-health";

function stored(): Health | undefined {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Health) : undefined;
  } catch {
    return undefined;
  }
}

function store(h: Health): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(h));
  } catch {
    // Storage blocked: the check runs again on the next page, still once per page at most.
  }
}

/** The health of the lookups, from this session's earlier answer or one request to /health. */
export async function apiHealth(): Promise<Health> {
  const known = stored();
  if (known) return known;
  let h: Health;
  try {
    const response = await fetch(`${SITE.api}/health`, { signal: AbortSignal.timeout(8000) });
    const body = (await response.json().catch(() => ({}))) as { lookups?: string; code?: string };
    if (!response.ok) {
      const kind = lookupKind(response.status, body.code);
      h = kind === "outage" ? { kind, code: body.code ?? "upstream" } : { kind: null };
    } else if (body.lookups && body.lookups !== "ok") {
      // The status the failed lookup itself had (503), so the kind matches what a lookup on the page would get.
      h = { kind: lookupKind(503, body.lookups), code: body.lookups };
    } else {
      h = { kind: null };
    }
  } catch {
    // No readable answer. Before the API sent CORS headers on /health the browser hid its answer too, so ask once more
    // without reading it: an opaque answer means the API is up; only no answer at all (or a timeout) is an outage.
    try {
      await fetch(`${SITE.api}/health`, { mode: "no-cors", signal: AbortSignal.timeout(8000) });
      h = { kind: null };
    } catch {
      h = { kind: "outage", code: "unreachable" };
    }
  }
  store(h);
  return h;
}

/** The notice's text for an outage, without the companion link. */
export function healthMessage(code: string | undefined): string {
  if (code === "bad_key") return "Player lookups are failing right now: the server's Hypixel API key has lapsed until it is renewed.";
  if (code === "relay") return "Player lookups are failing right now: the profile server is down.";
  return "Player lookups are failing right now: the SkyProgression API is not answering.";
}

const DISMISSED = "sp-api-notice-dismissed";

export function dismissed(): boolean {
  try {
    return sessionStorage.getItem(DISMISSED) === "1";
  } catch {
    return false;
  }
}

export function dismiss(): void {
  try {
    sessionStorage.setItem(DISMISSED, "1");
  } catch {
    // Storage blocked: hidden on this page only.
  }
}
