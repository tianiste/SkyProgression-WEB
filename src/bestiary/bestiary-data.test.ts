// The site's Bestiary table (src/data/bestiary.json) as the planner reads it.
import { test } from "node:test";
import assert from "node:assert/strict";
import table from "../data/bestiary.json" with { type: "json" };
import trimmed from "../magic-find/bestiary.json" with { type: "json" };
import { isCritter } from "./critters.ts";

type Family = { name: string; keys: string[]; tiers: number[] };
const islands = table.islands as { id: string; name: string; families: Family[] }[];
const families = islands.flatMap((i) => i.families.map((f) => ({ ...f, id: `${i.id}/${f.name}` })));

test("every family the Magic Find planner uses is in the table, with the same kill keys and tiers", () => {
  const brackets = trimmed.brackets as Record<string, number[]>;
  for (const [name, f] of Object.entries(trimmed.families as Record<string, { cap: number; bracket: number; keys: string[] }>)) {
    const found = families.filter((x) => x.name === name);
    assert.equal(found.length, 1, name);
    assert.deepEqual(found[0]!.keys, f.keys, name);
    assert.deepEqual(found[0]!.tiers, brackets[String(f.bracket)]!.filter((t) => t <= f.cap), name);
  }
});

test("family ids are unique, every family has tiers, and no kill key counts twice", () => {
  assert.equal(new Set(families.map((f) => f.id)).size, families.length);
  for (const f of families) assert.ok(f.tiers.length > 0, f.id);
  const keys = families.flatMap((f) => f.keys);
  assert.equal(new Set(keys).size, keys.length);
});

test("critters are the Critter Safari and the critters on the foraging and Lotus Atoll islands", () => {
  const critters = families.filter((f) => isCritter(f.tiers));
  // NotEnoughUpdates-REPO 10f61150 marks 89 families with bracketType CRITTERS.
  assert.equal(critters.length, 89);
  for (const f of families.filter((x) => x.id.startsWith("safari/"))) assert.ok(isCritter(f.tiers), f.id);
  assert.ok(!families.some((f) => isCritter(f.tiers) && /^(fishing|catacombs|kuudra|hub|dynamic)/.test(f.id)));
});
