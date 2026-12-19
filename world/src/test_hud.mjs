// Run from the repository root. "before" records the reference build without new UI assertions.
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { strict as assert } from "node:assert";
import puppeteer from "puppeteer-core";

const tag = process.argv[2] || "after", out = ".private/hud/" + tag;
await mkdir(out, { recursive: true });
const server = createServer(async (req, res) => {
  const path = new URL(req.url, "http://localhost").pathname;
  try {
    const data = await readFile(path === "/" ? "index.html" : "." + path);
    res.setHeader("Content-Type", ({html:"text/html", js:"text/javascript", css:"text/css", wasm:"application/wasm", png:"image/png"})[path === "/" ? "html" : path.split(".").pop()] || "application/octet-stream");
    res.end(data);
  } catch { res.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe",
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist"]
});
try {
  const page = await browser.newPage(), errors = [];
  page.setDefaultTimeout(75000);
  page.on("pageerror", e => { console.error(e); errors.push(e.message); });
  await page.evaluateOnNewDocument(() => {
    localStorage.setItem("pocoapoco.test","1");
    navigator.serviceWorker.register = () => Promise.reject(new Error("Test"));
    window.__THREE_DEVTOOLS__ = new EventTarget();
    __THREE_DEVTOOLS__.addEventListener("observe", ({detail}) => {
      if (!detail.isWebGLRenderer) return;
      const render = detail.render;
      detail.render = (scene, camera) => {
        window.scene = scene; window.camera = camera;
        detail.shadowMap.enabled = false;
        render.call(detail, scene, camera);
      };
    });
  });
  const click = sel => page.$eval(sel, b => b.click());
  const wait = fn => page.waitForFunction(fn);
  const delay = ms => new Promise(r => setTimeout(r,ms));
  const check = async name => {
    const issues = await page.evaluate(() => {
      const failures = [], targets = [];
      for (const b of document.querySelectorAll("#isl button, .shop button, .shop summary, .farm-dialog button")) {
        if (document.querySelector("dialog[open]") && !b.closest("dialog[open]")) continue;
        const r = b.getBoundingClientRect(), id = b.dataset.eco || b.dataset.w || b.className;
        if (!r.width || getComputedStyle(b).visibility === "hidden") continue;
        if (b.matches(".isle-tools > button, .mp-open") && b.scrollWidth > b.clientWidth + 1) failures.push([id, "label overflow"]);
        if (r.height < 43.99 || r.width < 43.99) failures.push([id, "target size", r.width, r.height]);
        if (b.closest(".isle-stock,.shop-cats,.shop,.farm-dialog")) continue;
        if (r.left < -1 || r.top < -1 || r.bottom > innerHeight + 1 || r.right > innerWidth + 1) failures.push([id, "clipped"]);
        for (const [a,other] of targets) {
          if (r.left < a.right - .5 && a.left < r.right - .5 && r.top < a.bottom - .5 && a.top < r.bottom - .5) failures.push([id,other,"overlap"]);
        }
        targets.push([r,id]);
      }
      const card = document.querySelector("#islCard:not([hidden])");
      if (card) {
        const p = (scene.getObjectByName("player_girl") || scene.getObjectByName("player_boy")).position.clone().project(camera);
        if ((1 - p.y) * innerHeight / 2 > card.getBoundingClientRect().top - 4) failures.push("covered player");
      }
      return failures;
    });
    assert.deepEqual(issues,[],name);
  };
  const shots = async name => {
    for (const [width,height] of [[390,844],[844,390],[1200,800]]) {
      await page.setViewport({width,height});
      await delay(850);
      await page.screenshot({path: out+"/"+name+"-"+width+".png"});
      if (tag !== "before") await check(name+"-"+width);
      console.log(name,width);
    }
    await page.setViewport({width:390,height:844});
    await delay(400);
  };
  await page.setViewport({width:390,height:844});
  await page.goto("http://127.0.0.1:" + server.address().port, {waitUntil:"domcontentloaded"});
  await page.waitForSelector(".side");
  await click('.side[data-v="en"]');
  if(await page.$("#nm")) await click('[data-act=start][data-l="1"]');
  await page.waitForSelector(".eco-wallet");
  await page.evaluate(() => {
    const e = POCO_APP.ECO(); e.carrots=12345;
    Object.assign(e.inv,{bench:3,rod:1,swing:2});
    POCO_APP.save(); POCO_APP.island();
  });
  await wait(() => !!window.camera && islBub.classList.contains("on"));
  await shots("learn");
  if (tag !== "before" && await page.$("[data-map-open]")) {
    await page.click("[data-eco=more]");
    await page.click(".village-run");
    assert.ok(await page.$('.village-run[aria-pressed="true"]'));
    await page.click("[data-eco=more]");
    await page.click("[data-map-open]");
    await shots("map");
    await page.click("dialog[open] nav [data-trip=translate]");
  } else await click('.isl-lab[data-k="translate"]');
  await wait(() => !__isl.t && !islCard.hidden && islCard.dataset.c === "translate");
  await shots("lesson");
  if (tag !== "before") {
    await page.click("[data-w=dismiss]");
    await delay(400);
    assert.ok(await page.$("#islCard[hidden]"));
  }
  await click('.isl-lab[data-k="boat"]');
  await wait(() => !__isl.t && !islCard.hidden && islCard.dataset.c === "boat");
  await shots("boat");
  await page.evaluate(() => __poco.side("es"));
  if (await page.$('[data-act=start][data-l="1"]')) await click('[data-act=start][data-l="1"]');
  await page.evaluate(() => POCO_APP.island());
  await wait(() => document.querySelector(".isl-es .isle-tools") && islBub.classList.contains("on"));
  await shots("spanish");
  await page.evaluate(() => { __poco.S.settings.island = false; __poco.side("en"); POCO_APP.island({home:true}); });
  await page.waitForSelector("[data-eco=decorate]");
  await shots("home");
  if (tag !== "before") {
    await page.keyboard.down("ArrowRight");
    await wait(() => document.querySelector(".isle-tools.dim"));
    await page.click("[data-w=zin]");
    assert.ok(await page.$(".isle-tools:not(.dim)"));
    await page.keyboard.up("ArrowRight");
    await page.click("[data-w=zout]");
    await page.click("[data-eco=more]");
    await shots("more");
    await page.keyboard.press("Escape");
    assert.ok(await page.$(".isle-more[hidden]"));
    await page.emulateMediaFeatures([{name:"prefers-reduced-motion",value:"reduce"}]);
    await page.click("[data-eco=more]");
    assert.deepEqual(await page.$$eval(".isle-more,.isle-tools", nodes=>nodes.map(n=>n.getAnimations().length)),[0,0]);
    await page.click("[data-eco=more]");
  }
  await click("[data-eco=decorate]");
  await shots("decorate");
  await click("[data-eco=done]");
  await click("[data-eco=shop]");
  await page.waitForSelector(".shop-back");
  await shots("shop");
  if (tag !== "before") {
    await page.select(".shop-strip select", "farm");
    await page.waitForSelector('[data-act="buy"][data-id="hutch"]');
    await page.click('[data-dir="1"]');
    assert.notEqual(await page.$eval(".shop-strip select", s => s.value), "farm");
    await page.click(".shop-links summary");
    await page.click('[data-page="pets"]');
    await page.waitForSelector(".pet-card");
    await shots("care");
    await page.evaluate(() => {
      const e = POCO_APP.ECO();
      for (const id of ["hutch","rabbit","feed"]) POCO_FARM.buy(e, ISLAND_CATALOG.items.find(item => item.id === id));
      POCO_SHOP.pen("hutch", () => {});
    });
    await shots("farm");
    await page.click(".farm-dialog form button");
  }
  assert.deepEqual(errors,[]);
} finally {
  await browser.close();
  server.close();
}
