/* Dev server:  node next/dev.mjs [port]   (8100 by default; the next free port if it's taken; it prints the address)
   Serves the whole repo, rebuilds next/dist when a file in next/src changes, and never caches. Reload the page yourself.
   --slow  about 1.6 Mbps with 150 ms latency (for the loading targets)      --nobuild  only serve */
import { createServer } from "node:http";
import { stat, readFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import path from "node:path";
import { NEXT, site, finish } from "./build.mjs";

const ROOT = path.dirname(NEXT), args = process.argv.slice(2), slow = args.includes("--slow");
const TYPE = { html: "text/html; charset=utf-8", js: "text/javascript; charset=utf-8", mjs: "text/javascript; charset=utf-8", css: "text/css; charset=utf-8", json: "application/json", png: "image/png", jpg: "image/jpeg", webp: "image/webp", svg: "image/svg+xml", woff2: "font/woff2", glb: "model/gltf-binary", wasm: "application/wasm", mp3: "audio/mpeg" };
const ZIP = /^(html|js|mjs|css|json|svg|wasm)$/;

/* plain: like a simple host, nothing is zipped, so an empty file says content-length: 0 (GitHub Pages does too).
   The answer's `site` is the folder that is served and may be changed while it runs (a release), `files` are single files in place of what is there. */
export function serve(port = 8100, { slow = false, plain = false } = {}) {
  const on = { site: ROOT, files: {} }, server = createServer(async (req, res) => {
    try {
      const ROOT = on.site, own = on.files[new URL(req.url, "http://x").pathname];
      let f = path.join(ROOT, decodeURIComponent(new URL(req.url, "http://x").pathname));
      if (path.relative(ROOT, f).startsWith("..") || /[\\/]\.(private|git)([\\/]|$)/.test(f)) { res.writeHead(403).end(); return; }
      const st = await stat(f).catch(() => null);
      if (st && st.isDirectory()) { if (!req.url.split("?")[0].endsWith("/")) { res.writeHead(301, { location: req.url + "/" }).end(); return; } f = path.join(f, "index.html"); }
      let body = own != null ? Buffer.from(own) : await readFile(f); const ext = path.extname(f).slice(1), h = { "content-type": TYPE[ext] || "application/octet-stream", "cache-control": "no-store" };
      if (!plain && ZIP.test(ext) && /gzip/.test(req.headers["accept-encoding"] || "")) { body = gzipSync(body); h["content-encoding"] = "gzip"; }
      if (slow) await new Promise((r) => setTimeout(r, 150));
      res.writeHead(200, { ...h, "content-length": body.length });
      if (!slow || req.method === "HEAD") return void res.end(body);
      for (let i = 0; i < body.length; i += 10000) { res.write(body.subarray(i, i + 10000)); await new Promise((r) => setTimeout(r, 50)); }
      res.end();
    } catch (e) { res.writeHead(404).end("Not found"); }
  });
  return new Promise((ok, no) => {
    server.on("error", (e) => { if (e.code === "EADDRINUSE") server.listen(++port, "127.0.0.1"); else no(e); });
    server.listen(port, "127.0.0.1", () => ok(Object.assign(on, { port, url: `http://127.0.0.1:${port}/next/`, close: () => new Promise((r) => { server.closeAllConnections?.(); server.close(r); }) })));
  });
}

if (path.resolve(process.argv[1] || "") === path.join(NEXT, "dev.mjs")) {
  if (!args.includes("--nobuild")) {
    const esbuild = await import("esbuild");
    const note = { name: "note", setup(b) { b.onEnd(async (r) => { if (!r.errors.length) { const x = await finish(r.metafile); console.log(`${new Date().toTimeString().slice(0, 8)} built, first screen ${Math.round(x.first / 1024)} KB`); } }); } };
    const o = site({ minify: slow, sourcemap: slow ? false : "linked", logLevel: "info" });
    const ctx = await esbuild.context({ ...o, plugins: [...o.plugins, note] });
    await ctx.watch();
  }
  const s = await serve(+args.find((a) => /^\d+$/.test(a)) || 8100, { slow });
  console.log("Poco a Poco preview: " + s.url);
}
