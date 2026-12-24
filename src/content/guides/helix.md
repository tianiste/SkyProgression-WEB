---
title: Helix
category: foraging
summary: Helix logs on Torrhus Canyon. Toughness, two-colour cutting order, contest points, rates and gear tiers.
authors:
  - { id: skyprogression, role: Data page }
contributors:
  - { id: hypixel-wiki, role: Log and contest data }
source: { name: Official Hypixel SkyBlock Wiki and SkyProgression data }
updated: 2026-12-07
where: Torrhus Canyon (unlocked at HotF 4). Every tree on the island is Helix.
blocks:
  - "Toughness 150; branches have half. Logs can't be instabroken"
  - "Cutting order: beige wood first, then red. The wrong order sweeps 50% fewer logs"
  - "About 800 Sweep to cut it efficiently"
  - "Contest points: 9 per 100 Helix logs, 10 per Tree Gift (Miria)"
  - "Gives Desert Whispers, which pay for HotF perks in the upper tiers"
rates:
  - { label: Top setups, value: "50m to 65m coins per hour", note: "logs and drops only; community estimate" }
  - { label: With pet leveling, value: "95m to 100m coins per hour", note: "about 45m pet XP per hour valued at 1 coin per XP; community estimate" }
  - { label: Collection, value: "1.3m to 2.2m per hour", note: "depends on setup, ping and how many players share the route", live: { per: per hour from logs alone, items: [{ id: HELIX_LOG, qty: [1300000, 2200000] }] } }
ratesMeasured: Community estimates, not measured by SkyProgression. Ping matters more than on Fig or Mangrove; above about 150, those woods are usually better.
requirements:
  - { id: sweep-shards, tier: budget, group: attributes, kind: manual, label: All Sweep attributes maxed }
  - { id: helix-armor-budget, tier: budget, group: armor, kind: item, item: HELIX_ARMOR_CHESTPLATE, label: Helix armor with Sweep and fortune boosters }
  - { id: helix-axe-budget, tier: budget, group: axe, kind: item, item: HELIX_CHOPPER, label: Helix Chopper with Sweep and fortune boosters }
  - { id: pet-budget, tier: budget, group: pet, kind: any_of, label: Jade Dragon or Legendary Frog, options: [{ id: jade-budget, group: pet, kind: pet, pet: { type: JADE_DRAGON, minTier: LEGENDARY, level: 1 } }, { id: frog-budget, group: pet, kind: pet, pet: { type: FROG, minTier: LEGENDARY, level: 1 } }] }
  - { id: attributes-200, tier: max, group: attributes, kind: manual, label: "200 or more maxed attributes (280 for the top tier)" }
  - { id: max-armor, tier: max, group: armor, kind: manual, label: Fully upgraded Helix armor }
  - { id: max-axe, tier: max, group: axe, kind: manual, label: Fully upgraded axe }
  - { id: jade-dragon, tier: max, group: pet, kind: pet, pet: { type: JADE_DRAGON, minTier: LEGENDARY, level: 1 }, label: Jade Dragon }
  - { id: hotf-8, tier: max, group: progress, kind: manual, label: HotF 8 tree maxed }
  - { id: instant-felling, tier: max, group: other, kind: manual, label: All instant-felling sources (for example Two For One) }
  - { id: wisdom, tier: max, group: other, kind: manual, label: All Foraging Wisdom sources }
  - { id: leveling-pet, group: pet, kind: manual, priority: optional, label: "For pet leveling: a pet with a 50% foraging XP boost", note: "Paired with every other Sweep and fortune source and all Foraging and Taming Wisdom." }
---

## Cutting order

- Helix trees have two woods: beige (Stripped Birch Wood) and red (Stripped Mangrove Wood).
- Cut all the beige wood first, then the red.
- Breaking in the wrong order sweeps 50% fewer logs.
- `/treegifts` has a sweep details option that warns when the order is wrong.

## Toughness and ping

- Toughness 150 means each log takes several ticks even with high Sweep.
- Because logs take multiple ticks, server lag and ping change the rate.

## Whispers

- Helix Tree Gifts and logs give Desert Whispers; see [Heart of the Forest](/guides/heart-of-the-forest/).

## Sources

- [Toughness](https://hypixelskyblock.minecraft.wiki/w/Toughness), [Helix Log](https://hypixelskyblock.minecraft.wiki/w/Helix_Log), [Sweep](https://hypixelskyblock.minecraft.wiki/w/Sweep), [Starlyn Contest](https://hypixelskyblock.minecraft.wiki/w/Starlyn_Contest) and [Heart of the Forest](https://hypixelskyblock.minecraft.wiki/w/Heart_of_the_Forest) on the official wiki.
