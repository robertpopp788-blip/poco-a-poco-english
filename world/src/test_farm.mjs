import { pressAction } from "./test_action.mjs";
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
  page.setDefaultTimeout(35000);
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
  await page.evaluate(()=>POCO_APP.island({home:true}));
  await ready();
  assert.ok(await page.evaluate(() => !!node("item_rabbit")));
  const tapPen = async () => {
    const [x, y] = await page.evaluate(() => {
      const p = node("item_hutch").position.clone().setY(.6).project(camera);
      return [(1+p.x)*innerWidth/2,(1-p.y)*innerHeight/2];
    });
    await page.mouse.click(x,y);
    await page.evaluate(pressAction,"hutch");
    await page.waitForSelector(".farm-dialog", { timeout: 4000 });
  };
  await tapPen();
  await click('[data-care=feeder]');
  await click('[data-care=fill]');
  assert.equal((await state()).stock,3);
  await page.setViewport({width:390,height:740});
  await shot("pen");
  await click('.farm-dialog form button');
  const advance = async n => {
    await page.evaluate(n => {
      const key = "pocoapoco.v1", s = JSON.parse(localStorage.getItem(key));
      const d = Date.parse(s.eco.farm.date) - n*86400000;
      s.eco.farm.date = new Date(d).toISOString().slice(0,10);
      localStorage.setItem(key, JSON.stringify(s));
    },n);
    await page.reload({waitUntil:"domcontentloaded"});
    await page.waitForSelector(".eco-wallet");
  };
  await advance(4);
  assert.equal((await state()).animals[0].hunger,1);
  assert.equal((await state()).ready,3);
  await click('[data-act=myIsland]');
  await ready();
  await tapPen();
  await click('[data-care=collect]');
  assert.equal(await page.evaluate(() => POCO_APP.ECO().inv.fluff),3);
  assert.equal((await state()).ready,0);
  await click('.farm-dialog form button');
  await advance(1);
  assert.equal((await state()).animals[0].hunger,2);
  assert.ok(await page.$(".farm-alert"));
  await click('[data-act=myIsland]');
  await ready();
  assert.ok(await page.$(".isle-tools .farm-alert"));
  await shot("hungry");
  await advance(1);
  assert.equal((await state()).animals.length,0);
  assert.ok(await page.evaluate(() => POCO_APP.ECO().diary.some(note => note.en.includes("In memory"))));
  assert.ok(await page.$(".farm-dialog"),"missing memorial");
  await shot("memorial");
  await click(".farm-dialog form button");
  await wait(() => !POCO_APP.ECO().farm.losses.length);
  await click('[data-act=myIsland]');
  await ready();
  assert.ok(await page.evaluate(() => !node("item_rabbit")));
  await page.setViewport({width:1400,height:910});
  await page.evaluate(() => {
    const e = POCO_APP.ECO(), F = POCO_FARM;
    e.land.size = 4;
    e.placed = [];
    const buy = (id, pen) => F.buy(e, ISLAND_CATALOG.items.find(it => it.id === id), pen);
    for (const [id,x,z,n] of [
      ["barn",-5.5,-2,1], ["coop",5.5,-2,3], ["hutch",-2.5,0,2], ["duckhouse",3.5,.5,2],
      ["sheeppen",-4,3.5,2], ["goatpen",6.5,2,2], ["pigsty",-.5,4,2]
    ]) {
      buy(id);
      e.placed.push({uid:id,id,x,z});
      for (let i=0;i<n;i++) buy(F.species[id].id);
      if (id === "coop") {
        e.coop.eggs.forEach(egg => egg.laid="2000-01-01");
        F.hatch(e);
      }
      buy("feeder",id);
      buy("feed");
      F.fill(e,id);
    }
    POCO_APP.save();
    POCO_APP.island({home:true});
  });
  await ready();
  await wait(() => !!node("item_cow"));
  assert.deepEqual(await page.evaluate(() => Object.values(POCO_FARM.species).filter(it => !node("item_"+it.animal)).map(it=>it.animal)),[]);
  await shot("farm");
  await page.evaluate(() => POCO_SHOP.farm());
  await shot("farm-page");
  console.log("Farm purchase, feeding and live island OK");
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  server.close();
}
