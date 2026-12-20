// Run from the repo root after installing puppeteer-core in world/src.
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { strict as assert } from "node:assert";
import puppeteer from "puppeteer-core";

const out=".private/life/home-decor";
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
    args: process.env.NATIVE ? [] : ["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist"]
  });
  page = await browser.newPage();
  const errors = [];
  page.on("pageerror", e => { console.error(e); errors.push(String(e)); });
  page.on("console", m => { if(m.type()==="error" && !m.text().includes("Failed to load resource")) { console.error(m.text()); errors.push(m.text()); } });
  page.setDefaultTimeout(75000);
  const wait = (fn, ...args) => page.waitForFunction(fn, {}, ...args);
  const shot=async name=>page.screenshot({path:out+"/"+name+".png"});
  const click=s=>page.$eval(s,b=>b.click());
  const delay=ms=>new Promise(r=>setTimeout(r,ms));
  await page.setViewport({width:890,height:714});
  await page.evaluateOnNewDocument(()=>{
    localStorage.setItem("pocoapoco.test","1");
    window.__lifeOnly=["homeDecor","sound"]; // bugs, villagers and rides from the other areas would catch some taps
    navigator.serviceWorker.register=()=>Promise.reject(new Error("Test"));
  });
  await page.goto("http://127.0.0.1:"+server.address().port+"/?time=12:00",{waitUntil:"domcontentloaded"});
  await page.waitForSelector(".side");
  await click('.side[data-v="en"]');
  if(await page.$("#nm")) await click('[data-act="start"][data-l="1"]');
  await page.waitForSelector(".eco-wallet");
  if(process.env.SOUND_JS && !await page.evaluate(()=>!!window.POCO_LIFE_SOUND))
    await page.addScriptTag({path:process.env.SOUND_JS});
  await page.evaluate(()=>{
    const e=POCO_APP.ECO();
    e.placed=[{id:"bench",x:-2.4,z:1.72,rot:0,uid:"a"}];
    e.inv.bench=2;
    e.land.size=2;
    window.wallet=e.carrots;
    window.ctx=()=>window.__isl?.life;
    window.entry=()=>ctx().furniture.entries[0];
    window.rebuild=(id,dupe)=>{
      e.placed=[{id,x:-2.45,z:1.79,rot:0,uid:id}];
      if(dupe) e.placed.push({id,x:4.14,z:1.67,rot:.31,uid:id+"2"});
      ctx().furniture.rebuild();
      if(ctx().furniture.entries.length!==e.placed.length) throw Error("placement "+id);
    };
    window.tap=(obj,y,x=0,z=0)=>{
      const {camera,el}=ctx(), canvas=el.querySelector(".isl-cv");
      const p=obj.localToWorld(obj.position.clone().set(x,y,z)).project(camera);
      const rect=canvas.getBoundingClientRect();
      for(const type of ["pointerdown","pointerup"]) canvas.dispatchEvent(new PointerEvent(type,{
        pointerId:9,clientX:rect.left+(p.x+1)*rect.width/2,clientY:rect.top+(1-p.y)*rect.height/2
      }));
    };
    POCO_APP.island({home:true});
  });
  await wait(()=>ctx()?.island==="home" && !ctx().busy);
  await page.evaluate(()=>{
    const sound=ctx().sound;
    window.played=[]; window.notes=[];
    const music=window.POCO_LIFE_SOUND;
    window.POCO_LIFE_SOUND={...music,play:(...args)=>music?.play(...args),
      note:(n,inst)=>{notes.push(n);music?.note(n,inst);}};
    ctx().sound=n=>{played.push(n);return sound(n);};
  });
  const place=async (id,dupe=false)=>{
    const n=await page.evaluate(async(id,dupe)=>{
      rebuild(id,dupe);
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      return entry().def.id;
    },id,dupe);
    assert.equal(n,id);
  };
  const tap=(y,x=0,z=0)=>page.evaluate((y,x,z)=>tap(entry().root,y,x,z),y,x,z);
  const taps={
    bench:[.47,0,0],swing:[.47,0,0],slide:[.79,0,.175],hammock:[.61],
    trampoline:[.47],hottub:[.68],campfire:[.23],picnic:[.05],
    umbrella:[1.859],lantern:[.45],fountain:[.85],kite:[1.96],
    mailbox:[.85],easel:[1.1,0,.24],piano:[.69,.28,.39],
    pond:[.18],banner:[1.44,.15],telescope:[1.09],windmill:[1],
    cherry:[1.84],sunflower:[.73],flowerbed:[.21],carrots:[.21],memorial:[.23]
  };
  // The museum keepsakes (life_*) are collect-decor.js pieces, tapped in test_collect-3d.mjs.
  const all=await page.evaluate(()=>ISLAND_CATALOG.items.filter(d=>d.r && !["home","farm"].includes(d.cat) && !d.id.startsWith("life_")).map(d=>d.id));
  assert.deepEqual(Object.keys(taps).sort(),all.sort());
  for(const [id,point] of Object.entries(taps)) {
    console.log("Tap",id);
    await place(id,["bench","umbrella"].includes(id));
    await tap(...point);
    if(["mailbox","telescope"].includes(id)) {
      await page.waitForSelector(".life-card[open]",{timeout:3500});
      if(id==="mailbox") {
        const msg=await page.$eval(".village-letter",n=>n.innerText);
        assert.match(msg,/Carta de hoy/);
        await shot(id);
        await click("[data-life-close]");await wait(()=>!ctx().paused);
        await tap(...point);
        assert.equal(await page.$eval(".village-letter",n=>n.innerText),msg);
        await click("[data-life-close]");await wait(()=>!ctx().paused);
        await page.evaluate(()=>{
          window.originalToday=ctx().api.today;
          const next=new Date(originalToday()+"T12:00:00Z");
          next.setUTCDate(next.getUTCDate()+1);
          ctx().api.today=()=>next.toISOString().slice(0,10);
        });
        await tap(...point);
        assert.notEqual(await page.$eval(".village-letter",n=>n.innerText),msg);
        await page.evaluate(()=>{ctx().api.today=originalToday;});
      } else {
        await click("[data-action=zoom]");
        assert.equal(await page.$eval("[data-action=zoom]",b=>b.getAttribute("aria-pressed")),"true");
      }
      await click("[data-life-close]");await wait(()=>!ctx().paused);
    } else if(id==="lantern") {
      assert.ok(await page.evaluate(()=>entry().lights.length>0 && entry().lights.every(m=>!m.emissive.getHex())));
      await place(id);
      assert.ok(await page.evaluate(()=>entry().lights.every(m=>!m.emissive.getHex())));
      await tap(...point);
      assert.ok(await page.evaluate(()=>entry().lights.every(m=>m.emissive.getHex())));
    } else {
      assert.ok(await page.evaluate(id=>!!ctx().root.getObjectByName("using_"+id),id),id);
      if(await page.$(".decor-exit")) {
        await wait(()=>!ctx().walking(ctx().player));
        await delay(480);
        assert.ok(await page.evaluate(()=>ctx().paused),id+" should be riding");
        if(id==="bench") assert.ok(await page.evaluate(()=>ctx().pet.position.distanceTo(ctx().player.position)<1));
        if(["bench","swing","campfire","trampoline","hottub"].includes(id)) await shot(id);
        await click(".decor-exit");
        assert.ok(await page.evaluate(()=>!ctx().paused && ctx().clear(ctx().player.position.x,ctx().player.position.z)));
      }
      if(id==="piano") {
        await shot(id);await tap(.69,-.45,.39);
        const keys=await page.evaluate(()=>notes);
        assert.equal(keys.length,2);
        assert.ok(keys[0]>keys[1]);
      }
      if(id==="easel") {
        await place(id);
        assert.ok(await page.evaluate(()=>!!entry().root.getObjectByName("fresh_paint")));
      }
      if(id==="pond") {await delay(600);await shot(id);}
    }
  }
  const animals=await page.evaluate(()=>{
    const e=POCO_APP.ECO(), types=ISLAND_CATALOG.items.filter(d=>d.animal);
    for(const d of types) e.inv[d.needs]=1;
    POCO_FARM.sync(e,POCO_APP.today());
    for(const d of types) e.farm.pens[d.needs].animals=[{name:d.animal,hunger:0,color:"white"}];
    return types.map(d=>[d.needs,d.animal]);
  });
  assert.equal(animals.length,8);
  for(const [pen,kind] of animals) {
    await place(pen);
    await page.evaluate(kind=>{
      const pet=ctx().root.getObjectByName("item_"+kind);
      tap(pet,kind==="chicken"?.33:kind==="bee"?.18:.44);
      if(!pet.getObjectByName("petting_heart") || !played.includes(kind)) throw Error("Petting "+kind);
    },kind);
    if(kind==="chicken") {await delay(520); await shot("petting");}
  }
  assert.ok(await page.evaluate(()=>wallet===POCO_APP.ECO().carrots));
  await page.emulateMediaFeatures([{name:"prefers-reduced-motion",value:"reduce"}]);
  await page.evaluate(()=>{
    history.replaceState(null,"","/?time=23:00");
    window.previous=ctx();
    POCO_APP.island({home:true});
  });
  await wait(()=>ctx()?.island==="home" && ctx()!==previous && !ctx().busy);
  assert.ok(await page.evaluate(()=>ctx().reduce));
  await place("swing");
  await tap(.47);
  await wait(()=>ctx().paused);
  await delay(250);
  assert.equal(await page.evaluate(()=>entry().anim.rotation.x),0);
  await click(".decor-exit");
  await place("telescope");
  await page.setViewport({width:390,height:812});
  await wait(()=>Math.abs(ctx().camera.aspect-390/812)<.01);
  await tap(1.09);
  await page.waitForSelector(".life-card[open]",{timeout:3000});
  assert.match(await page.$eval(".life-card",d=>d.innerText),/Seven stars/);
  await shot("stars");
  assert.deepEqual(errors,[]);
  console.log("All lawn items, duplicate meshes, daily mail, star zoom, petting and wallet OK");
} catch(err) {
  if(page) {
    console.error(await page.evaluate(()=>[document.body.innerText.slice(0,280),window.__isl?.p,window.ctx?.()?.paused]));
    await shotError(page);
  }
  throw err;
} finally {await browser?.close(); server.close();}
async function shotError(p) { await p.screenshot({path:out+"/error.png"}); }
