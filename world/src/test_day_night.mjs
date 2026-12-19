// Run from the repository root. Exercise the clock and a live sunset without
// changing the operating system clock or any saved game data.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import puppeteer from "puppeteer-core";
import { clockHour, timeOfDay } from "./timeOfDay.js";

assert.equal(clockHour("21:30"), 21.5);
assert.equal(clockHour("00:00"), 0);
for (const bad of [null, "", "24:00", "11:75", "15", "8:3"]) assert.equal(clockHour(bad), null);
const winter = new Date(2026,11,21,12);
const summer = new Date(2026,5,21,12);
const length = s => s.sunset - s.sunrise;
assert.ok(length(timeOfDay(winter)) < 10 && length(timeOfDay(summer)) > 14);
for (const date of [winter,summer]) {
  const { sunrise, sunset } = timeOfDay(date);
  for (const [hour, phase, asleep] of [[0,"night",true],[sunrise,"dawn",false],[12,"day",false],
    [sunset-1,"golden",false],[sunset,"dusk",true],[23,"night",true]]) {
    const state = timeOfDay(date,hour);
    assert.equal(state.phase,phase);
    assert.equal(state.isNight,asleep);
  }
  let previous = timeOfDay(date,0);
  for (let i=1;i<1440;i++) {
    const now = timeOfDay(date,i/60);
    for (const key of ["darkness","warmth"]) {
      assert.ok(now[key]>=0 && now[key]<=1 && Math.abs(now[key]-previous[key])<.04);
    }
    previous = now;
  }
}
console.log("Seasonal daylight, smooth transitions and time overrides passed");

const mime = {html:"text/html", js:"text/javascript", css:"text/css", wasm:"application/wasm", glb:"model/gltf-binary", png:"image/png", jpg:"image/jpeg"};
const server = createServer(async (req,res) => {
  const path = new URL(req.url,"http://localhost").pathname;
  try {
    const body = await readFile("."+path);
    res.setHeader("Content-Type",mime[path.split(".").pop()] || "application/octet-stream");
    res.end(body);
  } catch { res.writeHead(404).end(); }
});
await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
let browser;
try {
  browser = await puppeteer.launch({executablePath:process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe",
    args:["--enable-unsafe-swiftshader","--use-angle=swiftshader","--ignore-gpu-blocklist"]});
  const page = await browser.newPage(), errors = [];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("console",m=>{ if (m.type()==="error" && /GLSL|Shader Error/.test(m.text())) errors.push(m.text()); });
  page.setDefaultTimeout(75000);
  await page.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
  await page.evaluateOnNewDocument(()=>{
    localStorage.setItem("pocoapoco.test","1");
    const Local = Date;
    window.hour = 12;
    window.Date = class extends Local {
      constructor(...args) { if (args.length) super(...args); else super(2026,11,21,hour); }
    };
    window.phases = [];
    addEventListener("poco:time-of-day",e=>{
      phases.push(e.detail.phase);
      window.dawnHour = Math.round(e.detail.sunrise);
    });
    window.__THREE_DEVTOOLS__ = new EventTarget();
    __THREE_DEVTOOLS__.addEventListener("observe",({detail:r})=>{
      if(!r.isWebGLRenderer) return;
      const render = r.render;
      r.render = (scene,camera)=>{
        window.node = name=>scene.getObjectByName(name);
        render.call(r,scene,camera);
      };
    });
  });
  await page.goto("http://127.0.0.1:"+server.address().port+"/index.html",{waitUntil:"domcontentloaded"});
  await page.evaluate(()=>{
    document.querySelector('[data-v="en"]').click();
    document.querySelector('[data-act="start"][data-l="1"]').click();
    POCO_APP.island({home:true});
  });
  await page.waitForFunction(()=>window.node && phases.at(-1)==="day");
  const originalScale = await page.evaluate(()=>node("pet").scale.y);
  assert.equal(await page.evaluate(()=>node("evening").visible), false);
  await page.evaluate(()=>{hour=22;});
  await page.waitForFunction(()=>phases.at(-1)==="night" && node("sleep_zzz")?.visible);
  assert.ok(await page.evaluate(()=>node("pet").scale.y) < originalScale);
  assert.ok(await page.evaluate(()=>node("pet").position.z<-.6 && node("evening").visible));
  await page.evaluate(()=>{hour=dawnHour;});
  await page.waitForFunction(()=>phases.at(-1)==="dawn" && !node("sleep_zzz").visible);
  assert.equal(await page.evaluate(()=>node("pet").scale.y), originalScale);
  assert.deepEqual(await page.evaluate(()=>phases), ["day","night","dawn"]);
  assert.deepEqual(errors,[]);
  console.log("Clock change, porch walk, sleep, dawn wake-up and event delivery passed");
} finally {
  await browser?.close();
  server.close();
}
