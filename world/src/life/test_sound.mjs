// Island sounds in Chrome: the whole app on the English island, then the Spanish one.
// Before any tap there is no audio permission: nothing may error, and no AudioContext may start (no browser warning).
// After a real click: every named sound plays, the band and the bed run, footsteps follow the player, Settings has the sliders.
// Run from the repo root: node world/src/life/test_sound.mjs   (Chrome at CHROME or the usual place; screenshots in .private/life/sound/)
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const puppeteer = (() => { for (const p of ["puppeteer-core", path.resolve("dev/node_modules/puppeteer-core")]) { try { return require(p); } catch { /* next */ } } throw new Error("puppeteer-core not found"); })();
const out = ".private/life/sound";
await mkdir(out, { recursive: true });
const types = { html: "text/html", js: "text/javascript", mjs: "text/javascript", css: "text/css", wasm: "application/wasm", png: "image/png", jpg: "image/jpeg", glb: "model/gltf-binary", json: "application/json", webp: "image/webp", svg: "image/svg+xml", mp3: "audio/mpeg" };
const server = createServer(async (req, res) => {
  let url = decodeURIComponent(req.url.split("?")[0]); if (url === "/") url = "/index.html";
  if (url.includes("..") || url.startsWith("/.private") || url.startsWith("/.git")) return res.writeHead(404).end();
  try {
    const file = await readFile("." + url);
    res.setHeader("Content-Type", types[url.split(".").pop()] || "application/octet-stream");
    res.end(file);
  } catch { res.writeHead(404).end(); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = "http://127.0.0.1:" + server.address().port + "/";

let fails = 0;
const ok = (c, m) => { console.log((c ? "  ok   " : "  FAIL ") + m); if (!c) fails++; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const sk = { ptr: 0, load: 3, good: 0, hist: [] };
const seed = { v: 1, started: "2026-01-01", level: 1, settings: { name: "", es: true, sound: true, every: 3, times: ["09:00"] },
  skills: { vocab: { ...sk }, grammar: { ...sk }, reading: { ...sk }, speaking: { ...sk } }, items: {}, days: {}, sorted: {}, para: {}, eco: { carrots: 0, total: 0 } };

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe",
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist", "--autoplay-policy=user-gesture-required"]
});
try {
  const page = await browser.newPage();
  const errors = [], warnings = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { const t = m.text(); if (m.type() === "error" && !/Failed to load resource|favicon|fonts\.g/.test(t)) errors.push(t); if (/AudioContext|autoplay/i.test(t)) warnings.push(t); });
  page.setDefaultTimeout(90000);
  await page.evaluateOnNewDocument((s) => {
    localStorage.setItem("pocoapoco.side", "en"); localStorage.setItem("pocoapoco.v1", JSON.stringify(s));
    if (navigator.serviceWorker) navigator.serviceWorker.register = () => Promise.reject(new Error("no sw in the test"));
    // count every AudioContext made, and every footstep
    const AC = window.AudioContext; window.__acMade = 0;
    window.AudioContext = class extends AC { constructor(...a) { super(...a); window.__acMade++; } };
  }, seed);
  await page.setViewport({ width: 390, height: 760 });
  await page.goto(base, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => window.POCO_APP && window.POCO_LIFE_SOUND);

  console.log("No audio permission yet");
  ok(await page.evaluate(() => POCO_LIFE_SOUND.play("pop") === false && POCO_LIFE_SOUND.note("C4") === false && POCO_LIFE_SOUND.step("sand") === false), "play, note and step are quiet no-ops");
  await page.evaluate(() => POCO_APP.island());
  await page.waitForFunction(() => window.__isl && window.__isl.life, { timeout: 120000 });
  await wait(1500);
  ok(await page.evaluate(() => POCO_LIFE_SOUND.island === "en"), "the island screen set the English bed");
  ok(await page.evaluate(() => window.__acMade === 0), "no AudioContext made before a tap");
  ok(!warnings.length, "no autoplay warning" + (warnings.length ? ": " + warnings[0] : ""));
  ok(!errors.length, "no errors" + (errors.length ? ": " + errors.slice(0, 3).join(" | ") : ""));
  await page.screenshot({ path: out + "/island-en.png" });

  console.log("After a tap");
  const box = await page.evaluate(() => { const r = document.querySelector("#isl").getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 3]; });
  await page.mouse.click(box[0], box[1]);
  await page.waitForFunction(() => POCO_LIFE_SOUND.ready(), { timeout: 5000 }).catch(() => {});
  ok(await page.evaluate(() => POCO_LIFE_SOUND.ready() && window.__acMade === 1), "one AudioContext, running");
  const res = await page.evaluate(async () => {
    const L = POCO_LIFE_SOUND, failed = [];
    for (const n of L.names()) { if (!L.play(n, { vol: 0.01 })) failed.push(n); await new Promise((r) => setTimeout(r, 120)); }
    return { failed, n: L.names().length };
  });
  ok(!res.failed.length, `all ${res.n} named sounds play` + (res.failed.length ? ": not " + res.failed.join(", ") : ""));
  const lv = await page.evaluate(async () => { const L = POCO_LIFE_SOUND, out = []; for (const n of L.names()) out.push([n, await L._test.measure(n, 5)]); return out; });
  const off = lv.filter(([, m]) => !m || m.peak < 0.03 || m.peak > 0.95 || m.secs < 0.02);
  const pk = lv.map(([, m]) => m.peak).sort((a, b) => a - b);
  ok(!off.length, `rendered offline, every sound is audible and none clips (peaks ${pk[0]} to ${pk[pk.length - 1]})` + (off.length ? ": " + off.map(([n, m]) => n + " " + JSON.stringify(m)).join(", ") : ""));
  ok(await page.evaluate(() => { const m = POCO_LIFE_SOUND.music.now(); return m && m.id === "cozy"; }), "the island's band plays (Cozy)");
  const lvl = await page.evaluate(async () => { const L = POCO_LIFE_SOUND, xs = []; for (let i = 0; i < 20; i++) { await new Promise((r) => setTimeout(r, 150)); xs.push(L._test.level()); } return Math.max(...xs); });
  ok(lvl > 0.002, "the band and the bed come out of the speakers (level " + lvl.toFixed(4) + ")");
  await page.evaluate(() => POCO_LIFE_SOUND.mute(true));
  await wait(1200);
  const quiet = await page.evaluate(() => POCO_LIFE_SOUND._test.level());
  ok(quiet < 0.0005, "mute(true): silence (level " + quiet.toFixed(5) + ")");
  await page.evaluate(() => POCO_LIFE_SOUND.mute(false));
  const steps = await page.evaluate(async () => {
    const L = POCO_LIFE_SOUND, ctx = __isl.life; let n = 0; const surf = new Set(), step = L.step;
    L.step = (s) => { n++; surf.add(s); return step(s); };
    const to = (ctx.spots("plaza")[0] || ctx.spots("path")[0] || ctx.spots("shore")[0]);
    if (to) ctx.goTo(to);
    await new Promise((r) => setTimeout(r, 4000));
    L.step = step;
    return { n, surf: [...surf], to: !!to };
  });
  ok(steps.to && steps.n >= 3, `footsteps while walking: ${steps.n} (${steps.surf.join(", ")})`);
  await wait(500);
  ok(!errors.length, "no errors" + (errors.length ? ": " + errors.slice(0, 3).join(" | ") : ""));

  console.log("Away and back");
  await page.evaluate(() => POCO_APP.home());
  await wait(300);
  await page.evaluate(() => { const b = document.querySelector('[data-nav="settings"], [data-act="go"][data-v="settings"]'); if (b) b.click(); });
  await wait(500);
  ok(await page.evaluate(() => POCO_LIFE_SOUND.island === null && POCO_LIFE_SOUND.music.now() === null), "leaving the island stops the bed and the band");
  ok(await page.evaluate(() => document.querySelectorAll("#lifeSound input[type=range]").length === 3), "Settings, Sound and voice: three sliders");
  await page.evaluate(() => document.querySelector("#lifeSound").scrollIntoView());
  await page.screenshot({ path: out + "/settings.png" });
  await page.evaluate(() => { const r = document.querySelector('#lifeSound [data-ls="music"]'); r.value = "30"; r.dispatchEvent(new Event("input")); });
  ok(await page.evaluate(() => POCO_APP.S.life && POCO_APP.S.life.sound.music === 0.3), "the music slider is saved in S.life.sound");
  await page.evaluate(() => { localStorage.setItem("pocoapoco.side", "es"); });
  await page.evaluate(() => POCO_APP.island({ home: true }));
  await page.waitForFunction(() => window.__isl && window.__isl.life && __isl.life.island === "home", { timeout: 120000 });
  await wait(1000);
  ok(await page.evaluate(() => POCO_LIFE_SOUND.island === "home"), "my island: the home bed");
  await page.screenshot({ path: out + "/island-home.png" });
  await page.evaluate(() => Object.defineProperty(document, "hidden", { configurable: true, get: () => true }) && document.dispatchEvent(new Event("visibilitychange")));
  await wait(600);
  ok(await page.evaluate(() => POCO_LIFE_SOUND.play("pop") === false && POCO_LIFE_SOUND._test.ctx().state === "suspended"), "app hidden: silent and suspended");
  ok(!errors.length, "no errors at all" + (errors.length ? ": " + errors.slice(0, 3).join(" | ") : ""));
} finally {
  await browser.close();
  server.close();
}
console.log(fails ? `\n${fails} failed` : "\nSOUND OK");
process.exit(fails ? 1 : 0);
