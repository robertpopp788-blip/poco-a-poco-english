/* node next/test/life-shots.mjs <[tag=]screen[:json]> ... [--side=es] [--kind=away] [--w=390x844] [--full] : pictures of island life in next/shots/ */
import { island } from "./life-save.mjs";
import { mkdir } from "node:fs/promises";
const args = process.argv.slice(2), opt = Object.fromEntries(args.filter((a) => a.startsWith("--")).map((a) => /^--([^=]+)=?([^]*)$/.exec(a).slice(1))), names = args.filter((a) => !a.startsWith("--"));
await mkdir(new URL("../shots/", import.meta.url), { recursive: true });
for (const size of (opt.w || "390x844,1280x800").split(",")) {
  const [width, height] = size.split("x").map(Number), b = await island({ kind: opt.kind, side: opt.side, width, height });
  b.page.on("console", async (m) => { if (m.type() === "error") for (const x of m.args()) console.log(await x.evaluate((v) => String(v?.stack || v)).catch(() => "")); });
  for (const a of names) {
    const m = /^(\w+)=(.*)$/s.exec(a), [name, ...rest] = (m ? m[2] : a).split(":"), params = rest.length ? JSON.parse(rest.join(":")) : {};
    if (names.length > 1) await b.page.evaluate(() => { document.querySelectorAll("dialog").forEach((d) => d.close()); app.reset?.(); });
    try { await b.go(name, params); if (opt.js) { await b.page.evaluate(opt.js); await new Promise((r) => setTimeout(r, 700)); } } catch (e) { console.log(a, String(e).slice(0, 200)); }
    if (opt.y) await b.page.evaluate((y) => { document.querySelector(".page > .panel-in").scrollTop = +y; }, opt.y);
    const f = `life-${m?.[1] || opt.tag || name}-${opt.kind || "rich"}-${opt.side || "en"}-${width}.png`;
    await b.page.screenshot({ path: new URL("../shots/" + f, import.meta.url).pathname.slice(1) }); console.log("shots/" + f);
    const wide = await b.page.evaluate(() => document.documentElement.scrollWidth > innerWidth || [...document.querySelectorAll(".page > .panel-in")].some((x) => x.scrollWidth > x.clientWidth + 1)); if (wide) console.log("  ! too wide");
  }
  if (b.page.errors.length) console.log(b.page.errors.slice(0, 5).join("\n")); await b.done();
}
