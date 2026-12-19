// Run from the repository root. During integration JOBS_JS can point at jobs.js in a sibling checkout.
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { strict as assert } from "node:assert";
import puppeteer from "puppeteer-core";

const out = process.env.SHOTS || ".private/crew";
await mkdir(out, {recursive:true});
const mime = { html:"text/html",js:"text/javascript",css:"text/css",wasm:"application/wasm",png:"image/png",glb:"model/gltf-binary" };
const server = createServer(async (req,res) => {
  const path = new URL(req.url,"http://localhost").pathname;
  const file = path === "/" ? "index.html" : "."+path;
  try {
    const data = await readFile(file === "./world/world3d.js" && process.env.CREW_BUNDLE || file);
    res.setHeader("Content-Type",mime[file.split(".").pop()] || "application/octet-stream");
    res.end(data);
  } catch { res.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0,"127.0.0.1",resolve));
let browser,page;
try {
  browser = await puppeteer.launch({
    executablePath: process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe",
    args:process.env.NATIVE ? [] : ["--enable-unsafe-swiftshader","--use-angle=swiftshader","--ignore-gpu-blocklist"]
  });
  page = await browser.newPage();
  const errors = [];
  page.on("pageerror",e => { console.error(e); errors.push(String(e)); });
  page.on("console",m => { if (m.type()==="error" && !m.text().includes("Failed to load resource")) console.error(m.text()); });
  page.setDefaultTimeout(60000);
  const wait = (fn,...args) => page.waitForFunction(fn,{},...args);
  const shot = name => page.screenshot({path:out+"/"+name+".png"});
  const click = s => page.$eval(s,b=>b.click());
  await page.evaluateOnNewDocument(() => {
    const NativeDate = Date;
    window.dayOffset = 0;
    window.Date = class extends NativeDate {
      constructor(...args) { super(...(args.length ? args : [2026,11,22+window.dayOffset,21])); }
    };
    localStorage.setItem("pocoapoco.test","1");
    navigator.serviceWorker.register = () => Promise.reject(Error("Test"));
    window.__THREE_DEVTOOLS__ = new EventTarget();
    window.node = name => window.scene?.getObjectByName(name);
    __THREE_DEVTOOLS__.addEventListener("observe",({detail}) => {
      if (!detail.isWebGLRenderer) return;
      window.renderer = detail;
      const render = detail.render;
      detail.render = (s,c) => {
        window.scene = s; window.camera = c;
        render.call(detail,s,c);
      };
    });
  });
  await page.setViewport({width:1050,height:790});
  await page.goto("http://127.0.0.1:"+server.address().port,{waitUntil:"domcontentloaded"});
  await page.waitForSelector(".side");
  await click('.side[data-v="en"]');
  if (await page.$("#nm")) await click('[data-act=start][data-l="1"]');
  await page.waitForSelector(".eco-wallet");
  if (!await page.evaluate(()=>!!window.POCO_JOBS)) await page.addScriptTag({path:process.env.JOBS_JS || "jobs.js"});
  await page.evaluate(() => {
    const e = POCO_APP.ECO(), d = POCO_APP.today(), J = POCO_JOBS;
    if (d !== "2026-12-22") throw Error(d);
    e.carrots = 14000;
    e.land.size = 1;
    e.inv.bowl = e.inv.coop = e.inv.rod = 1;
    e.placed.push({id:"coop",uid:"coop1",x:-4.42,z:3.35,rot:0});
    POCO_FARM.sync(e,d);
    e.farm.feed = 8;
    e.farm.pens.coop.animals.push({name:"Pinto",color:"white",hunger:0,born:d});
    // The cook and crops can be on separate branches from the world.
    window.POCO_KITCHEN ||= {jobCook:()=>({en:"soup",es:"sopa"})};
    if (window.POCO_CROPS) {
      if (!Object.keys(e.crops.farms).length) POCO_CROPS.unlock("garden");
    } else e.crops = {date:d, farms:{garden:{}}};
    J.sync(e,d);
    window.staff = {farmhand:"fox",gardener:"duckling",harvester:"puppy",fisher:"penguin",cook:"kitten",accountant:"panda"};
    for (const [job,id] of Object.entries(staff)) {
      if (!POCO_PETS.adopt(e,id,d)) throw Error(id);
      if (!J.hire(id,job)) throw Error(job+" "+J.why(job));
    }
    if(!J.buyHousing() || !J.buyTavern()) throw Error("Build");
    window.phase=()=>node("night_crew")?.userData.phase;
    window.night=isNight=>dispatchEvent(new CustomEvent("poco:time-of-day",{detail:{isNight}}));
    POCO_APP.island({home:true});
  });
  await wait(()=>node("bunkhouse_1") && node("tavern"));
  await page.evaluate(()=>{night(false); POCO_JOBS.buyHousing();});
  await wait(()=>phase()==="day" && node("bunkhouse_2"));
  await page.evaluate(()=>POCO_JOBS.buyHousing());
  await wait(()=>node("bunkhouse_3"));
  await shot("island");
  await page.evaluate(()=>{night(true); if(!POCO_JOBS.outing("beer")) throw Error("Outing failed");});
  const until=p=>wait(p=>phase()===p,p);
  await until("walkOut");
  await until("toast");
  await wait(()=>node("crew_fox")?.userData.action==="toast");
  await new Promise(r=>setTimeout(r,980));
  const stats=()=>page.evaluate(()=>({phase:phase(),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}));
  console.log(await stats());
  assert.equal(await page.evaluate(()=>node("night_crew").children.filter(o=>o.userData.action==="toast" && o.getObjectByName("beer_mug")?.visible).length),7);
  await page.waitForSelector(".crew-toast",{visible:true});
  await shot("toast");
  await until("dance");
  await shot("dance");
  await until("walkHome");
  await until("sleep");
  await wait(()=>node("crew_panda")?.userData.outside && !node("pet").visible);
  await new Promise(r=>setTimeout(r,1300));
  await shot("outdoors");
  console.log(await stats());
  const p=await page.evaluate(()=>{
    const v=node("bunkhouse_3").position.clone().setY(1.25).project(camera);
    return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2];
  });
  await page.mouse.click(...p);
  await page.waitForSelector('[data-k="bunkhouse"]',{visible:true,timeout:15000});
  await click('[data-k="bunkhouse"]');
  await wait(()=>node("bunkhouse_room")?.visible && !document.querySelector(".isle-changing"));
  assert.equal(await page.evaluate(()=>POCO_JOBS.beds().filter(c=>!c.outside && node("bed_"+c.bed)?.getObjectByName("crew_"+c.pet)?.userData.action==="sleep").length),6);
  assert.equal(await page.evaluate(()=>node("bunkhouse_room").getObjectsByProperty("isMesh",true).filter(o=>o.name.startsWith("nameplate_")).length),6);
  await new Promise(r=>setTimeout(r,650));
  console.log(await stats());
  await shot("beds");
  await page.keyboard.down("w");
  await wait(()=>__isl.p[1]<1.5);
  await page.keyboard.up("w");
  await click("[data-w=outside]");
  await wait(()=>!node("bunkhouse_room").visible);
  await page.evaluate(()=>night(false));
  await until("day");
  await wait(()=>node("pet").visible && node("worker_farmhand").visible);
  assert.deepEqual(errors,[]);
  console.log("Bunkhouse upgrades, evening toast, walk home, six named beds, grass blanket and morning OK");
} catch (err) {
  if (page) {
    console.error(await page.evaluate(()=>[document.body.innerText.slice(0,400),window.phase?.(),window.__isl?.p,window.__isl?.goal,window.node?.("bunkhouse_3")?.position]));
    await page.screenshot({path:out+"/error.png"});
  }
  throw err;
} finally {
  await browser?.close();
  server.close();
}
