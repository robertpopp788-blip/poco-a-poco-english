// Run from the repository root. During integration JOBS_JS can point at jobs.js in a sibling checkout.
import { createServer } from "node:http";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { strict as assert } from "node:assert";
import puppeteer from "puppeteer-core";

const out = process.env.SHOTS || ".private/jobs";
await mkdir(out, {recursive:true});
const mime = { html:"text/html",js:"text/javascript",css:"text/css",wasm:"application/wasm",png:"image/png",glb:"model/gltf-binary" };
const server = createServer(async (req,res) => {
  const path = new URL(req.url,"http://localhost").pathname;
  const file = path === "/" ? "index.html" : "."+path;
  try {
    const data = await readFile(file);
    res.setHeader("Content-Type",mime[file.split(".").pop()] || "application/octet-stream");
    res.end(data);
  } catch { res.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0,"127.0.0.1",resolve));
let browser,page;
try {
  browser = await puppeteer.launch({
    executablePath: process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe",
    args:["--enable-unsafe-swiftshader","--use-angle=swiftshader","--ignore-gpu-blocklist"]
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
      constructor(...args) { super(...(args.length ? args : [2026,11,21+window.dayOffset,12])); }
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
    if (d !== "2026-12-21") throw Error(d);
    e.carrots = 14000;
    e.land.size = 3;
    e.inv.coop = e.inv.rod = 1;
    e.placed.push({id:"coop",uid:"coop1",x:-4.42,z:3.35,rot:0});
    POCO_FARM.sync(e,d);
    e.farm.feed = 8;
    e.farm.pens.coop.animals.push({color:"white",hunger:0,born:d});
    // The cook and crops can be on separate branches from the world.
    window.POCO_KITCHEN ||= {jobCook:()=>({en:"soup",es:"sopa"})};
    if (window.POCO_CROPS) {
      if (!Object.keys(e.crops.farms).length) POCO_CROPS.unlock("garden");
    } else e.crops = {date:d, farms:{garden:{}}};
    J.sync(e,d);
    e.jobs.date = "2026-12-20";
    e.tax.week = "2026-12-14";
    e.total += 200;
    J.sync(e,d);
    window.staff = {farmhand:"fox",gardener:"duckling",harvester:"puppy",fisher:"penguin",cook:"kitten",accountant:"panda"};
    for (const [job,id] of Object.entries(staff)) {
      if (!POCO_PETS.adopt(e,id,d)) throw Error(id);
      if (job !== "accountant" && !J.hire(id,job)) throw Error(job+" "+J.why(job));
    }
    window.realPages = POCO_SHOP;
    window.pages = [];
    // Spy at the shop boundary. Let the real jobs API route each interaction.
    window.POCO_SHOP = {...POCO_SHOP,jobs:()=>pages.push("jobs"),taxes:()=>pages.push("taxes")};
    POCO_APP.island({home:true});
  });
  await wait(()=>node("tax_collector"));
  assert.ok(await page.evaluate(()=>node("tax_collector").position.z > 10),"arrival at dock");
  await wait(()=>islBub.classList.contains("on") && islBub.textContent.includes("report"));
  await wait(()=>node("gardener_tool").visible && node("farmhand_tool").visible);
  await shot("report");
  await wait(()=>!document.querySelector(".tax-tag").hidden);
  await shot("monday");
  assert.ok(await page.evaluate(()=>POCO_APP.ECO().placed.some(p=>p.id==="coop")));
  const tap = async (id,y) => {
    const p = await page.evaluate((id,y)=>{
      const v = node(id).position.clone().setY(y).project(camera);
      return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2];
    },id,y);
    await page.mouse.click(...p);
  };
  await tap("tax_collector",1.28);
  await tap("pet",.88);
  assert.deepEqual(await page.evaluate(()=>pages),["taxes","jobs"]);
  await page.setViewport({width:390,height:844});
  await wait(()=>innerWidth===390 && Math.abs(camera.aspect-390/844)<.01);
  await shot("mobile");
  await page.click(".phone-peek");
  await wait(()=>islandPhone.open && !islandPhone.getAnimations().length);
  for (const id of ["pets","taxes"]) await page.waitForSelector("[data-eco="+id+"].dot",{visible:true});
  await shot("phone");
  await page.setViewport({width:844,height:390});
  assert.ok(await page.evaluate(()=>[...document.querySelectorAll(".phone-app")].every(b=>{
    const r = b.getBoundingClientRect();
    return r.width>=44 && r.height>=44 && r.bottom<=innerHeight && r.right<=innerWidth;
  })));
  await shot("landscape");
  await page.setViewport({width:390,height:844});
  await page.click("[data-eco=pets]");
  await page.click("[data-eco=jobs]");
  await wait(()=>!islandPhone.open && !history.state?.islandPhone);
  await page.click(".phone-peek");
  await wait(()=>islandPhone.open && !islandPhone.getAnimations().length);
  await page.click("[data-eco=taxes]");
  assert.deepEqual(await page.evaluate(()=>pages.slice(2)),["jobs","taxes"]);
  await page.setViewport({width:1050,height:790});
  assert.ok(await page.evaluate(()=>POCO_JOBS.hire(staff.accountant,"accountant")));
  await wait(()=>node("ledger") && Object.keys(staff).every(k=>node(k+"_tool").visible));
  assert.ok(await page.evaluate(()=>!node("resting").children.length && !POCO_JOBS.taxBadge() && !document.querySelector("[data-eco=taxes].dot")));
  await wait(()=>!document.querySelector(".tax-tag").hidden);
  console.log(await page.evaluate(()=>({draws:renderer.info.render.calls,triangles:renderer.info.render.triangles,
    sites: Object.keys(staff).map(k=>[k,...node("worker_"+k).position.toArray()])})));
  const pen = await page.evaluate(()=>node("accountant_tool").position.x);
  await wait(x=>node("accountant_tool").position.x!==x,pen);
  await shot("team");
  // Separate camera for detail shots without changing the game camera or its controls.
  for (const id of ["tax_collector","worker_fisher","worker_accountant","worker_cook","worker_gardener","worker_harvester","worker_farmhand"]) {
    const png = await page.evaluate(id=>{
      const cam = camera.clone(), v = node(id).position.clone();
      v.y = id==="tax_collector" ? .96 : .63;
      cam.position.copy(v);
      cam.position.x += id==="worker_fisher" ? -2.11 : -.61;
      cam.position.y += 1.35; cam.position.z += id==="tax_collector" ? 4.66 : 3.45;
      cam.lookAt(v); cam.updateProjectionMatrix();
      renderer.render(scene,cam);
      return renderer.domElement.toDataURL();
    },id);
    await writeFile(out+"/"+id+".png",Buffer.from(png.split(",")[1],"base64"));
  }
  await page.evaluate(()=>{ POCO_JOBS.seen(); POCO_JOBS.fire(staff.cook); });
  await wait(()=>!node("worker_cook") && !document.querySelector("[data-eco=pets].dot"));
  if (await page.evaluate(()=>typeof realPages.jobs==="function" && typeof realPages.taxes==="function")) {
    await page.evaluate(()=>{ window.POCO_SHOP = realPages; });
    await tap("tax_collector",1.28);
    await page.waitForSelector(".tax-page");
    await shot("taxes");
    await click('[data-page=jobs]');
    await page.waitForSelector(".job-page");
    await shot("board");
  }
  // Next day, a paid bill no longer calls the collector. Unfed pets stay home.
  await page.evaluate(()=>{
    window.dayOffset++;
    const e = POCO_APP.ECO();
    POCO_JOBS.sync(e,POCO_APP.today());
    window.oldScene = scene;
    POCO_APP.island({home:true});
  });
  await wait(()=>scene!==oldScene && !!node("crew"));
  assert.deepEqual(await page.evaluate(()=>[!!node("tax_collector"),node("crew").children.length,POCO_JOBS.working().length]),[false,0,0]);
  assert.deepEqual(errors,[]);
  console.log("Monday visit, manager, phone badges, jobs board, six workers, dismissal and Tuesday hunger OK");
} catch (err) {
  if (page) {
    console.error(await page.evaluate(()=>document.body.innerText.slice(0,400)));
    await page.screenshot({path:out+"/error.png"});
  }
  throw err;
} finally {
  await browser?.close();
  server.close();
}
