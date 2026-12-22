/* Your progress: the days, how much you know and how that grew, the lessons, the best score of every game, what needs another look, and
   what the island has. One page for each side.   go("progress") */
import app from "../../core/app.js";
import { el, Chip, Icon, List, Meter, Page } from "../../ui/index.js";
import { LESSON } from "../../core/progress.js";
import { shelves } from "../../screens/shelves.js";
import * as M from "../memory/index.js";
import { Growth } from "./growth.js";
import * as D from "./data.js";
import "../memory/memory.css";
import "./progress.css";

const HUE = { grammar: 1, translate: 3, speaking: 4 }, MISS = (n) => `${n} ${n === 1 ? "miss" : "misses"}`;
export default async function (root, params, ctx) {
  await app.content.load(app.side); if (ctx.signal.aborted) return;
  const geo = D.isGeo(), t = (en, es) => app.t(en, geo ? "" : es), H2 = (en, es) => { const x = t(en, es); return el("h2.title", x.main ?? x, x.help && el("small", { lang: "es" }, x.help)); };
  const n = app.streak(), days = Object.keys(app.days()).length, o = M.overview(), known = D.growth();

  const top = el("section.pg-top", el("p.pg-streak", el("b.display.num", String(n)), el("span.lead", n === 1 ? "day in a row" : "days in a row")), el("dl", ...[[app.bestStreak(), "best"], [days, days === 1 ? "day played" : "days played"]].map(([v, x]) => el("div", el("dd.num", String(v)), el("dt", x)))));
  const stamps = el("section", H2("The last two weeks", "Las últimas dos semanas"), el("ol.pg-days", D.fortnight().map((d, i) => el("li", { class: (d.all ? "all" : d.some ? "some" : "") + (i === 13 ? " now" : ""), "aria-label": `${say(d.date)}: ${d.all ? (geo ? "played" : "all three lessons") : d.some ? `${d.n} of 3 lessons` : "a day off"}` }, el("i", d.all ? Icon("check") : null), el("span", { "aria-hidden": "true" }, new Date(d.date + "T12:00").toLocaleDateString("en", { weekday: "narrow" }))))),
    geo ? null : el("p.pg-key", el("i.all"), "all three lessons", el("i.some"), "one or two"));
  const things = { en: ["words", "palabras"], es: ["words", ""], geo: ["presidents, capitals and flags", ""] }[app.side];
  const grown = el("section", H2("What you've learned", "Lo que has aprendido"), known ? Growth(known, things[0]) : el("p.lead", "Get 90% on a set and your line starts here."));

  const lessons = geo ? null : el("section", H2("Lessons", "Lecciones"), el("div.pg-skills", D.skills().map((s) => el("div.pg-skill", { "data-hue": HUE[s.k], id: "skill-" + s.k }, el("span.badge", { "data-hue": HUE[s.k], "aria-hidden": "true" }, Icon(s.k)), el("div", el("p.r", el("b", LESSON[s.k][0], s.level && el("small", ` ${s.level}`)), s.recent === null ? el("span.dim", "Not played yet") : el("span.num", `${s.recent}%`, el("small", " lately"))), Meter(s.seen, s.of, LESSON[s.k][0] + " seen"), el("p.small.dim", `${s.seen} of ${s.of} seen, ${s.strong} strong`))))));
  const best = el("section", H2("Best scores", "Mejores puntajes"), el("div", D.scores(shelves()).map((g) => scoresOf(g))));
  const wk = D.weak(), again = !wk.length ? null : el("section", H2(geo ? "Presidents to practice" : "Worth another look", "Para repasar"), geo ? el("div.pg-pres", wk.map(({ p, wrong }) => el("button.press.pg-face", { type: "button", onclick: () => { const [a, b] = app.content.get("geo").PB_RANGES.find(([a, b]) => p.n >= a && p.n <= b); app.go("board", { set: "presidents", id: `${a}-${b}` }); } }, el("img", { src: app.asset(app.content.get("geo").presPic(p)), alt: "", loading: "lazy" }), el("b", `${p.n}. ${p.name}`), el("small", MISS(wrong)))))
    : List(wk.map((x) => ({ icon: x.k, hue: HUE[x.k], title: x.text, sub: MISS(x.wrong), onTap: () => app.go("lesson", { skill: x.k, mode: "practice" }) }))));

  const won = Object.keys(M.sideRec().ach || {}).length, museum = el("div");
  const more = el("section", H2("More of what's yours", "Más de lo tuyo"), List([
    { icon: "checks", hue: 3, title: t("What you know", "Lo que sabes"), sub: `${o.learnedItems} kept, ${o.forGood} for good`, onTap: () => app.go("reviews") },
    app.hasScreen("trophies") && { icon: "medal", hue: 1, title: t("Medals and trophies", "Medallas y trofeos"), sub: `${won} of ${M.defs().length} trophies for learning`, onTap: () => app.go("trophies") }
  ]), museum);
  root.append(Page({ title: t("Your progress", "Tu progreso"), back: () => app.back(), wide: true, class: "pg" }, el("div.pg-cols", el("div.pg-col", top, stamps, grown, lessons), el("div.pg-col", best, again, more))));

  // What the island has: the farm's files come after the page
  if (app.hasScreen("museum")) app.needEco().then(async () => {
    const { collect } = await import("../../life/eco.js"), e = app.eco(); if (ctx.signal.aborted) return;
    const h = collect.museum(), sum = (k) => h.reduce((a, x) => a + x[k], 0), tr = collect.trophies(), title = collect.title();
    museum.append(List([{ icon: "museum", hue: 5, title: t("Island life", "La vida en la isla"), sub: `${sum("donated")} of ${sum("total")} in the museum, ${tr.filter((x) => x.got).length} of ${tr.length} trophies${title ? `, ${title.en}` : ""}. ${e.total.toLocaleString("en")} carrots earned so far`, id: "pg-museum", onTap: () => app.go("museum") }]));
  }).catch((e) => console.error("progress: island", e));
}
const say = (d) => new Date(d + "T12:00").toLocaleDateString("en", { weekday: "long", day: "numeric", month: "long" });

/* One shelf: how many of its games are done; open it for every best score. */
function scoresOf({ shelf, done, of, full, rows }) {
  const name = shelf.short ? `${shelf.short} ${shelf.title}` : shelf.title;
  if (!done) return el("div.pg-none", el("span", name), el("span.dim", "Not played yet"));
  const d = el("details.mm-fam.pg-fam", el("summary", el("span.t", name, el("small", `${done} of ${of} played, ${Math.round(rows.reduce((a, r) => a + Math.max(...r.ways.map((w) => w.pct)), 0) / rows.length)}% on average`)), full ? Chip(String(full), { icon: "star", "aria-label": `${full} at 100%` }) : null));
  d.addEventListener("toggle", () => { if (d.open && d.children.length === 1) d.append(el("ul.pg-list", rows.map((r) => el("li", el("b", r.item.title), el("ul", r.ways.map((w) => el("li", { class: w.pct === 100 ? "full" : "" }, Icon(w.pct === 100 ? "star" : w.icon), el("b.num", `${w.pct}%`), el("span", w.title + (w.hard ? ", hard" : "")), w.secs ? el("small.num", clock(w.secs)) : null))))))); });
  return d;
}
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;
