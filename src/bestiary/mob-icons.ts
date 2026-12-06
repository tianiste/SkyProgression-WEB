// Bestiary mob icons: each family's head from one sprite sheet (scripts/bestiary/import-mob-icons.mjs), so a page with
// hundreds of mobs makes one image request. Shared by the player Bestiary tab, the /bestiary/ planner and the guide.
import sheet from "../data/bestiary-icons.json";

const families = sheet.families as Record<string, number[]>;

/** Family id as the sheet keys it: "<island id>/<family name>" (the planner's FamilyInfo.id). */
export const mobKey = (island: string, name: string) => `${island}/${name}`;

export const hasMobIcon = (key: string) => key in families;

/**
 * CSS for a family's head at `size` px, a whole-number multiple of the 16 px tile, or null when the family has none.
 * The background is the sheet scaled as a whole, so the head stays on whole pixels.
 */
export function mobIconStyle(key: string, size = 16): Record<string, string> | null {
  const at = families[key];
  if (!at) return null;
  const [col = 0, row = 0] = at;
  return {
    backgroundImage: `url(${sheet.file})`,
    backgroundSize: `${sheet.cols * size}px ${sheet.rows * size}px`,
    backgroundPosition: `${-col * size}px ${-row * size}px`,
  };
}

/** The same, as an inline style attribute (for HTML built outside Preact). */
export const mobIconCss = (key: string, size = 16) => {
  const s = mobIconStyle(key, size);
  return s ? Object.entries(s).map(([k, v]) => `${k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}:${v}`).join(";") : "";
};
