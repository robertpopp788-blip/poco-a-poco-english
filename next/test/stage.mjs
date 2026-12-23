/* Two people, several tabs, a bad connection: the stage for sync_test.mjs (Judge I's harness, kept).
     await stage(name, async (box) => { const A = await tab(box); await enter(A, ME); … })     each on a fresh device and fresh accounts
     rules.fn = ({ method, path, email }) => ({ before, after, status, lands, lose })   the account server, slow (ms before it writes, ms before it answers), refusing, or its answer lost
     await A.freeze(true)   Chrome really freezes the page, as a phone does in a pocket: when it wakes, everything it missed arrives late and in order
   SITE=<folder>  another build than next/dist: a release made with `node switch.mjs <folder> <version>` (then K= the game's own keys), or another worktree. */
import { createServer, request } from "node:http"; import { existsSync } from "node:fs";
import { browser, check, finish, dayNow } from "./lib.mjs"; import { fakeCloud } from "./fake-cloud.mjs"; import { oldSave } from "./old-save.mjs";
export const ME = "me@test.test", YOU = "you@test.test", T = dayNow(), sleep = (n) => new Promise((r) => setTimeout(r, n));
export const c = await fakeCloud({ users: { [ME]: { password: "secret1" }, [YOU]: { password: "secret2" } } }), rules = { fn: null };
const proxy = createServer((q, s) => {
  const parts = []; q.on("data", (x) => parts.push(x)); q.on("end", async () => {
    const path = q.url.split("?")[0], body = Buffer.concat(parts), r = q.method === "OPTIONS" ? {} : rules.fn?.({ method: q.method, path, url: q.url, email: String(q.headers.authorization || "").replace("Bearer t:", ""), body: String(body) }) || {};
    const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*", "content-type": "application/json" };
    if (r.before) await sleep(r.before);
    if (r.status && !r.lands) { s.writeHead(r.status, cors); return s.end(JSON.stringify(r.body || { message: "err" })); }
    const u = new URL(c.url), out = request({ host: u.hostname, port: u.port, path: q.url, method: q.method, headers: { ...q.headers, host: u.host } }, (a) => { const b = []; a.on("data", (x) => b.push(x)); a.on("end", async () => { if (r.after) await sleep(r.after); if (r.lose) return s.destroy(); s.writeHead(r.status || a.statusCode, a.headers); s.end(Buffer.concat(b)); }); });
    out.on("error", () => s.destroy()); out.end(body);
  });
});
await new Promise((r) => proxy.listen(0, "127.0.0.1", r)); const CLOUD = `http://127.0.0.1:${proxy.address().port}`;
const B = await browser({ keep: true }), errors = [], SITE = process.env.SITE || "", released = !!SITE && !existsSync(SITE + "/next/src"); if (SITE) B.server.site = SITE;
export const K = released ? "pocoapoco." : "pocoapoco.next."; const HOME = released ? B.url.replace(/next\/$/, "") : B.url;
export const until = async (f, ms = 15000) => { for (const t = Date.now(); Date.now() - t < ms; await sleep(60)) if (await f()) return true; return false; };
export const save = (name, carrots, items) => { const S = oldSave(T); S.settings.name = name; if (items) S.items = items; S.eco.carrots = carrots; S.eco.total = carrots + 2000; S.savedAt = Date.now() - 6e5; return S; };
export const row = (who) => c.row(who) && JSON.parse(c.row(who).json), has = (...k) => k.every((x) => row(ME).items[x]);
export async function tab(box, { side = "en", go = true, asleep = false } = {}) {
  const p = await box.newPage(); await p.setViewport({ width: 390, height: 844 }); p.on("pageerror", (e) => errors.push(String(e.stack || e)));
  await p.evaluateOnNewDocument((K, s) => { if (localStorage.getItem(K + "t")) return; localStorage.setItem(K + "t", "1"); localStorage.setItem(K + "copied", "1"); if (s) localStorage.setItem(K + "side", s); }, K, side);
  p.wait = (f, ms = 12000, ...a) => p.waitForFunction(f, { timeout: ms, polling: 50 }, ...a).then(() => true, () => false);
  p.saved = (ms) => p.wait(() => app.cloud.status === "saved", ms);
  p.open = async () => { await p.goto(HOME + "?cloud=" + CLOUD, { waitUntil: "load" }); await p.wait(() => document.body.classList.contains("ready") && app.idle); await p.mouse.click(3, 3); };
  p.learn = (id) => p.evaluate((id) => { document.dispatchEvent(new Event("click")); app.S.items[id] = { box: 1, due: app.today(), seen: 1, right: 1, wrong: 0, last: app.today() }; app.save(); }, id);
  p.press = (text, inside = "body") => p.evaluate((text, inside) => { const x = [...document.querySelectorAll(inside)].flatMap((e) => [...e.querySelectorAll("button")]).find((e) => e.offsetParent && e.textContent.includes(text)); x?.click(); return !!x; }, text, inside);
  p.asks = (re, ms) => p.wait((re) => new RegExp(re).test(document.querySelector("dialog[open]")?.textContent || ""), ms, re);
  p.others = () => p.evaluate((K) => JSON.parse(localStorage.getItem(K + "others") || "[]").map((x) => ({ owner: x.owner, why: x.why, name: JSON.parse(x.json).settings?.name, ids: Object.keys(JSON.parse(x.json).items || {}) })), K);
  p.get = (k) => p.evaluate((k) => JSON.parse(localStorage.getItem(k) || "null"), K + k); p.disk = () => p.get("v1");
  p.st = () => p.evaluate((K) => ({ status: app.cloud.status, user: app.cloud.user()?.email, screen: app.current()?.name, name: app.S?.settings.name, carrots: app.S?.eco?.carrots, n: app.S && Object.keys(app.S.items).length, owner: localStorage.getItem(K + "owner") }), K);
  p.freeze = async (on) => { const s = p.cdp ||= await p.createCDPSession(); await s.send("Page.setWebLifecycleState", { state: on ? "frozen" : "active" }); };
  p.old = () => p.evaluate((K) => { const s = JSON.parse(localStorage.getItem(K + "session")); s.exp = 1; localStorage.setItem(K + "session", JSON.stringify(s)); }, K); // the key ran out an hour ago
  p.fill = () => p.evaluate(() => { let s = "x".repeat(1 << 20); while (s.length > 8) { try { localStorage.setItem("fill" + s.length + Math.random(), s); } catch (e) { s = s.slice(0, s.length >> 1); } } });
  if (go) await p.open(); return p;
}
export const enter = async (p, who, wait = true) => { await p.evaluate((m, w) => void app.cloud.signIn(m, w).catch(() => {}), who, who === ME ? "secret1" : "secret2"); if (wait) await p.saved(); };
export const out = async (p) => { await p.evaluate(() => void app.cloud.signOut({ force: true })); await p.wait(() => app.S === null && !app.cloud.user()); };
const only = process.env.ONLY;
export async function stage(name, f) {
  if (only && !name.startsWith(only)) return;
  rules.fn = null; c.down = false; c.protests = []; delete c.rows[ME]; c.set(ME, save("First", 1000), Date.now() - 6e5); c.set(YOU, save("Second", 77, { "v1-1": { box: 1, due: T, seen: 1, right: 1, wrong: 0, last: T } }), Date.now() - 5e5);
  const box = await B.browser.createBrowserContext(); try { await f(box, (s, x, more) => check(name.split(" ")[0] + " " + s, x, more)); } catch (e) { check(name + " ran", false, String(e.stack || e).slice(0, 600)); } rules.fn = null; c.down = false; await box.close().catch(() => {});
}
export const end = async () => { check("no error on any page", !errors.length, errors.slice(0, 3)); await B.done(); proxy.closeAllConnections(); proxy.close(); await c.close(); finish(); };
