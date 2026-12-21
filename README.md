# SkyProgression website

The website for [SkyProgression](https://github.com/tianiste/SkyProgression), a Hypixel SkyBlock progression
mod. It lives at [skyprogression.dev](https://skyprogression.dev).

It carries the Mining Cult community's mining guides (gear for a budget and a max setup, Heart of the Mountain
trees drawn from data, attributes, rates and how to mine) and the foraging community's guides (an ordered upgrade path, Heart of the Forest trees and a guide for each wood) and the Casters Fishing Community's guides (an ordered upgrade path and a guide for each way of fishing). Guides are stored as structured requirements, so player
lookup shows each guide as that player's to-do list (checked by the mod's engine through the SkyProgression API). See [docs/PLAN.md](docs/PLAN.md) for the roadmap and
[docs/DESIGN.md](docs/DESIGN.md) for the visual design. Every known limitation of the site, the API and the mod is listed in
[the mod repository's docs/LIMITATIONS.md](https://github.com/tianiste/SkyProgression/blob/main/docs/LIMITATIONS.md).

## Run it

You need Node.js 24 (see `.nvmrc`).

```sh
npm install
npm run dev       # http://localhost:4321
npm run build     # type check, then a static build in dist/
npm run preview   # serve dist/
npm test          # unit tests (Node's test runner): the Bestiary planner and its data
```

## Project layout

| Path | What it holds |
| --- | --- |
| `src/content/guides/*.md` | One guide per file: YAML front matter with the data, Markdown below it for the free text |
| `src/content/trees/*.yaml` | HOTM trees, perk ID to level |
| `src/content/hotf/*.yaml` | Heart of the Forest trees, perk ID to level |
| `src/content/attributes.yaml`, `src/content/stats.yaml` | The attribute and stat source references |
| `src/schema/guide.ts` | The guide data model (zod); also served as JSON Schema at `/schema/guide.json` |
| `src/data/` | Perk layout, item names, credited people |
| `src/lib/skills.ts`, `src/lib/categories.ts` | The skills, in tab order, and the guide categories under each |
| `src/lib/skill-pill.ts` | The sliding highlight behind the current skill tab (see docs/DESIGN.md, Skill tabs) |
| `src/pages/` | Routes: `/`, `/guides` (a tab per skill: `#mining`, `#foraging`, `#fishing`), `/guides/<guide>` (with its HOTM trees), `/player`, `/magic-find`, `/bestiary`, `/reference` (an index) and `/reference/*`, `/about`, and `/search.json` (what the header search can open) |
| `src/pages/player-page/` | Static shells for `/player/<name>/` (Mining: Overview, `gear/`, `upgrades/`, `methods/`, `start/`, `hotm/`) and `/player/<name>/foraging/` and `/player/<name>/fishing/` (the upgrade paths) |
| `src/magic-find/`, `src/components/magic-find/`, `src/components/islands/MagicFindPlanner.tsx` | The Magic Find planner at `/magic-find/` (see below) |
| `src/bestiary/`, `src/components/islands/BestiaryHunt.tsx` | The Bestiary guide at `/bestiary/` (see below) |
| `src/config.ts` | Site settings, including the Mining Cult Discord invite |

## Add a guide

1. Get the author's permission to publish it. Add the author to `src/data/people.ts` with any links they want shown.
2. Create `src/content/guides/<guide-id>.md`. The file name becomes the URL: `/guides/<guide-id>`. Copy an existing
   guide such as `dwarven-metals.md` as a starting point.
3. Fill in the front matter:
   - `title`, `category` (`gemstones`, `dwarven-metals`, `ores`, `blocks`, `foraging`, `fishing-basics`, `fishing-methods` or `other`), a one-sentence `summary`, and
     `method` with the mod's method names when the mod covers the method.
   - `authors` and `contributors` by their key in `people.ts`, `source`, and `updated` (the date you checked it).
   - `where`, `blocks`, `rates` and `ratesMeasured` for the summary at the top of the page.
   - `hotm`: one entry per preset with the HOTM tier, tokens, Core of the Mountain level and powder. Set `tree` to a
     file in `src/content/trees/` once the tree is drawn.
   - `hotf`: Heart of the Forest tree IDs from `src/content/hotf/`, for foraging guides.
   - `stages`: optional ordered upgrade stages (`id`, `title`, `summary`). A requirement with `stage: <id>` shows in order under that stage instead of under Gear.
   - `requirements`: the gear and progress list (see below).
4. Write the free text (how to mine, routes, tips) as Markdown below the front matter, using `##` headings. Each `##`
   heading appears in the page's table of contents.
5. Run `npm run build`. The schema check names the exact field if something is wrong.

### Requirements

Every requirement has an `id` (unique in the guide), a `group` (`drill`, `axe`, `rod`, `tools`, `armor`, `equipment`, `pet`,
`accessories`, `consumables`, `progress`, `attributes`, `hotm` or `other`) and a `kind`. Add `tier: budget` or
`tier: max` when it belongs to one setup only; leave it out when it applies to both. `priority`, `note` and
`prerequisites` are optional.

| Kind | Fields | Example |
| --- | --- | --- |
| `item` | `item` (Hypixel item ID), `count`, `modifiers` | `{ kind: item, item: DIVAN_DRILL, modifiers: [{ kind: recomb }] }` |
| `pet` | `pet: { type, minTier, level, item }` | `{ kind: pet, pet: { type: SCATHA, minTier: RARE, level: 100 } }` |
| `hotm` | `perk` (perk ID), `level` (number or `max`) | `{ kind: hotm, perk: strong_arm, level: max }` |
| `hotf` | `perk` (perk ID from `src/data/hotf.ts`), `level` (number or `max`). The engine has no HotF check yet, so it shows as "check this yourself". | `{ kind: hotf, perk: sweep, level: max }` |
| `powder` | `powder` (`mithril`, `gemstone`, `glacite`), `amount` | `{ kind: powder, powder: glacite, amount: 10000000 }` |
| `attribute` | `attribute` (ID from `attributes.yaml`), `level` | `{ kind: attribute, attribute: rotten_pickaxe }` |
| `essence` | `essence` (shop), `perk`, `level` | `{ kind: essence, essence: GOLD, perk: eager_miner, level: 10 }` |
| `accessory` | `item`, `modifiers` | `{ kind: accessory, item: POWER_RELIC }` |
| `collection` | `collection`, `level` | `{ kind: collection, collection: TUNGSTEN, level: 9 }` |
| `skill` | `skill` (`MINING` or `HOTM`), `level` | `{ kind: skill, skill: MINING, level: 60 }` |
| `consumable` | `item`, `count` | `{ kind: consumable, item: DWARVEN_OS_ORE_OATS, count: 5 }` |
| `manual` | `label` | Anything the API cannot check, such as an Abiphone contact |
| `any_of` | `label`, `options` (two or more requirements) | One of several items completes it |

Item modifiers: `recomb`, `reforge` (`id`, optional `stone`), `gem` (`gem`, `quality`, `count`), `enchant` (`id`,
`level`), `drill_part` (`slot`, `item`), `applied` (`item`, `count`, for coatings, books and scrolls) and `note`.

Use the IDs the Hypixel API uses. If an item has no display name yet, add it to `src/data/items.ts`. Each guide's
requirements are also published as JSON at `/guides/<guide-id>.json`.

### Add a skill

1. Add the skill to `src/lib/skills.ts`, with the item ID for its icon and a one-sentence `blurb`.
2. Add its categories to `src/lib/categories.ts` with `skill: <id>`, and to `category` in `src/schema/guide.ts`. The guide
   list and the home page pick up the new tab.
3. For a player page, give the skill `page: <id>` and a `path` naming the guide with `stages` to check, and add
   `/player/:name/<id>/` and the redirect without the slash to `public/_redirects`, as for `foraging`. Say in `path.note`
   what the page can't show.

### Add a HOTM tree

Create `src/content/trees/<tree-id>.yaml` with `status: published`, the `author`, `hotm`, the selected `ability` and
`perks` (perk ID to `max` or a level; `1` means unlocked only to reach other perks). Perk IDs and positions are in
`src/data/perks.ts`. Reference it from a guide's `hotm` preset with `tree: <tree-id>`.

## Magic Find planner

`/magic-find/` ranks Magic Find upgrades after the 0.27.3 rework by coins per point gained, slot-aware (one helmet, one
pet item), with payback time per upgrade for a picked mob. It is the planner from
[Luckledger](https://github.com/tianiste/mf-progression): the logic in `src/magic-find/` is copied from there
(`sources.ts`, `mobs.ts`, `price-spec.ts`, `planner.ts`, `payback.ts`, `progress.ts`, `gear.ts`, `nbt.ts`; `profile.ts`
keeps its member reader) and only the UI, the API calls and number formatting (`src/lib/player.ts`) are the site's own. Change values there first and copy them over; that repository's
`docs/MECHANICS.md` has the sources and dates.

- Prices: the SkyProgression API's `/magic-find/prices` (its `src/magic-find-ids.json` must list every id in
  `price-spec.ts` and the drops in `mobs.ts`), with Hypixel's Bazaar read directly for any Bazaar id it lacks.
- Profile: optional, by Minecraft name through the API's `/magic-find/profile` (the server's key, so visitors type
  none); the page reads stats, gear (every inventory, backpacks included), Bestiary and pets from it. Settings are
  saved in `localStorage` under `mf-planner`.
- Icons: `src/magic-find/icon-map.json` names an item per source; the site's own icon wins, then
  `src/magic-find/icons.json` (files in `public/magic-find/icons/`). The page resolves them at build time.

## Bestiary

The Bestiary tab (`/player/<name>/bestiary/`) reads kill counts from the API's `/magic-find/profile` and ranks the
families a player has not maxed by kills to the next tier, or by the health those kills add up to. The engine is
`src/lib/bestiary.ts`; its data is `src/data/bestiary.json` (NEU's kill table plus wiki mob facts, see
THIRD_PARTY_NOTICES.md). Sea creatures above the player's fishing level are hidden. Tips come from the Bestiary guide:
`src/pages/player-page/bestiary.astro` matches its `- **Mob** - tip` lines to families by name, with `ALIASES` for
renamed mobs. To refresh the data:

```sh
node scripts/bestiary/fetch-wiki.mjs <raw folder>
node scripts/import-bestiary.mjs <NEU-REPO constants/bestiary.json> <NEU commit> <raw folder>
```

### Next-hunt planner

`/bestiary/` (in the top navigation) tells the player which family to hunt next and to which tier. It reads the same
`src/data/bestiary.json` through `ISLANDS` in `src/lib/bestiary.ts`. The plan and the filters are `src/bestiary/hunt.ts`
(pure functions, tested by `npm test`):

- A hunt takes every tier that costs at most 10 minutes on its own, up to about 40 minutes in all, and always at
  least the next tier.
- Goals: Fastest (most tiers per minute, with 3 minutes of travel per hunt), Magic Find (the family the player farms
  first) and One island (the place with the most tiers in its hunts first). A tapped family goes first.
- Filters, in this order: activity (one row of buttons), island or place, status (Unfinished, Almost there = the next
  tier under 5 minutes, Maxed) and a name search. They limit the next hunt, the queue and the grid together; options
  that would leave nothing are greyed out, and the active ones show as chips. The grid sorts by time to the next tier,
  tiers left or name.
- `src/bestiary/families.ts` maps each NEU island id to an activity in one table (critters are always Hunting;
  Lotus Atoll is Other until it is clear where it belongs).
- Kills: the profile's `bestiary.kills`, as on the player tab; without a profile every family starts at 0, and
  "Reached tier" marks count where they are higher.
- Kills per hour are not measured (the player tab shows no times for that reason). The planner needs a rate, so
  `families.ts` estimates one from the family's last tier (about 60 hours to max, faster for the Private Island,
  Farming Islands and critters), with hand estimates for some families and the Magic Find mobs' own guesses. The page
  labels them as estimates until the player sets their own.
- Bestiary Magic Find is shown as +3 a tier (`BESTIARY_MF_PER_TIER`), which has not been checked since the 0.27.3
  Magic Find rework; the page says so.
- Icons: a family with a fitting site icon (`ICON` in `families.ts`) shows it, others their initial. Settings and
  filters are saved in `localStorage` under `bestiary-hunt`.


## Deploy

The site is static and hosted on Cloudflare Pages: build command `npm run build`, output directory `dist`.
`public/_redirects` holds the redirects. CI builds every push and runs Lighthouse on a guide page. Preview builds of a
branch use `npx wrangler preview --config wrangler.preview.jsonc`; production (`npx wrangler deploy`) reads
`wrangler.jsonc`. Both set `not_found_handling`, without which a missing page is an empty response instead of the 404 page.
The player API only answers `skyprogression.dev` and `localhost:4321`, so lookups fail on preview URLs.

## Icons

Item and HOTM textures come from the [FurfSky Reborn](https://furfsky.net) resource pack, used with the FurfSky Reborn
team's permission. Items FurfSky does not retexture use the official Hypixel SkyBlock Resource Pack (Hypixel API
`/v2/resources/packs`) or the item's head skin from the Hypixel API, under Hypixel's license; pets use their head
skins from SkyCrypt's pet table. Heads are drawn as small 3D cubes, as SkyCrypt does. Plain blocks
and materials use Minecraft's own textures from the official client. Icons are keyed by Hypixel IDs in `src/data/icon-map.json` and `src/data/icons.generated.json`, so
guide data never names an icon. To add or change icons, edit `icon-map.json` (or add items to a guide), download the
pack from [Modrinth](https://modrinth.com/resourcepack/furfsky-reborn) and the Hypixel pack from the URL that
`https://api.hypixel.net/v2/resources/packs` lists, unzip both outside the repo together with the official Minecraft client jar (from Mojang's launcher metadata), and run:

```sh
node scripts/import-icons.mjs <unzipped FurfSky pack> <unzipped Hypixel pack> <unzipped Minecraft client jar> <mod>/src/main/resources/skyprogression-item-icons.json
```

The script copies only the textures the site uses into `public/icons/` and lists the IDs that fall back to the site's
own icons. The last argument is the mod's icon table: the player pages show any item from it (gear, pets, shards,
essences) from API answers, so those textures are kept too, with NEU's heads for pets, shards and essences and
Minecraft's own textures (dyed leather tinted) for plain items.

The weekly accessory-list workflow does this on its own when a new accessory has no icon:
`scripts/fetch-icon-sources.mjs` downloads the same FurfSky Reborn and Minecraft versions the `sources` in
`icons.generated.json` name, the newest Hypixel pack and the mod's table (checksums verified), then it runs the import.
`node scripts/check-accessory-icons.mjs` lists accessories still without an icon.

## License

The [MIT License](LICENSE) covers the code and the project's own content (logo, stat symbols, fallback icons). It does
not cover the textures in `public/icons/`, which belong to the FurfSky Reborn team, Hypixel Inc. and Mojang Studios, or the guide text,
which belongs to its authors and is published with their permission. Pixelify Sans is under the SIL Open Font License
(`public/fonts/OFL.txt`). See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Not affiliated with Hypixel or Mojang.
