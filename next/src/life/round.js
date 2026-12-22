/* The round: one short ordered list of what needs hands today. The action button, the Land board, Today and the coming-back
   card all read this list, so they always agree on "the one thing to do now". Pure: list(e, date) never changes anything. */
import { farm, crops, pets, jobs, item } from "./eco.js";
import { farmName, low, nameOf } from "./words.js";

const job = (o) => ({ n: 1, urgent: false, cost: 0, place: "home", ...o });

/* kinds: collect, feed, buyfeed (a pen) · meal (a companion) · pick, water, clear, plant (a plot) · tax · goal
   id is also the world spot: "pen:coop", "pet:bunny", "plot:garden:2", "tax". */
export function pens(e) {
  const out = [];
  for (const [id, p] of Object.entries(e.farm?.pens || {})) {
    if (!p.animals.length && !p.ready) continue;
    const kind = item(farm.species[id].animal) ? farm.species[id].animal : id, spot = "pen:" + id, name = nameOf(id);
    const worst = Math.max(0, ...p.animals.map((a) => a.hunger)), short = p.stock < p.animals.length;
    if (p.ready) out.push(job({ kind: "collect", id: spot, pen: id, n: p.ready, art: farm.species[id].product, name: nameOf(farm.species[id].product) }));
    if (worst || short) {
      const bag = e.farm.feed, feed = item("feed");
      out.push(bag ? job({ kind: "feed", id: spot, pen: id, n: Math.min(bag, farm.need(p)), art: "feed", name, urgent: worst >= 2, hungry: worst > 0, animal: kind })
        : job({ kind: "buyfeed", id: spot, pen: id, art: "feed", name, cost: feed.price, urgent: worst >= 2, hungry: worst > 0, animal: kind }));
    }
  }
  return out;
}
export function meals(e, date) {
  const active = e.pets?.active;
  return (e.pets?.owned || []).map((p) => ({ p, m: pets.mood(p, date), type: pets.types.get(p.id) })).filter(({ m }) => m.missed)
    .sort((a, b) => b.m.warning - a.m.warning || (b.p.id === active) - (a.p.id === active))
    .map(({ p, m, type }) => job({ kind: "meal", id: "pet:" + p.id, pet: p.id, art: p.id, name: [type.en, type.es], cost: type.meal, urgent: m.warning && !pets.isStarter(p) }));
}
/* One field, plot by plot: what a gardener's hands would do next. seed(plot) suggests what to plant again. */
export function field(e, f, seed) {
  const out = [];
  for (const p of f.plots) {
    const id = "plot:" + p.id, base = { id, plot: p.id, farm: f.key, crop: p.crop, art: p.crop, name: p.crop ? nameOf(p.crop) : farmName(f.key), fish: f.kind === "fish" };
    if (p.ready) out.push(job({ ...base, kind: "pick", art: p.crop }));
    else if (p.stage === "dead") out.push(job({ ...base, kind: "clear" }));
    else if (p.stage === "empty") {
      const crop = seed?.(p.id, f), c = f.crops.find((x) => x.id === crop);
      if (c && c.seed <= e.carrots) out.push(job({ ...base, kind: "plant", crop, art: crop, name: nameOf(crop), cost: c.seed }));
    } else if (!p.watered) out.push(job({ ...base, kind: "water", urgent: p.dry >= 2 && p.kind !== "tree", dry: p.dry, poor: f.kind === "fish" && (e.farm?.feed || 0) < f.sprinkler }));
  }
  const order = { pick: 0, clear: 0, water: 0, plant: 1 };
  return out.sort((a, b) => order[a.kind] - order[b.kind]);
}
export function bill(e, date) {
  const t = jobs.core.taxView(e, date);
  return t.bills.length && !t.accountant ? [job({ kind: "tax", id: "tax", art: "tax_collector", name: ["Taxes", "Impuestos"], cost: t.total, urgent: t.late })] : [];
}

/* Urgent things first, then the animals, the companions, and each field in turn; the bill at the end.
   o: { seed, open(system) } leave out what isn't open yet. */
export function list(e, date, o = {}) {
  const open = o.open || (() => true);
  const all = [
    ...(open("animals") ? pens(e) : []),
    ...meals(e, date),
    ...(open("fields") ? crops.core.view(e, date).filter((f) => f.unlocked).flatMap((f) => field(e, f, o.seed)) : []),
    ...bill(e, date)
  ];
  return all.filter((j) => j.urgent).concat(all.filter((j) => !j.urgent));
}
export const next = (e, date, o) => list(e, date, o)[0] || null;

/* What the action button and the lists call a job, as [English, Spanish]. */
export const VERB = {
  collect: ["Collect", "Recoger"], feed: ["Feed", "Alimentar"], buyfeed: ["Buy feed", "Comprar alimento"], meal: ["Feed", "Dar de comer"],
  pick: ["Pick", "Cosechar"], water: ["Water", "Regar"], clear: ["Clear", "Limpiar"], plant: ["Plant", "Sembrar"], tax: ["Pay", "Pagar"]
};
export const verb = (j) => (j.fish && j.kind === "water" ? ["Feed", "Alimentar"] : j.fish && j.kind === "pick" ? ["Catch", "Pescar"] : j.fish && j.kind === "plant" ? ["Add", "Poner"] : VERB[j.kind]);
/* A whole line: "Feed the kitten", "Pick tomato". */
export function line(j) {
  const v = verb(j), [en, es] = low(j.name);
  if (j.kind === "collect") return [`Collect ${en} ×${j.n}`, `Recoge ${es} ×${j.n}`];
  if (j.kind === "feed") return [`Feed the ${en}`, `Alimenta: ${es}`];
  if (j.kind === "buyfeed") return ["The feed bag is empty", "El saco de alimento está vacío"];
  if (j.kind === "meal") return [`Feed your ${en}`, `Dale de comer: ${es}`];
  if (j.kind === "clear") return [`Clear the dry ${en}`, `Quita la planta seca: ${es}`];
  if (j.kind === "tax") return ["Pay the tax collector", "Paga al cobrador"];
  return [`${v[0]} the ${en}`, `${v[1]}: ${es}`];
}
/* When will the next thing be ready, if everything is looked after? -> { crop, days } or null */
export function soonest(e, date) {
  let best = null;
  for (const f of crops.core.view(e, date)) for (const p of f.plots) {
    if (!p.crop || p.ready || p.stage === "dead") continue;
    const d = Math.max(1, p.days - p.grown);
    if (!best || d < best.days) best = { crop: p.crop, days: d };
  }
  return best;
}
