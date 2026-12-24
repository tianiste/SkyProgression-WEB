---
title: Coal
method: [COAL]
category: ores
summary: Coal Ore in the Crystal Hollows. Block data from the wiki, rates from the SkyProgression engine.
authors:
  - { id: skyprogression, role: Data page }
contributors:
  - { id: hypixel-wiki, role: Block data }
source: { name: SkyProgression engine and the official Hypixel SkyBlock Wiki }
updated: 2026-12-24
where: Crystal Hollows (the engine's default zone for Coal). The wiki also lists Coal Ore in the Coal Mine, Golemforge (the former Gold Mine), Gunpowder Mines and Dwarven Mines.
blocks:
  - "Coal Ore: Breaking Power 1, strength 30"
  - "Drop: 1 Coal; the wiki lists 4–6 in the Crystal Hollows, marked as needing confirmation"
  - "Hard Stone around it: Breaking Power 4, strength 50"
rates:
  - label: Test profile
    value: about 3.9M Coal / hour
    note: Mining Speed 7,250, Fortune 1,767 + 100 Ore Fortune, Spread 300, 82.5% efficiency.
    live: { items: [{ id: COAL, qty: 3900000 }] }
  - label: Assumed top setup
    value: about 8.3M Coal / hour
    note: Mining Speed above 9,001, Fortune + Ore Fortune about 2,700, Spread 400, 82.5% efficiency.
    live: { items: [{ id: COAL, qty: 8300000 }] }
ratesMeasured: Estimates from the SkyProgression rate model, not a measured session. Coal only; Hard Stone is not counted.
hotm:
  - label: HOTM tree
    hotm: 7
    tokens: 17
    tree: coal
    powder: { mithril: 8600000, gemstone: 19400000 }
requirements: []
---

## Mining Speed

- Ticks per block = round(30 × strength ÷ Mining Speed). 4 ticks is the floor unless you instamine.
- Since 11 November 2026, time spent on a block after it breaks carries over to the next block, capped by ping ([patch notes](https://hypixelskyblock.minecraft.wiki/w/Changelog/2026/November_11)). Real rates can sit a little above what whole ticks give.
- Coal Ore instamines above 1,800 Mining Speed on the ground.
- In the air, break time is ×5, so instamining needs above 9,000. Below that an airborne block takes 4 ticks.
- Hard Stone instamines above 1,500 on the ground, 7,500 in the air.

## Fortune

- Mining Fortune + Ore Fortune. Every 100 is one more set of drops.
- Mining Spread breaks extra blocks; the model assumes each is Coal Ore.

## Ability

- Mining Speed Boost: +300% Mining Speed for 20 s at level 3, 120 s cooldown.
- Maniac Miner: +5 / +10 / +15 Mining Fortune per block broken (cap 500) for 25 / 30 / 35 s, 120 s cooldown, 20 Mana per block. The tree below uses it.
- On the test profile the model puts Maniac Miner about 3% ahead of Mining Speed Boost.

## How the rate is modelled

- Efficiency 82.5%: the share of time spent breaking blocks. Lobby hops, travel and aiming are inside it.
- 8% of blocks mined in the air (from the Mining Cat Coal page; a route estimate).
- 1 Coal per block before Fortune. The wiki lists 4–6 in the Crystal Hollows but flags that figure as needing confirmation, so the model keeps 1. Read the numbers as a comparison between setups.
- On the test profile, reaching 9,001 Mining Speed adds about 20%.

## Sources

- [Block Strength](https://hypixelskyblock.minecraft.wiki/w/Block_Strength), [Breaking Power](https://hypixelskyblock.minecraft.wiki/w/Breaking_Power), [Ores](https://hypixelskyblock.minecraft.wiki/w/Ores), [Ore Fortune](https://hypixelskyblock.minecraft.wiki/w/Ore_Fortune) and [Heart of the Mountain](https://hypixelskyblock.minecraft.wiki/w/Heart_of_the_Mountain) on the official wiki.
- Rates and tick rules: the SkyProgression engine (`MethodRates`, docs/CALCULATIONS.md "Rates: Coal").
