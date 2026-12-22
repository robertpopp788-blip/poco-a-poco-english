// node next/art3d/actors/look.mjs out.png "ids=girl,boy&angles=0,40,180"   (a picture of models being built)
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module";
const MAIN = process.env.POCO_MAIN || "C:/Users/rober/.t3/projects/poco-a-poco";
const { default: puppeteer } = await import("file:///" + createRequire(MAIN + "/dev/x.js").resolve("puppeteer-core").replace(/\\/g, "/"));
const esbuild = createRequire(MAIN + "/world/src/x.js")("esbuild");
const root = process.cwd(), page_ = process.argv[4] || "next/art3d/actors/look";
const js = await esbuild.build({ entryPoints: [page_ + ".js"], bundle: true, format: "esm", write: false, nodePaths: [MAIN + "/world/src/node_modules"], loader: { ".json": "json" } });
const type = { ".html": "text/html", ".js": "text/javascript", ".wasm": "application/wasm", ".css": "text/css", ".json": "application/json" };
const srv = http.createServer((q, s) => {
  const u = decodeURIComponent(new URL(q.url, "http://x").pathname);
  if (u === "/__look.js") { s.setHeader("content-type", "text/javascript"); return s.end(js.outputFiles[0].text); }
  const f = path.join(root, u);
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.statusCode = 404; return s.end(); }
  s.setHeader("content-type", type[path.extname(f)] || "application/octet-stream"); fs.createReadStream(f).pipe(s);
}).listen(0);
await new Promise((ok) => srv.once("listening", ok));
const b = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--use-angle=d3d11", "--enable-gpu"] });
const p = await b.newPage(); await p.setViewport({ width: 1200, height: 800 });
p.on("pageerror", (e) => console.log("ERR", e.message)); p.on("console", (m) => m.type() === "error" && console.log(m.text()));
await p.goto(`http://localhost:${srv.address().port}/${page_}.html?${process.argv[3] || ""}`);
await p.waitForFunction(() => document.title === "done", { timeout: 60000 });
const c = await p.$("canvas"); await c.screenshot({ path: process.argv[2] });
await b.close(); srv.close();
