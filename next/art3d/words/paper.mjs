/* Scissors and paper for draw.mjs: flat shapes on a coloured ground, with petals cut out, in the colours of the word boards' drawings.
   Everything returns a piece of svg. The page is 400 x 400. */
export const T = "#037f7c", M = "#e0056f", B = "#2551f5", O = "#fb6e14", Y = "#fdc101", P = "#380a30", W = "#fff", G = "#12984a", S = "#e9a15e", S2 = "#c97a3e", H = "#451523", L = "#ffe39a", K = "#f8b8cf";
const n1 = (v) => String(Math.round(v * 10) / 10);
const at = (x, y, rot = 0, s = 1) => `transform="translate(${n1(x)} ${n1(y)})${rot ? ` rotate(${n1(rot)})` : ""}${s !== 1 ? ` scale(${s})` : ""}"`;
export const p = (d, f, more = "") => `<path d="${d}" fill="${f}"${more ? " " + more : ""}/>`;
export const st = (d, c, w, more = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${more ? " " + more : ""}/>`;
export const c = (x, y, r, f) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${f}"/>`;
export const e = (x, y, rx, ry, f, rot = 0) => `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(rx)}" ry="${n1(ry)}" fill="${f}"${rot ? ` transform="rotate(${rot} ${n1(x)} ${n1(y)})"` : ""}/>`;
export const ring = (x, y, rx, ry, f, w, rot = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="none" stroke="${f}" stroke-width="${w}"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ""}/>`;
export const r = (x, y, w, h, f, q = 0, rot = 0) => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" rx="${q}" fill="${f}"${rot ? ` transform="rotate(${rot} ${n1(x + w / 2)} ${n1(y + h / 2)})"` : ""}/>`;
export const g = (x, y, rot, s, ...k) => `<g ${at(x, y, rot, s)}>${k.flat(9).join("")}</g>`;
/** A cut-out petal from r0 to r1, pointing up, round and wide at its end. */
export const petal = (r0, r1, w) => { const h = w / 2, y = r1 - h, m = r1 - r0; return `M0 ${n1(-r0)}C${n1(h * 0.45)} ${n1(-r0 - m * 0.28)} ${n1(h)} ${n1(-r0 - m * 0.42)} ${n1(h)} ${n1(-y)}A${n1(h)} ${n1(h)} 0 0 0 ${n1(-h)} ${n1(-y)}C${n1(-h)} ${n1(-r0 - m * 0.42)} ${n1(-h * 0.45)} ${n1(-r0 - m * 0.28)} 0 ${n1(-r0)}Z`; };
/** n petals spread over an angle: a corner of a cut-out. */
export const fan = (x, y, R, f, n, spread, rot = 0, w = 0.36, r0 = 0.24) => `<g ${at(x, y)} fill="${f}">` + Array.from({ length: n }, (_, i) => `<path d="${petal(R * r0, R, R * w)}" transform="rotate(${n1(rot + (n > 1 ? -spread / 2 + (spread * i) / (n - 1) : 0))})"/>`).join("") + "</g>";
export const flower = (x, y, R, f, n = 8, dot = f) => fan(x, y, R, f, n, 360 - 360 / n, 0, n > 6 ? 0.36 : 0.46, 0.26) + c(x, y, R * 0.15, dot);
export const star = (x, y, R, f) => fan(x, y, R, f, 5, 288, 0, 0.6, 0.02);
/** The flower in the hair. */
export const bloom = (x, y, R, f = M, eye = Y) => `<g ${at(x, y)} fill="${f}">` + Array.from({ length: 6 }, (_, i) => `<circle cx="0" cy="${n1(-R * 0.58)}" r="${n1(R * 0.4)}" transform="rotate(${i * 60})"/>`).join("") + `<circle r="${n1(R * 0.5)}"/></g>` + c(x, y, R * 0.27, eye);
/** The three little marks that say "look". */
export const spark = (x, y, rot = 40, R = 62, f = W) => fan(x, y, R, f, 3, 64, rot, 0.27, 0.34);
export const steam = (x, y, s = 1, f = W, flip = 1) => `<path transform="translate(${x} ${y}) scale(${s * flip} ${s})" d="M0 0C-24-16-14-34 4-46 20-57 20-72 8-88 34-78 42-54 22-36 8-24 2-16 0 0Z" fill="${f}"/>`;
/** Scallops along a bottom edge, for a path that goes from right (x1) to left (x0). */
export const scal = (x1, x0, n) => { const w = (x1 - x0) / n; return `a${n1(w / 2)} ${n1(w / 2)} 0 0 1 ${n1(-w)} 0`.repeat(n); };
export const leaf = (x, y, len, rot, f = G, vein = W) => g(x, y, rot, 1, p(`M0 0C${n1(len * 0.42)} ${n1(-len * 0.2)} ${n1(len * 0.42)} ${n1(-len * 0.75)} 0 ${-len}C${n1(-len * 0.42)} ${n1(-len * 0.75)} ${n1(-len * 0.42)} ${n1(-len * 0.2)} 0 0Z`, f), vein ? fan(0, -len * 0.2, len * 0.52, vein, 3, 84, 0, 0.26, 0.2) : "");
export const dots = (x, y, dx, n, R, f) => Array.from({ length: n }, (_, i) => c(x + dx * i, y, R, f)).join("");
export const rays = (x, y, r0, r1, w, n, f) => fan(x, y, r1, f, n, 360 - 360 / n, 0, w / r1, r0 / r1);

/* ---------- people ---------- */
/** A face from the front, about 100 high around 0,0. hair: w long, m short, g girl, b boy, a baby. mood: joy, sad, cry, smile; asleep, oh (surprised), shout, tense, yum, sour. */
export function head(x, y, s, hair, mood = "joy", o = {}) {
  const top = { w: p("M-51 6C-56-74 56-74 51 6C42-14 14-22 2-44C-8-22-40-14-51 6Z", H), g: p("M-50 0C-54-72 54-72 50 0C34-30-34-30-50 0Z", H), m: p("M-52 0C-60-34-50-58-24-62C0-76 42-66 50-42C56-28 54-14 51 0C45-12 42-22 38-30C18-20-16-20-36-30C-42-22-47-12-52 0Z", H), b: p("M-52 0C-60-46-34-68 0-66C36-68 60-44 52 0C44-14 40-24 34-34C22-24 6-34-4-28C-18-20-30-28-38-28C-42-18-47-10-52 0Z", H), a: st("M-4-52C-20-74 8-84 13-68C15-58 4-57 2-64", H, 8) }[hair];
  const eyes = mood === "asleep" ? st("M-32 4q11 10 22 0M32 4q-11 10-22 0", H, 6) : mood === "oh" || mood === "shout" ? c(-21, 2, 9, H) + c(21, 2, 9, H) + c(-18, -1, 3, "#fff") + c(24, -1, 3, "#fff") : mood === "tense" ? c(-21, 5, 12, "#fff") + c(21, 5, 12, "#fff") + c(-18, 6, 6, H) + c(24, 6, 6, H) : mood === "sour" ? st("M-33-4L-15 5L-33 13M33-4L15 5L33 13", H, 6) : mood === "smile" ? c(-21, 3, 7, H) + c(21, 3, 7, H) : mood === "sad" ? c(-21, 7, 7, H) + c(21, 7, 7, H) : mood === "cry" ? st("M-32 5q11 9 22 0M32 5q-11 9-22 0", H, 6) : st("M-32 6q11-14 22 0M32 6q-11-14-22 0", H, 6);
  const brows = mood === "oh" ? st("M-33-20q10-9 21-3M33-20q-10-9-21-3", H, 5) : mood === "shout" ? st("M-36-18L-13-10M36-18L13-10", H, 6) : mood === "sad" || mood === "cry" || mood === "tense" ? st("M-36-7L-16-17M36-7L16-17", H, 6) : st("M-33-13q10-9 19-3M33-13q-10-9-19-3", H, 5);
  const mouth = mood === "asleep" ? st("M-9 30q9 7 18 0", H, 6) : mood === "oh" ? e(0, 34, 12, 14, H) + e(0, 41, 7, 6, M) : mood === "shout" ? e(0, 33, 19, 18, H) + e(0, 43, 12, 7, M) : mood === "tense" ? st("M-20 33q7-9 13 0t13 0t13 0", H, 6) : mood === "sour" ? e(0, 32, 8, 7, H) + st("M-17 24q6 8 0 16M17 24q-6 8 0 16", S2, 5) : mood === "yum" ? st("M-22 24q22 18 44 0", H, 6) + p("M4 31C3 52 26 50 22 27Z", M) : mood === "sad" ? st("M-15 35q15-15 30 0", H, 6) : mood === "cry" ? p("M-19 40C-17 16 17 16 19 40Z", H) + p("M-11 40C-8 31 8 31 11 40Z", M) : mood === "smile" ? st("M-19 23q19 19 38 0", H, 6) : p("M-23 20C-15 47 15 47 23 20Z", H) + p("M-13 33C-6 26 6 26 13 33C6 42-6 42-13 33Z", M);
  return g(x, y, 0, s, hair === "g" ? c(-60, -26, 23, H) + c(60, -26, 23, H) : "", r(-15, 34, 30, 40, S2, 8), c(-50, 8, 10, S), c(50, 8, 10, S), p("M-48-8C-48-66 48-66 48-8C50 32 26 56 0 56C-26 56-50 32-48-8Z", S), o.beard ? p("M-49 6C-46 62-20 70 0 70C20 70 46 62 49 6C42 18 32 14 20 13C8 9-8 9-20 13C-32 14-42 18-49 6Z", H) : "", top, eyes, brows,
    o.beard ? p("M-16 27C-9 42 9 42 16 27Z", W) : e(-33, 21, 8, 5.5, O) + e(33, 21, 8, 5.5, O) + mouth, st("M0 5q6 7-2 8", S2, 4), o.flower ? bloom(-42, -42, 27, o.flower) : "", o.ear ? c(-51, 25, 7, Y) + c(51, 25, 7, Y) : "", mood === "cry" ? p("M-34 14C-48 36-46 48-34 48C-22 48-20 36-34 14Z", W) + p("M34 14C48 36 46 48 34 48C22 48 20 36 34 14Z", W) : "", o.over || "");
}
/** Head and shoulders, in a white blouse with flowers in colour f. The shoulders run off the page. */
export const person = (x, y, s, hair, f, mood, o = {}) => g(x, y, 0, s, hair === "w" ? p("M-56-20C-64 20-66 60-72 92C-40 108 40 108 72 92C66 60 64 20 56-20Z", H) : "",
  p("M-100 190C-100 104-78 80-26 66C-14 86 14 86 26 66C78 80 100 104 100 190Z", o.coat || W), o.plain ? "" : flower(0, 126, 27, f) + flower(-58, 122, 18, f, 6) + flower(58, 122, 18, f, 6), head(0, 0, 1, hair, mood, o), o.front || "");

/* ---------- pieces used more than once ---------- */
export const bowl = (y, f, fl) => p(`M62 ${y}H338C336 ${y + 78} 286 ${y + 118} 200 ${y + 118}C114 ${y + 118} 64 ${y + 78} 62 ${y}Z`, f) + r(140, y + 112, 120, 20, f, 8) + flower(200, y + 54, 40, fl) + fan(116, y + 40, 32, fl, 3, 80, -50) + fan(284, y + 40, 32, fl, 3, 80, 50);
export const house = (x, y, w, h, wall, roof, door) => r(x, y, w, h, wall, 6) + p(`M${x - 14} ${y + 6}L${x + w / 2} ${n1(y - h * 0.62)}L${x + w + 14} ${y + 6}Z`, roof) + p(`M${n1(x + w / 2 - w * 0.13)} ${y + h}V${n1(y + h * 0.6)}a${n1(w * 0.13)} ${n1(w * 0.13)} 0 0 1 ${n1(w * 0.26)} 0V${y + h}Z`, door);
export const win = (x, y, s, f) => r(x, y, s, s, f, 3) + r(x + s + 4, y, s, s, f, 3) + r(x, y + s + 4, s, s, f, 3) + r(x + s + 4, y + s + 4, s, s, f, 3);
export const awning = (x0, x1, y, h, n, a, b) => { const w = (x1 - x0) / n; return Array.from({ length: n }, (_, i) => p(`M${n1(x0 + w * i)} ${y}h${n1(w)}v${h}a${n1(w / 2)} ${n1(w / 2)} 0 0 1 ${n1(-w)} 0Z`, i % 2 ? b : a)).join(""); };
export const paint = (f) => p("M70 226C44 176 82 104 146 112C166 62 250 58 276 104C338 96 368 160 336 206C366 262 318 318 262 298C226 344 150 338 132 292C92 296 62 262 70 226Z", f) + c(346, 300, 20, f) + c(62, 312, 13, f) + c(330, 78, 11, f);

/** A whole small person: the head at 0,-104, the body around 0,0, the feet near 0,120. arms and legs: [path, path], hands and shoes: [[x, y], ...]. */
export const figure = (x, y, s, hair, mood, { top = M, legs = ["M-14 40V108", "M14 40V108"], shoes = [[-20, 112], [20, 112]], arms = ["M-32-28L-54 30", "M32-28L54 30"], hands = [[-56, 38], [56, 38]], pants = B, skirt, behind = "", front = "", o = {} } = {}) => g(x, y, 0, s, behind,
  hair === "w" ? p("M-42-120C-50-90-52-60-56-34C-30-24 30-24 56-34C52-60 50-90 42-120Z", H) : "",
  legs.map((d) => st(d, pants, 24)), shoes.map(([a, b]) => e(a, b, 21, 12, P)), arms.map((d) => st(d, top, 23)), hands.map(([a, b]) => c(a, b, 14, S)),
  skirt ? p("M-34 20H34L56 74H-56Z", skirt) : "", p("M-36-40C-36-56 36-56 36-40L32 46H-32Z", top), flower(0, -4, 22, W), head(0, -104, 0.8, hair, mood, o), front);
/** Capital letters made of strokes, about 80 wide and 100 high: letters("ABC", x, y, scale, colour, width). */
const ABC = { A: "M6 100L40 0L74 100M20 66H60", B: "M14 0V100H44C80 100 80 48 44 48H14M44 48C74 48 74 0 44 0H14", C: "M72 18C52-10 8-4 8 50C8 104 52 110 72 82", E: "M68 0H14V100H68M14 48H58", F: "M68 0H14V100M14 48H58", H: "M12 0V100M68 0V100M12 48H68", I: "M40 0V100", L: "M14 0V100H66", O: "M40 0C-4 0-4 100 40 100C84 100 84 0 40 0Z", S: "M68 16C50-10 12-4 14 24C16 52 70 44 70 74C70 106 22 108 8 82", T: "M6 0H74M40 0V100", W: "M4 0L22 100L40 30L58 100L76 0", Z: "M10 0H70L10 100H70" };
export const letters = (word, x, y, s, f, w = 16, gap = 100) => [...word].map((l, i) => g(x + i * gap * s, y, 0, s, st(ABC[l], f, w))).join("");
/** Paper money, a coin, a tag, a box, a cat that sits, a speech bubble. */
export const note = (x, y, rot = 0, s = 1) => g(x, y, rot, s, r(-92, -48, 184, 96, W, 9), r(-82, -38, 164, 76, G, 5), c(0, 0, 27, W), flower(0, 0, 21, G), fan(-68, 0, 22, W, 3, 80, 90), fan(68, 0, 22, W, 3, 80, -90));
export const coin = (x, y, R) => c(x, y, R, O) + c(x, y - R * 0.12, R * 0.94, Y) + ring(x, n1(y - R * 0.12), n1(R * 0.7), n1(R * 0.7), O, n1(R * 0.09)) + flower(x, y - R * 0.12, R * 0.46, O, 6);
export const DOLLAR = "M213 100C206 91 188 92 188 103C188 116 213 108 213 122C213 133 193 134 186 124M200 86V138";
export const dollar = (x, y, s, f, w = 8) => g(x, y, 0, s, `<g transform="translate(-200 -112)">${st(DOLLAR, f, w)}</g>`);
export const box = (x, y, w, h, f, tape = W) => r(x, y, w, h, f, 8) + r(x + w / 2 - 13, y, 26, h, tape) + flower(x + w * 0.24, y + h * 0.62, w * 0.15, W, 6) + flower(x + w * 0.76, y + h * 0.62, w * 0.15, W, 6);
export const cat = (x, y, s, f = O, body = true) => g(x, y, 0, s, body ? st("M46 84C96 92 100 40 80 22", f, 18) + p("M-46 100C-54 40-34 0 0 0C34 0 54 40 46 100Z", f) + e(-20, 98, 19, 12, W) + e(20, 98, 19, 12, W) + flower(0, 58, 22, W, 6) : "",
  p("M-56-84L-24-66C-10-72 10-72 24-66L56-84C62-50 62-34 56-20C46 14-46 14-56-20C-62-34-62-50-56-84Z", f), p("M-47-68L-32-58L-46-46ZM47-68L32-58L46-46Z", K), st("M-34-30q9-11 18 0M34-30q-9-11-18 0", H, 5.5), e(0, -8, 20, 13, W), p("M-7-16H7L0-8Z", H), st("M-9-3q5 6 9 0q4 6 9 0", H, 4), st("M-50-16L-72-20M-50-8L-72-6M50-16L72-20M50-8L72-6", W, 4), st("M0-66V-52M-13-64V-54M13-64V-54", H, 5));
export const say = (x, y, w, h, f, tail = -1) => r(x, y, w, h, f, Math.min(h / 2, 34)) + p(tail < 0 ? `M${x + w * 0.2} ${y + h - 14}L${x + w * 0.1} ${y + h + 34}L${x + w * 0.46} ${y + h - 6}Z` : `M${x + w * 0.8} ${y + h - 14}L${x + w * 0.9} ${y + h + 34}L${x + w * 0.54} ${y + h - 6}Z`, f);
/** Seeds of paper thrown in the air: [x, y, colour]. */
export const confetti = (list) => list.map(([x, y, f], i) => r(x - 7, y - 4, 14, 8, f, 3, (i * 47) % 180)).join("");
export const car = (x, y, s, f, flip = 1) => g(x, y, 0, 1, `<g transform="scale(${flip * s} ${s})">`, p("M-84 24C-92-6-70-14-46-16C-30-44-14-48 10-48C36-48 48-34 60-16C84-14 92 0 88 24Z", f), p("M-30-16C-20-34-12-38-2-38V-16ZM8-38C28-38 36-30 46-16H8Z", W), r(-92, 14, 184, 14, W, 7), c(-48, 28, 20, P), c(48, 28, 20, P), c(-48, 28, 8, W), c(48, 28, 8, W), c(80, 4, 6, Y), "</g>");
