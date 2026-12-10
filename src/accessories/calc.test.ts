// Run with `npm test`.
import { test } from "node:test";
import assert from "node:assert/strict";
import type { Catalog, Quotes } from "./calc.ts";
import { DEFAULT_FILTERS, Index, applyFilters, evaluate, mpOf, plan, sortEarn } from "./calc.ts";

const catalog: Catalog = {
  generatedAt: "2026-12-10",
  families: [["SPEED_TALISMAN", "SPEED_RING", "SPEED_ARTIFACT"]],
  items: [
    { id: "SPEED_TALISMAN", name: "Speed Talisman", rarity: "COMMON", obtain: "" },
    { id: "SPEED_RING", name: "Speed Ring", rarity: "UNCOMMON", obtain: "", recipes: [{ kind: "craft", parts: { SPEED_TALISMAN: 1, ENCHANTED_SUGAR: 10 } }] },
    { id: "SPEED_ARTIFACT", name: "Speed Artifact", rarity: "RARE", obtain: "", recipes: [{ kind: "craft", parts: { SPEED_RING: 1, ENCHANTED_SUGAR_CANE: 2 } }] },
    { id: "ZOMBIE_TALISMAN", name: "Zombie Talisman", rarity: "COMMON", obtain: "" },
    { id: "SURVIVOR_CUBE", name: "Survivor Cube", rarity: "RARE", soulbound: "solo", obtain: "Earned upon reaching Spider Slayer VII." },
    { id: "HEGEMONY_ARTIFACT", name: "Hegemony Artifact", rarity: "LEGENDARY", obtain: "" },
    { id: "OLD_BOOT", name: "Old Boot", rarity: "COMMON", noMp: true, obtain: "" },
  ],
  ingredientNames: { ENCHANTED_SUGAR: "Enchanted Sugar", ENCHANTED_SUGAR_CANE: "Enchanted Sugar Cane" },
};
const quotes: Quotes = {
  SPEED_TALISMAN: { buy: 300, market: "ah" },
  ZOMBIE_TALISMAN: { buy: 30, market: "ah" },
  ENCHANTED_SUGAR: { buy: 100, market: "bazaar" },
  ENCHANTED_SUGAR_CANE: { buy: 1000, market: "bazaar" },
  SPEED_RING: { buy: 50_000, market: "ah" },
  HEGEMONY_ARTIFACT: { buy: 100_000_000, market: "ah" },
  RECOMBOBULATOR_3000: { buy: 6_000_000, market: "bazaar" },
};
const ix = new Index(catalog);
const none = { bag: [], elsewhere: [] };

test("Magical Power by rarity, the Hegemony Artifact counting twice", () => {
  assert.equal(mpOf("ZOMBIE_TALISMAN", "COMMON"), 3);
  assert.equal(mpOf("X", "LEGENDARY"), 16);
  assert.equal(mpOf("HEGEMONY_ARTIFACT", "LEGENDARY"), 32);
  assert.equal(mpOf("RIFT_PRISM", "COMMON"), 11);
  assert.equal(mpOf("OLD_BOOT", "COMMON", true), 0);
});

test("crafting beats buying when the ingredients are cheaper, crafting the lower tier in turn", () => {
  const r = evaluate(ix, none, quotes);
  const ring = r.rows.find((x) => x.id === "SPEED_RING")!;
  assert.equal(ring.method, "craft");
  assert.equal(ring.cost, 300 + 1000); // the talisman bought, ten Enchanted Sugar
  assert.equal(ring.buy, 50_000);
  const artifact = r.rows.find((x) => x.id === "SPEED_ARTIFACT")!;
  assert.equal(artifact.cost, 1300 + 2000); // the ring crafted, not bought
  assert.equal(artifact.perMp, 3300 / 8);
});

test("owned family members lower the gain but still cost their market price as an ingredient", () => {
  const r = evaluate(ix, { bag: [{ id: "SPEED_TALISMAN", recombobulated: false, where: "accessory bag" }], elsewhere: [] }, quotes);
  const ring = r.rows.find((x) => x.id === "SPEED_RING")!;
  assert.equal(ring.gain, 5 - 3);
  assert.equal(ring.cost, 300 + 1000);
  const talisman = ring.lines.find((l) => l.id === "SPEED_TALISMAN")!;
  assert.equal(talisman.coins, 300);
  assert.equal(talisman.yours, true);
  assert.equal(ring.replaces, "Speed Talisman");
  assert.equal(r.bagMp, 3);
  assert.ok(!r.rows.some((x) => x.id === "SPEED_TALISMAN"));
});

test("an accessory stored outside the bag is free; soulbound ones go to the earn list", () => {
  const r = evaluate(ix, { bag: [], elsewhere: [{ id: "ZOMBIE_TALISMAN", recombobulated: false, where: "ender chest" }] }, quotes);
  const zombie = r.rows.find((x) => x.id === "ZOMBIE_TALISMAN")!;
  assert.equal(zombie.method, "stored");
  assert.equal(zombie.cost, 0);
  assert.ok(!r.rows.some((x) => x.id === "SURVIVOR_CUBE"));
  assert.equal(r.earn[0]!.id, "SURVIVOR_CUBE");
  assert.equal(r.earn[0]!.gain, 8);
  assert.ok(!r.rows.some((x) => x.id === "OLD_BOOT"));
});

test("recombobulating owned accessories, grouped by rarity", () => {
  const r = evaluate(ix, { bag: [{ id: "ZOMBIE_TALISMAN", recombobulated: false, where: "bag" }, { id: "HEGEMONY_ARTIFACT", recombobulated: false, where: "bag" }], elsewhere: [] }, quotes);
  const common = r.rows.find((x) => x.key === "recomb:COMMON")!;
  assert.equal(common.gain, 2);
  const hege = r.rows.find((x) => x.key === "recomb:HEGEMONY_ARTIFACT")!;
  assert.equal(hege.gain, 12); // (22 - 16) x 2
});

test("a plan adds up picks, counting only the best of a family", () => {
  const r = evaluate(ix, none, quotes);
  const all = [...r.rows, ...r.earn];
  const p = plan(all, new Set(["SPEED_RING", "SPEED_ARTIFACT", "ZOMBIE_TALISMAN", "SURVIVOR_CUBE"]));
  assert.equal(p.gain, 8 + 3 + 8); // the artifact, the zombie talisman, the cube; not the ring
  assert.equal(p.cost, 3300 + 30);
  assert.deepEqual(p.covered.map((c) => [c.row.id, c.by.id]), [["SPEED_RING", "SPEED_ARTIFACT"]]);
  assert.equal(p.earned, 1);
  assert.equal(p.unpriced, 0);
  assert.equal(plan(all, new Set()).cost, 0);
  assert.equal(r.rows.find((x) => x.id === "ZOMBIE_TALISMAN")!.buyMarket, "ah");
});

test("sorting and one row per family", () => {
  const r = evaluate(ix, none, quotes);
  const cheap = applyFilters(r.rows, DEFAULT_FILTERS);
  assert.equal(cheap[0]!.id, "ZOMBIE_TALISMAN");
  assert.equal(cheap.filter((x) => x.family === "SPEED_TALISMAN").length, 1);
  const most = applyFilters(r.rows, { ...DEFAULT_FILTERS, sort: "gain", onePerFamily: false });
  assert.equal(most[0]!.id, "HEGEMONY_ARTIFACT");
  assert.equal(applyFilters(r.rows, { ...DEFAULT_FILTERS, maxCost: 100 }).length, 1);
  assert.deepEqual(applyFilters(r.rows, { ...DEFAULT_FILTERS, rarities: ["RARE"] }).map((x) => x.id), ["SPEED_ARTIFACT"]);
  assert.equal(sortEarn(r.earn, DEFAULT_FILTERS).length, 1);
});

test("the shipped catalog joins upgrade chains missing from NotEnoughUpdates' talisman_upgrades", async () => {
  const { readFile } = await import("node:fs/promises");
  const real = new Index(JSON.parse(await readFile(new URL("../data/accessories.json", import.meta.url), "utf8")) as Catalog);
  const bag = (ids: string[]) => ({ bag: ids.map((id) => ({ id, recombobulated: false, where: "accessory bag" })), elsewhere: [] });
  for (const [low, high] of [
    ["FISH_AFFINITY_TALISMAN", "FISH_AFFINITY_HEIRLOOM"],
    ["HASTE_TALISMAN", "HASTE_ARTIFACT"],
    ["WOLF_TALISMAN", "WOLF_ARTIFACT"],
    ["CRUX_TALISMAN_1", "CRUX_TALISMAN_7"],
  ]) {
    assert.equal(real.family(low), real.family(high), `${low} and ${high} share a family`);
    const fam = real.familyMembers.get(real.family(low))!;
    assert.ok(fam.indexOf(low) < fam.indexOf(high), `${low} is listed below ${high}`);
  }
  // Owning the Haste Artifact leaves out the Haste Talisman; owning the Wolf Ring makes the Wolf Artifact worth the difference.
  const rows = evaluate(real, bag(["HASTE_ARTIFACT", "WOLF_RING"]), {}).rows;
  assert.equal(rows.find((r) => r.id === "HASTE_TALISMAN"), undefined);
  assert.equal(rows.find((r) => r.id === "WOLF_ARTIFACT")?.gain, mpOf("WOLF_ARTIFACT", "EPIC") - mpOf("WOLF_RING", "RARE"));
});

test("Dark Auction accessories are priced at their lowest BIN, not an emerald trade", async () => {
  const { readFile } = await import("node:fs/promises");
  const real = new Index(JSON.parse(await readFile(new URL("../data/accessories.json", import.meta.url), "utf8")) as Catalog);
  const rows = evaluate(real, none, {
    ENDER_ARTIFACT: { buy: 177_100_000, market: "ah" },
    WITHER_ARTIFACT: { buy: 56_400_000, market: "ah" },
    ENCHANTED_EMERALD: { buy: 2000, market: "bazaar" },
  }).rows;
  const sorted = applyFilters(rows, DEFAULT_FILTERS).map((r) => r.id);
  assert.equal(rows.find((r) => r.id === "ENDER_ARTIFACT")!.cost, 177_100_000);
  assert.ok(sorted.indexOf("WITHER_ARTIFACT") < sorted.indexOf("ENDER_ARTIFACT"));
});
