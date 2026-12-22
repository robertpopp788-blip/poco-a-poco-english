// node next/test/places/size.mjs [ms to wait]    What the first island weighs in the real game: a new player on the English side
import { browser } from "../lib.mjs";
import { NEXT } from "../../build.mjs"; import path from "node:path";
import { gzipSync } from "node:zlib"; import { readFileSync, existsSync } from "node:fs";
const b = await browser({ width: 390, height: 844, slow: true, storage: { "pocoapoco.other": "1" } }), { page } = b; const got = new Map();
page.on("response", async (r) => { try { got.set(r.url().split("?")[0], (await r.buffer()).length); } catch {} });
await page.reload({ waitUntil: "load" }); await page.waitForSelector("#side-en", { visible: true }); await new Promise((r) => setTimeout(r, 1500)); const shell = new Set(got.keys());
const tap = async (s) => { await page.waitForSelector(s, { visible: true, timeout: 9000 }); await page.$eval(s, (x) => x.click()); };
await tap("#side-en"); await tap("#go-on"); await tap("#level-1");
await page.waitForFunction(() => app.world?.state().ready, { timeout: 60000 }); await new Promise((r) => setTimeout(r, +process.argv[2] || 9000));
const rows = []; for (const [u, n] of got) { const p = new URL(u).pathname; rows.push([p, n, shell.has(u)]); }
let raw = 0, zip = 0; const out = []; let isle = 0; for (const [p, n, first] of rows) { const f = path.join(NEXT, "..", decodeURIComponent(p)); let z = n; if (existsSync(f)) { try { z = gzipSync(readFileSync(f)).length; } catch {} } const model = /\.(glb|wasm)$/.test(p); raw += model ? n : z; zip += z; if (!first) isle += p.endsWith(".wasm") ? z : model ? n : z; out.push([model ? n : z, z, (first ? "  first screen " : "") + p]); }
out.sort((a, b) => b[0] - a[0]); for (const o of out.slice(0, 60)) console.log(o.map((x) => typeof x === "number" ? (x / 1024).toFixed(1).padStart(7) : x).join(" "));
console.log("the island and everything on it, without the first screen", (isle / 1024).toFixed(0), "KB (limit 900)"); console.log("models as they are", (raw / 1024).toFixed(0), "KB; all zipped", (zip / 1024).toFixed(0), "KB; files", out.length); await b.done(); process.exit(0);
