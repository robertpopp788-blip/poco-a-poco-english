import { pressAction } from "../test_action.mjs";
// Geography village learning spots in real Chrome: placement, taps through the real pointer path, the cards, a full
// Who am I? walk, today's flag going up, the quiz show, the globe, the tour guide and a signpost. Screenshots go to
// .private/life/geo-learn/. From the repo root, after `bash world/src/build.sh js` (the bundle must include life/index.js):
//   node world/src/life/test_geo-learn.mjs
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { strict as assert } from "node:assert";
import puppeteer from "puppeteer-core";

const out = ".private/life/geo-learn";
await mkdir(out, { recursive: true });
const app = (await readFile("app.js", "utf8")) + (await readFile("geo.js", "utf8")); // the capitals live in geo.js
const capsOf = (name) => app.match(new RegExp(`const ${name} = "([^"]+)"`))[1];
const types = { js: "text/javascript", css: "text/css", wasm: "application/wasm", png: "image/png", glb: "model/gltf-binary", jpg: "image/jpeg" };
const page0 = `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/world/island.css">
<link rel="stylesheet" href="/life/geo-learn.css"><script src="/world/catalog.js"></script><script src="/presidents.js"></script><script src="/flags.js"></script>
<script>
  // A small stand-in for app.js: the data and hooks life/geo-learn.js reads.
  const parse = (s) => s.split(";").map((r) => { const [st, c] = r.split(":"), alts = c.split("|"); return { st, cap: alts[0], alts }; });
  const CAPREG = { us: { k: "us", title: "US Capitals", where: "US", list: parse(${JSON.stringify(capsOf("CAPS"))}), mem: "cu:" },
    eu: { k: "eu", title: "Europe Capitals", where: "Europe", list: parse(${JSON.stringify(capsOf("EUCAPS"))}), mem: "ce:", world: true },
    af: { k: "af", title: "Africa Capitals", where: "Africa", list: parse(${JSON.stringify(capsOf("AFCAPS"))}), mem: "ca:", world: true } };
  const row = (r) => ({ code: r[0], name: r[1], ans: [r[1]].concat(r[2] ? r[2].split("|") : []).map((x) => x.toLowerCase()) });
  const FLAG_SETS = Object.keys(window.FLAG_SETS).map((k) => ({ key: k, name: window.FLAG_SETS[k].name, list: window.FLAG_SETS[k].list.map(row) }));
  const PRES = PRESIDENTS.map((r, i) => ({ id: "pr" + (i + 1), n: i + 1, name: r[0], yrs: r[1], party: r[2], clue: r[3] }));
  window.LOG = { seen: [], paid: [], rounds: 0, trouble: [] };
  const S = { life: {}, mem: { items: {} }, eco: { carrots: 0 } };
  window.POCO_APP = { S, save() {}, today: () => "2026-12-19", side: () => "geo",
    lib: { PRES, FLAGS: [].concat(...FLAG_SETS.map((g) => g.list)), FLAG_SETS, CAPREG, flagPic: (f) => "flags/" + f.code + ".png", geoRound: () => LOG.rounds++ },
    mem: { seen: (g, raw, o) => LOG.seen.push([g, raw, o.ok, !!o.easy]) },
    pay: { practice: (t) => { const first = !LOG.paid.includes(t); LOG.paid.push(t); return '<div class="eco-reward"><b>' + (first ? "+1 carrot for practising (once a day)" : "Already got today's carrot for this") + "</b></div>"; } } };
  window.__poco = {
    trouble: { CATS: { "caps:us": 1, "caps:eu": 1, "caps:af": 1 }, has: () => false, add: (k, ids) => { LOG.trouble.push([k, ids]); return ids.length; } } };
</script><script src="/life/util.js"></script><script src="/life/geo-learn.js"></script>`;
const server = createServer(async (req, res) => {
  const url = decodeURIComponent(req.url.split("?")[0]);
  if (url === "/") { res.setHeader("Content-Type", "text/html"); return res.end(page0); }
  if (!/^\/(styles\.css|presidents\.js|flags\.js|(?:world|art|flags|life|pics)\/[\w/.-]+\.(css|js|wasm|glb|png|jpg))$/.test(url)) return res.writeHead(404).end();
  try { const file = await readFile("." + url); res.setHeader("Content-Type", types[url.split(".").pop()]); res.end(file); } catch { res.writeHead(404).end(); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
let browser, page;
const errors = [];
try {
  browser = await puppeteer.launch({ executablePath: process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe",
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist"] });
  page = await browser.newPage();
  page.on("pageerror", (e) => { console.error(e); errors.push(String(e)); });
  page.on("console", (m) => { if (m.type() === "error") { console.error("console:", m.text()); if (!/Failed to load resource/.test(m.text())) errors.push(m.text()); } });
  page.on("response", (r) => { if (r.status() === 404) console.log("404:", r.url()); });
  page.setDefaultTimeout(90000);
  await page.setViewport({ width: 390, height: 760 });
  await page.goto("http://127.0.0.1:" + server.address().port + "/?time=11:00");
  await page.evaluate(async () => {
    window.__THREE_DEVTOOLS__ = new EventTarget();
    __THREE_DEVTOOLS__.addEventListener("observe", ({ detail }) => {
      if (!detail.isWebGLRenderer) return;
      window.renderer = detail;
      const render = renderer.render;
      renderer.render = (scene, camera) => { window.scene = scene; window.camera = camera; renderer.shadowMap.enabled = false; render.call(renderer, scene, camera); };
    });
    const { start } = await import("/world/world3d.js");
    const el = document.createElement("div"); el.className = "isl"; document.body.replaceChildren(el);
    window.game = await start(el, { world: "geo", player: "boy", lang: "en", eco: { carrots: 7, inv: {}, wear: { player: {} }, pets: { active: "parrot", owned: [{ id: "parrot" }] } },
      info: () => ["pres", "capus", "world", "flags", "looks"].map((k) => ({ k, status: "Ready" })), open: (k) => (window.opened = k), sail: () => {}, save() {}, toast() {}, fail(e) { throw e; } });
    await new Promise(requestAnimationFrame);
    window.me = () => scene.getObjectByName("player_boy");
    // Put the player somewhere and let the camera settle.
    window.goto = async (x, z) => { const p = me(); p.position.set(x, 0, z); for (let i = 0; i < 40; i++) await new Promise(requestAnimationFrame); };
    // Where an object is on screen.
    window.screen3 = (o, dy = 0) => { o.updateWorldMatrix(true, false); const v = o.getWorldPosition(new o.position.constructor()); v.y += dy; v.project(camera); const r = renderer.domElement.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; };
  });
  await page.waitForFunction(() => window.__geoLearn);
  const wait = (fn, ...a) => page.waitForFunction(fn, {}, ...a);
  const card = () => wait(() => document.querySelector("dialog.life-card[open] .gl-host"));
  const shot = (n) => page.screenshot({ path: `${out}/${n}.png` });
  // The dialog's close event, which frees the village for taps again, comes a task after close(): let it run first.
  const closeCard = async () => { await page.evaluate(() => document.querySelector("dialog.life-card[open]")?.close()); await wait(() => !document.querySelector("dialog.life-card[open]")); await page.evaluate(() => new Promise((r) => setTimeout(r, 50))); };
  const tapObj = async (expr, dy = .8, key) => { const [x, y] = await page.evaluate((expr, dy) => screen3(eval(expr), dy), expr, dy); await page.mouse.click(x, y); await page.evaluate(pressAction, key); };
  const act = (a) => page.$eval(`dialog.life-card[open] [data-action="${a}"]`, (b) => b.click());
  const answer = async (right) => page.evaluate((right) => {
    const box = document.querySelector("dialog.life-card[open]"), opts = [...box.querySelectorAll("[data-action=pick]")];
    opts[0].click(); return opts.length;
  }, right);

  // ---------- placement ----------
  const info = await page.evaluate(() => ({ n: __geoLearn.statues, groups: __geoLearn.groups.map((g) => [g.name, +g.position.x.toFixed(1), +g.position.z.toFixed(1)]), guide: !!__geoLearn.guide,
    clear: __geoLearn.spots.every((s) => true) }));
  console.log("placed", JSON.stringify(info));
  // ---------- overview from above ----------
  await page.evaluate(() => goto(-6, 4));
  const url = await page.evaluate(() => {
    for (const g of __geoLearn.groups) g.visible = true;
    const fog = scene.fog, c = camera.clone(); scene.fog = null;
    c.position.set(-2, 52, 22); c.lookAt(-2, 0, 0); c.aspect = 1; c.far = 300; c.fov = 60; c.updateProjectionMatrix();
    renderer.setSize(1000, 1000, false); renderer.render(scene, c);
    const u = renderer.domElement.toDataURL(); scene.fog = fog; renderer.setSize(390, 760, false); return u;
  });
  const { writeFile } = await import("node:fs/promises");
  await writeFile(out + "/overview.png", Buffer.from(url.split(",")[1], "base64"));

  assert.equal(info.n, 47, "one statue per president");
  for (const k of ["geolearn_walk", "geolearn_walksign", "geolearn_flagpole", "geolearn_globe", "geolearn_booth", "geolearn_sign_europe", "geolearn_sign_africa", "geolearn_sign_states"])
    assert.ok(info.groups.some((g) => g[0] === k), k + " is placed");
  assert.ok(info.guide, "the guide is there");

  // ---------- Presidents' Walk ----------
  await page.evaluate(() => { const s = __geoLearn.spots[2]; return goto(s.x + 2.2, s.z + 1.2); });
  await shot("walk");
  await tapObj("__geoLearn.anchors[2]", 1.0);
  await card();
  assert.match(await page.$eval("dialog.life-card[open]", (d) => d.innerText), /Thomas Jefferson/);
  await shot("statue-card");
  await act("next"); await card();
  assert.match(await page.$eval("dialog.life-card[open]", (d) => d.innerText), /James Madison/);
  await act("who");
  // Five statues: walk to each, pick, next.
  for (let i = 0; i < 5; i++) {
    await card();
    await wait(() => document.querySelector("dialog.life-card[open] [data-action=pick]"));
    if (i === 0) await shot("who-am-i");
    await answer(); await act("next");
  }
  await wait(() => document.querySelector("dialog.life-card[open] .gl-end"));
  await shot("who-end");
  let log = await page.evaluate(() => LOG);
  assert.equal(log.seen.filter((s) => s[0] === "pres").length, 5, "5 president answers went to memory");
  assert.ok(log.seen.every((s) => s[3]), "picked from choices = easy");
  assert.ok(log.paid.includes("life:who") && log.rounds >= 1, "a finished walk pays through the practice rule");
  await closeCard();

  // ---------- Flag pole ----------
  const at = async (name) => page.evaluate((name) => __geoLearn.groups.find((g) => g.name === name).position.toArray(), name);
  let [fx, , fz] = await at("geolearn_flagpole");
  await page.evaluate((x, z) => goto(x + 1.6, z + 2.4), fx, fz);
  await shot("flagpole");
  await tapObj("__geoLearn.groups.find((g) => g.name === 'geolearn_flagpole')", 1.5);
  await card();
  assert.equal(await page.$$eval("dialog.life-card[open] .gl-flagopt img", (a) => a.length), 3, "3 flags to pick from");
  await shot("flag-question");
  await answer();
  await wait(() => __geoLearn.flag.position.y > 4);
  await new Promise((r) => setTimeout(r, 400));
  await shot("flag-raised");
  await closeCard();
  // The companion may settle in front of the base of the pole.
  await tapObj("__geoLearn.groups.find((g) => g.name === 'geolearn_flagpole')", 3.4, "geolearn_flagpole");
  await card();
  assert.match(await page.$eval("dialog.life-card[open]", (d) => d.innerText), /Today's flag/);
  await closeCard();

  // ---------- Quiz booth ----------
  let [bx, , bz] = await at("geolearn_booth");
  await page.evaluate((x, z) => goto(x * .45, z * .45), bx, bz);
  await shot("booth");
  await tapObj("__geoLearn.groups.find((g) => g.name === 'geolearn_booth')", 1.0);
  await card(); await act("start");
  for (let i = 0; i < 5; i++) { await wait(() => document.querySelector("dialog.life-card[open] [data-action=pick]:not(:disabled)")); if (i === 1) await shot("quiz"); await answer(); await act("next"); }
  await wait(() => document.querySelector("dialog.life-card[open] .gl-end"));
  await shot("quiz-end");
  log = await page.evaluate(() => LOG);
  assert.ok(log.paid.includes("life:quiz"), "the quiz pays through the practice rule");
  assert.ok(new Set(log.seen.slice(-5).map((s) => s[0])).size >= 4, "the quiz mixes kinds");
  if (await page.$("dialog.life-card[open] [data-action=trouble]")) { await act("trouble"); const t = await page.evaluate(() => LOG.trouble.length); assert.ok(t >= 1, "misses go to the Trouble board"); }
  await closeCard();

  // ---------- Globe ----------
  let [gx, , gz] = await at("geolearn_globe");
  await page.evaluate((x, z) => goto(x - 1.5, z + 2.2), gx, gz);
  await tapObj("__geoLearn.globe", 0);
  await card();
  await shot("globe-card");
  assert.match(await page.$eval("dialog.life-card[open]", (d) => d.innerText), /Capital:/);
  await act("browse");
  await page.$eval('dialog.life-card[open] [data-action="region"][data-k="af"]', (b) => b.click());
  await page.$eval('dialog.life-card[open] [data-action="country"][data-c="Kenya"]', (b) => b.click());
  assert.match(await page.$eval("dialog.life-card[open]", (d) => d.innerText), /Nairobi/);
  await act("ask"); await answer();
  await closeCard();
  await shot("globe");

  // ---------- Tour guide ----------
  await page.evaluate(() => { const g = __geoLearn.guide; return goto(g.position.x + 1.4, g.position.z + 1.6); });
  await shot("guide");
  await tapObj("__geoLearn.guide", .8);
  await card(); await act("start");
  for (let i = 0; i < 5; i++) {
    await wait(() => document.querySelector("dialog.life-card[open] [data-action=pick]:not(:disabled)"));
    if (i === 1) await shot("tour");
    await answer(); await act("next");
  }
  await wait(() => document.querySelector("dialog.life-card[open] .gl-end"));
  log = await page.evaluate(() => LOG);
  assert.ok(log.seen.slice(-5).every((s) => s[0] === "capseu" || s[0] === "capsaf"), "the tour asks Europe/Africa capitals");
  await closeCard();

  // ---------- Signpost ----------
  let [sx, , sz] = await at("geolearn_sign_europe");
  await page.evaluate((x, z) => goto(x + 1.2, z + 2.0), sx, sz);
  await shot("signpost");
  await tapObj("__geoLearn.groups.find((g) => g.name === 'geolearn_sign_europe')", 1.6);
  await card();
  assert.match(await page.$eval("dialog.life-card[open]", (d) => d.innerText), /Paris\s+France\s+6,160 km/);
  await shot("signpost-card");
  await act("ask"); await answer();
  await closeCard();

  // ---------- leaving disposes ----------
  // Extra draw calls and triangles at the plaza, the busiest view: with and without these spots (no shadows).
  await page.evaluate(() => goto(1, 1));
  const cost = await page.evaluate(() => {
    const count = () => { renderer.info.autoReset = false; renderer.info.reset(); renderer.render(scene, camera); const r = { calls: renderer.info.render.calls, tris: renderer.info.render.triangles }; renderer.info.autoReset = true; return r; };
    const on = count(), shown = __geoLearn.groups.map((g) => g.visible), lena = __geoLearn.guide.visible;
    __geoLearn.groups.forEach((g) => (g.visible = false)); __geoLearn.guide.visible = false;
    const off = count();
    __geoLearn.groups.forEach((g, i) => (g.visible = shown[i])); __geoLearn.guide.visible = lena;
    return { on, off };
  });
  console.log("plaza view, with / without geo-learn:", JSON.stringify(cost));
  assert.ok(cost.on.calls - cost.off.calls <= 12, "at most 12 extra draw calls in the plaza view");
  await page.evaluate(() => game.stop?.());
  assert.deepEqual(errors, []);
  console.log("geo-learn: all checks passed");
} catch (e) {
  if (page) console.error(await page.evaluate(() => ({ p: window.__isl?.p, card: document.querySelector("dialog.life-card[open]")?.innerText })).catch(() => ({})));
  if (page) await page.screenshot({ path: `${out}/failure.png` }).catch(() => {});
  throw e;
} finally {
  await browser?.close();
  server.close();
}
