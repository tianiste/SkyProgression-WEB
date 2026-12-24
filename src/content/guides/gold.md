---
title: Gold
method: [GOLD]
category: ores
summary: Pure Gold in the Mines of Divan, with Maniac Miner or with Mining Speed Boost and a second loadout for instamining. Block data from the wiki, setup and HOTM data from SkyProgression.
authors:
  - { id: skyprogression, role: Data page }
contributors:
  - { id: hypixel-wiki, role: Block data }
source: { name: SkyProgression data and the official Hypixel SkyBlock Wiki }
updated: 2026-12-24
where: Mines of Divan in the Mithril Deposits of the Crystal Hollows (located with a Wishing Compass).
blocks:
  - "Pure Gold: Breaking Power 3, strength 600; 4 Raw Gold per block before Fortune since 0.28"
  - "4 ticks above 4,000 Mining Speed; instamine above 36,000 (60 × strength)"
  - "Gold blocks at your own height; the pillars are skipped"
  - "Instamine needs 36,001. A level 100 Goblin adds 250 (Grunt Work, on Ores) and maxed Strong Arm 500 (its hidden Pure Ore buff, capped at 500 even with the omelette), so the rest of the setup needs 35,251 during Mining Speed Boost, 8,813 before its +300%"
rates: []
ratesMeasured: No rate figure yet. The SkyProgression engine still models 6 Gold per block, from before the 8 December 2026 cut to 4.
hotm:
  - label: Maniac Miner
    hotm: 7
    tokens: 17
    cotm: 5
    tree: gold-maniac-miner
    powder: { mithril: 8750000, gemstone: 12400000 }
    note: About 8.6M Mithril and 11.9M Gemstone for the perks, plus 150k and 500k for Core of the Mountain 5.
  - label: Mining Speed Boost
    hotm: 9
    tokens: 21
    cotm: 5
    tree: gold-msb
    powder: { mithril: 8750000, gemstone: 16100000, glacite: 1300000 }
    note: About 8.6M, 15.6M and 1.3M for the perks, plus 150k and 500k for Core of the Mountain 5.
requirements:
  - id: drill-max
    tier: max
    group: drill
    kind: item
    item: DIVAN_DRILL
    note: Main drill. Every mining drill has Divan's Powder Coating, Perfectly-Cut Fuel Tank, Amber-Polished Drill Engine, 5 Polarvoid Books, Flowstate III, Efficiency X, Compact X and Fortune IV.
    modifiers:
      - { kind: recomb }
      - { kind: reforge, id: lustrous }
      - { kind: gem, gem: AMBER, quality: PERFECT, count: 2 }
      - { kind: gem, gem: JADE, quality: PERFECT, count: 3 }
      - { kind: applied, item: DIVAN_POWDER_COATING }
      - { kind: applied, item: POLARVOID_BOOK, count: 5 }
      - { kind: drill_part, slot: tank, item: PERFECTLY_CUT_FUEL_TANK }
      - { kind: drill_part, slot: engine, item: AMBER_POLISHED_DRILL_ENGINE }
      - { kind: drill_part, slot: module, item: GOBLIN_OMELETTE_SUNNY_SIDE }
      - { kind: enchant, id: ultimate_flowstate, level: 3 }
      - { kind: enchant, id: efficiency, level: 10 }
      - { kind: enchant, id: compact, level: 10 }
      - { kind: enchant, id: fortune, level: 4 }
  - id: swap-drill
    tier: max
    group: drill
    kind: manual
    label: Any drill for drill swapping
    note: Perfectly-Cut Fuel Tank and a Blue Cheese Goblin Omelette. Held only to cast the ability.
  - id: drill-budget
    tier: budget
    group: drill
    kind: item
    item: TITANIUM_DRILL_4
    note: Blue Cheese omelette, or Sunny Side with a second drill for swapping.
    modifiers:
      - { kind: recomb }
      - { kind: reforge, id: auspicious }
      - { kind: gem, gem: AMBER, quality: PERFECT, count: 1 }
      - { kind: gem, gem: JADE, quality: PERFECT, count: 2 }
      - { kind: drill_part, slot: module, item: GOBLIN_OMELETTE_BLUE_CHEESE }
  - id: armor
    group: armor
    kind: item
    item: GLOSSY_MINERAL_CHESTPLATE
    label: 4/4 Glossy Mineral
    modifiers: [{ kind: recomb }, { kind: reforge, id: jaded }]
  - { id: pendant, tier: max, group: equipment, kind: item, item: DIVAN_PENDANT, modifiers: [{ kind: recomb }, { kind: reforge, id: blazing }, { kind: gem, gem: AMBER, quality: PERFECT }, { kind: gem, gem: JADE, quality: PERFECT }, { kind: applied, item: DIVAN_POWDER_COATING }] }
  - { id: cloak, tier: max, group: equipment, kind: item, item: SAPPHIRE_CLOAK, modifiers: [{ kind: recomb }, { kind: reforge, id: blazing }] }
  - { id: belt, tier: max, group: equipment, kind: item, item: JADE_BELT, modifiers: [{ kind: recomb }, { kind: reforge, id: blazing }] }
  - { id: gloves, tier: max, group: equipment, kind: item, item: DWARVEN_HANDWARMERS, modifiers: [{ kind: recomb }, { kind: reforge, id: blazing }] }
  - { id: titanium-equipment, tier: budget, group: equipment, kind: manual, label: 4/4 Titanium equipment, note: Blazing reforge. }
  - { id: pet-max, tier: max, group: pet, kind: pet, pet: { type: GOBLIN, minTier: LEGENDARY, level: 100, item: HEPHAESTUS_RELIC } }
  - { id: pet-budget, tier: budget, group: pet, kind: pet, pet: { type: GOBLIN, minTier: LEGENDARY, level: 100, item: BEJEWELED_COLLAR } }
  - { id: wisp, group: tools, kind: item, item: WILL_O_WISP, note: Instamining happens inside its radius. }
  - { id: relic, group: accessories, kind: accessory, item: POWER_RELIC, modifiers: [{ kind: recomb }, { kind: note, text: Full Perfect gemstones }] }
  - { id: titanium-relic, group: accessories, kind: accessory, item: TITANIUM_RELIC, note: For instamining. }
  - { id: haste-artifact, group: accessories, kind: accessory, item: HASTE_ARTIFACT, note: For instamining. }
  - { id: speed-relic, group: accessories, kind: accessory, item: SPEED_RELIC, note: For instamining. }
  - { id: eight-ball, group: accessories, kind: accessory, item: MAGIC_8_BALL, priority: optional }
  - { id: god-potion, group: consumables, kind: manual, label: Haste effect (God Potion), note: For instamining. }
  - { id: mason-jar, group: consumables, kind: manual, label: Celestial Mason Jar }
  - { id: century-cakes, group: consumables, kind: manual, label: Century Cakes }
  - { id: filet, group: consumables, kind: consumable, item: FILET_O_FORTUNE }
  - { id: eager-miner, group: progress, kind: essence, essence: GOLD, perk: eager_miner, level: 10, note: For instamining. }
  - { id: metal-collections, group: progress, kind: manual, label: "Tungsten, Umber and Glacite collections" }
  - { id: rotten-pickaxe, group: attributes, kind: attribute, attribute: rotten_pickaxe, priority: recommended, note: For instamining. }
  - { id: royal-riches, group: attributes, kind: attribute, attribute: royal_riches, priority: recommended, note: For instamining. }
  - { id: greedy-goblin, group: attributes, kind: attribute, attribute: greedy_goblin, priority: recommended }
  - { id: ultimate-dna, group: attributes, kind: attribute, attribute: ultimate_dna, priority: recommended }
  - { id: fortunate-miner, group: attributes, kind: attribute, attribute: fortunate_miner, priority: recommended }
  - { id: sleepy-spread, group: attributes, kind: attribute, attribute: sleepy_spread, priority: recommended }
  - { id: pickaxe-cooldown, group: attributes, kind: attribute, attribute: pickaxe_cooldown, priority: recommended }
---

## Why Gold

- Gold collection unlocks Bank upgrades and adds Magic Find and Strength to the Golden Dragon pet.

## Maniac Miner

- 4/4 Glossy Mineral armor, main drill with Sunny Side.
- When the ability is ready: switch to the Blue Cheese drill, cast, switch back.

## Mining Speed Boost (instamining)

- Two loadouts: one for mining between abilities, one swapped in for the ability.
- Ability sequence: place the Will-o'-wisp, hold the Blue Cheese drill, swap to the ability loadout, wait for Mining Speed to update, cast, mine inside the Wisp radius. Swap back when it ends.

| Setup | Between abilities | During the ability |
| --- | --- | --- |
| 2/4 Glossy | 4/4 Glossy; Lustrous Divan's Drill, Sunny Side | 2/4 Glossy + 2/4 Divan's; Lustrous Divan's Drill, Blue Cheese |
| 3/4 Glossy, max Fortune | 4/4 Glossy; Lustrous Divan's Drill, Sunny Side | 3/4 Glossy + 1/4 Divan's; Auspicious Divan's Drill (3 Perfect Amber, 2 Perfect Jade), Blue Cheese; Royal equipment; Goblin with Quick Claw |
| 3/4 Glossy, budget | 4/4 Glossy; Lustrous Divan's Drill, Sunny Side | 3/4 Glossy + 1/4 Divan's; Ambered Divan's Drill (3 Perfect Amber, 2 Perfect Jade), Blue Cheese |
| 4/4 Glossy | Heated Divan's Drill, Sunny Side | Heated Divan's Drill (3 Perfect Amber, 2 Perfect Jade), Blue Cheese; Goblin with Quick Claw |

- Anything not in the table is the max gear from the setup list.
- The 4/4 Glossy setup relies on Heated: it needs a Mines of Divan inside the Magma Fields at 89 Heat or more.

## Updates since the guide

- 8 December 2026: Pure Gold drops 4 Raw Gold, down from 5 ([0.28 patch notes](https://hypixelskyblock.minecraft.wiki/w/Changelog/2026/December_8)). Gold now earns less than this page was written for.

## Sources

- [Block Strength](https://hypixelskyblock.minecraft.wiki/w/Block_Strength), [Breaking Power](https://hypixelskyblock.minecraft.wiki/w/Breaking_Power) and [Mines of Divan](https://hypixelskyblock.minecraft.wiki/w/Mines_of_Divan) on the official wiki.
