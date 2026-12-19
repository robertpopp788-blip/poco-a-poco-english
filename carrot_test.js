/* The carrot rules (app.js "CARROTS"), checked on the real app in jsdom.
   Run: node carrot_test.js   (needs jsdom, from NODE_PATH or dev/node_modules; exits 1 on any failure) */
"use strict";
const fs = require("fs"), path = require("path");
const { JSDOM } = (() => { try { return require("jsdom"); } catch (e) { return require(path.join(__dirname, "dev", "node_modules", "jsdom")); } })();
const ROOT = __dirname;
let fails = 0, passes = 0;
const ok = (cond, msg) => { if (cond) passes++; else fails++; console.log((cond ? "  ok   " : "  FAIL ") + msg); };

const sk = { ptr: 0, load: 3, good: 0, hist: [] };
const seed = () => ({
  v: 1, started: "2026-01-01", level: 1, settings: { name: "", es: true, sound: false, every: 3, times: ["09:00"] },
  skills: { vocab: { ...sk }, grammar: { ...sk }, reading: { ...sk }, speaking: { ...sk } }, items: {}, days: {}, sorted: {}, para: {},
  eco: { carrots: 0, total: 0 }
});
// A fresh copy of the app on one side. Scripts come from index.html, minus the network ones (accounts, sync).
function load(side, state) {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]).filter((f) => !/^(config|cloud|friends)\.js$/.test(f));
  const dom = new JSDOM(html.replace(/<script[^>]*><\/script>/g, ""), { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.HTMLElement.prototype.scrollIntoView = () => {}; w.scrollTo = () => {}; w.confirm = () => true;
  w.localStorage.setItem("pocoapoco.side", side);
  w.localStorage.setItem("pocoapoco.tab", "learn"); // the games and their cards are on the Learn tab
  w.localStorage.setItem("pocoapoco.v1", JSON.stringify(state || seed()));
  const errs = [];
  w.addEventListener("error", (e) => errs.push(e.message));
  scripts.forEach((f) => { try { w.eval(fs.readFileSync(path.join(ROOT, f), "utf8")); } catch (e) { errs.push(f + ": " + e.message); } });
  return { w, P: w.__poco, K: w.__poco.carrots, errs };
}
const carrots = (w) => w.POCO_APP.ECO().carrots;
const pay = (w, fn) => { const before = carrots(w); const html = fn(); return { n: carrots(w) - before, html }; };
const yesterday = () => "2000-01-01"; // any earlier day

console.log("Geography");
{
  const { w, P, K, errs } = load("geo");
  ok(!errs.length, "the app loads" + (errs.length ? ": " + errs.join(" | ") : ""));
  const things = K.geoThings();
  ok(things.size > 100 && [...things.values()].every((d) => !d), `${things.size} games, groups and modes to finish, none done yet`);
  ok(!w.US_MAP && things.has("capsus:map") && things.has("capseu:map:1-23:hard"), "capitals map games count before the map file is loaded (maps load lazily)");
  const grabs0 = K.upForGrabs();
  ok(grabs0 === things.size * K.FIRST_MAX, `up for grabs at the start: ${grabs0} (${things.size} x ${K.FIRST_MAX})`);

  // first finish ever: Europe flags, one at a time, 90%
  const f1 = pay(w, () => K.geoReward("flags:eu:one", undefined, 90, false));
  ok(f1.n === 39, `first finish of Europe flags at 90% pays 39 (old rule: 19)`);
  ok(f1.n >= 2 * (10 + Math.round(10 * 0.9)), "about double the old first-finish pay");
  ok(/for a first finish/.test(f1.html), "the end screen says it was a first finish");
  P.S.flags = P.S.flags || {}; P.S.flags.bests = P.S.flags.bests || {}; P.S.flags.bests["eu:one"] = { pct: 90, secs: 100, at: "x" };
  const prev = P.S.flags.bests["eu:one"];
  const g1 = K.upForGrabs();
  ok(g1 === grabs0 - K.FIRST_MAX + 1, `after it: ${g1} up for grabs (40 fewer, plus today's 1 for replaying it)`);

  // replays: 1, then 0 the same day, then 1 again the next day
  const r1 = pay(w, () => K.geoReward("flags:eu:one", prev, 100, false));
  ok(r1.n === 1 && /\+1 carrot for practising \(once a day\)/.test(r1.html), "replaying it the same day pays 1 (a first finish doesn't use up the day's carrot)");
  ok(K.upForGrabs() === g1 - 1, "and that 1 is no longer up for grabs");
  const r2 = pay(w, () => K.geoReward("flags:eu:one", prev, 100, false));
  ok(r2.n === 0 && /Already got today's carrot for this/.test(r2.html), "a second replay the same day pays 0 and says so");
  const r3 = pay(w, () => K.geoReward("flags:eu:tap", undefined, 80, false));
  ok(r3.n === 38, "a different mode of the same region is its own first finish (38 at 80%)");
  const prac = pay(w, () => K.geoReward("flags:af1:one", undefined, 50, true));
  ok(prac.n === 1, "practising only the missed ones (never finished in full) pays like practice: 1");
  const mix = pay(w, () => K.geoReward("flags:eu+af1:one", undefined, 100, false));
  ok(mix.n === 1, "a mix of regions repeats material: 1, not a first finish");
  w.POCO_APP.ECO().day.date = yesterday(w); // as if those were played yesterday
  const r4 = pay(w, () => K.geoReward("flags:eu:one", prev, 100, false));
  ok(r4.n === 1, "the next day it pays 1 again" + (r4.n === 1 ? "" : ` (got ${r4.n}: ${r4.html.replace(/<[^>]+>/g, " ")}; day ${JSON.stringify(w.POCO_APP.ECO().day)})`));
  const pres = pay(w, () => K.geoReward("pres:1-12:hard", undefined, 100, false));
  ok(pres.n === 40, "presidents 1-12 on Hard, first finish at 100%: 40");
  const caps = pay(w, () => K.geoReward("capsus:map:11-20", undefined, 100, false));
  ok(caps.n === 40, "US capitals map, group 2, first finish: 40");

  // no daily cap: plenty of first finishes in one day all pay
  const day0 = w.POCO_APP.ECO().day.earned;
  let total = 0;
  ["as1", "as2", "ca", "oc", "am", "af2"].forEach((g) => { total += pay(w, () => K.geoReward(`flags:${g}:one`, undefined, 100, false)).n; });
  ok(total === 240 && w.POCO_APP.ECO().day.earned - day0 === 240 && w.POCO_APP.ECO().day.earned > 150, `six more first finishes the same day all pay (${total}): no 150 cap`);
  // the wallet line and the tags on the cards
  w.POCO_APP.home();
  w.localStorage.setItem("pocoapoco.tab", "today"); w.POCO_APP.home(); // the wallet is on the Today tab
  const wal = w.document.querySelector(".eco-grabs");
  w.localStorage.setItem("pocoapoco.tab", "learn"); w.POCO_APP.home(); // the cards are on Learn
  ok(wal && new RegExp(`^${K.upForGrabs()} more up for grabs$`).test(wal.textContent), `geography wallet: "${wal && wal.textContent}"`);
  ok(w.document.querySelector('#flagCard [data-act="fplay"][data-m="one"] small.rw'), "the flags play button carries a reward tag");
  ok(w.document.querySelector('#presCard small.rw.new'), "unfinished presidents boards show +40");
}

console.log("English");
{
  const { w, P, K, errs } = load("en");
  ok(!errs.length, "the app loads" + (errs.length ? ": " + errs.join(" | ") : ""));
  const boards = Object.values(P.BOARDS).reduce((a, A) => a + (A.all || [A]).length, 0);
  ok(K.upForGrabs() === boards * 40, `up for grabs: ${K.upForGrabs()} = ${boards} boards x 40`);
  const B = P.BOARDS.b2.all ? P.BOARDS.b2.all[1] : P.BOARDS.a1; // a second board of a level shares its level's record
  const first = pay(w, () => K.payCarrots(K.wbThing(B), K.wbDone(B) ? "again" : "first", 1));
  ok(first.n === 40 && /first finish · /.test(first.html), "first finish of a board at 100%: 40, said in both languages");
  const lvl = P.S[B.key] = P.S[B.key] || {}; lvl.bests = lvl.bests || {}; lvl.bests[(B.n ? B.n + ":" : "") + "tap"] = { pct: 100, secs: 60, at: "x" };
  ok(K.wbDone(B) && (!B.n || !K.wbDone(P.BOARDS[B.key])), "finishing board 2 of a level marks only that board done");
  const again = pay(w, () => K.payCarrots(K.wbThing(B), "again", 1)), again2 = pay(w, () => K.payCarrots(K.wbThing(B), "again", 1));
  ok(again.n === 1 && /practising \(once a day\) · \+1 zanahoria/.test(again.html) && again2.n === 0 && /Ya ganaste/.test(again2.html), "replay 1, second replay 0, both bilingual");
  const les = pay(w, () => K.lessonReward("vocab", 1, "normal", 3));
  ok(les.n === 41, "a lesson round with 3 new words at 100%: 41 (20 + 12 + 3 x 3)");
  const les8 = pay(w, () => K.lessonReward("vocab", 0.5, "extra", 12));
  ok(les8.n === 50, "an extra round with 12 new items at 50%: 50 (new items counted up to 8)");
  const rev = pay(w, () => K.lessonReward("grammar", 1, "practice", 0)), rev2 = pay(w, () => K.lessonReward("grammar", 1, "normal", 0));
  ok(rev.n === 1 && rev2.n === 0, "a review round pays 1, another review round of that skill the same day 0");
  w.POCO_APP.home();
  w.localStorage.setItem("pocoapoco.tab", "today"); w.POCO_APP.home(); // the wallet is on the Today tab
  const wal = w.document.querySelector(".eco-grabs");
  w.localStorage.setItem("pocoapoco.tab", "learn"); w.POCO_APP.home(); // the cards are on Learn
  ok(wal && / more up for grabs · .* más por ganar/.test(wal.textContent), `english wallet is bilingual: "${wal && wal.textContent}"`);
  ok(w.document.querySelector("#wbCard small.rw"), "the board card shows its reward");
}

console.log("Spanish");
{
  const st = seed(); st.es = { started: "2026-01-01", level: 1, skills: { vocab: { ...sk }, grammar: { ...sk }, reading: { ...sk }, speaking: { ...sk } }, days: {}, sorted: {}, para: {} };
  const { w, P, K, errs } = load("es", st);
  ok(!errs.length, "the app loads" + (errs.length ? ": " + errs.join(" | ") : ""));
  const boards = Object.values(P.BOARDS).reduce((a, A) => a + (A.all || [A]).length, 0);
  ok(K.upForGrabs() === boards * 40, `Spanish up for grabs: ${K.upForGrabs()} (${boards} boards)`);
  const B = P.BOARDS.a1;
  ok(pay(w, () => K.payCarrots(K.wbThing(B), "first", 0.9)).n === 39, "first Spanish board at 90%: 39");
  ok(pay(w, () => K.payCarrots(K.wbThing(B), "again", 0.9)).n === 1, "then 1 for practising it");
  w.POCO_APP.ECO().day.paid["en:" + K.wbThing(B)] = 1;
  ok(pay(w, () => K.payCarrots(K.wbThing(B), "again", 0.9)).n === 0, "keyed by side: the Spanish board's carrot is its own");
}

console.log(`\n${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
