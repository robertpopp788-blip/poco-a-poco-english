// From the repository root, after bash world/src/build.sh js.
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { strict as assert } from "node:assert";
import puppeteer from "puppeteer-core";
const out = ".private/life/en-folk";
await mkdir(out, { recursive: true });
const types = {
  html: "text/html",
  css: "text/css",
  js: "text/javascript",
  wasm: "application/wasm",
  glb: "model/gltf-binary",
  png: "image/png",
};
const server = createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  const path = url.pathname === "/" ? "/index.html" : url.pathname;
  try {
    const data = await readFile("." + path);
    res.setHeader("Content-Type", types[path.split(".").pop()] || "application/octet-stream");
    res.end(data);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
let browser, page;
try {
  browser = await puppeteer.launch({
    executablePath: process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe",
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist"],
  });
  page = await browser.newPage();
  page.setDefaultTimeout(90000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => {
    if (m.type() === "error" && !m.text().includes("Failed to load resource")) errors.push(m.text());
  });
  const wait = (f, ...args) => page.waitForFunction(f, {}, ...args);
  const shot = (id) => page.screenshot({ path: out + "/" + id + ".png" });
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const click = (sel) => page.$eval(sel, (e) => e.click());
  await page.evaluateOnNewDocument(() => {
    if (location.protocol !== "http:") return;
    navigator.serviceWorker.register = () => Promise.reject(Error("Test"));
    localStorage.clear();
    localStorage.setItem("pocoapoco.test", "1");
    window.talks = [];
    window.addEventListener("poco:npc-talk", (e) => talks.push(e.detail.name));
  });
  async function start(hour) {
    await page.goto("http://127.0.0.1:" + server.address().port + "/?time=" + hour, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForSelector("[data-v=en]");
    await click("[data-v=en]");
    if (await page.$("#nm")) await click('[data-act=start][data-l="1"]');
    await page.evaluate(() => POCO_APP.island({}));
    await wait(() => window.__isl?.life?.root.getObjectByName("en-bun"));
    await page.evaluate(() => {
      window.ctx = __isl.life;
      window.npc = (name) => ctx.root.getObjectByName("en-" + name.toLowerCase());
      window.residents = ctx.root.children.filter((n) => n.userData.npc);
    });
    assert.equal(await page.evaluate(() => residents.length), 12);
  }
  async function near(x, z) {
    await page.evaluate((x, z) => ctx.player.position.set(x, 0, z), x, z);
    await sleep(1200);
  }
  async function tapName(name) {
    await page.evaluate(name=>ctx.player.position.copy(npc(name).position).setY(0),name);
    // Next to a shop door the door wins the nearby pick (Bun serves at the café door in the morning): tap the villager, as a player would.
    if (!await page.waitForFunction(name=>!islAction.hidden && islAction.textContent.includes("Talk to "+name),{timeout:3000},name).then(()=>true,()=>false)) {
      const [x,y]=await page.evaluate(name=>{const v=npc(name).position.clone().setY(1.1).project(ctx.camera); return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2];},name);
      await page.mouse.click(x,y);
    }
    await wait(name=>!__isl.t && !islAction.hidden && islAction.textContent.includes("Talk to "+name),name);
    await page.focus("#islAction");
    await page.keyboard.press("Enter");
    await wait((name) => talks.at(-1) === name, name);
    assert.equal(await page.$("dialog[open]"),null);
  }
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await start("08:00");
  const spots = await page.evaluate(() =>
    ["sidewalk", "bench", "plaza", "shore", "field", "dock"].map((key) => {
      const a = ctx.spots(key);
      return [key, a.length, a.every((p) => ctx.clear(p.x, p.z))];
    }),
  );
  console.log("Walkable spots", spots);
  assert.ok(spots.every(([, count, clear]) => count > 0 && clear));
  const initial = await page.evaluate(() => npc("Dash").position.toArray());
  await wait(() => !document.querySelector("#islBub").classList.contains("on") && npc("Dash").walking);
  await shot("square");
  await wait(
    (start) =>
      npc("Dash")
        .position.toArray()
        .some((v, i) => v !== start[i]),
    initial,
  );
  await near(6.06, -3.27);
  await click("[data-w=zin]");
  await click("[data-w=zin]");
  await wait(() => ctx.root.getObjectByName("Tray").visible);
  await sleep(450);
  await tapName("Bun");
  await sleep(320);
  assert.ok(await page.$$eval("#islBub.on", list => list.some(b=>b.textContent.includes("Panadera"))));
  await shot("bakery");
  const next = await page.evaluate(() => {
    const p = npc("Bun").position.clone();
    p.y = 1.35;
    p.project(ctx.camera);
    const r = document.querySelector(".isl-cv").getBoundingClientRect();
    return [r.left + (r.width * (1 + p.x)) / 2, r.top + (r.height * (1 - p.y)) / 2];
  });
  await page.touchscreen.tap(...next);
  await wait(()=>!__isl.t && !islAction.hidden && islAction.textContent.includes("Talk to Bun"));
  await page.click("#islAction");
  await wait(() => talks.filter((t) => t === "Bun").length === 2);
  await wait(() => [...document.querySelectorAll("#islBub.on")].some((b) => b.textContent.includes("Bun · ")));
  assert.equal(await page.$("dialog[open]"),null);
  await page.evaluate(() => ctx.card('<button data-action="okay">OK</button>', { okay: (_, dlg) => dlg.close() }));
  await page.click(".life-card [data-action=okay]");
  await wait(() => !ctx.paused);
  await near(-21, 0.1);
  await tapName("Pearl");
  await sleep(260);
  await shot("bench");
  await near(1.42, 28.44);
  await tapName("Skiff");
  await sleep(240);
  await shot("pier");
  assert.deepEqual(
    await page.evaluate(() =>
      residents
        .filter((o) => !["Pearl", "Oak"].includes(o.userData.npc.name) && !ctx.clear(o.position.x, o.position.z))
        .map((o) => o.name),
    ),
    [],
  );
  await page.evaluate(() => POCO_APP.island({ home: true }));
  await wait(() => ctx.signal.aborted && __isl.life?.island === "home");
  assert.equal(await page.evaluate(() => ctx.root.children.some((o) => o.userData.npc)), false);
  console.log("Morning routines, talk action, actual model raycast, text bar, cleanup OK");
  await page.setViewport({ width: 1000, height: 760, isMobile: false, hasTouch: false });
  await start("14:00");
  await near(21, 0.1);
  assert.ok(await page.evaluate(() => npc("Pearl").position.x > 20));
  await shot("afternoon");
  await start("22:00");
  await sleep(850);
  await wait(() => !document.querySelector("#islBub").classList.contains("on"));
  assert.ok(await page.evaluate(() => ctx.timeOfDay().isNight && !ctx.root.getObjectByName("Tray").visible));
  await tapName("Wick");
  await sleep(300);
  await shot("night");
  assert.deepEqual(errors, []);
  console.log("Afternoon and night shifts OK");
} catch (e) {
  if (page) {
    console.error(e);
    await page.screenshot({ path: out + "/error.png" });
    console.log(await page.evaluate(() => ({ text: document.body.innerText.slice(0, 650), talks: window.talks })));
  }
  throw e;
} finally {
  await browser?.close();
  server.close();
}
