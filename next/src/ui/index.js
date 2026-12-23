/* The interface kit. How to use it: README.md here. See it: next/test/gallery.html.
   Every component returns a real DOM element. Text is a string, or what app.t(en, es) gives ({ main, help }): help becomes the small
   second line. Nothing here knows about the game's state. */
import { Icon, iconSvg, carrotSvg, addIcons, iconNames } from "./icons.js";
import { layer, closeAll, LONGEST } from "../core/layers.js";
export { Icon, iconSvg, carrotSvg, addIcons, iconNames };

export const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const isText = (x) => !!x && typeof x === "object" && "main" in x;
const plain = (x) => (isText(x) ? x.main : x);
const icon = (i) => (i instanceof Node ? i : i ? Icon(i) : null);

/* el("div.row#x", { onclick, "aria-label": "...", style: { "--v": 1 }, html: "<b>..</b>" }, child, "text", [more])   null and false are skipped */
export function el(sel, attrs, ...kids) {
  if (attrs !== null && attrs !== undefined && (attrs instanceof Node || typeof attrs !== "object" || Array.isArray(attrs) || isText(attrs))) { kids.unshift(attrs); attrs = null; }
  const [, tag, rest] = /^([\w-]*)(.*)$/.exec(sel), n = document.createElement(tag || "div");
  for (const [, k, v] of rest.matchAll(/([.#])([\w-]+)/g)) if (k === "#") n.id = v; else n.classList.add(v);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === "html") n.innerHTML = v;
    else if (k === "class") n.classList.add(...String(v).split(/\s+/).filter(Boolean));
    else if (k === "style" && typeof v === "object") for (const s in v) n.style.setProperty(s, v[s]);
    else if (k.startsWith("on") && typeof v === "function") n.addEventListener(k.slice(2), v);
    else if ((k in n && typeof v !== "string") || k === "value") n[k] = v;
    else n.setAttribute(k, v === true ? "" : v);
  }
  return add(n, ...kids);
}
/* Put children (nodes, strings, arrays, { main, help }) into a node. */
export function add(n, ...kids) {
  for (const k of kids.flat(9)) if (k != null && k !== false && k !== "") n.append(k instanceof Node ? k : isText(k) ? words(k) : String(k));
  return n;
}
/* A text with its small help line under it. */
export function words(x) {
  const f = document.createDocumentFragment();
  if (x == null) return f;
  if (!isText(x)) { f.append(x instanceof Node ? x : String(x)); return f; }
  f.append(el("span", String(x.main)));
  if (x.help) f.append(el("span.help", { lang: "es" }, x.help));
  return f;
}

/* ---------- pressing ---------- */
/* Button(t("Play", "Jugar"), () => ..., { kind, icon, end, wide, small, id, disabled })
   kind: "main" (the one main action of a screen), "soft" (everything else), "pop", "good", "danger", "quiet" (plain underlined text).
   end: something at the right edge, such as Reward(40). A promise from the tap shows the button working until it ends. */
export function Button(text, onTap, { kind = "main", icon: ic, end, wide, small, class: c = "", ...rest } = {}) {
  const b = el("button.press.btn", { type: "button", class: `${kind} ${wide ? "wide" : ""} ${small ? "small" : ""} ${c}`, ...rest }, icon(ic), text != null && el("span.tx", words(text)), end && el("span.end", end));
  if (onTap) b.addEventListener("click", async (e) => {
    const r = onTap(e);
    if (r && typeof r.then === "function") { b.classList.add("busy"); try { await r; } finally { b.classList.remove("busy"); } }
  });
  return b;
}
/* IconButton("close", "Leave", fn, { kind: "soft" | "bare" | "night", count })   the label is read aloud and is the tooltip */
export const IconButton = (ic, label, onTap, { kind = "soft", count, class: c = "", ...rest } = {}) =>
  el("button.press.icon-btn", { type: "button", class: `${kind} ${c}`, "aria-label": plain(label), title: plain(label), onclick: onTap, ...rest }, icon(ic), count ? el("span.dot", String(count)) : null);

/* An answer to tap. Choice(text, (c) => ..., { n: 1, pic })   n shows its number key on a laptop.   c.mark("right" | "wrong" | "off" | "") */
export function Choice(text, onTap, { n, pic, class: c = "", ...rest } = {}) {
  const b = el("button.press.choice", { type: "button", class: `${pic ? "pic" : ""} ${c}`, ...rest }, n != null && el("span.key", String(n)), pic && el("img", { src: pic, alt: "" }), text != null && el("span.t", words(text)), el("span.mark"));
  if (onTap) b.addEventListener("click", () => onTap(b));
  b.mark = (how) => {
    b.classList.remove("right", "wrong", "off");
    if (how) b.classList.add(how);
    b.querySelector(".mark").replaceChildren(...(how === "right" ? [Icon("check")] : how === "wrong" ? [Icon("close")] : []));
    return b;
  };
  return b;
}
/* A word tile, to build a sentence with. */
export const Word = (text, onTap, rest = {}) => el("button.press.word", { type: "button", onclick: onTap, ...rest }, text);

/* ---------- small parts ---------- */
/* Chip("24 words", { icon, tone: "pop" | "good" | "bad", hue: 1..6 })   a flat label.   With { onTap, on } it is a filter you can press. */
export const Chip = (text, { icon: ic, tone = "", hue, on, onTap, ...rest } = {}) =>
  onTap ? el("button.chip.press", { type: "button", class: tone, "aria-pressed": String(!!on), onclick: onTap, ...rest }, icon(ic), words(text))
    : el("span.chip", { class: tone, "data-hue": hue, ...rest }, icon(ic), words(text));
/* +40 with a carrot. */
export const Reward = (n, { plus = true } = {}) => el("span.reward", { role: "img", "aria-label": `${n} carrots` }, el("span", { html: carrotSvg() }), `${plus ? "+" : ""}${n}`);
/* Card({ hue, tone }?, ...kids)   a flat tinted area for things that belong together. Most things need none: they sit on the paper. */
export function Card(...kids) {
  const o = kids[0] && typeof kids[0] === "object" && !(kids[0] instanceof Node) && !Array.isArray(kids[0]) && !isText(kids[0]) ? kids.shift() : {}, { hue, tone = "", class: c = "", ...rest } = o;
  return el("div.card", { class: `${tone} ${c}`, "data-hue": hue, ...rest }, ...kids);
}
/* The square at the start of a row: an icon, a picture or a short text such as "A2". */
export const Badge = ({ icon: ic, pic, text, hue }) => el("span.badge", { "data-hue": hue, "aria-hidden": "true" }, pic ? el("img", { src: pic, alt: "", loading: "lazy" }) : text ? el("b", text) : icon(ic));

/* Meter(3, 10, "Lesson") ; meter.set(4)      a bar
   Steps(3, 10, [1]) ; steps.set(4, [1, 2])   one piece per question; the list says which were missed */
export function Meter(n, of, label, { tone } = {}) {
  const m = el("div.meter", { role: "progressbar", "aria-label": plain(label) || "Progress", "aria-valuemin": "0", "aria-valuemax": String(of), style: tone ? { "--fill": `var(--${tone})` } : null }, el("i"));
  m.set = (v) => { m.setAttribute("aria-valuenow", v); m.style.setProperty("--v", of ? Math.max(0, Math.min(1, v / of)) : 0); return m; };
  return m.set(n);
}
export function Steps(n, of, missed = [], label = "Progress") {
  const m = el("div.meter.steps", { role: "progressbar", "aria-label": label, "aria-valuemin": "0", "aria-valuemax": String(of) }, Array.from({ length: of }, () => el("b")));
  m.set = (v, miss = []) => { [...m.children].forEach((b, i) => { b.className = miss.includes(i) ? "miss" : i < v ? "on" : i === v ? "now" : ""; }); m.setAttribute("aria-valuenow", v); return m; };
  return m.set(n, missed);
}
/* Ring(.66, "2/3", { size }) */
export const Ring = (value, text = "", { size, label } = {}) =>
  el("span.ring.num", { role: "img", "aria-label": label || text || `${Math.round(value * 100)}%`, style: { "--v": Math.max(0, Math.min(1, value || 0)), ...(size ? { "--size": size + "px" } : {}) } }, text);

/* Pick([{ id: "easy", title: "Easy", sub: "they stay" }, ...], "easy", (id) => ...)   one of two to four; arrow keys move it */
export function Pick(items, value, onPick, { label } = {}) {
  const t = el("div.pick", { role: "group", "aria-label": plain(label) });
  t.set = (v) => { [...t.children].forEach((b, i) => b.setAttribute("aria-pressed", String(items[i].id === v))); t.value = v; return t; };
  t.append(...items.map((x) => el("button", { type: "button", onclick: () => { if (t.value !== x.id) { t.set(x.id); onPick?.(x.id); } } }, words(x.title), x.sub && el("small", words(x.sub)))));
  t.addEventListener("keydown", (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
    const all = [...t.children], n = all[(all.indexOf(document.activeElement) + d + all.length) % all.length];
    n.focus(); n.click(); e.preventDefault();
  });
  return t.set(value);
}
/* Tabs([{ id, title, draw(panel) }], { on, onOpen })   a Pick with a panel under it */
export function Tabs(tabs, { on, onOpen } = {}) {
  const panel = el("div.tab-panel"), show = (id) => { panel.replaceChildren(); tabs.find((x) => x.id === id).draw(panel); onOpen?.(id); };
  const bar = Pick(tabs, on || tabs[0].id, show), box = el("div.tabs", bar, panel);
  box.open = (id) => { bar.set(id); show(id); };
  show(bar.value);
  return box;
}

/* Row({ icon | pic | text, hue, title, sub, end, onTap })   one line of a list.   List([rows]) */
export const Row = ({ icon: ic, pic, text, hue, title, sub, end, onTap, ...rest }) =>
  el(onTap ? "button.row" : "div.row", { onclick: onTap, ...(onTap ? { type: "button" } : {}), ...rest }, (ic || pic || text) && Badge({ icon: ic, pic, text, hue }),
    el("span.t", plain(title), (sub || title?.help) && el("small", sub ? words(sub) : title.help)), end && el("span.end", end), onTap && !end && el("span.go", Icon("next")));
export const List = (rows, rest = {}) => el("div.rows", rest, rows.filter(Boolean).map((r) => (r instanceof Node ? r : Row(r))));

/* ---------- forms ---------- */
let ids = 0;
/* Field(t("Name", "Nombre"), { value, onChange, type, area, options: [["value", "Text"]], hint, placeholder })   field.input is the control */
export function Field(label, { value = "", onChange, options, area, hint, type = "text", ...rest } = {}) {
  const id = rest.id || "f" + ++ids;
  const input = options ? el("select.input", { ...rest, id }, options.map(([v, name]) => el("option", { value: String(v), selected: String(v) === String(value) }, String(plain(name)))))
    : el(area ? "textarea.input" : "input.input", { ...(area ? {} : { type }), ...rest, id, value });
  if (onChange) input.addEventListener("change", () => onChange(input.value, input));
  let body = input;
  if (type === "password") {
    const eye = IconButton("eye", "Show the password", () => { const show = input.type === "password"; input.type = show ? "text" : "password"; eye.replaceChildren(Icon(show ? "hidden" : "eye")); }, { kind: "bare" });
    body = el("div.input-wrap", input, eye);
  } else if (type === "search") body = el("div.input-wrap.search", Icon("search"), input);
  const f = el("div.field", label && el("label.lead", { for: id }, words(label)), body, hint && el("p.small.dim", words(hint)));
  f.input = input;
  return f;
}
/* Toggle(t("Sounds", "Sonidos"), on, (on) => ..., { sub, icon, hue }) */
export function Toggle(label, on, onChange, { sub, icon: ic, hue, ...rest } = {}) {
  const i = el("input", { type: "checkbox", role: "switch", checked: !!on, "aria-label": plain(label), onchange: () => onChange?.(i.checked), ...rest });
  return Row({ icon: ic, hue, title: label, sub, end: el("span.toggle", i, el("i")) });
}
/* Slider(t("Music", "Música"), 0.45, (v) => ..., { onDone })   from 0 to 1, in steps of 5% */
export function Slider(label, value, onInput, { onDone, ...rest } = {}) {
  const i = el("input", { type: "range", min: 0, max: 100, step: 5, value: Math.round(value * 100), "aria-label": plain(label), oninput: () => { show(); onInput?.(i.value / 100); }, onchange: () => onDone?.(i.value / 100), ...rest }), show = () => { i.style.setProperty("--v", i.value / 100); i.setAttribute("aria-valuetext", i.value + "%"); };
  show(); return el("label.slider", el("span.lead", words(label)), i);
}

/* ---------- surfaces ---------- */
export const Eave = () => el("span.eave", { "aria-hidden": "true" });
/* Panel({ foot, class }?, ...kids)   paper laid over the island, hanging from its eave. foot stays in sight under the scrolling panel.body. */
export function Panel(o, ...kids) {
  if (!o || o instanceof Node || Array.isArray(o) || typeof o !== "object" || isText(o)) { kids.unshift(o); o = {}; }
  const { foot, class: c = "", ...rest } = o, body = el("div.panel-in", ...kids), p = el("section.panel", { class: c, ...rest }, Eave(), body, foot && el("div.panel-foot", foot));
  p.body = body;
  return p;
}
/* Page({ title, sub, back, end, foot, wide }?, ...kids)   the frame of an ordinary screen (shop, bag, settings): root.append(Page({ title: "Bag", back: app.back }, ...)).
   On a phone it fills the screen under a strip of island; on a laptop it stands beside the dock, `wide` across, otherwise as a column. */
export function Page({ title, sub, back, end, foot, wide, class: c = "" } = {}, ...kids) {
  const p = Panel({ foot, class: `page ${wide ? "wide" : ""} ${c}` }, (title || back) && el("header.page-head", back && IconButton("back", "Back", () => back(), { kind: "bare" }), el("div.t", title && el("h1.display", words(title)), sub && el("p.dim", words(sub))), end), ...kids);
  return p;
}
/* Stage({ top, foot, class }?, ...kids)   the full screen a lesson or a board plays on. stage.top, stage.body, stage.foot.
   stage.say("good" | "bad" | "", ...nodes) fills the foot and colours it. StageTop(onClose, meter, end) is the usual top. */
export function Stage(o, ...kids) {
  if (!o || o instanceof Node || Array.isArray(o) || typeof o !== "object" || isText(o)) { kids.unshift(o); o = {}; }
  const s = el("div.stage", { class: o.class || "" }, el("div.stage-top", o.top), el("div.stage-body", ...kids), el("div.stage-foot", { "aria-live": "polite" }, o.foot));
  [s.top, s.body, s.foot] = s.children;
  s.say = (tone, ...x) => { s.foot.className = "stage-foot " + (tone || ""); s.foot.replaceChildren(); add(s.foot, ...x); return s; };
  return s;
}
export const StageTop = (onClose, meter, end) => [IconButton("close", "Leave", () => onClose(), { kind: "bare" }), meter, end];

/* Shows a <dialog> of your own over everything. Every dialog opens here: that is how Back closes it, and how it goes when its page goes. */
export function showOver(d) {
  const shut = d.close.bind(d), gone = layer(() => d.close());
  d.close = (v) => { gone(); if (!d.open) return; d.value = v; shut(); };
  d.addEventListener("close", gone);
  document.body.append(d); d.showModal(); return d;
}
function over(kind, inner) {
  const d = el("dialog.over", { class: kind }, inner);
  d.done = new Promise((r) => d.addEventListener("close", () => { d.remove(); r(d.value); }));
  d.addEventListener("pointerdown", (e) => { if (e.target === d) d.close(); });
  d.addEventListener("keydown", (e) => { if (e.key !== "Escape") e.stopPropagation(); }); // keys typed here never reach the world
  inner.tabIndex = -1; inner.setAttribute("autofocus", ""); // the sheet itself takes the focus, not its close button
  return showOver(d);
}
/* Sheet(content, { title, sub, foot, width })   over the screen: rises from the bottom on a phone, stands in the middle on a laptop.
   Dialog(content, { title })   small, in the middle.   Both: .close(value), and .done is a promise of that value. */
export function Sheet(content, { title, sub, foot, width, middle } = {}) {
  if (middle) return Dialog(content, { title });
  const p = Panel({ foot }, title && el("header.head", el("h2.display", words(title)), sub && el("p.dim", words(sub))), content);
  if (width) p.style.setProperty("--w", width + "px");
  p.append(IconButton("close", "Close", () => d.close(), { kind: "bare", class: "shut" }));
  const d = over("sheet", p);
  d.body = p.body;
  return d;
}
export const Dialog = (content, { title } = {}) => over("ask", el("div.panel", title && el("h2.display", words(title)), content));
/* await Scene(node, { ms: 10000, label })   a full-screen moment that plays to its end: what was open closes, Back, Escape, keys and taps wait, and
   everything under it stands still. It ends by itself after ms (never more than 15 s, and also when its page goes), or with scene.end().
   Only for what must be seen; there is one at a time. It has no words of its own and no way out, so keep it short. */
let scene = null;
export function Scene(node, { ms = 10000, label } = {}) {
  scene?.end(); closeAll();
  const box = el("section.scene-over", { role: "dialog", "aria-modal": "true", "aria-label": plain(label), tabindex: "-1" }, node), had = document.activeElement, still = [...document.body.children].filter((x) => !x.inert && !/^(SCRIPT|STYLE|LINK)$/.test(x.tagName));
  const keys = (e) => { if (e.ctrlKey || e.metaKey || e.altKey || /^F\d/.test(e.key)) return; e.preventDefault(); e.stopImmediatePropagation(); }, KEYS = ["keydown", "keyup", "keypress"];
  let done; const me = new Promise((r) => { done = r; });
  me.ms = Math.max(0, Math.min(+ms || 0, LONGEST));
  me.end = () => { if (scene !== me) return; scene = null; gone(); clearTimeout(clock); KEYS.forEach((k) => removeEventListener(k, keys, true)); still.forEach((x) => { x.inert = false; }); document.body.classList.remove("scene-on"); box.remove(); had?.isConnected && had.focus({ preventScroll: true }); done(); };
  scene = me; still.forEach((x) => { x.inert = true; }); document.body.append(box); document.body.classList.add("scene-on"); KEYS.forEach((k) => addEventListener(k, keys, true));
  const gone = layer(me.end, { hold: me.ms }), clock = setTimeout(me.end, me.ms); box.focus({ preventScroll: true });
  return me;
}
/* if (await ask("Leave this lesson?", { yes: "Leave", no: "Stay", text, danger })) ...    no: null only tells */
export function ask(title, { yes = "Yes", no = "No", text, danger } = {}) {
  const y = Button(yes, () => d.close(true), { wide: true, kind: danger ? "danger" : "main" });
  const d = Dialog([text && el("p", words(text)), el("div.acts", y, no && Button(no, () => d.close(false), { wide: true, kind: "quiet" }))], { title });
  y.focus({ focusVisible: false });
  return d.done.then(Boolean);
}
/* A short note that leaves by itself: Toast(text, { icon }). Outside ui/ use app.toast(text). There is only ever one.
     an answer to something she did       comes at once, in the place of what stood there
     news: true (a trophy, a letter)     waits its turn: until no round, talk or sheet is open and nothing else is being said. It leaves with
                                         the page it came on; when she had no time to read it, it comes back on the next */
let said = null, clock = 0; const news = [];
const taken = () => said || document.hidden || document.body.matches(".full, .talking, .busy, .scene-on") || document.querySelector("dialog[open]");
export function Toast(text, { icon: ic, ms = 3200, news: isNews = false } = {}) {
  if (isNews) { news.push({ text, ic, ms }); return void hear(); }
  if (said?.x && Date.now() - said.at < 1500) news.unshift(said.x);
  quit(); return tell(text, ic, ms);
}
function tell(text, ic, ms, x) {
  const box = document.querySelector(".toasts") || document.body.appendChild(el("div.toasts", { role: "status" })), n = el("div.toast", icon(ic), el("span", words(text)));
  box.append(n); const me = said = { n, x, at: Date.now() }; setTimeout(() => said === me && quit(), ms); return n;
}
function quit() { const n = said?.n; said = null; if (!n) return; n.classList.add("gone"); setTimeout(() => n.remove(), 260); hear(); }
function hear() { if (!clock && news.length) clock = setInterval(() => { if (taken()) return; const x = news.shift(); if (!news.length) { clearInterval(clock); clock = 0; } if (x) tell(x.text, x.ic, x.ms, x); }, 450); }
/* Another page: news doesn't linger over it. */
export function turned() { if (!said?.x) return; if (Date.now() - said.at < 1500) news.unshift(said.x); quit(); }

/* ---------- in the world ---------- */
/* The one action button: ActionButton(t("Open the shop", "Abrir la tienda"), run, { icon, key: "E" }). The world engine places, shows and hides it. */
export const ActionButton = (text, run, { icon: ic, key = "E" } = {}) => el("button.press.btn.main.act", { type: "button", onclick: run }, icon(ic), el("span.tx", words(text)), el("kbd", key));
/* What a villager says, along the bottom: Talk({ who, text, picks: [[text, fn]], onNext }). Without picks a tap goes on. */
export const Talk = ({ who, text, picks, onNext }) => el("div.talk", { onclick: picks ? null : onNext }, who && el("span.who", who), el("p", words(text)),
  picks ? el("div.picks", picks.map(([l, f], i) => Button(l, f, { small: true, kind: i ? "soft" : "pop" }))) : el("span.more", Icon("next")));
/* The dark label over the world: Pill("carrot", 420, { sub, onTap }) */
export const Pill = (ic, text, { sub, onTap, ...rest } = {}) => el(onTap ? "button.pill" : "span.pill", { onclick: onTap, ...(onTap ? { type: "button" } : {}), ...rest },
  ic === "carrot" ? el("span", { html: carrotSvg() }) : icon(ic), el("span.num", words(text)), sub && el("small", words(sub)));
