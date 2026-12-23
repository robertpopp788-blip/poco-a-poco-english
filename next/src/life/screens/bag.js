/* The bag: use what you own. Three tabs: things (put out, put away, share a snack), clothes, companions. go("bag"), go("wardrobe"), go("pets") */
import { app, el, W, Screen, Head, Pic, Find, Buy, Button, Icon, Sheet, T, L, put, words, Empty, collect } from "../kit.js";
import { Tabs } from "../../ui/index.js";
import { ECO, items, item, pets, jobs, today } from "../eco.js";
import * as A from "../actions.js";
import * as P from "../place.js";
import { about } from "../about.js";
import { days, low, nameOf, num } from "../words.js";

const up = (x) => x.charAt(0).toUpperCase() + x.slice(1);
const LISTS = [["Outdoors", "Afuera", (it) => P.canPlace(it.id) && it.cat !== "home"], ["Home", "Casa", (it) => (P.canPlace(it.id) && it.cat === "home") || P.FINISH(it.id)], ["Food", "Comida", (it) => it.feeds || it.cat === "dish"],
  ["From the farm", "De la granja", (it) => ["produce", "basket"].includes(it.cat)], ["Tools", "Herramientas", (it) => it.cat === "tool" || ["rod", "bowl", "bigbowl"].includes(it.id)], ["Gifts and keepsakes", "Regalos y recuerdos", (it) => ["flowers", "spice", "toy", "souvenir", "map", "keepsakes", "museum"].includes(it.cat)]];

export default async function (root, params, ctx) {
  await app.needEco();
  if (ctx.signal.aborted) return;
  const live = el("div.li-body"), page = Screen(root, ctx, { title: ["Bag", "Bolsa"], wide: true });
  const tabs = [["bag", ["Things", "Cosas"], things], ["wardrobe", ["Clothes", "Ropa"], clothes], ["pets", ["Companions", "Compañeros"], friends]];
  let on = tabs.some(([id]) => id === ctx.name) ? ctx.name : "bag";
  const redraw = () => { tabs.find(([id]) => id === on)[2](); page.purse.sync(); };
  const act = (r, icon = "check") => { app.toast(T(r.ok ? r.text : r.why), r.ok ? { icon } : {}); redraw(); return r; };

  /* ---------- things ---------- */
  function things() {
    const e = ECO(), used = new Set(), have = items.filter((it) => (e.inv[it.id] || 0) > 0 && !it.animal && !it.slot && !it.meal && !it.portions && !it.days && it.cat !== "land" && !e.farm.pens[it.id] && !["bunkhouse", "tavern"].includes(it.id));
    const finds = collect.bag().filter((f) => f.kind !== "fossil-piece");
    const secs = LISTS.map(([en, es, ok]) => { const l = have.filter((it) => !used.has(it.id) && ok(it)); l.forEach((it) => used.add(it.id)); return l.length && el("section", Head([en, es], (["Outdoors", "Home"].includes(en) && app.life.carry && Button(T(["Decorate", "Decorar"]), () => app.go("decorate", { place: en === "Home" ? "house" : "home" }), { kind: "soft", small: true })) || null), el("div.li-grid.small", l.map(tile))); });
    put(live, secs, finds.length && el("section", Head(["Found on the beach", "De la playa"], Button(T(["Museum", "Museo"]), () => app.go("museum"), { kind: "quiet", small: true })), el("div.li-grid.small", finds.map((f) => el("div.li-tile.mine", el("span.p", Find(f.kind, f.id)), el("b", app.side === "es" ? f.es : f.en), el("small", `×${f.n}`))))),
      !have.length && !finds.length && Empty(Pic("backpack"), ["Your bag is empty", "Tu bolsa está vacía"], ["What you buy, pick and find comes here.", "Aquí llega lo que compras, cosechas y encuentras."], Button(T(["To the shop", "A la tienda"]), () => app.go("shop"), { kind: "main" })));
  }
  const state = (id) => { if (P.FINISH(id)) return ECO()[P.FINISH(id)] === id ? W("In use", "En uso") : W("Not in use", "Sin usar"); if (!P.canPlace(id)) return `×${ECO().inv[id]}`; const n = P.spare(id), o = P.out(id); const [en, es] = P.inside(id) ? ["in the cottage", "en la casita"] : ["on the island", "en la isla"]; return n && o ? W(`${n} here, ${o} ${en}`, `${n} aquí, ${o} ${es}`) : o ? W(o > 1 ? `${o} ${en}` : up(en), o > 1 ? `${o} ${es}` : up(es)) : n > 1 ? `×${n}` : W("In the bag", "En la bolsa"); };
  const tile = (it) => { const can = P.canPlace(it.id) ? P.spare(it.id) > 0 : P.FINISH(it.id) ? ECO()[P.FINISH(it.id)] !== it.id : true; return el("button.li-tile", { type: "button", "data-id": it.id, class: can ? "" : "mine", onclick: () => open(it.id) }, el("span.p", Pic(it.id)), el("b", L([it.en, it.es])), el("small", state(it.id))); };
  function open(id) {
    const it = item(id), box = el("div.li-item"), s = Sheet(box, { title: L([it.en, it.es]), width: 440 }), pal = ECO().pets?.active, who = pal && low(nameOf(pal))[0];
    const go = (fn) => () => { const r = act(fn()); if (r.ok) { if (P.canPlace(id)) draw(); else s.close(); } };
    const draw = () => put(box, el("div.big", Pic(id)), el("p.c", words(T(about(id)))),
      P.canPlace(id) && [P.spare(id) > 0 && Button(T(P.inside(id) ? ["Put it in the cottage", "Ponerlo en la casita"] : ["Put it on the island", "Ponerlo en la isla"]), app.life.carry ? () => { s.close(); app.life.carry(id); } : go(() => P.put(id)), { wide: true, kind: "main" }),
        P.out(id) > 0 && Button(T(["Put one away", "Guardar uno"]), go(() => P.away(id)), { wide: true, kind: "soft" }), el("p.small.dim.c", state(id))],
      P.FINISH(id) && Button(ECO()[P.FINISH(id)] === id ? "Take it off" : "Use it", go(() => P.finish(id)), { wide: true, kind: ECO()[P.FINISH(id)] === id ? "soft" : "main" }),
      it.cat === "dish" && Button(T(["To the kitchen", "A la cocina"]), () => { s.close(); app.go("kitchen", { dish: id }); }, { wide: true, kind: "main" }),
      it.life === "shops" && it.feeds && pal && Button(T([`Share with your ${who}`, "Compartir con tu compañero"]), go(() => A.share(id)), { wide: true, kind: "main", icon: Pic(pal), end: el("span.small", days(it.feeds)[0]) }),
      id === "sea_meal" && pal && Button(T([`Share with your ${who}`, "Compartir con tu compañero"]), go(() => A.share(id)), { wide: true, kind: "main", icon: Pic(pal), end: el("span.small", "1 day") }),
      (id === "rod" || id === "golden_rod") && Button("Go fishing", () => { s.close(); app.go("fishing"); }, { wide: true, kind: "main", icon: "fish" }),
      ["produce", "basket"].includes(it.cat) && Button("Cook with it", () => { s.close(); app.go("kitchen"); }, { wide: true, kind: "main", icon: "pot" }));
    draw();
  }

  /* ---------- clothes: tap to put on, tap again to take off ---------- */
  const SLOT = { head: ["Hat", "Sombrero"], face: ["Glasses", "Lentes"], back: ["Back", "Espalda"], dress: ["Dress", "Vestido"], scarf: ["Scarf", "Bufanda"] };
  function clothes() {
    const e = ECO(), own = items.filter((it) => it.slot && e.inv[it.id]), pal = e.pets?.active;
    const part = (who, title) => { const l = own.filter((it) => it.who === who); if (!l.length) return null; const w = e.wear[who] || {};
      return el("section", Head(title), el("div.li-grid.small", l.map((it) => el("button.li-tile", { type: "button", "data-id": it.id, "aria-pressed": String(w[it.slot] === it.id), class: w[it.slot] === it.id ? "on" : "", onclick: () => { A.wear(it.id); clothes(); live.querySelector(`[data-id="${it.id}"]`)?.focus({ preventScroll: true }); } }, el("span.p", Pic(it.id)), el("b", L([it.en, it.es])), el("small", w[it.slot] === it.id ? [Icon("check"), " On"] : L(SLOT[it.slot] || ["", ""])))))); };
    put(live, part("player", ["You", "Tú"]), part("pet", pal ? [nameOf(pal)[0], nameOf(pal)[1]] : ["Companion", "Compañero"]),
      !own.length ? Empty(Pic("sunhat"), ["Nothing to wear yet", "Aún no hay ropa"], ["Hats, dresses and scarves are in the shop.", "Hay sombreros, vestidos y bufandas en la tienda."], Button("See clothes", () => app.go("shop", { cat: "wear" }), { kind: "main" })) : Button("More clothes", () => app.go("shop", { cat: "wear" }), { kind: "soft" }));
  }

  /* ---------- companions ---------- */
  function friends() {
    const e = ECO(), d = today(), team = jobs.team(), cap = pets.capacity(e), own = e.pets?.owned || [];
    put(live, el("div.li-more", own.map((p) => {
      const t = pets.types.get(p.id), m = pets.mood(p, d), left = m.missed ? 0 : m.reserve + 1, w = team.workers.find((x) => x.pet === p.id), lead = e.pets.active === p.id, starter = pets.isStarter(p), stop = e.carrots < t.meal ? { short: 1, why: [`Need ${num(t.meal - e.carrots)} more`, `Te faltan ${num(t.meal - e.carrots)}`] } : null;
      return el("article.li-pet", { "data-id": "pet:" + p.id, class: lead ? "on" : "" }, el("span.home", Pic(p.id)),
        el("div.t", el("b", L([t.en, t.es])), el("small", lead ? W("Walks with you", "Camina contigo") : w ? jobs.jobs.find((j) => j.id === w.job).en : W("At home", "En casa")), el("small", { class: m.missed ? "bad" : "" }, m.missed ? (m.warning && !starter ? W("Very hungry", "Con mucha hambre") : W("Hungry", "Con hambre")) : W(`Fed for ${days(left)[0]}`, `Con comida para ${days(left)[1]}`)), cap > 0 && el("span.li-days", { "aria-hidden": "true" }, Array.from({ length: cap + 1 }, (_, i) => el("i", { class: i < left ? "on" : "" })))),
        el("div.a", m.missed || m.reserve < cap ? Buy(["Feed", "Dar de comer"], t.meal, stop, () => act(A.meal(p.id), "paw"), { kind: m.missed ? "pop" : "soft" }) : el("span.li-why", el("span", cap ? W("Bowl is full", "Plato lleno") : W("Fed today", "Ya comió"))), !lead && Button(T(["Walk together", "Pasear juntos"]), () => act(A.follow(p.id), "paw"), { kind: "quiet", small: true })));
    })),
    cap < 7 && el("section", Head(["Going away for a few days?", "¿Te vas unos días?"]), el("div.li-offer", Pic(cap < 3 ? "bowl" : "bigbowl"), el("div.t", el("b", nameOf(cap < 3 ? "bowl" : "bigbowl")[0]), el("small", "Every companion keeps more meals")), Buy(null, item(cap < 3 ? "bowl" : "bigbowl").price, A.blocked(cap < 3 ? "bowl" : "bigbowl"), () => act(A.buy(cap < 3 ? "bowl" : "bigbowl"))))),
    Button("Meet more companions", () => app.go("shop", { cat: "companions" }), { kind: "soft" }));
  }
  page.fill(Tabs(tabs.map(([id, t, draw]) => ({ id, title: L(t), draw: (panel) => { on = id; panel.append(live); draw(); } })), { on }));
  ctx.on("state", redraw); ctx.on("day", redraw);
}
