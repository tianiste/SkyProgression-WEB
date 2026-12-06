import { mobIconStyle } from "../bestiary/mob-icons";

/**
 * A Bestiary family's head in a sunken inventory slot, next to its name. A family with no icon gets the empty slot, the
 * same size, so rows stay aligned. `size` is a whole-number multiple of 16.
 */
export function MobIcon({ id, size = 16, bare = false }: { id: string; size?: number; bare?: boolean }) {
  const style = mobIconStyle(id, size);
  const mob = <span class={style ? "mob" : "mob none"} style={{ width: `${size}px`, height: `${size}px`, ...(style ?? {}) }} />;
  return bare ? mob : <span class="slot mob-slot" aria-hidden="true">{mob}</span>;
}
