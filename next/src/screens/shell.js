/* What stands around the everyday screens: the dock, and the drawn island behind everything (the 3D island covers it when it runs).
   Importing this file puts both in place. */
import app from "../core/app.js";
import world from "../world/index.js";
import { daysPlayed, SYSTEMS } from "../core/unlock.js";
import { el, Icon } from "../ui/index.js";
import { Scene, isNight } from "../ui/scene.js";
import { addNote, dot, setDot, SYSTEMS as LOOK } from "./more.js";
import "../ui/scene.css";
import "./shell.css";

/* ---------- the dock ---------- */
const TABS = [
  ["today", "today", "Today", ["home", {}]], ["learn", "learn", "Learn", ["learn", {}]],
  ["island", "island", "Island", ["home", { walk: true }]], ["me", "me", "Me", ["me", {}]]
];
const OF = { learn: "learn", boards: "learn", geo: "learn", reviews: "learn", trouble: "learn", me: "me", progress: "me", settings: "me", account: "me", password: "me", friends: "me", chat: "me", overseer: "me", copies: "me", which: "me", full: "me" };
const tabOf = (c) => (!c ? "" : c.name === "home" ? (c.params?.walk || c.params?.place ? "island" : "today") : OF[c.name] || "island");
const dock = el("nav.dock", { "aria-label": "Main" }, TABS.map(([id, ic, name, go]) => {
  const b = el("button", { type: "button", "data-tab": id }, el("span.i", Icon(ic)), el("span", name));
  b.addEventListener("click", () => {
    const c = app.current(), here = tabOf(c);
    if (here === id && c.name === go[0]) return;
    app.go(...go, { replace: !!c && ["learn", "me"].includes(c.name) }); // the tabs take each other's place, so Back leads home
  });
  return b;
}));
function drawDock() {
  const now = tabOf(app.current());
  dock.querySelectorAll("button").forEach((b) => {
    const id = b.dataset.tab, n = dot(id);
    if (id === now) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    b.querySelector(".dot")?.remove(); if (n) b.append(id === "me" ? el("span.dot", n > 99 ? "99+" : String(n)) : el("span.dot.plain", { role: "img", "aria-label": "Something waits here" })); // a number is for messages, never a count of chores
  });
}
document.body.append(dock);
app.on("screen", drawDock); app.on("dots", drawDock);

/* ---------- the drawn island ---------- */
/* It has more in it the more days were played, on any side. */
export const grown = () => { const d = app.S ? daysPlayed(app.S) : 0; return [1, 3, 7, 14, 30].filter((n) => d >= n).length; };
let scene = null, shown = "";
export function drawScene() {
  const side = app.side || "en", want = [side, grown(), isNight()].join();
  if (want === shown) return;
  shown = want;
  const s = Scene(side, { grow: grown() });
  s.hidden = !!scene?.hidden; scene?.remove(); scene = s;
  document.getElementById("world").prepend(s);
}
drawScene();
for (const e of ["side", "state", "wake", "day"]) app.on(e, drawScene);
world.on?.("ready", () => { scene.hidden = true; });
for (const e of ["close", "fail"]) world.on?.(e, () => { scene.hidden = false; });

/* ---------- what the interface covers ----------
   cover(panel): the world keeps its middle in the part still in sight. A panel beside the dock (laptop) or along the bottom (phone). */
export const wide = matchMedia("(min-width: 900px)");
export function cover(panel) {
  const st = document.body.style, r = panel?.getBoundingClientRect(), d = dock.getBoundingClientRect();
  const side = !wide.matches && r && r.width < innerWidth * .8; // a phone turned sideways: Today stands at the left
  const left = wide.matches ? Math.round(r ? r.right : d.width + 20) : side ? Math.round(r.right) : 0, bottom = wide.matches ? 0 : Math.round(r && !side ? innerHeight - r.top : d.height);
  st.setProperty("--clear-l", left + "px"); st.setProperty("--clear-b", bottom + "px");
  world.inset?.({ left, bottom });
  app.emit("view", { left, bottom });
}

/* Is there a page (or Today) over the island? body.covered hides what floats on it (shell.css), and the event "covered" { on, all } tells the
   world, so it can rest. all: next to nothing of it is in sight (a phone). */
let covered = "";
function look() {
  const top = document.querySelector("#screen > :last-child :is(.page, .today)"), on = !!top && !document.body.classList.contains("full"), all = on && !wide.matches && !top.matches(".today");
  if (covered === (covered = `${on} ${all}`)) return;
  document.body.classList.toggle("covered", on); app.emit("covered", { on, all });
}
let soon = 0; const later = () => { soon = soon || requestAnimationFrame(() => { soon = 0; look(); }); };
new MutationObserver(later).observe(document.getElementById("screen"), { childList: true, subtree: true }); app.on("screen", later);

/* The place is opened once the first screen has settled: the island must never hold up the lesson. */
let calm = !!app.idle, asked = null; // a new player gets here after the welcome, long after "idle"
app.on("idle", () => { calm = true; if (asked) { const a = asked; asked = null; world.open(...a); } });
export function openPlace(place, opts) { if (calm) world.open(place, opts); else asked = [place, opts]; }

/* ---------- something new opened ---------- */
/* unlock.js opens one thing at a time at the end of a round. It waits as the first line under Today until she has been there. */
const WAY = { villages: ["shop", { cat: "villages" }], deepsea: ["home", { place: "home" }] }; // the ones that aren't a screen of their own
const intro = () => (app.S ? (app.S.next.intro = app.S.next.intro || []) : []);
app.on("unlock", ({ system }) => { intro().push(system); app.S.next.intro = intro().slice(-2); app.save(); });
app.on("screen", ({ name, params }) => {
  const left = intro().filter((id) => (WAY[id] ? WAY[id][0] !== name || (WAY[id][1].place && WAY[id][1].place !== params?.place) : id !== name));
  if (left.length !== intro().length) { app.S.next.intro = left; app.save({ quiet: true }); }
});
addNote(0, () => {
  const s = intro().map((id) => SYSTEMS.find((x) => x.id === id)).filter((x) => x && (WAY[x.id] || app.hasScreen(x.id))).at(-1);
  return s ? { icon: LOOK.find((x) => x.id === s.id)?.icon || (s.id === "deepsea" ? "island" : "shop"), hue: 1, title: app.t(`New: ${s.name}`, `Nuevo: ${s.nameEs}`), sub: ((l) => l.help || l)(app.t(s.line, s.lineEs)), go: WAY[s.id] || [s.id, {}] } : null;
});

/* From the second day until she has seen to it: a way to be reminded. */
addNote(90, () => (app.S && !app.S.settings.remindersSet && daysPlayed(app.S) >= 2 ? { icon: "bell", hue: 6, title: app.t("Set daily reminders", "Pon recordatorios"), go: ["me", { tab: "reminders" }] } : null));

/* ---------- news from the account ---------- */
/* Messages and gifts put a number on "Me"; an answered report is a line under Today. */
const news = async () => { const c = app.cloud; if (!c?.on || !c.api || !c.user?.()) return setDot("me", 0); try { await (await import("./people.js")).news(await c.api()); } catch (e) { /* offline: next time */ } };
let told = 0;
app.on("cloud", () => { if (app.cloud?.status !== "busy" && Date.now() - told > 20000) { told = Date.now(); news(); } });
app.on("wake", () => { if (Date.now() - told > 60000) { told = Date.now(); news(); } });
addNote(60, () => { const n = app.cloud?.reviews?.length; return n ? { icon: "check", hue: 3, title: n === 1 ? app.t("Your report was answered", "Respondieron tu aviso") : app.t(`${n} of your reports were answered`, `Respondieron ${n} de tus avisos`), go: ["me", { tab: "reports" }] } : null; });
addNote(70, () => (dot("me") ? { icon: "chat", hue: 4, title: app.t("Something new from your friends", "Algo nuevo de tus amistades"), go: ["me", { tab: "friends" }] } : null));
