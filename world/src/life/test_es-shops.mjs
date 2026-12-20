// Run after build.sh js, from the repo root with all island life modules enabled.
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { strict as assert } from "node:assert";
import puppeteer from "puppeteer-core";

const out = ".private/life/es-shops";
await mkdir(out, {recursive:true});
let loads = 0;
const server = createServer(async (req,res) => {
  const name = new URL(req.url,"http://localhost").pathname.slice(1);
  if (!name) {
    res.setHeader("Content-Type","text/html");
    return res.end(`<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/styles.css">
      <link rel="stylesheet" href="/world/island.css"><link rel="stylesheet" href="/life/shops.css">
      <script src="/world/catalog.js"></script><script src="/life/util.js"></script><script src="/life/shops.js"></script><body class="esp"><div class="isl" id="isl"></div>`);
  }
  if (name === "world/life/es-shops.glb") loads++;
  try {
    if (!/^[\w/-]+\.\w+$/.test(name)) throw Error();
    const file = await readFile(name);
    res.setHeader("Content-Type", ({css:"text/css",js:"text/javascript",wasm:"application/wasm",glb:"model/gltf-binary"})[name.split(".").pop()] || "application/octet-stream");
    res.end(file);
  } catch { res.writeHead(404).end(); }
});
await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
let browser, page;
try {
  browser = await puppeteer.launch({
    executablePath: process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe",
    args: ["--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]
  });
  page = await browser.newPage();
  page.setDefaultTimeout(60000);
  const errors = [];
  page.on("pageerror",e=>{errors.push(e.message);console.error(e);});
  page.on("console",m=>{ if (m.type()==="error" && !m.text().includes("Failed to load")) {
    errors.push(m.text()); console.error(m.text());
  }});
  const wait = (fn,...args)=>page.waitForFunction(fn,{},...args);
  const shot = id=>page.screenshot({path:out+"/"+id+".png"});
  await page.setViewport({width:960,height:830});
  await page.goto("http://127.0.0.1:"+server.address().port+"/");
  await page.evaluate(async()=>{
    window.hour = 12;
    Date.prototype.getHours = () => window.hour;
    const eco = {carrots:123,inv:{},wear:{player:{}}};
    window.POCO_APP = {S:{},ECO:()=>eco,today:()=>"2026-12-19",side:()=>"es",save(){}};
    window.__THREE_DEVTOOLS__ = new EventTarget();
    __THREE_DEVTOOLS__.addEventListener("observe",({detail})=>{
      if (detail.isWebGLRenderer) window.renderer=detail;
    });
    const { start } = await import("/world/world3d.js");
    window.game = await start(isl,{world:"es",player:"girl",lang:"en",
      info:()=>["grammar","translate","speaking","boards"].map(k=>({k,status:"Ready"})),
      open(k){window.lesson=k;},save(){},toast(){},fail(e){throw e;}});
    window.ctx = await new Promise((r) => { const f = () => (window.__isl?.life ? r(__isl.life) : setTimeout(f, 50)); f(); }); // island life mounts after the first paint
    await ctx.ready;
    window.node = name=>ctx.scene.getObjectByName(name);
  });
  const tap = async(name,x,y,z)=>{
    const [a,b] = await page.evaluate((name,x,y,z)=>{
      const q = ctx.camera.position.clone().set(x,y,z);
      if (name) node(name).localToWorld(q);
      q.project(ctx.camera);
      const rect = isl.getBoundingClientRect();
      return [rect.left+(1+q.x)*rect.width/2,rect.top+(1-q.y)*rect.height/2];
    },name,x,y,z);
    await page.mouse.click(a,b);
  };
  const settle = () => page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  const approach = async id=>{
    await page.evaluate(id=>{
      const door = node("door_"+id);
      const q = door.localToWorld(door.position.clone().set(.44,0,3.78));
      if (!ctx.clear(q.x,q.z)) throw Error("Obstructed street at "+id);
      ctx.player.position.copy(q);
    },id);
    await wait(id=>[...document.querySelectorAll(".life-tag")].some(b=>!b.hidden && b.textContent.includes(id)), "Enter");
    await page.evaluate(()=>new Promise(r=>setTimeout(r,750)));
    await settle();
  };
  assert.equal(loads,0);
  for (const [id,goods,point,result] of [
    ["panaderia","basket0",[0,1,0],"sample"],
    ["floreria","marigolds",[.48,1.17,0],"sniff0"],
    ["boutique","millinery",[0,1.45,0],"tryon"],
    ["mercado","star2",[0,-1,0],"piñata"]
  ]) {
    await approach(id);
    if (id === "panaderia") await shot("street");
    if (id === "mercado") {
      assert(await page.evaluate(()=>islCard.hidden), "A lesson card obscures the Mercado storefront");
      await shot("mercado-street");
      await page.setViewport({width:390,height:780});
      await settle();
      await shot("mercado-phone");
      await tap("door_mercado",0,1.2,1.74);
    } else {
      await tap("door_"+id,0,2.58,1.98);
    }
    await wait(id=>document.querySelector("[data-es-shop]")?.dataset.esShop===id,id);
    if (id === "mercado") await page.setViewport({width:960,height:830});
    await wait(()=>!document.querySelector("[data-es-shop]").getAnimations().length);
    await settle();
    await shot(id);
    console.log(id, await page.evaluate(()=>[ctx.paused, renderer.info.render.calls,renderer.info.render.triangles]));
    await tap(id+"_keeper",0,1.75,.55);
    await wait(id=>document.querySelector("footer span").textContent !== POCO_LIFE_SHOPS.view(id).greeting.en,id);
    await tap(goods,...point);
    await wait(result=>result==="piñata" ? document.querySelector("footer span").textContent.includes(result) :
      !!node(result)?.visible,result);
    if (id === "panaderia" || id === "floreria") await shot(result);
    if (id === "boutique") {
      assert(await page.evaluate(()=>node("shop_reflection").visible));
      await page.setViewport({width:390,height:780});
      await settle();
      await shot("hat-phone");
      await page.setViewport({width:960,height:830});
      await settle();
    }
    await tap("counter",0,.62,-.53);
    await page.waitForSelector("dialog.lshop[open]");
    assert.equal(await page.evaluate(()=>document.querySelector(".lshop h2").textContent),
                 await page.evaluate(id=>POCO_LIFE_SHOPS.view(id).en,id));
    await page.evaluate(()=>POCO_LIFE_SHOPS.close());
    await page.waitForSelector("dialog.lshop",{hidden:true});
    if (id==="mercado") await tap("threshold",0,.1,3.14);
    else await page.click("[data-out]");
    await wait(()=>!ctx.paused && !document.querySelector("[data-es-shop]"));
    assert(await page.evaluate(()=>ctx.camera.layers.mask===1 && !node("shop_player")));
  }
  assert.equal(loads,1);
  assert.equal(await page.evaluate(()=>POCO_APP.ECO().carrots),123);
  await page.evaluate(()=>ctx.goTo(ctx.buildings.boards.door));
  await wait(()=>!__isl.t && !islCard.hidden && islCard.dataset.c==="boards");
  await wait(()=>!islCard.getAnimations().length);
  await shot("word-market");
  await page.click('#islCard [data-w="open"][data-k="boards"]');
  assert.equal(await page.evaluate(()=>window.lesson),"boards");
  assert.equal(await page.$("[data-es-shop]"),null);
  await approach("panaderia");
  await tap("door_panaderia",0,2.58,2);
  await page.waitForSelector("[data-es-shop]");
  await page.click("[data-stock]");
  await page.waitForSelector("dialog.lshop[open]");
  await page.evaluate(()=>{ window.hour=23; });
  await wait(()=>ctx.timeOfDay().isNight && !ctx.paused && !document.querySelector("dialog[open]"));
  await wait(()=>[...document.querySelectorAll(".life-tag")].some(b=>!b.hidden && b.textContent.includes("Closed")));
  await settle();
  await shot("closed");
  await tap("door_panaderia",0,2.58,2);
  await page.waitForSelector("dialog.lshop[open]");
  assert.equal(await page.$("[data-es-shop]"),null);
  await page.evaluate(()=>{POCO_LIFE_SHOPS.close();game.stop();});
  assert(await page.evaluate(()=>!node("door_panaderia")));
  assert.deepEqual(errors,[]);
  console.log("Spanish shop doors, browsing, counters, exit, clock, cleanup OK");
} catch (e) {
  if (page) {
    console.log(await page.evaluate(()=>[document.body.innerText.slice(-420),window.__isl?.p,window.__isl?.t]).catch(()=>null));
    await page.screenshot({path:out+"/failure.png"}).catch(()=>{});
  }
  throw e;
} finally { await browser?.close(); server.close(); }
