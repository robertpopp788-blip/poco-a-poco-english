/* Me: who I am, which island, my friends, and every setting. One list and one pane: a phone shows one of them, a laptop both.
     go("me")   go("me", { tab: "sound" })   and by their own names: settings, account, password, friends, chat { id, name }, overseer */
import app from "../core/app.js";
import { SIDES } from "../core/state.js";
import { el, add, Badge, Icon, IconButton, Page, words } from "../ui/index.js";
import { Figure } from "../ui/figures.js";
import { Scene } from "../ui/scene.js";
import { dot } from "./more.js";
import { wide } from "./shell.js";
import "./me.css";

const t = app.t, days = (n) => `${n} ${n === 1 ? "day" : "days"}`;
const set = () => import("./settings.js");
/* What the account line says. */
export function cloudLine() {
  const c = app.cloud || {}, u = c.user?.();
  if (!u) return t("Keep your progress on every phone", "Guarda tu progreso en cualquier teléfono");
  const l = { preview: ["Signed in, saved on this device only", "Con tu cuenta, guardado solo en este dispositivo"], saved: ["Saved to your account", "Guardado en tu cuenta"], busy: ["Checking your account", "Revisando tu cuenta"], waiting: ["Not sent yet, waiting for a connection", "Falta enviarlo, esperando conexión"], choose: ["Two copies: pick one", "Dos copias: elige una"] }[c.status] || ["Signed in", "Con tu cuenta"];
  return t(...l);
}
const TABS = [
  { id: "you", icon: "me", hue: 2, title: ["Name and character", "Nombre y personaje"], load: set },
  { id: "friends", icon: "friends", hue: 4, title: ["Friends and messages", "Amistades y mensajes"], load: () => import("./people.js"), count: () => dot("me") },
  { id: "account", icon: "cloud", hue: 3, title: ["Account", "Cuenta"], sub: cloudLine, load: () => import("./account.js") },
  { id: "learning", icon: "level", hue: 1, title: ["Learning", "Aprendizaje"], load: set },
  { id: "sound", icon: "sound", hue: 5, title: ["Sound and voice", "Sonido y voz"], load: set },
  { id: "reminders", icon: "bell", hue: 6, title: ["Reminders", "Recordatorios"], load: set },
  { id: "more", icon: "settings", hue: 4, title: ["Backup and more", "Copia y más"], load: set },
  { id: "overseer", icon: "eye", hue: 1, title: ["Every account", ""], load: () => import("./overseer.js"), when: () => app.cloud?.admin }
];
const OWN = { settings: "learning", account: "account", friends: "friends", overseer: "overseer" };
const copies = () => import("./copies.js");
const HIDDEN = { copies: { id: "list", in: "more", title: ["Your other progress", "Tu otro progreso"], load: copies }, which: { id: "which", in: "account", title: ["Two copies of your progress", "Dos copias de tu progreso"], load: copies }, full: { id: "full", in: "more", title: ["No room left", "Ya no hay espacio"], load: copies }, reports: { id: "reports", in: "account", title: ["Your reports", "Tus avisos"], load: () => import("./account.js") },  chat: { id: "chat", in: "friends", title: ["Messages", "Mensajes"], load: () => import("./people.js") }, password: { id: "password", in: "account", title: ["New password", "Contraseña nueva"], load: () => import("./account.js") } };

export default async function (root, params, ctx) {
  const asked = params.tab || OWN[ctx.name] || (HIDDEN[ctx.name] ? ctx.name : null);
  const hidden = HIDDEN[asked], id = hidden ? hidden.in : asked || (wide.matches ? "you" : null), tab = hidden || TABS.find((x) => x.id === id);
  if (!app.S || app.isNew) return alone(root, hidden || TABS.find((x) => x.id === "account"), params, ctx); // signing in before the first lesson

  const nav = el("div.me-nav"), pane = tab ? el("div.me-pane") : null, page = Page({ wide: true, class: `me ${asked ? "has-pane" : ""}` }, nav, pane);
  root.append(page);
  const drawNav = () => {
    if (!app.S) return; // signed out a moment ago: this screen is about to close
    const n = app.streak(), b = app.bestStreak(), all = Object.keys(app.days()).length;
    nav.replaceChildren(); add(nav, el("header.me-top", Figure(app.me), el("div", el("h1.display", app.S.settings.name || "Me"), el("p.dim", all ? [n && `${days(n)} in a row`, b > n && `best ${b}`, all > b && `${days(all)} played`].filter(Boolean).join(", ") : "Just started"))),
      el("div.me-isles", { role: "group", "aria-label": "Island" }, Object.keys(SIDES).map((k) => el("button.me-isle", { type: "button", id: "to-" + k, "data-side": k, "aria-pressed": String(k === app.side), "aria-label": SIDES[k], onclick: () => k !== app.side && app.setSide(k) }, Scene(k, { grow: 5, night: false }), el("b", { en: "English", geo: "Geography", es: "Spanish" }[k])))),
      app.PREVIEW && el("p.me-note.small", Icon("info"), el("span", "A preview, on a copy of your progress")),
      el("nav.rows", { "aria-label": "Me" }, app.hasScreen("progress") && el("button.row.me-row", { type: "button", id: "to-progress", onclick: () => app.go("progress") }, Badge({ icon: "growth", hue: 5 }), el("span.t", words(t("Your progress", "Tu progreso"))), el("span.go", Icon("next"))), TABS.filter((x) => !x.when || x.when()).map((x) => {
        const c = x.count?.(), here = x.id === id;
        return el("button.row.me-row", { type: "button", id: "tab-" + x.id, "aria-current": here ? "page" : null, onclick: () => app.go("me", { tab: x.id }, { replace: wide.matches }) }, Badge({ icon: x.icon, hue: x.hue }), el("span.t", x.sub ? x.title[0] : words(t(...x.title)), x.sub && el("small", words(x.sub()))), c ? el("span.chip.pop", String(c)) : el("span.go", Icon("next")));
      })));
  };
  drawNav();
  for (const e of ["cloud", "dots", "me"]) ctx.on(e, drawNav);
  if (tab) await fill(pane, tab, params, ctx, () => app.back());
}
/* The pane of a tab: its title, then whatever the tab draws. */
async function fill(pane, tab, params, ctx, back) {
  const body = el("div.me-body", el("p.dim", "One moment…"));
  pane.append(el("header.page-head", back && IconButton("back", "Back", back, { kind: "bare", class: "me-back" }), el("h2.display", words(t(...tab.title)))), body);
  try {
    const m = await tab.load(); if (ctx.signal.aborted) return;
    body.replaceChildren();
    await m[tab.id](body, { params, ctx, title: pane.querySelector("h2") });
  } catch (e) { console.error("me " + tab.id, e); body.replaceChildren(el("p", words(t("This couldn't open. Check the connection and try again.", "No se pudo abrir. Revisa la conexión e intenta otra vez.")))); }
}
async function alone(root, tab, params, ctx) {
  document.body.classList.add("full"); // no dock and no island to go to yet
  root.append(Scene(app.side || "en", { grow: 5 }));
  const page = Page({ class: "alone" }); root.append(page);
  await fill(page.body, tab, params, ctx, () => app.go("welcome", { step: "pick" }, { replace: true }));
}
