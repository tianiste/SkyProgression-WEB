// The accessories a player has, read from their profile (Hypixel API v2 member.inventory, Inventory API on).
import type { Nbt } from "../magic-find/nbt";
import { decodeNbt } from "../magic-find/nbt";
import type { Owned, OwnedCopy, Rarity } from "./calc";

export interface OwnedScan extends Owned {
  /** False when the profile has no inventory data (Inventory API off). */
  inventoryApi: boolean;
  /** Hypixel's own figure (accessory_bag_storage.highest_magical_power), when the profile has it. */
  highestMp?: number;
  /** The Rift Prism is consumed, not kept in the bag. */
  riftPrism: boolean;
  /** Places that could not be read. */
  unreadable: string[];
}

const obj = (v: unknown): Record<string, Nbt> | undefined =>
  v && typeof v === "object" && !Array.isArray(v) && !ArrayBuffer.isView(v) ? (v as Record<string, Nbt>) : undefined;
const strip = (s: string) => s.replace(/§./g, "");
// Longest first: "VERY SPECIAL" before "SPECIAL".
const LORE_RARITIES: [string, Rarity][] = [
  ["VERY SPECIAL", "VERY_SPECIAL"],
  ["LEGENDARY", "LEGENDARY"],
  ["UNCOMMON", "UNCOMMON"],
  ["SPECIAL", "SPECIAL"],
  ["MYTHIC", "MYTHIC"],
  ["DIVINE", "DIVINE"],
  ["COMMON", "COMMON"],
  ["RARE", "RARE"],
  ["EPIC", "EPIC"],
];

/** Every SkyBlock item in one inventory's NBT, with its rarity from the last lore line. */
export function copiesIn(root: Nbt, where: string): OwnedCopy[] {
  const list = obj(root)?.i;
  if (!Array.isArray(list)) return [];
  const out: OwnedCopy[] = [];
  for (const raw of list) {
    const tag = obj(obj(raw)?.tag);
    const extra = obj(tag?.ExtraAttributes);
    const id = extra?.id;
    if (typeof id !== "string") continue;
    const lore = obj(tag?.display)?.Lore;
    const last = Array.isArray(lore) && lore.length ? strip(String(lore[lore.length - 1])) : "";
    const rarity = LORE_RARITIES.find(([word]) => last.includes(word))?.[1];
    out.push({ id, rarity, recombobulated: Number(extra?.rarity_upgrades ?? 0) > 0, where });
  }
  return out;
}

type Inv = Record<string, any> | undefined;
const PLACES: [string, (i: Inv) => string | undefined][] = [
  ["inventory", (i) => i?.inv_contents?.data],
  ["ender chest", (i) => i?.ender_chest_contents?.data],
  ["personal vault", (i) => i?.personal_vault_contents?.data],
];

export async function scanOwned(member: unknown, accessoryIds: Set<string>): Promise<OwnedScan> {
  const m = member as { inventory?: Inv; accessory_bag_storage?: { highest_magical_power?: number }; rift?: { access?: { consumed_prism?: boolean } } } | undefined;
  const inv = m?.inventory;
  const scan: OwnedScan = {
    inventoryApi: Boolean(inv?.bag_contents?.talisman_bag?.data || inv?.inv_contents?.data),
    bag: [],
    elsewhere: [],
    riftPrism: m?.rift?.access?.consumed_prism === true,
    unreadable: [],
  };
  const highest = m?.accessory_bag_storage?.highest_magical_power;
  if (typeof highest === "number") scan.highestMp = highest;
  if (!scan.inventoryApi) return scan;

  const read = async (where: string, data: string | undefined) => {
    if (!data) return [];
    try {
      return copiesIn(await decodeNbt(data), where).filter((c) => accessoryIds.has(c.id));
    } catch {
      scan.unreadable.push(where);
      return [];
    }
  };
  scan.bag = await read("accessory bag", inv?.bag_contents?.talisman_bag?.data);
  for (const [where, pick] of PLACES) scan.elsewhere.push(...(await read(where, pick(inv))));
  const backpacks = obj(inv?.backpack_contents) ?? {};
  for (const [n, b] of Object.entries(backpacks)) scan.elsewhere.push(...(await read(`backpack ${Number(n) + 1}`, (b as { data?: string })?.data)));
  if (scan.riftPrism) scan.bag.push({ id: "RIFT_PRISM", rarity: undefined, recombobulated: true, where: "consumed" });
  return scan;
}
