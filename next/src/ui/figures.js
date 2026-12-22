/* The people and companions, in cut paper: for the screens (character pick, Today, end of a round, chat). The 3D ones live in world/actors.
   Figure("girl" | "boy" | "bunny" | "parrot" | "axolotl", { mood: "happy" }) -> <svg>. Waist up, 200 x 200, standing on the bottom edge. */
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
    ${eyes(80, 120, 103, h)}${blush(67, 133, 119, "#f0785f")}${smile(100, 121, h ? 11 : 9, h)}`,
  bunny: (h) => `
    <path d="M74 74C50 50 48 8 64 4s32 32 30 66zM126 74c24-24 26-66 10-70s-32 32-30 66z" fill="#fff3e4"/><path d="M76 62C62 44 60 18 67 16s18 22 18 44zM124 62c14-18 16-44 9-46s-18 22-18 44z" fill="#ffa9bd"/>
    <path d="M46 200c0-30 18-52 54-52s54 22 54 52z" fill="#fff3e4"/><path d="M38 112c0-34 26-52 62-52s62 18 62 52-28 48-62 48-62-14-62-48z" fill="#fff3e4"/>
    <path d="M52 152c30 14 66 14 96 0l4 14c-32 16-72 16-104 0z" fill="#e8417a"/><path d="M118 164l20 34h-26l-8-30z" fill="#c21d58"/>${petals(74, 166, 7, 5, "#fff6f0")}${petals(98, 170, 7, 5, "#fff6f0")}
    ${eyes(76, 124, 108, h, 7.5)}${blush(60, 140, 124)}<path d="M94 118h12l-6 7z" fill="#e8417a"/>${smile(100, 128, h ? 9 : 7, h)}`,
  parrot: (h) => `
    <path d="M96 40C84 12 62 8 54 14c10 4 14 10 16 18-14-8-28-4-32 4 14 0 22 6 26 14-12-2-22 4-24 12 20-2 36 2 48 8z" fill="#ff8a1f"/>
    <path d="M50 200c-8-60 6-96 40-110l40 20c26 20 34 60 28 90z" fill="#1ba353"/><path d="M50 200c-22-10-26-50-8-78 16 14 26 46 24 78z" fill="#16b8a6"/><path d="M66 200c0-34 14-54 38-56s40 22 40 56z" fill="#ffc02e"/>${petals(105, 180, 16, 6, "#fff6f0")}
    <path d="M52 86c0-36 24-54 56-54s50 22 50 52-22 56-56 56-50-20-50-54z" fill="#1ba353"/>
    <path d="M124 66c32-8 58 14 52 48-8-10-22-12-34-8-14 0-26-10-26-22 0-8 2-16 8-18z" fill="#ffc02e"/><path d="M122 100c8 8 16 10 24 9-2 10-12 14-20 12-8-4-8-14-4-21z" fill="#ff8a1f"/>
    <circle cx="94" cy="80" r="21" fill="#fff"/>${h ? `<path d="M83 84q11-16 22 0" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>` : `<circle cx="98" cy="81" r="10.5" fill="${INK}"/><circle cx="102" cy="77" r="3.5" fill="#fff"/>`}`,
  axolotl: (h) => `
    ${[1, -1].map((s) => `<g transform="translate(100 0) scale(${s} 1)" fill="#e9668a">${[[50, 88, -34], [58, 110, -4], [52, 132, 26]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-6-9C12-16 32-14 42 0 32 14 12 16-6 9z"/><path d="M4 0h28M14-6l6 6-6 6" fill="none" stroke="#c43e68" stroke-width="3" stroke-linecap="round"/></g>`).join("")}</g>`).join("")}
    <path d="M52 200c0-34 18-54 48-54s48 20 48 54z" fill="#ffc3cf"/><path d="M72 200c0-22 10-36 28-36s28 14 28 36z" fill="#fff1ee"/>
    <path d="M40 112c0-36 26-54 60-54s60 18 60 54c0 30-28 46-60 46s-60-16-60-46z" fill="#ffb3c4"/>
    <path d="M56 154c28 14 60 14 88 0l2 14c-30 12-62 12-92 0z" fill="#1d44b8"/>${petals(80, 166, 6, 4, "#fff")}${petals(100, 168, 6, 4, "#ffc629")}${petals(120, 166, 6, 4, "#fff")}
    ${eyes(70, 130, 106, h, 7)}${blush(58, 142, 122, "#f2577f")}${smile(100, 118, h ? 13 : 11, h)}<g fill="#f2839d"><circle cx="86" cy="76" r="4"/><circle cx="100" cy="72" r="3"/><circle cx="113" cy="77" r="4"/></g>`
};
/** Who keeps you company on each side. */
export const COMPANION = { en: "bunny", geo: "parrot", es: "axolotl" };

export function Figure(who, { mood, label, ...rest } = {}) {
  const t = document.createElement("template");
  t.innerHTML = `<svg class="figure" viewBox="0 0 200 200" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${(DRAW[who] || DRAW.bunny)(mood === "happy")}</svg>`;
  const s = t.content.firstChild;
  for (const k in rest) s.setAttribute(k, rest[k]);
  return s;
}
export const figures = Object.keys(DRAW);
