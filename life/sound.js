/* Island sound: every sound is made right here with WebAudio. Nothing is downloaded, nothing is recorded.
   window.POCO_LIFE_SOUND
     play(name, { vol, rate, pan })  a named effect ("splash", "coin", "cat_meow"... see names()); false when silent
     names(), has(name)
     step(surface)                   one footstep: grass, sand, wood, stone, dirt, floor, water
     walk(surface | null)            footsteps at walking pace until walk(null)
     ui(kind)                        tap, open, close, toggle, error, select
     scene({ island, inside })       which bed plays: en, geo, es, home, house, farm... (the island screen sets it by itself too)
     near({ waves, market, ... })    0..1 per ambient layer, for where the player stands (1 = the island's normal mix)
     music.stations(), music.play(id), music.next(), music.stop(), music.now(), music.auto()   the radio / jukebox
     volume(kind?, value?)           kind: music, effects, ambient (0..1), saved in S.life.sound
     mute(on), muted()
     settingsHtml(), mount(el)       the three sliders (they also appear by themselves in Settings, Sound and voice)
   Quiet until the first tap or key (browsers ask for that), silent while the app is hidden or when Settings' Sounds is off.
   With reduced motion the startling ones (fireworks, thunder, horns, cheering) are softer. */
(function () {
  "use strict";
  const AC = window.AudioContext || window.webkitAudioContext;
  const DEF = { music: 0.45, effects: 0.8, ambient: 0.55 };
  const LOUD = new Set(["fireworks", "firework_launch", "thunder", "ship_horn", "horn", "car_horn", "cheer", "applause", "fanfare", "church_bell", "whistle"]);
  let meter = null, ac = null, master = null, bus = null, verb = null, noise = null, forced = false, hidden = !!document.hidden, voices = 0;
  const lastAt = {};
  const app = () => window.POCO_APP;
  const st = () => { const a = app(); return a && a.S; };
  const calm = () => !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const allowed = () => { const s = st(); return !s || !s.settings || s.settings.sound !== false; }; // Settings: Sounds
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (xs) => xs[Math.floor(Math.random() * xs.length)];
  const midi = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const live = () => !!(ac && ac.state === "running");

  /* ---------- settings (S.life.sound, made the first time something changes) ---------- */
  function prefs() {
    const s = st(), p = s && s.life && s.life.sound;
    return Object.assign({}, DEF, p || {});
  }
  let saveT = 0;
  function setPref(k, v) {
    const s = st(); if (!s) return;
    s.life = s.life || {}; s.life.sound = s.life.sound || {};
    s.life.sound[k] = v;
    clearTimeout(saveT); saveT = setTimeout(() => { try { app().save(); } catch (e) { /* ignore */ } }, 400);
  }

  /* ---------- the mixer: master -> music, effects, ambient (ambient through a "walls" filter indoors) ---------- */
  function boot() {
    if (ac || !AC) return ac;
    try { ac = new AC(); } catch (e) { ac = null; return null; }
    master = ac.createGain(); master.gain.value = 0;
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
    master.connect(comp); comp.connect(ac.destination);
    if (ac.createAnalyser) { meter = ac.createAnalyser(); meter.fftSize = 2048; comp.connect(meter); } // for the tests: is anything coming out?
    bus = {};
    ["music", "effects", "ambient"].forEach((k) => { bus[k] = ac.createGain(); bus[k].connect(master); });
    bus.walls = ac.createBiquadFilter(); bus.walls.type = "lowpass"; bus.walls.frequency.value = 20000; bus.walls.connect(bus.ambient);
    verb = ac.createConvolver(); verb.buffer = impulse(1.8); const vg = ac.createGain(); vg.gain.value = 0.22; verb.connect(vg); vg.connect(bus.music);
    noise = { white: noiseBuf("white"), pink: noiseBuf("pink"), brown: noiseBuf("brown") };
    levels();
    return ac;
  }
  // For the tests: render one named sound offline and measure it (peak, rms, how long it rings). No speakers needed.
  async function measure(name, secs) {
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext, fn = SFX[name] || SFX[ALIAS[name]];
    if (!OAC || !fn) return null;
    const sr = 22050, off = new OAC(1, Math.ceil(sr * (secs || 4)), sr), keep = [ac, bus, verb, noise];
    try {
      ac = off; noise = { white: noiseBuf("white"), pink: noiseBuf("pink"), brown: noiseBuf("brown") };
      const out = off.createGain(); out.gain.value = TRIM[SFX[name] ? name : ALIAS[name]] || 1; out.connect(off.destination);
      bus = { effects: out, music: out, ambient: out, walls: out }; verb = off.createConvolver(); verb.buffer = impulse(1.8); verb.connect(out);
      fn(out, 0.01, {});
    } finally { [ac, bus, verb, noise] = keep; }
    const d = (await off.startRendering()).getChannelData(0);
    let peak = 0, sum = 0, last = 0;
    for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (a > peak) peak = a; sum += a * a; if (a > 0.002) last = i; }
    return { peak: +peak.toFixed(3), rms: +Math.sqrt(sum / Math.max(1, last)).toFixed(4), secs: +(last / sr).toFixed(2) };
  }
  function noiseBuf(kind) {
    const n = ac.sampleRate * 2, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, last = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === "white") d[i] = w;
      else if (kind === "pink") { b0 = 0.99765 * b0 + w * 0.099; b1 = 0.963 * b1 + w * 0.2965; b2 = 0.57 * b2 + w * 1.0527; d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.2; }
      else { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
    }
    return b;
  }
  function impulse(secs) {
    const n = Math.floor(ac.sampleRate * secs), b = ac.createBuffer(2, n, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); }
    return b;
  }
  function levels() {
    if (!ac) return;
    const p = prefs(), t = ac.currentTime, on = allowed() && !hidden && !forced;
    master.gain.setTargetAtTime(on ? 1 : 0, t, 0.08);
    bus.music.gain.setTargetAtTime(p.music * 0.5, t, 0.1);
    bus.effects.gain.setTargetAtTime(p.effects * 0.9, t, 0.05);
    bus.ambient.gain.setTargetAtTime(p.ambient * 0.6, t, 0.3);
  }
  // Browsers only start sound after a tap or a key. Until then everything is a quiet no-op.
  function unlock() {
    if (!boot()) return;
    if (ac.state !== "running" && !hidden) ac.resume().then(() => { levels(); amb.wake(); mus.wake(); }).catch(() => {});
  }
  ["pointerdown", "keydown", "touchend"].forEach((ev) => document.addEventListener(ev, unlock, { capture: true, passive: true }));
  document.addEventListener("visibilitychange", () => {
    hidden = !!document.hidden;
    if (!ac) return;
    levels();
    if (hidden) setTimeout(() => { if (hidden && ac.state === "running") ac.suspend().catch(() => {}); }, 250);
    else ac.resume().then(() => { amb.wake(); mus.wake(); }).catch(() => {});
  });
  document.addEventListener("change", (e) => { if (e.target && e.target.id === "ssd") setTimeout(levels, 0); }); // Settings: Sounds on/off

  /* ---------- building blocks ---------- */
  const E = 1e-4;
  function track(node, end) { voices++; node.onended = () => { voices--; }; node.stop(end); }
  function filt(type, f, q) { const x = ac.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q == null ? 0.7 : q; return x; }
  function env(dest, t, peak, a, d, hold) { // attack, (hold), exponential release
    const g = ac.createGain(); g.gain.setValueAtTime(E, t); g.gain.linearRampToValueAtTime(Math.max(E, peak), t + a);
    if (hold) g.gain.setValueAtTime(Math.max(E, peak), t + a + hold);
    g.gain.exponentialRampToValueAtTime(E, t + a + (hold || 0) + d); g.connect(dest); return g;
  }
  // o: type, vol, a, hold, to (glide target), glide (secs), lp, q, det, vib [rate, cents], path [[f, dt], ...]
  function tone(dest, t, f, dur, o) {
    o = o || {};
    const os = ac.createOscillator(), a = o.a == null ? 0.005 : o.a;
    os.type = o.type || "sine"; os.frequency.setValueAtTime(f, t);
    if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur));
    if (o.path) { let at = t; o.path.forEach(([pf, dt]) => { at += dt; os.frequency.linearRampToValueAtTime(pf, at); }); }
    if (o.det) os.detune.value = o.det;
    if (o.vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = o.vib[0]; lg.gain.value = o.vib[1]; l.connect(lg); lg.connect(os.detune); l.start(t); track(l, t + a + (o.hold || 0) + dur + 0.05); }
    const g = env(dest, t, o.vol == null ? 0.3 : o.vol, a, dur, o.hold);
    if (o.lp || o.bp) { const x = filt(o.bp ? "bandpass" : "lowpass", o.bp || o.lp, o.q); if (o.lpTo) x.frequency.exponentialRampToValueAtTime(o.lpTo, t + a + (o.hold || 0) + dur); os.connect(x); x.connect(g); } else os.connect(g);
    os.start(t); track(os, t + a + (o.hold || 0) + dur + 0.05);
    return g;
  }
  // o: color, type (filter), f, to, glide, q, vol, a, hold
  function hiss(dest, t, dur, o) {
    o = o || {};
    const s = ac.createBufferSource(), a = o.a == null ? 0.003 : o.a; s.buffer = noise[o.color || "white"]; s.loop = true;
    const x = filt(o.type || "bandpass", o.f || 1200, o.q);
    if (o.to) x.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur));
    s.connect(x); x.connect(env(dest, t, o.vol == null ? 0.3 : o.vol, a, dur, o.hold));
    s.start(t, Math.random() * 1.5); track(s, t + a + (o.hold || 0) + dur + 0.05);
  }
  function bell(dest, t, f, dur, vol) { // inharmonic partials, the long ones low
    [[1, 1], [2, 0.6], [2.4, 0.45], [3, 0.3], [4.2, 0.22], [5.4, 0.15]].forEach(([r, v], i) => tone(dest, t, f * r, dur / (1 + i * 0.6), { vol: vol * v, a: 0.002 }));
  }
  function pan(dest, p) { if (!p || !ac.createStereoPanner) return dest; const n = ac.createStereoPanner(); n.pan.value = Math.max(-1, Math.min(1, p)); n.connect(dest); return n; }

  /* ---------- named effects (t = start time, o = output) ---------- */
  const crunch = (o, t, n, f, gap, vol) => { for (let i = 0; i < n; i++) hiss(o, t + i * gap + rnd(0, 0.02), 0.05, { f: f * rnd(0.8, 1.2), q: 1.5, vol }); };
  const coin = (o, t, v) => { tone(o, t, 988, 0.06, { type: "square", vol: 0.09 * v, lp: 5000 }); tone(o, t + 0.07, 1319, 0.28, { type: "square", vol: 0.09 * v, lp: 5000 }); };
  const quack = (o, t) => { tone(o, t, 290, 0.14, { type: "sawtooth", vol: 0.22, bp: 950, q: 5, path: [[240, 0.12]] }); };
  const splash = (o, t, v) => { hiss(o, t, 0.6, { type: "lowpass", f: 2600, to: 350, vol: 0.5 * v, a: 0.01 }); hiss(o, t, 0.18, { type: "highpass", f: 3000, vol: 0.18 * v }); for (let i = 0; i < 5; i++) tone(o, t + 0.08 + rnd(0, 0.4), rnd(500, 900), 0.06, { to: rnd(1100, 1800), vol: 0.06 * v }); };
  const launch = (o, t) => { tone(o, t, 500, 0.9, { to: 2200, vol: 0.06, vib: [18, 30] }); hiss(o, t, 0.9, { type: "highpass", f: 2500, vol: 0.06 }); };
  const bang = (o, t) => { hiss(o, t, 1.2, { color: "brown", type: "lowpass", f: 400, to: 80, vol: 0.9 }); hiss(o, t, 0.08, { type: "highpass", f: 800, vol: 0.4 }); for (let i = 0; i < 22; i++) hiss(o, t + 0.15 + rnd(0, 1.2), 0.02, { type: "highpass", f: rnd(2500, 6000), vol: rnd(0.05, 0.15) }); };
  const creak = (o, t, dur) => { tone(o, t, 95, dur, { type: "sawtooth", vol: 0.12, bp: 700, q: 7, path: [[140, dur * 0.3], [110, dur * 0.3], [150, dur * 0.3]], vib: [9, 120] }); };
  // the islanders' voices: a few made-up syllables, no words
  const talk = (o, t, n, up) => { let f = rnd(260, 340); for (let i = 0; i < n; i++) { const d = rnd(0.07, 0.11); tone(o, t, f, d, { type: "triangle", vol: 0.09, bp: pick([800, 1100, 1500]), q: 1.5, to: f * rnd(0.9, 1.15) * (i === n - 1 ? up : 1), a: 0.01 }); t += d + rnd(0.02, 0.05); f *= rnd(0.92, 1.08); } };
  // notes: a MIDI number (60 = middle C) or a name like "C4", "F#5", "Bb3"
  function noteOf(n, def) {
    if (typeof n === "number" && isFinite(n)) return Math.max(21, Math.min(108, Math.round(n)));
    const m = /^([A-Ga-g])([#b]?)(-?\d)$/.exec(String(n == null ? "" : n).trim());
    if (!m) return def;
    return 12 * (+m[3] + 1) + { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }[m[1].toLowerCase()] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
  }
  // one note on an instrument: piano, marimba, music_box, guitar, uke, bell, xylophone
  function keys(o, t, m, inst) {
    const f = midi(m);
    if (inst === "marimba" || inst === "xylophone") { tone(o, t, f, inst === "xylophone" ? 0.3 : 0.5, { vol: 0.22, a: 0.002 }); tone(o, t, f * 4, 0.08, { vol: 0.06, a: 0.001 }); return; }
    if (inst === "music_box") { tone(o, t, f, 1.2, { vol: 0.16, a: 0.002 }); tone(o, t, f * 3, 0.3, { vol: 0.03, a: 0.001 }); return; }
    if (inst === "guitar" || inst === "uke") { tone(o, t, f, 0.8, { type: inst === "uke" ? "triangle" : "sawtooth", vol: inst === "uke" ? 0.2 : 0.12, lp: 2400, lpTo: 600 }); return; }
    if (inst === "bell") { bell(o, t, f, 1.6, 0.14); return; }
    const d = Math.max(0.5, 2.2 - (m - 48) * 0.03); // piano: lower notes ring longer
    tone(o, t, f, d, { type: "triangle", vol: 0.2, a: 0.003, lp: Math.min(9000, f * 6), lpTo: f * 2 });
    tone(o, t, f * 2, d * 0.5, { vol: 0.05, a: 0.002 }); tone(o, t, f * 3.01, d * 0.25, { vol: 0.02, a: 0.002 });
    hiss(o, t, 0.02, { f: Math.min(6000, f * 4), q: 1, vol: 0.04 });
  }
  const SFX = {
    // interface
    click: (o, t) => tone(o, t, 1800, 0.03, { vol: 0.12 }),
    tap: (o, t) => tone(o, t, 1100, 0.05, { type: "triangle", vol: 0.14 }),
    open: (o, t) => tone(o, t, 480, 0.13, { to: 920, type: "triangle", vol: 0.14 }),
    close: (o, t) => tone(o, t, 900, 0.13, { to: 460, type: "triangle", vol: 0.14 }),
    toggle: (o, t) => { tone(o, t, 1400, 0.03, { vol: 0.12 }); tone(o, t + 0.06, 1900, 0.04, { vol: 0.12 }); },
    select: (o, t) => tone(o, t, 1320, 0.08, { type: "triangle", vol: 0.13 }),
    error: (o, t) => { tone(o, t, 220, 0.12, { type: "square", vol: 0.08, lp: 1200 }); tone(o, t + 0.13, 180, 0.18, { type: "square", vol: 0.08, lp: 1200 }); },
    page: (o, t) => hiss(o, t, 0.14, { type: "highpass", f: 2500, to: 5000, vol: 0.12, a: 0.03 }),
    // good things
    pop: (o, t) => tone(o, t, 380, 0.07, { to: 1300, vol: 0.28 }),
    ding: (o, t) => bell(o, t, 1760, 0.9, 0.12),
    chime: (o, t) => [1047, 1319, 1568].forEach((f, i) => bell(o, t + i * 0.09, f, 1.1, 0.07)),
    sparkle: (o, t) => { for (let i = 0; i < 7; i++) tone(o, t + i * 0.045 + rnd(0, 0.02), rnd(2200, 5200), 0.18, { vol: 0.05 }); },
    success: (o, t) => [523, 659, 784, 1047].forEach((f, i) => tone(o, t + i * 0.08, f, 0.25, { type: "triangle", vol: 0.14 })),
    levelup: (o, t) => [523, 587, 659, 784, 880, 1047, 1319, 1568].forEach((f, i) => tone(o, t + i * 0.06, f, 0.2, { type: "square", vol: 0.05, lp: 3500 })),
    fanfare: (o, t) => [[523, 0], [659, 0.14], [784, 0.28], [1047, 0.42, 0.6]].forEach(([f, d, l]) => { tone(o, t + d, f, l || 0.13, { type: "sawtooth", vol: 0.09, lp: 2400, vib: [6, 12], a: 0.02 }); tone(o, t + d, f * 0.75, l || 0.13, { type: "sawtooth", vol: 0.05, lp: 1800, a: 0.02 }); }),
    // moves
    swoosh: (o, t) => hiss(o, t, 0.28, { f: 500, to: 3200, q: 1.2, vol: 0.22, a: 0.08 }),
    whoosh: (o, t) => hiss(o, t, 0.55, { color: "pink", type: "lowpass", f: 300, to: 1600, vol: 0.4, a: 0.2 }),
    boing: (o, t) => tone(o, t, 180, 0.45, { to: 520, glide: 0.2, vib: [14, 80], vol: 0.22 }),
    thud: (o, t) => { tone(o, t, 95, 0.2, { to: 45, vol: 0.45 }); hiss(o, t, 0.1, { type: "lowpass", f: 500, vol: 0.25 }); },
    // water
    splash: (o, t) => splash(o, t, 1),
    plop: (o, t) => tone(o, t, 260, 0.09, { to: 950, vol: 0.3 }),
    drip: (o, t) => tone(o, t, 1100, 0.05, { to: 2600, vol: 0.18 }),
    bubbles: (o, t) => { for (let i = 0; i < 9; i++) tone(o, t + i * rnd(0.04, 0.09), rnd(400, 900), 0.05, { to: rnd(900, 1800), vol: 0.1 }); },
    water_pour: (o, t) => { hiss(o, t, 1.4, { f: 800, to: 1700, q: 2.5, vol: 0.25, a: 0.1, glide: 1.4 }); for (let i = 0; i < 10; i++) tone(o, t + 0.1 + i * 0.12, rnd(500, 800), 0.05, { to: rnd(900, 1500), vol: 0.05 }); },
    watering: (o, t) => { hiss(o, t, 1.2, { type: "highpass", f: 3000, vol: 0.14, a: 0.15 }); for (let i = 0; i < 8; i++) SFX.drip(o, t + 0.2 + rnd(0, 1)); },
    // work and garden
    chop: (o, t) => { hiss(o, t, 0.05, { type: "highpass", f: 1400, vol: 0.45 }); tone(o, t, 130, 0.14, { to: 60, vol: 0.4 }); },
    dig: (o, t) => { crunch(o, t, 2, 900, 0.16, 0.3); tone(o, t, 90, 0.1, { vol: 0.2 }); },
    saw: (o, t) => { for (let i = 0; i < 4; i++) hiss(o, t + i * 0.22, 0.18, { f: i % 2 ? 2600 : 1900, q: 3, vol: 0.2, a: 0.05 }); },
    hammer: (o, t) => [0, 0.32, 0.64].forEach((d) => { bell(o, t + d, 1350, 0.25, 0.06); tone(o, t + d, 150, 0.08, { to: 70, vol: 0.35 }); }),
    rustle: (o, t) => { for (let i = 0; i < 8; i++) hiss(o, t + i * rnd(0.03, 0.07), 0.06, { type: "highpass", f: rnd(2500, 5000), vol: rnd(0.04, 0.1) }); },
    snap: (o, t) => { hiss(o, t, 0.025, { type: "highpass", f: 1800, vol: 0.5 }); tone(o, t, 600, 0.03, { vol: 0.15 }); },
    pluck: (o, t) => { tone(o, t, 340, 0.12, { to: 200, vol: 0.25 }); SFX.rustle(o, t + 0.02); },
    plant: (o, t) => { SFX.dig(o, t); tone(o, t + 0.3, 500, 0.08, { to: 900, vol: 0.15 }); },
    harvest: (o, t) => { SFX.pluck(o, t); SFX.pop(o, t + 0.18); },
    // money and shops
    coin: (o, t) => coin(o, t, 1),
    coins: (o, t) => { for (let i = 0; i < 4; i++) coin(o, t + i * 0.09 + rnd(0, 0.03), 0.6); },
    register: (o, t) => { bell(o, t, 2400, 0.7, 0.07); hiss(o, t + 0.05, 0.25, { f: 900, q: 2, vol: 0.12, a: 0.02 }); SFX.coins(o, t + 0.3); },
    purchase: (o, t) => { SFX.register(o, t); SFX.success(o, t + 0.5); },
    bag: (o, t) => { for (let i = 0; i < 5; i++) hiss(o, t + i * 0.05, 0.07, { type: "highpass", f: rnd(1500, 3500), vol: 0.12 }); },
    // doors and bells
    door_open: (o, t) => { tone(o, t, 900, 0.02, { type: "square", vol: 0.08, lp: 3000 }); creak(o, t + 0.04, 0.7); },
    door_close: (o, t) => { creak(o, t, 0.3); SFX.thud(o, t + 0.3); tone(o, t + 0.32, 1200, 0.02, { type: "square", vol: 0.06, lp: 3000 }); },
    knock: (o, t) => [0, 0.17, 0.34].forEach((d) => { hiss(o, t + d, 0.06, { f: 320, q: 3, vol: 0.5 }); tone(o, t + d, 180, 0.05, { vol: 0.2 }); }),
    creak: (o, t) => creak(o, t, 0.9),
    bell: (o, t) => bell(o, t, 880, 2, 0.12),
    shop_bell: (o, t) => { bell(o, t, 2100, 0.6, 0.06); bell(o, t + 0.12, 2350, 0.6, 0.05); bell(o, t + 0.22, 2100, 0.5, 0.04); },
    church_bell: (o, t) => bell(o, t, 196, 4.5, 0.22),
    bike_bell: (o, t) => [0, 0.16].forEach((d) => tone(o, t + d, 2400, 0.35, { vol: 0.09, vib: [30, 25] })),
    // horns
    ship_horn: (o, t) => [110, 111.6, 165].forEach((f, i) => tone(o, t, f, 0.5, { type: "sawtooth", vol: i < 2 ? 0.14 : 0.06, lp: 420, a: 0.18, hold: 1.4 })),
    horn: (o, t) => [92, 93.2, 138].forEach((f, i) => tone(o, t, f, 0.9, { type: "sawtooth", vol: i < 2 ? 0.12 : 0.05, lp: 300, a: 0.4, hold: 1.8 })),
    car_horn: (o, t) => [[0, 0.16], [0.24, 0.3]].forEach(([d, l]) => [392, 494].forEach((f) => tone(o, t + d, f, 0.05, { type: "square", vol: 0.06, lp: 2200, hold: l }))),
    whistle: (o, t) => tone(o, t, 2100, 0.2, { vol: 0.1, a: 0.04, hold: 0.45, vib: [5, 35] }),
    // animals
    chicken: (o, t) => { for (let i = 0; i < 4; i++) tone(o, t + i * rnd(0.09, 0.13), rnd(750, 900), 0.06, { type: "square", vol: 0.07, bp: 1500, q: 2, to: rnd(1000, 1300) }); },
    rooster: (o, t) => tone(o, t, 480, 0.25, { type: "sawtooth", vol: 0.14, bp: 1300, q: 3, a: 0.03, hold: 0.8, path: [[900, 0.15], [920, 0.4], [760, 0.25], [520, 0.25]], vib: [22, 30] }),
    cow: (o, t) => tone(o, t, 150, 0.35, { type: "sawtooth", vol: 0.22, lp: 700, a: 0.12, hold: 0.8, path: [[120, 0.5], [105, 0.6]], vib: [5, 15] }),
    dog_bark: (o, t) => [0, 0.24].forEach((d) => { tone(o, t + d, 420, 0.11, { type: "sawtooth", vol: 0.2, bp: 900, q: 1.5, to: 240 }); hiss(o, t + d, 0.07, { f: 1100, q: 1, vol: 0.15 }); }),
    cat_meow: (o, t) => tone(o, t, 520, 0.2, { type: "sawtooth", vol: 0.15, bp: 1200, q: 4, a: 0.05, hold: 0.35, path: [[760, 0.2], [700, 0.15], [430, 0.25]] }),
    sheep: (o, t) => tone(o, t, 310, 0.25, { type: "sawtooth", vol: 0.16, bp: 1000, q: 3, a: 0.04, hold: 0.45, vib: [8, 90], path: [[290, 0.6]] }),
    duck: (o, t) => { quack(o, t); quack(o, t + 0.2); },
    pig: (o, t) => [0, 0.2].forEach((d) => { tone(o, t + d, 190, 0.14, { type: "sawtooth", vol: 0.18, lp: 650, to: 150 }); hiss(o, t + d, 0.1, { type: "lowpass", f: 700, vol: 0.12 }); }),
    horse: (o, t) => tone(o, t, 620, 0.3, { type: "sawtooth", vol: 0.12, bp: 1400, q: 2, a: 0.03, hold: 0.5, vib: [13, 70], path: [[950, 0.15], [800, 0.3], [420, 0.4]] }),
    goat: (o, t) => tone(o, t, 420, 0.3, { type: "sawtooth", vol: 0.13, bp: 1100, q: 3, hold: 0.35, vib: [11, 110] }),
    bird: (o, t) => { for (let i = 0; i < 3; i++) tone(o, t + i * 0.09, rnd(2800, 3400), 0.06, { to: rnd(3800, 4800), vol: 0.07 }); },
    seagull: (o, t) => [0, 0.32, 0.56].forEach((d) => tone(o, t + d, 1500, 0.22, { type: "triangle", vol: 0.08, bp: 1800, q: 2, to: 900 })),
    owl: (o, t) => [0, 0.45].forEach((d, i) => tone(o, t + d, i ? 360 : 390, 0.32, { vol: 0.14, a: 0.06, to: 330 })),
    frog: (o, t) => { for (let i = 0; i < 3; i++) tone(o, t + i * 0.045, 210, 0.03, { type: "square", vol: 0.08, lp: 900 }); },
    cricket: (o, t) => { for (let i = 0; i < 5; i++) tone(o, t + i * 0.03, 4600, 0.015, { vol: 0.035 }); },
    // fishing
    fishing_cast: (o, t) => { SFX.swoosh(o, t); for (let i = 0; i < 12; i++) hiss(o, t + 0.1 + i * (0.02 + i * 0.006), 0.012, { type: "highpass", f: 3500, vol: 0.1 }); SFX.plop(o, t + 0.9); },
    fishing_reel: (o, t) => { for (let i = 0; i < 22; i++) hiss(o, t + i * 0.05, 0.012, { type: "highpass", f: 3200, vol: 0.12 }); },
    fish_bite: (o, t) => { SFX.plop(o, t); SFX.plop(o, t + 0.16); },
    fish_catch: (o, t) => { splash(o, t, 0.8); SFX.success(o, t + 0.35); },
    // parties
    firework_launch: (o, t) => launch(o, t),
    fireworks: (o, t) => { launch(o, t); bang(o, t + 0.95); },
    cheer: (o, t) => { for (let i = 0; i < 7; i++) tone(o, t + rnd(0, 0.2), rnd(220, 420), 1.0, { type: "sawtooth", vol: 0.04, bp: pick([750, 1100, 1500]), q: 4, a: 0.2, to: rnd(300, 600), vib: [rnd(5, 8), 40] }); hiss(o, t, 1.3, { color: "pink", f: 1500, q: 0.6, vol: 0.2, a: 0.25 }); },
    applause: (o, t) => { for (let i = 0; i < 70; i++) hiss(o, t + rnd(0, 1.6) * (i < 60 ? 1 : 1.3), 0.02, { f: rnd(1200, 3200), q: 1.5, vol: rnd(0.08, 0.2) }); },
    party_horn: (o, t) => tone(o, t, 330, 0.3, { type: "sawtooth", vol: 0.1, lp: 1800, a: 0.02, hold: 0.3, path: [[350, 0.3]], vib: [9, 40] }),
    // everyday
    eat: (o, t) => crunch(o, t, 3, 1800, 0.14, 0.25),
    drink: (o, t) => [0, 0.28, 0.56].forEach((d) => tone(o, t + d, 220, 0.12, { to: 420, vol: 0.2, lp: 900 })),
    snore: (o, t) => { hiss(o, t, 0.9, { color: "brown", type: "lowpass", f: 300, vol: 0.4, a: 0.7 }); tone(o, t + 1.5, 800, 0.5, { vol: 0.03, a: 0.2, to: 600 }); },
    yawn: (o, t) => tone(o, t, 300, 0.6, { type: "sawtooth", vol: 0.08, bp: 800, q: 3, a: 0.2, hold: 0.4, path: [[420, 0.4], [250, 0.6]] }),
    camera: (o, t) => { hiss(o, t, 0.03, { type: "highpass", f: 2000, vol: 0.35 }); hiss(o, t + 0.09, 0.05, { f: 1500, q: 2, vol: 0.25 }); },
    write: (o, t) => { for (let i = 0; i < 6; i++) hiss(o, t + i * 0.08, 0.06, { f: rnd(3500, 5000), q: 3, vol: 0.08, a: 0.02 }); },
    zip: (o, t) => hiss(o, t, 0.3, { f: 1500, to: 4500, q: 4, vol: 0.12 }),
    clock: (o, t) => { tone(o, t, 2600, 0.015, { vol: 0.06 }); tone(o, t + 0.5, 2300, 0.015, { vol: 0.05 }); },
    alarm: (o, t) => { for (let i = 0; i < 8; i++) tone(o, t + i * 0.1, 2000, 0.05, { type: "square", vol: 0.05, lp: 4000 }); },
    music_box: (o, t) => [76, 79, 83, 88, 86, 83].forEach((m, i) => { tone(o, t + i * 0.22, midi(m), 0.6, { vol: 0.07 }); tone(o, t + i * 0.22, midi(m) * 3, 0.2, { vol: 0.015 }); }),
    // play: toys, yard, pets
    piano: (o, t, x) => keys(o, t, noteOf(x && x.note, 60), "piano"),
    rabbit: (o, t) => { for (let i = 0; i < 4; i++) hiss(o, t + i * 0.07, 0.03, { f: 4200, q: 2, vol: 0.06 }); tone(o, t + 0.32, 1900, 0.07, { to: 2400, vol: 0.05 }); },
    bee: (o, t) => tone(o, t, 210, 0.3, { type: "sawtooth", vol: 0.06, bp: 700, q: 2, a: 0.08, hold: 0.6, vib: [28, 60], path: [[240, 0.3], [200, 0.4]] }),
    purr: (o, t) => { const g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); g.gain.value = 0.5; l.frequency.value = 24; lg.gain.value = 0.5; l.connect(lg); lg.connect(g.gain); g.connect(o); l.start(t); track(l, t + 1.4); hiss(g, t, 0.6, { color: "brown", type: "lowpass", f: 260, vol: 0.5, a: 0.2, hold: 0.5 }); },
    pet: (o, t) => { hiss(o, t, 0.25, { type: "highpass", f: 2500, vol: 0.06, a: 0.08 }); [784, 988].forEach((f, i) => tone(o, t + 0.15 + i * 0.1, f, 0.18, { type: "triangle", vol: 0.08 })); },
    slide: (o, t) => { hiss(o, t, 0.9, { f: 1800, to: 600, q: 1.5, vol: 0.18, a: 0.05 }); tone(o, t, 900, 0.9, { to: 280, type: "triangle", vol: 0.06 }); SFX.thud(o, t + 0.95); },
    swing: (o, t) => { creak(o, t, 0.45); creak(o, t + 0.9, 0.45); },
    trampoline: (o, t) => { tone(o, t, 110, 0.4, { to: 330, glide: 0.15, vib: [16, 60], vol: 0.25 }); hiss(o, t, 0.08, { type: "lowpass", f: 400, vol: 0.2 }); },
    ball: (o, t) => [0, 0.32, 0.55, 0.72].forEach((d, i) => tone(o, t + d, 160, 0.08, { to: 80, vol: 0.3 / (i + 1) })),
    squeak: (o, t) => tone(o, t, 900, 0.14, { type: "square", vol: 0.05, bp: 1500, q: 3, to: 1500 }),
    campfire: (o, t) => { hiss(o, t, 1.6, { color: "brown", type: "lowpass", f: 350, vol: 0.35, a: 0.3, hold: 0.6 }); for (let i = 0; i < 18; i++) hiss(o, t + rnd(0, 2.2), 0.015, { type: "highpass", f: rnd(1500, 4500), vol: rnd(0.08, 0.25) }); },
    hello: (o, t) => talk(o, t, 2, 1.15),
    bye: (o, t) => talk(o, t, 2, 0.9),
    talk: (o, t) => talk(o, t, Math.floor(rnd(4, 8)), 1),
    // weather
    thunder: (o, t) => { hiss(o, t, 3, { color: "brown", type: "lowpass", f: 160, to: 60, vol: 0.9, a: 0.08 }); hiss(o, t + 0.2, 1.5, { color: "brown", type: "lowpass", f: 300, vol: 0.4, a: 0.3 }); },
    wind_gust: (o, t) => hiss(o, t, 1.6, { color: "pink", f: 500, to: 1300, q: 1.5, vol: 0.35, a: 0.6, glide: 1 }),
    rain: (o, t) => { hiss(o, t, 2.5, { color: "pink", type: "highpass", f: 1200, vol: 0.18, a: 0.6, hold: 1 }); for (let i = 0; i < 25; i++) SFX.drip(o, t + rnd(0, 3)); }
  };

  /* ---------- footsteps ---------- */
  let foot = 0;
  const STEP = {
    grass: (o, t, v) => hiss(o, t, 0.08, { f: 2600, q: 0.8, vol: 0.12 * v }),
    sand: (o, t, v) => { hiss(o, t, 0.12, { type: "highpass", f: 1600, vol: 0.1 * v, a: 0.02 }); hiss(o, t, 0.06, { type: "lowpass", f: 500, vol: 0.12 * v }); },
    dirt: (o, t, v) => hiss(o, t, 0.08, { type: "lowpass", f: 900, vol: 0.22 * v }),
    wood: (o, t, v) => { tone(o, t, 200, 0.06, { to: 120, vol: 0.2 * v }); hiss(o, t, 0.04, { f: 900, q: 2, vol: 0.1 * v }); },
    floor: (o, t, v) => { tone(o, t, 170, 0.05, { to: 110, vol: 0.12 * v }); hiss(o, t, 0.03, { f: 1100, q: 2, vol: 0.05 * v }); },
    stone: (o, t, v) => { hiss(o, t, 0.035, { f: 2200, q: 2, vol: 0.18 * v }); tone(o, t, 420, 0.03, { vol: 0.05 * v }); },
    water: (o, t, v) => { hiss(o, t, 0.2, { type: "lowpass", f: 1800, to: 500, vol: 0.2 * v }); tone(o, t + 0.05, rnd(500, 800), 0.05, { to: 1400, vol: 0.04 * v }); }
  };
  function step(surface) {
    if (!live() || !allowed() || !STEP[surface || "grass"]) return false;
    foot++; STEP[surface || "grass"](pan(bus.effects, foot % 2 ? -0.15 : 0.15), ac.currentTime + 0.005, rnd(0.8, 1.1));
    return true;
  }
  let walkT = 0, walkOn = null;
  function walk(surface) {
    walkOn = surface && STEP[surface] ? surface : null;
    if (walkOn && !walkT) { const go = () => { if (!walkOn) { walkT = 0; return; } step(walkOn); walkT = setTimeout(go, rnd(330, 380)); }; go(); }
    return !!walkOn;
  }

  // level trims, measured (life/sound_test.js and world/src/life/test_sound.mjs render each one), so they sit together
  const TRIM = { squeak: 8, hello: 7, bye: 7, talk: 6, swing: 6, creak: 6, door_open: 2.5, zip: 4, write: 4, bee: 4, yawn: 4, chicken: 5, seagull: 3,
    goat: 3.5, clock: 2, alarm: 2.5, cat_meow: 3.5, rooster: 3, duck: 3.5, horse: 3, sheep: 3, bird: 2, rabbit: 2.5, pet: 2.5, water_pour: 2.5,
    music_box: 2, frog: 2, bike_bell: 2, saw: 2, cheer: 2.5, bubbles: 2, coins: 1.6, rustle: 2, coin: 1.5, applause: 2, levelup: 2, sparkle: 2,
    dog_bark: 1.8, eat: 1.6, cricket: 3, chop: 0.6, snap: 0.6, owl: 1.5, error: 1.3, page: 1.3, whistle: 1.3, firework_launch: 1.5 };
  // other names people reach for
  const ALIAS = { bark: "dog_bark", dog: "dog_bark", meow: "cat_meow", cat: "cat_meow", moo: "cow", baa: "sheep", oink: "pig", quack: "duck", cluck: "chicken",
    neigh: "horse", ribbit: "frog", buzz: "bee", chirp: "bird", gull: "seagull", hoot: "owl", bunny: "rabbit", cash: "register", money: "coins", buy: "purchase",
    firework: "fireworks", clap: "applause", bounce: "trampoline", fire: "campfire", hi: "hello", door: "door_open", fish: "fish_catch", reel: "fishing_reel",
    cast: "fishing_cast", water: "water_pour", wind: "wind_gust", photo: "camera", note: "piano", win: "success", yay: "cheer",
    // names the island areas use (world/src/life/*.js): events, folk, geo-learn, name-it, social
    happy: "sparkle", soft: "chime", music: "music_box", guitar: "pluck", right: "ding", wrong: "error", done: "success", spin: "swoosh",
    ping: "ding", tick: "clock" };
  const unknown = new Set();
  function play(name, o) {
    o = o || {};
    if (!live() || !allowed() || hidden || forced) return false;
    let f = SFX[name] || SFX[ALIAS[name]];
    if (!f) { // never silent: a soft pop, and one note in the console for whoever asked
      if (!unknown.has(name)) { unknown.add(name); console.info("POCO_LIFE_SOUND: no sound named", name, "- playing pop"); }
      f = SFX.pop; o = Object.assign({}, o, { vol: (o.vol == null ? 1 : o.vol) * 0.6 });
    }
    const now = performance.now(); if (now - (lastAt[name] || 0) < 45 || voices > 260) return false; // no pile-ups
    lastAt[name] = now;
    try {
      const key = SFX[name] ? name : ALIAS[name] || "pop";
      const g = ac.createGain(); g.gain.value = (o.vol == null ? 1 : o.vol) * (TRIM[key] || 1) * (calm() && LOUD.has(key) ? 0.45 : 1);
      g.connect(o.pan ? pan(bus.effects, o.pan) : bus.effects);
      f(g, ac.currentTime + 0.01, o);
      setTimeout(() => { try { g.disconnect(); } catch (e) { /* ignore */ } }, 8000);
      return true;
    } catch (e) { return false; }
  }

  /* ---------- ambient beds: each island has its mix, by time of day ---------- */
  // layers: waves, wind, market (continuous); birds, gulls, crickets, frogs, bell, horns, clock (calls now and then)
  const BEDS = {
    en: { waves: 0.8, wind: 0.3, market: 0.45, birds: 1, gulls: 0.3, crickets: 1, frogs: 0.6 },
    geo: { waves: 1, wind: 0.5, market: 0.35, birds: 0.5, gulls: 1, crickets: 0.7, frogs: 0.3, horns: 1 },
    es: { waves: 0.6, wind: 0.25, market: 0.6, birds: 1, gulls: 0.3, crickets: 1, frogs: 0.5, bell: 1 },
    home: { waves: 0.9, wind: 0.3, birds: 0.9, gulls: 0.4, crickets: 0.9, frogs: 0.7 },
    farm: { waves: 0.4, wind: 0.5, birds: 1, crickets: 1, frogs: 0.8, farm: 1 },
    house: { waves: 0.35, wind: 0.2, birds: 0.4, crickets: 0.5, clock: 1, inside: 1 },
    tavern: { waves: 0.3, wind: 0.1, market: 1.2, crickets: 0.4, inside: 1 },
    sea: { waves: 1.3, wind: 0.8, gulls: 1, horns: 0.4 }
  };
  const amb = (function () {
    let isl = null, inside = false, near = {}, tod = { isNight: false, phase: "day" }, nodes = null, timer = 0, auto = false;
    const want = (k) => {
      const b = (isl && (BEDS[isl] || BEDS.home)) || {};
      let v = (b[k] || 0) * (near[k] == null ? 1 : near[k]);
      const night = tod.isNight, dawn = tod.phase === "dawn", dusk = tod.phase === "dusk" || tod.phase === "golden";
      if (k === "birds" || k === "gulls") v *= night ? 0 : dawn ? 1.6 : 1;
      if (k === "crickets" || k === "frogs") v *= night ? 1 : dusk ? 0.4 : 0;
      if (k === "market" && isl !== "tavern") v *= night ? 0.12 : 1; // the tavern is busiest at night
      if (k === "waves") v *= night ? 0.8 : 1;
      return v;
    };
    function build() {
      if (nodes || !live()) return;
      const t = ac.currentTime;
      const loop = (color) => { const s = ac.createBufferSource(); s.buffer = noise[color]; s.loop = true; s.start(t, Math.random() * 1.5); return s; };
      const lfo = (rate, depth, target, base) => { const l = ac.createOscillator(), g = ac.createGain(); l.frequency.value = rate; g.gain.value = depth; l.connect(g); g.connect(target); target.value = base; l.start(t); return l; };
      // waves: brown noise, lowpassed, swelling every 7 to 12 seconds
      const wv = loop("brown"), wf = filt("lowpass", 520, 0.5), wg = ac.createGain(), ws = ac.createGain();
      wv.connect(wf); wf.connect(ws); ws.connect(wg); wg.connect(bus.walls); wg.gain.value = 0;
      const wl = lfo(rnd(0.08, 0.13), 0.45, ws.gain, 0.6), wl2 = lfo(0.05, 260, wf.frequency, 520);
      // wind: pink noise in a band that wanders
      const wd = loop("pink"), wdf = filt("bandpass", 700, 0.8), wdg = ac.createGain(); wd.connect(wdf); wdf.connect(wdg); wdg.connect(bus.walls); wdg.gain.value = 0;
      const wdl = lfo(0.07, 350, wdf.frequency, 750);
      // market: a murmur of voices, three bands of noise that rise and fall like chatter
      const mk = ac.createGain(); mk.gain.value = 0; mk.connect(bus.walls);
      const voicesL = [[420, 0.9], [800, 0.7], [1300, 0.45]].map(([f, v], i) => { const s = loop("pink"), x = filt("bandpass", f, 3), g = ac.createGain(); s.connect(x); x.connect(g); g.connect(mk); return [s, lfo(rnd(2.2, 4.5) + i, v * 0.5, g.gain, v * 0.55)]; });
      nodes = { wg, wdg, mk, all: [wv, wl, wl2, wd, wdl].concat(...voicesL) };
      mix(2);
    }
    function mix(secs) {
      if (!nodes || !live()) return;
      const t = ac.currentTime, s = secs || 1.5;
      nodes.wg.gain.setTargetAtTime(want("waves") * 0.55, t, s);
      nodes.wdg.gain.setTargetAtTime(want("wind") * 0.35, t, s);
      nodes.mk.gain.setTargetAtTime(want("market") * 0.18, t, s);
      bus.walls.frequency.setTargetAtTime(inside ? 650 : 20000, t, 0.3);
    }
    function teardown() {
      if (!nodes) return;
      const n = nodes; nodes = null;
      if (ac) [n.wg, n.wdg, n.mk].forEach((g) => g.gain.setTargetAtTime(0, ac.currentTime, 0.4));
      setTimeout(() => n.all.forEach((x) => { try { x.stop(); x.disconnect(); } catch (e) { /* ignore */ } }), 1800);
    }
    // the calls: every quarter second, each layer may make one
    let lastHour = -1, nextBell = 0, nextHorn = 0;
    function calls() {
      if (!isl || !live() || hidden || !allowed()) return;
      const t = ac.currentTime + 0.05, o = bus.walls, chance = (k, per) => Math.random() < want(k) * per;
      const far = (p) => pan(o, p == null ? rnd(-0.8, 0.8) : p);
      if (chance("birds", 0.06)) { const g = ac.createGain(); g.gain.value = rnd(0.35, 0.8); g.connect(far()); SFX.bird(g, t); }
      if (chance("gulls", 0.012)) { const g = ac.createGain(); g.gain.value = 0.5; g.connect(far()); SFX.seagull(g, t); }
      if (chance("crickets", 0.5)) { const g = ac.createGain(); g.gain.value = rnd(0.3, 0.8); g.connect(far()); SFX.cricket(g, t); }
      if (chance("frogs", 0.05)) { const g = ac.createGain(); g.gain.value = rnd(0.5, 1); g.connect(far()); SFX.frog(g, t); }
      if (want("farm") && Math.random() < 0.006) { const g = ac.createGain(); g.gain.value = 0.5; g.connect(far()); pick([SFX.chicken, SFX.cow, SFX.sheep, SFX.pig, SFX.rooster])(g, t); }
      if (want("clock")) { const g = ac.createGain(); g.gain.value = 0.25; g.connect(o); if (Math.floor(ac.currentTime) % 1 === 0 && Math.random() < 0.25) tone(g, t, 2500, 0.012, { vol: 0.05 }); }
      const now = Date.now();
      if (want("bell")) { // the plaza church: the hours, and now and then a single toll
        const h = new Date().getHours();
        if (lastHour >= 0 && h !== lastHour) toll(((h + 11) % 12) + 1, t); else if (now > nextBell) toll(1, t);
        if (now > nextBell) nextBell = now + rnd(70, 140) * 1000;
        lastHour = h;
      }
      if (want("horns") && now > nextHorn) { if (nextHorn) { const g = ac.createGain(); g.gain.value = 0.45 * (calm() ? 0.5 : 1); g.connect(far(rnd(-0.5, 0.5))); SFX.horn(g, t); } nextHorn = now + rnd(60, 120) * 1000; }
    }
    function toll(n, t) { const g = ac.createGain(); g.gain.value = want("bell") * 0.5 * (calm() ? 0.6 : 1); g.connect(pan(bus.walls, 0.3)); for (let i = 0; i < Math.min(12, n); i++) SFX.church_bell(g, t + i * 2.2); }
    return {
      set(o) {
        if ("island" in o) { isl = o.island || null; auto = !!o.auto; }
        if ("inside" in o) inside = !!o.inside;
        if (!isl) { teardown(); clearInterval(timer); timer = 0; return; }
        if (isl === "house") inside = true;
        if (!timer) timer = setInterval(calls, 250);
        build(); mix();
      },
      near(o) { near = Object.assign({}, near, o || {}); mix(0.8); },
      time(x) { if (x) { tod = x; mix(4); } },
      wake() { if (isl) { build(); mix(); } },
      get island() { return isl; }, get auto() { return auto; }, want
    };
  })();
  window.addEventListener("poco:time-of-day", (e) => amb.time(e.detail));

  /* ---------- music: small generative bands, one per island, and a radio to switch them ---------- */
  const STATIONS = [
    { id: "cozy", name: "Cozy Strings", es: "Cuerdas tranquilas", bpm: 92, beats: 8, key: 60, chords: [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]], scale: [0, 2, 4, 7, 9], inst: "uke" },
    { id: "fiesta", name: "Fiesta Guitars", es: "Guitarras de fiesta", bpm: 132, beats: 6, key: 57, chords: [[0, 3, 7], [5, 8, 12], [7, 11, 14], [0, 3, 7], [3, 7, 10], [10, 14, 17], [7, 11, 14], [0, 3, 7]], scale: [0, 2, 3, 5, 7, 8, 11], inst: "guitar" },
    { id: "talavera", name: "Talavera Marimba", es: "Marimba de Talavera", bpm: 112, beats: 6, key: 55, chords: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7], [9, 12, 16], [5, 9, 12], [2, 5, 9], [7, 11, 14]], scale: [0, 2, 4, 5, 7, 9, 11], inst: "marimba" },
    { id: "lullaby", name: "Night Music Box", es: "Caja de música", bpm: 66, beats: 6, key: 64, chords: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]], scale: [0, 2, 4, 7, 9], inst: "box" }
  ];
  const ISLAND_STATION = { en: "cozy", geo: "fiesta", es: "talavera", home: "cozy", farm: "cozy", house: "cozy", tavern: "fiesta", sea: "cozy" };
  const mus = (function () {
    let cur = null, pinned = false, timer = 0, next = 0, stepN = 0, motif = null;
    const INST = {
      uke(t, m, v) { const f = midi(m); tone(bus.music, t, f, 0.5, { type: "triangle", vol: 0.09 * v, lp: 2600, lpTo: 700 }); tone(bus.music, t, f * 2, 0.15, { type: "square", vol: 0.012 * v, lp: 3000 }); },
      guitar(t, m, v) { const f = midi(m); tone(bus.music, t, f, 0.7, { type: "sawtooth", vol: 0.05 * v, lp: 2200, lpTo: 500, q: 1.2 }); tone(bus.music, t, f * 1.003, 0.5, { type: "triangle", vol: 0.04 * v }); },
      marimba(t, m, v) { const f = midi(m); tone(bus.music, t, f, 0.45, { vol: 0.12 * v, a: 0.002 }); tone(bus.music, t, f * 4, 0.08, { vol: 0.03 * v, a: 0.001 }); tone(bus.music, t, f * 10, 0.02, { vol: 0.01 * v, a: 0.001 }); },
      box(t, m, v) { const f = midi(m); tone(bus.music, t, f, 1.2, { vol: 0.07 * v, a: 0.002 }); tone(bus.music, t, f * 3, 0.3, { vol: 0.015 * v, a: 0.001 }); },
      bass(t, m, v, d) { tone(bus.music, t, midi(m), d || 0.4, { type: "triangle", vol: 0.13 * v, lp: 500 }); },
      lead(t, m, v, d, s) {
        const f = midi(m), w = bus.music, send = ac.createGain(); send.gain.value = 0.5; send.connect(verb);
        if (s.inst === "guitar") { [1, 0.8].forEach((r, i) => { const g = ac.createGain(); g.gain.value = 1; g.connect(w); g.connect(send); tone(g, t, f * (i ? Math.pow(2, -4 / 12) : 1), d, { type: "sawtooth", vol: 0.035 * v, lp: 1800, a: 0.03, vib: [5.5, 14] }); }); return; } // trumpets in thirds
        const g = ac.createGain(); g.gain.value = 1; g.connect(w); g.connect(send);
        if (s.inst === "marimba" || s.inst === "box") INST[s.inst](t, m + 12, v * 0.8);
        else tone(g, t, f, d, { type: "sine", vol: 0.06 * v, a: 0.03, vib: [5, 10] }); // a soft whistle
      }
    };
    // a melody: a two-bar idea that comes back, a little changed
    function newMotif(s) {
      const n = s.beats * 2, out = []; let deg = Math.floor(rnd(2, 5));
      for (let i = 0; i < n; i++) { if (Math.random() < (i % 2 ? 0.35 : 0.65)) { deg = Math.max(0, Math.min(s.scale.length * 2 - 1, deg + pick([-2, -1, -1, 1, 1, 2, 0]))); out.push(deg); } else out.push(null); }
      return out;
    }
    const scaleNote = (s, deg) => s.key + 12 + s.scale[deg % s.scale.length] + 12 * Math.floor(deg / s.scale.length);
    function schedule() {
      if (!cur || !live() || hidden) return;
      const s = cur, dt = 60 / s.bpm / 2; // eighth notes
      if (next < ac.currentTime) next = ac.currentTime + 0.05;
      while (next < ac.currentTime + 0.3) { beat(s, stepN, next, dt); stepN++; next += dt * (stepN % 2 ? 1.04 : 0.96); } // a little swing
    }
    function beat(s, n, t, dt) {
      const bar = Math.floor(n / s.beats), i = n % s.beats, ch = s.chords[bar % s.chords.length].map((x) => x + s.key), v = 1;
      if (bar % 8 === 0 && i === 0) motif = newMotif(s);
      if (!motif) motif = newMotif(s);
      if (s.inst === "uke") {
        if (i === 0 || i === 4) INST.bass(t, ch[0] - 12, v, dt * 3);
        if ([0, 3, 4, 6].includes(i)) [ch[1] + 12, ch[0] + 12, ch[2], ch[1]].forEach((m, k) => INST.uke(t + k * 0.012, m, i % 2 ? 0.6 : 1));
      } else if (s.inst === "guitar") { // oom-pah-pah
        if (i === 0) INST.bass(t, ch[0] - 12, v, dt * 2); if (i === 3 && Math.random() < 0.5) INST.bass(t, ch[2] - 24, 0.7, dt);
        if (i === 2 || i === 4) ch.concat(ch[0] + 12).forEach((m, k) => INST.guitar(t + k * 0.015, m, 0.8));
        if (i === 5 && Math.random() < 0.4) ch.forEach((m, k) => INST.guitar(t + k * 0.012, m + 12, 0.5));
      } else if (s.inst === "marimba") {
        if (i === 0 || i === 3) INST.marimba(t, ch[0] - 12, 1);
        INST.marimba(t, [ch[0], ch[1], ch[2], ch[1] + 12, ch[2], ch[1]][i] + 12, 0.7);
      } else {
        INST.box(t, [ch[0], ch[1], ch[2], ch[0] + 12, ch[2], ch[1]][i] + 12, 0.8);
      }
      if (s.inst !== "box" && bar % 16 >= 2) { // the tune joins after two bars, rests every so often
        const k = (bar % 2) * s.beats + i, d = motif[k];
        if (d != null && !(bar % 8 === 7 && i > 2)) {
          const m = scaleNote(s, (bar % 8 >= 4 && bar % 8 < 6) ? d + 2 : d);
          let len = 1; while (k + len < motif.length && motif[k + len] == null && len < 3) len++;
          INST.lead(t, m, 1, dt * len * 0.95, s);
        }
      }
    }
    function start(id, pin) {
      const s = STATIONS.find((x) => x.id === id); if (!s) return false;
      if (pin) { pinned = true; setPref("station", id); }
      if (cur === s && timer) return true;
      cur = s; stepN = 0; motif = null; next = 0;
      if (!timer) timer = setInterval(schedule, 60);
      return true;
    }
    function stop(byUser) { cur = null; clearInterval(timer); timer = 0; if (byUser) { pinned = true; setPref("station", "off"); } }
    const self = {
      stations: () => STATIONS.map((s) => ({ id: s.id, name: s.name, es: s.es })),
      play: (id) => start(id || (cur && cur.id) || ISLAND_STATION[amb.island] || "cozy", true),
      next() { const i = STATIONS.indexOf(cur), s = STATIONS[(i + 1) % STATIONS.length]; start(s.id, true); return { id: s.id, name: s.name, es: s.es }; },
      stop: () => stop(true),
      now: () => (cur ? { id: cur.id, name: cur.name, es: cur.es } : null),
      auto() { pinned = false; setPref("station", null); self.island(amb.island); return self.now(); },
      // what the island plays by itself: its own band, the music box at night at home, or what the radio was set to
      island(id) {
        if (!id) { stop(false); return; }
        const p = prefs().station;
        if (p === "off") return stop(false);
        if (p && STATIONS.some((s) => s.id === p)) return start(p, false);
        const night = window.__pocoNight;
        start(night && (id === "home" || id === "house") ? "lullaby" : ISLAND_STATION[id] || "cozy", false);
      },
      wake() { if (cur && !timer) timer = setInterval(schedule, 60); },
      get pinned() { return pinned; }
    };
    return self;
  })();
  window.addEventListener("poco:time-of-day", (e) => { window.__pocoNight = !!(e.detail && e.detail.isNight); });

  /* ---------- the island screen: the bed and the band come and go with it ---------- */
  let explicit = false;
  function scene(o) {
    o = o || {};
    if ("island" in o) explicit = !!o.island;
    amb.set(o);
    if ("island" in o) mus.island(o.island);
    return { island: amb.island };
  }
  function watchApp() {
    const el = document.getElementById("app"); if (!el || !window.MutationObserver) return;
    const check = () => {
      const on = !!el.querySelector(":scope > .isl, #isl");
      if (on && !amb.island) { const a = app(); scene({ island: (a && a.side && a.side()) || "en", auto: true }); explicit = false; }
      else if (!on && amb.island) { amb.set({ island: null }); mus.island(null); explicit = false; }
      mountSettings();
    };
    new MutationObserver(check).observe(el, { childList: true });
    check();
  }
  // soft clicks on the island's own buttons
  document.addEventListener("click", (e) => { const b = e.target && e.target.closest && e.target.closest("#isl button"); if (b && amb.island) play("tap", { vol: 0.5 }); }, true);

  /* ---------- the sliders (Settings, Sound and voice) ---------- */
  const bi = (en, es) => { const a = app(); return a && a.side && a.side() !== "en" ? en : `${en} <span class="es">· ${es}</span>`; };
  function settingsHtml() {
    const p = prefs(), row = (k, en, es) => `<label class="ls-row"><span>${bi(en, es)}</span><input type="range" min="0" max="100" step="5" data-ls="${k}" value="${Math.round(p[k] * 100)}" aria-label="${en}"></label>`;
    return `<div class="card life-sound" id="lifeSound"><h3>${bi("Island sounds", "Sonidos de la isla")}</h3>
      ${row("music", "Music", "Música")}${row("effects", "Effects", "Efectos")}${row("ambient", "Nature", "Naturaleza")}
      <p class="small muted ls-note">${bi("Made by the app as you play. Quiet when the app is in the background.", "Los hace la app mientras juegas. Silencio cuando la app está en segundo plano.")}</p></div>`;
  }
  function mount(host) {
    if (!host || host.querySelector("#lifeSound")) return;
    host.insertAdjacentHTML("beforeend", settingsHtml());
    host.querySelectorAll("[data-ls]").forEach((r) => {
      r.addEventListener("input", () => volume(r.dataset.ls, +r.value / 100));
      r.addEventListener("change", () => { if (r.dataset.ls === "effects") play("pop"); });
    });
  }
  function mountSettings() { const sec = document.getElementById("set-voice"); if (sec) mount(sec); }

  function volume(kind, v) {
    if (kind == null) return prefs();
    if (!(kind in DEF)) return null;
    if (v != null) { setPref(kind, Math.max(0, Math.min(1, +v || 0))); levels(); }
    return prefs()[kind];
  }

  const api = {
    play, step, walk, scene,
    note(n, inst, o) { // a note to play on a piano (or marimba, music_box, guitar, uke, bell, xylophone)
      o = o || {};
      if (!live() || !allowed() || hidden || forced) return false;
      const g = ac.createGain(); g.gain.value = o.vol == null ? 1 : o.vol; g.connect(o.pan ? pan(bus.effects, o.pan) : bus.effects);
      keys(g, ac.currentTime + 0.005, noteOf(n, 60), inst || "piano");
      setTimeout(() => { try { g.disconnect(); } catch (e) { /* ignore */ } }, 4000);
      return true;
    },
    noteOf: (n) => noteOf(n, null),
    ui: (kind) => play({ tap: "tap", open: "open", close: "close", toggle: "toggle", error: "error", select: "select" }[kind] || "click", { vol: 0.7 }),
    names: () => Object.keys(SFX),
    has: (n) => !!(SFX[n] || SFX[ALIAS[n]]),
    aliases: () => Object.assign({}, ALIAS),
    surfaces: () => Object.keys(STEP),
    near: (o) => amb.near(o),
    music: mus,
    volume,
    mute(on) { forced = !!on; levels(); return forced; },
    muted: () => forced || hidden || !allowed(),
    ready: live,
    unlock,
    settingsHtml, mount,
    stations: () => mus.stations(),
    get island() { return amb.island; },
    _test: { BEDS, STATIONS, want: (k) => amb.want(k), ctx: () => ac, measure,
      level() { if (!meter || !meter.getFloatTimeDomainData) return 0; const d = new Float32Array(meter.fftSize); meter.getFloatTimeDomainData(d); let s = 0; for (const x of d) s += x * x; return Math.sqrt(s / d.length); } }
  };
  window.POCO_LIFE_SOUND = api;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watchApp); else watchApp();
})();
