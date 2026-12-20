/* Island life pages in Chrome at 390 (phone) and 1200 (desktop): Me's Island life section, every page on the real life
   modules (a villager's sheet, a shop's own sheet, a museum find), back to Me, Geography in English only, and the island
   phone's Village life folder opening a page and coming back to the island.
   Run: node life/shot-life-ui.js   (puppeteer-core from NODE_PATH or dev/node_modules; Chrome at the usual place, or CHROME)
   Screenshots go to dev/shots/life-ui/ (or LIFE_SHOTS). Exits 1 on any failure. */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "..");
const puppeteer = (() => { try { return require("puppeteer-core"); } catch (e) { return require(path.join(ROOT, "dev", "node_modules", "puppeteer-core")); } })();
const OUT = process.env.LIFE_SHOTS || path.join(ROOT, "dev", "shots", "life-ui");
fs.mkdirSync(OUT, { recursive: true });
const TYPES = { ".js": "text/javascript", ".html": "text/html", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".glb": "model/gltf-binary", ".wasm": "application/wasm", ".svg": "image/svg+xml" };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0]).replace(/\/$/, "/index.html"));
  if (!f.startsWith(ROOT) || f.includes(path.sep + ".private")) { r.writeHead(404); return r.end(); }
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); r.end(d); } });
});
const fails = [], W = (ms) => new Promise((r) => setTimeout(r, ms));
const ok = (c, m) => { if (!c) fails.push(m); console.log((c ? "  ok   " : "  FAIL ") + m); };

const seed = (side) => ({ side, state: { v: 1, started: "2026-01-01", level: 1, settings: { name: "Ana", es: true, sound: false, every: 3, times: ["09:00"] }, skills: {}, items: {}, days: {}, sorted: {}, para: {}, eco: { carrots: 64, total: 64 },
  life: { collect: { bag: { "bug:ladybug": 2, "beach:scallop": 1 }, found: { "bug:ladybug": "2026-12-01", "beach:scallop": "2026-12-01", "bug:honeybee": "2026-12-02", "fossil:ammonite": "2026-12-03" },
    donated: { "bug:honeybee": "2026-12-02", "fossil:ammonite": "2026-12-03" }, pieces: { trex: ["skull", "tail"] }, rewards: { "t:first": "2026-12-02", "title:junior": "2026-12-02" }, title: "junior" } } } });
(async () => {
  await new Promise((r) => srv.listen(0, r));
  const URL = `http://localhost:${srv.address().port}/index.html`;
  const b = await puppeteer.launch({ executablePath: process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: "new", args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist"] });
  try {
    for (const [wd, ht, tag] of [[390, 844, "390"], [1200, 820, "1200"]]) {
      const mob = tag === "390";
      async function page(side) {
        const p = await (await b.createBrowserContext()).newPage();
        p.on("pageerror", (e) => fails.push(`${tag} ERR ${e.message}`));
        p.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|favicon/.test(m.text())) fails.push(`${tag} console ${m.text()}`); });
        p.on("dialog", (d) => d.accept());
        await p.setViewport({ width: wd, height: ht, isMobile: mob, hasTouch: mob });
        await p.evaluateOnNewDocument((s) => { try { localStorage.setItem("pocoapoco.side", s.side); localStorage.setItem("pocoapoco.v1", JSON.stringify(s.state)); localStorage.setItem("pocoapoco.tab", "today"); } catch (e) { /* ignore */ } }, seed(side));
        await p.goto(URL, { waitUntil: "networkidle0" });
        return p;
      }
      const shot = (p, l) => p.screenshot({ path: path.join(OUT, `${tag}-${l}.png`) });
      const click = (p, s) => p.evaluate((s) => { const e = document.querySelector(s); if (e) e.click(); return !!e; }, s);
      const view = (p) => p.evaluate(() => document.body.dataset.view);
      const sheetOpen = (p, sel = "dialog.lf-sheet[open]") => p.evaluate((sel) => !!document.querySelector(sel), sel);

      console.log(`== ${tag}: pages`);
      const p = await page("en");
      await click(p, '[data-nav="settings"]'); await W(300);
      ok(await p.$("#set-life"), `${tag} Me has the Island life section`);
      ok(await p.evaluate(() => document.querySelectorAll('#set-life [data-act="life"]').length === 6), `${tag} Me lists all six pages`);
      await p.evaluate(() => document.getElementById("set-life").scrollIntoView({ block: "center" })); await W(200); await shot(p, "0me");
      // A row with a sheet: [row, the sheet it opens].
      const SHEETS = { villagers: ['[data-do="villager"][data-id="rosa"]', ".lf-sheet[open] .lf-sh-in"], shops: ['[data-do="shop"][data-id="cafe"]', "dialog.lshop[open]"], museum: ['[data-do="item"][data-kind="bug"][data-id="ladybug"]', ".lf-sheet[open] .lf-sh-in"],
        events: ['.ev-day.today', ""], quests: ["", ""], album: ['[data-photo]', ""] };
      for (const [k, [s, sh]] of Object.entries(SHEETS)) {
        await click(p, '[data-nav="settings"]'); await W(200);
        await click(p, `#set-life [data-p="${k}"]`); await W(300);
        ok((await view(p)) === "life" && await p.$(`.lf-page.lf-${k}`), `${tag} ${k}: opens from Me`);
        ok(!(await p.$(".lf-page .lf-empty")) || k === "quests", `${tag} ${k}: shows the module's content`);
        ok(await p.evaluate(() => document.querySelector(".lf-page").scrollWidth <= innerWidth + 1), `${tag} ${k}: nothing wider than the screen`);
        await shot(p, `1${k}`);
        if (!s) continue;
        ok(await click(p, `.lf-page ${s}`), `${tag} ${k}: has a row to tap`); await W(350);
        if (!sh) { await shot(p, `2${k}-tapped`); continue; }
        ok(await sheetOpen(p, sh), `${tag} ${k}: the row opens a sheet`);
        const fits = await p.evaluate((sh) => { const r = document.querySelector(sh).getBoundingClientRect(); return r.top >= -1 && r.bottom <= innerHeight + 1 && r.left >= -1 && r.right <= innerWidth + 1; }, sh);
        ok(fits, `${tag} ${k}: the sheet fits on the screen`);
        await shot(p, `2${k}-sheet`);
        await p.keyboard.press("Escape"); await W(350);
        ok(!(await sheetOpen(p, sh)) && (await view(p)) === "life", `${tag} ${k}: Escape closes the sheet and stays on the page`);
      }
      {
        // The museum book: its other parts, a donation and the way in from the Progress tab.
        await click(p, '[data-do="page"][data-id="museum"]'); await W(200);
        for (const k of ["bag", "trophies", "titles", "decor"]) { await click(p, `.lf-page [data-do="sub"][data-id="${k}"]`); await W(200); ok(await p.$(`.lf-page [data-do="sub"][data-id="${k}"].on`), `${tag} collection: the ${k} part opens`); if (mob || k === "titles") await shot(p, `1museum-${k}`); }
        await click(p, '.lf-page [data-do="sub"][data-id="museum"]'); await W(200);
        await click(p, '.lf-page [data-do="item"][data-kind="beach"][data-id="scallop"]'); await W(300);
        await click(p, '.lf-sheet [data-do="donate"]'); await W(300);
        ok(await p.evaluate(() => /Alba/.test(document.querySelector(".lf-sheet .lf-say")?.textContent || "")), `${tag} collection: a donation brings the curator's fun fact`);
        await shot(p, "2museum-donated");
        await p.keyboard.press("Escape"); await W(350);
        await click(p, '[data-nav="stats"]'); await W(300);
        ok(await p.$(".lf-trophy-card"), `${tag} Progress has a card into the collection`);
        if (mob) await shot(p, "7trophies");
        await click(p, ".lf-trophy-card"); await W(300);
        ok(await p.$(".lf-museum"), `${tag} the Progress card opens the collection`);
        await click(p, ".ph-back"); await W(300);
        ok((await view(p)) === "stats", `${tag} back from the collection goes to Progress`);
        await click(p, '[data-nav="settings"]'); await W(200); await click(p, '#set-life [data-p="shops"]'); await W(300);
      }
      // Tap outside a sheet closes it.
      await click(p, '[data-do="page"][data-id="villagers"]'); await W(200);
      await click(p, '.lf-page [data-do="villager"][data-id="rosa"]'); await W(350);
      await p.mouse.click(wd / 2, 10); await W(350);
      ok(!(await sheetOpen(p)), `${tag} villagers: a tap above the sheet closes it`);
      await click(p, '[data-do="page"][data-id="villagers"]'); await W(200);
      await click(p, ".ph-back"); await W(300);
      ok((await view(p)) === "settings", `${tag} back from a page goes to Me (also after switching pages)`);
      await click(p, '#set-life [data-p="quests"]'); await W(300);
      await p.keyboard.press("Escape"); await W(400);
      ok((await view(p)) === "settings", `${tag} Escape on a page goes back to Me`);
      await click(p, '#set-life [data-p="events"]'); await W(300);
      await p.goBack(); await W(400);
      ok((await view(p)) === "settings", `${tag} the browser's back goes back to Me`);

      // The island phone's folder.
      await click(p, '[data-nav="island"]');
      const isl = await p.waitForSelector(".isl-cv", { timeout: 40000 }).then(() => true, () => false);
      ok(isl, `${tag} island loads`);
      if (isl) {
        await W(2500);
        await click(p, ".phone-peek"); await W(500);
        ok(await p.$('#islandPhone [data-eco="life"]'), `${tag} the phone has Village life`);
        await click(p, '#islandPhone [data-eco="life"]'); await W(500);
        ok(await p.evaluate(() => document.querySelectorAll("#islandPhone [data-life]").length === 6), `${tag} the folder has six apps`);
        await shot(p, "3phone-folder");
        await click(p, '#islandPhone [data-life="shops"]'); await W(1200);
        ok((await view(p)) === "life" && await p.$(".lf-shops"), `${tag} the folder opens Shops (and stays there)`);
        await shot(p, "4from-phone");
        await click(p, ".ph-back");
        ok(await p.waitForSelector(".isl-cv", { timeout: 40000 }).then(() => true, () => false), `${tag} back from a phone page returns to the island`);
      }
      await p.browserContext().close();

      console.log(`== ${tag}: Geography`);
      const g = await page("geo");
      await click(g, '[data-nav="settings"]'); await W(200);
      await click(g, '#set-life [data-p="villagers"]'); await W(300);
      ok(await g.evaluate(() => !/Vecinos|Panadera|corazones/.test(document.querySelector(".lf-page").innerHTML)), `${tag} Geography: English only`);
      if (!mob) await shot(g, "6geo");
      await g.browserContext().close();
    }
  } catch (e) { fails.push("crash " + (e.stack || e.message)); }
  try { await b.close(); } catch (e) { /* Windows can hold Chrome's profile lock a moment */ }
  srv.close();
  console.log(fails.length ? `\nFAIL (${fails.length})\n` + fails.join("\n") : "\nLIFE UI OK");
  process.exit(fails.length ? 1 : 0);
})();
