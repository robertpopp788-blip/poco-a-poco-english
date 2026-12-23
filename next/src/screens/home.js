/* The island, and Today on top of it: the next thing to do, one tap to start.
     go("home")                  Today is open
     go("home", { walk: true })  Today steps aside: walking around, with the next lesson one tap away
     go("home", { place, at })   the same, at another place (world/). visit: a friend's id, with place "home" (name: theirs)  */
import app from "../core/app.js";
import world from "../world/index.js";
import { SIDES } from "../core/state.js";
import { SKILLS, LESSON, doneToday } from "../core/progress.js";
import { daysPlayed } from "../core/unlock.js";
import { el, Button, IconButton, Icon, Panel, Pill, Reward, Row, Sheet, words } from "../ui/index.js";
import { Companion } from "../ui/companion.js";
import { cover, openPlace } from "./shell.js";
import { notesNow, SYSTEMS } from "./more.js";
import { inside, AllNow } from "./inside.js";
import { lastBoards } from "../learn/boards/last.js";
import "./home.css";

const t = app.t, plural = (n, one, many = one + "s") => `${n} ${n === 1 ? one : many}`;
let lastSide = null;

export default function (root, params, ctx) {
  const { place, at } = params; if (app.side && SIDES[place] && place !== app.side) return void app.setSide(place, { params }); // an island is its side: the look comes along
  const walk = !!(params.walk || place);
  root.classList.add("hud");
  let panel = null;
  const fit = () => {
    const bar = root.querySelector(".hud-top"), own = bar?.querySelector(".hud-isle"); if (own) { own.classList.toggle("small", walk); if (bar.scrollWidth > bar.clientWidth + 1) own.classList.add("small"); } // its name goes first when there is no room
    if (panel) trim(panel); cover(panel);
  };
  const draw = () => {
    if (!app.S) return; // signed out a moment ago
    root.replaceChildren(params.visit ? guest(params) : top(walk, place));
    panel = walk ? null : today();
    root.append(panel || (!params.visit && strip()) || "");
    if (panel) steady(panel);
    fit();
  };
  draw();
  for (const e of ["content", "state", "day", "carrots", "eco:ready", "unlock", "dots", "cloud", "memory", "island"]) ctx.on(e, draw);
  addEventListener("resize", fit, { signal: ctx.signal });
  document.fonts?.ready.then(() => { if (!ctx.signal.aborted) fit(); });

  // Today steps aside as soon as the island is wanted: a tap on it, or the keys that walk. Its buttons are only there without Today (shell.css).
  if (!walk) {
    const out = () => { if (!ctx.signal.aborted && app.current()?.name === "home") app.go("home", { walk: true }); };
    root.addEventListener("click", (e) => { if (e.target === root) out(); }, { signal: ctx.signal });
    ctx.signal.addEventListener("abort", world.on?.("tap", out) || (() => {}));
    addEventListener("keydown", (e) => { if (/^(Arrow|Key[WASD]$)/.test(e.code) && !e.ctrlKey && !e.metaKey && !e.altKey && !document.querySelector("dialog[open]") && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) out(); }, { signal: ctx.signal });
  }

  if (place) openPlace(place, { at, visit: params.visit });
  else if (!world.place || lastSide !== app.side || (SIDES[world.place] && world.place !== app.side)) openPlace(app.side, {});
  lastSide = app.side;
}

/* ---------- on the world ---------- */
const ISLAND = { en: ["English Island", "Isla de Inglés"], es: ["Spanish Island", "Isla de Español"], geo: ["Geography Island", "Isla de Geografía"] };
function top(walk, place) {
  const n = app.streak(), carrots = app.S?.eco?.carrots || 0;
  return el("header.hud-top",
    Pill("fire", n, { onTap: days, "aria-label": `${plural(n, "day")} in a row`, class: "hud-streak" }),
    isle(walk, place), el("span.hud-gap"),
    Pill("carrot", carrots.toLocaleString("en"), { onTap: carrotsInfo, "aria-label": plural(carrots, "carrot"), id: "carrots" }),
    walk && systems().length ? IconButton("bag", t("My things", "Mis cosas"), menu, { kind: "night", id: "menu" }) : null);
}
/* The lasting way to her own island, and from there back to the island of this side. */
function isle(walk, place) {
  if (!app.unlocked("home")) return null;
  const there = (place || world.place) === "home", [en, es] = there ? ISLAND[app.side] || ISLAND.en : ["My island", "Mi isla"], name = words(t(en, es));
  return el("button.pill.hud-isle", { type: "button", id: there ? "main-island" : "my-island", class: walk ? "small" : "", "aria-label": en, onclick: () => app.go("home", { place: there ? app.side : "home" }) }, Icon(there ? "island" : "home"), el("span", name));
}
/* At a friend's: whose island it is and the way home. Your own lesson, carrots and things wait. */
const guest = ({ name }) => el("header.hud-top.visit", el("span.pill", Icon("friends"), el("span", name ? `${name}${/s$/i.test(name) ? "’" : "’s"} island` : t("A friend’s island", "La isla de una amistad").main || "A friend’s island")), el("span.hud-gap"), Button(t("Go home", "Volver a casa"), () => app.go("home", { place: app.unlocked("home") ? "home" : app.side }), { icon: "home", small: true, id: "go-home" }));
/* While walking: the next lesson, always one tap away. */
function strip() {
  const s = app.nextStep(); if (!s) return null;
  return el("div.hud-next", Button(el("span", el("b", s.title), el("small", s.of ? `Lesson ${s.n} of ${s.of}` : s.again ? "Another round" : s.kind === "board" ? "New board" : "Next")), () => app.go(...s.go), { kind: "soft", icon: s.icon || "play", end: Icon("next"), id: "next-step" }));
}
const systems = () => SYSTEMS.filter((s) => app.hasScreen(s.go?.[0] || s.id) && app.unlocked(s.id));
/* What is opened every day stands first and big; the rest is a short list under its name. A system nobody has put anywhere: with the first of them. */
const DAILY = ["farm", "missions", "bag", "shop"], GROUPS = [["To do", "Para hacer", ["fishing", "kitchen", "jobs", "nameit"]], ["People", "Gente", ["villagers", "quests", "calendar"]], ["Yours", "Lo tuyo", ["home", "museum", "album"]]];
function menu() {
  const all = systems(), of = (ids) => ids.map((id) => all.find((s) => s.id === id)).filter(Boolean), known = [...DAILY, ...GROUPS.flatMap((g) => g[2])], other = all.filter((s) => !known.includes(s.id));
  const one = (c) => (s) => el("button.press." + c, { type: "button", id: "sys-" + s.id, "data-hue": s.hue, onclick: () => { d.close(); app.go(...(s.go || [s.id])); } }, Icon(s.icon), el("span", words(t(s.title, s.titleEs)))), big = of(DAILY);
  const d = Sheet(el("div.sys", big.length ? el("div.sys-day", big.map(one("sys-i"))) : null, el("div.sys-all", GROUPS.map(([en, es, ids], i) => { const l = of(ids).concat(i ? [] : other); return l.length ? el("section", el("h3.td-h", words(t(en, es))), el("div", l.map(one("sys-s")))) : null; }))), { title: t("My things", "Mis cosas"), width: 760 });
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
  if (h < 5) return t(`Up late${who}?`, app.gx(`¿Todavía despiert{o|a}${who}?`));
  return h >= 19 ? t(`Good evening${who}!`, `¡Buenas noches${who}!`) : h < 12 ? t(`Good morning${who}!`, `¡Buenos días${who}!`) : t(`Good afternoon${who}!`, `¡Buenas tardes${who}!`);
};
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
      line = !x ? t("\u00a0", "\u00a0") : t(`${x.text}, about ${plural(x.mins, "minute")}`, `${x.textEs}, ${x.mins === 1 ? "como un minuto" : `unos ${x.mins} minutos`}`);
    } else if (s.kind === "board") { kicker = done ? "Today’s lessons are done" : "New board"; line = s.sub || t("Find every word. The first time pays the most.", "Encuentra cada palabra. La primera vez paga más."); label = t("Play", "Jugar"); }
    else if (s.again) { kicker = done ? "Today’s lessons are done" : "Another round"; line = s.sub || t("One more round, if you like.", "Una ronda más, si quieres."); label = s.resume ? t("Go on", "Seguir") : t("Practice more", "Practicar más"); }
    else { kicker = s.kicker || "Next"; line = s.sub; }
    bits.push(el("p.td-k", done && Icon("check"), kicker), el("h1.display.big", { class: s.title.length > 15 ? "long" : "" }, words(t(s.title, s.titleEs))), line && el("p.td-l", words(line)),
      Button(label, () => app.go(...s.go), { wide: true, id: "next-step", icon: "play", end: pay ? Reward(pay) : null }));
  }
  const all = notesNow(), lead = all.find((x) => x.first) || (held && all[0]), p = Panel({ class: "today" }, ...bits, first(lead), lang ? path() : "", lang ? AllNow() : "", again(), lang ? "" : doors(), lang && !daysPlayed() && el("p.td-tip", words(t("Three short lessons a day. What you learn keeps coming back, so it sticks.", "Tres lecciones cortas al día. Lo que aprendes regresa, para que no se olvide."))), notes(all.filter((x) => x !== lead)), aims(), el("div.td-days", dayGrid(7)));
  p.append(el("div.td-pal", { "aria-hidden": "true" }, el("p", words(greet(done))), Companion({ mood: done ? "happy" : "" })));
  return p;
}
/* Today's three lessons as stones on a path. Any of them can be started, also a second time. */
const path = () => el("ol.td-path", SKILLS.map((k, i) => {
  const d = doneToday(k), now = !d && SKILLS.findIndex((x) => !doneToday(x)) === i;
  return el("li", { class: d ? "done" : now ? "now" : "" }, el("button", { type: "button", "aria-label": `${LESSON[k][0]}${d ? ", done today" : ""}`, onclick: () => app.go("lesson", { skill: k, mode: d ? "extra" : "normal" }) }, el("i", Icon(d ? "check" : k)), el("span", LESSON[k][0])));
}));
/* Geography has four games instead: each opens the page with all of it. A tick: played today. */
const GAMES = [["pres", "president", "Presidents"], ["caps", "pin", "Capitals"], ["flags", "flag", "Flags"], ["looks", "twins", "Look-alikes"]];
const doors = () => {
  if (!app.hasScreen("geo") || !app.content.now()) return null;
  const now = new Set(lastBoards(8).filter((x) => new Date(x.at).toDateString() === new Date().toDateString()).map((x) => ({ presidents: "pres", flags: "flags", looks: "looks" })[x.go[1].set] || "caps"));
  return el("section", el("h2.td-h", "See them all"), el("ul.td-path.four", GAMES.map(([game, icon, name]) => el("li", { class: now.has(game) ? "done" : "" }, el("button", { type: "button", id: "all-" + game, "aria-label": `See all: ${name}${now.has(game) ? ", played today" : ""}`, onclick: () => app.go("geo", { game }) }, el("i", Icon(now.has(game) ? "check" : icon)), el("span", name))))));
};
/* The boards played last, one tap to play again the same way. */
const again = () => {
  const l = app.S && app.content.now() ? lastBoards(2) : []; if (!l.length) return null;
  return el("section.td-again", el("h2.td-h", words(l.some((x) => x.half) ? t("Your last games", "Tus últimos juegos") : t("Play again", "Otra vez"))), el("div", l.map((x) => el("button.press.td-one", { type: "button", "data-again": x.id, onclick: () => app.go(...x.go) }, el("b", x.title.replace(/–/g, "\u2060–\u2060")), el("small", x.way + (x.hard ? ", hard" : "")), x.half ? el("b.num.on", words(t(`Go on: ${x.half.done} of ${x.half.total}`, `Seguir: ${x.half.done} de ${x.half.total}`))) : x.best && el("b.num", `${x.best.pct}%`)))));
};
/* Today's goals, small and last: the next one by its name, a dot for each. Nothing when all are done, or when a line above says there is something to collect. */
function aims() {
  let g = null; try { g = app.S?.eco && app.hasScreen("missions") && app.unlocked("missions") && !app.S.next.intro?.includes("missions") ? app.life?.goals?.() : null; } catch (e) { console.error("goals", e); }
  const next = g?.day.find((x) => !x.done); if (!next || g.ready) return null;
  const n = g.day.filter((x) => x.done).length;
  return el("button.td-goals", { type: "button", id: "goals", "aria-label": `Goal today: ${next.name[0]}. ${n} of ${g.day.length} done`, onclick: () => app.go("missions") }, Icon("goal"), el("span.t", words(t(next.name[0], next.name[1]))), el("span.dots", g.day.map((x) => el("i", { class: x.done ? "on" : "" }))));
}
/* The lessons come after the island (main.js), and with them the last rows. Until then the panel is as tall as it was last time on this screen, so
   Start doesn't move under a finger. */
const TALL = () => "pocoapoco.today." + app.side, size = () => innerWidth + "x" + innerHeight;
function steady(p) {
  try {
    if (matchMedia("(min-width: 900px)").matches) return; const [on, h] = (localStorage.getItem(TALL()) || "").split(":");
    if (!app.content.now()) { if (on === size() && h > 0) p.style.minHeight = h + "px"; } else requestAnimationFrame(() => { const n = Math.round(p.getBoundingClientRect().height); if (p.isConnected && n && `${size()}:${n}` !== `${on}:${h}`) localStorage.setItem(TALL(), `${size()}:${n}`); });
  } catch (e) { /* no storage */ }
}
/* The line right under Start (somebody hungry, a bill, coming back) needs the island's rules, which come a moment later. Its room is kept until then,
   so the lessons under it don't move: when it was there the last time (today, or first thing on the day before), or when there are animals to care for.
   held: how much room was kept; whatever there is to say stands in it. */
let held = 0; const LEAD = "pocoapoco.today.lead";
function first(lead) {
  const day = app.today(); let m = null; try { m = JSON.parse(localStorage.getItem(LEAD)); } catch (e) { /* none */ }
  if (app.S?.eco && !globalThis.POCO_FARM) {
    const e = app.S.eco, h = m ? (m.d === day ? m.h : m.am) : 0; held = lead ? 0 : h;
    if (held) return el("div.td-notes.td-first", { "aria-hidden": "true", style: { height: h + "px" } });
    if (!lead && !m && (e.farm || e.pets)) { // never seen here yet: as much as a usual one takes
      const box = notes([{ icon: "paw", title: t("Waiting for you: your 3 companions, the animals and your taxes", "Te esperan: tus 3 compañeros, los animales y tus impuestos"), go: ["farm"] }], "td-first"); box.inert = true; box.style.visibility = "hidden";
      requestAnimationFrame(() => { if (box.isConnected) held = Math.round(box.getBoundingClientRect().height); }); return box;
    }
  }
  const box = lead ? notes([lead], "td-first") : null, keep = (h) => { try { if (!m || m.d !== day || m.h !== h) localStorage.setItem(LEAD, JSON.stringify({ d: day, h, am: m?.d === day ? m.am : h })); } catch (e) { /* no storage */ } };
  if (!lead) held = 0; else if (held) Object.assign(box.style, { minHeight: held + "px", alignContent: "start" });
  if (app.S?.eco) box ? requestAnimationFrame(() => box.isConnected && keep(Math.round(box.firstElementChild.getBoundingClientRect().height))) : keep(0);
  return box;
}
/* A laptop shows the whole panel at once: what matters least leaves first when the screen is low. A phone scrolls. */
const LAST = [".td-days", ".td-goals", ".td-notes > :nth-child(3)", ".td-notes > :nth-child(2)", ".td-tip", ".td-notes", ".td-again"];
function trim(p) {
  const box = p.querySelector(".panel-in"); p.querySelectorAll(".cut").forEach((x) => x.classList.remove("cut")); if (!matchMedia("(min-width: 900px)").matches) return;
  for (const s of LAST) { if (box.scrollHeight <= box.clientHeight + 1) return; p.querySelector(s)?.classList.add("cut"); }
}
const notes = (n, c = "td-notes") => (n.length ? el("div.rows." + c, n.map((x) => Row({ icon: x.icon, hue: x.hue, title: x.title, sub: x.sub, onTap: () => app.go(...x.go) }))) : null);
