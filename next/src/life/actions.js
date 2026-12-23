/* Everything the player can do on the island, one function each. All go through the ported rules, save, and tell the rest of
   the game with an "island" event { type, ... }. -> { ok, text: [en, es], got: [{ id, n }], cost, why: [en, es] } */
import { ECO, today, save, emit, mine, hour, game, farm, crops, pets, kitchen, jobs, shops, item, farms } from "./eco.js";
import { root } from "./rules/links.js";
import { days, farmName, low, nameOf, dayName, num } from "./words.js";
import { addD } from "./rules/dates.js";
import { cut } from "../core/state.js";

const yes = (type, text, more = {}) => { save(); emit("island", { type, ...more }); return { ok: true, text, got: [], cost: 0, ...more }; };
const no = (en, es, more) => ({ ok: false, why: [en, es], text: [en, es], got: [], cost: 0, ...more });
const note = (kind) => root.MISSIONS?.note?.(kind);
const short = (price) => { const n = price - ECO().carrots; return no(`Need ${num(n)} more`, `Te faltan ${num(n)}`, { short: n }); };
const closed = () => no("Closed until your taxes are paid", "Cerrado hasta que pagues tus impuestos", { tax: true });

/* ---------- animals ---------- */
export function collect(pen) {
  const e = ECO(), n = farm.collect(e, pen), id = farm.species[pen].product;
  return n ? yes("collect", [`+${n} ${nameOf(id)[0].toLowerCase()}`, `+${n} ${nameOf(id)[1].toLowerCase()}`], { pen, got: [{ id, n }] }) : no("Nothing to collect yet", "Todavía no hay nada");
}
export function feed(pen) {
  const e = ECO(), p = e.farm.pens[pen];
  if (!farm.need(p)) return no("They have plenty", "Tienen de sobra");
  if (!e.farm.feed) return no("The feed bag is empty", "El saco está vacío", { need: "feed" });
  const n = farm.fill(e, pen), d = farm.days(p);
  return yes("feed", d > 0 ? [`Fed for ${days(d)[0]}`, `Comida para ${days(d)[1]}`] : ["Fed for today", "Ya comieron hoy"], { pen, n });
}
export function buyFeed() {
  const e = ECO(), it = item("feed");
  if (!farm.buy(e, it)) return short(it.price);
  return yes("buy", [`${it.portions} portions in the bag`, `${it.portions} raciones en el saco`], { id: "feed", cost: it.price });
}
export function renameAnimal(pen, id, name) {
  const a = ECO().farm.pens[pen]?.animals.find((x) => x.id === id), v = cut(String(name || "").trim(), 22).trim();
  if (!a || !v) return no("Type a name", "Escribe un nombre");
  a.name = v;
  return yes("rename", [`Hello, ${v}`, `Hola, ${v}`], { pen });
}

/* ---------- fields ---------- */
const plotOf = (id) => { const [key] = id.split(":"); return { f: crops.farms().find((x) => x.key === key), p: crops.plot(id) }; };
/* What to put in an empty plot: what grew there last, else the field's first crop. */
export function seedFor(plot, f) {
  const last = mine().seed?.[plot], list = (f || farms.find((x) => x.key === plot.split(":")[0]))?.crops || [];
  return list.some((c) => c.id === last) ? last : list[0]?.id;
}
export const readyOn = (d) => dayName(addD(today(), d), today());
export function plant(plot, crop) {
  const { f } = plotOf(plot), c = f?.crops.find((x) => x.id === crop), e = ECO();
  if (!c) return no("Pick a plant", "Elige una planta");
  if (jobs.locked()) return closed();
  if (e.carrots < c.seed) return short(c.seed);
  if (!crops.plant(plot, crop)) return no("There is something here already", "Aquí ya hay algo");
  (mine().seed ||= {})[plot] = crop;
  // A new plant gets its first water with the planting: the same rule, one tap less.
  const wet = f.kind === "fish" ? false : crops.water(plot), on = readyOn(c.days);
  const n = low(nameOf(crop));
  return yes("plant", [`${nameOf(crop)[0]}, ready ${on[0]}`, `${nameOf(crop)[1]}, ${on[1]}`], { plot, farm: f.key, crop, cost: c.seed, wet, name: n });
}
export function water(plot) {
  const { f, p } = plotOf(plot);
  if (!p?.crop || p.ready || p.stage === "dead") return no("Nothing to water", "Nada que regar");
  if (p.watered) return f.kind === "fish" ? no("They ate today", "Ya comieron hoy") : no("Watered today", "Ya está regado");
  if (!crops.water(plot)) return no("The feed bag is empty", "El saco está vacío", { need: "feed" });
  const now = crops.plot(plot), left = Math.max(1, now.days - now.grown), on = readyOn(left);
  return yes("water", [`Ready ${on[0]}`, `Listo ${on[1]}`], { plot, farm: f.key, crop: p.crop });
}
export function waterField(key) {
  const n = crops.waterAll(key), fish = farms.find((f) => f.key === key)?.kind === "fish";
  if (!n) return fish && !ECO().farm.feed ? no("The feed bag is empty", "El saco está vacío", { need: "feed" }) : no("Nothing to water", "Nada que regar");
  return yes("water", fish ? [`${n} ponds fed`, `${n} estanques alimentados`] : [`${n} watered`, `${n} con agua`], { farm: key, n });
}
export function pick(plot) {
  const crop = crops.plot(plot)?.crop, before = kitchen.core.state(ECO()).known.length, n = crops.harvest(plot);
  if (!n) return no("Not ready yet", "Todavía no está");
  const e = ECO();
  (mine().seed ||= {})[plot] = crop;
  const got = [{ id: crop, n }], known = e.kitchen.known;
  return yes("pick", [`+${n} ${nameOf(crop)[0].toLowerCase()}`, `+${n} ${nameOf(crop)[1].toLowerCase()}`], { plot, crop, farm: plot.split(":")[0], got, recipes: known.slice(before) });
}
export function clearPlot(plot) {
  return crops.clear(plot) ? yes("clear", ["Ready for a new seed", "Lista para otra semilla"], { plot, farm: plot.split(":")[0] }) : no("Nothing to clear", "Nada que quitar");
}
export function openField(key) {
  const f = farms.find((x) => x.key === key);
  if (jobs.locked()) return closed();
  if (ECO().carrots < f.price) return short(f.price);
  return crops.unlock(key) ? yes("buy", [`Your ${f.en.toLowerCase()}`, f.es], { id: "farm_" + key, farm: key, cost: f.price, big: true }) : no("You have it", "Ya es tuyo");
}
export function addPlot(key) {
  const f = farms.find((x) => x.key === key), have = crops.farms().find((x) => x.key === key).plots.length;
  if (have >= f.maxPlots) return no("The field is full", "Ya no caben más");
  if (jobs.locked()) return closed();
  if (ECO().carrots < f.plotPrice) return short(f.plotPrice);
  crops.addPlot(key);
  return yes("buy", ["One more plot", "Una parcela más"], { id: "plot", farm: key, cost: f.plotPrice });
}
export function sprinkler(key, d) {
  const f = farms.find((x) => x.key === key), price = f.sprinklers[d];
  if (jobs.locked()) return closed();
  if (ECO().carrots < price) return short(price);
  if (!crops.sprinkler(key, d)) return no("You have a better one", "Ya tienes uno mejor");
  return yes("buy", f.kind === "fish" ? [`One feeding lasts ${d} days`, `Una comida dura ${d} días`] : [`One watering lasts ${d} days`, `Un riego dura ${d} días`], { id: "sprinkler" + d, farm: key, cost: price });
}

/* ---------- companions ---------- */
export function meal(id, n = 1) {
  const e = ECO(), pet = pets.find(e, id), type = pets.types.get(id);
  if (!pet) return no("Not here", "No está aquí");
  const m = pets.mood(pet, today()), cost = type.meal * n;
  if (e.carrots < cost) return short(cost);
  if (!pets.feed(e, id, today(), n)) return no(m.missed ? "Can't feed" : "Fed today", m.missed ? "No se pudo" : "Ya comió hoy");
  const left = pets.mood(pet, today()).reserve;
  return yes("meal", left ? [`Fed for ${days(left + 1)[0]}`, `Comida para ${days(left + 1)[1]}`] : ["Fed for today", "Ya comió hoy"], { pet: id, cost });
}
/* A dish or a shop snack for the companion who walks with you. */
export function share(id) {
  const e = ECO(), P = e.pets, name = nameOf(id);
  let n = 0;
  if (id === "sea_meal") {
    const p = pets.find(e, P.active), m = p && pets.mood(p, today());
    if (!p || !(e.inv.sea_meal > 0) || m.dead) return no("Nothing to share", "Nada que compartir");
    if (m.reserve >= 7) return no("Your companion is full", "Tu compañero está lleno");
    p.through = addD(m.missed ? today() : p.through, m.missed ? 0 : 1);
    e.inv.sea_meal--; n = 1;
  } else n = item(id)?.cat === "dish" ? kitchen.share(id) : shops.feed(id);
  return n ? yes("meal", [`Fed for ${days(n)[0]}`, `Comida para ${days(n)[1]}`], { pet: P.active, dish: id, name }) : no("Your companion is full", "Tu compañero está lleno");
}
export const feedFarm = (id) => { const n = kitchen.feedFarm(id); return n ? yes("feed", [`${n} portions for the animals`, `${n} raciones para los animales`], { dish: id }) : no("No animals yet", "Aún no hay animales"); };
export function follow(id) { return pets.select(ECO(), id) ? yes("follow", [`${nameOf(id)[0]} walks with you`, `${nameOf(id)[1]} va contigo`], { pet: id }) : no("Not here", "No está aquí"); }
export function wear(id) {
  const e = ECO(), it = item(id);
  if (!it?.slot || !e.inv[id]) return no("You don't have it", "No lo tienes");
  const w = e.wear[it.who], on = w[it.slot] !== id;
  w[it.slot] = on ? id : null;
  return yes("wear", on ? ["On", "Puesto"] : ["Off", "Quitado"], { id, who: it.who, on });
}

/* ---------- buying (the home shop; villages use shops.buy) ---------- */
/* Why something can't be bought, or null. */
export function blocked(id) {
  const e = ECO(), it = item(id);
  if (jobs.locked() && !it.portions && !it.days) return { ...closed() };
  if (it.meal && pets.find(e, id)) return no("Lives with you", "Vive contigo", { owned: true });
  if ((it.capacity && pets.capacity(e) >= it.capacity) || (it.size && e.land.size >= it.size)) return no("Yours", "Ya es tuyo", { owned: true });
  if (it.size && e.land.size < it.size - 1) return no(`After size ${it.size - 1}`, `Después del tamaño ${it.size - 1}`);
  if (it.needs && !e.inv[it.needs]) return no(`Needs a ${nameOf(it.needs)[0].toLowerCase()}`, `Necesita: ${nameOf(it.needs)[1].toLowerCase()}`, { need: it.needs });
  if (it.animal && farm.full(e, it)) return no("The pen is full", "No caben más", { owned: true });
  if (it.days && !Object.keys(farm.species).some((s) => e.inv[s] && e.farm.pens[s].limit < it.days)) return no("Needs an animal home", "Necesita una casita");
  if (!it.portions && !it.animal && !it.days && (e.inv[id] || 0) >= (it.max || 1)) return no(it.max > 1 ? "You have them all" : "Yours", it.max > 1 ? "Ya tienes todos" : "Ya es tuyo", { owned: true });
  return it.price > e.carrots ? short(it.price) : null;
}
/* pen: which pen a feeder is for (the first one that needs it when left out). */
export function buy(id, pen) {
  const e = ECO(), it = item(id), stop = blocked(id);
  if (stop) return stop;
  if (it.meal) pets.adopt(e, id, today());
  else if (it.cat === "farm") {
    if (it.days) pen ||= Object.keys(farm.species).find((s) => e.inv[s] && e.farm.pens[s].limit < it.days);
    if (!farm.buy(e, it, pen)) return no("Not now", "Ahora no");
  } else {
    e.carrots -= it.price; e.inv[id] = (e.inv[id] || 0) + 1;
    if (it.cat === "land") e.land.size = it.size;
  }
  const text = it.meal ? ["Welcome home", "Bienvenido a casa"] : it.days ? [`Holds ${it.days} days of food`, `Guarda ${it.days} días de comida`] : ["It's yours", "Es tuyo"];
  return yes("buy", text, { id, pen, cost: it.price, big: !!(it.meal || it.size || (it.cat === "farm" && it.r)) });
}
export function buyAt(shop, id) {
  const r = shops.buy(shop, id);
  return r.ok ? yes("buy", ["It's yours", "Es tuyo"], { id, shop, cost: r.price }) : r.why === "carrots" ? short(r.price) : no(...(SHOPWHY[r.why] || SHOPWHY.closed), { reason: r.why });
}
export const SHOPWHY = { soldout: ["Sold out today", "Agotado hoy"], owned: ["Yours", "Ya es tuyo"], needs: ["Needs the fishing rod", "Necesita la caña"], closed: ["Closed now", "Cerrado"], sunday: ["Closed on Sunday", "Cerrado el domingo"],
  dayoff: ["Closed today", "Cerrado hoy"], taxes: ["Closed until your taxes are paid", "Cerrado hasta que pagues tus impuestos"], unknown: ["Not sold here", "Aquí no se vende"] };

/* ---------- the kitchen ---------- */
export function cook(id) {
  if (!kitchen.cook(id)) return no("Something is missing", "Falta algo");
  return yes("cook", nameOf(id), { dish: id, got: [{ id, n: 1 }], times: ECO().kitchen.cooked[id] });
}

/* ---------- crew and taxes ---------- */
const jobName = (id) => { const j = jobs.jobs.find((x) => x.id === id); return [j.en, j.es]; };
export const hire = (pet, id) => (jobs.hire(pet, id) ? yes("hire", [`${nameOf(pet)[0]} is your ${jobName(id)[0].toLowerCase()}`, `${nameOf(pet)[1]}: ${jobName(id)[1].toLowerCase()}`], { pet, job: id }) : no("Not now", "Ahora no"));
export const letGo = (pet) => (jobs.fire(pet) ? yes("fire", [`${nameOf(pet)[0]} is off the crew`, `${nameOf(pet)[1]} dejó el equipo`], { pet }) : no("Not on the crew", "No está en el equipo"));
export function dayOff(pet) { jobs.dayOff(pet); const off = !!jobs.team().workers.find((w) => w.pet === pet)?.off; return yes("dayoff", off ? ["Tomorrow is free", "Mañana descansa"] : ["Works tomorrow", "Mañana trabaja"], { pet, off }); }
export const treat = (pet, dish) => (jobs.giveDish(pet, dish) ? yes("treat", ["Morale +12", "Ánimo +12"], { pet, dish }) : no("One dish a day", "Un platillo al día"));
export function buildBunks() { const h = jobs.housing(); if (jobs.locked()) return closed(); if (h.nextPrice === null) return no("All built", "Ya está completo"); if (ECO().carrots < h.nextPrice) return short(h.nextPrice);
  jobs.buyHousing(); return yes("buy", [`${h.nextBeds} beds`, `${h.nextBeds} camas`], { id: "bunkhouse", cost: h.nextPrice, big: true }); }
export function buildTavern() { const h = jobs.housing(); if (jobs.locked()) return closed(); if (h.tavern) return no("Yours", "Ya es tuya"); if (ECO().carrots < h.tavernPrice) return short(h.tavernPrice);
  jobs.buyTavern(); return yes("buy", ["The tavern is yours", "La taberna es tuya"], { id: "tavern", cost: h.tavernPrice, big: true }); }
export function outing(drink) {
  const why = jobs.outingWhy(drink);
  if (why) return no(...({ tavern: ["Build the tavern first", "Primero construye la taberna"], crew: ["Hire someone first", "Primero contrata a alguien"], early: ["Opens at 5 pm", "Abre a las 5 pm"], done: ["You all went out tonight", "Ya salieron esta noche"], carrots: ["Not enough carrots", "No alcanzan las zanahorias"] }[why]));
  const card = jobs.outing(drink);
  return yes("outing", ["Everyone's morale +25", "Ánimo de todos +25"], { card, cost: card.cost });
}
export function payTax() {
  const t = jobs.tax();
  if (!t.total) return no("Nothing to pay", "Nada que pagar");
  if (ECO().carrots < t.total) return short(t.total);
  jobs.payTax();
  return yes("tax", ["Paid. Thank you", "Pagado. Gracias"], { cost: t.total });
}

/* ---------- fishing ---------- */
export function landFish(id) {
  const e = ECO(), first = !e.fish[id];
  e.fish[id] = (e.fish[id] || 0) + 1;
  note("fish");
  return yes("fish", nameOf(id), { id, first, n: e.fish[id], got: [{ id, n: 1 }] });
}

/* La Reina, with v90's rules: 25 carrots a trip, two a day, your working fisher is the captain. */
export const FARE = 25, TRIPS = 2;
export const seaNight = () => hour() < 6 || hour() >= 18;
export const captain = () => jobs.working().find((w) => w.job === "fisher")?.pet || null;
export const tripsLeft = () => { const o = ECO().offshore; return TRIPS - (o?.date === today() ? o.trips || 0 : 0); };
export function seaBlocked() {
  if (!captain()) return no("Your fisher is the captain, and needs a working day", "Tu pescador es el capitán y necesita un día de trabajo", { need: "captain" });
  if (tripsLeft() <= 0) return no("Both trips are done today", "Ya hiciste los dos viajes de hoy", { need: "tomorrow" });
  return ECO().carrots < FARE ? short(FARE) : null;
}
export function board() {
  const stop = seaBlocked(); if (stop) return stop;
  const e = ECO(), n = TRIPS - tripsLeft(), log = (e.offshore ||= { records: {}, stars: 0 });
  log.trips = n + 1; log.date = today(); e.carrots -= FARE;
  return yes("board", ["Off we go", "Vámonos"], { cost: FARE });
}
/* c: what games/line.js deepRoll gave. The record is written at once; then keep it or let it go. */
export function landDeep(c) {
  const e = ECO(), log = (e.offshore ||= { records: {}, stars: 0 }), f = c.fish, old = log.records[f.id], best = !old || old.kg < c.kg, first = !e.fish[f.id];
  if (best) log.records[f.id] = { kg: c.kg, date: today(), night: seaNight() };
  e.fish[f.id] = (e.fish[f.id] || 0) + 1;
  return yes("sea", [f.en, f.es], { id: f.id, best, first, kg: c.kg });
}
export function letGoFish(c) {
  const log = ECO().offshore, had = log.stars || 0; log.stars = had + c.stars; log.released = (log.released || 0) + 1;
  return yes("release", [`+${c.stars} ${c.stars === 1 ? "star" : "stars"}`, `+${c.stars} ${c.stars === 1 ? "estrella" : "estrellas"}`], { stars: log.stars, pennant: had < 3 && log.stars >= 3 });
}
export function keepFish(c) { const e = ECO(); e.inv.sea_meal = (e.inv.sea_meal || 0) + c.meals; return yes("keep", [`${c.meals} ${c.meals === 1 ? "meal" : "meals"} for your companion`, `${c.meals} ${c.meals === 1 ? "ración" : "raciones"} para tu compañero`], { meals: c.meals, got: [{ id: "sea_meal", n: c.meals }] }); }

/* ---------- the round ---------- */
/* Do a job from round.js. "plant" uses its suggested crop; "tax" and "goal" open their screens instead (the caller does that). */
export function doJob(j) {
  switch (j.kind) {
    case "collect": return collect(j.pen);
    case "feed": return feed(j.pen);
    case "buyfeed": { const r = buyFeed(); return r.ok ? { ...feed(j.pen), cost: r.cost } : r; }
    case "meal": return meal(j.pet, j.days || 1);
    case "pick": return pick(j.plot);
    case "water": return j.poor ? (() => { const r = buyFeed(); return r.ok ? { ...water(j.plot), cost: r.cost } : r; })() : ECO().inv.watering_can_big ? waterField(j.farm) : water(j.plot);
    case "clear": return clearPlot(j.plot);
    case "plant": return plant(j.plot, j.crop);
    case "tax": return payTax();
  }
  return no("Not now", "Ahora no");
}
export { farmName, hour, game };
