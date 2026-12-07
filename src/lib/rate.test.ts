// Run with `npm test` (Node's own test runner; Node strips the types).
import { test } from "node:test";
import assert from "node:assert/strict";
import { rateText } from "./rate.ts";

test("rateText keeps rates below one visible", () => {
  assert.equal(rateText(0), "0");
  assert.equal(rateText(0.001016), "0.001");
  assert.equal(rateText(0.0456), "0.046");
  assert.equal(rateText(0.04), "0.04");
  assert.equal(rateText(0.95), "0.95");
});

test("rateText rounds larger rates as before", () => {
  assert.equal(rateText(1.26), "1.3");
  assert.equal(rateText(99.94), "99.9");
  assert.equal(rateText(1234.5), "1,235");
});

test("rateText marks unknown rates", () => {
  assert.equal(rateText(null), "?");
  assert.equal(rateText(undefined), "?");
  assert.equal(rateText(Number.NaN), "?");
});
