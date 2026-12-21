// Item icons in guide tables: a table cell that holds just an item's name (a rarity or level in brackets after it is
// fine) gets that item's icon in a slot before the name. Names are mapped to Hypixel IDs in icon-map.json "tableItem",
// so guide data never names an icon. Runs on the rendered guide HTML at build time (Astro's default Markdown processor
// takes no rehype plugins). A mapped name with no texture keeps an empty slot so the names stay aligned.
import map from "../data/icon-map.json";
import { itemIcon } from "./icons";

const NAMES = new Map(Object.entries(map.tableItem as Record<string, string>));

const plain = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&#x27;|&#39;|’/g, "'")
    .replace(/&amp;/g, "&")
    .trim();

function slot(id: string): string {
  const icon = itemIcon(id, { kind: "glyph", glyph: "item" });
  const inner =
    icon.kind === "texture"
      ? `<img class="icon${icon.smooth ? "" : " pixelated"}" src="${icon.src}" width="16" height="16" alt="" loading="lazy" decoding="async">`
      : `<span style="display:inline-block;width:16px;height:16px"></span>`;
  return `<span class="slot inline" aria-hidden="true">${inner}</span>`;
}

export function addTableIcons(html: string): string {
  return html.replace(/<td>([\s\S]*?)<\/td>/g, (whole, cell: string) => {
    const name = plain(cell).replace(/\s*\([^)]*\)\s*$/, "");
    const id = NAMES.get(name);
    return id ? `<td class="with-slot">${slot(id)}${cell}</td>` : whole;
  });
}
