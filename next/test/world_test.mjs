/* node next/test/world_test.mjs    the world engine in real Chrome, on the grey-box place: walking, the one button, the camera, pausing, losing the graphics card */
import { readFile } from "node:fs/promises";
import { browser, check, finish, load } from "./lib.mjs";
import { build } from "./world/serve.mjs";
await build();
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function open(size, q = "") {
  const b = await browser({ ...size, keep: true }); b.go = async (query) => { await b.page.goto(b.url + "test/world/?" + query, { waitUntil: "load" }); await b.page.waitForFunction("window.ready", { timeout: 40000 }); };
  await b.go("place=test&time=12:00" + q); return b;
}
const st = (p) => p.evaluate(() => JSON.parse(JSON.stringify(world.state())));
const on = (p, x, y, z) => p.evaluate((a) => world.engine.project(...a), [x, y, z]);
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const still = (p) => p.waitForFunction("!world.state().moving && !world.actor('player').walker.path", { timeout: 15000 });
const place = (p, at) => p.evaluate((a) => { world.actor("player").place(a); world.engine.rig.snap(world.engine.player.walker); }, at);

{ // ---------- a phone ----------
  const b = await open({ width: 390, height: 844 }), { page } = b;
  let s = await st(page);
  check("opens at the dock", s.ready && dist(s.player, [2, 15.5]) < 0.2, s);
  check("the drawn picture has gone", !(await page.$(".w-cover")) || await page.waitForFunction("!document.querySelector('.w-cover')", { timeout: 2000 }).then(() => true, () => false));
  const heavy = await page.evaluate("world.engine.most()"); check("draws and triangles within budget, all shadows counted", heavy.draws < 60 && heavy.tris < 180000, heavy);

  await place(page, [0, 7]); await wait(300);
  const ran = await page.evaluate(() => { window.runs = []; for (const id of ["t:hall", "t:cafe", "t:shop", "t:bun"]) { const t = world.thing(id), r = t.run; t.run = () => { runs.push(id); r(); }; } return true; });
  // tap the ground
  let [x, y] = await on(page, 1.5, 0.65, 3.5); await page.touchscreen.tap(x, y); await wait(150);
  check("a tap starts walking", (await st(page)).moving); await still(page);
  s = await st(page); check("and ends where she tapped", dist(s.player, [1.5, 3.5]) < 0.35, s.player);
  // tap a person: walks there, nothing opens by itself
  await place(page, [0, 4]); await wait(300);
  [x, y] = await on(page, -3, 1.3, 1.5); await page.touchscreen.tap(x, y); await wait(200); await still(page); await wait(250);
  s = await st(page); check("tapping Bun walks up to Bun", s.action === "t:bun" && dist(s.player, [-3, 1.5]) < 1.6, s);
  check("nothing opened by itself", (await page.evaluate("runs.length")) === 0 && ran);
  const label = await page.$eval(".w-act", (e) => ({ text: e.innerText.replace(/\s+/g, " "), on: e.dataset.on, r: e.getBoundingClientRect().toJSON() }));
  check("one button says what it does", label.on === "1" && label.text === "Talk Bun" && label.r.height >= 44 && label.r.bottom <= 844, label);
  await page.tap(".w-act"); check("the button does it", (await page.evaluate("runs.join()")) === "t:bun");
  await page.waitForFunction(() => { const e = document.querySelector(".w-say"); return e && getComputedStyle(e).visibility === "visible"; }, { timeout: 5000 }).catch(() => {}); // it is placed with the next picture
  check("a speech bubble inside the screen", await page.$eval(".w-say", (e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && getComputedStyle(e).visibility === "visible"; }));
  // tap a house by its wall
  await place(page, [-5, 3]); await wait(400);
  [x, y] = await on(page, -9, 2.4, -1.5); await page.touchscreen.tap(x, y); await wait(200); await still(page); await wait(250);
  check("tapping a house walks to its door", (await st(page)).action === "t:cafe", (await st(page)).action);
  // hold to run
  await place(page, [0, 9]); await wait(200); [x, y] = await on(page, 0, 0.6, 9);
  const c = await page.createCDPSession(), touch = (type, pts) => c.send("Input.dispatchTouchEvent", { type, touchPoints: pts });
  await touch("touchStart", [{ x, y: y - 200 }]); await wait(900);
  const speed = await page.evaluate("world.actor('player').walker.speed"); await touch("touchEnd", []); await wait(400);
  s = await st(page); check("holding a finger runs that way, letting go stops", speed > 5.5 && s.player[1] < 5.5 && !s.moving, { speed, at: s.player });
  // pinch
  const d0 = await page.evaluate("world.engine.rig.distance");
  await touch("touchStart", [{ x: 150, y: 400, id: 1 }, { x: 240, y: 400, id: 2 }]); for (let i = 1; i <= 6; i++) await touch("touchMove", [{ x: 150 - i * 12, y: 400, id: 1 }, { x: 240 + i * 12, y: 400, id: 2 }]); await touch("touchEnd", []); await wait(700);
  const d1 = await page.evaluate("world.engine.rig.distance"); check("spreading two fingers comes closer, without walking", d1 < d0 * 0.7 && !(await st(page)).moving, { d0, d1 });
  // the goal
  await place(page, [9, 1.5]); await page.evaluate(() => world.guide("t:cafe")); await wait(600);
  check("a trail to the goal", (await page.evaluate("world.engine.guide.dots.count")) > 5); check("an arrow while it's out of sight", (await page.$eval(".w-far", (e) => e.dataset.on)) === "1");
  await page.tap(".w-far"); await wait(300); await still(page); await wait(300);
  check("tapping the arrow goes there", (await st(page)).action === "t:cafe"); check("no arrow once there", (await page.$eval(".w-far", (e) => e.dataset.on)) === "0");
  // pausing
  const frames = () => page.evaluate("world.engine.frames"), f0 = await page.evaluate(() => { world.pause("a"); world.pause("b"); world.resume("a"); return world.engine.frames; }); await wait(300);
  check("covered: nothing is drawn", (await frames()) === f0); await page.evaluate(() => world.resume("b")); await wait(300); check("uncovered: it goes on", (await frames()) > f0);
  // left alone: half the frames, then the sea comes to rest and a look a second is enough; the first touch wakes everything
  await page.evaluate(() => { world.guide(null); world.hush(); }); await place(page, [0, 7]); await wait(300); await page.evaluate(() => world.engine.wake()); const rate = async (ms) => { const a = await frames(); await wait(ms); return ((await frames()) - a) / ms * 1000; };
  await page.waitForFunction("performance.now() - world.engine.awake > 2700", { timeout: 15000 }); const half = await rate(1500); await page.waitForFunction("world.engine.resting", { timeout: 15000 }); const rest = await rate(4000), sea = await page.evaluate(async () => { const e = world.engine, a = e.t; await new Promise((r) => setTimeout(r, 1500)); return e.t - a; });
  check("left alone: 30 frames a second, then one", half > 15 && half < 40 && rest <= 1.6 && sea === 0, { half, rest, sea });
  const quick = await page.evaluate(async () => { const e = world.engine, n = e.frames, t = performance.now(); world.engine.canvas.dispatchEvent(new PointerEvent("pointerdown", { pointerId: 9, clientX: 200, clientY: 300, bubbles: true })); await new Promise((r) => { const f = () => (e.frames > n + 1 ? r() : requestAnimationFrame(f)); f(); }); const ms = performance.now() - t; world.engine.canvas.dispatchEvent(new PointerEvent("pointercancel", { pointerId: 9, bubbles: true })); return ms; });
  check("a finger wakes it at once", quick < 150, quick); await page.waitForFunction("world.engine.resting", { timeout: 15000 }); check("so does somebody setting off", await page.evaluate(async () => { const a = world.actor("bun"), e = world.engine; a.walkTo([a.at[0] + 1.5, a.at[1] + 1]); return !e.resting; }));
  await page.evaluate(() => world.pause("sheet")); await wait(200); const cov = await rate(1500); await page.evaluate(() => { world.engine.wake(); world.engine.news(); world.resume("nobody"); }); check("covered: not one frame, whatever happens meanwhile", cov === 0 && (await rate(1200)) === 0, cov); await page.evaluate(() => world.resume("sheet")); await wait(200); check("and there again when it's gone", (await rate(500)) > 20);
  check("still shadows are drawn a few at a time, and only when something changed", await page.evaluate(() => { const e = world.engine; for (let i = 0; i < 40; i++) e.draw(); const a = e.shadow.left, tex = e.shadow.texture; e.dirty(); const steps = []; for (let i = 0; i < 40; i++) { e.draw(); if (e.shadow.left) steps.push(e.stats.shade[1]); } return !a && e.shadow.texture !== tex && steps.length >= 1 && !e.shadow.left; }));
  // a purchase
  await place(page, [5, 6]); await page.evaluate(() => world.refresh()); s = await st(page); check("refresh keeps her where she is", s.ready && dist(s.player, [5, 6]) < 0.1, s.player);
  // opening again and again leaves nothing behind
  const mem = () => page.evaluate(() => { const m = world.engine.renderer.info.memory; return [m.geometries, m.textures, world.engine.actors.size, document.querySelectorAll("canvas").length]; });
  const m1 = await mem(); for (let i = 0; i < 4; i++) await page.evaluate(() => world.refresh()); const m2 = await mem();
  check("opening places again leaks nothing", m2.every((v, i) => v <= m1[i] + 1), { m1, m2 });
  await page.evaluate(() => { world.open("test", { fresh: true }); return world.open("test", { fresh: true }); }); check("opening twice at once ends in one world", (await st(page)).ready && (await page.$$eval("canvas", (l) => l.length)) === 1);
  check("no errors", !page.errors.filter((e) => !/404/.test(e)).length && !page.outside.length, page.errors);
  // the graphics card goes away, and comes back
  page.errors.length = 0;
  await page.evaluate(() => { window.gl = world.engine.renderer.getContext().getExtension("WEBGL_lose_context"); gl.loseContext(); }); await wait(300);
  check("context lost: the drawn picture covers it", !!(await page.$(".w-cover"))); await page.evaluate(() => gl.restoreContext()); await wait(900);
  const lit = () => page.evaluate(() => { world.engine.draw(); const g = world.engine.renderer.getContext(), p = new Uint8Array(4 * 64), w = g.drawingBufferWidth, h = g.drawingBufferHeight, seen = new Set(); for (let i = 0; i < 12; i++) { g.readPixels((w * (i + 1) / 13) | 0, (h * 0.5) | 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, p); seen.add([p[0], p[1], p[2]].join()); } return seen.size; });
  check("context back: it draws again", (await lit()) > 4 && !(await page.$(".w-cover")), await lit());
  await page.evaluate(() => world.engine.renderer.getContext().getExtension("WEBGL_lose_context").loseContext()); await wait(4600);
  check("context never comes back: a new one takes over", (await st(page)).ready && (await lit()) > 4 && !(await page.$(".w-cover")));
  await b.done();
}
{ // ---------- a laptop ----------
  const b = await open({ width: 1280, height: 800 }), { page } = b;
  await place(page, [5, 7]); await wait(200);
  await page.keyboard.down("w"); await wait(900); const walk = await page.evaluate("world.actor('player').walker.speed"); await page.keyboard.down("Shift"); await wait(500); const run = await page.evaluate("world.actor('player').walker.speed"); await page.keyboard.up("Shift"); await page.keyboard.up("w"); await wait(400);
  check("keys walk, shift runs, letting go stops", walk > 3 && walk < 4.3 && run > 5.5 && !(await st(page)).moving, { walk, run });
  // Hold every direction against everything for a while: never inside a wall, never off the island
  const worst = await page.evaluate(() => { const e = world.engine, w = e.player.walker; let d = 9; for (let i = 0; i < 60; i++) { const a = i * 2.4; for (let k = 0; k < 40; k++) { w.update(1 / 30, [Math.sin(a), Math.cos(a)], true); d = Math.min(d, e.nav.dist(w.x, w.z)); } } return d; });
  check("never in a wall or the water", worst > 0.22, worst);
  await place(page, [9.3, 0.9]); await page.evaluate(() => world.walkTo("t:shop")); await wait(300); await page.evaluate(() => { window.runs = 0; world.thing("t:shop").run = () => runs++; });
  await page.keyboard.press("e"); await page.keyboard.press("Enter"); await page.keyboard.press("Space"); check("E, Enter and Space press the button", (await page.evaluate("runs")) === 3, await page.evaluate("runs"));
  const keyed = await page.evaluate(() => { const mk = (t, a) => document.body.appendChild(Object.assign(document.createElement(t), a)), s = mk("section", { tabIndex: -1 }), b = mk("button", { textContent: "x" }); window.K = { s, b }; runs = 0; s.focus(); return getComputedStyle(document.querySelector(".w-act kbd")).display; });
  await page.keyboard.press("Enter"); await page.keyboard.press("Space"); check("also with the screen itself focused, and the button shows its key", (await page.evaluate("runs")) === 2 && keyed === "block", [await page.evaluate("runs"), keyed]);
  await page.evaluate(() => { K.clicks = 0; K.b.onclick = () => K.clicks++; K.b.style.cssText = "position:fixed;top:0;left:0;z-index:9"; }); await page.click("body > button"); await page.keyboard.press("Enter"); check("also after a click on some other button", (await page.evaluate("runs+','+K.clicks")) === "3,1", await page.evaluate("runs+','+K.clicks"));
  await page.evaluate(() => { K.s.focus(); document.querySelector(".w-act").style.visibility = "hidden"; }); await page.keyboard.press("Enter"); check("not while the button is put away", (await page.evaluate("runs")) === 3); await page.evaluate(() => { document.querySelector(".w-act").style.visibility = ""; K.s.remove(); K.b.remove(); });
  await page.evaluate(() => { const i = document.body.appendChild(document.createElement("input")); i.id = "i"; i.style.cssText = "position:fixed;top:0;z-index:9"; i.focus(); }); await page.keyboard.type("we"); check("typing somewhere else is left alone", (await page.evaluate("runs")) === 3 && (await page.$eval("#i", (e) => e.value)) === "we"); await page.evaluate(() => document.getElementById("i").remove());
  await page.evaluate(() => world.freeze(true)); await wait(150); check("frozen: no button", (await page.$eval(".w-act", (e) => e.dataset.on)) === "0"); await page.evaluate(() => world.freeze(false));
  // The camera: she is always on the screen and it never jerks
  const cam = await page.evaluate(() => {
    const e = world.engine, w = e.player.walker, r = e.rig; w.place(2, 15); r.snap(w); let edge = 1, jerk = 0, lv = null, lp = null; w.go([0, -8.3], { run: true });
    for (let i = 0; i < 600; i++) {
      if (i === 200) w.go([9, 2.2], { run: true }); if (i === 380) w.go([-6, -13.4], { run: true });
      e.advance(1 / 60); const p = e.project(w.x, w.y + 0.6, w.z); edge = Math.min(edge, p[0] / e.w, 1 - p[0] / e.w, p[1] / e.h, 1 - p[1] / e.h);
      const c = r.cam.position.clone(); if (lp) { const v = c.clone().sub(lp).multiplyScalar(60); if (lv) jerk = Math.max(jerk, v.clone().sub(lv).length() * 60); lv = v; } lp = c;
    } return { edge, jerk };
  });
  check("the player stays well inside the picture", cam.edge > 0.17, cam); check("the camera never jerks (m/s²)", cam.jerk < 60, cam);
  const photo = await page.evaluate(() => world.photo().length); check("photo", photo > 20000, photo);
  check("no errors", !page.errors.filter((e) => !/404/.test(e)).length, page.errors);
  await b.done();
}
{ // ---------- what is in the way, far scenery, the weather, today's flags ----------
  const { mod: { forecast } } = await load("src/world/engine/weather.js"), text = (await readFile(new URL("../../world/src/life/nature.js", import.meta.url), "utf8")).match(/export function forecast[\s\S]*?\n}/)[0].replace("export", "return");
  const old = new Function("clamp", text)((x) => Math.min(1, Math.max(0, x))); let same = true, wet = 0, n = 0;
  for (let d = 0; d < 60; d++) for (let m = 0; m < 1440; m += 2.5) { const date = new Date(2026, 5, 1 + d), hour = m / 60, night = hour > 20 || hour < 6, a = forecast(date, hour, night), b = old(date, { hour, isNight: night }); n++; wet += a.rain > 0; same = same && a.rain === b.rain && a.wet === b.wet && a.rainbow === b.rainbow; }
  check("it rains exactly when v90 says", same && wet > 0); check("and seldom", wet / n < 0.05, wet / n);
  const b = await open({ width: 1280, height: 800 }), { page } = b;
  const gone = () => page.evaluate(() => { const e = world.engine; for (let i = 0; i < 60; i++) e.advance(1 / 60); e.draw(); return { gone: [...e.veil.gone].filter(([, g]) => g.k === 1).map(([o]) => o.name), some: [...e.veil.gone.values()].filter((g) => g.k > 0 && g.k < 1).length, groups: e.fixed.reduce((s, m) => s + (m.userData.hidden?.size || 0), 0), ghosts: e.fixed.reduce((s, m) => s + m.children.length, 0) }; });
  await place(page, [0, -14.2]); let g = await gone(); check("a house in front of her goes away as a whole", g.gone.includes("bld_hall") && !g.some && !g.ghosts && g.groups > 0, g);
  await place(page, [0, 9]); g = await gone(); check("and is back when she comes out", !g.gone.length && !g.groups && !g.ghosts, g);
  await page.waitForFunction(() => world.engine.fixed.filter((m) => m.userData.things).every((m) => m.userData.coarse), { timeout: 20000 });
  check("far scenery has fewer triangles, and every thing is still in it", await page.evaluate(() => { const l = world.engine.fixed.filter((m) => m.userData.things), s = (f) => l.reduce((a, m) => a + f(m), 0); return s((m) => m.userData.coarse.index.count) < s((m) => m.userData.fine.count) * 0.95 && l.every((m) => m.userData.coarse.spans.length === m.userData.things.length && m.userData.coarse.spans.every((x) => x[1] > 0)); }));
  const w = await page.evaluate(async () => { const e = world.engine, seen = [], off = world.on("weather", (x) => seen.push(x.rain)), U = () => e.weather.drops.visible; const dry = U(); world.weather({ rain: 1, wet: 1 }); e.advance(0.02); e.draw(); const rain = U(), s = { ...e.stats }; world.weather({ rainbow: 1 }); e.advance(0.02); const bow = e.weather.bow.visible && !U(); world.weather({}); world.weather(null); e.weather.look(false, e.time); const after = e.weather.now.rain; off(); return { dry, rain, bow, after, seen, s }; });
  check("rain, then a rainbow, then dry again", !w.dry && w.rain && w.bow && !w.after && w.s.draws < 60, w); check("switched off, it never rains", await page.evaluate(() => { const e = world.engine; for (let h = 0; h < 24; h += 0.05) { e.weather.look(false, { hour: h, isNight: false }); if (e.weather.now.rain || e.weather.now.wet) return false; } return true; }));
  await page.waitForFunction(() => world.engine.signs?.mesh.visible, { timeout: 10000 });
  const f = await page.evaluate(() => { let on = true; const off = ["t:cafe", "t:hall"].map((id) => { const t = world.thing(id); return world.add({ ...t, id: id + "2", today: () => on }); }), e = world.engine; e.news(); const two = [e.signs.mesh.count, world.state().today.join(), e.where("t:cafe"), e.signs.at.get("t:cafe2"), e.nav.path([0, 9], e.where("t:cafe")).length]; on = false; e.news(); const none = e.signs.mesh.count; off.forEach((x) => x()); return { two, none }; });
  check("a flag beside every door that has something today, none after", f.two[0] === 2 && f.two[1] === "t:cafe2,t:hall2" && dist(f.two[2], f.two[3]) < 2.6 && dist(f.two[2], f.two[3]) > 0.8 && f.two[4] > 0 && f.none === 0, f);
  check("no errors", !page.errors.filter((e) => !/404/.test(e)).length, page.errors);
  await b.done();
}
{ // ---------- the very first steps ----------
  const b = await open({ width: 360, height: 640 }), { page } = b; await place(page, [0, 7]); await page.evaluate(() => { world.guide("t:cafe", "Chat Café"); window.said = world.teach(); }); await wait(700);
  const look = () => page.evaluate(() => { const r = (s) => { const e = document.querySelector(s), q = e.getBoundingClientRect(); return e.hidden || getComputedStyle(e).visibility === "hidden" ? null : [q.left, q.top, q.right, q.bottom].map(Math.round); }; return { hand: r(".w-hand"), words: r(".w-hand span"), name: r(".w-name"), text: document.querySelector(".w-name").textContent, far: document.querySelector(".w-far").dataset.on }; });
  let k = await look(); check("a hand shows a tap on the ground, all on the screen", k.hand && k.words && k.words[0] >= 0 && k.words[2] <= 360 && k.words[1] > 0 && k.words[3] < 640, k); check("the goal says its name, or an arrow shows the way", (k.name && k.text === "Chat Café" && k.name[0] >= 0 && k.name[2] <= 360) || k.far === "1", k);
  await place(page, [-6, 4]); await wait(500); k = await look(); check("the goal's name stands on its pin", k.name && k.text === "Chat Café" && k.name[0] >= 0 && k.name[2] <= 360, k);
  await page.evaluate(() => world.walkTo([-3, 6])); check("the hand goes once she walks", (await page.evaluate(() => said)) === true && !(await look()).hand); check("no errors", !page.errors.filter((e) => !/404/.test(e)).length, page.errors);
  await b.done();
}
{ // ---------- a small phone, reduced motion, at night, with the home dock covering the bottom ----------
  const b = await browser({ width: 360, height: 640, keep: true }), { page } = b;
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]); await page.goto(b.url + "test/world/?place=test&time=21:30", { waitUntil: "load" }); await page.waitForFunction("window.ready", { timeout: 40000 });
  await page.evaluate(() => world.inset({ bottom: 96, top: 60 })); await place(page, [-9, 3]); await page.evaluate(async () => { await world.walkTo("t:cafe"); world.say("bun", { main: "A rather long sentence that Bun says to see whether the bubble stays inside a small screen.", help: "Una frase bastante larga para ver si el globo cabe en una pantalla chica." }); world.say("player", "Me too."); world.guide("t:shop"); }); await wait(500);
  const boxes = await page.evaluate(() => [...document.querySelectorAll('.w-act[data-on="1"], .w-far[data-on="1"], .w-say')].filter((e) => getComputedStyle(e).visibility !== "hidden").map((e) => { const r = e.getBoundingClientRect(), small = Math.min(...[e, ...e.querySelectorAll("*")].filter((x) => x.textContent.trim() && !x.closest("svg")).map((x) => parseFloat(getComputedStyle(x).fontSize)), 99); return { c: e.className, l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height), small }; }));
  check("small screen: nothing cut off, all above the dock", boxes.length >= 2 && boxes.every((k) => k.l >= 0 && k.r <= 360 && k.t >= 60 && k.b <= 640 - 96), boxes);
  const over = boxes.flatMap((p, i) => boxes.slice(i + 1).filter((q) => p.l < q.r && q.l < p.r && p.t < q.b && q.t < p.b).map((q) => p.c + " / " + q.c)); check("small screen: nothing on top of anything else", !over.length, over);
  check("small screen: text 15 px or more, buttons 44 px or more", boxes.every((k) => k.small >= 15 && (k.c.includes("w-say") || (k.w >= 44 && k.h >= 44))), boxes);
  check("reduced motion: the water and the pin stand still", await page.evaluate(async () => { const e = world.engine; e.advance(0.1); const a = e.guide.pin.position.y; e.advance(0.3); return e.reduce && Math.abs(e.guide.pin.position.y - a) < 1e-6 && e.guide.pin.visible; }));
  await page.screenshot({ path: new URL("./.tmp/small.png", import.meta.url).pathname.slice(1) }); check("no errors", !page.errors.filter((e) => !/404/.test(e)).length, page.errors);
  await b.done();
}
{ // ---------- no WebGL at all ----------
  const b = await browser({ width: 390, height: 844, keep: true }), { page } = b;
  await page.evaluateOnNewDocument(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; });
  await page.goto(b.url + "test/world/?place=test", { waitUntil: "load" }); await page.waitForFunction("window.ready", { timeout: 20000 }); await wait(300);
  check("without WebGL: the drawn picture and buttons", await page.evaluate(() => world.flat && !!document.querySelector(".w-cover") && document.querySelectorAll(".w-flat button").length >= 1), await page.evaluate(() => document.getElementById("world").innerHTML.slice(0, 300)));
  await b.done();
}
finish();
