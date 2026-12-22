/* The round: one short ordered list of what needs hands today. The action button, the Land board, Today and the coming-back
   card all read this list, so they always agree on "the one thing to do now". Pure: list(e, date) never changes anything. */
import { farm, crops, pets, jobs, item } from "./eco.js";
import { farmName, low, nameOf } from "./words.js";

const job = (o) => ({ n: 1, urgent: false, cost: 0, place: "home", ...o });
/* care: what gets lost, or closes the shop, when nobody looks after it: a companion or an animal that went a day without food, a plant on its
   last day, taxes that wait. On Today it stands before every harvest. urgent: today is the last day for it. The first companion never starves: no care. */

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
      out.push(bag ? job({ kind: "feed", id: spot, pen: id, n: Math.min(bag, farm.need(p)), art: "feed", name, urgent: worst >= 2, care: worst > 0, hungry: worst > 0, animal: kind })
        : job({ kind: "buyfeed", id: spot, pen: id, art: "feed", name, cost: feed.price, urgent: worst >= 2, care: worst > 0, hungry: worst > 0, animal: kind }));
    }
  }
  return out;
}
/* Who eats today. A companion with a job also needs tomorrow's breakfast waiting in a bowl, or they are too hungry to work in the
   morning (v90's rule), so with a bowl theirs is one meal more. */
export function meals(e, date) {
  const active = e.pets?.active, cap = pets.capacity(e), works = (id) => id !== active && (e.jobs?.workers || []).some((w) => w.pet === id);
  return (e.pets?.owned || []).map((p) => { const m = pets.mood(p, date), days = (m.missed ? 1 : 0) + (cap > 0 && works(p.id) && (m.missed || m.reserve < 1) ? 1 : 0); return { p, m, days, type: pets.types.get(p.id) }; }).filter(({ m, days }) => days && !m.dead)
    .sort((a, b) => b.m.warning - a.m.warning || (b.p.id === active) - (a.p.id === active) || b.m.missed - a.m.missed)
    .map(({ p, m, type, days }) => job({ kind: "meal", id: "pet:" + p.id, pet: p.id, art: p.id, name: [type.en, type.es], days, cost: type.meal * days, urgent: m.warning && !pets.isStarter(p), care: m.missed > 0 && !pets.isStarter(p) }));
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
    } else if (!p.watered) out.push(job({ ...base, kind: "water", urgent: p.dry >= 2 && p.kind !== "tree", care: p.dry >= 2 && p.kind !== "tree", dry: p.dry, poor: f.kind === "fish" && (e.farm?.feed || 0) < f.sprinkler }));
  }
  const order = { pick: 0, clear: 0, water: 0, plant: 1 };
  return out.sort((a, b) => order[a.kind] - order[b.kind]);
}
export function bill(e, date) {
  const t = jobs.core.taxView(e, date);
  return t.bills.length && !t.accountant ? [job({ kind: "tax", id: "tax", art: "tax_collector", name: ["Taxes", "Impuestos"], cost: t.total, urgent: t.late, care: true })] : [];
}

/* Urgent things first, then what needs care, then the animals, the companions, and each field in turn; a bill with days left at the end.
   o: { seed, open(system) } leave out what isn't open yet. */
export function list(e, date, o = {}) {
  const open = o.open || (() => true);
  const all = [
    ...(open("farm") ? pens(e) : []),
    ...meals(e, date),
    ...(open("farm") ? crops.core.view(e, date).filter((f) => f.unlocked).flatMap((f) => field(e, f, o.seed)) : []),
    ...bill(e, date)
  ];
  const rank = (j) => (j.urgent ? 0 : j.kind === "tax" ? 3 : j.care ? 1 : 2);
  return all.sort((a, b) => rank(a) - rank(b));
}
export const next = (e, date, o) => list(e, date, o)[0] || null;

/* What the action button and the lists call a job, as [English, Spanish]. */
export const VERB = {
  collect: ["Collect", "Recoger"], feed: ["Feed", "Alimentar"], buyfeed: ["Buy feed", "Comprar alimento"], meal: ["Feed", "Dar de comer"],
  pick: ["Pick", "Cosechar"], water: ["Water", "Regar"], clear: ["Clear", "Limpiar"], plant: ["Plant", "Sembrar"], tax: ["Pay", "Pagar"]
};
export const verb = (j) => (j.fish && j.kind === "water" ? ["Feed", "Alimentar"] : j.fish && j.kind === "pick" ? ["Catch", "Pescar"] : j.fish && j.kind === "plant" ? ["Add", "Poner"] : VERB[j.kind]);
const PRODUCT = { freshegg: ["eggs", "los huevos"], fluff: ["fluff", "la pelusa"], wool: ["wool", "la lana"], milk: ["milk", "la leche"], truffle: ["truffles", "las trufas"], honey: ["honey", "la miel"] };
/* A whole line: "Feed the kitten", "Pick tomato". */
export function line(j) {
  const v = verb(j), [en, es] = low(j.name);
  if (j.kind === "collect") return PRODUCT[j.art] ? [`Collect the ${PRODUCT[j.art][0]}`, `Recoge ${PRODUCT[j.art][1]}`] : [`Collect the ${en}`, `Recoge: ${es}`];
  if (j.kind === "feed") return [`Feed the ${en}`, `Alimenta: ${es}`];
  if (j.kind === "buyfeed") return ["The feed bag is empty", "El saco de alimento está vacío"];
  if (j.kind === "meal") return [`Feed your ${en}`, `Dale de comer: ${es}`];
  if (j.kind === "clear") return [`Clear the dry ${en}`, `Quita la planta seca: ${es}`];
  if (j.kind === "tax") return ["Pay the tax collector", "Paga al cobrador"];
  return [`${v[0]} the ${en}`, `${v[1]}: ${es}`];
}
/* The same list in handfuls, for a screen's one button: everything that is ripe or laid, wherever it is, in one press; everyone's dinner;
   all that wants planting. Watering a whole field at once stays the big can's job (can: true): then one press waters them all.
   -> jobs, each with `jobs` (the single ones inside) */
export function groups(list, { can, carrots = Infinity } = {}) {
  const by = new Map();
  for (const j of list) {
    const alone = j.kind === "tax" || j.kind === "buyfeed" || j.poor || (j.kind === "water" && !can), k = alone ? j.kind + j.id : j.kind === "pick" ? "collect" : j.kind + (j.fish ? "fish" : "");
    if (by.has(k)) by.get(k).push(j); else by.set(k, [j]);
  }
  // Who can't wait, then the bill that keeps the shop closed, then everybody else who needs care, the harvest, the rest. A bill with days left comes last here: Today's line names it (care()), and a press on it leaves the farm.
  const rank = (jobs) => (jobs[0].kind === "tax" ? (jobs[0].urgent ? 1 : 5) : jobs.some((j) => j.urgent) ? 0 : jobs.some((j) => j.care) ? 2 : jobs.some((j) => j.kind === "pick") ? 3 : 4);
  return [...by.values()].sort((a, b) => rank(a) - rank(b)).map((jobs) => {
    let left = carrots; // only what can be paid for today
    const can2 = jobs.filter((j) => !j.cost || (left -= j.cost) >= 0), use = can2.length ? can2 : jobs.slice(0, 1);
    return { ...use[0], jobs: use, n: use.reduce((a, j) => a + j.n, 0), cost: use.reduce((a, j) => a + j.cost, 0), urgent: use.some((j) => j.urgent) };
  });
}
export function groupLine(g) {
  if (g.jobs.length < 2) return line(g);
  const farms = new Set(g.jobs.map((j) => j.farm)), f = farms.size === 1 && g.farm && low(farmName(g.farm));
  if (g.kind === "collect" || g.kind === "pick") return ["Collect it all", "Recoge todo"];
  if (g.kind === "feed") return ["Feed the animals", "Alimenta a los animales"];
  if (g.kind === "meal") return ["Feed them all", "Dales de comer"];
  if (g.kind === "water" && g.fish) return ["Feed the fish", "Alimenta a los peces"];
  if (g.kind === "clear") return ["Clear the dry plants", "Quita las plantas secas"];
  const v = verb(g);
  return f ? [`${v[0]} the ${f[0]}`, `${v[1]}: ${f[1]}`] : g.kind === "water" ? ["Water it all", "Riega todo"] : ["Plant it all again", "Siembra todo otra vez"];
}
/* Everything that needs care in one calm line, whoever it is: "Waiting for you: your kitten and your taxes". -> { say: [en, es], late, only } or null
   only: "tax" when there is nothing else (its own page then); late: the shop is closed until it is paid. */
export function care(list) {
  const l = list.filter((j) => j.care), is = (...k) => l.filter((j) => k.includes(j.kind)); if (!l.length) return null;
  const pals = is("meal"), pensOf = is("feed", "buyfeed"), dry = is("water"), tax = is("tax")[0], who = [];
  if (pals.length > 2) who.push([`your ${pals.length} companions`, `tus ${pals.length} compañeros`]); else for (const j of pals) who.push([`your ${low(j.name)[0]}`, `tu ${low(j.name)[1]}`]);
  if (pensOf.length) who.push(["the animals", "los animales"]);
  if (dry.length) who.push(["your plants", "tus plantas"]);
  if (tax) who.push(tax.urgent ? ["your late taxes", "tus impuestos atrasados"] : ["your taxes", "tus impuestos"]);
  const join = (i, and) => who.map((x) => x[i]).join(", ").replace(/, ([^,]*)$/, ` ${and} $1`), cap = (s) => s[0].toUpperCase() + s.slice(1), many = who.length > 1 || !pals.length;
  const hungry = !dry.length && !tax, one = who.length === 1;
  const say = one && tax ? (tax.urgent ? ["The shop is closed until you pay your taxes", "La tienda abre cuando pagues tus impuestos"] : ["Your taxes are waiting", "Te esperan tus impuestos"])
    : one && dry.length ? ["Your plants need water today", "Tus plantas necesitan agua hoy"]
    : hungry ? [`${cap(join(0, "and"))} ${many ? "are" : "is"} hungry`, `${cap(join(1, "y"))} ${many ? "tienen" : "tiene"} hambre`]
    : [`Waiting for you: ${join(0, "and")}`, `Te esperan: ${join(1, "y")}`];
  return { say, late: !!tax?.urgent, only: l.every((j) => j.kind === "tax") ? "tax" : null };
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
