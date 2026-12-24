---
title: Magma Fields Gemstones
method: [MF_GEMS, MF_RUBY, MF_TOPAZ]
category: gemstones
summary: Ruby, Amber, Sapphire, Jade, Amethyst and Topaz veins in the Magma Fields, with Bal for extra Pristine and Heat held near 95. Block data from the wiki, setup and HOTM data from SkyProgression.
authors:
  - { id: skyprogression, role: Data page }
contributors:
  - { id: hypixel-wiki, role: Block data }
source: { name: SkyProgression data and the official Hypixel SkyBlock Wiki }
updated: 2026-12-08
where: The Magma Fields of the Crystal Hollows, in a lobby with steady 19–20 TPS, little structure grief and a day count under 10.
blocks:
  - "Ruby: Breaking Power 6, strength 2,500. Amber, Sapphire, Jade, Amethyst: Breaking Power 7, strength 3,000. Topaz: Breaking Power 8, strength 3,500 (wiki)"
  - "Bal's Furnace perk: up to +3 Pristine inside the Magma Fields"
rates:
  - { label: Ruby, value: up to 23.5 Flawless per hour, live: { items: [{ id: FLAWLESS_RUBY_GEM, qty: 23.5 }] } }
  - { label: Amber, value: up to 20.1 Flawless per hour, live: { items: [{ id: FLAWLESS_AMBER_GEM, qty: 20.1 }] } }
  - { label: Sapphire, value: up to 20.1 Flawless per hour, live: { items: [{ id: FLAWLESS_SAPPHIRE_GEM, qty: 20.1 }] } }
  - { label: Jade, value: up to 20.1 Flawless per hour, live: { items: [{ id: FLAWLESS_JADE_GEM, qty: 20.1 }] } }
  - { label: Amethyst, value: up to 20.1 Flawless per hour, live: { items: [{ id: FLAWLESS_AMETHYST_GEM, qty: 20.1 }] } }
  - { label: Topaz, value: up to 16.5 Flawless per hour, live: { items: [{ id: FLAWLESS_TOPAZ_GEM, qty: 16.5 }] } }
ratesMeasured: Calculated with max stats at 60% block efficiency, not measured by SkyProgression. The SkyProgression engine uses the same figures as its reference.
hotm:
  - label: Mining Speed Boost, minimum
    hotm: 7
    tokens: 17
    cotm: 7
    powder: { mithril: 4050000, gemstone: 13500000 }
    note: About 3.9M and 12.1M for the perks, plus 150k and 1.4M for Core of the Mountain 7. Without Mining Master and the perks leading to it.
  - label: Mining Speed Boost, maximum
    hotm: 10
    tokens: 23
    cotm: 7
    tree: mf-gems-msb
    powder: { mithril: 4050000, gemstone: 15800000, glacite: 4800000 }
    note: About 3.9M, 14.4M and 4.8M for the perks, plus Core of the Mountain 7. Mole and Efficient Miner make routes easier.
  - label: Maniac Miner, minimum
    hotm: 7
    tokens: 16
    cotm: 7
    powder: { mithril: 4050000, gemstone: 13500000 }
    note: Same powder as the Mining Speed Boost minimum; without Mining Master.
  - label: Maniac Miner, maximum
    hotm: 10
    tokens: 22
    cotm: 7
    tree: mf-gems-maniac
    powder: { mithril: 4050000, gemstone: 15800000, glacite: 4800000 }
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
    label: 4/4 Armor of Divan
    modifiers:
      - { kind: recomb }
      - { kind: reforge, id: jaded }
      - { kind: gem, gem: AMBER, quality: FLAWLESS, count: 2 }
      - { kind: gem, gem: JADE, quality: PERFECT, count: 2 }
      - { kind: gem, gem: TOPAZ, quality: PERFECT, count: 1 }
  - { id: pendant, tier: max, group: equipment, kind: item, item: DIVAN_PENDANT, modifiers: [{ kind: recomb }, { kind: reforge, id: blazing }, { kind: gem, gem: AMBER, quality: PERFECT }, { kind: gem, gem: JADE, quality: PERFECT }, { kind: applied, item: DIVAN_POWDER_COATING }] }
  - { id: belt, tier: max, group: equipment, kind: item, item: JADE_BELT, modifiers: [{ kind: recomb }, { kind: reforge, id: blazing }] }
  - { id: cloak, tier: max, group: equipment, kind: item, item: SAPPHIRE_CLOAK, modifiers: [{ kind: recomb }, { kind: reforge, id: blazing }] }
  - { id: gloves, tier: max, group: equipment, kind: item, item: DWARVEN_HANDWARMERS, modifiers: [{ kind: recomb }, { kind: reforge, id: blazing }] }
  - { id: amethyst-gauntlet, tier: max, group: equipment, kind: item, item: AMETHYST_GAUNTLET, priority: optional, note: Replaces the Handwarmers on Amethyst. Same upgrades., modifiers: [{ kind: recomb }, { kind: reforge, id: blazing }] }
  - { id: titanium-equipment, tier: budget, group: equipment, kind: manual, label: "Titanium Necklace, Cloak and Belt with Dwarven Handwarmers", note: Blazing reforge. }
  - { id: pet, group: pet, kind: pet, pet: { type: BAL, minTier: LEGENDARY, level: 100, item: PET_ITEM_QUICK_CLAW } }
  - id: drill-max
    tier: max
    group: drill
    kind: item
    item: DIVAN_DRILL
    note: "Sunny Side when the drill reaches the next tick threshold, Blue Cheese otherwise. No drill swapping here since update 0.27.2."
    modifiers:
      - { kind: recomb }
      - { kind: reforge, id: heated }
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
  - { id: swap-drill, tier: max, group: drill, kind: manual, label: "Any drill with Flowstate III, a Perfectly-Cut Fuel Tank and a Blue Cheese omelette", priority: optional, note: For drill swapping with Maniac Miner. }
  - id: drill-budget
    tier: budget
    group: drill
    kind: item
    item: TITANIUM_DRILL_4
    modifiers:
      - { kind: recomb }
      - { kind: reforge, id: heated }
      - { kind: gem, gem: AMBER, quality: FLAWLESS, count: 1 }
      - { kind: gem, gem: JADE, quality: PERFECT, count: 1 }
      - { kind: gem, gem: TOPAZ, quality: PERFECT, count: 1 }
      - { kind: applied, item: POLARVOID_BOOK, count: 5 }
      - { kind: drill_part, slot: tank, item: GEMSTONE_FUEL_TANK }
      - { kind: drill_part, slot: engine, item: RUBY_POLISHED_DRILL_ENGINE }
      - { kind: drill_part, slot: module, item: GOBLIN_OMELETTE_BLUE_CHEESE }
      - { kind: enchant, id: lapidary, level: 5 }
      - { kind: enchant, id: ultimate_flowstate, level: 3 }
      - { kind: enchant, id: efficiency, level: 10 }
      - { kind: enchant, id: experience, level: 3 }
      - { kind: enchant, id: fortune, level: 4 }
      - { kind: enchant, id: prismatic, level: 5 }
  - id: drill-cheapest
    tier: budget
    group: drill
    kind: item
    item: GEMSTONE_DRILL_4
    label: Jasper Drill X (cheapest option)
    priority: optional
    modifiers:
      - { kind: reforge, id: heated }
      - { kind: gem, gem: AMBER, quality: FLAWLESS, count: 1 }
      - { kind: gem, gem: JADE, quality: PERFECT, count: 1 }
      - { kind: applied, item: POLARVOID_BOOK, count: 5 }
      - { kind: drill_part, slot: tank, item: TITANIUM_FUEL_TANK }
      - { kind: drill_part, slot: engine, item: TITANIUM_DRILL_ENGINE }
      - { kind: drill_part, slot: module, item: GOBLIN_OMELETTE_SUNNY_SIDE }
      - { kind: enchant, id: lapidary, level: 5 }
      - { kind: enchant, id: ultimate_flowstate, level: 3 }
      - { kind: enchant, id: efficiency, level: 5 }
      - { kind: enchant, id: fortune, level: 4 }
      - { kind: enchant, id: prismatic, level: 5 }
  - { id: relic, tier: max, group: accessories, kind: accessory, item: POWER_RELIC, modifiers: [{ kind: recomb }, { kind: note, text: Full Perfect gemstones }] }
  - { id: artifact, tier: budget, group: accessories, kind: accessory, item: POWER_ARTIFACT, modifiers: [{ kind: gem, gem: AMBER, quality: FLAWLESS }, { kind: gem, gem: JADE, quality: PERFECT }, { kind: gem, gem: TOPAZ, quality: PERFECT }] }
  - { id: jungle-amulet, group: accessories, kind: accessory, item: JUNGLE_AMULET }
  - { id: glossy-talisman, group: accessories, kind: accessory, item: GLOSSY_MINERAL_TALISMAN }
  - { id: titanium-relic, group: accessories, kind: accessory, item: TITANIUM_RELIC }
  - { id: haste-artifact, group: accessories, kind: accessory, item: HASTE_ARTIFACT }
  - { id: eight-ball, group: accessories, kind: accessory, item: MAGIC_8_BALL, priority: optional, note: Random bonus; optional. }
  - { id: wisp, tier: max, group: tools, kind: item, item: WILL_O_WISP, note: With 10 Mana Disintegrators. For routes planned around it. }
  - { id: lantern, tier: budget, group: tools, kind: item, item: GLACITE_LANTERN, note: With 10 Mana Disintegrators. }
  - { id: abiphone, group: tools, kind: manual, label: Any Abiphone, note: Jotraeline Greatforge refuels the drill; the Alchemist sells Water Bottles for Heat. }
  - { id: filet, group: consumables, kind: consumable, item: FILET_O_FORTUNE }
  - { id: century-cake, group: consumables, kind: manual, label: Century Cake of Hype }
  - { id: mason-jar, group: consumables, kind: manual, label: Celestial Mason Jar }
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

| Gemstone | Strength | 6 ticks above | 5 ticks above | 4 ticks above |
| --- | --- | --- | --- | --- |
| Ruby | 2,500 | 11,538 | 13,636 | 16,667 |
| Amber, Sapphire, Jade, Amethyst | 3,000 | 13,846 | 16,364 | 20,000 |
| Topaz | 3,500 | 16,154 | 19,091 | 23,333 |

- Ticks per block = round(30 × strength ÷ Mining Speed), 4 at minimum.
- Since 11 November 2026, time spent on a block after it breaks carries over to the next block, capped by ping ([patch notes](https://hypixelskyblock.minecraft.wiki/w/Changelog/2026/November_11)). Real rates can sit a little above what whole ticks give.
- Mining Speed Boost adds +300% at level 3 and +250% at level 2.
- Ruby went from 2,300 to 2,500 strength and Topaz from 3,800 to 3,500 on 3 November 2026 (wiki Block Strength history).
- A Royal Pendant of Divan is reported to be just enough Mining Speed for 6-tick Ruby.

## Lobby

- Day count: F3 + F6, set `day_count` to "Always".

## Route prep

- Dig to each waypoint, place Cobblestone, aim at it and throw a Bob-omb.
- Routes list where to place deployables and where to bridge between waypoints.

## Heat

- Target about 95 Heat: Heat Resistance sources off, stand in lava up to 95, sources back on.
- Lower Heat: Water Bottle, Yog kill, a few jumps.
- Heat Resistance sources: Keep It Cool, Blazing equipment, Armor of Divan, Bal, the Yog Membrane attribute, mining deployables.

## Mining

- Each vein mined fully, then Etherwarp to the next; ability on every cooldown.
- Ping gliding: move to the next block before the current one breaks, to offset ping.

## Omelette and drill swapping

- Since update 0.27.2 Mining Speed Boost recalculates stats while it runs, so swapping works only between two Divan's Drills. Magma Fields gemstones are mined without swapping.
- Swapping in the last 5 s of the ability to an item without Blue Cheese ends it early.
- Main drill omelette: Sunny Side when it reaches the 4-tick threshold with Mining Speed Boost II (+250%), Blue Cheese otherwise.
- Ruby: Maniac Miner (with drill swapping and the Maniac Miner tree) and Mining Speed Boost (Sunny Side, no swapping) are close. Two 30-minute tests show which earns more for a given setup.

## Mods often used

- SkyHanni (routes), Waypointer (routes), SkyblockCollectionTracker (rates, ability timer, stats), ping-offset-miner (ping gliding, efficiency), NoFrills (drill fuel fix).

## Sources

- [Block Strength](https://hypixelskyblock.minecraft.wiki/w/Block_Strength), [Breaking Power](https://hypixelskyblock.minecraft.wiki/w/Breaking_Power), [Heat](https://hypixelskyblock.minecraft.wiki/w/Heat) and [Bal](https://hypixelskyblock.minecraft.wiki/w/Bal_Pet) on the official wiki.
