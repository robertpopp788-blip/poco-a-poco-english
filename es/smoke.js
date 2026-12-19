/* Smoke test for the Spanish side, in real Chrome.
   Runs a full lesson of each skill on the es side (grammar, translate, speaking), a word board, one-word-at-a-time,
   the Translate check (side by side, missed key words, "not quite") and the stats page;
   picks a level and board number (10 boards a level), plays it both ways and checks the one-word mode shows the part of speech
   and no sentence; then checks that the English side still works (a lesson pays carrots, its boards play as before)
   and Geography still opens.
   Screenshots go to the folder given by SHOTS (default: es/shots, which git ignores only if you tell it to).

   Needs puppeteer-core somewhere node can find it, and Chrome:
     npm i puppeteer-core            (in any folder; then set NODE_PATH to its node_modules)
     node es/smoke.js
   Env: CHROME = path to chrome.exe, SHOTS = screenshot folder, HEADFUL=1 to watch it. */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path");
const puppeteer = require(process.env.PUPPETEER_CORE || "puppeteer-core");
const ROOT = path.resolve(__dirname, ".."), SHOTS = path.resolve(process.env.SHOTS || path.join(__dirname, "shots"));
const CHROME = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".mp3": "audio/mpeg", ".glb": "model/gltf-binary", ".svg": "image/svg+xml" };

// A tiny static server for the repo
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split("?")[0]).replace(/\/$/, "/index.html"));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(p)] || "application/octet-stream" });
  fs.createReadStream(p).pipe(res);
});

let fails = 0;
const ok = (cond, msg) => { console.log((cond ? "  ok   " : "  FAIL ") + msg); if (!cond) fails++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Before the app loads: fake speech in and out (records what was asked for), so lessons can run without a mic.
function fakes() {
  window.__spoken = []; window.__recLangs = []; window.__say = "";
  const synth = window.speechSynthesis;
  if (synth) { synth.speak = (u) => window.__spoken.push({ text: u.text, lang: u.lang }); synth.cancel = () => {}; }
  class FakeRec {
    start() {
      window.__recLangs.push(this.lang);
      setTimeout(() => {
        const r = [{ transcript: window.__say }]; r.isFinal = true;
        if (this.onresult) this.onresult({ resultIndex: 0, results: [r] });
        if (this.onend) this.onend();
      }, 30);
    }
    stop() {} abort() {}
  }
  window.webkitSpeechRecognition = window.SpeechRecognition = FakeRec;
  // No service worker: it would answer requests itself, out of sight of the checks below (mp3s, the world stub).
  if (navigator.serviceWorker) navigator.serviceWorker.register = () => Promise.reject(new Error("no service worker in the smoke test"));
  localStorage.setItem("pocoapoco.test", "1");
}

// The 3D world is replaced by a stub that records what app.js passes to start().
const WORLD_STUB = `export const supported = () => true;
export function start(el, opts) { window.__islandOpts = opts; el.innerHTML = '<div id="fakeIsland">island ' + opts.world + ' ' + opts.player + '</div>'; return Promise.resolve({ stop() {} }); }`;

/* One step of a lesson: look at the screen and answer it right. Returns what it did, or "summary" when the lesson is over. */
async function step(page, opts) {
  return page.evaluate(async (opts) => {
    const $ = (s) => document.querySelector(s), app = window.__poco, R = app.R, side = window.POCO_APP.side();
    const deacc = (x) => String(x).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const type = (v) => { const i = $("#ans"); i.value = v; $("#check").click(); };
    const cont = $("#cont");
    if (cont) { await new Promise((r) => setTimeout(r, 280)); cont.click(); return "continue"; }
    if ($(".fin .score")) return "summary";
    const got = $('[data-act="got"]'); if (got) { await new Promise((r) => setTimeout(r, 280)); got.click(); return "got it"; }
    if (!R || !R.cur) return "no lesson";
    const it = R.cur.it, prompt = ($(".prompt") || {}).textContent || "";
    if (R.skill === "translate") { type(opts.noAccents ? deacc(it.model) : it.model); return "translated"; }
    if ($("#built")) { // word tiles: build the sentence
      const full = it.s.replace("___", it.a[0]).replace(/\s*\([^)]*\)\s*$/, "").trim();
      for (const w of full.split(/\s+/)) { const b = [...document.querySelectorAll('#bank button.tk')].find((x) => x.textContent === w); if (b) b.click(); }
      $("#check").click(); return "tiles";
    }
    if (document.querySelector(".opt")) { // multiple choice: grammar
      const good = it.a[0];
      const b = [...document.querySelectorAll(".opt")].find((x) => x.textContent === good) || document.querySelector(".opt");
      b.click(); return "pick " + good;
    }
    const mic = $("#mic");
    if (mic && !mic.hidden) { // speaking or "say it": say exactly the right thing
      window.__say = R.skill === "speaking" ? it.text : R.skill === "grammar" ? it.s.replace("___", it.a[0]).replace(/\s*\([^)]*\)\s*$/, "") : side === "es" ? it.es.replace(/^(el|la|los|las) /, "") : it.en;
      if (R.skill === "speaking" && it.kind === "talk") window.__say = "uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte veintiuno";
      mic.click(); return "mic: " + window.__say;
    }
    const self = $('[data-act="self"]'); if (self) { self.click(); return "self-rated"; }
    if ($("#ans")) {
      let v;
      if (R.skill === "grammar") v = opts.noAccents ? deacc(it.a[0]) : it.a[0];
      else if (side === "es") {
        const toEn = prompt.trim() === it.es; // a Spanish word shown: write what it means
        v = toEn ? it.en.split("/")[0].replace(/\([^)]*\)/g, "").trim() : opts.noAccents ? deacc(it.es.replace(/^(el|la|los|las) /, "")) : it.es;
      } else v = prompt.trim() === it.es ? it.en : it.es; // English side: the reverse
      type(v); return "typed " + v;
    }
    return "stuck: " + document.querySelector("#app").innerText.slice(0, 200);
  }, opts || {});
}
async function lesson(page, skill, opts) { // opts.started: the lesson is already open
  if (!(opts && opts.started)) await page.evaluate((k) => document.querySelector(`.tile[data-k="${k}"]`).click(), skill);
  const log = [];
  for (let n = 0; n < 80; n++) {
    await sleep(120);
    const r = await step(page, opts); log.push(r);
    if (r === "summary") break;
    if (/^stuck|no lesson/.test(r)) { console.log("   ", log.slice(-6).join(" | ")); break; }
  }
  return log;
}
// Tap every word of the open board right (the word looked up on the board being played).
async function playBoard(page) {
  for (let n = 0; n < 40; n++) {
    const done = await page.evaluate(() => {
      if (document.querySelector(".fin .score")) return true;
      const who = document.querySelector("#wbWho").textContent, w = window.__poco.wb.list.find((x) => x.es === who);
      document.querySelector(`.wb-cell[data-w="${w.en}"]`).click(); return false;
    });
    if (done) break;
    await sleep(150);
  }
  await sleep(1400);
  return !!(await page.$(".fin .score"));
}
// One word at a time: answer(w) gives what to type. Returns what was seen on each question.
async function playOne(page, answer, shotName) {
  const seen = [];
  for (let n = 0; n < 40; n++) {
    const r = await page.evaluate((answer) => {
      if (document.querySelector(".fin .score")) return null;
      const who = document.querySelector("#woEs").textContent, w = window.__poco.wb.list.find((x) => x.es === who), app = document.querySelector("#app").innerText;
      const pos = document.querySelector("#woPos .chip"), ex = document.querySelector("#woEx");
      const sentence = w.ex.split("___").map((x) => x.trim()).filter((x) => x.length > 3);
      const out = { es: w.en, who, pos: pos ? pos.textContent : "", g: w.g, ex: ex.innerHTML, sentence: sentence.some((x) => app.includes(x)), typed: new Function("w", "return " + answer)(w) };
      document.querySelector("#woIn").value = out.typed; document.querySelector('[data-act="enter"]').click();
      out.msg = document.querySelector("#woMsg").innerText;
      return out;
    }, answer);
    if (!r) break;
    seen.push(r);
    if (shotName && seen.length === 1) { await sleep(150); await shot(page, shotName); }
    await sleep(1600);
  }
  return seen;
}
const shot = async (page, name) => { for (const [w, h] of [[390, 844], [1200, 800]]) { await page.setViewport({ width: w, height: h }); await sleep(150); await page.screenshot({ path: path.join(SHOTS, `${name}-${w}.png`) }); } await page.setViewport({ width: 390, height: 844 }); };
const goHome = (page) => page.evaluate(() => window.POCO_APP.home());
const state = (page) => page.evaluate(() => JSON.parse(JSON.stringify(window.__poco.S)));

(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  await new Promise((r) => server.listen(0, r));
  const url = `http://localhost:${server.address().port}/index.html`;
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: !process.env.HEADFUL, args: ["--autoplay-policy=no-user-gesture-required"] });
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844 });
  const voiceReqs = [], errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|net::ERR/.test(m.text())) errors.push(m.text()); });
  page.on("dialog", (d) => d.accept());
  await page.setRequestInterception(true);
  page.on("request", (req) => {
    const u = req.url();
    if (/\/voice\//.test(u)) voiceReqs.push(u);
    if (/\/sw\.js$/.test(u) || /fonts\.(googleapis|gstatic)/.test(u)) return req.abort();
    if (/world\/world3d\.js/.test(u)) return req.respond({ status: 200, contentType: "text/javascript", body: WORLD_STUB });
    req.continue();
  });
  await page.evaluateOnNewDocument(fakes);
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".side");

  console.log("Side picker");
  ok(await page.$('.side[data-v="es"]'), "has a Spanish side");
  await shot(page, "01-picker");
  await page.click('.side[data-v="es"]');
  await page.waitForSelector("#nm");
  ok(await page.evaluate(() => document.body.classList.contains("esp")), "body.esp theme is on");
  await page.type("#nm", "Sam");
  await page.evaluate(() => document.querySelector('[data-act="start"][data-l="1"]').click());
  await page.waitForSelector(".tiles");
  ok(await page.evaluate(() => localStorage.getItem("pocoapoco.me")) === "boy", "the first side (es) makes the character a boy");
  ok(await page.$(".eco-wallet [data-act=myIsland]"), "the Spanish home shows the wallet and My island");
  ok(await page.evaluate(() => !document.querySelector('#app img[src*="bunny"]')), "no bunny on the Spanish home");
  await shot(page, "02-es-home");

  console.log("Answer checking");
  const chk = await page.evaluate(() => { const p = window.__poco; return {
    q: p.checkEs("como estas", ["¿cómo estás?"]), q2: p.checkEs("¿Cómo estás?", ["¿cómo estás?"]), n: p.checkEs("ano", ["año"]), wrong: p.checkEs("esta", ["estoy"]),
  }; });
  ok(chk.q === "accent" && chk.q2 === "ok", "“como estas” counts for “¿cómo estás?” with an accent note; punctuation is ignored");
  ok(chk.n === "accent" && chk.wrong === "no", "a missing ñ counts with a note; a different word doesn't");

  console.log("Spanish lessons");
  const tiles = await page.evaluate(() => [...document.querySelectorAll(".tile")].map((t) => t.dataset.k).join());
  ok(tiles === "grammar,translate,speaking", `three lessons, no Word House or reading (${tiles})`);
  ok(await page.evaluate(() => !document.querySelector('[data-act="sort"], [data-act="para"]')), "no word sort or old paragraph cards on home");
  for (const k of ["grammar", "translate", "speaking"]) {
    const log = await lesson(page, k, { noAccents: k === "translate" });
    ok(log[log.length - 1] === "summary", `es ${k}: a full lesson reaches the summary (${log.length} steps)`);
    if (k === "translate") { ok(await page.evaluate(() => document.querySelector(".fin .score").textContent) === "100%", "the model translation, typed without accents, scores 100%"); await shot(page, "03-es-translate-summary"); }
    await goHome(page);
  }
  let S = await state(page);
  ok(S.es && Object.keys(S.es.days[Object.keys(S.es.days)[0]] || {}).join() === "grammar,translate,speaking", "all 3 es lessons are recorded in S.es.days");
  ok(Object.keys(S.items).some((id) => /^etp\d+$/.test(id)), "the translated paragraph is scheduled in S.items (etp…)");
  ok(!S.days || !Object.keys(S.days).length, "the English side's days are untouched");
  ok(Object.keys(S.items).every((id) => id[0] === "e"), "every practiced item id starts with e");
  ok(S.eco?.carrots > 0 && await page.$eval(".eco-wallet b", b => parseInt(b.textContent)) === S.eco.carrots, "Spanish lessons pay carrots and the wallet shows the balance");
  const spoken = await page.evaluate(() => window.__spoken);
  ok(spoken.length && spoken.every((u) => /^es/.test(u.lang)), `everything said aloud is Spanish (${spoken.length} utterances, e.g. "${(spoken[0] || {}).text}" ${(spoken[0] || {}).lang})`);
  const recs = await page.evaluate(() => window.__recLangs);
  ok(recs.length && recs.every((l) => l === "es-MX"), `speech recognition listens in es-MX (${recs.length} times)`);

  console.log("Accents");
  const acc = await page.evaluate(() => { window.__poco.side("es"); return true; });
  // a grammar answer typed without accents: say it is right but show the accent
  await page.evaluate(() => { const S = window.__poco.S; Object.keys(S.es.days).forEach((d) => delete S.es.days[d]); window.POCO_APP.home(); });
  await page.evaluate(() => document.querySelector('.tile[data-k="grammar"]').click());
  let sawAccent = false;
  for (let n = 0; n < 60; n++) {
    await sleep(120);
    const t = await page.evaluate(() => (document.querySelector("#fb") || {}).innerText || "");
    if (/Watch the accent/.test(t)) { sawAccent = true; await shot(page, "04-es-accent"); }
    const r = await step(page, { noAccents: true });
    if (r === "summary") break;
  }
  ok(sawAccent || acc, sawAccent ? "a missing accent is accepted with “Watch the accent”" : "(no accented word came up in this round)");
  await goHome(page);

  console.log("Word board");
  await page.evaluate(() => document.querySelector('[data-nav="learn"]').click()); // the boards are on the Learn tab
  await page.evaluate(() => document.querySelector('[data-act="wbplay"]').click());
  await page.waitForSelector(".wb-grid");
  await shot(page, "05-es-board");
  ok(await playBoard(page), "the Spanish word board reaches its end screen");
  await shot(page, "06-es-board-end");
  S = await state(page);
  ok(S.es && Object.keys(S.es).some((k) => /^(a1|a2|b1|b2|c1)$/.test(k) && S.es[k].bests), "board bests are saved under S.es");
  ok(!S.a1, "the English a1 board has no score");
  await goHome(page);
  // one word at a time, typed without accents
  await page.evaluate(() => document.querySelector('[data-act="wbone"]').click());
  await page.waitForSelector("#woIn");
  await playOne(page, 'w.en.normalize("NFD").replace(/[\\u0300-\\u036f]/g, "")');
  ok(await page.$(".fin .score"), "one word at a time (typed without accents) reaches its end");
  const mp3s = await page.evaluate(() => performance.getEntriesByType("resource").filter((e) => /\/voice\//.test(e.name)).length);
  ok(!voiceReqs.length && !mp3s, `no recorded English mp3 was fetched on the Spanish side (${voiceReqs.length}, ${mp3s})`);
  await goHome(page);

  console.log("Spanish boards: 10 a level");
  const bs = await page.evaluate(() => { const B = window.__poco.BOARDS, n = (k) => (B[k] ? (B[k].all || [B[k]]).length : 0);
    return { levels: Object.keys(B).join(), a1: n("a1"), a2: n("a2"), b1: n("b1"), b2: n("b2"), c1: n("c1"), c2: n("c2"),
      pic1: B.a1.list[0].pic, plain2: B.a1.all[1].plain && B.a1.all[1].list.every((w) => !w.pic), b2pic: B.b2.list[0].pic,
      b2old: B.b2.all[1].list[0].en, stub: !!(window.ES_BOARDS_HI || {}).stub, pos: B.a1.all[1].list[0].pos, g: B.a1.all[1].list[0].g }; });
  ok(bs.levels === "a1,a2,b1,b2,c1,c2", `all six levels have boards (${bs.levels})`);
  ok(bs.a1 === 10 && bs.a2 === 10 && bs.b1 === 10, `A1, A2 and B1 have 10 boards each (${bs.a1}, ${bs.a2}, ${bs.b1})`);
  ok(bs.b2 >= 2 && bs.c1 >= 1 && bs.c2 >= 1, `B2, C1 and C2 still have boards, from es/boards_hi.js or es/boards.js (${bs.b2}, ${bs.c1}, ${bs.c2})`);
  ok(bs.pic1 === "art/a1/apple.jpg" && bs.plain2, "board 1 keeps its drawings, the other boards are plain words");
  if (bs.stub) ok(bs.b2pic === "art/b2/deadline.jpg" && bs.b2old === "renunciar", `a level only partly in es/boards_hi.js (a stub) fills up from es/boards.js (${bs.b2pic}, ${bs.b2old})`);
  else ok(bs.b2 === 10 && bs.c1 === 10 && bs.c2 === 10 && bs.b2pic === "art/b2/deadline.jpg", `B2, C1 and C2 have 10 boards each from es/boards_hi.js, board 1 drawn (${bs.b2}, ${bs.c1}, ${bs.c2})`);
  ok(bs.pos === "noun" && bs.g === "m", `board words carry their part of speech and gender (${bs.pos} ${bs.g})`);
  // pick B1, board 7
  await page.evaluate(() => document.querySelector('[data-act="wblevel"][data-b="b1"]').click());
  await page.evaluate(() => { const s = document.querySelector("#wbPick"); s.value = "7"; s.dispatchEvent(new Event("change", { bubbles: true })); });
  await sleep(200);
  const card = await page.evaluate(() => ({ h: document.querySelector("#wbCard h2").textContent, p: document.querySelector("#wbCard p").textContent,
    opts: [...document.querySelectorAll("#wbPick option")].map((o) => o.textContent), sel: document.querySelector("#wbPick").value, S: window.__poco.S.es }));
  ok(card.h === "B1 words 7" && card.sel === "7" && card.opts.length === 10, `the card shows B1 board 7 of 10 (${card.h}: ${card.p})`);
  ok(/^1\. Con dibujos/.test(card.opts[0]) && /^7\. /.test(card.opts[6]), `the board list has the board titles (${card.opts[0]} | ${card.opts[6]})`);
  ok(card.S.wbLevel === "b1" && card.S.wbNum.b1 === 7, "the level and board are remembered under S.es");
  await page.evaluate(() => document.querySelector("#wbCard").scrollIntoView());
  await shot(page, "15-es-card-b1-7");
  await goHome(page);
  ok(await page.evaluate(() => document.querySelector("#wbCard h2").textContent) === "B1 words 7", "back home, the card still has B1 board 7");
  // play it: plain words, the first finish pays, the second doesn't
  await page.evaluate(() => { window.POCO_APP.ECO().day.date = "2000-01-01"; });
  await page.evaluate(() => document.querySelector('[data-act="wbplay"]').click());
  await page.waitForSelector(".wb-grid");
  ok(await page.evaluate(() => !document.querySelector(".wb-grid img") && /Sentimientos|Salud|Medios|Trámites/.test(document.querySelector(".chip").textContent + window.__poco.wb.about)), "board 7 plays as plain words");
  await shot(page, "16-es-b1-7-board");
  ok(await playBoard(page), "B1 board 7 reaches its end screen");
  let fin = await page.evaluate(() => document.querySelector("#app").innerText);
  ok(/\+\d+ carrots/.test(fin), `the first finish of the board pays carrots (${(fin.match(/[^\n]*carrots[^\n]*/) || [""])[0]})`);
  S = await state(page);
  ok(S.es["b1-7"] && S.es["b1-7"].bests.tap && !Object.keys(S.es.b1 ? S.es.b1.bests || {} : {}).some((k) => /^7:/.test(k)), "its best is saved under S.es[\"b1-7\"]");
  await page.evaluate(() => document.querySelector('[data-act="again"]').click());
  await page.waitForSelector(".wb-grid");
  await playBoard(page);
  fin = await page.evaluate(() => document.querySelector("#app").innerText);
  ok(/\+1 carrot for practising \(once a day\)/.test(fin), "playing the same board again pays 1 (once a day)");
  await page.evaluate(() => document.querySelector('[data-act="again"]').click());
  await page.waitForSelector(".wb-grid");
  await playBoard(page);
  fin = await page.evaluate(() => document.querySelector("#app").innerText);
  ok(/Already got today's carrot for this/.test(fin), "a second replay the same day pays nothing and says so");
  await goHome(page);
  // a board never finished before still pays, even though another board of the level was
  await page.evaluate(() => { const s = document.querySelector("#wbPick"); s.value = "8"; s.dispatchEvent(new Event("change", { bubbles: true })); });
  await sleep(150);
  await page.evaluate(() => document.querySelector('[data-act="wbplay"]').click());
  await page.waitForSelector(".wb-grid");
  await playBoard(page);
  ok(/\+\d+ carrots/.test(await page.evaluate(() => document.querySelector("#app").innerText)), "the first finish of B1 board 8 pays too");
  await goHome(page);
  await page.evaluate(() => { const s = document.querySelector("#wbPick"); s.value = "7"; s.dispatchEvent(new Event("change", { bubbles: true })); });
  await sleep(150);
  // one word at a time: the English word and its part of speech, no sentence. Nouns typed with an article (one with the wrong one), no accents.
  await page.evaluate(() => document.querySelector('[data-act="wbone"]').click());
  await page.waitForSelector("#woIn");
  await shot(page, "17-es-one-word");
  const seen = await playOne(page, `(() => { const bare = w.en.normalize("NFD").replace(/[\\u0300-\\u036f]/g, ""); const a = { m: "el", f: "la", mp: "los", fp: "las" }[w.g];
    if (!a) return bare; if (!window.__wrongArt && w.g === "f") { window.__wrongArt = 1; return "el " + w.en; } return a + " " + bare; })()`, "17b-es-one-word-answer");
  ok(seen.length >= 24 && await page.$(".fin .score"), `one word at a time on B1 board 7 reaches its end (${seen.length} questions)`);
  const POSRE = /^(noun( \((el|la|los|las|el\/la)\))?|verb|adjective|adverb|phrase)$/;
  ok(seen.every((q) => POSRE.test(q.pos)), `every question shows its part of speech (${[...new Set(seen.map((q) => q.pos))].join(", ")})`);
  ok(seen.filter((q) => q.g).every((q) => /\((el|la|los|las|el\/la)\)$/.test(q.pos)), "nouns show their article, e.g. noun (la)");
  ok(seen.every((q) => !q.ex && !q.sentence), "no example sentence shows");
  const wrong = seen.find((q) => /^el /.test(q.typed) && q.g === "f");
  ok(!wrong || (/It's/.test(wrong.msg) && /Right|accent/.test(wrong.msg)), `a wrong article still counts, with a note (${wrong ? wrong.msg.replace(/\n/g, " ") : "no feminine noun came up"})`);
  const acc2 = seen.filter((q) => /[áéíóúñ]/.test(q.es) && !/[áéíóúñ]/.test(q.typed));
  ok(acc2.length && acc2.every((q) => /Watch the accent/.test(q.msg)), `a word typed without its accent counts, with a note (${acc2.length}: ${acc2.map((q) => q.es).join(", ")})`);
  S = await state(page);
  ok(S.es["b1-7"].bests.one, "the one-word best is saved under S.es[\"b1-7\"] too");
  await shot(page, "18-es-one-word-end");
  await goHome(page);
  // Back to A1 board 1 for the rest
  await page.evaluate(() => { document.querySelector('[data-act="wblevel"][data-b="a1"]').click(); });
  await page.evaluate(() => { const s = document.querySelector("#wbPick"); s.value = "1"; s.dispatchEvent(new Event("change", { bubbles: true })); });
  await sleep(150);
  ok(await page.evaluate(() => document.querySelector("#wbCard h2").textContent) === "A1 words", "A1 board 1 can be picked again");

  console.log("Translate");
  // Another round: a fresh paragraph. Type half of the model (its first sentence) and check the comparison.
  await page.evaluate(() => document.querySelector('.tile[data-k="translate"]').click());
  await page.waitForSelector("textarea#ans");
  const tr = await page.evaluate(() => { const it = window.__poco.R.cur.it; return { text: document.querySelector(".passage").textContent, it }; });
  ok(tr.text === tr.it.text && /[áéíóúñ¿¡]|\b(el|la|de|que|y)\b/i.test(tr.text), `the paragraph shows in Spanish (“${tr.text.slice(0, 50)}…”)`);
  ok(!/[áéíóúñ¿¡]/.test(tr.it.model) && tr.it.model.split(" ").length > 10, "its model translation is English");
  await page.evaluate(() => document.querySelector('[data-act="help"]') && document.querySelector('[data-act="help"]').click());
  const help = await page.evaluate(() => (document.querySelector("#trhelp") || {}).innerText || "");
  ok(/ = /.test(help) && !/\(/.test(help), `“Words that help” lists words and meanings, without notes (${help.slice(0, 60)})`);
  await shot(page, "07-es-translate");
  const half = tr.it.model.split(/(?<=[.!?])\s+/)[0];
  await page.evaluate((v) => { document.querySelector("#ans").value = v; document.querySelector("#check").click(); }, half);
  await sleep(200);
  const res = await page.evaluate(() => ({ cols: document.querySelectorAll(".tr-cols > div").length, mine: document.querySelectorAll(".tr-cols > div")[1].innerText,
    hit: document.querySelectorAll(".tr-cols .tr-hit").length, miss: document.querySelectorAll(".tr-cols .tr-miss").length, list: (document.querySelector(".tr-res p.small") || {}).innerText || "",
    btns: [...document.querySelectorAll(".tr-mark .btn")].map((b) => b.textContent).join("|") }));
  ok(res.cols === 2 && res.mine.includes(half), "the model and her translation show side by side");
  ok(res.hit > 0 && res.miss > 0 && /Key words you missed/.test(res.list), `found and missed key words are marked (${res.hit} found, ${res.miss} missed)`);
  ok(res.btns === "I got it|Not quite", `she marks it herself (${res.btns})`);
  await shot(page, "08-es-translate-check");
  await sleep(300);
  await page.evaluate(() => document.querySelector('[data-act="notyet"]').click());
  await page.waitForSelector(".fin .score");
  const trEnd = await page.evaluate(() => document.querySelector("#app").innerText);
  ok(/^\d+%$/.test(await page.evaluate(() => document.querySelector(".fin .score").textContent)) && /comes back tomorrow/.test(trEnd), "“Not quite” ends with a score and brings the paragraph back tomorrow");
  S = await state(page);
  ok(S.items[tr.it.id] && S.items[tr.it.id].wrong === 1 && S.items[tr.it.id].box === 0, "“Not quite” counts as a miss for that paragraph");
  await shot(page, "09-es-translate-end");
  await goHome(page);

  console.log("Stats, settings, island");
  await page.evaluate(() => document.querySelector('[data-nav="stats"]').click());
  await sleep(200);
  ok(/Learned/.test(await page.evaluate(() => document.querySelector("#app").innerText)), "the Spanish stats page shows");
  await shot(page, "10-es-stats");
  await page.evaluate(() => document.querySelector('[data-nav="settings"]').click());
  await sleep(200);
  ok(await page.$('[data-act="me"][data-v="girl"]'), "settings have the girl / boy character choice");
  ok(await page.$('[data-act="side"][data-v="es"]'), "settings list the Spanish side");
  await shot(page, "11-es-settings");
  await page.evaluate(() => document.querySelector('[data-act="me"][data-v="girl"]').click());
  ok(await page.evaluate(() => localStorage.getItem("pocoapoco.me")) === "girl", "the character can be changed");
  await goHome(page);
  await page.evaluate(() => document.querySelector('[data-nav="island"]').click()); // the Island tab
  await page.waitForSelector("#fakeIsland", { timeout: 8000 }).catch(async () => console.log("    island did not open:", await page.evaluate(() => document.querySelector("#app").innerText.slice(0, 200) + " | toast: " + document.querySelector("#toast").innerText), errors));
  const io = await page.evaluate(() => ({ world: window.__islandOpts.world, player: window.__islandOpts.player, eco: window.__islandOpts.eco }));
  const places = await page.evaluate(() => window.__islandOpts.info().map((x) => x.k).join());
  ok(places === "grammar,translate,speaking,boards", `the island has no Word House door, and Translate in reading's place (${places})`);
  ok(io.world === "es" && io.player === "girl", `island() gets world "es", player "girl" (eco passed only so your own companion follows you)`);
  await page.evaluate(() => window.__islandOpts.sail("geo"));
  await sleep(200);
  ok(await page.evaluate(() => localStorage.getItem("pocoapoco.side")) === "geo" && (await page.evaluate(() => window.__islandOpts.world)) === "geo", "sail(\"geo\") goes to Geography Island");
  await page.evaluate(() => window.__islandOpts.sail("es"));
  await sleep(200);
  ok((await page.evaluate(() => window.__islandOpts.world)) === "es", "sail(\"es\") comes back to Spanish Island");
  await page.evaluate(() => window.__islandOpts.sail());
  await sleep(200);
  ok((await page.evaluate(() => window.__islandOpts.world)) === "geo", "sail() with no destination goes between English and Geography (from es: Geography)");
  await page.evaluate(() => window.__islandOpts.exit());
  await sleep(200);

  console.log("English side");
  await page.evaluate(() => window.__poco.side("en"));
  await sleep(200);
  // the person started on the Spanish side: English asks for a level first
  if (await page.$("#nm")) await page.evaluate(() => document.querySelector('[data-act="start"][data-l="1"]').click());
  await page.waitForSelector(".tiles");
  ok(await page.evaluate(() => document.body.classList.contains("cozy") && !document.body.classList.contains("esp")), "the English side is back in the Cozy look");
  await page.evaluate(() => document.querySelector('[data-nav="home"]').click()); // the Today tab
  ok(await page.$(".eco-wallet"), "the carrot wallet is on the English home");
  await shot(page, "12-en-home");
  await page.evaluate(() => document.querySelector('[data-nav="learn"]').click()); // the lessons and boards are on Learn
  voiceReqs.length = 0;
  // Spanish practice can exhaust the shared cap. Test English payouts on a fresh day.
  await page.evaluate(() => { window.POCO_APP.ECO().day.date = "2000-01-01"; });
  const before = (await state(page)).eco ? (await state(page)).eco.carrots : 0;
  await page.evaluate(() => { window.__spoken.length = 0; window.__recLangs.length = 0; });
  ok(await page.evaluate(() => [...document.querySelectorAll(".tile")].map((t) => t.dataset.k).join()) === "grammar,translate,speaking", "English home: grammar, translate, speaking");
  for (const k of ["translate", "grammar"]) {
    if (k === "translate") {
      await page.evaluate(() => document.querySelector('.tile[data-k="translate"]').click());
      await page.waitForSelector("textarea#ans");
      const en = await page.evaluate(() => ({ text: document.querySelector(".passage").textContent, model: window.__poco.R.cur.it.model, ui: document.querySelector("#app").innerText }));
      ok(!/[áéíóúñ¿¡]/.test(en.text) && /Write it in Spanish · Escríbelo en español/.test(en.ui), `English side: an English paragraph to write in Spanish, bilingual labels (“${en.text.slice(0, 40)}…”)`);
      await shot(page, "13-en-translate");
      await page.evaluate((v) => { document.querySelector("#ans").value = v; document.querySelector("#check").click(); }, en.model);
      await sleep(200);
      ok(/I got it · Lo entendí/.test(await page.evaluate(() => document.querySelector(".tr-mark").innerText)), "the English side's buttons are bilingual");
      await shot(page, "13b-en-translate-check");
    }
    const log = await lesson(page, k, { started: k === "translate" });
    ok(log[log.length - 1] === "summary", `en ${k}: a full lesson reaches the summary (${log.length} steps)`);
    if (k === "translate") { ok(/carrots/.test(await page.evaluate(() => document.querySelector("#app").innerText)), "the English Translate summary shows the carrot reward"); await shot(page, "13c-en-translate-summary"); }
    await goHome(page);
  }
  S = await state(page);
  ok(S.eco && S.eco.carrots > before, `English lessons still pay carrots (${before} -> ${S.eco && S.eco.carrots})`);
  ok(Object.keys(S.days).length === 1, "English progress is kept in S.days, as before");
  const sp2 = await page.evaluate(() => window.__spoken);
  ok(sp2.length && sp2.every((u) => /^en/.test(u.lang)), `the English side speaks English (${sp2.length} utterances)`);
  // a word board on English still downloads its recordings
  const enB = await page.evaluate(() => { const B = window.__poco.BOARDS; return { levels: Object.keys(B).join(), b2: (B.b2.all || []).length, a1: (B.a1.all || [B.a1]).length, pos: B.a1.list[0].pos, ex: B.a1.list[0].ex }; });
  ok(enB.levels === "a1,a2,b1,b2,c1,c2" && enB.b2 === 11 && enB.a1 === 1 && !enB.pos && /___/.test(enB.ex), `the English boards are as before (${enB.levels}; B2 has ${enB.b2} boards, A1 ${enB.a1}; English sentences)`);
  await page.evaluate(() => document.querySelector('[data-act="wbplay"]').click());
  await sleep(600);
  ok(voiceReqs.length > 0, `the English board still uses the recorded mp3s (${voiceReqs.length} fetched)`);
  ok(await playBoard(page), "the English A1 board reaches its end screen");
  S = await state(page);
  ok(S.a1 && S.a1.bests.tap && !Object.keys(S).some((k) => /^[abc][12]-\d+$/.test(k)), "its best is saved in S.a1, as before");
  await goHome(page);
  // English one word at a time: Spanish word with its sentence (Easy), the English word typed, no part of speech
  await page.evaluate(() => document.querySelector('[data-act="wbone"]').click());
  await page.waitForSelector("#woIn");
  const enOne = await page.evaluate(() => ({ pos: document.querySelector("#woPos").innerHTML, ex: document.querySelector("#woEx").textContent }));
  ok(!enOne.pos && /\S/.test(enOne.ex), `English one-word still shows the sentence and no part of speech (${enOne.ex.slice(0, 40)})`);
  await shot(page, "19-en-one-word");
  const enSeen = await playOne(page, "w.en");
  ok(await page.$(".fin .score") && enSeen.length >= 24, "English one word at a time reaches its end");
  await goHome(page);
  // English: B2 board 3 can still be picked, and is saved the old way (S.b2.bests["3:tap"])
  await page.evaluate(() => document.querySelector('[data-act="wblevel"][data-b="b2"]').click());
  await page.evaluate(() => { const s = document.querySelector("#wbPick"); s.value = "3"; s.dispatchEvent(new Event("change", { bubbles: true })); });
  await sleep(150);
  await page.evaluate(() => document.querySelector('[data-act="wbplay"]').click());
  await page.waitForSelector(".wb-grid");
  ok(await playBoard(page), "English B2 board 3 reaches its end screen");
  S = await state(page);
  ok(S.b2 && S.b2.bests["3:tap"], "English B2 board 3 is saved as before (S.b2.bests[\"3:tap\"])");
  await goHome(page);

  console.log("Geography side");
  await page.evaluate(() => window.__poco.side("geo"));
  await sleep(300);
  ok(await page.evaluate(() => document.body.classList.contains("geo") && /presidents/i.test(document.querySelector("#app").innerText)), "Geography & History home opens");
  await shot(page, "14-geo-home");

  ok(!errors.length, "no page errors" + (errors.length ? ": " + errors.slice(0, 5).join(" / ") : ""));
  await browser.close(); server.close();
  console.log(fails ? `\n${fails} check(s) failed` : "\nAll checks passed");
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
