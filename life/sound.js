/* Island music: a small generative band per island, made with WebAudio (no files). window.POCO_LIFE_SOUND
   music.stations(), music.play(id), music.next(), music.stop(), music.now(), music.auto()   the radio
   volume(v?)  music volume 0..1 (S.life.sound.music), mute(on), muted()
   play(), note(): no-ops (the sound effects are gone; old callers stay safe)
   Starts after the first tap or key, plays while the island is on screen, silent when hidden or Sounds is off. */
(function () {
  "use strict";
  const AC = window.AudioContext || window.webkitAudioContext;
  let ac, out, verb, forced = false, cur = null, timer = 0, next = 0, n = 0, motif = null, isl = null;
  const app = () => window.POCO_APP, S = () => app() && app().S;
  const rnd = (a, b) => a + Math.random() * (b - a), pick = (xs) => xs[Math.floor(Math.random() * xs.length)];
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const pref = (k) => { const s = S(); return s && s.life && s.life.sound && s.life.sound[k]; };
  const vol = () => { const v = pref("music"); return v == null ? 0.45 : v; };
  const on = () => { const s = S(); return !forced && !document.hidden && !(s && s.settings && s.settings.sound === false); };
  const live = () => !!(ac && ac.state === "running");
  function level() { if (out) out.gain.setTargetAtTime(on() ? vol() * 0.5 : 0, ac.currentTime, 0.1); }
  function save(k, v) {
    const s = S(); if (!s) return;
    ((s.life = s.life || {}).sound = s.life.sound || {})[k] = v;
    clearTimeout(save.t); save.t = setTimeout(() => app().save(), 400);
  }
  function unlock() {
    if (!AC) return;
    if (!ac) {
      ac = new AC(); out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination);
      verb = ac.createConvolver();
      const len = ac.sampleRate * 1.8, b = ac.createBuffer(2, len, ac.sampleRate);
      for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
      verb.buffer = b; const vg = ac.createGain(); vg.gain.value = 0.22; verb.connect(vg); vg.connect(out);
    }
    if (ac.state !== "running" && !document.hidden) ac.resume().then(level, () => {});
  }
  ["pointerdown", "keydown", "touchend"].forEach((e) => document.addEventListener(e, unlock, { capture: true, passive: true }));
  document.addEventListener("visibilitychange", () => { if (!ac) return; level(); if (document.hidden) ac.suspend().catch(() => {}); else ac.resume().catch(() => {}); });
  document.addEventListener("change", (e) => { if (e.target.id === "ssd") level(); }); // Settings: Sounds

  // one note: o = { type, vol, lp, lpTo, vib: [rate, cents], wet }
  function tone(t, f, dur, o) {
    const os = ac.createOscillator(), g = ac.createGain();
    let src = os;
    os.type = o.type || "sine"; os.frequency.value = f;
    g.gain.setValueAtTime(1e-4, t); g.gain.linearRampToValueAtTime(o.vol, t + 0.005); g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
    if (o.lp) { const x = ac.createBiquadFilter(); x.frequency.setValueAtTime(o.lp, t); if (o.lpTo) x.frequency.exponentialRampToValueAtTime(o.lpTo, t + dur); os.connect(x); src = x; }
    if (o.vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = o.vib[0]; lg.gain.value = o.vib[1]; l.connect(lg); lg.connect(os.detune); l.start(t); l.stop(t + dur); }
    src.connect(g); g.connect(out); if (o.wet) g.connect(verb);
    os.start(t); os.stop(t + dur + 0.05);
  }
  const INST = {
    uke: (t, m, v) => { tone(t, hz(m), 0.5, { type: "triangle", vol: 0.09 * v, lp: 2600, lpTo: 700 }); tone(t, hz(m) * 2, 0.15, { type: "square", vol: 0.012 * v, lp: 3000 }); },
    guitar: (t, m, v) => { tone(t, hz(m), 0.7, { type: "sawtooth", vol: 0.05 * v, lp: 2200, lpTo: 500 }); tone(t, hz(m) * 1.003, 0.5, { type: "triangle", vol: 0.04 * v }); },
    marimba: (t, m, v) => { tone(t, hz(m), 0.45, { vol: 0.12 * v }); tone(t, hz(m) * 4, 0.08, { vol: 0.03 * v }); },
    box: (t, m, v) => { tone(t, hz(m), 1.2, { vol: 0.07 * v, wet: 1 }); tone(t, hz(m) * 3, 0.3, { vol: 0.015 * v }); },
    bass: (t, m, d) => tone(t, hz(m), d, { type: "triangle", vol: 0.13, lp: 500 })
  };
  const ST = [
    { id: "cozy", name: "Cozy Strings", es: "Cuerdas tranquilas", bpm: 92, beats: 8, key: 60, chords: [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]], scale: [0, 2, 4, 7, 9], inst: "uke" },
    { id: "fiesta", name: "Fiesta Guitars", es: "Guitarras de fiesta", bpm: 132, beats: 6, key: 57, chords: [[0, 3, 7], [5, 8, 12], [7, 11, 14], [0, 3, 7], [3, 7, 10], [10, 14, 17], [7, 11, 14], [0, 3, 7]], scale: [0, 2, 3, 5, 7, 8, 11], inst: "guitar" },
    { id: "talavera", name: "Talavera Marimba", es: "Marimba de Talavera", bpm: 112, beats: 6, key: 55, chords: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7], [9, 12, 16], [5, 9, 12], [2, 5, 9], [7, 11, 14]], scale: [0, 2, 4, 5, 7, 9, 11], inst: "marimba" },
    { id: "lullaby", name: "Night Music Box", es: "Caja de música", bpm: 66, beats: 6, key: 64, chords: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]], scale: [0, 2, 4, 7, 9], inst: "box" }
  ];
  const SIDE = { en: "cozy", geo: "fiesta", es: "talavera" };
  // a two-bar tune that comes back, a little changed
  function newMotif(s) {
    let d = Math.floor(rnd(2, 5));
    return Array.from({ length: s.beats * 2 }, (_, i) => (Math.random() < (i % 2 ? 0.35 : 0.65) ? (d = Math.max(0, Math.min(s.scale.length * 2 - 1, d + pick([-2, -1, -1, 1, 1, 2, 0])))) : null));
  }
  function beat(s, t, dt) {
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
    const dt = 60 / cur.bpm / 2;
    if (next < ac.currentTime) next = ac.currentTime + 0.05;
    while (next < ac.currentTime + 0.3) { beat(cur, next, dt); n++; next += dt * (n % 2 ? 1.04 : 0.96); } // a little swing
  }
  function start(id, pin) {
    const s = ST.find((x) => x.id === id); if (!s) return false;
    if (pin) save("station", id);
    if (cur !== s) { cur = s; n = 0; motif = null; next = 0; }
    if (!timer) timer = setInterval(tick, 60);
    return true;
  }
  function stop() { cur = null; clearInterval(timer); timer = 0; }
  const info = (s) => s && { id: s.id, name: s.name, es: s.es };
  const music = {
    stations: () => ST.map(info),
    play: (id) => start(id || (cur && cur.id) || SIDE[isl] || "cozy", true),
    next() { const s = ST[(ST.indexOf(cur) + 1) % ST.length]; start(s.id, true); return info(s); },
    stop() { stop(); save("station", "off"); },
    now: () => info(cur),
    auto() { save("station", null); music.island(isl); return info(cur); },
    island(id) { // what the island plays by itself: the radio's pick, or its own band
      const p = pref("station");
      isl = id || null;
      if (!isl || p === "off") return stop();
      start(ST.some((s) => s.id === p) ? p : SIDE[isl] || "cozy");
    }
  };

  // the island screen brings the band; Settings, Sound and voice gets the music slider
  function watch() {
    const el = document.getElementById("app"); if (!el) return;
    const check = () => {
      const here = !!el.querySelector("#isl"), ssd = document.getElementById("ssd");
      if (here !== !!isl) music.island(here ? (app() && app().side && app().side()) || "en" : null);
      if (!ssd || document.getElementById("lifeSound")) return;
      ssd.parentElement.insertAdjacentHTML("afterend", `<label class="switch" id="lifeSound"><span>Music${app().side() === "en" ? ` <span class="es">· Música</span>` : ""}</span><input type="range" min="0" max="100" step="5" value="${Math.round(vol() * 100)}" aria-label="Music volume" style="width:50%;height:44px"></label>`);
      document.querySelector("#lifeSound input").addEventListener("input", (e) => api.volume(e.target.value / 100));
    };
    new MutationObserver(check).observe(el, { childList: true });
    check();
  }
  const api = window.POCO_LIFE_SOUND = {
    play: () => false, note: () => false,
    music,
    volume(v) { if (v != null) { save("music", Math.max(0, Math.min(1, +v || 0))); if (ac) level(); } return vol(); },
    mute(x) { forced = !!x; if (ac) level(); return forced; },
    muted: () => !on(),
    ready: live,
    get island() { return isl; }
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch); else watch();
})();
