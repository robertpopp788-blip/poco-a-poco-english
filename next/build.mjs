/* The build. `node next/build.mjs` (or bash next/build.sh js). dev.mjs and the tests use options() from here.

   What it does beyond plain esbuild:
   - Old files from the repo root (words.js, farm-state.js, world/catalog.js ...) are plain scripts that set window.SOMETHING.
     Import them for their effect:  import "../../../words.js";
     They run once, in order, wrapped so they can't see `module` or `require`, and go through the guarded storage and network below.
     import core from "../../../memory.js?core"  gives the file's module.exports instead (its pure logic, without the old page code).
   - Every `localStorage` in the bundle is the one in core/guard.js, which puts the preview's
     prefix on pocoapoco.* keys. fetch and WebSocket go through the same file, which lets nothing be written to the cloud in the preview.
   - import "./thing.css" in a lazily loaded module adds that style when the module runs. ui/main.css is a real file (dist/main.css).
     In any css, url(~/fonts/x.woff2) means next/fonts/x.woff2 and url(~~/art/x.png) means the repo's art/x.png. */
import * as esbuild from "esbuild";
import { readFile, writeFile, rm, readdir } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const NEXT = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.dirname(NEXT), SRC = path.join(NEXT, "src");
const under = (dir, f) => { const r = path.relative(dir, f); return !!r && !r.startsWith("..") && !path.isAbsolute(r); };
const isOld = (f) => /\.js$/.test(f) && under(ROOT, f) && !under(NEXT, f) && !f.includes("node_modules");

/* live: as the finished game, standing at the root of the site instead of in /next/ (switch.mjs) */
const poco = (live) => ({
  name: "poco",
  setup(b) {
    if (live) b.onLoad({ filter: /[\\/]core[\\/]mode\.js$/ }, () => ({ contents: `export const PREVIEW = false; export const VERSION = ${JSON.stringify(live)};`, loader: "js" }));
    b.onResolve({ filter: /^three$/ }, (a) => (a.kind === "dynamic-import" && under(SRC, a.importer) ? { path: path.join(SRC, "world/three.js") } : null)); // only what is used, see there
    b.onResolve({ filter: /\?core$/ }, (a) => ({ path: path.resolve(a.resolveDir, a.path.slice(0, -5)), namespace: "core" }));
    b.onLoad({ filter: /.*/, namespace: "core" }, async (a) => {
      // life/*.js ask for their helper file with require("./util.js"): they get its exports the same way
      const text = await readFile(a.path, "utf8"), needs = /[\\/]life[\\/]/.test(a.path) ? [...new Set([...text.matchAll(/require\("(\.[^"]+)"\)/g)].map((m) => m[1]))] : [];
      const page = a.path === path.join(ROOT, "util.js") ? "" : "window, "; // util.js reads who the player is from the storage, and is the global POCO_UTIL of every old file: it sees the page
      return {
        contents: `${needs.map((n, i) => `import r${i} from ${JSON.stringify(n + "?core")};\n`).join("")}const module = { exports: {} };\n(function (${page}document, exports, require) {\n${text}\n}).call(undefined, ${page && "undefined, "}undefined, module.exports, ${needs.length ? `(p) => ({ ${needs.map((n, i) => `${JSON.stringify(n)}: r${i}`).join(", ")} })[p]` : "undefined"});\nexport default module.exports;`,
        loader: "js", resolveDir: path.dirname(a.path), watchFiles: [a.path]
      };
    });
    b.onLoad({ filter: /\.js$/ }, async (a) => {
      if (!isOld(a.path)) return null;
      return { contents: `(function (module, require, exports) {\n${await readFile(a.path, "utf8")}\n}).call(globalThis);\nexport {};`, loader: "js" };
    });
    b.onLoad({ filter: /\.css$/ }, async (a) => {
      const entry = /[\\/]ui[\\/](main|tokens)\.css$/.test(a.path), css = await readFile(a.path, "utf8");
      const url = (up) => css.replace(/url\((["']?)~~\//g, `url($1${up}${live ? "" : "../"}`).replace(/url\((["']?)~\//g, `url($1${up}`);
      if (entry) return { contents: url("../"), loader: "css" };
      const { code } = await esbuild.transform(url("./"), { loader: "css", minify: true, target: "es2020" });
      return { contents: `import { addCss } from ${JSON.stringify(path.join(SRC, "core/css.js").replace(/\\/g, "/"))};\naddCss(${JSON.stringify(code)});`, loader: "js", resolveDir: SRC, watchFiles: [a.path] };
    });
  }
});

export const options = ({ live, ...extra } = {}) => ({
  absWorkingDir: NEXT, bundle: true, format: "esm", target: "es2020", charset: "utf8", legalComments: "none",
  define: Object.fromEntries(["localStorage", "window.localStorage", "globalThis.localStorage", "self.localStorage"].map((k) => [k, "__pocoStorage"])
    .concat(["fetch", "window.fetch", "globalThis.fetch", "self.fetch"].map((k) => [k, "__pocoFetch"]))
    .concat(["WebSocket", "window.WebSocket", "globalThis.WebSocket"].map((k) => [k, "__pocoSocket"]))),
  inject: [path.join(SRC, "core/guard.js")],
  external: ["*.woff2", "*.png", "*.jpg", "*.webp", "*.svg", "*.avif"],
  plugins: [poco(live)], ...extra
});
export const site = (extra = {}) => options({
  entryPoints: { main: "src/main.js", "main-css": "src/ui/main.css" }, outdir: "dist", splitting: true, minify: true, metafile: true, sourcemap: false,
  chunkNames: "c/[name]-[hash]", assetNames: "a/[name]-[hash]", ...extra
});

/* What the first screen needs: main.js with everything it imports up front, the css and the two fonts. Written into sw.js (from core/sw.src.js) with a
   version made from the contents, so a new build is a new cache. */
export async function finish(meta, to = NEXT) { // to: where index.html, sw.js and dist/ stand
  const outs = Object.fromEntries(Object.entries(meta.outputs).map(([f, o]) => [f.replace(/^.*?(?=dist\/)/, ""), { ...o, imports: o.imports.map((i) => ({ ...i, path: i.path.replace(/^.*?(?=dist\/)/, "") })) }])), first = new Set();
  const add = (f) => { if (first.has(f) || !outs[f]) return; first.add(f); outs[f].imports.forEach((i) => i.kind === "import-statement" && add(i.path)); };
  add("dist/main.js"); add("dist/main-css.css");
  add(Object.keys(outs).find((f) => outs[f].entryPoint === "src/screens/home.js")); // nearly every start is Today: asked for with the rest it saves two trips
  const all = Object.keys(outs).filter((f) => !f.endsWith(".map"));
  // Drop chunks an older build left behind
  for (const d of ["c", "a"]) for (const f of await readdir(path.join(to, "dist", d)).catch(() => [])) if (!outs[`dist/${d}/${f}`]) await rm(path.join(to, "dist", d, f));
  // A chunk with nothing in it (a module that only imports others) comes out empty, and some hosts and workers take an empty file for a fault
  for (const f of all) if (/\.js$/.test(f) && !(await readFile(path.join(to, f))).length) await writeFile(path.join(to, f), "export{};\n");
  const { createHash } = await import("node:crypto"), h = createHash("sha256");
  let size = 0;
  const page = path.join(to, "index.html"), was = await readFile(page, "utf8");
  const html = was.replace(/(written by build\.mjs -->)[^]*?(<!-- \/code -->)/, (_, a, b) => a + [...first].filter((f) => f.startsWith("dist/c/")).sort().map((f) => `\n  <link rel="modulepreload" href="${f}">`).join("") + b);
  if (html !== was) await writeFile(page, html);
  h.update(html);
  for (const f of all.sort()) { const buf = await readFile(path.join(to, f)); h.update(f).update(buf); if (first.has(f)) size += gzipSync(buf).length; }
  // The two fonts are part of the first picture
  const fonts = (await readdir(path.join(NEXT, "fonts"))).filter((f) => f.endsWith(".woff2")).map((f) => "fonts/" + f);
  for (const f of fonts) size += (await readFile(path.join(NEXT, f))).length;
  // Models, fonts and art keep their names, so the worker knows a new one by its hash
  const assets = {}, sw = await readFile(path.join(SRC, "core/sw.src.js"), "utf8");
  for (const d of ["models", "draco", "fonts", "art"]) for (const f of (await readdir(path.join(NEXT, d), { recursive: true }).catch(() => [])).map((f) => d + "/" + f.replace(/\\/g, "/")).filter((f) => /\.\w+$/.test(f)).sort())
    assets[f] = createHash("sha256").update(await readFile(path.join(NEXT, f))).digest("hex").slice(0, 8);
  // So do the old drawings, voices and models at the root (in the release they stand beside the page). Their marks are a file of their own, which only the worker reads
  const media = {}, home = to === NEXT ? ROOT : to, PHOTO = /\.(png|jpe?g|webp|mp3|wasm|glb)$/;
  for (const d of ["art", "flags", "pics", "voice", "world"]) for (const f of (await readdir(path.join(home, d), { recursive: true }).catch(() => [])).map((f) => d + "/" + f.replace(/\\/g, "/")).filter((f) => PHOTO.test(f) && !(home === to && assets[f])).sort())
    media[f] = createHash("sha256").update(await readFile(path.join(home, f))).digest("hex").slice(0, 6);
  await writeFile(path.join(to, "dist/media.json"), JSON.stringify(media));
  const hollow = []; for (const f of [...all.map((f) => path.join(to, f)), ...Object.keys(assets).map((f) => path.join(NEXT, f))]) if (!(await readFile(f)).length) hollow.push(f);
  if (hollow.length) throw new Error("empty files in the build: " + hollow.join(", "));
  const version = h.update(JSON.stringify(assets)).update(JSON.stringify(media)).update(sw).digest("hex").slice(0, 10);
  await writeFile(path.join(to, "sw.js"), sw.replace("__FILES__", () => JSON.stringify({ version, first: [...first].sort().concat(fonts), later: all.filter((f) => !first.has(f)), assets })));
  return { version, first: size + gzipSync(html).length, files: all.length };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const r = await esbuild.build(site());
  const { version, first, files } = await finish(r.metafile);
  const big = Object.entries(r.metafile.outputs).sort((a, b) => b[1].bytes - a[1].bytes).slice(0, 6).map(([f, o]) => `${f} ${Math.round(o.bytes / 1024)}K`).join(", ");
  console.log(`BUILT ${files} files, version ${version}. First screen: ${Math.round(first / 1024)} KB gzipped (limit 300). Biggest: ${big}`);
  if (first > 300 * 1024) console.warn("WARNING: the first screen is over its 300 KB budget");
}
