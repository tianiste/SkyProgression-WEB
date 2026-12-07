/**
 * Sources named on the site. Guides refer to them by key; links are kept here so they are set in one place.
 */
export interface Person {
  name: string;
  links: { label: string; url: string }[];
}

export const PEOPLE = {
  skyprogression: { name: "SkyProgression", links: [] },
  "hypixel-wiki": { name: "Official Hypixel SkyBlock Wiki", links: [{ label: "wiki", url: "https://hypixelskyblock.minecraft.wiki/" }] },
  "mining-cult": { name: "Mining Cult Discord", links: [] },
  "foraging-community": { name: "Foraging community Discord", links: [] },
  casters: { name: "Casters Fishing Community", links: [] },
  "bestiary-community": { name: "Bestiary guide Discord", links: [] },
} satisfies Record<string, Person>;

export type PersonId = keyof typeof PEOPLE;
export const PEOPLE_IDS = Object.keys(PEOPLE) as [PersonId, ...PersonId[]];
export const person = (id: PersonId): Person => PEOPLE[id];
