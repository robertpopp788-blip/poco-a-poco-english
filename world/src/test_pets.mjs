// Run from repo root with puppeteer-core and three installed in world/src.
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { strict as assert } from "node:assert";
import puppeteer from "puppeteer-core";

const out = ".private/pets";
const mime = { html: "text/html", js: "text/javascript", css: "text/css", wasm: "application/wasm", png: "image/png", jpg: "image/jpeg", glb: "model/gltf-binary" };
const server = createServer(async (req, res) => {
  const path = new URL(req.url, "http://localhost").pathname;
  if (path === "/studio") {
    res.setHeader("Content-Type", mime.html);
    return res.end('<script type="importmap">{"imports":{"three":"/world/src/node_modules/three/build/three.module.js"}}</script><script src="/world/catalog.js"></script><body style="margin:0">');
  }
  try {
    const file = await readFile(path === "/" ? "index.html" : "." + path);
    res.setHeader("Content-Type", path === "/" ? mime.html : mime[path.split(".").pop()] || "application/octet-stream");
    res.end(file);
  } catch { res.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const url = "http://127.0.0.1:" + server.address().port;
let browser;
try {
  await mkdir(out, { recursive: true });
  browser = await puppeteer.launch({
    executablePath: process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe",
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist"]
  });
  const page = await browser.newPage(), errors = [];
  page.on("pageerror", e => { console.error(e); errors.push(String(e)); });
  page.setDefaultTimeout(60000);
  const shot = id => page.screenshot({ path: out + "/" + id + ".png" });
  await page.goto(url + "/studio");
  await page.evaluate(async () => {
    const T = await import("three");
    const { GLTFLoader } = await import("/world/src/node_modules/three/examples/jsm/loaders/GLTFLoader.js");
    const { DRACOLoader } = await import("/world/src/node_modules/three/examples/jsm/loaders/DRACOLoader.js");
    const loader = new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath("/world/draco/"));
    const { scene } = await loader.loadAsync("/world/companions.glb");
    const renderer = new T.WebGLRenderer({ antialias:true, preserveDrawingBuffer:true });
    const camera = new T.OrthographicCamera(-1.14, 1.14, 1.14, -1.14, .1, 30);
    camera.position.set(0, 1.53, 6);
    camera.lookAt(0, .88, 0);
    renderer.setSize(600,600);
    const stage = new T.Scene(), sun = new T.DirectionalLight(0xfff0de, 2.1);
    sun.position.set(-9, 20, 12);
    stage.add(new T.HemisphereLight(0xfff4fa, 0xb7e3a6, 1.9), sun);
    document.body.style.cssText = "margin:0;display:grid;grid-template-columns:repeat(5,1fr);background:#fff8ee";
    const pets = ISLAND_CATALOG.items.filter(d=>d.meal);
    if (pets.length !== 15) throw Error("expected 15 companions");
    for (const [i, def] of pets.entries()) {
      const obj = scene.getObjectByName("pet_"+def.id);
      for (const name of ["pet_body","pet_earL","pet_earR","pet_arm"]) {
        if (!obj.children.some(c=>c.userData.pivot===name)) throw Error(def.id+" missing "+name);
      }
      obj.traverse(o=>{ if(o.isMesh) o.material = new T.MeshLambertMaterial({color:o.material.color, vertexColors:o.material.vertexColors}); });
      stage.add(obj);
      obj.rotation.y = -.23;
      renderer.setClearColor([0xffe9d3,0xd6f5ec,0xe9e2ff,0xffe0e8][i%4]);
      renderer.render(stage, camera);
      const img = document.createElement("img");
      img.src = renderer.domElement.toDataURL();
      img.style.width="100%";
      img.alt = def.en;
      document.body.append(img);
      stage.remove(obj);
    }
    await Promise.all([...document.images].map(i=>i.decode()));
  });
  await page.setViewport({width:1500,height:900});
  await shot("lineup");
  await page.setViewport({width:1800,height:1200});
  for (let n=0;n<3;n++) {
    await page.evaluate(n=>{
      document.body.style.gridTemplateColumns="repeat(3,1fr)";
      [...document.images].forEach((img,i)=>img.hidden=Math.floor(i/5)!==n);
    },n);
    await shot("close-"+(n+1));
  }
  console.log("Rendered all 15 companions");
  // Advance the local calendar between reloads, using the real persisted save.
  await page.evaluateOnNewDocument(() => {
    localStorage.setItem("pocoapoco.test","1");
    const NativeDate = Date;
    window.Date = class extends NativeDate {
      constructor(...args) {
        super(...args);
        if (!args.length) this.setDate(this.getDate()+Number(localStorage.testDay || 0));
      }
      static now() { return new Date().getTime(); }
    };
    navigator.serviceWorker.register = () => Promise.reject(Error("Test"));
    window.__THREE_DEVTOOLS__ = new EventTarget();
    window.node = name => window.scene?.getObjectByName(name);
    __THREE_DEVTOOLS__.addEventListener("observe", ({detail}) => {
      if (!detail.isWebGLRenderer) return;
      window.scene = null;
      const render = detail.render;
      detail.render = (s,c) => {
        if(detail.domElement.isConnected) { window.scene = s; window.camera = c; }
        detail.shadowMap.enabled = false;
        render.call(detail,s,c);
      };
    });
  });
  page.on("console", m => { if (m.type() === "error" && !m.text().includes("Failed to load resource")) console.error(m.text()); });
  const click = async selector => {
    await page.waitForSelector(selector);
    await page.$eval(selector, b => { if (b.disabled) throw Error(b.textContent); b.click(); });
  };
  const reload = async day => {
    await page.evaluate(day => {localStorage.testDay = day;}, day);
    await page.reload({ waitUntil:"domcontentloaded" });
    await page.waitForSelector(".eco-wallet");
  };
  const island = async id => {
    // The shop's Back returns to where it was opened from: the island, or Today (then take My island).
    if (await page.$(".shop-back")) await click(".shop-back");
    if (await page.$("[data-act=myIsland]")) await click("[data-act=myIsland]");
    await page.waitForFunction(id => node("pet")?.userData.name === "pet_"+id && !!document.querySelector(".isl-cv"), {}, id);
    await page.waitForSelector("[data-eco=pets]");
  };
  await page.setViewport({width: 960, height: 800});
  await page.goto(url + "/?time=12:00", {waitUntil:"domcontentloaded"});
  await click('.side[data-v="en"]');
  if (await page.$("#nm")) await click('[data-act="start"][data-l="1"]');
  await page.waitForSelector(".eco-wallet");
  await page.evaluate(() => {
    const e = POCO_APP.ECO();
    e.carrots = 5000;
    e.wear.pet = {head:"pbow",face:"pglasses",back:"pbag",scarf:"scarf_sky"};
    POCO_APP.save();
  });
  await click("[data-act=shop]");
  await click("[data-cat=companions]");
  for (const id of ["kitten","dragon","bowl","bigbowl"]) await click("[data-act=buy][data-id="+id+"]");
  assert.equal(await page.evaluate(()=>POCO_APP.ECO().carrots), 3230);
  assert.ok(await page.$eval("[data-act=buy][data-id=kitten]",b=>b.disabled));
  await page.waitForFunction(()=>getComputedStyle(document.querySelector("#toast")).opacity==="0");
  await page.evaluate(async () => {
    await Promise.all([...document.querySelectorAll(".shop-thumb")].map(i=>i.decode()));
    document.querySelector(".shop-grid").scrollIntoView();
  });
  await shot("shop");
  await click("[data-page=pets]");
  await click("[data-act=selectPet][data-id=kitten]");
  for (const id of ["bunny","dragon"]) await click("[data-act=feed][data-id="+id+"][data-meals='7']");
  assert.equal(await page.evaluate(()=>POCO_APP.ECO().carrots),3160);
  await page.waitForFunction(()=>!app.getAnimations().length);
  await shot("care");
  console.log("Shop, selection and bowl stocking OK");
  await island("kitten");
  await page.waitForFunction(()=>document.querySelector(".isl-bubble.on") && node("resting")?.children.length);
  assert.equal(await page.evaluate(()=>node("resting").children.length),2);
  assert.ok(await page.evaluate(()=>["wear_pbow","wear_pglasses","wear_pbag","wear_scarf"].every(n=>node(n))));
  await shot("island");
  await page.evaluate(()=>{
    const e=POCO_APP.ECO();
    e.inv.bench=1;
    e.placed.push({uid:"test",id:"bench",x:-3,z:2,rot:0});
    POCO_APP.save();
    POCO_APP.island({home:true});
  });
  await page.waitForFunction(()=>POCO_APP.ECO().diary.some(d=>d.id==="bench" && d.pet==="kitten"));
  console.log("Active companion used the bench and wrote a diary entry");
  await reload(1);
  await island("kitten");
  await page.waitForFunction(()=>!!node("worried") && !node("happy-heart")); // the companions come after the first paint
  await click("[data-eco=pets]");
  if (await page.$("[data-eco=care]")) await click("[data-eco=care]");
  await click("[data-act=feed][data-id=kitten][data-meals='1']");
  assert.equal(await page.evaluate(()=>POCO_APP.ECO().carrots),3157);
  assert.equal(await page.evaluate(()=>POCO_APP.ECO().diary.at(-1).pet),"kitten");
  // Both households reach day two together. Each alert must lead to its own food supply.
  await click("[data-page=page]");
  await click("[data-cat=farm]");
  for (const id of ["hutch","rabbit","feed"]) await click("[data-act=buy][data-id="+id+"]");
  await reload(3);
  const warning = "Your kitten is hungry! · ¡Tu gatito tiene hambre!";
  assert.equal(await page.$eval(".pet-warning",b=>b.textContent),warning);
  assert.ok(await page.$(".farm-alert"));
  await shot("warning");
  await click("[data-nav=island]");
  await page.waitForSelector(".guide-warning");
  assert.equal(await page.evaluate(()=>node("pet").userData.name),"pet_kitten");
  assert.ok(await page.evaluate(()=>!!node("guide").getObjectByName("pet_bunny")));
  assert.equal(await page.$eval(".guide-warning",b=>b.textContent),warning);
  await click("[data-w=exit]");
  await page.setViewport({width:390,height:780});
  await island("kitten");
  assert.equal(await page.$eval("[data-eco=warning]",b=>b.textContent),warning);
  await page.waitForSelector(".isle-tools .farm-alert");
  assert.ok(await page.$(".phone-peek.care"), "the closed phone signals that someone needs food");
  assert.ok(await page.$("[data-eco=pets].dot"), "the Companions app flags hunger");
  assert.ok(await page.$("[data-eco=farm].dot"), "the Farm app flags hungry animals");
  assert.ok(await page.evaluate(() => {
    const box = selector => document.querySelector(selector).getBoundingClientRect();
    return box("[data-eco=warning]").bottom <= box(".isle-tools .farm-alert").top &&
      box(".isle-tools .farm-alert").bottom <= box(".isle-tools").top &&
      box("[data-eco=missions]").right <= innerWidth;
  }));
  await shot("warning-mobile");
  await click("[data-eco=warning]");
  assert.ok(await page.$("[data-pet=kitten] .pet-low"));
  await click("[data-page=farm]");
  await click('[data-pen=hutch] [data-care=fill]');
  assert.deepEqual(await page.evaluate(()=>{
    const e=POCO_APP.ECO();
    return [e.farm.pens.hutch.animals[0].hunger,e.farm.pens.hutch.stock,
      POCO_PETS.mood(POCO_PETS.find(e,"kitten"),POCO_APP.today()).missed];
  }),[0,1,2]);
  console.log("Feeding, day one and day two warnings OK");
  await reload(4);
  assert.deepEqual(await page.evaluate(()=>{
    const e=POCO_APP.ECO();
    return [e.pets.active,e.pets.owned.map(p=>p.id),e.diary.at(-1).id,e.inv.memorial];
  }),["bunny",["bunny","dragon"],"memorial",1]);
  await island("bunny");
  await page.waitForFunction(()=>!!node("item_memorial")); // placed by the companions, after the first paint
  await shot("memorial");
  await click("[data-eco=decorate]");
  // Portrait play also puts the camera above 24. Project only once the
  // overhead decorating view has rendered, or the tap uses the old angle.
  await page.waitForFunction(()=>camera.position.y>24 && camera.position.z < camera.position.y*.5 &&
    document.querySelector(".isle-edit") && !app.getAnimations().length);
  const [x,y] = await page.evaluate(()=>{
    const p = node("item_memorial").position.clone().project(camera);
    return [(1+p.x)*innerWidth/2,(1-p.y)*innerHeight/2];
  });
  await page.mouse.click(x,y);
  await click("[data-eco=store]");
  await click("[data-eco=done]");
  assert.ok(await page.evaluate(()=>!node("item_memorial") && POCO_APP.ECO().inv.memorial===1));
  await click("[data-eco=shop]");
  await click("[data-page=diary]");
  await page.waitForFunction(()=>!app.getAnimations().length);
  await shot("diary");
  await reload(12);
  // The farm rabbit has also run out of feed. Close its separate notice first.
  await click(".farm-dialog form button");
  await page.waitForSelector(".farm-dialog", {hidden:true});
  assert.deepEqual(await page.evaluate(()=>{
    const e = POCO_APP.ECO();
    return [e.pets.active, e.pets.owned.map(p=>p.id), POCO_PETS.mood(e.pets.owned[0],POCO_APP.today()).missed,
      e.inv.memorial, e.diary.filter(d=>d.id==="memorial").map(d=>d.pet)];
  }), ["bunny",["bunny"],5,2,["kitten","dragon"]]);
  const reminder = "I’m hungry. Carrots when you can? · Tengo hambre. ¿Me das zanahorias cuando puedas?";
  for (const side of ["geo","es","en"]) {
    await page.evaluate(s=>__poco.side(s),side); await page.waitForSelector("#nm, .pet-warning"); // a side's files load when it opens
    if (await page.$("#nm")) { await click('[data-act="start"][data-l="1"]'); await page.waitForSelector(".pet-warning"); }
    assert.equal(await page.$eval(".pet-warning",b=>b.textContent),side==="en" ? reminder : "I’m hungry. Carrots when you can?");
  }
  await click(".pet-warning");
  assert.equal(await page.$eval("[data-pet=bunny] .pet-low",b=>b.textContent),reminder);
  await page.waitForFunction(()=>!app.getAnimations().length);
  await shot("starter-hungry");
  await click("[data-act=feed][data-id=bunny][data-meals='1']");
  assert.equal(await page.evaluate(()=>POCO_APP.ECO().pets.owned[0].through===POCO_APP.today()),true);
  assert.ok(!await page.$("[data-pet=bunny] .pet-low"));
  console.log("Memorials for bought companions only, original hungry starter and feeding after five missed days OK");
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  server.close();
}
