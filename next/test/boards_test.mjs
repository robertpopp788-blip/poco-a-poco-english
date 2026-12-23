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
const side = (k) => page.evaluate(async (k) => { if (app.side !== k || app.isNew) { await app.setSide(k); if (app.isNew) await app.begin({ name: "", level: 1 }); } await app.content.load(k); known(); }, k);
/* The boards here are played by somebody who has met them; the first board of all has its own part below */
const knows = () => page.evaluate(() => { window.known = () => { const n = (app.S.next ??= {}); (n.learn ??= {}).met = { presidents: 1, flags: 1, caps: 1, "words:en": 1, "words:es": 1 }; }; if (app.S) window.known(); });
await knows();
/* What the test leaves half way isn't kept, except where that is what is looked at */
const open = async (name, params, ready) => { await page.evaluate((n, p) => { const r = document.querySelector(".pl")?.round; if (r) r.ended = true; if (app.S?.next) app.S.next.half = {}; app.go(n, p, { replace: true }); }, name, params); if (ready) check(`${name} ${JSON.stringify(params)} opens`, await wait((s) => document.querySelectorAll(".screen").length <= 1 && !!document.querySelector(s), ready)); await sleep(350); };
let is = PHONE; // Chrome loads the page again when it turns from a phone into a laptop
const view = async (v) => { if (v === is) return; await page.evaluate(() => app.flush()); is = v; await page.setViewport(v); await sleep(300); await wait(() => window.app && document.body.classList.contains("ready")); await knows(); await page.evaluate(() => app.content.load(app.side)); };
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
/* The finished board stays to be read; its button (or Enter) goes on to the end */
const ended = async () => (await wait(() => !!document.querySelector(".bd.done #on"))) && (await sleep(700), await page.keyboard.press("Enter"), wait(() => !!document.querySelector(".pl.ended .pl-end"))), endText = () => page.$eval(".pl-end", (x) => x.innerText);
const type = async (s) => { await page.keyboard.type(s); await page.keyboard.press("Enter"); };
const best = (path) => page.evaluate((p) => p.split("|").reduce((a, k) => a?.[k], app.S), path);

/* ---------- presidents ---------- */
await side("geo");
await open("board", { set: "presidents", id: "1-47" }, ".bd-grid"); await audit("all 47 on a phone"); await pic("board-47-phone");
await view(LAPTOP); await open("board", { set: "presidents", id: "1-47" }, ".bd-grid"); await audit("all 47 on a laptop");
await open("board", { set: "presidents", id: "1-12" }, ".bd-grid");
await page.keyboard.type("7"); check("typing a number goes to its tile", await page.evaluate(() => document.activeElement.item?.n === 7));
await page.keyboard.press("ArrowRight"); check("the arrows walk the tiles", await page.evaluate(() => document.activeElement.item?.n === 8));
await view(PHONE); await open("board", { set: "presidents", id: "1-12" }, ".bd-grid"); { const n = await solve(99, 3); check("twelve presidents, one with help", n === 12, n); } await sleep(2400); await audit("the finished board on a phone", { scrolls: true }); await pic("board-finish");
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
await open("board", { set: "presidents", mode: "practice" }, ".bd-in"); if (await wait(() => !!document.querySelector("#ready"))) await page.keyboard.press("Enter"); await wait(() => !document.querySelector(".mt")); await sleep(200); await type(await page.evaluate(() => app.content.now().PRES[parseInt(document.querySelector(".so-main").textContent) - 1].name)); await sleep(600); check("bit by bit: his face and his story", await page.evaluate(() => /\d{4}–/.test(document.querySelector(".so-card").textContent) && !!document.querySelector(".so-card img"))); check("and he is written down", !!(await best("pres|items|pr1")));

/* ---------- flags ---------- */
await open("board", { set: "flags", id: "eu+oc", mode: "tap" }, ".bd-grid"); check("a mix has both regions", (await page.$$eval(".bd-t", (x) => x.length)) === await page.evaluate(() => { const s = app.content.now().FLAG_SETS; return ["eu", "oc"].reduce((n, k) => n + s.find((x) => x.key === k).list.length, 0); }));
await audit("a mix of flags", { scrolls: true }); await view(LAPTOP); await open("board", { set: "flags", id: "all" }, ".bd-grid"); await audit("every flag of the world on a laptop", { scrolls: true }); await pic("board-flags");
await view(SMALL); await open("board", { set: "flags", id: "eu" }, ".bd-grid"); await audit("Europe's flags on a small phone"); check("Europe's flags to the end", (await solve()) > 40 && (await ended()));
await open("board", { set: "looks", id: "lk1" }, ".bd-fam"); await audit("the look-alikes on a small phone");
check("every family stays together, as listed", await page.evaluate(() => { const L = app.content.now().LOOKS.lk1.fams.map((f) => f.map((x) => x.code).sort().join()).sort().join("|"); return L === [...document.querySelectorAll(".bd-fam")].map((f) => [...f.children].map((b) => b.item.code).sort().join()).sort().join("|"); }));
await open("board", { set: "flags", id: "eu", mode: "one" }, ".so-card"); await audit("one flag at a time"); await sleep(200);
await type("xxxx"); await type("yyyy"); await type("zzzz"); await sleep(400); check("three misses show the answer", await page.evaluate(() => document.querySelector(".so-main").textContent.length > 2 && document.querySelector(".so-card").classList.contains("no")));
await open("board", { set: "flags", id: "oc", mode: "type" }, ".bd-in"); await audit("typing flags on a small phone", { scrolls: true });

/* Whole flags in their own proportions, always, and the name under every found one on a laptop */
const cutFlags = () => page.evaluate(() => [...document.querySelectorAll(".bd-t img, .so-art img, .bd-art img")].filter((i) => { const box = i.closest(".bd-t, .so-card, .bd-art").getBoundingClientRect(), r = i.getBoundingClientRect(); return !i.naturalWidth || r.top < box.top - 1 || r.bottom > box.bottom + 1 || r.left < box.left - 1 || r.right > box.right + 1 || Math.abs(r.width / r.height / (i.naturalWidth / i.naturalHeight) - 1) > 0.04; }).map((i) => i.src.split("/").pop()));
const loaded = () => wait(() => [...document.querySelectorAll(".bd-t img, .so-art img")].every((i) => i.complete));
const names = () => page.evaluate(() => { const open = [...document.querySelectorAll(".bd-t.open")]; return { open: open.length, named: open.filter((b) => { const n = b.querySelector(".nm"); if (!n) return false; const r = n.getBoundingClientRect(), t = b.getBoundingClientRect(); return n.textContent === b.item.name && r.bottom <= t.bottom + 1 && r.top > b.querySelector("img").getBoundingClientRect().bottom - 1; }).length }; });
for (const [n, v] of [["laptop", LAPTOP], ["small phone", SMALL]]) for (const id of ["eu", "as", "af", "lk", "all"]) {
  await view(v); await open("board", { set: "flags", id, hard: false }, ".bd-grid"); await solve(14); await sleep(500); await loaded(); const cut = await cutFlags(), k = await names();
  check(`${id} on a ${n}: every flag is whole`, !cut.length, cut); if (n === "laptop") check(`${id} on a laptop: every found flag has its name`, k.open === 14 && k.named === 14, k);
}
await view(LAPTOP); await open("board", { set: "flags", id: "as", mode: "one" }, ".so-card"); { const bad = []; for (let i = 0; i < 49; i++) { await loaded(); bad.push(...await cutFlags()); await page.click(".bd-skip"); await sleep(20); } check("one at a time: every flag is whole, Qatar's too", !bad.length, bad); }
await view(PHONE); await open("board", { set: "looks", id: "lk1", hard: false }, ".bd-grid"); await solve(); await sleep(2800); check("the finished look-alikes all have names on a phone", (await names()).named === 26, await names()); await audit("the finished look-alikes on a phone", { scrolls: true });

/* ---------- a fast keyboard ---------- */
await view(LAPTOP); await open("board", { set: "presidents", id: "1-47", hard: false }, ".bd-grid");
const numberOf = () => page.evaluate(() => { const who = document.querySelector(".bd-who").firstChild.textContent.trim(); return [...document.querySelectorAll(".bd-t")].find((b) => b.item.name === who && !/done$/.test(b.getAttribute("aria-label"))).item.n; }), count = () => page.$eval(".bd-count", (x) => x.textContent), line = () => page.$eval(".bd-msg", (x) => x.textContent);
for (let i = 0; i < 20; i++) { await type(String(await numberOf())); await sleep(130); }
await sleep(500); check("twenty numbers typed fast: no false miss", (await count()) === "20/47" && !(await page.$$(".bd-t.help")).length, await count());
{ const won = await page.evaluate(() => document.querySelector(".bd-t.open").item.n); await type(String(won)); await sleep(80); check("the number of one you have: told, not stopped", !(await page.$("dialog[open]")) && /already/.test(await line()), await line());
  await page.evaluate(() => document.querySelector(".bd-t.open").focus()); await page.keyboard.press("Enter"); check("Enter on an open tile shows its card", await wait(() => !!document.querySelector(".bd-peek[open]"))); await page.keyboard.press("Enter"); check("Enter closes it", await wait(() => !document.querySelector("dialog[open]")));
  await page.evaluate(() => document.querySelector(".bd-t.open").click()); await wait(() => !!document.querySelector(".bd-peek[open]")); await type(String(await numberOf())); await sleep(120); check("typing on closes the card and counts", (await count()) === "21/47", await count()); }
await type("99"); await sleep(60);
await open("board", { set: "presidents", id: "13-24", hard: false }, ".bd-grid"); await type("5"); await sleep(60); check("a number that isn't there is no miss", !/tr(y|ies) left/.test(await line()) && /no 5/.test(await line()), await line());
await open("board", { set: "us", id: "1-10", mode: "type", hard: false }, ".so-card"); await sleep(200);
const capOf = () => page.evaluate(() => (app.content.now().CAPREG.us.list.find((c) => c.name === document.querySelector(".so-main").textContent) || {}).cap);
{ await type(await capOf()); await page.keyboard.type("P"); await sleep(30); check("the first letter brings the next question", !(await page.$(".told"))); const c = await capOf(); await page.keyboard.type("x"); check("and no letter is lost", (await page.$eval(".bd-in", (x) => x.value)) === "Px"); await page.keyboard.press("Backspace"); await page.keyboard.press("Backspace"); await type(c); await sleep(40); check("the answer counts", (await count()) === "2/10", await count());
  await page.keyboard.press("Enter"); await sleep(30); check("Enter goes on too", !(await page.$(".told"))); await sleep(350); check("the new question stays the question", !!(await capOf())); }
await open("board", { set: "flags", id: "oc", mode: "type", hard: false }, ".bd-in"); await sleep(200);
for (let i = 0; i < 13; i++) await type(await page.evaluate(() => document.querySelector(".bd-t.now").item.name)); check("typing flags with no pause at all", (await count()) === "13/14", await count());

/* ---------- capitals and maps ---------- */
await view(PHONE);
for (const [k, n] of [["us", 50], ["eu", 45], ["af", 54]]) {
  await open("board", { set: k, id: `1-${n}`, mode: "map" }, ".mg-map canvas"); await sleep(500); await audit(`the map of ${k}`);
  let taps = 0, stuck = "";
  for (let i = 0; i < n * 5 && !stuck; i++) {
    const p = await page.evaluate(() => { const c = document.querySelector(".mg"), m = document.querySelector(".mg-map"); if (c.classList.contains("done") || /yours/.test(c.innerText)) return null; const name = document.querySelector(".bd-who").textContent, st = Object.values(app.content.now().CAPREG).flatMap((R) => R.list).find((x) => x.cap === name && (document.querySelector(".bd-sub").textContent === x.name)).st, s = m.view.screen(st), r = m.getBoundingClientRect(); return { x: s.x + r.left, y: s.y + r.top, in: s.x > 4 && s.y > 4 && s.x < r.width - 4 && s.y < r.height - 4, st, won: Object.keys(m.view.state).length }; });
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
const cap = await page.evaluate(() => app.content.now().CAPREG.eu.list.find((c) => c.name === document.querySelector(".so-main").textContent).cap); await type("wrong"); check("a hint after a miss", (await page.$eval(".bd-msg", (x) => x.textContent)).includes("“" + cap[0] + "”")); await type(cap); await sleep(300); check("then it's right", await page.evaluate((c) => document.querySelector(".so-main").textContent === c, cap));

/* ---------- easy and hard, best scores ---------- */
await page.evaluate(() => { app.S.next.learn = { ...app.S.next.learn, levels: { caps: true } }; }); await open("board", { set: "us", id: "1-10", mode: "type" }, ".so-card"); check("a board follows the switch", (await page.$eval(".bd-hard", (x) => x.textContent)) === "Hard");
await type("wrong"); await sleep(60); check("hard: a miss gives no hint", !/“/.test(await page.$eval(".bd-msg", (x) => x.textContent)) && /2 tries/.test(await page.$eval(".bd-msg", (x) => x.textContent)), await page.$eval(".bd-msg", (x) => x.textContent));
await open("board", { set: "flags", id: "oc" }, ".bd-grid"); check("and flags stay easy", !(await page.$(".bd-hard")));
await open("geo", { game: "caps", region: "us" }, ".at-ways"); const levels = await page.$$eval(".at-do .pick button", (x) => x.map((b) => b.innerText.replace(/\s+/g, " ")).slice(-2).join("|")); check("capitals: easy means hints", /Easy Hints/.test(levels) && /Hard Three tries, no hints/.test(levels), levels);
await page.evaluate(() => [...document.querySelectorAll(".at-do .pick button")].find((b) => /^Easy/.test(b.innerText)).click()); check("the switch in the atlas is the shared one", (await page.evaluate(() => app.S.next.learn.levels.caps)) === false);
check("the best score says which level", /Easy\s*100%/.test(await page.$eval('[data-way="map"]', (x) => x.innerText)), await page.$eval('[data-way="map"]', (x) => x.innerText));
for (const [n, v] of [["phone", SMALL], ["laptop", LAPTOP]]) { await view(v); await open("geo", { game: "best" }, ".bs-game"); await audit(`best scores on a ${n}`); await pic("best-" + n); }
check("best scores: easy and hard apart", await page.evaluate(() => /92%/.test(document.querySelector('[data-key="presidents|1-12|find|easy"]').innerText) && /100%/.test(document.querySelector('[data-key="presidents|13-24|find|hard"]').innerText)));
await page.click('[data-key="flags|eu|tap|hard"]'); check("and each one starts its board", await wait(() => !!document.querySelector(".bd-flags .bd-t") && document.querySelector(".bd-hard")?.textContent === "Hard"));

/* ---------- the atlas ---------- */
for (const [n, v] of [["phone", SMALL], ["laptop", LAPTOP]]) for (const p of [{ game: "pres" }, { game: "caps", region: "eu" }, { game: "flags", group: "as+eu" }, { game: "looks", set: "lk" }]) { await view(v); await open("geo", p, ".at-ways"); await audit(`the atlas on a ${n}: ${p.game}`); await pic(`atlas-${p.game}-${n}`); }
await open("geo", { game: "caps", region: "us" }, ".at-map canvas"); await page.evaluate(() => { document.querySelector(".at-chips .chip").click(); }); check("one group is one button away", await page.evaluate(() => /of 10/.test(document.querySelector(".at-has").textContent)));
await page.click("#play"); check("and plays", await wait(() => /Alabama to Georgia/.test(document.querySelector(".pl")?.getAttribute("aria-label") || "")));
await page.evaluate(() => document.querySelector(".mg-map").view.pick("Texas")); await page.evaluate(() => app.back()); check("leaving half way asks first", await wait(() => !!document.querySelector("dialog[open]"))); await page.evaluate(() => [...document.querySelectorAll("dialog[open] button")].find((b) => /Leave/.test(b.textContent)).click()); await sleep(400);

/* ---------- word boards, both languages ---------- */
await side("en"); await view(SMALL);
await open("board", { set: "words", id: "a1" }, ".bd-grid"); await audit("a word board on a small phone"); check("24 words", (await solve(99, 0)) === 24); await sleep(2600);
check("found words keep the picture, the word and its meaning", await page.evaluate(() => [...document.querySelectorAll(".bd-t.open")].every((b) => { const t = b.getBoundingClientRect(), whole = (q) => { const r = b.querySelector(q)?.getBoundingClientRect(); return r && r.height > 8 && r.top >= t.top - 1 && r.bottom <= t.bottom + 1; }; return whole("img") && whole("b") && whole("small") && b.querySelector("small").textContent === b.item.es; }))); await audit("the finished word board, to read", { scrolls: true }); await pic("words-finish"); check("the board ends", await ended()); check("its best is where v90 keeps it", (await best("a1|bests|tap"))?.pct === 100, await best("a1"));
await open("board", { set: "words", id: "b1", n: 2, hard: true }, ".bd-grid"); await audit("a hard B1 board"); check("no sentence when it's hard", await page.$eval(".bd-sub", (x) => x.hidden));
await view(LAPTOP); await open("board", { set: "words", id: "b1", n: 2 }, ".bd-grid"); await audit("a word board on a laptop"); await page.keyboard.press("ArrowDown"); check("arrows on words", await page.evaluate(() => document.activeElement.classList.contains("bd-t")));
await open("board", { set: "words", id: "a1", mode: "one" }, ".so-card"); await audit("one word at a time");
await open("boards", { id: "a1", n: 1 }, ".see"); await audit("the words to look at"); check("all 24 to look at", (await page.$$(".see")).length === 24);
await side("es"); await view(PHONE); await open("board", { set: "words", id: "a1" }, ".bd-grid"); await audit("a Spanish board"); check("the Spanish board to the end", (await solve()) === 24 && (await ended()) && (await best("es|a1|bests|tap"))?.pct === 100);
await open("board", { set: "words", id: "c2" }, ".bd-grid"); await audit("a Spanish C2 board");
await open("board", { set: "words", id: "c2-9", n: 9 }, ".bd-grid"); await solve(); await sleep(2600); await audit("sayings, found, to read", { scrolls: true });
await side("en"); await page.evaluate(() => { app.S.settings.es = false; }); await open("board", { set: "words", id: "b1", n: 1 }, ".bd-grid"); await solve(3); await sleep(600); check("without help in Spanish the meaning stays away", await page.evaluate(() => document.querySelectorAll(".bd-t.open b").length === 3 && !document.querySelector(".bd-t.open small"))); await page.evaluate(() => { app.S.settings.es = true; });

/* ---------- mistakes teach ---------- */
await side("geo"); await view(PHONE); const msg = () => page.$eval(".bd-msg", (x) => x.textContent), nowIs = (fn, a) => page.evaluate(fn, a);
await open("board", { set: "looks", id: "lk1", mode: "tap", hard: false }, ".bd-fam");
{ const o = await nowIs(() => { const who = document.querySelector(".bd-who").textContent, all = [...document.querySelectorAll(".bd-t")], me = all.find((b) => b.item.name === who), other = [...me.closest(".bd-fam").children].find((b) => b !== me && b.item.name !== who); other.click(); return { who, other: other.item.name }; }); await sleep(80);
  const m = await msg(); check("a look-alike mixed up: what that one is", /^(Chad|Romania)$/.test(o.who) && /^(Chad|Romania)$/.test(o.other) ? /almost identical/.test(m) : m.includes("That's " + o.other + ":") && !m.includes("That's " + o.who) && m.length > o.other.length + 20, [o, m]); await audit("a mix-up", {}); await pic("teach-mix"); }
await solve(); await sleep(3200); check("the finished look-alikes say what tells them apart", await nowIs(() => document.querySelectorAll(".bd-scroll .fam").length === 9 && /What tells them apart/.test(document.querySelector(".bd-scroll").innerText))); await audit("what tells them apart", { scrolls: true });
await open("board", { set: "flags", id: "eu", mode: "one", hard: false }, ".so-card"); { const w = await nowIs(() => (/\/is\.png/.test(document.querySelector(".so-art img").src) ? "Italy" : "Iceland")); await type(w); await sleep(60); check("a typed flag: what that one looks like", (await msg()).includes(w) && !!(await page.$(".bd-msg img")) && /2 tries/.test(await msg()), await msg()); await audit("a typed miss with its flag"); }
await open("board", { set: "presidents", id: "1-12", mode: "order", hard: false }, ".bd-in"); await sleep(200); await type("Nixon"); await sleep(60); check("a typed president: who that is", /Nixon, the 37th/.test(await msg()) && !/Washington/.test(await msg()), await msg());
await open("board", { set: "caps", id: "af", groups: [1], mode: "type", hard: false, only: ["Equatorial Guinea"] }, ".so-card"); await sleep(200); await type("Malabo"); await sleep(60); check("Malabo is a kind word, not a miss", /2026/.test(await msg()) && !/tr(y|ies) left/.test(await msg()), await msg());
check("capitals have a microphone where the words say so", await nowIs(async () => !!document.querySelector(".bd-mic") === !!(window.SpeechRecognition || window.webkitSpeechRecognition)));
await open("geo", { game: "caps", region: "eu", groups: [1] }, ".at-map canvas"); check("the groups are called by their countries", await nowIs(() => /Albania to Liechtenstein/.test(document.querySelector(".at-chips").innerText)));

/* ---------- a first board: met before they are asked ---------- */
for (const [n, v] of [["phone", SMALL], ["laptop", LAPTOP]]) for (const [k, p] of [["geo", { set: "presidents", id: "1-12" }], ["geo", { set: "flags", id: "eu" }], ["geo", { set: "caps", id: "eu", groups: [1], mode: "map" }], ["en", { set: "words", id: "a1" }]]) {
  await view(v); await side(k); await page.evaluate(() => { app.S.next.learn.met = {}; const S = app.S; for (const x of ["pres", "flags", "caps", "capsEu", "capsAf"]) if (S[x]) S[x] = { ...S[x], best: undefined, bests: undefined, items: {} }; for (const x of ["wb", "a1", "b1", "b2", "c1", "c2"]) if (S[x]?.bests) S[x].bests = {}; });
  await open("board", { ...p, hard: false }); const up = await wait(() => document.querySelectorAll(".mt .mt-card").length === 3); check(`${p.set} on a ${n}: three are met first`, up); if (!up) continue; await sleep(500);
  const bad = await page.evaluate(() => { const d = document.querySelector(".mt"), P = d.querySelector(".panel").getBoundingClientRect(), out = []; if (P.top < 0 || P.bottom > innerHeight || P.right > innerWidth) out.push("panel"); d.querySelectorAll(".mt-card").forEach((c) => { const r = c.getBoundingClientRect(); [...c.querySelectorAll("small, b, span, img, svg")].forEach((x) => { const q = x.getBoundingClientRect(); if (q.bottom > r.bottom + 2 || q.right > r.right + 2) out.push(c.textContent.slice(0, 20)); }); if (r.height < 44) out.push("low"); }); d.querySelectorAll("button").forEach((b) => { if (b.getBoundingClientRect().height < 43.5) out.push(b.textContent); }); d.querySelectorAll("*").forEach((x) => { if (x.childElementCount === 0 && x.textContent.trim() && !x.closest("svg") && parseFloat(getComputedStyle(x).fontSize) < 14.9) out.push("small " + x.textContent); }); const T = d.querySelectorAll(".mt-t"), A = d.querySelectorAll(".mt-art, .mt-card > img"); if (innerWidth > 900) A.forEach((a, i) => { if (a.getBoundingClientRect().bottom > T[i].getBoundingClientRect().top + 1) out.push("over the text"); }); return out; }); check(`${p.set} on a ${n}: nothing cut`, !bad.length, bad);
  const met = await page.$$eval(".mt-card .mt-t > b", (x) => x.map((b) => b.textContent)); await page.keyboard.press("Enter"); check("Enter starts the questions", await wait(() => !document.querySelector(".mt")));
  check(`${p.set}: one of the three is asked`, await page.evaluate((met) => { const w = document.querySelector(".bd-who").textContent.trim(), it = [...document.querySelectorAll(".bd-t")].map((b) => b.item).find((i) => i.name === w || i.es === w || i.en === w); return met.some((m) => m === w || m === it?.en || m === it?.name || (it?.name || "").includes(m)); }, met), met);
}
await view(PHONE); await side("geo"); await page.evaluate(() => { app.S.next.learn.met = {}; app.S.pres = { items: {} }; }); await open("board", { set: "presidents", id: "1-12", hard: false }); await wait(() => !!document.querySelector("#skip-meet")); await page.click("#skip-meet"); await sleep(300); check("skipping them is for good", await page.evaluate(() => !document.querySelector(".mt") && !!app.S.next.learn.met.presidents)); check("and the board plays on without them", (await solve()) === 12);
await page.evaluate(() => { app.S.pres = { items: {} }; }); await open("board", { set: "presidents", mode: "practice" }); check("bit by bit always introduces the new ones", await wait(() => document.querySelectorAll(".mt .mt-card").length === 3)); await page.keyboard.press("Enter"); await wait(() => !document.querySelector(".mt"));

/* ---------- left half way ---------- */
{
  const count = () => page.$eval(".bd-count", (x) => x.textContent), leave = async () => { await page.evaluate(() => app.back()); await wait(() => !!document.querySelector("dialog .btn.quiet")); const text = await page.$eval("dialog .panel", (x) => x.innerText); await page.evaluate(() => document.querySelector("dialog .btn.quiet").click()); await wait(() => app.current().name !== "round"); await sleep(300); return text; };
  const names = (n) => page.evaluate(async (n) => { for (let i = 0; i < n; i++) { const it = document.querySelector(".bd-t.now").item, b = document.querySelector(".bd-in"); b.value = it.name; b.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true })); await new Promise((r) => setTimeout(r, 30)); } }, n), offered = () => wait(() => !!document.querySelector("#go-on"));
  const P = { set: "presidents", id: "1-47", mode: "order", hard: false };
  await view(PHONE); await side("geo"); await page.evaluate(() => { app.S.pres = { items: {}, best: {} }; app.S.next.half = {}; app.S.next.boards = {}; app.go("home"); }); await sleep(500);
  await page.evaluate((p) => { app.go("board", p); }, P); await wait(() => !!document.querySelector(".bd-in")); await sleep(300); await type("Lincoln"); await names(23); await page.evaluate(() => { document.querySelector(".bd-in").value = ""; }); await type("Lincoln");
  check("leaving says the place is kept", /23 of 47 done\. Your place is kept/.test(await leave()));
  await page.evaluate(() => { app.go("home"); }); check("Today offers to go on", await wait(() => /Go on: 23 of 47/.test(document.querySelector(".td-again")?.innerText || "")), await page.evaluate(() => document.querySelector(".td-again")?.innerText));
  await page.evaluate(() => { app.S.next.half.geo["presidents|1-47|||order"].secs = 100; app.save(); app.flush(); }); await page.reload(); await wait(() => window.app && document.body.classList.contains("ready")); await knows(); await page.evaluate(() => app.content.load("geo"));
  check("also after the page is loaded again", await wait(() => /Go on: 23 of 47/.test(document.querySelector(".td-again")?.innerText || ""))); await pic("half-today");
  await page.evaluate(() => document.querySelector(".td-one").click()); await wait(() => !!document.querySelector(".bd-in")); await sleep(400);
  check("one tap goes on: the count, the open tiles, the next one", (await count()) === "23/47" && await page.evaluate(() => document.querySelectorAll(".bd-t.open").length === 23 && document.querySelectorAll(".bd-t.open.help").length === 1 && document.querySelector(".bd-t.now").item.n === 24), await count());
  await type("Lincoln"); check("the tries of a missed one are kept", /1 try left/.test(await page.$eval(".bd-msg", (x) => x.textContent)), await page.$eval(".bd-msg", (x) => x.textContent));
  await page.evaluate(() => { document.querySelector(".bd-in").value = ""; }); await names(3); await leave(); await page.evaluate((p) => { app.go("board", p); }, P);
  check("the board itself asks", (await offered()) && /Go on: 26 of 47/.test(await page.$eval("#go-on", (x) => x.textContent))); await pic("half-offer"); await page.keyboard.press("Enter"); await wait(() => !!document.querySelector(".bd-in")); await sleep(300); check("Enter goes on", (await count()) === "26/47");
  const paid = () => page.evaluate(() => (app.S.next.pays || []).filter((x) => JSON.stringify(x).includes("pres:type")).length), had = await paid(); await names(21); check("played to its end", await ended(), await page.evaluate(() => [...[".bd-count", ".bd-who", ".bd-msg"].map((s) => document.querySelector(s)?.textContent), document.querySelectorAll(".bd-t.help").length])); await sleep(600);
  check("the score and the time are of the whole board", await page.evaluate(() => { const b = app.S.pres.best.type; return b.pct === 96 && b.secs >= 100 && b.secs < 200; }), await best("pres|best|type")); check("it pays once, at the end", (await paid()) - had === 1, [had, await paid()]);
  check("and nothing is left to go on with", await page.evaluate(() => !Object.keys(app.S.next.half.geo).length)); await page.evaluate((p) => { app.go("board", p, { replace: true }); }, P); await wait(() => !!document.querySelector(".bd-in")); check("the next time it starts new", (await count()) === "0/47" && !(await page.$("#go-on")));
  // Words: hard, on both sides of a reload, the tiles where they were; and starting over
  await side("en"); const W = { set: "words", id: "a1", n: 1, mode: "tap", hard: true }; await open("board", W, ".bd-grid"); const order = () => page.$$eval(".bd-t", (x) => x.map((b) => b.item.en).join()), was = await order(); await solve(5); await leave(); await page.evaluate((p) => { app.go("board", p); }, W); check("a word board asks too, with Spanish help", (await offered()) && /Seguir: 5 de 24/.test(await page.$eval("#go-on", (x) => x.textContent)));
  await page.click("#go-on"); await wait(() => !!document.querySelector(".bd-grid")); check("the tiles are where they were, closed again on hard", (await order()) === was && !(await page.$(".bd-t.open")) && (await count()) === "5/24"); await leave();
  await page.evaluate((p) => { app.go("board", { ...p, hard: false }); }, W); await wait(() => !!document.querySelector(".bd-grid")); check("easy is another board", (await count()) === "0/24"); await page.evaluate((p) => { app.go("board", p, { replace: true }); }, W); await offered(); await page.click("#start-over"); await wait(() => !!document.querySelector(".bd-grid")); await sleep(200); check("starting over starts over", (await count()) === "0/24" && await page.evaluate(() => !app.S.next.half.en?.["words|a1|1||tap|hard"]));
  // One at a time, and on the map
  await side("geo"); const O = { set: "caps", id: "us", groups: [1], mode: "type", hard: false }, CAP = { Alabama: "Montgomery", Alaska: "Juneau", Arizona: "Phoenix", Arkansas: "Little Rock", California: "Sacramento", Colorado: "Denver", Connecticut: "Hartford", Delaware: "Dover", Florida: "Tallahassee", Georgia: "Atlanta" };
  const answers = async (n) => { for (let i = 0; i < n; i++) { await type(CAP[await page.$eval(".so-main", (x) => x.textContent)]); await sleep(40); await page.keyboard.press("Enter"); await sleep(60); } };
  await open("board", O, ".so-card"); await page.click(".so-show"); await sleep(100); await page.evaluate(() => document.querySelector(".so-card").click()); await sleep(100); await answers(2); await leave(); await page.evaluate((p) => { app.go("board", p); }, O); await offered(); await page.click("#go-on"); await wait(() => !!document.querySelector(".so-card")); await sleep(300); check("one at a time goes on too", (await count()) === "2/10", await count());
  await answers(8); check("to its end, with the one that was told", (await wait(() => !!document.querySelector(".pl.ended .pl-end"))) && (await page.evaluate(() => app.S.caps.bests["1-10"]?.pct)) === 90, await page.evaluate(() => JSON.stringify(app.S.caps.bests)));
  const M = { set: "caps", id: "us", groups: [1], mode: "map", hard: false }; await page.evaluate(() => { app.S.caps.bests = {}; }); await open("board", M, ".mg-map canvas"); const press = (n, wrong = 0) => page.evaluate(async (n, wrong) => { const v = document.querySelector(".mg-map").view, id = () => { const w = document.querySelector(".bd-who").textContent; return [...v.active].find((x) => v.names(x) === w); }; for (let i = 0; i < n; i++) { const me = id(); if (wrong) [...v.active].filter((x) => x !== me && !v.state[x]).slice(0, wrong).forEach((x) => v.pick(x)); wrong = 0; v.pick(me); await new Promise((r) => setTimeout(r, 60)); } return Object.values(v.state).join(); }, n, wrong);
  const st = await press(4, 1); await leave(); await page.evaluate((p) => { app.go("board", p); }, M); await offered(); await page.click("#go-on"); await wait(() => !!document.querySelector(".mg-map canvas")); await sleep(300); check("the map keeps its colors", (await count()) === "4/10" && await page.evaluate((st) => Object.values(document.querySelector(".mg-map").view.state).sort().join() === st.split(",").sort().join(), st), [await count(), st]);
  check("the rest of the map, and it ends", (await press(6)) && (await ended())); check("the miss before the break still counts", (await page.evaluate(() => Object.entries(app.S.caps.bests).find(([k]) => /^map/.test(k))?.[1].pct)) <= 90);
  // Damaged or from other times: never in the way
  await page.evaluate((p) => { app.S.next.half.geo = { "presidents|1-47|||order": { q: [["gone", 0]], won: [["pr1", 1]], total: 2, x: { title: "x" }, params: {}, at: Date.now() }, b: 7, c: null }; app.go("board", p, { replace: true }); }, P); await wait(() => !!document.querySelector(".bd-in")); check("one that can't be read is let go", (await count()) === "0/47" && !(await page.$("#go-on")));
  await page.evaluate(() => { app.S.next.half = 5; app.go("home", {}, { replace: true }); }); await sleep(400); check("and Today opens whatever is there", await page.evaluate(() => !!document.querySelector(".today")));
}

/* ---------- help on the map, and room for what is said ---------- */
for (const [n, v] of [["phone", PHONE], ["laptop", LAPTOP]]) {
  await view(v); await side("geo"); await open("board", { set: "caps", id: "eu", mode: "map", hard: false }, ".mg-map canvas"); await sleep(400);
  const zoom = () => page.evaluate(() => { const v = document.querySelector(".mg-map").view; return +((v.to ? v.to.v.k : v.v.k) / v.fitK).toFixed(2); }), go = (f) => page.evaluate((f) => { const v = document.querySelector(".mg-map").view, w = document.querySelector(".bd-who").textContent, me = [...v.active].find((x) => v.names(x) === w); if (f === "miss") [...v.active].filter((x) => x !== me && !v.state[x]).slice(0, 3).forEach((x) => v.pick(x)); else if (f === "seen") return v.inView(me, 5); else v.pick(me); }, f);
  await go("miss"); await sleep(800); const near = await zoom(); await go("win"); await sleep(800); check(`${n}: after the help the map goes back out`, near > 1.8 && (await zoom()) === 1, [near, await zoom()]);
  await page.evaluate(() => document.querySelector(".mg-map").view.zoomBy(1.3)); await sleep(500); const mine = await zoom(); await go("miss"); await sleep(800); await go("win"); await sleep(800); check(`${n}: to what the player had, or to the whole map`, [mine, 1].includes(await zoom()), [mine, await zoom()]);
  let hid = 0; for (let i = 0; i < 8; i++) { await page.evaluate(() => document.querySelector(".mg-map").view.zoomBy(4, 20, 20, 0)); await go("win"); await sleep(650); if (!(await go("seen"))) hid++; } check(`${n}: a place is never asked out of sight`, !hid, hid);
}
for (const [n, v] of [["360", SMALL], ["phone", PHONE], ["laptop", LAPTOP]]) {
  await view(v); await side("geo"); for (const id of ["eu", "lk1"]) { await open("board", { set: "flags", id, mode: "type", hard: false }, ".bd-in"); const r = await page.evaluate(async () => { const top = () => document.querySelector(".bd-grid").getBoundingClientRect().top, a = top(), all = [...document.querySelectorAll(".bd-t")].map((b) => b.item), i = document.querySelector(".bd-in"), say = (x) => { i.value = x; i.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true })); }; let most = 0; for (let k = 0; k < 10; k++) { const it = document.querySelector(".bd-t.now").item, at = all.indexOf(it); say((all[at + 1] || all[at - 1]).name); await new Promise((r) => setTimeout(r, 30)); most = Math.max(most, Math.abs(top() - a)); document.querySelector(".bd-scroll").scrollTop = 0; say(it.name); await new Promise((r) => setTimeout(r, 10)); document.querySelector(".bd-scroll").scrollTop = 0; } return most; }); check(`${n}, ${id}: a miss moves nothing`, r < 1, r); }
  await side("en"); await open("board", { set: "words", id: "b2", n: 1, mode: "one", hard: false }, ".so-card"); const y = () => page.$eval(".bd-in", (x) => x.getBoundingClientRect().top), a = await y(); await type("zzz"); await sleep(200); check(`${n}, words: nor there`, Math.abs((await y()) - a) < 1, [a, await y()]); check(`${n}: the miss is said in both languages`, /Not quite.*Casi\. Te quedan 2 intentos/.test(await page.$eval(".bd-msg", (x) => x.textContent)));
}

/* ---------- calm ---------- */
await side("geo"); await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]); await open("board", { set: "presidents", id: "1-12" }, ".bd-grid"); check("without motion it plays the same", (await solve()) === 12 && (await ended()));
check("nothing left this machine", !page.outside.length, page.outside); check("no errors", !page.errors.length, page.errors.slice(0, 5));
await done(); finish();
