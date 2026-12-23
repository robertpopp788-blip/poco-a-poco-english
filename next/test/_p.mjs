/* Accounts and sync against a fake server on this machine: which copy wins, offline, signing in and out, and the preview's hands off. */
import { browser, check, finish, dayNow } from "./lib.mjs";
import { fakeCloud } from "./fake-cloud.mjs";
import { oldSave } from "./old-save.mjs";
const T = dayNow(), ME = "me@test.test", c = await fakeCloud({ users: { [ME]: { password: "secret1" }, "you@test.test": { password: "secret2" } } });
const big = oldSave(T); big.eco.carrots = 5000; c.set(ME, big, big.savedAt);
const { page, url, done } = await browser({ keep: true });
const open = async (q = "?cloud=" + c.url) => { await page.goto(url + q, { waitUntil: "load" }); await page.waitForFunction(() => document.body.classList.contains("ready")); };
const wait = (f, ...a) => page.waitForFunction(f, { timeout: 9000, polling: 50 }, ...a).then(() => true, () => false), state = () => page.evaluate(() => ({ status: app.cloud.status, carrots: app.S?.eco?.carrots, screen: app.current().name }));
await open();
check("nobody is signed in", (await wait(() => app.cloud.status === "out")) && (await page.evaluate(() => app.cloud.user())) === null);
// A few minutes on a new phone, newer than the account's months
await page.mouse.click(5, 5); await page.evaluate(async () => { await app.setSide("en", { to: null }); await app.begin({ name: "x", level: 1 }); app.S.items["v1-777"] = { box: 1, due: app.today(), seen: 1, right: 1, wrong: 0 }; app.save(); await app.reset("home"); });
check("wrong password says so", /Invalid/.test(await page.evaluate(() => app.cloud.signIn("me@test.test", "nope00").catch((e) => e.message))));
await page.evaluate(() => app.cloud.signIn("me@test.test", "secret1"));
let s = await state(); check("signing in on a new phone brings the months back", s.carrots === 5000 && JSON.parse(c.row(ME).json).eco.carrots === 5000, s);
check("and what was on the phone is kept aside", await page.evaluate(() => JSON.parse(localStorage.getItem("pocoapoco.next.others") || "[]").some((x) => x.why === "lost" && JSON.parse(x.json).settings)));
check("protest answers arrive", await wait(() => app.cloud.reviews.length === 1));
const reqs = []; page.on("request", (r) => /progress/.test(r.url()) && reqs.push([Date.now() - T0, r.method()])); page.on("requestfailed", (r) => reqs.push([Date.now() - T0, "FAILED", r.method(), r.url().slice(-60), r.failure()?.errorText])); page.on("response", (r) => /progress/.test(r.url()) && reqs.push([Date.now() - T0, r.status()]));
await page.evaluate(() => { window.st = []; const t = performance.now(); let was; setInterval(() => { if (app.cloud.status !== was) st.push([Math.round(performance.now() - t), was = app.cloud.status]); }, 20); });
const T0 = Date.now(); await page.mouse.click(5, 5); const paid = await page.evaluate(() => [app.S.eco.carrots, app.pay("wb:c2:1", "first", 1), app.S.eco.carrots, app.cloud.status]); let ms = 0; for (;;) { ms = Date.now() - T0; if (JSON.parse(c.row(ME).json).eco.carrots >= 5040 || ms > 45000) break; await new Promise((r) => setTimeout(r, 20)); }
console.log("ARRIVED", ms, JSON.stringify([JSON.parse(c.row(ME).json).eco.carrots, paid, await page.evaluate(() => st), ms > 2600 ? reqs : reqs.length])); process.exit(0);
