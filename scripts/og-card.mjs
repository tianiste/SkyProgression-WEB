// The site-wide social card (og:image): 1200 x 630, the dark brand lockup on the slate tile with its 16 px grid and an ore
// seam under it, like a page header. The lockup SVG is all 16 px rects, so it is drawn here at whole pixels, no rasterizer.
// Usage: node scripts/og-card.mjs   (writes public/brand/og-card.png)
import fs from "node:fs";
import path from "node:path";
import { PNG } from "pngjs";

const root = path.resolve(import.meta.dirname, "..");
const W = 1200;
const H = 630;
const BG = "#1C1E26";
const LINE = "#3A3E4C";
const STONE = "#4D5263";
const ACCENT = "#4FE3EC";
const GOLD = "#FFC766";
const XP = "#8EF04A";

const png = new PNG({ width: W, height: H });
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
function fill(x, y, w, h, color, alpha = 1) {
  const [r, g, b] = rgb(color);
  for (let j = Math.max(0, y); j < Math.min(H, y + h); j++)
    for (let i = Math.max(0, x); i < Math.min(W, x + w); i++) {
      const k = (j * W + i) * 4;
      const d = png.data;
      d[k] = Math.round(d[k] * (1 - alpha) + r * alpha);
      d[k + 1] = Math.round(d[k + 1] * (1 - alpha) + g * alpha);
      d[k + 2] = Math.round(d[k + 2] * (1 - alpha) + b * alpha);
      d[k + 3] = 255;
    }
}

// Slate tile with the faint grid (the site's --grid-line, white at 3.5 %).
fill(0, 0, W, H, BG);
for (let x = 0; x < W; x += 16) fill(x, 0, 1, H, "#FFFFFF", 0.035);
for (let y = 0; y < H; y += 16) fill(0, y, W, 1, "#FFFFFF", 0.035);

// The lockup, 1632 x 256 drawn at 10/16: 1020 x 160, each logo pixel 10 px.
const svg = fs.readFileSync(path.join(root, "public/brand/lockup-horizontal-dark-bg.svg"), "utf8");
const scale = 10 / 16;
const lw = 1632 * scale;
const lh = 256 * scale;
const ox = Math.round((W - lw) / 2);
const oy = Math.round((H - lh) / 2) - 30;
for (const m of svg.matchAll(/<rect x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)" fill="(#[0-9A-Fa-f]{6})"\/>/g)) {
  const [x, y, w, h] = m.slice(1, 5).map(Number);
  fill(ox + x * scale, oy + y * scale, w * scale, h * scale, m[5]);
}

// The ore seam (global.css .seam) under the lockup, at twice its size, fading out to the right.
const seamY = oy + lh + 48;
const top = [[LINE, 12], [STONE, 12], [LINE, 16], [ACCENT, 4], [STONE, 20], [LINE, 20], [STONE, 20], [LINE, 24]];
const bottom = [[STONE, 16], [LINE, 20], [STONE, 20], [LINE, 20], [GOLD, 4], [LINE, 16], [STONE, 32]];
const seamW = lw;
function seamRow(pattern, y) {
  let x = 0;
  while (x < seamW) {
    for (const [color, w] of pattern) {
      for (let i = 0; i < w * 2 && x + i < seamW; i++) {
        const t = (x + i) / seamW;
        const alpha = t < 0.6 ? 1 : Math.max(0, 1 - (t - 0.6) / 0.4);
        fill(ox + x + i, y, 1, 8, color, alpha);
      }
      x += w * 2;
      if (x >= seamW) break;
    }
  }
}
seamRow(top, seamY);
seamRow(bottom, seamY + 8);

// An XP bar along the bottom edge, as on the guide pages.
fill(0, H - 12, W, 12, LINE);
fill(0, H - 12, Math.round(W * 0.62), 12, XP);

const out = path.join(root, "public/brand/og-card.png");
fs.writeFileSync(out, PNG.sync.write(png, { colorType: 2 }));
console.log(`Wrote ${path.relative(root, out)} (${W} x ${H})`);
