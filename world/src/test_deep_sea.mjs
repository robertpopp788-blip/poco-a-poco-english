// Run from the repo root after installing puppeteer-core in world/src.
import { createServer } from "node:http";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { strict as assert } from "node:assert";
import puppeteer from "puppeteer-core";

const out = ".private/deep-sea";
const mime = {
  html: "text/html",
  js: "text/javascript",
  css: "text/css",
  wasm: "application/wasm",
  png: "image/png",
  jpg: "image/jpeg",
  glb: "model/gltf-binary",
};
const server = createServer(async (req, res) => {
  const path = new URL(req.url, "http://localhost").pathname;
  try {
    const file = await readFile(path === "/" ? "index.html" : "." + path);
    res.setHeader("Content-Type", path === "/" ? mime.html : mime[path.split(".").pop()] || "application/octet-stream");
    res.end(file);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
let browser, page;
try {
  await mkdir(out, { recursive: true });
  browser = await puppeteer.launch({
    executablePath: process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe",
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist"],
  });
  page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => {
    console.error(e);
    errors.push(String(e));
  });
  page.on("console", (m) => {
    if (m.type() === "error" && !m.text().includes("Failed to load resource")) console.error(m.text());
  });
  page.setDefaultTimeout(75000);
  const wait = (fn, ...args) => page.waitForFunction(fn, {}, ...args);
  const click = (sel) => page.$eval(sel, (b) => b.click());
  const act = (id) => click("[data-sea=" + id + "]");
  const phase = (id) => wait((id) => document.querySelector(".charter:not([hidden])")?.dataset.phase === id, id);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const shot = (id) => page.screenshot({ path: out + "/" + id + ".png" });
  const dock = async () => {
    await wait(() => !islAction.hidden && islAction.dataset.k === "boat" && document.querySelector(".charter").hidden);
    await click("#islAction");
  };
  const wallet = () => page.evaluate(() => POCO_APP.ECO().carrots);
  await page.evaluateOnNewDocument(() => {
    if (window !== window.top || location.protocol !== "http:") return;
    localStorage.clear();
    localStorage.setItem("pocoapoco.test", "1");
    navigator.serviceWorker.register = () => Promise.reject(new Error("test"));
    window.__THREE_DEVTOOLS__ = new EventTarget();
    window.samples = [];
    __THREE_DEVTOOLS__.addEventListener("observe", ({ detail: r }) => {
      if (!r.isWebGLRenderer) return;
      const render = r.render;
      r.render = (scene, cam) => {
        render.call(r, scene, cam);
        window.scene = scene;
        if (scene.name === "open_ocean")
          samples.push([
            performance.now(),
            r.info.render.calls,
            r.info.render.triangles,
            document.querySelector(".charter").dataset.phase,
          ]);
      };
    });
  });
  async function setup(night) {
    await page.setViewport(
      night ? { width: 1120, height: 760 } : { width: 390, height: 844, isMobile: true, hasTouch: true }
    );
    await page.goto("http://127.0.0.1:" + server.address().port + "/?time=" + (night ? "23:00" : "12:00"), {
      waitUntil: "domcontentloaded",
    });
    await page.waitForSelector(".side");
    await click(".side[data-v=en]");
    if (await page.$("#nm")) await click('[data-act=start][data-l="1"]');
    await page.waitForSelector(".eco-wallet");
    if (process.env.JOBS_JS && !(await page.evaluate(() => !!window.POCO_JOBS)))
      await page.addScriptTag({ path: process.env.JOBS_JS });
    await page.evaluate((night) => {
      Date.prototype.getHours = () => (night ? 23 : 12);
      const e = POCO_APP.ECO();
      e.carrots = 500;
      e.inv.rod = 1;
      POCO_PETS.adopt(e, "kitten", POCO_APP.today());
      if (!window.POCO_JOBS) {
        let workers = [];
        window.POCO_JOBS = {
          working: () => workers,
          hire(pet, job) {
            workers = [{ pet, job }];
            return true;
          },
        };
      }
      const rng = Math.random;
      Math.random = () => (document.querySelector(".charter")?.dataset.phase === "strike" ? (night ? 0.17 : 0.01) : rng());
      POCO_APP.island({ home: true });
    }, night);
    await wait(() => window.scene?.getObjectByName("la_reina"));
    if (!night) {
      await shot("home");
      await click(".isl-lab[data-k=charter]");
      await page.waitForSelector("#islAction[data-k=charter]:not([hidden])");
      await click("#islAction");
      await phase("preview");
      assert.ok(!(await page.$("[data-sea=board]")));
      await act("dock");
    } else await click("[data-k=boat]");
    await dock();
    await sleep(450);
    await shot(night ? "desktop-dock" : "dock");
    await click("[data-w=charter]");
    await phase("preview");
    assert.ok(!(await page.$("[data-sea=board]")));
    await shot(night ? "night-closed" : "closed");
    await act("dock");
    await dock();
    assert.ok(await page.evaluate(() => POCO_JOBS.hire("kitten", "fisher")));
    const cash = await wallet();
    await page.evaluate(() => (POCO_APP.ECO().carrots = 24));
    await click("[data-w=charter]");
    await phase("preview");
    assert.ok(!(await page.$("[data-sea=board]")));
    await act("dock");
    await dock();
    await page.evaluate((n) => (POCO_APP.ECO().carrots = n), cash);
    await click("[data-w=charter]");
    await phase("preview");
    await wait(() => !!scene.getObjectByName("pet_kitten"));
    await shot(night ? "night" : "captain");
  }
  async function win(night) {
    const before = await wallet();
    await act("board");
    await phase("out");
    await sleep(1800);
    await shot(night ? "moonlight" : "departure");
    await phase("troll");
    await shot(night ? "night-troll" : "troll");
    await phase("strike");
    await phase("fight");
    const s = night ? "night-" : "";
    // Drive real touch/keyboard events from the visible cue.
    const target = await page.$eval("[data-sea=reel]", (b) => {
      const r = b.getBoundingClientRect();
      return [r.x + r.width / 2, r.y + r.height / 2];
    });
    let down = false,
      jumped = false;
    for (;;) {
      const [p, run] = await page.$eval(".charter", (b) => [b.dataset.phase, b.dataset.run === "true"]);
      if (p !== "fight") break;
      if (down === run) {
        down = !run;
        if (night) await page.keyboard[down ? "down" : "up"]("Space");
        else if (down) await page.touchscreen.touchStart(...target);
        else await page.touchscreen.touchEnd();
      }
      if (run && !jumped) {
        jumped = true;
        await sleep(470);
        await shot(s + "jump");
      }
      await sleep(70);
    }
    if (down) {
      if (night) await page.keyboard.up("Space");
      else await page.touchscreen.touchEnd();
    }
    await phase("photo");
    await shot(s + "photo");
    const saved = await page.evaluate(() => {
      let url;
      const fn = HTMLAnchorElement.prototype.click;
      HTMLAnchorElement.prototype.click = function () {
        url = this.href;
      };
      try {
        document.querySelector("[data-sea=photo]").click();
      } finally {
        HTMLAnchorElement.prototype.click = fn;
      }
      return url;
    });
    assert.match(saved, /^data:image\/png;base64,/);
    await writeFile(out + "/" + s + "keepsake.png", Buffer.from(saved.split(",")[1], "base64"));
    const id = night ? "swordfish" : "blue_marlin";
    assert.equal(await page.evaluate((id) => POCO_APP.ECO().fish[id], id), 1);
    assert.equal(await wallet(), before - 25);
    await act(night ? "keep" : "release");
    await phase("back");
    await dock();
    assert.ok(
      await page.evaluate((n) => (n ? POCO_APP.ECO().inv.sea_meal >= 1 : POCO_APP.ECO().offshore.stars === 3), night)
    );
    const perf = await page.evaluate(() => {
      const a = samples.filter((r) => r[3] === "fight");
      const med = (values) => values.sort((a, b) => a - b)[Math.floor(values.length / 2)];
      return {
        frames: a.length,
        draws: med(a.map((r) => r[1])),
        triangles: med(a.map((r) => r[2])),
        medianMs: med(a.slice(1).map((r, i) => r[0] - a[i][0])),
      };
    });
    console.log("Landed", id, perf);
    assert.ok(perf.draws < 40 && perf.triangles < 100000);
  }
  await setup(false);
  await win(false);
  const balance = await wallet();
  await click("[data-w=charter]");
  await act("board");
  await phase("fight");
  await page.keyboard.down("Space");
  await phase("lost");
  await page.keyboard.up("Space");
  await shot("lost");
  await act("return");
  await dock();
  assert.equal(await wallet(), balance - 25);
  await click("[data-w=charter]");
  await phase("preview");
  assert.ok(!(await page.$("[data-sea=board]")));
  assert.equal(await page.evaluate(() => POCO_APP.ECO().offshore.trips), 2);
  await act("dock");
  await dock();
  await page.evaluate(() => { POCO_APP.ECO().offshore.date = "2000-01-01"; });
  await click("[data-w=charter]");
  await phase("preview");
  assert.ok(await page.$("[data-sea=board]"));
  await act("album");
  await page.waitForSelector(".sea-wall");
  await page.$eval(".sea-wall", (el) => el.scrollIntoView());
  await shot("wall");
  console.log("Line snapped, no refund, third booking blocked");
  await setup(true);
  await win(true);
  await page.evaluate(() => POCO_SHOP.album());
  const meals = await page.evaluate(() => POCO_APP.ECO().inv.sea_meal);
  await click("[data-act=seaMeal]");
  assert.equal(await page.evaluate(() => POCO_APP.ECO().inv.sea_meal), meals - 1);
  assert.deepEqual(errors, []);
  console.log("Deep-sea tests passed");
} catch (err) {
  if (page) {
    console.error(
      await page.evaluate(() => ({
        text: document.body.innerText.slice(0, 600),
        pos: window.__isl?.p,
        phase: document.querySelector(".charter")?.dataset.phase,
      }))
    );
    await page.screenshot({ path: out + "/error.png" });
  }
  throw err;
} finally {
  await browser?.close();
  server.close();
}
