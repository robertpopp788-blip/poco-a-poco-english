/* The wish: the one thing the player is saving for. Hers (S.next.life.wish), or picked for her (S.next.life.goal). Either way it stays until she
   buys it or changes it: reached, it says "You can get it now", and nothing dearer pushes in front of it.
   Its bar is how a lesson turns into something on the island, so it shows on the end screen, on Today and in the shop. */
import { ECO, mine, save, emit, pets, crops, item, farms } from "./eco.js";
import { farmName, nameOf } from "./words.js";

/* A sensible order for someone starting out: something quick that grows, then a friend to look after, then the sea. */
const PATH = ["farm_flowers", "hutch", "rabbit", "farm_berries", "bowl", "rod", "farm_garden", "farm_milpa", "land2", "coop", "egg", "farm_greenhouse", "kitten",
  "feeder", "farm_mushrooms", "farm_orchard", "duckhouse", "duck", "bunkhouse", "farm_agave", "sheeppen", "sheep", "bigbowl", "silo", "land3", "farm_pond", "puppy", "shovel",
  "goatpen", "goat", "tavern", "pigsty", "pig", "barn", "cow", "farm_cacao", "fountain", "hottub", "land4", "fox", "panda", "dragon"];

/* Worth wanting for somebody with a full purse, from dear to dearest: the big things of the island and the rare companions. */
const DREAMS = ["fountain", "windmill", "farm_greenhouse", "penguin", "farm_cacao", "piano", "golden_rod", "koala", "hottub", "redpanda", "land3", "land4", "mushroom", "cloudsheep", "starjelly", "unicorn", "dragon"], RICH = 6;

const TOOLS = { shovel: 150 }, CREW = { bunkhouse: [120, 150, 220], tavern: 200 };
/* What a thing costs now, or null when it can't be bought (any more). */
export function priceOf(e, id) {
  if (id.startsWith("farm_")) { const f = farms.find((x) => "farm_" + x.key === id); return f && !e.crops?.farms?.[f.key] ? f.price : null; }
  if (id === "bunkhouse") return CREW.bunkhouse[e.jobs?.house || 0] ?? null;
  if (id === "tavern") return e.jobs?.tavern ? null : CREW.tavern;
  const it = item(id);
  if (!it || !(it.price || TOOLS[id])) return null;
  if (it.meal) return pets.find(e, id) ? null : it.price;
  if (it.capacity) return pets.capacity(e) >= it.capacity ? null : it.price;
  if (it.size) return e.land.size >= it.size ? null : it.price;
  if (it.days) return Object.values(e.farm?.pens || {}).some((p) => p.limit < it.days) ? it.price : null;
  if (it.animal) return !e.inv[it.needs] || (e.farm?.pens?.[it.needs]?.animals.length || 0) + (id === "egg" ? e.coop.eggs.length : 0) >= it.max ? null : it.price;
  return (e.inv[id] || 0) >= (it.max || 1) ? null : it.price || TOOLS[id];
}
/* Things that need something else first aren't offered on their own (a second companion before a bunkhouse...). */
const makesSense = (e, id) => id === "bunkhouse" || id === "tavern" ? (e.jobs?.workers || []).length > 0 : id === "land3" ? e.land.size === 2 : id === "land4" ? e.land.size === 3 : id === "golden_rod" ? !!e.inv.rod : true;

/* The pick itself isn't something she did, so it asks for no save of its own: it goes along with the next one. */
export function wishId(e = ECO()) {
  const m = mine(), still = (id) => !!id && priceOf(e, id) !== null;
  if (still(m.wish)) return m.wish;
  if (still(m.goal)) return m.goal;
  const id = suggest(e); if (e === ECO() && (m.goal || null) !== id) { if (id) m.goal = id; else delete m.goal; delete m.wish; }
  return id;
}
/* Everything there is to save for, the cheapest first: for the player who wants to choose. */
export const choices = (e = ECO()) => [...new Set([...PATH, ...DREAMS])].filter((id) => priceOf(e, id) > 0 && makesSense(e, id)).sort((a, b) => priceOf(e, a) - priceOf(e, b));
function suggest(e) {
  const can = (id) => priceOf(e, id) !== null && makesSense(e, id), first = PATH.find(can) || null;
  if (first && priceOf(e, first) * RICH > e.carrots) return first;
  // Small change for her: the first dream she still has to save for, or else the greatest one.
  const dreams = DREAMS.filter(can).sort((a, b) => priceOf(e, a) - priceOf(e, b));
  return dreams.find((id) => priceOf(e, id) > e.carrots) || dreams.at(-1) || first;
}
/* -> { id, name: [en, es], art, price, have, left, pct, ready, pinned } or null when everything is bought */
export function wish(e = ECO()) {
  const id = wishId(e);
  if (!id) return null;
  const price = priceOf(e, id), have = Math.min(price, e.carrots);
  return { id, name: id.startsWith("farm_") ? farmName(id.slice(5)) : nameOf(id), art: id, price, have, left: price - have, pct: have / price, ready: have >= price, pinned: mine().wish === id };
}
export function setWish(id) {
  const m = mine();
  if (id && m.wish !== id) m.wish = id; else if (m.wish) { m.goal = m.wish; delete m.wish; }
  save(); emit("goal", wish());
  return wish();
}
