/* node test/life-cook.mjs [W] [H] : every kind of step on the kitchen table, and the dish (shots/cook-*.png) */
import { island } from "./life-save.mjs";
const [W = 390, H = 844] = process.argv.slice(2), wait = (ms) => new Promise((r) => setTimeout(r, ms)), tag = +W > 600 ? "wide-" : "";
const b = await island({ width: +W, height: +H }), p = b.page, shot = (n) => p.screenshot({ path: `shots/cook-${tag}${n}.png` });
p.on("console", (m) => /drawn|rror/.test(m.text()) && console.log(m.text()));
await p.evaluate(() => { const e = app.eco(); for (const i of ["cacao_pod", "milk", "honey", "corn", "beans", "chile", "tomato", "tomatillo", "mango", "coffee_cherry", "vanilla", "cilantro"]) e.inv[i] = 9; for (const x of globalThis.POCO_KITCHEN.recipes()) for (const i in x.recipe) e.inv[i] = 9; e.kitchen.seen ||= {}; for (const x of globalThis.POCO_KITCHEN.recipes()) for (const i in x.recipe) e.kitchen.seen[i] = 1; e.kitchen.known = globalThis.POCO_KITCHEN.recipes().map((d) => d.id); });
await p.evaluate(() => app.go("home", { walk: true, place: "house" })); await p.waitForFunction(() => app.world.state?.()?.ready && app.world.place === "house", { timeout: 60000 }); await wait(1200);
for (const dish of ["dish_mango_smoothie", "dish_corn_tortillas"]) {
  const t = Date.now(); await p.evaluate((d) => app.go("stove", { dish: d }), dish); try { await p.waitForFunction(() => document.querySelector("#screen > :last-child")?.stove, { timeout: 9000 }); } catch (e) { console.log(dish, "not open", await p.evaluate(() => app.current().name)); continue; }
  console.log(dish, "after", Date.now() - t, "ms", await p.evaluate(() => !!document.querySelector(".li-cook.out"))); await wait(900);
  for (let i = 0; i < 3; i++) {
    const kind = await p.evaluate(() => document.querySelector("#screen > :last-child").stove.kind); await shot(`${dish.slice(5, 9)}-${i}${kind}-a`);
    const st = (f) => p.evaluate(`(${f})(document.querySelector("#screen > :last-child").stove)`);
    if (kind === "chop") for (let k = 0; k < 5; k++) { await p.waitForFunction(() => Math.abs(document.querySelector("#screen > :last-child").stove.swing) < 0.3, { polling: 16 }); await p.keyboard.down("Space"); await wait(90); if (k === 2) await shot(`${dish.slice(5, 9)}-${i}${kind}-b`); await p.keyboard.up("Space"); await wait(200); }
    else if (kind === "stir") for (let k = 0; k < 40 && (await st("(g) => g.kind")) === "stir"; k++) { await p.keyboard.press("ArrowRight"); await wait(40); if (k === 14) await shot(`${dish.slice(5, 9)}-${i}${kind}-b`); }
    else if (kind === "press") for (let k = 0; k < 3; k++) { await p.keyboard.down("Space"); await wait(560); if (k === 1) await shot(`${dish.slice(5, 9)}-${i}${kind}-b`); await p.keyboard.up("Space"); await wait(300); }
    else { await p.keyboard.down("Space"); await p.waitForFunction(() => { const g = document.querySelector("#screen > :last-child").stove; return g.level > (g.zone[0] + g.zone[1]) / 2 - 0.05; }, { polling: 16, timeout: 8000 }); await shot(`${dish.slice(5, 9)}-${i}${kind}-b`); await p.keyboard.up("Space"); }
    await p.waitForFunction((n) => { const g = document.querySelector("#screen > :last-child").stove; return g.done || g.i > n; }, { timeout: 8000 }, i); await wait(700);
  }
  await wait(900); await shot(dish.slice(5, 9) + "-served"); console.log(await p.evaluate(() => JSON.stringify(app.world.state().stats)));
}
await p.evaluate(() => app.go("home", { walk: true })); await wait(1500); await shot("after"); console.log(p.errors); await b.done();
