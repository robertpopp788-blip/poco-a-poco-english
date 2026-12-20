// Run with node world/src/test_home.mjs --house
import { strict as assert } from "node:assert";

export async function checkHouse({ page, setup, ready, wait, click, shot }) {
  const settle = () => wait(() => !app.getAnimations().length && !islFade.getAnimations().length &&
    renderer.domElement.width === innerWidth && !isl.classList.contains("isle-changing"));
  const tap = async (x, y, z) => {
    await settle();
    const [px, py] = await page.evaluate((x, y, z) => {
      const v = camera.position.clone().set(x, y, z).project(camera);
      return [(1+v.x)*innerWidth/2, (1-v.y)*innerHeight/2];
    }, x, y, z);
    await page.mouse.click(px, py);
  };
  const inside = () => wait(() => window.camera?.isOrthographicCamera && document.querySelector(".isle-room"));
  const enter = async () => {
    await ready();
    await tap(0, 1.3, -2.25);
    await wait(() => !__isl.t && !islAction.hidden && islAction.dataset.k === "cottage");
    assert.match(await page.$eval("#islAction", el => el.innerText), /Go inside · Entrar/);
    await click('#islAction[data-k=cottage]');
    await inside();
    await settle();
  };
  const outside = async () => {
    await wait(() => window.camera?.isPerspectiveCamera && !document.querySelector(".isle-room"));
    await settle();
    assert.deepEqual(await page.evaluate(() => __isl.p), [0, -1.18]);
  };
  const tool = id => click('[data-eco="' + id + '"]');
  await page.setViewport({ width: 1120, height: 900 });
  await setup("en");
  await page.evaluate(() => {
    const e = POCO_APP.ECO();
    e.wear = { player: {}, pet: {} };
    POCO_APP.island({ home: true });
  });
  await enter();
  await shot("house-starter");
  assert.ok(await page.evaluate(() => node("item_bed") && !!node("pet")));
  await click("[data-w=outside]");
  await outside();
  await enter();
  await tap(-4.65, 1.4, 2.25);
  await page.waitForSelector("#islAction[data-k=outside]:not([hidden])");
  await click("#islAction");
  await outside();
  console.log("Cottage action, button and door OK");
  await tool("shop");
  await click("[data-cat=home]");
  assert.equal(await page.$$eval(".shop-card", cards => cards.length), 31);
  for (const id of ["sofa", "picture", "clock", "wall_mint", "floor_birch"]) {
    await click('[data-act=buy][data-id=' + id + ']');
  }
  assert.equal(await page.evaluate(() => POCO_APP.ECO().carrots), 2490);
  await click("[data-page=bag]");
  const sofa = "[data-act=place][data-id=sofa]";
  assert.match(await page.$eval(sofa, el => el.innerText), /Place in my house/);
  await click(sofa);
  await inside();
  await tap(-3.25, 0, -2.75);
  assert.ok(await page.$eval("[data-eco=place]", b => b.disabled));
  await tap(2.5, 0, -3);
  await tool("place");
  await tool("picture");
  await tap(-.85, 2.5, -4.5);
  assert.ok(await page.$eval("[data-eco=place]", b => b.disabled));
  await tap(2.5, 2.5, -4.5);
  await tool("place");
  await tool("clock");
  await tap(-5, 2.5, -.5);
  await tool("place");
  await tool("wall_mint");
  await tool("floor_birch");
  await tool("done");
  const saved = await page.evaluate(() => POCO_APP.ECO());
  assert.equal(saved.wall, "wall_mint");
  assert.equal(saved.floor, "floor_birch");
  assert.deepEqual(saved.indoor.slice(-3).map(p=>[p.id,p.x,p.z,p.rot]),
    [["sofa",2.5,-3,0],["picture",2.5,-4.5,0],["clock",-5,-.5,Math.PI/2]]);
  assert.deepEqual(saved.placed, []);
  console.log("Shop, floor and both walls, collisions and paint OK");
  await settle();
  await shot("house-purchases");
  for (let i = 0; i < 2; i++) {
    await wait(i => POCO_APP.ECO().diary.length > i, i);
    const id = await page.evaluate(i => POCO_APP.ECO().diary[i].id, i);
    await wait(id => {
      const pet = node("pet");
      return id === "bed" ? pet.position.y > 1 && pet.rotation.z < -1 : pet.position.y > .6 && pet.scale.y < 1.2;
    }, id);
    await shot("house-" + id);
    console.log(id, "pose and diary OK");
  }
  assert.deepEqual(await page.evaluate(() => POCO_APP.ECO().diary.map(p => p.id).sort()), ["bed", "sofa"]);
  await page.evaluate(() => {
    const e = POCO_APP.ECO();
    window.guest = { indoor: structuredClone(e.indoor), floor: e.floor, wall: e.wall, placed: [] };
    window.beforeVisit = JSON.stringify(guest);
    POCO_APP.island({ visit: { name: "Friend", eco: guest, heart: () => true } });
  });
  await ready();
  await tap(2, 0, 6);
  await wait(() => !__isl.t && __isl.p[1] < 7);
  await enter();
  assert.ok(await page.evaluate(() => !!node("item_sofa") && !!node("item_picture")));
  assert.ok(!await page.$("[data-eco=decorate], [data-eco=shop]"));
  await shot("house-visitor");
  await click("[data-w=outside]");
  await outside();
  assert.equal(await page.evaluate(() => JSON.stringify(guest) === beforeVisit), true);
  console.log("Read-only visit OK");
  await page.evaluate(() => {
    POCO_APP.ECO().indoor = [];
    POCO_APP.island({home:true});
  });
  await enter();
  await shot("house-empty");
  await page.evaluate(() => {
    const e = POCO_APP.ECO();
    e.wall = "wall_mint"; e.floor = null;
    e.indoor = [
      ["bed",-3.25,-2.75], ["floorlamp",-4.25,-.75], ["rug",0,.25],
      ["table",1.75,-.25], ["sofa",.25,-3], ["bookshelf",3.75,-3.25],
      ["aquarium",3.75,-1], ["plantpot",2.25,-3.65], ["armchair",3.75,1.5,-Math.PI/2],
      ["toybox",1.75,3.25], ["beanbag",-1,2.75,2.6], ["plantpot",4.25,3.5],
      ["picture",2.5,-4.5], ["portrait_flower",-5,-2.25,Math.PI/2], ["clock",-5,-.5,Math.PI/2]
    ].map(([id,x,z,rot=0],i) => ({ id,x,z,rot,uid:String(i) }));
    POCO_APP.island({home:true});
  });
  await enter();
  await shot("house-decorated");
  await page.setViewport({width:390, height:720});
  await settle();
  await shot("house-phone");
  console.log("Room photos OK");
  await page.evaluate(() => {
    const e = POCO_APP.ECO();
    e.indoor = [{id:"bookshelf",x:1,z:-2.5,rot:0,uid:"stories"}];
    POCO_APP.island({home:true});
  });
  await enter();
  await wait(() => node("storybook").visible && POCO_APP.ECO().diary.some(p => p.id === "bookshelf"));
  await shot("house-reading");
  await tap(0, 0, 1);
  await wait(() => !__isl.t && !node("storybook").visible);
  await tap(-4.65, 1.4, 2.25);
  await page.waitForSelector("#islAction[data-k=outside]:not([hidden])");
  await click("#islAction");
  await outside();
  console.log("Reading and mobile walk to exit OK");
}
