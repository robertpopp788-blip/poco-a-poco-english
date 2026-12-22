/* The real game in a real browser, for looking: node next/art3d/view/play.mjs geo 1280x800 "js" name ["js" name ...]
   js may be async; `world` and `app` are there, `at(s)` jumps ahead. Pictures: next/shots/<name>.png */
import { mkdir } from "node:fs/promises"; import path from "node:path";
import { NEXT } from "../../build.mjs"; import { browser } from "../../test/lib.mjs"; import { build } from "../../test/world/serve.mjs";
const [side, size, ...a] = process.argv.slice(2), [width, height] = size.split("x").map(Number);
await build(); await mkdir(path.join(NEXT, "shots"), { recursive: true });
const b = await browser({ width, height, keep: true }), { page } = b;
await page.goto(`${b.url}test/world/?place=${side}&time=${process.env.TIME || "12:00"}${process.env.Q || ""}`, { waitUntil: "load" }); await page.waitForFunction("window.ready", { timeout: 60000 }); await new Promise((r) => setTimeout(r, 1500));
for (let i = 0; i < a.length; i += 2) {
  const r = await page.evaluate(`(async () => { const wait = (ms) => new Promise((r) => setTimeout(r, ms)), at = async (s) => { world.engine.skip(s); await wait(60); }; ${a[i]} })()`).catch((e) => "ERR " + e.message);
  if (r !== undefined) console.log(a[i + 1], JSON.stringify(r)); await new Promise((r) => setTimeout(r, 250));
  await page.screenshot({ path: path.join(NEXT, "shots", a[i + 1] + ".png") }); console.log(a[i + 1], JSON.stringify(await page.evaluate("world.state().stats && { draws: world.state().stats.draws, tris: world.state().stats.tris }")));
}
console.log([...new Set(page.errors)].join("\n").slice(0, 3000)); await b.done();
