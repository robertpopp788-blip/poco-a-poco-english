/* How bodies move. No clips and no files: every pose is a small function over the same 18 bones, so everybody can do everything.
   Bones rest upright, so a pose is only turns (radians) and one shift of the hips:
     x + = the end of a hanging arm or leg goes back, - = forward; a head or trunk nods forward with +
     z + = the left arm lifts out to the side (the right one with -);  y = turns left (+)
   Three layers: standing, walking or running (by speed), then what is held (sit, carry, fish, sleep), then a move played once (wave).
   Moves that only need the arms and head play while walking. Plain numbers, no three.js: tests run it in node. */
export const BONES = ["hips", "chest", "head", "armL", "foreL", "armR", "foreR", "legL", "legR", "tail", "earL", "earR", "eyes", "happy", "mouth", "open", "browL", "browR"];
const I = Object.fromEntries(BONES.map((b, i) => [b, i * 3])), N = BONES.length * 3, X = N, Y = N + 1, Z = N + 2, SIZE = N + 3;
const { sin, cos, abs, max, min, PI, exp } = Math, TAU = PI * 2;
const ease = (k, dt) => 1 - exp(-k * dt), soft = (x) => (x = max(0, min(1, x)), x * x * (3 - 2 * x));
const hump = (u) => sin(PI * max(0, min(1, u))); // up and down again
const hops = (u, n) => abs(sin(PI * n * u));

/* add(pose, "armL", x, y, z) */
const add = (p, b, x = 0, y = 0, z = 0) => { const i = I[b]; p[i] += x; p[i + 1] += y; p[i + 2] += z; };
const arms = (p, x, z = 0, fx = 0, fz = 0) => { add(p, "armL", x, 0, z); add(p, "armR", x, 0, -z); add(p, "foreL", fx, 0, fz); add(p, "foreR", fx, 0, -fz); };

/* ---------- moves: { s: seconds, full: legs too, face, reach: how much the [left, right] arm stretches (big heads, short arms), run(p, u 0..1, t seconds, body) } ---------- */
const TWO = {
  wave: { s: 1.9, face: "happy", reach: [0, 1.3], run(p, u, t) { add(p, "armR", -0.2, 0, -1.42); add(p, "foreR", 0, 0, -0.5 + 0.42 * sin(t * 11)); add(p, "head", 0, 0, -0.12); add(p, "chest", 0, 0, 0.05); } },
  cheer: { s: 1.7, full: true, face: "laugh", reach: [1.35, 1.35], run(p, u, t, b) { arms(p, -0.2, 1.75, 0, 0.2 + 0.2 * sin(t * 14)); p[Y] += 0.2 * b * hops(u, 3) * (1 - u * 0.4); add(p, "legL", 0, 0, 0.12); add(p, "legR", 0, 0, -0.12); add(p, "head", -0.14); } },
  clap: { s: 1.8, face: "happy", run(p, u, t) { const c = 0.5 + 0.5 * sin(t * 17); arms(p, -1.15, -0.1 - 0.42 * c, -0.35, -0.3 * c); add(p, "head", 0.05, 0, 0.07 * sin(t * 4)); } },
  dance: { s: 4.4, full: true, face: "happy", run(p, u, t, b) {
    const a = t * 7.2, s = sin(a); p[X] += 0.06 * b * s; p[Y] += 0.045 * b * abs(cos(a)); add(p, "hips", 0, 0.32 * sin(a / 2), 0.1 * s); add(p, "chest", 0, 0, -0.12 * s); add(p, "head", 0, 0, 0.13 * s);
    add(p, "armL", -0.5, 0, 1.1 + 0.75 * s); add(p, "armR", -0.5, 0, -1.1 + 0.75 * s); add(p, "foreL", -0.7); add(p, "foreR", -0.7); add(p, "legL", -0.32 * max(0, s)); add(p, "legR", -0.32 * max(0, -s)); } },
  bow: { s: 1.6, run(p, u) { const k = soft(u * 3) * soft((1 - u) * 3); add(p, "chest", 0.5 * k); add(p, "head", 0.12 * k); add(p, "armR", -0.7 * k, 0, 0.55 * k); add(p, "foreR", -0.8 * k); add(p, "armL", 0.5 * k); } },
  laugh: { s: 2, face: "laugh", run(p, u, t) { add(p, "chest", -0.12 + 0.05 * sin(t * 19)); add(p, "head", -0.22 + 0.05 * sin(t * 19 + 1)); arms(p, -0.75, -0.25, -0.95, -0.35); } },
  cry: { s: 2.4, face: "sad", run(p, u, t) { add(p, "head", 0.4 + 0.03 * sin(t * 15)); add(p, "chest", 0.16); arms(p, -1.5, -0.12, -1.05, -0.35); } },
  point: { s: 1.9, reach: [1, 1.3], run(p, u) { const k = soft(u * 5); add(p, "armR", -1.35 * k, 0, -0.62 * k); add(p, "head", 0, -0.12 * k); add(p, "chest", 0, 0.12 * k); add(p, "armL", 0.15, 0, 0.12); } },
  shrug: { s: 1.5, reach: [1.15, 1.15], run(p, u) { const k = soft(u * 4) * soft((1 - u) * 4); arms(p, -0.55 * k, 0.55 * k, -0.75 * k, 0.75 * k); add(p, "head", 0, 0, 0.24 * k); p[Y] += 0; } },
  spin: { s: 1.05, full: true, face: "happy", reach: [1.2, 1.2], run(p, u, t, b) { add(p, "hips", 0, TAU * soft(u)); p[Y] += 0.16 * b * hump(u); arms(p, -0.1, 1.35 * hump(u)); add(p, "legL", 0, 0, 0.1); add(p, "legR", -0.35 * hump(u)); } },
  high5: { s: 1.5, face: "happy", reach: [1, 1.3], run(p, u) { const k = soft(u * 4), hit = hump((u - 0.4) * 5) * (u > 0.4 && u < 0.6 ? 1 : 0); add(p, "armR", -1.5 * k + 0.2 * hit, 0, -1.05 * k); add(p, "foreR", -0.5 * k, 0, 0); add(p, "chest", 0.1 * hit, 0.16 * k); add(p, "head", -0.14 * k); } },
  hug: { s: 2.2, face: "happy", run(p, u) { const k = soft(u * 3.2) * soft((1 - u) * 3.5); arms(p, -1.35 * k, 0.32 * k - 0.45 * k * soft(u * 3 - 0.6), -0.35 * k, -0.55 * k); add(p, "chest", 0.1 * k); add(p, "head", 0.08 * k, 0, 0.22 * k); } },
  nod: { s: 0.9, run(p, u) { add(p, "head", 0.26 * abs(sin(u * TAU))); } },
  no: { s: 1, run(p, u) { add(p, "head", 0.05, 0.42 * sin(u * TAU * 1.5) * (1 - u * 0.4)); } },
  think: { s: 2.4, face: "think", run(p, u) { const k = soft(u * 4) * soft((1 - u) * 5); add(p, "armR", -1.25 * k, 0, 0.35 * k); add(p, "foreR", -1.35 * k, 0, 0.3 * k); add(p, "head", -0.1 * k, 0.2 * k, 0.16 * k); add(p, "armL", -0.35 * k, 0, -0.2 * k); add(p, "foreL", -1.0 * k, 0, -0.4 * k); } },
  surprise: { s: 1.1, full: true, face: "open", reach: [1.2, 1.2], run(p, u, t, b) { p[Y] += 0.1 * b * hump(u * 2.6) * (u < 0.385 ? 1 : 0); arms(p, -0.35, 0.95, -0.5, 0.5); add(p, "head", -0.12); } },
  give: { s: 1.5, face: "happy", run(p, u) { const k = soft(u * 4) * soft((1 - u) * 4); arms(p, -1.25 * k, -0.18 * k, -0.2 * k, -0.2 * k); add(p, "chest", 0.14 * k); add(p, "head", 0.1 * k, 0, 0.1 * k); } },
  jump: { s: 0.75, full: true, face: "happy", run(p, u, t, b) { p[Y] += 0.3 * b * hump(u); arms(p, -0.3, 1.2 * hump(u)); add(p, "legL", -0.5 * hump(u)); add(p, "legR", 0.35 * hump(u)); } },
  cast: { s: 1.0, run(p, u) { const back = soft(u * 3.4) * (1 - soft((u - 0.42) * 6)); add(p, "armR", -1.5 * back + 0.25 * (1 - back)); add(p, "chest", -0.16 * back + 0.1 * soft((u - 0.42) * 6) * (1 - u)); } },
  pull: { s: 0.9, face: "laugh", run(p, u) { const k = hump(u); arms(p, -0.55 * k, 0, -0.4 * k); add(p, "chest", -0.26 * k); add(p, "head", -0.1 * k); } },
  pick: { s: 0.9, full: true, run(p, u, t, b) { const k = hump(u); add(p, "chest", 0.75 * k); add(p, "head", -0.25 * k); arms(p, -0.55 * k); p[Y] -= 0.07 * b * k; add(p, "legL", -0.4 * k); add(p, "legR", 0.25 * k); } },
  // the foot meets the ball half a second in
  kick: { s: 1.05, full: true, reach: [1.15, 1.15], run(p, u, t, b) { const back = soft(t / 0.3) * (1 - soft((t - 0.34) / 0.14)), hit = soft((t - 0.36) / 0.14) * (1 - soft((u - 0.62) * 3.2)); add(p, "legR", 0.95 * back - 1.35 * hit); add(p, "legL", 0.12 * hit); add(p, "chest", 0.14 * back - 0.2 * hit); add(p, "head", 0.12 * back); arms(p, 0.1, 0.55 * max(back, hit)); add(p, "armL", -0.7 * hit); add(p, "armR", 0.6 * hit); p[Y] += 0.04 * b * hit; } },
  // both arms over the head and down
  hit: { s: 1.1, full: true, face: "laugh", reach: [1.2, 1.2], run(p, u, t) { const up = soft(u * 4) * (1 - soft((u - 0.4) * 7)), down = soft((u - 0.42) * 7) * (1 - soft((u - 0.72) * 4)); arms(p, -2.75 * up - 0.75 * down, -0.18 * (up + down), -0.35 * up); add(p, "chest", -0.2 * up + 0.34 * down, 0.35 * up - 0.4 * down); add(p, "head", -0.15 * up + 0.08 * down); add(p, "legL", -0.25 * down); add(p, "legR", 0.2 * down); } }
};
const FOUR = {
  hop: { s: 1.2, full: true, face: "happy", run(p, u, t, b) { const h = hops(u, 2); p[Y] += 0.2 * b * h; add(p, "hips", -0.16 * cos(u * TAU * 2)); add(p, "armL", -0.5 * h); add(p, "armR", -0.5 * h); add(p, "legL", 0.5 * h); add(p, "legR", 0.5 * h); add(p, "tail", 0, 0.5 * sin(t * 18)); } },
  wave: { s: 1.6, face: "happy", run(p, u, t) { add(p, "armR", -1.5 + 0.3 * sin(t * 12)); add(p, "head", -0.12, 0, 0.16); add(p, "tail", 0, 0.4 * sin(t * 15)); } },
  bow: { s: 1.7, full: true, face: "happy", run(p, u, t, b) { const k = soft(u * 4) * soft((1 - u) * 4); add(p, "hips", 0.36 * k); add(p, "armL", -1.15 * k); add(p, "armR", -1.15 * k); add(p, "legL", -0.36 * k); add(p, "legR", -0.36 * k); add(p, "head", -0.4 * k); p[Y] += 0.02 * b * k; add(p, "tail", 0, 0.5 * sin(t * 16)); } },
  spin: { s: 1, full: true, face: "happy", run(p, u, t, b) { add(p, "hips", 0, TAU * soft(u)); p[Y] += 0.14 * b * hump(u); } },
  nod: TWO.nod, no: TWO.no,
  pat: { s: 1.9, face: "happy", run(p, u, t) { add(p, "head", 0.1, 0, 0.2 * sin(t * 5)); add(p, "tail", 0, 0.55 * sin(t * 15)); add(p, "earL", 0, 0, 0.25); add(p, "earR", 0, 0, -0.25); } },
  eat: { s: 2.6, full: true, face: "happy", run(p, u, t) { const k = soft(u * 5) * soft((1 - u) * 5); add(p, "head", (0.62 + 0.09 * sin(t * 13)) * k); add(p, "chest", 0.12 * k); add(p, "tail", 0, 0.4 * sin(t * 12)); } }
};
TWO.pat = { s: 1.9, face: "happy", run(p, u, t) { add(p, "head", 0.1, 0, 0.2 * sin(t * 5)); arms(p, 0, 0.35 + 0.12 * sin(t * 12)); } };
TWO.eat = { s: 2.4, face: "happy", run(p, u, t) { const k = soft(u * 5) * soft((1 - u) * 5); arms(p, -1.5 * k, -0.15 * k, -0.9 * k, -0.3 * k); add(p, "head", (0.12 + 0.05 * sin(t * 14)) * k); } };
TWO.hop = TWO.jump;
export const MOVES = Object.keys(TWO);

/* ---------- what is held until it's put down ---------- */
const HOLD = {
  /* o.h: how high the seat is, in metres (0 = the ground) */
  sit: { still: true, two(p, b, o, leg) { p[Y] += (o.h || 0) - leg + 0.1 * b; add(p, "legL", -1.45, 0, 0.12); add(p, "legR", -1.45, 0, -0.12); arms(p, -0.3, -0.12, -0.35, -0.12); add(p, "chest", 0.04); },
    four(p, b, o) { p[Y] += (o.h || 0) - 0.09 * b; add(p, "hips", -0.5); add(p, "legL", -0.72); add(p, "legR", -0.72); add(p, "armL", 0.5); add(p, "armR", 0.5); add(p, "head", 0.42); } },
  sleep: { still: true, face: "sleep", two(p, b, o, leg, t) { p[Y] += (o.h || 0) - leg + 0.1 * b; add(p, "legL", -1.45, 0, 0.12); add(p, "legR", -1.45, 0, -0.12); add(p, "chest", 0.2 + 0.03 * sin(t * 1.6)); add(p, "head", 0.42, 0, 0.12); arms(p, -0.35, -0.15, -0.4, -0.2); },
    four(p, b, o, leg, t) { p[Y] += (o.h || 0) - 0.13 * b; add(p, "armL", -1.35); add(p, "armR", -1.35); add(p, "legL", -1.35, 0, 0.3); add(p, "legR", -1.35, 0, -0.3); add(p, "head", 0.24 + 0.02 * sin(t * 1.7), 0, 0.1); add(p, "chest", 0.05 + 0.02 * sin(t * 1.7)); } },
  carry: { two(p) { arms(p, -1.05, -0.16, -0.5, -0.12); add(p, "chest", -0.05); }, four() {} },
  fish: { two(p, b, o, leg, t) { add(p, "armR", -0.62 + 0.02 * sin(t * 1.5), 0, 0.16); add(p, "foreR", -0.35); add(p, "armL", -0.95, 0, -0.42); add(p, "foreL", -0.55, 0, -0.4); add(p, "chest", 0.03, 0.08); add(p, "head", 0.08, -0.06); }, four() {} }
};
export const HOLDS = Object.keys(HOLD);

export class Animator {
  /* bones: 18 things with position, rotation {x,y,z}, scale (three's Bones, or plain objects in a test), in the order of BONES.
     info: from cast.json (stance "quad" | "biped" | "float", else a person). seed: so a crowd doesn't blink together. */
  constructor(bones, info = {}, seed = 0) {
    this.b = bones; this.quad = info.stance === "quad"; this.float = info.stance === "float"; this.pet = !!info.pet; this.beak = !!info.beak;
    this.rest = { x: bones[0].position.x, y: bones[0].position.y, z: bones[0].position.z };
    this.leg = max(0.02, bones[0].position.y + bones[7].position.y); // how long the legs are
    this.k = this.pet ? 0.56 : this.leg / 0.34; // everything measured in metres shrinks with the body
    this.now = new Float32Array(SIZE); this.to = new Float32Array(SIZE); this.lay = new Float32Array(SIZE);
    this.phase = seed * 1.7; this.time = seed * 3.1; this.w = 0; this.run = 0; this.lean = 0;
    this.blink = 1.5 + (seed * 1.37) % 3; this.peek = 4 + (seed * 2.3) % 6; this.look = 0; this.lookTo = 0; this.still = 0;
    this.held = null; this.holdW = 0; this.move = null; this.moodName = ""; this.face = { eyes: 1, happy: 0, open: 0 };
    this.reach = [1, 1]; this.sp = { y: 0, vy: 0, ear: 0, ev: 0, tail: 0, tv: 0 }; this.snap = true;
  }
  /** One move. Resolves true at its end, false when another took its place. */
  play(name, { slow = 1 } = {}) {
    const def = (this.quad || this.float ? FOUR[name] || (TWO[name] ? FOUR.hop : null) : TWO[name]);
    this.move?.done(false); this.move = null;
    if (HOLD[name]) { this.hold(name); return Promise.resolve(true); }
    if (!def) return Promise.resolve(false);
    if (def.full && this.held && HOLD[this.held.name].still) this.hold(null);
    return new Promise((done) => { this.move = { name, def, t: 0, s: def.s * slow, w: 0, done }; });
  }
  /** Sit, sleep, carry or fish until hold(null). */
  hold(name, o = {}) { this.held = name && HOLD[name] ? { name, o } : null; if (name) this.lastHeld = this.held; this.still = 0; }
  mood(x) { this.moodName = x || ""; }

  update(dt, m = {}) {
    dt = min(dt, 0.1); const { now, to, lay, k, quad } = this, calm = !!m.reduce, speed = m.speed || 0;
    if (!calm) this.time += dt; const t = this.time;
    // how much walking, how much running
    this.w += (min(1, speed / 1.6) - this.w) * ease(16, dt); this.run += ((m.run || 0) - this.run) * ease(8, dt);
    const w = this.w < 0.004 ? 0 : this.w, run = this.run;
    if (speed > 0.05) { this.phase += dt * TAU * (0.95 + 0.34 * speed) * (this.pet ? 1.35 : 1 / Math.sqrt(k)); this.still = 0; } else this.still += dt;
    if (speed > 0.6 && this.held && HOLD[this.held.name].still) this.hold(null); // she got up
    to.fill(0);
    if (w < 1) { lay.fill(0); this.#stand(lay, t, m, calm); mix(to, lay, 1 - w); }
    if (w > 0) { lay.fill(0); this.#walk(lay, this.phase, run, m, calm); mix(to, lay, w); }
    // held
    this.holdW += ((this.held ? 1 : 0) - this.holdW) * ease(this.held ? 9 : 12, dt);
    const h = this.held || (this.holdW > 0.01 ? this.lastHeld : null); let face = null;
    if (h) { const def = HOLD[h.name]; lay.fill(0); def[quad || this.float ? "four" : "two"](lay, k, h.o, this.leg, calm ? 0 : t); if (def.still) mix(to, lay, this.holdW, 1 - this.holdW); else mix(to, lay, this.holdW); if (this.held) face = def.face; }
    // sitting and talked to: the head and shoulders turn to her, the seat stays as it is
    this.gaze = (this.gaze || 0) + ((m.gaze || 0) - (this.gaze || 0)) * ease(9, dt); if (abs(this.gaze) > 0.01) { add(to, "chest", 0, this.gaze * 0.35); add(to, "head", 0, this.gaze * 0.65); }
    // a move
    const mv = this.move;
    if (mv) {
      mv.t += dt; const u = min(1, mv.t / mv.s), v = soft(mv.t / 0.16) * soft((mv.s - mv.t) / 0.24);
      lay.fill(0); mv.def.run(lay, calm ? 0.45 : u, calm ? 0 : mv.t, k);
      if (mv.name === "spin") { const y = lay[I.hips + 1]; lay[I.hips + 1] = 0; mix(to, lay, v); to[I.hips + 1] += y; if (u >= 1) now[I.hips + 1] -= TAU; } else mix(to, lay, v);
      face = mv.def.face || face;
      if (u >= 1) { this.move = null; mv.done(true); }
    }
    // a little lag makes it soft; legs keep up more tightly than arms
    const fast = this.snap ? 1 : ease(26, dt), slow = this.snap ? 1 : ease(15, dt); this.snap = false;
    for (let i = 0; i < SIZE; i++) now[i] += (to[i] - now[i]) * (i >= I.legL && i < I.tail || i >= N || i < 3 ? fast : slow);
    this.#swing(dt, m, calm);
    this.#write(dt, t, m, face, calm);
  }
  #stand(p, t, m, calm) {
    const b = calm ? 0 : sin(t * 1.9), { k } = this;
    // now and then a look to the side
    if (!calm && t > this.peek) { this.lookTo = this.lookTo ? 0 : (sin(t * 12.9) > 0 ? 1 : -1) * 0.38; this.peek = t + (this.lookTo ? 1.6 : 5 + 5 * abs(sin(t * 7.7))); }
    this.look += ((m.talking || this.move ? 0 : this.lookTo) - this.look) * 0.08;
    add(p, "head", 0.012 * b, this.look); add(p, "chest", 0.014 * b);
    if (this.float) { p[Y] += calm ? 0 : 0.05 * k * sin(t * 1.7); for (const [i, l] of ["legL", "legR", "armL", "armR", "tail"].entries()) add(p, l, calm ? 0 : 0.16 * sin(t * 1.7 - 0.9 - i * 0.4), 0, calm ? 0 : 0.1 * sin(t * 1.3 + i)); }
    else if (this.quad) {
      add(p, "tail", 0, calm ? 0 : 0.14 * sin(t * 2.3));
      if (this.still > 5 && !this.move) HOLD.sit.four(p, k * soft((this.still - 5) * 2), {}, this.leg); // small animals sit down when nothing happens
    } else arms(p, 0.02 * b, 0.015 * b, -0.08);
    if (m.talking && !this.float && !this.quad) {
      const a = calm ? 0 : sin(t * 5.1), c = calm ? 0 : sin(t * 3.3 + 1); add(p, "head", 0.05 * a, 0.05 * c, 0.05 * c); add(p, "armR", -0.42 - 0.18 * a, 0, -0.08); add(p, "foreR", -0.75 - 0.25 * a, 0, -0.18 * c); add(p, "armL", -0.12 - 0.08 * c); add(p, "foreL", -0.3 - 0.12 * c);
    }
  }
  #walk(p, a, run, m, calm) {
    const { k } = this, s = sin(a), c = cos(a), hold = this.held && !HOLD[this.held.name].still ? 0.25 : 1;
    if (this.float) { p[Y] += calm ? 0 : 0.05 * k * sin(a * 0.4); add(p, "hips", 0.2 + 0.2 * run); for (const l of ["legL", "legR", "armL", "armR", "tail"]) add(p, l, 0.5 + 0.2 * sin(a * 0.6 + l.length)); return; }
    if (this.quad) { // a trot: legs in diagonal pairs; a gallop when it runs
      const A = 0.62 + 0.3 * run, g = run * 0.9; add(p, "armL", A * s); add(p, "legR", A * sin(a + g)); add(p, "armR", -A * sin(a - g * 0.5)); add(p, "legL", -A * sin(a + g * 1.4));
      p[Y] += calm ? 0 : (0.045 + 0.06 * run) * k * abs(c); add(p, "hips", (calm ? 0 : 0.05 + 0.1 * run) * sin(a * 2)); add(p, "head", -0.04 * sin(a * 2) - 0.1 * run); add(p, "tail", 0.15, 0.22 * s); return;
    }
    const waddle = this.pet || this.leg < 0.2 ? 1 : 0, A = 0.72 + 0.38 * run;
    add(p, "legL", A * s); add(p, "legR", -A * s);
    p[Y] += calm ? 0 : ((0.05 + 0.055 * run) * abs(c) - 0.035 * (1 - run)) * k;
    add(p, "hips", 0.05 + 0.13 * run, -0.12 * s, (waddle ? 0.15 : 0.035) * c); add(p, "chest", 0.02 + 0.06 * run, 0.2 * s, waddle ? 0 : -0.03 * c); add(p, "head", -0.05 - 0.12 * run, -0.08 * s, waddle ? -0.08 * c : 0);
    add(p, "armL", -A * 0.95 * s * hold, 0, 0.06 + 0.1 * run); add(p, "armR", A * 0.95 * s * hold, 0, -0.06 - 0.1 * run);
    const f = (0.28 + 1.05 * run) * hold; add(p, "foreL", -f - 0.2 * max(0, s)); add(p, "foreR", -f - 0.2 * max(0, -s)); add(p, "tail", 0.1 * abs(c), 0.18 * s);
    this.lift = c;
  }
  /* Ears, braids and tails follow late. */
  #swing(dt, m, calm) {
    const s = this.sp, y = this.now[Y], v = this.snap ? 0 : (y - s.y) / max(dt, 0.004); s.y = y;
    if (calm) { s.ear = s.tail = 0; return; }
    const pull = (x, vel, to, st, da) => { vel += ((to - x) * st - vel * da) * dt; return [x + vel * dt, vel]; };
    const push = max(-0.5, min(0.5, v / (this.k || 1) * 0.16)), wind = min(0.4, (m.speed || 0) * 0.045);
    [s.ear, s.ev] = pull(s.ear, s.ev, wind + push, 150, 13); [s.tail, s.tv] = pull(s.tail, s.tv, push * 0.7 + wind * 0.4, 90, 11);
    this.lean += (max(-0.16, min(0.16, -(m.turn || 0) * (m.speed || 0) * 0.006)) - this.lean) * ease(9, dt);
  }
  #write(dt, t, m, face, calm) {
    const { b, now, sp, k } = this;
    for (let i = 0; i < 12; i++) { const r = b[i].rotation, j = i * 3; r.x = now[j]; r.y = now[j + 1]; r.z = now[j + 2]; }
    b[0].position.x = this.rest.x + now[X]; b[0].position.y = this.rest.y + now[Y]; b[0].position.z = this.rest.z + now[Z]; b[0].rotation.z += this.lean;
    b[9].rotation.x += sp.tail; b[10].rotation.x += sp.ear; b[11].rotation.x += sp.ear;
    const long = this.move?.def.reach; for (const i of [0, 1]) { this.reach[i] += ((long && !this.pet ? long[i] : 1) - this.reach[i]) * ease(13, dt); const a = b[i ? 5 : 3].scale; a.x = a.y = a.z = this.reach[i]; }
    // the leg that swings forward is lifted a little
    const lift = this.quad || this.float ? 0 : 0.2 * this.w * (this.lift || 0); b[7].scale.y = 1 - max(0, -lift); b[8].scale.y = 1 - max(0, lift);
    // the face
    const f = this.face, mood = face || (m.talking ? "" : this.moodName); let eyes = 1, open = 0, happy = 0;
    if (!calm && t > this.blink) { eyes = 0.08; if (t > this.blink + 0.12) this.blink = t + 2.2 + 2.6 * abs(sin(t * 5.3)); }
    if (mood === "happy" || mood === "laugh") happy = 1;
    if (mood === "sleep" || mood === "sleepy") eyes = mood === "sleep" ? 0.07 : min(eyes, 0.55);
    if (mood === "laugh" || mood === "open") open = 1;
    if (m.talking) open = calm ? 0.6 : max(0, 0.45 + 0.55 * sin(t * 17) * cos(t * 6.1));
    f.eyes += (eyes - f.eyes) * ease(45, dt); f.open += (open - f.open) * ease(30, dt); f.happy = happy;
    const O = 0.001, put = (i, x, y) => { b[i].scale.x = b[i].scale.z = x; b[i].scale.y = y; };
    put(12, happy ? O : 1, happy ? O : max(0.06, f.eyes)); put(13, happy ? 1 : O, happy ? 1 : O);
    if (this.beak) { b[15].rotation.x = 0.4 * f.open; put(15, 1, 1); } else { const on = f.open > 0.14; put(14, on ? O : 1, on ? O : 1); put(15, on ? 1 : O, on ? 0.35 + 0.65 * f.open : O); }
    const br = mood === "sad" || mood === "cry" ? 0.32 : mood === "think" ? 0.12 : 0, up = mood === "open" || mood === "laugh" ? 0.018 * k : 0;
    b[16].rotation.z = -br; b[17].rotation.z = br; b[16].position.y = (this.by ??= b[16].position.y) + up; b[17].position.y = this.by + up;
  }
}
/* to += lay * w; with keep, what was there before counts keep times. */
function mix(to, lay, w, keep = 1) { for (let i = 0; i < SIZE; i++) to[i] = to[i] * keep + lay[i] * w; }
