/* The garland: a string across the top of a round with one bud per question. A right answer opens it, a miss leaves it closed until
   the question comes back. At the end the same pieces form a wreath around the score.
   English: flowers. Geography: papel picado. Spanish: talavera tiles.
     const g = garland(side, total)   g.el, g.at(k), g.set(k, "full" | "mended" | "now" | ""), g.fill(share)
     wreath(side, marks, { score })   marks = ["full", "mended", "", …] */
import { anim, calm } from "./dom.js";

const NS = "http://www.w3.org/2000/svg", MAX = 12;
const ring = (n, f) => Array.from({ length: n }, (_, i) => f((360 / n) * i, i)).join("");
const petals = (n, rx, ry, d, off = 0) => ring(n, (a) => `<ellipse cx="0" cy="${-d}" rx="${rx}" ry="${ry}" transform="rotate(${a + off})"/>`);
const hue = (k) => `var(--hue-${(k % 6) + 1})`;

/* Every piece is drawn around 0,0, about 34 across. k picks its shape and colour. */
const PIECE = {
  en: [
    (k) => `<g fill="${hue(k)}">${petals(8, 4.6, 8.5, 8.5)}</g><circle r="5.2" fill="var(--eave-3)"/>`,
    (k) => `<g fill="${hue(k)}">${petals(5, 7.6, 8.6, 8)}</g><g fill="var(--main)" opacity=".8">${petals(5, 1.4, 3.4, 5)}</g><circle r="3.4" fill="var(--soft)"/>`,
    (k) => `<g fill="${hue(k)}">${petals(6, 5.8, 9.4, 7.4)}</g><g fill="var(--soft)" opacity=".75">${petals(6, 3, 5.4, 5.4, 30)}</g><circle r="3.6" fill="var(--hill-3)"/>`,
    (k) => `<g fill="${hue(k)}">${petals(10, 3.6, 6.4, 10.4)}</g><circle r="8.6" fill="${hue(k)}"/><g fill="var(--soft)" opacity=".6">${petals(8, 2.4, 4.6, 5.4, 18)}</g><circle r="3" fill="var(--eave-3)"/>`
  ],
  geo: [
    (k) => `<path fill="${hue(k)}" fill-rule="evenodd" d="M-15-15H15V8l-5 7-5-7-5 7-5-7-5 7-5-7zM0-9a6 6 0 1 0 .1 0zM-10-10l3 3-3 3-2-3zM10-10l2 3-2 3-3-3zM0-5.500l2 3-2 3-2-3z"/>`,
    (k) => `<path fill="${hue(k)}" fill-rule="evenodd" d="M-15-15H15V9Q11 16 7.500 9 4 16 0 9-4 16-7.500 9-11 16-15 9zM0-11l3 6 6 1-5 4 2 6-6-3-6 3 2-6-5-4 6-1z"/>`,
    (k) => `<path fill="${hue(k)}" fill-rule="evenodd" d="M-15-15H15V7L0 16-15 7zM-9-10h5v5h-5zM4-10h5v5H4zM0-4l5 5-5 6-5-6z"/>`
  ],
  es: [
    (k) => `<rect x="-14" y="-14" width="28" height="28" rx="3" fill="var(--soft)" stroke="var(--eave-1)" stroke-width="2.200"/><g fill="var(--eave-1)">${petals(4, 3.4, 5.6, 5.6)}</g><g fill="${hue(k)}">${petals(4, 2.6, 4, 8.500, 45)}</g><circle r="2.600" fill="var(--eave-3)"/>`,
    (k) => `<rect x="-14" y="-14" width="28" height="28" rx="3" fill="${hue(k)}" stroke="var(--eave-1)" stroke-width="2.200"/><path fill="var(--soft)" d="M0-11Q3-3 11 0 3 3 0 11-3 3-11 0-3-3 0-11z"/><circle r="3.200" fill="var(--eave-1)"/>`,
    (k) => `<rect x="-14" y="-14" width="28" height="28" rx="3" fill="var(--soft)" stroke="var(--eave-1)" stroke-width="2.200"/><path fill="${hue(k)}" d="M-13-13h9A9 9 0 0 1-13-4zM13-13v9A9 9 0 0 1 4-13zM13 13H4a9 9 0 0 1 9-9zM-13 13V4a9 9 0 0 1 9 9z"/><g fill="var(--eave-1)">${petals(8, 1.700, 3.600, 4)}</g>`
  ]
};
/* The same piece, not yet earned. */
const BUD = {
  en: `<path d="M0 9C-6 5-6-3 0-9 6-3 6 5 0 9z" fill="var(--hill-2)" stroke="var(--hill-3)" stroke-width="1.800"/><path d="M0 9C-1 4-1 0 0-6" fill="none" stroke="var(--hill-3)" stroke-width="1.500"/>`,
  geo: `<path d="M-11-14H11V5L0 12-11 5z" fill="none" stroke="var(--on-night-2)" stroke-width="2" stroke-dasharray="4 3.500"/>`,
  es: `<rect x="-11" y="-11" width="22" height="22" rx="3" fill="none" stroke="var(--line)" stroke-width="2.200"/><path d="M0-5L5 0 0 5-5 0z" fill="var(--line)"/>`
};
const STRING = { en: "var(--hill-3)", geo: "var(--on-night-2)", es: "var(--eave-1)" };
const kind = (side) => (PIECE[side] ? side : "en");
export const piece = (side, k, mark) => {
  const S = PIECE[kind(side)];
  return mark === "full" ? S[k % S.length](k) : mark === "mended" ? `<g transform="scale(.68)">${S[(k + 1) % S.length](k)}</g>` : BUD[kind(side)];
};
const svg = (box, cls, inner) => { const s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", box); s.setAttribute("class", cls); s.setAttribute("aria-hidden", "true"); s.innerHTML = inner; return s; };

export function garland(side, total) {
  const n = Math.max(1, Math.min(MAX, total)), step = 42, W = n * step + 12, sag = Math.min(12, n * 2);
  const y = (x) => 13 + sag * (1 - Math.pow((2 * x) / W - 1, 2)), xs = Array.from({ length: n }, (_, k) => 6 + step * (k + 0.5));
  const el = svg(`0 0 ${W} 52`, "pl-garland", `<path d="M0 ${y(0)}Q${W / 2} ${13 + sag * 2} ${W} ${y(W)}" fill="none" stroke="${STRING[kind(side)]}" stroke-width="2.600" stroke-linecap="round"/>`
    + xs.map((x, k) => `<g transform="translate(${x} ${(y(x) + 9).toFixed(1)})"><g class="pl-bud">${piece(side, k, "")}</g></g>`).join(""));
  el.style.maxWidth = W + "px";
  const buds = [...el.querySelectorAll(".pl-bud")], marks = Array(n).fill("");
  const set = (k, mark) => {
    const b = buds[k]; if (!b) return;
    b.classList.toggle("now", mark === "now");
    if (mark === "now") return;
    if (marks[k] === mark) return;
    marks[k] = mark; b.innerHTML = piece(side, k, mark);
    if (mark) anim(b, [{ transform: "scale(.2) rotate(-90deg)" }, { transform: "scale(1.45) rotate(12deg)", offset: 0.55 }, { transform: "none" }], { duration: 620, easing: "cubic-bezier(.3,1.3,.5,1)" });
  };
  /* One question fewer: its bud goes. */
  let left = total;
  const less = () => { if (--left < n && left > 0) { const b = buds[left]; b.parentNode.style.display = "none"; } };
  return { el, marks, n, one: total <= MAX, less, at: (k) => buds[Math.min(n - 1, k)], set,
    nudge: (k) => anim(buds[Math.min(n - 1, k)], [0, -16, 12, -6, 0].map((r) => ({ transform: `rotate(${r}deg)` })), { duration: 500 }),
    /* Long rounds (boards): each bud stands for a share of the questions. */
    fill(share, mark = "full") { const k = Math.floor(share * n + 1e-6); for (let i = 0; i < k; i++) if (!marks[i]) set(i, mark); } };
}

/* The wreath: leaves (paper fringe, a rim of glaze) all the way round, with the round's pieces set into it. */
export function wreath(side, marks) {
  const s = kind(side), R = 118, n = marks.length, size = n <= 4 ? 2 : n <= 7 ? 1.75 : n <= 9 ? 1.5 : 1.25;
  const base = s === "en" ? ring(44, (a, i) => `<path transform="rotate(${a}) translate(0 ${-R + (i % 2 ? 9 : -9)}) rotate(${i % 2 ? 62 : 118})" d="M0-15C8-7 8 7 0 15-8 7-8-7 0-15z" fill="var(--hill-${i % 3 ? 3 : 2})"/>`)
    : s === "geo" ? `<circle r="${R}" fill="none" stroke="var(--line)" stroke-width="30"/>` + ring(24, (a, i) => `<path transform="rotate(${a}) translate(0 ${-R - 13})" d="M-15 0L0-15 15 0z" fill="var(--eave-${(i % 3) + 1})"/>`)
      : `<circle r="${R}" fill="none" stroke="var(--eave-1)" stroke-width="42"/><circle r="${R}" fill="none" stroke="var(--soft)" stroke-width="35"/>` + ring(32, (a) => `<circle transform="rotate(${a}) translate(0 ${-R})" r="3.600" fill="var(--eave-1)" opacity=".5"/>`);
  const el = svg("-160 -160 320 320", "pl-wreath", `<g class="pl-wbase">${base}</g>` + marks.map((m, k) => {
    const a = ((360 / n) * k - 90) * Math.PI / 180, x = (Math.cos(a) * R).toFixed(1), y = (Math.sin(a) * R).toFixed(1);
    return `<g transform="translate(${x} ${y}) scale(${size})"><g class="pl-bloom">${piece(side, k, m)}</g></g>`;
  }).join(""));
  if (!calm()) {
    anim(el.querySelector(".pl-wbase"), [{ transform: "scale(.6) rotate(-40deg)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 700, fill: "backwards" });
    el.querySelectorAll(".pl-bloom").forEach((b, k) => anim(b, [{ transform: "scale(0) rotate(-120deg)" }, { transform: "scale(1.25) rotate(8deg)", offset: 0.6 }, { transform: "none" }], { duration: 560, delay: 260 + k * Math.min(110, 900 / n), fill: "backwards", easing: "cubic-bezier(.3,1.3,.5,1)" }));
  }
  return el;
}
