/* The stove: cook a dish with your hands in about ten seconds. Pure, like line.js: input() and step(dt).
   Every dish is three short steps picked from: chop, stir, heat, blend, pour, press. Nothing can go wrong: a step always finishes,
   and the stars (1 to 3) only say how nicely it went. Stars change nothing in the rules: the dish, its cost and what it feeds are v90's. */
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

/* What each dish's hands do. In the order a cook would. */
export const STEPS = {
  dish_salsa: ["chop", "heat", "blend"], dish_guacamole: ["chop", "chop", "press"], dish_tamales: ["stir", "press", "heat"], dish_pozole: ["chop", "stir", "heat"],
  dish_hot_chocolate: ["chop", "heat", "stir"], dish_cafe_de_olla: ["heat", "stir", "pour"], dish_fruit_cup: ["chop", "chop", "pour"], dish_pumpkin_pie: ["stir", "press", "heat"],
  dish_mushroom_soup: ["chop", "stir", "heat"], dish_berry_jam: ["press", "stir", "heat"], dish_bouquet: ["chop", "press", "pour"], dish_elote: ["heat", "press", "pour"],
  dish_nopal_salad: ["chop", "heat", "stir"], dish_chiles_rellenos: ["press", "stir", "heat"], dish_mango_smoothie: ["chop", "blend", "pour"], dish_corn_tortillas: ["stir", "press", "heat"],
  dish_flan: ["stir", "pour", "heat"], dish_berry_pie: ["press", "stir", "heat"], dish_herb_tea: ["chop", "heat", "pour"], dish_honey_bread: ["stir", "press", "heat"]
};
export const stepsOf = (dish) => STEPS[dish] || ["chop", "stir", "heat"];

/* chop:  tap in time with the knife's swing; 5 cuts. A tap in the bright part of the swing is a clean cut.
   stir:  draw circles (or press the arrows); 4 turns. Smooth is good.
   heat:  hold to raise the flame, let go in the golden part; it stays there by itself.
   blend: hold until the line, let go. pour: hold to pour, let go at the mark. press: three slow presses. */
export const CUTS = 5, TURNS = 4, PRESSES = 3;
export function createStove(dish, { rnd = Math.random } = {}) {
  const kinds = stepsOf(dish);
  const g = { dish, kinds, i: 0, kind: kinds[0], t: 0, done: false, scores: [], held: false, n: 0, level: 0, swing: 0, angle: 0, turned: 0, zone: [0.62, 0.86], good: 0, on: null, settled: 0 };
  const begin = () => {
    g.kind = kinds[g.i]; g.t = 0; g.n = 0; g.level = 0; g.swing = 0; g.turned = 0; g.good = 0; g.held = false; g.settled = 0;
    const at = 0.6 + rnd() * 0.18; g.zone = [at, at + (g.kind === "heat" ? 0.2 : 0.16)];
  };
  const finish = (score) => {
    g.scores.push(clamp(score)); g.on?.("step", score);
    if (++g.i >= kinds.length) { g.i = kinds.length; g.done = true; g.on?.("done"); } else begin();
  };
  begin();
  /* Down and up of a finger, a mouse or the space bar. */
  g.press = () => {
    if (g.done || g.held || g.settled) return; g.held = true;
    if (g.kind === "chop") { const clean = Math.abs(g.swing) < 0.45; g.n++; if (clean) g.good++; g.on?.("cut", clean); if (g.n >= CUTS) g.settled = 0.35; }
    if (g.kind === "press") g.level = 0;
  };
  g.release = () => {
    if (!g.held) return; g.held = false;
    if (g.done || g.settled) return;
    if (g.kind === "press") { if (g.level < 0.25) return; g.n++; if (g.level >= 0.7) g.good++; g.on?.("press", g.level >= 0.7); if (g.n >= PRESSES) g.settled = 0.35; }
    else if (g.kind !== "chop" && g.kind !== "stir" && g.level > 0.2) { const [a, b] = g.zone, l = g.level; g.good = l >= a && l <= b ? 1 : clamp(1 - Math.min(Math.abs(l - a), Math.abs(l - b)) * 3, 0.2); g.on?.("level", g.good === 1); g.settled = 0.6; }
  };
  /* Stirring: how far the spoon moved, in turns (from the pointer's angle or 1/8 for each arrow key). */
  g.turn = (d) => { if (g.done || g.kind !== "stir" || g.settled) return; d = clamp(Math.abs(d), 0, 0.25); g.turned += d; g.angle += d; if (d < 0.12) g.good += d; if (g.turned >= TURNS) g.settled = 0.35; };
  g.step = (dt) => {
    if (g.done) return;
    dt = Math.min(dt, 0.1); g.t += dt;
    if (g.settled) { g.settled -= dt; if (g.settled <= 0) { g.settled = 0; finish(score()); } return; }
    if (g.kind === "chop") g.swing = Math.sin(g.t * 4.2);
    else if (g.kind === "press") g.level = g.held ? clamp(g.level + dt * 1.6) : clamp(g.level - dt * 4);
    else if (g.kind !== "stir" && g.held) { g.level = clamp(g.level + dt * (g.kind === "heat" ? 0.42 : 0.5)); if (g.level >= 1) g.release(); }
  };
  const score = () => (g.kind === "chop" ? g.good / CUTS : g.kind === "press" ? g.good / PRESSES : g.kind === "stir" ? g.good / TURNS : g.good);
  /* 1 to 3 stars from the three steps. */
  Object.defineProperty(g, "stars", { get: () => { const m = g.scores.reduce((a, b) => a + b, 0) / (g.scores.length || 1); return m >= 0.85 ? 3 : m >= 0.5 ? 2 : 1; } });
  return g;
}
/* A cook with steady hands, for the tests. */
export function cookThrough(g, dt = 1 / 30, limit = 60) {
  let t = 0;
  while (!g.done && t < limit) {
    if (g.settled) g.release();
    else if (g.kind === "chop") { if (g.held) g.release(); else if (Math.abs(g.swing) < 0.2 && g.t > 0.2) g.press(); }
    else if (g.kind === "stir") g.turn(dt * 1.6);
    else if (g.kind === "press") { if (!g.held && g.level === 0) g.press(); else if (g.level > 0.8) g.release(); }
    else if (!g.held) g.press(); else if (g.level > (g.zone[0] + g.zone[1]) / 2) g.release();
    g.step(dt); t += dt;
  }
  return t;
}
