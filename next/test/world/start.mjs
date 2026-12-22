/* node next/test/world/start.mjs es [en geo] [times=2] [-p]   The whole game, not only the world: how long until the island stands there, from opening the page.
   A phone (390x844) with a 4x slower processor on 1.6 Mbps: cold, then warm (the browser kept the files). -p: with a list of what took the time. */
import http from "node:http"; import { browser } from "../lib.mjs"; import { execFileSync } from "node:child_process"; import path from "node:path"; import { NEXT } from "../../build.mjs"; import { save } from "../story/shot.mjs";
if (!process.env.NOBUILD) execFileSync(process.execPath, [path.join(NEXT, "build.mjs")]);
const args = process.argv.slice(2), sides = args.filter((a) => /^[a-z]+$/.test(a)), times = +(args.find((a) => /^\d+$/.test(a)) || 2);
for (const side of sides) for (let n = 0; n < times; n++) {
  const b = await browser({ keep: true, throttle: 4, storage: { "pocoapoco.next.v1": save(), "pocoapoco.next.side": side, "pocoapoco.next.me": "girl", "pocoapoco.next.copied": "1" } }), { page } = b, c = await page.createCDPSession();
  const inner = new URL(b.url), kept = http.createServer((q, r) => { http.get({ host: inner.hostname, port: inner.port, path: q.url, headers: q.headers }, (x) => { r.writeHead(x.statusCode, { ...x.headers, "cache-control": "max-age=600" }); x.pipe(r); }).on("error", () => r.destroy()); });
  await new Promise((ok) => kept.listen(0, "127.0.0.1", ok)); let bytes = 0; await c.send("Network.enable"); c.on("Network.loadingFinished", (e) => { bytes += e.encodedDataLength; });
  await c.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 90000 });
  page.removeAllListeners("request"); await page.setRequestInterception(false); await page.setCacheEnabled(true);
  await page.evaluateOnNewDocument(() => { const t = setInterval(() => { const E = window.app?.world?.engine; if (E?.live) { clearInterval(t); window.LIVE = Math.round(performance.now()); } }, 10); performance.setResourceTimingBufferSize(900); new PerformanceObserver((l) => { for (const e of l.getEntries()) (window.LONG ||= []).push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ entryTypes: ["longtask"] }); });
  const out = [];
  for (const run of ["cold", "warm"]) {
    bytes = 0; await page.goto(`http://127.0.0.1:${kept.address().port}/next/?time=11:00`, { waitUntil: "domcontentloaded" }); await page.waitForFunction("window.LIVE", { timeout: 90000 }); const size = bytes;
    out.push(`${run} ${await page.evaluate("LIVE")} ms, ${Math.round(size / 1024)} KB`);
    if (args.includes("-p")) console.log(run, await page.evaluate(() => JSON.stringify({ marks: performance.getEntriesByType("mark").filter((m) => m.name.startsWith("world ")).map((m) => m.name.slice(6) + " " + Math.round(m.startTime)), long: LONG.filter((x) => x[1] > 60), files: performance.getEntriesByType("resource").filter((r) => r.startTime < LIVE).map((r) => [r.name.split("/").pop(), Math.round(r.startTime), Math.round(r.responseEnd), Math.round(r.encodedBodySize / 1024)].join(" ")) })));
    await new Promise((r) => setTimeout(r, 4000));
  }
  console.log(side, out.join("   "), b.page.errors.join("\n").slice(0, 400)); await b.done(); kept.closeAllConnections(); kept.close();
}
