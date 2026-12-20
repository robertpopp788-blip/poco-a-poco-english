import { pressAction } from "../test_action.mjs";
// From the repo root, after bash world/src/build.sh js. Set NATIVE=1 for a hardware renderer.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdir,readFile } from "node:fs/promises";
import puppeteer from "puppeteer-core";

const out=".private/life/house-life";
await mkdir(out,{recursive:true});
const mime={html:"text/html",css:"text/css",js:"text/javascript",wasm:"application/wasm",png:"image/png",glb:"model/gltf-binary"};
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,"http://localhost").pathname;
  const file=path==="/"?"index.html":"."+path;
  try {
    const body=await readFile(file);
    res.setHeader("Content-Type",mime[file.split(".").pop()]||"application/octet-stream");
    res.end(body);
  } catch {res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
let browser,page;
try {
  browser=await puppeteer.launch({executablePath:process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe",
    args:process.env.NATIVE?[]:["--enable-unsafe-swiftshader","--use-angle=swiftshader","--ignore-gpu-blocklist"]});
  page=await browser.newPage();
  const errors=[];
  page.on("pageerror",e=>{errors.push(String(e));console.error(e);});
  page.on("console",m=>{if(m.type()==="error"&&!m.text().includes("Failed to load resource")){errors.push(m.text());console.error(m.text());}});
  page.setDefaultTimeout(45000);
  const wait=(fn,...args)=>page.waitForFunction(fn,{},...args);
  const shot=async name=>{await page.screenshot({path:out+"/"+name+".png"});console.log(name);};
  const click=async sel=>{await page.waitForSelector(sel,{visible:true});await page.$eval(sel,b=>b.click());};
  const action=id=>click('.life-card[open] [data-action="'+id+'"]');
  const close=async()=>{await click(".life-card[open] [data-life-close]");await wait(()=>!__isl.life.paused);};
  const tap=async (name,x=0,y=0,z=0)=>{
    const coords=await page.evaluate((name,x,y,z)=>{
      const {root,camera}=__isl.life;
      const obj=root.getObjectByName(name);
      if(!obj) throw Error("Missing "+name);
      const v=obj.localToWorld(obj.position.clone().set(x,y,z)).project(camera);
      return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2];
    },name,x,y,z);
    console.log("tap",name);
    await page.mouse.click(...coords);
    await page.evaluate(pressAction,name==="cottage" ? "cottage" : name.startsWith("item_") ? name : undefined);
  };
  await page.evaluateOnNewDocument(()=>{
    localStorage.clear();localStorage.setItem("pocoapoco.test","1");
    window.__lifeOnly=["houseLife","sound"]; // the lawn critters, rides and the guestbook stand would catch some taps
    navigator.serviceWorker.register=()=>Promise.reject(Error("Test"));
    const NativeDate=Date;
    window.hour=12;
    window.Date=class extends NativeDate {constructor(...args){super(...(args.length?args:[2026,11,22,window.hour]));}};
  });
  await page.setViewport({width:1100,height:850});
  await page.goto("http://127.0.0.1:"+server.address().port,{waitUntil:"domcontentloaded"});
  await click('.side[data-v="en"]');
  if(await page.$("#nm")) await click('[data-act="start"][data-l="1"]');
  await page.waitForSelector(".eco-wallet");
  if(process.env.LIFE_SOUND) await page.addScriptTag({path:process.env.LIFE_SOUND});
  await page.evaluate(()=>{
    const e=POCO_APP.ECO();
    e.carrots=15000;e.land.size=3;
    Object.assign(e.inv,{dish_salsa:2,tomato:4});
    e.offshore={stars:0,records:{blue_marlin:{kg:134,night:true,date:POCO_APP.today()}}};
    e.indoor=[["bed",-3.27,-2.84],["floorlamp",-4.18,-.66],["rug",0,.23],["table",1.97,-.8],
      ["sofa",.26,-2.95],["bookshelf",3.8,-3.26],["toybox",1.86,3.01],["fridge",-1.65,3.25],
      ["stove",3.86,1.55],["picture",-5,-3.17],["clock",-3.95,-4.5]].map(([id,x,z],i)=>({id,x,z,rot:0,uid:"test"+i}));
    POCO_APP.island({home:true});
  });
  const room=async id=>{
    await wait(id=>window.__isl?.life?.island===id && !__isl.life.busy && !document.querySelector(".isle-changing"),id);
    await page.evaluate(()=>__isl.life.ready);
  };
  await room("home");
  const enter=async()=>{
    await tap("cottage",0,1.4,1.12);
    await room("house");
  };
  await enter();
  const layouts=await page.evaluate(()=>__isl.life.furniture.entries.map(e=>e.item.id));
  await shot("cottage");
  await tap("item_bed",0,.83,0);
  await wait(()=>__isl.life.player.rotation.x < -1);
  await shot("nap");
  await wait(()=>!__isl.life.paused && __isl.life.player.position.y===0);
  await tap("item_floorlamp",0,1.14,0);
  await wait(()=>POCO_APP.S.life?.["house-life"]?.off?.["lamp-test1"]);
  await tap("item_bookshelf",0,1.17,0);
  await action("next");
  assert.equal(await page.$$eval(".life-card[open] .paper p",p=>p.length),2);
  await shot("book");
  await close();
  await tap("item_sofa",0,.76,0);
  await action("tv");await action("channel");await shot("television");
  await action("radio");await action("track1");await close();
  await tap("item_fridge",0,1.28,.42);
  await wait(()=>document.querySelector(".hl")?.textContent.includes("Tomato") && document.querySelector(".hl")?.textContent.includes("Salsa"));
  await shot("pantry");await close();
  await tap("house_music",0,-.4,.2);await action("key");await action("swap");await action("key");await shot("guitar");await close();
  await tap("house_vanity",0,-.39,.39);await action("splash");await close();
  // Observe the real navigation boundary without unmounting the island.
  await page.evaluate(()=>{
    window.destinations=[];
    POCO_SHOP.wardrobe=()=>destinations.push("wardrobe");
    POCO_KITCHEN.page=()=>destinations.push("kitchen");
  });
  await tap("house_vanity",0,.42,.12);
  await tap("item_stove",0,.68,.23);
  await tap("kitchen_counter",0,.89,.05);
  assert.deepEqual(await page.evaluate(()=>destinations),["wardrobe","kitchen","kitchen"]);
  await tap("item_clock",0,0,.12);
  await wait(()=>document.querySelector("#islBub")?.textContent.includes("Ding dong"));
  await page.evaluate(async()=>{
    const image=new Image();
    image.src=__isl.life.api.photo();
    await image.decode();
    const canvas=document.createElement("canvas");
    canvas.width=200; canvas.height=155;
    canvas.getContext("2d").drawImage(image,0,0,200,155);
    const album={list:()=>[{thumb:canvas.toDataURL("image/jpeg"),with:["friend"]}]};
    window.POCO_LIFE_SOCIAL={...window.POCO_LIFE_SOCIAL,album};
  });
  await tap("item_picture",0,0,.1);await wait(()=>document.querySelector(".hl")?.textContent.includes("134 kg"));
  await action("next");await wait(()=>document.querySelector(".snapshot")?.naturalWidth===200);
  await shot("frame");await close();
  await tap("item_toybox",0,.61,0);
  await wait(()=>__isl.life.root.getObjectByName("toy_ball"));
  await shot("toys");
  await wait(()=>!__isl.life.paused);
  await tap("house_petbed",0,.24,0);
  await wait(()=>__isl.life.pet.position.y===.28 && __isl.life.pet.position.distanceTo(__isl.life.root.getObjectByName("house_petbed").position)<.29 &&
    !document.querySelector("#islBub.on"));
  await shot("pet-bed");await wait(()=>!__isl.life.paused);
  await page.evaluate(()=>window.hour=22);
  await wait(()=>__isl.life.root.getObjectByName("house_curtain").scale.x>.98);
  await shot("night");
  await page.setViewport({width:390,height:844});
  await wait(()=>__isl.life.camera.right-__isl.life.camera.left<16);
  await tap("item_bookshelf",0,1.04,.11);
  await page.waitForSelector(".life-card[open] .paper");
  await shot("phone");
  await close();
  await page.setViewport({width:1100,height:850});
  await page.evaluate(()=>window.hour=12);
  await wait(()=>__isl.life.root.getObjectByName("house_curtain").scale.x<.12);
  await tap("item_table",0,.73,0);await action("tea");
  await wait(()=>!__isl.life.paused);
  await tap("item_rug",.95,.04,.5);
  await wait(()=>__isl.life.paused);await wait(()=>!__isl.life.paused);

  // A decorating rebuild replaces the mesh roots. Test the remaining furniture
  // in a second arrangement, with duplicate lamps to exercise batched picking.
  layouts.push(...await page.evaluate(()=>{
    const e=POCO_APP.ECO();
    e.indoor=[["skybed",-3.3,-2.78],["armchair",.14,-3.18],["desk",3.56,-2.84],["pondrug",0,.32],
      ["dresser",3.71,.15],["aquarium",3.57,3.05],["beanbag",.94,3.27],["plantpot",-1.29,3.32],
      ["portrait_flower",-5,-3.5],["floorlamp",-4.25,-.46],["floorlamp",-2.9,-.58]]
      .map(([id,x,z],i)=>({id,x,z,rot:0,uid:"second"+i}));
    __isl.life.furniture.rebuild();
    return __isl.life.furniture.entries.map(e=>e.item.id);
  }));
  const required=await page.evaluate(()=>ISLAND_CATALOG.items.filter(it=>it.cat==="home" && it.r).map(it=>it.id));
  assert.deepEqual(required.filter(id=>!layouts.includes(id)),[]);
  await wait(()=>__isl.life.root.getObjectByName("item_skybed")?.matrixWorld.elements[12]<-3);
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
  await tap("item_skybed",0,.83,0);await action("wake");await wait(()=>!__isl.life.paused);
  for(const id of ["armchair","beanbag"]) {
    await tap("item_"+id,0,.68,0);await page.waitForSelector(".life-card[open] [data-action=tv]");await close();
  }
  await tap("item_desk",0,.79,0);await action("ink");await action("clear");await close();
  await tap("item_plantpot",0,.51,0);await wait(()=>document.querySelector("#islBub")?.textContent.includes("fern"));
  await tap("item_dresser",0,.72,.24);
  assert.equal(await page.evaluate(()=>destinations.length),4);
  for(const id of ["aquarium","portrait_flower"]) {
    await tap("item_"+id,0,id==="aquarium"?.93:0,.11);await page.waitForSelector(".life-card[open] [data-action=album]");await close();
  }
  await tap("item_pondrug",.89,.05,.49);await wait(()=>__isl.life.paused);await wait(()=>!__isl.life.paused);
  assert.equal(await page.evaluate(()=>POCO_APP.ECO().carrots),15000);
  await click('[data-w="outside"]');await room("home");
  await page.evaluate(()=>{
    if(!POCO_JOBS.buyHousing() || !POCO_JOBS.buyTavern()) throw Error("Could not build");
  });
  await wait(()=>__isl.life.root.getObjectByName("tavern"));
  await tap("bunkhouse_1",0,1.65,1);
  await room("bunkhouse");
  await tap("bed_0",0,.8,0);await action("lullaby");
  await shot("bunkhouse");
  await click('[data-w="outside"]');await room("home");
  await tap("tavern",0,1,.76);await action("juke");await action("track1");await close();
  await tap("tavern",0,1,.76);await action("darts");
  for(let i=0;i<3;i++) await action("aim");
  assert.match(await page.$eval(".life-card[open] output",el=>el.textContent),/30 \/ 30/);
  await shot("darts");
  await action("return");await action("pool");await shot("pool");await action("aim");
  await wait(()=>document.querySelector(".life-card[open] output")?.textContent!=="0 / 1");
  await close();
  await page.evaluate(()=>{
    __poco.side("geo");
    POCO_APP.ECO().indoor=[{id:"bookshelf",x:-3,z:-2,uid:"read",rot:0}];
    POCO_APP.island({home:true});
  });
  await wait(()=>window.__isl?.life?.lang==="en");
  await enter();await tap("item_bookshelf",0,1.17,0);
  await page.waitForSelector(".life-card[open] .paper");
  assert.equal(await page.$$eval(".life-card[open] .paper p",p=>p.length),1);
  assert.deepEqual(errors,[]);
  console.log("Furniture, sleep, pantry, music, crew beds, tavern and clock OK");
} catch(err) {
  if(page){
    console.error(await page.evaluate(()=>[document.body.innerText.slice(-330),window.__isl?.life?.island,window.__isl?.p]));
    await page.screenshot({path:out+"/error.png"});
  }
  throw err;
} finally {await browser?.close();server.close();}
