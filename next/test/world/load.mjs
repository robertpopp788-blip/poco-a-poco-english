/* node next/test/world/load.mjs [place]   How long until a place is on the screen: a phone (390x844) with a 4x slower processor on 1.6 Mbps, first cold, then warm.
   Also walks about and reports the slowest frames. */
import http from "node:http"; import { browser } from "../lib.mjs"; import { build } from "./serve.mjs";
await build(); const place = process.argv[2] || "test", b = await browser({ width: 390, height: 844, keep: true, throttle: 4 }), { page } = b, c = await page.createCDPSession();
// The dev server says "never keep this"; a real host doesn't. A little go-between lets the browser keep files, for the warm run.
const inner = new URL(b.url), kept = http.createServer((q, r) => { http.get({ host: inner.hostname, port: inner.port, path: q.url, headers: q.headers }, (x) => { r.writeHead(x.statusCode, { ...x.headers, "cache-control": "max-age=600" }); x.pipe(r); }).on("error", () => r.destroy()); });
await new Promise((ok) => kept.listen(0, "127.0.0.1", ok)); const base = `http://127.0.0.1:${kept.address().port}/next/`;
let bytes = 0; await c.send("Network.enable"); c.on("Network.loadingFinished", (e) => { bytes += e.encodedDataLength; });
await c.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 90000 });
page.removeAllListeners("request"); await page.setRequestInterception(false); await page.setCacheEnabled(true); // it would switch the cache off
for (const run of ["cold", "warm"]) {
  bytes = 0; const t = Date.now(); await page.goto(base + "test/world/?place=" + place, { waitUntil: "domcontentloaded" });
  const cover = await page.waitForFunction(() => document.querySelector(".w-cover") && performance.now(), { timeout: 60000 }).then((h) => h.jsonValue());
  await page.waitForFunction("window.ready", { timeout: 90000 }); const up = Date.now() - t; const size = bytes;
  const long = await page.evaluate(() => performance.getEntriesByType("resource").map((r) => [r.name.split("/").pop(), Math.round(r.startTime), Math.round(r.responseEnd), Math.round(r.encodedBodySize / 1024) + " KB"].join(" ")));
  console.log(`${place} ${run}: picture ${Math.round(cover)} ms, 3D ${up} ms, ${Math.round(size / 1024)} KB`); if (process.argv.includes("-v")) console.log(long.join("\n"));
}
const frames = await page.evaluate(async () => {
  const e = world.engine, out = []; let last = performance.now(); const p = e.player.at; world.walkTo([p[0], p[1] - 9], { run: true });
  await new Promise((done) => { const f = (t) => { out.push(t - last); last = t; out.length < 180 ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f); }); out.shift(); out.sort((a, b) => b - a);
  return { worst: out.slice(0, 5).map(Math.round), median: +out[out.length >> 1].toFixed(1), ratio: e.quality.ratio };
});
console.log("walking, 4x slower processor:", JSON.stringify(frames)); await b.done(); kept.closeAllConnections(); kept.close();
