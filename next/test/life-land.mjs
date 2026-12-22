/* Island life out in the world: walks around the home island on a made-up save, does the jobs with the action button and takes pictures.
     node test/life-land.mjs [home|en|es|geo] [390x844] [--kind=rich|away|new] [--side=en]      -> shots/land-*.png */
import { island } from "./life-save.mjs";
import { mkdir } from "node:fs/promises";
const args = process.argv.slice(2), opt = Object.fromEntries(args.filter((a) => a.startsWith("--")).map((a) => /^--([^=]+)=?([^]*)$/.exec(a).slice(1))), rest = args.filter((a) => !a.startsWith("--"));
const place = rest[0] || "home", [width, height] = (rest[1] || "390x844").split("x").map(Number), wait = (ms) => new Promise((r) => setTimeout(r, ms));
await mkdir(new URL("../shots/", import.meta.url), { recursive: true });
const b = await island({ kind: opt.kind, side: opt.side || (place === "es" || place === "geo" ? place : "en"), width, height }), { page } = b;
page.on("console", async (m) => { if (["error", "warn"].includes(m.type()) || m.text().startsWith("finds")) for (const x of m.args()) console.log("  ", m.type(), (await x.evaluate((v) => String(v?.stack || v)).catch(() => "")).slice(0, 400)); });
const shot = async (n) => { await page.screenshot({ path: new URL(`../shots/land-${place}-${n}-${width}.png`, import.meta.url).pathname.slice(1) }); console.log(`shots/land-${place}-${n}-${width}.png`); };
const state = () => page.evaluate(() => { const s = app.life.world.state(), w = document.querySelector(".w-act"); return { at: s.player?.map((v) => +v.toFixed(1)), action: s.action, button: w?.dataset.on === "1" ? w.innerText.replace(/\n/g, " | ") : "", draws: s.stats?.draws, tris: s.stats?.tris, left: app.life.round().length, carrots: app.S.eco.carrots }; });
await b.go("home", { place });
await page.waitForFunction(() => app.life?.world.state().ready, { timeout: 60000 }); await wait(4500);
console.log(JSON.stringify(await state())); await shot("start");
const press = () => page.evaluate(() => document.querySelector(".w-act").click());
if (place === "home") { await page.evaluate(() => app.life.world.walkTo(JSON.parse('[1, 11]'))); await wait(1500); await shot("fields"); console.log(JSON.stringify(await state())); }
if (place !== "home") for (let i = 0; i < 3; i++) { // the first finds of the day
  const id = await page.evaluate((i) => { const w = app.life.world, all = [...w.engine.shell.things.values()].filter((t) => t.id.startsWith("find:") && t.when()); if (!i) console.log("finds " + all.length); const t = all[i === 1 ? all.length - 1 : 0]; if (t) w.walkTo(t.id); return t?.id; }, i);
  await wait(1200); await page.waitForFunction(() => !app.life.world.state().moving, { timeout: 30000 }).catch(() => {}); await wait(900); console.log(id, JSON.stringify(await state())); if (!i) await shot("find"); await press(); await wait(500); await shot("found" + i); await wait(900);
}
for (let i = 0; i < +(opt.jobs ?? (place === "home" ? 6 : 0)); i++) {
  await press(); await wait(700); if (i === 1) await shot("doing");
  await page.waitForFunction(() => !app.life.world.state().moving, { timeout: 20000 }).catch(() => {}); await wait(350); if (i < 3) await shot("job" + i); await wait(1000);
  console.log(JSON.stringify(await state()));
}
await shot("end");
if (opt.js) { console.log(await page.evaluate(opt.js)); await wait(2500); await shot("js"); console.log(JSON.stringify(await state())); }
if (page.errors.length) console.log(page.errors.slice(0, 6).join("\n"));
await b.done();
