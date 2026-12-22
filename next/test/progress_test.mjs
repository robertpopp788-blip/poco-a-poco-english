/* Medals on the cards, the progress page and the shelf of all sets: the numbers against the save, then all three sides in real Chrome.
   SHOTS=folder node next/test/progress_test.mjs */
import { browser, check, finish, load } from "./lib.mjs";
import { progressSave } from "./progress-save.mjs";
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), SHOTS = process.env.SHOTS;
const page0 = { document: { baseURI: "http://localhost/next/", addEventListener() {}, body: { dataset: {} }, documentElement: {}, head: { append() {}, appendChild() {} }, createElement: () => ({ append() {}, style: {} }), querySelector: () => null }, addEventListener() {}, location: { href: "http://localhost/next/", hash: "", search: "", pathname: "/next/", origin: "http://localhost" }, getComputedStyle: () => ({ getPropertyValue: () => "" }), matchMedia: () => ({ matches: true, addEventListener() {} }) };
const saves = {}; for (const s of ["en", "geo", "es"]) saves[s] = await progressSave(s);

/* ---------- the numbers ---------- */
for (const side of ["en", "geo", "es"]) {
  const { mods: [{ default: app }, St, M, Med, D, Sh], close } = await load(["src/core/app.js", "src/core/state.js", "src/learn/memory/index.js", "src/learn/memory/medals.js", "src/learn/progress/data.js", "src/screens/shelves.js"], { storage: { ...saves[side] }, globals: page0 });
  St.load(); await app.content.load(side); const c = M.catalog(side), shelves = Sh.shelves(side), items = shelves.flatMap((s) => s.items()), before = JSON.stringify(app.S);
  const bare = items.filter((x) => !Med.setsOf(x.id).length); check(`${side}: every card of Learn knows its sets`, !bare.length, bare.map((x) => x.id));
  const reached = new Set(items.flatMap((x) => Med.setsOf(x.id).map((s) => s.deck.key))); check(`${side}: every set has a card`, c.decks.every((d) => reached.has(d.key)), c.decks.filter((d) => !reached.has(d.key)).map((d) => d.key));
  if (side !== "geo") check(`${side}: a board is one set, its own`, items.every((x) => { const s = Med.setsOf(x.id); return s.length === 1 && s[0].deck.items.length === s[0].deck.board.list.length; }));
  else check("geo: 13–24 is one set, all of them are all", Med.setsOf("pres:13-24").map((s) => s.deck.key).join() === "geo:pres:13-24" && Med.setsOf("capsus:1-10").length === 1 && Med.setsOf("capsus:1-50").length === 5 && Med.setsOf("pres:type").length === c.byGame.pres.length && Med.setsOf("flags:lk").length === 2);
  const g = D.growth(), rec = M.mem().decks, won = c.decks.filter((d) => rec[d.key]?.learned); check(`${side}: the line ends at everything learned, and never goes down`, g.at(-1).n === new Set(won.flatMap((d) => d.items)).size && g.at(-1).sets === won.length && g.every((x, i) => !i || x.n >= g[i - 1].n) && g.at(-1).date === app.today() && g.length === 84, g.at(-1));
  const f = D.fortnight(); check(`${side}: fourteen days, today last`, f.length === 14 && f[13].date === app.today() && f[12].some && f.every((x) => !!app.days()[x.date] === x.some));
  if (side !== "geo") { const s = D.skills(), C = app.content.now(), it = app.S.items; check(`${side}: lessons counted as v90 counted them`, s.every((x) => x.of === C[x.k].length && x.seen === C[x.k].filter((y) => it[y.id]).length && x.strong === C[x.k].filter((y) => it[y.id]?.box >= 4).length && x.recent === 90), s); }
  const w = D.weak(); check(`${side}: what goes wrong most comes first`, w.length && w.length <= 6 && w.every((x) => x.wrong > 0) && (side !== "geo" || w.every((x, i) => !i || x.wrong <= w[i - 1].wrong)));
  const sc = D.scores(shelves); check(`${side}: every best score of the save is on the page`, sc.reduce((a, s) => a + s.rows.reduce((b, r) => b + r.ways.length, 0), 0) === items.flatMap((x) => x.modes.flatMap((m) => [m.best, m.bestHard])).filter(Boolean).length && sc.some((s) => s.done));
  check(`${side}: looking changes nothing in the save`, JSON.stringify(app.S) === before); close();
}
{ // someone new
  const { mods: [{ default: app }, St, M, Med, D], close } = await load(["src/core/app.js", "src/core/state.js", "src/learn/memory/index.js", "src/learn/memory/medals.js", "src/learn/progress/data.js"], { storage: {}, globals: page0 });
  await app.setSide("es", { to: "" }); await app.begin({ level: 1 }); await app.content.load("es"); check("someone new: no line yet, no medals, nothing wrong", D.growth() === null && !D.weak().length && Med.setsOf("wb:a1:1")[0].learned === false && D.skills().every((s) => s.recent === null)); close();
}

/* ---------- the pages ---------- */
const cut = (page, box) => page.evaluate((box) => { const bad = [], W = innerWidth; for (const e of document.querySelectorAll(`${box} *`)) { if (!e.checkVisibility() || e.closest("svg")) continue; const r = e.getBoundingClientRect(); if (r.width && (r.left < -1 || r.right > W + 1) && !e.closest(".mm-plank")) bad.push("off " + e.tagName + "." + e.className); if (e.matches("button, summary") && r.height < 43.5) bad.push("small " + e.innerText.slice(0, 20) + " " + r.height); if (e.childNodes.length && [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && parseFloat(getComputedStyle(e).fontSize) < 15) bad.push("tiny " + e.innerText.slice(0, 20)); if (e.scrollWidth > e.clientWidth + 2 && e.clientWidth && /^(B|P|H2|SMALL)$/.test(e.tagName) && !e.closest(".mm-plank")) bad.push("wide " + e.innerText.slice(0, 30)); } return [...new Set(bad)].slice(0, 6); }, box);
for (const [side, width, height] of [["en", 390, 844], ["geo", 360, 740], ["es", 1280, 800]]) {
  const { page, done } = await browser({ width, height, storage: saves[side] }), until = (f, ...a) => page.waitForFunction(f, { timeout: 15000 }, ...a).then(() => true, () => false), shot = async (n) => { if (SHOTS) { await wait(500); await page.screenshot({ path: `${SHOTS}/progress-${side}-${n}.png` }); } };
  await page.waitForFunction(() => globalThis.app && document.body.classList.contains("ready"), { timeout: 20000 });
  await page.evaluate(() => app.go("me")); await until(() => document.querySelector("#to-progress")); await page.evaluate(() => document.querySelector("#to-progress").click()); check(`${side}: Me leads to the progress page`, await until(() => document.querySelector(".pg-plot") && document.querySelector("#pg-museum"))); await shot("page");
  await page.evaluate(() => document.querySelectorAll(".pg-fam").forEach((d) => { d.open = true; })); await wait(200); const a = await cut(page, ".pg"); check(`${side}: nothing cut, small or tiny at ${width}`, !a.length, a);
  await page.focus(".pg-plot"); const now = await page.$eval(".pg-now", (e) => e.innerText); for (let i = 0; i < 6; i++) await page.keyboard.press("PageUp"); const then = await page.$eval(".pg-now", (e) => e.innerText); check(`${side}: the line can be read day by day with the keys`, now !== then && / by /.test(then) && parseInt(then) < parseInt(now), [now, then]);
  await page.evaluate(() => app.go("learn", app.side === "es" ? { shelf: "a1" } : {})); check(`${side}: medals on the cards of Learn`, await until(() => document.querySelectorAll(".mm-chip").length > 0)); await shot("learn"); const b = await cut(page, ".ln-main"); check(`${side}: the cards hold them`, !b.length, b);
  await page.evaluate(() => document.querySelector(".mm-chip").closest("button").click()); check(`${side}: and the sheet says when the next check is`, await until(() => /Next check|check today|sets learned/.test(document.querySelector(".mm-line")?.innerText || ""))); await page.keyboard.press("Escape"); await wait(400);
  await page.evaluate(() => app.go("trophies")); await until(() => document.querySelector(".mm-room")); await page.evaluate(() => document.querySelectorAll(".mm-case").forEach((d) => { d.open = true; })); await wait(200);
  const n = await page.evaluate(() => [document.querySelectorAll(".mm-stand").length, app.memory.decks().length, document.querySelectorAll(".mm-levels > div").length]); check(`${side}: every set stands on a shelf, and the four medals above`, n[0] === n[1] && n[2] === 4, n); const d = await cut(page, ".mm-room"); check(`${side}: the shelves fit`, !d.length, d); await shot("room");
  await page.evaluate(() => [...document.querySelectorAll(".mm-time button")].find((x) => x.innerText.trim() === "15 min").click()); check(`${side}: the minutes a day are kept`, await page.evaluate(() => app.S.mem.sides[app.side].budget === 15));
  await page.evaluate(() => document.querySelector(".mm-stand").click()); check(`${side}: a medal opens its set`, await until(() => /board|geo/.test(app.route?.name || document.body.dataset.screen)));
  check(`${side}: no errors`, !page.errors.length, page.errors.slice(0, 3)); await done();
}
finish();
