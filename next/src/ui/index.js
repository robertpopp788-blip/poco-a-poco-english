/* The shared components (area 2 owns this folder; names and arguments are the contract, looks are area 2's).
   Everything returns a DOM element. `text` can be a string or what t(en, es) gives: { main, help }. */
import { esc } from "../core/i18n.js";

/* el("div.card#x", { onclick, "aria-label": ..., html: "<b>..</b>" }, child, "text", [more]) */
export function el(sel, attrs, ...kids) {
  if (attrs && (attrs.nodeType || typeof attrs !== "object" || Array.isArray(attrs))) { kids.unshift(attrs); attrs = null; }
  const [, tag, rest] = /^([\w-]*)(.*)$/.exec(sel), n = document.createElement(tag || "div");
  for (const [, k, v] of rest.matchAll(/([.#])([\w-]+)/g)) if (k === "#") n.id = v; else n.classList.add(v);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === "html") n.innerHTML = v; else if (k === "class") n.className += " " + v; else if (k === "style" && typeof v === "object") for (const s in v) n.style.setProperty(s, v[s]);
    else if (k.startsWith("on") && typeof v === "function") n.addEventListener(k.slice(2), v); else if (k in n && typeof v !== "string") n[k] = v; else n.setAttribute(k, v === true ? "" : v);
  }
  n.append(...kids.flat(9).filter((x) => x != null && x !== false).map((x) => (x.nodeType ? x : x.main != null ? words(x) : String(x))));
  return n;
}
/* A text with its small help line under it. */
export function words(x) { const f = document.createDocumentFragment(); if (x == null) return f; if (x.main == null) { f.append(String(x)); return f; } f.append(el("span", x.main)); if (x.help) f.append(el("span.help", { lang: "es" }, x.help)); return f; }

const ICONS = { back: '<path d="M15 5l-7 7 7 7"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>', check: '<path d="M5 12.5l4.5 4.500L19 7.500"/>', play: '<path d="M8 5l11 7-11 7z"/>', learn: '<path d="M4 19V6a2 2 0 0 1 2-2h13v13H6a2 2 0 0 0-2 2zm0 0a2 2 0 0 0 2 2h13"/>', me: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>' };
export const addIcons = (o) => Object.assign(ICONS, o);
export const Icon = (name) => { const s = el("span", { html: `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.play}</svg>` }); return s.firstChild; };

/* Button(t("Play", "Jugar"), () => ..., { kind: "main" | "soft", icon, wide, id, disabled }) */
export const Button = (text, onTap, { kind = "main", icon, wide, ...rest } = {}) => el("button.btn", { type: "button", class: kind + (wide ? " wide" : ""), onclick: onTap, ...rest }, icon && Icon(icon), words(text));
export const Card = (...kids) => el("div.card", ...kids);
export const Chip = (text, { icon } = {}) => el("span.chip", icon && Icon(icon), words(text));
/* Meter(3, 10) ; meter.set(4) */
export function Meter(n, of, label) { const m = el("div.meter", { role: "progressbar", "aria-label": label || "Progress", "aria-valuemin": "0", "aria-valuemax": String(of) }, el("i")); m.set = (v) => { m.setAttribute("aria-valuenow", v); m.firstChild.style.width = (of ? Math.min(100, (v / of) * 100) : 0) + "%"; }; m.set(n); return m; }
/* List([{ icon, title, sub, end, onTap }]) */
export const List = (rows) => el("ul.list", rows.map((r) => el("li", el(r.onTap ? "button.row" : "div.row", r.onTap && { type: "button", onclick: r.onTap }, r.icon && Icon(r.icon), el("span.grow", el("b", words(r.title)), r.sub && el("div.help", words(r.sub))), r.end))));
/* Tabs([{ id, title, draw(panel) }], { on }) */
export function Tabs(tabs, { on } = {}) {
  const bar = el("div.row", { role: "tablist" }), panel = el("div", { role: "tabpanel" }), box = el("div.tabs", bar, panel);
  box.open = (id) => { [...bar.children].forEach((b) => b.setAttribute("aria-selected", String(b.dataset.id === id))); panel.replaceChildren(); tabs.find((x) => x.id === id).draw(panel); };
  bar.append(...tabs.map((x) => el("button.btn.soft", { type: "button", role: "tab", "data-id": x.id, onclick: () => box.open(x.id) }, words(x.title))));
  box.open(on || tabs[0].id); return box;
}
/* Sheet(content, { title }) slides up from the bottom, Dialog() sits in the middle. Both: .close(value), and .done = a promise of that value. */
export function Sheet(content, { title, middle } = {}) {
  const d = el("dialog.sheet", { class: middle ? "middle" : "" }, title && el("h2", words(title)), content);
  d.done = new Promise((r) => d.addEventListener("close", () => { d.remove(); r(d.value); }));
  const shut = d.close.bind(d); d.close = (v) => { d.value = v; shut(); };
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  document.body.append(d); d.showModal(); return d;
}
export const Dialog = (content, o) => Sheet(content, { ...o, middle: true });
/* await ask("Leave this lesson?", { yes: "Leave", no: "Stay" }) -> true | false */
export function ask(text, { yes = "Yes", no = "No" } = {}) { const d = Dialog(el("div.row", Button(no, () => d.close(false), { kind: "soft" }), Button(yes, () => d.close(true))), { title: text }); return d.done.then(Boolean); }
/* Toast(text) */
let timer = 0;
export function Toast(text) { const x = document.getElementById("toast"); x.replaceChildren(words(text)); x.classList.add("on"); clearTimeout(timer); timer = setTimeout(() => x.classList.remove("on"), 2600); }
/* The big, calm middle of a question or a scene: Stage({ top, foot }, ...content) */
export const Stage = ({ top, foot } = {}, ...kids) => el("div.stage", top && el("div", top), el("div.card", ...kids), foot && el("div", foot));
export { esc };
