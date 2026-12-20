import { pressAction } from "../test_action.mjs";
// From the repo root, after bundling world.js with the life API and loading
// life/collect.js and life/shops.js in the app. No real account or purchases.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import puppeteer from "puppeteer-core";

const out=".private/life/collect-3d/";
await mkdir(out,{recursive:true});
const mime={html:"text/html",js:"text/javascript",css:"text/css",wasm:"application/wasm",glb:"model/gltf-binary",png:"image/png",jpg:"image/jpeg"};
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,"http://localhost").pathname;
  try {
    const body=await readFile("."+path);
    res.setHeader("Content-Type",mime[path.split(".").pop()] || "application/octet-stream");
    res.end(body);
  } catch {res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
let browser,page;
const errors=[];
const shot=name=>page.screenshot({path:out+name+".png"});
const wait=async fn=>page.waitForFunction(fn,{timeout:60000});
const evaluate=(fn,...args)=>page.evaluate(fn,...args);
async function near(name) {
  await evaluate(async name=>{
    const resume=ctx().pause();
    const p=node(name).position;
    ctx().player.position.set(p.x,0,p.z);
    await frames(2);
    resume();
  },name);
  await page.waitForFunction(name=>node(name).visible,{},name);
  await evaluate(()=>frames(55));
}
async function tag(label) {
  await page.waitForFunction(label=>!!findTag(label),{},label);
  await evaluate(label=>findTag(label).click(),label);
}
try {
  browser=await puppeteer.launch({timeout:90000,executablePath:process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe",
    args:["--ignore-gpu-blocklist","--enable-unsafe-swiftshader"]});
  page=await browser.newPage();
  page.setDefaultTimeout(75000);
  page.on("pageerror",e=>{errors.push(e.message);console.error(e);});
  page.on("console",m=>{if(m.type()==="error" && !m.text().includes("Failed to load resource")) {errors.push(m.text());console.error(m.text());}});
  await page.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
  await page.evaluateOnNewDocument(()=>{
    localStorage.setItem("pocoapoco.test","1");
    window.__lifeOnly=["collect3d","collectDecor"]; // other areas talk too, and the checks count speech bubbles
    window.ctx=()=>window.__isl?.life;
    window.node=name=>ctx()?.scene.getObjectByName(name);
    window.frames=async n=>{for(let i=0;i<n;i++) await new Promise(requestAnimationFrame);};
    window.findTag=label=>[...document.querySelectorAll("#islAction")].find(b=>!b.hidden && b.textContent.includes(label));
  });
  await page.goto("http://127.0.0.1:"+server.address().port+"/index.html?time=12:00",{waitUntil:"domcontentloaded"});
  await evaluate(()=>{
    document.querySelector('[data-v="en"]').click();
    document.querySelector('[data-act="start"][data-l="1"]').click();
    POCO_APP.island();
  });
  await wait(()=>node("collect_fossil0"));
  await evaluate(()=>{window.C=POCO_LIFE_COLLECT;window.balance=POCO_APP.ECO().carrots;});
  assert.deepEqual(await evaluate(()=>C.KINDS),["beach","fossil","fish","deep"]);
  await near("collect_fossil0");
  await tag("Dig");
  assert.match(await evaluate(()=>document.querySelector("#islBub").textContent),/shovel.*pala/);
  await evaluate(()=>{
    // Supply equipment without changing shop balances or opening hours.
    window.POCO_LIFE_SHOPS={has:id=>id==="shovel"};
  });
  await wait(()=>!document.querySelector("#islBub.on"));
  await shot("dig");
  await tag("Dig");
  await wait(()=>node("exhibit_pit")?.visible);
  assert.ok(await evaluate(()=>C.bag().some(item=>item.kind.startsWith("fossil"))));
  await shot("pit");
  await near("collect_beach0");
  await wait(()=>!document.querySelector("#islBub.on"));
  await shot("shore");
  await tag("Pick up");
  await wait(()=>!node("collect_beach0").visible);
  assert.ok(await evaluate(()=>C.bag().some(item=>item.kind==="beach")));
  assert.equal(await evaluate(()=>Object.keys(POCO_APP.S.life["collect-3d"].en.spots).length),2);
  await evaluate(()=>{
    const time=ctx().timeOfDay();
    ctx().timeOfDay=()=>({...time,phase:"night",isNight:true});
    dispatchEvent(new CustomEvent("poco:time-of-day"));
  });
  await evaluate(()=>frames(4));
  assert.equal(await evaluate(()=>node("collect_beach0").visible),false);
  await evaluate(()=>{ctx().api.today=()=>"2030-03-23";dispatchEvent(new CustomEvent("poco:time-of-day"));});
  await wait(()=>POCO_APP.S.life["collect-3d"].en.day==="2030-03-23");
  assert.deepEqual(await evaluate(()=>POCO_APP.S.life["collect-3d"].en.spots),{});
  console.log("Tool checks, beach, fossils, phase and daily reset passed");
  await evaluate(()=>{
    document.querySelector('[data-w="exit"]').click();
    __poco.side("geo");
    POCO_APP.island();
  });
  await wait(()=>ctx()?.island==="geo" && node("museum"));
  assert.ok(await evaluate(()=>{
    const {map,buildings,layout}=ctx();
    const start=buildings.capus.door, [x,end]=layout.dock[1], z=end-.7;
    const path=map.route(start,start.clone().set(x,0,z));
    let a=start;
    while(path.length){
      const b=path.pop(), n=Math.ceil(a.distanceTo(b)/.1);
      for(let i=1;i<=n;i++){
        const p=a.clone().lerp(b,i/n);
        if(!map.clear(p.x,p.z))return false;
      }
      a=b;
    }
    return Math.hypot(a.x-x,a.z-z)<.4;
  }),"The Capitol-to-dock route should clear the museum after its model loads");
  await near("owl_curator");
  await tag("Talk to Alba");
  await wait(()=>islBub.classList.contains("on") && islBub.textContent.includes("Alba"));
  assert.equal(await page.$("dialog[open]"),null);
  await evaluate(()=>ctx().player.position.set(-1.8,0,11.08));
  await evaluate(()=>frames(40));
  await tag("Museum");
  await page.waitForSelector("dialog[data-nautilus]");
  await page.click("[data-nautilus] [data-life-close]");
  await wait(()=>!ctx().paused && ctx().world.visible);
  await evaluate(()=>frames(30));
  await shot("museum");
  await tag("Museum");
  await page.waitForSelector("dialog[data-nautilus]");
  await page.click("[data-give]");
  const specimen=await page.$eval("[data-specimen]",b=>b.dataset.specimen);
  await page.click("[data-specimen]");
  assert.equal(await evaluate(key=>C.donated(...key.split(":")),specimen),true);
  await evaluate(()=>frames(8));
  await shot("donation");
  await page.click("[data-nautilus] [data-life-close]");
  await wait(()=>!ctx().paused && ctx().world.visible && !node("nautilus"));
  await evaluate(()=>{
    const fish=POCO_APP.ECO().fish ||= {};
    for (const kind of C.KINDS) for (const item of C.catalog(kind)) {
      if (C.donated(kind,item.id)) continue;
      if (["fish","deep"].includes(kind)) fish[item.id]=1;
      else for(let i=0;i<8 && !C.has(kind,item.id);i++) C.catch(kind,item.id);
      if (!C.donate(kind,item.id).ok) throw Error("Donation failed "+item.id);
    }
  });
  await tag("Museum");
  for (const name of ["shells","fossils","fish","deep"]) {
    if (name!=="shells") await page.click('[data-dir="1"]');
    await page.waitForFunction(name=>Math.abs(node("museum_guest").position.x-7.5*["shells","fossils","fish","deep"].indexOf(name))<.02,{},name);
    await evaluate(()=>frames(12));
    await shot(name);
    await page.click("[data-show]");
    assert.ok(await evaluate(()=>document.querySelectorAll("[data-specimen]").length)>0);
    await page.click("[data-specimen]");
  }
  await page.keyboard.press("Escape");
  await wait(()=>!ctx().paused && ctx().world.visible);
  console.log("Museum entry, donation, all four filled displays and exit passed");

  const ids=await evaluate(()=>{
    C.checkRewards(); // replaying the reward check must not duplicate the prizes
    const inv=POCO_APP.ECO().inv;
    return C.decorations().map(d=>{
      const defs=ISLAND_CATALOG.items.filter(it=>it.id===d.item);
      if (!d.got || inv[d.item]!==1 || defs.length!==1 || defs[0].en!==d.en || defs[0].es!==d.es)
        throw Error("Missing or duplicate reward "+d.item);
      return d.item;
    });
  });
  assert.equal(ids.length,6);
  await page.setViewport({width:1080,height:800,isMobile:true,hasTouch:true});
  await evaluate(()=>{
    document.querySelector('[data-w="exit"]').click();
    __poco.side("en");
    POCO_SHOP.bag();
  });
  await wait(()=>[...document.querySelectorAll('[data-act="place"][data-id^="life_"]')].length>=6);
  assert.ok(await evaluate(async ids=>{
    const cards=ids.map(id=>document.querySelector('[data-act="place"][data-id="'+id+'"]').closest("article"));
    await Promise.all(cards.map(c=>c.querySelector("img").decode()));
    return cards.every(c=>!c.querySelector("button").disabled);
  },ids));
  await shot("reward-bag");
  await page.click('[data-act="place"][data-id="'+ids[0]+'"]');
  await wait(()=>ctx()?.island==="home" && ctx().camera.position.y>24 && document.querySelector("[data-eco=place]"));
  const tapAt=async (x,y,z)=>{
    const [px,py]=await evaluate((x,y,z)=>{
      const camera=ctx().camera, q=camera.position.clone().set(x,y,z).project(camera);
      const r=document.querySelector(".isl-cv").getBoundingClientRect();
      return [r.left+(1+q.x)*r.width/2,r.top+(1-q.y)*r.height/2];
    },x,y,z);
    await page.mouse.click(px,py);
  };
  const places=[[-2.5,-.5],[-1.5,1],[2,-.5],[3.5,-1],[-3,1.5],[3.5,1]];
  for (const [i,id] of ids.entries()) {
    if (i) await page.$eval('[data-eco="'+id+'"]',b=>b.click());
    await page.waitForFunction(id=>node("item_"+id)?.material.transparent,{},id);
    await evaluate(()=>frames(6));
    const [x,z]=places[i];
    await tapAt(x,0,z);
    assert.equal(await page.$eval('[data-eco="place"]',b=>b.disabled),false,"place "+id);
    if (i===3) await page.click('[data-eco="rotate"]');
    if (i===4) await shot("reward-preview");
    await page.click('[data-eco="place"]');
    await page.waitForFunction(id=>node("tap_"+id) && !node("item_"+id).material.transparent,{},id);
  }
  const rotation=id=>evaluate(id=>POCO_APP.ECO().placed.find(o=>o.id===id).rot,id);
  assert.equal(await rotation(ids[3]),Math.PI/2);
  await tapAt(places[3][0],.94,places[3][1]);
  await page.click('[data-eco="store"]');
  await wait(()=>!node("tap_life_ship_wheel"));
  await page.$eval('[data-eco="life_ship_wheel"]',b=>b.click());
  await tapAt(places[3][0],0,places[3][1]);
  await page.click('[data-eco="place"]');
  await page.click('[data-eco="done"]');
  await evaluate(()=>frames(44));
  await shot("rewards");
  assert.equal(await rotation(ids[3]),0);
  await evaluate(()=>{
    document.querySelector('[data-w="exit"]').click();
    POCO_APP.island({home:true});
  });
  await page.waitForFunction(ids=>ids.every(id=>node("tap_"+id)),{},ids);
  await evaluate(()=>frames(16));
  for (const id of ids) {
    const [x,y,z]=await evaluate(id=>node("tap_"+id).position.toArray(),id);
    await tapAt(x,y,z);
    await page.evaluate(pressAction);
    await page.waitForFunction(id=>{
      const a=node(id+"_anim");
      if (document.querySelectorAll("#islBub.on").length!==1) return false;
      return a.material.emissive.getHex() || a.rotation.x || a.rotation.y || a.rotation.z ||
        a.scale.x!==1 || a.scale.y!==1 || (id==="life_fish_tank" && Math.abs(a.position.x)>.001);
    },{timeout:4500},id);
  }
  await shot("reward-reactions");
  assert.ok(await evaluate(()=>balance===POCO_APP.ECO().carrots));
  assert.deepEqual(errors,[]);
  console.log("Six rewards, bag art, preview, placement, rotation, return, taps and carrot balance passed");
} catch (e) {
  if (page) await shot("failure").catch(()=>{});
  throw e;
} finally {await browser?.close();server.close();}
