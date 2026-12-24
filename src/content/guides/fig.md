---
title: Fig
category: foraging
summary: Fig logs on Galatea. Toughness, cutting order, contest points and the gear tiers used for it.
authors:
  - { id: skyprogression, role: Data page }
contributors:
  - { id: hypixel-wiki, role: Log and contest data }
source: { name: Official Hypixel SkyBlock Wiki and SkyProgression data }
updated: 2026-12-07
where: Galatea. Fig is the first tree in the foraging tutorial.
blocks:
  - "Toughness 10 on the trunk; branches have half the trunk's toughness"
  - "Cutting order: trunk first, then branches. The wrong order sweeps 50% fewer logs"
  - "Contest points: 3 per 100 Fig logs, 10 per Tree Gift (Agatha)"
  - "Lowest toughness of the three Galatea-era woods, so the least Sweep is needed"
rates:
  - { label: Top setups, value: "about 100m coins per hour", note: "about 3.5m Fig collection per hour; community estimate", callout: { label: Rankings disagree, note: "The Foraging Quick Reference ranks Mangrove above Fig for profit, but this estimate is about double the Mangrove page's top figure (50m to 55m). Neither has been measured." }, live: { per: per hour from logs alone, items: [{ id: FIG_LOG, qty: 3500000 }] } }
  - { label: Mid setups, value: "about 60m coins per hour", note: community estimate }
  - { label: Agatha contest, value: "700k to 800k logs", note: with a good setup; community estimate }
ratesMeasured: Community estimates, not measured by SkyProgression. Rates depend on route, ping and setup.
requirements:
  - { id: fig-armor, tier: budget, group: armor, kind: item, item: FIG_CHESTPLATE, label: Fig armor }
  - { id: figstone-budget, tier: budget, group: axe, kind: item, item: FIGSTONE_AXE, label: Figstone Splitter }
  - { id: any-pet, tier: budget, group: pet, kind: manual, label: A foraging pet }
  - { id: few-shards, tier: budget, group: attributes, kind: manual, label: Sweep attributes maxed where cheap }
  - { id: aotv, tier: max, group: tools, kind: any_of, label: AOTV or AOTE with Etherwarp Conduit, options: [{ id: aotv-item, group: tools, kind: item, item: ASPECT_OF_THE_VOID }, { id: aote-item, group: tools, kind: item, item: ASPECT_OF_THE_END }] }
  - { id: groovy-armor, tier: max, group: armor, kind: manual, label: "Fig armor with Groovy reforge and boosters" }
  - { id: figstone-max, tier: max, group: axe, kind: item, item: FIGSTONE_AXE, label: Fully upgraded Figstone Splitter }
  - { id: every-attribute, tier: max, group: attributes, kind: manual, label: All foraging attributes maxed }
  - { id: jade-dragon, tier: max, group: pet, kind: pet, pet: { type: JADE_DRAGON, minTier: LEGENDARY, level: 1 }, label: Jade Dragon }
---

## Cutting order

- Trunk first, then branches.
- Breaking in the wrong order sweeps 50% fewer logs.
- `/treegifts` has a sweep details option that shows trunk and branch parts and warns in chat when the order is wrong.

## Method

- Big Fig trees give more logs per teleport than small ones; see [Big Fig Trees](/guides/big-fig-trees/).
- Jump Boost (for example from a God Potion) lets you clear the trunk in one jump; Etherwarp onto a branch for the rest.
- Routes are lists of waypoints between big trees.

## Game changes

| Date | Patch | Change |
| --- | --- | --- |
| 4 Aug 2026 | 0.27 | Fig toughness 7 → 10 |
| 6 Oct 2026 | 0.27.2 | Galatea weather: Moonfall +10 Foraging Fortune; Fog +25 Foraging Fortune and +10% Forest Whispers |

## Related

- Next woods: [Mangrove](/guides/mangrove/), [Helix](/guides/helix/).
- Gear order: [Foraging Progression](/guides/foraging-progression/).

## Sources

- [Toughness](https://hypixelskyblock.minecraft.wiki/w/Toughness), [Fig Log](https://hypixelskyblock.minecraft.wiki/w/Fig_Log), [Sweep](https://hypixelskyblock.minecraft.wiki/w/Sweep), [Starlyn Contest](https://hypixelskyblock.minecraft.wiki/w/Starlyn_Contest) and the [4 Aug 2026 changelog](https://hypixelskyblock.minecraft.wiki/w/Changelog/2026/August_4) on the official wiki.
