/* node test/life-r2.mjs before|after : the moments of round 2, one picture each (shots/r2-<tag>-*.png) */
import { island, lifeSave } from "./life-save.mjs";
const tag = process.argv[2] || "after", only = process.argv[3], W = +process.argv[4] || 390, H = +process.argv[5] || 844, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const run = async (name, o, f) => {
  if (only && !only.split(",").includes(name)) return;
  const b = await island({ width: W, height: H, ...o }), shot = (n = "") => b.page.screenshot({ path: `shots/r2-${tag}-${name}${n && "-" + n}.png` });
  try { await f(b, shot, b.page); } catch (e) { console.log(name, "FAILED", String(e.message).slice(0, 300)); await shot("fail"); }
  if (b.page.errors.length) console.log(name, b.page.errors.slice(0, 3)); await b.done();
};
const ready = (p, place) => p.waitForFunction((x) => app.world.state?.()?.ready && app.world.place === x, { timeout: 60000 }, place);
const text = (p, sel, re) => p.evaluate((s, r) => { const e = [...document.querySelectorAll(s)].find((x) => new RegExp(r).test(x.textContent)); e?.click(); return !!e; }, sel, re);
await run("deadend", {}, async (b, shot, p) => { await p.evaluate(() => app.go("home", { walk: true, place: "house" })); await ready(p, "house"); await wait(1500); await p.evaluate(() => app.go("decorate", { id: "bench" })); await wait(6000); await shot(); });
await run("buy", {}, async (b, shot, p) => { await b.go("shop", { item: "lantern" }); await wait(500); await text(p, "dialog .btn", "Buy"); await wait(900); await shot("bought"); await text(p, "dialog .btn", "island|spot|Put"); await wait(7000); await shot("next"); await text(p, ".li-arrbar .btn", "Put it here"); await wait(2600); await shot("placed"); });
await run("back", { kind: "away" }, async (b, shot) => { await b.go("back"); await shot(); });
await run("farm", {}, async (b, shot, p) => { await b.go("home"); await wait(400); await shot("today"); await b.go("farm"); await shot(); });
await run("fishing", {}, async (b, shot, p) => { await p.evaluate(() => app.go("home", { walk: true, place: "home" })); await ready(p, "home"); await wait(1500); await b.go("fishing"); await wait(4000); await shot(); });
await run("stove", {}, async (b, shot) => { await b.go("stove", { dish: "dish_corn_tortillas" }); await wait(2500); await shot(); });
await run("sit", {}, async (b, shot, p) => { await p.evaluate(() => app.go("home", { walk: true, place: "home" })); await ready(p, "home"); await wait(1500); await p.evaluate(async () => { await app.world.walkTo("enjoy:out3"); }); await text(p, ".w-act", "."); await wait(1400); await shot(); });
await run("dig", {}, async (b, shot, p) => { for (const place of ["en", "es", "geo"]) { await p.evaluate((x) => app.go("home", { walk: true, place: x }), place); await ready(p, place); await wait(2500);
  const l = await p.evaluate(() => Object.values(app.world.engine.things || {}).length); const ids = await p.evaluate(() => [...(app.world.engine.things?.values?.() || [])].map((t) => t.id).filter((x) => /^find:/.test(x))); console.log(place, l, ids.join(" "));
  for (const id of ids.filter((x) => /fossil|dig/.test(x)).slice(0, 2)) { await p.evaluate(async (x) => { await app.world.walkTo(x); }, id); await wait(900); await shot(place + "-" + id.replace(/\W/g, "")); } } });
await run("shops", {}, async (b, shot, p) => { await p.evaluate(() => { const d = Date; window.__h = 21; }); await b.go("shop", { cat: "villages" }); await wait(300); await shot(); await b.go("shop", { id: "bakery" }).catch(() => {}); await wait(400); await shot("one"); });
await run("taxes", {}, async (b, shot) => { await b.go("jobs"); await shot("crew"); await b.go("taxes"); await wait(300); await shot(); await b.go("trophies"); await shot("trophies"); });
