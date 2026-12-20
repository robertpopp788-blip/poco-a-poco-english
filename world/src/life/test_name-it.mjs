// Name it in real Chrome, on the English and Spanish villages and the home island. Run from the repo root after
// `bash world/src/build.sh js`:  node world/src/life/test_name-it.mjs   (screenshots in .private/life/name-it/)
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { strict as assert } from "node:assert";
import puppeteer from "puppeteer-core";

const out = process.env.SHOTS || ".private/life/name-it";
await mkdir(out, { recursive: true });
const mime = { html: "text/html", js: "text/javascript", mjs: "text/javascript", css: "text/css", wasm: "application/wasm", png: "image/png", jpg: "image/jpeg", glb: "model/gltf-binary", json: "application/json" };
const server = createServer(async (req, res) => {
  const path = new URL(req.url, "http://localhost").pathname;
  const file = path === "/" ? "index.html" : "." + decodeURIComponent(path);
  try {
    const data = await readFile(file);
    res.setHeader("Content-Type", mime[file.split(".").pop()] || "application/octet-stream");
    res.end(data);
  } catch { res.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe",
  args: process.env.NATIVE ? [] : ["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist"]
});
const errors = [];
let page, passed = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); passed++; console.log("  ok   " + msg); };
const wait = (fn, ...args) => page.waitForFunction(fn, {}, ...args);
const shot = name => page.screenshot({ path: `${out}/${name}.png` });
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function open(side, home) {
  page = await browser.newPage();
  page.on("pageerror", e => { console.error(e); errors.push(String(e)); });
  page.on("console", m => { if (m.type() === "error" && !/Failed to load resource|favicon/.test(m.text())) { console.error(m.text()); errors.push(m.text()); } });
  page.setDefaultTimeout(90000);
  await page.evaluateOnNewDocument(side => {
    localStorage.setItem("pocoapoco.test", "1");
    localStorage.setItem("pocoapoco.side", side);
    // A started learner, as in carrot_test.js, so the app skips the first-run screens.
    const sk = { ptr: 0, load: 3, good: 0, hist: [] };
    if (!localStorage.getItem("pocoapoco.v1")) localStorage.setItem("pocoapoco.v1", JSON.stringify({ v: 1, started: "2026-01-01", level: 1,
      settings: { name: "Test", es: true, sound: false, every: 3, times: ["09:00"] },
      skills: { vocab: { ...sk }, grammar: { ...sk }, reading: { ...sk }, speaking: { ...sk } }, items: {}, days: {}, sorted: {}, para: {}, eco: { carrots: 0, total: 0 } }));
    const S = JSON.parse(localStorage.getItem("pocoapoco.v1"));
    if (side === "es" && !S.es) {
      S.es = { started: "2026-01-01", level: 1, skills: { vocab: { ...sk }, grammar: { ...sk }, reading: { ...sk }, speaking: { ...sk }, translate: { ...sk } }, items: {}, days: {}, sorted: {}, para: {} };
      localStorage.setItem("pocoapoco.v1", JSON.stringify(S));
    }
    navigator.serviceWorker.register = () => Promise.reject(Error("Test"));
    // Spoken words, recorded instead of played.
    window.spoken = [];
    window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
    Object.defineProperty(window, "speechSynthesis", { value: { speak: u => spoken.push([u.text, u.lang]), cancel() {}, getVoices: () => [] } });
    window.__THREE_DEVTOOLS__ = new EventTarget();
    __THREE_DEVTOOLS__.addEventListener("observe", ({ detail }) => {
      if (!detail.isWebGLRenderer) return;
      const render = detail.render;
      detail.render = (s, c) => { window.scene = s; window.camera = c; render.call(detail, s, c); };
    });
  }, side);
  await page.setViewport({ width: 430, height: 880, deviceScaleFactor: 1 });
  // Keep the plaza tap on bare ground, clear of holiday stalls and night events.
  await page.goto("http://127.0.0.1:" + server.address().port + "/?date=2026-03-10&time=12:00", { waitUntil: "domcontentloaded" });
  await wait(() => window.POCO_APP?.S);
  await page.evaluate(home => { POCO_APP.S.settings.name = "Test"; POCO_APP.island(home ? { home: true } : undefined); }, home);
  await wait(() => window.__isl?.life && document.querySelector(".ni-btn") && window.camera);
  await sleep(1500);
}
// Screen position of a point on the island (root-local x, height, z).
const screen = (x, y, z) => page.evaluate((x, y, z) => {
  const v = new camera.position.constructor(x, y, z);
  __isl.life.root.localToWorld(v); v.project(camera);
  const r = document.querySelector(".isl-cv").getBoundingClientRect();
  return v.z < 1 && Math.abs(v.x) < .95 && Math.abs(v.y) < .8 ? [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height] : null;
}, x, y, z);
const HEIGHT = { tree: 1.6, blossom: 1.6, pine: 1.6, palm: 2, house: 1.4, store: 1.4, streetlight: 1.2, sign: 1.2, papel: 3.4, bench: .5, stall: 1, church: 2.5 };
async function tapThing(s) {
  for (const y of [HEIGHT[s.key] ?? .5, .3, 1]) {
    const at = await screen(s.x, y, s.z);
    if (!at) continue;
    await page.mouse.click(at[0], at[1]);
    await sleep(120);
    if (await page.evaluate(k => __nameIt.shown === k || __nameIt.game?.key !== k, s.key)) return await page.evaluate(() => __nameIt.shown);
  }
  return page.evaluate(() => __nameIt.shown);
}
// Tap things near the player until n of them show their own word.
async function tapNearby(n) {
  const list = await page.evaluate(() => __nameIt.nearby(9).sort((a, b) => a.d - b.d));
  const named = [];
  for (const s of list) {
    if (named.length >= n) break;
    const got = await tapThing(s);
    if (got === s.key && !named.includes(got)) named.push(got);
  }
  return named;
}

try {
  console.log("English side: learning English");
  await open("en");
  ok(await page.evaluate(() => !__nameIt.on && document.querySelector(".ni-bar").hidden), "Name it starts off");
  await shot("en-off");
  await page.click(".ni-btn");
  ok(await page.evaluate(() => __nameIt.on && !document.querySelector(".ni-bar").hidden && POCO_APP.S.life.nameIt.on), "the button turns it on (saved in S.life.nameIt)");
  ok((await page.$eval(".ni-btn", b => b.textContent)).includes("Nómbralo"), "the button is bilingual on the English side");
  const named = await tapNearby(3);
  ok(named.length >= 2, "taps on nearby village props show their words: " + named.join(", "));
  const tag = await page.$eval(".ni-tag", t => ({ big: t.querySelector("b").textContent, small: t.querySelector("small").textContent, hidden: t.hidden }));
  ok(!tag.hidden && /^(el|la|los|las) /.test(tag.small), `the tag shows the English word and its Spanish (${tag.big} / ${tag.small})`);
  ok(await page.evaluate(() => spoken.some(([t, l]) => l === "en-US")), "the word is spoken in en-US");
  await shot("en-tag");
  const me = await page.evaluate(() => __isl.p);
  const at = await screen(me[0], 1, me[1]);
  await page.mouse.click(at[0], at[1]); await sleep(150);
  ok(await page.evaluate(() => __nameIt.shown === "girl"), "tapping the player: girl");
  const plaza = await screen(0, 0, 0);
  await page.mouse.click(plaza[0], plaza[1]); await sleep(200);
  ok(await page.evaluate(() => !!__isl.t || !!__isl.goal || __isl.p[1] < 2.5), "a tap on the ground still walks");
  await wait(() => !__isl.t);

  // Find it: the companion names a thing nearby.
  await page.click("[data-ni=find]");
  await wait(() => __nameIt.game?.mode === "find");
  ok(await page.$eval(".ni-bar", b => /Find the/.test(b.textContent)), "Find it: the bar says what to find");
  await shot("en-find");
  let foundOne = false;
  // Villagers walk through the plaza: a tap that lands on one opens their talk card, which covers the bar. Close it, as a player would.
  const closeCard = () => page.evaluate(() => document.querySelector("dialog.life-card[open] [data-life-close]")?.click());
  for (let i = 0; i < 6 && !foundOne; i++) {
    await closeCard();
    const g = await page.evaluate(() => __nameIt.game);
    const n0 = g.n;
    await tapThing(g);
    await sleep(1800);
    foundOne = await page.evaluate(n0 => (__nameIt.game?.n ?? 99) > n0 && document.querySelector(".ni-tag") !== null, n0);
    if (!foundOne) { await closeCard(); await page.click("[data-ni=skip]"); }
  }
  ok(foundOne, "tapping the named thing counts as found");
  const c0 = await page.evaluate(() => POCO_APP.ECO().carrots);
  await page.click("[data-ni=stop]");
  await wait(() => document.querySelector("dialog.life-card[open]"));
  ok(await page.$eval("dialog.life-card[open]", d => /Finish all 5/.test(d.textContent)), "stopping early says a full round earns carrots");
  ok(await page.evaluate(c0 => POCO_APP.ECO().carrots === c0, c0), "and pays nothing");
  await page.$eval("dialog.life-card[open] [data-life-close]", b => b.click());

  // What's this? Type five words.
  await page.click("[data-ni=quiz]");
  for (let q = 0; q < 5; q++) {
    await wait(() => document.querySelector("dialog.life-card[open] .ni-q input:not([disabled])") && __nameIt.game?.mode === "quiz");
    const key = await page.evaluate(() => __nameIt.game.key);
    ok(!(await page.$eval(".ni-bar", b => b.textContent)).includes(await page.evaluate(k => POCO_LIFE_NAME_IT.label(k, "en").big, key)), `question ${q + 1}: the bar does not give the answer away (${key})`);
    if (q === 0) await shot("en-quiz");
    const answer = q === 1 ? "zzzz" : await page.evaluate(k => POCO_LIFE_NAME_IT.label(k, "en").big, key);
    await page.type("dialog.life-card[open] input", answer);
    await page.keyboard.press("Enter");
    if (q === 1) { // wrong twice: shown the answer
      await wait(() => /Try once more|Inténtalo/.test(document.querySelector("dialog.life-card[open] .ni-fb").textContent));
      await page.keyboard.press("Enter");
    }
    await wait(() => document.querySelector("dialog.life-card[open] [data-action=next]"));
    const fb = await page.$eval("dialog.life-card[open] .ni-fb", f => f.className + " " + f.textContent);
    ok(q === 1 ? /ni-no/.test(fb) : /ni-ok/.test(fb), `question ${q + 1}: ${q === 1 ? "wrong, the answer is shown" : "right"}`);
    if (q === 1) await shot("en-quiz-wrong");
    await page.click("dialog.life-card[open] [data-action=next]");
  }
  await wait(() => /Round done/.test(document.querySelector("dialog.life-card[open]")?.textContent || ""));
  const end = await page.evaluate(() => ({ text: document.querySelector("dialog.life-card[open]").textContent, carrots: POCO_APP.ECO().carrots, mem: Object.keys(POCO_APP.S.mem.items).filter(k => k.startsWith("ni:en:")) }));
  ok(/4 of 5/.test(end.text) && /carrot/.test(end.text) && end.carrots > c0, `the round pays through the lesson rule (+${end.carrots - c0}): ${end.text.replace(/\s+/g, " ").slice(0, 160)}`);
  ok(end.mem.length >= 4, "answers are memory items: " + end.mem.join(" "));
  await shot("en-round");
  await page.$eval("dialog.life-card[open] [data-life-close]", b => b.click());
  await page.click("[data-ni=list]");
  await wait(() => document.querySelector("dialog.life-card[open] .ni-list li"));
  await shot("en-words");
  await page.close();

  console.log("Spanish side: learning Mexican Spanish");
  await open("es");
  ok(await page.evaluate(() => !document.querySelector(".ni-btn").textContent.includes("Nómbralo")), "English only on the Spanish side");
  ok(await page.evaluate(() => __nameIt.on), "the mode stays on from island to island");
  const namedEs = await tapNearby(2);
  ok(namedEs.length >= 1, "Spanish island props show their words: " + namedEs.join(", "));
  const es = await page.$eval(".ni-tag", t => ({ cls: t.className, big: t.querySelector("b").textContent, small: t.querySelector("small").textContent, g: t.querySelector(".ni-g")?.textContent }));
  ok(/^(el|la|los|las) /.test(es.big) && /ni-[mf]/.test(es.cls) && /masculino|femenino/.test(es.g), `the Spanish word with its article and gender (${es.big}, ${es.g}, ${es.small})`);
  ok(await page.evaluate(() => spoken.some(([t, l]) => l === "es-MX")), "spoken in es-MX");
  await shot("es-tag");
  const ce = await page.evaluate(() => POCO_APP.ECO().carrots);
  await page.click("[data-ni=quiz]");
  for (let q = 0; q < 5; q++) {
    await wait(() => document.querySelector("dialog.life-card[open] .ni-q input:not([disabled])"));
    const w = await page.evaluate(() => POCO_LIFE_NAME_IT.word(__nameIt.game.key));
    // First question: the wrong article, which is shown and does not count.
    const wrong = w.g === "f" ? "el " : "la ";
    await page.type("dialog.life-card[open] input", q === 0 && w.article ? wrong + w.bare : w.es);
    await page.keyboard.press("Enter");
    await wait(() => document.querySelector("dialog.life-card[open] [data-action=next]"));
    if (q === 0 && w.article) {
      ok(await page.$eval("dialog.life-card[open] .ni-fb", f => /It's (el|la), not/.test(f.textContent) && f.classList.contains("ni-no")), "the wrong el/la is corrected");
      await shot("es-quiz-article");
    }
    await page.click("dialog.life-card[open] [data-action=next]");
  }
  await wait(() => /Round done/.test(document.querySelector("dialog.life-card[open]")?.textContent || ""));
  ok(await page.evaluate(ce => POCO_APP.ECO().carrots === ce && !/carrot/.test(document.querySelector("dialog.life-card[open]").textContent), ce), "no carrots on the Spanish side");
  await page.close();

  console.log("Home island");
  await open("en", true);
  if (!await page.evaluate(() => __nameIt.on)) await page.click(".ni-btn");
  const home = await page.evaluate(() => { const c = scene.getObjectByName("cottage"); return c && [c.position.x, c.position.z]; });
  const cp = await screen(home[0], 1.2, home[1]);
  if (cp) { await page.mouse.click(cp[0], cp[1]); await sleep(150); }
  ok(await page.evaluate(() => __nameIt.shown === "cottage"), "the cottage: cottage / la cabaña");
  await shot("home-cottage");
  ok(!errors.length, "no page errors" + (errors.length ? ": " + errors.join(" | ") : ""));
  console.log(`\n${passed} passed`);
} catch (e) {
  console.error(e);
  if (page) await shot("failure").catch(() => {});
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
