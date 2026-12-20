/* Island music (life/sound.js) in jsdom with a strict fake WebAudio (it fails on values the real one refuses).
   Checks: play() and note() are safe no-ops, quiet until a tap, the radio, the music volume in S.life.sound,
   Sounds off / mute / hidden, the island screen bringing the band, the Settings slider.
   Run: node life/sound_test.js   (needs jsdom, from NODE_PATH or dev/node_modules; exits 1 on any failure) */
"use strict";
const fs = require("fs"), path = require("path");
const { JSDOM } = (() => { try { return require("jsdom"); } catch (e) { return require(path.join(__dirname, "..", "dev", "node_modules", "jsdom")); } })();
let fails = 0, passes = 0;
const ok = (c, m) => { if (c) passes++; else fails++; console.log((c ? "  ok   " : "  FAIL ") + m); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const bad = [];
let made = 0, notes = 0;
const fin = (v, w) => { if (typeof v !== "number" || !isFinite(v)) bad.push(w + ": " + v); };
class Param {
  constructor(v) { this.value = v; }
  setValueAtTime(v, t) { fin(v, "set"); fin(t, "set t"); }
  linearRampToValueAtTime(v, t) { fin(v, "lin"); fin(t, "lin t"); }
  exponentialRampToValueAtTime(v, t) { fin(v, "exp"); fin(t, "exp t"); if (!(v > 0)) bad.push("exp to " + v); }
  setTargetAtTime(v, t, c) { fin(v, "target"); fin(t, "target t"); if (!(c > 0)) bad.push("target c " + c); }
}
class Node { connect(x) { if (!(x instanceof Node) && !(x instanceof Param)) bad.push("connect"); return x; } }
class Src extends Node {
  start(t) { if (this.on) bad.push("started twice"); this.on = true; notes++; fin(t, "start"); }
  stop(t) { if (!this.on) bad.push("stop before start"); fin(t, "stop"); }
}
class Ctx {
  constructor() { made++; this.state = "suspended"; this.sampleRate = 8000; this.destination = new Node(); this.t0 = Date.now(); }
  get currentTime() { return (Date.now() - this.t0) / 1000; }
  resume() { this.state = "running"; return Promise.resolve(); }
  suspend() { this.state = "suspended"; return Promise.resolve(); }
  createGain() { const n = new Node(); n.gain = new Param(1); return n; }
  createOscillator() { const n = new Src(); n.frequency = new Param(440); n.detune = new Param(0); return n; }
  createBiquadFilter() { const n = new Node(); n.frequency = new Param(350); return n; }
  createConvolver() { return new Node(); }
  createBuffer(ch, len) { const d = Array.from({ length: ch }, () => new Float32Array(len)); return { getChannelData: (i) => d[i] }; }
}

(async () => {
  const dom = new JSDOM(`<!DOCTYPE html><body><main id="app"></main></body>`, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window, d = w.document;
  w.AudioContext = Ctx;
  let saves = 0, hidden = false;
  Object.defineProperty(d, "hidden", { get: () => hidden });
  const S = { settings: { sound: true } }; // an old save, no S.life
  w.POCO_APP = { S, save: () => saves++, side: () => "en" };
  const errs = []; w.addEventListener("error", (e) => errs.push(e.message));
  w.eval(fs.readFileSync(path.join(__dirname, "sound.js"), "utf8"));
  const L = w.POCO_LIFE_SOUND, M = L.music;

  console.log("Old callers");
  ok(L.play("splash") === false && L.note("C4", "piano") === false, "play() and note() are quiet no-ops");
  ok(!S.life && made === 0, "nothing saved, no AudioContext before a tap");

  console.log("The radio");
  d.dispatchEvent(new w.Event("pointerdown")); await wait(10);
  ok(made === 1 && L.ready(), "the first tap starts the audio");
  const st = M.stations();
  ok(st.length === 4 && st.every((s) => s.id && s.name && s.es), st.map((s) => s.name).join(", "));
  ok(M.play("fiesta") && M.now().id === "fiesta" && S.life.sound.station === "fiesta", "play(id) plays it and remembers it");
  await wait(400);
  ok(notes > 0, "the band plays notes (" + notes + ")");
  ok(M.next().id === "talavera" && M.now().id === "talavera", "next() moves on");
  M.stop();
  ok(M.now() === null && S.life.sound.station === "off", "stop(): off, remembered");
  d.getElementById("app").innerHTML = `<div id="isl"></div>`; await wait(10);
  ok(L.island === "en" && M.now() === null, "off stays off on the island");
  ok(M.auto().id === "cozy", "auto(): the island's own band (English: Cozy)");
  d.getElementById("app").innerHTML = `<div></div>`; await wait(10);
  ok(L.island === null && M.now() === null, "leaving the island stops it");
  d.getElementById("app").innerHTML = `<div id="isl"></div>`; await wait(10);
  ok(M.now() && M.now().id === "cozy", "coming back starts it again");

  console.log("Volume and quiet");
  ok(L.volume() === 0.45 && L.volume(0.2) === 0.2 && S.life.sound.music === 0.2, "volume(0.2) is saved in S.life.sound.music");
  ok(L.volume(5) === 1 && L.volume(-1) === 0, "kept between 0 and 1");
  await wait(450);
  ok(saves >= 1, "saved once the slider stops");
  S.settings.sound = false; ok(L.muted(), "Settings, Sounds off: muted"); S.settings.sound = true;
  ok(L.mute(true) && L.muted() && !L.mute(false) && !L.muted(), "mute(on/off)");
  hidden = true; d.dispatchEvent(new w.Event("visibilitychange")); await wait(10);
  ok(L.muted() && !L.ready(), "app hidden: muted and suspended");
  hidden = false; d.dispatchEvent(new w.Event("visibilitychange")); await wait(10);
  ok(L.ready(), "back in front");

  console.log("Settings");
  d.getElementById("app").innerHTML = `<section id="set-voice"><div class="card"><div class="switch"><span>Sounds</span><input type="checkbox" id="ssd"></div></div></section>`; await wait(10);
  const r = d.querySelector("#lifeSound input[type=range]");
  ok(r && d.querySelectorAll("#lifeSound").length === 1 && /Música/.test(d.getElementById("lifeSound").textContent), "one Music slider under Sounds, in English and Spanish");
  r.value = "70"; r.dispatchEvent(new w.Event("input"));
  ok(S.life.sound.music === 0.7, "moving it sets the music volume");
  ok(!bad.length && !errs.length, "no refused values, no errors" + (bad.length || errs.length ? ": " + bad.concat(errs).slice(0, 4).join(" | ") : ""));

  console.log(`\n${passes} passed, ${fails} failed`);
  w.close();
  process.exit(fails ? 1 : 0);
})();
