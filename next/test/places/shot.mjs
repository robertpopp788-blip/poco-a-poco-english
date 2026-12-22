/* node next/test/places/shot.mjs out.png "place=home&size=4&farms=10&things=all&time=12:00" [WxH] [js to run first]   saved in next/shots/ */
import * as esbuild from "esbuild"; import { mkdir } from "node:fs/promises"; import path from "node:path"; import { pathToFileURL } from "node:url";
import { NEXT, options } from "../../build.mjs"; import { browser } from "../lib.mjs";
export const build = () => esbuild.build(options({ target: "es2022", entryPoints: { page: "test/places/page.mjs", "../../../dist/main-css": "src/ui/main.css" }, outdir: "test/.tmp/places", splitting: true, minify: false, chunkNames: "c/[name]-[hash]", logLevel: "warning" }));
export async function shots(list) {
  await build(); await mkdir(path.join(NEXT, "shots"), { recursive: true }); let b, size; const out = [];
  for (const [name, q, wh = "390x844", js] of list) {
    const [width, height] = wh.split("x").map(Number); if (size !== wh) { await b?.done(); b = await browser({ width, height, keep: true }); size = wh; }
    await b.page.goto(b.url + "test/places/?" + q, { waitUntil: "load" }); await b.page.waitForFunction("window.ready", { timeout: 60000 }).catch((e) => console.log(e.message));
    await new Promise((r) => setTimeout(r, 1200)); let r; if (js) { r = await b.page.evaluate(js); await new Promise((r) => setTimeout(r, 700)); }
    await b.page.screenshot({ path: path.join(NEXT, "shots", name), ...(name.endsWith(".jpg") ? { type: "jpeg", quality: 82 } : {}) });
    const s = await b.page.evaluate(() => ({ ms: Math.round(window.ready || 0), ...window.world.state().stats })); out.push({ name, s, r }); console.log(name, JSON.stringify(s), r === undefined ? "" : JSON.stringify(r), b.page.errors.splice(0).filter((e) => !/favicon/.test(e)).join("\n").slice(0, 2500));
  }
  await b?.done(); return out;
}
if (import.meta.url === pathToFileURL(process.argv[1] || "").href) { const a = process.argv.slice(2), l = []; for (let i = 0; i < a.length; i += 4) l.push(a.slice(i, i + 4)); await shots(l); }
