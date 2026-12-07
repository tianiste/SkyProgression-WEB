---
title: Ores
category: ores
summary: Pure ore blocks in the Dwarven Mines and Crystal Hollows. Block data from the wiki; no rate model yet.
authors:
  - { id: skyprogression, role: Data page }
contributors:
  - { id: hypixel-wiki, role: Block data }
  - { id: the-ultimate-non, role: HOTM tree picture }
  - { id: koenigboohoo, role: HOTM tree guide }
source: { name: SkyProgression engine and the official Hypixel SkyBlock Wiki }
updated: 2026-12-07
where: Royal Mines and other parts of the Dwarven Mines, the Mines of Divan in the Crystal Hollows. Pure Quartz is in the Abandoned Quarry.
blocks:
  - "Pure Coal, Iron, Gold, Lapis, Emerald, Diamond, Quartz: strength 600"
  - "Breaking Power 3 (Pure Coal, Iron, Gold, Lapis, Diamond, Emerald, Redstone)"
  - "Drops per block: 5 Coal, Iron, Gold, Emerald or Quartz; 9 Lapis; 5 Diamond (9 in the Obsidian Sanctuary)"
ratesMeasured: No rate model for a mix of pure ores. The engine models Pure Gold on its own; see the Gold page.
hotm:
  - label: HOTM tree guide
    hotm: 7
    tokens: 15
    tree: ores
    powder: { mithril: 8600000, gemstone: 8300000 }
requirements: []
---

## Mining Speed

Pure ores, strength 600:

- 4 ticks (the floor) above 4,000 Mining Speed.
- Instamine above 36,000. In practice only during Mining Speed Boost, with 9,001+ base speed.
- Between those, Mining Speed changes nothing.

## Fortune

- Mining Fortune + Ore Fortune (wiki Ores: drops are "influenced by Mining Fortune and Ore Fortune").

## Ability

- Mining Speed Boost: +300% Mining Speed for 20 s at level 3, 120 s cooldown. Only helps here if it takes you past 36,000.
- Maniac Miner: +5 / +10 / +15 Mining Fortune per block broken (cap 500) for 25 / 30 / 35 s, 120 s cooldown. The tree below uses it.
- Pickobulus: throws the pickaxe and mines ores in a 3-block radius, 60 / 50 / 40 s cooldown.

## Rate

- Not modelled. For Pure Gold alone the engine estimates about 5.5M Gold / hour on its test profile (Mining Speed 7,250, Fortune 1,767 + 100 Ore Fortune, Spread 300, 65% efficiency). An estimate, not measured.

## Sources

- [Ores](https://hypixelskyblock.minecraft.wiki/w/Ores), [Block Strength](https://hypixelskyblock.minecraft.wiki/w/Block_Strength), [Breaking Power](https://hypixelskyblock.minecraft.wiki/w/Breaking_Power), [Ore Fortune](https://hypixelskyblock.minecraft.wiki/w/Ore_Fortune) and [Heart of the Mountain](https://hypixelskyblock.minecraft.wiki/w/Heart_of_the_Mountain) on the official wiki.
- Gold estimate and tick rules: the SkyProgression engine (docs/CALCULATIONS.md "Rates: Gold, End Stone, Cobblestone").
