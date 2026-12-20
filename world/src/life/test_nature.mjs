// From the project root, rebuild the JS bundle first. No saved profiles or network weather.
import assert from "node:assert/strict";
import { readFile, mkdir } from "node:fs/promises";
import { createServer } from "node:http";
import puppeteer from "puppeteer-core";
import { forecast } from "./nature.js";

const out=".private/life/nature";
await mkdir(out,{recursive:true});
const date=new Date(2026,3,12);
let rainAt, rainbowAt, minutes=0;
for(let i=0;i<1440;i++) {
  const {rain,wet,rainbow}=forecast(date,{hour:i/60});
  if(rain) minutes++;
  if(i<540 || i>=960) continue;
  if(rain===1 && wet===1) rainAt=i;
  if(rainbow===1 && rain===0) rainbowAt=i;
}
assert.ok(minutes>10 && minutes<90 && rainAt && rainbowAt);
assert.equal(forecast(date,{hour:rainbowAt/60,isNight:true}).rainbow,0);

const mime={html:"text/html",css:"text/css",js:"text/javascript",png:"image/png",glb:"model/gltf-binary",wasm:"application/wasm"};
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,"http://localhost").pathname;
  if(!/^\/[\w./-]+$/.test(path)) return res.writeHead(404).end();
  try {
    const body=await readFile("."+path);
    res.setHeader("Content-Type",mime[path.split(".").pop()] || "application/octet-stream");
    res.end(body);
  } catch {res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
let browser;
try {
  browser=await puppeteer.launch({executablePath:process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe",
    args:["--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]});
  const page=await browser.newPage(), errors=[];
  page.on("pageerror",e=>{errors.push(e.message); console.error(e);});
  page.on("console",m=>{if(m.type()==="error" && /nature|life tick|GLSL|Shader Error/.test(m.text())) {
    errors.push(m.text()); console.error(m.text());
  }});
  page.setDefaultTimeout(65000);
  await page.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2});
  await page.evaluateOnNewDocument(()=>{
    localStorage.setItem("pocoapoco.test","1");
    window.__lifeOnly=["nature","sound"]; // a market day or a villager nearby would answer some of these taps
    const Wall=Date;
    window.month=4;
    window.Date=class extends Wall {
      constructor(...a) { if(a.length) super(...a); else super(2026,month-1,12,12); }
    };
  });
  await page.goto("http://127.0.0.1:"+server.address().port+"/index.html",{waitUntil:"domcontentloaded"});
  await page.evaluate(()=>{
    document.querySelector("[data-v=en]").click();
    document.querySelector('[data-act=start][data-l="1"]').click();
    document.querySelector('[data-nav=settings]').click();
  });
  await page.waitForSelector("#sweather");
  assert.deepEqual(await page.evaluate(()=>{
    const w=document.querySelector("#sweather"), before=w.checked;
    w.click();
    const off=POCO_APP.S.settings.weather;
    w.click();
    return [before,off,POCO_APP.S.settings.weather];
  }),[true,false,true]);
  await page.evaluate(async()=>{
    const {start}=await import("/world/world3d.js");
    window.frames=async n=>{while(n--) await new Promise(requestAnimationFrame);};
    window.openIsland=async(island,minutes,season)=>{
      const prior=window.mesh;
      window.game?.stop();
      if(prior?.parent) throw Error("Nature batch leaked");
      window.month=season;
      history.replaceState(null,"","?time="+Math.floor(minutes/60)+":"+String(minutes%60).padStart(2,"0"));
      const el=document.createElement("div");
      el.className="isl"; document.body.replaceChildren(el);
      window.game=await start(el,{world:island,player:"girl",lang:island==="en"?"bi":"en",
        eco:POCO_APP.ECO(),today:POCO_APP.today,info:()=>[],save(){},toast(){},fail(e){throw e;}});
      window.ctx = await new Promise((r) => { const f = () => (window.__isl?.life ? r(__isl.life) : setTimeout(f, 50)); f(); }); // island life mounts after the first paint
      await ctx.ready;
      await frames(3);
      window.mesh=ctx.root.getObjectByName("nature");
      if(!mesh?.geometry.instanceCount || !mesh.geometry.isInstancedBufferGeometry) throw Error("Missing nature");
    };
    // Inspect instance centres, not pixels. Unrelated NPCs can walk across the scene.
    window.cell=id=>{
      const {attributes:{origin,frame},instanceCount}=mesh.geometry;
      const list=[];
      for(let i=0;i<instanceCount;i++) if(Math.abs(frame.getW(i))===id)
        list.push([origin.getX(i),origin.getY(i),origin.getZ(i)]);
      return list;
    };
    window.tapAt=([x,y,z])=>{
      const q=ctx.player.position.clone().set(x,y,z).project(ctx.camera);
      const canvas=ctx.el.querySelector(".isl-cv");
      const rect=canvas.getBoundingClientRect();
      for(const type of ["pointerdown","pointerup"])
        canvas.dispatchEvent(new PointerEvent(type,{clientX:rect.left+(1+q.x)*rect.width/2,clientY:rect.top+(1-q.y)*rect.height/2}));
      return [...document.querySelectorAll(".life-bubble")].at(-1)?.textContent || ""; // the newest: an earlier bubble may still be showing
    };
  });
  const open=(name,minutes=720,month=12)=>page.evaluate((...a)=>openIsland(...a),name,minutes,month);
  const shot=async name=>{await page.screenshot({path:out+"/"+name+".png"});console.log(name);};
  await open("en");
  assert.ok(await page.evaluate(()=>cell(23).length>0));
  assert.match(await page.evaluate(()=>tapAt([-3.65,1.8,6.6])),/apple.*manzana/);
  await page.waitForFunction(()=>cell(5).some(([,y])=>y<1.3));
  await shot("tree");
  assert.match(await page.evaluate(()=>tapAt([-3.65,1.8,6.6])),/bluebird.*pajarito/);
  assert.match(await page.evaluate(()=>tapAt([-2.08,.3,5.93])),/crab.*cangrejo/);
  await page.waitForFunction(()=>cell(2).some(([x])=>x>-1.7));
  await shot("rock");
  assert.match(await page.evaluate(()=>tapAt([-2.08,.3,5.93])),/shell.*concha/);
  assert.match(await page.evaluate(()=>tapAt([-2.08,.3,5.93])),/ladybug.*catarina/);
  await page.evaluate(()=>ctx.player.position.set(2.64,0,-.68));
  await page.waitForFunction(()=>ctx.root.getObjectByName("idle_gull0").position.y>1);
  await page.evaluate(()=>ctx.player.position.set(0,0,2.6));
  await page.waitForFunction(()=>ctx.root.getObjectByName("idle_gull0").position.y<.2);
  await open("es",rainAt,4);
  assert.ok(await page.evaluate(()=>cell(19).length>=100 && cell(20).length>0));
  await shot("drizzle");
  await page.evaluate(()=>{POCO_APP.S.settings.weather=false;});
  await page.waitForFunction(()=>cell(19).length+cell(20).length===0);
  await page.evaluate(()=>{POCO_APP.S.settings.weather=true;});
  await open("geo",rainbowAt,4);
  assert.equal(await page.evaluate(()=>cell(22).length),1);
  await shot("rainbow");
  await open("es",720,10);
  await page.evaluate(async()=>{ctx.player.position.set(4.5,0,27.3); await frames(30);});
  assert.match(await page.evaluate(()=>tapAt([3.94,3,25.59])),/coconut/);
  await page.waitForFunction(()=>cell(6).length>0);
  await shot("palm");
  assert.ok(await page.evaluate(async()=>{
    ctx.player.position.set(5,0,29.9); await frames(7);
    ctx.player.position.set(4.4,0,30.13); await frames(7);
    return cell(18).length && cell(21).length && cell(16).length;
  }));
  await shot("sand");
  await open("home",720,4);
  assert.match(await page.evaluate(()=>tapAt([-3.55,2.55,-3])),/apple/);
  await shot("home");
  await page.evaluate(async()=>{
    ctx.player.position.set(2,0,12.5); await frames(28);
  });
  await page.waitForFunction(()=>cell(11).length>0 && cell(8).length>0);
  await shot("dock");
  await open("home",1290,12);
  assert.equal(await page.evaluate(()=>cell(10).length+cell(8).length),0);
  await shot("lights");
  await page.evaluate(()=>game.stop());
  assert.deepEqual(errors,[]);
  console.log("Nature passed");
} finally {
  await browser?.close();
  server.close();
}
