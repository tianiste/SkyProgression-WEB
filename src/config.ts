/** Site-wide settings. */
export const SITE = {
  name: "SkyProgression",
  url: "https://skyprogression.dev",
  description: "Hypixel SkyBlock mining, foraging and fishing guides checked against your profile, player lookup, a Bestiary planner, a Magic Find planner and every armor set compared.",
  modrinth: "https://modrinth.com/mod/GUp2Satn",
  /**
   * Whether the mod's Modrinth listing is public. While false, every Modrinth link and button (header, home, guide
   * pages, footer) is hidden, because the listing is not up yet. Set to true once it is: see docs/PLAN.md.
   */
  modrinthListed: false,
  /** The SkyProgression API (player lookup). PUBLIC_API_URL overrides it, e.g. a local `wrangler dev` on :8787. */
  api: (import.meta.env.PUBLIC_API_URL as string | undefined) ?? "https://api.skyprogression.dev",
  github: "https://github.com/tianiste/SkyProgression",
  /** Running the mod's local companion with your own Hypixel key: lookups then work while the hosted key has lapsed. */
  companion: "https://github.com/tianiste/SkyProgression/blob/main/docs/SETUP.md#local-companion",
  webGithub: "https://github.com/tianiste/SkyProgression-WEB",
  /** Every known limitation; the "estimate" labels beside rates, coins/h and stat totals link to its sections. */
  limitations: "https://github.com/tianiste/SkyProgression/blob/main/docs/LIMITATIONS.md",
  /** Where the item and HOTM textures come from (used with permission). */
  furfsky: "https://furfsky.net",
  furfskyModrinth: "https://modrinth.com/resourcepack/furfsky-reborn",
  /** Mining Cult Discord invite. Leave empty until the invite link is confirmed; the server name is shown instead. */
  miningCultInvite: "",
};

/**
 * Where an "estimate" label points, and what it says on hover. Rates and coins/h come from rate models that have not been
 * checked against a measured mining session; stat totals were checked against one profile; guide rates are the guide
 * author's figures.
 */
export const ESTIMATE = {
  rates: { href: `${SITE.limitations}#rates-and-coins-per-hour`, title: "Estimate: the rate models have not yet been checked against a measured mining session." },
  stats: { href: `${SITE.limitations}#overall-status`, title: "Estimate: stat totals have been checked against one profile so far." },
  guide: { href: `${SITE.limitations}#website`, title: "The guide author's figure, not measured by SkyProgression." },
} as const;
