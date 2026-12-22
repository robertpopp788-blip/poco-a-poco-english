/* next/sw.js in real Chrome: it plays offline, survives the old worker's clean-up, and leaves the old game's cache and worker alone. */
import { browser, check, finish } from "./lib.mjs";
import { oldSave } from "./old-save.mjs";
import { readFile, writeFile } from "node:fs/promises"; import path from "node:path"; import { NEXT } from "../build.mjs";
const T = new Date().toISOString().slice(0, 10), { page, url, browser: b, done } = await browser({ keep: true, intercept: false }); // interception would hide the worker's own requests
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
