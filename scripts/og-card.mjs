// The site-wide social card (og:image): 1200 x 630, the dark brand lockup on the slate tile with its 16 px grid and an ore
// seam under it, like a page header. Guides get their own cards from scripts/og-guides.mjs.
// Usage: node scripts/og-card.mjs   (writes public/brand/og-card.png)
import { H, W, canvas, lockup, seam, tile, write, xpBar } from "./lib/og.mjs";

const { png, fill } = canvas();
tile(fill);

// The lockup, 1632 x 256 drawn at 10/16: 1020 x 160, each logo pixel 10 px.
const scale = 10 / 16;
const lw = 1632 * scale;
const lh = 256 * scale;
const ox = Math.round((W - lw) / 2);
const oy = Math.round((H - lh) / 2) - 30;
lockup(fill, ox, oy, scale);

// The ore seam under the lockup, as wide as it.
seam(fill, ox, oy + lh + 48, lw);

// An XP bar along the bottom edge, as on the guide pages.
xpBar(fill, 0.62);

write(png, "public/brand/og-card.png");
console.log(`Wrote public/brand/og-card.png (${W} x ${H})`);
