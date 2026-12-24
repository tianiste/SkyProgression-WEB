---
title: Mithril
category: other
summary: Mithril Ore in the Dwarven Mines, Crystal Hollows and Glacite Tunnels. Block data from the wiki; no rate model yet.
authors:
  - { id: skyprogression, role: Data page }
contributors:
  - { id: hypixel-wiki, role: Block data }
source: { name: SkyProgression engine and the official Hypixel SkyBlock Wiki }
updated: 2026-12-08
where: Dwarven Mines, Crystal Hollows and Glacite Tunnels (wiki). In the Dwarven Mines and Glacite Tunnels, Mithril has a 2% chance to turn into Titanium (up to 7% with Titanium Insanium).
blocks:
  - "All Mithril: Breaking Power 4"
  - "Gray Wool, Cyan Terracotta: strength 500"
  - "Prismarine, Prismarine Bricks, Dark Prismarine: strength 800"
  - "Light Blue Wool: strength 1,500"
  - "Titanium Ore: Breaking Power 5, strength 2,000"
  - "Drops 1, 2 or 5 Mithril (and the same Mithril Powder) per block, more for the stronger variants"
ratesMeasured: No rate model for Mithril in the SkyProgression engine, so no rate here.
hotm:
  - label: HOTM tree
    hotm: 9
    tokens: 21
    tree: mithril
    powder: { mithril: 11100000, gemstone: 8700000, glacite: 2200000 }
requirements: []
---

## Mining Speed

| Block | 4 ticks above | Instamine above |
| --- | --- | --- |
| Gray Wool, Cyan Terracotta (500) | 3,333 | 30,000 |
| Prismarine (800) | 5,333 | 48,000 |
| Light Blue Wool (1,500) | 10,000 | 90,000 |
| Titanium (2,000) | 13,333 | 120,000 |

- Ticks per block = round(30 × strength ÷ Mining Speed); 4 is the floor unless you instamine.
- Since 11 November 2026, time spent on a block after it breaks carries over to the next block, capped by ping ([patch notes](https://hypixelskyblock.minecraft.wiki/w/Changelog/2026/November_11)). Real rates can sit a little above what whole ticks give.
- Speed for n ticks: above 30 × strength ÷ (n + 0.5).
- The wiki notes Light Blue Wool can't be instamined, even in the Crystal Hollows.

## Fortune

- Mining Fortune + Dwarven Metal Fortune (wiki: Dwarven Metal Fortune covers Mithril in all four mining areas, and Titanium).

## Ability

- Mining Speed Boost: +300% Mining Speed for 20 s at level 3, 120 s cooldown. It can move you across the tick thresholds above.
- Maniac Miner: +5 / +10 / +15 Mining Fortune per block broken (cap 500) for 25 / 30 / 35 s, 120 s cooldown. The tree below uses it.

## Sources

- [Mithril](https://hypixelskyblock.minecraft.wiki/w/Mithril), [Block Strength](https://hypixelskyblock.minecraft.wiki/w/Block_Strength), [Breaking Power](https://hypixelskyblock.minecraft.wiki/w/Breaking_Power), [Dwarven Metal Fortune](https://hypixelskyblock.minecraft.wiki/w/Dwarven_Metal_Fortune) and [Heart of the Mountain](https://hypixelskyblock.minecraft.wiki/w/Heart_of_the_Mountain) on the official wiki.
- Tick rule: the SkyProgression engine (docs/references/TICK-THRESHOLDS.md).
