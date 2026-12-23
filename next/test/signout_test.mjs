/* Signing out and erasing this device, with the real buttons, and what the other tab does about it. A fake server on this machine, real Chrome.
   1. Played without a connection, the page closed and opened again, still without: both buttons say that something hasn't been sent.
   2. Two tabs: signed out in one, the other starts again. It writes nothing over whoever is in by then, and what was not sent waits for the first person.
   3. Half an emoji in a name never leaves this device. */
import { browser, check, finish, dayNow } from "./lib.mjs";
import { fakeCloud } from "./fake-cloud.mjs";
import { oldSave } from "./old-save.mjs";
const T = dayNow(), ME = "me@test.test", YOU = "you@test.test", c = await fakeCloud({ users: { [ME]: { password: "secret1" }, [YOU]: { password: "secret2" } } });
const { url, browser: b, done } = await browser({ keep: true }), errors = [], sleep = (n) => new Promise((r) => setTimeout(r, n)), K = "pocoapoco.next.";
const until = async (f, ms = 12000) => { for (const t = Date.now(); Date.now() - t < ms; await sleep(80)) if (await f()) return true; return false; };
const mine = () => { const S = oldSave(T); S.settings.name = "First"; S.eco.carrots = 1000; S.eco.total = 3000; S.savedAt = Date.now() - 6e5; return S; };
const yours = () => { const S = oldSave(T); S.settings.name = "Second"; S.items = { "v1-1": { box: 1, due: T, seen: 1, right: 1, wrong: 0, last: T } }; S.eco.carrots = 77; S.eco.total = 100; S.savedAt = Date.now() - 5e5; return S; };
const row = (who) => JSON.parse(c.row(who).json), fresh = () => { c.down = false; c.set(ME, mine(), Date.now() - 6e5); c.set(YOU, yours(), Date.now() - 5e5); };
async function tab(box) {
  const p = await box.newPage(); await p.setViewport({ width: 390, height: 844 }); p.on("pageerror", (e) => errors.push(String(e.stack || e)));
  await p.evaluateOnNewDocument((K) => { if (localStorage.getItem(K + "copied")) return; localStorage.setItem(K + "copied", "1"); localStorage.setItem(K + "side", "en"); }, K);
  p.wait = (f, ...a) => p.waitForFunction(f, { timeout: 12000, polling: 60 }, ...a).then(() => true, () => false);
  p.ready = () => p.wait(() => document.body.classList.contains("ready") && app.idle);
  p.open = async () => { await p.goto(url + "?cloud=" + c.url, { waitUntil: "load" }); await p.ready(); await p.mouse.click(3, 3); };
  p.learn = (id) => p.evaluate((id) => { document.dispatchEvent(new Event("click")); app.S.items[id] = { box: 1, due: app.today(), seen: 1, right: 1, wrong: 0, last: app.today() }; app.save(); app.flush(); }, id);
  p.press = (text, inside = "main, .screen, body") => p.evaluate((text, inside) => { const x = [...document.querySelectorAll(inside)].flatMap((e) => [...e.querySelectorAll("button")]).find((e) => e.offsetParent && e.textContent.includes(text)); x?.click(); return !!x; }, text, inside);
  p.asks = (re) => p.wait((re) => new RegExp(re).test(document.querySelector("dialog[open]")?.textContent || ""), re);
  p.others = () => p.evaluate((K) => JSON.parse(localStorage.getItem(K + "others") || "[]").map((x) => ({ owner: x.owner, why: x.why, ids: Object.keys(JSON.parse(x.json).items) })), K);
  p.disk = () => p.evaluate((K) => JSON.parse(localStorage.getItem(K + "v1") || "null"), K);
  await p.open(); return p;
}
const enter = async (p, who) => { await p.evaluate((m, w) => app.cloud.signIn(m, w), who, who === ME ? "secret1" : "secret2"); await p.wait(() => app.cloud.status === "saved"); };
/* The two ways out, with a finger. */
const WAYS = {
  "Sign out": { go: { tab: "account" }, yes: "Sign out", no: "Stay", kept: true },
  "Erase this device": { go: { tab: "more" }, yes: "Erase it", no: "Keep it", kept: false }
};
async function press(p, way) { const w = WAYS[way]; await p.evaluate((g) => app.go("me", g), w.go); await p.wait((t) => [...document.querySelectorAll("button")].some((x) => x.offsetParent && x.textContent.includes(t)), way); await sleep(300); await p.press(way); await p.asks("\\?"); await sleep(250); await p.press(w.yes, "dialog[open]"); }

/* ---------- 1. without a connection ---------- */
for (const way of Object.keys(WAYS)) {
  const N = (s) => way + ": " + s, w = WAYS[way]; fresh();
  const box = await b.createBrowserContext(), p = await tab(box); await enter(p, ME); c.down = true;
  await p.learn("v1-77"); await sleep(300); await p.open(); await sleep(2500); await p.open(); /* twice: the second time the island has nothing of its own to note, and nothing else says that something is unsent */ check(N("opened again without a connection, it is all here"), await p.evaluate(() => !!app.S.items["v1-77"]));
  await press(p, way); check(N("it says that the last progress hasn't reached the account"), await p.asks("hasn.t reached your account yet"), await p.evaluate(() => [app.current().name, document.querySelector("dialog[open]")?.textContent]));
  await sleep(250); await p.press(w.no, "dialog[open]"); await sleep(400); check(N("staying: nothing is gone"), await p.evaluate(() => !!app.S?.items["v1-77"] && !!app.cloud.user()));
  await press(p, way); await p.asks("hasn.t reached"); await sleep(250); await p.press(w.yes, "dialog[open]"); check(N("anyway: out"), await p.wait(() => app.S === null && !app.cloud.user()));
  const l = await p.others(); check(N(w.kept ? "a copy waits for that account" : "nothing of it stays here"), w.kept ? l.some((x) => x.owner === c.id(ME) && x.ids.includes("v1-77")) : !l.length, l);
  c.down = false; if (w.kept) { await enter(p, ME); await p.evaluate(() => app.go("copies")); check(N("and is offered when they are back"), await p.wait(() => !!document.querySelector('[data-why="lost"]'))); }
  await box.close();
  // Everything sent: one question, no second one
  const box2 = await b.createBrowserContext(), q = await tab(box2); await enter(q, ME); await q.learn("v1-78"); await until(() => row(ME).items["v1-78"]); await q.wait(() => app.cloud.status === "saved"); c.down = true; await q.open(); await press(q, way);
  check(N("all of it sent, then opened without a connection: no warning"), await q.wait(() => app.S === null && !app.cloud.user())); check(N("and no copy"), !(await q.others()).length, await q.others()); await box2.close();
}

/* ---------- 2. two tabs ---------- */
for (const way of Object.keys(WAYS)) {
  const N = (s) => `two tabs, ${way}: ` + s; fresh(); const box = await b.createBrowserContext(), A = await tab(box); await enter(A, ME); const B = await tab(box); await B.wait(() => app.cloud.status === "saved"); await A.bringToFront();
  await B.evaluate(() => { window.first = true; }); await press(A, way); check(N("out here"), await A.wait(() => app.S === null && !app.cloud.user()));
  check(N("the other tab started again"), await B.wait(() => !window.first && document.body.classList.contains("ready")), await B.evaluate(() => [window.first, app.current()?.name, app.cloud.user()]));
  check(N("signed out there too, at the welcome"), await B.wait(() => !app.S && !app.cloud.user() && app.current().name === "welcome")); check(N("nothing written, no copy needed"), !(await A.disk()) && !(await A.others()).length, await A.others()); await box.close();
}
/* The other tab was asleep (a phone in a pocket): it hears nothing, and wakes up when somebody else is in. */
for (const unsent of [false, true]) {
  const N = (s) => `asleep${unsent ? " with something unsent" : ""}: ` + s; fresh(); const box = await b.createBrowserContext(), A = await tab(box); await enter(A, ME);
  const P = await sleeper(box); await P.wait(() => app.cloud.status === "saved"); await sleep(3000); await until(async () => (await P.evaluate(() => app.S.savedAt)) === row(ME).savedAt); /* what the island notes when it opens is sent */ await A.bringToFront(); await P.evaluate(() => { window.first = true; window.asleep = true; });
  if (unsent) await P.evaluate(() => { app.S.items["v1-90"] = { box: 1, due: app.today(), seen: 1, right: 1, wrong: 0, last: app.today() }; app.S.savedAt = app.S.next.by = Date.now(); }); // answered in the last moment before it fell asleep
  await press(A, "Sign out"); await A.wait(() => app.S === null); await enter(A, YOU); await A.wait(() => app.S?.settings.name === "Second"); const n = c.saves(ME), theirs = JSON.stringify(row(YOU).items);
  await P.bringToFront(); await P.evaluate((more) => { window.asleep = false; if (more) { document.dispatchEvent(new Event("click")); app.save(); app.flush(); } app.emit("wake"); }, unsent).catch(() => {}); // it goes on where it was
  check(N("it starts again as the second person"), await P.wait(() => !window.first && document.body.classList.contains("ready") && app.S?.settings.name === "Second" && app.S.eco.carrots === 77), await P.evaluate(() => [window.first, app.S?.settings.name, app.S?.eco?.carrots]));
  await sleep(2500); const S = await A.disk(); check(N("the second person's progress is as it was, here and in the account"), S.settings.name === "Second" && Object.keys(S.items).length === 1 && JSON.stringify(row(YOU).items) === theirs && row(YOU).settings.name === "Second", [S.settings.name, Object.keys(S.items).length]);
  check(N("nothing was sent for the first one"), c.saves(ME) === n && row(ME).settings.name === "First"); const l = (await A.others()).filter((x) => x.why === "lost"); check(N(unsent ? "it waits under the first person" : "nothing of the first person under the second one"), l.every((x) => x.owner === c.id(ME)) && (!unsent || (l.length === 1 && l[0].ids.includes("v1-90"))), l.map((x) => [x.owner, x.why, x.ids.length]));
  await box.close();
}
async function sleeper(box) { const p = await tab({ newPage: async () => { const q = await box.newPage(); await q.evaluateOnNewDocument(() => { for (const t of ["storage", "visibilitychange", "pagehide"]) window.addEventListener(t, (e) => { if (window.asleep) e.stopImmediatePropagation(); }, true); }); return q; } }); return p; }

/* ---------- 3. half an emoji ---------- */
{
  fresh(); const S = mine(); S.settings.name = "Princess of the farm \ud83d"; c.set(ME, S, S.savedAt); const box = await b.createBrowserContext(), p = await tab(box); await enter(p, ME); await p.learn("v1-79"); check("a name cut in the middle of an emoji by v90: the save arrives", await until(() => row(ME).items["v1-79"]));
  check("without the half, here and in the account", !/\\ud[89a-f]/i.test(c.row(ME).json + JSON.stringify(await p.disk())) && row(ME).settings.name === "Princess of the farm ", row(ME).settings.name);
  await p.evaluate(() => { document.dispatchEvent(new Event("click")); app.S.settings.name = "Whole \ud83e\udd8a \\ud83d"; app.save(); }); check("a whole emoji stays as it is, and so does text that only looks like half of one", await until(() => row(ME).settings.name === "Whole \ud83e\udd8a \\ud83d"), row(ME).settings.name);
  await box.close();
}
check("no error on any page", !errors.length, errors.slice(0, 3)); c.close?.(); await done(); finish();
