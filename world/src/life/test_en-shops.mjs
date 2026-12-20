// From the repo root after build.sh js. Before integration serve the shared
// shop engine straight from its branch, without changing index.html or sw.js.
import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { readFile, mkdir } from "node:fs/promises";
import { createServer } from "node:http";
import puppeteer from "puppeteer-core";

const dir = ".private/life/en-shops";
await mkdir(dir, { recursive: true });
const mime = { html:"text/html", js:"text/javascript", css:"text/css", glb:"model/gltf-binary",
  png:"image/png", jpg:"image/jpeg", wasm:"application/wasm", mp3:"audio/mpeg", json:"application/json" };
const index = await readFile("index.html", "utf8");
const fallback = ["shops", "npc"].filter(area => !index.includes("life/"+area+".js"));
const server = createServer(async (req, res) => {
  try {
    const path = new URL(req.url, "http://localhost").pathname.slice(1) || "index.html";
    if (!/^[\w./-]+$/.test(path) || path.includes("..")) throw Error();
    const area = fallback.find(a => path === "life/"+a+".js" || path === "life/"+a+".css");
    const data = area
      ? execFileSync("git", ["show", "t3/life-"+area+":" + path])
      : await readFile(path);
    res.setHeader("Content-Type", mime[path.split(".").pop()] || "application/octet-stream");
    res.end(data);
  } catch { res.writeHead(404).end(); }
});
await new Promise(r => server.listen(0, "127.0.0.1", r));
let browser;
try {
  browser = await puppeteer.launch({
    executablePath: process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe",
    args: ["--enable-unsafe-swiftshader","--ignore-gpu-blocklist"],
    timeout: 120000, protocolTimeout: 180000
  });
  const page = await browser.newPage(), errors = [];
  page.setDefaultTimeout(90000);
  page.on("pageerror", e => { errors.push(e.message); console.error(e); });
  page.on("console", m => {
    if (m.type() === "error" && !m.text().includes("Failed to load resource")) console.error(m.text());
  });
  await page.setRequestInterception(true);
  page.on("request", r => /^(https:|http:\/\/(?!127\.0\.0\.1))/.test(r.url()) ? r.abort() : r.continue());
  await page.evaluateOnNewDocument(() => {
    localStorage.clear();
    localStorage.setItem("pocoapoco.test", "1");
    navigator.serviceWorker.register = () => Promise.reject(Error("test"));
    const Clock = Date;
    window.testHour = 12;
    window.testDay = 16;
    window.Date = class extends Clock {
      constructor(...args) { super(...(args.length ? args : [2026,11,testDay,testHour,10])); }
    };
    // Follow the same THREE observer used by test_home.mjs, including nested scenes.
    window.__THREE_DEVTOOLS__ = new EventTarget();
    __THREE_DEVTOOLS__.addEventListener("observe", ({ detail }) => {
      if (!detail.isWebGLRenderer) return;
      const render = detail.render;
      detail.render = (scene, camera) => {
        if (scene.name.startsWith("shop_")) {
          window.inside = scene;
          window.cam = camera;
        }
        render.call(detail, scene, camera);
        if (scene === window.inside) {
          const { calls, triangles } = detail.info.render;
          window.draws = { calls, triangles };
        }
      };
    });
  });
  const wait = (fn,...args) => page.waitForFunction(fn, {}, ...args);
  const shot = name => page.screenshot({ path: dir + "/" + name + ".png" });
  const click = sel => page.$eval(sel, b => b.click());
  const tick = () => page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
  const tap = async (x,y,z) => {
    const [px,py] = await page.evaluate((x,y,z) => {
      const p = cam.position.clone().set(x,y,z).project(cam);
      const box = document.querySelector(".isl-cv").getBoundingClientRect();
      return [box.left+(p.x+1)*box.width/2, box.top+(1-p.y)*box.height/2];
    },x,y,z);
    await page.mouse.click(px,py);
    await tick();
  };
  const line = () => page.$eval(".village-interior output", o => o.textContent);
  const go = async id => {
    await page.evaluate(id => {
      const c = __isl.life;
      const door = c.root.getObjectByName("shopDoor_"+id);
      if (!door) throw Error("No entrance for " + id);
      c.player.position.copy(door.position);
      c.player.position.z += 3;
    },id);
    await wait(id => [...document.querySelectorAll(".life-tag")].some(b =>
      !b.hidden && b.textContent.startsWith(POCO_LIFE_SHOPS.view(id).en)), id);
    assert.equal(await page.evaluate(() => [...document.querySelectorAll(".isl-lab,.life-tag")].filter(b => b.checkVisibility({visibilityProperty:true})).length), 1, "one nearby entrance marker");
    if (id === "cafe" && await page.evaluate(() => testHour === 12)) {
      // Exercise the model hitbox as well as the nearby sign buttons.
      await wait(() => Math.abs(__isl.life.camera.position.x-__isl.life.player.position.x) < .05);
      await shot("village");
      const [x,y] = await page.evaluate(() => {
        const c = __isl.life, v = c.root.getObjectByName("shopDoor_cafe").position.clone();
        v.y = 1.1;
        v.project(c.camera);
        return [(1+v.x)*innerWidth/2, (1-v.y)*innerHeight/2];
      });
      await page.mouse.click(x,y);
      return;
    }
    await page.evaluate(id => {
      const name = POCO_LIFE_SHOPS.view(id).en;
      const label = [...document.querySelectorAll(".life-tag")].find(b => b.textContent.startsWith(name));
      if (!label || label.hidden) throw Error("No sign for " + name);
      label.click();
    },id);
  };
  for (const side of ["en","geo"]) {
    await page.setViewport({ width: 970, height: 800 });
    await page.goto("http://127.0.0.1:" + server.address().port, { waitUntil:"domcontentloaded" });
    for (const area of fallback) {
      await page.addScriptTag({ url:"/life/"+area+".js" });
      await page.addStyleTag({ url:"/life/"+area+".css" });
    }
    await click('[data-v="'+side+'"]');
    if (await page.$('[data-act=start][data-l="1"]')) await click('[data-act=start][data-l="1"]');
    await page.evaluate(() => POCO_APP.island());
    await wait(side => window.__isl?.life?.island === side, side);
    await page.evaluate(() => __isl.life.ready);
    assert.equal(await page.evaluate(() => performance.getEntriesByType("resource").some(r=>r.name.endsWith("en-shops.glb"))), false);
    const ids = side === "en" ? ["cafe","hardware","furniture","petshop"] : ["maps","souvenirs"];
    for (const id of ids) {
      console.log("Entering",id);
      await go(id);
      await wait(id => window.inside?.name === "shop_"+id && document.querySelector(".village-interior[open]"), id);
      await page.evaluate(() => Promise.all(document.querySelector(".village-interior").getAnimations().map(a=>a.finished)));
      await tick();
      await shot(id);
      const stats = await page.evaluate(() => draws);
      console.log(id, stats);
      assert.ok(stats.calls < 50 && stats.triangles < 120000);
      const restingYaw = await page.evaluate(id => inside.getObjectByName(POCO_LIFE_SHOPS.view(id).keeper.id + "_anim").rotation.y, id);
      await tick();
      assert.equal(await page.evaluate(id => inside.getObjectByName(POCO_LIFE_SHOPS.view(id).keeper.id + "_anim").rotation.y, id), restingYaw, "keeper stays still between taps");
      await tap(-2.41,1.53,-2.49);
      await page.waitForSelector(".life-card[open] .npc-card", {visible:true});
      const keeper = await page.evaluate(id => POCO_LIFE_SHOPS.view(id).keeper.id,id);
      assert.equal(await page.$eval(".life-card .npc-card", card => card.dataset.npc), keeper);
      assert.ok(await page.evaluate(k => POCO_LIFE_NPC.met().includes(k), keeper));
      const chat = await page.$eval(".life-card .npc-said", p => p.textContent);
      assert.ok((await line()).includes(chat), await line());
      assert.equal(chat.includes(" · "),side==="en");
      if (id === "cafe") await shot("keeper");
      await click(".life-card [data-life-close]");
      await wait(() => !document.querySelector(".life-card"));
      await tap(-2.55,.58,-1);
      await page.waitForSelector(".lshop[open]");
      assert.ok((await page.$eval(".lshop", d=>d.textContent)).includes(await page.evaluate(id=>POCO_LIFE_SHOPS.view(id).en,id)));
      await page.evaluate(() => POCO_LIFE_SHOPS.close());
      await tick();
      if (id === "cafe") {
        await tap(.05,1.96,-2.32);
        assert.match(await line(),/espresso/);
        await tap(2.32,.7,1.46);
        assert.match(await line(),/comfy/);
        await page.setViewport({ width:390,height:844 });
        await tick();
        await shot("cafe-phone");
        await page.setViewport({ width:970,height:800 });
        await tick();
      } else if (id === "hardware") {
        await tap(-1.03,.57,1.55);
        assert.match(await line(),/carrots.*zanahorias/);
      } else if (id === "furniture") {
        await tap(.51,.66,-2.14);
        assert.match(await line(),/comfy/);
        await tap(3.11,.84,-.68);
        assert.match(await line(),/siesta/);
        await shot("nap");
      } else if (id === "petshop") {
        await page.evaluate(() => {
          window.repeats = 0;
          window.Audio = class extends Audio {
            constructor(src) {
              super(src);
              this.muted = true;
              if (src === "voice/bird.mp3") this.addEventListener("playing", () => window.repeats++);
            }
          };
        });
        await tap(3.09,2,-1.88);
        assert.match(await line(),/Bird! Bird!.*Pájaro/);
        await page.waitForFunction(() => window.repeats === 2, { timeout: 15000 });
      } else if (id === "maps") {
        await tap(.07,2.02,-2.81);
        assert.match(await line(),/Mexico City/);
        await shot("capital");
        await tap(3.38,2.24,-2.81);
        assert.match(await line(),/Tokyo/);
      }
      // The lamp shade is in front of the showroom rug's center.
      await tap(id === "furniture" ? -.52 : 0,.04,.1);
      await page.waitForFunction(() => inside.getObjectByName(__isl.life.player.name).position.length() < .68, { timeout: 20000 })
        .catch(async () => {
          await shot(id+"-walk");
          errors.push([id, await line(), await page.evaluate(() => inside.getObjectByName(__isl.life.player.name).position.toArray())]);
          console.error(errors.at(-1));
        });
      if (id === "cafe") await tap(-4.12,1.7,2.16);
      else if (id === "maps") await page.keyboard.press("Escape");
      else await click(".village-interior [data-exit]");
      await wait(() => !__isl.life.paused && __isl.life.root.visible && !document.querySelector(".village-interior"));
    }
    await page.evaluate(() => { window.testDay = 20; }); // Sunday
    for (const id of ids.filter(k => ["hardware", "furniture", "maps"].includes(k))) {
      await go(id);
      await page.waitForSelector(".lshop[open]");
      assert.equal(await page.$(".village-interior"), null);
      assert.equal(await page.evaluate(id => POCO_LIFE_SHOPS.view(id).why,id), "sunday");
      await page.evaluate(() => POCO_LIFE_SHOPS.close());
    }
    await page.evaluate(() => { window.testDay = 16; window.testHour = 2; });
    await go(ids[0]);
    await page.waitForSelector(".lshop[open]");
    assert.equal(await page.$(".village-interior"),null);
    assert.match(await page.$eval(".lshop", d=>d.textContent),/Closed/);
  }
  assert.deepEqual(errors,[]);
  console.log("All six shops passed");
} finally {
  await browser?.close();
  server.close();
}
