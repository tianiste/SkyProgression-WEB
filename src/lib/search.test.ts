import assert from "node:assert/strict";
import { test } from "node:test";
import { search, type Entry } from "./search.ts";

const entries: Entry[] = [
  { t: "Mithril", k: "Guide", u: "/guides/mithril/", w: "mining" },
  { t: "Magic Find planner", k: "Page", u: "/magic-find/" },
  { t: "Magma Fields Gemstones", k: "Guide", u: "/guides/magma-fields-gemstones/", w: "mining" },
  { t: "Magma Cube", k: "Mob", u: "/bestiary/?mob=Magma%20Cube" },
  { t: "Armor of Divan", k: "Armor set", u: "/gear/?sets=DIVAN", w: "divan mining" },
];
const titles = (q: string) => search(entries, q).map((e) => e.t);

test("a title that starts with the query beats one that only contains it", () => {
  assert.equal(titles("mith")[0], "Mithril");
});

test("equal matches put guides before mobs", () => {
  assert.deepEqual(titles("magma"), ["Magma Fields Gemstones", "Magma Cube"]);
});

test("every word has to match, in the title or the extra words", () => {
  assert.deepEqual(titles("divan mining"), ["Armor of Divan"]);
  assert.deepEqual(titles("divan fishing"), []);
});

test("an empty query finds nothing", () => {
  assert.deepEqual(titles("  "), []);
});
