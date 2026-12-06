// Run with `npm test`. Every guide page points its og:image at /og/guides/<slug>.png, made by scripts/og-guides.mjs.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

test("every guide has its share card", () => {
  const guides = fs.readdirSync("src/content/guides").filter((f) => f.endsWith(".md")).map((f) => f.replace(/\.md$/, ""));
  const missing = guides.filter((slug) => !fs.existsSync(`public/og/guides/${slug}.png`));
  assert.deepEqual(missing, [], "run node scripts/og-guides.mjs and commit the images");
});
