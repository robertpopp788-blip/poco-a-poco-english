import { pressAction } from "../test_action.mjs";
// From the root after bash world/src/build.sh js. Uses the same Chrome, scene
// observer and stub API as test_world.mjs. Pass --swift for software WebGL.
import puppeteer from "puppeteer-core";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile, writeFile, mkdir } from "node:fs/promises";

const out = ".private/life/es-folk";
await mkdir(out, { recursive: true });
const types = {
  js: "text/javascript",
  css: "text/css",
  wasm: "application/wasm",
  glb: "model/gltf-binary",
  png: "image/png",
};
const server = createServer(async (req, res) => {
  const path = req.url.split("?")[0];
  if (path === "/") {
    res.setHeader("Content-Type", "text/html");
    return res.end(
      '<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/world/island.css"><script src="/world/catalog.js"></script><div class="isl"></div>',
    );
  }
  if (!/^\/(styles\.css|(?:world|art)\/[\w/-]+\.(css|js|wasm|glb|png))$/.test(path)) return res.writeHead(404).end();
  try {
    const data = await readFile("." + path);
    res.setHeader("Content-Type", types[path.split(".").pop()]);
    res.end(data);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
let browser;
try {
  browser = await puppeteer.launch({
    executablePath: process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe",
    args: process.argv.includes("--swift")
      ? ["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist"]
      : [],
  });
  const page = await browser.newPage(),
    errors = [];
  const wait = async (fn, ...args) => {
    try {
      await page.waitForFunction(fn, { timeout: 45000 }, ...args);
    } catch (e) {
      console.error(
        "Waiting for",
        String(fn),
        await page.evaluate(() => [
          ctx.camera.position.toArray(),
          ctx.player.position.toArray(),
          bubbles(),
          ctx.paused,
        ]),
      );
      throw e;
    }
  };
  page.on("pageerror", (e) => {
    errors.push(String(e));
    console.error(e);
  });
  page.on("console", (m) => {
    if (m.type() === "error") {
      errors.push(m.text());
      console.error(m.text());
    }
  });
  await page.setViewport({ width: 880, height: 640 });
  page.on("response", (res) => {
    if (res.status() >= 400) console.error(res.url());
  });
  await page.goto("http://127.0.0.1:" + server.address().port + "/?time=13:18");
  await page.evaluate("window.perform=("+pressAction.toString()+")");
  await page.evaluate(async () => {
    window.__THREE_DEVTOOLS__ = new EventTarget();
    __THREE_DEVTOOLS__.addEventListener("observe", ({ detail }) => {
      if (detail.isWebGLRenderer) window.renderer = detail;
    });
    const { start } = await import("/world/world3d.js");
    window.run = async (world) => {
      window.game?.stop();
      const el = document.querySelector(".isl");
      window.game = await start(el, {
        world,
        player: "boy",
        lang: "en",
        eco: { carrots: 8, inv: {} },
        info: () => ["grammar", "translate", "speaking", "boards"].map((k) => ({ k, status: "Ready" })),
        open() {},
        sail() {},
        save() {},
        toast() {},
        fail(e) {
          throw e;
        },
      });
      window.ctx = await new Promise((r) => { const f = () => (window.__isl?.life ? r(__isl.life) : setTimeout(f, 50)); f(); }); // island life mounts after the first paint
      window.obj = (name) => ctx.root.getObjectByName(name);
      // Preserve short-lived reactions even if a busy renderer stalls between polls.
      const utterances = [];
      const say = ctx.say;
      ctx.say = (who, text, ms) => {
        utterances.push(text);
        return say(who, text, ms);
      };
      window.bubbles = () => utterances.join(" ");
      window.played = false;
      ctx.onTick(() => {
        if (obj("es_horn")?.position.y > 0.8) window.played = true;
      });
      window.move = (x, z) => ctx.player.position.set(x, 0, z);
      window.tap = async (name, x = 0, y = 1, z = 0) => {
        const o = obj(name),
          pt = o.localToWorld(ctx.player.position.clone().set(x, y, z)).project(ctx.camera);
        const cv = renderer.domElement,
          r = cv.getBoundingClientRect();
        const coords = { clientX: r.left + (r.width * (1 + pt.x)) / 2, clientY: r.top + (r.height * (1 - pt.y)) / 2 };
        for (const type of ["pointerdown", "pointerup"]) cv.dispatchEvent(new PointerEvent(type, coords));
        await window.perform(name==="es_corn_cart" ? name : null);
      };
    };
    await run("es");
  });
  await wait(() => obj("es_guitar"));
  const photo = async (name, x, y, z, up, d) => {
    const url = await page.evaluate(
      ([name, x, y, z, up, d]) => {
        const c = ctx.camera.clone();
        const hidden = [];
        if (name !== "trajinera" && name !== "plaza") {
          for (const obj of [ctx.player, ctx.pet])
            if (obj.visible) {
              obj.visible = false;
              hidden.push(obj);
            }
        }
        c.position.set(x, y + up, z + d);
        c.lookAt(x, y, z);
        c.updateProjectionMatrix();
        renderer.render(ctx.scene, c);
        for (const obj of hidden) obj.visible = true;
        return renderer.domElement.toDataURL();
      },
      [name, x, y, z, up, d],
    );
    await writeFile(out + "/" + name + ".png", Buffer.from(url.split(",")[1], "base64"));
    console.log(name);
  };
  await photo("plaza", 0, 1, 0, 8.7, 11);
  assert.equal(
    await page.evaluate(() => ctx.root.children.filter((o) => o.name.startsWith("es_") && o.walk).length),
    14,
  );
  await page.evaluate(async () => {
    move(-0.65, -5.9);
    await tap("es_post", 0, 1.52);
    await tap("es_post", 0, 1.52);
    await tap("es_post", 0, 1.52);
  });
  await wait(() => bubbles().includes("dulces"));
  await page.evaluate(()=>move(-.65,-5.9));
  await wait(() => ctx.camera.position.x < -0.55);
  await page.evaluate(() => tap("es_trumpet", 0, 0.52));
  await wait(() => bubbles().includes("Inés") && played);
  await photo("mariachi", 0, 1, -7.29, 0.69, 5.5);
  await page.evaluate(async () => {
    await tap("chunk_catedral", 3.31, 6.29, -11.32);
  });
  await wait(() => bubbles().includes("campanas"));
  await page.evaluate(() => tap("chunk_papel", 0.46, 2.47, -5.41));
  await wait(() => bubbles().includes("papel picado") && obj("chunk_papel").geometry.attributes.position.version > 0);
  await page.evaluate(() => {
    move(11.2, 8.65);
  });
  await wait(() => ctx.camera.position.x > 11.1 && obj("es_corn_cart").visible);
  await photo("elotes", 11.26, 1, 7.46, 1.7, 4.82);
  await page.evaluate(() => tap("es_corn_cart", 0, 0.54));
  await wait(() => document.querySelector('[data-action="serve0"]'));
  await page.click('[data-action="serve0"]');
  await wait(() => !ctx.paused && bubbles().includes("Provechito"));
  await page.evaluate(()=>move(6,6));
  await wait(()=>Math.abs(ctx.camera.position.x-6)<.06);
  await page.evaluate(() => tap("es_loteria", 0, 0.495));
  await wait(() => document.querySelector('[data-action="pick0"]'));
  await page.click('[data-action="pick1"]');
  assert.equal(await page.$eval('[data-action="pick1"]', (b) => b.disabled), true);
  await page.click('[data-action="pick0"]');
  await wait(() => !ctx.paused && bubbles().includes("atinaste"));
  await photo("loteria", 5.85, 0.64, 4.31, 2.83, 2.49);
  await page.evaluate(() => move(-4, 11));
  await wait(() => ctx.camera.position.x < -3.8);
  await page.evaluate(() => tap("es_balon", 0, 0));
  await wait(() => bubbles().includes("Golazo"));
  await photo("futbol", -4, 0.65, 13.24, 4.65, 4.23);
  await page.evaluate(() => move(7, 13));
  await wait(() => ctx.camera.position.x > 6.8);
  await page.evaluate(() => tap("es_boatman", 0, 1.19));
  await wait(() => document.querySelector('[data-action="ride"]'));
  const before = await page.evaluate(() => __isl.p),
    size = await page.evaluate(() => ctx.pet.scale.toArray());
  await page.click('[data-action="ride"]');
  await wait(() => ctx.paused && ctx.player.position.y > 0.22);
  await photo("trajinera", 7.5, 1, 16.69, 2.29, 7.1);
  await wait(() => !ctx.paused);
  assert.deepEqual(await page.evaluate(() => __isl.p), before);
  assert.deepEqual(await page.evaluate(() => ctx.pet.scale.toArray()), size);
  await page.evaluate(() => {
    move(-6, 1);
  });
  await wait(() => ctx.camera.position.x < -5.8);
  await photo("tamales", -6.77, 1, 0.28, 2.34, 3.8);
  await page.evaluate(() => tap("es_knitter", 0, 1.14));
  await wait(() => bubbles().includes("Doña Licha"));
  await photo("abuelita", -4.45, 0.87, -2.1, 1.6, 3.48);
  await page.evaluate(() => {
    move(6, 1.3);
  });
  await wait(() => ctx.camera.position.x > 5.7);
  await page.evaluate(() => tap("es_dog0", 0, 0.56));
  await wait(() => bubbles().includes("Chispa"));
  await photo("dogs", 7, 0.5, 0.1, 4, 5.4);
  await page.evaluate(() => {
    move(0, 1.8);
    ctx.timeOfDay = () => ({ hour: 18.2 });
  });
  await wait(() => obj("es_guitar").walking || obj("es_guitar").position.z > 10);
  assert.equal(await page.evaluate(() => obj("es_boatman").visible), false);
  assert.equal(await page.evaluate(() => ctx.api.eco.carrots), 8);
  await page.evaluate(async () => {
    window.old = ctx;
    await run("en");
  });
  assert.ok(await page.evaluate(() => old.signal.aborted && !old.root.getObjectByName("es_folk") && !obj("es_guitar")));
  await page.evaluate(() => game.stop());
  assert.deepEqual(errors, []);
  console.log("Spanish village interactions passed");
} finally {
  await browser?.close();
  server.close();
}
