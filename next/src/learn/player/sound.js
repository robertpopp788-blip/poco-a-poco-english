/* Music and answer cues, made with WebAudio (no files). Ported from v90's life/sound.js.
     music.stations(), play(id), next(), stop(), now(), auto(), island(side | null)      the island radio
     game.start(side)      a quiet beat while a round is on screen, in its side's feel. With streak 0 it is only a pulse
     game.cue(ok, streak)  right: two notes in the beat's key, on the beat, a little higher with each one in a row.
                           wrong: a very soft low tap. The band follows the streak: every few in a row an instrument joins
                           (at the next bar), a miss sends them home again
     game.scene(name)      "last" thins the band out before the last question, "dash" is quicker, null goes back
     game.finish(pct)      a flourish, then the beat fades.    game.stop()
     strike(small)         a tower bell (the clock game on the Spanish island)
     onBeat(fn)            fn(beat 0-3, heat 0-4) as each beat is heard -> off()
     volume(v?), refresh() (after a setting changed), ready()
   The beat dips while the app speaks and stops while the mic listens. Nothing plays before the first tap or key, while the page is
   hidden, or with Sounds off. Settings: S.settings.sound, gameMusic, answerSounds; S.life.sound.music, station. */
import { state, save } from "../../core/state.js";
import { talking, listening } from "../../core/speech.js";

const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
let ac, out, mus, tone0, fx, verb, hiss, cur = null, timer = 0, next = 0, n = 0, motif = null, isl = null, ducked = 1;
const G = { on: false, side: null, cues: 0, misses: 0, fin: false, fadeT: 0, run: 0, heat: 0, want: 0, scene: null };
const beats = new Set();
const rnd = (a, b) => a + Math.random() * (b - a), any = (xs) => xs[Math.floor(Math.random() * xs.length)];
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
const pref = (k) => state.S?.life?.sound?.[k];
const setting = (k) => state.S?.settings?.[k] !== false; // on unless switched off
const vol = () => { const v = pref("music"); return v == null ? 0.45 : v; };
const hidden = () => typeof document !== "undefined" && document.hidden;
const on = () => !hidden() && setting("sound");
const live = () => !!(ac && ac.state === "running");
/* The band by streak: 0 a pulse, 1 (2 in a row) bass and strum, 2 (4) hats, 3 (7) a plucked line, 4 (10) everyone. */
export const heatOf = (streak) => (streak >= 10 ? 4 : streak >= 7 ? 3 : streak >= 4 ? 2 : streak >= 2 ? 1 : 0);

function level() {
  if (!out) return;
  const t = ac.currentTime;
  out.gain.setTargetAtTime(on() ? 1 : 0, t, 0.1);
  const g = cur && cur.game; if (g && G.fin) return; // the round is over: the beat is fading out
  mus.gain.setTargetAtTime(vol() * (g ? 0.32 : 0.5) * ducked, t, ducked < 1 ? 0.06 : 0.35);
}
function keep(k, v) { const s = state.S; if (!s) return; ((s.life = s.life || {}).sound = s.life.sound || {})[k] = v; save(); }
function unlock() {
  if (!AC) return;
  if (!ac) {
    ac = new AC(); out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination);
    mus = ac.createGain(); tone0 = ac.createBiquadFilter(); tone0.type = "lowpass"; tone0.frequency.value = 18000; mus.connect(tone0); tone0.connect(out);
    fx = ac.createGain(); fx.gain.value = 0.7; fx.connect(out);
    verb = ac.createConvolver();
    const len = ac.sampleRate * 1.8, b = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    verb.buffer = b; const vg = ac.createGain(); vg.gain.value = 0.22; verb.connect(vg); vg.connect(mus);
    hiss = ac.createBuffer(1, ac.sampleRate / 2, ac.sampleRate); const h = hiss.getChannelData(0); for (let i = 0; i < h.length; i++) h[i] = Math.random() * 2 - 1;
  }
  if (ac.state !== "running" && !hidden()) ac.resume().then(level, () => {});
}
if (typeof document !== "undefined") {
  ["pointerdown", "keydown", "touchend"].forEach((e) => document.addEventListener(e, unlock, { capture: true, passive: true }));
  document.addEventListener("visibilitychange", () => { if (!ac) return; level(); if (document.hidden) ac.suspend().catch(() => {}); else ac.resume().catch(() => {}); });
}

// one note: o = { type, vol, lp, lpTo, to, vib: [rate, cents], wet, bus }
function tone(t, f, dur, o) {
  const os = ac.createOscillator(), g = ac.createGain();
  let src = os;
  os.type = o.type || "sine"; os.frequency.value = f;
  if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t + dur);
  g.gain.setValueAtTime(1e-4, t); g.gain.linearRampToValueAtTime(o.vol, t + 0.005); g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
  if (o.lp) { const x = ac.createBiquadFilter(); x.frequency.setValueAtTime(o.lp, t); if (o.lpTo) x.frequency.exponentialRampToValueAtTime(o.lpTo, t + dur); os.connect(x); src = x; }
  if (o.vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = o.vib[0]; lg.gain.value = o.vib[1]; l.connect(lg); lg.connect(os.detune); l.start(t); l.stop(t + dur); }
  src.connect(g); g.connect(o.bus || mus); if (o.wet) g.connect(verb);
  os.start(t); os.stop(t + dur + 0.05);
}
// a soft shaker or clap: a slice of noise through a band filter
function shake(t, f, dur, v) {
  const s = ac.createBufferSource(), x = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = hiss; x.type = "bandpass"; x.frequency.value = f; x.Q.value = 1.2;
  g.gain.setValueAtTime(1e-4, t); g.gain.linearRampToValueAtTime(v, t + 0.004); g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
  s.connect(x); x.connect(g); g.connect(mus); s.start(t, Math.random() * 0.3); s.stop(t + dur + 0.02);
}
const INST = {
  uke: (t, m, v) => { tone(t, hz(m), 0.5, { type: "triangle", vol: 0.09 * v, lp: 2600, lpTo: 700 }); tone(t, hz(m) * 2, 0.15, { type: "square", vol: 0.012 * v, lp: 3000 }); },
  guitar: (t, m, v) => { tone(t, hz(m), 0.7, { type: "sawtooth", vol: 0.05 * v, lp: 2200, lpTo: 500 }); tone(t, hz(m) * 1.003, 0.5, { type: "triangle", vol: 0.04 * v }); },
  marimba: (t, m, v) => { tone(t, hz(m), 0.45, { vol: 0.12 * v }); tone(t, hz(m) * 4, 0.08, { vol: 0.03 * v }); },
  box: (t, m, v) => { tone(t, hz(m), 1.2, { vol: 0.07 * v, wet: 1 }); tone(t, hz(m) * 3, 0.3, { vol: 0.015 * v }); },
  bass: (t, m, d) => tone(t, hz(m), d, { type: "triangle", vol: 0.13, lp: 500 }),
  kick: (t) => tone(t, 110, 0.22, { vol: 0.22, to: 45 })
};
const ST = [
  { id: "cozy", name: "Cozy Strings", es: "Cuerdas tranquilas", bpm: 92, beats: 8, key: 60, chords: [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]], scale: [0, 2, 4, 7, 9], inst: "uke" },
  { id: "fiesta", name: "Fiesta Guitars", es: "Guitarras de fiesta", bpm: 132, beats: 6, key: 57, chords: [[0, 3, 7], [5, 8, 12], [7, 11, 14], [0, 3, 7], [3, 7, 10], [10, 14, 17], [7, 11, 14], [0, 3, 7]], scale: [0, 2, 3, 5, 7, 8, 11], inst: "guitar" },
  { id: "talavera", name: "Talavera Marimba", es: "Marimba de Talavera", bpm: 112, beats: 6, key: 55, chords: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7], [9, 12, 16], [5, 9, 12], [2, 5, 9], [7, 11, 14]], scale: [0, 2, 4, 5, 7, 9, 11], inst: "marimba" },
  { id: "lullaby", name: "Night Music Box", es: "Caja de música", bpm: 66, beats: 6, key: 64, chords: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]], scale: [0, 2, 4, 7, 9], inst: "box" }
];
const SIDE = { en: "cozy", geo: "fiesta", es: "talavera" };
// The game beats: steady and light. cue: the scale the answer notes come from (pentatonic, so any two sound good over any chord).
const GAME = {
  en: { game: 1, bpm: 88, beats: 8, key: 60, chords: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], cue: [0, 2, 4, 7, 9], inst: "uke" },
  geo: { game: 1, bpm: 100, beats: 8, key: 57, chords: [[0, 3, 7], [5, 8, 12], [7, 10, 14], [0, 3, 7], [3, 7, 10], [5, 8, 12], [7, 11, 14], [0, 3, 7]], cue: [0, 3, 5, 7, 10], inst: "guitar" },
  es: { game: 1, bpm: 96, beats: 6, key: 55, chords: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7], [9, 12, 16], [5, 9, 12], [2, 5, 9], [7, 11, 14]], cue: [0, 2, 4, 7, 9], inst: "marimba" }
};
const LINE = [0, 2, 1, 3, 2, 4, 3, 1]; // the plucked line's steps, over the chord
function gameBeat(s, t, dt) {
  const bar = Math.floor(n / s.beats), i = n % s.beats, ch = s.chords[bar % s.chords.length].map((x) => x + s.key);
  if (!i || G.want < G.heat) G.heat = G.want; // players come in at a bar line; after a miss they stop at once
  const dash = G.scene === "dash", h = G.scene === "last" ? 0 : dash ? Math.max(2, G.heat) : G.heat, six = s.inst === "marimba";
  if (h || !(i % 2)) shake(t, 7000, 0.05, i % 2 ? 0.012 : 0.02);
  if (h >= 2) shake(t + dt / 2, 9500, 0.03, 0.008); // hats between the shakes
  if (h >= 4 && i === (six ? 3 : 4)) shake(t, 1500, 0.1, 0.045);
  if (!six) { if (i % 4 === 0) INST.kick(t); } else if (!i) INST.kick(t);
  if (s.inst === "uke") { // bass on 1 and 3, a strum on 2 and 4
    if (i % 4 === 0 && (h || !i)) INST.bass(t, ch[i ? 2 : 0] - 24, dt * 3);
    if (i % 4 === 2) [ch[1] + 12, ch[0] + 12, ch[2], ch[1]].slice(h ? 0 : 2).forEach((m, k) => INST.uke(t + k * 0.012, m, h ? 0.7 : 0.45));
    if (h >= 2 && i === 7) [ch[2], ch[0] + 12].forEach((m, k) => INST.uke(t + k * 0.01, m, 0.4));
  } else if (s.inst === "guitar") { // boom-chick, a soft clap on the chick
    if (i % 4 === 0 && (h || !i)) INST.bass(t, ch[i ? 2 : 0] - 24, dt * 2);
    if (i % 4 === 2) { ch.slice(h ? 0 : 1).forEach((m, k) => INST.guitar(t + k * 0.014, m, h ? 0.6 : 0.4)); if (h) shake(t, 1500, 0.09, 0.03); }
    if (h >= 2 && i === 7) ch.forEach((m, k) => INST.guitar(t + k * 0.01, m + 12, 0.3));
  } else { // a marimba rolling the chord in 6/8
    if (i % 3 === 0 && (h || !i)) INST.marimba(t, ch[0] - 12, 0.8);
    if (h || i % 3 === 0) INST.marimba(t, [ch[0], ch[1], ch[2], ch[1] + 12, ch[2], ch[1]][i] + 12, 0.45);
  }
  if (h >= 3) { const k = LINE[(n + bar) % 8]; INST[six ? "marimba" : "box"](t, ch[k % 3] + 12 * (1 + Math.floor(k / 3)), six ? 0.35 : 0.55); }
  if (h >= 4 && i % 2 === 0) INST.box(t + dt / 2, s.key + 24 + s.cue[(bar * 2 + i / 2) % 5], 0.4);
}
// a two-bar tune that comes back, a little changed (the radio)
function newMotif(s) {
  let d = Math.floor(rnd(2, 5));
  return Array.from({ length: s.beats * 2 }, (_, i) => (Math.random() < (i % 2 ? 0.35 : 0.65) ? (d = Math.max(0, Math.min(s.scale.length * 2 - 1, d + any([-2, -1, -1, 1, 1, 2, 0])))) : null));
}
function radioBeat(s, t, dt) {
  const bar = Math.floor(n / s.beats), i = n % s.beats, ch = s.chords[bar % s.chords.length].map((x) => x + s.key);
  if (!motif || (bar % 8 === 0 && i === 0)) motif = newMotif(s);
  if (s.inst === "uke") {
    if (i % 4 === 0) INST.bass(t, ch[0] - 12, dt * 3);
    if ([0, 3, 4, 6].includes(i)) [ch[1] + 12, ch[0] + 12, ch[2], ch[1]].forEach((m, k) => INST.uke(t + k * 0.012, m, i % 2 ? 0.6 : 1));
  } else if (s.inst === "guitar") { // oom-pah-pah
    if (i === 0) INST.bass(t, ch[0] - 12, dt * 2);
    if (i === 2 || i === 4) ch.concat(ch[0] + 12).forEach((m, k) => INST.guitar(t + k * 0.015, m, 0.8));
  } else { // marimba and music box roll the chord
    if (s.inst === "marimba" && i % 3 === 0) INST.marimba(t, ch[0] - 12, 1);
    INST[s.inst](t, [ch[0], ch[1], ch[2], ch[1] + 12, ch[2], ch[1]][i] + 12, s.inst === "box" ? 0.8 : 0.7);
  }
  const k = (bar % 2) * s.beats + i, d = motif[k];
  if (s.inst === "box" || bar % 16 < 2 || d == null || (bar % 8 === 7 && i > 2)) return; // the tune joins after two bars
  const deg = bar % 8 >= 4 && bar % 8 < 6 ? d + 2 : d, m = s.key + 12 + s.scale[deg % s.scale.length] + 12 * Math.floor(deg / s.scale.length);
  let len = 1; while (k + len < motif.length && motif[k + len] == null && len < 3) len++;
  const f = hz(m), dur = dt * len * 0.95;
  if (s.inst === "guitar") [1, Math.pow(2, -4 / 12)].forEach((r) => tone(t, f * r, dur, { type: "sawtooth", vol: 0.035, lp: 1800, vib: [5.5, 14], wet: 1 })); // trumpets in thirds
  else if (s.inst === "marimba") INST.marimba(t, m + 12, 0.8);
  else tone(t, f, dur, { vol: 0.06, vib: [5, 10], wet: 1 }); // a soft whistle
}
const bpm = () => cur.bpm * (cur.game && G.scene === "dash" ? 1.18 : 1);
function tick() {
  if (!cur || !live() || hidden()) return;
  // speech and the mic come first: the beat dips while the app talks and goes quiet while it listens
  const want = listening() ? 0 : talking() ? 0.2 : 1;
  if (want !== ducked) { ducked = want; level(); }
  const dt = 60 / bpm() / 2;
  if (next < ac.currentTime) next = ac.currentTime + 0.05;
  while (next < ac.currentTime + 0.3) {
    if (cur.game) {
      gameBeat(cur, next, dt);
      const per = cur.beats === 6 ? 3 : 2, i = n % cur.beats;
      if (beats.size && i % per === 0) { const b = i / per, h = G.heat, wait = (next - ac.currentTime) * 1000; setTimeout(() => beats.forEach((f) => f(b, h)), Math.max(0, wait)); }
    } else radioBeat(cur, next, dt);
    n++; next += dt * (n % 2 ? 1.04 : 0.96); // a little swing
  }
}
function play(s) {
  if (cur !== s) { cur = s; n = 0; motif = null; next = 0; }
  if (!timer) timer = setInterval(tick, 60);
  if (ac) level();
}
function halt() { cur = null; clearInterval(timer); timer = 0; }
function start(id, pin) { const s = ST.find((x) => x.id === id); if (!s) return false; if (pin) keep("station", id); play(s); return true; }
const info = (s) => s && { id: s.id, name: s.name, es: s.es };
export const music = {
  stations: () => ST.map(info),
  play: (id) => start(id || (cur && cur.id) || SIDE[isl] || "cozy", true),
  next() { const s = ST[(ST.indexOf(cur) + 1) % ST.length]; start(s.id, true); return info(s); },
  stop() { halt(); keep("station", "off"); },
  now: () => (cur && !cur.game ? info(cur) : null), // a game beat is not a station
  auto() { keep("station", null); music.island(isl); return info(cur); },
  island(id) { // what the island plays by itself: the radio's pick, or its own band (a game's beat is left alone)
    const p = pref("station");
    isl = id || null;
    if (cur && cur.game) return;
    if (!isl || p === "off") return halt();
    start(ST.some((s) => s.id === p) ? p : SIDE[isl] || "cozy");
  }
};

/* ---------- the learning games ---------- */
const loop = () => GAME[G.side] || GAME.en;
// the next sixteenth of the beat, if one is close; otherwise right now
function onBeatTime() {
  const now = ac.currentTime + 0.015;
  if (!cur || !cur.game || !next) return now;
  const q = 30 / bpm() / 2;
  for (let t = next - 4 * q; t < next + 2 * q; t += q) if (t >= now) return t - now < 0.1 ? t : now;
  return now;
}
export const game = {
  start(side) {
    clearTimeout(G.fadeT); clearTimeout(G.stopT); if (globalThis.navigator?.userActivation?.hasBeenActive) unlock(); // she tapped to get here
    G.side = GAME[side] ? side : "en"; G.on = true; G.fin = false; G.heat = G.want = G.run = 0; G.scene = null;
    if (tone0) tone0.frequency.setTargetAtTime(18000, ac.currentTime, 0.05);
    if (setting("gameMusic")) play(loop()); else if (cur && cur.game) halt();
  },
  /** Stops in a moment, unless another game starts: the beat goes on from one round to the next. */
  leave() { clearTimeout(G.stopT); G.stopT = setTimeout(game.stop, 250); },
  stop() { clearTimeout(G.fadeT); clearTimeout(G.stopT); G.on = false; if (cur && cur.game) { halt(); if (isl) music.island(isl); } },
  scene(name) { G.scene = name || null; },
  heat(streak) { G.run = streak; G.want = heatOf(streak); return G.want; },
  cue(ok, streak) {
    game.heat(ok ? streak || 1 : 0);
    if (!G.on || !live() || !on()) return false;
    const s = loop(), t = onBeatTime();
    if (!ok && tone0 && cur && cur.game) { // the band ducks under a blanket for a moment
      tone0.frequency.cancelScheduledValues(t); tone0.frequency.setTargetAtTime(700, t, 0.04); tone0.frequency.setTargetAtTime(18000, t + 0.9, 0.5);
    }
    if (!setting("answerSounds")) return false;
    if (!ok) { G.misses++; tone(t, 196, 0.09, { vol: 0.03, lp: 600, bus: fx }); return true; } // a soft low tap, nothing more
    G.cues++;
    const d = Math.max(0, Math.min(7, (streak || 1) - 1)), note = (k) => s.key + 24 + s.cue[k % 5] + 12 * Math.floor(k / 5);
    [d, d + 2].concat(streak >= 5 && streak % 5 === 0 ? [d + 4] : []).forEach((k, i) => {
      const at = t + i * 0.075, f = hz(note(k));
      tone(at, f, 0.38, { type: "triangle", vol: 0.16, bus: fx }); tone(at, f * 2, 0.22, { vol: 0.05, bus: fx, wet: 1 });
    });
    return true;
  },
  finish(pct) {
    if (!G.on || G.fin) return false;
    G.fin = true;
    if (setting("answerSounds") && live() && on()) {
      const s = loop(), t = onBeatTime(), big = pct == null ? false : pct >= 90, steps = big ? [0, 1, 2, 3, 4, 5, 7, 10] : [0, 2, 4, 5];
      steps.forEach((k, i) => { const f = hz(s.key + 12 + s.cue[k % 5] + 12 * Math.floor(k / 5)); tone(t + i * 0.08, f, 0.5, { type: "triangle", vol: 0.12, bus: fx, wet: 1 }); });
      if (big) s.chords[0].forEach((x) => tone(t + steps.length * 0.08, hz(s.key + 12 + x), 1.4, { vol: 0.06, bus: fx, wet: 1 }));
    }
    if (cur && cur.game && mus) { mus.gain.setTargetAtTime(0, ac.currentTime + 0.4, 0.4); G.fadeT = setTimeout(() => { if (cur && cur.game) halt(); }, 2200); }
    return true;
  },
  state: () => ({ on: G.on, side: G.side, music: !!(cur && cur.game), cues: G.cues, misses: G.misses, finished: G.fin, ducked, heat: G.heat, want: G.want, scene: G.scene })
};
/** A bell: the big one, or a small one an octave higher. */
export function strike(small) {
  if (!live() || !on() || !setting("answerSounds")) return false; const t = ac.currentTime + 0.01, f = small ? 587 : 262, d = small ? 1 : 2.2;
  [[1, 0.16, 1], [2, 0.1, 0.7], [2.41, 0.07, 0.5], [3.01, 0.05, 0.35], [4.17, 0.03, 0.2]].forEach(([k, v, l]) => tone(t, f * k, d * l, { vol: v, bus: fx, wet: 1 })); return true;
}
export function onBeat(fn) { beats.add(fn); return () => beats.delete(fn); }
export function volume(v) { if (v != null) { keep("music", Math.max(0, Math.min(1, +v || 0))); if (ac) level(); } return vol(); }
export function refresh() { if (ac) level(); if (G.on && !G.fin) { if (setting("gameMusic")) play(loop()); else if (cur && cur.game) halt(); } }
export const ready = live;
