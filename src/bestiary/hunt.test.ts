// Run with `npm test` (Node's own test runner; Node strips the types).
import { test } from "node:test";
import assert from "node:assert/strict";
import { HUNT_MAX_MIN, NO_FILTERS, TIER_MAX_MIN, minutesText, optionCounts, orderHunts, planHunt, sortHunts, tierOf, view, whyText } from "./hunt.ts";
import type { FamilyInput, Filters, Status } from "./hunt.ts";

// Bracket 7 of NotEnoughUpdates-REPO's bestiary table, capped at 500 kills.
const B7 = [1, 2, 3, 5, 7, 9, 11, 14, 17, 20, 30, 40, 55, 75, 100, 150, 200, 275, 375, 500];
const fam = (id: string, kills: number, kph: number, island = "Hub", thresholds = B7): FamilyInput => ({ id, island, kph, kills, thresholds });

test("tierOf counts the thresholds reached", () => {
  assert.equal(tierOf(0, B7), 0);
  assert.equal(tierOf(1, B7), 1);
  assert.equal(tierOf(4, B7), 3);
  assert.equal(tierOf(500, B7), 20);
  assert.equal(tierOf(10_000, B7), 20);
});

test("a hunt takes every tier of at most 10 minutes, within 40 minutes", () => {
  // 60 kills an hour: one kill a minute, so a tier costs its kill gap in minutes.
  const h = planHunt(fam("a", 0, 60));
  assert.equal(h.cur, 0);
  // Tiers 1..10 cost 1,1,1,2,2,2,2,3,3,3 minutes (20 kills in all); tier 11 costs 10 (30 kills, 30 min total);
  // tier 12 costs 10 more and reaches 40; tier 13 costs 15 on its own, so the hunt stops at 12.
  assert.equal(h.to, 12);
  assert.equal(h.killsLeft, 40);
  assert.equal(h.minutes, 40);
  assert.equal(h.nextMinutes, 15);
  assert.ok(h.minutes <= HUNT_MAX_MIN);
});

test("a hunt always takes at least the next tier, however slow", () => {
  const h = planHunt(fam("a", 200, 1));
  assert.equal(h.cur, 17);
  assert.equal(h.to, 18);
  assert.equal(h.killsLeft, 75);
  assert.equal(h.minutes, 75 * 60);
  assert.ok(h.nextMinutes > TIER_MAX_MIN);
});

test("the hunt stops at the 40-minute budget even when each tier is cheap", () => {
  // Thresholds 10 apart at 120 kills an hour: 5 minutes a tier, so 8 tiers fit in 40 minutes.
  const th = Array.from({ length: 25 }, (_, i) => (i + 1) * 10);
  const h = planHunt(fam("a", 0, 120, "Hub", th));
  assert.equal(h.to, 8);
  assert.equal(h.minutes, 40);
});

test("a maxed family plans nothing", () => {
  const h = planHunt(fam("a", 600, 60));
  assert.equal(h.maxed, true);
  assert.equal(h.to, h.cap);
  assert.equal(h.killsLeft, 0);
});

test("unknown kills per hour sorts last and asks for a rate", () => {
  const h = planHunt(fam("a", 0, 0));
  assert.equal(h.to, 1);
  assert.equal(h.minutes, Infinity);
  assert.equal(minutesText(h.minutes), "?");
  const { queue } = orderHunts([fam("a", 0, 0), fam("b", 0, 60)], { goal: "fast" });
  assert.deepEqual(queue.map((q) => q.family.id), ["b", "a"]);
  assert.match(whyText(h, { goal: "fast" }, "A", "Hub", 3), /kills per hour/);
});

test("Fastest orders by tiers per minute with travel counted", () => {
  const families = [fam("slow", 0, 6), fam("fast", 0, 600), fam("done", 500, 60)];
  const { hunts, queue } = orderHunts(families, { goal: "fast" });
  assert.deepEqual(hunts.map((h) => h.family.id), ["slow", "fast", "done"]);
  assert.deepEqual(queue.map((h) => h.family.id), ["fast", "slow"]);
});

test("Magic Find puts the farmed family first, unless it is maxed", () => {
  const families = [fam("fast", 0, 600), fam("farm", 0, 6)];
  assert.equal(orderHunts(families, { goal: "mf", farm: "farm" }).queue[0]!.family.id, "farm");
  const maxed = [fam("fast", 0, 600), fam("farm", 500, 6)];
  assert.equal(orderHunts(maxed, { goal: "mf", farm: "farm" }).queue[0]!.family.id, "fast");
});

test("One island puts the island with the most cheap tiers first", () => {
  const families = [fam("hub1", 0, 6, "Hub"), fam("isle1", 0, 60, "Crimson Isle"), fam("isle2", 0, 60, "Crimson Isle"), fam("hub2", 0, 600, "Hub")];
  const { queue } = orderHunts(families, { goal: "island" });
  // Crimson Isle: 12 + 12 tiers; Hub: 19 + 3.
  assert.deepEqual(queue.map((h) => h.family.island), ["Crimson Isle", "Crimson Isle", "Hub", "Hub"]);
});

test("a pinned family goes first whatever the goal", () => {
  const families = [fam("fast", 0, 600), fam("farm", 0, 60), fam("pick", 0, 6)];
  for (const goal of ["fast", "mf", "island"] as const) assert.equal(orderHunts(families, { goal, farm: "farm", pinned: "pick" }).queue[0]!.family.id, "pick");
});

test("Why? names the stop tier and the next tier's cost", () => {
  const h = planHunt(fam("a", 0, 60));
  assert.equal(whyText(h, { goal: "fast" }, "A", "Hub", 3), "12 tiers in about 40 min. Stop at tier 12: tier 13 alone takes about 15 min.");
});

test("Why? says when the 40-minute budget ends the hunt", () => {
  const th = Array.from({ length: 25 }, (_, i) => (i + 1) * 10);
  const h = planHunt(fam("a", 0, 120, "Hub", th));
  assert.equal(whyText(h, { goal: "fast" }, "A", "Hub", 3), "8 tiers in about 40 min. Stop at tier 8: tier 9 would take the hunt past about 40 min.");
});

const tagged = (id: string, activity: string, island: string, kills: number, kph: number): FamilyInput => ({ ...fam(id, kills, kph, island), name: id, activity });
const MIXED = [
  tagged("Sea Walker", "fishing", "Water", 0, 60),
  tagged("Thunder", "fishing", "Lava", 0, 4),
  tagged("Zombie", "combat", "Hub", 0, 600),
  tagged("Ghost", "mining", "Dwarven Mines", 500, 300),
];

test("the activity filter limits the next hunt and the queue", () => {
  const { shown, queue } = view(MIXED, { goal: "fast" }, { ...NO_FILTERS, activity: "fishing" });
  assert.deepEqual(shown.map((h) => h.family.id), ["Sea Walker", "Thunder"]);
  assert.equal(queue[0]!.family.id, "Sea Walker");
});

test("a pinned family outside the filters is not the next hunt", () => {
  const { queue } = view(MIXED, { goal: "fast", pinned: "Zombie" }, { ...NO_FILTERS, activity: "fishing" });
  assert.ok(queue.every((h) => h.family.activity === "fishing"));
});

test("status: unfinished hides maxed, almost there is the next tier under 5 minutes, maxed only maxed", () => {
  const ids = (status: Status) => view(MIXED, { goal: "fast" }, { ...NO_FILTERS, status }).shown.map((h) => h.family.id).sort();
  assert.deepEqual(ids("unfinished"), ["Sea Walker", "Thunder", "Zombie"]);
  // Sea Walker: 1 kill at 60/h is 1 min; Zombie: 1 kill at 600/h; Thunder: 1 kill at 4/h is 15 min.
  assert.deepEqual(ids("almost"), ["Sea Walker", "Zombie"]);
  assert.deepEqual(ids("maxed"), ["Ghost"]);
  assert.equal(view(MIXED, { goal: "fast" }, { ...NO_FILTERS, status: "maxed" }).queue.length, 0);
});

test("search matches part of a name in any case", () => {
  assert.deepEqual(view(MIXED, { goal: "fast" }, { ...NO_FILTERS, search: "WALK" }).shown.map((h) => h.family.id), ["Sea Walker"]);
});

test("option counts apply the other filters, not their own", () => {
  const hunts = MIXED.map(planHunt);
  const f: Filters = { ...NO_FILTERS, activity: "fishing", island: "Lava" };
  assert.deepEqual(Object.fromEntries(optionCounts(hunts, f, "island")), { Water: 1, Lava: 1 });
  assert.deepEqual(Object.fromEntries(optionCounts(hunts, f, "activity")), { fishing: 1 });
  assert.deepEqual(Object.fromEntries(optionCounts(hunts, { ...NO_FILTERS, activity: "fishing" }, "status")), { unfinished: 2, almost: 1 });
});

test("grid sorts by time to the next tier, tiers left, or name", () => {
  const hunts = MIXED.map(planHunt);
  assert.deepEqual(sortHunts(hunts, "time").map((h) => h.family.id), ["Zombie", "Sea Walker", "Thunder", "Ghost"]);
  assert.deepEqual(sortHunts(hunts, "left").map((h) => h.family.id), ["Sea Walker", "Thunder", "Zombie", "Ghost"]);
  assert.deepEqual(sortHunts(hunts, "az").map((h) => h.family.id), ["Ghost", "Sea Walker", "Thunder", "Zombie"]);
});

test("a locked family (sea creature above the Fishing level) is never the next hunt but stays in the grid", () => {
  const families = [{ ...tagged("Lord Jawbus", "fishing", "Lava", 0, 600), locked: true }, tagged("Thunder", "fishing", "Lava", 0, 4)];
  const { shown, queue } = view(families, { goal: "fast", pinned: "Lord Jawbus" }, NO_FILTERS);
  assert.deepEqual(queue.map((h) => h.family.id), ["Thunder"]);
  assert.equal(shown.length, 2);
});
