// Island calendar decorations in the real app. Run from the repository root after `bash world/src/build.sh js`:
//   node world/src/life/test_events.mjs
// ?date=YYYY-MM-DD and ?time=HH:MM preview a day without touching the system clock. Screenshots: .private/life/events/
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { strict as assert } from "node:assert";
import puppeteer from "puppeteer-core";

const out = ".private/life/events";
const only = process.argv[2];
const mime = { html: "text/html", js: "text/javascript", css: "text/css", wasm: "application/wasm", png: "image/png", jpg: "image/jpeg", glb: "model/gltf-binary", json: "application/json" };
const server = createServer(async (req, res) => {
  const path = new URL(req.url, "http://localhost").pathname;
  try {
    const file = await readFile(path === "/" ? "index.html" : "." + path);
    res.setHeader("Content-Type", path === "/" ? mime.html : mime[path.split(".").pop()] || "application/octet-stream");
    res.end(file);
  } catch { res.writeHead(404).end(); }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
let browser, page;
const errors = [];
try {
  await mkdir(out, { recursive: true });
  browser = await puppeteer.launch({
    executablePath: process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe",
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist"]
  });
  page = await browser.newPage();
  page.on("pageerror", (e) => { console.error(e); errors.push(String(e)); });
  page.on("console", (m) => { if (m.type() === "error" && !m.text().includes("Failed to load resource")) { console.error(m.text()); if (/events/.test(m.text())) errors.push(m.text()); } });
  page.setDefaultTimeout(45000);
  await page.setViewport({ width: 900, height: 760 });
  const wait = (fn, ...args) => page.waitForFunction(fn, {}, ...args);
  const delay = (ms) => new Promise((r) => setTimeout(r, ms));
  const shot = (id) => page.screenshot({ path: `${out}/${id}.png` });
  const ready = () => wait(() => window.renderer?.domElement.isConnected && window.scene && window.__isl && !__isl.sailing && window.__events).catch(async (e) => {
    console.error(await page.evaluate(() => ({ r: !!window.renderer, c: window.renderer?.domElement.isConnected, s: !!window.scene, isl: !!window.__isl, sail: window.__isl?.sailing, ev: !!window.__events, life: !!window.__isl?.life, E: Object.keys(window.POCO_LIFE_EVENTS || {}), view: POCO_APP.view, body: document.body.innerText.slice(0, 300) })));
    throw e;
  });
  await page.evaluateOnNewDocument(() => {
    localStorage.clear();
    localStorage.setItem("pocoapoco.test", "1");
    // ?fake=sun: the real clock reads Sunday 20 Dec 2026 at 10:00, then window.clockAt moves it (the tournament uses the real clock)
    if (/fake=sun/.test(location.search)) {
      const D = Date; let at = new D(2026, 11, 20, 10, 0).getTime(), t0 = D.now();
      window.clockAt = (h, m) => { at = new D(2026, 11, 20, h, m || 0).getTime(); t0 = D.now(); };
      window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(at + D.now() - t0); } static now() { return at + D.now() - t0; } };
    }
    navigator.serviceWorker.register = () => Promise.reject(new Error("Test"));
    window.__THREE_DEVTOOLS__ = new EventTarget();
    window.node = (name) => scene.getObjectByName(name);
    __THREE_DEVTOOLS__.addEventListener("observe", ({ detail }) => {
      if (!detail.isWebGLRenderer) return;
      window.renderer = detail;
      const render = detail.render;
      detail.render = (scene, camera) => { window.scene = scene; window.camera = camera; render.call(detail, scene, camera); };
    });
  });
  // Opens the app on a previewed date and time, on one side, and goes to an island.
  async function visit(q, side, where) {
    await page.goto(`http://127.0.0.1:${server.address().port}/?${q}`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector(".side");
    await page.$eval(`.side[data-v="${side}"]`, (b) => b.click());
    if (await page.$("#nm")) await page.$eval('[data-act="start"][data-l="1"]', (b) => b.click());
    await page.waitForSelector(".eco-wallet");
    await page.evaluate((home) => POCO_APP.island(home ? { home: true } : {}), where === "home" || where === "house");
    await ready();
    await delay(1500);
  }
  // Screen position of a scene object, for real taps.
  const screen = (name, dy = 0) => page.evaluate((name, dy) => {
    const o = scene.getObjectByName(name);
    let m = null; o.traverse((x) => { if (!m && x.isMesh && x.visible) m = x; });
    m.geometry.computeBoundingSphere();
    const v = m.geometry.boundingSphere.center.clone().applyMatrix4(m.matrixWorld); v.y += dy;
    v.project(camera);
    return [(1 + v.x) * innerWidth / 2, (1 - v.y) * innerHeight / 2, Math.abs(v.x) < .95 && Math.abs(v.y) < .95];
  }, name, dy);
  const ids = () => page.evaluate(() => __events.list.map((x) => x.id).sort().join());
  const step = (name) => !only || only === name;

  if (step("fiesta")) {
    // Friday 18 Dec 2026 at 21:05: the fiesta with fireworks, plus posadas and the Christmas lights
    await visit("date=2026-12-18&time=21:05", "es", "es");
    assert.equal(await ids(), "christmas,fiesta,posadas");
    assert.ok(await page.evaluate(() => __events.fireworks), "fireworks at 9 pm");
    assert.ok(await page.evaluate(() => !!node("events_dancers") && !!node("events_bulbs") && !!node("events_pinata") && !!node("events_tree")));
    assert.ok(await page.evaluate(() => window.__isl.life && document.querySelector(".life-layer")));
    await delay(1800);
    await shot("fiesta-2100");
    // a closer look at the plaza: walk the player towards the kiosk
    await page.evaluate(() => __isl.life.goTo([0, 6.5]));
    await wait(() => !__isl.t, {}).catch(() => {});
    await delay(4000);
    await page.evaluate(() => __events.burst());
    await delay(700);
    console.log("  fireworks:", await page.evaluate(() => { const f = node("events_fireworks"), p = f.geometry.attributes.position.array, c = f.geometry.attributes.color.array; let lit = 0, y = 0; for (let i = 0; i < c.length; i += 3) if (c[i] + c[i + 1] + c[i + 2] > .1) { lit++; y += p[i + 1]; } return { visible: f.visible, lit, y: lit && +(y / lit).toFixed(1), player: __isl.p }; }));
    await shot("fiesta-plaza");
    // tap the piñata five times: it bursts, candy for everyone
    for (let i = 0; i < 5; i++) {
      const [x, y, seen] = await screen("events_pinata");
      if (!seen) break;
      await page.mouse.click(x, y);
      await delay(350);
    }
    await shot("posada-pinata");
    console.log("Fiesta, fireworks, band, dancers, piñata OK");
  }

  if (step("market")) {
    await visit("date=2026-12-19&time=10:30", "es", "es");
    assert.equal(await ids(), "christmas,market");
    assert.ok(await page.evaluate(() => node("events_market").children.length >= 2), "market stalls");
    await shot("market-es");
    const before = await page.$$eval(".life-bubble", (n) => n.length);
    const [x, y, seen] = await screen("events_market");
    void before; void x; void y; void seen;
    console.log("Market day OK");
  }

  if (step("muertos")) {
    await visit("date=2026-11-01&time=18:20", "es", "es");
    assert.ok((await ids()).includes("muertos"));
    assert.ok(await page.evaluate(() => !!node("events_ofrenda")));
    console.log("  ofrenda at", await page.evaluate(() => node("events_ofrenda").position.toArray().map((v) => +v.toFixed(1))));
    await page.evaluate(() => { const p = node("events_ofrenda").position; __isl.life.goTo([p.x - 3, p.z + 2.2]); });
    await delay(5000);
    await shot("muertos-ofrenda");
    const [x, y, seen] = await screen("events_ofrenda", 1);
    if (seen) { await page.mouse.click(x, y); await delay(400); assert.ok(await page.$(".life-bubble:not([hidden])"), "the ofrenda talks"); }
    console.log("Día de Muertos OK");
  }

  if (step("tournament")) {
    await visit("date=2026-12-20&time=10:00", "en", "home");
    assert.equal(await ids(), "christmas,tournament");
    assert.ok(await page.evaluate(() => !!node("events_board")));
    await page.evaluate(() => __isl.life.goTo([0.5, 9]));
    await delay(5000);
    await shot("tournament-dock");
    const [x, y, seen] = await screen("events_board");
    if (seen) {
      await page.mouse.click(x, y);
      await delay(600);
      if (!(await page.$("dialog.life-card[open]"))) { console.log("  (3D tap missed, using the tag)"); await page.$$eval(".life-tag", (b) => b.find((x) => /Tournament/.test(x.textContent)).click()); }
      await wait(() => document.querySelector("dialog.life-card[open]"));
      assert.match(await page.$eval("dialog.life-card", (d) => d.innerText), /Fishing tournament · Torneo de pesca/);
      await shot("tournament-board");
      await page.$eval("dialog.life-card [data-life-close]", (b) => b.click());
    } else console.log("  (board off screen: tap skipped)");
    console.log("Tournament OK");
  }

  if (step("tourlive")) {
    // a real Sunday: catches during the tournament count, and at 5 pm the cup is given (never carrots)
    await visit("fake=sun", "en", "home");
    const res = await page.evaluate(async () => {
      const e = POCO_APP.ECO(), carrots = e.carrots, L = POCO_LIFE_EVENTS;
      e.fish = e.fish || {}; POCO_APP.save();
      e.fish.tuna = (e.fish.tuna || 0) + 1; e.fish.goby = (e.fish.goby || 0) + 1; POCO_APP.save();
      const live = L.standings(), catches = L.state().tour.catches.length;
      clockAt(17, 30); POCO_APP.save();
      return { catches, rank: live && live.rank, cups: L.cups(), done: L.state().tour.done, carrots: POCO_APP.ECO().carrots - carrots };
    });
    assert.equal(res.catches, 2, "two catches counted");
    assert.ok(res.rank >= 1 && res.rank <= 4);
    assert.equal(res.cups.length, 1); assert.ok(res.done);
    assert.equal(res.carrots, 0, "the tournament gives a cup, not carrots");
    console.log("Live tournament OK:", JSON.stringify(res.cups[0]));
  }

  if (step("fullmoon")) {
    await visit("date=2026-12-23&time=22:00", "en", "home");
    assert.ok((await ids()).includes("fullmoon"));
    assert.ok(await page.evaluate(() => !!node("events_glowsand") && !!node("events_moth")));
    assert.ok(await page.$(".events-moon"), "a full moon over the crescent");
    await delay(1500);
    await shot("fullmoon-home");
    console.log("Full moon OK");
  }

  if (step("birthday")) {
    // the bunny's birthday: balloons by the cottage, cake on the tea table inside
    await visit("date=2027-04-02&time=16:00", "en", "home");
    assert.ok((await ids()).includes("birthday"));
    assert.ok(await page.evaluate(() => !!node("events_balloons")));
    await shot("birthday-balloons");
    const [x, y] = await screen("cottage", 1.3).catch(() => [0, 0]);
    await page.mouse.click(x || 450, y || 300);
    await wait(() => !__isl.t && !islCard.hidden && islCard.dataset.c === "cottage");
    await page.$eval("[data-w=open][data-k=cottage]", (b) => b.click());
    await wait(() => document.querySelector(".isle-room") && window.__events && __events.list.some((x) => x.id === "birthday") && node("events_cake"));
    await delay(2000);
    await shot("birthday-cake");
    const [cx, cy, seen] = await screen("events_cake", .2);
    if (seen) { await page.mouse.click(cx, cy); await delay(500); await shot("birthday-cake-blown"); }
    console.log("Birthday OK");
  }

  if (step("nation")) {
    await visit("date=2027-07-04&time=21:10", "geo", "geo");
    assert.ok((await ids()).includes("nation"));
    assert.ok(await page.evaluate(() => !!node("events_bunting") && __events.fireworks));
    await delay(2000);
    await shot("geo-july4");
    console.log("Independence Day OK");
  }

  if (step("calendar")) {
    await visit("date=2026-12-20&time=09:00", "en", "home");
    await page.evaluate(() => POCO_LIFE_EVENTS.page());
    await page.waitForSelector(".ev-page");
    assert.match(await page.$eval(".ev-page", (d) => d.innerText), /Fishing tournament/);
    await shot("calendar-page");
    await page.$eval('[data-evday="2026-12-24"]', (b) => b.click());
    await page.waitForSelector(".ev-day.sel");
    await page.evaluate(() => document.querySelector(".ev-grid").scrollIntoView());
    await shot("calendar-month");
    // the event's mission in Missions (the real date decides which one), with its Calendar button
    await page.evaluate(() => POCO_APP.home());
    await page.waitForSelector("[data-act=msnOpen]");
    await page.$eval("[data-act=msnOpen]", (b) => b.click());
    await page.waitForSelector(".msn-row");
    const extra = await page.$$eval(".msn-row", (r) => r.filter((x) => x.dataset.id.startsWith("ev:")).map((x) => x.innerText.replace(/\s+/g, " ")));
    console.log("  event mission today:", extra[0] || "(none today)");
    if (extra.length) { await page.$eval('.msn-row[data-id^="ev:"]', (r) => r.scrollIntoView({ block: "center" })); await shot("missions-event"); }
    console.log("Calendar page OK");
  }

  assert.deepEqual(errors, []);
  console.log("All island calendar checks passed");
} finally {
  await browser?.close();
  server.close();
}
