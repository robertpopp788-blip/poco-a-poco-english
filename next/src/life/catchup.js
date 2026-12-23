/* Coming back after days away. Runs the days that passed (the rules are untouched) and tells, kindly and exactly, what happened:
   what grew, what the crew did, who was lost, and one thing that would help next time. */
import pets from "./rules/pets.js";
import farm from "./rules/farm.js";
import crops from "./rules/crops.js";
import jobs from "./rules/jobs.js";
import { item } from "./rules/catalog.js";
import { diff } from "./rules/dates.js";
import { root } from "./rules/links.js";

const copy = (x) => JSON.parse(JSON.stringify(x));
function photo(e) {
  return {
    pens: Object.fromEntries(Object.entries(e.farm?.pens || {}).map(([id, p]) => [id, { ready: p.ready, limit: p.limit, animals: p.animals.map((a) => ({ id: a.id, born: a.born, name: a.name })) }])),
    farms: copy(e.crops?.farms || {}), pets: (e.pets?.owned || []).map((p) => p.id), through: Object.fromEntries((e.pets?.owned || []).map((p) => [p.id, p.through])), carrots: e.carrots, reports: (e.jobs?.reports || []).map((r) => r.date), bowl: pets.capacity(e)
  };
}
const count = (o, k, n = 1) => { if (k) o[k] = (o[k] || 0) + n; };
const list = (o) => Object.entries(o).map(([id, n]) => ({ id, n })).sort((a, b) => b.n - a.n);

/* The farm, the fields and the crew remember the last day by themselves. A save without any of them still has a companion who waited:
   then it is the last day the remake saw her (S.next.life.seen), or the last one she learned or earned something. */
function lastVisit(e, date) {
  const S = root.POCO_APP?.S || {}, days = [S, S.es, S.geo].map((p) => Object.keys(p?.days || {}).filter((d) => d <= date).sort().pop());
  return [e.jobs?.date, e.farm?.date, e.crops?.date, S.next?.life?.seen, ...(e.pets?.owned || []).map((p) => p.lastMeal), ...days].filter((d) => d && d <= date).sort().pop();
}
let before = null; // { e, was, from, date }: the island as it was when the last visit ended
/* Called just before the missed days are lived through (rules/index.js). */
export function watch(e, date) {
  const from = lastVisit(e, date);
  if (!from || diff(from, date) < 1) return;
  if (before?.e === e && before.date === date) return;
  before = { e, was: photo(e), from, date };
}
/* Really away: three days or more. A day or two is nobody's absence: then there is only something to tell when somebody was lost. */
export const absent = (r) => r.days >= 3;
/* What happened since. -> null when there is nothing to tell, else
   { from, to, days, ready: [{ id, n }], goods: [{ id, n }], crew: [{ pet, en, es, date }], animals: [{ name, kind }], plants: [{ id, n }],
     companions: [id], bill, spent, tip: { id, price, days, pen|farm } | null, quiet } */
export function report(e) {
  if (!before || before.e !== e) return null;
  const { was, from, date } = before, gone = diff(from, date);
  before = null;
  const ready = {}, goods = {}, plants = {}, dry = {};
  for (const f of crops.core.view(e, date)) for (const p of f.plots) {
    const n = +p.id.split(":")[1], old = was.farms[f.key]?.plots[n];
    if (p.ready && old && old.crop === p.crop && old.grown < p.days) count(ready, p.crop);
    if (p.stage === "dead" && old && old.crop === p.crop && !old.dead) { count(plants, p.crop); dry[f.key] = Math.max(dry[f.key] || 0, f.sprinkler); }
  }
  const animals = [], thin = {};
  for (const [id, old] of Object.entries(was.pens)) {
    const now = e.farm.pens[id];
    if (!now) continue;
    if (now.ready > old.ready) count(goods, farm.species[id].product, now.ready - old.ready);
    for (const a of old.animals) if (!now.animals.some((x) => x.id === a.id)) { animals.push({ name: a.name, kind: farm.species[id].animal, id: a.id, born: a.born }); thin[id] = old.limit; }
  }
  const companions = was.pets.filter((id) => !pets.find(e, id));
  const crew = (e.jobs?.reports || []).filter((r) => !was.reports.includes(r.date) && r.date > from).flatMap((r) => r.lines.filter((l) => l.status === "worked").map((l) => ({ pet: l.pet, en: l.en, es: l.es, date: r.date })));
  const out = {
    from, to: date, days: gone, ready: list(ready), goods: list(goods), crew, animals, plants: list(plants), companions,
    bill: jobs.core.taxView(e, date).total, spent: Math.max(0, was.carrots - e.carrots), tip: tip(e, { companions, animals, thin, plants, dry, was }), through: Object.fromEntries(companions.map((id) => [id, was.through[id]]))
  };
  const news = animals.length + companions.length + out.plants.length + out.ready.length + out.goods.length + crew.length;
  return absent(out) || animals.length || companions.length || out.plants.length ? { ...out, quiet: !news } : null;
}
/* Everybody who was lost is said goodbye to (farewell.js), and the card of the days away doesn't say it again: it keeps how many (mourned), so it
   never claims that all was well. Nothing else to tell after a day or two: then there is no card at all.   -> [{ pet, through } | { id, born, name, kind }] */
export function mourn(r) {
  const { through } = r; delete r.through;
  const list = r.companions.map((pet) => ({ pet, through: through[pet] })).concat(r.animals); if (!list.length) return list;
  r.mourned = list.length; r.companions = []; r.animals = [];
  r.bare = !absent(r) && !r.tip && !["ready", "goods", "crew", "plants"].some((k) => r[k].length); return list;
}
/* One thing in the shop that would have helped, and only if it isn't already there. */
function tip(e, { companions, animals, thin, plants, dry, was }) {
  if (companions.length && was.bowl < 7) { const id = was.bowl < 3 ? "bowl" : "bigbowl"; return { id, price: item(id).price, days: item(id).capacity }; }
  const pen = Object.keys(thin).find((id) => thin[id] < 7);
  if (animals.length && pen) { const id = thin[pen] < 3 ? "feeder" : "silo"; return { id, price: item(id).price, days: item(id).days, pen }; }
  const key = Object.keys(dry).find((k) => dry[k] < 7);
  if (Object.keys(plants).length && key) { const days = dry[key] < 3 ? 3 : 7; return { id: "sprinkler" + days, price: crops.core.farmDef(key).sprinklers[days], days, farm: key }; }
  return null;
}
/* Two absences in a row before the card was read: one story. */
export function merge(a, b) {
  if (!a || !b) return b || a || null;
  const sum = (x, y) => { const o = {}; [...x, ...y].forEach((i) => count(o, i.id, i.n)); return list(o); };
  return { ...b, from: a.from, days: diff(a.from, b.to), ready: sum(a.ready, b.ready), goods: sum(a.goods, b.goods), plants: sum(a.plants, b.plants), crew: a.crew.concat(b.crew).slice(-40),
    animals: a.animals.concat(b.animals), companions: a.companions.concat(b.companions), spent: a.spent + b.spent, tip: b.tip || a.tip, quiet: a.quiet && b.quiet, ...(a.mourned || b.mourned ? { mourned: (a.mourned || 0) + (b.mourned || 0) } : {}) };
}
