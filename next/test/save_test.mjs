/* Progress is sacred. A full v90 save: opened by v90, played in the remake, then opened by v90 again, in real Chrome. Nothing may be lost. */
import { browser, check, finish, dayNow } from "./lib.mjs";
import { oldSave, compare as all } from "./old-save.mjs";
const today = dayNow();
/* Midnight may pass in the middle of this test: then the island lives one more day by v90's own rules, and today's counts begin again. */
const NIGHT = /^(mission\.\w+\.[dw]|life\.quests)\.|^eco\.(day|jobs|farm|crops|pets|coop|tax|offshore)\./, compare = (a, b) => { const d = all(a, b); const of = (S) => [S.eco.day?.date, ...["en", "es", "geo"].map((k) => S.mission?.[k]?.d?.date)].join(); return of(a) === of(b) ? d : { lost: d.lost.filter((p) => !/^eco\.day\./.test(p)), changed: d.changed.filter(([p]) => !NIGHT.test(p)) }; };
const { page, url, done } = await browser({ keep: true, width: 1280, height: 800 });
const root = new URL("../", url).href, noise = (e) => !/fonts\.g|ERR_FAILED|supabase/.test(e);
const old = async (side) => { // the old game on this side, settled; its save
  await page.goto(root + "manifest.json"); await page.evaluate((s) => localStorage.setItem("pocoapoco.side", s), side);
  await page.goto(root, { waitUntil: "load" }); await page.waitForFunction(() => window.POCO_APP && POCO_APP.S && POCO_APP.view && window.POCO_SHOP, { timeout: 20000 });
  await page.evaluate(() => { POCO_APP.ECO(); POCO_APP.save(); }); return page.evaluate(() => JSON.parse(localStorage.getItem("pocoapoco.v1")));
};
await page.goto(root + "manifest.json");
await page.evaluate((s) => { localStorage.setItem("pocoapoco.v1", JSON.stringify(s)); localStorage.setItem("pocoapoco.me", "girl"); }, oldSave(today));
const v90 = await old("en");
check("v90 opens the made-up save", v90.eco.farm && v90.eco.jobs && v90.eco.crops && v90.somethingNewer, Object.keys(v90.eco));
const before = await page.evaluate(() => localStorage.getItem("pocoapoco.v1"));

/* ---------- play in the remake ---------- */
page.errors.length = 0;
await page.goto(url, { waitUntil: "load" });
const at = (name) => page.waitForFunction((n) => document.body.dataset.screen === n && !document.body.classList.contains("busy"), { timeout: 10000 }, name).then(() => true, () => false);
check("no welcome for someone who already plays", await at("home"));
const S0 = await page.evaluate(() => JSON.parse(JSON.stringify(app.S))), d0 = compare(v90, S0);
check("the copy is complete", !d0.lost.length && !d0.changed.length, d0);
check("it knows where they come from", S0.next.from === "v90" && ["shop", "farm", "missions", "reviews", "museum", "quests", "kitchen", "fishing"].every((k) => S0.next.open[k]), S0.next);
await page.evaluate(() => app.needEco()); const S1 = await page.evaluate(() => JSON.parse(JSON.stringify(app.S))), d1 = compare(v90, S1);
check("opening it changes nothing v90 hadn't already settled", !d1.lost.length && !d1.changed.length, d1);
const click = () => page.mouse.click(5, 5);
for (const side of ["en", "es"]) {
  await page.evaluate((s) => app.setSide(s), side); await at("home"); await click();
  // Start a lesson and leave it
  await page.evaluate(() => { app.go("lesson", { skill: "grammar", mode: "normal" }); }); await page.waitForFunction(() => document.body.classList.contains("full")); await page.evaluate(() => app.reset("home")); await at("home");
}
const played = await page.evaluate(async () => {
  const P = app.P();
  app.pay("lesson:grammar", "new", 0.9, 4); app.pay("wb:c1:1", "first", 1); app.pay("wb:a1:1", "again", 1);
  P.days[app.today()] = { ...(P.days[app.today()] || {}), grammar: { c: 5, n: 6, new: 4 } }; app.S.next.test = { hello: 1 };
  app.save(); app.flush(); return { carrots: app.S.eco.carrots, S: JSON.parse(localStorage.getItem("pocoapoco.next.v1")) };
});
check("the real save wasn't touched", (await page.evaluate(() => localStorage.getItem("pocoapoco.v1"))) === before);
check("the preview stayed off the network", !page.outside.filter((u) => !/fonts\.g/.test(u)).length, page.outside);
check("no errors in the remake", !page.errors.filter(noise).length, page.errors);
const d2 = compare(v90, played.S), may = /^(savedAt|eco\.(carrots|total|day\.)|(es\.)?days\.|life\.quests\.)/;
check("playing lost nothing", !d2.lost.filter((p) => !may.test(p)).length, d2.lost); check("and only changed what was played", d2.changed.every(([p]) => may.test(p)), d2.changed);
check("carrots were earned", played.carrots > v90.eco.carrots + 70, [v90.eco.carrots, played.carrots]);

/* ---------- and v90 again, as another phone would after the switch ---------- */
page.errors.length = 0;
await page.evaluate((s) => localStorage.setItem("pocoapoco.v1", JSON.stringify(s)), played.S);
let S = played.S;
for (const side of ["en", "geo", "es"]) {
  const now = await old(side), d = compare(S, now);
  check(`v90 (${side}) reads it all`, !d.lost.length && d.changed.every(([p]) => /^(savedAt|settings\.island)/.test(p)), d);
  check(`v90 (${side}) shows the carrots`, await page.evaluate((n) => { POCO_APP.S.settings.islandEs = false; POCO_APP.home(); return document.body.textContent.includes(String(n)); }, played.carrots));
  S = now;
}
check("the remake's own part came through", S.next.test.hello === 1 && S.next.open.farm && S.somethingNewer.kept);
check("no errors in v90", !page.errors.filter(noise).length, page.errors);
await page.evaluate(() => { localStorage.setItem("pocoapoco.next.v1", localStorage.getItem("pocoapoco.v1")); }); await page.goto(url, { waitUntil: "load" }); check("and back in the remake", await at("home") && await page.evaluate((n) => app.S.eco.carrots === n, played.carrots));
await done(); finish();
