/* What a board does when something happens: a tile turns over, shakes, or the whole board ripples. Runs beside the layout
   (Web Animations), so nothing is left on the elements, and does nothing under reduced motion. */
import { calm } from "./deps.js";
const OUT = "cubic-bezier(.2,.8,.2,1)", SPRING = "cubic-bezier(.3,1.5,.5,1)";
export function anim(el, frames, o) { if (!el || !el.animate || calm()) return null; return el.animate(frames, { easing: OUT, ...o }); }
export const pop = (el, by = 1.1) => anim(el, [{ scale: 1 }, { scale: by, offset: 0.35 }, { scale: 1 }], { duration: 380, easing: SPRING });
export const shake = (el) => anim(el, [0, -8, 7, -5, 3, 0].map((x) => ({ translate: x + "px 0" })), { duration: 360 });
/* Turns a tile over: half a turn on the old face, change(), then the new face lands. */
export function flip(el, change, { delay = 0, back = false } = {}) {
  if (calm() || !el.animate) { change(); return; }
  const a = el.animate([{ transform: "perspective(600px) rotateY(0) scale(1)" }, { transform: `perspective(600px) rotateY(${back ? 90 : -90}deg) scale(1.06)` }], { duration: 110, delay, easing: "ease-in", fill: "forwards" });
  a.onfinish = () => { change(); a.cancel(); el.animate([{ transform: `perspective(600px) rotateY(${back ? -90 : 90}deg) scale(1.06)` }, { transform: "perspective(600px) rotateY(0) scale(1.09)", offset: 0.6 }, { transform: "perspective(600px) rotateY(0) scale(1)" }], { duration: 300, easing: OUT }); };
}
/* The next question slides in from the right as the old one has been answered. */
export const slide = (el) => anim(el, [{ translate: "26px 0", opacity: 0 }, { translate: "0 0", opacity: 1 }], { duration: 240 });
export const drop = (el, delay = 0) => anim(el, [{ translate: "0 14px", opacity: 0 }, { translate: "0 0", opacity: 1 }], { duration: 300, delay, fill: "backwards" });
/* Cut paper thrown from the middle of el, in the side's six colours. */
export function burst(el, { n = 14, far = 100 } = {}) {
  if (calm() || !el?.isConnected) return;
  const r = el.getBoundingClientRect(), box = document.createElement("div");
  box.className = "bd-burst"; box.setAttribute("aria-hidden", "true"); box.style.left = r.left + r.width / 2 + "px"; box.style.top = r.top + r.height / 2 + "px";
  (el.closest(".stage") || document.body).append(box);
  for (let i = 0; i < n; i++) {
    const p = document.createElement("i"); p.dataset.hue = 1 + (i % 6); box.append(p);
    const a = (i / n) * 6.283 + Math.random() * 0.5, d = far * (0.6 + Math.random() * 0.6), x = Math.cos(a) * d, y = Math.sin(a) * d * 0.85;
    p.animate([{ transform: `translate(${x * 0.2}px,${y * 0.2}px) rotate(0) scale(.4)`, opacity: 1 }, { transform: `translate(${x}px,${y}px) rotate(${a * 60 + 160}deg) scale(1)`, opacity: 1, offset: 0.5 }, { transform: `translate(${x * 1.12}px,${y + 80}px) rotate(${a * 60 + 380}deg) scale(.8)`, opacity: 0 }], { duration: 800 + Math.random() * 400, easing: "cubic-bezier(.15,.7,.4,1)", fill: "forwards" });
  }
  setTimeout(() => box.remove(), 1300);
}
/* The finish: a ripple over the finished board, from its first tile to the opposite corner. Returns how long it takes. */
export function ripple(tiles, cols, each) {
  if (calm()) { tiles.forEach((x, i) => each?.(x, i)); return 200; }
  const step = Math.min(70, 900 / (cols + tiles.length / cols)); let last = 0;
  tiles.forEach((x, i) => { const d = ((i % cols) + Math.floor(i / cols)) * step; last = Math.max(last, d); each?.(x, i, d);
    x.animate([{ translate: "0 0", scale: 1 }, { translate: "0 -12px", scale: 1.08, offset: 0.4 }, { translate: "0 0", scale: 1 }], { duration: 460, delay: d, easing: "ease-in-out" }); });
  return last + 460;
}
