// One social card (og:image) per guide: 1200 x 630, the small lockup and ore seam like a page header, the guide's icon
// in an inventory slot, its skill and category, and its title in Pixelify Sans (the site's heading font). The font's
// outlines are all straight edges, so they are filled here scanline by scanline at whole pixels; no rasterizer.
// Run it after adding a guide or changing a title, category or guide icon, and commit the images.
// Usage: node scripts/og-guides.mjs   (writes public/og/guides/<slug>.png)
import fs from "node:fs";
import path from "node:path";
import { create } from "fontkitten";
import { PNG } from "pngjs";
import { C, H, W, canvas, lockup, root, seam, tile, write, xpBar } from "./lib/og.mjs";

const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
const font = create(fs.readFileSync(path.join(root, "public/fonts/pixelify-sans-600.woff2")));
// One pixel of the font is about 59.3 font units wide (stems step 59, 118, 177), so `k` screen pixels per font pixel
// keeps its pixels square and close to whole.
const UNIT = 59.3;

const categories = Object.fromEntries(
  [...read("src/lib/categories.ts").matchAll(/\{ id: "([^"]+)", label: "([^"]+)", swatch: "[^"]+", skill: "([^"]+)" \}/g)].map((m) => [m[1], { label: m[2], skill: m[3] }]),
);
const skills = Object.fromEntries([...read("src/lib/skills.ts").matchAll(/id: "([^"]+)",\s*label: "([^"]+)"/g)].map((m) => [m[1], m[2]]));
const iconMap = JSON.parse(read("src/data/icon-map.json"));
const icons = JSON.parse(read("src/data/icons.generated.json")).items;

/** Glyph outlines in font units, y up, flattened to closed polygons (the font has only moveTo, lineTo and closePath). */
function contours(glyph) {
  const out = [];
  let cur = null;
  for (const { command, args } of glyph.path.commands) {
    if (command === "moveTo") out.push((cur = [[args[0], args[1]]]));
    else if (command === "lineTo") cur.push([args[0], args[1]]);
    else if (command !== "closePath") throw new Error(`Unexpected path command ${command} in ${glyph.name}`);
  }
  return out;
}

const glyphs = (text) => [...text].map((ch) => font.glyphForCodePoint(ch.codePointAt(0)));
const measure = (text, k) => glyphs(text).reduce((w, g) => w + g.advanceWidth, 0) * (k / UNIT);

/** Draws `text` with its baseline at `y`, left edge at `x`, `k` screen pixels per font pixel. Nonzero fill. */
function text(fill, str, x, y, k, color) {
  const s = k / UNIT;
  let pen = x;
  for (const g of glyphs(str)) {
    const edges = [];
    for (const poly of contours(g))
      for (let i = 0; i < poly.length; i++) {
        const [x0, y0] = poly[i];
        const [x1, y1] = poly[(i + 1) % poly.length];
        if (y0 !== y1) edges.push([pen + x0 * s, y - y0 * s, pen + x1 * s, y - y1 * s]);
      }
    if (edges.length) {
      const top = Math.floor(Math.min(...edges.map((e) => Math.min(e[1], e[3]))));
      const bottom = Math.ceil(Math.max(...edges.map((e) => Math.max(e[1], e[3]))));
      for (let row = top; row <= bottom; row++) {
        const cy = row + 0.5;
        const hits = [];
        for (const [ax, ay, bx, by] of edges) {
          if ((cy >= ay && cy < by) || (cy >= by && cy < ay)) hits.push([ax + ((cy - ay) / (by - ay)) * (bx - ax), by > ay ? 1 : -1]);
        }
        hits.sort((a, b) => a[0] - b[0]);
        let wind = 0;
        for (let i = 0; i < hits.length - 1; i++) {
          wind += hits[i][1];
          if (wind === 0) continue;
          const from = Math.round(hits[i][0]);
          const to = Math.round(hits[i + 1][0]);
          if (to > from) fill(from, row, to - from, 1, color);
        }
      }
    }
    pen += g.advanceWidth * s;
  }
}

/** Splits `title` into lines no wider than `width` at `k`, or null when a single word is too wide. */
function wrap(title, width, k) {
  const lines = [];
  for (const word of title.split(" ")) {
    const last = lines.at(-1);
    if (last !== undefined && measure(`${last} ${word}`, k) <= width) lines[lines.length - 1] = `${last} ${word}`;
    else if (measure(word, k) <= width) lines.push(word);
    else return null;
  }
  return lines;
}

/** The sunken inventory slot (global.css .slot) at 2x, with the guide's icon or colour swatch inside. */
function slot(fill, x, y, size, icon) {
  fill(x, y, size, size, C.slotBg);
  fill(x, y, size, 4, "#000000", 0.55);
  fill(x, y + 4, 4, size - 4, "#000000", 0.55);
  fill(x + 4, y + size - 4, size - 4, 4, "#FFFFFF", 0.09);
  fill(x + size - 4, y + 4, 4, size - 8, "#FFFFFF", 0.09);
  const inner = size - 32;
  if (icon?.color) {
    // Icon.astro's swatch: the colour with a light top-left and dark bottom-right bevel.
    const s = Math.round(inner * 0.75);
    const sx = x + (size - s) / 2;
    const sy = y + (size - s) / 2;
    fill(sx, sy, s, s, icon.color);
    fill(sx, sy, s, 8, "#FFFFFF", 0.35);
    fill(sx, sy + 8, 8, s - 8, "#FFFFFF", 0.35);
    fill(sx + 8, sy + s - 8, s - 8, 8, "#000000", 0.35);
    fill(sx + s - 8, sy + 8, 8, s - 16, "#000000", 0.35);
  } else if (icon?.png) {
    const { png } = icon;
    const z = Math.max(1, Math.floor(inner / Math.max(png.width, png.height)));
    const ix = x + Math.round((size - png.width * z) / 2);
    const iy = y + Math.round((size - png.height * z) / 2);
    for (let j = 0; j < png.height; j++)
      for (let i = 0; i < png.width; i++) {
        const k = (j * png.width + i) * 4;
        const a = png.data[k + 3] / 255;
        if (a === 0) continue;
        const hex = `#${[0, 1, 2].map((c) => png.data[k + c].toString(16).padStart(2, "0")).join("")}`;
        fill(ix + i * z, iy + j * z, z, z, hex, a);
      }
  }
}

/** The guide's icon as guideIcon() picks it (icon-map.json, then the category's), or null. */
function iconFor(slug, category) {
  for (const value of [iconMap.guide[slug], iconMap.category[category]]) {
    if (!value) continue;
    if (value.startsWith("#")) return { color: value };
    const t = icons[value];
    // Heads are smooth 3D renders; they would blur when scaled, so they fall back to the category's icon.
    if (t && t.source !== "head") return { png: PNG.sync.read(fs.readFileSync(path.join(root, "public/icons", t.file))) };
  }
  return null;
}

const MARGIN = 72;
const SLOT = 192;
const TEXT_X = MARGIN + SLOT + 48;
const TEXT_W = W - TEXT_X - MARGIN;
const dir = path.join(root, "src/content/guides");
const sizes = [];
for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".md")).sort()) {
  const slug = file.replace(/\.md$/, "");
  const front = fs.readFileSync(path.join(dir, file), "utf8").split(/^---$/m)[1];
  const field = (name) => front.match(new RegExp(`^${name}: (.+)$`, "m"))?.[1].trim().replace(/^"(.*)"$/, "$1");
  const title = field("title");
  const category = categories[field("category")];
  if (!title || !category) throw new Error(`${file}: no title or unknown category`);

  const { png, fill } = canvas();
  tile(fill);
  // Header: the lockup at 4/16 (each logo pixel 4 px) and the seam under it, across the page.
  const logo = lockup(fill, MARGIN, 56, 4 / 16);
  seam(fill, MARGIN, 56 + logo.h + 28, W - 2 * MARGIN);

  // Title: the largest size that fits in two lines, else three lines at the smallest.
  let k = 7;
  let lines = wrap(title, TEXT_W, k);
  while (k > 4 && (!lines || lines.length > 2)) lines = wrap(title, TEXT_W, --k);
  if (!lines || lines.length > 3) throw new Error(`${file}: title "${title}" does not fit`);
  const em = (1000 / UNIT) * k;
  const lineH = Math.round(em * 1.05);
  const labelK = 2;
  const labelGap = 28;
  const capLabel = Math.round((700 / UNIT) * labelK);
  const cap = Math.round((700 / UNIT) * k);
  const blockH = capLabel + labelGap + cap + (lines.length - 1) * lineH;
  const midY = 56 + logo.h + 44 + Math.round((H - 12 - (56 + logo.h + 44)) / 2);
  const top = Math.max(midY - Math.round(blockH / 2), midY - SLOT / 2);

  slot(fill, MARGIN, midY - SLOT / 2, SLOT, iconFor(slug, field("category")));
  text(fill, `${skills[category.skill]} · ${category.label}`, TEXT_X, top + capLabel, labelK, C.muted);
  lines.forEach((line, i) => text(fill, line, TEXT_X, top + capLabel + labelGap + cap + i * lineH, k, C.text));

  // An empty XP bar: every guide opens with one.
  xpBar(fill, 0);

  const bytes = write(png, `public/og/guides/${slug}.png`);
  sizes.push(bytes);
  if (bytes > 100_000) throw new Error(`${slug}.png is ${bytes} bytes, over the 100 KB budget`);
}
console.log(`Wrote ${sizes.length} cards to public/og/guides/ (largest ${Math.round(Math.max(...sizes) / 1024)} KB)`);
