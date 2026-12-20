import { pressAction } from "./test_action.mjs";
// Run from the repo root. Use --night with the bunkhouse. JOBS_JS and WORLD_JS can point at sibling builds.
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
    const data = await readFile(file === "./world/world3d.js" && process.env.WORLD_JS ? process.env.WORLD_JS : file);
    res.setHeader("Content-Type",mime[file.split(".").pop()] || "application/octet-stream");
    res.end(data);
  } catch { res.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0,"127.0.0.1",resolve));
const night = process.argv.includes("--night");
let browser,page;
async function run() {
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
    window.testHour = 12;
    addEventListener("poco:time-of-day", e => { window.lastPhase = e.detail.phase; });
    window.Date = class extends NativeDate {
      constructor(...args) { super(...(args.length ? args : [2026,11,21+window.dayOffset,window.testHour])); }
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
  await page.evaluate(night => {
    const e = POCO_APP.ECO(), d = POCO_APP.today(), J = POCO_JOBS;
    if (d !== "2026-12-21") throw Error(d);
    e.carrots = 14000;
    e.land.size = 3;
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
    e.jobs.date = "2026-12-20";
    e.tax.week = "2026-12-14";
    e.total += 200;
    J.sync(e,d);
    window.staff = {farmhand:"fox",gardener:"duckling",harvester:"puppy",fisher:"penguin",cook:"kitten",accountant:"panda"};
    for (const [job,id] of Object.entries(staff)) {
      if (!POCO_PETS.adopt(e,id,d)) throw Error(id);
      if ((night || job !== "accountant") && !J.hire(id,job)) throw Error(job+" "+J.why(job));
    }
    window.realPages = POCO_SHOP;
    window.pages = [];
    // Spy at the shop boundary. Let the real jobs API route each interaction.
    window.POCO_SHOP = {...POCO_SHOP,jobs:()=>pages.push("jobs"),taxes:()=>pages.push("taxes")};
    POCO_APP.island({home:true});
  },night);
  if (night) {
    await nightShift(wait, shot);
    assert.deepEqual(errors,[]);
    return;
  }
  await wait(()=>node("tax_collector"));
  assert.ok(await page.evaluate(()=>node("tax_collector").position.z > 10),"arrival at dock");
  await wait(()=>islBub.classList.contains("on") && islBub.textContent.includes("report"));
  await wait(()=>node("gardener_tool").visible && node("farmhand_tool").visible);
  await shot("report");
  await wait(()=>node("tax_collector").position.z < 10);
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
  await page.evaluate(pressAction,"tax_collector");
  await page.waitForSelector(".work-card[open]");
  await new Promise(r=>setTimeout(r,1150));
  await shot("otter-talk");
  await click("[data-work=bill]");
  await new Promise(r=>setTimeout(r,1450));
  await wait(()=>{
    const p=node("pet").position.clone().setY(.95).project(camera);
    if (Math.abs(p.x)>.84 || Math.abs(p.y)>.78 || Object.keys(staff).some(k=>node("worker_"+k)?.position.distanceTo(node("pet").position)<1.3)) return false;
    for (const type of ["pointerdown","pointerup"]) renderer.domElement.dispatchEvent(new PointerEvent(type,{
      pointerId:35,clientX:(1+p.x)*innerWidth/2,clientY:(1-p.y)*innerHeight/2
    }));
    return true;
  });
  await page.evaluate(pressAction,"report");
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
  await wait(()=>node("ledger") && Object.keys(staff).every(k=>node(k+"_tool")));
  assert.ok(await page.evaluate(()=>!node("resting").children.length && !POCO_JOBS.taxBadge() && !document.querySelector("[data-eco=taxes].dot")));
  await wait(()=>node("tax_collector").position.z < 10);
  console.log(await page.evaluate(()=>({draws:renderer.info.render.calls,triangles:renderer.info.render.triangles,
    sites: Object.keys(staff).map(k=>[k,...node("worker_"+k).position.toArray()])})));
  await shot("team");
  assert.equal(await page.$(".work-voice:not([hidden])"),null);
  await wait(()=>node("pet").userData.checks>0);
  const workers = await page.evaluate(()=>Object.keys(staff));
  await page.setViewport({width:390,height:844});
  await wait(()=>Math.abs(camera.aspect-390/844)<.01);
  async function talkTo(job) {
    // A worker on the move can slip out from under one tap, or another walker can step in front: tap again, closing a wrong card first.
    for (let attempt=0; attempt<8; attempt++) {
      // A bush or a flower can hide the worker's middle from this camera: aim at its head or feet next time.
      await tapWorker(job,[.76,1.05,.5][attempt%3]);
      // The tap walks over and offers the worker on the action button; a missed tap offers something else, or nothing.
      const offered=await page.waitForFunction(()=>!__isl.t && !islAction.hidden && islAction.dataset.k,{timeout:8000}).then(h=>h.jsonValue(),()=>null);
      if (offered!=="worker_"+job) { console.log("  (tap offered "+offered+", not the "+job+", again)"); continue; }
      await page.evaluate(pressAction,"worker_"+job);
      if (await page.waitForSelector(".work-card[open]",{timeout:4000}).then(()=>true,()=>false)) {
        const title=await page.$eval("#crew-title",b=>b.textContent);
        if (title.toLowerCase().includes(job)) return;
        console.log("  (tapped "+title+" instead of the "+job+", again)");
        await click("[data-work=close]");
        await new Promise(r=>setTimeout(r,800));
      }
    }
    assert.fail("couldn't open the "+job+"'s card");
  }
  async function tapWorker(job,y=.76) {
    // Project and tap in the same frame, even on a slow software renderer.
    return page.waitForFunction((job,y)=>{
      const w=node("worker_"+job),v=w.position.clone().setY(y).project(camera);
      if (Math.abs(v.x)>.92 || Math.abs(v.y)>.91) return false;
      if (node("pet").position.distanceTo(w.position)<1.1 || Object.keys(staff).some(k=>k!==job && node("worker_"+k)?.position.distanceTo(w.position)<1)) return false;
      // The otter and the companion walk the same paths: tap only when neither stands in front of the worker on screen.
      for (const o of [node("tax_collector"),node("pet")]) {
        const q=o?.position.clone().setY(.76).project(camera);
        if (q && q.z<v.z && Math.abs(q.x-v.x)<.18 && Math.abs(q.y-v.y)<.3) return false;
      }
      const cv=renderer.domElement;
      for (const type of ["pointerdown","pointerup"]) cv.dispatchEvent(new PointerEvent(type,{
        pointerId:33,clientX:(1+v.x)*innerWidth/2,clientY:(1-v.y)*innerHeight/2
      }));
      return true;
    },{},job,y).then(()=>true);
  }
  for (const job of workers) {
    await talkTo(job);
    const line=await page.$eval(".work-voice",b=>b.textContent);
    assert.ok(line && await page.$(".work-voice small"));
    const start=await page.evaluate(job=>node("worker_"+job).position.toArray(),job);
    await click("[data-work=talk]");
    assert.notEqual(await page.$eval(".work-voice",b=>b.textContent),line);
    await new Promise(r=>setTimeout(r,1250));
    assert.deepEqual(await page.evaluate(job=>node("worker_"+job).position.toArray(),job),start);
    await shot("talk-"+job);
    await click("[data-work=close]");
    await new Promise(r=>setTimeout(r,1550));
    console.log(job,"talk OK");
  }
  await page.setViewport({width:1050,height:790});
  await wait(()=>Object.keys(staff).every(k=>node("worker_"+k).userData.laps>0));
  console.log("All six rounds completed, including patrol and worker conversations");
  await page.evaluate(()=>POCO_JOBS.seen());
  await talkTo("cook");
  await click("[data-work=feed]");
  await click("[data-work=meal]");
  assert.equal(await page.evaluate(()=>POCO_PETS.find(POCO_APP.ECO(),staff.cook).through),"2026-12-22");
  await click("[data-work=fire]");
  await click("[data-work=confirm]");
  await wait(()=>!node("worker_cook") && !document.querySelector("[data-eco=pets].dot"));
  await talkTo("accountant");
  await click("[data-work=change]");
  await click("[data-work=assign][data-role=cook]");
  await click("[data-work=start]");
  await wait(()=>node("worker_cook") && !node("worker_accountant"));
  assert.ok(await page.evaluate(()=>POCO_JOBS.team().workers.some(w=>w.job==="cook" && w.pet===staff.accountant)));
  console.log("Feed, fire and reassignment OK");
  if (await page.evaluate(()=>typeof realPages.jobs==="function" && typeof realPages.taxes==="function")) {
    await page.evaluate(()=>{ window.POCO_SHOP = realPages; });
    await page.evaluate(()=>POCO_JOBS.taxPage());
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
  assert.deepEqual(await page.evaluate(()=>[!!node("tax_collector"),node("crew").children.filter(o=>o.name.startsWith("worker_")).length,POCO_JOBS.working().length]),[false,0,0]);
  await wait(()=>node("off_farmhand"));
  await tap("off_farmhand",.79);
  await page.evaluate(pressAction);
  await page.waitForSelector(".work-card[open]");
  assert.match(await page.$eval(".work-stats",b=>b.textContent),/Hungry/);
  await click("[data-work=feed]");
  await click("[data-work=meal]");
  assert.equal(await page.evaluate(()=>POCO_PETS.mood(POCO_PETS.find(POCO_APP.ECO(),staff.farmhand),POCO_APP.today()).missed),0);
  assert.deepEqual(errors,[]);
  console.log("Monday visit, manager, phone badges, jobs board, six workers, dismissal and Tuesday hunger OK");
}

// --night exercises the bunkhouse on its own or with the island clock integrated.
async function nightShift(wait, shot) {
  await wait(() => node("worker_fisher") && node("night_crew"));
  const clock = await page.evaluate(() => !!window.lastPhase);
  const phase = (hour, phase, isNight) => page.evaluate((hour, phase, isNight, clock) => {
    window.testHour = hour;
    // During development the clock and the bunkhouse can be on separate branches.
    if (!clock) dispatchEvent(new CustomEvent("poco:time-of-day", {detail:{hour,phase,isNight}}));
  }, hour, phase, isNight, clock);
  const totals = () => page.evaluate(() => [POCO_APP.ECO().carrots, POCO_JOBS.report(), POCO_JOBS.tax()]);
  const asleep = () => wait(() => node("night_crew")?.userData.phase === "sleep");
  const awake = () => wait(() => node("night_crew")?.userData.phase === "day" && node("pet").visible &&
    POCO_JOBS.beds().every(({pet}) => !node("crew_"+pet)));
  const checkBeds = async () => {
    const assignments = await page.evaluate(() => POCO_JOBS.beds().map(({pet, outside, bed}) => {
      const sleeper = node("crew_"+pet);
      return [pet, outside, bed, sleeper?.userData.action, sleeper?.userData.outside, sleeper?.parent.name];
    }));
    assert.equal(assignments.length, 7);
    for (const [pet, outside, bed, action, onLawn, parent] of assignments) {
      assert.equal(action, "sleep", pet);
      if (!outside) assert.equal(parent, "bed_"+bed, pet);
      assert.equal(onLawn, outside, pet+" assigned to bed "+bed);
    }
  };
  const before = await totals();
  await phase(17, "dusk", true);
  await wait(() => node("night_crew").userData.phase === "walkHome");
  assert.equal(await page.evaluate(() => window.lastPhase), "dusk");
  await shot("walk-home");
  await asleep();
  await checkBeds();
  assert.ok(await page.evaluate(() => !node("pet").visible && POCO_JOBS.beds().every(b => b.outside)));
  assert.ok(await page.evaluate(() => Object.keys(staff).every(k => !node("worker_"+k).visible)));
  const ids = () => page.evaluate(() => POCO_JOBS.beds().map(({pet}) => node("crew_"+pet)?.uuid));
  const sleeping = await ids();
  await phase(22, "night", true);
  await wait(() => window.lastPhase === "night");
  assert.deepEqual(await ids(), sleeping, "night did not restart the walk home");
  if (clock) await wait(() => POCO_JOBS.beds().some(({pet}) => node("crew_"+pet)?.userData.action === "sleep"));
  await shot("porch");
  await phase(7, "dawn", false);
  await awake();
  await wait(() => node("worker_fisher")?.userData.laps > 0 && node("pet").userData.checks > 0);
  assert.deepEqual(await totals(), before, "shift changes must not run the daily jobs twice");
  assert.ok(await page.evaluate(() => !POCO_JOBS.beds().some(({pet}) => node("crew_"+pet)?.userData.action === "sleep") && Object.keys(staff).every(k => node("worker_"+k).visible)));
  await shot("dawn");

  // Enter an already-dark island with room for the manager and the first hire.
  await page.evaluate(() => {
    if (!POCO_JOBS.buyHousing()) throw Error("Housing purchase failed");
    window.testHour = 22;
    window.previousScene = scene;
    POCO_APP.island({home:true});
  });
  await wait(() => scene !== previousScene && node("night_crew") && node(POCO_JOBS.housing().node));
  if (!clock) await phase(22, "night", true);
  await asleep();
  await shot("bunkhouse");
  const target = await page.evaluate(() => {
    const house = node(POCO_JOBS.housing().node);
    const p = house.position.clone().setY(1.6*house.scale.y).project(camera);
    return [(1+p.x)*innerWidth/2,(1-p.y)*innerHeight/2];
  });
  await page.mouse.click(...target);
  await page.waitForSelector('#islAction[data-k="bunkhouse"]',{visible:true});
  await page.click('[data-k="bunkhouse"]');
  await wait(() => node("bunkhouse_room")?.visible && !document.querySelector(".isle-changing"));
  await checkBeds();
  assert.deepEqual(await page.evaluate(() => POCO_JOBS.beds().map(c => c.bed)), [0,1,null,null,null,null,null]);
  if (clock) await wait(() => POCO_JOBS.beds().some(({pet}) => node("crew_"+pet)?.userData.action === "sleep"));
  await shot("beds");
  await phase(7, "dawn", false);
  await awake();
  console.log("Manager and six hires walked home, slept, resumed work and used assigned beds", clock ? "(local clock)" : "(clock events)");
}

try {
  await run();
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
