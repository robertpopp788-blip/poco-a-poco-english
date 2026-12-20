// Villagers in Chrome: a villager on English Island answers a tap with a bubble and its card (in the life ctx.card dialog),
// takes a gift from the bag, remembers it on the Villagers page, and the card also works alone in its own sheet.
// Run from the repo root after `bash world/src/build.sh js`:
//   LIFE_DEPS=<folder with node_modules/puppeteer-core> node world/src/life/test_npc.mjs
// Screenshots: .private/life/npc/ (or LIFE_SHOTS).
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { strict as assert } from "node:assert";
import { createRequire } from "node:module";

const require = createRequire(process.env.LIFE_DEPS ? process.env.LIFE_DEPS.replace(/\/?$/, "/") : import.meta.url);
const puppeteer = require("puppeteer-core");
const out = process.env.LIFE_SHOTS || ".private/life/npc";
const mime = { html: "text/html", js: "text/javascript", css: "text/css", wasm: "application/wasm", png: "image/png", jpg: "image/jpeg", glb: "model/gltf-binary", json: "application/json" };
const server = createServer(async (req, res) => {
  const path = new URL(req.url, "http://localhost").pathname;
  try {
    const file = await readFile(path === "/" ? "index.html" : "." + decodeURIComponent(path));
    res.setHeader("Content-Type", path === "/" ? mime.html : mime[path.split(".").pop()] || "application/octet-stream");
    res.end(file);
  } catch { res.writeHead(404).end(); }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const step = (s) => console.log("  ok  " + s);
let browser;
try {
  await mkdir(out, { recursive: true });
  browser = await puppeteer.launch({
    executablePath: process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe",
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist"]
  });
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => { console.error(e); errors.push(String(e)); });
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) { console.error(m.text()); errors.push(m.text()); } });
  page.setDefaultTimeout(75000);
  await page.evaluateOnNewDocument(() => {
    try { localStorage.clear(); localStorage.setItem("pocoapoco.test", "1"); } catch { return; } // frames without storage
    navigator.serviceWorker.register = () => Promise.reject(new Error("Test"));
    window.__THREE_DEVTOOLS__ = new EventTarget();
    __THREE_DEVTOOLS__.addEventListener("observe", ({ detail }) => {
      if (!detail.isWebGLRenderer) return;
      window.renderer = detail;
      const render = detail.render;
      detail.render = (scene, camera) => { window.scene = scene; window.camera = camera; detail.shadowMap.enabled = false; render.call(detail, scene, camera); };
    });
  });
  await page.setViewport({ width: 390, height: 760, isMobile: true, hasTouch: true });
  const wait = (fn, ...args) => page.waitForFunction(fn, { polling: 100 }, ...args);
  const click = (sel) => page.$eval(sel, (b) => { if (b.disabled) throw Error("disabled: " + b.textContent); b.click(); });
  const shot = (id) => page.screenshot({ path: `${out}/${id}.png` });

  await page.goto("http://127.0.0.1:" + server.address().port, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".side");
  await click('.side[data-v="en"]');
  if (await page.$("#nm")) await click('[data-act="start"][data-l="1"]');
  await page.evaluate(() => { POCO_APP.S.settings.name = "Ana"; Object.assign(POCO_APP.ECO().inv, { marigold: 3, dish_flan: 1 }); POCO_APP.save(); });
  assert.ok(await page.evaluate(() => window.POCO_LIFE_NPC && POCO_LIFE_NPC.villagers().length >= 10), "the shop keepers are registered");
  step("POCO_LIFE_NPC loaded, ten shop keepers registered");

  // English Island, a villager on the plaza, tapped the way a folk module does it (chat() in world/src/life/npc.js).
  await page.evaluate(() => POCO_APP.island());
  await wait(() => window.__isl?.life && document.querySelector(".isl-cv") && window.scene && !__isl.sailing);
  await page.evaluate(async () => {
    const ctx = __isl.life, asset = await ctx.load("characters.glb");
    const at = ctx.spots("plaza")[0] || ctx.spots("path")[0];
    window.__rosa = ctx.npc(asset.scene.getObjectByName("pet_bunny").clone(), { name: "Rosa", at, onTap: (who) => {
      const r = POCO_LIFE_NPC.talk("rosa", { timeOfDay: "morning" });
      who.say(r.text, 3500); ctx.card(r.card);
    } });
    const r = POCO_LIFE_NPC.talk("rosa", { timeOfDay: "morning" });
    __rosa.say(r.text, 3500); ctx.card(r.card);
  });
  await wait(() => document.querySelector("dialog.life-card[open] .npc-card"));
  const first = await page.$eval("dialog.life-card .npc-said", (p) => p.textContent);
  assert.match(first, /I'm Rosa\. Nice to meet you\. · .*Soy Rosa\. Mucho gusto\./, "the shy florist introduces herself, in both languages");
  assert.ok(await page.evaluate(() => [...document.querySelectorAll("#islBub.on")].some((b) => /Rosa/.test(b.textContent))), "and says it in the text bar");
  await new Promise((r) => setTimeout(r, 500));
  await shot("1-card");
  step("tap: a bubble over the villager and her card: " + first.slice(0, 60));

  await click('dialog.life-card [data-npc-act="gifts"]');
  assert.ok(await page.$('dialog.life-card [data-npc-act="give"][data-item="marigold"]'), "the bag's marigolds can be given");
  await shot("2-gifts");
  await click('dialog.life-card [data-npc-act="give"][data-item="marigold"]');
  await wait(() => /favorite thing/.test(document.querySelector("dialog.life-card .npc-said")?.textContent || ""));
  assert.equal(await page.evaluate(() => POCO_APP.ECO().inv.marigold), 2);
  assert.equal(await page.evaluate(() => POCO_LIFE_NPC.hearts("rosa")), 1);
  assert.equal(await page.$$eval("dialog.life-card .npc-heart.on", (h) => h.length), 1, "one heart on the card");
  assert.ok(await page.$eval('dialog.life-card [data-npc-act="gifts"]', (b) => b.disabled), "one gift a day");
  step("a gift from the bag: she loves marigolds, one heart, one gift a day");

  const before = await page.$eval("dialog.life-card .npc-said", (p) => p.textContent);
  await click('dialog.life-card [data-npc-act="talk"]');
  const again = await page.$eval("dialog.life-card .npc-said", (p) => p.textContent);
  assert.notEqual(again, before, "talking again says something new");
  step("talk again: " + again.slice(0, 60));

  await click('dialog.life-card [data-npc-act="villagers"]');
  await wait(() => document.querySelector(".lf-villagers") && !document.querySelector("dialog.life-card[open]"));
  await click('.lf-villagers [data-do="villager"][data-id="rosa"]');
  await wait(() => document.querySelector("dialog.lf-sheet[open]"));
  const row = await page.$eval("dialog.lf-sheet", (r) => r.textContent);
  assert.match(row, /Rosa[\s\S]*Florist[\s\S]*Spanish village[\s\S]*April 23[\s\S]*Marigold/);
  await shot("3-villagers");
  await page.evaluate(() => document.querySelector('dialog.lf-sheet [data-do="close"]').click());
  await wait(() => !document.querySelector("dialog.lf-sheet"));
  step("Villagers page: Rosa, her island, birthday and the gift she loved");

  // Alone, without the 3D card: its own sheet, and a letter at six hearts.
  await page.evaluate(() => { POCO_LIFE_NPC.thank("hazel", 20); POCO_LIFE_NPC.thank("hazel", 20); POCO_LIFE_NPC.thank("hazel", 20); POCO_LIFE_NPC.open("hazel"); });
  await wait(() => document.querySelector(".npc-sheet:not([hidden]) .npc-card"));
  assert.equal(await page.evaluate(() => POCO_LIFE_NPC.hearts("hazel")), 6);
  assert.equal(await page.evaluate(() => POCO_LIFE_NPC.mail().length), 1, "a letter from Hazel");
  await shot("4-sheet");
  await click('.npc-sheet [data-npc-act="villagers"]');
  await wait(() => /Letters/.test(document.querySelector(".lf-villagers")?.textContent || "") && document.querySelector(".npc-sheet").hidden);
  assert.ok(await page.$('[data-id="hazel"] .npc-frame'), "Hazel's photo is framed at four hearts");
  await shot("5-villagers-letters"); // (a viewport change to desktop would reload the page and clear the test's storage)
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  step("works alone in its own sheet; a letter and a framed photo on the Villagers page");
  assert.deepEqual(errors, []);
  console.log("NPC OK");
} catch (e) {
  console.error("FAILED:", e);
  process.exitCode = 1;
} finally {
  await browser?.close();
  server.close();
}
