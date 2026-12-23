/* Everything found and won: the museum (go("museum")), trophies, titles and records (go("trophies")), the diary (go("diary")).
   Alba, the owl, takes one of each and tells something true about it. Donating is a gift to the museum, never paid in carrots. */
import { app, el, W, Screen, Head, Pic, Find, Button, Icon, Sheet, T, L, put, words, Meter, Empty, collect, bigFish } from "../kit.js";
import { Tabs } from "../../ui/index.js";
import { ECO, today, farm, items, offshore } from "../eco.js";
import { dayName, nameOf, num } from "../words.js";
import { heavy } from "../../ui/units.js";

const HUE = { beach: 2, fossil: 1, fish: 6, deep: 5 };
const tr = (o) => (app.side === "es" ? app.gx(o.es) : o.en);
const pic = (kind, id) => (kind === "deep" ? el("img.li-pic", { src: bigFish(id), alt: "", loading: "lazy" }) : Find(kind, id));

export default async function (root, params, ctx) {
  await app.needEco();
  if (ctx.signal.aborted) return;
  const live = el("div.li-body"), page = Screen(root, ctx, { title: ["Collection", "Colección"], wide: true, purse: false });
  const tabs = [["museum", ["Museum", "Museo"], museum], ["trophies", ["Trophies", "Trofeos"], trophies], ["diary", ["Diary", "Diario"], diary]];
  let on = tabs.some(([id]) => id === ctx.name) ? ctx.name : "museum";

  /* ---------- the museum ---------- */
  let said = collect.curatorSays("", "", "hello");
  function museum(from) {
    const halls = collect.museum(), gifts = halls.flatMap((h) => h.items.filter((x) => x.have && !x.donated).map((x) => ({ ...x, kind: h.kind }))), n = halls.reduce((a, h) => a + h.donated, 0), all = halls.reduce((a, h) => a + h.total, 0);
    put(live, el("div.li-say2", app.talk ? el("img.li-alba", { src: app.own("art/people/alba.webp"), alt: "Alba" }) : Pic("life_owl_statue"), el("div", el("p.lead", { "aria-live": "polite" }, tr(said)), el("p.small.dim", W(`Alba, the curator. ${num(n)} of ${all} in the museum.`, `Alba, la curadora. ${num(n)} de ${all} en el museo.`)), app.talk && Button(T(["Talk", "Platicar"]), () => app.talk("owl_curator"), { kind: "soft", small: true, icon: "chat" }))),
      gifts.length > 0 && el("section", Head([gifts.length === 1 ? "Alba would love this" : `Alba would love these ${gifts.length}`, "A Alba le encantaría"]), el("div.li-case", { style: { "--hue": "var(--pop)" } }, gifts.map((x) => el("button.li-find", { type: "button", class: x.kind === "deep" ? "wide" : "", "data-id": x.kind + ":" + x.id, onclick: () => give(x) }, pic(x.kind, x.id), el("span", tr(x))))), gifts.length > 1 && Button(T([`Give all ${gifts.length}`, `Dar los ${gifts.length}`]), () => giveAll(gifts), { kind: "main", class: "li-all-in" })),
      halls.map((h) => el("section", Head([h.name.en, h.name.es], el("span.small.dim.num", `${h.donated} of ${h.total}`)), el("div.li-case", { style: { "--hue": `var(--hue-${HUE[h.kind]})` } }, h.items.map((x) => el("button.li-find", { type: "button", class: (x.donated ? "" : "no") + (h.kind === "deep" ? " wide" : ""), "aria-label": x.donated ? tr(x) : x.found ? `${tr(x)}, not in the museum yet` : "Not found yet", onclick: () => look(h.kind, x) }, pic(h.kind, x.id), el("span", x.found || x.donated ? tr(x) : "?"), !x.donated && x.found && el("small", L(["Not here yet", "Aún no está"]))))))));
    if (from) page.body.scrollTo?.({ top: 0, behavior: app.calm() ? "auto" : "smooth" });
  }
  function rewards(list) { for (const r of list || []) app.toast([app.side === "es" ? r.es : r.en, r.title ? `Title: ${tr(r.title)}` : "", r.decor ? `${tr(r.decor)} is in your bag` : ""].filter(Boolean).join(". "), { icon: "trophy" }); }
  function give(x) { const r = collect.donate(x.kind, x.id); said = r.line; app.emit("island", { type: "donate", kind: x.kind, id: x.id }); museum(true); rewards(r.rewards); }
  function giveAll(list) { let r, all = []; for (const x of list) { r = collect.donate(x.kind, x.id); all.push(...(r.rewards || [])); } said = r.line; app.emit("island", { type: "donate" }); museum(true); rewards(all); }
  const WHERE = { beach: ["On a beach, washed up each morning", "En la playa, cada mañana"], fossil: ["Under marked ground. Bring a shovel", "Bajo la tierra marcada. Lleva una pala"], fish: ["From any pier", "En cualquier muelle"], deep: ["Out at sea, on La Reina", "En alta mar, con La Reina"] };
  function look(kind, x) {
    const it = collect.info(kind, x.id), p = kind === "fossil" && collect.pieces(x.id), known = x.found || x.donated, rec = ECO().offshore?.records?.[x.id], box = el("div.li-item");
    put(box, el("div.big", { class: known ? "" : "secret" }, pic(kind, x.id)), known ? el("p", tr(it.fact)) : el("p", words(T(WHERE[kind]))),
      el("p.small.dim", collect.rarityName(it.rarity).split(" · ")[0]), p && p.of.length > 1 && el("div.li-got", p.of.map((k) => el("span.chip", { class: p.have.includes(k) || known ? "good" : "" }, (p.have.includes(k) || known) && Icon("check"), tr(p.names[k])))),
      rec && el("p", `Biggest: ${heavy(rec.kg)}, ${dayName(rec.date, today())[0]}`), x.have > 0 && !x.donated && Button("Give it to the museum", () => { s.close(); give({ ...x, kind }); }, { wide: true, kind: "main" }));
    const s = Sheet(box, { title: known ? tr(it) : "Not found yet", width: 460 });
  }

  /* ---------- trophies ---------- */
  const STEPS = [1, 10, 50, 100];
  function trophies() {
    const e = ECO(), t = collect.trophies(), titles = collect.titles(), now = collect.title(), made = e.farm.collected || {}, dishes = Object.keys(e.kitchen?.cooked || {}).length, got = Object.values(e.crops?.harvested || {}).reduce((a, b) => a + b, 0), fish = Object.values(e.fish || {}).reduce((a, b) => a + b, 0), chicks = e.coop?.chickens || [];
    const cup = (icon, name, sub, [n, of], done) => el("div.li-cup", { class: done ? "got" : "" }, el("span.i", Icon(icon)), el("div", el("b", name), el("small", sub), !done && of > 1 && Meter(n, of, name)), el("span.num", done ? Icon("check") : `${num(n)} of ${num(of)}`));
    const steps = (icon, name, n, unit) => { const of = STEPS.find((s) => n < s); return cup(icon, name, W(of ? `Next: ${num(of)} ${unit[0]}` : `${num(n)} ${unit[0]}`, of ? `Siguiente: ${num(of)} ${unit[1]}` : `${num(n)} ${unit[1]}`), [n, of || 100], !of); };
    const recs = offshore.filter((f) => e.offshore?.records?.[f.id]);
    put(live,
      titles.length > 0 && el("section", Head(["Your title", "Tu título"], null, ["Friends see it under your name", "Se ve debajo de tu nombre"]), el("div.li-got", titles.map((x) => el("button.chip", { type: "button", class: now?.id === x.id ? "pop" : "", "aria-pressed": String(now?.id === x.id), onclick: () => { collect.title(now?.id === x.id ? null : x.id); trophies(); } }, tr(x))))),
      medals?.room(), learned.length > 0 && learning(learned, cup),
      el("section", Head(["Museum trophies", "Trofeos del museo"]), el("div.li-more", t.sort((a, b) => !!b.got - !!a.got).map((x) => cup("trophy", x.en, W([x.desc.en.replace(/\.$/, ""), x.title && `Title: ${x.title.en}`, x.decor && x.decor.en].filter(Boolean).join(". "), x.desc.es), x.prog, x.got)))),
      el("section", Head(["Farm and kitchen", "Granja y cocina"]), el("div.li-more", Object.values(farm.species).filter((s, i, a) => a.findIndex((z) => z.product === s.product) === i).map((s) => steps("medal", `${nameOf(s.product)[0]} collector`, made[s.product] || 0, ["collected", "recogidos"])), steps("sprout", "Good harvest", got, ["picked", "cosechados"]), steps("fish", "Fisher", fish, ["caught", "pescados"]), cup("pot", "Cookbook", W("Cook every dish once", "Cocina cada platillo una vez"), [dishes, items.filter((i) => i.cat === "dish").length], dishes >= items.filter((i) => i.cat === "dish").length))),
      recs.length > 0 && el("section", Head(["Deep-sea records", "Récords de alta mar"]), el("div.li-case", { style: { "--hue": "var(--hue-5)" } }, recs.map((f) => { const r = e.offshore.records[f.id]; return el("div.li-find.wide", pic("deep", f.id), el("b", app.side === "es" ? f.es : f.en), el("span", `${heavy(r.kg)}, ${dayName(r.date, today())[0]}`)); }))),
      chicks.length > 0 && el("section", Head([`${chicks.length} ${chicks.length === 1 ? "chick" : "chicks"} hatched`, "Pollitos nacidos"]), el("div.li-got", chicks.slice(-12).map((c) => el("div", Pic("chicken"), el("span", dayName(c.born, today())[0]))))));
  }

  /* What learning won (area 5's list). Won first, newest on top, then the three nearest; the rest waits behind a button. */
  let learned = [], all = false, medals = null; // medals: every set on its shelf, the minutes a day (area 5)
  Promise.all([app.learnTrophies?.(), app.content.load(app.side).then(() => app.learnMedals?.())]).then(([l, m]) => { medals = m; if ((l?.length || m) && !ctx.signal.aborted) { learned = l || []; if (on === "trophies") trophies(); } }).catch((e) => console.error("trophies", e));
  function learning(list, cup) {
    const won = list.filter((a) => a.have).sort((a, b) => String(b.at).localeCompare(String(a.at))), open = list.filter((a) => !a.have).sort((a, b) => b.x / b.n - a.x / a.n), next = all ? open : open.slice(0, 3), txt = (n) => words(typeof n === "string" ? n : n?.main ? n : String(n ?? ""));
    return el("section", Head(["Learning", "Lo que aprendes"], el("span.small.dim.num", `${won.length} of ${list.length}`)), el("div.li-more", [...won.slice(0, all ? 999 : 4), ...next].map((a) => cup("medal", txt(a.name), a.have ? dayName(a.at, today())[0] : W(`Worth ${a.pay} carrots`, `Vale ${a.pay} zanahorias`), [a.x, a.n], a.have)),
      !all && list.length > won.slice(0, 4).length + next.length && Button(T(["See them all", "Ver todos"]), () => { all = true; trophies(); }, { kind: "soft" })));
  }

  /* ---------- the diary ---------- */
  /* The same words from three companions on one day are one line with three faces. */
  const same = (list) => { const by = new Map(); for (const x of list) { const id = x.pet || x.id; if (by.has(x.en)) { if (!by.get(x.en).who.includes(id)) by.get(x.en).who.push(id); } else by.set(x.en, { ...x, who: [id] }); } return [...by.values()]; };
  let more = 30;
  function diary() {
    const d = (ECO().diary || []).slice().reverse(), by = new Map(); d.slice(0, more).forEach((x) => { if (!by.has(x.date)) by.set(x.date, []); by.get(x.date).push(x); });
    put(live, !d.length ? Empty(Pic("bookshelf"), ["Your companion keeps a diary", "Tu compañero lleva un diario"], ["Meals, new friends and first dishes are written here.", "Aquí se escriben comidas, amistades y platillos."]) :
      [...by].map(([date, list]) => el("section", Head(dayName(date, today()).map((w) => w.charAt(0).toUpperCase() + w.slice(1))), el("ul.li-log", same(list).map((x) => el("li", el("span.who", x.who.map((id) => (nameOf(id)[0] !== id ? Pic(id) : Icon("heart")))), el("span", app.side === "es" ? x.es : x.en)))))),
      d.length > more && Button("Older days", () => { more += 60; diary(); }, { kind: "soft" }));
  }
  page.fill(Tabs(tabs.map(([id, t, draw]) => ({ id, title: L(t), draw: (p) => { on = id; p.append(live); draw(); } })), { on }));
  ctx.on("state", () => tabs.find(([id]) => id === on)[2]());
}
