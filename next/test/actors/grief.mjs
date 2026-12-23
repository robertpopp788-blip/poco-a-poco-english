/* node next/test/actors/grief.mjs   the pictures of the drawn goodbye: she, he and every companion with the head down and the eyes closed -> next/art/life/bye/<id>.webp */
import { mkdir, readFile, writeFile } from "node:fs/promises"; import path from "node:path";
import { NEXT } from "../../build.mjs"; import { browser } from "../lib.mjs"; import { build } from "./shot.mjs";
const HERE = /new Set\("([^"]+)"/.exec(await readFile(path.join(NEXT, "src/ui/companion.js"), "utf8"))[1].split(" "), out = path.join(NEXT, "art/life/bye"); await mkdir(out, { recursive: true });
await build(); const b = await browser({ keep: true }); let n = 0; await b.page.goto(b.url + "test/actors/?ids=girl&at=0&bar=0"); await b.page.waitForFunction("window.ready");
for (const id of ["girl", "boy", ...HERE]) { const d = Buffer.from((await b.page.evaluate((x) => window.portrait(x, { mood: "sad", grief: true }), id)).split(",")[1], "base64"); await writeFile(path.join(out, id + ".webp"), d); n += d.length; }
console.log(HERE.length + 2, "pictures,", Math.round(n / 1024), "KB", b.page.errors.slice(0, 2)); await b.done();
