/* The kitchen: cook what you grew, and share it. Tap a dish to see what goes in; Cook opens the stove (stove.js). go("kitchen", { dish }) */
import { app, el, W, Screen, Head, Pic, Button, Icon, Sheet, T, L, tell, Empty } from "../kit.js";
import { ECO, item, kitchen, farms, mine } from "../eco.js";
import * as A from "../actions.js";
import { days, low, nameOf } from "../words.js";

const home = (id) => { const it = item(id); return it?.farm ? farms.find((f) => f.key === it.farm) : null; };
export const Stars = (n, of = 3) => el("span.li-stars", { role: "img", "aria-label": `${n} of ${of} stars` }, Array.from({ length: of }, (_, i) => el("i", { class: i < n ? "on" : "" }, Icon("star"))));

export default async function (root, params, ctx) {
  await app.needEco();
  if (ctx.signal.aborted) return;
  const page = Screen(root, ctx, { title: ["Kitchen", "Cocina"], wide: true, purse: false });
  const needs = (d) => Object.entries(d.recipe).map(([id, n]) => ({ id, n, have: ECO().inv[id] || 0 }));
  const tile = (d, cls, line, tap) => el("button.li-tile", { type: "button", "data-id": d.id, class: cls, onclick: tap }, el("span.p", Pic(d.id)), el("b", L([d.en, d.es])), line);
  const bits = (d) => el("span.li-bits", needs(d).map((x) => el("span", { class: x.have < x.n ? "no" : "" }, Pic(x.id), x.n > 1 && el("b.num", String(x.n)))));

  function draw() {
    const all = kitchen.recipes(), can = all.filter((d) => d.ready), shelf = all.filter((d) => d.owned), near = all.filter((d) => d.known && !d.ready), un = all.filter((d) => !d.known), seen = ECO().kitchen.seen;
    un.sort((a, b) => count(b, seen) - count(a, seen));
    page.fill(
      can.length && el("section", Head(["Cook now", "Cocina ahora"]), el("div.li-grid", can.map((d) => tile(d, "", bits(d), () => open(d))))),
      shelf.length && el("section", Head(["Ready to eat", "Listo para comer"]), el("div.li-grid", shelf.map((d) => tile(d, "", el("span.small", W(`${d.owned} on the shelf`, `${d.owned} en el estante`)), () => eat(d))))),
      !can.length && !shelf.length && Empty(Pic(all.find((d) => d.known)?.id || "dish_salsa"), ["Nothing to cook yet", "Aún no hay nada que cocinar"], near.length ? ["You know the recipe. It needs a harvest.", "Ya sabes la receta. Falta la cosecha."] : ["Pick something from your fields and the first recipe appears.", "Cosecha algo y aparece la primera receta."], Button(T(["To the farm", "A la granja"]), () => app.go("farm"), { kind: "main" })),
      near.length && el("section", Head(["Recipes you know", "Recetas que ya sabes"], null, ["What's missing is marked", "Se marca lo que falta"]), el("div.li-grid", near.map((d) => tile(d, "far", bits(d), () => open(d))))),
      un.length && el("section", Head([`${un.length} to discover`, `${un.length} por descubrir`], null, ["Grow every ingredient once and you know the dish", "Cosecha cada ingrediente una vez y te la sabes"]), el("div.li-grid", un.slice(0, more ? 99 : 4).map((d) => tile(d, "li-secret", hint(d, seen), () => open(d)))), !more && un.length > 4 && Button(T([`See all ${un.length}`, `Ver los ${un.length}`]), () => { more = true; draw(); }, { kind: "quiet" }))
    );
  }
  let more = false;
  const count = (d, seen) => Object.keys(d.recipe).filter((id) => seen[id]).length / Object.keys(d.recipe).length;
  const hint = (d, seen) => el("span.li-bits", Object.keys(d.recipe).map((id) => el("span", { class: seen[id] ? "" : "no" }, Pic(id))));
  const from = (id) => { const f = home(id); return f ? f.en : ["freshegg", "fluff", "wool", "milk", "truffle"].includes(id) ? "Farm animals" : "Village shop"; };

  function open(d) {
    const box = el("div.li-item"), s = Sheet(box, { title: L([d.en, d.es]), width: 460 }), best = mine().stars?.[d.id] || 0, miss = needs(d).find((x) => x.have < x.n);
    const f = miss && home(miss.id); if (d.ready) import("../land/cook.js").then((m) => m.warm()).catch(() => {}); // the cottage opens while she reads
    box.append(...[el("div.big", { class: d.known ? "" : "secret" }, Pic(d.id)), best ? el("div.c", Stars(best)) : null,
      el("div.li-need", needs(d).map((x) => el("div", { class: x.have < x.n ? "no" : "" }, Pic(x.id), el("b", nameOf(x.id)[0]), el("span", x.have >= x.n ? [Icon("check"), `${x.n}`] : d.known || x.have ? `${x.have} of ${x.n}` : from(x.id))))),
      el("p.c", W(`Feeds your companion for ${days(d.feeds)[0]}${d.farmFeed ? `, or gives the farm ${d.farmFeed} portions` : ""}.`, `Alimenta a tu compañero ${days(d.feeds)[1]}${d.farmFeed ? `, o da ${d.farmFeed} porciones a la granja` : ""}.`)),
      d.ready ? Button(T(["Cook", "Cocinar"]), () => { s.close(); app.go("stove", { dish: d.id }); }, { wide: true, kind: "main", icon: "pot" }) : d.known && d.owned >= 20 ? el("p.li-why.wide", el("span", W("The shelf is full", "El estante está lleno"))) : miss && Button(T(f ? [`To the ${low([f.en, f.es])[0]}`, `Ir a: ${low([f.en, f.es])[1]}`] : ["To the farm", "A la granja"]), () => { s.close(); app.go("farm", f ? { farm: f.key } : {}); }, { wide: true, kind: "main" }),
      d.ready && d.cooked ? Button(T(["Make it without the stove", "Hacerlo sin la estufa"]), () => { const r = A.cook(d.id); s.close(); draw(); tell(r, page.querySelector(`[data-id="${d.id}"]`)); eat(kitchen.recipes().find((x) => x.id === d.id)); }, { wide: true, kind: "soft" }) : null].filter(Boolean));
  }
  function eat(d) {
    const box = el("div.li-item"), s = Sheet(box, { title: L([d.en, d.es]), width: 460 }), P = ECO().pets, pal = P?.active, who = pal && low(nameOf(pal))[0], herd = Object.values(ECO().farm.pens).some((p) => p.animals.length);
    const act = (fn) => { const r = fn(); if (!r.ok) return app.toast(T(r.why)); s.close(); draw(); app.toast(T(r.text), { icon: "check" }); };
    box.append(...[el("div.big", Pic(d.id)),
      d.plate ? Button(T([`Share with your ${who}`, "Compartir con tu compañero"]), () => act(() => A.share(d.id)), { wide: true, kind: "main", icon: Pic(pal), end: el("span.small", days(d.plate)[0]) }) : el("p.li-why.wide", el("span", pal ? W(`Your ${who} is full`, "Tu compañero ya comió bien") : W("No companion here", "No hay ningún compañero aquí"))),
      d.farmFeed && herd ? Button(T(["Give it to the farm animals", "Dárselo a los animales"]), () => act(() => A.feedFarm(d.id)), { wide: true, kind: "soft", end: el("span.small", `${d.farmFeed} portions`) }) : null,
      el("p.small.dim.c", W("It also keeps as a gift for a neighbour.", "También sirve de regalo para un vecino."))].filter(Boolean));
  }
  draw();
  const d = params.dish && kitchen.recipes().find((x) => x.id === params.dish); if (d) (d.owned && !d.ready ? eat : open)(d);
  ctx.on("state", draw); ctx.on("day", draw);
}
