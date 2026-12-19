/* Answer boxes don't stay red: after a wrong answer the box shakes red (and says aria-invalid), and it goes back to plain
   when the learner types again on the same question, and when the next question shows.
   Checked on the real app in jsdom: capitals (US, and its trouble board), a word board one word at a time (English and
   Spanish sides) and a grammar lesson with typed answers.
   Run: node input_test.js   (needs jsdom, from NODE_PATH or dev/node_modules; exits 1 on any failure)
   ROOT=<folder> runs it against another copy of the app. */
"use strict";
const fs = require("fs"), path = require("path");
const { JSDOM } = (() => { try { return require("jsdom"); } catch (e) { return require(path.join(__dirname, "dev", "node_modules", "jsdom")); } })();
const ROOT = path.resolve(process.env.ROOT || __dirname);
let fails = 0, passes = 0;
const ok = (cond, msg) => { if (cond) passes++; else fails++; console.log((cond ? "  ok   " : "  FAIL ") + msg); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const sk = { ptr: 0, load: 3, good: 0, hist: [] };
const seed = () => ({
  v: 1, started: "2026-01-01", level: 1, settings: { name: "", es: true, sound: false, every: 3, times: ["09:00"] },
  skills: { vocab: { ...sk }, grammar: { ...sk }, reading: { ...sk }, speaking: { ...sk } }, items: {}, days: {}, sorted: {}, para: {},
  eco: { carrots: 0, total: 0 }
});
function load(side) {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]).filter((f) => !/^(config|cloud|friends|realtime)\.js$/.test(f));
  const dom = new JSDOM(html.replace(/<script[^>]*><\/script>/g, ""), { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.HTMLElement.prototype.scrollIntoView = () => {}; w.scrollTo = () => {}; w.confirm = () => true;
  w.localStorage.setItem("pocoapoco.side", side);
  w.localStorage.setItem("pocoapoco.v1", JSON.stringify(seed()));
  const errs = [];
  w.addEventListener("error", (e) => errs.push(e.message));
  scripts.forEach((f) => { try { w.eval(fs.readFileSync(path.join(ROOT, f), "utf8")); } catch (e) { errs.push(f + ": " + e.message); } });
  const lvl = w.document.querySelector('[data-act="start"][data-l="1"]'); // the Spanish side asks for a level first
  if (lvl) click(w, lvl);
  return { w, d: w.document, P: w.__poco, lib: w.POCO_APP.lib, errs };
}
const click = (w, el) => el.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
const enter = (w, inp, v) => { inp.value = v; inp.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Enter", bubbles: true })); };
const typeKey = (w, inp, v) => { inp.value = v; inp.dispatchEvent(new w.Event("input", { bubbles: true })); };
const red = (inp) => inp.classList.contains("shake") || inp.classList.contains("wrong") || inp.getAttribute("aria-invalid") === "true";

/* A reused answer box: wrong, type again, wrong 3 times (moves on), then the next question. */
async function reusedBox(name, w, d, sel, promptSel, gap) {
  const inp = d.querySelector(sel), q1 = d.querySelector(promptSel).textContent;
  enter(w, inp, "zzqx");
  ok(inp.classList.contains("shake") && inp.getAttribute("aria-invalid") === "true", `${name}: a wrong answer turns the box red`);
  typeKey(w, inp, "z");
  ok(!red(inp), `${name}: typing again on the same question clears the red`);
  for (let k = 0; k < 3; k++) enter(w, inp, "zzqx");
  ok(red(inp), `${name}: three misses, red while the answer shows`);
  await wait(gap);
  const q2 = d.querySelector(promptSel).textContent, now = d.querySelector(sel);
  ok(q2 && q2 !== q1, `${name}: the next question shows (${q1} → ${q2})`);
  ok(now === inp && !red(now), `${name}: the same box, and it isn't red any more`);
}

(async () => {
  console.log("Capitals");
  {
    const { w, d, P, lib, errs } = load("geo");
    ok(!errs.length, "the app loads" + (errs.length ? ": " + errs.join(" | ") : ""));
    lib.capPlay(lib.CAPREG.us, P.CAPS.slice(0, 3));
    await reusedBox("capitals", w, d, "#caIn", "#caSt", 2600);
    console.log("Capitals trouble board");
    w.__poco.trouble.add("caps:us", [P.CAPS[0].st, P.CAPS[1].st, P.CAPS[2].st]);
    lib.capPlay(lib.CAPREG.us, null, true);
    ok(/Trouble board/.test(d.querySelector(".topbar .chip").textContent), "the trouble round opens");
    await reusedBox("trouble board", w, d, "#caIn", "#caSt", 2600);
  }

  for (const side of ["en", "es"]) {
    console.log(`Word board, one word at a time (${side})`);
    const { w, d, P, lib, errs } = load(side);
    ok(!errs.length, "the app loads" + (errs.length ? ": " + errs.join(" | ") : ""));
    lib.wbOne(P.wb);
    await reusedBox(`words ${side}`, w, d, "#woIn", "#woEs", 2800);
  }

  console.log("Grammar lesson, typed answers (es)");
  {
    const { w, d, P, errs } = load("es");
    ok(!errs.length, "the app loads" + (errs.length ? ": " + errs.join(" | ") : ""));
    const t = new Date(), day = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
    const items = P.S.items; // shared by both sides; Spanish ids start with "e"
    P.C.grammar.slice(0, 3).forEach((it) => { items[it.id] = { box: 2, due: "2026-01-01", seen: 2, right: 2, wrong: 0, last: day }; });
    w.POCO_APP.save(); w.POCO_APP.home();
    const tile = d.querySelector('[data-act="tile"][data-k="grammar"]');
    ok(!!tile, "the grammar tile is on the home page");
    if (tile) click(w, tile);
    let inp = d.querySelector("#ans");
    ok(inp && P.R && P.R.skill === "grammar", "a grammar lesson opens with a typed answer");
    if (inp) {
      const first = P.R.cur.it.id;
      enter(w, inp, "zzqx"); click(w, d.querySelector("#check"));
      ok(inp.classList.contains("wrong"), "lesson: a wrong answer turns the box red");
      await wait(300); click(w, d.querySelector("#cont"));
      inp = d.querySelector("#ans");
      ok(P.R.cur.it.id !== first, "lesson: the next question shows");
      ok(inp && !red(inp), "lesson: its box isn't red");
    }
  }

  console.log(`\n${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})();
