---
title: Mineshaft Gemstones
method: [SHAFTING]
category: gemstones
summary: Spawning Glacite Mineshafts from Tungsten or Mithril routes, then mining their gemstones with a Glacite Golem for extra Pristine per looted corpse. Block data from the wiki, setup and HOTM data from SkyProgression.
authors:
  - { id: skyprogression, role: Data page }
contributors:
  - { id: hypixel-wiki, role: Block data }
source: { name: SkyProgression data and the official Hypixel SkyBlock Wiki }
updated: 2026-12-08
notices:
  - status: stale
    date: 2026-10-28
    text: "The setup and spawning trees on this page date from before late October 2026 and have not been rechecked since; newer Shafting trees may do better."
where: The Glacite Tunnels to spawn shafts (Tungsten or Mithril routes, Pickobulus on Glacite clusters), then the Glacite Mineshafts themselves.
blocks:
  - "Gemstones (wiki strength): Opal, Amber, Jade, Sapphire, Amethyst 3,000 (Breaking Power 7); Topaz 3,500 (8); Jasper, Peridot, Onyx, Citrine, Aquamarine 4,000 (9); Ruby 2,500 (6)"
  - "Lapis corpses to mine a shaft: Jasper any; Opal or Amethyst 2+; Jade, Amber, Peridot, Sapphire 3+; Topaz, Ruby 4"
  - "Onyx, Citrine, Aquamarine shafts: corpses looted, gemstones skipped (slow and cheap)"
  - "Tungsten shafts: mined until 5 Suspicious Scrap"
rates:
  - { label: Maxed setup, value: about 50M to 80M coins per hour }
ratesMeasured: Player-reported range, not measured by SkyProgression. Swings from hour to hour with shaft luck and powder.
hotm:
  - label: Tungsten spawning tree
    hotm: 10
    cotm: 10
    powder: { mithril: 8611585, gemstone: 13476732, glacite: 13460756 }
    note: Minimum to start, Core of the Mountain included. 26.3M Glacite maxes every perk; 14.7M Gemstone adds Seasoned Mineman, 18.4M also Powder Buff.
  - label: Mithril spawning tree
    hotm: 10
    cotm: 10
    powder: { mithril: 11211843, gemstone: 13476732, glacite: 11649848 }
    note: Minimum to start, Core of the Mountain included. 27.2M Glacite maxes every perk. Gemstone as for the Tungsten tree.
  - label: "Shafting 1: Gemstone Mineshaft tree"
    hotm: 10
    tokens: 25
    cotm: 10
    tree: shafting-mineshaft
    powder: { mithril: 8750000, gemstone: 20200000, glacite: 20400000 }
    note: For mining out a Gemstone Mineshaft and killing Littlefoots. Minimum 10.7M Glacite (without No Stone Unturned and Steady Hand), plus 150k, 1.4M and 3M for Core of the Mountain 10.
  - label: "Shafting 2: Breaking Power 7 gems, Pickobulus Glacite"
    hotm: 10
    tokens: 25
    cotm: 10
    tree: shafting-bp7-picko
    powder: { mithril: 4050000, gemstone: 14400000, glacite: 25200000 }
    note: Spawning tree; corpses are looted with it. Minimum 12.1M Gemstone and 14.3M Glacite (without Blockhead, Crystalline, Vanguard Seeker), plus 150k, 1.4M and 3M for Core of the Mountain 10. Mineshaft Mayhem stays active in a shaft after a tree swap.
  - label: "Shafting 3: Breaking Power 7 gems, Mining Speed Boost Peridot"
    hotm: 10
    tokens: 25
    cotm: 10
    tree: shafting-bp7-msb
    powder: { mithril: 4050000, gemstone: 14400000, glacite: 25200000 }
    note: Spawning tree. Same minimum and omissions as Shafting 2, plus Core of the Mountain 10.
  - label: "Shafting 4: Breaking Power 7 gems, two Pickobulus Glacite and one Mining Speed Boost Peridot"
    hotm: 10
    tokens: 25
    cotm: 10
    tree: shafting-bp7-picko-msb
    powder: { mithril: 4050000, gemstone: 14400000, glacite: 22700000 }
    note: Spawning tree. Minimum 12.1M Gemstone and 11.8M Glacite (without Blockhead, Crystalline, Vanguard Seeker), plus Core of the Mountain 10.
  - label: "Shafting 5: Dwarven Metals, Mining Speed Boost"
    hotm: 10
    tokens: 25
    cotm: 10
    tree: dwarven-metals-msb
    powder: { mithril: 8750000, gemstone: 9700000, glacite: 20300000 }
    note: Spawning tree, same as Dwarven Metals. Minimum 7.4M Gemstone and 10.2M Glacite (without Blockhead, No Stone Unturned, Gifts from the Departed, Warm Heart), plus Core of the Mountain 10.
requirements:
  - id: armor
    group: armor
    kind: item
    item: DIVAN_CHESTPLATE
    label: 4/4 Armor of Divan
    note: "Every gemstone slot unlocked. Upgrades in order: Wisdom V, Ice Cold V, 4 Divan's Powder Coatings."
    modifiers:
      - { kind: recomb }
      - { kind: reforge, id: jaded }
      - { kind: note, text: Perfect gemstones in every slot }
  - id: drill-start
    tier: budget
    group: drill
    kind: item
    item: TITANIUM_DRILL_4
    modifiers:
      - { kind: recomb }
      - { kind: reforge, id: glacial }
      - { kind: gem, gem: AMBER, quality: PERFECT }
      - { kind: gem, gem: JADE, quality: PERFECT }
      - { kind: gem, gem: TOPAZ, quality: PERFECT }
      - { kind: applied, item: POLARVOID_BOOK, count: 5 }
      - { kind: drill_part, slot: tank, item: PERFECTLY_CUT_FUEL_TANK }
      - { kind: drill_part, slot: engine, item: AMBER_POLISHED_DRILL_ENGINE }
      - { kind: drill_part, slot: module, item: GOBLIN_OMELETTE_BLUE_CHEESE }
      - { kind: enchant, id: ultimate_flowstate, level: 3 }
      - { kind: enchant, id: compact, level: 1 }
      - { kind: enchant, id: efficiency, level: 10 }
      - { kind: enchant, id: experience, level: 3 }
      - { kind: enchant, id: fortune, level: 4 }
      - { kind: enchant, id: lapidary, level: 5 }
      - { kind: enchant, id: prismatic, level: 5 }
      - { kind: enchant, id: smelting_touch, level: 1 }
  - id: drill-divan
    tier: max
    group: drill
    kind: item
    item: DIVAN_DRILL
    note: Same upgrades as the Titanium drill, with Perfect Jade and Amber. Lustrous instead of Glacial gives 13-tick Jasper but less on other gemstones.
    modifiers:
      - { kind: recomb }
      - { kind: reforge, id: glacial }
      - { kind: gem, gem: JADE, quality: PERFECT }
      - { kind: gem, gem: AMBER, quality: PERFECT }
      - { kind: applied, item: DIVAN_POWDER_COATING }
      - { kind: enchant, id: paleontologist, level: 5 }
  - id: drill-spawning
    tier: max
    group: drill
    kind: item
    item: DIVAN_DRILL
    label: Second Divan's Drill for spawning shafts
    priority: optional
    note: As the first, with Sunny Side instead of Blue Cheese, Jade instead of Topaz and Lustrous instead of Glacial. Outside shafts only.
    modifiers:
      - { kind: reforge, id: lustrous }
      - { kind: drill_part, slot: module, item: GOBLIN_OMELETTE_SUNNY_SIDE }
  - { id: titanium-equipment, tier: budget, group: equipment, kind: manual, label: "Titanium Necklace, Cloak and Belt with Dwarven Handwarmers", note: All Blazing; the Handwarmers recombobulated. }
  - { id: pendant, tier: max, group: equipment, kind: item, item: DIVAN_PENDANT, modifiers: [{ kind: recomb }, { kind: reforge, id: blazing }, { kind: gem, gem: JADE, quality: PERFECT }, { kind: gem, gem: AMBER, quality: PERFECT }, { kind: applied, item: DIVAN_POWDER_COATING }] }
  - { id: gemstone-equipment, tier: max, group: equipment, kind: manual, label: Gemstone equipment in place of Titanium, note: Recombobulated. }
  - { id: golem, group: pet, kind: pet, pet: { type: GLACITE_GOLEM, minTier: LEGENDARY, level: 100, item: PET_ITEM_QUICK_CLAW }, note: +1 Pristine per looted corpse in a shaft. Bejeweled Collar as the first item. }
  - { id: scatha, group: pet, kind: pet, pet: { type: SCATHA, minTier: EPIC, level: 100, item: PET_ITEM_QUICK_CLAW }, note: For shafts with no Lapis corpses. Legendary is stronger. Bejeweled Collar as the first item. }
  - { id: bal, group: pet, kind: pet, priority: optional, pet: { type: BAL, minTier: LEGENDARY, level: 100 }, note: "No ability cooldown reduction since patch 0.27 (4 Aug 2026), so swapping to it before the ability no longer helps." }
  - { id: mammoth, group: pet, kind: pet, priority: optional, pet: { type: MAMMOTH, minTier: LEGENDARY, level: 100, item: DWARF_TURTLE_SHELMET }, note: Clears mobs without gaining Cold. }
  - { id: leveling-pet, group: pet, kind: manual, label: A pet you level for profit, note: Levelled while spawning shafts. }
  - { id: gauntlet, group: tools, kind: item, item: GEMSTONE_GAUNTLET, note: Fully enchanted with Fine gemstones. }
  - { id: aotv, group: tools, kind: item, item: ASPECT_OF_THE_VOID, note: With Etherwarp. }
  - { id: leaping-sword, group: tools, kind: manual, label: Leaping Sword or Silk-Edge Sword }
  - { id: rod, group: tools, kind: manual, label: Any fishing rod, note: For autopet rules. }
  - { id: relic, tier: max, group: accessories, kind: accessory, item: POWER_RELIC, modifiers: [{ kind: recomb }, { kind: note, text: Full Perfect gemstones }] }
  - { id: chicken, group: accessories, kind: accessory, item: FRIED_FROZEN_CHICKEN }
  - { id: metal-talisman, group: accessories, kind: accessory, item: DWARVEN_METAL }
  - { id: glossy-talisman, tier: max, group: accessories, kind: accessory, item: GLOSSY_MINERAL_TALISMAN }
  - { id: reaper-peppers, group: consumables, kind: consumable, item: REAPER_PEPPER, count: 5 }
  - { id: campfires, group: consumables, kind: manual, label: Portable Campfires, priority: optional, note: Lower Cold. Pay off in Jasper shafts with 2 to 4 Lapis corpses. }
  - { id: frozen-skin, group: progress, kind: essence, essence: ICE, perk: frozen_skin, level: 5 }
  - { id: cotm, group: hotm, kind: hotm, perk: core_of_the_mountain, level: 10, note: "Maxed first, for its Mineshaft chance and 2 extra tokens." }
  - { id: surveyor, group: hotm, kind: hotm, perk: surveyor, level: max }
  - { id: steady-hand, group: hotm, kind: hotm, perk: steady_hand, level: max }
  - { id: warm-heart, group: hotm, kind: hotm, perk: warm_heart, level: max }
  - { id: rags-to-riches, group: hotm, kind: hotm, perk: rags_to_riches, level: max }
  - { id: eager-adventurer-perk, group: hotm, kind: hotm, perk: eager_adventurer, level: max }
  - { id: mining-master, group: hotm, kind: hotm, perk: mining_master, level: max }
---

## What decides the rate

- Mineshaft Mayhem roll (ability cooldown is the best roll).
- Shaft spawn speed and shaft type.
- Fortunate Freezing event active or not.
- Number of Lapis corpses. Umber and Tungsten corpses (opened with keys) are left out here.

## Spawning shafts

| Route | Pickobulus on | Result |
| --- | --- | --- |
| Tungsten | Large Glacite clusters | Steady spawns, Tungsten income, Tungsten shafts to mine |
| Mithril (Titanium taken when it spawns) | Glacite clusters | Fastest spawns, more Jasper and high-corpse shafts; higher variance |

- Entering a Mineshaft resets the pickaxe ability cooldown: spawn with Pickobulus, switch the ability to Mining Speed Boost, enter, cast.

## Pets

- Legendary Glacite Golem, level 100: +1 Pristine per corpse looted in the shaft. Ahead of Scatha from the first corpse.
- Scatha: shafts with no Lapis corpses (Jasper, for example).
- Tungsten shafts: the pet being levelled.
- Bal: no cooldown reduction since patch 0.27 (4 Aug 2026).

## Autopet rules

1. Fishing hook throw → levelling pet unless equipped (also for claiming commissions).
2. Combat XP gain → level 100 Mammoth, except outside a Mineshaft (no Cold from mob damage).
3. Gemstone collection gain → level 100 Glacite Golem, except outside a Mineshaft (Scatha in shafts with no corpses).
4. Mining XP gain → levelling pet, except outside the Dwarven Mines.

## Choosing a pet to level

- Coins per pet XP = (lowest level 100 price − lowest level 1 price) ÷ XP from level 1 to 100.
- Most Legendary pets need 25,353,230 XP to reach level 100.
- Example: a Jerry bought at 2M and sold at 20M → about 0.71 coins per XP.

## Upgrade order

| # | Upgrade |
| --- | --- |
| 1 | Frozen Skin maxed (Ice Essence shop) |
| 2 | Wisdom V on the Armor of Divan |
| 3 | Ice Cold V on the Armor of Divan |
| 4 | Fried Frozen Chicken |
| 5 | Dwarven Metal Talisman |
| 6 | Paleontologist V on the Titanium drill |
| 7 | Divan's Powder Coating on the Titanium drill |
| 8 | Quick Claw on the Glacite Golem |
| 9 | Quick Claw on Scatha |
| 10 | Divan's Alloy, forge a Divan's Drill |
| 11 | Perfect Jade and Amber in the Divan's Drill |
| 12 | Relic of Power, recombobulated, full Perfect gemstones |
| 13 | Pendant of Divan |
| 14 | Recombobulate the Pendant |
| 15 | Blazing on the Pendant |
| 16 | Perfect Jade and Amber in the Pendant |
| 17 | 5 Reaper Peppers |
| 18 | Divan's Powder Coating on all four armor pieces |
| 19 | Divan's Powder Coating on the Pendant |
| 20 | Glossy Mineral Talisman |
| 21 | Gemstone equipment in place of Titanium |
| 22 | Recombobulate the equipment |
| 23 | Optional: Lustrous on the Divan's Drill |
| 24 | Optional: a second Divan's Drill for spawning |

## Sources

- [Block Strength](https://hypixelskyblock.minecraft.wiki/w/Block_Strength), [Glacite Mineshaft](https://hypixelskyblock.minecraft.wiki/w/Glacite_Mineshaft) and [Glacite Golem](https://hypixelskyblock.minecraft.wiki/w/Glacite_Golem_Pet) on the official wiki.
