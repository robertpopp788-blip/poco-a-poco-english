/* Music, made with WebAudio (no files). window.POCO_LIFE_SOUND
   Island radio: music.stations(), music.play(id), music.next(), music.stop(), music.now(), music.auto()
   Games (app.js calls these from show(), yay/nope and endFx):
     game.start(side)  a quiet beat while a learning game is on screen (Cozy, Fiesta or Talavera, by side)
     game.cue(ok, streak)  a right answer: two notes in the beat's key, on the beat, a little higher with each one in a row;
                       a wrong one: a very soft low tap. game.finish(pct): a flourish, then the beat fades. game.stop()
   The beat dips while the app speaks and stops while the mic listens (POCO_APP.talking()).
   Settings, Sound and voice: Music volume, Game music and Answer sounds (S.settings.gameMusic, S.settings.answerSounds).
   volume(v?), mute(on), muted(). play(), note(): no-ops for old callers.
   Starts after the first tap or key, silent when hidden or Sounds is off. */
(function () {
  "use strict";
  const AC = window.AudioContext || window.webkitAudioContext;
  let ac, out, mus, fx, verb, hiss, forced = false, cur = null, timer = 0, next = 0, n = 0, motif = null, isl = null, ducked = 1;
  const G = { on: false, side: null, cues: 0, misses: 0, fin: false, fadeT: 0 };
  const app = () => window.POCO_APP, S = () => app() && app().S;
  const rnd = (a, b) => a + Math.random() * (b - a), pick = (xs) => xs[Math.floor(Math.random() * xs.length)];
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const pref = (k) => { const s = S(); return s && s.life && s.life.sound && s.life.sound[k]; };
  const setting = (k) => { const s = S(); return !(s && s.settings && s.settings[k] === false); }; // on unless switched off
  const vol = () => { const v = pref("music"); return v == null ? 0.45 : v; };
  const on = () => !forced && !document.hidden && setting("sound");
  const live = () => !!(ac && ac.state === "running");
  function level() {
    if (!out) return;
    const t = ac.currentTime;
    out.gain.setTargetAtTime(on() ? 1 : 0, t, 0.1);
    const g = cur && cur.game; if (g && G.fin) return; // the round is over: the beat is fading out
    mus.gain.setTargetAtTime(vol() * (g ? 0.32 : 0.5) * ducked, t, ducked < 1 ? 0.06 : 0.35);
  }
  function save(k, v) {
    const s = S(); if (!s) return;
    ((s.life = s.life || {}).sound = s.life.sound || {})[k] = v;
    clearTimeout(save.t); save.t = setTimeout(() => app().save(), 400);
  }
  function unlock() {
    if (!AC) return;
    if (!ac) {
      ac = new AC(); out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination);
      mus = ac.createGain(); mus.connect(out); fx = ac.createGain(); fx.gain.value = 0.7; fx.connect(out);
      verb = ac.createConvolver();
      const len = ac.sampleRate * 1.8, b = ac.createBuffer(2, len, ac.sampleRate);
      for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
      verb.buffer = b; const vg = ac.createGain(); vg.gain.value = 0.22; verb.connect(vg); vg.connect(mus);
      hiss = ac.createBuffer(1, ac.sampleRate / 2, ac.sampleRate); const h = hiss.getChannelData(0); for (let i = 0; i < h.length; i++) h[i] = Math.random() * 2 - 1;
    }
    if (ac.state !== "running" && !document.hidden) ac.resume().then(level, () => {});
  }
  ["pointerdown", "keydown", "touchend"].forEach((e) => document.addEventListener(e, unlock, { capture: true, passive: true }));
  document.addEventListener("visibilitychange", () => { if (!ac) return; level(); if (document.hidden) ac.suspend().catch(() => {}); else ac.resume().catch(() => {}); });
  document.addEventListener("change", (e) => { if (e.target.id === "ssd") level(); }); // Settings: Sounds

  // one note: o = { type, vol, lp, lpTo, vib: [rate, cents], wet, bus }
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
  // The game beats: steady and light, no tune (a tune gets tiring on the hundredth question), each in its side's feel.
  // cue: the scale the answer notes come from (pentatonic, so any two sound good over any chord).
  const GAME = {
    en: { game: 1, bpm: 88, beats: 8, key: 60, chords: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], cue: [0, 2, 4, 7, 9], inst: "uke" },
    geo: { game: 1, bpm: 100, beats: 8, key: 57, chords: [[0, 3, 7], [5, 8, 12], [7, 10, 14], [0, 3, 7], [3, 7, 10], [5, 8, 12], [7, 11, 14], [0, 3, 7]], cue: [0, 3, 5, 7, 10], inst: "guitar" },
    es: { game: 1, bpm: 96, beats: 6, key: 55, chords: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7], [9, 12, 16], [5, 9, 12], [2, 5, 9], [7, 11, 14]], cue: [0, 2, 4, 7, 9], inst: "marimba" }
  };
  function gameBeat(s, t, dt) {
    const bar = Math.floor(n / s.beats), i = n % s.beats, ch = s.chords[bar % s.chords.length].map((x) => x + s.key);
    shake(t, 7000, 0.05, i % 2 ? 0.012 : 0.02);
    if (s.inst === "uke") { // kick on 1 and 3, a strum on 2 and 4
      if (i % 4 === 0) { INST.kick(t); INST.bass(t, ch[i ? 2 : 0] - 24, dt * 3); }
      if (i % 4 === 2) [ch[1] + 12, ch[0] + 12, ch[2], ch[1]].forEach((m, k) => INST.uke(t + k * 0.012, m, 0.7));
    } else if (s.inst === "guitar") { // boom-chick, a soft clap on the chick
      if (i % 4 === 0) INST.bass(t, ch[i ? 2 : 0] - 24, dt * 2);
      if (i % 4 === 2) { ch.forEach((m, k) => INST.guitar(t + k * 0.014, m, 0.6)); shake(t, 1500, 0.09, 0.03); }
      if (i === 7) ch.forEach((m, k) => INST.guitar(t + k * 0.01, m + 12, 0.3));
    } else { // a marimba rolling the chord in 6/8
      if (i % 3 === 0) { INST.marimba(t, ch[0] - 12, 0.8); if (!i) INST.kick(t); }
      INST.marimba(t, [ch[0], ch[1], ch[2], ch[1] + 12, ch[2], ch[1]][i] + 12, 0.45);
    }
  }
  // a two-bar tune that comes back, a little changed (the radio)
  function newMotif(s) {
    let d = Math.floor(rnd(2, 5));
    return Array.from({ length: s.beats * 2 }, (_, i) => (Math.random() < (i % 2 ? 0.35 : 0.65) ? (d = Math.max(0, Math.min(s.scale.length * 2 - 1, d + pick([-2, -1, -1, 1, 1, 2, 0])))) : null));
  }
  function beat(s, t, dt) {
    if (s.game) return gameBeat(s, t, dt);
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
  function tick() {
    if (!cur || !live() || document.hidden) return;
    // speech and the mic come first: the beat dips while the app talks and goes quiet while it listens
    const talk = app() && app().talking ? app().talking() : "", want = talk === "mic" ? 0 : talk ? 0.2 : 1;
    if (want !== ducked) { ducked = want; level(); }
    const dt = 60 / cur.bpm / 2;
    if (next < ac.currentTime) next = ac.currentTime + 0.05;
    while (next < ac.currentTime + 0.3) { beat(cur, next, dt); n++; next += dt * (n % 2 ? 1.04 : 0.96); } // a little swing
  }
  function play(s) {
    if (cur !== s) { cur = s; n = 0; motif = null; next = 0; }
    if (!timer) timer = setInterval(tick, 60);
    if (ac) level();
  }
  function start(id, pin) {
    const s = ST.find((x) => x.id === id); if (!s) return false;
    if (pin) save("station", id);
    play(s);
    return true;
  }
  function stop() { cur = null; clearInterval(timer); timer = 0; }
  const info = (s) => s && { id: s.id, name: s.name, es: s.es };
  const music = {
    stations: () => ST.map(info),
    play: (id) => start(id || (cur && cur.id) || SIDE[isl] || "cozy", true),
    next() { const s = ST[(ST.indexOf(cur) + 1) % ST.length]; start(s.id, true); return info(s); },
    stop() { stop(); save("station", "off"); },
    now: () => (cur && !cur.game ? info(cur) : null), // a game beat is not a station
    auto() { save("station", null); music.island(isl); return info(cur); },
    island(id) { // what the island plays by itself: the radio's pick, or its own band (a game's beat is left alone)
      const p = pref("station");
      isl = id || null;
      if (cur && cur.game) return;
      if (!isl || p === "off") return stop();
      start(ST.some((s) => s.id === p) ? p : SIDE[isl] || "cozy");
    }
  };

  /* ---------- the learning games ---------- */
  const gameLoop = () => GAME[G.side] || GAME.en;
  // the next sixteenth of the beat, if one is close; otherwise right now
  function onBeat() {
    const now = ac.currentTime + 0.015;
    if (!cur || !cur.game || !next) return now;
    const q = 30 / cur.bpm / 2;
    for (let t = next - 4 * q; t < next + 2 * q; t += q) if (t >= now) return t - now < 0.1 ? t : now;
    return now;
  }
  const game = {
    start(side) {
      clearTimeout(G.fadeT);
      G.side = GAME[side] ? side : "en"; G.on = true; G.fin = false;
      if (setting("gameMusic")) play(gameLoop()); else if (cur && cur.game) stop();
    },
    stop() {
      clearTimeout(G.fadeT); G.on = false;
      if (cur && cur.game) { stop(); if (isl) music.island(isl); }
    },
    cue(ok, streak) {
      if (!G.on || !setting("answerSounds") || !live() || !on()) return false;
      const s = gameLoop(), t = onBeat();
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
        const s = gameLoop(), t = onBeat(), big = pct == null ? false : pct >= 90, steps = big ? [0, 1, 2, 3, 4, 5, 7, 10] : [0, 2, 4, 5];
        steps.forEach((k, i) => { const f = hz(s.key + 12 + s.cue[k % 5] + 12 * Math.floor(k / 5)); tone(t + i * 0.08, f, 0.5, { type: "triangle", vol: 0.12, bus: fx, wet: 1 }); });
        if (big) s.chords[0].forEach((x) => tone(t + steps.length * 0.08, hz(s.key + 12 + x), 1.4, { vol: 0.06, bus: fx, wet: 1 }));
      }
      if (cur && cur.game && mus) { mus.gain.setTargetAtTime(0, ac.currentTime + 0.4, 0.4); G.fadeT = setTimeout(() => { if (cur && cur.game) stop(); }, 2200); }
      return true;
    },
    state: () => ({ on: G.on, side: G.side, music: !!(cur && cur.game), cues: G.cues, misses: G.misses, finished: G.fin, ducked })
  };

  // the island screen brings the band; Settings, Sound and voice gets the music slider and the two game switches
  function watch() {
    const el = document.getElementById("app"); if (!el) return;
    const check = () => {
      const here = !!el.querySelector("#isl"), ssd = document.getElementById("ssd"), en = app() && app().side && app().side() === "en";
      if (here !== !!isl) music.island(here ? (app() && app().side && app().side()) || "en" : null);
      if (!ssd || document.getElementById("lifeSound")) return;
      const es = (t) => (en ? ` <span class="es">· ${t}</span>` : "");
      const sw = (id, k, label, t) => `<div class="switch"><span>${label}${es(t)}</span><input type="checkbox" id="${id}" data-k="${k}"${setting(k) ? " checked" : ""}></div>`;
      ssd.parentElement.insertAdjacentHTML("afterend", `<label class="switch" id="lifeSound"><span>Music${es("Música")}</span><input type="range" min="0" max="100" step="5" value="${Math.round(vol() * 100)}" aria-label="Music volume" style="width:50%;height:44px"></label>`
        + sw("lsGame", "gameMusic", "Game music", "Música en los juegos") + sw("lsCue", "answerSounds", "Answer sounds", "Sonidos al responder"));
      document.querySelector("#lifeSound input").addEventListener("input", (e) => api.volume(e.target.value / 100));
      ["lsGame", "lsCue"].forEach((id) => document.getElementById(id).addEventListener("change", (e) => {
        S().settings[e.target.dataset.k] = e.target.checked; app().save();
        if (e.target.id === "lsGame" && G.on) game.start(G.side);
      }));
    };
    new MutationObserver(check).observe(el, { childList: true });
    check();
  }
  const api = window.POCO_LIFE_SOUND = {
    play: () => false, note: () => false,
    music, game,
    volume(v) { if (v != null) { save("music", Math.max(0, Math.min(1, +v || 0))); if (ac) level(); } return vol(); },
    mute(x) { forced = !!x; if (ac) level(); return forced; },
    muted: () => !on(),
    ready: live,
    get island() { return isl; }
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch); else watch();
})();
