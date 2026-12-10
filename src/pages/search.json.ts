/** Everything the header search can open, built once and fetched the first time the search is opened. */
import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { FAMILIES } from "../bestiary/families";
import { loadGear } from "../gear/load";
import { CATEGORIES, skillOf } from "../lib/categories";
import type { Entry } from "../lib/search";
import { TOOLS } from "../lib/tools";

export const GET: APIRoute = async () => {
  const guides = await getCollection("guides");
  const stats = await getCollection("stats");
  const attributes = await getCollection("attributes");
  const entries: Entry[] = [
    ...TOOLS.map((t) => ({ t: t.title, k: "Page", u: t.href, w: t.text })),
    { t: "All guides", k: "Page", u: "/guides/" },
    { t: "Player lookup", k: "Page", u: "/player/", w: "profile stats" },
    { t: "Heart of the Mountain trees", k: "Page", u: "/guides/hotm-trees/", w: "hotm powder glacite scatha" },
    { t: "About", k: "Page", u: "/about/", w: "credits license privacy" },
    ...guides.map((g) => ({
      t: g.data.title,
      k: "Guide",
      u: `/guides/${g.id}/`,
      w: `${skillOf(g.data.category).label} ${CATEGORIES.find((c) => c.id === g.data.category)!.label}`,
    })),
    { t: "Mining stat sources", k: "Reference", u: "/reference/stats/" },
    ...stats.map((s) => ({ t: s.data.name, k: "Reference", u: `/reference/stats/#${s.id}`, w: "mining stat sources" })),
    { t: "Attributes", k: "Reference", u: "/reference/attributes/", w: "shards" },
    ...attributes.map((a) => ({ t: a.data.name, k: "Reference", u: `/reference/attributes/#fam-${a.data.family}`, w: `attribute shard ${a.data.shard}` })),
    ...FAMILIES.filter((f) => f.name).map((f) => ({ t: f.name!, k: "Mob", u: `/bestiary/?mob=${encodeURIComponent(f.name!)}`, w: f.island })),
    ...loadGear().sets.map((s) => ({ t: s.name, k: "Armor set", u: `/gear/?sets=${encodeURIComponent(s.id)}&compare=1` })),
  ];
  return new Response(JSON.stringify(entries), { headers: { "Content-Type": "application/json" } });
};
