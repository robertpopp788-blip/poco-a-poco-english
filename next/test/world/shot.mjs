/* node next/test/world/shot.mjs out.png "place=test&time=12:00" [WxH] [js to run first]    real Chrome, saved in next/shots/ */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { NEXT } from "../../build.mjs";
import { browser } from "../lib.mjs";
import { build } from "./serve.mjs";
const jobs = []; const a = process.argv.slice(2);
for (let i = 0; i < a.length; i += 4) jobs.push(a.slice(i, i + 4));
await build(); await mkdir(path.join(NEXT, "shots"), { recursive: true });
let b, size;
for (const [out, q, wh = "390x844", js] of jobs) {
  const [width, height] = wh.split("x").map(Number);
  if (size !== wh) { await b?.done(); b = await browser({ width, height, keep: true }); size = wh; }
  await b.page.goto(b.url + "test/world/?" + q, { waitUntil: "load" });
  await b.page.waitForFunction("window.ready", { timeout: 60000 }).catch((e) => console.log(e.message));
  await new Promise((r) => setTimeout(r, 700));
  if (js) { const r = await b.page.evaluate(js); if (r !== undefined) console.log(r); await new Promise((r) => setTimeout(r, 500)); }
  await b.page.evaluate(() => new Promise((r) => requestAnimationFrame(r)));
  await b.page.screenshot({ path: path.join(NEXT, "shots", out) });
  console.log(out, JSON.stringify(await b.page.evaluate(() => { const s = window.world.state(); return { ms: Math.round(window.ready), ...s.stats, ratio: s.ratio }; })), b.page.errors.splice(0).join("\n").slice(0, 3000));
}
await b?.done();
