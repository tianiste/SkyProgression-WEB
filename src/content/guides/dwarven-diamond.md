---
title: Dwarven Diamond
category: ores
summary: Pure Diamond veins in the Dwarven Mines, mined with Maniac Miner on an Etherwarp route. Block data from the wiki, setup and HOTM data from SkyProgression.
authors:
  - { id: skyprogression, role: Data page }
contributors:
  - { id: hypixel-wiki, role: Block and pet data }
source: { name: SkyProgression data and the official Hypixel SkyBlock Wiki }
updated: 2026-12-24
where: Pure Diamond veins in the Dwarven Mines, linked by Etherwarp.
blocks:
  - "Pure Diamond: Breaking Power 3, strength 600"
  - "4 ticks above 4,000 Mining Speed; instamine above 36,000 (60 × strength)"
  - "Highest Mining Fortune: 1,878 with 110 Ore Fortune and no temporary buffs; 1,953 with Filet O' Fortune, a Cacao Truffle and the Magic 8 Ball"
rates:
  - { label: Diamond, value: about 4M to 6.5M per hour, note: "Reported before 0.28. Pure Diamond now drops 4 instead of 5, so the coins below use four fifths of it.", live: { items: [{ id: DIAMOND, qty: [3200000, 5200000] }] } }
ratesMeasured: Player-reported range with Maniac Miner, not measured by SkyProgression. Setup chosen to also work on Ironman profiles.
hotm:
  - label: Max Spread and Fortune
    hotm: 7
    tokens: 15
    powder: { mithril: 6759480, gemstone: 4600500 }
  - label: HOTM tree (shared ore tree)
    hotm: 7
    tokens: 15
    cotm: 2
    tree: ores
    powder: { mithril: 8650000, gemstone: 8300000 }
    note: Same tree as Ores. Without Speedy Mineman it needs 8.6M Mithril, 4.7M Gemstone and 14 tokens, plus 50k for Core of the Mountain 2.
requirements:
  - id: drill-budget
    tier: budget
    group: drill
    kind: item
    item: TITANIUM_DRILL_2
    modifiers: [{ kind: reforge, id: stellar }]
  - id: drill-max
    tier: max
    group: drill
    kind: item
    item: DIVAN_DRILL
    modifiers: [{ kind: recomb }, { kind: reforge, id: lustrous }]
  - id: drill-upgrades
    group: drill
    kind: manual
    label: Drill upgrades for either drill
    note: "Perfectly-Cut Fuel Tank, Amber-Polished Drill Engine, Blue Cheese omelette, Fortune IV, Perfect gemstones (Jade in the universal slot on a DR-X655 or better), Compact X, 5 Polarvoid Books. Optional second drill for the ability: Blue Cheese and at least a Gemstone Fuel Tank."
  - id: armor
    group: armor
    kind: manual
    label: 1/4 Armor of Divan and 3/4 Glossy Mineral
    note: "All Jaded with Wisdom V. The Divan's piece has a Perfect Jade and a coating. Alternatives: 4/4 Mineral, or a 2/4 mix."
  - { id: titanium-equipment, tier: budget, group: equipment, kind: manual, label: 4/4 Titanium equipment, note: Set bonus included. }
  - { id: belt, tier: max, group: equipment, kind: item, item: JADE_BELT, modifiers: [{ kind: recomb }, { kind: reforge, id: blazing }] }
  - { id: cloak, tier: max, group: equipment, kind: item, item: SAPPHIRE_CLOAK, modifiers: [{ kind: recomb }, { kind: reforge, id: blazing }] }
  - { id: gloves, tier: max, group: equipment, kind: item, item: DWARVEN_HANDWARMERS, modifiers: [{ kind: recomb }, { kind: reforge, id: blazing }] }
  - { id: pendant, tier: max, group: equipment, kind: item, item: DIVAN_PENDANT, modifiers: [{ kind: recomb }, { kind: reforge, id: blazing }, { kind: applied, item: DIVAN_POWDER_COATING }] }
  - { id: scatha-budget, tier: budget, group: pet, kind: pet, pet: { type: SCATHA, minTier: RARE, level: 100, item: PET_ITEM_QUICK_CLAW }, note: "Rare to Legendary (Autopet: Mining XP gain to Scatha). Bejeweled Collar as the first item." }
  - { id: scatha-max, tier: max, group: pet, kind: pet, pet: { type: SCATHA, minTier: RARE, level: 100, item: HEPHAESTUS_RELIC }, note: "Hephaestus Relic adds 50% to the pet's base stats, including Scatha's 125 Mining Fortune (wiki)." }
  - { id: bal, group: pet, kind: pet, priority: optional, pet: { type: BAL, minTier: LEGENDARY, level: 100 }, note: "100 base Mining Fortune. No cooldown reduction since patch 0.27 (4 Aug 2026)." }
  - { id: aotv, group: tools, kind: item, item: ASPECT_OF_THE_VOID, note: "With Etherwarp. Required for the route." }
  - { id: sacks, group: tools, kind: manual, label: 1 Large Mining Sack and 1 to 3 Large Enchanted Mining Sacks }
  - { id: glossy-talisman, group: accessories, kind: accessory, item: GLOSSY_MINERAL_TALISMAN, note: Or the Mineral Talisman. }
  - { id: relic, group: accessories, kind: accessory, item: POWER_RELIC, modifiers: [{ kind: recomb }, { kind: note, text: Perfect gemstones }] }
  - { id: eight-ball, group: accessories, kind: accessory, item: MAGIC_8_BALL, priority: optional }
  - { id: magical-power, group: accessories, kind: manual, label: "450+ Magical Power, Sighted or Bizarre power stone, Intelligence tunings", note: "Maniac Miner: 2,000 Intelligence for its full Fortune (1,333 with Blue Cheese; 1,000 and 667 with Ultimate Wise), plus more for flux and teleports." }
  - { id: ore-oats, group: consumables, kind: consumable, item: DWARVEN_OS_ORE_OATS, count: 5 }
  - { id: filet, group: consumables, kind: consumable, item: FILET_O_FORTUNE }
  - { id: truffle, group: consumables, kind: manual, label: Refined Dark Cacao Truffle }
  - { id: hotm-7, group: hotm, kind: skill, skill: HOTM, level: 7 }
---

## Mining Speed

| Ticks | Mining Speed above |
| --- | --- |
| 5 | 3,273 |
| 4 | 4,000 |
| 1 (instamine) | 36,000 |

- Ticks per block = round(30 × strength ÷ Mining Speed), 4 at minimum unless instamined.
- Since 11 November 2026, time spent on a block after it breaks carries over to the next block, capped by ping ([patch notes](https://hypixelskyblock.minecraft.wiki/w/Changelog/2026/November_11)). Real rates can sit a little above what whole ticks give.

## Route

- Etherwarp (Aspect of the Void) from vein to vein; Maniac Miner on every cooldown.
- Routes range from 3 to 5 veins per loop. A no-Etherwarp route exists for 4/4 refined Mineral armor.

## Mana

| Mana | Teleports |
| --- | --- |
| about 2,000 with a flux | one regen tick per teleport |
| about 2,800 | no flux or flare needed |

- Ways to keep teleports steady: Ultimate Wise V on the drill, an Overflux placed mid-route, or a tier 2–3 Blaze Flare.
- Maniac Miner's full Fortune needs 2,000 Intelligence (1,333 with Blue Cheese; 1,000 and 667 with Ultimate Wise).

## Recombobulator order

1. Drill
2. Armor of Divan piece
3. Relic of Power
4. Mineral or Glossy Mineral armor
5. Equipment

## Pets

- Scatha: 125 base Mining Fortune ([Scatha](https://hypixelskyblock.minecraft.wiki/w/Scatha_Pet)).
- Bal: 100 base Mining Fortune. Since patch 0.27 (4 Aug 2026) it no longer lowers pickaxe ability cooldown ([Bal](https://hypixelskyblock.minecraft.wiki/w/Bal_Pet)).
- Pet items: Quick Claw, or Hephaestus Relic (+50% base stats, so it raises Scatha's Fortune) ([Quick Claw](https://hypixelskyblock.minecraft.wiki/w/Quick_Claw), [Hephaestus Relic](https://hypixelskyblock.minecraft.wiki/w/Hephaestus_Relic)). Minos Relic boosts combat stats only since patch 0.24.1 ([Minos Relic](https://hypixelskyblock.minecraft.wiki/w/Minos_Relic)).

## Updates since the guide

- 8 December 2026: Pure Diamond drops 4, down from 5 ([0.28 patch notes](https://hypixelskyblock.minecraft.wiki/w/Changelog/2026/December_8)). The reported Diamond per hour is from before that.

## Sources

- [Block Strength](https://hypixelskyblock.minecraft.wiki/w/Block_Strength) and [Breaking Power](https://hypixelskyblock.minecraft.wiki/w/Breaking_Power) on the official wiki.
