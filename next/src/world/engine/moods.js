// The few colours everything is made of. No three.js here: the loading picture uses them too.
// top, horizon: the sky. sun: sunlight (moonlight at night). shade: light in the shadows, from above.
// bounce: light from below. shallow, deep: the sea. sand: the sea where it touches the beach.
// [colour, strength] or a plain colour.
const MOODS = {
  cozy: {
    noon:  { top: "#62b4f0", horizon: "#e2f4f8", sun: ["#fff0d6", 0.72], shade: ["#c6cdf5", 0.66], bounce: ["#ffdcc8", 0.5], shallow: "#7fe3d6", deep: "#3a9bdc", sand: "#d9f3dc", cloud: "#ffffff" },
    gold:  { top: "#8fa4ea", horizon: "#ffd6b0", sun: ["#ffb87c", 0.86], shade: ["#c9b0ea", 0.6], bounce: ["#ffb9a4", 0.46], shallow: "#9fdccf", deep: "#6a8bd6", sand: "#ffe3c4", cloud: "#ffd2c2" },
    dawn:  { top: "#8db6ee", horizon: "#ffd9d6", sun: ["#ffcfae", 0.76], shade: ["#cbbcf0", 0.62], bounce: ["#ffc6c6", 0.46], shallow: "#a2e2da", deep: "#6d9be0", sand: "#ffe9dc", cloud: "#ffdfe0" },
    night: { top: "#18215c", horizon: "#5b72c4", sun: ["#b4c8ff", 0.5], shade: ["#7384e0", 0.56], bounce: ["#7a6cc8", 0.34], shallow: "#4aa3c8", deep: "#1f3f92", sand: "#6fb8d8", cloud: "#6b7cc8" },
  },
  fiesta: {
    noon:  { top: "#2e9df0", horizon: "#d8f3f2", sun: ["#fff0cc", 0.78], shade: ["#bfd0f5", 0.62], bounce: ["#ffdcae", 0.5], shallow: "#4fe0c8", deep: "#1c8bd2", sand: "#d3f5d2", cloud: "#ffffff" },
    gold:  { top: "#7d93e8", horizon: "#ffc98f", sun: ["#ffab5e", 0.9], shade: ["#c8a5e6", 0.58], bounce: ["#ffab85", 0.46], shallow: "#7fd8c0", deep: "#4b7fd0", sand: "#ffdcae", cloud: "#ffc7a4" },
    dawn:  { top: "#74b0f0", horizon: "#ffd9c0", sun: ["#ffcc9c", 0.8], shade: ["#c6bcf0", 0.6], bounce: ["#ffc8b0", 0.46], shallow: "#84e2d2", deep: "#4f97de", sand: "#ffe6cc", cloud: "#ffe0d2" },
    night: { top: "#101f5e", horizon: "#3f74c0", sun: ["#a8ccff", 0.52], shade: ["#5f86dc", 0.56], bounce: ["#7768c4", 0.34], shallow: "#2fa8c0", deep: "#143f8e", sand: "#5cc0d0", cloud: "#5684c8" },
  },
  talavera: {
    noon:  { top: "#2f7fe0", horizon: "#e6f1f4", sun: ["#fff0d2", 0.8], shade: ["#bccaf6", 0.62], bounce: ["#ffd3b4", 0.52], shallow: "#5cd8dc", deep: "#2a78cf", sand: "#dcf0dc", cloud: "#ffffff" },
    gold:  { top: "#7f86e0", horizon: "#ffc3a0", sun: ["#ff9f66", 0.9], shade: ["#c39ce2", 0.6], bounce: ["#ffa183", 0.48], shallow: "#93cfd0", deep: "#5c78cc", sand: "#ffd2b4", cloud: "#ffbda6" },
    dawn:  { top: "#7ea6ea", horizon: "#ffd2cc", sun: ["#ffc4a0", 0.8], shade: ["#c6b4ee", 0.6], bounce: ["#ffbfb4", 0.46], shallow: "#93dcdc", deep: "#5f8edc", sand: "#ffe0d2", cloud: "#ffd8d4" },
    night: { top: "#1a1c60", horizon: "#5a62c0", sun: ["#b8bcff", 0.52], shade: ["#7478dc", 0.56], bounce: ["#8464bc", 0.36], shallow: "#4a96cc", deep: "#22358e", sand: "#74acd8", cloud: "#6c70c4" },
  },
  sea: {
    noon:  { top: "#3d9fee", horizon: "#dcf2f6", sun: ["#fff2da", 0.76], shade: ["#c2d0f6", 0.64], bounce: ["#d4ecf0", 0.5], shallow: "#58d6d2", deep: "#1f7fcb", sand: "#c6f0e0", cloud: "#ffffff" },
    gold:  { top: "#8496e6", horizon: "#ffcda2", sun: ["#ffb070", 0.9], shade: ["#c8a9e8", 0.6], bounce: ["#ffb8a0", 0.44], shallow: "#86cfca", deep: "#4f78cc", sand: "#ffdcb8", cloud: "#ffcbb2" },
    dawn:  { top: "#84b2ee", horizon: "#ffdcd0", sun: ["#ffcfac", 0.78], shade: ["#c8bef0", 0.6], bounce: ["#ffccc4", 0.44], shallow: "#8cdcd8", deep: "#5692de", sand: "#ffe6da", cloud: "#ffe2de" },
    night: { top: "#121c56", horizon: "#4a6cc0", sun: ["#b0caff", 0.52], shade: ["#6680dc", 0.56], bounce: ["#5c70c4", 0.34], shallow: "#3c98c4", deep: "#163788", sand: "#5cb0d4", cloud: "#5e78c4" },
  },
  indoor: {
    noon:  { top: "#f3d9c4", horizon: "#f6e2d0", sun: ["#fff0dc", 0.6], shade: ["#f0e2ee", 0.66], bounce: ["#ffdcc4", 0.6], shallow: "#fff", deep: "#fff", sand: "#fff", cloud: "#fff" },
    gold:  { top: "#e9bfa4", horizon: "#f2cdb0", sun: ["#ffc48c", 0.74], shade: ["#eac8dc", 0.6], bounce: ["#ffc4a4", 0.56], shallow: "#fff", deep: "#fff", sand: "#fff", cloud: "#fff" },
    dawn:  { top: "#efd0c4", horizon: "#f6dcd2", sun: ["#ffdcc0", 0.62], shade: ["#eed6ea", 0.62], bounce: ["#ffd0c4", 0.56], shallow: "#fff", deep: "#fff", sand: "#fff", cloud: "#fff" },
    night: { top: "#3a2c55", horizon: "#4c3a68", sun: ["#ffcf94", 0.62], shade: ["#b89cd8", 0.52], bounce: ["#ffb486", 0.42], shallow: "#fff", deep: "#fff", sand: "#fff", cloud: "#fff" },
  },
};
const lin = v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
const srgb = v => v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055;
export function parse(c) { // -> linear [r, g, b]
  const [hex, k = 1] = Array.isArray(c) ? c : [c], s = hex.slice(1), w = s.length === 3 ? [...s].map(x => x + x) : s.match(/../g);
  return w.map(x => lin(parseInt(x, 16) / 255) * k);
}
export const css = c => "#" + c.map(v => Math.round(srgb(Math.max(0, Math.min(1, v))) * 255).toString(16).padStart(2, "0")).join("");

/** A mood name, or { base, noon: {...}, night: {...} } with changes. */
export function mood(m = "cozy") {
  const o = typeof m === "string" ? { base: m } : m, base = MOODS[o.base] || MOODS.cozy, out = { name: o.base || "cozy", indoor: o.base === "indoor" };
  for (const k of ["noon", "gold", "dawn", "night"]) {
    out[k] = {};
    for (const [n, c] of Object.entries({ ...base[k], ...o[k] })) out[k][n] = parse(c);
  }
  return out;
}
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** The colours right now. */
export function air(m, time) {
  const warm = time.morning ? m.dawn : m.gold, out = {};
  for (const k in m.noon) out[k] = mix(mix(m.noon[k], warm[k], Math.min(1, time.warmth * 1.1)), m.night[k], time.darkness * (1 - time.warmth * 0.35));
  // One light in the sky at a time: the sun fades out before the moon fades in, so shadows never swing across.
  const d = time.darkness, moon = d > 0.5;
  const dim = m.indoor ? 1 : Math.min(1, Math.abs(d - 0.5) * 4);
  out.sun = out.sun.map(v => v * dim);
  const p = Math.max(0, Math.min(1, (time.hour - time.sunrise) / (time.sunset - time.sunrise)));
  let dir = m.indoor ? [0.45, 1.1, 0.7] : moon ? [-0.62, 0.8, 0.5] : [-0.85 + 1.7 * p, 1.12 - 0.62 * time.warmth, 0.78];
  const l = Math.hypot(...dir);
  out.dir = dir.map(v => v / l);
  out.moon = moon && !m.indoor ? Math.min(1, (d - 0.5) * 4) : 0;
  out.night = d;
  return out;
}
