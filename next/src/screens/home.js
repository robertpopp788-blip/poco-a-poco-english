/* The island, and Today on top of it: the next thing to do, one tap to start.
     go("home")                  Today is open
     go("home", { walk: true })  Today steps aside: walking around, with the next lesson one tap away
     go("home", { place, at })   the same, at another place (world/). visit: a friend's id, with place "home"  */
import app from "../core/app.js";
import world from "../world/index.js";
import { SIDES } from "../core/state.js";
import { SKILLS, LESSON, doneToday, buildQueue } from "../core/progress.js";
import { lessonPay } from "../core/eco.js";
import { daysPlayed } from "../core/unlock.js";
import { el, Button, IconButton, Icon, Panel, Pill, Reward, Row, Sheet, words } from "../ui/index.js";
import { Figure, COMPANION } from "../ui/figures.js";
import { cover, openPlace } from "./shell.js";
import { notesNow, SYSTEMS } from "./more.js";
import "./home.css";

const t = app.t, plural = (n, one, many = one + "s") => `${n} ${n === 1 ? one : many}`;
let lastSide = null;

export default function (root, params, ctx) {
  const { place, at } = params; if (app.side && SIDES[place] && place !== app.side) return void app.setSide(place, { params }); // an island is its side: the look comes along
  const walk = !!(params.walk || place);
  root.classList.add("hud");
  let panel = null;
  const draw = () => {
    if (!app.S) return; // signed out a moment ago
    root.replaceChildren(top(walk));
    panel = walk ? null : today();
    root.append(panel || strip() || "");
    cover(panel);
  };
  draw();
  for (const e of ["content", "state", "day", "carrots", "eco:ready", "unlock", "dots", "cloud", "memory", "island"]) ctx.on(e, draw);
  const fit = () => cover(panel);
  addEventListener("resize", fit, { signal: ctx.signal });
  document.fonts?.ready.then(() => { if (!ctx.signal.aborted) fit(); });

  // On a phone Today covers half of the island: a tap on the half in sight steps out to walk. On a laptop both are used at once.
  root.addEventListener("click", (e) => { if (e.target === root && !walk) app.go("home", { walk: true }); }, { signal: ctx.signal });

  if (place) openPlace(place, { at, visit: params.visit });
  else if (!world.place || lastSide !== app.side || (SIDES[world.place] && world.place !== app.side)) openPlace(app.side, {});
  lastSide = app.side;
}

/* ---------- on the world ---------- */
function top(walk) {
  const n = app.streak(), carrots = app.S?.eco?.carrots || 0;
  return el("header.hud-top",
    Pill("fire", n, { onTap: days, "aria-label": `${plural(n, "day")} in a row`, class: "hud-streak" }),
    el("span.hud-gap"),
    Pill("carrot", carrots.toLocaleString("en"), { onTap: carrotsInfo, "aria-label": plural(carrots, "carrot"), id: "carrots" }),
    walk && systems().length ? IconButton("bag", t("My things", "Mis cosas"), menu, { kind: "night", id: "menu" }) : null);
}
/* While walking: the next lesson, always one tap away. */
function strip() {
  const s = app.nextStep(); if (!s) return null;
  return el("div.hud-next", Button(el("span", el("b", s.title), el("small", s.of ? `Lesson ${s.n} of ${s.of}` : s.again ? "Another round" : s.kind === "board" ? "New board" : "Next")), () => app.go(...s.go), { kind: "soft", icon: s.icon || "play", end: Icon("next"), id: "next-step" }));
}
const systems = () => SYSTEMS.filter((s) => app.hasScreen(s.id) && app.unlocked(s.id));
function menu() {
  const d = Sheet(el("div.sys", systems().map((s) => el("button.press.sys-i", { type: "button", "data-hue": s.hue, onclick: () => { d.close(); app.go(s.id); } }, Icon(s.icon), el("span", words(t(s.title, s.titleEs)))))), { title: t("My things", "Mis cosas"), width: 760 });
}
function carrotsInfo() {
  if (app.hasScreen("shop") && app.unlocked("shop")) return app.go("shop");
  Sheet(el("div.info", el("p.lead", words(t("You earn carrots by learning.", "Ganas zanahorias aprendiendo."))),
    el("p.info-row", Reward(40), el("span", words(t("A board or a game you finish for the first time.", "Un tablero o juego que terminas por primera vez.")))),
    el("p.info-row", Reward("20–56", { plus: false }), el("span", words(t("A lesson with something new.", "Una lección con algo nuevo.")))),
    el("p.info-row", Reward(1), el("span", words(t("Anything you already know, once a day.", "Lo que ya sabes, una vez al día."))))), { title: t(plural(app.S?.eco?.carrots || 0, "carrot"), "Zanahorias") });
}
/* Five weeks of days played, and the best run. */
export function dayGrid(n = 35) {
  const have = app.days(), now = app.today(), dow = (new Date(now + "T12:00").getDay() + 6) % 7, first = app.addDays(now, -(n - 7) - dow);
  return el("div.days", { role: "img", "aria-label": `${Object.keys(have).filter((d) => d >= first).length} days played in the last ${n / 7} weeks` },
    ["M", "T", "W", "T", "F", "S", "S"].map((d) => el("b", d)),
    Array.from({ length: n }, (_, i) => app.addDays(first, i)).map((d) => el("i", { class: `${have[d] ? "on" : ""} ${d === now ? "now" : ""} ${d > now ? "later" : ""}`, title: d }, String(+d.slice(8)))));
}
function days() {
  const n = app.streak(), best = app.bestStreak(), all = Object.keys(app.days()).length;
  Sheet(el("div", el("p.days-n", el("b.display.huge", String(n)), el("span.lead", words(t(n === 1 ? "day in a row" : "days in a row", n === 1 ? "día seguido" : "días seguidos")), el("small.dim", `Best: ${best}. ${plural(all, "day")} played.`))), dayGrid()), { title: t("Your days", "Tus días"), width: 460 });
}

/* ---------- Today ---------- */
const greet = (done) => {
  const name = app.S?.settings.name?.trim(), h = new Date().getHours(), who = name ? `, ${name}` : "";
  if (done) return t(`Lovely work${who}!`, `¡Muy bien${who}!`);
  return h < 5 || h >= 19 ? t(`Good evening${who}!`, `¡Buenas noches${who}!`) : h < 12 ? t(`Good morning${who}!`, `¡Buenos días${who}!`) : t(`Hello${who}!`, `¡Hola${who}!`);
};
/* What is waiting in a lesson: new, review, and how long that takes. */
function inside(skill) {
  const q = buildQueue(skill, "normal"), fresh = q.filter((x) => x.isNew).length, back = q.length - fresh;
  if (skill === "translate") return { text: "One short paragraph", mins: 3, pay: lessonPay(1, fresh), fresh };
  return { text: [fresh && `${fresh} new`, back && `${back} to review`].filter(Boolean).join(", "), mins: Math.max(1, Math.round(q.length * 0.4)), pay: fresh ? lessonPay(1, fresh) : 1, fresh };
}
function today() {
  const lang = app.side !== "geo", done = lang && SKILLS.every(doneToday), waiting = !app.content.now(), k = lang && SKILLS.find((x) => !doneToday(x));
  // The lesson is known before its content is here, so Start is there from the first picture on
  const s = waiting && k ? { kind: "lesson", id: k, title: LESSON[k][0], titleEs: LESSON[k][1], n: SKILLS.filter(doneToday).length + 1, of: SKILLS.length, go: ["lesson", { skill: k, mode: "normal" }] } : app.nextStep();
  const bits = [];
  let kicker, line, label = t("Start", "Empezar"), pay = s?.carrots;
  if (waiting && !s) bits.push(el("p.td-k", "Today"), el("h1.display.big", "One moment"), Button("Getting your games", null, { wide: true, disabled: true }));
  else if (!s) {
    bits.push(el("p.td-k", "Today"), el("h1.display.big", words(t("Pick a game", "Elige un juego"))), Button(t("See them all", "Ver todos"), () => app.go("learn"), { wide: true, id: "next-step", end: Icon("next") }));
  } else {
    if (s.kind === "lesson" && s.of) {
      const x = waiting ? null : inside(s.id); kicker = `Lesson ${s.n} of ${s.of}`; pay ??= x?.pay;
      line = !x ? "\u00a0" : [x.text, `about ${plural(x.mins, "minute")}`].filter(Boolean).join(", ");
    } else if (s.kind === "board") { kicker = done ? "Today’s lessons are done" : "New board"; line = s.sub || "Find every word. The first time pays the most."; label = t("Play", "Jugar"); }
    else if (s.again) { kicker = done ? "Today’s lessons are done" : "Another round"; line = "One more round, if you like."; label = t("Practise more", "Practicar más"); }
    else { kicker = s.kicker || "Next"; line = s.sub; }
    bits.push(el("p.td-k", done && Icon("check"), kicker), el("h1.display.big", words(t(s.title, s.titleEs))), line && el("p.td-l", line),
      Button(label, () => app.go(...s.go), { wide: true, id: "next-step", icon: "play", end: pay ? Reward(pay) : null }));
  }
  const p = Panel({ class: "today" }, ...bits, lang && path(), lang && !daysPlayed() && el("p.td-tip", words(t("Three short lessons a day. What you learn keeps coming back, so it sticks.", "Tres lecciones cortas al día. Lo que aprendes regresa, para que no se olvide."))), notes(), el("div.td-days", dayGrid(14)));
  p.append(el("div.td-pal", { "aria-hidden": "true" }, el("p", words(greet(done))), Figure(COMPANION[app.side] || "bunny", { mood: done ? "happy" : "" })));
  return p;
}
/* Today's three lessons as stones on a path. Any of them can be started, also a second time. */
const path = () => el("ol.td-path", SKILLS.map((k, i) => {
  const d = doneToday(k), now = !d && SKILLS.findIndex((x) => !doneToday(x)) === i;
  return el("li", { class: d ? "done" : now ? "now" : "" }, el("button", { type: "button", "aria-label": `${LESSON[k][0]}${d ? ", done today" : ""}`, onclick: () => app.go("lesson", { skill: k, mode: d ? "extra" : "normal" }) }, el("i", Icon(d ? "check" : k)), el("span", LESSON[k][0])));
}));
const notes = () => { const n = notesNow(); return n.length ? el("div.rows.td-notes", n.map((x) => Row({ icon: x.icon, hue: x.hue, title: x.title, sub: x.sub, onTap: () => app.go(...x.go) }))) : null; };
