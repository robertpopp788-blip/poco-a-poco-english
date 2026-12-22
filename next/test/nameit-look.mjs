/* Looks at every thing Name it knows on a place, one picture each, for judging by eye:  node test/nameit-look.mjs en 700x700 shots/nm */
import { mkdir } from "node:fs/promises";
import { browser } from "./lib.mjs";
import { homeSave } from "./places/save.mjs";
const [place = "en", size = "560x620", dir = "shots/nm"] = process.argv.slice(2), [width, height] = size.split("x").map(Number), T = new Date().toISOString().slice(0, 10);
await mkdir(dir, { recursive: true }); const nap = (ms) => new Promise((r) => setTimeout(r, ms));
const side = ["en", "geo", "es"].includes(place) ? place : "en", S = homeSave(T, { size: 4, farms: 10, things: "all", crew: 1 });
const { page, done } = await browser({ width, height, storage: { "pocoapoco.v1": S, "pocoapoco.side": side } });
await page.waitForFunction(() => globalThis.app?.world?.state().ready, { timeout: 60000 }); if (place !== side) { await page.evaluate((p) => app.go("home", { place: p }), place); await nap(9000); }
await page.evaluate(() => app.world.time("12:00")); await nap(1500); await page.evaluate(() => app.go("nameit")); await nap(3000);
const list = await page.evaluate(() => { const s = window.__nm(), by = {}; for (const x of s) (by[x.key] ||= []).push(x.name); return by; }); console.log(list);
let i = 0; for (const k of Object.keys(list)) { await page.evaluate((k) => window.__nm(k), k); await nap(1500); await page.screenshot({ path: `${dir}/${place}-${String(i++).padStart(2, "0")}-${k}.png` }); }
console.log(page.errors.slice(0, 5)); await done();
