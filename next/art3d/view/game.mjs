/* The real game with a save, step by step in one window: node next/art3d/view/game.mjs "side=es&time=16:00" 390x844 "js" name ["js" name ...]
   js may be async; `app`, `world`, wait(ms), go("spot") and tap("css", n) are there. Pictures: next/shots/<name>.png.  NOBUILD=1, LEVEL=1..4, CALM=1 */
import { execFileSync } from "node:child_process"; import { mkdir } from "node:fs/promises"; import path from "node:path"; import { NEXT } from "../../build.mjs"; import { open, save } from "../../test/story/shot.mjs";
const [q, size, ...a] = process.argv.slice(2); if (!process.env.NOBUILD) execFileSync(process.execPath, [path.join(NEXT, "build.mjs")]); await mkdir(path.join(NEXT, "shots"), { recursive: true });
const b = await open(q, size, save((S) => { if (process.env.LEVEL) for (const P of Object.values(S.p || {})) P.level = +process.env.LEVEL; })), { page } = b, nap = (ms) => new Promise((r) => setTimeout(r, ms));
if (process.env.CALM) await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]); await nap(5500);
for (let i = 0; i < a.length; i += 2) {
  const r = await page.evaluate(`(async () => { const world = app.world, wait = (ms) => new Promise((r) => setTimeout(r, ms)), go = async (s) => { world.actor("player").place(s); world.engine.rig.snap(world.engine.player.walker); await wait(500); }, tap = (c, n = 0) => document.querySelectorAll(c)[n]?.click(); ${a[i]} })()`).catch((e) => "ERR " + e.message);
  if (r !== undefined) console.log(a[i + 1], JSON.stringify(r)); await nap(250); await page.screenshot({ path: path.join(NEXT, "shots", a[i + 1] + ".png") });
}
console.log([...new Set([...page.errors, ...page.outside])].filter((e) => !/favicon/.test(e)).join("\n").slice(0, 3000) || "no errors"); await b.done();
