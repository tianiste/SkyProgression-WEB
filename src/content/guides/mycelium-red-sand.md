---
title: Mycelium and Red Sand
method: [MYCELIUM, RED_SAND]
category: blocks
summary: Mycelium and Red Sand on the Crimson Isle with a Promising Shovel and Maniac Miner. Block data from the wiki, setup and HOTM data from SkyProgression.
authors:
  - { id: skyprogression, role: Data page }
contributors:
  - { id: hypixel-wiki, role: Block data }
source: { name: SkyProgression data and the official Hypixel SkyBlock Wiki }
updated: 2026-12-08
where: "Crimson Isle. Will-o'-wisp spots: -164.5 146 -901.5 (Mycelium), -695.5 124 -961.5 (Red Sand)."
blocks:
  - "Mycelium and Red Sand: strength 0.5, no Breaking Power listed; instamined at any normal Mining Speed"
  - "Highest Mining Fortune for the setup: 1,522 with Block Fortune (1,497 without the Magic 8 Ball roll)"
rates:
  - { label: Mycelium, value: about 4.6M per hour, note: "About 29,000 Enchanted Mycelium; about 29,700 holding W with A or D.", live: { items: [{ id: MYCEL, qty: 4600000 }] } }
  - { label: Red Sand, value: about 4.8M per hour, note: "About 30,000 Enchanted Red Sand; about 30,700 holding W with A or D.", live: { items: [{ id: "SAND:1", qty: 4800000 }] } }
ratesMeasured: Player-reported figures, not measured by SkyProgression.
hotm:
  - label: HOTM tree (shared block tree)
    hotm: 7
    tokens: 11
    tree: blocks
    powder: { mithril: 6800000, gemstone: 4700000 }
requirements:
  - id: armor
    group: armor
    kind: item
    item: GLOSSY_MINERAL_CHESTPLATE
    label: 4/4 Glossy Mineral
    modifiers: [{ kind: recomb }, { kind: reforge, id: jaded }, { kind: enchant, id: ultimate_wisdom, level: 5 }]
  - { id: pendant, group: equipment, kind: item, item: DIVAN_PENDANT, modifiers: [{ kind: recomb }, { kind: reforge, id: blazing }, { kind: gem, gem: JADE, quality: PERFECT }, { kind: applied, item: DIVAN_POWDER_COATING }] }
  - id: cloak
    group: equipment
    kind: any_of
    label: Ancient Cloak or Sapphire Cloak
    note: Blazing, recombobulated.
    options:
      - { id: ancient-cloak, group: equipment, kind: item, item: ANCIENT_CLOAK }
      - { id: sapphire-cloak, group: equipment, kind: item, item: SAPPHIRE_CLOAK }
  - { id: belt, group: equipment, kind: item, item: JADE_BELT, modifiers: [{ kind: recomb }, { kind: reforge, id: blazing }] }
  - { id: gloves, group: equipment, kind: item, item: DWARVEN_HANDWARMERS, modifiers: [{ kind: recomb }, { kind: reforge, id: blazing }] }
  - { id: shovel, group: tools, kind: item, item: PROMISING_SPADE, modifiers: [{ kind: enchant, id: ultimate_wise, level: 5 }] }
  - { id: wisp, group: tools, kind: item, item: WILL_O_WISP, note: With 10 Mana Disintegrators. }
  - { id: ability-drill, group: drill, kind: manual, label: Any drill for the ability, note: Blue Cheese omelette and a Perfectly-Cut Fuel Tank. }
  - { id: grimoire, group: tools, kind: item, item: GLOOMLOCK_GRIMOIRE, priority: optional, note: "Left-click ability costs 600 mana; covers the gap if the Wisp expires during Maniac Miner. Needs 900 to 1,500 mana." }
  - { id: scatha, group: pet, kind: pet, pet: { type: SCATHA, minTier: RARE, level: 100, item: UNALLOYED_SPEED } }
  - { id: kuudra, group: pet, kind: pet, pet: { type: KUUDRA, minTier: EPIC, level: 100 } }
  - { id: glossy-talisman, group: accessories, kind: accessory, item: GLOSSY_MINERAL_TALISMAN }
  - { id: relic, group: accessories, kind: accessory, item: POWER_RELIC, label: Mythic Relic of Power }
  - { id: eight-ball, group: accessories, kind: accessory, item: MAGIC_8_BALL }
  - { id: fungus-fortuna, group: progress, kind: essence, essence: CRIMSON, perk: fungus_fortuna, level: 10, note: Mycelium. }
  - { id: harena-fortuna, group: progress, kind: essence, essence: CRIMSON, perk: harena_fortuna, level: 10, note: Red Sand. }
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
---

## Mining Speed

- Strength 0.5 means every block instamines, so Mining Speed does not change the rate. Fortune and Spread do.

## Fortune

- Mining Fortune + Block Fortune.
- Crimson Essence perks: Fungus Fortuna (Mycelium) and Harena Fortuna (Red Sand).

## Setup

- Booster Cookie menu: Jump Boost and Rabbit effects off. Night Vision off.
- Will-o'-wisp at the coordinates above; mine inside its radius with the Promising Shovel.
- Maniac Miner on every cooldown, cast from a drill with the Blue Cheese omelette.
- Holding W with A or D gives about 2.3% more blocks.

## Sources

- [Block Strength](https://hypixelskyblock.minecraft.wiki/w/Block_Strength) on the official wiki.
