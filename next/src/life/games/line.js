/* The line: one small fishing game for the pier and for La Reina. Pure: no page, no clock. The view calls press(), release() and
   step(dt) and draws what it finds here.

   Pier:  hold to swing the rod, let go to cast. The bobber lands; a cast near a fish shadow bites sooner. Small dips are nibbles:
          pulling on one only scares it for a moment. When the bobber goes under, pull within the window. Then hold to reel, let go
          when it runs. At the pier the line never breaks: too tight only gives some line back.
   Deep:  the captain finds the fish (no cast). Same pull, then v90's fight with v90's numbers: the line can break.
   What bites is decided by the old odds before the game starts (roll/deepRoll below). Skill never changes the odds. */

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

/* v90's odds: rarity weights 20, 10, 3, 1. */
export function roll(fish, rnd = Math.random) {
  let n = rnd() * fish.reduce((a, f) => a + f.weight, 0);
  return fish.find((f) => (n -= f.weight) < 0) || fish[fish.length - 1];
}
/* v90's deep sea: weights by day or night, the weight of the fish, the meals and stars it is worth. */
export function deepRoll(list, night, rnd = Math.random) {
  const time = night ? "night" : "day";
  let n = rnd() * list.reduce((a, f) => a + f[time], 0);
  const fish = list.find((f) => (n -= f[time]) < 0) || list[list.length - 1], kg = Math.round(fish.min + (fish.max - fish.min) * rnd() ** 1.4);
  return { fish, kg, meals: kg >= 100 ? 3 : kg >= 40 ? 2 : 1, stars: fish.shape === "marlin" || fish.shape === "sail" ? 3 : 1 };
}

/* How a fish plays at the pier: seconds of steady reeling, how often and how long it runs. */
const PLAY = { common: { reel: 2.6, every: 2.6, run: 0.7 }, uncommon: { reel: 3.6, every: 2.3, run: 0.9 }, rare: { reel: 5, every: 2.1, run: 1.1 }, legendary: { reel: 7, every: 2, run: 1.25 } };
export const WINDOW = 1.8, DEEP_LIMIT = 45;

export function createLine({ deep = false, rarity = "common", golden = false, rnd = Math.random } = {}) {
  const play = PLAY[rarity] || PLAY.common;
  const g = {
    phase: deep ? "wait" : "ready", deep, golden, held: false, t: 0, // t: seconds in this phase
    swing: 0, cast: 0, shadows: [], near: false, wait: 0, dips: [], dip: 0, early: 0,
    tension: 0.2, progress: 0, running: false, slips: 0, on: null
  };
  const to = (phase) => { g.phase = phase; g.t = 0; g.on?.(phase); };
  const newShadows = () => { g.shadows = [0.28 + rnd() * 0.24, 0.62 + rnd() * 0.3].map((x) => ({ x, size: 0.7 + rnd() * 0.6 })); };
  /* When it bites and where the false dips are. Dips never come in the last 0.7 s, so a dip and the bite can't be confused. */
  const settle = () => {
    g.wait = deep ? 1.6 + rnd() * 1.6 : g.near ? 2 + rnd() * 1.2 : 3 + rnd() * 3;
    g.dips = []; const n = deep ? 0 : g.wait > 4 ? 2 : g.wait > 2.4 ? 1 : 0;
    for (let i = 0; i < n; i++) g.dips.push(0.7 + ((g.wait - 1.6) * (i + rnd() * 0.7)) / n);
    g.dip = 0;
  };
  newShadows(); if (deep) settle();

  g.press = () => {
    if (g.held) return; g.held = true;
    if (g.phase === "ready") { g.swing = 0; to("swing"); }
    else if (g.phase === "wait" && !deep) { if (g.t > 0.35) { g.early++; settle(); g.t = 0; g.on?.("early"); } }
    else if (g.phase === "bite") { g.tension = deep ? 0.2 : 0.25; g.progress = 0; to("play"); }
  };
  g.release = () => {
    if (!g.held) return; g.held = false;
    if (g.phase === "swing") { g.cast = clamp(g.swing, 0.12); g.near = g.shadows.some((s) => Math.abs(s.x - g.cast) < 0.1); to("fly"); }
  };
  g.again = () => { g.held = false; g.near = false; if (deep) { settle(); to("wait"); } else { newShadows(); to("ready"); } };
  g.step = (dt) => {
    dt = Math.min(dt, 0.1); g.t += dt;
    if (g.phase === "swing") { const u = (g.t / 1.1) % 2; g.swing = u < 1 ? u : 2 - u; } // there and back, so a slow finger is never punished
    else if (g.phase === "fly") { if (g.t > 0.55) { settle(); to("wait"); } }
    else if (g.phase === "wait") {
      g.dip = g.dips.reduce((a, d) => Math.max(a, 1 - Math.abs(g.t - d - 0.16) / 0.16), 0);
      if (g.t >= g.wait) { g.dip = 0; to("bite"); }
    } else if (g.phase === "bite") { if (g.t > (golden ? WINDOW + 0.8 : WINDOW)) to("away"); }
    else if (g.phase === "play") {
      if (deep) {
        // v90's numbers. The golden rod gives a little more line before it is too tight.
        g.running = (g.t + 1.9) % 4.6 < 1.9;
        g.tension = clamp(g.tension + dt * (g.held ? (g.running ? 0.81 : 0.095) : g.running ? -0.14 : -0.27) * (golden && g.held ? 0.85 : 1), 0.08);
        g.progress = clamp(g.progress + dt * (g.held && !g.running ? 0.148 : g.running ? -0.013 : -0.008));
        if (g.tension >= 1 || g.t > DEEP_LIMIT) return to("away");
      } else {
        const run = play.run * 0.8 ** g.slips, u = g.t % (play.every + run); // every hard run tires it
        g.running = u > play.every;
        g.tension = clamp(g.tension + dt * (g.held ? (g.running ? 1.05 : 0.12) : -0.75) * (golden ? 0.7 : 1), 0.1);
        g.progress = clamp(g.progress + dt * (g.held && !g.running ? 1 / play.reel : g.held ? 0 : -0.03));
        if (g.tension >= 1) { g.slips++; g.tension = 0.45; g.progress = Math.max(0, g.progress - 0.1); g.on?.("slip"); }
      }
      if (g.progress >= 1) to("land");
    }
  };
  return g;
}

/* A run played by a steady hand: used by the tests, and as the calm version for people who can't hold a button. */
export function hands(g, dt = 1 / 30, { reaction = 0.25, limit = 90 } = {}) {
  let t = 0;
  while (!["land", "away"].includes(g.phase) && t < limit) {
    if (g.phase === "ready") g.press();
    else if (g.phase === "swing" && g.shadows.some((s) => Math.abs(s.x - g.swing) < 0.05)) g.release();
    else if (g.phase === "bite" && g.t > reaction) { g.release(); g.press(); }
    else if (g.phase === "play") { if (g.running && g.held && g.tension > 0.3) g.release(); else if (!g.running && !g.held && g.tension < 0.5) g.press(); }
    g.step(dt); t += dt;
  }
  return t;
}
