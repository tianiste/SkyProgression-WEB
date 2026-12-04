# SkyBlock armor dataset

Curated Hypixel SkyBlock data for the armor compare page: every armor set, the armor enchantments, armor reforges,
armor upgrades, and cited per-use advice. Built on 2026-12-04 by `scripts/import-skyblock.mjs`; do not edit the JSON
by hand (except through `scripts/skyblock/use-cases.curated.json`, see below).

| File | Contents | Count |
| --- | --- | --- |
| `armor-sets.json` | `sets`: every multi-piece armor set; `singlePieces`: helmets, hats and other pieces outside any set | 178 sets (704 set pieces, 699 distinct items), 138 single pieces, 837 armor items in total |
| `enchants.json` | Armor enchantments: slots, max level, enchanting-table max, conflicts, per-level effect, where each level comes from, Bazaar levels | 41 (9 ultimate) |
| `reforges.json` | Armor reforges: basic (Blacksmith) and stone, stats per rarity, stone item, apply cost, ability text | 35 (9 basic, 26 stone) |
| `upgrades.json` | Recombobulator, Hot/Fuming Potato Books, Art of Peace, Master Stars, essence-star rules, gemstone stats and slot types | 9 items + rules |
| `use-cases.json` | Paraphrased, cited advice per use (dungeons by class, combat, fishing, farming, foraging, mining) as `recommendations` (with linked set, enchantment, reforge and item ids) and the same as a flat `steps` list per use, plus per-set notes | 6 uses, 16 set notes |

Every file starts with `meta` (generation date, the Hypixel items `lastUpdated` date, the NEU commit, source URLs and
licenses).

## Sources and licenses

In order of trust:

1. **Hypixel API resources** (official, no key): `https://api.hypixel.net/v2/resources/skyblock/items` (lastUpdated
   2026-12-02) and `https://api.hypixel.net/v2/skyblock/bazaar`. Source of every piece's id, name, slot, rarity, base
   stats, requirements, essence star costs (`upgrade_costs`), dungeonize cost, Kuudra prestige cost, gem slots and
   unlock costs, and of the museum's armor-set grouping (`museum_data.armor_set_donation_xp`) and category.
2. **NotEnoughUpdates-REPO**, MIT License, Copyright (c) 2020 Moulberry, commit
   `034bfc5dca192a75d1a7d7d14d42173468343f77` (<https://github.com/NotEnoughUpdates/NotEnoughUpdates-REPO>).
   Used for the in-game tooltip text of set bonuses (`items/*.json` lore), enchanted-book tooltips (effects, sources,
   requirements), `constants/enchants.json` (slots, conflicts, table levels), `constants/reforges.json` and
   `constants/reforgestones.json`, `constants/gemstones.json`, recipes, and as a cross-check of star costs
   (`constants/essencecosts.json`: all 374 overlapping pieces agree with Hypixel).
3. **Official Hypixel SkyBlock Wiki** (<https://hypixelskyblock.minecraft.wiki>), content under CC BY-NC-SA 3.0. Read
   through its `api.php`, one request at a time, and cached. Used for set grouping (infobox item ids), obtaining
   methods (Obtaining section headings), museum category and page categories, and the advice in `use-cases.json`.
   Only facts and short paraphrases are stored, each with a page link, revision id and access date; no prose is
   copied. Sources are only these three: no other wiki, no SkyCompass.

## Field notes

- **Names**: `name` is the official set name; `short` is the display name ("Necron's Armor" -> "Necron", "Armor of
  Divan" -> "Divan", "Perfect Armor - Tier IX" -> "Perfect 9"). Short names are unique; the importer fails otherwise.
- **Stats** use Hypixel's keys (`HEALTH`, `CRITICAL_DAMAGE`, `WALK_SPEED`, ...); NEU's reforge keys are mapped to them.
- **`fullSetStats`** sums one piece per slot. Sets with an alternative piece (Monster Raider accepts Spider's or
  Tarantula Boots) carry `extraPieces: true`; the first piece per slot is summed.
- **`bonuses`** hold the tooltip text (`kind`: Full Set Bonus, Tiered Bonus, Piece Bonus, 2-Piece Set Bonus, Extra
  Bonus, Ability), the piece count when the tooltip shows one, and `statMentions`: signed numbers next to a stat name
  in that text. They are mentions, not effects: the text says whether they are per star, per stack, per nearby
  player and so on. Values the tooltip shows as `+0` (progress counters) are dropped.
- **`stars`** per piece: `{essence, amounts, extra}` where every star costs one essence type (`extra` maps the star
  number to its additional items or coins), else `{steps}` with the raw costs. Kuudra and some fishing sets go to 10
  stars; Infernal Kuudra armor to 15.
- **Costs** are strings: `coins:N`, `essence:TYPE:N`, or `ITEM_ID:N`.
- **`uses`** come only from sources: Hypixel museum category, dungeon-item flag and requirement types (slayer,
  dungeon, Kuudra, trophy fishing, HOTM, garden), the wiki's museum category and page categories. `usesFrom` says
  which; `variant-of` means the use was copied from the base set (Kuudra tiers). `statFocus` is separate and derived
  from the set's stats only.
- **`grouping`** says how a set was formed: `hypixel-museum`, `wiki-infobox`, `split-by-tier` (a museum or wiki group
  that held several tiers, such as Fervor and Hot Fervor, split by item id) or `id-pattern` (same id stem, no
  museum or wiki grouping). `aliases` lists merged duplicate keys (the museum files Blaze Armor under `BLAZE` and
  `CRIMSON_HUNTER`). `variantOf` links Kuudra tiers and starred dungeon copies to their base set.
- **`obtain`** per piece: NEU recipes (`craft` with inputs, `forge` with inputs and seconds, `npc`, `trade`);
  `wikiObtaining` per set: the wiki's Obtaining section headings (Crafting, Drops, Forging, ...). Drop sources and
  chances are not included.
- **`noTexture` / `noIcon`** mark pieces without a FurfSky armor texture in `public/armor/map.json` or an item icon in
  `src/data/icons.generated.json`.
- Names: Hypixel gives some distinct sets the same name; those carry their id in parentheses (`Salmon Armor (SALMON)`,
  `Armor of the Rising Sun (GENERALS_ARMOR_OF_THE_RESISTANCE)`). `STARRED_*` sets are named "(starred variant)".

## Coverage gaps and ambiguities

- **No use recorded (32 sets)**: vanilla sets (Leather, Chainmail, Iron, Golden, Diamond), Perfect Armor tiers I-XI,
  Armor of Magma, both Armor of the Rising Sun sets, Armor of the Stars, Ember, Ember Ash, Fallen Star, Ghast, Great
  Spook, Minos Hunter, Salmon (`SALMON`), Sea Walker, Titan's, Vanguard, Water Hydra, Wyld. No source gives a category;
  `statFocus` may still hint at one.
- **No wiki set page found (4)**: Fallen Star, Minos Hunter, Sea Walker, Water Hydra. Seven more link to the wiki only
  through NEU's per-item link (`sources.wikiFrom: "neu-item-link"`, no revision).
- **No 3D armor texture for any piece (34 sets)**: Armor of the Rising Sun (`GENERALS_ARMOR_OF_THE_RESISTANCE`), Armor of
  the Stars, Backwater, Burning/Fiery/Hot/Infernal Hollow and Hollow, Chainmail, Challenger's, Crypt Witherlord,
  Diamond, Eleanor's, Ember Ash, Fairy, Fallen Star, Ghast, Golden, Helianthus, Helix, Iron, Leather, Minos Hunter,
  Mythos, Park, Rekindled Ember, Salmon (`SALMON`), Sea Walker, Seymour's Special, Sponge, Thermodynamic, Titan's,
  Vanguard, Water Hydra. 71 more sets lack a texture for some pieces (often dyed leather). Every set piece has an item
  icon; 5 single pieces do not.
- **Not in NEU (29 set pieces)**: no tooltip, so no bonus text or recipe for them. 47 sets have no bonus at all.
- **Hypixel slot oddities kept as given**: e.g. Fallen Star Boots are filed as a chestplate.
- **Enchantments**: Forest Pledge (recommended for foraging armor by the wiki) is not in NEU at this commit, so it is
  missing. Aqua Affinity, Depth Strider, Frost Walker and Great Spook books list no sources.
- **Reforges**: only what NEU's tables list for armor; reforges added to the game after this commit are missing.
- **Use cases**: no cited advice for slayer (the wiki's slayer guide is a stub and the armor guide's slayer section is
  marked outdated), for Kuudra/Crimson Isle upgrade order, or for mining reforges and enchantments. Tutorial pages are
  community-written and dated by their last edit (`edited`).
- **Not covered at all**: attributes and the shard system, dyes, skins, runes, drop chances, prices (use the Bazaar or
  the site's price helpers at runtime).

## Regenerating

```sh
node scripts/skyblock/fetch-raw.mjs <raw folder>      # Hypixel resources, NEU at the pinned commit, cached wiki pages
node scripts/import-skyblock.mjs <raw folder>         # rebuilds the five JSON files and prints counts
```

The raw folder is not committed (the maintainers keep it outside the repository). The fetch script waits 1.5 s between
wiki requests and skips pages already cached; delete a cached page to refetch it. The importer fails if
`use-cases.curated.json` names a set, enchantment, reforge, item or wiki page that the data does not contain. After a
rebuild, update the counts and gap lists above from the importer's output.
