import { pressAction } from "./test_action.mjs";
// Run from the repo root with world/src dependencies installed.
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import assert from "node:assert/strict";
import puppeteer from "puppeteer-core";
const out = ".private/fields";
await mkdir(out,{recursive:true});
const mime={html:"text/html",css:"text/css",js:"text/javascript",glb:"model/gltf-binary",wasm:"application/wasm",png:"image/png"};
const server=createServer(async(req,res)=>{
  try {
    let file=new URL(req.url,"http://localhost").pathname.slice(1)||"index.html";
    if (!/^[\w./-]+$/.test(file) || file.includes("..")) throw Error();
    const overlay=process.env.CROPS_DIR && ["index.html","world/catalog.js","app.js","shop.js","world/shop.css","crops-state.js"].includes(file);
    const data=await readFile(overlay ? process.env.CROPS_DIR+"/"+file : file);
    res.setHeader("content-type",mime[file.split(".").at(-1)] || "application/octet-stream");
    res.end(data);
  } catch { res.writeHead(404).end(); }
});
await new Promise(done=>server.listen(0,"127.0.0.1",done));
let browser;
try {
  browser=await puppeteer.launch({executablePath:process.env.CHROME||"C:/Program Files/Google/Chrome/Application/chrome.exe",
    args:process.env.NATIVE ? [] : ["--enable-unsafe-swiftshader","--use-angle=swiftshader","--ignore-gpu-blocklist"]});
  const page=await browser.newPage(), errors=[];
  page.setDefaultTimeout(75000);
  page.on("pageerror",e=>{ console.error(e); errors.push(e.message); });
  page.on("console",m=>{ if (["error","warn"].includes(m.type()) && !m.text().includes("Failed to load resource")) console.log(m.text().slice(0,360)); });
  const wait=fn=>page.waitForFunction(fn);
  const click=sel=>page.$eval(sel,b=>b.click());
  const shot=id=>page.screenshot({path:out+"/"+id+".png"});
  const tap=async(x,y,z)=>{
    const [u,v]=await page.evaluate((x,y,z)=>{
      const p=camera.position.clone().set(x,y,z).project(camera);
      return [(1+p.x)*innerWidth/2,(1-p.y)*innerHeight/2];
    },x,y,z);
    await page.mouse.click(u,v);
  };
  await page.evaluateOnNewDocument(()=>{
    navigator.serviceWorker.register=()=>Promise.reject(new Error("Test"));
    localStorage.setItem("pocoapoco.test","1");
    window.__THREE_DEVTOOLS__=new EventTarget();
    window.node=name=>window.scene?.getObjectByName(name);
    __THREE_DEVTOOLS__.addEventListener("observe",({detail:r})=>{
      if(!r.isWebGLRenderer) return;
      const render=r.render;
      r.render=function(s,c){
        window.scene=s; window.camera=c; window.renderer=r;
        render.call(r,s,c);
      };
    });
  });
  await page.setViewport({width:1280,height:900});
  await page.goto("http://127.0.0.1:"+server.address().port,{waitUntil:"domcontentloaded"});
  await page.waitForSelector(".side");
  await click('.side[data-v=en]');
  if(await page.$("#nm")) await click('[data-act=start][data-l="1"]');
  await page.waitForSelector(".eco-wallet");
  // The standalone art check can run before the recipe UI is merged.
  const standalone=!!process.env.CROPS_DIR && await page.evaluate(()=>!window.POCO_KITCHEN);
  if (standalone) await page.evaluate(()=>{
    window.POCO_KITCHEN={page:()=>{window.openedKitchen=true;}};
  });
  await page.evaluate(()=>{
    const e=POCO_APP.ECO(), C=POCO_CROPS;
    e.carrots=12000;
    e.land.size=1;
    for(const f of C.farms()){
      C.unlock(f.key);
      for(let i=0;i<f.maxPlots;i++){
        if(i>=C.farms().find(x=>x.key===f.key).plots.length) C.addPlot(f.key);
        const c=f.crops[i%f.crops.length];
        C.plant(f.key+":"+i,c.id);
        e.crops.farms[f.key].plots[i].grown=c.days;
      }
      C.sprinkler(f.key,7);
    }
    e.crops.farms.garden.plots[6].grown=0;
    POCO_APP.save();
    POCO_APP.island({home:true});
  });
  await wait(()=>node("farm_plots") && node("farm_cacao") && !document.querySelector("#islBub.on"));
  const info=()=>page.evaluate(()=>({
    plots:node("farm_plots").instanceCount, houses:POCO_CROPS.farms().filter(f=>node("farm_"+f.key)).length,
    scale:node("farm_garden").scale.x,draws:renderer.info.render.calls,triangles:renderer.info.render.triangles
  }));
  const small=await info();
  console.log("Small island",small);
  assert.equal(small.houses,10);
  await shot("small");
  const [x,z,s]=await page.evaluate(()=>{const h=node("farm_garden");return [h.position.x,h.position.z,h.scale.x];});
  await tap(x-.877*s,.48*s,z+.79*s);
  await page.evaluate(pressAction);
  assert.ok(await page.evaluate(()=>POCO_CROPS.plot("garden:6").watered));
  await tap(x,.54*s,z+.79*s);
  await page.evaluate(pressAction);
  assert.ok(await page.evaluate(()=>!!POCO_APP.ECO().inv.lettuce));
  console.log("Water and harvest by tapping plots OK");
  await tap(x,1.15*s,z-.81*s);
  await page.evaluate(pressAction);
  await page.waitForSelector('[data-farm=garden]');
  await page.evaluate(()=> {
    POCO_APP.ECO().land.size=4;
    POCO_APP.island({home:true});
  });
  await wait(()=>node("farm_plots") && renderer.domElement.isConnected);
  const large=await info();
  console.log("Large island",large);
  assert.equal(large.houses,10);
  assert.ok(large.scale>small.scale);
  await shot("large");
  await click("[data-w=zin]");
  await click("[data-w=zin]");
  const frame=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
  await frame();
  await shot("close");
  await click("[data-w=zout]");
  await click("[data-w=zout]");
  await frame();
  await tap(0,1.28,-2.3);
  await wait(()=>!islAction.hidden && islAction.dataset.k==="cottage");
  await click('#islAction[data-k=cottage]');
  await wait(()=>window.camera?.isOrthographicCamera && node("kitchen_counter"));
  await shot("kitchen");
  const [cx,cz]=await page.evaluate(()=>{const h=node("kitchen_counter");return [h.position.x,h.position.z];});
  await tap(cx,1,cz);
  await page.evaluate(pressAction);
  if (standalone) {
    await wait(()=>window.openedKitchen);
    console.log("Kitchen tap reached test callback");
  } else {
    await wait(()=>!document.getElementById("isl") || !!document.querySelector("dialog[open]"));
    console.log("Kitchen opened");
  }
  assert.deepEqual(errors,[]);
} finally {
  await browser?.close();
  server.close();
}
