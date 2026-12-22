/* The same as damage_test.mjs, in the real game: saves with many damaged parts open, every screen draws on every side, and a screen that
   breaks all the same says so and gives a way on. */
import { browser, check, finish, dayNow } from "./lib.mjs";
import { oldSave, day } from "./old-save.mjs";
const T = dayNow(), nap = (ms) => new Promise((r) => setTimeout(r, ms));
const SCREENS = ["learn", "me", "reviews", "trouble", "missions", "shop", "farm", "bag", "kitchen", "jobs", "museum", "trophies", "diary", "villagers", "quests", "calendar", "album", "mailbox", "fishing", "settings"];
/* Every nth part of the save broken, in turn: a word, nothing, a number, a list, a record, gone, an unknown id */
function broken(S, from, step) {
  const paths = []; (function walk(o, at) { for (const k of Object.keys(o)) { if (["next", "skills", "items"].includes(at[0]) && at.length > 3) continue; paths.push([...at, k]); if (o[k] && typeof o[k] === "object") walk(o[k], [...at, k]); } })(S, []);
  const HOW = [() => "oops", () => null, () => -7, () => [null, "x", 3], () => ({ oops: 1 })]; let n = 0;
  paths.filter((p) => p.length > 2).forEach((p, i) => { if (i % step !== from) return; let o = S; for (const k of p.slice(0, -1)) o = o && typeof o === "object" ? o[k] : null; if (!o || typeof o !== "object" || !(p.at(-1) in o)) return; o[p.at(-1)] = HOW[i % HOW.length](); n++; });
  return n;
}
const one = oldSave(T); one.eco.pets.owned.push({ id: "griffin", through: day(T, -9) }); one.eco.pets.active = "griffin"; one.eco.placed.push({ uid: "z", id: "no-such-thing", x: 0, z: 3 }); one.eco.inv.whatisthis = 3; one.eco.fish.kraken = 1; one.life.npc.people.nobody = { met: T, points: 3 }; one.life.npc.mail.push({ from: "nobody", date: T }); one.mem.decks["en:wb:zz:9"] = { side: "en", medal: 2, learned: T, next: T };
const cases = [["unknown ids", one]]; for (const from of [0, 1, 2, 3]) { const S = oldSave(T); const n = broken(S, from, 9); cases.push([`${n} broken parts`, S]); }
{ const S = oldSave(T); for (const k of ["skills", "items", "days", "settings", "es", "mem", "eco", "life", "mission", "pres", "flags", "caps", "geo"]) { const D = oldSave(T); D[k] = "oops"; if (k !== "es") cases.push([`no ${k}`, D, true]); } void S; }
for (const [name, S, short] of cases) {
  const { page, done } = await browser({ width: 390, height: 780, storage: { "pocoapoco.v1": S, "pocoapoco.side": "en" } });
  const at = (n) => page.waitForFunction((x) => document.body.dataset.screen === x && !document.body.classList.contains("busy") && document.querySelector(".screen:last-child")?.innerText.trim().length > 3, { timeout: 12000 }, n).then(() => true, () => false);
  await page.evaluate(() => { window.failed = []; app.on("screen:failed", (x) => failed.push(x.name + ": " + x.error?.stack?.split("\n").slice(0, 3).join(" < "))); });
  check(`${name}: Today is there`, await at("home") && await page.evaluate(() => !!document.getElementById("next-step") && !!app.S), page.errors);
  await page.waitForFunction(() => window.app?.idle, { timeout: 10000 }); await page.evaluate(() => app.needEco());
  for (const side of short ? ["en"] : ["en", "es", "geo"]) {
    await page.evaluate((s) => app.setSide(s), side); if (await page.evaluate(() => app.isNew)) continue; check(`${name}: ${side}`, await at("home"));
    const bad = []; for (const s of short ? ["learn", "me", "shop", "reviews"] : SCREENS) { if (!await page.evaluate((x) => app.hasScreen(x), s)) continue; await page.evaluate((x) => { app.go(x); }, s); if (!await at(s)) bad.push(s); }
    check(`${name}: every page of ${side} opens`, !bad.length && !(await page.evaluate(() => failed.length)), [bad, await page.evaluate(() => failed.splice(0))]);
  }
  if (!short) { await page.evaluate(() => app.go("home", { walk: true, place: "home" })); check(`${name}: my island stands`, await page.waitForFunction(() => app.world.place === "home" && app.world.state().ready, { timeout: 40000 }).then(() => true, () => false)); await nap(1500); }
  const real = page.errors.filter((e) => !/fonts\.g|ERR_FAILED|people\/griffin\.webp/.test(e)); check(`${name}: no errors`, !real.length, real.slice(0, 5));
  if (name === "unknown ids") {
    await page.evaluate(() => { app.screen("breaks", { load: async () => ({ default: () => { throw new Error("on purpose"); } }) }); app.go("breaks"); }); await page.waitForSelector(".failed", { timeout: 5000 });
    check("a page that breaks says so and leads on", await page.evaluate(() => /Your progress is safe/.test(document.body.innerText) && document.querySelectorAll(".failed button").length >= 2)); if (process.env.SHOT) { await nap(400); await page.screenshot({ path: process.env.SHOT }); }
  }
  await done();
}
finish();
