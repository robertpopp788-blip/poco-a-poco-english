/* The paper tags that hang on things. show([{ id, at: () => [x, y, z], node, always }]) and they follow the picture until off(). */
import { el } from "../../ui/index.js";
import { label } from "./words.js";

/** A word tag. ask: "?" until it is named. */
export const Tag = (key, learn, { ask, tone = "", help } = {}) => { const l = label(key, learn); return el("div.nm-tag", { class: tone }, el("i"), ask ? el("b", "?") : [l.article && el("em", { "data-g": l.g, lang: learn }, l.article), el("b", { lang: learn }, l.article ? l.big.slice(l.article.length + 1) : l.big), help && el("small", { lang: learn === "en" ? "es" : "en" }, l.small)]); };

export function Tags(root, engine) {
  const box = el("div.nm-tags", { "aria-hidden": "true" }); root.prepend(box); let list = [], raf = 0, free = { l: 0, t: 0, r: 0, b: 0 };
  function place() {
    raf = requestAnimationFrame(place); if (!engine()?.live) { box.hidden = true; return; } box.hidden = false;
    const e = engine(), put = [];
    for (const t of list) {
      const [x, y, front] = e.project(...t.at()), w = t.w ||= t.node.offsetWidth, h = t.h ||= t.node.offsetHeight, L = free.l + 10, R = free.r - 10, T = free.t + 8, B = free.b - 10;
      let left = Math.max(L, Math.min(R - w, x - w / 2)), top = Math.max(T, Math.min(B - h, y - h - 14));
      const seen = front && (t.always || (x > L && x < R && y > T + h && y < B)), hit = put.some((o) => left < o.r + 6 && left + w > o.l - 6 && top < o.b + 6 && top + h > o.t - 6);
      const on = seen && !hit; if (on) put.push({ l: left, r: left + w, t: top, b: top + h });
      if (t.on !== on) { t.on = on; t.node.classList.toggle("on", on); }
      if (on) { t.node.style.transform = `translate3d(${left.toFixed(1)}px,${top.toFixed(1)}px,0)`; t.node.style.setProperty("--x", Math.max(16, Math.min(w - 16, x - left)).toFixed(0) + "px"); }
    }
  }
  raf = requestAnimationFrame(place);
  return { show(l) { list = l; box.replaceChildren(...l.map((t) => t.node)); }, free(f) { free = f; }, off() { cancelAnimationFrame(raf); box.remove(); } };
}
