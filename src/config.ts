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
  /** Where the item and HOTM textures come from (used with permission). */
  furfsky: "https://furfsky.net",
  furfskyModrinth: "https://modrinth.com/resourcepack/furfsky-reborn",
  /** Mining Cult Discord invite. Leave empty until the invite link is confirmed; the server name is shown instead. */
  miningCultInvite: "",
};
