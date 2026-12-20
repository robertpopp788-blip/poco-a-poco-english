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
    ctx().player.position.set(p.x+(p.x>0?-1.73:1.73),0,p.z+(p.z>24?-.57:.57));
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
    window.ctx=()=>window.__isl?.life;
    window.node=name=>ctx()?.scene.getObjectByName(name);
    window.frames=async n=>{for(let i=0;i<n;i++) await new Promise(requestAnimationFrame);};
    window.findTag=label=>[...document.querySelectorAll(".life-tag")].find(b=>!b.hidden && b.textContent.split(" · ")[0]===label);
  });
  await page.goto("http://127.0.0.1:"+server.address().port+"/index.html?time=12:00",{waitUntil:"domcontentloaded"});
  await evaluate(()=>{
    document.querySelector('[data-v="en"]').click();
    document.querySelector('[data-act="start"][data-l="1"]').click();
    POCO_APP.island();
  });
  await wait(()=>node("collect_bug0"));
  await page.addStyleTag({content:".isl-bubble{display:none!important}"});
  await evaluate(()=>{window.C=POCO_LIFE_COLLECT;window.balance=POCO_APP.ECO().carrots;});
  assert.equal(await evaluate(()=>C.catalog("bug").length),30);
  await near("collect_bug0");
  await tag("Net");
  assert.match(await evaluate(()=>document.querySelector(".life-layer").textContent),/hardware store.*ferretería/);
  await near("collect_bug1");
  // Cross the last metre within one frame (the island clamps dt).
  await evaluate(()=>{ctx().player.position.x=node("collect_bug1").position.x;});
  await wait(()=>!node("collect_bug1").visible);
  assert.match(await evaluate(()=>document.querySelector(".life-layer").textContent),/got away/);
  await near("collect_fossil0");
  await tag("Dig");
  assert.match(await evaluate(()=>document.querySelector(".life-layer").textContent),/shovel.*pala/);
  await evaluate(()=>{
    // Supply equipment without changing shop balances or opening hours.
    window.POCO_LIFE_SHOPS={has:id=>["bug_net","shovel"].includes(id)};
  });
  await wait(()=>!document.querySelector(".life-bubble"));
  await shot("dig");
  await tag("Dig");
  await wait(()=>node("exhibit_pit")?.visible);
  assert.ok(await evaluate(()=>C.bag().some(item=>item.kind.startsWith("fossil"))));
  await shot("pit");
  await near("collect_beach0");
  await wait(()=>!document.querySelector(".life-bubble"));
  await shot("shore");
  await tag("Pick up");
  await wait(()=>!node("collect_beach0").visible);
  assert.ok(await evaluate(()=>C.bag().some(item=>item.kind==="beach")));
  assert.equal(await evaluate(()=>Object.keys(POCO_APP.S.life["collect-3d"].en.spots).length),2);
  await near("collect_bug0");
  await wait(()=>!document.querySelector(".life-bubble"));
  await shot("bug");
  await tag("Net");
  await page.waitForSelector('[data-action="swing"]');
  await shot("net");
  await wait(()=>{
    const b=document.querySelector('[data-action="swing"]'), x=parseFloat(b?.closest("dialog").querySelector("span").style.left);
    if (x>=33 && x<=67) {b.click();return true;}
  });
  await wait(()=>C.bag().some(item=>item.kind==="bug"));
  await evaluate(()=>{
    const time=ctx().timeOfDay();
    ctx().timeOfDay=()=>({...time,phase:"night",isNight:true});
    dispatchEvent(new CustomEvent("poco:time-of-day"));
  });
  await evaluate(()=>frames(4));
  assert.ok(await evaluate(()=>ctx().root.getObjectByName("collect_3d").children.filter(o=>o.userData.kind==="bug")
    .every(o=>C.spawnTable("en","night").bug.some(b=>b.id===o.userData.id))));
  assert.equal(await evaluate(()=>node("collect_beach0").visible),false);
  await evaluate(()=>{ctx().api.today=()=>"2030-03-23";dispatchEvent(new CustomEvent("poco:time-of-day"));});
  await wait(()=>POCO_APP.S.life["collect-3d"].en.day==="2030-03-23");
  assert.deepEqual(await evaluate(()=>POCO_APP.S.life["collect-3d"].en.spots),{});
  console.log("Tool checks, net, beach, fossils, phase and daily reset passed");
  await evaluate(()=>{
    document.querySelector('[data-w="exit"]').click();
    __poco.side("geo");
    POCO_APP.island();
  });
  await wait(()=>ctx()?.island==="geo" && node("museum"));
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
  for (const name of ["terrarium","shells","fossils","fish","deep"]) {
    if (name!=="terrarium") await page.click('[data-dir="1"]');
    await page.waitForFunction(name=>Math.abs(node("museum_guest").position.x-7.5*["terrarium","shells","fossils","fish","deep"].indexOf(name))<.02,{},name);
    await evaluate(()=>frames(12));
    await shot(name);
    await page.click("[data-show]");
    assert.ok(await evaluate(()=>document.querySelectorAll("[data-specimen]").length)>0);
    await page.click("[data-specimen]");
  }
  await page.keyboard.press("Escape");
  await wait(()=>!ctx().paused && ctx().world.visible);
  assert.ok(await evaluate(()=>balance===POCO_APP.ECO().carrots));
  assert.deepEqual(errors,[]);
  console.log("Museum entry, donation, all five filled displays, exit and carrot balance passed");
} catch (e) {
  if (page) await shot("failure").catch(()=>{});
  throw e;
} finally {await browser?.close();server.close();}
