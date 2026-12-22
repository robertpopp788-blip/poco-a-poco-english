/* The interface kit. Every component returns a real DOM element; nothing here knows about the game's state.
   Text goes in as a string, or as { main, help } from t("Start", "Empezar"): help becomes the small second line. */
import { Icon, iconSvg, carrotSvg, iconNames } from "./icons.js";
export { Icon, iconSvg, carrotSvg, iconNames };

/** el("div.row#id", { onclick, ariaLabel, dataset: {}, style: { "--v": 1 } }, ...children). null and false children are skipped. */
export function el(tag, props, ...kids) {
  if (props == null || props instanceof Node || typeof props !== "object" || Array.isArray(props)) { kids.unshift(props); props = {}; }
  const [name, ...rest] = tag.split(/(?=[.#])/), named = /^[.#]/.test(tag) ? "" : name, n = document.createElement(named || "div");
  for (const r of named ? rest : [name, ...rest]) r[0] === "." ? n.classList.add(r.slice(1)) : (n.id = r.slice(1));
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === "class") n.classList.add(...String(v).split(/\s+/).filter(Boolean));
    else if (k === "style" && typeof v === "object") for (const s in v) n.style.setProperty(s, v[s]);
    else if (k === "dataset") Object.assign(n.dataset, v);
    else if (k === "html") n.innerHTML = v;
    else if (k.startsWith("on")) n.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k in n && !/^(aria|role|list|form|width|height)/.test(k)) n[k] = v;
    else n.setAttribute(k.replace(/^aria([A-Z])/, (m, c) => "aria-" + c.toLowerCase()), v === true ? "" : v);
  }
  return add(n, kids);
}
/** Put children (nodes, strings, arrays, { main, help }) into a node. */
export function add(n, ...kids) {
  for (const k of kids.flat(Infinity)) if (k != null && k !== false && k !== "") n.append(words(k));
  return n;
}
/** words(t(...)) -> the text, with the help line under it when there is one. */
export function words(x) {
  if (x instanceof Node) return x;
  if (!x || typeof x !== "object") return document.createTextNode(x ?? "");
  return x.help ? el("span", x.main, el("span.help", x.help)) : document.createTextNode(x.main ?? "");
}
const main = (x) => (x && typeof x === "object" && "main" in x ? x.main : x);
const icon = (i) => (i instanceof Node ? i : i ? Icon(i) : null);

/* ---------- pressing ---------- */
/** Button({ label, icon, kind, onClick }). kind: "main" (one per screen), "soft" (default), "pop", "good", "danger", "quiet" (plain text).
    When onClick returns a promise the button shows it is working until the promise ends. */
export function Button({ label, icon: ic, end, kind = "soft", small, wide, onClick, class: c = "", ...rest }) {
  const b = el("button.press.btn", { class: `${kind} ${small ? "small" : ""} ${wide ? "wide" : ""} ${c}`, type: "button", ...rest }, icon(ic), label != null && el("span", label), end && el("span.end", end));
  if (onClick) b.addEventListener("click", async (e) => {
    const r = onClick(e, b);
    if (r && typeof r.then === "function") { b.classList.add("busy"); try { await r; } finally { b.classList.remove("busy"); } }
  });
  return b;
}
/** A square button with only an icon. label is read aloud and shown as the tooltip. kind: "soft", "bare", "night". */
export const IconButton = ({ icon: ic, label, kind = "soft", count, onClick, class: c = "", ...rest }) =>
  el("button.press.icon-btn", { class: `${kind} ${c}`, type: "button", ariaLabel: main(label), title: main(label), onclick: onClick, ...rest }, icon(ic), count ? el("span.dot", String(count)) : null);

/** An answer. choice.mark("right" | "wrong" | "off") colours it after the beat. n shows its number key on a laptop. */
export function Choice({ label, n, pic, onClick, ...rest }) {
  const b = el("button.press.choice", { class: pic ? "pic" : "", type: "button", ...rest }, n && el("span.key", String(n)), pic && el("img", { src: pic, alt: "" }), label != null && el("span.t", label), el("span.mark"));
  if (onClick) b.addEventListener("click", () => onClick(b));
  b.mark = (how) => {
    b.classList.remove("right", "wrong", "off");
    if (how) b.classList.add(how);
    b.querySelector(".mark").replaceChildren(...(how === "right" ? [Icon("check")] : how === "wrong" ? [Icon("close")] : []));
    return b;
  };
  return b;
}
/** A word tile for building a sentence. */
export const Word = ({ label, onClick, ...rest }) => el("button.press.word", { type: "button", onclick: onClick, ...rest }, label);

/* ---------- small parts ---------- */
/** A flat label. With onClick it is a filter you can press; on = it is picked. tone: "pop", "good", "bad"; hue: 1-6. */
export const Chip = ({ label, icon: ic, tone = "", hue, on, onClick, ...rest }) =>
  onClick ? el("button.chip.press", { type: "button", class: tone, "aria-pressed": String(!!on), onclick: onClick, ...rest }, icon(ic), label)
    : el("span.chip", { class: tone, "data-hue": hue, ...rest }, icon(ic), label);
/** +40 with a carrot. */
export const Reward = (n, { plus = true } = {}) => el("span.reward", { role: "img", ariaLabel: `${n} carrots` }, el("span", { html: carrotSvg() }), `${plus ? "+" : ""}${n}`);
/** A flat tinted area for things that belong together. Most things need no card: they sit straight on the paper. */
export const Card = ({ hue, tone = "", class: c = "", ...rest } = {}, ...kids) => el("div.plate", { class: `${tone} ${c}`, "data-hue": hue, ...rest }, ...kids);
/** The square at the start of a row: an icon, a picture or a short text such as "A2". */
export const Badge = ({ icon: ic, pic, text, hue }) => el("span.badge", { "data-hue": hue, ariaHidden: "true" }, pic ? el("img", { src: pic, alt: "", loading: "lazy" }) : text ? el("b", text) : icon(ic));

/** Progress. Meter({ value: .4 }) is a bar; Meter({ steps: 5, at: 2, miss: [1] }) is one piece per question. m.set(value) or m.set(at, miss) moves it. */
export function Meter({ value = 0, steps, at = 0, miss = [], label = "Progress", tone } = {}) {
  if (steps) {
    const m = el("div.meter.steps", { role: "progressbar", ariaLabel: label, "aria-valuemin": 0, "aria-valuemax": steps }, Array.from({ length: steps }, () => el("b")));
    m.set = (n, missed = []) => {
      [...m.children].forEach((b, i) => { b.className = missed.includes(i) ? "miss" : i < n ? "on" : i === n ? "now" : ""; });
      m.setAttribute("aria-valuenow", n);
      return m;
    };
    return m.set(at, miss);
  }
  const m = el("div.meter", { role: "progressbar", ariaLabel: label, "aria-valuemin": 0, "aria-valuemax": 100, style: tone ? { "--fill": `var(--${tone})` } : {} }, el("i"));
  m.set = (v) => { v = Math.max(0, Math.min(1, +v || 0)); m.style.setProperty("--v", v); m.setAttribute("aria-valuenow", Math.round(v * 100)); return m; };
  return m.set(value);
}
export const Ring = ({ value = 0, text = "", size, label }) =>
  el("span.ring.num", { role: "img", ariaLabel: label || `${Math.round(value * 100)}%`, style: { "--v": Math.max(0, Math.min(1, value)), ...(size ? { "--size": size + "px" } : {}) } }, text);

/** Pick one of a few. Tabs({ items: [["easy", "Easy", "they stay"]], value, onChange }). Arrow keys move it. */
export function Tabs({ items, value, onChange, label }) {
  const t = el("div.tabs", { role: "group", ariaLabel: main(label) });
  t.set = (v) => { [...t.children].forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === String(v)))); t.value = v; return t; };
  for (const [v, name, sub] of items) add(t, el("button", { type: "button", dataset: { v }, onclick: () => { if (String(t.value) !== String(v)) { t.set(v); onChange?.(v); } } }, name, sub && el("small", sub)));
  t.addEventListener("keydown", (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
    const all = [...t.children], n = all[(all.indexOf(document.activeElement) + d + all.length) % all.length];
    n.focus(); n.click(); e.preventDefault();
  });
  return t.set(value);
}

/** Row({ icon | pic | text, hue, title, sub, end, onClick }): one line of a list. */
export const Row = ({ icon: ic, pic, text, hue, title, sub, end, onClick, ...rest }) =>
  el(onClick ? "button.row" : "div.row", { onclick: onClick, ...(onClick ? { type: "button" } : {}), ...rest }, (ic || pic || text) && Badge({ icon: ic, pic, text, hue }),
    el("span.t", main(title), (sub || title?.help) && el("small", sub || title.help)), end && el("span.end", end), onClick && !end && el("span.go", Icon("next")));
export const List = (rows, props = {}) => el("div.rows", props, rows);

/* ---------- forms ---------- */
let ids = 0;
/** Field({ label, value, onChange, type, area, options }). options makes it a list to pick from: [["value", "Text"]]. .input is the control. */
export function Field({ label, value = "", onChange, options, area, hint, type = "text", ...rest }) {
  const id = "f" + ++ids;
  const input = options ? el("select.input", { id, ...rest }, options.map(([v, name]) => el("option", { value: v, selected: String(v) === String(value) }, String(main(name)))))
    : el(area ? "textarea.input" : "input.input", { id, ...(area ? {} : { type }), ...rest, value });
  if (onChange) input.addEventListener("change", () => onChange(input.value, input));
  let body = input;
  if (type === "password") {
    const eye = IconButton({ icon: "eye", kind: "bare", label: "Show the password", onClick: () => { const show = input.type === "password"; input.type = show ? "text" : "password"; eye.replaceChildren(Icon(show ? "hidden" : "eye")); } });
    body = el("div.input-wrap", input, eye);
  } else if (type === "search") body = el("div.input-wrap.search", Icon("search"), input);
  const f = el("div.field", label && el("label.lead", { htmlFor: id }, label), body, hint && el("p.small.dim", { style: { "margin-top": "6px" } }, hint));
  f.input = input;
  return f;
}
/** An on/off switch with its own row of text. */
export function Toggle({ label, sub, icon: ic, hue, on, onChange }) {
  const i = el("input", { type: "checkbox", role: "switch", checked: !!on, ariaLabel: main(label), onchange: () => onChange?.(i.checked) });
  return Row({ icon: ic, hue, title: label, sub, end: el("span.toggle", i, el("i")) });
}

/* ---------- surfaces ---------- */
export const Eave = () => el("span.eave", { ariaHidden: "true" });
/** Paper over the island, hanging from its eave. foot stays in sight under the scrolling body (p.body). */
export function Panel({ foot, float, class: c = "", eave = true, ...rest } = {}, ...kids) {
  const body = el("div.panel-in", ...kids), p = el("section.panel", { class: `${float ? "float" : ""} ${c}`, ...rest }, eave && Eave(), body, foot && el("div.panel-foot", foot));
  p.body = body;
  return p;
}
/** The full screen a lesson or a board plays on. s.meter, s.body, s.foot, s.say("good" | "bad" | "", ...nodes) fills the foot. */
export function Stage({ onClose, steps, meter, chip, title, class: c = "" } = {}) {
  const m = meter || (steps ? Meter({ steps }) : title ? el("h1.title", { style: { flex: 1 } }, title) : Meter());
  const s = el("div.stage", { class: c }, el("div.stage-top", IconButton({ icon: "close", label: "Leave", kind: "bare", onClick: () => onClose?.() }), m, chip), el("div.stage-body"), el("div.stage-foot"));
  s.meter = m; s.body = s.children[1]; s.foot = s.children[2];
  s.say = (tone, ...kids) => { s.foot.className = "stage-foot " + (tone || ""); s.foot.replaceChildren(); add(s.foot, ...kids); return s; };
  return s;
}

function over(kind, inner, { onClose, solid } = {}) {
  const d = el("dialog.over", { class: kind }, inner);
  let result;
  d.shut = (v) => { result = v; if (d.open) d.close(); };
  d.addEventListener("cancel", (e) => { if (solid) e.preventDefault(); });
  d.addEventListener("pointerdown", (e) => { if (e.target === d && !solid) d.shut(); });
  d.addEventListener("close", () => { d.remove(); onClose?.(result); });
  d.addEventListener("keydown", (e) => e.stopPropagation()); // keys typed here never reach the world
  document.body.append(d);
  d.showModal();
  return d;
}
/** Something on top of the screen: Sheet({ title, body, foot }). Rises from the bottom on a phone, stands in the middle on a laptop. .shut() closes it. */
export function Sheet({ title, sub, body, foot, width, onClose }) {
  const p = Panel({ foot }, title && el("header.head", el("h2.display", title), sub && el("p.dim", sub)), body);
  if (width) p.style.setProperty("--w", width + "px");
  p.append(IconButton({ icon: "close", label: "Close", kind: "bare", class: "shut", onClick: () => d.shut() }));
  const d = over("sheet", p, { onClose });
  d.body = p.body;
  return d;
}
/** Ask one question: if (await Dialog({ title, text, yes: "Leave", no: "Stay" })) ... danger colours the yes. Without `no` it only tells. */
export const Dialog = ({ title, text, yes = "OK", no, danger }) => new Promise((done) => {
  const y = Button({ label: yes, kind: danger ? "danger" : "main", wide: true, onClick: () => d.shut(true) });
  const d = over("ask", el("div.panel", el("h2.display", title), text && el("p", text), el("div.acts", y, no && Button({ label: no, wide: true, kind: "quiet", onClick: () => d.shut(false) }))), { onClose: (v) => done(!!v) });
  y.focus({ focusVisible: false });
});
/** A short message that leaves by itself. */
export function Toast(text, { icon: ic, ms = 3200 } = {}) {
  const box = document.querySelector(".toasts") || document.body.appendChild(el("div.toasts", { role: "status" }));
  const n = el("div.toast", icon(ic), el("span", text));
  if (box.children.length > 1) box.firstChild.remove();
  box.append(n);
  setTimeout(() => { n.classList.add("gone"); setTimeout(() => n.remove(), 260); }, ms);
  return n;
}

/* ---------- in the world ---------- */
/** The one action button: ActionButton({ label: "Open the shop", icon: "shop", run }). The world engine places, shows and hides it. */
export const ActionButton = ({ label, icon: ic, key = "E", run }) => el("button.press.btn.main.act", { type: "button", onclick: run }, icon(ic), el("span", label), el("kbd", key));
/** What a villager says, along the bottom. picks: [[text, fn]]. Without picks a tap goes on. */
export const Talk = ({ who, text, picks, onNext }) => el("div.talk", { onclick: picks ? null : onNext }, who && el("span.who", who), el("p", text),
  picks ? el("div.picks", picks.map(([l, f], i) => Button({ label: l, small: true, kind: i ? "soft" : "pop", onClick: f }))) : el("span.more", Icon("next")));
/** The dark label on the world: a number with an icon ("carrot" is drawn in colour). */
export const Pill = ({ icon: ic, label, sub, onClick, ...rest }) => el(onClick ? "button.pill" : "span.pill", { onclick: onClick, ...(onClick ? { type: "button" } : {}), ...rest },
  ic === "carrot" ? el("span", { html: carrotSvg() }) : icon(ic), el("span.num", String(label)), sub && el("small", sub));
