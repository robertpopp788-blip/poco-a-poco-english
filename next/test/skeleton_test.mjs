/* The whole thing runs: a new player on each side, a lesson and a board to the end, back, and the old save stays untouched. */
import { browser, check, finish } from "./lib.mjs";
const shots = process.env.SHOTS;
const { page, done } = await browser({ storage: { "pocoapoco.other": "1" } });
const tap = async (sel) => { await page.waitForSelector(sel, { timeout: 8000 }); await page.$eval(sel, (x) => x.click()); };
const at = (name) => page.waitForFunction((n) => document.body.dataset.screen === n && !document.body.classList.contains("busy"), { timeout: 8000 }, name).then(() => true, () => false);
check("a new player sees the welcome", await at("welcome"));
await tap("#side-en"); await tap("#go-on"); await tap("#level-1"); check("then the island", await at("home"));
if (shots) await page.screenshot({ path: shots + "/skeleton-home.png" });
async function play() {
  await page.waitForFunction(() => document.querySelectorAll(".screen").length === 1);
  for (let i = 0; i < 60; i++) {
    await page.waitForSelector(".pl-ex .pl-chip, .pl-strip, .pl-t-rule, .pl-t-dash, .pl-end", { timeout: 8000 }); await new Promise((r) => setTimeout(r, 420));
    if (await page.$(".pl-end")) return true;
    if (await page.$(".pl-t-rule")) { await page.click(".pl-main"); continue; }
    if (await page.$(".pl-t-dash")) { await page.click("[data-id=skip]"); continue; }
    await page.evaluate(() => { const it = document.querySelector(".pl").round.item; [...document.querySelectorAll(".pl-chip, .pl-strip")].find((c) => c.dataset.w === (it.right ?? it.answer)).click(); });
    await page.waitForSelector(".pl-next"); await new Promise((r) => setTimeout(r, 320)); await page.evaluate(() => document.querySelector(".pl-next")?.click());
  } return false;
}
await tap("#next-step"); check("one tap to the lesson", await at("round")); check("the lesson ends", await play());
if (shots) await page.screenshot({ path: shots + "/skeleton-end.png" });
check("it was written down", await page.evaluate(() => !!app.S.days[app.today()].grammar && app.S.eco.carrots > 0));
await page.evaluate(() => app.back()); check("back goes to the island", await at("home"));
await page.evaluate(() => app.go("board", { set: "words", id: "a1" })); await at("round"); await page.waitForSelector(".bd-t");
check("a first board introduces three words before it asks", await page.waitForSelector(".mt .mt-card", { timeout: 5000 }).then(() => page.$$eval(".mt-card", (x) => x.length === 3), () => false)); await tap("#skip-meet"); await page.waitForFunction(() => !document.querySelector(".mt"));
// Every tile right the first time (boards_test plays the rest)
await page.evaluate(async () => { for (let i = 0; i < 24; i++) { const who = document.querySelector(".bd-who").firstChild.textContent.trim(); [...document.querySelectorAll(".bd-t")].find((b) => b.item.es === who && !b.dataset.done && (b.dataset.done = 1)).click(); await new Promise((r) => setTimeout(r, 40)); } });
await page.waitForSelector(".bd.done #on", { timeout: 9000 }).catch(() => {}); await page.evaluate(() => document.querySelector("#on")?.click()); // the finished board stays to be read
check("a board ends", await page.waitForSelector(".pl-end", { timeout: 9000 }).then(() => true, () => false));
check("the board has a score", await page.evaluate(() => app.S.a1.bests.tap.pct === 100));
for (const [k, lvl] of [["geo", 0], ["es", 2]]) { await page.evaluate((s) => app.setSide(s), k); if (lvl) { await at("welcome"); await tap("#level-" + lvl); } check(k + " opens", await at("home")); }
check("Spanish keeps its own progress", await page.evaluate(() => app.S.es.level === 2 && app.P() === app.S.es && app.S.level === 1));
check("geography's lists are there", await page.evaluate(async () => { const g = await app.content.load("geo"); return g.PRES.length >= 45 && g.CAPREG.us.list.length === 50 && g.FLAGS.length > 150 && !!g.presTyped("Adams", g.PRES[1]); }));
await page.evaluate(() => app.flush());
const keys = await page.evaluate(() => Object.keys(localStorage));
check("only preview keys are written", keys.every((k) => k.startsWith("pocoapoco.next.") || k === "pocoapoco.other"), keys);
check("nothing left this machine", !page.outside.length, page.outside); check("no errors", !page.errors.length, page.errors);
await done(); finish();
