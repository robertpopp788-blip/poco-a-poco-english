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
await page.mouse.click(5, 5); await page.evaluate(() => app.pay("wb:c2:1", "first", 1));
check("progress goes up", await wait(() => app.cloud.status === "saved") && await (async () => { for (let i = 0; i < 150; i++) { if (JSON.parse(c.row(ME).json).eco.carrots === 5040) return true; await new Promise((r) => setTimeout(r, 100)); } return false; })(), [JSON.parse(c.row(ME).json).eco.carrots, JSON.parse(c.row(ME).json).next?.pays?.slice?.(-3), await state(), c.saves(ME)]);
// A slow line: she goes on playing while a save is on its way, and that one takes longer than the pause before the next
{ const up = (n, max) => (async () => { for (let i = 0; i < max; i++) { if (JSON.parse(c.row(ME).json).eco.carrots >= n) return true; await new Promise((r) => setTimeout(r, 100)); } return false; })(), busy = async () => { const n = c.log.length; for (let i = 0; i < 100 && !c.log.slice(n).some((x) => /^PATCH/.test(x)); i++) await new Promise((r) => setTimeout(r, 50)); };
  c.slow = 3000; await page.evaluate(() => app.pay("slow:1", "first", 1)); await busy(); await page.evaluate(() => app.pay("slow:2", "first", 1)); check("a slow line: the first goes up", await up(5080, 80), c.log.slice(-6)); check("and what came while it was on its way", await up(5120, 120), [await state(), c.log.slice(-6)]); c.slow = 0; }
await page.evaluate(() => app.emit("protest", { kind: "word", item: "v1-0", to_es: false, prompt: "sofá", expected: "couch", answer: "settee", auto_ok: true }));
check("an answer that should count goes to the review", await (async () => { for (let i = 0; i < 40; i++) { if (c.protests?.[0]?.answer === "settee" && c.protests[0].user_id) return true; await new Promise((r) => setTimeout(r, 100)); } return false; })(), c.protests);
// Another phone played on, once everything of this one has arrived (what is still waiting here would be brought together with it, and make this phone the newest)
{ const quiet = async () => { const n = c.saves(ME); await new Promise((r) => setTimeout(r, 2200)); return n === c.saves(ME) && page.evaluate(() => app.cloud.status === "saved"); }; for (let i = 0; i < 8 && !(await quiet()); i++); }
const other = JSON.parse(c.row(ME).json); other.eco.carrots = 7777; other.savedAt = Date.now() + 1000; c.set(ME, other, other.savedAt); await open(); check("the newer copy wins at the start", await wait(() => app.S.eco.carrots === 7777), await state());
check("settling missed days doesn't make this phone the newest", await page.evaluate(async (at) => { await app.needEco(); await new Promise((r) => setTimeout(r, 4000)); app.save(); app.flush(); return app.S.savedAt === at; }, other.savedAt)); // what the island tells and prepares by itself (story/day.js, quests.js) comes in those seconds
// Offline
c.down = true; await page.mouse.click(5, 5); await page.evaluate(() => app.pay("wb:c2:1", "again", 1)); check("offline: it waits", await wait(() => app.cloud.status === "waiting"));
check("signing out with unsent progress asks first", await page.evaluate(() => app.cloud.signOut().then(() => false, (e) => e.unsaved === true)));
// Whoever is blocked stays blocked, on every phone and without a connection (core/blocks.js)
c.down = false; const X = "00000000-0000-4000-8000-00000000000a", Y = "00000000-0000-4000-8000-00000000000b", Z = "00000000-0000-4000-8000-00000000000c", server = new Set([X]), local = () => page.evaluate(() => JSON.parse(localStorage.getItem("pocoapoco.next.chat.blocked." + app.cloud.user().id) || "[]").sort().join()); let refuse = false;
c.more["/rest/v1/chat_blocks"] = (b, e, m, u) => { if (refuse) return { status: 503 }; if (m === "POST") server.add(b.blocked_id); if (m === "DELETE") server.delete(u.searchParams.get("blocked_id").slice(3)); return m === "GET" ? [...server].map((blocked_id) => ({ blocked_id })) : null; };
{ await open(); await page.evaluate(() => { window.told = 0; app.on("blocked", () => told++); return app.cloud.blocks(); }); check("somebody blocked on another phone is blocked here", (await local()) === X, await local());
  refuse = true; check("blocked without a connection: here at once", (await page.evaluate((y) => app.cloud.block(y, true), Y)) === false && (await local()) === [X, Y].join() && !server.has(Y)); check("and the screens are told", await page.evaluate(() => told > 0)); await page.evaluate((x) => app.cloud.block(x, false), X);
  await open(); await page.evaluate(() => app.cloud.blocks()); check("after a restart, still without: the same", (await local()) === Y, await local());
  refuse = false; await page.evaluate(() => app.emit("wake")); check("then the account hears of both", await wait((k) => !localStorage.getItem(k + app.cloud.user().id), "pocoapoco.next.chat.blockq.") && server.has(Y) && !server.has(X), [...server]);
  server.add(Z); await open(); await page.evaluate(() => app.cloud.blocks()); check("and what comes later comes too", (await local()) === [Y, Z].join(), await local());
  const W = "00000000-0000-4000-8000-00000000000d"; c.more["/rest/v1/rpc/list_friends"] = () => [{ user_id: W, name: "Leo" }, { user_id: Z, name: "Rude" }]; c.more["/rest/v1/gifts"] = () => [{ id: 1, from_id: W, kind: "heart" }, { id: 2, from_id: Z, kind: "heart", note: "rude words" }]; c.more["/rest/v1/rpc/chat_unread"] = () => [];
  await page.evaluate(() => localStorage.setItem("pocoapoco.next.chat.blocked." + app.cloud.user().id, "[]")); await open(); await page.evaluate(() => app.go("friends")); await page.waitForSelector(".fr-one"); const said = await page.evaluate(() => document.querySelector("#screen").innerText);
  check("Friends right after the start, blocked on another phone: their gift and name are nowhere, a friend's gift is", /Leo sent you/.test(said) && !/Rude|rude words/.test(said) && (said.match(/sent you/g) || []).length === 1, said); await page.evaluate(() => app.go("home")); await page.mouse.click(5, 5); }
await page.evaluate(() => app.cloud.sync()); check("and goes when it's back", JSON.parse(c.row(ME).json).eco.carrots === 7778, JSON.parse(c.row(ME).json).eco.carrots);
await page.evaluate(() => app.cloud.signOut()); s = await state(); check("signing out clears this device", s.screen === "welcome" && await page.evaluate(() => app.S === null && !localStorage.getItem("pocoapoco.next.v1") && !localStorage.getItem("pocoapoco.next.session")), s);
await page.evaluate(() => app.cloud.signIn("you@test.test", "secret2")); check("someone else starts clean", await page.evaluate(() => app.S === null) && c.row("you@test.test") === null);
// The preview itself, with the old game's session
page.outside.length = 0;
await page.evaluate((S) => { localStorage.clear(); localStorage.setItem("pocoapoco.side", "en"); localStorage.setItem("pocoapoco.v1", JSON.stringify(S)); localStorage.setItem("pocoapoco.session", JSON.stringify({ access: "a", refresh: "r", exp: Date.now() + 9e5, id: "00000000-0000-4000-8000-000000000001", email: "me@test.test" })); }, big);
const real = await page.evaluate(() => localStorage.getItem("pocoapoco.session"));
await open(""); await page.mouse.click(5, 5); await page.evaluate(async () => { await app.cloud.sync(); app.pay("wb:c2:2", "first", 1); app.emit("protest", { kind: "word", item: "v1-0", answer: "x" }); app.flush(); (await app.cloud.live()).here({ w: "en" }); }); await new Promise((r) => setTimeout(r, 2500));
check("the preview is read only", await page.evaluate(() => app.cloud.readOnly) && page.outside.every((u) => /progress\?select|protests\?select|chat_blocks\?select|rpc\/(is_admin|chat_unread|list_friends)$|gifts\?select/.test(u)), page.outside);
check("the old session is left alone and its renewal key not copied", (await page.evaluate(() => localStorage.getItem("pocoapoco.session"))) === real && !(await page.evaluate(() => localStorage.getItem("pocoapoco.next.session") || "")).includes("refresh"));
check("and keeps no protests", await page.evaluate(() => localStorage.getItem("pocoapoco.next.protestq") === null));
check("no errors", !page.errors.filter((e) => !/Failed to load|ERR_FAILED|^WebSocket connection to 'ws:\/\/127/.test(e)).length, page.errors);
await done(); await c.close(); finish();
