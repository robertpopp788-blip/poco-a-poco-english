/* The one round button on the island: moves, the camera, and friends who are here (faces, phrases, chat, things to do together). */
import app from "../core/app.js";
import world from "../world/index.js";
import { el, Icon, IconButton, Tabs, Button, addIcons, words, Pick } from "../ui/index.js";
import * as L from "./live.js";
import * as M from "./moves.js";
import * as T from "./together.js";
import { block } from "./notes.js";
import "./story.css";

addIcons({ hand: '<path class="d" d="M8 13V6.500a1.500 1.500 0 0 1 3 0V5a1.500 1.500 0 0 1 3 0v1.500a1.500 1.500 0 0 1 3 0V9a1.500 1.500 0 0 1 3 0v5.500a7 7 0 0 1-7 7c-3 0-4.700-1.300-6.200-3.600L4 13.700a1.600 1.600 0 0 1 2.600-1.800z"/><path d="M8 13V6.500a1.500 1.500 0 0 1 3 0V11M11 10.500V5a1.500 1.500 0 0 1 3 0v5.500M14 10.500v-4a1.500 1.500 0 0 1 3 0V11M17 11V9a1.500 1.500 0 0 1 3 0v5.500a7 7 0 0 1-7 7c-3 0-4.700-1.300-6.200-3.600L4 13.700a1.600 1.600 0 0 1 2.600-1.800L8 13.500"/>' });
const t = app.t, round = '<circle cx="24" cy="24" r="20" fill="#ffd65e" stroke="#c98a12" stroke-width="2.500"/>', ink = 'fill="none" stroke="#5b3612" stroke-width="3" stroke-linecap="round"';
const ART = {
  wave: '<g transform="scale(2)" fill="#ffd9b8" stroke="#a5603a" stroke-width="1.500" stroke-linejoin="round" stroke-linecap="round"><path d="M8 13V6.500a1.500 1.500 0 0 1 3 0V5a1.500 1.500 0 0 1 3 0v1.500a1.500 1.500 0 0 1 3 0V9a1.500 1.500 0 0 1 3 0v5.500a7 7 0 0 1-7 7c-3 0-4.700-1.300-6.200-3.600L4 13.700a1.600 1.600 0 0 1 2.600-1.800z"/><path d="M11 7v4M14 7v4M17 9v2.500"/></g>',
  heart: '<path d="M24 42C15 36 4 28 4 16.500A10.500 10.500 0 0 1 24 11a10.500 10.500 0 0 1 20 5.500C44 28 33 36 24 42Z" fill="#ff5c93" stroke="#c4245c" stroke-width="2.800" stroke-linejoin="round"/>',
  laugh: `${round}<path ${ink} d="M14.500 20.500q3.300-4.300 6.600 0M27 20.500q3.300-4.300 6.600 0"/><path d="M13.500 26.500h21a10.500 10.500 0 0 1-21 0Z" fill="#7a2e1d"/>`,
  wow: `${round}<circle cx="17.500" cy="19.500" r="3" fill="#5b3612"/><circle cx="30.500" cy="19.500" r="3" fill="#5b3612"/><ellipse cx="24" cy="32" rx="4.500" ry="5.500" fill="#7a2e1d"/>` };
const NAMES = { wave: ["Hello", "Hola"], heart: ["Heart", "Corazón"], laugh: ["Laugh", "Risa"], wow: ["Wow", "Guau"] };
const art = (k, s) => el("span.fart", { html: `<svg viewBox="0 0 48 48" width="${s}" height="${s}" aria-hidden="true">${ART[k]}</svg>`, role: "img", "aria-label": NAMES[k][0] });
for (const k in ART) L.FACES[k] = { say: () => ({ main: art(k, 44) }) };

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
function shut() { if (!panel) return; panel.remove(); panel = null; btn?.setAttribute("aria-expanded", "false"); world.cover("moves", null); app.emit("view", {}); dress(); }
let who = null, log = null;
app.on("escape", () => { if (panel) { shut(); btn?.focus(); } });
function show(id) {
  who = id || null; if (!panel) { panel = document.body.appendChild(el("section.soc", { role: "dialog", "aria-label": "Moves and friends" })); panel.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.preventDefault(); shut(); btn?.focus(); } if (e.target.tagName === "INPUT" || /^Arrow|^ $|^Enter$/.test(e.key)) e.stopPropagation(); }); }
  btn?.setAttribute("aria-expanded", "true"); draw();
}
function draw() {
  const n = L.friends().length; log = null; if (!n) tab = null;
  const body = !n ? el("div", moves()) : Tabs([{ id: "moves", title: t("Moves", "Gestos"), draw: (p) => p.append(moves()) }, { id: "say", title: t("Say", "Decir"), draw: (p) => p.append(say()) }, { id: "friends", title: t("Together", "Juntos"), draw: (p) => p.append(friends()) }], { on: tab || "moves", onOpen: (x) => { tab = x; fit(); } });
  panel.replaceChildren(el("header.soc-h", el("h2.title", words(n ? t(`${n === 1 ? L.friends()[0].name + " is" : n + " friends are"} here`, n === 1 ? `${L.friends()[0].name} está aquí` : `Hay ${n} amistades aquí`) : t("Moves", "Gestos"))), IconButton("close", "Close", () => { shut(); btn?.focus(); }, { kind: "bare" })), body); fit();
}
const fit = () => requestAnimationFrame(() => { if (panel) world.cover("moves", { her: true, bottom: innerHeight - panel.getBoundingClientRect().top, top: Math.max(0, ...[...document.querySelectorAll(".hud-top > *, .hud-next")].map((x) => x.getBoundingClientRect().bottom)) }); }); // she stands in the free part, close enough to see her move
/* She turns round to us first. */
const toUs = () => { const p = world.actor("player"), a = world.engine?.rig.heading || 0; if (p && !p.moving) p.face([p.at[0] + Math.sin(a) * 4, p.at[1] + Math.cos(a) * 4]); };
function moves() {
  return el("div", el("div.soc-g", M.MOVES.map(([id, en, es]) => el("button.press.soc-m", { type: "button", onclick: () => { toUs(); M.play(id); } }, words(t(en, es))))),
    el("div.soc-x", Button(t("Take a photo", "Tomar una foto"), () => { shut(); import("./photo.js").then((m) => m.photo()); }, { icon: "camera", id: "photo" }), T.night() ? Button(t("Fireworks", "Fuegos artificiales"), () => T.launch(), { kind: "soft", icon: "star" }) : ""));
}
function say() {
  const inp = el("input", { type: "text", maxlength: "280", autocomplete: "off", enterkeyhint: "send", "aria-label": "Say something", placeholder: "Say something" });
  log = el("ol.soc-log", { "aria-live": "polite" }); setTimeout(chat);
  return el("div.soc-say", el("div.soc-f", Object.keys(ART).map((k) => el("button.press.soc-face", { type: "button", "aria-label": NAMES[k][0], onclick: () => L.speak({ face: k }) }, art(k, 36)))),
    el("div.soc-p", L.PHRASES.map((p, i) => el("button.press.soc-m", { type: "button", onclick: () => L.speak({ phrase: i }) }, words(t(...p))))), log,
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
  const b = (w, icon) => el("button.press.soc-m", { type: "button", disabled: T.doing() && w !== T.doing(), onclick: () => { shut(); T.ask(who, w); } }, words(t(T.ASKS[w][2], T.ASKS[w][3])));
  return el("div", all.length > 1 && Pick(all.map((x) => ({ id: x.id, title: x.name })), who, (id) => { who = id; draw(); }, { label: "Friend" }),
    el("div.soc-g", b("hi5"), b("hug"), b("hands"), b("sit"), b("ball"), b("disc"), T.night() ? b("fw") : ""),
    el("div.soc-x", Button(t(`Go with ${f.name}`, `Ir con ${f.name}`), () => { shut(); world.follow(f.actor.id); }, { kind: "soft", icon: "walk" }), Button(t("Photo of everybody", "Foto de todos"), () => { shut(); T.askAll(); import("./photo.js").then((m) => m.photo()); }, { icon: "camera" })));
}
