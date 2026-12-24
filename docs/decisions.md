# Decisions

Why things are the way they are. Architecture decisions are presented to the owner first and recorded here once
chosen. Newest first. Entries below were made before this file existed, so they record the choice only; details are in
[PLAN.md](PLAN.md).

## 2026-12-24: Guide rates priced live in the browser

- **Chosen:** a guide's items per hour times the Hypixel Bazaar (instant-sell, sell offer or NPC), worked out in the
  browser (`src/lib/sell.ts`). The items per hour stay the guide's figure.
- **Not chosen:** the looked-up player's own rate on guide pages, or changing the engine's rate model.
- Profile progress on guides uses `POST /checklist` only, HOTM tree tiles included; no history is stored.

## 2026-12-06: Modrinth links hidden until the listing is public

- **Chosen:** one switch, `SITE.modrinthListed` in `src/config.ts`; GitHub links stay.

## 2026-10-27: Publish guides only with the authors' permission

- **Chosen:** every guide credits and links its authors.

## 2026-10-27: Astro static site on Cloudflare, engine stays in Java

- **Chosen:** static output with small islands; the site never re-implements calculations and calls our API, which
  forwards to the relay running the mod's engine.
