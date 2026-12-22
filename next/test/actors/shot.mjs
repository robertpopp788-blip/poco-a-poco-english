/* node next/test/actors/shot.mjs out.png "ids=girl,boy&pose=walk&at=0.5&bar=0" [WxH] ...   (three at a time) saved in next/shots/
   node next/test/actors/shot.mjs serve   the gallery, for looking at */
import * as esbuild from "esbuild"; import { mkdir } from "node:fs/promises"; import path from "node:path";
import { NEXT, options } from "../../build.mjs"; import { serve } from "../../dev.mjs"; import { browser } from "../lib.mjs";
export const build = () => esbuild.build(options({ target: "es2022", entryPoints: { page: "test/actors/page.mjs" }, outdir: "test/.tmp/actors", splitting: true, minify: true, chunkNames: "c/[name]-[hash]", logLevel: "warning" }));
const a = process.argv[1]?.endsWith("shot.mjs") ? process.argv.slice(2) : []; if (a.length) await build();
if (!a.length) { /* used by portraits.mjs */ }
else if (a[0] === "serve") console.log("Everybody: " + (await serve(8133)).url + "test/actors/");
else {
  await mkdir(path.join(NEXT, "shots"), { recursive: true }); const b = await browser({ width: 1280, height: 800, keep: true });
  for (let i = 0; i < a.length; i += 3) {
    const [width, height] = (a[i + 2] || "1280x800").split("x").map(Number); await b.page.setViewport({ width, height, deviceScaleFactor: 1 });
    await b.page.goto(b.url + "test/actors/?" + a[i + 1]); await b.page.waitForFunction("window.ready", { timeout: 25000 }).catch((e) => console.log(e.message));
    await new Promise((r) => setTimeout(r, 400)); await b.page.screenshot({ path: path.join(NEXT, "shots", a[i]) }); console.log(a[i], b.page.errors.splice(0).join("\n").slice(0, 2000));
  }
  await b.done();
}
