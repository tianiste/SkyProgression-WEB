import type { APIRoute } from "astro";
import { loadGear } from "../../gear/load";
import { gearDetails } from "../../gear/split";

/** Stats, set bonuses and other facts per set id, fetched by the armor page once a set is picked (see src/gear/split.ts). */
export const GET: APIRoute = () => new Response(JSON.stringify(gearDetails(loadGear())), { headers: { "Content-Type": "application/json" } });
