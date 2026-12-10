/**
 * The last Minecraft name looked up successfully, kept in this browser (localStorage "player-name") so every name box
 * starts filled and the header can link to that player's page. Nothing is sent anywhere.
 */
const KEY = "player-name";
const NAME = /^[A-Za-z0-9_]{1,16}$/;

/** Fired on window when the name changes, so the header updates without a reload. */
export const NAME_EVENT = "player-name";

export function rememberedName(): string {
  try {
    const name = localStorage.getItem(KEY) ?? "";
    return NAME.test(name) ? name : "";
  } catch {
    return "";
  }
}

/** An empty string forgets the name. */
export function rememberName(name: string | null | undefined): void {
  if (name === null || name === undefined || (name !== "" && !NAME.test(name))) return;
  try {
    if (name) localStorage.setItem(KEY, name);
    else localStorage.removeItem(KEY);
    window.dispatchEvent(new Event(NAME_EVENT));
  } catch {
    // Storage blocked: the name just isn't remembered.
  }
}
