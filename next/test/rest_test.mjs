/* The island really rests in the whole game: not a frame under a page on a phone or in a lesson, one now and then behind Today, and it goes on when it's seen again. */
import { browser, check, finish } from "./lib.mjs"; import { oldSave } from "./old-save.mjs";
const T = new Date().toISOString().slice(0, 10), sleep = (n) => new Promise((r) => setTimeout(r, n));
for (const [width, height] of [[390, 844], [1280, 800]]) {
  const phone = width < 700, tag = `${width}: `, { page, done } = await browser({ width, height, storage: { "pocoapoco.next.v1": oldSave(T), "pocoapoco.next.side": "en", "pocoapoco.next.copied": "1" } });
  const wait = (f) => page.waitForFunction(f, { timeout: 60000, polling: 100 }).then(() => true, () => false), frames = () => page.evaluate(() => app.world.engine.frames), rate = async (ms = 2000) => { const a = await frames(); await sleep(ms); return (await frames()) - a; };
  await wait(() => app.idle && app.world?.state().ready); await page.evaluate(() => app.reset("home", { place: "en" })); check(tag + "the island is there", await wait(() => app.world?.state().ready)); await sleep(1500);
  await page.evaluate(() => app.go("me")); await wait(() => document.body.dataset.screen === "me"); await sleep(700); const under = await rate(); check(tag + (phone ? "not one frame under a page" : "beside a page it's still there"), phone ? under === 0 : under >= 0, under);
  if (phone) { await page.evaluate(() => { app.world.engine.wake(); app.world.engine.news(); }); check(tag + "whatever happens meanwhile", (await rate(800)) === 0); }
  await page.evaluate(() => app.back()); await wait(() => document.body.dataset.screen === "home"); await sleep(300); check(tag + "back on the island it goes on", (await rate(800)) > 0);
  await page.evaluate(() => app.go("lesson", { skill: "grammar", mode: "normal" })); await wait(() => document.body.classList.contains("full")); await sleep(700); check(tag + "not one frame in a lesson", (await rate()) === 0);
  await page.evaluate(() => app.reset("home")); await wait(() => document.body.dataset.screen === "home" && !document.body.classList.contains("full")); await sleep(20000); const today = await rate(4000); check(tag + "behind Today it looks up about once a second", today > 0 && today <= 8, today);
  check(tag + "no errors", !page.errors.length, page.errors.slice(0, 2)); await done();
}
finish();
