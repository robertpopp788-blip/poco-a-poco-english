/* A page of v90 that is still open when the remake arrives: the real v90 (app.js with its own cloud.js) and the real release (switch.mjs) on one
   storage and one account, in every order. v90 never looks at what is there: it writes its old copy over the phone and over the account. Nothing
   done in either game may be lost, nothing is paid twice, and what v90 wrote is kept as a copy. The account is a fake server on this machine. */
import { browser, check, finish, dayNow } from "./lib.mjs";
import { fakeCloud } from "./fake-cloud.mjs";
import { oldSave } from "./old-save.mjs";
import { release } from "../switch.mjs"; import { NEXT } from "../build.mjs";
import { readFile, rm } from "node:fs/promises"; import path from "node:path";
const OUT = path.join(NEXT, "test/.tmp/oldtab-" + process.pid), OLD = path.dirname(NEXT), T = dayNow(), sleep = (n) => new Promise((r) => setTimeout(r, n));
await release(OUT);
const { url, server, browser: b, done } = await browser({ keep: true, intercept: false }), home = new URL("../", url).href, errors = [];
const app90 = (await readFile(path.join(OLD, "app.js"), "utf8")).replace("  function save() {", "  window.V90 = { get S() { return S; }, save: () => save() };\n  function save() {"); // its own save(), within reach of this test
const until = async (f, ms = 15000) => { for (const t = Date.now(); Date.now() - t < ms; await sleep(80)) if (await f()) return true; return false; };
let c, run = 0; const ME = "me@test.test", row = () => JSON.parse(c.row(ME).json);

async function world({ signed = true } = {}) { // one account, any number of phones
  if (c) await c.close(); c = await fakeCloud({ users: { [ME]: { password: "x" } } });
  const start = oldSave(T); start.eco.carrots = 1000; start.eco.total = 3000; start.savedAt = Date.now() - 6e5; if (signed) c.set(ME, start, start.savedAt);
  const phone = async () => {
    const box = await b.createBrowserContext(), d = { box };
    const tab = async (site, at) => {
      const p = await box.newPage(); await p.setViewport({ width: 390, height: 844 }); await p.setCacheEnabled(false); const cdp = await p.createCDPSession(); await cdp.send("Network.enable"); await cdp.send("Network.setBypassServiceWorker", { bypass: true });
      p.on("pageerror", (e) => errors.push(run + ": " + String(e.stack || e).slice(0, 300)));
      await p.evaluateOnNewDocument((S, session) => { if (location.protocol !== "http:") return; try { Object.defineProperty(navigator, "serviceWorker", { value: { controller: null, ready: new Promise(() => {}), register: async () => { throw new Error("no worker here"); }, getRegistrations: async () => [], getRegistration: async () => null, addEventListener() {} } }); } catch (e) { /* its worker isn't part of this */ } if (localStorage.getItem("seeded")) return; localStorage.setItem("seeded", "1"); localStorage.setItem("pocoapoco.v1", JSON.stringify(S)); localStorage.setItem("pocoapoco.side", "en"); localStorage.setItem("pocoapoco.me", "girl"); if (session) localStorage.setItem("pocoapoco.session", JSON.stringify(session)); }, start, signed && { access: "t:" + ME, refresh: "r:" + ME, exp: Date.now() + 9e8, id: "00000000-0000-4000-8000-000000000001", email: ME });
      server.site = site; if (site === OLD) { server.files["/app.js"] = app90; server.files["/config.js"] = `window.POCO_CONFIG = { url: ${JSON.stringify(c.url)}, key: "k", vapid: "" };`; } else { delete server.files["/app.js"]; delete server.files["/config.js"]; }
      await p.goto(home + at, { waitUntil: "load" }); return p;
    };
    d.old = async () => { const p = await tab(OLD, ""); await p.waitForFunction(() => !!window.V90?.S, { timeout: 20000 }); await sleep(1200);
      p.learn = (id) => p.evaluate((id) => { const S = V90.S; S.items[id] = { box: 1, due: "2030-01-01", seen: 1, right: 1, wrong: 0, last: new Date().toISOString().slice(0, 10) }; V90.save(); }, id);
      p.board = (n) => p.evaluate((n) => { const S = V90.S; ((S.c1 ||= { bests: {} }).bests ||= {})[n + ":tap"] = { pct: 100, secs: 40, at: "2026-12-20" }; S.eco.carrots += 40; S.eco.total += 40; V90.save(); }, n);
      p.buy = (id) => p.evaluate((id) => { const e = V90.S.eco; e.carrots -= 10; e.inv[id] = (e.inv[id] || 0) + 1; V90.save(); }, id); return p; };
    d.now = async () => { const p = await tab(OUT, "?cloud=" + c.url); await p.waitForFunction(() => window.app && document.body.classList.contains("ready"), { timeout: 20000 }); await p.mouse.click(3, 3); await p.evaluate(() => app.needEco()); if (signed) await p.waitForFunction(() => ["saved", "choose"].includes(app.cloud.status), { timeout: 15000 }).catch(() => {});
      p.learn = (id) => p.evaluate((id) => { app.S.items[id] = { box: 1, due: app.today(), seen: 1, right: 1, wrong: 0, last: app.today() }; app.save(); app.flush(); }, id);
      p.board = (n) => p.evaluate((n) => { ((app.S.c1 ||= { bests: {} }).bests ||= {})[n + ":tap"] = { pct: 100, secs: 40, at: app.today() }; app.pay("wb:c1:" + n, "first", 1); app.flush(); }, n);
      p.buy = (id) => p.evaluate((id) => { const e = app.eco(); e.carrots -= 10; e.inv[id] = (e.inv[id] || 0) + 1; app.save(); app.flush(); }, id);
      p.saved = () => p.waitForFunction(() => app.cloud.status === "saved", { timeout: 15000, polling: 60 }).then(() => sleep(1700)).then(() => p.waitForFunction(() => app.cloud.status === "saved", { timeout: 15000 })).then(() => true, () => false);
      p.shut = async () => { if (signed) await p.saved(); await p.goto("about:blank"); await p.close(); }; p.S = () => p.evaluate(() => { app.flush(); return JSON.parse(localStorage.getItem("pocoapoco.v1")); }); p.status = () => p.evaluate(() => app.cloud.status);
      p.kept = () => p.evaluate(() => JSON.parse(localStorage.getItem("pocoapoco.others") || "[]").filter((x) => x.why === "tab").map((x) => Object.keys(JSON.parse(x.json).items))); return p; };
    return d;
  };
  run++; return { phone, start };
}
/* Everything named is there, here and in the account, and the carrots are right to the last one. */
const whole = async (name, p, { words, boards = [], carrots, things = {} }, start, signed = true) => {
  const ok = (S) => S && words.every((k) => S.items[k]) && boards.every((n) => S.c1.bests[n + ":tap"]) && S.eco.carrots === carrots && Object.entries(things).every(([k, n]) => S.eco.inv[k] === (start.eco.inv[k] || 0) + n), tell = (S) => S && [words.filter((k) => !S.items[k]), S.eco.carrots, carrots, S.eco.inv.table, S.eco.inv.bench];
  check(name + ": it is all on the phone", await until(async () => ok(await p.S())), [tell(await p.S()), await p.status()]);
  if (signed) check(name + ": and in the account", await until(() => ok(row())), tell(row()));
};
for (const signed of [true, false]) {
  const how = signed ? "" : " (nobody signed in)";
  { // the judge's order
    const { phone, start } = await world({ signed }), A = await phone(), old = await A.old(); await old.learn("v2-1"); await sleep(2000);
    let N = await A.now(); await N.learn("v2-2"); await N.board(20); await N.buy("table"); await N.shut();
    await old.learn("v2-3"); await old.board(21); await sleep(2200); check("(v90 has written over it)" + how, !(await old.evaluate(() => JSON.parse(localStorage.getItem("pocoapoco.v1")))).items["v2-2"] && (!signed || !row().items["v2-2"]));
    N = await A.now(); await whole("the remake was closed, then the old page finished its lesson" + how, N, { words: ["v2-1", "v2-2", "v2-3"], boards: [20, 21], carrots: 1070, things: { table: 1 } }, start, signed); check("a copy of what v90 wrote is kept" + how, (await N.kept()).some((k) => k.includes("v2-3")));
    // and it goes on: the remake is open now, both keep playing, twice
    await N.learn("v2-4"); await N.board(22); await old.learn("v2-5"); await sleep(300); await N.learn("v2-6"); await old.board(23); await sleep(2500);
    await whole("both open, both playing" + how, N, { words: ["v2-1", "v2-2", "v2-3", "v2-4", "v2-5", "v2-6"], boards: [20, 21, 22, 23], carrots: 1150, things: { table: 1 } }, start, signed);
    await old.learn("v2-7"); await old.goto("about:blank"); await old.close(); await N.shut(); N = await A.now(); await whole("the old page saves and is closed" + how, N, { words: ["v2-4", "v2-5", "v2-6", "v2-7"], boards: [20, 21, 22, 23], carrots: 1150, things: { table: 1 } }, start, signed);
    // v90 again (the switch taken back, or its cached page), and forward
    await N.shut(); const again = await A.old(); await again.learn("v2-8"); await again.buy("bench"); await sleep(2200); N = await A.now(); await whole("v90 opened again after the remake, shopping there" + how, N, { words: ["v2-7", "v2-8"], boards: [23], carrots: 1140, things: { table: 1, bench: 1 } }, start, signed); await A.box.close();
  }
}
{ // the old page is on one phone, the remake on another
  const { phone, start } = await world(), A = await phone(), B = await phone(), old = await A.old(), N = await B.now(); await N.learn("v3-1"); await N.board(20); await N.buy("table"); await N.saved();
  await old.learn("v3-2"); await old.board(21); await sleep(2200); check("(the account has v90's copy)", !row().items["v3-1"]); await N.evaluate(() => app.cloud.sync()); await whole("two phones, the old page on the other one", N, { words: ["v3-1", "v3-2"], boards: [20, 21], carrots: 1070, things: { table: 1 } }, start);
  await old.learn("v3-3"); await sleep(2200); await N.learn("v3-4"); await N.evaluate(() => app.cloud.sync()); await whole("and once more", N, { words: ["v3-1", "v3-2", "v3-3", "v3-4"], boards: [20, 21], carrots: 1070, things: { table: 1 } }, start);
  await old.learn("v3-5"); await sleep(2200); const M = await A.now(); await whole("the remake opens on the phone of the old page, which is still open: what is there", M, { words: ["v3-2", "v3-3", "v3-5"], boards: [21], carrots: 1040 }, start);
  await N.evaluate(() => app.cloud.sync()); await whole("and the other phone brings the rest", N, { words: ["v3-1", "v3-2", "v3-3", "v3-4", "v3-5"], boards: [20, 21], carrots: 1070, things: { table: 1 } }, start); await M.evaluate(() => app.cloud.sync()); await whole("and the first one follows", M, { words: ["v3-1", "v3-4", "v3-5"], boards: [20, 21], carrots: 1070, things: { table: 1 } }, start); await A.box.close(); await B.box.close();
}
{ // offline
  const { phone, start } = await world(), A = await phone(), old = await A.old(); let N = await A.now(); await N.learn("v4-1"); await N.board(20); await N.shut(); await old.setOfflineMode(true); await old.learn("v4-2"); await old.board(21); await sleep(1800); c.down = true; N = await A.now(); await N.learn("v4-3");
  await whole("no connection: together on the phone", N, { words: ["v4-1", "v4-2", "v4-3"], boards: [20, 21], carrots: 1080 }, start, false); c.down = false; await N.evaluate(() => app.cloud.sync()); await whole("and in the account later", N, { words: ["v4-1", "v4-2", "v4-3"], boards: [20, 21], carrots: 1080 }, start); await A.box.close();
}
{ // both games went shopping: that is a real choice, and learning is in both answers
  const { phone, start } = await world(), A = await phone(), old = await A.old(); let N = await A.now(); await N.learn("v5-1"); await N.buy("table"); await N.shut(); await old.learn("v5-2"); await old.buy("bench"); await sleep(2200); N = await A.now(); await sleep(1500);
  const S = await N.S(); check("shopping in both: the remake's island goes on, everything learned is there, v90's is kept", S.items["v5-1"] && S.items["v5-2"] && S.eco.inv.table === start.eco.inv.table + 1 && (await N.kept()).length > 0, [await N.status(), S.eco.inv.table, S.eco.inv.bench]); await A.box.close();
}
check("nothing went wrong on the pages", !errors.filter((e) => !/ERR_|Failed to (load|fetch)|NOTFOUND|WebSocket|AbortError|no worker here/.test(e)).length, errors.slice(0, 4));
await done(); await c.close(); await rm(OUT, { recursive: true, force: true }); finish();
