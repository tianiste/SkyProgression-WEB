---
title: Dwarven Metals
method: [UMBER, TUNGSTEN]
category: dwarven-metals
summary: Umber and Tungsten on Glacite Tunnels routes and in Umber and Tungsten Mineshafts, with forging for profit. Block data from the wiki, setup and HOTM data from SkyProgression.
authors:
  - { id: skyprogression, role: Data page }
contributors:
  - { id: hypixel-wiki, role: Block data }
source: { name: SkyProgression data and the official Hypixel SkyBlock Wiki }
updated: 2026-12-08
where: Glacite Tunnels routes (Umber, Tungsten or both), plus Umber and Tungsten Mineshafts when they spawn.
blocks:
  - "Umber and Tungsten blocks: Breaking Power 9, strength 5,600"
  - "Red sandstone and clay: 3 Umber or Tungsten per block"
  - "Brown terracotta: 2 Umber"
  - "Terracotta, and cobblestone with its slabs and stairs: 1 Umber or Tungsten"
rates:
  - label: Refined Umber
    value: Refined Umber price ÷ 160 × enchanted metal per hour
    live: { per: per enchanted metal, items: [{ id: REFINED_UMBER, qty: 0.00625 }] }
  - label: Refined Tungsten
    value: Refined Tungsten price ÷ 160 × enchanted metal per hour
    live: { per: per enchanted metal, items: [{ id: REFINED_TUNGSTEN, qty: 0.00625 }] }
  - label: Umber keys
    value: (key price − Bejeweled Handle price) ÷ 192 × enchanted metal per hour
    live: { per: per enchanted metal, items: [{ id: UMBER_KEY, qty: 0.005208333333333333 }, { id: BEJEWELED_HANDLE, qty: -0.005208333333333333 }] }
  - label: Tungsten keys
    value: (key price − Bejeweled Handle price) ÷ 192 × enchanted metal per hour
    live: { per: per enchanted metal, items: [{ id: TUNGSTEN_KEY, qty: 0.005208333333333333 }, { id: BEJEWELED_HANDLE, qty: -0.005208333333333333 }] }
  - label: Umber plates
    value: (plate price − Glacite Amalgamation price) ÷ 640 × enchanted metal per hour
    live: { per: per enchanted metal, items: [{ id: UMBER_PLATE, qty: 0.0015625 }, { id: GLACITE_AMALGAMATION, qty: -0.0015625 }] }
  - label: Tungsten plates
    value: (plate price − Glacite Amalgamation price) ÷ 640 × enchanted metal per hour
    live: { per: per enchanted metal, items: [{ id: TUNGSTEN_PLATE, qty: 0.0015625 }, { id: GLACITE_AMALGAMATION, qty: -0.0015625 }] }
ratesMeasured: Coins-per-hour formulas, not measured rates. The live figure is what one Enchanted Umber or Tungsten mined is worth once forged; forge time and slots are not counted. Mithril is left out because forging it rarely pays.
hotm:
  - label: Minimum
    hotm: 10
    cotm: 10
    powder: { mithril: 8750000, gemstone: 8800000, glacite: 13200000 }
    note: About 8.6M Mithril, 7.4M Gemstone and 10.2M Glacite for the perks, plus 150k, 1.4M and 3M for Core of the Mountain 10. Without Blockhead, No Stone Unturned, Gifts from the Departed and Warm Heart.
  - label: Maximum
    hotm: 10
    tokens: 25
    cotm: 10
    tree: dwarven-metals-msb
    powder: { mithril: 8750000, gemstone: 9700000, glacite: 20300000 }
    note: About 8.6M, 8.3M and 17.3M for the perks, plus 150k, 1.4M and 3M for Core of the Mountain 10.
requirements:
  - id: drill-max
    tier: max
    group: drill
    kind: item
    item: DIVAN_DRILL
    modifiers:
      - { kind: recomb }
      - { kind: reforge, id: lustrous }
      - { kind: gem, gem: AMBER, quality: PERFECT, count: 2 }
      - { kind: gem, gem: JADE, quality: PERFECT, count: 3 }
      - { kind: applied, item: DIVAN_POWDER_COATING }
      - { kind: drill_part, slot: tank, item: PERFECTLY_CUT_FUEL_TANK }
      - { kind: drill_part, slot: engine, item: AMBER_POLISHED_DRILL_ENGINE }
      - { kind: drill_part, slot: module, item: GOBLIN_OMELETTE_BLUE_CHEESE }
      - { kind: applied, item: POLARVOID_BOOK, count: 5 }
      - { kind: enchant, id: ultimate_flowstate, level: 3 }
      - { kind: enchant, id: efficiency, level: 10 }
      - { kind: enchant, id: compact, level: 10 }
      - { kind: enchant, id: experience, level: 5 }
      - { kind: enchant, id: fortune, level: 4 }
  - id: drill-glacial
    tier: max
    group: drill
    priority: optional
    kind: item
    item: DIVAN_DRILL
    label: Second Divan's Drill for Tungsten Mineshafts
    note: Same upgrades, Glacial instead of Lustrous. Pays off above 25 Cold in Tungsten Mineshafts.
    modifiers:
      - { kind: recomb }
      - { kind: reforge, id: glacial }
  - id: drill-budget
    tier: budget
    group: drill
    kind: item
    item: TITANIUM_DRILL_4
    note: Same upgrades as the Divan's Drill; Experience 5 is optional.
    modifiers:
      - { kind: recomb }
      - { kind: reforge, id: lustrous }
      - { kind: gem, gem: AMBER, quality: PERFECT, count: 1 }
      - { kind: gem, gem: JADE, quality: PERFECT, count: 2 }
      - { kind: drill_part, slot: tank, item: PERFECTLY_CUT_FUEL_TANK }
      - { kind: drill_part, slot: engine, item: AMBER_POLISHED_DRILL_ENGINE }
      - { kind: drill_part, slot: module, item: GOBLIN_OMELETTE_BLUE_CHEESE }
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
      - { kind: gem, gem: JADE, quality: FLAWLESS, count: 2 }
  - id: pendant
    tier: max
    group: equipment
    kind: item
    item: DIVAN_PENDANT
    modifiers:
      - { kind: recomb }
      - { kind: reforge, id: blazing }
      - { kind: gem, gem: AMBER, quality: PERFECT }
      - { kind: gem, gem: JADE, quality: PERFECT }
      - { kind: applied, item: DIVAN_POWDER_COATING }
  - { id: cloak, tier: max, group: equipment, kind: item, item: SAPPHIRE_CLOAK, modifiers: [{ kind: recomb }, { kind: reforge, id: blazing }] }
  - { id: belt, tier: max, group: equipment, kind: item, item: JADE_BELT, modifiers: [{ kind: recomb }, { kind: reforge, id: blazing }] }
  - { id: gloves, group: equipment, kind: item, item: DWARVEN_HANDWARMERS, modifiers: [{ kind: recomb }, { kind: reforge, id: blazing }], note: Recombobulator on the max tier only. }
  - { id: titanium-equipment, tier: budget, group: equipment, kind: manual, label: 3 of the 4 Titanium equipment pieces, note: Blazing reforge. }
  - id: pet-max
    tier: max
    group: pet
    kind: pet
    pet: { type: SCATHA, minTier: RARE, level: 100, item: HEPHAESTUS_RELIC }
    note: Main pet; 125 base Mining Fortune.
  - id: pet-budget
    tier: budget
    group: pet
    kind: pet
    pet: { type: BAL, minTier: LEGENDARY, level: 100, item: BEJEWELED_COLLAR }
    note: 100 base Mining Fortune.
  - { id: wisp, group: tools, kind: item, item: WILL_O_WISP }
  - { id: abiphone, group: tools, kind: manual, label: Any Abiphone, note: Call Jotraeline Greatforge to refuel the drill. }
  - id: relic
    group: accessories
    kind: accessory
    item: POWER_RELIC
    modifiers: [{ kind: recomb }, { kind: note, text: Full Perfect gemstones }]
  - { id: glossy-talisman, group: accessories, kind: accessory, item: GLOSSY_MINERAL_TALISMAN }
  - { id: metal-talisman, group: accessories, kind: accessory, item: DWARVEN_METAL }
  - { id: eight-ball, group: accessories, kind: accessory, item: MAGIC_8_BALL, priority: optional }
  - { id: filet, group: consumables, kind: consumable, item: FILET_O_FORTUNE }
  - { id: mason-jar, group: consumables, kind: manual, label: Celestial Mason Jar }
  - { id: century-cakes, group: consumables, kind: manual, label: Century Cakes }
  - { id: fossil-shop, group: progress, kind: essence, essence: FOSSIL, perk: dwarven_expertise, level: 10, label: Fossil Essence shop }
  - { id: tungsten-collection, group: progress, kind: collection, collection: TUNGSTEN, level: 8 }
  - { id: umber-collection, group: progress, kind: collection, collection: UMBER, level: 8 }
  - { id: glacite-collection, group: progress, kind: collection, collection: GLACITE, level: 8 }
  - { id: rotten-pickaxe, group: attributes, kind: attribute, attribute: rotten_pickaxe, priority: required }
  - { id: ultimate-dna, group: attributes, kind: attribute, attribute: ultimate_dna, priority: required }
  - { id: fortunate-miner, group: attributes, kind: attribute, attribute: fortunate_miner, priority: required }
  - { id: pickaxe-cooldown, group: attributes, kind: attribute, attribute: pickaxe_cooldown, priority: required }
  - { id: sleepy-spread, group: attributes, kind: attribute, attribute: sleepy_spread, priority: required }
  - { id: scrap-chance, group: attributes, kind: attribute, attribute: scrap_chance, priority: recommended }
  - { id: quartz-speed, group: attributes, kind: attribute, attribute: quartz_speed, priority: recommended }
  - { id: strong-arm, group: hotm, kind: hotm, perk: strong_arm, level: max }
  - { id: metal-head, group: hotm, kind: hotm, perk: metal_head, level: max }
  - { id: surveyor, group: hotm, kind: hotm, perk: surveyor, level: max }
  - { id: cotm, group: hotm, kind: hotm, perk: core_of_the_mountain, level: 10 }
---

## Mining Speed

| Block | Strength | 4 ticks above |
| --- | --- | --- |
| Umber and Tungsten blocks | 5,600 | 37,333 |
| Glacite | 6,000 | 40,000 |

- Ticks per block = round(30 × strength ÷ Mining Speed), 4 at minimum.
- Since 11 November 2026, time spent on a block after it breaks carries over to the next block, capped by ping ([patch notes](https://hypixelskyblock.minecraft.wiki/w/Changelog/2026/November_11)). Real rates can sit a little above what whole ticks give.
- The wiki notes the Glacite Tunnels do not follow vanilla-like block hardness for every block.

## Which blocks

| Metal | Between abilities | During Mining Speed Boost |
| --- | --- | --- |
| Umber | Red sandstone, then brown terracotta; light terracotta skipped | Red sandstone and brown terracotta first; plain terracotta when nearby |
| Tungsten | Clay only | Clay; cobblestone too inside Tungsten Mineshafts |

## Route loop

- Mining Speed Boost from the Blue Cheese drill (and ability loadout, if any).
- Mineshaft spawns: enter, loot Lapis corpses, hunt Littlefoots. Umber and Tungsten shafts are mined; other types are left with `/warp camp`.
- Tungsten and hybrid routes do not run out. Umber routes do: change lobby when Mining Speed Boost is ready again.

## Forging

| Product | Metal input | Switch to Quick Forge with |
| --- | --- | --- |
| Refined Umber / Tungsten | 160 enchanted metal | 18 min left |
| Key | 192 enchanted metal + Bejeweled Handle | – |
| Plate | 640 enchanted metal + Glacite Amalgamation | 54 min left |

- A second HOTM preset with Quick Forge handles the last minutes of a forge. A lobby change skips the 10-minute preset cooldown.

## Sources

- [Block Strength](https://hypixelskyblock.minecraft.wiki/w/Block_Strength), [Umber](https://hypixelskyblock.minecraft.wiki/w/Umber) and [Tungsten](https://hypixelskyblock.minecraft.wiki/w/Tungsten) on the official wiki.
