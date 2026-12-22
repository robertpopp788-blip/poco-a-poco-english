/* What the outdoor games share (the frame round a game is rooms/room.js):
     guest(ctx, id, model, at, face)    somebody who plays along; the villager of that name steps out of the picture meanwhile
     score(app, key, n)                 keeps the best one for good -> { best, more: better than ever before }
     carrot(app, key, acc)              one carrot a day for each game, like every small game
     options(list, onPick)              answers to tap, keys 1-9 included -> { node, key, mark(i, "right" | "wrong"), off() } */
import { el, Reward } from "../../../ui/index.js";
import * as sound from "../../../learn/player/sound.js";
import { today } from "../ask.js";
import "./play.css";
export { sound };

export function guest(ctx, id, model, at, face, o = {}) {
  const { world } = ctx, actor = ctx.cast("play:" + id, { model, at, face, solid: false, exact: true, ...o }), hidden = new Set();
  const swap = () => { const real = world.actor(id); if (real && !hidden.has(real)) { hidden.add(real); real.set({ hidden: true }).sync(); } };
  swap(); const off = ctx.frame(swap);
  return { actor, off() { off?.(); actor.remove(); hidden.forEach((a) => !a.gone && a.set({ hidden: false }).sync()); } };
}
export function score(app, key, n) {
  const d = today(app), b = (d.bests = d.bests || {}), was = b[key] || 0; b[key] = Math.max(was, n); app.save?.(); return { best: b[key], more: was > 0 && n > was };
}
export const bestOf = (app, key) => today(app).bests?.[key] || 0;
export const carrot = (app, key, acc) => app.pay?.("life:" + key, "again", acc)?.amount || 0;
export const paid = (n) => (n ? Reward(n) : null);

export function options(list, onPick, { cols } = {}) {
  let done = false;
  const pick = (i) => { if (done || !all[i] || all[i].dataset.is) return; onPick(i); };
  const all = list.map((x, i) => el("button.press.play-pick", { type: "button", onclick: () => pick(i) }, el("kbd", String(i + 1)), x.pic && el("img", { src: x.pic, alt: x.alt || "" }), x.text != null && el("span", x.text)));
  return {
    node: el("div.play-picks", { class: list[0]?.pic ? "pics" : "", style: cols ? { "--cols": cols } : null }, all), all, pick,
    key: (e) => { const i = +e.key - 1; if (!(i >= 0 && i < all.length)) return false; pick(i); return true; },
    mark(i, how) { if (all[i]) all[i].dataset.is = how; }, off() { done = true; all.forEach((b) => b.setAttribute("aria-disabled", "true")); }
  };
}
/* The thin line of time that is left: 1 is full. */
export const clock = () => { const n = el("i.play-clock", { "aria-hidden": "true" }); return { node: n, set(k) { n.style.setProperty("--k", Math.max(0, Math.min(1, k)).toFixed(3)); n.classList.toggle("low", k < .3); } }; };
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
