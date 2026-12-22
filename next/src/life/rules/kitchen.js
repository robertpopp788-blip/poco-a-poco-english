/* Kitchen: recipes from produce, cooking, sharing. Rules ported as is from kitchen.js (the pages are in screens/). */
import { root } from "./links.js";
import "./catalog.js";
import { dnum } from "./dates.js";
const MAX_DAYS = 7;
const DISHES = () => ((root.ISLAND_CATALOG || {}).items || []).filter((it) => it.cat === "dish");
const dish = (id) => DISHES().find((d) => d.id === id || d.id === "dish_" + id) || null;
const bare = (id) => String(id).replace(/^dish_/, "");
const H = () => root.POCO_HUNGER;

function state(e) {
  e.inv ||= {};
  const k = e.kitchen ||= { seen: {}, known: [], cooked: {} };
  k.seen ||= {}; k.known ||= []; k.cooked ||= {};
  return k;
}

function learn(e) {
  const k = state(e);
  for (const d of DISHES()) for (const id in d.recipe) if (e.inv[id] > 0) k.seen[id] = 1;
  const fresh = DISHES().filter((d) => !k.known.includes(d.id) && Object.keys(d.recipe).every((id) => k.seen[id])).map((d) => d.id);
  k.known.push(...fresh);
  return fresh;
}
const missing = (e, d) => Object.entries(d.recipe).filter(([id, n]) => (e.inv[id] || 0) < n).map(([id]) => id);
const full = (e, d) => (e.inv[d.id] || 0) >= (d.max || 20);

function why(e, id) {
  const d = dish(id);
  return !d || !state(e).known.includes(d.id) ? "unknown" : missing(e, d).length ? "missing" : full(e, d) ? "full" : "";
}
function cook(e, id, date) {
  const d = dish(id);
  learn(e);
  if (!d || why(e, d.id)) return false;
  for (const [ing, n] of Object.entries(d.recipe)) { e.inv[ing] -= n; if (!e.inv[ing]) delete e.inv[ing]; }
  e.inv[d.id] = (e.inv[d.id] || 0) + 1;
  const k = state(e);
  k.cooked[d.id] = (k.cooked[d.id] || 0) + 1;
  k.last = { date, id: d.id };
  if (k.cooked[d.id] === 1) e.diary?.push({ id: d.id, date, en: `We cooked ${d.en.toLowerCase()} for the first time.`, es: `Cocinamos ${d.es.toLowerCase()} por primera vez.` });
  return true;
}
const take = (e, d) => { if (!--e.inv[d.id]) delete e.inv[d.id]; };

function plate(e, id, date) {
  const d = dish(id), P = e.pets, pet = P && P.owned && P.owned.find((p) => p.id === P.active);
  if (!d || !d.feeds || !(e.inv[d.id] > 0) || !pet || !H() || !root.POCO_PETS) return 0;
  const st = root.POCO_PETS.mood(pet, date);
  if (st.dead) return 0;
  return Math.max(0, Math.min(d.feeds, MAX_DAYS - st.reserve + (st.missed ? 1 : 0)));
}

function share(e, id, date) {
  const d = dish(id), days = plate(e, id, date);
  if (!days) return 0;
  const pet = e.pets.owned.find((p) => p.id === e.pets.active), st = root.POCO_PETS.mood(pet, date);
  pet.through = H().add(st.missed ? date : pet.through, days - (st.missed ? 1 : 0));
  take(e, d);
  if (pet.lastMeal !== date) {
    pet.lastMeal = date;
    e.diary?.push({ id: pet.id, pet: pet.id, date, en: `We shared ${d.en.toLowerCase()}. I'm full for ${days === 1 ? "a day" : days + " days"}!`,
      es: `Compartimos ${d.es.toLowerCase()}. ¡Estoy lleno para ${days === 1 ? "un día" : days + " días"}!` });
  }
  return days;
}
const herd = (e) => Object.entries(e.farm?.pens || {}).filter(([, p]) => p.animals?.length);

function feedFarm(e, id) {
  const d = dish(id), F = root.POCO_FARM;
  if (!d || !d.farmFeed || !(e.inv[d.id] > 0) || !F || !herd(e).length) return 0;
  take(e, d);
  e.farm.feed = (e.farm.feed || 0) + d.farmFeed;
  for (const [pen] of herd(e)) F.fill(e, pen);
  return d.farmFeed;
}

function jobCook(e, date) {
  learn(e);
  const k = state(e), d = DISHES().filter((d) => !why(e, d.id)).sort((a, b) => (k.cooked[a.id] || 0) - (k.cooked[b.id] || 0))[0];
  return d && cook(e, d.id, date) ? { id: d.id, en: d.en, es: d.es } : null;
}

const canCook = (e) => { const known = e.kitchen?.known || []; return DISHES().some((d) => known.includes(d.id) && !missing(e, d).length && !full(e, d)); };
function list(e, date) {
  const k = state(e);
  return DISHES().map((d) => ({ id: d.id, name: bare(d.id), en: d.en, es: d.es, recipe: d.recipe, feeds: d.feeds, farmFeed: d.farmFeed || 0,
    known: k.known.includes(d.id), cooked: k.cooked[d.id] || 0, ready: !why(e, d.id), owned: e.inv[d.id] || 0, plate: date ? plate(e, d.id, date) : 0 }));
}
const core = { state, learn, why, cook, plate, share, feedFarm, jobCook, canCook, list, missing, MAX_DAYS, dnum };

const listeners = new Set();
function fire(type, id) {
  const ev = { type, id: bare(id), dish: "dish_" + bare(id) };
  for (const fn of [...listeners]) { try { fn(ev); } catch (err) { console.error("kitchen", err); } }
}
const item = (id) => (root.ISLAND_CATALOG?.items || []).find((it) => it.id === id);
const app = () => root.POCO_APP, ECO = () => app().ECO(), today = () => app().today();
const farmOf = (id) => {
  const p = item(id);
  return p?.farm ? (root.ISLAND_CATALOG.farms || []).find((x) => x.key === p.farm) || null
    : p?.cat === "basket" ? { key: "animals", en: "the farm animals", es: "los animales de la granja" } : null;
};
// Recipes are learned once every ingredient has been in the basket. -> the new dish ids
function learnNow() {
  const fresh = learn(ECO());
  if (!fresh.length) return fresh;
  app().save();
  fresh.forEach((id) => fire("learn", id));
  return fresh;
}
const now = (fn, kind) => (id) => {
  const n = fn(ECO(), id, today());
  if (n) { app().save(); fire(kind, id); if (kind === "cook") try { root.MISSIONS?.note?.("cook"); } catch (err) {} }
  return n;
};
const cookNow = now(cook, "cook"), shareNow = now(share, "eat"), feedNow = now(feedFarm, "feed");
export const kitchen = {
  core, item, farmOf, learnNow,
  recipes: () => list(ECO(), today()),
  cook: cookNow, share: shareNow, feedFarm: feedNow,
  gave: (id) => { if (dish(id)) fire("gift", id); },
  onChange: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
  jobCook: (e, date) => { const d = jobCook(e, date); if (d) fire("cook", d.id); return d; },
  canCook
};
root.POCO_KITCHEN = kitchen;
export default kitchen;
if (root.POCO_CROPS?.onChange) root.POCO_CROPS.onChange((ev) => { if (ev.type === "harvest" && root.POCO_APP?.S?.eco) learnNow(); });
