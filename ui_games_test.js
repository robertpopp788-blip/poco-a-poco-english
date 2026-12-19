/* Play screens (app.js "PLAY FEEDBACK"), checked on the real app in jsdom: the streak chip, the slim counter that keeps
   its full text, Enter to go on, the end card (Again / Next / home) and Next taking you to the next board, the buzz setting.
   Run: node ui_games_test.js   (needs jsdom, from NODE_PATH or dev/node_modules; exits 1 on any failure) */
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
function load(side, state) {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]).filter((f) => !/^(config|cloud|friends|realtime)\.js$/.test(f));
  const dom = new JSDOM(html.replace(/<script[^>]*><\/script>/g, ""), { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.HTMLElement.prototype.scrollIntoView = () => {}; w.scrollTo = () => {}; w.confirm = () => true;
  const buzzed = [];
  w.navigator.vibrate = (p) => { buzzed.push(p); return true; };
  w.localStorage.setItem("pocoapoco.side", side);
  w.localStorage.setItem("pocoapoco.tab", "learn"); // the games are on the Learn tab
  w.localStorage.setItem("pocoapoco.v1", JSON.stringify(state || seed()));
  const errs = [];
  w.addEventListener("error", (e) => errs.push(e.message));
  scripts.forEach((f) => { try { w.eval(fs.readFileSync(path.join(ROOT, f), "utf8")); } catch (e) { errs.push(f + ": " + e.message); } });
  return { w, d: w.document, P: w.__poco, errs, buzzed };
}
const click = (w, el) => el.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
const key = (w, el, k) => el.dispatchEvent(new w.KeyboardEvent("keydown", { key: k, bubbles: true }));

(async () => {
  const { w, d, P, errs, buzzed } = load("en");
  const $ = (s) => d.querySelector(s);
  ok(!errs.length, "the app loads" + (errs.length ? ": " + errs.join(" | ") : ""));

  console.log("Word board: streak, counter, feedback");
  click(w, $('[data-nav="learn"]') || d.body); click(w, $('[data-act="wblevel"][data-b="a1"]'));
  const B = P.wb; click(w, $('[data-act="wbplay"]'));
  ok($(".gx-play") && $("#wbCount"), "the board opens as a play screen");
  ok(/^0\/24 · 0 right$/.test($("#wbCount").textContent), "the counter keeps its full text: " + $("#wbCount").textContent);
  ok($("#wbCount .gx-sr") && $("#wbCount b").textContent === "0", "but shows only 0/24 (the rest is for screen readers)");
  const now = () => B.list.find((x) => x.es === $("#wbWho").textContent);
  const tapRight = () => click(w, $(`.wb-cell[data-w="${now().en}"]`));
  tapRight(); ok($("#gxRun") && $("#gxRun").textContent === "", "1 right: no streak chip yet");
  tapRight(); ok(/2 in a row/.test($("#gxRun").textContent), "2 right: the chip says 2 in a row");
  ok(buzzed.length >= 2, "a right answer buzzes a little");
  const wrong = [...d.querySelectorAll(".wb-cell")].find((c) => !c.classList.contains("face") && c.dataset.w !== now().en);
  const before = buzzed.length; click(w, wrong);
  ok($("#gxRun").textContent === "" && buzzed.length === before + 1, "a wrong tap ends the streak and buzzes");
  ok(!/gx-/.test(wrong.className), "feedback leaves no class behind on the cell");
  for (let g = 0; g < 40 && $("#wbWho"); g++) tapRight();
  await wait(1300);

  console.log("End card");
  ok($(".fin.gx-end .score") && /\d+%/.test($(".fin .score").textContent), "one card with the score");
  ok(/23 of 24 words on the first try/.test($(".gx-line").textContent), "the line: " + $(".gx-line").textContent);
  ok($(".gx-btns [data-act='again']") && $(".gx-btns [data-act='nextb']"), "two buttons: Again and Next");
  ok($(".gx-btns .gx-main") && $(".gx-btns .gx-main").dataset.act === "nextb", "Next is the main button");
  ok(d.activeElement === $(".gx-btns .gx-main"), "and has the focus, so Enter presses it");
  ok($(".gx-missed [data-act='missed']") && /Practice it/.test($(".gx-missed [data-act='missed']").textContent), "the missed one, with a button to practise it");
  ok($(".gx-home [data-act='home']"), "home stays one tap away");
  ok(/carrot/.test($(".gx-body").textContent), "the carrots are on the card");
  const nextName = $(".gx-btns [data-act='nextb']").textContent.replace(/^Next: | →$/g, "");
  click(w, $(".gx-btns [data-act='nextb']"));
  ok($("#wbWho") && P.wb !== B && P.wb.name === nextName, "Next opens the next board: " + nextName + " / " + (P.wb && P.wb.name));
  click(w, $('[data-act="quit"]'));

  console.log("One at a time: Enter goes on");
  click(w, $('[data-nav="learn"]') || d.body);
  click(w, $('[data-act="wbone"]'));
  const B2 = P.wb, inp = $("#woIn"), word = () => B2.list.find((x) => x.es === $("#woEs").textContent);
  const first = word(); inp.value = first.en; key(w, inp, "Enter");
  ok(/Right/.test($("#woMsg").textContent) && $(".gx-reveal").textContent.trim(), "right: the answer shows under the box");
  ok(inp.value === "", "the box is cleared, ready for the next");
  key(w, inp, "Enter");
  ok($("#woEs").textContent !== first.es && /^1\/24/.test($("#woCount").textContent), "Enter on the empty box goes on at once");
  click(w, $('[data-act="quit"]'));

  console.log("Lessons: keys");
  click(w, $('[data-nav="learn"]') || d.body);
  const tile = $('[data-act="tile"][data-k="grammar"]') || $('[data-act="extra"][data-k="grammar"]');
  if (tile) {
    click(w, tile);
    let picked = false;
    for (let g = 0; g < 20 && !picked; g++) {
      if ($(".opts .opt")) { key(w, d.body, "1"); picked = !!$("#cont"); }
      else if ($("#cont")) key(w, d.body, "Enter");
      else break;
    }
    ok(picked, "1 picks the first answer");
    ok($("#cont .gx-key") && /Enter/.test($("#cont").textContent), "Continue shows its key");
    await wait(300); // Continue ignores presses in the first 250 ms
    const q = $(".prompt") && $(".prompt").textContent; key(w, d.body, "Enter");
    ok(!$("#cont") || ($(".prompt") && $(".prompt").textContent !== q), "Enter goes on");
  } else ok(false, "no grammar tile on home");

  console.log("Settings: buzz");
  click(w, $('[data-nav="settings"]'));
  const sb = $("#sbz"); ok(sb && sb.checked, "a Buzz switch, on by default (only where the phone can buzz)");
  if (sb) { sb.checked = false; sb.dispatchEvent(new w.Event("change", { bubbles: true })); }
  ok(P.S.settings.buzz === false, "switching it off is saved");

  console.log(`\n${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})();
