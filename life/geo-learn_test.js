/* Geography village learning spots (life/geo-learn.js), checked on the real app in jsdom: the data it reads, the questions,
   memory.js items, carrots (practice rule: 1 a day per activity), Trouble boards, today's flag, the signposts, old saves.
   Run: node life/geo-learn_test.js   (needs jsdom, from NODE_PATH or dev/node_modules; exits 1 on any failure) */
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const { JSDOM } = (() => { for (const p of ["jsdom", path.join(ROOT, "dev", "node_modules", "jsdom")]) { try { return require(p); } catch (e) { /* next */ } } throw new Error("jsdom not found"); })();
let fails = 0, passes = 0;
const ok = (cond, msg) => { if (cond) passes++; else fails++; console.log((cond ? "  ok   " : "  FAIL ") + msg); };

const sk = { ptr: 0, load: 3, good: 0, hist: [] };
const seed = () => ({ v: 1, started: "2026-01-01", level: 1, settings: { name: "", es: true, sound: false, every: 3, times: ["09:00"] },
  skills: { vocab: { ...sk }, grammar: { ...sk }, reading: { ...sk }, speaking: { ...sk } }, items: {}, days: {}, sorted: {}, para: {}, eco: { carrots: 0, total: 0 } });
function load(side, state) {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]).filter((f) => !/^(config|cloud|friends|realtime)\.js$/.test(f));
  const dom = new JSDOM(html.replace(/<script[^>]*><\/script>/g, ""), { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.HTMLElement.prototype.scrollIntoView = () => {}; w.scrollTo = () => {}; w.confirm = () => true;
  w.localStorage.setItem("pocoapoco.side", side);
  w.localStorage.setItem("pocoapoco.v1", JSON.stringify(state || seed()));
  const errs = [];
  w.addEventListener("error", (e) => errs.push(e.message));
  scripts.forEach((f) => { try { w.eval(fs.readFileSync(path.join(ROOT, f), "utf8")); } catch (e) { errs.push(f + ": " + e.message); } });
  return { w, G: w.POCO_LIFE_GEO_LEARN, A: w.POCO_APP, P: w.__poco, errs, scripts };
}

console.log("Loading");
const { w, G, A, P, errs, scripts } = load("geo");
ok(!errs.length, "the app loads with geo-learn" + (errs.length ? ": " + errs.join(" | ") : ""));
ok(scripts.includes("life/geo-learn.js") && scripts.indexOf("life/geo-learn.js") > scripts.indexOf("memory.js"), "index.html loads it after memory.js");
{ const idx = fs.readFileSync(path.join(ROOT, "index.html"), "utf8"); ok(idx.includes('<script src="life/geo-learn.js"></script>') && idx.includes('href="life/geo-learn.css"'), "index.html lists the script and the css (sw.js caches what index.html lists)"); }
ok(G && G.count() === w.PRESIDENTS.length && G.count() >= 45, `one statue per president (${G && G.count()})`);
const S = () => A.S;

console.log("Presidents' Walk");
const s1 = G.statue(1), s16 = G.statue(16);
ok(s1.name === "George Washington" && s1.n === 1 && /1789/.test(s1.yrs) && s1.fact.length > 10, "statue 1: name, number, years and a fact");
ok(s16.name === "Abraham Lincoln" && s16.title === "16th president", "statue 16 is Lincoln, the 16th president");
ok(S().life.geoLearn.seen[16] === 1, "visited statues are remembered in S.life.geoLearn");
ok(/Who am I\? game/.test(G.statueHtml(s16)) && /data-action="next"/.test(G.statueHtml(s16)), "the statue card has the game and next/previous");
const who = G.whoAmI(G.seeded(7));
ok(who.length === 5 && who.every((q, i) => !i || q.n > who[i - 1].n), "Who am I? is 5 statues, walked in row order");
ok(who.every((q) => q.choices.length === 4 && q.choices[q.answer].t === q.say && new Set(q.choices.map((c) => c.t)).size === 4), "4 different names, the right one among them");
ok(who.every((q) => !q.prompt.includes(q.say)), "the clue never gives the name away");

console.log("Answers feed memory.js");
const q0 = who[0];
G.answer(q0, (q0.answer + 1) % 4, 3000);
const it = S().mem && S().mem.items[q0.raw];
ok(it && it.n === 0 && it.s === 1, "a miss is recorded on the president's memory item (" + q0.raw + ")");
ok(G.recall(q0.raw) !== null && G.weight(q0.raw) > G.weight("pr-never"), "a missed item weighs more than a new one when picking");
const q1 = who[1];
G.answer(q1, q1.answer, 2500);
ok(S().mem.items[q1.raw] && S().mem.items[q1.raw].n === 1, "a right answer counts too");

console.log("Carrots: practice rule, once a day per activity");
const c0 = S().eco.carrots;
const r1 = G.finish("who", who.map((q, i) => ({ q, ok: i !== 0 })));
ok(r1.right === 4 && r1.n === 5 && S().eco.carrots === c0 + 1 && /\+1 carrot/.test(r1.reward), "a finished round pays 1 carrot");
const r2 = G.finish("who", who.map((q) => ({ q, ok: true })));
ok(S().eco.carrots === c0 + 1 && /Already got today/.test(r2.reward), "the same round again the same day pays nothing");
G.finish("quiz", who.slice(0, 2).map((q) => ({ q, ok: true })));
ok(S().eco.carrots === c0 + 1, "a round of fewer than 3 answers pays nothing");
ok((S().geo.days || {})[A.today()] >= 1, "a finished round counts as a Geography day (geoRound)");
ok(S().life.geoLearn.who.rounds === 2 && S().life.geoLearn.who.best === 5, "rounds and best are saved");

console.log("Today's flag");
const f1 = G.todayFlag(), f2 = G.todayFlag();
ok(f1 && f1.q.choices.length === 3 && f1.q.pickFlag && f1.q.choices.every((c) => /^flags\/\w+\.png$/.test(c.img)), "3 flags to pick from");
ok(f1.q.code === f2.q.code && f1.q.answer === f2.q.answer, "the same country all day");
ok(fs.existsSync(path.join(ROOT, f1.q.choices[f1.q.answer].img)), "its flag picture exists");
const cf = S().eco.carrots, rf = G.raiseFlag(f1.q, f1.q.answer);
ok(rf.ok && S().eco.carrots === cf + 1 && /\+1 carrot/.test(rf.reward), "a right flag pays 1 carrot (practice rule)");
ok(rf.ok && S().life.geoLearn.flag.day === A.today() && S().life.geoLearn.flag.code === f1.q.code, "raising it saves today's flag");
ok(G.raiseFlag(f1.q, (f1.q.answer + 1) % 3).again && G.todayFlag().raised, "it can't be raised twice a day");

console.log("Tour, quiz, globe");
const tq = G.tour(G.seeded(3));
ok(tq.length === 5 && tq.every((q) => q.kind === "cap" && ["capseu", "capsaf"].includes(q.game)), "the tour asks 5 Europe/Africa capitals");
const qq = G.quiz(G.seeded(5)), kinds = new Set(qq.map((q) => q.game));
ok(qq.length === 5 && kinds.has("pres") && kinds.has("flags") && kinds.has("capsus") && kinds.has("capseu") && kinds.has("capsaf"), "the quiz show mixes presidents, flags and three capitals");
G.finish("quiz", qq.map((q, i) => ({ q, ok: i < 4 })));
ok(S().life.geoLearn.quiz.streak === 0 && S().life.geoLearn.quiz.best >= 4, "the streak breaks on a miss and the best is kept");
G.finish("quiz", qq.map((q) => ({ q, ok: true })));
ok(S().life.geoLearn.quiz.streak === 5, "5 right in a row: streak 5");
const sp = G.spin(G.seeded(11));
ok(sp && sp.capital && ["eu", "af"].includes(sp.k), "the globe stops on a Europe or Africa country with its capital");
let flagsFound = 0, all = 0;
["eu", "af"].forEach((k) => G.countries(k).forEach((c) => { all++; if (G.country(k, c).flag) flagsFound++; }));
ok(flagsFound / all > 0.9, `most globe countries show their flag (${flagsFound}/${all})`);
ok(/data-action="country"/.test(G.browseHtml("af")) && G.countries("af").length === 54, "Pick a country lists Africa's 54");

{ const bad = []; for (let s = 0; s < 400; s++) [...G.tour(G.seeded(s)), ...G.quiz(G.seeded(s))].filter((q) => q.kind === "cap").forEach((q) => { const right = q.choices[q.answer].t; if (q.prompt.endsWith(` of ${right}?`) || q.prompt.startsWith(right + " is the capital")) bad.push(q.prompt + " " + right); });
ok(!bad.length, "no question has its answer in it (Luxembourg, Monaco, San Marino, Djibouti)" + (bad.length ? ": " + bad.slice(0, 3).join(" | ") : "")); }

console.log("Trouble boards");
const capMiss = tq.map((q, i) => ({ q, ok: i > 1 }));
const r3 = G.finish("tour", capMiss);
const n3 = r3.trouble.reduce((a, x) => a + x.ids.length, 0);
ok(n3 === 2 && r3.trouble.every((x) => /^caps:(eu|af)$/.test(x.key)), "capital misses are offered for their region's Trouble board");
ok(/Add 2 to Trouble board/.test(G.endHtml("Tour", r3)), "the end card offers it");
ok(G.addTrouble(r3.trouble) === 2 && r3.trouble.every((x) => x.ids.every((id) => P.trouble.has(x.key, id))), "sending them puts them on the board");
ok(G.troubleList(capMiss).length === 0, "items already on the board are not offered again");
ok(G.finish("who", who.map((q) => ({ q, ok: false }))).trouble.length === 0, "presidents have no Trouble board: misses only go to memory");

console.log("Signposts");
const sg = G.signs(), paris = sg[0].rows.find((r) => r.city === "Paris");
ok(sg.length === 3 && paris && Math.abs(paris.km - 6160) <= 60 && paris.bearing > 30 && paris.bearing < 70, `Paris is about 6,160 km north-east of Washington (${paris && paris.km} km, ${paris && paris.bearing}°)`);
ok(sg.every((s) => s.rows.every((r) => r.km > 0)), "every sign has distances");
const sq = G.signQ("africa", G.seeded(2));
ok(sq && sq.choices.length === 3 && sq.game === "capsaf" && /is the capital of/.test(sq.prompt), "a signpost asks which country a capital belongs to");
ok(G.signs().every((s) => s.rows.every((r) => (s.k === "states" ? G.countries("us") : G.countries(s.k === "europe" ? "eu" : "af")).includes(r.place))), "every sign place is in the capitals lists");

console.log("Cards");
const h = G.qHtml(f1.q, 0, 1);
ok((h.match(/data-action="pick"/g) || []).length === 3 && /<img/.test(h), "the flag card has 3 picture buttons");
const box = w.document.createElement("div"); box.innerHTML = G.qHtml(qq[0], 0, 5);
G.mark(box, qq[0], (qq[0].answer + 1) % qq[0].choices.length);
ok(box.querySelector(".gl-opt.ok") && box.querySelector(".gl-opt.no") && /Not quite/.test(box.querySelector(".gl-msg").textContent), "a miss shows the right answer");
const emo = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
ok(![G.statueHtml(s1), G.endHtml("x", r3), G.countryHtml(sp), G.signHtml(sg[1]), G.introHtml("a", ["b"])].some((x) => emo.test(x)), "no emojis in the cards");
ok(/&lt;b&gt;/.test(G.introHtml("<b>", [])), "text is escaped");

console.log("Old saves");
const old = load("geo", seed());
ok(!old.errs.length && old.G.st().quiz.streak === 0 && old.A.S.life.geoLearn, "a save without S.life starts cleanly");
const en = load("en");
ok(!en.errs.length && en.G.count() > 0, "the English side loads it too (the 3D side only shows it on Geography)");

console.log(`\n${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
