/* The day of the switch, played through on this machine (SWITCH.md): one phone goes v90 -> remake -> v90 -> remake with its real save, its own
   caches and workers, and the preview beside it comes to its end. The release is built into a folder of its own; nothing here is published. */
import { browser, check, finish, dayNow } from "./lib.mjs";
import { oldSave } from "./old-save.mjs";
import { release } from "../switch.mjs"; import { NEXT } from "../build.mjs";
import { readFile, rm, readdir } from "node:fs/promises"; import path from "node:path";
const T = dayNow(), OUT = path.join(NEXT, "test/.tmp/site-" + process.pid), OLD = path.dirname(NEXT), sleep = (n) => new Promise((r) => setTimeout(r, n));
const made = await release(OUT), files = await readdir(OUT); check("the release has the game, the old game's files and the end of the preview", ["index.html", "sw.js", "manifest.json", "dist", "models", "draco", "fonts", "art", "app.js", "voice", "flags", "world", "next"].every((f) => files.includes(f)) && made.old > 1000, files);
{ const html = await readFile(path.join(OUT, "index.html"), "utf8"), m = JSON.parse(await readFile(path.join(OUT, "manifest.json"), "utf8")), was = JSON.parse(await readFile(path.join(OLD, "manifest.json"), "utf8"));
  check("the page is open to search engines and has no path of the preview", !/noindex|\.\.\/|pocoapoco\.next/.test(html), html.match(/noindex|\.\.\/\S+|pocoapoco\.next\S*/)?.[0]);
  check("an icon on a home screen stays the same app", m.start_url === was.start_url && m.scope === was.scope && !("id" in m) && !("id" in was)); }
const { page, url, server, browser: b, done } = await browser({ keep: true, intercept: false }), home = new URL("../", url).href;
const wait = (f, ms = 20000, ...a) => page.waitForFunction(f, { timeout: ms, polling: 120 }, ...a).then(() => true, () => false);
const go = async (u) => { for (let i = 0; i < 3; i++) try { return await page.goto(u, { waitUntil: "load" }); } catch (e) { await sleep(600); } }; // a page may reload itself in the middle
const is = { old: () => !!document.querySelector('script[src^="app.js"]') && document.body.innerText.length > 80, now: () => !!window.app?.VERSION && document.body.classList.contains("ready") };
const save = () => page.evaluate(() => JSON.parse(localStorage.getItem("pocoapoco.v1"))), names = () => page.evaluate(async () => (await caches.keys()).sort()), shot = (n) => process.env.SHOTS && page.screenshot({ path: `${process.env.SHOTS}/${n}.png` });

// Before: v90 with its worker and her progress, and the preview played beside it
const S = oldSave(T); await go(home + "manifest.json"); await page.evaluate((s) => { localStorage.setItem("pocoapoco.v1", JSON.stringify(s)); localStorage.setItem("pocoapoco.side", "en"); localStorage.setItem("pocoapoco.me", "girl"); }, S);
await go(home); check("v90 runs", await wait(is.old)); check("v90's worker is in charge", await wait(() => !!navigator.serviceWorker.controller));
await go(url + "?sw"); check("the preview runs beside it", await wait(is.now)); await wait(() => navigator.serviceWorker.controller?.scriptURL.endsWith("/next/sw.js")); await page.evaluate(() => { document.dispatchEvent(new Event("click")); localStorage.setItem("pocoapoco.next.played", "1"); app.S.settings.name = "Only in the preview"; app.save(); app.flush(); });
check("both have their caches", await wait(async () => { const k = await caches.keys(); return k.some((x) => x.startsWith("pocoapoco-v")) && k.some((x) => x.startsWith("poco-next-")); }), await names()); const before = await save();

// The release. The first launch shows v90 from its cache, the new worker comes, and the page changes over by itself
server.site = OUT; await go(home + "?sw"); check("the remake arrives by itself", await wait(is.now, 60000)); await sleep(1500); await wait(is.now);
let N = await page.evaluate(() => ({ preview: app.PREVIEW, carrots: app.S.eco.carrots, words: Object.keys(app.S.items).length, days: Object.keys(app.S.days).length, streak: app.streak(), name: app.S.settings.name, side: app.side, me: app.me })); await shot("switched");
check("it is the finished game on the real save", N.preview === false && N.name === before.settings.name && N.carrots >= before.eco.carrots - 60 && N.words === Object.keys(before.items).length && N.days >= Object.keys(before.days).length && N.side === "en", N);
check("v90's last save is kept as it was", await page.evaluate((was) => JSON.parse(localStorage.getItem("pocoapoco.others")).some((x) => x.why === "before-next" && JSON.parse(x.json).eco.carrots === was), before.eco.carrots));
check("it has its own caches, and v90's stay for now", await wait(async () => { const k = await caches.keys(); return k.some((x) => /^poco-game-/.test(x)) && k.some((x) => x.startsWith("pocoapoco-v")); }), await names());
await page.evaluate(async () => { document.dispatchEvent(new Event("click")); await app.needEco(); app.S.items["v1-60"] = { box: 1, due: app.today(), seen: 1, right: 1, wrong: 0, last: app.today() }; app.pay("wb:c1:9", "first", 1); app.flush(); }); const played = await save();

// The preview's end
await go(url); check("the preview says that it is over", await wait(() => document.querySelector("#over") && !document.querySelector("#over").hidden, 60000)); await shot("preview-over");
await wait(async () => (await navigator.serviceWorker.getRegistrations()).length === 1); check("its worker is gone, the game's stays", await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).map((r) => new URL(r.scope).pathname).join() === "/")); check("and its files", await wait(async () => !(await caches.keys()).some((k) => k.startsWith("poco-next-"))), await names());
await page.click("#go"); check("it leads to the game", await wait(() => location.pathname === "/" && document.body.classList.contains("ready"))); check("and its copy is gone, the real progress isn't", await page.evaluate(() => !Object.keys(localStorage).some((k) => k.startsWith("pocoapoco.next."))) && (await save()).eco.carrots === played.eco.carrots);
await go(url); check("the next time it goes straight to the game", await wait(() => location.pathname === "/"));

// Offline, from the second visit on
await go(home + "?sw"); await wait(is.now); await sleep(9500); const files2 = server.site; server.site = path.join(OUT, "nowhere"); await go(home + "?sw"); check("it opens without a connection", await wait(is.now)); server.site = files2;

// Back to v90, with a higher number so that its worker is new
server.site = OLD; server.files["/sw.js"] = (await readFile(path.join(OLD, "sw.js"), "utf8")).replace(/pocoapoco-v\d+/, "pocoapoco-v92"); await go(home + "?sw"); await wait(async () => { const k = await caches.keys(); return k.includes("pocoapoco-v92") && !k.some((x) => x.startsWith("poco-game-")); }, 60000); await go(home); // the page that was open goes on; the next start is v90
check("rolled back: v90 runs again", await wait(is.old, 60000)); const back = await save(); check("with everything done in the remake", back.items["v1-60"] && back.eco.carrots >= played.eco.carrots - 60 && Object.keys(back.items).length === Object.keys(played.items).length, [back.eco.carrots, played.eco.carrots]); await shot("rolled-back");
await page.evaluate(() => { const S = JSON.parse(localStorage.getItem("pocoapoco.v1")); return S.next?.v; }).then((v) => check("v90 leaves the remake's own part in the save", v === 1, v));
// v90 is played for a while: its save, as it writes it
await go(home + "manifest.json"); await page.evaluate(() => { const S = JSON.parse(localStorage.getItem("pocoapoco.v1")); S.items["v1-61"] = { ...S.items["v1-60"] }; S.eco.carrots += 40; S.eco.total += 40; S.savedAt = Date.now(); localStorage.setItem("pocoapoco.v1", JSON.stringify(S)); });

// And forward again
delete server.files["/sw.js"]; server.site = OUT; await go(home + "?sw"); check("the remake comes back", await wait(is.now, 60000)); await sleep(1500); await wait(is.now); const last = await page.evaluate(() => ({ items: ["v1-60", "v1-61"].every((k) => app.S.items[k]), carrots: app.S.eco.carrots, others: JSON.parse(localStorage.getItem("pocoapoco.others")).filter((x) => x.why === "before-next").length }));
check("with what was done in both", last.items && last.carrots >= back.eco.carrots - 20 && last.others === 1, [last, back.eco.carrots]);
// A month later v90's files go
await page.evaluate(async () => { const c = await caches.open("poco-game-media"); await c.put(new URL("./__since", location.origin + "/").href, new Response(String(Math.round(performance.timeOrigin + performance.now()) - 31 * 86400000))); (await navigator.serviceWorker.ready).active.postMessage("check"); });
check("a month later the old game's cache is cleared", await wait(async () => !(await caches.keys()).some((k) => k.startsWith("pocoapoco-v"))), await names());
check("nothing went wrong on the pages", !page.errors.filter((e) => !/404|ERR_|Failed to (load|fetch)|NOTFOUND|WebSocket/.test(e)).length, page.errors.filter((e) => !/404|ERR_|Failed to (load|fetch)|NOTFOUND|WebSocket/.test(e)).slice(0, 3));
await done(); await rm(OUT, { recursive: true, force: true }); finish(); void b;
