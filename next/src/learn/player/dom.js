/* Small tools the round and its games share: making elements, moving them, a burst of petals, a buzz. */
import { state } from "../../core/state.js";
import { esc } from "../../core/i18n.js";
export { esc };

export const calm = () => !!globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
/** h("button.pl-chip", { onclick, "aria-label": "…", html: "<b>…</b>" }, child, …) */
export function h(tag, props, ...kids) {
  const [name, ...cls] = tag.split("."), e = document.createElement(name || "div");
  if (cls.length) e.className = cls.join(" ");
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === "html") e.innerHTML = v; else if (k === "text") e.textContent = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (k === "style" && typeof v === "object") for (const [p, x] of Object.entries(v)) e.style.setProperty(p, x);
    else if (k === "class") e.className += " " + v; else e.setAttribute(k, v === true ? "" : v);
  }
  if (name === "button" && !e.hasAttribute("type")) e.type = "button";
  e.append(...kids.flat().filter((x) => x != null && x !== false));
  return e;
}
/** Text the learner reads in one language, with the small second line only when the help setting is on. x = t("…", "…") */
export const words = (x, tag = "span") => h(tag + ".pl-words", {}, h("span", { text: x?.main ?? x }), x?.help ? h("small.pl-help", { text: x.help, lang: "es" }) : null);

export function buzz(p) { try { if (state.S?.settings?.buzz !== false && navigator.vibrate) navigator.vibrate(p); } catch (e) { /* no motor */ } }
/** Tells the css how long the longest word is (--w), so big type gets smaller before a word breaks. */
export const fitWords = (box) => box.querySelectorAll(".pl-word, .pl-prompt, .pl-sentence, .pl-pad, .pl-pair").forEach((e) => e.style.setProperty("--w", Math.max(4, ...(e.firstElementChild?.tagName === "SPAN" && e.tagName === "BUTTON" ? e.firstElementChild : e).textContent.trim().split(/\s+/).map((w) => [...w].length))));
const EASE = "cubic-bezier(.2,.8,.2,1)", SPRING = "cubic-bezier(.3,1.6,.5,1)";
export function anim(el, frames, o) { return calm() || !el?.animate ? null : el.animate(frames, { easing: EASE, fill: "none", ...o }); }
export const pop = (el, to = 1.12) => anim(el, [{ transform: "scale(1)" }, { transform: `scale(${to})`, offset: 0.35 }, { transform: "scale(1)" }], { duration: 380, easing: SPRING });
export const wobble = (el) => anim(el, [0, -7, 6, -4, 2, 0].map((x) => ({ transform: `translateX(${x}px) rotate(${x / 5}deg)` })), { duration: 420 });
export const rise = (el, delay = 0, from = 18) => anim(el, [{ opacity: 0, transform: `translateY(${from}px)` }, { opacity: 1, transform: "none" }], { duration: 360, delay, fill: "backwards" });

/** Remembers where elements are, runs change(), then lets each glide from its old place to the new one. */
export function glide(els, change, { duration = 300, lift = 0 } = {}) {
  const from = new Map(); els.forEach((e) => { if (e.isConnected) from.set(e, e.getBoundingClientRect()); });
  change();
  els.forEach((e) => {
    const a = from.get(e); if (!a || !e.isConnected) return;
    const b = e.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top;
    if (!dx && !dy) return;
    const mid = lift ? [{ transform: `translate(${dx / 2}px,${dy / 2 - lift}px) scale(1.06)`, offset: 0.5 }] : [];
    anim(e, [{ transform: `translate(${dx}px,${dy}px)` }, ...mid, { transform: "none" }], { duration });
  });
}
/** A copy of el flies to the middle of target and is gone when it lands. Returns a promise. */
export function fly(el, target, { duration = 340, arc = 40, scale = 1 } = {}) {
  if (calm() || !el?.isConnected || !target?.isConnected) return Promise.resolve();
  const a = el.getBoundingClientRect(), b = target.getBoundingClientRect(), c = el.cloneNode(true);
  Object.assign(c.style, { position: "fixed", left: a.left + "px", top: a.top + "px", width: a.width + "px", height: a.height + "px", margin: 0, zIndex: 99, pointerEvents: "none" });
  c.setAttribute("aria-hidden", "true"); c.removeAttribute("id");
  (el.closest(".pl") || document.body).append(c);
  const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
  const run = c.animate([{ transform: "none" }, { transform: `translate(${dx / 2}px,${dy / 2 - arc}px) scale(${(1 + scale) / 2 + 0.06})`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) scale(${scale})` }], { duration, easing: "cubic-bezier(.45,.05,.3,1)", fill: "forwards" });
  return run.finished.catch(() => {}).then(() => c.remove());
}
/** Petals (or paper, or chips of glaze) thrown from the middle of el. */
export function burst(el, { n = 12, far = 90, host } = {}) {
  if (calm() || !el?.isConnected) return;
  const r = el.getBoundingClientRect(), box = h("div.pl-burst", { "aria-hidden": "true", style: { left: r.left + r.width / 2 + "px", top: r.top + r.height / 2 + "px" } });
  (host || el.closest(".pl") || document.body).append(box);
  for (let i = 0; i < n; i++) {
    const p = h("i", { "data-hue": 1 + (i % 6) }), a = (i / n) * 6.283 + Math.random() * 0.5, d = far * (0.55 + Math.random() * 0.6), w = r.width * 0.32 * Math.cos(a);
    box.append(p);
    p.animate([{ transform: `translate(${w}px,0) rotate(${a}rad) scale(.3)`, opacity: 1 }, { transform: `translate(${w + Math.cos(a) * d}px,${Math.sin(a) * d * 0.8}px) rotate(${a + 2}rad) scale(1)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${w + Math.cos(a) * d * 1.15}px,${Math.sin(a) * d * 0.8 + 70}px) rotate(${a + 4}rad) scale(.7)`, opacity: 0 }], { duration: 750 + Math.random() * 350, easing: "cubic-bezier(.15,.7,.4,1)", fill: "forwards" });
  }
  setTimeout(() => box.remove(), 1200);
}
/** Lets el (or its children marked data-drag) be dragged. move(e, x, y), drop(e, el under the finger). A tap stays a click. */
export function draggable(el, { start, move, drop, axis }) {
  let id = null, x0 = 0, y0 = 0, on = false;
  const end = (e, cancel) => {
    if (e.pointerId !== id) return; id = null;
    if (!on) return; on = false; el.classList.remove("drag");
    const vis = el.style.pointerEvents; el.style.pointerEvents = "none";
    const under = cancel ? null : document.elementFromPoint(e.clientX, e.clientY); el.style.pointerEvents = vis;
    drop?.(e, under, e.clientX - x0, e.clientY - y0);
    const stop = (c) => { c.stopPropagation(); c.preventDefault(); }; el.addEventListener("click", stop, { capture: true, once: true }); setTimeout(() => el.removeEventListener("click", stop, true), 60);
  };
  el.addEventListener("pointerdown", (e) => { if (e.button || el.disabled) return; id = e.pointerId; x0 = e.clientX; y0 = e.clientY; });
  el.addEventListener("pointermove", (e) => {
    if (e.pointerId !== id) return;
    const dx = e.clientX - x0, dy = e.clientY - y0;
    if (!on && Math.hypot(dx, dy) > 9) { if (start?.() === false) { id = null; return; } on = true; el.classList.add("drag"); try { el.setPointerCapture(id); } catch (x) { /* gone */ } }
    if (on) { el.style.transform = `translate(${axis === "y" ? 0 : dx}px,${axis === "x" ? dy * 0.25 : dy}px)` + (axis === "x" ? ` rotate(${dx / 22}deg)` : ""); move?.(e, dx, dy); }
  });
  el.addEventListener("pointerup", (e) => end(e)); el.addEventListener("pointercancel", (e) => end(e, true));
  el.style.touchAction = axis === "x" ? "pan-y" : "none";
}
