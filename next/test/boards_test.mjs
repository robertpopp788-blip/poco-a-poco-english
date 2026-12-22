/* The boards and Geography in a real browser: every game is played the way a player would, with taps and keys, on a phone and on a laptop.
   Also looked at on every screen: nothing cut off, nothing under 15 px, nothing to press under 44 px, text that can be read.
   SHOTS=folder keeps pictures. */
import { browser, check, finish } from "./lib.mjs";
const shots = process.env.SHOTS, PHONE = { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, SMALL = { ...PHONE, width: 360, height: 740 }, LAPTOP = { width: 1280, height: 800, isMobile: false, hasTouch: false, deviceScaleFactor: 1 };
const { page, done } = await browser({ width: 390, height: 844 });
page.setDefaultTimeout(9000);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const wait = (fn, ...a) => page.waitForFunction(fn, { timeout: 9000, polling: 50 }, ...a).then(() => true, () => false);
await wait(() => window.app && document.body.classList.contains("ready"));
const side = (k) => page.evaluate(async (k) => { if (app.side !== k || app.isNew) { await app.setSide(k); if (app.isNew) await app.begin({ name: "", level: 1 }); } await app.content.load(k); }, k);
const open = async (name, params, ready) => { await page.evaluate((n, p) => app.go(n, p, { replace: true }), name, params); if (ready) check(`${name} ${JSON.stringify(params)} opens`, await wait((s) => document.querySelectorAll(".screen").length <= 1 && !!document.querySelector(s), ready)); await sleep(350); };
let is = PHONE; // Chrome loads the page again when it turns from a phone into a laptop
const view = async (v) => { if (v === is) return; await page.evaluate(() => app.flush()); is = v; await page.setViewport(v); await sleep(300); await wait(() => window.app && document.body.classList.contains("ready")); await page.evaluate(() => app.content.load(app.side)); };
const pic = async (n) => { if (shots) await page.screenshot({ path: `${shots}/${n}.png` }); };

/* What is wrong with the screen as it stands */
const audit = (what, o = {}) => page.evaluate((o) => {
  const bad = [], W = innerWidth, H = innerHeight, root = document.querySelector(".pl, .page"), vis = (e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 1 && r.height > 1 && c.visibility !== "hidden" && +c.opacity > 0.05; };
  if (document.documentElement.scrollWidth > W + 1) bad.push("the page is wider than the screen");
  const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true }), rgb = (c) => { cv.canvas.width = 1; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data]; };
  const lum = ([r, g, b]) => [r, g, b].map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
  for (const e of root.querySelectorAll("*")) {
    const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()); if (!own || !vis(e) || e.closest("svg, .pl-sr, .pl-cheer")) continue;
    const c = getComputedStyle(e), px = parseFloat(c.fontSize), r = e.getBoundingClientRect(), t = e.textContent.trim().slice(0, 24);
    if (px < 14.9) bad.push(`${px}px: ${t}`);
    if (r.right > W + 1 || r.left < -1) bad.push("off the side: " + t);
    if (e.scrollWidth > e.clientWidth + 2 && c.overflow !== "visible") bad.push("cut: " + t);
    let b = e, bg = null, pic = false; while (b && !bg) { if (b.querySelector(":scope > img") || /gradient|url/.test(getComputedStyle(b).backgroundImage)) pic = true; const x = rgb(getComputedStyle(b).backgroundColor); if (x[3] > 250) bg = x; b = b.parentElement; }
    if (bg && !pic) { const a = lum(rgb(c.color)), d = lum(bg), k = (Math.max(a, d) + 0.05) / (Math.min(a, d) + 0.05); if (k < (px >= 24 ? 3 : 4.45)) bad.push(`contrast ${k.toFixed(1)}: ${t}`); }
  }
  for (const b of root.querySelectorAll("button, input")) { if (!vis(b)) continue; const r = b.getBoundingClientRect(); if (Math.min(r.width, r.height) < 43.5) bad.push(`small to press ${Math.round(r.width)}x${Math.round(r.height)}: ${(b.getAttribute("aria-label") || b.textContent).slice(0, 24)}`); if (!(b.getAttribute("aria-label") || b.textContent.trim())) bad.push("a button without a name"); }
  const g = document.querySelector(".bd-scroll"); if (g && !o.scrolls && g.scrollHeight > g.clientHeight + 2) bad.push(`the board doesn't fit: ${g.scrollHeight} in ${g.clientHeight}`);
  return [...new Set(bad)].slice(0, 8);
}, o).then((bad) => check(`${what} is easy to read and press`, !bad.length, bad));

/* Plays the board that is open by pressing tiles. miss: the first one is missed that many times */
const solve = (max = 999, miss = 0) => page.evaluate(async (max, miss) => {
  const W = (ms) => new Promise((r) => setTimeout(r, ms)), text = (s) => document.querySelector(s).textContent; let n = 0; max = Math.min(max, document.querySelectorAll(".bd-t").length);
  while (n < max && !document.querySelector(".bd.done, .pl.ended")) {
    const who = document.querySelector(".bd-who"), name = who.firstChild.textContent.trim(), tiles = [...document.querySelectorAll(".bd-t")], is = (b) => [b.item.name, b.item.es].includes(name);
    if (miss) { tiles.filter((b) => !is(b) && !b.classList.contains("open")).slice(0, miss).forEach((b) => b.click()); miss = 0; if (!document.querySelector(".bd-t.hint")) return "no hint after three misses"; }
    const b = tiles.find((b) => is(b) && !b.dataset.done); if (!b) return "nothing to press for " + name;
    b.dataset.done = 1; b.click(); n++; await W(25);
  } return n;
}, max, miss);
const ended = () => wait(() => !!document.querySelector(".pl.ended .pl-end")), endText = () => page.$eval(".pl-end", (x) => x.innerText);
const type = async (s) => { await page.keyboard.type(s); await page.keyboard.press("Enter"); };
const best = (path) => page.evaluate((p) => p.split("|").reduce((a, k) => a?.[k], app.S), path);

/* ---------- presidents ---------- */
await side("geo");
await open("board", { set: "presidents", id: "1-47" }, ".bd-grid"); await audit("all 47 on a phone"); await pic("board-47-phone");
await view(LAPTOP); await open("board", { set: "presidents", id: "1-47" }, ".bd-grid"); await audit("all 47 on a laptop");
await open("board", { set: "presidents", id: "1-12" }, ".bd-grid");
await page.keyboard.type("7"); check("typing a number goes to its tile", await page.evaluate(() => document.activeElement.item?.n === 7));
await page.keyboard.press("ArrowRight"); check("the arrows walk the tiles", await page.evaluate(() => document.activeElement.item?.n === 8));
await view(PHONE); await open("board", { set: "presidents", id: "1-12" }, ".bd-grid"); { const n = await solve(99, 3); check("twelve presidents, one with help", n === 12, n); } await sleep(700); await pic("board-finish");
check("then the end", await ended()); await sleep(1200); await pic("board-end");
check("eleven of twelve is 92%", /92%/.test(await endText()) && (await best("pres|best|1-12"))?.pct === 92, await endText());
check("the first finish pays", await page.evaluate(() => app.S.eco.carrots >= 30)); check("the missed one can be practiced", /Practice this one/.test(await endText()));
await page.keyboard.press("Enter"); check("Enter goes on to the next range", await wait(() => document.querySelector(".pl")?.getAttribute("aria-label") === "Presidents 13 to 24"));
await open("board", { set: "presidents", id: "13-24", hard: true }, ".bd-grid"); check("hard: played to the end", (await solve()) === 12); check("hard has its own best", (await ended()) && (await best("pres|best|13-24:hard"))?.pct === 100);
await view(LAPTOP); await open("board", { set: "presidents", id: "1-47", mode: "order" }, ".bd-in");
await sleep(200); await type("washington"); await sleep(60); await type("Adams"); await sleep(60); await type("jefferson"); await sleep(60); await type("madison"); await sleep(60); await type("monroe"); await sleep(60); await type("John Adams"); await sleep(60);
check("a bare Adams is enough for the 2nd, but John Adams isn't the 6th", await page.evaluate(() => document.querySelectorAll(".bd-t.open.ok").length === 5 && /2 tries/.test(document.querySelector(".bd-msg").textContent)), await page.$eval(".bd-msg", (x) => x.textContent));
await type("adams"); await sleep(400); check("a bare Adams is enough for the 6th too", await page.evaluate(() => document.querySelectorAll(".bd-t.open").length === 6)); await sleep(500); await audit("typing them in order"); await pic("board-order");
await open("board", { set: "presidents", id: "1-47", mode: "random" }, ".bd-in"); check("a random one is asked", /\d+(st|nd|rd|th) president/.test(await page.$eval(".bd-who", (x) => x.textContent)));
await open("board", { set: "presidents", mode: "practice" }, ".bd-in"); await sleep(200); await type(await page.evaluate(() => app.content.now().PRES[parseInt(document.querySelector(".so-main").textContent) - 1].name)); await sleep(600); check("bit by bit: his face and his story", await page.evaluate(() => /\d{4}–/.test(document.querySelector(".so-card").textContent) && !!document.querySelector(".so-card img"))); check("and he is written down", !!(await best("pres|items|pr1")));

/* ---------- flags ---------- */
await open("board", { set: "flags", id: "eu+oc", mode: "tap" }, ".bd-grid"); check("a mix has both regions", (await page.$$eval(".bd-t", (x) => x.length)) === await page.evaluate(() => { const s = app.content.now().FLAG_SETS; return ["eu", "oc"].reduce((n, k) => n + s.find((x) => x.key === k).list.length, 0); }));
await audit("a mix of flags", { scrolls: true }); await view(LAPTOP); await open("board", { set: "flags", id: "all" }, ".bd-grid"); await audit("every flag of the world on a laptop"); await pic("board-flags");
await view(SMALL); await open("board", { set: "flags", id: "eu" }, ".bd-grid"); await audit("Europe's flags on a small phone"); check("Europe's flags to the end", (await solve()) > 40 && (await ended()));
await open("board", { set: "looks", id: "lk1" }, ".bd-fam"); await audit("the look-alikes on a small phone");
check("every family stays together, as listed", await page.evaluate(() => { const L = app.content.now().LOOKS.lk1.fams.map((f) => f.map((x) => x.code).sort().join()).sort().join("|"); return L === [...document.querySelectorAll(".bd-fam")].map((f) => [...f.children].map((b) => b.item.code).sort().join()).sort().join("|"); }));
await open("board", { set: "flags", id: "eu", mode: "one" }, ".so-card"); await audit("one flag at a time"); await sleep(200);
await type("xxxx"); await type("yyyy"); await type("zzzz"); await sleep(400); check("three misses show the answer", await page.evaluate(() => document.querySelector(".so-main").textContent.length > 2 && document.querySelector(".so-card").classList.contains("no")));
await open("board", { set: "flags", id: "oc", mode: "type" }, ".bd-in"); await audit("typing flags on a small phone", { scrolls: true });

/* ---------- capitals and maps ---------- */
await view(PHONE);
for (const [k, n] of [["us", 50], ["eu", 45], ["af", 54]]) {
  await open("board", { set: k, id: `1-${n}`, mode: "map" }, ".mg-map canvas"); await sleep(500); await audit(`the map of ${k}`);
  let taps = 0, stuck = "";
  for (let i = 0; i < n * 5 && !stuck; i++) {
    const p = await page.evaluate(() => { const c = document.querySelector(".mg"), m = document.querySelector(".mg-map"); if (c.classList.contains("done") || /yours/.test(c.innerText)) return null; const name = document.querySelector(".bd-who").textContent, st = Object.values(app.content.now().CAPREG).flatMap((R) => R.list).find((x) => x.cap === name && (document.querySelector(".bd-sub").textContent === x.st)).st, s = m.view.screen(st), r = m.getBoundingClientRect(); return { x: s.x + r.left, y: s.y + r.top, in: s.x > 4 && s.y > 4 && s.x < r.width - 4 && s.y < r.height - 4, st, won: Object.keys(m.view.state).length }; });
    if (!p) break;
    if (!p.in) { await page.evaluate(() => document.querySelector(".mg-map").view.reset()); await sleep(460); continue; }
    if (await page.evaluate((p) => document.elementFromPoint(p.x, p.y)?.tagName !== "CANVAS", p)) { await page.evaluate((st) => document.querySelector(".mg-map").view.focus(st, 2.4), p.st); await sleep(640); continue; }
    await page.touchscreen.tap(p.x, p.y); taps++; await sleep(20);
    if (await page.evaluate((w) => Object.keys(document.querySelector(".mg-map").view.state).length === w, p.won)) await sleep(520); // it moved closer
    if (taps > n * 3) stuck = p.st;
  }
  check(`${k}: every capital can be pressed with a finger (${taps} taps for ${n})`, !stuck && taps <= n * 2.2, stuck); await sleep(1900); await pic("map-" + k);
  check(`${k}: the map ends at 100%`, (await ended()) && (await best({ us: "caps", eu: "capsEu", af: "capsAf" }[k] + "|bests|map"))?.pct === 100, await best({ us: "caps", eu: "capsEu", af: "capsAf" }[k] + "|bests"));
}
await view(LAPTOP); await open("board", { set: "us", id: "1-10", mode: "map", hard: true }, ".mg-map canvas"); check("hard: the map doesn't name the state", await page.evaluate(() => document.querySelector(".bd-sub").hidden || !document.querySelector(".bd-sub").textContent)); await audit("the map on a laptop");
/* Wheel, drag and buttons on a laptop; two fingers on a phone. The place under the pointer stays under it. */
const under = (x, y) => page.evaluate((x, y) => { const m = document.querySelector(".mg-map"), r = m.getBoundingClientRect(), v = m.view.v; return { x: v.x + (x - r.left) / v.k, y: v.y + (y - r.top) / v.k, zoom: m.view.zoom }; }, x, y);
{ const a = await under(700, 450); await page.mouse.move(700, 450); for (let i = 0; i < 4; i++) { await page.mouse.wheel({ deltaY: -120 }); await sleep(60); } await sleep(500); const b = await under(700, 450);
  check("the wheel zooms in on the pointer", b.zoom > a.zoom * 1.3 && Math.hypot(a.x - b.x, a.y - b.y) < 6, [a, b]);
  await page.mouse.down(); await page.mouse.move(620, 410, { steps: 6 }); const c = await under(620, 410); check("dragging holds the map", Math.hypot(b.x - c.x, b.y - c.y) < 6, [b, c]); await page.mouse.up(); await sleep(500);
  check("a drag is not a press", await page.evaluate(() => document.querySelector(".bd-count").textContent.startsWith("0/") && !/tries/.test(document.querySelector(".bd-msg").textContent)));
  await page.click('[aria-label="The whole map"]'); await sleep(600); check("one button shows the whole map again", (await under(0, 0)).zoom < 1.01); }
await view(PHONE); await open("board", { set: "eu", id: "1-45", mode: "map" }, ".mg-map canvas"); await sleep(400);
{ const cdp = await page.createCDPSession(), touch = (type, pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) }), a = await under(200, 450);
  await touch("touchStart", [[180, 450], [220, 450]]); for (let i = 1; i <= 8; i++) { await touch("touchMove", [[180 - i * 8, 450], [220 + i * 8, 450]]); await sleep(16); } const b = await under(200, 450); await touch("touchEnd", []); await sleep(300);
  check("two fingers zoom in between them", b.zoom > a.zoom * 2 && Math.hypot(a.x - b.x, a.y - b.y) < 8, [a, b]); check("and press nothing", await page.evaluate(() => !/tries/.test(document.querySelector(".bd-msg").textContent))); }
/* Smooth on a slow phone: four times slower than this machine */
await page.emulateCPUThrottling(4); await view(PHONE); await open("board", { set: "af", id: "1-54", mode: "map" }, ".mg-map canvas"); await sleep(700);
const fps = await page.evaluate(async () => { const v = document.querySelector(".mg-map").view, t = []; let last = performance.now(); v.zoomBy(3); for (let i = 0; i < 60; i++) { await new Promise(requestAnimationFrame); const now = performance.now(); t.push(now - last); last = now; if (i > 12) { v.v.x += Math.sin(i / 9) * 1.5; v.hold(); v.ask(); } } t.sort((a, b) => a - b); return { middle: Math.round(t[30]), slow: Math.round(t[56]) }; });
check(`the map moves smoothly on a slow phone (${fps.middle} ms a frame)`, fps.middle <= 25, fps); await page.emulateCPUThrottling(1);
await open("board", { set: "eu", id: "1-23", mode: "type" }, ".so-card"); await audit("typing capitals"); await sleep(200);
const cap = await page.evaluate(() => app.content.now().CAPREG.eu.list.find((c) => c.st === document.querySelector(".so-main").textContent).cap); await type("wrong"); check("a hint after a miss", (await page.$eval(".bd-msg", (x) => x.textContent)).includes("“" + cap[0] + "”")); await type(cap); await sleep(300); check("then it's right", await page.evaluate((c) => document.querySelector(".so-main").textContent === c, cap));

/* ---------- the atlas ---------- */
for (const [n, v] of [["phone", SMALL], ["laptop", LAPTOP]]) for (const p of [{ game: "pres" }, { game: "caps", region: "eu" }, { game: "flags", group: "as+eu" }, { game: "looks", set: "lk" }]) { await view(v); await open("geo", p, ".at-ways"); await audit(`the atlas on a ${n}: ${p.game}`); await pic(`atlas-${p.game}-${n}`); }
await open("geo", { game: "caps", region: "us" }, ".at-map canvas"); await page.evaluate(() => { document.querySelector(".at-chips .chip").click(); }); check("one group is one button away", await page.evaluate(() => /of 10/.test(document.querySelector(".at-has").textContent)));
await page.click("#play"); check("and plays", await wait(() => /Group 1/.test(document.querySelector(".pl")?.getAttribute("aria-label") || "")));
await page.evaluate(() => document.querySelector(".mg-map").view.pick("Texas")); await page.evaluate(() => app.back()); check("leaving half way asks first", await wait(() => !!document.querySelector("dialog[open]"))); await page.evaluate(() => [...document.querySelectorAll("dialog[open] button")].find((b) => /Leave/.test(b.textContent)).click()); await sleep(400);

/* ---------- word boards, both languages ---------- */
await side("en"); await view(SMALL);
await open("board", { set: "words", id: "a1" }, ".bd-grid"); await audit("a word board on a small phone"); check("24 words", (await solve(99, 0)) === 24); check("the board ends", await ended()); check("its best is where v90 keeps it", (await best("a1|bests|tap"))?.pct === 100, await best("a1"));
await open("board", { set: "words", id: "b1", n: 2, hard: true }, ".bd-grid"); await audit("a hard B1 board"); check("no sentence when it's hard", await page.$eval(".bd-sub", (x) => x.hidden));
await view(LAPTOP); await open("board", { set: "words", id: "b1", n: 2 }, ".bd-grid"); await audit("a word board on a laptop"); await page.keyboard.press("ArrowDown"); check("arrows on words", await page.evaluate(() => document.activeElement.classList.contains("bd-t")));
await open("board", { set: "words", id: "a1", mode: "one" }, ".so-card"); await audit("one word at a time");
await open("boards", { id: "a1", n: 1 }, ".see"); await audit("the words to look at"); check("all 24 to look at", (await page.$$(".see")).length === 24);
await side("es"); await view(PHONE); await open("board", { set: "words", id: "a1" }, ".bd-grid"); await audit("a Spanish board"); check("the Spanish board to the end", (await solve()) === 24 && (await ended()) && (await best("es|a1|bests|tap"))?.pct === 100);
await open("board", { set: "words", id: "c2" }, ".bd-grid"); await audit("a Spanish C2 board");

/* ---------- calm ---------- */
await side("geo"); await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]); await open("board", { set: "presidents", id: "1-12" }, ".bd-grid"); check("without motion it plays the same", (await solve()) === 12 && (await ended()));
check("nothing left this machine", !page.outside.length, page.outside); check("no errors", !page.errors.length, page.errors.slice(0, 5));
await done(); finish();
