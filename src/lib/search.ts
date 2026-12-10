/** Ranking for the header search (src/components/SiteSearch.astro) over the entries in /search.json. */
export interface Entry {
  /** Title shown. */
  t: string;
  /** What it is: "Guide", "Armor set", "Mob"... */
  k: string;
  /** Where it goes. */
  u: string;
  /** More words that should find it. */
  w?: string;
}

const KIND_ORDER = ["Page", "Guide", "Reference", "Mob", "Armor set"];
const kindRank = (k: string) => {
  const i = KIND_ORDER.indexOf(k);
  return i < 0 ? KIND_ORDER.length : i;
};

const clean = (s: string) => s.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, " ").trim();

/** Higher is better; 0 is no match. Every word of the query has to appear somewhere. */
export function score(entry: Entry, query: string): number {
  const q = clean(query);
  if (!q) return 0;
  const title = clean(entry.t);
  const all = `${title} ${clean(entry.w ?? "")} ${clean(entry.k)}`;
  if (!q.split(" ").every((word) => all.includes(word))) return 0;
  if (title === q) return 100;
  if (title.startsWith(q)) return 80;
  if (` ${title}`.includes(` ${q}`)) return 60;
  if (title.includes(q)) return 40;
  return 20;
}

export function search(entries: Entry[], query: string, limit = 8): Entry[] {
  return entries
    .map((e) => ({ e, s: score(e, query) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || kindRank(a.e.k) - kindRank(b.e.k) || a.e.t.localeCompare(b.e.t))
    .slice(0, limit)
    .map((x) => x.e);
}
