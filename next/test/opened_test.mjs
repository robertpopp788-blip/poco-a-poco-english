/* Opening the game, on whatever day and hour, is not something she did: an old copy that is only looked at must not become "the newest" (savedAt,
   core/state.js). Ten clocks, all three islands, and a walk through the pages. Whatever saves without a reason is named by its stack. */
import { browser, check, finish, dayNow, wind } from "./lib.mjs"; import { oldSave } from "./old-save.mjs";
const { url, browser: b, done } = await browser({ keep: true }), errors = [], sleep = (n) => new Promise((r) => setTimeout(r, n)), was = oldSave(dayNow(new Date(2026, 11, 19))); was.savedAt = new Date(2026, 11, 19, 20).getTime();
const CLOCKS = [["2026-12-20T07:30", "en"], ["2026-12-21T12:10", "es"], ["2026-12-22T07:40", "es"], ["2026-12-22T15:59", "en"], ["2026-12-22T16:00:30", "geo"], ["2026-12-25T23:59:50", "es"], ["2026-12-31T23:59:50", "en"], ["2027-01-03T18:20", "geo"], ["2027-07-04T10:00", "geo"], ["2027-09-15T21:00", "es"]];
for (const [at, side] of CLOCKS) {
  const box = await b.createBrowserContext(), p = await box.newPage(); await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true }); p.on("pageerror", (e) => errors.push(at + " " + (e.stack || e)));
  await wind(p, new Date(at).getTime() - Date.now());
  await p.evaluateOnNewDocument((s, side) => { if (sessionStorage.getItem("seeded")) return; sessionStorage.setItem("seeded", 1); localStorage.setItem("pocoapoco.next.copied", "1"); localStorage.setItem("pocoapoco.next.side", side); localStorage.setItem("pocoapoco.next.v1", s); }, JSON.stringify(was), side);
  await p.goto(url, { waitUntil: "load" }); await p.waitForFunction(() => document.body.classList.contains("ready"));
  await p.evaluate(() => { window.who = []; let at = app.S.savedAt; app.on("save", (S) => { if (S.savedAt !== at) { at = S.savedAt; who.push(new Error().stack.split("\n").slice(2, 7).map((x) => x.trim().replace(/http\S+\//, "")).join(" < ")); } }); });
  await p.mouse.click(4, 4); await p.waitForFunction(() => app.world?.live || app.world?.flat, { timeout: 40000 }).catch(() => {}); await sleep(5000);
  if (at.startsWith("2026-12-2")) for (const to of ["learn", "goals", "progress", "people", "villagers", "calendar", "farm", "bag", "settings", "home"]) { await p.evaluate((x) => app.hasScreen(x) && app.go(x), to); await sleep(450); }
  const r = await p.evaluate(() => { app.flush(); const S = JSON.parse(localStorage.getItem("pocoapoco.next.v1")); return { same: S.savedAt, day: S.eco.day?.date, today: app.today(), who }; });
  check(`${at} (${side}): only looking at it doesn't make this copy the newest`, r.same === was.savedAt, r.who); check(`${at}: and the island lived until today`, r.day === r.today, [r.day, r.today]);
  await box.close();
}
check("no errors", !errors.length, errors.slice(0, 3)); await done(); finish();
