# Design

The site is a reading tool for SkyBlock miners on desktop and phone, and later a player's progress page. It takes its
identity from the mod's pixel-art logo: a diamond pickaxe over Minecraft's XP bar, on a slate tile.

## Palette

| Token | Dark | Light | Use |
| --- | --- | --- | --- |
| Slate tile (`--bg`) | `#1C1E26` | `#EEF1F5` | Page background, with a faint 16 px grid like the banner and two soft radial glows (diamond and XP green) at the top |
| Tile edge (`--line`) | `#3A3E4C` | `#C5CBD6` | Rules, borders |
| Diamond (`--accent`) | `#4FE3EC` | `#0B6F78` | Links, focus, maxed HOTM perks, budget tag |
| XP green (`--xp`) | `#8EF04A` | `#2F7A16` | Progress, current page, bridging perks |
| Ore gold (`--gold`) | `#FFC766` | `#8A5A00` | Max tier tag, abilities |
| Text (`--text`) | `#E6E8EF` | `#1C1E26` | Body text |

Dark is the default. Light follows the system setting, and the header button overrides either way.

## Type

- System UI font for all reading text; numbers use tabular figures.
- Pixelify Sans (self-hosted, one weight) only for page titles (`h1`), echoing the logo's pixel lettering. Section and
  panel headings, tabs and big numbers use the system font: pixel lettering on every block read as templated.
- Scale: major third from 17 px (14, 17, 21, 26, 33, 40). Page and section headings step down one size on phones.
- The footer is four short lines: guide credit, texture credit, non-affiliation and links. Full credits are on
  /about#credits.

## Layout

One column, max 72 rem, left aligned. Guide pages add a sticky "On this page" list from 1000 px up.

```
Home                                  Guide
+--------------------------------+    +--------------------------+--------+
| logo   Guides  Ref  About    ◐ |    | Guides / Gemstones       | On this|
+--------------------------------+    | Title (pixel)            | page   |
| [mark] Guides and lookup ...   |    | summary, byline          |  ...   |
| [ Player name ][Look up]       |    | [XP bar] [name][Check]   |        |
| Guides                         |    | Where / Key blocks / Rate|        |
|  ■ Gemstones  ■ Metals  ■ Ores |    | Gear          | HOTM     |        |
|  links ...                     |    |  □ item, chips| powder   |        |
| The mod: Modrinth, GitHub      |    |  budget | max | tree     |        |
+--------------------------------+    | Attributes, how to mine  |        |
                                      +--------------------------+--------+
```

The HOTM column sits beside the gear from 1100 px up and above it below that. Below 1000 px the sticky contents list
becomes a collapsed "On this page" menu under the XP bar, and each gear group can be collapsed. Below 640 px tables turn into stacked
rows, the gear columns stack, and below 720 px the navigation folds into a
Menu button (a `<details>`, no script) with the download button reduced to its arrow.

## Navigation

The header holds Guides, a Tools menu (`src/lib/tools.ts`: also in the home page menu) and Reference; About and player
lookup are in the footer and the phone menu. On the right are the last player looked up (kept in this browser,
`src/lib/me.ts`, which also fills every name box) and one search over players, guides, reference entries, mobs and armor
sets, opened with `/` or Ctrl+K. Guide contents mark the current section, and below 1000 px stick to the top.

From 720 px up the header sticks to the top as frosted glass (translucent background, 14 px blur). `--header-h` in
`global.css` (4 rem; 0 below 720 px, where the header scrolls away) is the one number everything else offsets by:
`html { scroll-padding-top }` for anchor jumps and focus, the sticky contents list, the phone contents bar and the Magic
Find sidebar. A new sticky element or anchor target must use it, or it will hide under the header.

## Home menu

Above the home heading sits a small status mark: the logo's XP bar as five pixel segments (three lit XP green, filled in one by one on load) and a plain label, "Hypixel SkyBlock · live profile checks". It is square-cornered on purpose, so it reads as part of the pixel art and not as a generic rounded badge.

Beside the intro and player lookup, every page of the site is an item in a chest menu: a frosted panel of icon tiles,
four across, each with its name under it. Hover or keyboard focus opens an item tooltip with one line about the page;
below 480 px the tooltips are off and a tap opens the page.

## Skill tabs

The top level of the guide list and the player pages: one tab per skill, an item icon and the name in bold, at least
44 px tall, in a pill-shaped track (a rounded block of two rows on phones). The current tab is marked by one highlight
(a raised surface with an XP-green underline) that slides to the tab you pick, over about 0.46 s. The tabs also carry
`aria-current`. They are larger than the text tabs for the pages inside a skill, so the two levels read as parent and
child. Each is a real link, so a skill can be shared and works without a script.

`src/lib/skill-pill.ts` (loaded from the base layout) adds the highlight as a `.skill-pill` element in the nav, sized
and placed from the current tab, and follows `aria-current`. Without it the current tab styles itself. It stores the
last position in `sessionStorage`, so on the player pages, where a tab is a page load, the highlight starts at the old
tab and slides to the new one.

## Shape and motion

Borrowed from Apple's interface language, kept small. Every rule is in the "Shape and motion" blocks at the end of
`src/styles/global.css`.

- **Corners are continuous.** `corner-shape: squircle` (where supported; other browsers get plain rounded corners) on
  everything with a radius, so edges curve into the sides instead of meeting them. `--radius` is 10 px, `--pill`
  fully round (tags, tabs, the hero eyebrow). Icon plates round in proportion (27 %, 24 % for `.slot.lg`) like app icons.
  Real circles (status dots, ability glyphs) stay circles. Pixel art itself (HOTM tiles, item textures) is not rounded.
- **One glass material.** Plates, pills, the header, the skill track and the home menu share it: a translucent
  `--surface`, a 1 px `--elev-border` hairline and a 1 px top highlight (`--elev-highlight`). Shadows (`--shadow-sm`,
  `--shadow-md`) only lift what floats: the header, menus, the home chest and the active tab.
- **Item icons sit on a soft plate** (`.slot`): the glass material, not a sunken bevel, so an empty or still-loading
  slot is visible. `.slot.lg` is the larger framed plate in guide headers.
- **Motion is short and springy.** `--ease-out` (a decelerating curve) for movement, `--ease-spring` (slight
  overshoot) for press and hover. Controls sink to 97 % when pressed; guide icons and home tiles lift on hover; the
  Tools menu pops open; `<details>` panels slide open where `interpolate-size` is supported; content eases up once per
  page load; pages cross-fade (cross-document view transitions, with the header held in place).
- **Reduced motion turns it all off.** The `prefers-reduced-motion` rule in `global.css` removes every transition and
  animation, so new motion needs no extra handling, but must never carry information alone.

## Principles

- **The to-do list is the point.** Every requirement starts with an empty square. Player lookup fills them in and
  shows the guide's XP bar (hidden until then); nothing else on the page competes with that.
- **Lookup states differ by shape, not only colour.** Done: XP-green square with a tick. Partly done: square half
  filled with gold, and the item's missing upgrade chips get a dashed gold outline. Missing: empty square with a strong
  border. Unknown (API data absent): dashed square with a question mark, never counted as missing. Check yourself:
  dotted diamond-blue square. Every row also gets a status line that starts with the state in words, then what is still
  needed and where the counted copy is stored. Gear groups, tiers, HOTM and attributes show "N of M done" with a thin
  XP bar.
- **Rates show what they are worth.** A guide rate with items gets a gold "≈ coins" line under it and one "Sell at"
  select (instant-sell, sell offer, NPC). A price that is missing says so; it is never 0.
- **After a check, say what is next.** A "Do next" list (budget setup first, optional items left out) links to the
  rows, "Hide what is done" folds them away, and each HOTM tile gets a badge: a tick at the tree's level, else the
  player's level. The page checks the remembered name by itself until "Clear" is pressed.
- **The HOTM tree is the one bold element.** Perks are pixel tiles; state is shown by colour and shape (diamond for
  maxed, small square for bridging, ring for abilities, dashed outline for not taken), with a text list as well.
  Tapping a perk opens a popover; no script is needed.
- **Quiet everywhere else.** Sentence case, hairline rules, and one decoration: item icons sit on soft glass plates
  (`.slot`, see Shape and motion). Table column heads are small uppercase labels, the one exception to sentence case. No divider under page headers, no glyph beside every heading or contents link. Panels only where
  they group something you act on (the player lookup, the phone contents menu, player-page cards); the guide index and a
  guide's at-a-glance facts are plain headed lists split by rules. Guide categories flow in CSS columns so short ones
  stack under long ones instead of leaving gaps.
- **Use the width.** The home intro sits beside the lookup box; player-page columns are balanced (stats and the
  method chart on the left, model, rate, next upgrade and gear on the right). Empty progress bars stay hidden until a
  check fills them.
- **Say what is estimated.** Rates, coins/h and stat totals carry a small dashed "estimate" label linking to the mod
  repository's docs/LIMITATIONS.md (`ESTIMATE` in `src/config.ts`): no rate model has been checked against a measured
  mining session, and stat totals were checked against one profile. Guide rates say "guide's figure".
- **Fast and accessible.** Static HTML, one font file, JavaScript only for the theme button, the skill tabs and their sliding highlight, the guide filter and the
  player lookup island (loaded when the browser is idle; it fetches the guide's requirements only on lookup).
  Visible focus, AA contrast in both themes, no information only on hover.
- **The armor sets page uses shadcn/ui.** `/gear/` is the one React island (`src/components/gear-ui`: shadcn's Radix
  card, toggle, toggle group, badge, tabs, table, tooltip, input and button). React loads only on that page;
  `@astrojs/react` takes `gear-ui/**` and Preact the rest. Preact's compat layer was tried first and dropped because
  Radix's tooltip never opened on it. Tailwind lives in `src/styles/gear-ui.css`, imported only by that page, with no
  preflight and utilities generated only from `gear-ui`, so the rest of the site is untouched. shadcn's colour
  variables map to the site tokens under `.gr-ui`, so both themes and the theme button still apply. Set names are the
  short ones (`short` in the data); the official name is in a tooltip and in search.
  Numbered tiers of one set (Perfect 1 to 13) share one tile with a tier picker; the toggle picks the tier shown, so
  tiers can still be compared, and search ("perfect 12") narrows the picker.
  UX checks applied there: 8 px between toggles, best values marked with ▲ as well as colour, a "Show all" way out
  of an empty search, and no transitions under reduced motion.
  Comparing opens from a floating "Compare (n)" bar (2 to 4 sets; it rests above the footer) in a dialog, full
  screen on phones; `compare=1` in the URL keeps it open in shared links. Rows read like the wiki's stat lines:
  Hypixel's symbol and colour per stat (`STAT_ICON` in `src/gear/stats.ts`, from the wiki's Module:Stat/Data). Header:
  "N/4 sets", Full set / piece tabs (each piece's own stats, "—" where a set has no such piece), a Deltas toggle.
  Columns: icon, short name, uses, Baseline / Set baseline, rarity, ×; an "Add armor set" slot returns to the picker.
  Highest value per row ▲ in green, delta chips (green +, red −) against the baseline, set bonus as one small card per
  ability, then gem slots, stars, how to get, sources; footer legend, "base stats" note and Swap columns.
  The symbols come from a 11 KB Noto subset (`public/fonts/stat-symbols-*.woff`) loaded only for those glyphs.
  Payload: the island's props are only a packed index (names, uses, icons, piece names for search, and the cited
  advice), as tab-separated rows in one string; stats, set bonuses and the other compared facts are `/gear/sets.json`
  (`src/pages/gear/sets.json.ts`), fetched once a set is picked, with "Loading stats…" and a retry in the dialog.
  The grid's tiles use one `.gr-tile` class (the outline toggle's utilities, applied in `gear-ui.css`). See
  `src/gear/split.ts`.
- **Icons carry meaning, text stays.** Item icons (FurfSky Reborn first, then Hypixel's own art, Minecraft blocks, then our pixel glyphs) sit
  next to their names, at whole-number scales. Stat symbols use the Hypixel stat colours. Bestiary mobs show the head of
  Hypixel's Bestiary menu (its face, pixel art) in a slot, from one sprite sheet; a mob with no head gets the empty slot.
