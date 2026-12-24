---
title: Fishing Stats and Formulas
category: fishing-basics
summary: What each fishing stat does, the wiki's formulas and caps, and where the stat comes from.
authors:
  - { id: skyprogression, role: Data page }
contributors:
  - { id: hypixel-wiki, role: Stat data }
source: { name: Official Hypixel SkyBlock Wiki and SkyProgression data }
updated: 2026-12-24
where: Applies everywhere you fish. Caps and island rules are listed per stat.
blocks:
  - "Sea Creature Chance: base 20, 100 means every catch is a sea creature; ÷4 on your Private Island and the Garden"
  - "Fishing Speed cap: 300 by default, 100 in the Hub, 200 in the Backwater Bayou, 250 in the Lotus Atoll, 350 on the Crimson Isle"
  - "Double Hook Chance: base 0, max 100"
  - "Trophy Chance: capped at 150 (×2.5 on each fish's base chance)"
  - "Treasure Hook turns off Sea Creature Chance and Double Hook Chance without changing the numbers"
requirements: []
---

## Sea Creature Chance

Chance that a catch is a sea creature. Base 20; 100 or more is a sea creature every time.

| Source | Value |
| --- | --- |
| Rods | Rod of the Sea 15, Hellfire 20, Inferno 15, Rod of Legends 12, Magma / Topaz 10 |
| Armor sets (4 pieces) | Magma Lord 18 (+0.5 set bonus), Thunder 16, Lava Sea Creature 12, Shark Scale 10, Abyssal / Diver's / Backwater / Sponge 8 |
| Necklaces | Magma Lord 2.5, Thunderbolt 1.5, Delirium / Backwater / Frozen Amulet 1 |
| Pets | Dolphin up to 15, Ammonite up to 15, Megalodon up to 10 (20 in the Fishing Festival), Penguin up to 10, Baby Yeti 5 |
| Accessories | Odger's Diamond Tooth 2, Emperor's Artifact 1.5, Seal Ring 1, Sea Creature Artifact 0.3 |
| Bait | Spiked 6, Frozen 8 / Ice 4 (Jerry's Workshop), Glowy Chum 2 |
| Enchantments | Angler +1 per level (VI), Expertise +0.6 per level (X) |
| Attribute | Creature Fisher 5 |
| Pet items | Hephaestus Souvenir 10, Washed-up Souvenir 5 |

## Fishing Speed

Shortens the wait before a bite. From the wiki (marked outdated there; the scaling changed in 0.27.2):

- Base ticks: random between 200 and 400 − 200 × Lure reduction.
- Ticks = base − (Fishing Speed ÷ cap × base). At or above the cap, ticks = 0. Flash proc: 1 tick.
- Seconds = ticks ÷ 20. The 1–4 s after the bite doesn't change with Fishing Speed.

| Source | Value |
| --- | --- |
| Rods | Rod of the Sea 80, Rod of Legends 65, Hellfire 60, Inferno 50, Magma / Topaz 40 |
| Pets | Flying Fish 80 (Legendary, Mythic), Baby Yeti 50, Spinosaurus 50, Megalodon 40, Hermit Crab 20 (+40 for 30 s after treasure), Dolphin +10 per player nearby (max 5) |
| Bait | Worm 60 (Crystal Hollows), Fish 45, Whale 30, Minnow 25, Hot 15, Corrupted −50% |
| Armor | Hunter sets up to +40 (stars), Froggles 1–4, Tiki Mask 10 (Hotspot), Salmon Mask 10 (in water) |
| Accessories | Fish Affinity Talisman 10, Hotspot Artifact 10 (in a Hotspot), Agarimoo Artifact 3 |
| Rod parts | Speedy Line 10, Hotspot Sinker 15 (in a Fishing Speed Hotspot) |
| Enchantment | Piscary +1 per level (VII) |
| Attributes | Fishing Speed 30, plus Lake / Forest / Cave Fishing 30 on their island type |

## Double Hook Chance

Chance to catch two sea creatures at once. Base 0, max 100.

| Source | Value |
| --- | --- |
| Giant Fishing Rod | 10 |
| Titan Line | 2 |
| Bayou / Loch / Crimson Hook attributes | 5 each, on their island type |
| Burnt Texts (pet item) | 5, but −50 Fishing Speed |
| Tiki Mask, Hotspot Sinker | 2 each, in a Hotspot |
| Ammonite pet | +0.5 per HOTM level in the Crystal Hollows |
| Mayor Marina (Double Trouble) | +0.1 per Sea Creature Chance |

## Treasure Chance

Chance of treasure when the catch isn't a sea creature. Base 0; Fishing levels give +0.1 each (+5 at 50).

| Source | Value |
| --- | --- |
| Luck of the Sea | +0.5 per level (VII: 3.5) |
| Bait | Golden 4, Treasure 2.5 |
| Junk Sinker | 10 in the Backwater Bayou (turns treasure into junk) |
| Armor | Stereo Pants 1, Abyssal up to 2.5 / Diver's up to 1.5 underwater, Backwater 0.4 |
| Attributes | Treasure Fisher 1, Bayou Treasure 1 (Backwater Bayou) |
| Other | Frozen Amulet 0.5, Challenging Rod 0.5, Treacherous reforge 1, Seal pet up to 1 |

## Trophy Chance

Multiplies each Trophy Fish's base chance: base × (1 + Trophy Chance ÷ 100). Cap 150. It doesn't change tier odds. Full source list on the [Trophy Fishing](/guides/trophy-fishing/) page.

## Fishing Wisdom

Fishing XP × (1 + Fishing Wisdom ÷ 100). No cap given.

| Source | Value |
| --- | --- |
| Mayor Marina (public islands) | 50 |
| Squid pet (Legendary, level 100) | 30 |
| Booster Cookie | 25 |
| Expertise | +2 per level (X: 20) |
| Fishing XP Boost potion | 5 / 10 / 20 |
| Sea Wisdom attribute | 5 |

## Fishing enchantments

| Enchantment | Max | Effect |
| --- | --- | --- |
| Angler | VI | +1 Sea Creature Chance per level |
| Expertise | X | +0.6 Sea Creature Chance and +2 Fishing Wisdom per level |
| Piscary | VII | +1 Fishing Speed per level |
| Luck of the Sea | VII | +0.5 Treasure Chance per level |
| Blessing | VI | +2% chance per level for Great or Outstanding treasure |
| Caster | VI | +5% chance per level not to use bait |
| Charm | VI | +2% chance per level for a higher Trophy Fish tier |
| Corruption | V | +1% chance per level of a Corrupted sea creature |
| Frail | VII | Sea creatures spawn with 2.5% less health per level |
| Lure | VI | 5% shorter maximum wait per level |
| Spiked Hook | VII | +5% rod damage per level |
| Flash (ultimate) | V | 1–5% chance to hook a fish instantly (+50% with a Mythic Flying Fish) |
| Bobbin' Time (ultimate, armor) | V | Per fishing bobber within 30 blocks, up to 5: +1% to all fishing stats, +1 Magic Find and +1 Tracking on sea creatures (III: 0.6, IV: 0.8) |

## Updates since the guide

- 8 December 2026: the Hub has a Fishing Speed cap of 100, Treasure Bait gives +2.5 Treasure Chance and +25 Fishing Speed, and the Rod of the Sea line gained Treasure Chance ([0.28 patch notes](https://hypixelskyblock.minecraft.wiki/w/Changelog/2026/December_8)).
- The same patch reworked the Dolphin pet; its numbers above are from before it.

## Sources

- [Sea Creature Chance](https://hypixelskyblock.minecraft.wiki/w/Sea_Creature_Chance), [Fishing Speed](https://hypixelskyblock.minecraft.wiki/w/Fishing_Speed), [Double Hook Chance](https://hypixelskyblock.minecraft.wiki/w/Double_Hook_Chance), [Treasure Chance](https://hypixelskyblock.minecraft.wiki/w/Treasure_Chance), [Trophy Chance](https://hypixelskyblock.minecraft.wiki/w/Trophy_Chance), [Fishing Wisdom](https://hypixelskyblock.minecraft.wiki/w/Fishing_Wisdom), [Fishing Rods](https://hypixelskyblock.minecraft.wiki/w/Fishing_Rods), [Enchantments](https://hypixelskyblock.minecraft.wiki/w/Enchantments), [Flash](https://hypixelskyblock.minecraft.wiki/w/Flash) and [Bobbin' Time](https://hypixelskyblock.minecraft.wiki/w/Bobbin%27_Time) on the official wiki.
- Armor set values: SkyProgression's armor data (Hypixel item API).
