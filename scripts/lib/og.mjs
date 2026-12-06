// Drawing helpers for the 1200 x 630 social cards (scripts/og-card.mjs and scripts/og-guides.mjs). Everything is drawn
// at whole pixels with pngjs: the lockup SVG is 16 px rects and Pixelify Sans is all straight edges, so no rasterizer
// is needed.
import fs from "node:fs";
import path from "node:path";
import { PNG } from "pngjs";

export const root = path.resolve(import.meta.dirname, "../..");
export const W = 1200;
export const H = 630;
export const C = {
  bg: "#1C1E26",
  line: "#3A3E4C",
  stone: "#4D5263",
  accent: "#4FE3EC",
  gold: "#FFC766",
  xp: "#8EF04A",
  text: "#E6E8EF",
  muted: "#A4A9B8",
  slotBg: "#171920",
};

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

export function canvas() {
  const png = new PNG({ width: W, height: H });
  /** Fills a rectangle, blending `color` over what is there at `alpha`. */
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
  return { png, fill };
}

/** The slate tile with the faint grid (the site's --grid-line, white at 3.5 %). */
export function tile(fill) {
  fill(0, 0, W, H, C.bg);
  for (let x = 0; x < W; x += 16) fill(x, 0, 1, H, "#FFFFFF", 0.035);
  for (let y = 0; y < H; y += 16) fill(0, y, W, 1, "#FFFFFF", 0.035);
}

/** The dark-background lockup (1632 x 256) at `scale`, top left at (ox, oy). Returns its drawn size. */
export function lockup(fill, ox, oy, scale) {
  const svg = fs.readFileSync(path.join(root, "public/brand/lockup-horizontal-dark-bg.svg"), "utf8");
  for (const m of svg.matchAll(/<rect x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)" fill="(#[0-9A-Fa-f]{6})"\/>/g)) {
    const [x, y, w, h] = m.slice(1, 5).map(Number);
    fill(ox + x * scale, oy + y * scale, w * scale, h * scale, m[5]);
  }
  return { w: 1632 * scale, h: 256 * scale };
}

/** The ore seam (global.css .seam) at twice its size, `width` wide, fading out over its last 40 %. */
export function seam(fill, ox, y, width) {
  const top = [[C.line, 12], [C.stone, 12], [C.line, 16], [C.accent, 4], [C.stone, 20], [C.line, 20], [C.stone, 20], [C.line, 24]];
  const bottom = [[C.stone, 16], [C.line, 20], [C.stone, 20], [C.line, 20], [C.gold, 4], [C.line, 16], [C.stone, 32]];
  function row(pattern, ry) {
    let x = 0;
    while (x < width) {
      for (const [color, w] of pattern) {
        for (let i = 0; i < w * 2 && x + i < width; i++) {
          const t = (x + i) / width;
          const alpha = t < 0.6 ? 1 : Math.max(0, 1 - (t - 0.6) / 0.4);
          fill(ox + x + i, ry, 1, 8, color, alpha);
        }
        x += w * 2;
        if (x >= width) break;
      }
    }
  }
  row(top, y);
  row(bottom, y + 8);
}

/** An XP bar along the bottom edge, `share` of it filled. */
export function xpBar(fill, share) {
  fill(0, H - 12, W, 12, C.line);
  if (share > 0) fill(0, H - 12, Math.round(W * share), 12, C.xp);
}

export function write(png, rel) {
  const out = path.join(root, rel);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const buf = PNG.sync.write(png, { colorType: 2 });
  fs.writeFileSync(out, buf);
  return buf.length;
}
