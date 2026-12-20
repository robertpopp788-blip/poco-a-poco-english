import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { strict as assert } from "node:assert";
import puppeteer from "puppeteer-core";

const out = ".private/action";
await mkdir(out, { recursive: true });
const server = createServer(async (req, res) => {
  const path = new URL(req.url, "http://localhost").pathname;
  try {
    const data = await readFile(path === "/" ? "index.html" : "." + path);
    res.setHeader("Content-Type", ({html:"text/html", js:"text/javascript", css:"text/css", wasm:"application/wasm", png:"image/png"})[path === "/" ? "html" : path.split(".").pop()] || "application/octet-stream");
    res.end(data);
  } catch { res.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe",
  args: []
});
try {
  const page = await browser.newPage(), errors = [];
  page.setDefaultTimeout(75000);
  page.on("pageerror", e => { console.error(e); errors.push(e.message); });
  await page.evaluateOnNewDocument(() => {
    if (window!==top || location.protocol!=="http:") return;
    localStorage.clear();
    localStorage.setItem("pocoapoco.test","1");
    navigator.serviceWorker.register = () => Promise.reject(new Error("Test"));
  });
  await page.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
  const wait = (fn,...args)=>page.waitForFunction(fn,{},...args);
  const click = s=>page.$eval(s,b=>b.click());
  const shot = async (name,key)=>{
    await wait(key=>!__isl.t && !islAction.hidden && islAction.dataset.k===key,key);
    await new Promise(r=>setTimeout(r,750));
    const state=await page.evaluate(()=>{
      const r=islAction.getBoundingClientRect(), phone=document.querySelector(".phone-peek").getBoundingClientRect();
      const markers=[...document.querySelectorAll(".isl-lab")].filter(b=>b.checkVisibility({visibilityProperty:true}));
      const c=__isl.life, head=c.player.position.clone().setY(2).project(c.camera);
      const toast=document.querySelector("#toast.show");
      return {key:islAction.dataset.k,label:islAction.textContent,buttons:document.querySelectorAll("#islAction").length,
        markers:markers.length,overlap:markers.some(m=>m.getBoundingClientRect().bottom>(1-head.y)*innerHeight/2),
        fits:(!toast || toast.getBoundingClientRect().bottom<r.top) && r.height>=48 && r.right<=innerWidth && r.left>=0 && r.bottom<phone.top,
        open:!!document.querySelector("dialog[open]")};
    });
    console.log(name,state);
    assert.equal(state.key,key);
    assert.equal(state.buttons,1);
    assert.ok(state.fits && !state.open && state.markers<=1);
    if(key==="boat")assert.ok(state.markers===1 && !state.overlap,"dock marker clears player");
    await wait(()=>!document.querySelector("#toast.show"));
    await new Promise(r=>setTimeout(r,300));
    await page.screenshot({path:out+"/"+name+".png"});
  };
  const open=async (side,home=false)=>{
    console.log("Opening",side,home);
    await page.goto("http://127.0.0.1:"+server.address().port+"/?time=12:00",{waitUntil:"domcontentloaded"});
    await page.waitForSelector(".side");
    await click('.side[data-v="'+side+'"]');
    if(await page.$('[data-act=start][data-l="1"]'))await click('[data-act=start][data-l="1"]');
    await page.waitForSelector(".eco-wallet");
    await page.evaluate(home=>POCO_APP.island({home}),home);
    await wait(id=>window.__isl?.life?.island===id && !__isl.life.busy,home?"home":side);
    await page.evaluate(()=>__isl.life.ready);
  };
  for(const id of ["en","es","geo"]) {
    await open(id);
    if(id==="geo")await click('.isl-lab[data-k="flags"]');
    else {
      await page.touchscreen.tap(195,32);
      await wait(()=>__isl.goal==="grammar");
      assert.equal(await page.$("dialog[open]"),null);
    }
    await shot(id,id==="geo"?"flags":"grammar");
    if(id==="en"){
      await click('.isl-lab[data-k="boat"]');
      await shot("dock","boat");
      await page.keyboard.press("e");
      await page.waitForSelector(".isl-routes[open]");
      await page.keyboard.press("Escape");
      await wait(()=>!document.querySelector("dialog[open]"));
    }
  }
  await open("en",true);
  await page.evaluate(()=>__isl.life.goTo([0,0,-1.18]));
  await shot("home","cottage");
  await page.keyboard.press("Space");
  await wait(()=>__isl.life?.island==="house" && !__isl.life.busy);
  await shot("house","outside");
  await page.keyboard.press("Enter");
  await wait(()=>__isl.life?.island==="home" && !__isl.life.busy);
  assert.deepEqual(errors,[]);
  console.log("Phone actions passed");
} finally {
  await browser.close();
  server.close();
}
