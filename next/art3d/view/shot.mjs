// node next/art3d/view/shot.mjs out-name "query" [WxH] ...   (several name/query pairs, one browser)
import { createServer } from "node:http"; import { readFile, mkdir } from "node:fs/promises"; import { createRequire } from "node:module"; import path from "node:path"; import { fileURLToPath } from "node:url";
const NM = process.env.POCO_NM || "C:/Users/rober/.t3/projects/poco-a-poco", require = createRequire(NM + "/dev/node_modules/x.js"), puppeteer = require("puppeteer-core");
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../.."), OUT = process.env.OUT || path.join(ROOT, "next/art3d/view/out"); await mkdir(OUT, { recursive: true });
const mime = { ".js": "text/javascript", ".html": "text/html", ".json": "application/json", ".glb": "model/gltf-binary", ".wasm": "application/wasm", ".png": "image/png" };
const srv = createServer(async (q, s) => { let u = decodeURIComponent(q.url.split("?")[0]); const f = u.startsWith("/three/") ? NM + "/world/src/node_modules" + u : path.join(ROOT, u.endsWith("/") ? u + "index.html" : u); try { const d = await readFile(f); s.writeHead(200, { "Content-Type": mime[path.extname(f)] || "application/octet-stream", "Cache-Control": "no-store" }); s.end(d); } catch { s.writeHead(404).end(); } }).listen(0, "127.0.0.1");
await new Promise((r) => srv.on("listening", r));
const b = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: "new" });
try { const a = process.argv.slice(2);
  for (let i = 0; i < a.length; i += 3) { const [name, query, size] = [a[i], a[i + 1], a[i + 2] || "1280x800"], [w, h] = size.split("x").map(Number), p = await b.newPage();
    p.on("pageerror", (e) => console.log("ERR", e.message)); p.on("console", (m) => m.type() === "error" && console.log("console", m.text()));
    await p.setViewport({ width: w, height: h, deviceScaleFactor: +(process.env.DPR || 1) });
    await p.goto(`http://127.0.0.1:${srv.address().port}/next/art3d/view/?${query}`); await p.waitForFunction("window.__ready", { timeout: 60000 }).catch(() => console.log("no ready", name));
    await p.screenshot({ path: `${OUT}/${name}.png` }); console.log(name, JSON.stringify(await p.evaluate("window.__stats"))); await p.close(); }
} finally { await b.close(); srv.close(); }
