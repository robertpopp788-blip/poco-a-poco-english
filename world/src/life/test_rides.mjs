// Run from the repo root after bash world/src/build.sh js.
import { strict as assert } from "node:assert";
import { mkdir } from "node:fs/promises";
import puppeteer from "puppeteer-core";
import { startMock } from "../mock_realtime.mjs";

const out = ".private/life/rides";
await mkdir(out,{recursive:true});
const users = ["Luna","Sol"].map((name,i)=>({
  name,id:"aaaaaaaa-0000-4000-8000-00000000000"+i, token:"token"+i, refresh:"ref"+i, code:"ABCDE"+i,
  eco:{placed:[],wear:{player:{},pet:{}},coop:{eggs:[],chickens:[]},land:{size:1},total:0}
}));
const mock = await startMock({users,friends:[users.map(u=>u.id)]});
const errors = [];
let browser;
try {
  browser = await puppeteer.launch({
    executablePath:process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe",
    args:["--enable-unsafe-swiftshader","--ignore-gpu-blocklist","--disable-background-timer-throttling",
      "--disable-renderer-backgrounding","--disable-backgrounding-occluded-windows"]
  });
  const wait = (page,fn,...args)=>page.waitForFunction(fn,{polling:100},...args);
  async function person(index) {
    const page = await (await browser.createBrowserContext()).newPage();
    page.setDefaultTimeout(120000);
    page.on("pageerror",e=>{console.error(e);errors.push(e.message);});
    page.on("console",m=>{
      if (m.type()==="error" && /life tick|rides |multiplayer/.test(m.text())) {
        console.error(m.text()); errors.push(m.text());
      }
    });
    await page.setViewport({width:840,height:680});
    await page.evaluateOnNewDocument((u,index)=>{
      localStorage.setItem("pocoapoco.test","1");
      localStorage.setItem("pocoapoco.me",index?"boy":"girl");
      localStorage.setItem("pocoapoco.session",JSON.stringify({id:u.id,access:u.token,refresh:u.refresh,
        exp:Date.now()+3600e3,email:u.name+"@example.test"}));
      navigator.serviceWorker.register=()=>Promise.reject(Error("Test"));
      window.seat=()=>window.__isl?.life.player.userData.riding;
      window.obj=name=>__isl.life.root.getObjectByName(name);
    },users[index],index);
    await page.goto("http://127.0.0.1:"+mock.port+"/?time=13:00",{waitUntil:"domcontentloaded"});
    await page.waitForSelector('.side[data-v="en"]');
    await page.$eval('.side[data-v="en"]',b=>b.click());
    if (await page.$("#nm")) {
      await page.$eval("#nm",(b,name)=>b.value=name,users[index].name);
      await page.$eval('[data-act="start"][data-l="1"]',b=>b.click());
    }
    await page.waitForSelector(".eco-wallet [data-act=myIsland]");
    await wait(page,()=>POCO_RT.connected());
    await page.evaluate(()=>{POCO_APP.ECO().carrots=12;POCO_APP.island();});
    await ready(page,"en");
    return page;
  }
  async function ready(p,id) {
    await wait(p,id=>window.__isl?.life?.island===id && !!obj("rides") && !__isl.sailing && !__isl.life.busy,id);
    console.log(id,"ready");
  }
  async function open(p,kind,label) {
    await p.evaluate(kind=>{
      const s=obj("ride_"+kind);
      __isl.life.player.position.set(s.position.x,0,s.position.z+1.25);
    },kind);
    await wait(p,label=>[...document.querySelectorAll(".life-action")].some(b=>!b.hidden && b.textContent.startsWith(label)),label);
    await p.evaluate(label=>[...document.querySelectorAll(".life-action")].find(b=>!b.hidden && b.textContent.startsWith(label)).click(),label);
    await p.waitForSelector('[data-ride="'+kind+'"]');
  }
  async function board(p,kind,label) {
    await open(p,kind,label);
    await p.click("[data-ride]");
    await wait(p,kind=>seat()?.kind===kind,kind);
    console.log("boarded",kind);
  }
  async function off(p) {
    await p.click("[data-off]");
    await wait(p,()=>!seat() && !__isl.life.paused);
    assert.equal(await p.evaluate(()=>__isl.life.player.position.y),0);
  }
  const shot = async name=>a.screenshot({path:out+"/"+name+".png"});
  const balance = ()=>a.evaluate(()=>POCO_APP.ECO().carrots);
  const a = await person(0);
  await shot("plaza");
  await board(a,"bike","Bike");
  await a.click("[data-ring]");
  // Project a point on the open lane and drive there through the real canvas.
  const [px,py] = await a.evaluate(()=>{
    const {player,camera,el}=__isl.life;
    const q=player.position.clone().set(0,0,5.1).project(camera);
    const r=el.querySelector("canvas").getBoundingClientRect();
    return [r.left+(1+q.x)*r.width/2,r.top+(1-q.y)*r.height/2];
  });
  await a.mouse.click(px,py);
  await wait(a,()=>__isl.p[1]>4.5);
  await a.keyboard.down("ArrowRight");
  await wait(a,()=>seat().t>.6 && __isl.p[0]>.4);
  await a.keyboard.up("ArrowRight");
  await shot("bike");
  await off(a);
  await board(a,"cart","Cart");
  const b = await person(1);
  await wait(b,()=>POCO_RT.online().some(f=>f.loc?.riding==="cart") && !!obj("moving_cart"));
  await board(b,"cart","Ride along");
  assert.equal(await b.evaluate(()=>seat().guest),true);
  await a.keyboard.down("ArrowLeft");
  await wait(a,()=>__isl.p[0]<.85);
  await a.keyboard.up("ArrowLeft");
  await a.keyboard.down("ArrowDown");
  await wait(a,()=>__isl.p[1]>3);
  await a.keyboard.up("ArrowDown");
  await wait(b,()=>__isl.p[1]>2.7);
  await shot("cart-friends");
  await off(a);
  await wait(b,()=>!seat() && !POCO_RT.online()[0].loc.riding);
  await b.close();
  await board(a,"carousel","Carousel");
  await wait(a,()=>seat().t>.8);
  await shot("carousel");
  await off(a);
  await board(a,"zipline","Zip line");
  await wait(a,()=>seat()?.t>1);
  await shot("zipline");
  await wait(a,()=>!seat());
  assert.ok(await a.evaluate(()=>__isl.p[1]>19 && __isl.life.clear(...__isl.p)));
  assert.equal(await balance(),12);
  await a.evaluate(()=>POCO_APP.sail("es"));
  await a.waitForSelector('[data-act="start"][data-l="1"]');
  await a.$eval('[data-act="start"][data-l="1"]',b=>b.click());
  await ready(a,"es");
  await a.evaluate(()=>POCO_APP.ECO().carrots=1);
  await open(a,"trajinera","Trajinera");
  await a.click("[data-ride]");
  assert.equal(await balance(),1);
  assert.match(await a.$eval('.life-card [role="status"]',b=>b.textContent),/Earn/);
  await a.evaluate(()=>POCO_APP.ECO().carrots=12);
  await a.click("[data-ride]");
  await wait(a,()=>seat()?.t>1);
  assert.equal(await balance(),10);
  await shot("trajinera");
  await off(a);
  await a.evaluate(()=>POCO_APP.sail("geo"));
  await ready(a,"geo");
  await board(a,"balloon","Balloon tour");
  assert.equal(await balance(),5);
  for (const [t,label] of [[6,"Geography"],[16,"English"],[30,"Spanish"]]) {
    await a.evaluate(t=>seat().t=t,t);
    await wait(a,label=>document.querySelector(".ride-tools strong").textContent.includes(label),label);
    await shot("balloon-"+label);
  }
  await a.evaluate(()=>seat().t=47.99);
  await wait(a,()=>!seat() && !obj("ride_tour").visible);
  await a.setViewport({width:390,height:790});
  await a.evaluate(()=>POCO_APP.island({home:true}));
  await ready(a,"home");
  await board(a,"kayak","Kayak");
  await wait(a,()=>seat()?.t>2);
  await shot("kayak");
  for (const t of [6,12,18,23]) {
    await a.evaluate(t=>seat().t=t,t);
    await wait(a,t=>seat()?.t>t,t);
    assert.ok(await a.evaluate(()=>__isl.p[0]<-3.9 && Math.hypot(...__isl.p)>16));
  }
  await off(a);
  assert.equal(await balance(),5);
  assert.deepEqual(errors,[]);
  console.log("All rides, dismounts, fares, tour stops and friend seats passed.");
} finally {
  await Promise.all((browser?.browserContexts()||[]).filter(c=>c!==browser.defaultBrowserContext()).map(c=>c.close()));
  await browser?.close();
  await mock.close();
}
