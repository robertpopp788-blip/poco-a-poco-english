/* node next/test/world/serve.mjs [port]   builds the world test page and serves it: http://127.0.0.1:8123/next/test/world/ */
import * as esbuild from "esbuild";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { NEXT, options } from "../../build.mjs";
import { serve } from "../../dev.mjs";
const make = (extra) => options({ target: "es2022", entryPoints: { page: "test/world/page.mjs", "../../../dist/main-css": "src/ui/main.css" }, outdir: "test/.tmp/world", splitting: true, minify: true, metafile: true, chunkNames: "c/[name]-[hash]", logLevel: "warning", ...extra });
export const build = () => esbuild.build(make());
if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const c = await esbuild.context(make({ sourcemap: "linked", minify: false, logLevel: "info" })); await c.watch();
  console.log("World test page: " + (await serve(+process.argv[2] || 8123)).url + "test/world/");
}
