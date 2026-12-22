/* The drawn island: cut paper, one picture for each side. It is on screen before the 3D island has loaded, behind the screens when
   the 3D is off, and wherever a screen needs a view. It grows: Scene("en", { grow: 0..5 }) has more in it the more was learned.
   Colours come from scene.css and tokens.css; the picture is 1200 x 800 and keeps its middle in view. */

const n = (x) => Math.round(x * 10) / 10;
const p = (d, fill, more = "") => `<path d="${d}" fill="${fill}" ${more}/>`;
const c = (x, y, r, fill, more = "") => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" ${more}/>`;
const box = (x, y, w, h, fill, r = 0) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}"${r ? ` rx="${r}"` : ""}/>`;
const cut = (inner, k = "") => `<g class="cut ${k}">${inner}</g>`;                                   // one sheet of paper: it throws a small hard shadow
const from = (g, inner) => `<g class="grown" data-g="${g}">${inner}</g>`;                             // only there from this stage on
const at = (x, y, s, inner) => `<g transform="translate(${n(x)} ${n(y)}) scale(${s})">${inner}</g>`;
/** A flower of petals round a middle: the mark cut into everything. */
const bloom = (x, y, r, petals, fill, mid) => Array.from({ length: petals }, (_, i) => `<ellipse cx="${n(x)}" cy="${n(y - r * .62)}" rx="${n(r * .26)}" ry="${n(r * .4)}" fill="${fill}" transform="rotate(${n(360 / petals * i)} ${n(x)} ${n(y)})"/>`).join("") + (mid ? c(x, y, r * .2, mid) : "");
const scallop = (x, y, w, h, k, fill) => { const s = w / k; let d = `M${n(x)} ${n(y)}h${n(w)}v${n(h)}`; for (let i = 0; i < k; i++) d += `a${n(s / 2)} ${n(s / 2)} 0 0 1 ${n(-s)} 0`; return p(d + "z", fill); };

const clouds = (a, b) => cut(p("M150 190c-34 0-46-42-10-52 4-42 66-50 82-14 30-22 72 4 60 34 30 4 26 32 0 32z", a) + p("M960 130c-28 0-36-34-8-42 4-32 52-38 66-10 26-16 58 6 48 28 24 4 20 24 0 24z", b));
const sun = (x, y, r) => c(x, y, r * 1.9, "var(--sun)", 'opacity=".22"') + c(x, y, r * 1.42, "var(--sun)", 'opacity=".4"') + c(x, y, r, "var(--sun)");
const sea = (y) => box(-200, y, 1600, 500, "var(--sea-1)") + p(`M-200 ${y + 26}c60-12 100 12 160 0s100-12 160 0 100 12 160 0 100-12 160 0 100 12 160 0 100-12 160 0 100 12 160 0 100-12 160 0 100 12 160 0v400H-200z`, "var(--sea-2)");
const boat = (x, y, s) => at(x, y, s, cut(p("M-70 0h140l-22 34h-96z", "var(--c-white)") + p("M-62 8h124l-4 8h-116z", "var(--c-1)") + p("M-4-6v-120l-58 120z", "var(--c-white)") + p("M8-6v-96c34 26 50 60 54 96z", "var(--c-2)")));
const puff = (x, y, s, a, b) => at(x, y, s, cut(p("M-9 0c4-40 2-70 0-96h18c-3 30-3 60 3 96z", "var(--c-trunk)") + p("M-74-116c-26-46 18-84 46-70 12-40 74-34 76 4 42-2 58 46 26 70 6 34-40 50-62 30-26 26-84 12-86-34z", a) + p("M-44-132c-8-28 16-46 34-40 6 22-8 44-34 40z", b, 'opacity=".55"') + bloom(24, -140, 24, 5, "var(--c-white)", "var(--c-2)")));
const bush = (x, y, s, a) => at(x, y, s, cut(p("M-70 0c-24-34 14-62 36-46 10-30 58-28 64 2 34-8 48 24 34 44z", a)));
const flower = (x, y, s, f) => at(x, y, s, p("M-2 0h4v-26h-4z", "var(--c-leaf)") + bloom(0, -32, 20, 6, f, "var(--c-2)"));
const path = (d) => p(d, "var(--ground)");

/* ---------- Cozy: the bakery cottage under blossom trees ---------- */
const cottage = cut(box(-128, -170, 256, 170, "var(--c-wall)") + box(-128, -22, 256, 22, "var(--c-3)")) +
  cut(p("M-176-160c10-90 84-152 176-152s166 62 176 152z", "var(--c-1)") + [[-176, -160, 352, 8, 8], [-164, -204, 328, 8, 7], [-138, -246, 276, 8, 6]].map(([x, y, w, h, k], i) => scallop(x, y, w, h, k, i % 2 ? "var(--c-1)" : "var(--c-1b)")).join("")) +
  cut(p("M70-292v-58h40v80z", "var(--c-wall)") + box(62, -362, 56, 18, "var(--c-3)", 6)) +
  cut(p("M-40 0v-84a40 40 0 0 1 80 0V0z", "var(--c-door)") + bloom(0, -72, 26, 8, "var(--c-white)", "var(--c-2)") + c(26, -36, 5, "var(--c-2)")) +
  [-88, 88].map((x) => cut(c(x, -92, 30, "var(--c-white)") + `<g class="lit">${c(x, -92, 23, "var(--c-glass)")}</g>` + box(x - 2, -116, 4, 48, "var(--c-white)") + box(x - 24, -94, 48, 4, "var(--c-white)") + scallop(x - 32, -64, 64, 8, 4, "var(--c-3)"))).join("");
const en = () => sun(880, 150, 62) + clouds("var(--c-white)", "var(--c-white)") + sea(392) + from(4, boat(235, 440, .8)) +
  cut(p("M-200 470c120-90 240-96 330-40s180 20 260-34 210-70 330-6 220 40 300-6 200-40 400 40v500H-200z", "var(--hill-1)")) +
  puff(330, 452, .74, "var(--c-3)", "var(--c-white)") + from(3, puff(945, 440, .72, "var(--c-leaf2)", "var(--c-white)")) +
  cut(p("M-200 590c160-110 380-150 620-120 260 32 520-20 980 40v400H-200z", "var(--hill-2)")) +
  path("M560 508c-10 60 60 70 20 130-30 44-150 60-170 170h380c10-70-110-100-90-170 14-48 60-70 20-130z") +
  at(640, 516, .98, cottage) +
  puff(212, 612, 1.18, "var(--c-tree)", "var(--c-white)") + from(1, puff(1010, 612, 1.1, "var(--c-tree)", "var(--c-white)")) +
  from(2, [[470, 610], [512, 640], [846, 606], [884, 640], [444, 668]].map(([x, y], i) => flower(x, y, 1, i % 2 ? "var(--c-1)" : "var(--c-white)")).join("")) +
  from(5, at(842, 560, .8, cut(box(-60, -70, 8, 70, "var(--c-trunk)") + box(52, -70, 8, 70, "var(--c-trunk)") + p("M-78-66h156l-20-46h-116z", "var(--c-white)") + scallop(-78, -68, 156, 6, 6, "var(--c-1)") + box(-62, -34, 124, 34, "var(--c-2)")))) +
  cut(p("M-200 760c200-90 420-70 560-20s420 40 620-10 320-20 460 20v200H-200z", "var(--hill-3)")) + bush(60, 770, 1.3, "var(--c-leaf)") + bush(1130, 780, 1.4, "var(--c-leaf)");

/* ---------- Fiesta: the hall on the hill at dusk ---------- */
const agave = (x, y, s, a) => at(x, y, s, cut([-74, -50, -26, 0, 26, 50, 74].map((r, i) => `<path d="M-13 0C-18-50-6-90 0-118 6-90 18-50 13 0z" fill="${i % 2 ? a : "var(--c-leaf)"}" transform="rotate(${r})"/>`).join("")));
const cactus = (x, y, s) => at(x, y, s, cut(p("M-20 0v-60h-22c-22 0-26-14-26-30v-34c0-20 30-20 30 0v30h18v-80c0-28 40-28 40 0v110h18v-44c0-20 30-20 30 0v48c0 18-8 32-28 32H20V0z", "var(--c-leaf)") + bloom(0, -196, 24, 6, "var(--c-1)", "var(--c-2)")));
const hall = cut(box(-190, -26, 380, 26, "var(--c-white)") + box(-168, -44, 336, 20, "var(--c-wall)")) +
  cut(box(-150, -190, 300, 148, "var(--c-wall)")) + `<g class="lit">${[-110, -58, 34, 86].map((x) => box(x, -160, 24, 60, "var(--c-glass)", 12)).join("")}</g>` +
  cut(p("M-26-44v-72a26 26 0 0 1 52 0v72z", "var(--c-door)") + bloom(0, -112, 18, 6, "var(--c-2)")) + cut([-140, -84, -30, 12, 66, 122].map((x) => box(x, -186, 18, 142, "var(--c-white)", 4)).join("")) +
  cut(p("M-186-190h372L0-268z", "var(--c-1)") + bloom(0, -218, 24, 8, "var(--c-white)", "var(--c-2)")) +
  cut(box(-62, -290, 124, 34, "var(--c-wall)")) + cut(p("M-74-288c0-52 30-88 74-88s74 36 74 88z", "var(--c-3)") + p("M-10-288c-6-40-4-66 10-88 14 22 16 48 10 88z", "var(--c-white)", 'opacity=".35"')) +
  cut(box(-3, -440, 6, 68, "var(--c-white)") + p("M3-438c20-10 34 10 60 0v36c-26 10-40-10-60 0z", "var(--c-2)"));
const tower = (x, y, s, f) => at(x, y, s, cut(p("M-34 0l8-210h52l8 210z", "var(--c-wall)") + scallop(-36, -218, 72, 12, 4, "var(--c-1)") + box(-3, -300, 6, 84, "var(--c-white)") + p("M3-298c22-10 40 10 70 0v44c-30 10-48-10-70 0z", f)) + `<g class="lit">${box(-10, -160, 20, 40, "var(--c-glass)", 10)}</g>`);
const geo = () => sun(420, 330, 104) + clouds("var(--c-cloud)", "var(--c-cloud)") +
  cut(p("M-200 420l190-120 130 80 170-150 190 170 150-110 200 150 180-160 390 160v500H-200z", "var(--hill-1)")) +
  cut(p("M-200 520c150-90 300-110 440-60 160 56 260 10 420-30s400 20 740 60v400H-200z", "var(--hill-2)")) +
  from(3, tower(330, 520, .72, "var(--c-3)")) + from(4, tower(962, 540, .8, "var(--c-1)")) +
  cut(p("M-200 640c200-80 440-140 800-130s520 60 800 110v300H-200z", "var(--hill-3)")) +
  path("M590 512c0 70-80 80-110 150-24 56-90 80-100 150h460c-10-80-70-90-90-150-24-70-100-80-100-150z") + at(620, 536, .98, hall) +
  agave(230, 690, 1.25, "var(--c-leaf2)") + from(1, cactus(1010, 680, 1.1)) + from(2, agave(470, 664, .62, "var(--c-3)") + agave(830, 676, .66, "var(--c-3)")) +
  from(5, cut(`<path d="M-40 60Q600 330 1240 50" fill="none" stroke="var(--c-white)" stroke-width="4"/>` + Array.from({ length: 15 }, (_, i) => { const t = (i + .5) / 15, x = -40 + 1280 * t, y = 60 * (1 - t) ** 2 + 660 * t * (1 - t) + 50 * t * t; return at(x, y, 1, p("M-32 0h64v44l-10.7 12-10.7-12-10.6 12-10.6-12-10.7 12L-32 44z", `var(--c-${i % 3 + 1})`) + bloom(0, 22, 15, 6, "var(--hill-1)")); }).join(""))) +
  cut(p("M-200 780c200-70 420-60 620-30s500 0 980-40v300H-200z", "var(--c-near)")) + agave(90, 800, 1.5, "var(--c-leaf2)") + agave(1120, 800, 1.6, "var(--c-leaf2)");

/* ---------- Talavera: the pueblo over the bay ---------- */
const tiles = (x, y, k, s) => Array.from({ length: k }, (_, i) => box(x + i * s, y, s, s, i % 2 ? "var(--c-1)" : "var(--c-white)") + bloom(x + i * s + s / 2, y + s / 2, s * .5, 4, i % 2 ? "var(--c-2)" : "var(--c-1)")).join("");
const bell = (x) => cut(box(x - 34, -270, 68, 270, "var(--c-white)") + tiles(x - 34, -196, 4, 17) + box(x - 42, -278, 84, 14, "var(--c-2)", 4)) + p(`M${x - 17}-206v-28a17 17 0 0 1 34 0v28z`, "var(--c-1)") + c(x, -218, 9, "var(--c-2)") + cut(p(`M${x - 36}-278c0-34 14-54 36-54s36 20 36 54z`, "var(--c-1)") + box(x - 3, -356, 6, 26, "var(--c-2)"));
const church = bell(-124) + bell(124) + cut(p("M-74-214c0-62 28-104 74-104s74 42 74 104z", "var(--c-1)") + [-40, 0, 40].map((x) => p(`M${x} -216c${-x * .1 - 6}-30 ${-x * .5 - 4}-62 ${-x * .8}-86 ${-x * .1 + 8} 24 ${x * .3 + 6} 56 ${-x * -.8 + 6 - x * .8} 86z`, "var(--c-white)", 'opacity=".55"')).join("") + box(-4, -346, 8, 30, "var(--c-2)")) +
  cut(p("M-92 0v-206c30 0 40-30 92-30s62 30 92 30V0z", "var(--c-white)") + tiles(-88, -30, 8, 22) + box(-92, -206, 0, 0, "none")) + cut(p("M-34 0v-82a34 34 0 0 1 68 0V0z", "var(--c-door)")) + `<g class="lit">${c(0, -164, 22, "var(--c-glass)")}</g>` + bloom(0, -164, 26, 8, "var(--c-1)", "var(--c-2)");
const casa = (x, y, w, h, f, t = "var(--c-2)") => at(x, y, 1, cut(box(0, -h, w, h, f) + scallop(-6, -h - 8, w + 12, 10, Math.max(3, Math.round(w / 22)), t) + p(`M${w * .16} 0v-44a15 15 0 0 1 30 0V0z`, "var(--c-door)")) + `<g class="lit">${box(w * .6, -h * .62, w * .22, h * .26, "var(--c-glass)", 3)}</g>`);
const nopal = (x, y, s) => at(x, y, s, cut(["0 -44 30 46", "-40 -100 24 36", "36 -112 26 40", "2 -140 22 32"].map((e, i) => { const [a, b, rx, ry] = e.split(" "); return `<ellipse cx="${a}" cy="${b}" rx="${rx}" ry="${ry}" fill="${i % 2 ? "var(--c-leaf2)" : "var(--c-leaf)"}" transform="rotate(${[0, -22, 20, 4][i]} ${a} ${b})"/>`; }).join("") + c(-46, -140, 9, "var(--c-3)") + c(44, -156, 9, "var(--c-3)") + c(4, -176, 9, "var(--c-3)")));
const es = () => sun(260, 170, 58) + clouds("var(--c-white)", "var(--c-white)") + sea(410) + from(4, boat(190, 470, .85)) +
  cut(p("M420 460c80-90 160-160 270-150 150 14 200 60 330 40s220-60 380 0v600H380z", "var(--hill-1)")) +
  casa(846, 440, 92, 78, "var(--c-3)") + from(3, casa(950, 424, 84, 92, "var(--c-wall2)", "var(--c-1)") + casa(1046, 440, 96, 80, "var(--c-2)", "var(--c-3)")) + casa(1000, 506, 110, 84, "var(--c-white)", "var(--c-3)") +
  cut(p("M-200 640c200-40 360-130 560-150 300-30 700-10 1040 10v500H-200z", "var(--hill-2)")) +
  path("M560 516c10 60-60 70-60 140 0 50-60 80-70 150h380c-10-60-80-90-70-150 10-60 40-90 20-140z") + at(660, 526, .98, church) +
  casa(396, 548, 104, 92, "var(--c-2)", "var(--c-3)") + from(1, casa(860, 560, 116, 100, "var(--c-wall2)", "var(--c-1)")) + from(5, casa(292, 566, 96, 84, "var(--c-3)", "var(--c-1)")) +
  puff(228, 660, 1.1, "var(--c-tree)", "var(--c-white)") + from(2, puff(1046, 668, 1.12, "var(--c-tree)", "var(--c-white)")) +
  cut(p("M-200 780c220-90 420-70 600-30s420 20 640-20 260 0 360 30v200H-200z", "var(--hill-3)")) + nopal(110, 790, 1.3) + nopal(1096, 800, 1.35);

const DRAW = { en, geo, es };
/** The hour decides the light: night from 19:30 to 6:00, or say it yourself with night: true. */
export const isNight = (d = new Date()) => { const h = d.getHours() + d.getMinutes() / 60; return h >= 19.5 || h < 6; };

export function Scene(side = "en", { grow = 5, night = isNight() } = {}) {
  const t = document.createElement("div");
  t.className = `scene${night ? " night" : ""}`;
  t.dataset.side = side; t.dataset.grow = grow; t.setAttribute("aria-hidden", "true");
  t.innerHTML = `<svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">${DRAW[side]()}</svg>`;
  t.querySelectorAll(".grown").forEach((g) => { if (+g.dataset.g > grow) g.remove(); });
  return t;
}
