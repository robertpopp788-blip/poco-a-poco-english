/* Island music (life/sound.js) in jsdom with a strict fake WebAudio (it fails on values the real one refuses).
   Checks: play() and note() are safe no-ops, quiet until a tap, the radio, the music volume in S.life.sound,
   Sounds off / mute / hidden, the island screen bringing the band, the Settings slider; the learning games' beat, the answer
   sounds (rising with a streak), the end flourish, making room for speech and the mic, the radio coming back, the two switches.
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
  createBiquadFilter() { const n = new Node(); n.frequency = new Param(350); n.Q = new Param(1); return n; }
  createBufferSource() { return new Src(); }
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
  let talk = "";
  w.POCO_APP = { S, save: () => saves++, side: () => "en", talking: () => talk };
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
  const gs = d.getElementById("lsGame"), cs = d.getElementById("lsCue");
  ok(gs && cs && gs.checked && cs.checked && /Música en los juegos/.test(gs.parentElement.textContent), "two switches, Game music and Answer sounds, both on");

  console.log("Learning games");
  const G = L.game, st0 = () => G.state();
  ok(G.cue(true, 1) === false && G.finish(100) === false, "no answer sound or flourish with no game open");
  d.getElementById("app").innerHTML = `<div id="isl"></div>`; await wait(10);
  M.play("fiesta"); ok(M.now().id === "fiesta", "(the island radio is on: Fiesta)");
  d.getElementById("app").innerHTML = `<div class="gx-play"></div>`; G.start("es"); await wait(10);
  ok(st0().on && st0().music && st0().side === "es" && M.now() === null, "a game opens: its beat takes over from the radio (Spanish side)");
  let n0 = notes; await wait(500);
  ok(notes > n0, "the beat plays (" + (notes - n0) + " notes in half a second)");
  n0 = notes; ok(G.cue(true, 1) === true && st0().cues === 1 && notes - n0 === 4, "a right answer: a cue (two notes, each with a soft octave)");
  n0 = notes; G.cue(true, 5); ok(notes - n0 === 6, "five in a row: a third note on top");
  n0 = notes; ok(G.cue(false) === true && st0().misses === 1 && notes - n0 === 1, "a wrong answer: one very soft tap");
  talk = "talk"; await wait(150); ok(st0().ducked === 0.2, "the app speaks a word: the beat dips");
  talk = "mic"; await wait(150); ok(st0().ducked === 0, "the mic listens: the beat goes quiet");
  talk = ""; await wait(150); ok(st0().ducked === 1, "done talking: back up");
  cs.checked = false; cs.dispatchEvent(new w.Event("change", { bubbles: true }));
  ok(S.settings.answerSounds === false && G.cue(true, 1) === false, "Answer sounds off: saved, no cue");
  cs.checked = true; cs.dispatchEvent(new w.Event("change", { bubbles: true })); ok(S.settings.answerSounds === true, "and back on");
  gs.checked = false; gs.dispatchEvent(new w.Event("change", { bubbles: true }));
  ok(S.settings.gameMusic === false && !st0().music && st0().on, "Game music off in the middle of a game: the beat stops at once");
  ok(G.cue(true, 2) === true, "the answer sounds still play without the beat");
  gs.checked = true; gs.dispatchEvent(new w.Event("change", { bubbles: true })); ok(st0().music, "Game music back on: the beat comes back");
  S.settings.sound = false; ok(G.cue(true, 1) === false, "Sounds off (Settings): no cue either"); S.settings.sound = true;
  hidden = true; d.dispatchEvent(new w.Event("visibilitychange")); await wait(10);
  ok(G.cue(true, 1) === false && L.muted(), "app hidden: quiet");
  hidden = false; d.dispatchEvent(new w.Event("visibilitychange")); await wait(10);
  n0 = notes; ok(G.finish(95) === true && st0().finished && notes - n0 >= 9, "the round ends: a flourish (a bigger one for 90% and up)");
  ok(G.finish(95) === false, "only once a round");
  await wait(2400); ok(!st0().music && st0().on, "then the beat fades out and stops");
  G.start("en"); ok(st0().music && !st0().finished, "Again: a new round, the beat again");
  d.getElementById("app").innerHTML = `<div id="isl"></div>`; G.stop(); await wait(10);
  ok(!st0().on && !st0().music && M.now() && M.now().id === "fiesta", "leaving the game for the island: the radio comes back (Fiesta)");
  d.getElementById("app").innerHTML = `<div></div>`; await wait(10);
  G.start("geo"); ok(st0().side === "geo" && st0().music, "Geography has its own beat");
  G.stop(); ok(!st0().music && M.now() === null, "leaving to a page that is not the island: silence");
  G.start("xx"); ok(st0().side === "en", "an unknown side gets the English beat"); G.stop();
  ok(!bad.length && !errs.length, "no refused values, no errors" + (bad.length || errs.length ? ": " + bad.concat(errs).slice(0, 4).join(" | ") : ""));

  console.log(`\n${passes} passed, ${fails} failed`);
  w.close();
  process.exit(fails ? 1 : 0);
})();
