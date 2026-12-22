/* Herself or himself in cut paper: for the screens (character pick, Me). The 3D ones live in world/actors, companions are in companion.js.
   Figure("girl" | "boy", { mood: "happy" }) -> <svg>. Waist up, 200 x 200, standing on the bottom edge. */
const petals = (x, y, r, k, f) => Array.from({ length: k }, (_, i) => `<ellipse cx="${x}" cy="${(y - r * .6).toFixed(1)}" rx="${(r * .25).toFixed(1)}" ry="${(r * .4).toFixed(1)}" fill="${f}" transform="rotate(${360 / k * i} ${x} ${y})"/>`).join("");
const INK = "#3a1230";
const eyes = (x1, x2, y, happy, r = 6.5) => happy
  ? `<path d="M${x1 - 8} ${y + 3}q8-12 16 0M${x2 - 8} ${y + 3}q8-12 16 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`
  : [x1, x2].map((x) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.25}" fill="${INK}"/><circle cx="${x + 2}" cy="${y - 3}" r="${r * .36}" fill="#fff"/>`).join("");
const blush = (x1, x2, y, f = "#ff8fa3") => `<ellipse cx="${x1}" cy="${y}" rx="10" ry="6.5" fill="${f}" opacity=".7"/><ellipse cx="${x2}" cy="${y}" rx="10" ry="6.5" fill="${f}" opacity=".7"/>`;
const smile = (x, y, w, open) => open ? `<path d="M${x - w} ${y}h${w * 2}a${w} ${w} 0 0 1 ${-w * 2} 0z" fill="${INK}"/><path d="M${x - w * .55} ${y + w * .72}a${w * .8} ${w * .6} 0 0 1 ${w * 1.1} 0 ${w} ${w} 0 0 1 ${-w * 1.1} 0z" fill="#ff7f93"/>`
  : `<path d="M${x - w} ${y}q${w} ${w * 1.1} ${w * 2} 0" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>`;

const DRAW = {
  girl: (h) => `
    <g fill="#3b1c2c"><circle cx="44" cy="52" r="27"/><circle cx="156" cy="52" r="27"/><path d="M36 100c0-46 28-72 64-72s64 26 64 72c0 22-6 40-16 48H52c-10-8-16-26-16-48z"/></g>
    <g fill="#ff5c8d"><path d="M58 60c-14-2-20-14-16-24 10 0 20 8 20 18zM142 60c14-2 20-14 16-24-10 0-20 8-20 18z"/></g>
    <path d="M38 200c2-34 20-50 62-50s60 16 62 50z" fill="#e8417a"/><path d="M72 154c6 16 50 16 56 0l-12-6H84z" fill="#fff6f0"/>${petals(100, 184, 15, 6, "#fff6f0")}<circle cx="100" cy="184" r="3.5" fill="#ffd257"/>
    <path d="M86 134h28v20c0 10-28 10-28 0z" fill="#c98058"/><circle cx="49" cy="106" r="9" fill="#d9946b"/><circle cx="151" cy="106" r="9" fill="#d9946b"/>
    <path d="M50 96c0-32 20-46 50-46s50 14 50 46c0 34-22 52-50 52S50 130 50 96z" fill="#e2a17a"/>
    <path d="M48 98c0-40 24-56 52-56s52 16 52 56c-10-8-16-20-18-32-10 10-40 14-52 4-8 14-20 24-34 28z" fill="#3b1c2c"/>
    ${eyes(80, 120, 102, h)}${blush(68, 132, 118)}${smile(100, 120, h ? 11 : 9, h)}`,
  boy: (h) => `
    <path d="M38 200c2-34 20-50 62-50s60 16 62 50z" fill="#14a394"/><path d="M82 152l18 20 18-20-8-6H90z" fill="#fff6f0"/><path d="M38 200c.7-12 3.5-22 8.5-29h13V200zM162 200c-.7-12-3.5-22-8.5-29h-13V200z" fill="#0f7f74"/>${petals(100, 190, 11, 6, "#ffd257")}
    <path d="M86 134h28v20c0 10-28 10-28 0z" fill="#b96f48"/><circle cx="49" cy="106" r="9" fill="#cb835a"/><circle cx="151" cy="106" r="9" fill="#cb835a"/>
    <path d="M50 96c0-32 20-46 50-46s50 14 50 46c0 34-22 52-50 52S50 130 50 96z" fill="#d79168"/>
    <path d="M46 92c-12-18-4-38 10-42 2-18 22-26 36-18 10-12 34-10 40 4 18 0 28 18 20 32 8 10 4 20 0 26-6-4-9-10-10-18-12 2-20-4-24-10-8 10-24 10-32 4-6 12-22 14-32 8 0 6-3 11-8 14z" fill="#2f1a26"/>
    <path d="M70 87q9-5 17-1M113 86q8-4 17 1" fill="none" stroke="#2f1a26" stroke-width="4.5" stroke-linecap="round"/>
    ${eyes(80, 120, 103, h)}${blush(67, 133, 119, "#f0785f")}${smile(100, 121, h ? 11 : 9, h)}`
};

export function Figure(who, { mood, label, ...rest } = {}) {
  const t = document.createElement("template");
  t.innerHTML = `<svg class="figure" viewBox="0 0 200 200" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${(DRAW[who] || DRAW.girl)(mood === "happy")}</svg>`;
  const s = t.content.firstChild;
  for (const k in rest) s.setAttribute(k, rest[k]);
  return s;
}
export const figures = Object.keys(DRAW);
