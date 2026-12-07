# SkyProgression website plan

## Goal

The website version of SkyProgression, at `skyprogression.dev`. It starts with the community mining guides and grows to
cover every mod feature, without the visitor running the mod: guides, guides that turn into a to-do list for a looked-up
player, then stat breakdown, rates, upgrades, method comparison and "start with".

Design: **minimalist and responsive.** Mobile first, readable on a phone at 360 px, fast, little JavaScript.

## Decisions

- **Guides are published with the authors' permission** (given 2026-10-27). Every guide credits and links its authors:
  TheUltimateNon (Coal, Ores, Mithril, Flint, Netherrack; YouTube), flora / miningfemcel (Dwarven Metals; YouTube channel
  and route videos), Ghostz06 [SOAR] (Dwarven Diamond), NotWil and Meow (HOTM trees), the Mining Cult Discord. The
  invite link lives in one config value (`src/config.ts`); the server name is shown until it is set.
- **Stack:** Astro + TypeScript, static output, hosted on Cloudflare Pages (DNS already on Cloudflare; `api.` and
  `relay.` subdomains are taken, the site uses the apex and `www`). Small Preact islands only where interaction is needed
  (filters, player lookup, the HOTM tree hover). Plain CSS with custom properties, no CSS framework. Pagefind for search
  later.
- **The engine stays in Java.** The site never re-implements calculations. Player features call our API, which forwards
  to the relay VM, where the companion service runs the same `core/` engine as the mod. Locally the companion also
  serves `/prices` and `/resale`; in relay mode it answers `/health`, `/profile`, `/uuid` and `POST /checklist` (phase 2).
- **Modrinth links are hidden until the listing is public** (2026-12-06). The mod is not on Modrinth yet, so the
  "Download on Modrinth" buttons (header, home "The mod", the "Get the mod" box on mining guides) and the footer's
  Modrinth link render nothing; the GitHub links next to them stay. To add them back: make sure `SITE.modrinth` in
  `src/config.ts` is the public project URL, set `SITE.modrinthListed` to `true`, run `npm run build` and check the header
  on a phone (the button shrinks to an icon there). Both `ModrinthButton.astro` and the footer link read that one switch.
- **Guides are data, not prose,** so they can become a checklist (see "Guide data model").
- **License MIT,** README, CONTRIBUTING, no AI attribution anywhere, small commits pushed straight away, no secrets, item
  icons from FurfSky Reborn (with permission), then Hypixel's own SkyBlock pack and API (under Hypixel's license), then
  Minecraft's textures for plain blocks (under Mojang's usage guidelines); everything else uses our own pixel icons.

## Design

- Layout: one centered column, max width about 72rem; a top bar with the logo, Guides, Player lookup, About; a footer with
  credits, the "not affiliated with Hypixel" line and links to the mod (Modrinth, GitHub).
- Theme: dark by default matching the mod banner and pixel-art logo, with a light theme (follows the system setting,
  plus a toggle). Colour tokens in `:root`; one accent colour; status colours for owned / partial / missing / unknown that
  also differ by icon, not only colour.
- Type: system UI font for text, a pixel font only for the logo and large headings. Numbers in tabular figures.
- Components: card, stat row (label, value, bar), table that becomes stacked cards below 640 px, tabs, chips for filters,
  progress bar, tooltip/popover (tap on mobile), the HOTM tree grid (9 x 10 cells, scales to the screen width).
- Accessibility: keyboard navigation, focus outlines, alt text, contrast AA, no information only on hover.
- Performance: static pages, images as compressed WebP/PNG, JavaScript only in islands, no web fonts beyond the pixel
  font.

## Site map

| Path | Content | Phase |
| --- | --- | --- |
| `/` | What SkyProgression is, download buttons, guides by skill, a "look up a player" box (disabled until phase 2) | 1 |
| `/guides` | One tab per skill (`#mining`, `#foraging`, `#fishing`), then categories with filters; `#gemstones` opens the skill holding that category | 1 |
| `/guides/<method>` | One guide (layout below) | 1 |
| `/reference/attributes` | Every mining attribute and its effect | 1 |
| `/reference/stats` | Every mining stat source (from `general-stats.txt`, checked against our engine) | 1 |
| `/about` | Credits, sources, license, privacy | 1 |
| `/guides/<method>?player=<name>` | The guide as the player's to-do list | 2 |
| `/player/<name>` | Mining tab, Overview (the mod's Home tab): stats for the chosen method, current rate, best next upgrade, coins/hour per method | 3 |
| `/player/<name>/gear` | Stat breakdown by source, current vs attainable (the mod's Gear tab) | 3 |
| `/player/<name>/upgrades` | Ranked upgrades, step-by-step plan, buy vs craft, Other & progress (Upgrades tab) | 3 |
| `/player/<name>/methods` | Coins/hour comparison and rate details (Methods tab) | 3 |
| `/player/<name>/start` | Best owned loadout and where each piece is stored (Start with tab) | 3 |
| `/player/<name>/hotm` | Their tree vs the recommended tree for the method | 3 |
| `/player/<name>/foraging` | Foraging tab: the upgrade path ticked off with `POST /checklist`, links to the HotF trees and guides; no stats or rates | 3 |
| `/player/<name>/fishing` | Fishing tab: the same page for the fishing upgrade path | 3 |

Player pages share a header: name, skill tabs, profile selector, method selector, data age, and "turn on API settings" help when data
is missing. Method and profile live in the URL query so links can be shared. Mod-only features stay in the mod: the
session tracker (it reads chat and the inventory live) and anything that needs the game client.

## Guide page layout

1. Summary: where to mine, key blocks, rates with the date they were measured, budget vs max.
2. HOTM presets with powder totals and the method's tree drawn from data (perk name and level on hover or tap), beside
   the gear on wide screens and above it on phones. HOTM trees live inside each guide page; there is no separate HOTM
   tab (`/hotm` redirects to `/guides`). Trees whose method has no guide here (powder mining, commissions, Scatha) are
   on `/guides/hotm-trees/`, linked from the guides list.
3. Gear in two tiers (budget, max): drill, armor, equipment, pet and pet item, accessories, with every upgrade.
4. Attributes (shared table, filtered to the ones this method uses).
5. How to mine: routes, ability use, tips, videos.
6. Credits and sources, and the date the content was last checked.

## Guide data model

Each guide is a content-collection entry: YAML or JSON data plus an optional Markdown body for the free-text parts.
Requirements use the IDs the Hypixel API and our engine use, so the Java engine can evaluate them unchanged.

```yaml
method: DWARVEN_METALS        # matches the mod's MiningMethod names
title: Dwarven Metals
category: dwarven-metals
authors: [{ name: flora, links: [...] }]
source: { name: Mining Cult Discord, posted: 2026-08-16 }
updated: 2026-10-27
hotm: { tree: dwarven-metals-msb, powder: { mithril: 8600000, gemstone: 8300000, glacite: 14900000 } }
requirements:
  - id: drill-main
    tier: max
    label: Divan's Drill
    kind: item
    item: DIVAN_DRILL
    modifiers:
      - { kind: recomb }
      - { kind: reforge, id: lustrous }
      - { kind: gem, gem: AMBER, quality: PERFECT, count: 2 }
      - { kind: enchant, id: efficiency, level: 10 }
      - { kind: drill_part, slot: engine, id: amber_polished_drill_engine }
  - id: pet
    tier: max
    kind: pet
    pet: { type: SCATHA, minTier: RARE, level: 100, item: HEPHAESTUS_RELIC }
  - id: equipment
    tier: budget
    kind: any_of                # alternatives: any one completes it
    options: [...]
  - { id: strong-arm, kind: hotm, perk: strong_arm, level: max }
  - { id: rotten-pickaxe, kind: attribute, attribute: rotten_pickaxe, level: 10 }
  - { id: cereal, kind: manual, label: 5x Dwarven O's Metallic Minis }   # not in the API
```

Kinds: `item`, `pet`, `hotm`, `powder`, `attribute`, `essence`, `accessory`, `collection`, `skill`, `consumable`,
`manual`, `any_of`; `prerequisites` and `tier` on any entry. A guide can carry dated `notices` (`status: outdated` when
the author marked the source thread outdated, `stale` when a later patch makes part of it wrong, each with `date`, `text`
and an optional `source` link); they show at the top of the guide, and the authors' text stays as written. The stats
reference page carries the same notice for the General Mining Stats Guide (no longer updated since 2026-10-12). A JSON Schema for this file is published by the site, so the
engine and the site validate the same format. HOTM trees are their own data files (perk id to level per cell), converted
from the community tree pictures (see `src/content/trees/`).

## Player lookup architecture (phases 2-3)

```
browser -> api.skyprogression.dev (Worker: name to UUID, caching, rate limits)
        -> relay.skyprogression.dev (companion service, Java engine, Hypixel application key)
        -> Hypixel API
```

- Phase 2 endpoint: `POST /checklist` with the player and the guide's requirements (the site serves each guide's
  requirements as JSON); the engine returns owned / partial (with what is missing) / missing / unknown / manual for each.
  A generic evaluator keeps the server independent of guide wording.
- Phase 3: add engine endpoints on the relay the same way as `/checklist` (the Worker resolves the name, gets the profile
  as for `/profile` and posts it with the request to the relay, which only runs the engine and answers JSON with the
  profile list and `fetchedAt`; the Worker rate-limits, caches per profile and adds CORS for the site): stats, compare, start, upgrades, and the worn pieces'
  render data for the 3D model. The mod computes these itself today (`core/` `PlayerData`), so the relay would call the
  same classes. The relay does not fetch prices today; it would take them from the Worker's price bundle. Cache results per
  profile, bound response sizes, rate-limit per visitor.
- Needs: the Hypixel application key approved (a public site cannot rely on the 3-day development key); the relay VM is
  1 CPU / 1 GB, which is enough with caching; deploy steps as in `deploy/relay/README.md`.
- Visitors need the SkyBlock API settings on; missing data shows as unknown with how to enable it. Data age is shown
  (Hypixel delay plus our 30-minute cache).

## Phases and acceptance

1. **Guides site.** Repo setup (Astro, license, README, CONTRIBUTING, CI build check); layout, theme and components;
   home, guides list, guide page (with its HOTM trees), attribute and stat-source references, about. All guides converted from
   the community guide posts into the data model with credits. HOTM trees: 27 trees transcribed cell by cell from the
   Mining Cult Heart of the Mountain tree guide (KoenigBooHoo; pictures by TheUltimateNon, NotWil, willo__wisp, Meow),
   whose pictures were matched to their methods on 2026-10-28. Each tree file keeps the guide's tier, tokens and maximum
   powder; where the picture and the guide's numbers disagree the tree's note says so. The pictures show maxed and
   unlocked perks, not levels. Cloudflare Pages connected to the repository. Done when every guide renders on desktop and a 360 px
   phone, CI builds, and the Lighthouse scores are 95+ for performance and accessibility.
2. **Guides as a checklist.** `/checklist` endpoint in the mod repo (engine + relay + Worker); "Check my profile" on each
   guide with per-section progress. Done when a real profile ticks items correctly and unknown data is not shown as
   missing.

   **Status (2026-10-27): built, not deployed.** Engine `core/.../Checklist.java` (mod repo), companion and relay
   `POST /checklist`, Worker `POST /checklist` (API repo), the `PlayerLookup` island on every guide page and an enabled
   lookup box on the home page (a form to `/guides/?player=`, which carries the name into each guide link). Until the
   owner updates the relay and deploys the Worker, the lookup says "Player lookup is not available yet" (the deployed
   Worker refuses the page's origin). Verified without secrets: the evaluator on the sanitized fixture for Dwarven
   Metals, Magma Fields Gemstones, Mineshaft Gemstones and Ores (results checked by hand against the fixture's gear,
   pets, attributes, perks and collections); the companion with `SKYPROGRESSION_PROFILE_FIXTURE`; `wrangler dev`
   forwarding to it (CORS, preflight, cache HIT, 400/403/404/405/413); the site in dev against that Worker at 360 px in
   both themes. Not yet checked with a real live profile.

   Exact limitations:
   - Items are read from the inventory, armor, equipment, ender chest, wardrobe, bags (accessory bag, quiver and others),
     backpacks, Loadouts sets, sacks and the personal vault (only with the Personal Vault API on). Not read: the museum,
     minions, forge slots, auction listings, the Rift. Accessories count only in the accessory bag or inventory.
   - An owned item crafted from the required one counts as done ("Upgraded to Divan's Drill"), using the engine's recipe
     table (inputs taken once, recursively); the same rule applies to drill parts. Items outside that table do not.
   - Applied items checked: Polarvoid Books, Divan's Powder Coating, power scrolls, Recombobulator, Hot Potato Books.
     Others show as "not checked" and do not make the row partly done.
   - Attribute levels use the engine's rarity table, plus a wiki table for attributes the engine does not use.
     Fiesta Fortune is Uncommon (wiki Packrat Shard, NEU `attribute_shards.json`; fixed in `attributes.yaml` 2026-10-28).
   - HOTM perks take the best level across Loadouts trees. The attribute, essence perk, HOTM and Reaper Pepper keys
     were confirmed on 2026-10-28 (mod `docs/references/API-FIELDS.md`, "Key verification"); none was wrong.
   - Consumables count stored copies (Reaper Pepper also counts peppers eaten); a cereal's active buff is not readable.
   - Unknown (never missing): items with the Inventory API off, collections with the Collections API off, Mining level
     with the Skills API off, and pets, attributes, essence perks or HOTM when Hypixel sends none.
   - ID check against `api.hypixel.net/v2/resources/skyblock/items` and Bazaar products: all item, pet item, drill part
     and applied IDs exist except `BEJEWELED_COLLAR` (kept: FurfSky keys a texture to it; confirm in game).
     Fixed: Flowstate and Wisdom are `ultimate_flowstate` and `ultimate_wisdom`. Unverified: the `prismatic` enchant (not
     on the Bazaar) and the `heroic` reforge (a sword reforge outside the engine's mining reforge table; the check
     compares the item's reforge name, so it works if the name is right).
   - The Worker fetches the profile the same way as `/profile` (cache, relay, then its own key) and sends it with the
     requirements; the relay only evaluates (it never calls Hypixel for a checklist). Results are cached 2 minutes per
     player, profile and requirements hash on the Worker; the Worker reuses a profile for 5
     minutes (up to 30 while a refresh runs). Data age is when the Worker's copy was fetched. Limits: 20 lookups per minute per IP.
3. **Mod features on the web,** one page at a time in the order Overview, Gear, Upgrades, Methods, Start with, HOTM. Done
   per page when it matches the mod's numbers for the same profile.

   **Status (2026-10-27): all six pages and the model built, not deployed.** Backend: the relay's `POST /web`
   (mod repo, `service/.../WebViews.java`) and the Worker's `GET /player` and `GET /texture/<hash>` (API repo). Site:
   `/player/` (look up a name), `/player/<name>/` Overview, `/gear/`, `/upgrades/`, `/methods/`, `/start/`, `/hotm/`;
   profile, method, price mode and God Potion in the query. Cloudflare Pages serves each from a static shell under
   `/player-page/` (`public/_redirects`, 200 rewrites; `src/middleware.ts` does the same in `astro dev`). Until the relay
   and Worker are deployed, the pages say "Player pages are not available yet".

   Verified: on the committed fixture (`core/src/test/resources/fixtures/debotes-zucchini.json`) with a live price
   bundle, a runner calling the engine the way the mod's `ClientData` does gives the same numbers as the pages (MF Gems:
   Mining Fortune 1,767 of ≥ 1,893.25, Mining Speed 8,000 of ≥ 8,352, Pristine 16.31, 12.06 Flawless Amber per hour,
   24.3m coins per hour, plan 12 steps +21.24% for 855.1m, 24 ranked upgrades; Coal: 3,899,885 per hour, plan first step
   Mineral Boots +14.83%, 36 ranked; all 14 methods' coins per hour). Pages checked in `astro dev` against `wrangler dev`
   and a fixture companion, at 360 px in both themes. Lighthouse: the Overview shell is in CI; not run locally.

   Exact limitations:
   - The pages use the mod's defaults: best owned gear (Gear can switch to worn), the method's usual zone and default
     efficiency, God Potion on unless turned off. There is no Type Stats (manual stat overrides), no held-tool or zone
     choice, and no "rank by stat points" view.
   - Cost option (2026-10-28): Overview and Upgrades have a Cost select next to Price, kept in the URL as `cost=`:
     instant-buy (default) or buy order (Bazaar items at the top buy order, "fills only when a seller accepts your
     order"; Auction House items stay at the lowest BIN). The Worker validates `cost`, passes it to the relay and keys
     its cache on it. The select shows only when the answer lists `costModes`; when a buy order was asked for but the
     answer says instant-buy (a Worker that predates the option), the page says so. Checked in `astro dev` with a mocked
     answer at 360 px and desktop, both themes.
   - Upgrade costs are the cash outlay. The mod subtracts the replaced item's sale value (Coflnet resale quotes); the web
     does not fetch those, so the plan's "net after selling" figures are absent.
   - The session tracker stays in the mod (it reads chat and the inventory live).
   - Results are cached 2 minutes per player, profile, page and options on the Worker; the profile copy is reused for 5
     minutes. Uncached pages share the checklist's limit of 20 per minute per IP.
   - Item icons cover the mod's icon table (the import script keeps those besides the guides' items); 19 items in no
     texture source show an empty slot. Upgrade rows show the item an upgrade uses (gem, part, shard, pet, powder) from
     the relay's `icon` / `otherIcons`; an older relay leaves the gear piece's icon.
   - HOTM compares with the community tree of the method's guide and shows the mod's HOTM planner (planned vs current
     tree, ability, rate before and after, respec gain, powder needed and missing) next to it. The API does not say which ability is selected or which Loadouts tree is
     active; each tree can be picked.
   - The 3D model: skin from Mojang's session server (through the relay, cached an hour; Steve when unreadable), loaded
     through the Worker's `/texture/` proxy. Armor is drawn on the skin's outer layer (slightly larger than the body,
     close to the game's armor): FurfSky Reborn's armor texture when the pack has one for the item (513 items, 308
     textures in `public/armor/`, imported by `scripts/import-armor.mjs` from the pack's Firmament armor model files),
     else player-head helmets with their head texture, dyed leather in its API colour, chainmail, iron, gold and
     diamond in a material colour. Variants the pack picks by lore (such as Adaptive's class) and its one tinted set use
     the set's base texture. The outer layer is thinner than real armor, and the left limbs mirror the right ones, as
     in the game. skinview3d and three.js (517 KB, about 130 KB compressed) load only when the model is
     shown: on screen and idle, or on "Show in 3D" with reduced motion; without WebGL a flat front view stays.
   - **3D player model in their gear.** The player pages show the looked-up player's skin as a rotatable 3D model
     (skinview3d, MIT) wearing their armor: dyed leather from the API colour, player-head helmets from their skull
     texture, then FurfSky Reborn armor textures by applying the pack's item-to-texture rules per piece. The relay
     returns the worn pieces' render data (item ID, dye colour, skull texture URL). Lazy-loaded, with a static fallback
     for no WebGL and for reduced motion. Done when a looked-up player shows their skin and worn armor. (Built; see the
     status above.)

## Foraging (2026-11-01)

Foraging guides, from the foraging community Discord: Foraging Progression (the upgrade path), Heart of the Forest, Fig,
Big Fig Trees (miroOP), Mangrove, Helix, Foraging Attributes and the FAQ.

- **Upgrades:** the mod's engine has no foraging data (no Sweep, no rate model), so Overview, Gear, Upgrades, Methods and
  Start with stay mining only and the player's Foraging tab shows the path. The upgrade path is `stages` in the guide data: an
  ordered to-do list checked by `POST /checklist`, not a ranked plan with prices.
- **What ticks off:** items, pets, accessories and attributes use the existing evaluator with no engine change. The `hotf`
  kind and every `manual` step show as "check this yourself".
- **Known limit:** the evaluator's attribute rarity table does not list the foraging attributes, so a maxed one shows as
  partly done until `ATTRIBUTE_RARITY` in the mod's `Checklist.java` gains them (rarities in `src/content/attributes.yaml`).
- **HotF trees:** 10 trees transcribed from Zimbrell222's pictures. Layout, IDs and maxima from NEU `hotflayout.json`. Token
  counts match the wiki (17 at HotF 8 with Center 5). Tiers 1 to 3 of the HotF 8 trees are not in the pictures and are
  derived from those tokens, the connected path and the whisper totals; the guide says so.
- **IDs:** checked against `api.hypixel.net/v2/resources/skyblock/items`, NEU `attribute_shards.json` and the mod's fixture.
- **Icons:** foraging items outside the mod's icon table show a fallback until `scripts/import-icons.mjs` is run.
- **Skill tabs:** see "Skill tabs (2026-11-01)" below.
- **Permission:** the mining guides' permission note does not cover these. Get the authors' permission before publishing.

## Skill tabs (2026-11-01)

Each skill has its own tab on the guide list, the home page and the player pages.

- **A skill is data.** `src/lib/skills.ts` lists the skills in tab order; each category in `src/lib/categories.ts` names
  its skill. A new skill is one entry in each, plus its categories in the guide schema. A player page for it is one more thing in `skills.ts` plus two lines in
  `public/_redirects`; the shell (`src/pages/player-page/[skill].astro`) and the dev rewrite follow from the data.
- **Guides:** the tabs are links to `#<skill>`, one small inline script switches them, and without JavaScript every skill
  stays on the page. Guide URLs did not change.
- **Player pages:** Mining keeps its URLs and six views. The links between tabs keep the profile and the mining options.
- **Foraging on the player page:** a skill the engine does not cover gets a static to-do list that the `SkillPage` island
  ticks off with `POST /checklist`, using the same code as a guide page (`src/lib/checklist.ts`). It never calls
  `GET /player`, so it says plainly that foraging has no stats or rate model. The limits are those under "Foraging".
- **Verified:** in `astro dev` against a local mock of the API, at 360 px and desktop, in both themes, including an
  unknown player, a server error and API settings off. The six mining views were checked against a mock with empty data,
  so the header and tabs are covered, not their numbers. Not checked with a live profile, and `public/_redirects` was not
  run on Cloudflare (the new lines match the existing pattern).

## Fishing (2026-11-01)

Ten guides from the Casters Fishing Community. Progression and setup: Fishing Progression (the upgrade path), Stats and
Formulas, Attributes, Magic Find, Parties and Loot Share. Ways to fish: Stridersurfer, Magma Fields, Worm, Squid and Trophy.

- **Same model as foraging:** an ordered checklist through `POST /checklist`, with no stats, rates or ranked upgrades. A
  fishing level or Trophy Fish count has no check in the evaluator, so those steps are `manual` or go by the item they unlock.
- **Corrected:** the source guides date from January 2024 to May 2026. Each guide lists what changed under "Updates since
  the guide", checked against the Hypixel SkyBlock Wiki changelogs up to 2026-10-29: the personal cap of 10, the Magma Lord
  Necklace, Night Squid becoming the Inkling, renamed attributes and Minister Update XP.
- **Not covered:** Lotus Atoll, Hotspot, Crimson Isle lava, treasure and event fishing. Casters has no guide for them yet.
- **Evaluator:** `ATTRIBUTE_RARITY` in the mod's `Checklist.java` needs the fishing attributes, or a maxed one shows as
  partly done. The change is in the mod's working tree and goes out with the relay redeploy.
- **Icons:** rods use the Minecraft fishing rod. Fishing pets and other items outside the mod's icon table show a fallback
  until `scripts/import-icons.mjs` is run.
- **Permission:** get the authors' permission before publishing. The worm and squid guides have no named author in the paste.

## Bestiary (2026-12-06)

A Bestiary skill tab: the community Bestiary guide (Brayan and editors, posted before the Foraging update) and a player
tab ranking every family the player has not maxed.

- **Second exception to "the engine stays in Java",** after the Magic Find planner: `src/lib/bestiary.ts` turns kills
  into tiers and ranks families on the site. It is table lookups over `src/data/bestiary.json`, not a stats model, and
  it needs no relay redeploy. Move it to `core/` if the mod ever shows Bestiary.
- **Data:** NEU's kill thresholds (359 families) and, for every family, wiki facts: level, health, spawn place and
  condition, and for sea creatures fishing level, weight and bait. Milestones are 10 family tiers (wiki Bestiary page).
- **No kill rates:** the wiki has spawn timings for 4 mobs, so there is no time per tier. "Least health" (kills left ×
  the weakest mob's health) is the damage the next tier takes. A time model needs measured kill rates per family.
- **Gates:** only the fishing level is checked. Slayer tiers, dungeon floors and Garden levels show as text, because the
  profile route does not give Garden levels and slayer tiers need their own rules.
- **Permission:** get Brayan's permission and the guide Discord's real name ("Bestiary guide Discord" is a placeholder).

## Less template, honest estimates (2026-12-07)

A player reviewing the site said it "looks completely AI made" (dead space, the same icon + card + pixel heading on every
block) and that some numbers read as more certain than they are.

- **Layout:** the home intro sits beside the lookup box; guide categories flow in CSS columns as plain headed lists; guide
  at-a-glance facts are one ruled block, not three cards; the contents list has no icons; the player Overview balances
  its two columns. The `.seam` divider is gone. Pixel font for `h1` only (see DESIGN.md).
- **Guide XP bar** is hidden until a check fills it.
- **Estimate labels:** `ESTIMATE` in `src/config.ts`, shown by `Estimate`/`Head estimate=` in `src/components/player/parts.tsx`
  on rates, coins/h and stat totals, linking to the mod's LIMITATIONS.md. Guide rates say "guide's figure"; Magic Find's
  value per MF point says "estimate: guessed kills/h" until the player sets their own.
- **Open:** LIMITATIONS.md has no Magic Find or Bestiary section, so those labels do not link anywhere yet.

## To do

- **Redeploy the relay** with the mod's `7842b64` (foraging attribute rarities) and the fishing attribute rarities, so maxed attributes stop showing
  as partly done. Blocked on SSH: the server only accepts the key on the owner's other PC, so add this PC's public key to
  `~/.ssh/authorized_keys` from there. Then follow "Updating the relay" in the mod's `deploy/relay/README.md` and check a
  maxed foraging attribute on the foraging upgrade path.

### Live player checks for foraging and fishing

Next up. Mining guides can tell a player what they are missing; foraging and fishing mostly cannot yet.

Gaps today:

- **Heart of the Forest:** `Checklist.java` has no `hotf` case, so every HotF perk in a guide falls through to "Not in the API;
  check it yourself."
- **Skill levels:** the guide schema only accepts `MINING` and `HOTM`, so a guide cannot require a Foraging or Fishing level as
  a checkable entry.
- **Manual entries:** a lot of foraging and fishing progress is still written as manual or perk-only entries.
  `foraging-progression` alone has 30 entries of the manual, `skill` or `hotf` kinds (count not split by kind).

Work:

1. Add a `hotf` check to the engine, modelled on the `hotm` one. Confirm first that the Hypixel API returns HotF perks; if it
   does not, those entries stay manual.
2. Add `FORAGING` and `FISHING` to the `skill` kind.
3. Go through the foraging and fishing guides and turn manual entries into real item, pet, attribute or skill requirements
   wherever the API can confirm them.
4. Make sure the Foraging and Fishing tabs on player pages show progress for each stage, so a player sees "you're at stage 3,
   these two things are next".

The engine change only reaches players after a relay redeploy, so it fits with the redeploy above. The site changes can ship
first, because unsupported entries show as manual until then.

### After that

- **"What should I do next" on the player page:** a single ranked list across all guides for that player.
- **Search across guides:** more useful as the guide count grows.
- **Staleness check:** flag guides not reviewed since a major patch, so accuracy passes are not a manual hunt.