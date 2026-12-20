/* Island sounds (life/sound.js) in jsdom with a strict fake WebAudio: it fails on any value the real one would refuse
   (a ramp to zero, a time that isn't a number, a node started twice...).
   Checks: quiet until a tap, every named sound and footstep, notes, aliases, the sliders and S.life.sound, Sounds off,
   mute, hidden app, island beds by time of day, the radio, the island screen coming and going.
   Run: node life/sound_test.js   (needs jsdom, from NODE_PATH or dev/node_modules; exits 1 on any failure) */
"use strict";
const fs = require("fs"), path = require("path");
const { JSDOM } = (() => { try { return require("jsdom"); } catch (e) { return require(path.join(__dirname, "..", "dev", "node_modules", "jsdom")); } })();
let fails = 0, passes = 0;
const ok = (cond, msg) => { if (cond) passes++; else fails++; console.log((cond ? "  ok   " : "  FAIL ") + msg); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// ---- a strict fake of the WebAudio parts sound.js uses ----
const bad = [];
let made = 0, started = 0, suspended = 0;
const fin = (v, what) => { if (typeof v !== "number" || !isFinite(v)) bad.push(what + " not a number: " + v); };
class Param {
  constructor(v) { this.value = v; }
  setValueAtTime(v, t) { fin(v, "setValueAtTime value"); fin(t, "setValueAtTime time"); return this; }
  linearRampToValueAtTime(v, t) { fin(v, "linearRamp value"); fin(t, "linearRamp time"); return this; }
  exponentialRampToValueAtTime(v, t) { fin(v, "expRamp value"); fin(t, "expRamp time"); if (!(v > 0)) bad.push("expRamp to " + v); return this; }
  setTargetAtTime(v, t, c) { fin(v, "setTarget value"); fin(t, "setTarget time"); if (!(c > 0)) bad.push("setTarget constant " + c); return this; }
  cancelScheduledValues() { return this; }
}
class Node {
  constructor(c) { this.context = c; }
  connect(x) { if (!(x instanceof Node) && !(x instanceof Param)) bad.push("connect to " + (x && x.constructor && x.constructor.name)); return x; }
  disconnect() {}
}
class Src extends Node {
  start(t) { if (this.on) bad.push("started twice"); this.on = true; started++; if (t != null) fin(t, "start time"); }
  stop(t) { if (this.off) bad.push("stopped twice"); if (!this.on) bad.push("stopped before start"); this.off = true; if (t != null) fin(t, "stop time"); setTimeout(() => this.onended && this.onended(), 0); }
}
class Ctx {
  constructor() { made++; this.state = "suspended"; this.currentTime = 0; this.sampleRate = 8000; this.destination = new Node(this); this.t0 = Date.now(); }
  get currentTime() { return (Date.now() - this.t0) / 1000; } set currentTime(v) {}
  resume() { if (!this.blocked) this.state = "running"; return Promise.resolve(); }
  suspend() { suspended++; this.state = "suspended"; return Promise.resolve(); }
  createGain() { const n = new Node(this); n.gain = new Param(1); return n; }
  createOscillator() { const n = new Src(this); n.type = "sine"; n.frequency = new Param(440); n.detune = new Param(0); return n; }
  createBiquadFilter() { const n = new Node(this); n.type = "lowpass"; n.frequency = new Param(350); n.Q = new Param(1); return n; }
  createBufferSource() { const n = new Src(this); n.buffer = null; n.loop = false; return n; }
  createBuffer(ch, len) { const d = Array.from({ length: ch }, () => new Float32Array(len)); return { getChannelData: (i) => d[i], length: len, numberOfChannels: ch }; }
  createConvolver() { const n = new Node(this); n.buffer = null; return n; }
  createDynamicsCompressor() { const n = new Node(this); n.threshold = new Param(-24); n.ratio = new Param(12); return n; }
  createStereoPanner() { const n = new Node(this); n.pan = new Param(0); return n; }
}

(async () => {
  const dom = new JSDOM(`<!DOCTYPE html><body><main id="app"></main></body>`, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window, d = w.document;
  w.AudioContext = Ctx;
  let saves = 0, hiddenNow = false;
  Object.defineProperty(d, "hidden", { get: () => hiddenNow });
  const S = { settings: { sound: true } }; // an old save: no S.life yet
  w.POCO_APP = { S, save: () => saves++, side: () => "en" };
  const infos = []; w.console.info = (...a) => infos.push(a.join(" "));
  const errs = []; w.addEventListener("error", (e) => errs.push(e.message));
  w.eval(fs.readFileSync(path.join(__dirname, "sound.js"), "utf8"));
  const L = w.POCO_LIFE_SOUND;

  console.log("The API");
  ok(L && typeof L.play === "function" && typeof L.step === "function" && typeof L.scene === "function" && L.music && typeof L.music.next === "function", "window.POCO_LIFE_SOUND with play, step, scene, music");
  const names = L.names();
  ok(names.length >= 60, names.length + " named sounds");
  ["splash", "pop", "chop", "water_pour", "coin", "door_open", "bell", "chicken", "cow", "dog_bark", "cat_meow", "chime", "swoosh", "fishing_reel", "fireworks", "cheer", "piano", "rabbit", "bee", "slide", "campfire", "trampoline", "goat", "sheep", "pig", "duck", "frog", "hello"]
    .forEach((n) => { if (!L.has(n)) ok(false, "missing " + n); });
  ok(true, "the asked-for names are all there");
  ok(L.has("bark") && L.has("moo") && L.has("bounce"), "and the obvious other names (bark, moo, bounce...)");

  ok(!S.life, "an old save loads, and nothing is added to it until something changes");
  console.log("Quiet until a tap");
  ok(L.play("pop") === false && made === 0, "before any tap: nothing plays, no AudioContext made (no permission asked)");
  ok(L.ready() === false && L.music.play("cozy") === true, "the radio can be set before, it starts after the tap");
  d.dispatchEvent(new w.Event("pointerdown"));
  await wait(10);
  ok(made === 1 && L.ready(), "the first tap starts the sound");

  console.log("Every sound");
  let all = true;
  for (const n of names) { if (!L.play(n)) { all = false; ok(false, "didn't play " + n); } await wait(2); }
  ok(all, "all " + names.length + " named sounds play");
  ok(!bad.length, "no value the browser would refuse" + (bad.length ? ": " + [...new Set(bad)].slice(0, 5).join(" | ") : ""));
  ok(L.play("bark") && L.play("ribbit"), "other names play the same sound");
  ok(L.play("not_a_sound") === true && infos.some((x) => /not_a_sound/.test(x)), "an unknown name still makes a soft pop, and says so once in the console");
  ok(L.surfaces().length >= 6 && L.surfaces().every((s) => L.step(s)), "footsteps on " + L.surfaces().join(", "));
  ok(L.step("lava") === false, "an unknown surface is quiet");
  ok(L.walk("sand") === true && L.walk(null) === false, "walk(surface) starts steps, walk(null) stops them");
  ok(L.noteOf("C4") === 60 && L.noteOf("A4") === 69 && L.noteOf("F#5") === 78 && L.noteOf("Bb3") === 58 && L.noteOf(64) === 64, "notes by name or number");
  ok(["piano", "marimba", "music_box", "guitar", "uke", "bell", "xylophone"].every((i) => L.note("E4", i)), "a note on each instrument");
  ok(L.play("piano", { note: "G4" }), "play('piano', { note })");
  ok(L.ui("open") && L.ui("whatever"), "ui clicks");
  await wait(20);
  ok(!bad.length, "still no refused values" + (bad.length ? ": " + [...new Set(bad)].slice(0, 5).join(" | ") : ""));

  console.log("Volumes (S.life.sound, made when first changed)");
  const v = L.volume();
  ok(v.music > 0 && v.effects > 0 && v.ambient > 0, "defaults: music " + v.music + ", effects " + v.effects + ", ambient " + v.ambient);
  ok(L.volume("music", 0.2) === 0.2 && S.life.sound.music === 0.2, "volume('music', 0.2) is saved in S.life.sound");
  ok(L.volume("effects", 7) === 1 && L.volume("ambient", -1) === 0, "kept between 0 and 1");
  ok(L.volume("nope", 0.5) === null, "an unknown kind changes nothing");
  await wait(450);
  ok(saves >= 1, "and saved (once, after the slider stops)");
  L.volume("ambient", 0.5);

  console.log("When to be quiet");
  S.settings.sound = false;
  ok(L.play("pop") === false && L.muted(), "Settings, Sounds off: silent");
  S.settings.sound = true;
  ok(L.mute(true) && L.play("pop") === false, "mute(true): silent");
  ok(!L.mute(false) && L.play("pop"), "mute(false): back");
  hiddenNow = true; d.dispatchEvent(new w.Event("visibilitychange"));
  ok(L.play("pop") === false, "app in the background: silent");
  await wait(300);
  ok(suspended >= 1, "and the audio is suspended");
  hiddenNow = false; d.dispatchEvent(new w.Event("visibilitychange"));
  await wait(10);
  ok(L.play("pop"), "back in front: sound again");

  console.log("Islands and time of day");
  L.scene({ island: "es" });
  ok(L.island === "es" && L.music.now() && L.music.now().id === "cozy", "the radio stays on what was picked (cozy)");
  ok(L.music.auto().id === "talavera", "auto(): the Spanish island's own band, Talavera");
  w.dispatchEvent(new w.CustomEvent("poco:time-of-day", { detail: { phase: "day", isNight: false } }));
  ok(L._test.want("birds") > 0 && L._test.want("crickets") === 0 && L._test.want("bell") > 0 && L._test.want("market") > 0, "day in the plaza: birds, the church bell, the market");
  w.dispatchEvent(new w.CustomEvent("poco:time-of-day", { detail: { phase: "night", isNight: true } }));
  ok(L._test.want("birds") === 0 && L._test.want("crickets") > 0 && L._test.want("frogs") > 0 && L._test.want("market") < 0.2, "night: crickets and frogs, the birds asleep, the market quiet");
  L.scene({ island: "geo" });
  ok(L._test.want("horns") > 0 && L._test.want("gulls") === 0, "geography: harbour horns (gulls sleep at night)");
  L.near({ waves: 0 });
  ok(L._test.want("waves") === 0, "near({ waves: 0 }): away from the shore");
  L.near({ waves: 1 });
  L.scene({ island: "house" });
  ok(L._test.want("clock") > 0, "in the house: a clock, the outside muffled");
  await wait(600);
  ok(!bad.length && !errs.length, "the beds run without errors" + (errs.length ? ": " + errs.join(" | ") : ""));

  console.log("The radio");
  const st = L.music.stations();
  ok(st.length >= 4 && st.every((s) => s.id && s.name && s.es), st.length + " stations: " + st.map((s) => s.name).join(", "));
  const a = L.music.now().id, b = L.music.next();
  ok(b && b.id !== a, "next() changes station: " + b.name);
  ok(S.life.sound.station === b.id, "the pick is remembered");
  L.music.stop();
  ok(L.music.now() === null && S.life.sound.station === "off", "stop(): off, and remembered");
  L.scene({ island: "en" });
  ok(L.music.now() === null, "off stays off on the next island");
  ok(L.music.auto().id === "cozy", "auto(): the island picks again (English: Cozy)");
  await wait(400);
  ok(started > 0 && !bad.length, "the band plays notes without refused values");

  console.log("The island screen and Settings");
  L.scene({ island: null });
  ok(L.island === null && L.music.now() === null, "leaving: no bed, no band");
  d.getElementById("app").innerHTML = `<div class="isl" id="isl"><button id="b">x</button></div>`;
  await wait(10);
  ok(L.island === "en", "the island screen starts the bed by itself (the side's island)");
  d.getElementById("app").innerHTML = `<section class="set-sec" id="set-voice"><div class="card"></div></section>`;
  await wait(10);
  ok(L.island === null, "and it stops when the screen goes");
  const r = d.querySelectorAll("#lifeSound input[type=range]");
  ok(r.length === 3, "Settings, Sound and voice: three sliders");
  ok(/Música/.test(d.getElementById("lifeSound").textContent), "in English and Spanish on the English side");
  r[0].value = "70"; r[0].dispatchEvent(new w.Event("input"));
  ok(S.life.sound.music === 0.7, "moving a slider sets the volume");
  // Every name an island area asks for (ctx.sound("x"), sound("x") in world/src/life and life/) is a sound or an alias.
  const used = new Set(), root = path.join(__dirname, "..");
  for (const dir of ["world/src/life", "life"]) for (const f of fs.readdirSync(path.join(root, dir))) {
    if (!/\.js$/.test(f) || /_test\.js$/.test(f) || (dir === "life" && f === "sound.js")) continue;
    const src = fs.readFileSync(path.join(root, dir, f), "utf8");
    for (const m of src.matchAll(/\b(?:ctx\.sound|sound|POCO_LIFE_SOUND\??\.play)\??\.?\(([^;{]*?)\)/g))
      for (const s of m[1].matchAll(/(?<![=!]==?\s*)["']([a-z][a-z0-9_]+)["']/g)) used.add(s[1]);
  }
  const missing = [...used].filter((n) => !L.has(n));
  ok(used.size > 20 && !missing.length, `every sound name the areas use is there (${used.size} names)` + (missing.length ? ": missing " + missing.join(", ") : ""));
  ok(!bad.length && !errs.length, "no errors at all" + (errs.length ? ": " + errs.join(" | ") : ""));

  console.log(`\n${passes} passed, ${fails} failed`);
  w.close();
  process.exit(fails ? 1 : 0);
})();
