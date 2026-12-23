/* The one round button on the island: moves, the camera, and friends who are here (faces, phrases, chat, things to do together). */
import app from "../core/app.js";
import world from "../world/index.js";
import { el, Icon, IconButton, Tabs, Button, addIcons, words, Pick } from "../ui/index.js";
import { layer } from "../core/layers.js";
import * as L from "./live.js";
import * as M from "./moves.js";
import * as T from "./together.js";
import { block } from "./notes.js";
import "./story.css";

addIcons({ hand: '<path class="d" d="M8 13V6.500a1.500 1.500 0 0 1 3 0V5a1.500 1.500 0 0 1 3 0v1.500a1.500 1.500 0 0 1 3 0V9a1.500 1.500 0 0 1 3 0v5.500a7 7 0 0 1-7 7c-3 0-4.700-1.300-6.200-3.600L4 13.700a1.600 1.600 0 0 1 2.600-1.800z"/><path d="M8 13V6.500a1.500 1.500 0 0 1 3 0V11M11 10.500V5a1.500 1.500 0 0 1 3 0v5.500M14 10.500v-4a1.500 1.500 0 0 1 3 0V11M17 11V9a1.500 1.500 0 0 1 3 0v5.500a7 7 0 0 1-7 7c-3 0-4.700-1.300-6.200-3.600L4 13.700a1.600 1.600 0 0 1 2.600-1.800L8 13.500"/>' });
const t = app.t;
/* What she says without words: she does it herself, and the bubble shows the same pose as a line drawing (never a yellow face). */
const FIG = '<circle cx="24" cy="13" r="6.500"/><path d="M17.700 11.500c3 1 8.500.6 11.300-2.300M20 21.500h8l4 14.500H16zM21 36v6.500M27 36v6.500"/>', POSE = { wave: "wave", heart: "hug", laugh: "laugh", wow: "cheer" };
const ART = {
  wave: `${FIG}<path d="M20 22.500l-6.500 8M28 22.500l7.500-8.500V8.500M40 6.500l2.500-2M41.500 11.500h3"/>`,
  heart: `${FIG}<path d="M20 22.500l-7 3.500 6 3M28 22.500l7 3.500-6 3"/><path class="full" d="M24 33.500c-3.300-2.200-5-4.100-5-6.300a2.600 2.600 0 0 1 5-1 2.600 2.600 0 0 1 5 1c0 2.200-1.700 4.100-5 6.300z"/>`,
  laugh: `${FIG}<path d="M20 22.500l-5.500 5 6 3M28 22.500l5.500 5-6 3M21.300 13.800q2.700 3.600 5.400 0M11 7.500L8 5.500M10 13H6.500M37 7.500l3-2M38 13h3.500"/>`,
  wow: `${FIG}<path d="M20 22.500l-7.500-8V8.500M28 22.500l7.500-8V8.500M24 3.500V1.500M15.500 4.500L14 2.500M32.500 4.500L34 2.500"/><circle class="full" cx="24" cy="15.300" r="1.500"/>` };
const NAMES = { wave: ["Hello", "Hola"], heart: ["Love", "Cariño"], laugh: ["Haha", "Jaja"], wow: ["Wow", "Guau"] };
const art = (k, s) => el("span.fart", { html: `<svg viewBox="0 0 48 48" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ART[k]}</svg>`, role: "img", "aria-label": NAMES[k][0] });
for (const k in ART) L.FACES[k] = { say: () => ({ main: art(k, 52) }), pose: POSE[k] };

export const face = (id, k) => world.say(id, L.FACES[k].say, { ms: 2600, name: "", wait: id !== "player" });

let btn = null, panel = null, tab = null, off = [];
export function start(place) {
  stop(); if (world.flat || place === "sea" || !world.engine?.live) return;
  btn = document.body.appendChild(IconButton("hand", "Moves, photos and friends", () => (panel ? shut() : show()), { kind: "night", class: "soc-b", id: "moves" })); btn.setAttribute("aria-expanded", "false");
  off = [L.on((e) => { if (e.type === "friends" || e.type === "chat" || e.type === "gone") dress(e); else if (e.type === "tap") { tab = "friends"; show(e.id); } }), app.on("screen", see), app.on("photo", see), app.on("talk", see), world.on("close", stop), world.on("action", shut)];
  T.start(); see(); L.arrive(place);
}
export function stop() { shut(); btn?.remove(); btn = null; off.forEach((f) => f()); off = []; T.stop(); L.leave(); }
/* Only while she is out walking. */
function see() { const c = app.current(), on = c?.name === "home" && (c.params?.walk || c.params?.place || innerWidth >= 900) && !document.body.matches(".camera, .talking"); if (btn) btn.hidden = !on; if (!on) shut(); dress(); }
function dress(e) {
  if (!btn) return; const n = L.friends().length, u = L.unread(); btn.classList.toggle("has", n > 0); btn.dataset.n = panel ? "" : u || n || "";
  if (panel && e) { if (e.type === "chat") chat(); else draw(); }
}
let gone = null; // Back closes the drawer first
function shut() { if (!panel) return; gone?.(); gone = null; panel.remove(); panel = null; btn?.setAttribute("aria-expanded", "false"); world.cover("moves", null); app.emit("view", {}); dress(); }
let who = null, log = null;
app.on("escape", () => { if (panel) { shut(); btn?.focus(); } });
function show(id) {
  who = id || null; if (!panel) { panel = document.body.appendChild(el("section.soc", { role: "dialog", "aria-label": "Moves and friends" })); gone = layer(() => { shut(); btn?.focus(); }); panel.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.preventDefault(); shut(); btn?.focus(); } if (e.target.tagName === "INPUT" || /^Arrow|^ $|^Enter$/.test(e.key)) e.stopPropagation(); }); }
  btn?.setAttribute("aria-expanded", "true"); draw();
}
/* A low drawer along the bottom: she and her friends stay in the picture above it. What doesn't fit in a row slides sideways on a phone. */
function draw() {
  const n = L.friends().length; log = null; if (!n) tab = null;
  const body = !n ? el("div", moves()) : Tabs([{ id: "moves", title: t("Moves", "Gestos"), draw: (p) => p.append(moves()) }, { id: "say", title: t("Say", "Decir"), draw: (p) => p.append(say()) }, { id: "friends", title: t("Together", "Juntos"), draw: (p) => p.append(friends()) }], { on: tab || "moves", onOpen: (x) => { tab = x; fit(); } });
  panel.classList.toggle("with", n > 0);
  panel.replaceChildren(el("header.soc-h", el("h2.title", words(n ? t(`${n === 1 ? L.friends()[0].name + " is" : n + " friends are"} here`, n === 1 ? `${L.friends()[0].name} está aquí` : `Hay ${n} amistades aquí`) : t("Moves", "Gestos"))), IconButton("close", "Close", () => { shut(); btn?.focus(); }, { kind: "bare" })), body); fit();
}
const fit = () => requestAnimationFrame(() => { if (panel) world.cover("moves", { her: true, bottom: innerHeight - panel.getBoundingClientRect().top, top: Math.max(0, ...[...document.querySelectorAll(".hud-top > *, .hud-next")].map((x) => x.getBoundingClientRect().bottom)) }); }); // she stands in the free part, close enough to see her move
/* She turns round to us first. */
const toUs = () => { const p = world.actor("player"), a = world.engine?.rig.heading || 0; if (p && !p.moving) p.face([p.at[0] + Math.sin(a) * 4, p.at[1] + Math.cos(a) * 4]); };
const chip = (label, run, { icon, main, ...o } = {}) => el("button.press.soc-m", { type: "button", class: main ? "main" : "", onclick: run, ...o }, icon && Icon(icon), el("span", words(label)));
function moves() {
  return el("div.soc-g.two", chip(t("Photo", "Foto"), () => { shut(); import("./photo.js").then((m) => m.photo()); }, { icon: "camera", main: true, id: "photo" }), T.night() && chip(t("Fireworks", "Fuegos artificiales"), () => T.launch(), { icon: "star" }),
    M.MOVES.map(([id, en, es]) => chip(t(en, es), () => { toUs(); M.play(id); })));
}
function say() {
  const inp = el("input", { type: "text", maxlength: "280", autocomplete: "off", enterkeyhint: "send", "aria-label": "Say something", placeholder: "Say something" });
  log = el("ol.soc-log", { "aria-live": "polite" }); setTimeout(chat);
  return el("div.soc-say", el("div.soc-g", Object.keys(ART).map((k) => el("button.press.soc-m.soc-face", { type: "button", "aria-label": NAMES[k][0], onclick: () => L.speak({ face: k }) }, art(k, 42))), L.PHRASES.map((p, i) => chip(t(...p), () => L.speak({ phrase: i })))), log,
    el("form.ttype", { onsubmit: (e) => { e.preventDefault(); if (L.speak({ text: inp.value })) inp.value = ""; } }, inp, el("button.press.tpick.main", { type: "submit", "aria-label": "Send" }, Icon("send"))));
}
/* Her words and theirs are text, never markup. Somebody rude is one tap away from gone. */
function chat() {
  if (!log?.isConnected) return; L.read(); const all = L.chatLog();
  log.replaceChildren(...all.map((x) => el("li", { class: x.from === "me" ? "me" : "" }, el("span", x.from !== "me" && el("b", x.name), x.text), x.from !== "me" && IconButton("flag", "Report or block", async () => { const { ask } = await import("../ui/index.js"); if (await ask(`Block ${x.name}?`, { text: "You won't see each other's words any more, and we'll take a look at this message.", yes: "Block and report", no: "No", danger: true })) { await block(x.from, { text: x.text, place: world.place }); L.presence(); } }, { kind: "bare" }))));
  log.hidden = !all.length; log.scrollTop = log.scrollHeight; dress();
}
function friends() {
  const all = L.friends(); who = all.some((f) => f.id === who) ? who : all[0]?.id; const f = L.friend(who); if (!f) return el("p");
  const b = (w) => chip(t(T.ASKS[w][2], T.ASKS[w][3]), () => { shut(); T.ask(who, w); }, { disabled: !!T.doing() && w !== T.doing() });
  return el("div", all.length > 1 && Pick(all.map((x) => ({ id: x.id, title: x.name })), who, (id) => { who = id; draw(); }, { label: "Friend" }),
    el("div.soc-g", b("hi5"), b("hug"), b("hands"), b("sit"), b("ball"), b("disc"), T.night() && b("fw"),
      chip(t(`Go with ${f.name}`, `Ir con ${f.name}`), () => { shut(); world.follow(f.actor.id); }, { icon: "walk" }), chip(t("Photo of everybody", "Foto de todos"), () => { shut(); T.askAll(); import("./photo.js").then((m) => m.photo()); }, { icon: "camera", main: true })));
}
