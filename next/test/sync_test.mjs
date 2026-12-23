/* Whose progress it is, and whether "saved" is true: tabs that Chrome really freezes, late answers, a full phone, a key that ran out. Most of it is Judge I's. stage.mjs explains the parts.
     ONLY=A node test/sync_test.mjs   one of them */
import { ME, YOU, T, K, sleep, c, rules, until, row, has, save, tab, enter, out, stage, end } from "./stage.mjs";
const brief = (l) => l.map((x) => [x.owner?.slice(-1) || null, x.why, x.name, x.ids.length]), isRow = (r) => r.path.endsWith("/progress"), writes = (r) => isRow(r) && r.method !== "GET";
/* Nothing of the first person in what is the second one's, on this device and in both accounts. */
async function apart(ok, N, A, extra = []) {
  const d = await A.disk(), l = await A.others(), clean = (S) => S?.settings.name === "Second" && Object.keys(S.items).every((k) => k === "v1-1" || extra.includes(k)), s = await A.get("session");
  ok(N + "the progress here is the second person's", clean(d), [d?.settings.name, Object.keys(d?.items || {}).length]); ok(N + "their account too", clean(row(YOU)), [row(YOU).settings.name, Object.keys(row(YOU).items).length]);
  ok(N + "the first person's account is theirs", row(ME).settings.name === "First" && !extra.some((k) => row(ME).items[k])); ok(N + "copies and session say whose they are", (await A.st()).owner === c.id(YOU) && s?.id === c.id(YOU) && l.every((x) => (x.name === "Second") === (x.owner === c.id(YOU))), [s?.email, brief(l)]);
}
const again = (p) => p.wait(() => !window.mark && document.body.classList.contains("ready") && app.S?.settings.name === "Second");

for (const [how, front, unsent] of [["in the back", false, false], ["by going to it", true, false], ["with something unsent", true, true]]) await stage(`A. a frozen tab wakes ${how}, somebody else is in`, async (box, ok) => {
  const N = how + ": ", A = await tab(box); await enter(A, ME); const B = await tab(box); await B.saved(); await sleep(2000); await B.evaluate(() => { window.mark = 1; }); if (unsent) await B.learn("v1-61"); await B.freeze(true);
  await A.bringToFront(); await A.learn("v1-60"); await until(() => has("v1-60")); await out(A); await enter(A, YOU); await sleep(300);
  await B.freeze(false); if (front) await B.bringToFront(); ok(N + "it starts again as the second person", await again(B), await B.st().catch(String)); if (front) await A.bringToFront();
  await A.learn("v1-62"); ok(N + "the second person goes on, and it is sent", await until(() => row(YOU).items["v1-62"])); await sleep(2500); await apart(ok, N, A, ["v1-62"]);
  if (unsent) ok(N + "it waits for the first person", (await A.others()).some((x) => x.owner === c.id(ME) && x.ids.includes("v1-61")), brief(await A.others()));
});
await stage("N. a goodbye is on in the tab that sleeps", async (box, ok) => {
  const seen = (who) => row(who).next?.life?.farewell?.seen, A = await tab(box); await enter(A, ME); const B = await tab(box); await B.saved(); await B.wait(() => app.life, 30000); await sleep(1500); await B.bringToFront();
  await B.evaluate(() => { document.dispatchEvent(new Event("click")); ((app.S.next ||= {}).life ||= {}).farewell = { wait: [{ id: 77, born: "2026-12-01", name: "Nube", kind: "sheep" }] }; app.save(); app.emit("screen", {}); }); ok("it is on", await B.wait(() => !!document.querySelector(".li-bye.words"), 30000), await B.st()); const had = seen(ME);
  await B.evaluate(() => { window.mark = 1; }); await B.freeze(true); await A.bringToFront(); await out(A); await enter(A, YOU); await sleep(11000); // longer than the scene
  await B.freeze(false); await B.bringToFront(); ok("it starts again as the second person", await again(B), await B.st().catch(String)); await A.bringToFront(); await A.learn("v1-62"); await until(() => row(YOU).items["v1-62"]); await sleep(12000); await apart(ok, "", A, ["v1-62"]);
  ok("nobody of the second person's is said goodbye to", !seen(YOU) && !row(YOU).next?.life?.farewell && !(await A.disk()).next?.life?.farewell, [had, seen(YOU)]);
});
for (const what of ["save", "look", "key"]) await stage(`B. frozen while the server answers (${what})`, async (box, ok) => {
  const N = what + ": ", A = await tab(box); await enter(A, ME); const B = await tab(box); await B.saved(); await sleep(3200); await B.bringToFront(); let hit = 0;
  if (what === "key") { await B.old(); await B.open(); } // it has to renew first
  await B.evaluate(() => { window.mark = 1; }); rules.fn = (r) => (!hit && (what === "key" ? r.url.includes("refresh_token") : r.email === ME && isRow(r) && r.method === (what === "save" ? "PATCH" : "GET")) ? (hit++, { after: 4000 }) : null);
  if (what === "key") { await B.old(); await B.goto(B.url()).catch(() => {}); await until(() => hit, 8000); } else { if (what === "save") await B.learn("v1-63"); else await B.evaluate(() => void app.cloud.sync()); await until(() => hit); }
  await B.freeze(true); await A.bringToFront(); await A.wait(() => app.cloud.user()); await out(A); await enter(A, YOU); await sleep(4500);
  await B.freeze(false); await sleep(1200); await A.learn("v1-62"); ok(N + "the second person's is sent", await until(() => row(YOU).items["v1-62"], 25000), await A.st()); await sleep(2500); await apart(ok, N, A, ["v1-62"]);
  await A.open(); await A.saved(); await apart(ok, N + "opened again, ", A, ["v1-62"]);
});
await stage("C. frozen while the account starts over", async (box, ok) => {
  const A = await tab(box); await enter(A, ME); await sleep(2500); const B = await tab(box); await B.saved(); await sleep(800); await B.freeze(true); await A.bringToFront(); await A.evaluate(() => app.cloud.eraseAccount());
  await A.evaluate(async () => { document.dispatchEvent(new Event("click")); await app.setSide("en", { to: null }); await app.begin({ name: "Zero", level: 1 }); await app.reset("home"); }); await until(() => row(ME).settings.name === "Zero");
  await B.freeze(false); await B.bringToFront(); ok("the tab that slept shows the new start too", await B.wait(() => document.body.classList.contains("ready") && app.S?.settings.name === "Zero"), await B.st().catch(String)); await sleep(3000); ok("it stays started over", row(ME).settings.name === "Zero" && !Object.keys(row(ME).items).length);
});
await stage("D. my answer should count, sent by who wrote it", async (box, ok) => {
  const say = (p, answer) => p.evaluate((answer) => app.emit("protest", { kind: "word", item: "v1-3", to_es: true, prompt: "x", expected: "y", answer, auto_ok: false }), answer), posts = (r) => r.path.endsWith("/protests") && r.method === "POST";
  const A = await tab(box); await enter(A, ME); rules.fn = (r) => (posts(r) ? { status: 503 } : null); await A.evaluate((K) => localStorage.setItem(K + "protestq", JSON.stringify([{ kind: "word", item: "v1-2", answer: "left by the old game" }])), K); await A.open(); await A.saved();
  await say(A, "by the first"); await sleep(600); await out(A); rules.fn = null; await enter(A, YOU); await say(A, "by the second"); ok("the second person's own goes out", await until(() => c.protests.some((x) => x.answer === "by the second"))); await sleep(1500);
  ok("nothing of the first goes out in the second's name", c.protests.length === 1 && c.protests[0].user_id === c.id(YOU), c.protests); ok("it waits here", (await A.get("protestq"))?.length === 2, await A.get("protestq"));
  await out(A); await enter(A, ME); ok("and goes when the first is back", await until(() => c.protests.length === 3 && c.protests.filter((x) => x.user_id === c.id(ME)).length === 2), c.protests); await sleep(400); ok("once", c.protests.length === 3 && !(await A.get("protestq"))?.length);
});

for (const [how, r] of [["written late", { before: 3000 }], ["said late", { after: 3000 }]]) await stage(`E. "saved" is only said when it is (${how})`, async (box, ok) => {
  const p = await tab(box); await enter(p, ME); await sleep(2500); rules.fn = (q) => (isRow(q) ? r : null); const wrong = []; let last = ""; const look = async (ms) => { for (const t = Date.now(); Date.now() - t < ms; await sleep(90)) { const s = await p.evaluate(() => app.cloud.status); if (s === "saved" && !has(last)) wrong.push([last, Date.now() - t]); } };
  for (const k of ["v1-41", "v1-42", "v1-43"]) { last = k; await p.learn(k); await look(1700); } for (let i = 0; i < 20 && !has("v1-41", "v1-42", "v1-43"); i++) await look(1000);
  ok(how + ": all three arrive by themselves", has("v1-41", "v1-42", "v1-43")); ok(how + ": never saved while something is missing", !wrong.length, wrong.slice(0, 4)); ok(how + ": saved at the end", await p.saved(30000));
});
await stage("F. a save fails, and something is earned during the slow second try", async (box, ok) => {
  const p = await tab(box); await enter(p, ME); await sleep(2500); let n = 0, at = 0; rules.fn = (r) => (writes(r) ? (++n === 1 ? { status: 503 } : (at ||= Date.now(), { before: 4000 })) : null);
  await p.learn("v1-44"); await p.wait(() => app.cloud.status === "waiting"); ok("it tries again by itself", await until(() => at, 30000)); await p.learn("v1-45"); ok("the first arrives", await until(() => has("v1-44"))); ok("what came meanwhile too, by itself", await until(() => has("v1-45"), 25000), await p.st()); ok("saved", await p.saved(20000));
});
await stage("G. opened while the server is down: it is sent later without a touch", async (box, ok) => {
  const p = await tab(box); await enter(p, ME); c.down = true; await p.learn("v1-46"); await sleep(600); await p.open(); await p.wait(() => app.cloud.status === "waiting"); await sleep(1000); c.down = false; ok("sent", await until(() => has("v1-46"), 30000), await p.st()); ok("saved", await p.saved());
});

const guest = async (p, name) => { await p.evaluate(async (name) => { document.dispatchEvent(new Event("click")); await app.setSide("en", { to: null }); await app.begin({ name, level: 1 }); await app.reset("home"); }, name); for (let i = 0; i < 5; i++) await p.learn(`v1-8${i}`); await p.evaluate(() => { app.pay("wb:a1:1", "first", 1); app.flush(); }); await sleep(500); };
for (const how of ["signs in", "starts"]) await stage(`H. two tabs at the welcome, a guest plays in one, somebody ${how} in the other`, async (box, ok) => {
  const A = await tab(box, { side: "" }), B = await tab(box, { side: "" }); await A.bringToFront(); await guest(A, "Guest"); if (how === "starts") await A.close(); await B.bringToFront();
  if (how === "signs in") await enter(B, ME); else await B.evaluate(async () => { document.dispatchEvent(new Event("click")); await app.setSide("en", { to: null }); await app.begin({ name: "GuestB", level: 1 }); });
  await sleep(2500); const d = await B.disk(), l = await B.others(); ok(how + ": what the guest did is kept", !!d?.items["v1-83"] || l.some((x) => x.ids.includes("v1-83")) || has("v1-83"), [d?.settings.name, brief(l)]);
  if (how === "signs in") { await B.evaluate(() => app.go("copies")); ok("and is offered", has("v1-83") || await B.wait(() => !!document.querySelector("[data-why]")), await B.st()); }
});

for (const [how, room] of [["base and own make room", true], ["not even so", false]]) await stage(`I. a full phone, signing out without a connection: ${how}`, async (box, ok) => {
  const N = how + ": ", p = await tab(box); await enter(p, ME); if (!room) await p.evaluate(() => { app.S.settings.pad = "z".repeat(2200000); }); else await p.evaluate(() => { app.S.settings.pad = "z".repeat(300000); }); await p.learn("v1-70"); await until(() => has("v1-70")); await p.saved(); c.down = true; await p.learn("v1-77"); await sleep(2000); await p.fill();
  if (!room) await p.evaluate((K) => { localStorage.removeItem(K + "own"); localStorage.removeItem(K + "base"); let s = "x".repeat(1 << 20); while (s.length > 8) { try { localStorage.setItem("fill" + s.length + Math.random(), s); } catch (e) { s = s.slice(0, s.length >> 1); } } }, K);
  await p.evaluate(() => app.go("me", { tab: "account" })); await p.wait(() => [...document.querySelectorAll("button")].some((x) => x.offsetParent && x.textContent.includes("Sign out"))); await sleep(400); await p.press("Sign out"); await p.asks("\\?"); await sleep(250); await p.press("Sign out", "dialog[open]"); await p.asks("hasn.t reached your account"); await sleep(250); await p.press("Sign out", "dialog[open]");
  if (room) { ok(N + "out", await p.wait(() => app.S === null && !app.cloud.user())); const l = await p.others(); ok(N + "the copy it promised is there", l.some((x) => x.owner === c.id(ME) && x.ids.includes("v1-77")), brief(l)); }
  else { ok(N + "it says so", await p.wait(() => /device is full/.test(document.querySelector(".toast")?.textContent || "")), await p.st()); if (!process.env.SITE) await p.screenshot({ path: "shots/sync-full.png" }); await sleep(3000); ok(N + "still signed in, everything here", await p.evaluate(() => !!app.S?.items["v1-77"] && !!app.cloud.user()) && !!(await p.disk())?.items["v1-77"]); c.down = false; ok(N + "and it is sent when it can", await until(() => has("v1-77"), 30000)); }
});

for (const [how, words] of [["Safari says Load failed", "Load failed"], ["the server says 503", ""], ["a wifi page answers", "<html>Welcome to our wifi</html>"]]) await stage(`J. opened with a key that ran out, ${how}`, async (box, ok) => {
  const N = how + ": ", p = await tab(box); await enter(p, ME); await p.evaluateOnNewDocument((words) => { const f = window.fetch; window.fetch = (u, o) => (!String(u).includes("/v1/") || window.net ? f(u, o) : words === "Load failed" ? Promise.reject(new TypeError(words)) : Promise.resolve(words ? new Response(words, { status: 200 }) : new Response("{}", { status: 503 }))); }, words);
  await p.old(); await p.open(); await sleep(1500); ok(N + "still signed in", !!(await p.st()).user, await p.st()); ok(N + "the session is still here", (await p.get("session"))?.id === c.id(ME)); await p.learn("v1-89"); await sleep(400); await p.evaluate(() => { window.net = 1; dispatchEvent(new Event("online")); }); ok(N + "sent when the connection is back", await until(() => has("v1-89"), 30000)); ok(N + "saved", await p.saved());
});
await stage("L. a key works once: two tabs, one of them late", async (box, ok) => {
  const p = await tab(box); await enter(p, ME); const q = await tab(box); await q.saved(); await sleep(2500);
  let good = "r:" + ME, n = 0, bad = 0; rules.fn = (r) => { if (!r.url.includes("refresh_token")) return null; const was = JSON.parse(r.body).refresh_token; if (was !== good) { bad++; return { status: 400, body: { error_description: "Invalid Refresh Token: Already Used" } }; } good = "r" + ++n; return { status: 200, body: { access_token: "t:" + ME, refresh_token: good, expires_in: 61, user: { id: c.id(ME), email: ME } } }; };
  for (const x of [p, q]) { await x.old(); } await p.open(); await p.saved(); await q.open(); await q.saved(); await sleep(1500); // both hold a key that is good for a second
  await p.bringToFront(); await p.learn("v1-90"); await until(() => has("v1-90")); await q.bringToFront(); await q.learn("v1-91"); ok("both go on", await until(() => has("v1-90", "v1-91"), 25000), [n, bad]); ok("nobody was signed out", !!(await p.st()).user && !!(await q.st()).user); ok("no old key was tried", !bad && n > 1, [n, bad]);
});
await stage("M. the server really refuses the key: signed out, the progress stays", async (box, ok) => {
  const p = await tab(box); await enter(p, ME); await p.old(); rules.fn = (r) => (r.url.includes("refresh_token") ? { status: 400, body: { error_description: "Invalid Refresh Token" } } : null); await p.open(); ok("signed out", await p.wait(() => !app.cloud.user())); ok("everything is here", await p.evaluate(() => Object.keys(app.S?.items || {}).length > 1)); rules.fn = null; await p.learn("v1-92"); await enter(p, ME); ok("signing in again works, and what came meanwhile is sent", await until(() => has("v1-92"), 25000), await p.st());
});
await end();
