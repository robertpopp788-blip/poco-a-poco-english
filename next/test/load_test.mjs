/* How fast the first screen is: a cold start on a slow link (1.6 Mbps, 150 ms) and a slow phone (CPU at a quarter), and no screen that
   scrolls sideways at any size. The pictures go to next/shots. Targets: SPEC, "Targets". */
import { browser, check, finish, dayNow } from "./lib.mjs";
import { oldSave } from "./old-save.mjs";
import path from "node:path"; import { fileURLToPath } from "node:url";
const shots = path.join(path.dirname(fileURLToPath(import.meta.url)), "../shots");
const old = { "pocoapoco.v1": JSON.stringify(oldSave(dayNow())), "pocoapoco.side": "en" };
{
  const { page, done } = await browser({ storage: old, slow: true, throttle: 4, keep: true });
  const url = `http://127.0.0.1:${8300 + (process.pid % 500)}/next/`;
  let bytes = 0; const asked = []; page.on("request", (r) => asked.push(new URL(r.url()).pathname)); const cdp = await page.createCDPSession(); await cdp.send("Network.enable");
  let ready = false; cdp.on("Network.loadingFinished", (e) => { if (!ready) bytes += e.encodedDataLength; });
  await page.evaluateOnNewDocument(() => { const o = new MutationObserver(() => { if (document.body?.classList.contains("ready") && !window.readyAt) { window.readyAt = performance.now(); o.disconnect(); } }); o.observe(document, { subtree: true, childList: true, attributes: true }); });
  page.goto(url).catch(() => {});
  await page.waitForFunction(() => window.readyAt, { timeout: 30000, polling: 50 }); ready = true;
  const ms = Math.round(await page.evaluate(() => window.readyAt));
  console.log(`first screen: ${ms} ms, ${Math.round(bytes / 1024)} KB`);
  check("the first screen is usable in 1.5 s on a slow link and phone", ms <= 1500);
  check("and takes 300 KB at most", bytes <= 300 * 1024);
  // The island: its files are fetched ahead, once each, and what only the farm needs comes after it
  check("the island opens", await page.waitForFunction(() => app.world?.engine?.live, { timeout: 60000, polling: 50 }).then(() => true, () => false));
  const before = await page.evaluate(() => !globalThis.POCO_FARM); check("the rules of the farm wait until it is there", before);
  const twice = asked.filter((u, i) => /\.(glb|wasm|js|woff2)$/.test(u) && asked.indexOf(u) !== i); check("nothing comes twice", !twice.length, twice);
  check("and then they come", await page.waitForFunction(() => globalThis.POCO_FARM && app.S.eco.day?.date === app.today(), { timeout: 20000 }).then(() => true, () => false));
  check("no errors while loading", !page.errors.length, page.errors);
  await done();
}
for (const [name, width, height] of [["small", 360, 740], ["phone", 390, 844], ["laptop", 1280, 800]]) {
  const { page, done } = await browser({ width, height, storage: old });
  await page.waitForSelector("body.ready");
  for (const tab of ["home", "learn", "me"]) {
    await page.evaluate((t) => app.go(t), tab);
    await new Promise((r) => setTimeout(r, 700));
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    check(`${tab} fits ${width} px`, wide <= 0);
    await page.screenshot({ path: path.join(shots, `${tab}-${name}.png`) });
  }
  check(`no errors at ${width} px`, !page.errors.length);
  await done();
}
finish();
