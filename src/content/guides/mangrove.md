---
title: Mangrove
category: foraging
summary: Mangrove logs in Galatea's wetlands. Toughness, cutting order, Sweep thresholds, contest points and gear tiers.
authors:
  - { id: skyprogression, role: Data page }
contributors:
  - { id: hypixel-wiki, role: Log and contest data }
source: { name: Official Hypixel SkyBlock Wiki and SkyProgression data }
updated: 2026-12-07
where: "Galatea's lower, flooded areas: Murkwater Loch, Westbound Wetlands, Moonglade's Edge, South Wetlands and North Wetlands."
blocks:
  - "Toughness 50 on trunk and roots; branches have half"
  - "Cutting order: branches, then trunk, then roots. The wrong order sweeps 50% fewer logs"
  - "About 350 Sweep to start, about 700 for contests or money"
  - "Contest points: 6 per 100 Mangrove logs, 10 per Tree Gift (Agatha)"
  - "NPC price 15 coins since 0.27 (Fig: 7)"
rates:
  - { label: Top setups, value: "50m to 55m coins per hour", note: community estimate, callout: { label: Rankings disagree, note: "The Foraging Quick Reference ranks Mangrove above Fig for profit, but the Fig page's top estimate (about 100m coins per hour) is about double this one. Neither has been measured." } }
  - { label: Starting setups, value: "about 20m coins per hour", note: community estimate }
  - { label: Collection, value: "600k to 1.1m per hour", note: "depends on setup, ping and how many players share the trees", live: { per: per hour from logs alone, items: [{ id: MANGROVE_LOG, qty: [600000, 1100000] }] } }
ratesMeasured: Community estimates, not measured by SkyProgression. Ping above about 150 lowers rates noticeably.
requirements:
  - { id: sweep-shards, tier: budget, group: attributes, kind: manual, label: All Sweep attributes maxed }
  - { id: fig-armor, tier: budget, group: armor, kind: item, item: FIG_CHESTPLATE, label: Fig armor with Sweep boosters }
  - { id: axe-budget, tier: budget, group: axe, kind: manual, label: Axe with Sweep boosters and Super Frenzy maxed }
  - { id: frog, tier: budget, group: pet, kind: pet, pet: { type: FROG, minTier: LEGENDARY, level: 1 }, label: Legendary Frog }
  - { id: attributes-150, tier: max, group: attributes, kind: manual, label: 150 or more maxed attributes }
  - { id: max-armor, tier: max, group: armor, kind: manual, label: Fully upgraded Fig armor }
  - { id: max-axe, tier: max, group: axe, kind: manual, label: Fully upgraded axe }
  - { id: jade-dragon, tier: max, group: pet, kind: pet, pet: { type: JADE_DRAGON, minTier: LEGENDARY, level: 1 }, label: Jade Dragon }
---

## Cutting order

- Branches (where they meet the leaves) first, then the trunk, then the roots in the water.
- Breaking in the wrong order sweeps 50% fewer logs.
- `/treegifts` has a sweep details option that warns when the order is wrong.

## Axe throwing

- Toughness 50 limits how many logs a throw clears.
- A thrown axe has a separate −50% Sweep penalty (Axe Toss in HotF removes it for 10 seconds).
- Cutting by hand is usually faster; a throw only helps to pick up a missed branch.

## Mangrove compared with Fig

| | Fig | Mangrove |
| --- | --- | --- |
| Trunk toughness | 10 | 50 |
| NPC price | 7 | 15 |
| Contest points per 100 logs | 3 | 6 |
| Cutting order | Trunk, then branches | Branches, trunk, roots |

## Sources

- [Toughness](https://hypixelskyblock.minecraft.wiki/w/Toughness), [Mangrove Log](https://hypixelskyblock.minecraft.wiki/w/Mangrove_Log), [Sweep](https://hypixelskyblock.minecraft.wiki/w/Sweep), [Starlyn Contest](https://hypixelskyblock.minecraft.wiki/w/Starlyn_Contest) and the [4 Aug 2026 changelog](https://hypixelskyblock.minecraft.wiki/w/Changelog/2026/August_4) on the official wiki.
