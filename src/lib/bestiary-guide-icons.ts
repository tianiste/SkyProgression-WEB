// The Bestiary guide's mob icons: each family's head (src/bestiary/mob-icons.ts) in a slot before its name in the
// guide's "- **Name** - tip" lists, matched to NEU's families the same way as the tips (src/lib/bestiary-tips.ts). Runs on
// the rendered guide HTML at build time (Astro's default Markdown processor takes no rehype plugins). A top-level mob
// line the game data has no head for gets the empty slot; nested lines and other headings' lists are left alone.
import { ALIASES, SECTIONS } from "../bestiary/guide-sections";
import { mobIconCss, mobKey } from "../bestiary/mob-icons";
import { ISLANDS, familyKey } from "./bestiary";

/** Islands each guide section covers. */
const ISLANDS_OF = new Map<string, string[]>();
for (const [island, names] of Object.entries(SECTIONS)) for (const name of names) ISLANDS_OF.set(name, [...(ISLANDS_OF.get(name) ?? []), island]);

const plain = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&#x27;|&#39;|’/g, "'")
    .replace(/&amp;/g, "&")
    .trim();

/** The sheet key of the family a guide line names, looked up in the section's islands first, or null. */
function familyOf(section: string, name: string): string | null {
  const want = familyKey(ALIASES[name] ?? name);
  for (const id of ISLANDS_OF.get(section) ?? []) {
    const f = ISLANDS.find((i) => i.id === id)?.families.find((x) => familyKey(x.name) === want);
    if (f) return mobKey(id, f.name);
  }
  // A mob the guide lists under another place than NEU (Mithril Grubber in the Dwarven Mines): its one family anywhere.
  const anywhere = ISLANDS.flatMap((i) => i.families.filter((x) => familyKey(x.name) === want).map((x) => mobKey(i.id, x.name)));
  return anywhere.length === 1 ? anywhere[0]! : null;
}

function slot(key: string | null): string {
  const css = key ? mobIconCss(key, 16) : "";
  return `<span class="slot mob-slot inline" aria-hidden="true"><span class="${css ? "mob" : "mob none"}" style="width:16px;height:16px${css ? `;${css}` : ""}"></span></span>`;
}

export function addMobIcons(html: string): string {
  let section = "";
  let depth = 0;
  return html.replace(
    /<h([23])\b[^>]*>([\s\S]*?)<\/h\1>|<ul\b[^>]*>|<\/ul>|<li>(\s*<p>)?(\s*)<strong>([\s\S]*?)<\/strong>/g,
    (m, _h, heading: string | undefined, p: string | undefined, space: string, name: string | undefined) => {
      if (heading !== undefined) section = plain(heading);
      else if (m.startsWith("<ul")) depth++;
      else if (m === "</ul>") depth--;
      else if (name !== undefined && depth === 1 && ISLANDS_OF.has(section)) {
        return `<li>${p ?? ""}${space}${slot(familyOf(section, plain(name)))}<strong>${name}</strong>`;
      }
      return m;
    },
  );
}
