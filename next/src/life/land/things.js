/* What a hand can do outside: feed, water, pick, plant, collect, pick up, dig, fish, look into a shop. Each is one thing for the world's one button.
   All of it comes from the round (round.js), so the button, the Farm screen and Today always say the same.
   At home the button is never empty while something needs hands: it holds the next job, walks there and does it. */
import { app, T, L, Pic, Find, burst, collect } from "../kit.js";
import world from "../../world/index.js";
import { ECO, crops, farm, item, pets, shops, today, save, emit } from "../eco.js";
import * as A from "../actions.js";
import * as P from "../place.js";
import * as R from "../round.js";
import { farmName, nameOf, opensAt } from "../words.js";
import { SEATS, seated, sit, up } from "./seat.js";

const MOVE = { pick: "pick", clear: "pull", plant: "pick", water: "give", feed: "give", buyfeed: "give", collect: "pick", meal: "give" };
const ICON = { pick: "sprout", clear: "sprout", plant: "sprout", water: "sprout", feed: "paw", buyfeed: "paw", collect: "paw", meal: "paw", tax: "letter" };
export const me = () => world.actor("player");
export const say = (pair, ms) => world.say("player", T(pair), { ms });
/* The one who walks with you is the actor "pet"; the others stand at home as "crew:<id>" (crew.js), or nowhere. */
const actorOf = (id) => ["crew:" + id, id === ECO().pets?.active && "pet"].find((x) => x && world.actor(x)) || null;
const button = () => document.querySelector(".w-act") || document.querySelector(".w-flat") || document.body;
export const walking = () => { const c = app.current(); return c?.name === "home" && !!(c.params?.walk || c.params?.place); };
/* Nothing is offered while a screen covers the island. */
export const outside = () => ["home", "decorate"].includes(app.current()?.name);
export const arranging = () => app.current()?.name === "decorate";

/* The result, where the thumb already is: the picture and the number, or why not. */
export function show(r, art) {
  if (!r.ok) { say(r.why || r.text); return r; }
  const g = r.got?.[0];
  burst(button(), g ? Pic(g.id) : art || null, g ? `+${g.n}` : r.cost ? `−${r.cost}` : L(r.text));
  if (r.recipes?.length) setTimeout(() => app.toast(T([`New recipe: ${r.recipes.map((x) => nameOf(x)[0]).join(", ")}`, `Receta nueva: ${r.recipes.map((x) => nameOf(x)[1]).join(", ")}`]), { icon: "pot", news: true }), 700);
  return r;
}

/* The jobs of today by the place they happen at. */
export class Jobs {
  look() { this.list = app.S?.eco ? app.life.round() : []; this.by = new Map(); for (const j of this.list) if (!this.by.has(j.id)) this.by.set(j.id, j); this.can = !!ECO()?.inv?.watering_can_big; }
  at(id) { return this.by.get(id) || null; }
  next() { return this.list.find((j) => j.cost <= ECO().carrots) || this.list[0] || null; }
}
const price = (n) => (n ? [`, ${n}\u00a0${n === 1 ? "carrot" : "carrots"}`, `, ${n}\u00a0${n === 1 ? "zanahoria" : "zanahorias"}`] : ["", ""]);
const label = (j, can) => { const c = price(j.cost), whole = j.kind === "water" && can && !j.poor, n = whole ? farmName(j.farm) : j.kind === "buyfeed" ? ["Animal feed", "Alimento"] : j.name; return T([n[0] + c[0], n[1] + c[1]]); };
export function run(j) {
  if (j.kind === "tax") return app.go("taxes");
  me()?.play?.(MOVE[j.kind]);
  const r = show(A.doJob(j), j.kind === "meal" ? Pic(j.pet) : j.kind === "feed" ? Pic("feed") : null);
  if (r.ok && j.kind === "meal" && actorOf(j.pet)) world.actor(actorOf(j.pet))?.play?.("eat");
  return r;
}

/* spots: { plots: Map(id -> { at: [x, y, z], stand }), pens: Map(id -> { at, stand }) } -> things for world.add */
export function homeThings(jobs, spots, guest) {
  const list = [], on = (j) => j && !guest() && !arranging();
  const job = (id, o) => list.push(Object.defineProperties({ id, radius: 1.35, priority: 1, label: () => label(jobs.at(id), jobs.can), action: () => T(R.verb(jobs.at(id))), get icon() { return ICON[jobs.at(id)?.kind]; }, when: () => !!on(jobs.at(id)), run: () => run(jobs.at(id)) }, Object.getOwnPropertyDescriptors(o))); // a spread would freeze the getters
  for (const [id, s] of spots.plots) job(id, { at: s.at, stand: s.stand });
  for (const [id, s] of spots.pens) job(id, { at: s.at, stand: s.stand, radius: 2, priority: 2 });
  if (spots.mail) job("tax", { at: spots.mail, radius: 1.8, priority: 2, label: T(["Your taxes", "Tus impuestos"]) }); // the bill comes with the mail
  if (!world.flat) for (const p of ECO().pets?.owned || []) job("pet:" + p.id, { get at() { return actorOf(p.id); }, priority: p.id === ECO().pets.active ? 0.5 : 2 });
  /* The next job, wherever she stands. */
  const next = () => (walking() ? on(jobs.next()) && jobs.next() : null), where = (j) => spots.plots.get(j.id) || spots.pens.get(j.id) || (j.pet && actorOf(j.pet) ? { at: actorOf(j.pet) } : j.kind === "tax" && spots.mail ? { at: world.engine?.ctx?.spot(spots.mail)?.at.toSpliced(1, 0, 0.9) } : null);
  const head = () => { const p = me()?.position; return p ? [p.x, p.y, p.z] : [0, 0, 0]; };
  list.push({
    id: "life:next", get at() { return world.flat ? [0, 0] : head(); }, radius: 4, priority: world.flat ? 9 : -4,
    get mark() { const j = jobs.next(), w = j && where(j), p = Array.isArray(w?.at) ? w.at : w ? world.actor(w.at)?.position : null, h = head(); return Array.isArray(p) ? [p[0], p[1] + 0.75, p[2]] : p ? [p.x, p.y + 0.9, p.z] : [h[0], h[1] + 1.75, h[2]]; },
    get icon() { return ICON[jobs.next()?.kind]; },
    when: () => !!next(), label: () => { const j = jobs.next(), c = price(j.cost); return world.flat ? T(R.line(j).map((x, i) => x + c[i])) : label(j, jobs.can); }, action: () => T(R.verb(jobs.next())),
    async run() { const j = jobs.next(); if (world.flat || !where(j)) return run(j); if (await world.walkTo(j.id)) { const now = jobs.at(j.id); if (now && !jobs.busy) run(now); } }
  });
  return list;
}

/* ---------- what stands around ---------- */
const USE = { sit: ["Sit", "Sentarse", "sit"], sleep: ["Nap", "Siesta", "sleep"], dance: ["Dance", "Bailar", "dance"], look: ["Look", "Mirar", "think"], splash: ["Splash", "Chapotear", "jump"], swing: ["Swing", "Columpiarse", "jump"], bounce: ["Jump", "Saltar", "jump"], slide: ["Slide", "Deslizarse", "cheer"],
  paint: ["Paint", "Pintar", "give"], play: ["Play", "Jugar", "cheer"], read: ["Read", "Leer", "think"], eat: ["Smell", "Oler", "nod"], cook: ["Cook", "Cocinar", ""] };
/* In the cottage v90's furniture could do more than its catalog says. go: a page of its own, when it is there. */
const INSIDE = { desk: ["Draw", "Dibujar", "think"], table: ["Pour tea", "Servir té", "give"], plantpot: ["Water", "Regar", "give"], aquarium: ["Look", "Mirar", "nod"], toybox: ["Play", "Jugar", "jump"], rug: ["Dance", "Bailar", "dance"], pondrug: ["Dance", "Bailar", "dance"], clock: ["Listen", "Escuchar", "nod"],
  dresser: ["Dress up", "Vestirse", "", "wardrobe"], stove: ["Cook", "Cocinar", "", "kitchen"], fridge: ["Look inside", "Abrir", "", "kitchen"], picture: ["Photos", "Fotos", "", "album"], portrait_flower: ["Photos", "Fotos", "", "album"] };
export function placedThings(list, at, guest, ctx) {
  const out = [];
  for (const p of list) {
    const it = item(p.id); if (!it?.r) continue; const s = at(p), n = [it.en, it.es], u = INSIDE[p.id] || USE[it.use]; if (u?.[3] && (guest() || !app.unlocked(u[3]) || !app.hasScreen(u[3]))) continue;
    if (u && it.cat !== "farm") out.push( // below the next job: tap it, or come back when the round is done
      { id: "enjoy:" + p.uid, at: s.at, stand: s.stand, radius: it.r + 0.75, get priority() { return seated(p.uid) ? 20 : -6; }, get mark() { return seated(p.uid) ? [0, -60, 0] : undefined; }, // no pin over her while she sits
        label: T(n), action: () => T(seated(p.uid) ? ["Get up", "Levantarse"] : [u[0], u[1]]), when: () => !arranging() && (!seated() || seated(p.uid)),
      run() { if (u[3]) return app.go(u[3]); if (it.use === "cook" && !guest()) return app.go("kitchen"); if (seated(p.uid)) return up(); if (!(SEATS[p.id] && sit(ctx, p))) me()?.play?.(u[2]); if (u[2] === "dance" || u[2] === "jump") for (const x of ["pet"]) world.actor(x)?.play?.("hop"); app.life.note("use"); import("../enjoy.js").then((m) => { const x = m.use(p.id); if (x) say(x, 3600); }); } });
  }
  return out;
}

/* ---------- piers, shops, the museum ---------- */
/* On the Geography island "maps" is the Map House, where one learns: the two shops are stalls on the market. Alba's museum is the shop house
   with the awning, up on the left. */
const STALL = { maps: "fold", souvenirs: "twill" }, MUSEUM = { at: [-15.4, -6.7], hit: "bld_west1", radius: 2.2 };
/* At the pier, turned to La Reina: then the button is hers. */
const toBoat = () => { const w = me()?.walker, b = world.engine?.boxes?.get("bld_reina"); if (!w || !b) return false; const x = (b.min.x + b.max.x) / 2 - w.x, z = (b.min.z + b.max.z) / 2 - w.z; return (Math.sin(w.heading) * x + Math.cos(w.heading) * z) / (Math.hypot(x, z) || 1) > 0.9; };
export function placeThings(place, has, guest = () => false) {
  const list = [], first = (...names) => names.find(has), add = (o) => list.push(Object.defineProperties({ radius: 2 }, Object.getOwnPropertyDescriptors(o)));
  const pier = first("fishing", "pier", "dock");
  if (pier && place !== "house" && place !== "sea") add({ id: "life:fish", at: pier, icon: "fish", ...(pier === "dock" ? { priority: 0 } : { priority: 2.5, radius: place === "home" ? 0.75 : 1.2 }), /* the very end of it is for fishing; the boat is boarded a step before */ label: T(["The pier", "El muelle"]), action: T(["Fish", "Pescar"]), when: () => app.unlocked("fishing") && !arranging() && !guest(), run: () => app.go("fishing") });
  if (place === "home" && has("pier")) add({ id: "life:sea", at: "pier", hit: "bld_reina", icon: "boat", get priority() { return toBoat() ? 3 : 0.2; }, radius: 1.6, label: "La Reina", action: T(["Set out", "Zarpar"]), when: () => app.unlocked("deepsea") && !arranging() && !guest(), run: () => app.go("sea") });
  if (place === "house" && has("kitchen")) add({ id: "life:kitchen", at: "kitchen", icon: "pot", priority: 1, label: T(["Kitchen", "Cocina"]), action: T(["Cook", "Cocinar"]), when: () => app.unlocked("kitchen") && !arranging() && !guest(), run: () => app.go("kitchen") });
  if (place === "home") { // the crew's two houses stand there once they are bought
    if (has("tavern")) add({ id: "life:tavern", at: "tavern", hit: "bld_tavern", icon: "job", priority: 1, label: T(["The tavern", "La taberna"]), action: T(["Go in", "Entrar"]), when: () => !arranging() && !guest(), run: () => app.go("home", { place: "tavern" }) });
    if (has("bunkhouse")) add({ id: "life:bunkhouse", at: "bunkhouse", hit: "bld_bunkhouse", icon: "job", priority: 1, label: T(["Bunkhouse", "Dormitorio"]), action: T(["Go in", "Entrar"]), when: () => !arranging() && !guest(), run: () => app.go("home", { place: "bunks" }) });
  }
  if (place === "geo") add({ id: "life:museum", ...(has("museum") ? { at: "museum", hit: "bld_museum" } : MUSEUM), icon: "museum", priority: 1, label: T(["Museum", "Museo"]), action: T(["Go in", "Entrar"]), when: () => app.unlocked("museum"), run: () => app.go("museum") });
  for (const s of shops.core.SHOPS || shops.core.shops || []) {
    if (s.island !== place) continue; const at = first(STALL[s.id] || "shop_" + s.id, STALL[s.id] || s.id === "cafe" ? "-" : s.id); if (!at) continue;
    const v = () => shops.view(s.id), open = () => v()?.open;
    add({ id: "shop:" + s.id, at, hit: "bld_" + (STALL[s.id] || s.id), icon: "shop", priority: 1, action: T(["Look inside", "Entrar"]), when: () => app.unlocked("villages") && !!v(),
      label: () => (open() ? T([s.en, s.es]) : T(opensAt(v(), { date: app.today(), hour: new Date().getHours() }).map((x, i) => `${i ? s.es : s.en}. ${x}`))), run: () => app.go("shop", { id: s.id }) });
  }
  return list;
}

/* ---------- on the beach, and under the grass ---------- */
function foundText(r) {
  const it = r.item, [en, es] = [it.en, it.es], low = (x) => x.charAt(0).toLowerCase() + x.slice(1);
  if (r.kind !== "fossil") return r.isNew ? [`${en}. Your first one!`, `${es}. ¡Es nuevo!`] : [`${en}. You have ${r.count} now.`, `${es}. Ya tienes ${r.count}.`];
  if (r.of === 1) return r.isNew ? [`${en}! The museum would love it.`, `¡${es}! Al museo le encantaría.`] : [`${en}. You have more than one now.`, `${es}. Ya tienes más de uno.`];
  if (r.assembled) return [`That's all of it! Your ${low(en)} is ready for the museum.`, `¡Está completo! Tu fósil (${low(es)}) ya puede ir al museo.`];
  return r.dup ? [`Another piece of ${low(en)}. You have that one already.`, `Otra pieza de ${low(es)}. Esa ya la tienes.`] : [`A piece of ${low(en)}: ${r.have} of ${r.of}.`, `Una pieza de ${low(es)}: ${r.have} de ${r.of}.`];
}
export function findThing(place, s, log, stand, done) {
  const dig = s.kind === "fossil";
  return { id: "find:" + s.key, at: s.at, stand, radius: 1.5, priority: 3, icon: dig ? "search" : "bag", label: T(dig ? ["Soft ground", "Tierra suelta"] : ["In the sand", "En la arena"]), action: T(dig ? ["Dig", "Cavar"] : ["Pick up", "Recoger"]),
    when: () => !log()[s.key] && !arranging(),
    run() {
      if (dig && !shops.has("shovel")) return say(["You need a shovel. The hardware store on English Island has one.", "Necesitas una pala. La venden en la ferretería de la isla de Inglés."]);
      const l = log(); if (l[s.key]) return; l[s.key] = true;
      const r = collect.catch(s.reward, s.id); if (!r.ok) { delete l[s.key]; return; }
      save(); me()?.play?.("pick"); burst(button(), Find(s.reward, s.id), r.isNew ? L(["New!", "¡Nuevo!"]) : "+1"); say(foundText(r), 4600);
      emit("island", { type: "find", kind: s.reward, id: s.id, place }); done();
    } };
}
export { farm, crops, pets, P, today };
