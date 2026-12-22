/* The rules of island life, all of them, in the order they need each other. Importing this sets the globals core/eco.js looks for. */
import "../../../../util.js?core";
import { root } from "./links.js";
import "./catalog.js";
import { addKeepsakes } from "./catalog.js";
import "./hunger.js";
import pets from "./pets.js";
import farm from "./farm.js";
import crops from "./crops.js";
import shops from "./shops.js";
import kitchen from "./kitchen.js";
import jobs from "./jobs.js";
import collect from "./collect.js";
import { watch } from "../catchup.js";
import { excuse } from "../excuse.js";

addKeepsakes(); // after the shops' goods, as in v90
// Pier fish [id, en, es, rarity, weight], from shop.js. The fisher and the aquarium use the same list.
export const FISH = [
  ["goby", "Pebble goby", "Gobio piedrita", "common", 20], ["sardine", "Silver sardine", "Sardina plateada", "common", 20], ["minnow", "Mint minnow", "Charal de menta", "common", 20],
  ["clownfish", "Clownfish", "Pez payaso", "uncommon", 10], ["puffer", "Pufferfish", "Pez globo", "uncommon", 10], ["parrotfish", "Parrotfish", "Pez loro", "uncommon", 10],
  ["angel", "Sunset angelfish", "Pez ángel del atardecer", "rare", 3], ["tuna", "Starry tuna", "Atún estrellado", "rare", 3], ["koi", "Cherry koi", "Koi cereza", "rare", 3],
  ["moonfish", "Golden moonfish", "Pez luna dorado", "legendary", 1]
].map(([id, en, es, rarity, weight]) => ({ id, en, es, rarity, weight }));
(root.POCO_SHOP ||= {}).fish = FISH;

/* The companions' jobs are the first thing to live through a missed day (core/eco.js, v90's order), so this is the moment
   to take the "before" picture for the coming-back card. The rules themselves are untouched. */
root.POCO_JOBS = { ...jobs, sync(e, date) { watch(e, date); return jobs.sync(e, date); } };
/* A companion who is gone doesn't stand on the crew's list until tomorrow: the old rules strike them out a day late, when the next day starts. */
{ const P = root.POCO_PETS, sync = P.sync; P.sync = (e, ...a) => { const r = sync(e, ...a), j = e.jobs, here = (w) => (e.pets?.owned || []).some((p) => p.id === w.pet), n = j?.workers?.length; if (n && !j.workers.every(here)) { j.workers = j.workers.filter(here); return true; } return r; }; }
excuse(root); // a day on which the farm couldn't be reached because of us doesn't count as unfed

export { pets, farm, crops, shops, kitchen, jobs, collect };
export { item, items, farms, offshore } from "./catalog.js";
