---
title: Fairy Grotto
method: [GROTTO]
category: gemstones
summary: Jasper in Fairy Grottos of the Crystal Hollows, with nearby gemstone veins added to the route. Block data from the wiki, setup and HOTM data from SkyProgression.
authors:
  - { id: skyprogression, role: Data page }
contributors:
  - { id: hypixel-wiki, role: Block data }
source: { name: SkyProgression data and the official Hypixel SkyBlock Wiki }
updated: 2026-12-08
where: A Fairy Grotto in the Jungle of the Crystal Hollows, found or bought. Mansion and Palace layouts have the most Jasper; grottos inside the Magma Fields yield more.
blocks:
  - "Jasper: Breaking Power 9, strength 4,000 (wiki)"
  - "Breaking Power 7 gemstones (Amber, Jade, Sapphire, Amethyst): strength 3,000, mined around the grotto as filler"
  - "Jasper 4 ticks: above 26,667 Mining Speed (wiki strength)"
rates:
  - { label: Mansion, value: up to 12 Flawless Jasper and 3.1 other Flawless per hour, live: { items: [{ id: FLAWLESS_JASPER_GEM, qty: 12 }, { id: [FLAWLESS_AMBER_GEM, FLAWLESS_SAPPHIRE_GEM, FLAWLESS_JADE_GEM, FLAWLESS_AMETHYST_GEM], qty: 3.1 }] } }
  - { label: Palace, value: up to 11 Flawless Jasper and 4.6 other Flawless per hour, live: { items: [{ id: FLAWLESS_JASPER_GEM, qty: 11 }, { id: [FLAWLESS_AMBER_GEM, FLAWLESS_SAPPHIRE_GEM, FLAWLESS_JADE_GEM, FLAWLESS_AMETHYST_GEM], qty: 4.6 }] } }
  - { label: Fully in the Magma Fields, value: about ×1.15 }
ratesMeasured: Player-calculated figures at about 65% efficiency, low lag and a grotto outside the Magma Fields; not measured by SkyProgression. Coins count the other gems as the cheapest of Amber, Sapphire, Jade and Amethyst. Ping up to about 220 ms, TPS, griefed veins, layout and prices all move the rate.
hotm:
  - label: HOTM tree (shared with Magma Fields Gemstones)
    hotm: 10
    tokens: 23
    cotm: 7
    tree: mf-gems-msb
    powder: { mithril: 4050000, gemstone: 15800000, glacite: 4800000 }
    note: About 3.9M, 14.4M and 4.8M for the perks, plus 150k and 1.4M for Core of the Mountain 7. Mole and Efficient Miner make routes easier.
requirements:
  - id: armor-max
    tier: max
    group: armor
    kind: item
    item: DIVAN_CHESTPLATE
    label: 4/4 Armor of Divan
    modifiers:
      - { kind: recomb }
      - { kind: reforge, id: jaded }
      - { kind: gem, gem: AMBER, quality: PERFECT, count: 2 }
      - { kind: gem, gem: JADE, quality: PERFECT, count: 2 }
      - { kind: gem, gem: TOPAZ, quality: PERFECT, count: 1 }
      - { kind: applied, item: DIVAN_POWDER_COATING }
  - id: armor-budget
    tier: budget
    group: armor
    kind: item
    item: DIVAN_CHESTPLATE
    label: 4/4 Armor of Divan, without coating
    modifiers:
      - { kind: recomb }
      - { kind: reforge, id: jaded }
      - { kind: gem, gem: AMBER, quality: PERFECT, count: 2 }
      - { kind: gem, gem: JADE, quality: PERFECT, count: 2 }
      - { kind: gem, gem: TOPAZ, quality: PERFECT, count: 1 }
  - { id: pendant, tier: max, group: equipment, kind: item, item: DIVAN_PENDANT, modifiers: [{ kind: recomb }, { kind: reforge, id: blazing }, { kind: gem, gem: AMBER, quality: PERFECT }, { kind: gem, gem: JADE, quality: PERFECT }, { kind: applied, item: DIVAN_POWDER_COATING }] }
  - { id: belt, tier: max, group: equipment, kind: item, item: JADE_BELT, modifiers: [{ kind: recomb }, { kind: reforge, id: blazing }] }
  - { id: cloak, tier: max, group: equipment, kind: item, item: SAPPHIRE_CLOAK, modifiers: [{ kind: recomb }, { kind: reforge, id: blazing }] }
  - { id: gloves, group: equipment, kind: item, item: DWARVEN_HANDWARMERS, modifiers: [{ kind: reforge, id: blazing }], note: Recombobulated on the max tier. }
  - { id: titanium-equipment, tier: budget, group: equipment, kind: manual, label: "Titanium Necklace, Cloak and Belt", note: Blazing reforge. }
  - { id: scatha-max, tier: max, group: pet, kind: pet, pet: { type: SCATHA, minTier: LEGENDARY, level: 100, item: HEPHAESTUS_RELIC } }
  - { id: bal-max, tier: max, group: pet, kind: pet, pet: { type: BAL, minTier: LEGENDARY, level: 100, item: PET_ITEM_QUICK_CLAW }, note: For grottos inside the Magma Fields. }
  - { id: scatha-budget, tier: budget, group: pet, kind: pet, pet: { type: SCATHA, minTier: EPIC, level: 100, item: PET_ITEM_QUICK_CLAW }, note: Lower-cost alternative is a Bejeweled Collar. }
  - id: drill-max
    tier: max
    group: drill
    kind: item
    item: DIVAN_DRILL
    note: Lustrous for grottos outside the Magma Fields; a Heated copy covers grottos inside them without reforging. Blue Cheese instead of Sunny Side without a second drill.
    modifiers:
      - { kind: recomb }
      - { kind: reforge, id: lustrous }
      - { kind: gem, gem: AMBER, quality: PERFECT, count: 2 }
      - { kind: gem, gem: JADE, quality: PERFECT, count: 2 }
      - { kind: gem, gem: TOPAZ, quality: PERFECT, count: 1 }
      - { kind: applied, item: DIVAN_POWDER_COATING }
      - { kind: applied, item: POLARVOID_BOOK, count: 5 }
      - { kind: drill_part, slot: tank, item: PERFECTLY_CUT_FUEL_TANK }
      - { kind: drill_part, slot: engine, item: AMBER_POLISHED_DRILL_ENGINE }
      - { kind: drill_part, slot: module, item: GOBLIN_OMELETTE_SUNNY_SIDE }
      - { kind: enchant, id: lapidary, level: 5 }
      - { kind: enchant, id: ultimate_flowstate, level: 3 }
      - { kind: enchant, id: efficiency, level: 10 }
      - { kind: enchant, id: compact, level: 10 }
      - { kind: enchant, id: experience, level: 5 }
      - { kind: enchant, id: fortune, level: 4 }
      - { kind: enchant, id: prismatic, level: 5 }
  - id: drill-budget
    tier: budget
    group: drill
    kind: item
    item: TITANIUM_DRILL_4
    note: Heated instead of Lustrous for a grotto fully inside the Magma Fields.
    modifiers:
      - { kind: recomb }
      - { kind: reforge, id: lustrous }
      - { kind: gem, gem: AMBER, quality: PERFECT, count: 1 }
      - { kind: gem, gem: JADE, quality: PERFECT, count: 1 }
      - { kind: gem, gem: TOPAZ, quality: PERFECT, count: 1 }
      - { kind: applied, item: POLARVOID_BOOK, count: 5 }
      - { kind: drill_part, slot: tank, item: GEMSTONE_FUEL_TANK }
      - { kind: drill_part, slot: engine, item: SAPPHIRE_POLISHED_DRILL_ENGINE }
      - { kind: drill_part, slot: module, item: GOBLIN_OMELETTE_BLUE_CHEESE }
      - { kind: enchant, id: lapidary, level: 5 }
      - { kind: enchant, id: ultimate_flowstate, level: 3 }
      - { kind: enchant, id: efficiency, level: 10 }
      - { kind: enchant, id: experience, level: 3 }
      - { kind: enchant, id: fortune, level: 4 }
      - { kind: enchant, id: prismatic, level: 5 }
  - { id: relic, tier: max, group: accessories, kind: accessory, item: POWER_RELIC, modifiers: [{ kind: recomb }, { kind: note, text: Full Perfect gemstones }] }
  - { id: artifact, tier: budget, group: accessories, kind: accessory, item: POWER_ARTIFACT, modifiers: [{ kind: gem, gem: AMBER, quality: FLAWLESS }, { kind: gem, gem: JADE, quality: PERFECT }, { kind: gem, gem: TOPAZ, quality: PERFECT }] }
  - { id: jungle-amulet, group: accessories, kind: accessory, item: JUNGLE_AMULET }
  - { id: glossy-talisman, group: accessories, kind: accessory, item: GLOSSY_MINERAL_TALISMAN }
  - { id: titanium-relic, group: accessories, kind: accessory, item: TITANIUM_RELIC }
  - { id: haste-artifact, group: accessories, kind: accessory, item: HASTE_ARTIFACT }
  - { id: eight-ball, group: accessories, kind: accessory, item: MAGIC_8_BALL, priority: optional, note: Random bonus; optional. }
  - { id: wisp, tier: max, group: tools, kind: item, item: WILL_O_WISP, note: "With 10 Mana Disintegrators. One covers most of a small grotto." }
  - { id: lantern, tier: budget, group: tools, kind: item, item: GLACITE_LANTERN, note: With 10 Mana Disintegrators. }
  - { id: abiphone, group: tools, kind: manual, label: Any Abiphone, note: Jotraeline Greatforge refuels the drill; the Alchemist sells Water Bottles for Heat. }
  - { id: filet, group: consumables, kind: consumable, item: FILET_O_FORTUNE }
  - { id: century-cake, group: consumables, kind: manual, label: Century Cake of Hype }
  - { id: grahams, group: consumables, kind: consumable, item: DWARVEN_OS_GEMSTONE_GRAHAMS, count: 5 }
  - { id: rhinestone, group: progress, kind: essence, essence: DIAMOND, perk: rhinestone_infusion, level: 10 }
  - { id: eager-miner, group: progress, kind: essence, essence: GOLD, perk: eager_miner, level: 10 }
  - { id: mining-60, group: progress, kind: skill, skill: MINING, level: 60 }
  - { id: umber-collection, group: progress, kind: collection, collection: UMBER, level: 8 }
  - { id: tungsten-collection, group: progress, kind: collection, collection: TUNGSTEN, level: 9 }
  - { id: obsidian-collection, group: progress, kind: collection, collection: OBSIDIAN, level: 10 }
  - { id: glacite-collection, group: progress, kind: collection, collection: GLACITE, level: 8 }
  - { id: deep-technique, group: attributes, kind: attribute, attribute: deep_technique, priority: required }
  - { id: pickaxe-cooldown, group: attributes, kind: attribute, attribute: pickaxe_cooldown, priority: required }
  - { id: devouring-spread, group: attributes, kind: attribute, attribute: devouring_spread, priority: required }
  - { id: fortunate-miner, group: attributes, kind: attribute, attribute: fortunate_miner, priority: required }
  - { id: rotten-pickaxe, group: attributes, kind: attribute, attribute: rotten_pickaxe, priority: recommended }
  - { id: ultimate-dna, group: attributes, kind: attribute, attribute: ultimate_dna, priority: recommended }
  - { id: yog-membrane, group: attributes, kind: attribute, attribute: yog_membrane, priority: optional }
  - { id: quartz-speed, group: attributes, kind: attribute, attribute: quartz_speed, priority: optional }
  - { id: fiesta-fortune, group: attributes, kind: attribute, attribute: fiesta_fortune, priority: optional }
---

## Mining Speed

| Gemstone | Strength | 4 ticks above | Base needed with Mining Speed Boost II (+250%) |
| --- | --- | --- | --- |
| Jasper | 4,000 | 26,667 | 7,619 |
| Amber, Jade, Sapphire, Amethyst | 3,000 | 20,000 | 5,714 |

- Ticks per block = round(30 × strength ÷ Mining Speed), 4 at minimum.
- Since 11 November 2026, time spent on a block after it breaks carries over to the next block, capped by ping ([patch notes](https://hypixelskyblock.minecraft.wiki/w/Changelog/2026/November_11)). Real rates can sit a little above what whole ticks give.
- Jasper went from 4,800 to 4,000 strength on 3 November 2026 (wiki Block Strength history).

## Grotto prep

- Cobblestone placed next to Jasper veins so every block is reachable.
- Nearby gemstone veins added to the route, since every grotto eventually gets found and griefed.
- Ability timed for Jasper only.

## Heat (grottos in the Magma Fields)

- Target about 95 Heat: Heat Resistance sources off, stand in lava up to 95, sources back on.
- Lower Heat: Water Bottle, Yog kill, a few jumps.
- Heat Resistance sources: Keep It Cool, Blazing equipment, Armor of Divan, Bal, the Yog Membrane attribute, mining deployables.

## Mining

- Each vein mined fully, then Etherwarp to the next.
- Ping gliding: move to the next block before the current one breaks, to offset ping.

## Drill swapping

- Since update 0.27.2 Mining Speed Boost recalculates stats while it runs, so swapping works only between two Divan's Drills (main drill with Sunny Side).
- Swapping in the last 5 s of the ability to an item without Blue Cheese ends it early.

## Pet rules

| Grotto | Autopet rule |
| --- | --- |
| Outside the Magma Fields | Mining XP gain → Scatha (optional) |
| Fully in the Magma Fields | Mining XP gain → Bal (optional) |
| Partly in the Magma Fields | Rod throw → Scatha unless equipped; rod throw → Bal unless equipped. Throw at the border. |

## Checking a grotto before buying

| Check | Good sign |
| --- | --- |
| Lobby TPS | Steady 19–20, no spikes |
| Location | Hidden; not near the Crystal Nucleus or in the open |
| Veins | All Jasper veins present and undamaged |
| Route | A planned route for the layout (Mansion, Palace, Overgrown) |

## Mods often used

- SkyHanni, Waypointer (routes), SkyblockCollectionTracker (rates, ability timer, stats), ping-offset-miner (ping gliding, efficiency), NoFrills (drill fuel fix).

## Sources

- [Block Strength](https://hypixelskyblock.minecraft.wiki/w/Block_Strength), [Fairy Grotto](https://hypixelskyblock.minecraft.wiki/w/Fairy_Grotto) and [Heat](https://hypixelskyblock.minecraft.wiki/w/Heat) on the official wiki.
