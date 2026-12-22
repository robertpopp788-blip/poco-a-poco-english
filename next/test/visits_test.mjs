/* The first, second and third visit on a plain host (nothing zipped, every reply with its content-length), with the offline worker on.
   From the second visit every file comes through the worker: the screens that load their code late must still open.
   Then the worker itself, with a host that serves empty files. */
import { browser, check, finish } from "./lib.mjs";
import { oldSave } from "./old-save.mjs";
import { readFile, readdir, stat } from "node:fs/promises"; import path from "node:path"; import { NEXT } from "../build.mjs";
const T = new Date().toISOString().slice(0, 10), SCREENS = ["shop", "farm", "kitchen", "jobs", "museum", "missions", "bag", "learn", "me"];
const { page, url, done } = await browser({ keep: true, intercept: false, plain: true });
await page.goto(new URL("../manifest.json", url).href); await page.evaluate((s) => { localStorage.setItem("pocoapoco.v1", JSON.stringify(s)); localStorage.setItem("pocoapoco.side", "en"); }, oldSave(T));
const wait = (f, ...a) => page.waitForFunction(f, { timeout: 15000, polling: 100 }, ...a).then(() => true, () => false);
for (let visit = 1; visit <= 3; visit++) {
  await page.goto(url + "?sw", { waitUntil: "load" });
  check(`visit ${visit}: it opens`, await wait(() => document.body.dataset.screen === "home"));
  check(`visit ${visit}: ${visit > 1 ? "through the worker" : "the worker arrives"}`, await wait(() => !!navigator.serviceWorker.controller));
  for (const s of SCREENS) {
    await page.evaluate((s) => void app.go(s), s);
    check(`visit ${visit}: ${s} opens`, await wait((s) => { const e = document.querySelector("main .screen:last-child, .screen:last-child"); return document.body.dataset.screen === s && e && e.textContent.trim().length > 20 && !e.classList.contains("failed"); }, s), page.errors.splice(0).slice(0, 2));
  }
}
check("nothing went wrong on the page", !page.errors.length, page.errors.slice(0, 3));
await done();
// The build
const empty = []; for (const f of await readdir(path.join(NEXT, "dist"), { recursive: true })) { const st = await stat(path.join(NEXT, "dist", f)); if (st.isFile() && !st.size) empty.push(f); }
check("no empty file in the build", !empty.length, empty);
// The worker with a host that serves empty files
const src = await readFile(path.join(NEXT, "sw.js"), "utf8"), store = new Map(), ears = {}, asked = [];
const cache = { match: async (u) => store.get(String(u))?.clone(), put: async (u, r) => void store.set(String(u), r), delete: async (u) => store.delete(String(u)), keys: async () => [...store.keys()] };
const reply = (body) => new Response(body, { status: 200, headers: { "content-length": String(body.length) } });
let host = () => reply("x");
const self = { location: new URL("https://a.test/next/sw.js"), addEventListener: (n, f) => (ears[n] = f), skipWaiting() {}, clients: { claim() {} } };
new Function("self", "location", "caches", "fetch", "setTimeout", src)(self, self.location, { open: async () => cache, match: cache.match, keys: async () => [], delete: async () => true }, async (u) => { asked.push(String(u)); return host(String(u)); }, (f) => f());
const ask = async (u) => { let out; const more = []; ears.fetch({ request: { method: "GET", url: "https://a.test" + u, headers: new Headers(), mode: "cors" }, respondWith: (p) => (out = p), waitUntil: (p) => more.push(p) }); const r = await out; await Promise.all(more); return r; };
host = () => reply(""); let r = await ask("/next/dist/c/chunk-AAAAAAAA.js");
check("an empty chunk is passed on after three tries", r.ok && asked.length === 3, asked); check("and not kept", !store.size);
check("an empty picture is refused", await ask("/art/a1/apple.jpg").then(() => false, () => true));
asked.length = 0; host = (u) => reply(/r=1/.test(u) ? "export{};" : ""); r = await ask("/next/dist/c/chunk-BBBBBBBB.js");
check("a chunk that was empty by mistake is asked for again and kept", (await r.text()) === "export{};" && asked.length === 2 && store.size === 1, asked);
host = () => reply(""); const jobs = []; ears.install({ waitUntil: (p) => jobs.push(p) });
check("a worker whose page comes empty does not install", await Promise.all(jobs).then(() => false, (e) => /next\/$|manifest/.test(e.message)));
finish();
