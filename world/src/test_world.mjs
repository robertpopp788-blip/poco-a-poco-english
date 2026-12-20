// From the repo root, run node world/src/test_world.mjs [--photos] after
// installing puppeteer-core alongside the build dependencies in world/src.
import { createServer } from "node:http";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { strict as assert } from "node:assert";
import puppeteer from "puppeteer-core";

const photos = process.argv.includes("--photos");
const out = ".private/island";
const types = { js: "text/javascript", css: "text/css", wasm: "application/wasm", png: "image/png", glb: "model/gltf-binary" };
const server = createServer(async (req, res) => {
  if (req.url === "/") {
    res.setHeader("Content-Type", "text/html");
    return res.end(`<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/styles.css">
      <link rel="stylesheet" href="/world/island.css"><script src="/world/catalog.js"></script>`);
  }
  if (!/^\/(styles\.css|(?:world|art)\/[\w/-]+\.(css|js|wasm|glb|png))$/.test(req.url)) return res.writeHead(404).end();
  try {
    const file = await readFile("." + req.url);
    res.setHeader("Content-Type", types[req.url.split(".").pop()]);
    res.end(file);
  } catch { res.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
let browser, page;
try {
  browser = await puppeteer.launch({
    executablePath: process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe",
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist"]
  });
  page = await browser.newPage();
  const errors = [];
  page.on("pageerror", e => { console.error(e); errors.push(String(e)); });
  page.setDefaultTimeout(90000);
  await page.setViewport({ width: 390, height: 760 });
  await page.goto("http://127.0.0.1:" + server.address().port);
  await page.evaluate(async photos => {
    // Observe the actual bundled scene without exposing renderer internals in the app.
    window.__THREE_DEVTOOLS__ = new EventTarget();
    __THREE_DEVTOOLS__.addEventListener("observe", ({ detail }) => {
      if (!detail.isWebGLRenderer) return;
      window.renderer = detail;
      const render = renderer.render;
      renderer.render = (scene, camera) => {
        window.scene = scene;
        window.camera = camera;
        if (!photos) renderer.shadowMap.enabled = false;
        render.call(renderer, scene, camera);
      };
    });
    const { start } = await import("./world/world3d.js");
    window.run = async (world, player, arrive = false, wear = false) => {
      window.game?.stop();
      window.destination = window.opened = window.scene = null;
      const el = document.createElement("div");
      el.className = "isl";
      document.body.replaceChildren(el);
      const keys = world === "geo" ? ["pres","capus","world","flags","looks"] : ["grammar","translate","speaking","boards"];
      const outfit = { head: "sunhat", face: "glasses", back: "backpack", dress: "dye_mint" };
      window.game = await start(el, {
        world, player, arrive, lang: world === "en" ? "bi" : "en",
        eco: { carrots: 7, inv: { rod: 1 }, wear: { player: wear ? outfit : {} },
          pets: world === "home" ? null : { active: "dragon", owned: [{ id: "dragon" }] } },
        info: () => keys.map(k => ({ k, status: "Ready" })),
        open: k => window.opened = k, sail: to => window.destination = to,
        save() {}, toast() {}, fail(e) { throw e; }
      });
      await new Promise(requestAnimationFrame);
    };
    window.node = name => scene.getObjectByName(name);
  }, photos);
  if (photos) {
    await mkdir(out, { recursive: true });
    const photo = async (id, name, y, distance) => {
      const url = await page.evaluate((name, y, distance) => {
        const subject = name && node(name), world = node("pet").parent;
        const cam = camera.clone();
        if (subject) {
          for (const child of world.children) child.visible = child === subject;
          for (const child of scene.children) if (child.isMesh) child.visible = false;
          renderer.setClearColor(0xfff1d8, 1);
          subject.position.set(0, 0, 0); subject.rotation.set(0, -0.16, 0);
          cam.position.set(0, y+0.33, distance);
        } else {
          node("marker").visible = false;
          node("pet").rotation.y = -0.2;
          node("pet").position.set(1.28, 0, 2.88);
          node("pet_body").parent.position.y = 0;
          cam.position.set(0, 33, distance);
        }
        cam.lookAt(0, y, subject ? 0 : 2);
        cam.aspect = subject ? 1 : 1.25;
        cam.updateProjectionMatrix();
        renderer.setSize(subject ? 480 : 1250, subject ? 480 : 1000, false);
        renderer.render(scene, cam);
        return renderer.domElement.toDataURL();
      }, name, y, distance);
      await writeFile(out + "/" + id + ".png", Buffer.from(url.split(",")[1], "base64"));
      console.log("Rendered", id);
    };
    await page.evaluate(() => run("es", "boy"));
    await page.waitForFunction(() => islBub.classList.contains("on"));
    await page.screenshot({ path: out + "/walk.png" });
    await photo("pueblo", null, 0.4, 38);
    await photo("ajo", "guide", 0.7, 3.6);
    for (const p of ["girl", "boy"]) for (const wear of [false, true]) {
      await page.evaluate((p, wear) => run("home", p, false, wear), p, wear);
      await photo(p + (wear ? "-hat" : ""), "player_" + p, 0.79, 3.05);
    }
    await page.evaluate(() => run("es", "girl"));
    await page.$eval('[data-k="translate"]', b => b.click());
    await page.waitForFunction(() => !__isl.t && !islCard.hidden && islCard.dataset.c === "translate");
    await page.screenshot({ path: out + "/translate.png" });
    await page.evaluate(() => run("en", "boy", true, true));
    await page.waitForFunction(() => !__isl.sailing);
    await page.click('[data-k="boat"]');
    await page.waitForFunction(() => !islCard.hidden && islCard.dataset.c === "boat" && !islCard.getAnimations().length);
    await page.screenshot({ path: out + "/ecocat.png" });
  } else {
    await checkWorlds(page);
  }
  assert.deepEqual(errors, []);
} catch (e) {
  if (page) console.error(await page.evaluate(() => ({ p: window.__isl?.p, t: window.__isl?.t, card: document.querySelector("#islCard")?.innerText })));
  throw e;
} finally {
  await browser?.close();
  server.close();
}

async function checkWorlds(page) {
  const wait = (predicate, ...args) => page.waitForFunction(predicate, {}, ...args);
  const click = sel => page.$eval(sel, b => b.click());
  const walk = async k => {
    if (await page.$("[data-map-open]")) {
      if (await page.$("#islCard:not([hidden]) .isl-compass")) await page.click(".isl-compass");
      else {
        await page.click(".phone-peek");
        await wait(() => islandPhone.open && !islandPhone.getAnimations().length);
        await page.click("[data-map-open]");
      }
      await wait(() => islandPhone.open && !islandPhone.getAnimations().length);
      await page.click('dialog[open] nav [data-trip="' + k + '"]');
    } else await click('[data-w="go"][data-k="' + k + '"]');
    await wait(key => !__isl.t && !islCard.hidden && islCard.dataset.c === key, k);
  };
  for (const world of ["en","geo","es"]) {
    await page.evaluate(world => run(world), world);
    assert.ok(await page.evaluate(p => !!node("player_" + p), world === "en" ? "girl" : "boy"));
    await wait(() => islBub.classList.contains("on"));
    const guide = { en: "bunny", geo: "parrot", es: "ajo" }[world];
    const point = await page.evaluate(kind => {
      const root = node("guide");
      if (!root.getObjectByName("pet_" + kind) || root.position.distanceTo(node("pet").position) < 1.25) return null;
      islBub.classList.remove("on");
      islBub.textContent = "";
      const q = root.position.clone().setY(.9).project(camera);
      return [(1 + q.x) * innerWidth / 2, (1 - q.y) * innerHeight / 2];
    }, guide);
    assert.ok(point);
    await page.mouse.click(...point);
    await wait(() => islBub.classList.contains("on"));
    assert.match(await page.$eval("#islBub", b => b.innerText), { en: /Let.s go to .*Vamos/s, geo: /Pick a game/, es: /Ajo/ }[world]);
  }
  for (const [player, route] of [["girl", ["en","es","geo","en"]], ["boy", ["en","geo","es","en"]]]) {
    for (const [i, world] of route.entries()) {
      const next = route[i+1];
      await page.evaluate((world, player, i) => run(world, player, !!i, world === "en"), world, player, i);
      await wait(() => !__isl.sailing);
      if (i) {
        const file = { en: "src/layout", geo: "src/layout_geo", es: "layout_es" }[world];
        const [x,z] = JSON.parse(await readFile("world/" + file + ".json")).dock[1];
        assert.deepEqual(await page.evaluate(() => __isl.p), [x, +(z-.7).toFixed(2)]);
        assert.ok(await page.evaluate(() => islCard.hidden));
      }
      if (!next) break;
      console.log(world, player, "walking");
      const state = await page.evaluate(player => {
        const body = node("player_" + player + "_body");
        const parts = ["pet_body","pet_arm","pet_earL","pet_earR"];
        const outfit = ["wear_sunhat", "wear_glasses", "wear_backpack"];
        const colors = [];
        body.traverse(o => { if (o.isMesh) colors.push(o.material.color.getHexString()); });
        return {
          guide: node("guide").position.toArray(),
          species: node("pet").userData.name,
          pet: parts.every(n => node(n)) && node("pet").position.toArray(),
          other: !!node(player === "girl" ? "player_boy" : "player_girl"),
          worn: outfit.every(n => body.getObjectByName(n)) && colors.includes("8fd6bf"),
          // Learning islands share the bottom bar, with "My island" in place of Decorate.
          economy: !!document.querySelector('.isle-tools:has(.isle-wallet):has([data-eco="shop"]) [data-eco="home"]') && !document.querySelector('[data-eco="decorate"]')
        };
      }, player);
      assert.ok(state.pet);
      assert.equal(state.species, "pet_dragon");
      assert.equal(state.other, false);
      assert.equal(state.worn, world === "en", "the learning island shows the supplied outfit");
      assert.equal(state.economy, true);
      const start = await page.evaluate(() => __isl.p);
      await page.keyboard.down("ArrowUp");
      await wait(z => __isl.p[1] < z - 0.4, start[1]);
      await page.keyboard.up("ArrowUp");
      const keys = world === "geo" ? ["pres","capus","capeu","flags","looks"] : ["grammar","translate","speaking","boards"];
      for (const k of keys) {
        await walk(k);
        if (world === "es") {
          const [label, title] = await page.evaluate(k => [
            document.querySelector('[data-k="' + k + '"] small').textContent,
            document.querySelector(".isl-stop div span").textContent
          ], k);
          assert.equal(label, title);
        }
        if (k === "capeu") {
          assert.equal(await page.$eval('.isl-lab[data-k="capeu"]', b => b.textContent), "World Capitals");
          assert.equal(await page.$eval(".isl-stop b", b => b.textContent), "World Capitals");
          assert.equal(await page.$eval(".isl-stop span", b => b.textContent), "Europe, Africa");
          assert.equal(await page.$eval(".isl-cs", b => b.textContent), "Ready");
        }
        await click('[data-w="open"]');
        assert.equal(await page.evaluate(() => opened), k === "capeu" ? "world" : k);
      }
      // Returning to a saved lesson can start us at that same door. The dock is
      // always far enough from the last building to measure the pet following.
      const beforeDock = await page.evaluate(() => node("pet").position.toArray());
      await walk("boat");
      await wait(([x,,z]) => {
        const p = node("pet").position;
        return Math.hypot(x-p.x,z-p.z)>2 && Math.hypot(p.x-__isl.p[0],p.z-__isl.p[1])<2.5;
      }, beforeDock);
      assert.deepEqual(await page.evaluate(() => node("guide").position.toArray()), state.guide);
      assert.deepEqual(await page.$$eval("[data-to]", bs => bs.map(b => b.dataset.to)), ["en","geo","es","home"].filter(k => k !== world));
      assert.equal(await page.evaluate(() => !!document.querySelector('[data-w="fish"]')), false);
      console.log(world, player, "sailing to", next);
      await click('[data-to="' + next + '"]');
      await wait(() => destination);
      assert.equal(await page.evaluate(() => destination), next);
    }
  }
  console.log("All player, island and sailing checks passed");
}
