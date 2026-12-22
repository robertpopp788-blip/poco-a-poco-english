// The DOM over the picture: one action button, speech, an arrow when the goal is out of sight.
import "./hud.css";
import { el, Icon, words } from "../../ui/index.js";

const text = x => typeof x === "function" ? x() : x;
const plain = x => { x = text(x); return x == null ? "" : x.main ?? String(x); };
export class Hud {
  constructor(host, on) {
    this.root = el("div.w-hud"); this.on = on; this.w = this.h = 1; this.bubbles = new Map(); this.key = null;
    this.act = el("button.w-act", { type: "button", "data-on": "0", "aria-keyshortcuts": "E", onclick: () => on.act() });
    this.far = el("button.w-far", { type: "button", "data-on": "0", onclick: () => on.far(), html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13 5.500l6.500 6.500-6.500 6.500"/></svg>' });
    this.speech = el("div", { role: "status", style: "display:contents" });
    this.root.append(this.speech, this.far, this.act); host.append(this.root);
    this.arrow = this.far.firstChild; this.inset = { top: 0, right: 0, bottom: 0, left: 0 };
  }
  size(w, h) { this.w = w; this.h = h; }
  setInset(i) { this.inset = i; this.root.style.setProperty("--w-bottom", i.bottom + "px"); }
  /** The one button. thing or null. */
  action(thing) {
    const key = thing ? [thing.id, plain(thing.action), plain(thing.label)].join("\n") : null;
    if (key === this.key) return;
    this.key = key;
    if (!thing) { this.act.dataset.on = "0"; this.act.tabIndex = -1; return; }
    const verb = text(thing.action), name = text(thing.label), box = el("span");
    box.append(el("span", verb?.main ?? String(verb || "Look")));
    const small = name && plain(name) !== plain(verb) ? plain(name) : verb?.help;
    if (small) box.append(el("small", small));
    this.act.replaceChildren(...(thing.icon ? [Icon(thing.icon)] : []), box);
    this.act.dataset.on = "1"; this.act.tabIndex = 0;
  }
  nudge() { this.act.classList.remove("nudge"); void this.act.offsetWidth; this.act.classList.add("nudge"); }
  say(id, said, { ms, name, help } = {}) {
    said = text(said); this.hush(id);
    const main = said?.main ?? String(said), small = help ?? said?.help;
    const node = el("div.w-say", name && el("b", name), el("span", main), small && el("span.help", small));
    this.speech.append(node);
    const b = { node, w: node.offsetWidth, h: node.offsetHeight }; this.bubbles.set(id, b);
    if (this.bubbles.size > 3) this.hush(this.bubbles.keys().next().value);
    const hide = () => { if (this.bubbles.get(id) === b) this.hush(id); };
    if (ms !== Infinity) b.timer = setTimeout(hide, ms ?? Math.min(9000, 1900 + 62 * (main.length + (small?.length || 0) * 0.4)));
    return hide;
  }
  hush(id) {
    const ids = id === undefined ? [...this.bubbles.keys()] : [id];
    for (const k of ids) { const b = this.bubbles.get(k); if (!b) continue; clearTimeout(b.timer); this.bubbles.delete(k); b.node.classList.add("off"); setTimeout(() => b.node.remove(), 160); }
  }
  /** project(x, y, z) -> [px, py, inFront] */
  draw(project, headOf, goal) {
    const { w, h, inset } = this, put = [];
    for (const [id, b] of this.bubbles) {
      const p = headOf(id); if (!p) { this.hush(id); continue; }
      const [x, y, front] = project(p[0], p[1], p[2]);
      const seen = front && x > -60 && x < w + 60 && y > -40 && y < h + 120;
      b.node.style.visibility = seen ? "" : "hidden"; if (!seen) continue;
      const left = Math.max(10 + inset.left, Math.min(w - inset.right - b.w - 10, x - b.w / 2)); let top = y - b.h - 12;
      const under = top < inset.top + 8; if (under) top = Math.min(h - b.h - 8, inset.top + 8);
      // Two people talking: never over each other. Above the other one if there is room, else under the speaker.
      const hit = t => put.find(o => left < o.r && left + b.w > o.l && t < o.b + 6 && t + b.h > o.t - 6), other = hit(top);
      if (other) { const up = other.t - b.h - 14, down = Math.max(other.b + 14, y + 58); top = up >= inset.top + 8 && !hit(up) ? up : Math.min(down, h - inset.bottom - b.h - 104); }
      put.push({ l: left, r: left + b.w, t: top, b: top + b.h }); b.node.toggleAttribute("data-under", top > y);
      b.node.style.transform = `translate3d(${left.toFixed(1)}px,${top.toFixed(1)}px,0)`;
      b.node.style.setProperty("--tail", Math.max(22, Math.min(b.w - 22, x - left)).toFixed(0) + "px");
    }
    let on = false;
    if (goal) {
      let [x, y, front] = project(...goal.at); const m = 40, L = inset.left + m, R = w - inset.right - m, T = inset.top + m + 20, B = h - inset.bottom - m - 96;
      if (!front) { x = w - x; y = h; }
      if (!front || x < L - 24 || x > R + 24 || y < T - 44 || y > h - inset.bottom - 60) {
        on = true; const cx = (L + R) / 2, cy = (T + B) / 2, dx = x - cx, dy = y - cy, k = Math.min((R - L) / 2 / Math.abs(dx || 1e-6), (B - T) / 2 / Math.abs(dy || 1e-6));
        const fx = cx + dx * k, fy = cy + dy * k; if (put.some(o => fx > o.l - 30 && fx < o.r + 30 && fy > o.t - 30 && fy < o.b + 30)) on = false; // words first
        this.far.style.transform = `translate3d(${fx.toFixed(1)}px,${fy.toFixed(1)}px,0)`; this.arrow.style.transform = `rotate(${Math.atan2(dy, dx).toFixed(3)}rad)`;
        const label = "Go to " + (plain(goal.label) || "the next place"); if (this.far.ariaLabel !== label) this.far.ariaLabel = label;
      }
    }
    const v = on ? "1" : "0"; if (this.far.dataset.on !== v) this.far.dataset.on = v;
  }
  dispose() { this.hush(); this.root.remove(); }
}
