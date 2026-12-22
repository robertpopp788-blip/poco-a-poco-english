/* node next/test/life_play_test.mjs : plays the fishing line and the stove with the mouse in a real browser, with a picture of each moment (next/shots/play-*.png) */
import { island } from "./life-save.mjs";
import { check, finish } from "./lib.mjs";
const b = await island({ width: +process.argv[2] || 390, height: +process.argv[3] || 844 }), { page } = b, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = (n) => page.screenshot({ path: new URL(`../shots/play-${n}.png`, import.meta.url).pathname.slice(1) });
const G = (f) => page.evaluate((s) => new Function("g", "return " + s)([...document.querySelectorAll(".screen")].map((x) => x.line || x.stove).find(Boolean)), f);
/* A steady hand: watches the game and moves the real mouse. */
async function fish(name) {
  const box = await (await page.$(".li-water")).boundingBox(); await page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.6);
  let down = false, seen = {}; const set = async (v) => { if (v !== down) { down = v; await (v ? page.mouse.down() : page.mouse.up()); } };
  for (let i = 0; i < 1500; i++) {
    const s = await G("({ phase: g.phase, run: g.running, tension: g.tension, swing: g.swing, near: g.shadows.some((s) => Math.abs(s.x - g.swing) < .07), t: g.t })");
    if (!seen[s.phase]) { seen[s.phase] = 1; if (["swing", "wait", "bite"].includes(s.phase)) await shot(name + "-" + s.phase); }
    if (s.phase === "play" && s.t > 1.5 && !seen.mid) { seen.mid = 1; await shot(name + "-play"); }
    if (s.phase === "land" || s.phase === "away") { await set(false); await wait(700); await shot(name + "-" + s.phase); await wait(1100); return s.phase; }
    if (s.phase === "ready") await set(true); else if (s.phase === "swing") { if (s.near || s.t > 5) await set(false); } else if (s.phase === "bite") await set(true); else if (s.phase === "play") await set(!s.run && s.tension < 0.7); else await set(false);
    await wait(16);
  }
  return "stuck";
}
async function cook(name) {
  const box = await (await page.$(".li-pad")).boundingBox(), cx = box.x + box.width / 2, cy = box.y + box.height / 2; await page.mouse.move(cx, cy); let down = false, a = 0, seen = {};
  const set = async (v) => { if (v !== down) { down = v; await (v ? page.mouse.down() : page.mouse.up()); } };
  for (let i = 0; i < 1500; i++) {
    const s = await G("({ done: g.done, kind: g.kind, swing: g.swing, level: g.level, zone: g.zone, settled: g.settled, t: g.t, i: g.i })"); if (s.done) { await set(false); await wait(500); await shot(name + "-done"); return true; }
    if (!seen[s.i] && s.t > 0.8) { seen[s.i] = 1; await shot(name + "-" + s.kind); }
    if (s.settled) await set(false); else if (s.kind === "chop") await set(Math.abs(s.swing) < 0.35 && !down && s.t > 0.3); else if (s.kind === "press") await set(s.level < 0.85 && (down || s.level === 0)); else if (s.kind === "stir") { await set(true); a += 0.35; await page.mouse.move(cx + Math.cos(a) * 90, cy + Math.sin(a) * 90); } else await set(s.level < (s.zone[0] + s.zone[1]) / 2);
    await wait(16);
  }
  return false;
}
const eco = (f) => page.evaluate((s) => new Function("e", "return " + s)(app.S.eco), f);
let had = await eco("Object.values(e.fish).reduce((a, b) => a + b, 0)");
await b.go("fishing"); check("a fish at the pier", (await fish("pier")) === "land"); check("counted in the album", (await eco("Object.values(e.fish).reduce((a, b) => a + b, 0)")) === had + 1);
await page.evaluate(() => { app.S.eco.inv.bowl = 1; for (const w of app.S.eco.jobs.workers) w.today = { date: app.today(), status: "worked" }; });
const money = await eco("e.carrots"); await b.go("sea"); await shot("sea-port"); await page.evaluate(() => [...document.querySelectorAll(".li-card .btn")].find((x) => /Go out/.test(x.textContent)).click()); await wait(300);
check("the fare", (await eco("e.carrots")) === money - 25); check("a big one at sea", (await fish("sea")) === "land");
await page.evaluate(() => [...document.querySelectorAll(".li-card .btn")].find((x) => /Let it go/.test(x.textContent))?.click()); await wait(300); check("stars", (await eco("e.offshore.stars")) > 4); check("one trip used", (await eco("e.offshore.trips")) === 1);
await b.go("stove", { dish: "dish_corn_tortillas" }); check("the stove", await cook("stove")); check("a dish on the shelf", (await eco("e.inv.dish_corn_tortillas")) >= 1);
check("no errors", !page.errors.length, page.errors.slice(0, 3)); await b.done(); finish();
