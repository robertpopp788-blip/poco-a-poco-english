// Run from the repo root after installing puppeteer-core in world/src.
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { strict as assert } from "node:assert";
import puppeteer from "puppeteer-core";

const out = ".private/farm";
const mime = { html: "text/html", js: "text/javascript", css: "text/css", wasm: "application/wasm", png: "image/png", jpg: "image/jpeg", glb: "model/gltf-binary" };
const server = createServer(async (req, res) => {
  const path = new URL(req.url, "http://localhost").pathname;
  try {
    const file = await readFile(path === "/" ? "index.html" : "." + path);
    res.setHeader("Content-Type", path === "/" ? mime.html : mime[path.split(".").pop()] || "application/octet-stream");
    res.end(file);
  } catch { res.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
let browser, page;
try {
  await mkdir(out, {recursive:true});
  browser = await puppeteer.launch({
    executablePath: process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe",
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist"]
  });
  page = await browser.newPage();
  const errors = [];
  page.on("pageerror", e => { console.error(e); errors.push(String(e)); });
  page.on("console", m => { if (m.type() === "error" && !m.text().includes("Failed to load resource")) console.error(m.text()); });
  page.setDefaultTimeout(75000);
  const wait = (fn, ...args) => page.waitForFunction(fn, {}, ...args);
  const click = sel => page.$eval(sel, b => { if(b.disabled) throw Error(b.textContent); b.click(); });
  const ready = () => wait(() => window.renderer?.domElement.isConnected && window.scene && !__isl.sailing && document.querySelector(".isl-cv"));
  const shot = id => page.screenshot({ path: out + "/" + id + ".png" });
  const setup = async side => {
    await page.goto("http://127.0.0.1:" + server.address().port, { waitUntil: "domcontentloaded" });
    await page.waitForSelector(".side");
    await click('.side[data-v="' + side + '"]');
    if (await page.$("#nm")) await click('[data-act="start"][data-l="1"]');
    await page.waitForSelector(".eco-wallet [data-act=myIsland]");
    await page.evaluate(() => {
      const e = POCO_APP.ECO();
      e.carrots = 3000;
      Object.assign(e.inv, { bench:4, rod:1, coop:1, swing:1 });
      e.wear.pet = { head:"ptophat", face:"pglasses", back:"pbag", scarf:"scarf_sky" };
      e.wear.player = { head:"sunhat", face:"glasses", back:"backpack", dress:"dye_mint" };
      POCO_APP.save();
    });
  };
  await page.evaluateOnNewDocument(photos => {

    localStorage.setItem("pocoapoco.test", "1");
    navigator.serviceWorker.register = () => Promise.reject(new Error("Test"));
    window.__THREE_DEVTOOLS__ = new EventTarget();
    window.node = name => scene.getObjectByName(name);
    __THREE_DEVTOOLS__.addEventListener("observe", ({ detail }) => {
      if (!detail.isWebGLRenderer) return;
      window.renderer = detail;
      window.scene = null;
      const render = renderer.render;
      renderer.render = (scene, camera) => {
        window.scene = scene;
        window.camera = camera;
        if (!photos) detail.shadowMap.enabled = false;
        render.call(detail, scene, camera);
      };
    });
  }, true);
  await page.setViewport({width: 980, height: 750});
  await setup("en");
  await click('[data-act=shop]');
  await click('[data-cat=farm]');
  for (const id of ["hutch", "rabbit", "feed"]) await click('[data-act=buy][data-id='+id+']');
  await click('[data-page=farm]');
  await click('[data-pen=hutch] [data-care=fill]');
  const state = () => page.evaluate(() => POCO_APP.ECO().farm.pens.hutch);
  assert.equal((await state()).stock,1);
  await page.evaluate(() => {
    POCO_APP.ECO().placed.push({uid:"test",id:"hutch",x:-2,z:1});
    POCO_APP.save();
  });
  await click('[data-act=island]');
  await ready();
  assert.ok(await page.evaluate(() => !!node("item_rabbit")));
  await shot("first");
  console.log("Farm purchase, feeding and live island OK");
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  server.close();
}
