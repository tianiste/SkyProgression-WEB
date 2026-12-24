---
title: Obsidian
method: [OBSIDIAN]
category: blocks
summary: Obsidian on the floor and walls of a waypoint route, with a Snail pet between abilities and Scatha during Mining Speed Boost. Block data from the wiki, setup and HOTM data from SkyProgression.
authors:
  - { id: skyprogression, role: Data page }
contributors:
  - { id: hypixel-wiki, role: Block data }
source: { name: SkyProgression data and the official Hypixel SkyBlock Wiki }
updated: 2026-12-08
where: An Obsidian waypoint route (SkyHanni waypoints), mined floor then wall, clockwise.
blocks:
  - "Obsidian: Breaking Power 4, strength 500"
  - "4 ticks above 3,333 Mining Speed; instamine above 30,000 (60 × strength)"
rates:
  - { label: Obsidian, value: about 3.5M per hour, note: "About 21,875 Enchanted Obsidian.", live: { items: [{ id: OBSIDIAN, qty: 3500000 }] } }
ratesMeasured: Player-reported figure with high Magical Power, not measured by SkyProgression. Crafting Null Ovoids from the Obsidian can add profit.
hotm:
  - label: HOTM tree
    hotm: 10
    tokens: 15
    tree: obsidian
    powder: { mithril: 8600000, gemstone: 9600000 }
    note: 8,283,870 Gemstone without Seasoned Mineman. The tree maxes the Mining Speed and Block Fortune perks; Seasoned Mineman matters only with a pet on EXP share.
requirements:
  - id: armor
    group: armor
    kind: item
    item: GLOSSY_MINERAL_CHESTPLATE
    label: 4/4 Glossy Mineral
    note: Sugar Rush III on the boots.
    modifiers: [{ kind: recomb }, { kind: reforge, id: jaded }]
  - { id: pendant, group: equipment, kind: item, item: DIVAN_PENDANT, modifiers: [{ kind: recomb }, { kind: reforge, id: blazing }, { kind: gem, gem: AMBER, quality: PERFECT }, { kind: gem, gem: JADE, quality: PERFECT }, { kind: applied, item: DIVAN_POWDER_COATING }] }
  - { id: cloak, group: equipment, kind: item, item: DRAGONFADE_CLOAK, modifiers: [{ kind: recomb }, { kind: reforge, id: blazing }] }
  - { id: belt, group: equipment, kind: item, item: JADE_BELT, modifiers: [{ kind: recomb }, { kind: reforge, id: blazing }] }
  - { id: gloves, group: equipment, kind: item, item: DWARVEN_HANDWARMERS, modifiers: [{ kind: recomb }, { kind: reforge, id: blazing }] }
  - id: drill-main
    group: drill
    kind: item
    item: DIVAN_DRILL
    note: Without a second drill, the Blue Cheese omelette goes on this one.
    modifiers:
      - { kind: recomb }
      - { kind: reforge, id: fleet }
      - { kind: gem, gem: AMBER, quality: PERFECT, count: 2 }
      - { kind: gem, gem: JADE, quality: PERFECT, count: 3 }
      - { kind: applied, item: DIVAN_POWDER_COATING }
      - { kind: applied, item: POLARVOID_BOOK, count: 5 }
      - { kind: drill_part, slot: engine, item: AMBER_POLISHED_DRILL_ENGINE }
      - { kind: drill_part, slot: tank, item: PERFECTLY_CUT_FUEL_TANK }
      - { kind: drill_part, slot: module, item: GOBLIN_OMELETTE_SUNNY_SIDE }
      - { kind: enchant, id: ultimate_flowstate, level: 3 }
      - { kind: enchant, id: efficiency, level: 10 }
      - { kind: enchant, id: compact, level: 10 }
      - { kind: enchant, id: fortune, level: 4 }
  - { id: drill-ability, group: drill, kind: item, item: DIVAN_DRILL, label: Second Divan's Drill with Blue Cheese, note: Same as the main drill with a Blue Cheese omelette. Held only to cast the ability., modifiers: [{ kind: drill_part, slot: module, item: GOBLIN_OMELETTE_BLUE_CHEESE }] }
  - { id: wisp, group: tools, kind: item, item: WILL_O_WISP, note: With 10 Mana Disintegrators. }
  - { id: rogue-sword, group: tools, kind: item, item: ROGUE_SWORD, modifiers: [{ kind: reforge, id: heroic }, { kind: enchant, id: ultimate_wise, level: 5 }], note: Every 30 s. }
  - { id: tuba, group: tools, kind: item, item: WEIRDER_TUBA, note: Every 30 s. }
  - { id: rod, group: tools, kind: manual, label: Any fishing rod, note: "Autopet: rod throw to Scatha unless equipped, rod throw to Snail unless equipped." }
  - { id: scatha, group: pet, kind: pet, pet: { type: SCATHA, minTier: RARE, level: 100, item: UNALLOYED_SPEED } }
  - { id: snail, group: pet, kind: pet, pet: { type: SNAIL, minTier: LEGENDARY, level: 100, item: PET_ITEM_QUICK_CLAW } }
  - { id: glossy-talisman, group: accessories, kind: accessory, item: GLOSSY_MINERAL_TALISMAN }
  - { id: haste-artifact, group: accessories, kind: accessory, item: HASTE_ARTIFACT }
  - { id: titanium-relic, group: accessories, kind: accessory, item: TITANIUM_RELIC }
  - { id: speed-relic, group: accessories, kind: accessory, item: SPEED_RELIC }
  - { id: relic, group: accessories, kind: accessory, item: POWER_RELIC, label: Mythic Relic of Power }
  - { id: eight-ball, group: accessories, kind: accessory, item: MAGIC_8_BALL, priority: optional }
  - { id: speed-power, group: accessories, kind: manual, label: Speed from Magical Power, note: "Sunflower Butter reforge stone, high Magical Power, all tuning points and enrichments on Speed." }
  - { id: beacon, group: other, kind: manual, label: Tier 5 Beacon, note: "Scorched Power Crystal, Speed effect and Speed profile stat." }
  - { id: forbidden-speed, group: progress, kind: essence, essence: WITHER, perk: forbidden_speed, level: 2 }
  - { id: eager-miner, group: progress, kind: essence, essence: GOLD, perk: eager_miner, level: 10 }
  - { id: glacite-collection, group: progress, kind: collection, collection: GLACITE, level: 8 }
  - { id: tungsten-collection, group: progress, kind: collection, collection: TUNGSTEN, level: 8 }
  - { id: umber-collection, group: progress, kind: collection, collection: UMBER, level: 9 }
  - { id: obsidian-collection, group: progress, kind: collection, collection: OBSIDIAN, level: 10 }
  - { id: block-bran, group: consumables, kind: consumable, item: DWARVEN_OS_BLOCK_BRAN, count: 5 }
  - { id: century-cake, group: consumables, kind: manual, label: Century Cake of Hype }
  - { id: filet, group: consumables, kind: consumable, item: FILET_O_FORTUNE }
  - { id: mason-jar, group: consumables, kind: manual, label: Celestial Mason Jar }
  - { id: mossy-box, group: attributes, kind: attribute, attribute: mossy_box }
  - { id: echo-of-boxes, group: attributes, kind: attribute, attribute: echo_of_boxes }
  - { id: echo-of-echoes, group: attributes, kind: attribute, attribute: echo_of_echoes }
  - { id: ultimate-dna, group: attributes, kind: attribute, attribute: ultimate_dna }
  - { id: fortunate-miner, group: attributes, kind: attribute, attribute: fortunate_miner }
  - { id: sleepy-spread, group: attributes, kind: attribute, attribute: sleepy_spread }
  - { id: pickaxe-cooldown, group: attributes, kind: attribute, attribute: pickaxe_cooldown }
  - { id: rotten-pickaxe, group: attributes, kind: attribute, attribute: rotten_pickaxe }
  - { id: speed-attribute, group: attributes, kind: manual, label: Speed X (+10 Speed) }
  - { id: tuning-box, group: attributes, kind: manual, label: Tuning Box X (+10 tuning points) }
---

## Mining Speed

| Ticks | Mining Speed above |
| --- | --- |
| 4 | 3,333 |
| 1 (instamine) | 30,000 |

- Ticks per block = round(30 × strength ÷ Mining Speed), 4 at minimum unless instamined.
- Since 11 November 2026, time spent on a block after it breaks carries over to the next block, capped by ping ([patch notes](https://hypixelskyblock.minecraft.wiki/w/Changelog/2026/November_11)). Real rates can sit a little above what whole ticks give.
- Obsidian uses the 60 × strength instamine rule, like ores and gemstones (wiki Block Strength).
- Instamining needs Mining Speed Boost plus the speed sources in the setup list (Haste, Speed relics, Will-o'-wisp).

## Cycle

| Phase | Pet | Drill | Blocks |
| --- | --- | --- | --- |
| Mining Speed Boost active | Scatha | Second drill with Blue Cheese | Floor and walls, anything in reach |
| Ability on cooldown | Snail | Main drill with Sunny Side | Waypoints in order: floor, wall, floor, wall, clockwise |

- Pets switch by rod throw (Autopet rules in the setup list).
- Rogue Sword and Weirder Tuba every 30 s for Speed.
- Replace the Will-o'-wisp each time it expires.

## Sources

- [Block Strength](https://hypixelskyblock.minecraft.wiki/w/Block_Strength) and [Breaking Power](https://hypixelskyblock.minecraft.wiki/w/Breaking_Power) on the official wiki.
