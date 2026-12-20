/* Smoke test for memory.js (quick checks, medals, trophies) in real Chrome.
   Seeds a Geography learner who learned states, flags and presidents last week (17 learned decks, first medals), then:
   the Today card and medals on day one (nothing due yet), six days later the checks come due and get run back to back,
   the summary, the trophy room, the budget setting, learning a new set through a real game, and the English and Spanish
   homes. Screenshots at 390 and 1200 px go to SHOTS (default ./shots, which git ignores).

     npm i puppeteer-core            (in any folder; then set NODE_PATH to its node_modules)
     node memory_smoke.js
   Env: CHROME = path to chrome.exe, SHOTS = screenshot folder, HEADFUL=1 to watch it. */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path");
const puppeteer = require(process.env.PUPPETEER_CORE || "puppeteer-core");
const ROOT = __dirname, SHOTS = path.resolve(process.env.SHOTS || path.join(__dirname, "shots"));
const CHROME = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".mp3": "audio/mpeg", ".svg": "image/svg+xml" };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split("?")[0]).replace(/\/$/, "/index.html"));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(p)] || "application/octet-stream" });
  fs.createReadStream(p).pipe(res);
});
let fails = 0;
const ok = (cond, msg) => { console.log((cond ? "  ok   " : "  FAIL ") + msg); if (!cond) fails++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const pad = (n) => String(n).padStart(2, "0");
const dkey = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const ago = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return dkey(d); };

// Before the app loads: no speech, no service worker, and a clock that can be moved forward (localStorage "__shiftDays").
function fakes() {
  if (window.speechSynthesis) { speechSynthesis.speak = () => {}; speechSynthesis.cancel = () => {}; }
  if (navigator.serviceWorker) navigator.serviceWorker.register = () => Promise.reject(new Error("no service worker in the smoke test"));
  const shift = (+localStorage.getItem("__shiftDays") || 0) * 86400000;
  if (shift) {
    const D = Date;
    class FakeDate extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + shift); } static now() { return D.now() + shift; } }
    window.Date = FakeDate;
  }
}
const WORLD_STUB = `export const supported = () => true; export function start(el, opts) { el.innerHTML = '<div id="fakeIsland">island</div>'; return { stop() {} }; }`;

// A learner who did the whole Geography side last week: best scores with dates, nothing else.
function seed() {
  const sk = { ptr: 0, load: 3, good: 0, hist: [] };
  return {
    v: 1, started: ago(9), level: 1, settings: { name: "", es: true, sound: false, every: 3, times: ["09:00", "12:00"] },
    skills: { vocab: sk, grammar: sk, reading: sk, speaking: sk }, items: {}, days: {}, sorted: {}, para: {},
    pres: { items: {}, best: { "1-12": { pct: 100, secs: 70, at: ago(7) }, "13-24": { pct: 92, secs: 90, at: ago(6) }, "25-36": { pct: 92, secs: 95, at: ago(6) }, "37-47": { pct: 91, secs: 80, at: ago(5) }, type: { pct: 94, secs: 400, at: ago(3) } } },
    flags: { bests: { "eu:one": { pct: 95, secs: 300, at: ago(6) }, "af:one": { pct: 91, secs: 500, at: ago(4) }, "as:one": { pct: 90, secs: 420, at: ago(2) }, "am:one": { pct: 93, secs: 200, at: ago(5) }, "ca:one": { pct: 70, secs: 100, at: ago(1) } } },
    caps: { bests: { "1-50": { pct: 96, secs: 400, at: ago(8) } } },
    capsEu: { bests: { "1-45": { pct: 93, secs: 380, at: ago(4) } }, g2: 1 },
    eco: { carrots: 40, total: 40 },
    es: { started: ago(2), level: 1, skills: { vocab: sk, grammar: sk, reading: sk, speaking: sk }, days: {}, sorted: {}, para: {} }
  };
}

// The decks they learned last week (days ago), set up as memory.js records them after a first clean run.
const LEARNED = { "geo:capsus:1": 8, "geo:capsus:2": 8, "geo:capsus:3": 8, "geo:capsus:4": 8, "geo:capsus:5": 8, "geo:pres:1-12": 7, "geo:pres:13-24": 6, "geo:pres:25-36": 6,
  "geo:flags:eu": 6, "geo:pres:37-47": 5, "geo:flags:am": 5, "geo:capseu:1": 4, "geo:capseu:2": 4, "geo:flags:af1": 4, "geo:flags:af2": 4, "geo:flags:as1": 2, "geo:flags:as2": 2, "geo:flags:ca": -1 };
function learnedBefore(table) {
  const A = window.POCO_APP, M = A.mem, C = M.core, m = A.S.mem, day = A.today();
  for (const deck of M.catalog().decks) {
    const n = table[deck.key]; if (n === undefined) continue;
    const rec = C.deckRec(m, deck), at = C.addD(day, -Math.abs(n));
    rec.tried = at; if (n < 0) continue;
    rec.learned = at; rec.medal = 1;
    deck.items.forEach((id) => { m.items[id] ||= { s: Math.max(2, Math.min(10, n)), t: at, l: 0, n: 1 }; });
    rec.next = C.nextDate(m, deck, day, C.levelCtx(m, deck.side, C.sideMem(m, deck.side), Math.random, deck.key));
  }
  A.save();
}

// On a check screen: the right answer, from the app's own data.
const answerNow = () => {
  const P = window.__poco, img = document.querySelector(".mem-qimg img"), prompt = ((document.querySelector(".prompt") || {}).textContent || "").trim();
  if (img) { const code = img.getAttribute("src").match(/flags\/(\w+)\.png/)[1]; return P.FLAGS.find((f) => f.code === code).name; }
  const m = prompt.match(/Who was the (\d+)\w\w president/); if (m) return P.PRES[+m[1] - 1].name;
  const c = P.CAPS.concat(P.EUCAPS).find((x) => x.st === prompt); if (c) return c.cap;
  for (const A of Object.values(P.BOARDS)) for (const B of A.all || [A]) { const w = B.list.find((x) => x.es === prompt); if (w) return w.en; }
  return null;
};
async function runChecks(page, missAt) {
  let n = 0, missed = 0;
  for (; n < 200; n++) {
    if (!(await page.$("#memIn"))) break;
    const miss = missAt.includes(n);
    if (miss) {
      for (let k = 0; k < 3; k++) { await page.evaluate(() => { document.getElementById("memIn").value = "qqqq"; document.querySelector('[data-act="memEnter"]').click(); }); await sleep(60); }
      missed++; await sleep(2500);
    } else {
      const a = await page.evaluate(answerNow);
      if (!a) { console.log("    no answer for:", await page.evaluate(() => document.querySelector("#app").innerText.slice(0, 160))); break; }
      await page.evaluate((v) => { document.getElementById("memIn").value = v; document.querySelector('[data-act="memEnter"]').click(); }, a);
      await sleep(1150);
    }
  }
  return { n, missed };
}
const shot = async (page, name) => {
  for (const [w, h] of [[390, 844], [1200, 800]]) { await page.setViewport({ width: w, height: h }); await sleep(200); await page.screenshot({ path: path.join(SHOTS, `${name}-${w}.png`), fullPage: true }); }
  await page.setViewport({ width: 390, height: 844 });
};
const mem = (page) => page.evaluate(() => JSON.parse(JSON.stringify(window.__poco.S.mem || {})));
const text = (page, sel) => page.evaluate((s) => (document.querySelector(s) || {}).innerText || "", sel);

(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  await new Promise((r) => server.listen(0, r));
  const url = `http://localhost:${server.address().port}/index.html`;
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: !process.env.HEADFUL });
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|net::ERR|supabase/i.test(m.text())) errors.push(m.text()); });
  page.on("dialog", (d) => d.accept());
  await page.setRequestInterception(true);
  page.on("request", (req) => {
    const u = req.url();
    if (/\/sw\.js$/.test(u) || /fonts\.(googleapis|gstatic)|supabase/.test(u)) return req.abort();
    if (/world\/world3d\.js/.test(u)) return req.respond({ status: 200, contentType: "text/javascript", body: WORLD_STUB });
    req.continue();
  });
  await page.evaluateOnNewDocument(fakes);
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.evaluate((s) => { localStorage.clear(); localStorage.setItem("pocoapoco.v1", JSON.stringify(s)); localStorage.setItem("pocoapoco.side", "geo"); localStorage.setItem("pocoapoco.tab", "learn"); }, seed()); // the quick checks card is on the Learn tab
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector("#memToday");
  await page.evaluate(learnedBefore, LEARNED);
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector("#memToday");

  console.log("Day one: medals from last week, nothing due yet");
  let m = await mem(page);
  const learned = Object.keys(m.decks).filter((k) => m.decks[k].learned);
  ok(learned.length === 17, `decks learned last week: ${learned.length}`);
  ok(m.decks["geo:flags:ca"] && m.decks["geo:flags:ca"].tried && !m.decks["geo:flags:ca"].learned, "Caribbean flags (best 70%): tried, not learned");
  const nexts = learned.map((k) => m.decks[k].next), today0 = await page.evaluate(() => window.POCO_APP.today());
  ok(nexts.every((k) => k > today0), "no check is due on the first day");
  ok(new Set(nexts).size >= 4, `first checks spread over ${new Set(nexts).size} days`);
  const byDay = {}; nexts.forEach((k) => { byDay[k] = (byDay[k] || 0) + 1; });
  console.log("    first checks per day:", Object.keys(byDay).sort().map((k) => `${k.slice(5)}:${byDay[k]}`).join(" "));
  const t0 = await text(page, "#memToday");
  ok(/No checks due today/.test(t0) && /Learn something new/.test(t0), "Today card: nothing due, suggests something new");
  ok(!/·/.test(t0), "Geography Today card is English only");
  ok((await page.$$("#presCard .mem-chip")).length === 4 && (await page.$$("#flagCard .mem-chip")).length === 8, "medal chips on the presidents (4) and flags (8) cards");
  await sleep(500);
  await shot(page, "m01-geo-day1");

  console.log("Learning a new set through a real game");
  const sug = await page.evaluate(() => { const b = document.querySelector('[data-act="memLearn"]'); return b && b.dataset.k; });
  if (sug) {
    ok(true, `suggested: ${sug}`);
    await page.click('[data-act="memLearn"]');
    await sleep(300);
    // the suggestion opens the real game: answer it with the app's own answers
    for (let i = 0; i < 120; i++) {
      const s = await page.evaluate(() => {
        const P = window.__poco, $ = (x) => document.querySelector(x);
        if ($(".fin .score")) return "end";
        const fg = $("#fgImg"), ca = $("#caSt"), cell = document.querySelector(".pb-cell");
        if (fg && $("#fgIn")) { const code = fg.getAttribute("src").match(/flags\/(\w+)\.png/)[1]; $("#fgIn").value = P.FLAGS.find((f) => f.code === code).name; $('[data-act="enter"]').click(); return "flag"; }
        if (ca && $("#caIn")) { const c = P.CAPS.concat(P.EUCAPS).find((x) => x.st === ca.textContent); $("#caIn").value = c.cap; $('[data-act="enter"]').click(); return "cap"; }
        if (cell && $("#pbWho")) { const nm = $("#pbWho").firstChild.textContent; const p = P.PRES.find((x) => x.name === nm && !document.querySelector(`.pb-cell[data-n="${x.n}"].face`)); document.querySelector(`.pb-cell[data-n="${p.n}"]`).click(); return "pres"; }
        return "wait";
      });
      if (s === "end") break;
      await sleep(s === "wait" ? 300 : 1000);
    }
    await page.waitForSelector(".fin .score", { timeout: 5000 }).catch(() => {});
    m = await mem(page);
    ok(m.decks[sug] && m.decks[sug].learned, `${sug} is Learned after a clean run`);
    ok(m.decks[sug] && m.decks[sug].next > (await page.evaluate(() => window.POCO_APP.today())), "with a first check date");
    await sleep(400);
    await shot(page, "m07-learned-end");
    await page.evaluate(() => window.POCO_APP.home());
    await page.waitForSelector("#memToday");
  } else ok(false, "no new set suggested");

  console.log("Six days later: checks are due");
  await page.evaluate(() => localStorage.setItem("__shiftDays", "6"));
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector("#memToday");
  const t1 = await text(page, "#memToday");
  const plan = await page.evaluate(() => { const p = window.MEM.plan(); return { fit: p.fit.length, due: p.due.length, secs: p.fitSecs, rolled: p.rolled.length }; });
  console.log(`    due ${plan.due}, in today's 5 minutes ${plan.fit} (${plan.secs}s), rolled ${plan.rolled}`);
  ok(/\d+ quick checks?/.test(t1) && /about \d+ min/.test(t1), "Today card: quick checks with a time");
  ok(plan.secs <= 300, "today's checks fit the 5-minute budget");
  await shot(page, "m02-geo-due");
  await page.click('[data-act="memChecks"]');
  await page.waitForSelector("#memIn");
  const q1 = await page.evaluate(() => ({ chip: document.querySelector(".topbar .chip").textContent, n: document.querySelector(".row.spread .muted").textContent }));
  ok(/^Check · /.test(q1.chip), `check screen: "${q1.chip}", question ${q1.n}`);
  await shot(page, "m03-check");
  const r = await runChecks(page, [1, 14]);
  ok(r.n === +q1.n.split("/")[1], `answered all ${r.n} questions back to back (${r.missed} missed on purpose)`);
  await page.waitForSelector(".fin .score");
  const sum = await text(page, "#app");
  ok(/How your sets moved/.test(sum) && /next/.test(sum), "summary: what moved and the next check dates");
  const tSum = Date.now(); console.log("    toast at summary:", await page.evaluate(() => document.getElementById("toast").innerText.replace(/\s+/g, " ")));
  await shot(page, "m04-summary");
  m = await mem(page);
  const dayK = await page.evaluate(() => window.POCO_APP.today());
  const checked = Object.keys(m.decks).filter((k) => m.decks[k].last === dayK);
  ok(checked.length === plan.fit, `${checked.length} decks checked today`);
  ok(checked.every((k) => m.decks[k].next > dayK), "each has a new check date in the future");
  ok(m.sides.geo.days[dayK] && m.sides.geo.days[dayK].kept, "today counts as kept");
  const wob = checked.filter((k) => m.decks[k].wob);
  console.log(`    wobbly after the two misses: ${wob.join(", ") || "none (the misses weren't canaries)"}`);
  await page.evaluate(() => document.querySelector('[data-act="home"]').click());
  await page.waitForSelector("#memToday");
  const t2 = await text(page, "#memToday");
  ok(/1 day kept/.test(t2), "home: 1 day kept");
  ok(/Checks done for today|quick check/.test(t2), "home: checks done (or the next few that rolled over)");

  console.log("Progress and trophy room");
  await page.click('[data-nav="stats"]');
  await page.waitForSelector(".mem-stats");
  ok(/Medals and trophies/.test(await text(page, ".mem-stats")), "Progress has the medals and trophies card");
  await shot(page, "m05-progress");
  await page.click('.mem-stats [data-act="memTrophy"]');
  await page.waitForSelector(".mem-ach");
  const tr = await text(page, "#app");
  ok(/Trophy room/.test(tr) && /Every flag of Europe/.test(tr) && /All 50 state capitals/.test(tr) && /All 47 presidents/.test(tr), "trophy room has milestones generated from the decks");
  ok(/Kept up 7 days in a row/.test(tr) && /Zero overdue for a week/.test(tr) && /Beat your own best/.test(tr) && /Comeback/.test(tr) && /Balanced week/.test(tr), "habit and beat-yourself trophies are listed");
  ok((await page.$$(".mem-medal")).length > 20 && (await page.$$(".mem-cup")).length > 20, "medals and trophies are drawn (inline SVG)");
  await shot(page, "m06-trophies");
  await page.click('[data-act="memBudget"][data-m="10"]');
  ok((await mem(page)).sides.geo.budget === 10, "budget set to 10 minutes from the trophy room");
  await page.click('[data-nav="settings"]');
  await page.waitForSelector('[data-act="memBudget"]');
  await page.click('[data-act="memBudget"][data-m="5"]');
  ok((await mem(page)).sides.geo.budget === 5, "and back to 5 from Settings");

  console.log("English side");
  await page.evaluate(() => window.__poco.side("en"));
  await page.waitForSelector("#memToday");
  const te = await text(page, "#memToday");
  ok(/Today · Hoy/.test(te), "English home: bilingual Today card");
  ok(await page.$(".tiles .tile") && await page.$("#wbCard .mem-chip"), "lesson tiles still there, and the board card has its medal chip");
  const enAch = await page.evaluate(() => ({ ach: Object.keys(((window.__poco.S.mem.sides || {}).en || {}).ach || {}), toast: document.getElementById("toast").className + " " + document.getElementById("toast").innerText }));
  console.log("    ms since summary:", Date.now() - tSum, "english trophies:", enAch.ach.join(",") || "none", "| toast:", enAch.toast.replace(/\s+/g, " "));
  ok(!enAch.ach.length, "the English side earned nothing from Geography work");
  await shot(page, "m08-en-home");
  await page.click('.tile[data-k="translate"]');
  await sleep(400);
  ok(await page.evaluate(() => !!(window.__poco.R && window.__poco.R.cur)), "a Translate lesson still starts (an old save with no translate progress yet)");
  await page.evaluate(() => window.POCO_APP.home());
  await page.click('[data-nav="stats"]');
  await page.waitForSelector(".mem-stats");
  ok(/Medallas/.test(await text(page, ".mem-stats")), "English Progress: bilingual trophy card");

  console.log("Spanish side");
  await page.evaluate(() => window.__poco.side("es"));
  await page.waitForSelector("#memToday");
  const ts = await text(page, "#memToday");
  ok(/^Today/.test(ts.trim()) && !/Hoy/.test(ts), "Spanish home: Today card in English");
  ok(await page.$("#wbCard .mem-chip"), "Spanish board card has its medal chip");
  await shot(page, "m09-es-home");
  // play one Spanish board word by word and check the hooks saw the answers
  await page.click('[data-act="wbone"]');
  await page.waitForSelector("#woIn");
  for (let i = 0; i < 80; i++) {
    const s = await page.evaluate(() => {
      const $ = (x) => document.querySelector(x); if ($(".fin .score")) return "end";
      const es = $("#woEs"); if (!es || !$("#woIn")) return "wait";
      const P = window.__poco; let w = null;
      for (const A of Object.values(P.BOARDS)) for (const B of A.all || [A]) { w = w || B.list.find((x) => x.es === es.textContent); }
      $("#woIn").value = w.en.split("/")[0].replace(/\([^)]*\)/g, "").trim(); $('[data-act="enter"]').click(); return "word";
    });
    if (s === "end") break;
    await sleep(s === "wait" ? 300 : 1500);
  }
  await page.waitForSelector(".fin .score", { timeout: 5000 }).catch(() => {});
  m = await mem(page);
  const esLearned = Object.keys(m.decks).filter((k) => k.startsWith("es:") && m.decks[k].learned);
  ok(esLearned.length === 1, `a Spanish board learned through its hooks: ${esLearned.join(", ")}`);
  ok(Object.keys(m.items).some((k) => k.startsWith("ws:")), "Spanish word items have memory");

  ok(!errors.length, `no page errors${errors.length ? ": " + errors.slice(0, 5).join(" | ") : ""}`);
  await browser.close(); server.close();
  console.log(`\n${fails ? fails + " failed" : "all passed"} · screenshots in ${SHOTS}`);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
