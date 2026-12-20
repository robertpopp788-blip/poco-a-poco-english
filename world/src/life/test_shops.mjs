// Village shops sheet in Chrome (life/shops.js). Run from the repo root: node world/src/life/test_shops.mjs
// A Monday at 10 am: the café sheet on desktop and a phone, buying, a sell-out, sharing a snack, the hardware store on
// a Sunday, late taxes, the boutique dress in the wardrobe, and the Spanish village sheet in English only.
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { strict as assert } from "node:assert";
import puppeteer from "puppeteer-core";

const out = process.env.SHOTS || ".private/life/shops";
await mkdir(out, { recursive: true });
const mime = { html: "text/html", js: "text/javascript", css: "text/css", wasm: "application/wasm", png: "image/png", glb: "model/gltf-binary", json: "application/json" };
const server = createServer(async (req, res) => {
  const path = new URL(req.url, "http://localhost").pathname;
  const file = path === "/" ? "index.html" : "." + decodeURIComponent(path);
  try { const data = await readFile(file); res.setHeader("Content-Type", mime[file.split(".").pop()] || "application/octet-stream"); res.end(data); }
  catch { res.writeHead(404).end(); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe",
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist"] });
const errors = [];
try {
  const page = await browser.newPage();
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|WebGL|GPU stall/.test(m.text())) errors.push(m.text()); });
  page.setDefaultTimeout(30000);
  const shot = (name) => page.screenshot({ path: `${out}/${name}.png` });
  const ev = (fn, ...a) => page.evaluate(fn, ...a);
  await page.evaluateOnNewDocument(() => {
    const NativeDate = Date;
    window.dayOffset = 0; window.testHour = 10;
    window.Date = class extends NativeDate {
      constructor(...args) { super(...(args.length ? args : [2026, 11, 21 + window.dayOffset, window.testHour])); }
      static now() { return new NativeDate(2026, 11, 21 + window.dayOffset, window.testHour).getTime() + (performance.now() % 1000); }
    };
    localStorage.setItem("pocoapoco.test", "1");
    navigator.serviceWorker.register = () => Promise.reject(Error("Test"));
  });
  await page.setViewport({ width: 1050, height: 790 });
  await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".side");
  await page.$eval('.side[data-v="en"]', (b) => b.click());
  if (await page.$("#nm")) await page.$eval('[data-act=start][data-l="1"]', (b) => b.click());
  await page.waitForSelector(".eco-wallet");
  await ev(() => { const e = POCO_APP.ECO(); e.carrots = 1000; POCO_APP.save(); });

  // the API is there and the catalog knows the new goods
  assert.equal(await ev(() => POCO_APP.today()), "2026-12-21");
  assert.ok(await ev(() => !!window.POCO_LIFE_SHOPS && ISLAND_CATALOG.items.some((i) => i.id === "pan_concha")));
  assert.deepEqual(await ev(() => POCO_LIFE_SHOPS.list("en").map((s) => [s.id, s.open])), [["cafe", true], ["hardware", true], ["furniture", true], ["petshop", true]]);

  // ---- the café on a desktop ----
  await ev(() => POCO_LIFE_SHOPS.open("cafe"));
  await page.waitForSelector("dialog.lshop[open]");
  const head = await ev(() => document.querySelector(".lshop-head").textContent);
  assert.match(head, /Clover Café · Café Trébol/);
  assert.match(head, /Open until 9 pm/);
  assert.match(await ev(() => document.querySelector(".lshop-keeper").textContent), /Hazel/);
  assert.equal(await ev(() => document.querySelectorAll(".lshop-good.special").length), 2, "two specials");
  assert.equal(await ev(() => POCO_LIFE_SHOPS.visits("cafe")), 1, "the visit counts");
  await shot("1-cafe");
  // buy a sandwich: carrots go down, the wallet in the sheet updates, a share button appears
  await page.$eval('[data-shop-buy="cafe_sandwich"]', (b) => b.click());
  assert.equal(await ev(() => POCO_APP.ECO().carrots), 984);
  assert.match(await ev(() => document.querySelector(".lshop-wallet").textContent), /984/);
  assert.ok(await ev(() => !!document.querySelector('[data-shop-feed="cafe_sandwich"]')), "share the sandwich");
  // sell out the sandwiches (4 a day; specials may hold a sandwich too)
  for (let i = 0; i < 6; i++) { const b = await page.$('[data-shop-buy="cafe_sandwich"]:not([disabled])'); if (b) await b.evaluate((x) => x.click()); }
  assert.match(await ev(() => document.querySelector('[data-item="cafe_sandwich"]').textContent), /Sold out/);
  await shot("2-cafe-sold-out");
  // share a sandwich with the companion
  const before = await ev(() => POCO_APP.ECO().pets.owned[0].through);
  await page.$eval('[data-shop-feed="cafe_sandwich"]', (b) => b.click());
  assert.notEqual(await ev(() => POCO_APP.ECO().pets.owned[0].through), before, "fed");
  await page.$eval(".lshop-close button", (b) => b.click());
  await page.waitForFunction(() => !document.querySelector("dialog.lshop"), { timeout: 3000 }); // the close button closes the sheet

  // ---- a phone ----
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await ev(() => POCO_LIFE_SHOPS.open("petshop"));
  await page.waitForSelector("dialog.lshop[open]");
  assert.ok(await ev(() => { const d = document.querySelector("dialog.lshop"); return d.scrollWidth <= d.clientWidth + 1 && d.getBoundingClientRect().right <= innerWidth + 1; }), "fits a phone");
  assert.ok(await ev(() => [...document.querySelectorAll(".lshop button")].every((b) => { const r = b.getBoundingClientRect(); return r.height >= 44 || !r.height; })), "44 px tap targets");
  await shot("3-petshop-phone");
  await ev(() => POCO_LIFE_SHOPS.close());

  // ---- the boutique dress goes to the wardrobe ----
  await page.setViewport({ width: 1050, height: 790 });
  assert.equal(await ev(() => POCO_LIFE_SHOPS.buy("boutique", "dye_rose").ok), true);
  await ev(() => POCO_SHOP.wardrobe());
  await page.waitForSelector(".shop");
  assert.match(await ev(() => document.querySelector(".shop").textContent), /Rose dress/);
  await shot("4-wardrobe");
  await ev(() => POCO_SHOP.bag());
  assert.match(await ev(() => document.querySelector(".shop").textContent), /Concha|Oat cookie|Rose dress|Picnic sandwich|Squeaky/, "the bag shows shop goods");

  // ---- Sunday: the hardware store is closed and says so ----
  await ev(() => { window.dayOffset = 6; });
  assert.equal(await ev(() => POCO_APP.today()), "2026-12-27");
  await ev(() => POCO_LIFE_SHOPS.open("hardware"));
  await page.waitForSelector("dialog.lshop[open]");
  assert.match(await ev(() => document.querySelector(".lshop-head").textContent), /Closed on Sundays/);
  assert.match(await ev(() => document.querySelector(".lshop-keeper").textContent), /we.re closed/);
  assert.ok(await ev(() => [...document.querySelectorAll("[data-shop-buy]")].every((b) => b.disabled)));
  assert.equal(await ev(() => POCO_LIFE_SHOPS.visits("hardware")), 0, "a closed shop gets no visit");
  await shot("5-hardware-sunday");
  await ev(() => POCO_LIFE_SHOPS.close());

  // ---- late taxes close every shop ----
  await ev(() => { window.__realJobs = window.POCO_JOBS; window.POCO_JOBS = { ...window.POCO_JOBS, locked: () => true }; });
  assert.equal(await ev(() => POCO_LIFE_SHOPS.buy("cafe", "cafe_lemonade").why), "taxes");
  await ev(() => POCO_LIFE_SHOPS.open("cafe"));
  assert.match(await ev(() => document.querySelector(".lshop").textContent), /taxes are paid[\s\S]*tax collector/);
  await ev(() => { POCO_LIFE_SHOPS.close(); window.POCO_JOBS = window.__realJobs; });

  // ---- the Spanish village: English only on the es side ----
  await ev(() => { window.dayOffset = 0; window.__poco.side("es"); });
  await ev(() => POCO_LIFE_SHOPS.open("panaderia"));
  await page.waitForSelector("dialog.lshop[open]");
  const es = await ev(() => document.querySelector(".lshop").textContent);
  assert.match(es, /La Concha Dorada Bakery/);
  assert.doesNotMatch(es, / · Panadería|Comprar|Quedan/, "English only on the es side");
  await shot("6-panaderia-es-side");
  await ev(() => POCO_LIFE_SHOPS.close());

  assert.deepEqual(errors, []);
  console.log("Shops sheet: café, sell-out, sharing, phone, wardrobe, Sunday, taxes and the es side OK");
} finally { await browser.close(); server.close(); }
