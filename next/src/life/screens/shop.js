/* The shop: turn carrots into something. One counter for the island's own shop and the ten village shops: go("shop"),
   go("shop", { id: "cafe" }), go("shop", { item: "rod" }), go("shop", { cat: "farm" }). Every tile shows its price; the sheet says what it does. */
import { app, el, Screen, Head, Pic, Carrots, Buy, Button, Icon, Sheet, T, L, burst, words, money, put, WishBar } from "../kit.js";
import { ECO, crops, farm, items, item, shops, jobs } from "../eco.js";
import * as A from "../actions.js";
import * as P from "../place.js";
import { about } from "../about.js";
import { choices, priceOf, setWish, wish } from "../wish.js";
import { farmName, nameOf, openTill, opensAt, num } from "../words.js";

const CATS = [["fields", "Fields", "farm_flowers"], ["farm", "Animals", "chicken"], ["companions", "Companions", "kitten"], ["cozy", "Outdoors", "bench"], ["home", "Home", "sofa"], ["wear", "Clothes", "sunhat"], ["land", "Land", "land2"], ["villages", "Villages", "shop"]];
const IN = { farm: ["farm"], companions: ["companions"], cozy: ["cozy", "garden", "fun"], home: ["home"], wear: ["wear", "pet"], land: ["land"] };
const catOf = (id) => (id.startsWith("farm_") || id.startsWith("sprinkler") ? "fields" : CATS.find(([c]) => IN[c]?.includes(item(id)?.cat))?.[0] || "fields");
const FAMILY = { coop: ["coop", "egg"], duckhouse: ["duckhouse", "duck"], hutch: ["hutch", "rabbit"], sheeppen: ["sheeppen", "sheep"], goatpen: ["goatpen", "goat"], pigsty: ["pigsty", "pig"], barn: ["barn", "cow"] };
let last = "";

export default async function (root, params, ctx) {
  await app.needEco();
  if (ctx.signal.aborted) return;
  if (params.id && shops.view(params.id)) return village(root, params.id, params, ctx);
  let cat = params.cat || (params.item && catOf(params.item)) || last || catOf(wish()?.id || "farm_");
  const nav = el("nav.li-cats", { "aria-label": "Kinds of things" }), holder = el("div.li-grid"), top = el("div");
  const page = Screen(root, ctx, { title: ["Shop", "Tienda"], wide: true });

  /* Tiles: what you can still buy first, by price; what is yours at the end. */
  const field = (f) => ({ id: "farm_" + f.key, name: farmName(f.key), price: f.price, stop: f.unlocked ? { owned: true, why: ["Yours", "Ya es tuyo"] } : jobs.locked() ? { tax: true, why: ["Closed until your taxes are paid", "Cerrado hasta que pagues tus impuestos"] } : ECO().carrots < f.price ? { short: f.price - ECO().carrots, why: [`Need ${num(f.price - ECO().carrots)} more`, `Te faltan ${num(f.price - ECO().carrots)}`] } : null });
  const thing = (it) => ({ id: it.id, name: nameOf(it.id), price: it.price, stop: A.blocked(it.id) });
  function list() {
    if (cat === "fields") return crops.farms().map(field);
    const e = ECO(), all = items.filter((it) => IN[cat]?.includes(it.cat) && it.price && it.id !== "egg" || (cat === "farm" && it.id === "egg"));
    if (cat === "farm") { // each home with its animal, the feed and the feeders first
      const fam = Object.values(FAMILY).map((ids) => (e.inv[ids[0]] ? ids[1] : ids[0]));
      return ["feed", "feeder", "silo"].concat(fam).map((id) => thing(item(id)));
    }
    return all.map(thing);
  }
  function draw() {
    last = cat;
    const w = WishBar({ onTap: () => open(entry(wish().id)) });
    top.replaceChildren(...(w ? [w, Button(T(["Change my goal", "Cambiar mi meta"]), choose, { kind: "quiet", small: true, class: "li-change" })] : []));
    nav.replaceChildren(...CATS.filter(([c]) => c !== "villages" || app.unlocked("villages")).map(([c, name, art]) => el("button.li-cat", { type: "button", "aria-pressed": String(c === cat), onclick: () => { cat = c; draw(); nav.querySelector('[aria-pressed="true"]').focus({ preventScroll: true }); } }, c === "villages" ? Icon("shop") : Pic(art), el("span", name))));
    nav.querySelector('[aria-pressed="true"]')?.scrollIntoView({ inline: "center", block: "nearest" });
    if (cat === "villages") { holder.className = "li-more"; holder.replaceChildren(...street()); }
    else {
      const l = list().sort((a, b) => !!a.stop?.owned - !!b.stop?.owned || (cat === "farm" ? 0 : a.price - b.price));
      holder.className = "li-grid"; holder.replaceChildren(...l.map((x) => tile(x, () => open(x))));
    }
    page.purse.sync();
  }
  const entry = (id) => (id.startsWith("farm_") ? field(crops.farms().find((f) => "farm_" + f.key === id)) : ["bunkhouse", "tavern"].includes(id) ? { id, name: nameOf(id), price: priceOf(ECO(), id), go: "jobs" } : item(id)?.price && item(id).cat !== "tool" ? thing(item(id)) : { id, name: nameOf(id), price: priceOf(ECO(), id), go: "hardware" });
  function open(x) {
    if (x.go) return x.go === "jobs" ? app.go("jobs") : app.go("shop", { id: x.go, item: x.id });
    counter(x, { buy: () => (x.id.startsWith("farm_") ? A.openField(x.id.slice(5)) : A.buy(x.id)), again: () => entry(x.id), done: draw, holder });
  }
  /* Her own goal: everything one can save for, the cheapest first. */
  function choose() {
    const now = wish()?.id, box = el("div.li-grid.small.li-choose"), s = Sheet(box, { title: "What are you saving for?", sub: T(["It stays your goal until you buy it or pick another.", "Será tu meta hasta que lo compres o elijas otra."]), width: 640 });
    box.append(...choices().map((id) => { const x = entry(id), on = id === now; return el("button.li-tile", { type: "button", "data-id": id, "aria-pressed": String(on), class: on ? "on" : "", onclick: () => { if (wish()?.id !== id) setWish(id); s.close(); draw(); } }, el("span.p", Pic(id)), el("b", L(x.name)), Carrots(x.price)); }));
    box.querySelector(".on")?.scrollIntoView({ block: "center" });
  }
  /* The street: which village shops are open, till when. */
  function street() {
    const by = { en: ["English village", "Pueblo inglés"], es: ["Mexican village", "Pueblo mexicano"], geo: ["Geography village", "Pueblo de geografía"] };
    return Object.keys(by).sort((a, b) => (b === app.side) - (a === app.side)).flatMap((isl) => [Head(by[isl]), ...shops.list(isl).map((s) => el("button.li-offer.li-door", { type: "button", onclick: () => app.go("shop", { id: s.id }) }, Pic(shops.core.SHOPS.find((x) => x.id === s.id).stock[0][0]), el("span.t", el("b", app.side === "es" ? s.es : s.en), el("small", words(T(hoursOf(s))))), Icon("next")))]);
  }
  page.fill(el("div.li-shop", top, nav, holder)); draw();
  if (params.item) { const x = entry(params.item); if (x && !x.go) open(x); else if (x?.go === "hardware") app.go("shop", { id: "hardware", item: params.item }, { replace: true }); }
  ctx.on("state", draw); ctx.on("day", draw);
}

/* One thing for sale. */
const tile = (x, tap) => el("button.li-tile", { type: "button", "data-id": x.id, class: x.stop?.owned ? "mine" : x.stop ? "far" : "", onclick: tap, "aria-label": `${x.name[0]}, ${x.stop?.owned ? "yours" : money(x.price)}` },
  x.off ? el("span.chip.pop.li-off", `−${x.off}%`) : null, el("span.p", Pic(x.id)), el("b", L(x.name)), x.stop?.owned ? el("span.own", Icon("check"), L(["Yours", "Ya es tuyo"])) : Carrots(x.price), x.left != null && !x.stop?.owned && el("small", words(T(x.left ? [`${x.left} left today`, `Quedan ${x.left} hoy`] : ["Sold out today", "Agotado hoy"]))));
/* What it is, what it costs, what you'd have left. Buying shows the thing itself and stays open when you can buy another. */
function counter(x, { buy, again, done, holder }) {
  const box = el("div.li-item"), sheet = Sheet(box, { title: L(x.name), width: 460 });
  const draw = (r) => {
    const have = ECO().carrots, then = r && next(x.id, sheet), w = wish(), saving = w?.id === x.id && w.pinned, gone = x.stop?.owned;
    put(box, el("div.big", Pic(x.id)), el("p", words(T(about(x.id)))),
      r ? el("p.li-yes", { role: "status" }, Icon("check"), L(r.text)) : null,
      gone ? (r ? null : el("p.li-why.wide", Icon("check"), L(x.stop.why))) : Buy(r ? ["Another one", "Otro más"] : ["Buy", "Comprar"], x.price, x.stop, () => {
        const res = buy(); if (!res.ok) { x = again(); draw(); return app.toast(T(res.why)); }
        x = again() || x; done(); draw(res); burst(box.querySelector(".big"), null, `−${num(res.cost)}`);
      }, { kind: r ? "soft" : "main", wide: true }),
      !gone && !x.stop && !r ? el("p.small.dim.c", words(T([`You'll have ${money(have - x.price)} left`, `Te quedarán ${num(have - x.price)} zanahorias`]))) : null,
      x.stop?.tax ? Button(T(["See the bill", "Ver la cuenta"]), () => { sheet.close(); app.go("taxes"); }, { wide: true, kind: "soft" }) : null,
      x.stop?.short && priceOf(ECO(), x.id) ? Button(T(saving ? ["Saving for this", "Ahorrando para esto"] : ["Save for this", "Ahorrar para esto"]), () => { if (!saving) setWish(x.id); sheet.close(); done(); }, { wide: true, kind: saving ? "pop" : "soft", icon: saving ? "check" : "star" }) : null,
      then, r ? Button(T(["Done", "Listo"]), () => sheet.close(), { wide: true, kind: then ? "quiet" : gone ? "main" : "soft" }) : null);
    if (r) box.querySelector(".btn:last-child")?.focus({ preventScroll: true, focusVisible: false });
  };
  draw();
  sheet.done.then(() => { if (holder.isConnected) holder.querySelector(`[data-id="${x.id}"]`)?.focus({ preventScroll: true }); });
}
/* After buying: straight to where it is used. */
function next(id, sheet) {
  const it = item(id), go = (label, ...a) => Button(T(label), () => { sheet.close(); app.go(...a); }, { wide: true, kind: "main", end: Icon("next") });
  if (id.startsWith("farm_")) return go(["See your new field", "Ver tu campo nuevo"], "home", { walk: true, place: "home", field: id.slice(5) });
  if (it?.animal) return go(["See it at home", "Verlo en casa"], "home", { walk: true, place: "home" });
  if (it?.slot) return go(["Wear it", "Ponérmelo"], "wardrobe");
  if (it?.meal) return go(["Meet your companion", "Conócelo"], "home", { walk: true, place: "home", pet: id });
  if (P.FINISH(id)) return Button(T(["See it in the cottage", "Verlo en la casita"]), () => { sheet.close(); if (ECO()[P.FINISH(id)] !== id) P.finish(id); app.go("home", { walk: true, place: "house" }); }, { wide: true, kind: "main", end: Icon("next") });
  if (P.canPlace(id) && P.spare(id) > 0) return go(P.inside(id) ? ["Put it in the cottage", "Ponerlo en la casita"] : ["Put it on the island", "Ponerlo en la isla"], "decorate", { id });
  if (farm.species[id]) return go(["Choose an animal", "Elegir un animal"], "shop", { item: farm.species[id].animal });
  if (id === "rod") return go(["Go fishing", "Ir a pescar"], "fishing");
  return null;
}
const now = () => ({ date: app.today(), hour: new Date().getHours() }), hoursOf = (s) => (s.open ? openTill(s) : opensAt(s, now()));

/* ---------- a village shop ---------- */
function village(root, id, params, ctx) {
  shops.open(id); // walking up to the counter: a visit, at most once a day
  const v0 = shops.view(id), holder = el("div.li-grid");
  const page = Screen(root, ctx, { title: app.side === "es" ? v0.es : [v0.en, ""], wide: true });
  page.classList.add("li-village");
  const line = (l) => ({ id: l.id, name: [l.en, l.es], price: l.price, off: l.off, left: l.left, special: l.special, stop: !l.why ? null : { why: l.why === "carrots" ? [`Need ${num(l.price - ECO().carrots)} more`, `Te faltan ${num(l.price - ECO().carrots)}`] : l.why === "closed" || l.why === "sunday" || l.why === "dayoff" ? opensAt(shops.view(id), now()) : A.SHOPWHY[l.why], owned: l.why === "owned", short: l.why === "carrots" ? l.price - ECO().carrots : 0, tax: l.why === "taxes" } });
  const room = el("img.li-room", { src: app.own(`art/shops/${id}.webp`), alt: "", width: 1200, height: 500, decoding: "async", onerror: () => { room.dataset.gone = 1; room.remove(); } }); // the shop from the inside: art3d/shops
  const open = (l) => counter(line(l), { buy: () => A.buyAt(id, l.id), again: () => { const n = shops.view(id).stock.find((x) => x.id === l.id); return n && line(n); }, done: draw, holder });
  function draw() {
    const v = shops.view(id), hi = v.greeting, left = v.friend < 15 ? (v.visits < 5 ? [5 - v.visits, 10] : v.visits < 12 ? [12 - v.visits, 15] : null) : null;
    const p = (pair, cls = "p.small.dim") => el(cls, words(T(pair)));
    const say = el("div.li-keeper", !v.open && el("div.li-shut", Icon("shop"), p(hoursOf(v), "p")), el("p.lead", el("b", v.keeper.name + ": "), app.side === "es" ? hi.es : hi.en), v.open && p(hoursOf(v)),
      v.friend > 0 && p([`Friends pay ${v.friend}% less`, `Los amigos pagan ${v.friend}% menos`]), left && p([`Come by ${left[0]} more ${left[0] === 1 ? "day" : "days"} for ${left[1]}% off`, `Ven ${left[0]} ${left[0] === 1 ? "día" : "días"} más y pagas ${left[1]}% menos`]));
    const spec = v.stock.filter((l) => l.special), rest = v.stock.filter((l) => !l.special), row = (list) => el("div.li-grid", list.map((l) => tile(line(l), () => open(l))));
    holder.className = ""; holder.replaceChildren(row(rest));
    page.fill(room.dataset.gone ? null : room, say, spec.length && el("section", Head(["Only today", "Solo hoy"]), row(spec)), el("section", Head(["Every day", "Todos los días"]), holder));
  }
  draw();
  const l = params.item && shops.view(id).stock.find((x) => x.id === params.item); if (l) open(l);
  ctx.on("state", draw); ctx.on("day", draw);
}
