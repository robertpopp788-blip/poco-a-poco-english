// Run from the repo root after installing puppeteer-core in world/src.
import { createServer } from "node:http";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { strict as assert } from "node:assert";
import puppeteer from "puppeteer-core";

const house = process.argv.includes("--house");
const photos = process.argv.includes("--photos");
const out = ".private/island";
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
  const click = async sel => {
    if (await page.$(".isle-phone:not([open]) .phone-menu " + sel)) await page.click(".phone-peek");
    return page.$eval(sel, b => { if(b.disabled) throw Error(b.textContent); b.click(); });
  };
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
    localStorage.clear();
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
  }, photos || house);
  await page.setViewport(photos ? {width: 960, height: 760} : {width: 390, height: 720});
  async function checks() {
    const tap = async (x,z) => {
      const [px,py] = await page.evaluate((x,z) => {
        const q = camera.position.clone().set(x,0,z).project(camera);
        const rect = renderer.domElement.getBoundingClientRect();
        return [rect.left+(1+q.x)*rect.width/2,rect.top+(1-q.y)*rect.height/2];
      },x,z);
      await page.mouse.click(px,py);
    };
    const board = async () => {
      await click('[data-k="boat"]');
      await wait(() => !__isl.t && !islAction.hidden && islAction.dataset.k === "boat");
      await click("#islAction");
    };
    const sail = async to => {
      await page.evaluate(() => { window.oldIsland = __isl; });
      await click('[data-to="' + to + '"]');
      await wait(() => __isl !== oldIsland && __isl.sailing);
      await ready();
      const layout = { en: "src/layout", geo: "src/layout_geo", es: "layout_es", home: "layout_home" }[to];
      const [x, z] = JSON.parse(await readFile("world/" + layout + ".json")).dock[1];
      assert.deepEqual(await page.evaluate(() => __isl.p), [x, +(z - .7).toFixed(2)]);
    };
    for (const [side, pet] of [["en","bunny"],["geo","parrot"],["es","ajo"]]) {
      await setup(side);
      await click("[data-act=myIsland]");
      await ready();
      const state = await page.evaluate(() => ({
        pet: node("pet").userData.name,
        wear: ["wear_sunhat","wear_glasses","wear_backpack","wear_pglasses","wear_pbag","wear_ptophat"].every(name => !!node(name)),
        bilingual: / · /.test(isl.innerText)
      }));
      assert.deepEqual(state, {pet:"pet_"+pet, wear:true, bilingual:side==="en"});
      console.log(side, "home, wear and language OK");
      await shot("mobile-"+side);
      if (side === "en") {
        await page.setViewport({width:960,height:450});
        for (let size=1;size<=4;size++) {
          if (size>1) {
            await click("[data-eco=shop]");
            await click("[data-cat=land]");
            const locks = await page.$$eval("[data-act=buy]", list => list.map(b => b.disabled));
            assert.deepEqual(locks,[2,3,4].map(n => n!==size));
            await click("[data-id=land"+size+"]");
            assert.equal(await page.evaluate(() => POCO_APP.ECO().carrots), [3000,2750,2150,950][size-1]);
            await click(".shop-back");
            await ready();
          }
          assert.deepEqual(await page.evaluate(() => [1,2,3,4].map(n=>node("land_"+n).visible)),[1,2,3,4].map(n=>n<=size));
          await click("[data-eco=decorate]");
          await click("[data-eco=bench]");
          await wait(() => camera.position.y>24 && renderer.domElement.width === renderer.domElement.clientWidth && !app.getAnimations().length);
          const points = [4,7.5,10,12.5,15.5];
          for (const [x,z] of [[0,-3.5],[points[size],-1.5],[0,0]]) {
            await tap(x,z);
            assert.ok(await page.$eval("[data-eco=place]",b=>b.disabled), "blocked "+x+","+z);
          }
          await tap(points[size-1],-1.5);
          await click("[data-eco=rotate]");
          await click("[data-eco=place]");
          await click("[data-eco=done]");
          const placed = await page.evaluate(() => POCO_APP.ECO().placed);
          assert.equal(placed.length,size);
          assert.equal(placed.at(-1).x,points[size-1]);
          assert.equal(placed.at(-1).rot,Math.PI/2);
          assert.ok(!("w" in placed.at(-1)));
          console.log("Tier",size,"purchase, visibility and placement OK");
        }
        await page.evaluate(() => {
          const e = POCO_APP.ECO();
          e.coop.eggs.push({laid:"2000-01-01"});
          POCO_FARM.hatch(e);
        });
        await click("[data-eco=shop]");
        await click("[data-page=bag]");
        await click("[data-act=place][data-id=coop]");
        await ready();
        await wait(() => camera.position.y>24 && renderer.domElement.width === renderer.domElement.clientWidth && !app.getAnimations().length);
        await tap(-3,1);
        await click("[data-eco=place]");
        await click("[data-eco=done]");
        assert.ok(await page.evaluate(() => !!node("item_chicken")));
        await wait(() => POCO_APP.ECO().diary.length > 0);
        console.log("Coop, chicken and companion diary OK");
        await page.setViewport({width:390,height:720});
      }
      await board();
      await shot("boat-"+side);
      assert.ok(await page.$("[data-w=charter]"));
      if (side === "en") {
        await click("[data-w=fish]");
        await wait(() => !document.querySelector(".isle-bite").hidden);
        await click(".isle-bite");
        assert.equal(await page.evaluate(() => Object.values(POCO_APP.ECO().fish)[0]),1);
        console.log("Fishing OK");
        await wait(() => !islAction.hidden && islAction.dataset.k==="boat");
        await click("#islAction");
      } else assert.ok(!await page.evaluate(() => / · /.test(isl.innerText)));
      await sail(side);
      assert.equal(await page.evaluate(() => POCO_APP.side()),side);
      assert.equal(await page.$$eval(".isl-lab",list=>list.length),side === "geo" ? 6 : 5);
      assert.equal(await page.evaluate(() => node("pet").userData.name),"pet_"+pet);
      assert.ok(await page.evaluate(p => !!node("guide").getObjectByName("pet_"+p),pet));
      // The learning island phone offers "My island" and never opens decorating or fishing here.
      assert.ok(await page.$('.isle-tools [data-eco="home"]') && !await page.$('[data-eco="decorate"], .isle-cast'));
      await shot("learn-"+side);
      await board();
      assert.ok(!await page.$("[data-w=fish]"));
      await sail("home");
      assert.equal(await page.evaluate(() => node("pet").userData.name),"pet_"+pet);
      console.log(side,"sailing both directions OK");
    }
    await page.evaluate(() => {
      window.guest = {land:{size:3},placed:[{id:"swing",x:10,z:-1.5}],inv:{rod:1}};
      window.beforeVisit = JSON.stringify(guest);
      POCO_APP.island({visit:{name:"Friend",eco:guest,heart:()=>true}});
    });
    await ready();
    assert.ok(await page.evaluate(() => node("land_3").visible && !node("land_4").visible && !!node("item_swing")));
    assert.ok(!await page.$("[data-eco=decorate], [data-eco=shop], .isle-wallet, [data-k=charter]"));
    await click("[data-eco=heart]");
    await board();
    assert.deepEqual(await page.$$eval("[data-to]",list=>list.map(b=>b.dataset.to)),["home"]);
    assert.ok(!await page.$("[data-w=fish], [data-w=charter]"));
    await shot("visit");
    await sail("home");
    assert.ok(await page.evaluate(() => JSON.stringify(guest)===beforeVisit && !node("land_2").visible && !node("item_swing")));
    console.log("Read-only visit and return OK");
    await page.evaluate(() => {
      const e = POCO_APP.ECO();
      e.land = {islet:true};
      e.placed = [{id:"bench",x:10,z:-1.5,w:"es"},{id:"bench",x:20,z:0,w:"en"}];
      POCO_APP.island({home:true});
    });
    await ready();
    const migrated = await page.evaluate(() => POCO_APP.ECO());
    assert.equal(migrated.land.size,4);
    assert.equal(migrated.inv.bench,4);
    assert.deepEqual(migrated.placed,[{id:"bench",x:10,z:-1.5}]);
    console.log("Legacy land and inventory OK");
  }
  if (house) {
    const { checkHouse } = await import("./test_house.mjs");
    await checkHouse({ page, setup, ready, wait, click, shot });
  } else if (photos) {
    const render = async (id, kind) => {
      const url = await page.evaluate(kind => {
        const cam = camera.clone(), pet = node("pet");
        const size = renderer.getSize({set(x,y){return [x,y];}});
        const original = pet.rotation.y;
        const portrait = kind === "pet" || kind === "back";
        if (portrait) {
          pet.rotation.y = kind === "pet" ? -.1 : Math.PI-.35;
          const {x,y,z} = pet.position;
          cam.position.set(x, y+1.25, z+4.1);
          cam.lookAt(x,y+.95,z);
        } else {
          cam.position.set(0, 33, 33);
          cam.lookAt(0, 0, 3.75);
        }
        cam.aspect = portrait ? 1 : 1.27;
        cam.updateProjectionMatrix();
        renderer.setSize(portrait ? 400 : 1270, portrait ? 400 : 1000, false);
        renderer.render(scene, cam);
        const image = renderer.domElement.toDataURL();
        renderer.setSize(...size, false);
        pet.rotation.y = original;
        return image;
      }, kind);
      await writeFile(out + "/" + id + ".png", Buffer.from(url.split(",")[1], "base64"));
      console.log("Rendered", id);
    };
    for (const side of ["en","geo","es"]) {
      await setup(side);
      await click("[data-act=myIsland]");
      await ready();
      await wait(() => islBub.classList.contains("on"));
      await shot("home-" + side);
      await render("pet-" + side, "pet");
      await render("back-" + side, "back");
      await page.evaluate(() => { POCO_APP.ECO().wear.pet.head="pbow"; POCO_APP.island({home:true}); });
      await ready();
      await render("bow-" + side, "pet");
      if (side !== "en") continue;
      for (let size = 1; size <= 4; size++) {
        if (size > 1) {
          await click("[data-eco=shop]");
          await click("[data-cat=land]");
          await click("[data-id=land" + size + "]");
          await click(".shop-back");
          await ready();
        }
        await wait(() => renderer.domElement.width === renderer.domElement.clientWidth && !app.getAnimations().length);
        await render("land" + size, "land");
      }
      // A furnished example also exercises the larger lawn and animated props.
      await page.evaluate(() => {
        const e = POCO_APP.ECO();
        const items = [
          ["bench", -3, .5], ["mailbox", 1.5, -1], ["picnic", -3, 4], ["umbrella", -4.5, 2.5],
          ["pond", -8, 1], ["cherry", -10, -1], ["lantern", -6, 1.5], ["hammock", -8.5, 4.5],
          ["swing", 5, 2], ["trampoline", 9, 4], ["slide", 10, .5], ["kite", 11, 6],
          ["coop", 6, -4.5], ["carrots", 9, -3.5], ["carrots", 11.5, -3.5],
          ["windmill", -6, -7], ["sunflower", -7, -5.5], ["sunflower", -6, -5.5],
          ["sunflower", -5, -5.5], ["flowerbed", 3, .5], ["flowerbed", -1.5, 1.5],
          ["campfire", -2, 8], ["lantern", 0, 6], ["banner", -5, 7.5], ["hottub", 5, 7]
        ];
        e.placed = items.map(([id,x,z],i) => ({id,x,z,rot:0,uid:String(i)}));
        POCO_FARM.sync(e, POCO_APP.today());
        e.coop.eggs = Array.from({length:3}, () => ({laid:"2000-01-01"}));
        POCO_FARM.hatch(e);
        e.farm.pens.coop.animals.forEach((bird,i) => bird.color = ["brown","white","gold"][i]);
        POCO_APP.island({home:true});
      });
      await ready();
      await render("decorated", "land");
    }
  } else {
    await checks();
  }
  assert.deepEqual(errors, []);
} catch (err) {
  if (page) {
    console.error(await page.evaluate(() => ({ text:document.body.innerText.slice(0,450), pos:window.__isl?.p, goal:window.__isl?.goal, sailing:window.__isl?.sailing })));
    await page.screenshot({path:out+"/error.png"});
  }
  throw err;
} finally {
  await browser?.close();
  server.close();
}
