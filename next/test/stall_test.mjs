/* node next/test/stall_test.mjs    Files of the island that never come, come late or break off: it opens all the same, or says so and offers a way on. Takes two minutes, most of it waiting. */
import { browser, check, finish } from "./lib.mjs"; import { save } from "./story/shot.mjs"; import { mkdir } from "node:fs/promises";
await mkdir(new URL("../shots/", import.meta.url), { recursive: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
/* bad(url, n) -> "hang" | "fail" | undefined   n: how often this file was asked for */
async function open(bad, wh = [390, 844]) {
  const b = await browser({ width: wh[0], height: wh[1], keep: true, storage: { "pocoapoco.next.v1": save(), "pocoapoco.next.side": "en", "pocoapoco.next.me": "girl", "pocoapoco.next.copied": "1" } }), { page } = b, times = new Map();
  page.removeAllListeners("request"); page.on("request", (r) => { const u = r.url(); if (!/^(data|blob):/.test(u) && !u.startsWith("http://127.0.0.1:")) return r.abort(); const k = u.split("/").pop(), n = (times.get(k) || 0) + 1; times.set(k, n); const what = b.bad?.(k, n); if (what === "fail") r.abort("connectionreset"); else if (what !== "hang") r.continue(); });
  b.bad = bad; b.times = times; b.t0 = Date.now(); await page.goto(b.url + "?time=11:00", { waitUntil: "domcontentloaded" }); await page.waitForFunction(() => window.app?.S && document.body.classList.contains("ready"), { timeout: 20000 });
  b.live = (s) => page.waitForFunction(() => app.world.engine?.live, { timeout: s * 1000 }).then(() => Math.round((Date.now() - b.t0) / 1000), () => false);
  b.stuck = (s) => page.waitForFunction(() => document.querySelector(".w-stuck"), { timeout: s * 1000 }).then(() => Math.round((Date.now() - b.t0) / 1000), () => false);
  return b;
}
{ // the island's model: the first line goes dead, the second breaks off
  const b = await open((k, n) => (k === "en.glb" && n < 3 ? (n === 1 ? "hang" : "fail") : undefined)); const s = await b.live(25);
  check("a dead line and a broken one are asked again, by themselves", s && b.times.get("en.glb") === 3, { s, n: b.times.get("en.glb") }); check("and nothing is said about it", !(await b.page.$(".w-stuck"))); console.log("   there after", s, "s"); await b.done();
}
{ // the unpacker's program never comes at first
  const b = await open((k, n) => (k === "draco_decoder.wasm" && n === 1 ? "hang" : undefined)); const s = await b.live(25); check("an unpacker that doesn't come is asked for again", !!s, s); console.log("   there after", s, "s"); await b.done();
}
for (const wh of [[390, 844], [1280, 800]]) { // the engine's own code never comes
  const b = await open((k) => (/^engine-/.test(k) ? "hang" : undefined), wh), { page } = b; await page.evaluate(() => app.go("home", { walk: true })); const s = await b.stuck(45); check("code that never comes: the picture says so within half a minute", s && s < 40, s); console.log("   said after", s, "s");
  await wait(600); await page.screenshot({ path: new URL(`../shots/stuck-${wh[0]}.png`, import.meta.url).pathname.slice(1) });
  const r = await page.evaluate(() => { const b = document.querySelector(".w-stuck button"), r = b.getBoundingClientRect(), top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return { text: document.querySelector(".w-stuck").innerText, h: r.height, px: parseFloat(getComputedStyle(document.querySelector(".w-stuck p")).fontSize), free: b.contains(top), inside: r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight }; });
  check("with a button to try again, free to press", /Try again/.test(r.text) && r.h >= 44 && r.px >= 15 && r.free && r.inside, r);
  await page.evaluate(() => app.go("learn")); await wait(500); check("the rest of the game goes on", await page.evaluate(() => app.current().name === "learn")); await page.evaluate(() => app.go("home", { walk: true })); check("back on the island it is said again soon", (await b.stuck(8)) !== false);
  b.bad = null; b.t0 = Date.now(); await page.click(".w-stuck button"); await wait(500); check("trying again brings the island", !!(await b.live(20))); await b.done();
}
{ // no line at all for the next island
  const b = await open(); await b.live(20); await wait(1500); b.bad = (k) => (/^geo(-more)?\.glb/.test(k) ? "fail" : undefined); b.t0 = Date.now(); await b.page.evaluate(() => { app.world.open("geo").catch(() => {}); }); const s = await b.stuck(20); check("another island without a line: said within seconds", s !== false && s < 10, s);
  b.bad = null; await b.page.evaluate(() => document.querySelector(".w-stuck button").click()); check("and it opens when the line is back, without loading the page again", !!(await b.page.waitForFunction(() => app.world.engine?.live && app.world.place === "geo" && !document.querySelector(".w-stuck"), { timeout: 15000 }).then(() => 1, () => 0))); await b.done();
}
finish();
