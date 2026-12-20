/* Game music (life/sound.js POCO_LIFE_SOUND.game, hooked in app.js show(), yay/nope and endFx), checked on the real app in
   jsdom with a fake WebAudio: a learning game starts the beat, each answer plays a cue (or a soft tap), the end card plays the
   flourish, leaving stops it; on all three sides; the two switches in Settings; the beat dips while the app speaks.
   Run: node game_music_test.js   (needs jsdom, from NODE_PATH or dev/node_modules; exits 1 on any failure) */
"use strict";
const fs = require("fs"), path = require("path");
const { JSDOM } = (() => { try { return require("jsdom"); } catch (e) { return require(path.join(__dirname, "dev", "node_modules", "jsdom")); } })();
const ROOT = __dirname;
let fails = 0, passes = 0;
const ok = (cond, msg) => { if (cond) passes++; else fails++; console.log((cond ? "  ok   " : "  FAIL ") + msg); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// a fake WebAudio that counts contexts and notes
let made = 0, notes = 0;
class Param { constructor(v) { this.value = v; } setValueAtTime() {} linearRampToValueAtTime() {} exponentialRampToValueAtTime() {} setTargetAtTime() {} }
class Node { connect(x) { return x; } }
class Src extends Node { start() { notes++; } stop() {} }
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

const sk = { ptr: 0, load: 3, good: 0, hist: [] };
const seed = (lv) => ({
  v: 1, started: "2026-01-01", level: lv || 1, settings: { name: "", es: true, sound: true, every: 3, times: ["09:00"] },
  skills: { vocab: { ...sk }, grammar: { ...sk }, reading: { ...sk }, speaking: { ...sk } }, items: {}, days: {}, sorted: {}, para: {},
  eco: { carrots: 0, total: 0 }
});
function load(side, state) {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]).filter((f) => !/^(config|cloud|friends|realtime)\.js$/.test(f));
  const dom = new JSDOM(html.replace(/<script[^>]*><\/script>/g, ""), { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.HTMLElement.prototype.scrollIntoView = () => {}; w.scrollTo = () => {}; w.confirm = () => true;
  w.AudioContext = Ctx;
  // speech: a fake speechSynthesis whose "speaking" the test sets
  const tts = { speaking: false, speak() {}, cancel() {}, getVoices: () => [], onvoiceschanged: null, addEventListener() {} };
  w.speechSynthesis = tts; w.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
  w.localStorage.setItem("pocoapoco.side", side);
  w.localStorage.setItem("pocoapoco.tab", "learn");
  w.localStorage.setItem("pocoapoco.v1", JSON.stringify(state || seed()));
  const errs = [];
  w.addEventListener("error", (e) => errs.push(e.message));
  scripts.forEach((f) => { try { w.eval(fs.readFileSync(path.join(ROOT, f), "utf8")); } catch (e) { errs.push(f + ": " + e.message); } });
  return { w, d: w.document, P: w.__poco, errs, tts };
}
const click = (w, el) => el.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
const key = (w, el, k) => el.dispatchEvent(new w.KeyboardEvent("keydown", { key: k, bubbles: true }));
const tap = (w) => w.document.dispatchEvent(new w.Event("pointerdown")); // iOS: audio only after a tap

// A lesson on the Learn tab: pick answer 1 and go on until the end card. Returns the answers given.
async function lesson(w, d, k) {
  const $ = (s) => d.querySelector(s);
  click(w, $('[data-nav="learn"]') || d.body);
  const tile = $(`[data-act="tile"][data-k="${k}"]`) || $(`[data-act="extra"][data-k="${k}"]`);
  if (!tile) return -1;
  click(w, tile);
  let picked = 0;
  for (let g = 0; g < 80; g++) {
    if ($("#cont")) { await wait(260); key(w, d.body, "Enter"); }
    else if ($(".opts .opt")) { key(w, d.body, "1"); picked++; }
    else break;
  }
  return picked;
}

(async () => {
  const st = (w) => w.POCO_LIFE_SOUND.game.state();

  console.log("English: a word board");
  {
    const { w, d, P, errs, tts } = load("en");
    const $ = (s) => d.querySelector(s);
    ok(!errs.length, "the app loads" + (errs.length ? ": " + errs.join(" | ") : ""));
    ok(made === 0 && w.POCO_LIFE_SOUND && !w.POCO_LIFE_SOUND.ready(), "no audio before a tap");
    tap(w); await wait(10);
    ok(made === 1 && w.POCO_LIFE_SOUND.ready(), "the first tap starts it");
    click(w, $('[data-nav="learn"]') || d.body); click(w, $('[data-act="wblevel"][data-b="a1"]'));
    ok(!st(w).on && !st(w).music, "the Learn tab: no beat");
    const B = P.wb; click(w, $('[data-act="wbplay"]'));
    ok(st(w).on && st(w).music && st(w).side === "en", "the board opens: the English beat starts");
    let n0 = notes; await wait(400); ok(notes > n0, "and plays (" + (notes - n0) + " notes)");
    const now = () => B.list.find((x) => x.es === $("#wbWho").textContent);
    const tapRight = () => click(w, $(`.wb-cell[data-w="${now().en}"]`));
    tapRight(); tapRight();
    ok(st(w).cues === 2, "two right taps: two cues");
    const wrong = [...d.querySelectorAll(".wb-cell")].find((c) => !c.classList.contains("face") && c.dataset.w !== now().en);
    click(w, wrong); ok(st(w).misses === 1, "a wrong tap: one soft tap");
    tts.speaking = true; await wait(150); ok(st(w).ducked === 0.2, "the app speaks a word: the beat dips");
    tts.speaking = false; await wait(150); ok(st(w).ducked === 1, "and comes back");
    for (let g = 0; g < 40 && $("#wbWho"); g++) tapRight();
    await wait(1300);
    ok($(".fin.gx-end") && st(w).finished, "the end card: the flourish");
    await wait(2300); ok(st(w).on && !st(w).music, "then the beat fades out");
    click(w, $(".gx-btns [data-act='again']")); await wait(10);
    ok(st(w).music && !st(w).finished, "Again: the beat again");
    click(w, $('[data-act="quit"]')); await wait(10);
    ok(!st(w).on && !st(w).music, "quit: quiet");

    console.log("English: a lesson");
    const c0 = st(w).cues + st(w).misses, picked = await lesson(w, d, "grammar");
    ok(picked > 0 && st(w).cues + st(w).misses - c0 === picked, `${picked} answers, ${st(w).cues + st(w).misses - c0} sounds`);
    ok(st(w).finished || !st(w).on, "the lesson's end card: the flourish");
    click(w, $('[data-nav="home"]') || $('[data-act="home"]') || d.body); await wait(10);
    ok(!st(w).on, "home: quiet");

    console.log("Settings");
    click(w, $('[data-nav="settings"]')); await wait(20);
    const gs = $("#lsGame"), cs = $("#lsCue");
    ok(gs && cs && gs.checked && cs.checked && $("#lifeSound input[type=range]"), "Game music and Answer sounds (both on), next to the Music slider");
    gs.checked = false; gs.dispatchEvent(new w.Event("change", { bubbles: true }));
    cs.checked = false; cs.dispatchEvent(new w.Event("change", { bubbles: true }));
    const saved = JSON.parse(w.localStorage.getItem("pocoapoco.v1")).settings;
    ok(saved.gameMusic === false && saved.answerSounds === false, "switched off: saved in S.settings");
    click(w, $('[data-nav="learn"]')); click(w, $('[data-act="wbplay"]'));
    const c1 = st(w).cues; click(w, $(`.wb-cell[data-w="${P.wb.list.find((x) => x.es === $("#wbWho").textContent).en}"]`));
    ok(st(w).on && !st(w).music && st(w).cues === c1, "a game with both off: no beat, no cue");
    click(w, $('[data-act="quit"]'));
    w.close();
  }

  console.log("Geography: flags");
  {
    const { w, d, errs } = load("geo");
    const $ = (s) => d.querySelector(s);
    ok(!errs.length, "the app loads" + (errs.length ? ": " + errs.join(" | ") : ""));
    tap(w); await wait(10);
    click(w, $('[data-act="fplay"][data-m="tap"]'));
    ok(st(w).on && st(w).music && st(w).side === "geo", "Tap the right flag: the Geography beat");
    const c0 = st(w).cues + st(w).misses;
    for (let g = 0; g < 5; g++) { const c = [...d.querySelectorAll("[data-c]")].filter((x) => !/done|ok|help/.test(x.className))[g]; if (c) click(w, c); }
    ok(st(w).cues + st(w).misses > c0, `answers make sounds (${st(w).cues} right, ${st(w).misses} wrong)`);
    click(w, $('[data-act="quit"]')); await wait(10);
    ok(!st(w).on && !st(w).music, "quit: quiet");
    click(w, $('[data-act="cplay"]'));
    ok(st(w).on && st(w).music, "Type the capital: the beat");
    const inp = d.querySelector(".gx-play input"); if (inp) { inp.value = "zzz"; key(w, inp, "Enter"); }
    ok(st(w).misses >= 1, "a wrong capital: the soft tap");
    click(w, $('[data-act="quit"]')); await wait(10);
    w.close();
  }

  console.log("Spanish: a lesson");
  {
    const s = seed(); s.level = 1;
    const { w, d, errs } = load("es", s);
    const $ = (q) => d.querySelector(q);
    ok(!errs.length, "the app loads" + (errs.length ? ": " + errs.join(" | ") : ""));
    tap(w); await wait(10);
    if ($('[data-act="start"]')) click(w, $('[data-act="start"]'));
    const tiles = [...d.querySelectorAll('[data-act="tile"]')].map((t) => t.dataset.k);
    const k = tiles.find((x) => x === "grammar") || tiles.find((x) => x === "vocab") || tiles[0];
    click(w, $(`[data-act="tile"][data-k="${k}"]`));
    ok(st(w).on && st(w).music && st(w).side === "es", `a Spanish lesson (${k}): the Spanish beat`);
    let picked = 0;
    for (let g = 0; g < 80; g++) {
      if ($("#cont")) { await wait(260); key(w, d.body, "Enter"); } else if ($(".opts .opt")) { key(w, d.body, "1"); picked++; } else break;
    }
    ok(picked > 0 && st(w).cues + st(w).misses === picked, `${picked} answers, ${st(w).cues + st(w).misses} sounds`);
    click(w, $('[data-nav="home"]') || d.body); await wait(10);
    ok(!st(w).on && !st(w).music, "home: quiet");
    w.close();
  }

  console.log(`\n${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})();
