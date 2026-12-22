/* node next/test/actors/portraits.mjs [ids...]   draws everybody's small portrait into next/art/people/<model>.webp, and a glad one of each companion, <model>-happy.webp */
import { mkdir, writeFile, readFile } from "node:fs/promises"; import path from "node:path";
import { NEXT } from "../../build.mjs"; import { browser } from "../lib.mjs"; import { build } from "./shot.mjs";
const cast = JSON.parse(await readFile(path.join(NEXT, "src/world/actors/cast.json"), "utf8")), ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(cast).filter((k) => !cast[k].wear), out = path.join(NEXT, "art/people");
await build(); await mkdir(out, { recursive: true }); const b = await browser({ keep: true }); let n = 0;
await b.page.goto(b.url + "test/actors/?ids=girl&at=0&bar=0"); await b.page.waitForFunction("window.ready");
for (const id of ids) for (const mood of cast[id].pet ? ["", "happy"] : [""]) { const d = Buffer.from((await b.page.evaluate((x, mood) => window.portrait(x, { mood }), id, mood)).split(",")[1], "base64"); await writeFile(path.join(out, id + (mood && "-" + mood) + ".webp"), d); n += d.length; }
console.log(ids.length, "portraits,", Math.round(n / 1024), "KB"); await b.done();
