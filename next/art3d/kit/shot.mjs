// Look at models:  node next/art3d/kit/shot.mjs out.png "glb=next/models/en.glb&x=0&z=5&dist=17&pitch=35" [1280x800] [more.png "query" size ...]
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../.."), MAIN = process.env.POCO_MAIN || "C:/Users/rober/.t3/projects/poco-a-poco";
const puppeteer = createRequire(MAIN + "/dev/")("puppeteer-core"), THREE = MAIN + "/world/src/node_modules/three";
const type = { ".html": "text/html", ".js": "text/javascript", ".wasm": "application/wasm" };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split("?")[0]), f = u.startsWith("/three/") ? THREE + u.slice(6) : path.join(ROOT, u);
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { "Content-Type": type[path.extname(f)] || "application/octet-stream" }); r.end(e ? "" : d); }); }).listen(0);
const b = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: "new", args: ["--use-angle=d3d11", "--ignore-gpu-blocklist"] });
try {
  const a = process.argv.slice(2), p = await b.newPage(); p.on("pageerror", (e) => console.log("ERR", e.message)); p.on("console", (m) => m.type() === "error" && console.log("ERR", m.text()));
  for (let i = 0; i < a.length;) {
    const out = a[i++], q = a[i++], size = /^\d+x\d+$/.test(a[i] || "") ? a[i++] : "1280x800", [width, height] = size.split("x").map(Number);
    await p.setViewport({ width, height }); await p.goto(`http://localhost:${srv.address().port}/next/art3d/kit/view.html?${q}`);
    await p.waitForFunction("window.DONE", { timeout: 60000 }); console.log(path.basename(out), JSON.stringify(await p.evaluate("DONE"))); await p.screenshot(/jpg$/.test(out) ? { path: out, type: "jpeg", quality: 86 } : { path: out });
  }
} finally { await b.close(); srv.close(); }
