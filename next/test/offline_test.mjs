/* next/sw.js in real Chrome: it plays offline, survives the old worker's clean-up, and leaves the old game's cache and worker alone. */
import { browser, check, finish, dayNow } from "./lib.mjs";
import { oldSave } from "./old-save.mjs";
import { readFile, writeFile } from "node:fs/promises"; import path from "node:path"; import { NEXT } from "../build.mjs";
const T = dayNow(), { page, url, server, browser: b, done } = await browser({ keep: true, intercept: false }); // interception would hide the worker's own requests
const root = new URL("../", url).href, wait = (f, ...a) => page.waitForFunction(f, { timeout: 15000, polling: 100 }, ...a).then(() => true, () => false);
await page.goto(root + "manifest.json"); await page.evaluate((s) => { localStorage.setItem("pocoapoco.v1", JSON.stringify(s)); localStorage.setItem("pocoapoco.side", "en"); }, oldSave(T));
// The old game's worker first, as on a phone that already has it
await page.evaluate(async () => { await caches.open("pocoapoco-v89"); });
await page.goto(url + "?sw", { waitUntil: "load" }); check("our worker takes the page", await wait(() => navigator.serviceWorker.controller?.scriptURL.endsWith("/next/sw.js")));
const scopes = await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).map((r) => new URL(r.scope).pathname)); check("for /next/ only", scopes.join() === "/next/", scopes);
check("the first screen is saved", await wait(async () => { const k = (await caches.keys()).find((x) => /^poco-next-\w{10}$/.test(x)); return k && (await (await caches.open(k)).keys()).length > 5; }));
check("other caches are left alone", await page.evaluate(() => caches.has("pocoapoco-v89")));
await page.evaluate(async () => { (await navigator.serviceWorker.ready).active.postMessage("warm"); });
check("then the rest of the code", await wait(async () => { const k = (await caches.keys()).find((x) => /^poco-next-\w{10}$/.test(x)); const c = await caches.open(k), all = (await (await fetch("sw.js")).text()).match(/"dist\/[^"]+"/g).map((x) => x.slice(1, -1)); return all.length > 50 && (await Promise.all(all.map((f) => c.match(new URL(f, document.baseURI).href)))).every(Boolean); }));
check("the fonts too, for the first picture", await page.evaluate(async () => !!(await caches.match(new URL("fonts/display.woff2", document.baseURI).href))));
check("the island's model and its unpacker are kept", await wait(async () => { const c = await caches.open("poco-next-media"), has = (f) => c.match(new URL(f, document.baseURI).href); return !!(await has("draco/draco_decoder.wasm")) && !!(await has("models/en.glb")); }));
await page.evaluate((u) => fetch(u).then((r) => r.blob()), root + "art/a1/apple.jpg");
const lines = [await page.createCDPSession()]; for (const t of b.targets().filter((x) => x.type() === "service_worker")) lines.push(await t.createCDPSession());
const offline = async (on) => { for (const s of lines) await s.send("Network.emulateNetworkConditions", { offline: on, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }).catch(() => {}); }; for (const s of lines) await s.send("Network.enable").catch(() => {});
await offline(true); await page.goto(url + "?sw", { waitUntil: "load" });
check("it opens offline", await wait(() => document.body.dataset.screen === "home" && !!document.querySelector("#next-step"))); check("with its drawings", await page.evaluate((u) => fetch(u).then((r) => r.ok, () => false), root + "art/a1/apple.jpg"));
await page.evaluate(() => app.go("lesson", { skill: "grammar", mode: "normal" })); check("and a lesson starts", await wait(() => !!document.querySelector("body.full .screen")));
await offline(false);
// The answers of the daily review: one file, no version. The newest at every start, the last copy offline
{ const fix = (w) => { server.files["/fixes.js"] = `window.POCO_FIXES = ${w};`; }, start = async () => { await page.goto(url + "?sw", { waitUntil: "load" }); await wait(() => !!window.app); await page.evaluate(() => app.content.load("en")); }, has = (w) => wait((w) => app.content.fixes.words["v1-0"]?.en.includes(w), w);
  fix('{ words: { "v1-0": { en: ["first try"], es: [] } } }'); await start(); check("an approved answer is there at the next start", await has("first try"));
  fix('{ words: { "v1-0": { en: ["second try"], es: [] } } }'); await start(); check("a newer list too, without a new version", await has("second try"));
  await offline(true); await start(); check("offline: the last one", await has("second try")); await offline(false);
  fix('{ words: { "v1-0": "?", "v1-1": { en: ["kept", 5, null] }, "v1-2": null }, sentences: [], synonyms: [["a", "b"], "x", [1]] }'); await start(); check("a damaged list: what can be used is, and nothing breaks", await wait(() => JSON.stringify(app.content.fixes) === '{"words":{"v1-0":{"en":[],"es":[]},"v1-1":{"en":["kept"],"es":[]},"v1-2":{"en":[],"es":[]}},"sentences":{},"synonyms":[["a","b"]]}'), await page.evaluate(() => app.content.fixes));
  fix("oops ("); await start(); check("a broken file: the game goes on without", await wait(() => Object.keys(app.content.fixes.words).length === 0 && document.body.classList.contains("ready"))); delete server.files["/fixes.js"]; }
// A drawing at the root that was corrected: thrown away with the next build, the others stay
{ const pics = ["art/a1/apple.jpg", "art/a1/bread.jpg"].map((f) => root + f); await page.evaluate((l) => Promise.all(l.map((u) => fetch(u).then((r) => r.blob()))), pics); const kept = () => page.evaluate(async (l) => { const c = await caches.open("poco-next-media"); return Promise.all(l.map(async (u) => !!(await c.match(u)))); }, pics);
  check("(both are kept)", (await kept()).join() === "true,true", await kept()); await wait(async () => !!(await (await caches.open("poco-next-media")).match(new URL("./__media.json", document.baseURI).href)));
  await page.evaluate(async () => { const c = await caches.open("poco-next-media"), k = new URL("./__media.json", document.baseURI).href, l = await (await c.match(k)).json(); l.version = "before"; l.files["art/a1/apple.jpg"] = "older"; await c.put(k, new Response(JSON.stringify(l))); (await navigator.serviceWorker.ready).active.postMessage("check"); });
  check("a corrected drawing reaches a returning player", await wait(async (u) => !(await (await caches.open("poco-next-media")).match(u)), pics[0]) && (await kept())[1] === true, await kept()); }
// What the old worker does when it updates
await page.evaluate(async () => { for (const k of await caches.keys()) await caches.delete(k); }); await page.goto(url + "?sw", { waitUntil: "load" });
check("it repairs itself after a clean-up", await wait(async () => { const k = (await caches.keys()).find((x) => /^poco-next-\w{10}$/.test(x)); return k && (await (await caches.open(k)).keys()).length > 5; }));
// A new version
const f = path.join(NEXT, "sw.js"), was = await readFile(f, "utf8");
try {
  await writeFile(f, was.replace(/"version":"\w+"/, '"version":"0123456789"')); await page.evaluate(() => app.emit("wake"));
  check("a new version comes in on return", await wait(() => caches.has("poco-next-0123456789"))); check("the last one's code stays for open pages", await page.evaluate(async () => (await caches.keys()).filter((k) => /^poco-next-\w{10}$/.test(k)).length === 2));
} finally { await writeFile(f, was); }
await done(); finish();
