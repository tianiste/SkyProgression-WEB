// Run with `npm test` (Node's own test runner; Node strips the types).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { readGear } from "./model.ts";
import { gearDetails, gearIndex, indexItems, matchesQuery, packIndex, readDetails, unpackIndex } from "./split.ts";

const json = (f: string) => JSON.parse(readFileSync(new URL(`../data/skyblock/${f}.json`, import.meta.url), "utf8"));
const data = readGear(json("armor-sets"), json("use-cases"), json("enchants"));

test("the index keeps every set and drops stats and bonuses", () => {
  const index = gearIndex(data);
  assert.equal(index.sets.length, data.sets.length);
  for (const s of index.sets) {
    assert.ok(!("stats" in s) && !("bonus" in s));
  }
  // The point of the split: the props stay a fraction of the full data.
  assert.ok(JSON.stringify(index).length < JSON.stringify(data).length / 3);
});

test("the details file round-trips and covers every set", () => {
  const details = readDetails(JSON.parse(JSON.stringify(gearDetails(data))));
  for (const s of data.sets) {
    const d = details[s.id];
    assert.ok(d, s.id);
    assert.deepEqual(d.stats, s.stats);
    assert.deepEqual(d.bonus, s.bonus);
    assert.deepEqual(d.pieces, s.pieces.map((p) => ({ slot: p.slot, stats: p.stats })));
  }
});

test("search still finds a set by a piece name", () => {
  const index = gearIndex(data);
  const full = data.sets.find((s) => s.pieces.length > 1 && !s.pieces[0]!.name.toLowerCase().includes(s.name.toLowerCase()));
  if (!full) return;
  const q = full.pieces[0]!.name.toLowerCase();
  assert.ok(matchesQuery(index.sets.find((s) => s.id === full.id)!, q));
  assert.ok(matchesQuery(index.sets[0]!, ""));
});

test("the index names every set icon", () => {
  const index = gearIndex(data);
  const items = indexItems(index);
  for (const s of index.sets) if (s.icon) assert.ok(items.has(s.icon));
});

test("readDetails tolerates junk", () => {
  assert.deepEqual(readDetails(null), {});
  assert.deepEqual(readDetails([1]), {});
  assert.deepEqual(readDetails({ A: 3, B: {} }), { B: { stats: null, pieces: [], bonus: [], gemSlots: [], obtain: [], sources: [] } });
});

test("the packed index round-trips", () => {
  const index = gearIndex(data);
  const icons = { A_HELMET: { src: "/icons/heads/a.png", smooth: true }, B: { src: "/icons/items/b.png", smooth: false } };
  const back = unpackIndex(packIndex(index, icons));
  assert.deepEqual(back.icons, icons);
  assert.deepEqual(back.index, index);
});
