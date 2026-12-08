import { defineCollection } from "astro:content";
import { glob, file } from "astro/loaders";
import { z } from "astro/zod";
import { guideSchema, person } from "./schema/guide";
import { PERK_IDS } from "./data/perks";
import { HOTF_PERK_IDS } from "./data/hotf";

const guides = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/guides" }),
  schema: guideSchema,
});

/** HOTM trees: perk ID to level ("max", or a number; 1 means unlocked only to reach other perks). */
const trees = defineCollection({
  loader: glob({ pattern: "*.yaml", base: "./src/content/trees" }),
  schema: z.object({
    title: z.string(),
    method: z.string(),
    status: z.enum(["published", "coming-soon"]),
    order: z.number().default(100),
    author: person.optional(),
    /** Who collected the picture with its numbers (the HOTM tree guide). */
    collector: person.optional(),
    /** Heading on the other-trees page, for trees whose method has no guide here. */
    group: z.string().optional(),
    hotm: z.number().int().min(1).max(10).optional(),
    /** Tokens: every unlocked node, the selected ability included. Powder: the perks at the drawn levels, from the wiki LevelCost formulas, rounded up to 0.1M; Core of the Mountain not included. */
    tokens: z.number().int().min(1).optional(),
    powder: z.object({ mithril: z.number().int().optional(), gemstone: z.number().int().optional(), glacite: z.number().int().optional() }).optional(),
    ability: z.enum(["mining_speed_boost", "maniac_miner", "pickobulus", "anomalous_desire", "gemstone_infusion", "sheer_force"]).optional(),
    perks: z.partialRecord(z.enum(PERK_IDS), z.union([z.literal("max"), z.number().int().min(1)])).default({}),
    disabled: z.array(z.enum(PERK_IDS)).default([]),
    /** Abilities unlocked next to the selected one (both used). */
    unlocked: z.array(z.enum(PERK_IDS)).default([]),
    note: z.string().optional(),
  }),
});

/** Heart of the Forest trees: perk ID to level, as for HOTM trees. */
const hotf = defineCollection({
  loader: glob({ pattern: "*.yaml", base: "./src/content/hotf" }),
  schema: z.object({
    title: z.string(),
    order: z.number(),
    author: person.optional(),
    hotf: z.number().int().min(1).max(8),
    tokens: z.number().int().min(1),
    /** Center of the Forest level the tree assumes. */
    center: z.number().int().min(1).max(5).optional(),
    /** The guide's whispers to max the tree. */
    whispers: z.object({ forest: z.number().int(), desert: z.number().int() }).optional(),
    perks: z.partialRecord(z.enum(HOTF_PERK_IDS), z.union([z.literal("max"), z.number().int().min(1)])).default({}),
    blocked: z.array(z.enum(HOTF_PERK_IDS)).default([]),
    note: z.string().optional(),
  }),
});

const attributes = defineCollection({
  loader: file("./src/content/attributes.yaml"),
  schema: z.object({
    name: z.string(),
    shard: z.string(),
    rarity: z.enum(["Common", "Uncommon", "Rare", "Epic", "Legendary"]),
    family: z.enum(["stat", "misc", "intelligence", "foraging", "fishing"]),
    effect: z.string(),
    note: z.string().optional(),
  }),
});

const stats = defineCollection({
  loader: file("./src/content/stats.yaml"),
  schema: z.object({
    name: z.string(),
    order: z.number(),
    summary: z.string().optional(),
    totals: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
    sources: z.array(
      z.object({
        group: z.string(),
        source: z.string(),
        value: z.string(),
        note: z.string().optional(),
      }),
    ),
  }),
});

export const collections = { guides, trees, hotf, attributes, stats };
