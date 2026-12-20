// From repo root after bash world/src/build.sh js. Set SWIFT=1 for SwiftShader.
import { strict as assert } from "node:assert";
import { createServer } from "node:http";
import { mkdir, readFile } from "node:fs/promises";
import puppeteer from "puppeteer-core";

const out = ".private/life/geo-folk";
await mkdir(out,{recursive:true});
const types = { js:"text/javascript", css:"text/css", wasm:"application/wasm", png:"image/png", glb:"model/gltf-binary" };
const server = createServer(async (req,res) => {
  if (req.url.split("?")[0] === "/") {
    res.setHeader("Content-Type","text/html");
    return res.end(`<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/styles.css">
      <link rel="stylesheet" href="/world/island.css"><script src="/world/catalog.js"></script>`);
  }
  if (!/^\/(styles\.css|(?:world|art)\/[\w/-]+\.(css|js|wasm|glb|png))$/.test(req.url)) return res.writeHead(404).end();
  try {
    const file = await readFile("." + req.url);
    res.setHeader("Content-Type",types[req.url.split(".").pop()]);
    res.end(file);
  } catch { res.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0,"127.0.0.1",resolve));
let browser;
try {
  browser = await puppeteer.launch({
    executablePath:process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe",
    args:process.env.SWIFT ? ["--enable-unsafe-swiftshader","--use-angle=swiftshader","--ignore-gpu-blocklist"] : [],
    protocolTimeout:180000,timeout:120000
  });
  const page = await browser.newPage();
  page.setDefaultTimeout(90000);
  await page.setViewport({width:1060,height:790});
  const errors = [], requests = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type()==="error" && !m.text().includes("Failed to load resource")) errors.push(m.text()); });
  page.on("request", req => { if (req.url().endsWith("life/geo-folk.glb")) requests.push(req.url()); });
  await page.goto("http://127.0.0.1:"+server.address().port);
  await page.evaluate(async () => {
    // Advance civil time independently of animation frames and timeouts.
    window.testHour = 12;
    window.Date = class extends Date {
      constructor(...args) {
        super(...args);
        if (!args.length) this.setHours(window.testHour,0,0,0);
      }
    };
    const {start} = await import("/world/world3d.js");
    window.run = async world => {
      window.game?.stop();
      const el = document.createElement("div");
      el.className = "isl";
      document.body.replaceChildren(el);
      window.game = await start(el,{
        world, player:"girl", lang:"en", eco:{carrots:7,inv:{},wear:{player:{}}},
        info:()=>[], open(){}, sail(){}, save(){}, toast(){}, fail(e){throw e;}
      });
      window.ctx = await new Promise((r) => { const f = () => (window.__isl?.life ? r(__isl.life) : setTimeout(f, 50)); f(); }); // island life mounts after the first paint
      window.find = name => ctx.root.getObjectByName(name);
    };
    await run("en");
  });
  assert.equal(requests.length,0);
  await page.evaluate(() => run("geo"));
  await page.waitForFunction(()=>find("geo_folk") && find("geo_snap"));
  assert.equal(requests.length,1);
  const wait = ms => new Promise(r=>setTimeout(r,ms));
  const photo = async name => {
    await page.screenshot({path:out+"/"+name+".png"});
    console.log(name);
  };
  const go = async (x,z) => {
    await page.evaluate(([x,z]) => {
      if (!ctx.clear(x,z)) throw Error("Blocked viewpoint "+[x,z]);
      ctx.player.position.set(x,0,z);
    },[x,z]);
    await page.waitForFunction(([x,z])=>Math.abs(ctx.camera.position.x-x)<.22 &&
      Math.abs(ctx.player.position.z-z)<.3,{},[x,z]);
    await wait(320);
  };
  // Project a point on each mesh and go through the actual canvas hit test.
  const tap = async (id,y=0,expected="bubble") => {
    const result = await page.evaluate(([id,y,expected])=>{
      const obj = find(id), cv = document.querySelector(".isl-cv");
      if (!obj?.visible) throw Error("Hidden "+id);
      const point = obj.getWorldPosition(ctx.player.position.clone());
      point.y += y;
      point.project(ctx.camera);
      if (Math.max(Math.abs(point.x),Math.abs(point.y))>1) throw Error("Offscreen "+id+" "+[point.x,point.y]);
      const box = cv.getBoundingClientRect();
      const init = {bubbles:true,pointerId:19,clientX:box.left+(point.x+1)*box.width/2,clientY:box.top+(1-point.y)*box.height/2};
      const old = new Set(document.querySelectorAll(".life-bubble"));
      for (const e of ["pointerdown","pointerup"]) cv.dispatchEvent(new PointerEvent(e,init));
      if (expected==="card") return document.querySelector("dialog[open].life-card")?.textContent;
      return [...document.querySelectorAll(".life-bubble")].find(node=>!old.has(node))?.textContent;
    },[id,y,expected]);
    assert.ok(result,"No reaction from "+id);
    console.log(id,result);
    await wait(210);
    return result;
  };
  const clear = await page.evaluate(()=>["snap","map","chef","loom","spice","keeper","master","music"].filter(id=>{
    const {x,z}=find("geo_"+id).position;
    return !ctx.clear(x,z);
  }));
  assert.deepEqual(clear,[]);
  assert.match(await tap("geo_map",1.18),/fold/);
  assert.match(await tap("geo_snap",1.17),/fountain/);
  await photo("tourists");
  await page.waitForFunction(()=>find("geo_snap").walking);
  await page.waitForFunction(()=>Math.abs(find("airmail").position.x)<2.5);
  assert.match(await tap("airmail"),/Air mail/);
  await photo("flyover");
  await go(-11,-11);
  assert.match(await tap("statue",1.45),/bronze/);
  await photo("pool");
  await go(3.2,-9.4);
  assert.match(await tap("geo_music",1.17),/clock/);
  await photo("old-town");
  await go(15.8,1.8);
  assert.match(await tap("geo_loom",1.18),/market/);
  assert.match(await tap("geo_spice",1.18),/rice/);
  await photo("market");
  await go(-9.4,13.55);
  assert.match(await tap("geo_chef",1.14),/corn/);
  await tap("grill",.62,"card");
  await photo("menu");
  await page.click('[data-action="lime"]');
  await page.waitForFunction(()=>[...document.querySelectorAll(".life-bubble")].some(e=>/sizzle/.test(e.textContent)));
  await photo("corn");
  await go(6.82,29.6);
  assert.match(await tap("geo_master",1.18),/quay/);
  assert.match(await tap("mast",1.1),/breeze/);
  await photo("flags-up");
  await page.evaluate(()=>{window.testHour=22;});
  await page.waitForFunction(()=>find("colors").position.y < 2.05);
  assert.equal(await page.evaluate(()=>ctx.timeOfDay().isNight),true);
  await photo("flags-down");
  await go(-7.7,29.64);
  assert.match(await tap("geo_keeper",1.19),/flashes/);
  await photo("lighthouse");
  await go(6.82,29.6);
  await page.evaluate(()=>{window.testHour=10;});
  await page.waitForFunction(()=>find("colors").position.y>4.01);
  assert.equal(await page.evaluate(()=>ctx.api.eco.carrots),7);
  assert.equal(await page.evaluate(async()=>{
    const old=ctx;
    await run("en");
    return old.signal.aborted && !old.root.getObjectByName("geo_folk") && !old.root.getObjectByName("geo_chef");
  }),true);
  assert.deepEqual(errors,[]);
  console.log("Geography folk checks passed");
} finally {
  await browser?.close();
  server.close();
}
