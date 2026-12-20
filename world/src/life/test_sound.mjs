// Island music in Chrome: the whole app on the English island, then my island.
// Before any tap there is no audio permission: nothing may error, no AudioContext may start (no browser warning).
// After a real click: the band plays, the radio switches, Settings has the music slider, a hidden app goes quiet.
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
    // count every AudioContext made, and every note the band plays
    const AC = window.AudioContext; window.__acMade = 0; window.__notes = 0;
    window.AudioContext = class extends AC { constructor(...a) { super(...a); window.__acMade++; } };
    const start = OscillatorNode.prototype.start; OscillatorNode.prototype.start = function (...a) { window.__notes++; return start.apply(this, a); };
  }, seed);
  await page.setViewport({ width: 390, height: 760 });
  await page.goto(base, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => window.POCO_APP && window.POCO_LIFE_SOUND);

  console.log("No audio permission yet");
  ok(await page.evaluate(() => POCO_LIFE_SOUND.play("pop") === false && POCO_LIFE_SOUND.note("C4") === false), "play() and note() are quiet no-ops");
  await page.evaluate(() => POCO_APP.island());
  await page.waitForFunction(() => window.__isl && window.__isl.life, { timeout: 120000 });
  await wait(1500);
  ok(await page.evaluate(() => POCO_LIFE_SOUND.island === "en" && POCO_LIFE_SOUND.music.now().id === "cozy"), "the island screen picks its band (Cozy)");
  ok(await page.evaluate(() => window.__acMade === 0 && window.__notes === 0), "no AudioContext and no notes before a tap");
  ok(!warnings.length, "no autoplay warning" + (warnings.length ? ": " + warnings[0] : ""));
  ok(!errors.length, "no errors" + (errors.length ? ": " + errors.slice(0, 3).join(" | ") : ""));
  await page.screenshot({ path: out + "/island-en.png" });

  console.log("After a tap");
  const box = await page.evaluate(() => { const r = document.querySelector("#isl").getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 3]; });
  await page.mouse.click(box[0], box[1]);
  await wait(2500);
  ok(await page.evaluate(() => POCO_LIFE_SOUND.ready() && window.__acMade === 1 && window.__notes > 10), "one AudioContext, and the band plays");
  ok(await page.evaluate(() => POCO_LIFE_SOUND.music.next().id === "fiesta" && POCO_LIFE_SOUND.music.auto().id === "cozy"), "the radio: next station, then back to the island's own");
  ok(!errors.length, "no errors" + (errors.length ? ": " + errors.slice(0, 3).join(" | ") : ""));

  console.log("Away and back");
  await page.evaluate(() => POCO_APP.home());
  await wait(300);
  await page.evaluate(() => { const b = document.querySelector('[data-nav="settings"], [data-act="go"][data-v="settings"]'); if (b) b.click(); });
  await wait(500);
  ok(await page.evaluate(() => POCO_LIFE_SOUND.island === null && POCO_LIFE_SOUND.music.now() === null), "leaving the island stops the band");
  ok(await page.evaluate(() => document.querySelectorAll("#lifeSound input[type=range]").length === 1), "Settings, Sound and voice: one Music slider");
  await page.evaluate(() => document.querySelector("#lifeSound").scrollIntoView({ block: "center" }));
  await page.screenshot({ path: out + "/settings.png" });
  await page.evaluate(() => { const r = document.querySelector("#lifeSound input"); r.value = "30"; r.dispatchEvent(new Event("input")); });
  ok(await page.evaluate(() => POCO_APP.S.life.sound.music === 0.3), "the slider is saved in S.life.sound.music");
  await page.evaluate(() => POCO_APP.island({ home: true }));
  await page.waitForFunction(() => window.__isl && window.__isl.life && __isl.life.island === "home", { timeout: 120000 });
  await wait(800);
  ok(await page.evaluate(() => !!POCO_LIFE_SOUND.music.now()), "my island: the band again");
  await page.evaluate(() => Object.defineProperty(document, "hidden", { configurable: true, get: () => true }) && document.dispatchEvent(new Event("visibilitychange")));
  await wait(600);
  ok(await page.evaluate(() => POCO_LIFE_SOUND.muted() && !POCO_LIFE_SOUND.ready()), "app hidden: muted and suspended");
  ok(!errors.length, "no errors at all" + (errors.length ? ": " + errors.slice(0, 3).join(" | ") : ""));
} finally {
  await browser.close();
  server.close();
}
console.log(fails ? `\n${fails} failed` : "\nMUSIC OK");
process.exit(fails ? 1 : 0);
