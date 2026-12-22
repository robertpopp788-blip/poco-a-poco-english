/* node test/life-r3.mjs before|after [names] [width] [height]: the moments of round 3, a picture each (shots/r3-<tag>-*.png) */
import { island } from "./life-save.mjs";
const tag = process.argv[2] || "after", only = process.argv[3], W = +process.argv[4] || 390, H = +process.argv[5] || 844, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const run = async (name, o, f) => {
  if (only && only !== "all" && !only.split(",").includes(name)) return;
  const b = await island({ width: W, height: H, ...o }), shot = (n = "") => b.page.screenshot({ path: `shots/r3-${tag}-${name}${n && "-" + n}.png` });
  try { await f(b, shot, b.page); } catch (e) { console.log(name, "FAILED", String(e.message).slice(0, 300)); await shot("fail"); }
  if (b.page.errors.length) console.log(name, b.page.errors.slice(0, 3)); await b.done();
};
const ready = (p, place) => p.waitForFunction((x) => app.world.state?.()?.ready && app.world.place === x, { timeout: 60000 }, place);
const walk = async (p, place) => { await p.evaluate((x) => app.go("home", { walk: true, place: x }), place); await ready(p, place); await wait(1500); };
const text = (p, sel, re) => p.evaluate((s, r) => { const e = [...document.querySelectorAll(s)].find((x) => new RegExp(r).test(x.textContent)); e?.click(); return !!e; }, sel, re);
await run("back", { kind: "away" }, async (b, shot, p) => { await shot("today"); await b.go("back"); await shot(); console.log("back:", (await p.evaluate(() => document.querySelector(".li-body").innerText)).replace(/\s+/g, " ")); await b.go("jobs"); await shot("crew"); });
await run("farm", { }, async (b, shot) => { await b.go("farm"); await shot(); });
await run("wish", {}, async (b, shot, p) => { await b.go("shop"); await shot(); if (await text(p, ".btn", "Change")) { await wait(600); await shot("pick"); } });
await run("decorate", {}, async (b, shot, p) => { for (const place of ["house", "home"]) { await walk(p, place); await p.evaluate((x) => app.go("decorate", { place: x }), place); await wait(3000); await shot(place); const hit = await p.evaluate(() => { const e = document.querySelector(".li-own [data-id]"); e?.click(); return e?.dataset.id; }); await wait(1600); if (hit) await shot(place + "-piece"); } });
await run("field", {}, async (b, shot, p) => { await b.go("shop", { item: "farm_mushrooms" }); await wait(400); await text(p, "dialog .btn", "Buy"); await wait(900); await shot("bought"); await text(p, "dialog .btn", "See your|Plant something"); await wait(6500); await shot("next"); });
await run("bag", {}, async (b, shot, p) => { await b.go("bag"); await shot(); await p.evaluate(() => document.querySelector('.li-tile[data-id="bench"]').click()); await wait(600); await shot("item"); });
await run("missions", {}, async (b, shot) => { await b.go("missions"); await wait(500); await shot(); });
await run("press", {}, async (b, shot, p) => { await b.go("stove", { dish: "dish_corn_tortillas" }); await wait(2500); await p.evaluate(() => { const g = document.querySelector("[data-screen=stove]")?.stove || [...document.querySelectorAll("*")].find((e) => e.stove)?.stove; window.G = g; }); for (let i = 0; i < 3; i++) { const k = await p.evaluate(() => G.kind + G.i); console.log(k); if (/press/.test(k)) { await wait(500); await shot("up"); await p.evaluate(() => G.press()); await wait(700); await shot("down"); await p.evaluate(() => G.release()); break; } await p.evaluate(() => { const now = G.i; if (G.kind === "stir") for (let j = 0; j < 80 && G.i === now; j++) G.turn(0.125); }); await wait(1500); } });
await run("order", {}, async (b, shot, p) => { await p.evaluate(() => import("x").catch(() => 0)); await b.go("jobs"); await p.evaluate(() => { const R = Date; window.Date = class extends R { getHours() { return 19; } }; app.emit("state"); }); await wait(300); await text(p, ".btn", "Go out"); await wait(600); await shot(); });
await run("museum", {}, async (b, shot, p) => { await b.go("museum"); await shot(); await p.evaluate(() => [...document.querySelectorAll(".li-body section")][1]?.scrollIntoView()); await wait(300); await shot("halls"); });
await run("fish", {}, async (b, shot, p) => { await walk(p, "home"); await p.evaluate(() => { const e = app.world.engine, w = e.player.walker; w.x = 2.2; w.z = 13; w.heading = 0; e.wake(); }); await p.keyboard.down("ArrowDown"); await wait(2600); await p.keyboard.up("ArrowDown"); await wait(700); await shot(); });
await run("gift", {}, async (b, shot, p) => { await p.evaluate(async () => { app.eco().inv.cafe_cookie = 2; app.eco().inv.watering_can_big = 2; app.eco().inv.shovel = 2; app.save(); app.R3 = 1; }); await b.go("friends").catch(() => {}); await wait(500); await shot(); });
