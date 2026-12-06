# Third-party notices

The MIT License in [LICENSE](LICENSE) covers this project's code and its own content. The following are included under
their own terms.

## FurfSky Reborn textures

Files: `public/icons/items/*.png`, `public/icons/hotm/*.png`, `public/armor/*.png` (armor layers for the 3D player
model; `public/armor/map.json` lists which SkyBlock items use them, taken from the pack's armor model files by
`scripts/import-armor.mjs`)

Item and armor textures by the FurfSky Reborn team, used with permission (granted to the SkyProgression project on 2026-10-27).
Taken from the FurfSky Reborn resource pack, version 1.9.2 "New Leaf"
(<https://modrinth.com/resourcepack/furfsky-reborn>, Modrinth version `8DzcDe5O`). The pack's credits read: art and pack
compilation by the Reborn Team; other contributors are listed at <https://furfsky.net>.

These textures are not covered by the MIT License. All rights remain with the FurfSky Reborn team; do not reuse them
outside this site without their permission.

## Hypixel SkyBlock textures

Files: `public/icons/hypixel/*.png` (from the Hypixel SkyBlock Resource Pack, downloaded from the Hypixel API endpoint
`/v2/resources/packs`) and `public/icons/heads/*.png` (item and pet player head skins drawn as small cubes; item skins
from the Hypixel API items resource `/v2/resources/skyblock/items`, pet skins found through SkyCrypt's pet table, and
pet, shard and essence skins found through the SkyProgression mod's icon table, which takes their skin IDs from
NotEnoughUpdates-REPO, <https://github.com/NotEnoughUpdates/NotEnoughUpdates-REPO>, MIT License, Copyright (c) 2020
Moulberry).

Copyright © 2026 Hypixel Inc. Used under the Hypixel SkyBlock Resource Pack License 1.0, which allows Hypixel-related
websites to use the pack's assets as long as access is not sold or charged for. The head skins are Hypixel's art served
through its public API rather than files in the pack. SkyProgression does not claim these textures as its own, is free,
and is not affiliated with or endorsed by Hypixel. These textures are not covered by the MIT License.

## Magic Find planner icons and data

Files: `public/magic-find/icons/hypixel/*.png`, `public/magic-find/icons/heads/*.png` and
`public/magic-find/icons/minecraft/*.png`, the planner's icons the site's own set lacks, copied from the Luckledger
repository (<https://github.com/tianiste/mf-progression>). The `hypixel` ones come from the official Hypixel SkyBlock
Resource Pack and the heads are Hypixel item and attribute shard head skins drawn as cubes (see "Hypixel SkyBlock
textures"); the others are Minecraft 26.3 textures (see "Minecraft textures"). Their terms are the same as those sections'.

`src/magic-find/bestiary.json` (Bestiary brackets and caps, trimmed), `src/magic-find/pet-levels.json` (pet levelling
tables, trimmed) and the attribute shard counts per level in `src/magic-find/price-spec.ts` come from
NotEnoughUpdates-REPO (<https://github.com/NotEnoughUpdates/NotEnoughUpdates-REPO>, MIT License, Copyright (c) 2020
Moulberry) at commit `10f61150886e2c4a7151aeed0c2172bc0e4d2eca` (`constants/bestiary.json`, `constants/pets.json`,
`constants/attribute_shards.json`).

## SkyBlock armor dataset

Files: `src/data/skyblock/*.json`, built by `scripts/import-skyblock.mjs` (sources and fields in
`src/data/skyblock/README.md`). Item data from the Hypixel API resources (`/v2/resources/skyblock/items`,
`/v2/skyblock/bazaar`). Tooltip text, enchantment, reforge and gemstone tables from NotEnoughUpdates-REPO
(<https://github.com/NotEnoughUpdates/NotEnoughUpdates-REPO>, MIT License, Copyright (c) 2020 Moulberry) at commit
`034bfc5dca192a75d1a7d7d14d42173468343f77`. Set grouping, obtaining methods and the advice in `use-cases.json` from the
Official Hypixel SkyBlock Wiki (<https://hypixelskyblock.minecraft.wiki>, CC BY-NC-SA 3.0), stored as facts and our own
short paraphrases with links to the pages and revisions they come from; that paraphrased advice is shared under
CC BY-NC-SA 3.0, not the MIT License.

## Bestiary data

File: `src/data/bestiary.json` (read by the player Bestiary tab and the `/bestiary/` planner), built by
`scripts/import-bestiary.mjs` from `scripts/bestiary/fetch-wiki.mjs` downloads. Families, kill thresholds and API kill keys from NotEnoughUpdates-REPO
(<https://github.com/NotEnoughUpdates/NotEnoughUpdates-REPO>, MIT License, Copyright (c) 2020 Moulberry),
`constants/bestiary.json` at commit `0c6de2e39078803bde1bf84fb4bc9503168ccc53`. Mob levels, health, spawn places and
conditions, and sea creature fishing levels, weights and baits from the Official Hypixel SkyBlock Wiki
(<https://hypixelskyblock.minecraft.wiki>, CC BY-NC-SA 3.0): its `mob_bestiary` and `mob_stats` buckets and each
family's page, stored as facts with the page and revision they come from; those facts are shared under CC BY-NC-SA 3.0,
not the MIT License.

Files: `public/bestiary/mobs.<hash>.png` and `src/data/bestiary-icons.json` (the mob icons of the player Bestiary tab,
the `/bestiary/` planner and the Bestiary guide), built by `scripts/bestiary/import-mob-icons.mjs`. Each family's icon is
the one Hypixel's in-game Bestiary menu shows, as NotEnoughUpdates-REPO
(<https://github.com/NotEnoughUpdates/NotEnoughUpdates-REPO>, MIT License, Copyright (c) 2020 Moulberry) records it in
`constants/bestiary.json` at commit `0c6de2e39078803bde1bf84fb4bc9503168ccc53`: a player head skin, downloaded from
Minecraft's texture server (textures.minecraft.net) and cut down to its face, or a Minecraft item texture. The head
skins are Hypixel's art (© Hypixel Inc.) and the item textures Mojang's (© Mojang Studios); neither is under the MIT
License.

## Market data

The Magic Find planner's Auction House prices come from SkyCofl (<https://sky.coflnet.com>) through the SkyProgression
API and are credited on the page wherever they appear. Bazaar prices come from the Hypixel API.

## SkyCrypt

The pet head icons use the head skin IDs from SkyCrypt's pet table (`src/constants/pets.js` at commit
`48fc9bfb4b774768ef9aee1ff7a1002fd3a254e0`, <https://github.com/SkyCryptWebsite/SkyCrypt>). Heads are drawn as
isometric cubes the way SkyCrypt's renderer draws them (which builds on Crafatar, <https://github.com/crafatar/crafatar>);
our renderer in `scripts/import-icons.mjs` is our own code.

> MIT License
>
> Copyright (c) 2019-present Lea Seibert and other contributors
>
> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
> documentation files (the "Software"), to deal in the Software without restriction, including without limitation the
> rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit
> persons to whom the Software is furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all copies or substantial portions of the
> Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE
> WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
> COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
> OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

The pet skins themselves are Hypixel's art, served by Mojang's skin server; see "Hypixel SkyBlock textures" above.

## Minecraft textures

Files: `public/icons/minecraft/*.png` and `public/icons/vanilla/*.png` (items SkyBlock shows as a plain Minecraft item;
dyed leather tinted with the item's colour), taken from the official Minecraft 26.3 client (`assets/minecraft/textures`).

© Mojang Studios. Used for a few block and material icons on this free, non-commercial fan site, following the
Minecraft Usage Guidelines. SkyProgression is not an official Minecraft product and is not approved by or associated
with Mojang or Microsoft. These textures are not covered by the MIT License.

## skinview3d and three.js

The player pages' 3D model uses skinview3d 3.4.2 (<https://github.com/bs-community/skinview3d>, MIT License, copyright
the skinview3d contributors) and three.js 0.156.1 (<https://github.com/mrdoob/three.js>, MIT License, copyright the
three.js authors), bundled into the site's JavaScript and loaded only when the model is shown. Player skins and
player-head textures are loaded at view time from Mojang's texture server through the SkyProgression API; they are not
stored in this repository.

## Pixelify Sans

File: `public/fonts/pixelify-sans-600.woff2`

Copyright 2021 The Pixelify Sans Project Authors (<https://github.com/eifetx/Pixelify-Sans>). Licensed under the SIL
Open Font License 1.1; the full license is in `public/fonts/OFL.txt`.

## Guide content

The guides in `src/content/guides/` and the references in `src/content/attributes.yaml` and `src/content/stats.yaml`
come from the Mining Cult Discord community and are published with the authors' permission. Each guide names its
authors. The text belongs to them and is not covered by the MIT License.
