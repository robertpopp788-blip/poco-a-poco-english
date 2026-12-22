/* A sheet of all lotería cards, for looking: node next/art3d/view/cards.mjs -> next/shots/cards.png */
import { mkdir, writeFile } from "node:fs/promises"; import path from "node:path";
import { NEXT } from "../../build.mjs"; import { browser } from "../../test/lib.mjs"; import { CARDS, picture } from "../../src/world/places/play/cards.js";
await mkdir(path.join(NEXT, "shots"), { recursive: true }); const b = await browser({ width: 1500, height: 1130, keep: true });
await b.page.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(9,1fr);gap:8px;padding:8px;font:700 15px sans-serif;text-align:center;background:#fffaf0">${CARDS.map((c) => `<div>${picture(c)}${c.es}</div>`).join("")}</body>`);
await b.page.screenshot({ path: path.join(NEXT, "shots", "cards.png") }); await b.done();
