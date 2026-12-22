/* One line that only goes up: what was learned by the end of each day. Touch it, or use the arrow keys, to read any day. */
import { el } from "../../ui/index.js";

const W = 640, H = 220, L = 0, R = 10, T = 16, B = 6, day = (d) => new Date(d + "T12:00").toLocaleDateString("en", { day: "numeric", month: "short" });
export function Growth(points, what) {
  const N = points.length - 1, top = nice(points[N].n), x = (i) => L + (i / N) * (W - L - R), y = (n) => T + (1 - n / top) * (H - T - B);
  let line = `M${x(0)} ${y(points[0].n).toFixed(1)}`; for (let i = 1; i <= N; i++) line += `H${x(i).toFixed(1)}V${y(points[i].n).toFixed(1)}`; // a step on the day it happened, not a slope through days when nothing did
  const big = el("b.display.num"), when = el("span.lead"), marker = el("i.pg-dot"), hair = el("i.pg-hair");
  const plot = el("div.pg-plot", { tabIndex: 0, role: "slider", "aria-label": `Learned so far, by day`, "aria-valuemin": "0", "aria-valuemax": String(N) },
    el("div", { html: `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${[0, 0.5, 1].map((k) => `<path class="g" d="M0 ${y(top * k)}H${W}"/>`).join("")}<path class="a" d="${line}V${y(0)}H${x(0)}z"/><path class="l" d="${line}"/></svg>` }), el("span.y", { style: { top: (y(top) / H) * 100 + "%" } }, String(top)), el("span.y", { style: { top: (y(top / 2) / H) * 100 + "%" } }, String(top / 2)), hair, marker);
  let on = N;
  const show = (i) => { on = Math.max(0, Math.min(N, i)); const p = points[on]; big.textContent = String(p.n); when.textContent = on === N ? `${what} so far` : `${what} by ${day(p.date)}`; for (const m of [hair, marker]) m.style.left = (x(on) / W) * 100 + "%"; marker.style.top = (y(p.n) / H) * 100 + "%"; hair.hidden = on === N; plot.setAttribute("aria-valuenow", on); plot.setAttribute("aria-valuetext", `${day(p.date)}: ${p.n} ${what}, ${p.sets} ${p.sets === 1 ? "set" : "sets"}`); };
  const at = (e) => { const r = plot.getBoundingClientRect(); show(Math.round(((e.clientX - r.left) / r.width) * (W / (W - R)) * N)); };
  plot.addEventListener("pointermove", at); plot.addEventListener("pointerdown", at); plot.addEventListener("pointerleave", () => show(N)); plot.addEventListener("pointercancel", () => show(N)); plot.addEventListener("blur", () => show(N));
  plot.addEventListener("keydown", (e) => { const d = { ArrowLeft: -1, ArrowRight: 1, PageUp: -7, PageDown: 7, Home: -N, End: N }[e.key]; if (d) { e.preventDefault(); show(on + d); } });
  show(N);
  return el("div.pg-growth", el("p.pg-now", big, when), plot, el("div.pg-x", { "aria-hidden": "true" }, el("span", day(points[0].date)), el("span", "Today")));
}
/* The top of the scale: an even round number a little above the most. */
function nice(n) { for (const s of [10, 20, 40, 60, 80, 100, 150, 200, 300, 400, 500, 600, 800, 1000, 1500, 2000, 3000, 4000]) if (n <= s * 0.98) return s; return Math.ceil(n / 1000) * 1000 + 1000; }
