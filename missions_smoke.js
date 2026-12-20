/* Smoke test for missions.js and the island bar in real Chrome, with the real 3D world (WebGL through SwiftShader).
   Seeds a learner with a spare bench and nothing placed (so the island mission is "place something"), then:
   the Missions card on the 2D home; the bottom bar on all four islands (English, Geography, Spanish and the personal
   island) on each side, with the text rules (English side bilingual, the others English only); "My island" from a
   learning island sails home; placing the bench finishes a mission, the badge dot shows, Claim pays carrots and the bar's
   count goes up live; six days later checks are due: the quick-checks pill on Geography Island starts them; the trophy
   room's Missions tab. Screenshots at 390 and 1200 px go to SHOTS (default ./shots, which git ignores).

     npm i puppeteer-core            (in any folder; then set NODE_PATH to its node_modules)
     node missions_smoke.js
   Env: CHROME = path to chrome.exe, SHOTS = screenshot folder, HEADFUL=1 to watch it. */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path");
const puppeteer = require(process.env.PUPPETEER_CORE || "puppeteer-core");
const ROOT = __dirname, SHOTS = path.resolve(process.env.SHOTS || path.join(__dirname, "shots"));
const CHROME = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".mp3": "audio/mpeg", ".svg": "image/svg+xml", ".glb": "model/gltf-binary", ".wasm": "application/wasm" };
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
// A learner on all three sides: Geography sets learned last week (see LEARNED), a spare bench and nothing placed.
// The Geography decks learned last week (days ago), set up as memory.js records them after a first clean run.
const LEARNED = { "geo:capsus:1": 8, "geo:capsus:2": 8, "geo:capsus:3": 8, "geo:capsus:4": 8, "geo:capsus:5": 8, "geo:pres:1-12": 7, "geo:pres:13-24": 6, "geo:flags:eu": 6, "geo:flags:am": 5 };
function learnedBefore(table) {
  const A = window.POCO_APP, M = A.mem, C = M.core, m = A.S.mem, day = A.today();
  for (const deck of M.catalog().decks) {
    const n = table[deck.key]; if (n === undefined) continue;
    const rec = C.deckRec(m, deck), at = C.addD(day, -n);
    rec.tried = rec.learned = at; rec.medal = 1;
    deck.items.forEach((id) => { m.items[id] ||= { s: Math.max(2, Math.min(10, n)), t: at, l: 0, n: 1 }; });
    rec.next = C.nextDate(m, deck, day, C.levelCtx(m, deck.side, C.sideMem(m, deck.side), Math.random, deck.key));
  }
  A.save();
}
function seed() {
  const sk = { ptr: 0, load: 3, good: 0, hist: [] };
  return {
    v: 1, started: ago(9), level: 1, settings: { name: "", es: true, sound: false, every: 3, times: ["09:00", "12:00"], remindersSet: true },
    skills: { vocab: sk, grammar: sk, reading: sk, speaking: sk }, items: {}, days: {}, sorted: {}, para: {},
    pres: { items: {}, best: { "1-12": { pct: 100, secs: 70, at: ago(7) }, "13-24": { pct: 92, secs: 90, at: ago(6) } } },
    flags: { bests: { "eu:one": { pct: 95, secs: 300, at: ago(6) }, "am:one": { pct: 93, secs: 200, at: ago(5) } } },
    caps: { bests: { "1-50": { pct: 96, secs: 400, at: ago(8) } } },
    eco: { carrots: 40, total: 40, inv: { bench: 1 }, placed: [], indoor: [] },
    es: { started: ago(2), level: 1, skills: { vocab: sk, grammar: sk, reading: sk, speaking: sk }, days: {}, sorted: {}, para: {} }
  };
}
const shot = async (page, name, full) => {
  for (const [w, h] of [[390, 844], [1200, 800]]) { await page.setViewport({ width: w, height: h }); await sleep(900); await page.screenshot({ path: path.join(SHOTS, `${name}-${w}.png`), fullPage: !!full }); }
  await page.setViewport({ width: 390, height: 844 });
  await sleep(300);
};
const text = (page, sel) => page.evaluate((s) => (document.querySelector(s) || {}).innerText || "", sel);
const carrots = (page) => page.evaluate(() => window.POCO_APP.ECO().carrots);
// Open an island and wait for its bar. home: the personal island.
async function openIsland(page, side, home) {
  await page.evaluate((s, h) => { localStorage.setItem("pocoapoco.side", s); window.__poco.side(s); window.POCO_APP.island(h ? { home: true } : undefined); }, side, home);
  await page.waitForSelector(`#isl .isle-tools [data-eco="${home ? "decorate" : "home"}"]`, { timeout: 90000 });
  await page.waitForFunction(() => !document.querySelector("#isl.isle-sailing"), { timeout: 30000 });
  await sleep(1200);
}
async function phone(page) {
  await page.click(".phone-peek");
  await page.waitForFunction(() => islandPhone.open && !islandPhone.getAnimations().length);
}
const bar = (page) => page.evaluate(() => {
  const b = document.querySelector("#isl .isle-tools"), shell = b.querySelector("dialog[open]") || b;
  return { ids: [...b.querySelectorAll("[data-eco]")].map((x) => x.dataset.eco), wallet: !!b.querySelector(".isle-wallet"), count: +(b.querySelector(".isle-wallet b") || {}).textContent,
    text: b.innerText.replace(/\s+/g, " ").trim(), bi: !!b.querySelector("button small"), shown: getComputedStyle(shell).display !== "none" && shell.getBoundingClientRect().height > 30,
    inside: shell.getBoundingClientRect().right <= innerWidth + 1 && shell.getBoundingClientRect().left >= -1, dot: !!b.querySelector('[data-eco="missions"].dot') && b.querySelector(".phone-peek").classList.contains("reward") };
});

(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  await new Promise((r) => server.listen(0, r));
  const url = `http://localhost:${server.address().port}/index.html`;
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: !process.env.HEADFUL, args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist"] });
  const page = await browser.newPage();
  page.setDefaultTimeout(60000);
  await page.setViewport({ width: 390, height: 844 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|net::ERR|supabase|WebGL|GPU stall/i.test(m.text())) errors.push(m.text()); });
  page.on("dialog", (d) => d.accept());
  await page.setRequestInterception(true);
  page.on("request", (req) => {
    const u = req.url();
    if (/\/sw\.js$/.test(u) || /fonts\.(googleapis|gstatic)|supabase/.test(u)) return req.abort();
    req.continue();
  });
  await page.evaluateOnNewDocument(fakes);
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.evaluate((s) => { localStorage.clear(); localStorage.setItem("pocoapoco.v1", JSON.stringify(s)); localStorage.setItem("pocoapoco.side", "en"); localStorage.setItem("pocoapoco.me", "girl"); }, seed());
  await page.evaluate(() => localStorage.setItem("pocoapoco.side", "geo"));
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => window.POCO_APP?.mem?.catalog && window.POCO_APP.S);
  await page.evaluate(learnedBefore, LEARNED);
  await page.evaluate(() => localStorage.setItem("pocoapoco.side", "en"));
  await page.reload({ waitUntil: "domcontentloaded" });

  console.log("The Missions card on the English home");
  await page.waitForSelector("#msnCard");
  const st0 = await page.evaluate(() => { const x = window.MISSIONS.status(); return { d: x.s.d.map((r) => r.m.id), w: x.s.w.map((r) => r.m.id), pays: x.s.d.concat(x.s.w).map((r) => r.m.pay) }; });
  console.log(`    today: ${st0.d.join(", ")} · this week: ${st0.w.join(", ")}`);
  ok(st0.d.filter((id) => !id.startsWith("ev:")).length === 3 && st0.d.length <= 4 && st0.w.length === 3, "three daily (plus an event day's mission) and three weekly missions");
  ok(st0.d.includes("place"), "a spare bench and nothing placed: the island mission is placing something");
  ok(!st0.d.includes("fish") && !st0.d.includes("visit") && !st0.d.includes("friend"), "no rod, no account: no fishing or friends");
  const c0 = await text(page, "#msnCard");
  ok(/Missions\s*Misiones/.test(c0) && /0 of 3 done today/.test(c0) && /0 de 3 hoy/.test(c0), `card summary: "${c0.split("\n").slice(0, 4).join(" / ")}"`);
  await shot(page, "x01-en-home", true);

  console.log("The bar on every island, each side");
  for (const side of ["en", "geo", "es"]) {
    for (const home of [false, true]) {
      await openIsland(page, side, home);
      await phone(page);
      const b = await bar(page), name = `${side} ${home ? "personal" : "learning"} island`;
      const want = ["shop", home ? "decorate" : "home", "friends", "missions"];
      ok(b.shown && b.wallet && want.every((id) => b.ids.includes(id)), `${name}: carrots, ${want.join(", ")} (${b.text})`);
      ok(b.count === await carrots(page), `${name}: carrot count ${b.count} matches the wallet`);
      ok(b.inside, `${name}: the bar fits the screen at 390 px`);
      if (side === "en") ok(b.bi && /Shop/.test(b.text) && /Tienda/.test(b.text) && /Misiones/.test(b.text), `${name}: bilingual labels`);
      else ok(!b.bi && !/Tienda|Misiones|Mi isla/.test(b.text), `${name}: English only`);
      if (!home || side === "en") await shot(page, `x02-${side}-${home ? "home" : "learn"}-island`);
    }
  }

  console.log('"My island" from a learning island');
  await openIsland(page, "en", false);
  await phone(page);
  await page.click('#isl [data-eco="home"]');
  await page.waitForSelector('#isl .isle-tools [data-eco="decorate"]', { timeout: 90000 });
  ok(true, "the personal island opened (its bar has Decorate)");
  const sailed = await page.evaluate(() => !!(window.__isl && window.__isl.sailing));
  ok(sailed, "arriving by boat");
  await page.waitForFunction(() => !document.querySelector("#isl.isle-sailing"), { timeout: 30000 });
  await sleep(800);

  console.log("Place the bench: a mission finishes, the badge shows, Claim pays");
  ok(!(await bar(page)).dot, "no badge before");
  await phone(page);
  await page.click('#isl [data-eco="decorate"]');
  await page.waitForSelector('.isle-drawer [data-eco="bench"]');
  await page.click('.isle-drawer [data-eco="bench"]');
  await sleep(500);
  let placed = await page.evaluate(() => { const p = document.querySelector('.isle-drawer [data-eco="place"]'); if (!p || p.disabled) return false; p.click(); return true; });
  if (!placed) { // the first spot was taken: try a few others by tapping the lawn
    const cv = await page.$("#isl canvas");
    const box = await cv.boundingBox();
    for (const [fx, fy] of [[0.3, 0.6], [0.7, 0.6], [0.5, 0.75], [0.3, 0.4], [0.7, 0.4]]) {
      await page.mouse.click(box.x + box.width * fx, box.y + box.height * fy);
      await sleep(300);
      placed = await page.evaluate(() => { const p = document.querySelector('.isle-drawer [data-eco="place"]'); if (!p || p.disabled) return false; p.click(); return true; });
      if (placed) break;
    }
  }
  ok(placed, "the bench is placed");
  await sleep(400);
  await page.evaluate(() => document.querySelector('.isle-drawer [data-eco="done"]')?.click());
  await sleep(600);
  const st1 = await page.evaluate(() => window.MISSIONS.status().s.d.find((r) => r.m.id === "place"));
  ok(st1 && st1.m.done && !st1.m.got, "the place mission is done, not claimed yet");
  const b1 = await bar(page);
  ok(b1.dot, "the badge dot shows on Missions");
  await shot(page, "x03-badge");
  await phone(page);
  await page.click('#isl [data-eco="missions"]');
  await page.waitForSelector(".msn-sheet .msn-claim");
  const p1 = await text(page, ".msn-sheet");
  ok(/Missions\s*Misiones/.test(p1) && /Today\s*Hoy/.test(p1) && /This week\s*Esta semana/.test(p1) && /Claim\s*Cobrar/.test(p1), "the panel: today and this week, bilingual on the English side");
  ok(/1 reward to claim/.test(p1), "the panel says a reward is waiting");
  await shot(page, "x04-panel");
  const before = await carrots(page), pay = st1.m.pay;
  await page.click('.msn-sheet .msn-claim[data-id="place"]');
  await sleep(500);
  const after = await carrots(page);
  ok(after === before + pay, `Claim: ${before} -> ${after} carrots (+${pay})`);
  ok(await page.evaluate(() => !!document.querySelector('.msn-row[data-id="place"].got')), "the row shows Claimed");
  ok(!(await page.$(".msn-sheet .msn-claim")), "nothing left to claim");
  await shot(page, "x05-claimed");
  await page.click(".msn-sheet .msn-x");
  await sleep(300);
  const b2 = await bar(page);
  ok(b2.count === after, `the bar's carrot count is live: ${b2.count}`);
  ok(!b2.dot, "the badge is gone");
  ok(await page.evaluate(() => window.MISSIONS.core.claim(window.POCO_APP.S.mission, { side: "en", day: window.POCO_APP.today() }, "d", "place", window.POCO_APP.ECO()) === 0), "claiming again pays nothing");

  console.log("Lessons count from the hooks; the home card follows");
  await page.evaluate(() => { window.__poco.side("en"); window.POCO_APP.S.settings.island = false; window.POCO_APP.home(); });
  await page.waitForSelector("#msnCard");
  await page.evaluate(() => { window.MISSIONS.note("lesson"); window.MISSIONS.note("lesson"); window.MISSIONS.note("ace"); window.MISSIONS.note("best"); });
  await page.evaluate(() => window.POCO_APP.home());
  await page.waitForSelector("#msnCard");
  const c1 = await text(page, "#msnCard");
  ok(/[23] of [34] done today/.test(c1), `card: "${c1.split("\n").filter(Boolean).slice(1, 2).join("")}"`);
  ok(/reward/.test(c1), "card: rewards to claim");
  await shot(page, "x06-en-home-ready", true);
  await page.click('[data-act="msnOpen"]');
  await page.waitForSelector(".msn-sheet");
  await shot(page, "x07-en-panel-2d");
  await page.keyboard.press("Escape");
  ok(!(await page.$(".msn-wrap")), "Escape closes the panel");

  console.log("Six days later on Geography: checks due, the pill on the island");
  await page.evaluate(() => { localStorage.setItem("pocoapoco.side", "geo"); localStorage.setItem("__shiftDays", "6"); const S = window.POCO_APP.S; S.settings.islandGeo = false; window.POCO_APP.save(); });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector("#msnCard");
  const st2 = await page.evaluate(() => { const x = window.MISSIONS.status(); return { d: x.s.d.map((r) => r.m.id), due: window.MEM.plan().fit.length }; });
  console.log(`    geo today: ${st2.d.join(", ")} · ${st2.due} checks due`);
  ok(st2.due > 0 && st2.d[0] === "checks", "checks due: clearing them is today's first mission");
  const c2 = await text(page, "#msnCard");
  ok(!/·\s*Misiones|Hoy/.test(c2), "Geography card: English only");
  await shot(page, "x08-geo-home", true);
  await openIsland(page, "geo", false);
  const pill = await text(page, "#isl .msn-pill");
  ok(/\d+ quick checks?/.test(pill), `the pill: "${pill}"`);
  await shot(page, "x09-geo-pill");
  await page.click("#isl .msn-pill");
  await page.waitForSelector("#memIn");
  ok(true, "tapping the pill starts the checks");

  console.log("Trophy room: the Missions tab");
  await page.evaluate(() => window.MEM.trophy());
  await page.waitForSelector(".msn-tabs");
  await page.click('.msn-tabs [data-act="msnPage"]');
  await page.waitForSelector(".msn-page .msn-list");
  ok(/Clear today's quick checks/.test(await text(page, ".msn-page")), "the tab lists the missions");
  await shot(page, "x10-trophy-tab", true);
  await page.click('.msn-tabs [data-act="memTrophy"]');
  await page.waitForSelector(".mem-keepcard");
  ok(true, "and back to the trophies");

  ok(!errors.length, `no page errors${errors.length ? ": " + errors.slice(0, 5).join(" | ") : ""}`);
  await browser.close(); server.close();
  console.log(fails ? `\n${fails} failed` : "\nall passed");
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
