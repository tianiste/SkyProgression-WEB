---
title: Foraging Progression
category: foraging
summary: Foraging upgrades in order, from Fig armor and a Figstone Splitter to Helix gear, every attribute and a Jade Dragon.
authors:
  - { id: skyprogression, role: Data page }
contributors:
  - { id: hypixel-wiki, role: Item data }
source: { name: Official Hypixel SkyBlock Wiki and SkyProgression data }
updated: 2026-12-07
where: Galatea for Fig and Mangrove, then Torrhus Canyon for Helix.
blocks:
  - "Early money: Fig on a normal profile, Mangrove as an alternative"
  - text: "Sweep first (to about 300), fortune after"
    callout: { label: May predate 0.27, note: "Patch 0.27 (4 Aug 2026) raised Fig toughness from 7 to 10. The 300 Sweep target may be from before that, so you might need more." }
  - "Jade Dragon as early as it is affordable"
  - "Foraging Wisdom raises pet XP, a large share of foraging profit"
rates: []
ratesMeasured: Order is roughly by value for money and is not fully optimized; prices change.
stages:
  - id: start
    title: "Stage 1: Fig armor, Figstone Splitter, first attributes"
    summary: Upgrades bought while cutting Fig, before the Jade Dragon.
  - id: post-fig
    title: "Stage 2: Helix gear and about 50 more attributes"
    summary: Move to Torrhus Canyon. Helix armor and axe, Helix attributes and the equipment upgrades.
  - id: jade
    title: "Stage 3: Jade Dragon and the rest"
    summary: The Jade Dragon makes Helix and Desert Whisper grinding much faster. Then every remaining attribute.
  - id: buffs
    title: Temporary buffs
    summary: Consumables kept active while foraging.
requirements:
  - { id: first-axe, stage: start, group: axe, kind: any_of, label: Figstone Splitter or better, options: [{ id: figstone-axe, group: axe, kind: item, item: FIGSTONE_AXE }, { id: helix-axe-owned, group: axe, kind: item, item: HELIX_CHOPPER }] }
  - { id: first-armor, stage: start, group: armor, kind: any_of, label: Fig armor or better, options: [{ id: fig-chest, group: armor, kind: item, item: FIG_CHESTPLATE }, { id: helix-chest-owned, group: armor, kind: item, item: HELIX_ARMOR_CHESTPLATE }] }
  - { id: axe-enchants, stage: start, group: axe, kind: manual, label: Efficiency V and First Impression V on your axe }
  - { id: frog, stage: start, group: pet, kind: any_of, label: Legendary Frog or better, options: [{ id: frog-pet, group: pet, kind: pet, pet: { type: FROG, minTier: LEGENDARY, level: 1 } }, { id: jade-owned, group: pet, kind: pet, pet: { type: JADE_DRAGON, minTier: LEGENDARY, level: 1 } }] }
  - { id: axe-stars, stage: start, group: axe, kind: manual, label: 5 stars on your axe }
  - { id: common-boosters, stage: start, group: armor, kind: manual, label: Common Sweep and Foraging Fortune Boosters on your armor and axe }
  - { id: moonglade-jewel, stage: start, group: axe, kind: manual, label: Moonglade Jewel on your axe }
  - { id: mangrove-gems, stage: start, group: armor, kind: manual, label: 4 Mangrove Gems on your armor }
  - { id: cloak-epic, stage: start, group: equipment, kind: item, item: DAVIDS_CLOAK, label: "David's Cloak at Epic rarity", note: Rarity rises with unique attributes; David shows the next threshold. Player lookup only checks that you own the cloak. }
  - { id: phanpyre, stage: start, group: attributes, kind: attribute, attribute: nocturnal_animal, label: Phanpyre shard maxed (Nocturnal Animal) }
  - { id: phanflare, stage: start, group: attributes, kind: attribute, attribute: moonglade_mastery, label: Phanflare shard maxed (Moonglade Mastery) }
  - { id: dreadwing, stage: start, group: attributes, kind: attribute, attribute: forest_essence, label: Dreadwing shard maxed (Essence of the Forest) }
  - { id: mochibear, stage: start, group: attributes, kind: attribute, attribute: strong_legs, label: Mochibear shard maxed (Strong Legs) }
  - { id: locket, stage: start, group: equipment, kind: any_of, label: Mangrove Locket or better, options: [{ id: locket-item, group: equipment, kind: item, item: MANGROVE_LOCKET }, { id: necklace-owned, group: equipment, kind: item, item: HONEYCOMB_NECKLACE }] }
  - { id: locket-boosters, stage: start, group: equipment, kind: manual, label: Common Sweep and Fortune Boosters on the locket }
  - { id: moonglade-artifact, stage: start, group: accessories, kind: accessory, item: MOONGLADE_ARTIFACT }
  - { id: forest-pledge, stage: start, group: armor, kind: manual, label: Forest Pledge V on your armor }
  - { id: bambloom, stage: start, group: attributes, kind: attribute, attribute: animal_expertise, label: Bambloom shard maxed (Animal Expertise) }
  - { id: ember, stage: start, group: attributes, kind: attribute, attribute: galatea_training, label: Ember shard maxed (Galatea Training) }
  - { id: hummingbird, stage: start, group: attributes, kind: attribute, attribute: chop, label: Hummingbird shard maxed (Chop) }
  - { id: wood-singularity, stage: start, group: axe, kind: manual, label: Wood Singularity on your axe }
  - { id: lumberjack-axed, stage: start, group: progress, kind: manual, label: Lumberjack and Axed perks maxed in the Forest Essence shop }
  - { id: flawless-citrine, stage: start, group: armor, kind: manual, label: Flawless Citrine gems in your armor and axe }
  - { id: absorb, stage: start, group: axe, kind: manual, label: Absorb on your axe, note: "Absorb X needs 25,000,000 logs since 0.27.1 (1 Sep 2026), down from 50,000,000." }
  - { id: belt, stage: start, group: equipment, kind: any_of, label: Moonglade Belt or better, options: [{ id: belt-item, group: equipment, kind: item, item: MANGROVE_VINE }, { id: safari-owned, group: equipment, kind: item, item: SAFARI_BELT }] }
  - { id: belt-boosters, stage: start, group: equipment, kind: manual, label: Common Sweep and Foraging Fortune Boosters on the belt }
  - { id: grippers, stage: start, group: equipment, kind: any_of, label: Mangrove Grippers or better, options: [{ id: grippers-item, group: equipment, kind: item, item: MANGROVE_GRIPPERS }, { id: bracelet-owned, group: equipment, kind: item, item: VEILSHROOM_BRACELET }] }
  - { id: grippers-boosters, stage: start, group: equipment, kind: manual, label: Common Sweep and Foraging Fortune Boosters on the grippers }
  - { id: fig-fortune-perk, stage: start, group: progress, kind: manual, label: First 20 levels of the Fig Fortune perk in Agatha's shop }
  - { id: cloak-mythic, stage: start, group: equipment, kind: manual, label: "David's Cloak at Mythic rarity", note: Rarity rises with unique attributes. }
  - { id: recomb, stage: start, group: armor, kind: manual, label: Recombobulate your axe and armor }
  - { id: crow, stage: start, group: attributes, kind: attribute, attribute: fig_sharpening, label: Crow shard maxed (Fig Sharpening) }
  - { id: pangolin, stage: start, group: attributes, kind: attribute, attribute: atomized_whispers, label: Pangolin shard maxed (Atomized Whispers) }
  - { id: bambuleaf, stage: start, group: attributes, kind: attribute, attribute: strong_arms, label: Bambuleaf shard maxed (Strong Arms) }
  - { id: sparrow, stage: start, group: attributes, kind: attribute, attribute: fig_collector, label: Sparrow shard maxed (Fig Collector) }
  - { id: piranha, stage: start, group: attributes, kind: attribute, attribute: moonglade_serendipity, label: Piranha shard maxed (Moonglade Serendipity) }
  - { id: beaconmite, stage: start, group: attributes, kind: attribute, attribute: beacon_zealot, label: Beaconmite shard maxed (Beacon Zealot) }
  - { id: wisdom-boosters, stage: start, group: armor, kind: manual, label: "Wisdom Boosters on your armor, axe and equipment" }
  - { id: forest-training, stage: start, group: progress, kind: manual, label: Forest Training perk maxed in the Forest Essence shop }
  - { id: safari-hunts, stage: post-fig, group: equipment, kind: item, item: SAFARI_BELT, note: "Upgraded through Critter Safari hunts. Best-in-slot belt." }
  - { id: tadgang, stage: post-fig, group: attributes, kind: attribute, attribute: unity_is_strength, label: Tadgang shard maxed (Unity is Strength) }
  - { id: cheapest-50, stage: post-fig, group: attributes, kind: manual, label: The cheapest 50 shards maxed, note: "See Foraging Attributes for tools that list the cheapest ones." }
  - { id: helix-chopper, stage: post-fig, group: axe, kind: item, item: HELIX_CHOPPER, note: Upgraded from your Figstone Splitter. }
  - { id: helix-boots, stage: post-fig, group: armor, kind: item, item: HELIX_ARMOR_BOOTS, note: Upgraded from your Fig Striders. }
  - { id: helix-helmet, stage: post-fig, group: armor, kind: item, item: HELIX_ARMOR_HELMET, note: Upgraded from your Fig Cap. }
  - { id: helix-leggings, stage: post-fig, group: armor, kind: item, item: HELIX_ARMOR_LEGGINGS, note: Upgraded from your Fig Trousers. }
  - { id: helix-chestplate, stage: post-fig, group: armor, kind: item, item: HELIX_ARMOR_CHESTPLATE, note: Upgraded from your Figmail. }
  - { id: firefox, stage: post-fig, group: attributes, kind: attribute, attribute: torrhus_mastery, label: Firefox shard maxed (Torrhus Mastery) }
  - { id: groundhog, stage: post-fig, group: attributes, kind: attribute, attribute: diurnal_animal, label: Groundhog shard maxed (Diurnal Animal) }
  - { id: puck, stage: post-fig, group: attributes, kind: attribute, attribute: forest_serendipity, label: Puck shard maxed (Forest Serendipity) }
  - { id: vulture, stage: post-fig, group: attributes, kind: attribute, attribute: helix_sharpening, label: Vulture shard maxed (Helix Sharpening), note: Large Sweep gain on Helix. }
  - { id: petalfall, stage: post-fig, group: axe, kind: manual, label: Petalfall V on your axe }
  - { id: uncommon-boosters, stage: post-fig, group: armor, kind: manual, label: "Uncommon Boosters on your axe, armor and equipment" }
  - { id: woodpecker, stage: post-fig, group: attributes, kind: attribute, attribute: forest_felling, label: Woodpecker shard maxed (Helix Timber) }
  - { id: torrid, stage: post-fig, group: attributes, kind: attribute, attribute: first_sweep, label: Torrid shard maxed (First Sweep) }
  - { id: perfect-citrine, stage: post-fig, group: armor, kind: manual, label: Perfect Citrine gems in your armor and axe }
  - { id: grizzly, stage: post-fig, group: attributes, kind: attribute, attribute: tough_claws, label: Grizzly Bear shard maxed (Tough Claws) }
  - { id: solar, stage: post-fig, group: attributes, kind: attribute, attribute: starlyn_training, label: Solar shard maxed (Starlyn Training) }
  - { id: honeycomb-necklace, stage: post-fig, group: equipment, kind: item, item: HONEYCOMB_NECKLACE, note: Crafted from your Mangrove Locket. }
  - { id: veilshroom-bracelet, stage: post-fig, group: equipment, kind: item, item: VEILSHROOM_BRACELET, note: Crafted from your Grippers. }
  - { id: majestic, stage: post-fig, group: equipment, kind: manual, label: Majestic reforge on your Safari Belt }
  - { id: karma, stage: post-fig, group: axe, kind: manual, label: Karma V on your Helix Chopper }
  - { id: karma-6, stage: post-fig, group: axe, kind: manual, label: Distant Echo on your Helix Chopper for Karma VI }
  - { id: cheapest-100, stage: post-fig, group: attributes, kind: manual, label: Another 100 of the cheapest attributes maxed, note: For the Apex Predator perk on the Jade Dragon. }
  - { id: jade-dragon, stage: jade, group: pet, kind: pet, pet: { type: JADE_DRAGON, minTier: LEGENDARY, level: 1 }, label: Jade Dragon, note: Buy as early as affordable. }
  - { id: relic, stage: jade, group: accessories, kind: accessory, item: POWER_RELIC, priority: optional, note: "Relic of Power with a Perfect Citrine: +6 Foraging Fortune (gems give half stats; +8 once all 12 Perfect gems make it Legendary)." }
  - { id: every-attribute, stage: jade, group: attributes, kind: manual, label: Every single attribute maxed }
  - { id: god-potion, stage: buffs, group: consumables, kind: manual, label: God Potion, note: +20 Foraging Wisdom plus Speed and Strength. }
  - { id: cookie, stage: buffs, group: consumables, kind: manual, label: Booster Cookie, note: "+25 Wisdom. Most useful once pet leveling with a Jade Dragon." }
  - { id: mason-jar, stage: buffs, group: consumables, kind: manual, label: Celestial Mason Jar, note: "Wisdom and fortune; low cost." }
---

## Why Sweep first

- Fig sells well above its NPC price, so early Fig money pays for most of Stage 1.
- About 300 Sweep makes Fig fast to cut; fortune only adds profit after that. (Route guidance, not a wiki figure. The wiki's Sweep table reaches the 20-log cap on Fig trunks at 234 Sweep.)
- If HotF is the bottleneck, raising David's Cloak rarity earlier gives Sweep without HotF.
- Helix needs as much Sweep as possible, which takes Forest Whispers (see [Heart of the Forest](/guides/heart-of-the-forest/)).

## Why wisdom matters

- Pet XP from foraging is a large part of profit; Foraging Wisdom raises it.
- Dragon pets, the Jade Dragon especially, are the usual pets to level.

## Related

- [Foraging Attributes](/guides/foraging-attributes/) for shard counts and fusion.
- [foragingstats.com](https://foragingstats.com) checks a profile for missed upgrades.

## Sources

- Item IDs and pets: SkyProgression's item data (Hypixel item API).
- [Absorb](https://hypixelskyblock.minecraft.wiki/w/Absorb), [Attributes](https://hypixelskyblock.minecraft.wiki/w/Attributes), [Sweep](https://hypixelskyblock.minecraft.wiki/w/Sweep), [Relic of Power](https://hypixelskyblock.minecraft.wiki/w/Relic_of_Power) and [Gemstone stats](https://hypixelskyblock.minecraft.wiki/w/Gemstone/Stats) on the official wiki.
