// Run with `npm test` (Node's own test runner; Node strips the types).
import { test } from "node:test";
import assert from "node:assert/strict";
import { maxOf, wikiMaxOf } from "./wiki-max.ts";

const head = { label: "x", percent: false, total: 900, attainableKnown: 1000, complete: true };

test("an unknown loadout maximum falls back to the wiki maximum", () => {
  const l = { ...head, stat: "MINING_FORTUNE", attainable: null };
  assert.equal(wikiMaxOf(l), 3530.5);
  assert.equal(maxOf(l), 3530.5);
});

test("the service's wikiMax wins, and the wiki maximum is never below the known part", () => {
  assert.equal(wikiMaxOf({ ...head, stat: "MINING_FORTUNE", attainable: null, wikiMax: 4000 }), 4000);
  assert.equal(wikiMaxOf({ ...head, stat: "PRISTINE", attainable: null, attainableKnown: 30 }), 30);
});

test("a known loadout maximum or a stat without a wiki total keeps the old behaviour", () => {
  assert.equal(wikiMaxOf({ ...head, stat: "MINING_FORTUNE", attainable: 2000 }), null);
  assert.equal(maxOf({ ...head, stat: "MINING_FORTUNE", attainable: 2000 }), 2000);
  assert.equal(wikiMaxOf({ ...head, stat: "BLOCK_FORTUNE", attainable: null }), null);
  assert.equal(maxOf({ ...head, stat: "BLOCK_FORTUNE", attainable: null }), 1000);
});
