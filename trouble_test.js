/* Trouble boards (app.js "TROUBLE BOARDS"), checked on the real app in jsdom: the list (add, remove, graduate),
   the saved shape, the capitals card, a trouble round, its carrots and memory.js.
   Run: node trouble_test.js   (needs jsdom, from NODE_PATH or dev/node_modules; exits 1 on any failure) */
"use strict";
const fs = require("fs"), path = require("path");
const { JSDOM } = (() => { try { return require("jsdom"); } catch (e) { return require(path.join(__dirname, "dev", "node_modules", "jsdom")); } })();
const ROOT = __dirname;
let fails = 0, passes = 0;
const ok = (cond, msg) => { if (cond) passes++; else fails++; console.log((cond ? "  ok   " : "  FAIL ") + msg); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const sk = { ptr: 0, load: 3, good: 0, hist: [] };
const seed = () => ({
  v: 1, started: "2026-01-01", level: 1, settings: { name: "", es: true, sound: false, every: 3, times: ["09:00"] },
  skills: { vocab: { ...sk }, grammar: { ...sk }, reading: { ...sk }, speaking: { ...sk } }, items: {}, days: {}, sorted: {}, para: {},
  eco: { carrots: 0, total: 0 }
});
// A fresh copy of the app on one side. Scripts come from index.html, minus the network ones (accounts, sync).
function load(side, state) {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]).filter((f) => !/^(config|cloud|friends|realtime)\.js$/.test(f));
  const dom = new JSDOM(html.replace(/<script[^>]*><\/script>/g, ""), { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.HTMLElement.prototype.scrollIntoView = () => {}; w.scrollTo = () => {}; w.confirm = () => true;
  w.localStorage.setItem("pocoapoco.side", side);
  w.localStorage.setItem("pocoapoco.tab", "learn"); // the games and their cards are on the Learn tab
  w.localStorage.setItem("pocoapoco.v1", JSON.stringify(state || seed()));
  const errs = [];
  w.addEventListener("error", (e) => errs.push(e.message));
  scripts.forEach((f) => { try { w.eval(fs.readFileSync(path.join(ROOT, f), "utf8")); } catch (e) { errs.push(f + ": " + e.message); } });
  return { w, d: w.document, P: w.__poco, T: w.__poco.trouble, errs };
}
const click = (w, el) => el.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));

(async () => {
  console.log("The list");
  const { w, d, P, T, errs } = load("geo");
  ok(!errs.length, "the app loads" + (errs.length ? ": " + errs.join(" | ") : ""));
  const US = "caps:us", EU = "caps:eu";
  ok(T.CATS[US] && T.CATS[EU] && T.GRAD === 3, "capitals plug in: one board for the US, one for Europe; graduate after 3 in a row");
  ok(T.ids(US).length === 0 && P.S.trouble === undefined, "nothing on a board, and nothing saved, at the start");
  ok(T.add(US, ["Vermont", "Nevada", "Vermont"]) === 2, "adding Vermont, Nevada (and Vermont twice) adds 2");
  ok(T.add(US, ["Nevada", "Maine"]) === 1 && T.ids(US).join() === "Vermont,Nevada,Maine", "adding again only adds the new one, in order");
  ok(T.ids(EU).length === 0, "the Europe board is its own");
  ok(T.remove(US, ["Maine", "Ohio"]) === 1 && !T.has(US, "Maine"), "taking Maine (and Ohio, not on it) off takes 1");

  console.log("Graduating");
  [true, true].forEach((x) => T.seen(US, "Vermont", x));
  ok(T.run(US, "Vermont") === 2 && T.ready(US).length === 0, "2 right in a row: not ready yet");
  T.seen(US, "Vermont", false);
  ok(T.run(US, "Vermont") === 0, "a miss starts the run again");
  [1, 2, 3].forEach(() => T.seen(US, "Vermont", true));
  ok(T.ready(US).join() === "Vermont", "3 right in a row: ready to graduate");
  ok(T.has(US, "Vermont"), "but still on the board: nothing leaves without a tap");
  ok(T.seen(US, "Ohio", true) === 0 && !T.has(US, "Ohio"), "an answer for an item not on the board changes nothing");

  console.log("Saved shape (synced with the rest of S)");
  const saved = JSON.parse(JSON.stringify(P.S.trouble));
  ok(JSON.stringify(saved) === JSON.stringify({ "caps:us": { ids: ["Vermont", "Nevada"], run: { Vermont: 3, Nevada: 0 } } }), "S.trouble = " + JSON.stringify(saved));
  w.POCO_APP.save();
  const again = load("geo", JSON.parse(w.localStorage.getItem("pocoapoco.v1")));
  ok(again.T.ids(US).join() === "Vermont,Nevada" && again.T.run(US, "Vermont") === 3, "it comes back after a reload");
  T.remove(US, ["Vermont", "Nevada"]);
  ok(!("caps:us" in P.S.trouble), "an emptied board leaves no record behind");

  console.log("memory.js");
  T.add(EU, ["Moldova"]);
  ok(T.isMem("ce:Moldova") && !T.isMem("ce:France") && !T.isMem("cu:Moldova"), "memory.js sees ce:Moldova as a trouble item, and nothing else");
  const mem = w.POCO_APP.mem;
  ok(!!mem, "memory.js is loaded");

  console.log("The capitals card");
  w.POCO_APP.home();
  ok(d.querySelector('#capCard-eu [data-act="ctrouble"]') && /1 country/.test(d.querySelector('#capCard-eu [data-act="ctrouble"]').textContent), "Europe's card shows its Trouble board: 1 country");
  ok(!d.querySelector('#capCard-us [data-act="ctrouble"]'), "the US card hides it while empty");
  w.localStorage.setItem("pocoapoco.tab", "today"); w.POCO_APP.home(); // the wallet is on the Today tab
  const wal = d.querySelector(".eco-grabs");
  ok(wal && /up for grabs/.test(wal.textContent), "the wallet still shows what's up for grabs");
  w.localStorage.setItem("pocoapoco.tab", "learn"); w.POCO_APP.home(); // back to the cards on Learn

  console.log("Picking on the See them all list");
  click(w, d.querySelector('#capCard-us [data-act="csee"]'));
  const row = (id) => d.querySelector(`.tr-row[data-id="${id}"]`);
  ok(d.querySelectorAll(".tr-row").length === 50, "all 50 states are listed");
  ["Vermont", "Nevada", "South Dakota"].forEach((id) => click(w, row(id)));
  ok(row("Vermont").classList.contains("on") && /Send 3 to Trouble board/.test(d.querySelector(".tr-send").textContent), "3 ticked: Send 3 to Trouble board");
  click(w, d.querySelector(".tr-send"));
  ok(T.ids(US).join() === "Vermont,Nevada,South Dakota" && row("Vermont").classList.contains("in") && !row("Vermont").classList.contains("on"), "sent: they're on the board, ticks cleared");
  click(w, row("Nevada"));
  ok(/Take 1 off the board/.test(d.querySelector(".tr-off").textContent), "ticking one already on it offers to take it off");
  click(w, d.querySelector(".tr-off"));
  ok(T.ids(US).join() === "Vermont,South Dakota", "and it comes off");

  console.log("A trouble round (type the capital)");
  const before = w.POCO_APP.ECO().carrots;
  w.POCO_APP.lib.capPlay(P.CAPREG ? P.CAPREG.us : w.POCO_APP.lib.CAPREG.us, null, true);
  ok(/Trouble board/.test(d.querySelector(".topbar .chip").textContent), "the round says Trouble board");
  const answer = async (right) => {
    const st = d.querySelector("#caSt").textContent, c = P.CAPS.find((x) => x.st === st), inp = d.querySelector("#caIn");
    inp.value = right ? c.cap : "Nowhere"; inp.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    if (!right) for (let k = 0; k < 2; k++) { inp.value = "Nowhere"; inp.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Enter", bubbles: true })); }
    await wait(right ? 1200 : 2500); return st;
  };
  ok(d.querySelector(".tr-flag.on"), "the current item shows it's on the Trouble board");
  const a1 = await answer(true), a2 = await answer(true);
  ok(a1 !== a2 && d.querySelector(".fin"), "both answered, the round ends");
  ok(/\+1 carrot for practising/.test(d.body.textContent) && w.POCO_APP.ECO().carrots === before + 1, "a trouble round pays 1 carrot (practice)");
  ok(T.run(US, "Vermont") === 1 && T.run(US, "South Dakota") === 1, "each got one dot");
  w.POCO_APP.lib.capPlay(w.POCO_APP.lib.CAPREG.us, null, true); await answer(true); await answer(true);
  ok(/Already got today's carrot/.test(d.body.textContent) && w.POCO_APP.ECO().carrots === before + 1, "a second trouble round the same day pays 0");
  w.POCO_APP.lib.capPlay(w.POCO_APP.lib.CAPREG.us, null, true); await answer(true); await answer(true);
  ok(T.ready(US).length === 2 && /2 states right 3 times in a row/.test(d.body.textContent), "after 3 right rounds both are offered to graduate");
  ok(d.querySelectorAll(".tr-row.on").length === 2 && /Graduate 2/.test(d.querySelector(".tr-off").textContent), "ticked, with a Graduate 2 button");
  click(w, d.querySelector('.tr-row[data-id="South Dakota"]'));
  click(w, d.querySelector(".tr-off"));
  ok(T.ids(US).join() === "South Dakota", "untick one, Graduate: only Vermont leaves");
  ok(!d.querySelector('.tr-row[data-id="Vermont"]') && d.querySelector('.tr-row[data-id="South Dakota"]') && !d.querySelector(".tr-ready"), "Vermont's row and the offer leave the screen; South Dakota stays");

  console.log("End of a normal round: the missed ones are ticked");
  const cs = w.POCO_APP.lib.CS(w.POCO_APP.lib.CAPREG.us); cs.groups = [1]; w.POCO_APP.save();
  w.POCO_APP.lib.capPlay(w.POCO_APP.lib.CAPREG.us, [P.CAPS[0], P.CAPS[1], P.CAPS[2]]);
  const missed = [await answer(false)]; await answer(true); await answer(true);
  while (!d.querySelector(".fin")) await answer(true);
  ok(d.querySelector(`.tr-row.on[data-id="${missed[0]}"]`) && d.querySelectorAll(".tr-row.on").length === 1, `the missed one (${missed[0]}) is ticked, the others aren't`);
  click(w, d.querySelector(".tr-send"));
  ok(T.has(US, missed[0]) && d.querySelector('#trEndBtn [data-act="board"]'), "sent; a Trouble board button appears on the end screen");

  console.log("Africa");
  const AF = "caps:af", L = w.POCO_APP.lib;
  ok(T.CATS[AF] && T.CATS[AF].items().length === 54, "Africa has its own board, over its 54 countries");
  ok(T.add(AF, ["Chad", "Comoros", "Chad"]) === 2 && T.ids(US).indexOf("Chad") < 0, "adding Chad and Comoros fills only the Africa board");
  ok(T.isMem("ca:Chad") && !T.isMem("ce:Chad") && !T.isMem("ca:Kenya"), "memory.js sees ca:Chad as a trouble item");
  w.POCO_APP.home();
  ok(/2 countries/.test((d.querySelector('#capCard-af [data-act="ctrouble"]') || {}).textContent || ""), "the Africa card shows its Trouble board: 2 countries");
  const beforeAf = w.POCO_APP.ECO().carrots;
  L.capPlay(L.CAPREG.af, null, true);
  ok(/Trouble board/.test(d.querySelector(".topbar .chip").textContent), "an Africa trouble round");
  const answerAf = async () => { const st = d.querySelector("#caSt").textContent, c = P.AFCAPS.find((x) => x.st === st), inp = d.querySelector("#caIn");
    inp.value = c.cap; inp.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Enter", bubbles: true })); await wait(1200); };
  await answerAf(); await answerAf();
  ok(d.querySelector(".fin") && w.POCO_APP.ECO().carrots === beforeAf + 1 && T.run(AF, "Chad") === 1 && T.run(AF, "Comoros") === 1, "both right: 1 carrot, one dot each");
  ok(!((w.POCO_APP.S.capsAf || {}).bests || {})["1-54"], "a trouble round saves no best score");
  T.remove(AF, ["Chad", "Comoros"]);
  ok(!T.ids(AF).length, "and the Africa board can be emptied");

  console.log(`\n${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.log("CRASH", e.stack); process.exit(1); });
