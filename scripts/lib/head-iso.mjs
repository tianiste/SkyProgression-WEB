// Player head skins drawn small: an isometric cube (renderHead, the site's item heads) or the flat face (renderFace,
// the Bestiary mob icons). Shared by scripts/import-icons.mjs and scripts/bestiary/import-mob-icons.mjs.
import { PNG } from "pngjs";

function readPng(buf) {
  const end = buf.indexOf("IEND");
  if (end > 0) buf = buf.subarray(0, end + 8);
  return { png: PNG.sync.read(buf) };
}

/**
 * A player head skin drawn as a small isometric cube (top, front and left side, with the hat layer and simple shading),
 * the way SkyCrypt draws heads (its renderer builds on Crafatar's). Rendered at 32x32 with 4x4 supersampling.
 */
export function renderHead(skin) {
  const { png } = readPng(skin);
  const S = 32, L = 15, c = Math.cos(Math.PI / 6), s = 0.5, ox = 16, oy = L + 1, SS = 4;
  const texel = (tx, ty) => {
    const i = (Math.min(ty, png.height - 1) * png.width + Math.min(tx, png.width - 1)) * 4;
    return [png.data[i], png.data[i + 1], png.data[i + 2], png.data[i + 3]];
  };
  // Faces: [skin x, skin y] of the 8x8 region, shade, and how a screen point maps to (u, v) in 0..1.
  const faces = [
    // Top (y = L): p = O + x(c,s) + z(-c,s) - (0,L)
    { at: [8, 0], shade: 1, uv: (px, py) => { const a = px / c, b = (py + L) / s; const x = (a + b) / 2, z = (b - a) / 2; return [x / L, z / L]; } },
    // Front (z = L): p = O + x(c,s) + L(-c,s) - (0,y)
    { at: [8, 8], shade: 0.86, uv: (px, py) => { const x = px / c + L; const y = x * s + L * s - py; return [x / L, (L - y) / L]; } },
    // Left side (x = L): p = O + L(c,s) + z(-c,s) - (0,y)
    { at: [16, 8], shade: 0.7, uv: (px, py) => { const z = L - px / c; const y = L * s + z * s - py; return [(L - z) / L, (L - y) / L]; } },
  ];
  const sample = (px, py) => {
    let out = null;
    for (const f of faces) {
      const [u, v] = f.uv(px, py);
      if (u < 0 || u >= 1 || v < 0 || v >= 1) continue;
      const tx = f.at[0] + Math.floor(u * 8), ty = f.at[1] + Math.floor(v * 8);
      const base = texel(tx, ty), hat = texel(tx + 32, ty);
      const a = hat[3] / 255;
      const rgb = [0, 1, 2].map((k) => (hat[k] * a + base[k] * (1 - a)) * f.shade);
      out = [...rgb, 255];
      if (f !== faces[0]) break;
      // The top face is drawn under the sides only where a side does not cover the point.
    }
    return out;
  };
  const img = new PNG({ width: S, height: S });
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const acc = [0, 0, 0, 0];
      for (let sy = 0; sy < SS; sy++)
        for (let sx = 0; sx < SS; sx++) {
          const c4 = sample(x + (sx + 0.5) / SS - ox, y + (sy + 0.5) / SS - oy);
          if (!c4) continue;
          for (let k = 0; k < 3; k++) acc[k] += c4[k];
          acc[3] += 1;
        }
      const o = (y * S + x) * 4;
      if (acc[3]) for (let k = 0; k < 3; k++) img.data[o + k] = Math.round(acc[k] / acc[3]);
      img.data[o + 3] = Math.round((acc[3] / (SS * SS)) * 255);
    }
  return img;
}

/**
 * A player head skin's face (front, with the hat layer over it) at the given whole-number scale: 8x8 at 1, 16x16 at 2.
 * Pixel art, so it stays sharp at any whole-number size.
 */
export function renderFace(skin, scale = 2) {
  const { png } = readPng(skin);
  const S = 8 * scale;
  const img = new PNG({ width: S, height: S });
  const texel = (tx, ty) => {
    const i = (ty * png.width + tx) * 4;
    return [png.data[i], png.data[i + 1], png.data[i + 2], png.data[i + 3]];
  };
  // Minecraft draws no hat layer when its area (x 32-63, y 0-15) has no transparent pixel: old skins fill it solid.
  let hatUsed = false;
  for (let y = 0; y < 16 && !hatUsed; y++) for (let x = 32; x < 64; x++) if (texel(x, y)[3] < 128) hatUsed = true;
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 8; x++) {
      const base = texel(8 + x, 8 + y);
      const hat = texel(40 + x, 8 + y);
      const a = hatUsed ? hat[3] / 255 : 0;
      const rgb = [0, 1, 2].map((k) => Math.round(hat[k] * a + base[k] * (1 - a)));
      for (let dy = 0; dy < scale; dy++)
        for (let dx = 0; dx < scale; dx++) {
          const o = ((y * scale + dy) * S + x * scale + dx) * 4;
          img.data[o] = rgb[0];
          img.data[o + 1] = rgb[1];
          img.data[o + 2] = rgb[2];
          img.data[o + 3] = 255;
        }
    }
  return img;
}
