/* node next/test/cold.mjs <times> <slower CPU> next v90 next:es v90:geo ...    Not a test: how long a cold start takes, for the remake and for v90 the same way. One line of 1.6 Mbps
   and 150 ms for everything together (Chrome's own limit; load_test gives every file its own), no worker, an old save. first = something to use, island = it can be walked on. */
import { browser } from "./lib.mjs"; import { oldSave } from "./old-save.mjs"; const T = new Date().toISOString().slice(0, 10), sleep = (n) => new Promise((r) => setTimeout(r, n));
async function run(what, cpu, side = "en") {
  const S = oldSave(T); S.settings.island = S.settings.islandEs = S.settings.islandGeo = true; const b = await browser({ keep: true, storage: { "pocoapoco.v1": S, "pocoapoco.side": side } }), { page } = b;
  await page.evaluateOnNewDocument(() => { if (navigator.serviceWorker) navigator.serviceWorker.register = () => new Promise(() => {});
    const t = window.__t = {}; const look = () => { const now = performance.now(); if (!t.first && (document.body?.classList.contains("ready") || document.querySelector(".isl-load"))) t.first = now; if (document.querySelector(".isl-load")) t.load = 1; if (!t.live && (window.app?.world?.engine?.live || (t.load && !document.querySelector(".isl-load") && document.querySelector("#isl canvas")))) t.live = now; if (!t.live) setTimeout(look, 50); }; look(); });
  const cdp = await page.createCDPSession(); await cdp.send("Network.enable"); await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 }); if (cpu > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });
  let bytes = 0, live = false; const by = {}; const names = new Map(); cdp.on("Network.responseReceived", (e) => names.set(e.requestId, e.response.url)); cdp.on("Network.loadingFinished", (e) => { if (!live) { bytes += e.encodedDataLength; const k = new URL(names.get(e.requestId) || "http://x/?").pathname.split("/").slice(-2).join("/"); by[k] = (by[k] || 0) + e.encodedDataLength; } });
  page.goto(what === "v90" ? new URL("../", b.url).href : b.url).catch(() => {}); let t = {};
  for (let i = 0; i < 600 && !t.live; i++) { await sleep(150); t = await page.evaluate(() => window.__t).catch(() => ({})); } live = true;
  const top = Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, n]) => k + " " + Math.round(n / 1024)).join(", ");
  await b.done(); return { first: Math.round(t.first), live: Math.round(t.live), kb: Math.round(bytes / 1024), top };
}
const [, , n, cpu, ...whats] = process.argv; for (const w of whats) for (let i = 0; i < +n; i++) { const [k, side] = w.split(":"); const r = await run(k, +cpu, side); console.log(w, "cpu/" + cpu, "first", r.first, "island", r.live, r.kb + " KB", i ? "" : r.top); }
process.exit(0);
