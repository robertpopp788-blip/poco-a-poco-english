/* Test helpers.
     const { mod, storage, close } = await load("src/core/app.js", { storage: { "pocoapoco.v1": json }, now: "2026-12-21T10:00" })
        bundles a module like the real build and runs it in node with a tiny fake page. mod = its exports.
     const { page, url, done } = await browser({ width: 390, height: 844, storage })     real Chrome on its own server. The live cloud is
        blocked: any request that leaves this machine fails the test. page.errors = what went wrong on the page.
     check(name, condition)   finish()      dayNow(): today, by the clock the test runs on (CLOCK=..., clock.mjs) */
import { windAll } from "./clock.mjs"; export { dayNow, wind } from "./clock.mjs";
import * as esbuild from "esbuild";
import { createRequire } from "node:module";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { existsSync } from "node:fs";
import { NEXT, options } from "../build.mjs";
import { serve } from "../dev.mjs";

const TMP = path.join(NEXT, "test/.tmp"); await mkdir(path.join(NEXT, "shots"), { recursive: true }); // where tests put their pictures
export function fakeStorage(init = {}) {
  const m = new Map(Object.entries(init).map(([k, v]) => [k, typeof v === "string" ? v : JSON.stringify(v)]));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => void m.set(k, String(v)), removeItem: (k) => void m.delete(k), clear: () => m.clear(), key: (i) => [...m.keys()][i], get length() { return m.size; }, dump: () => Object.fromEntries(m) };
}
let n = 0;
/* Several modules at once: load(["src/a.js", "src/b.js"]) gives { mods: [a, b] } sharing the same state. */
export async function load(files, { storage = {}, now, fetch, preview = true, globals = {} } = {}) {
  const list = [].concat(files), id = `${process.pid}-${++n}`, dir = path.join(TMP, id);
  await mkdir(dir, { recursive: true });
  const entry = list.map((f, i) => `export * as m${i} from ${JSON.stringify("./" + f)};`).join("\n");
  const o = options({ stdin: { contents: entry, resolveDir: NEXT, loader: "js" }, outfile: path.join(dir, "b.mjs"), platform: "neutral", logLevel: "error" });
  // Play as the finished game (after the switch) instead of the preview
  if (!preview) o.plugins = [{ name: "live", setup(b) { b.onLoad({ filter: /[\\/]core[\\/]mode\.js$/ }, () => ({ contents: 'export const PREVIEW = false; export const VERSION = "test";', loader: "js" })); } }, ...o.plugins];
  await esbuild.build(o);
  const store = fakeStorage(storage), g = globalThis, RealDate = Date;
  const define = (k, v) => Object.defineProperty(g, k, { value: v, configurable: true, writable: true });
  define("localStorage", store); define("sessionStorage", fakeStorage()); define("window", g);
  if (now) { const shift = () => new RealDate(now).getTime(); define("Date", class extends RealDate { constructor(...a) { a.length ? super(...a) : super(shift()); } static now() { return shift(); } }); }
  define("fetch", fetch || (() => Promise.reject(new Error("no network in tests"))));
  for (const k in globals) define(k, globals[k]);
  const m = await import(pathToFileURL(path.join(dir, "b.mjs")).href);
  await rm(dir, { recursive: true, force: true });
  const mods = list.map((_, i) => m["m" + i]);
  return { mod: mods[0], mods, storage: store, setNow: (t) => define("Date", class extends RealDate { constructor(...a) { a.length ? super(...a) : super(new RealDate(t).getTime()); } static now() { return new RealDate(t).getTime(); } }), close: () => define("Date", RealDate) };
}

const MAIN = "C:/Users/rober/.t3/projects/poco-a-poco/dev/";
/* The page believes it is that moment, and its clock goes on from there: before the first goto. */
export const clock = (page, at) => page.evaluateOnNewDocument((t) => { const R = Date, d = new R(t).getTime() - R.now(); window.Date = class extends R { constructor(...a) { a.length ? super(...a) : super(R.now() + d); } static now() { return R.now() + d; } }; }, at);
export async function browser({ width = 390, height = 844, storage = {}, slow = false, throttle = 1, path: at = "", keep = false, intercept = true, plain = false } = {}) {
  const require = createRequire(existsSync(MAIN) ? MAIN : import.meta.url), puppeteer = require("puppeteer-core");
  const chrome = process.env.CHROME || ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe"].find((f) => existsSync(f));
  const server = await serve(8300 + (process.pid % 500), { slow, plain });
  const b = await puppeteer.launch({ executablePath: chrome, headless: true, args: ["--no-first-run", "--mute-audio", "--enable-unsafe-swiftshader", "--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1"] });
  windAll(b); const stop = (e) => { console.log("STOPPED " + (e?.stack || e)); b.process()?.kill(); process.exit(1); }; // never leave a Chrome behind
  process.on("uncaughtException", stop); process.on("unhandledRejection", stop);
  const page = await b.newPage(); page.errors = []; page.outside = [];
  await page.setViewport({ width, height, isMobile: width < 700, hasTouch: width < 700, deviceScaleFactor: width < 700 ? 2 : 1 });
  page.on("pageerror", (e) => page.errors.push(String(e.stack || e))); page.on("console", (m) => { if (m.type() === "error") Promise.all(m.args().map((a) => a.evaluate((x) => (x instanceof Error ? x.stack : String(x))).catch(() => ""))).then((x) => page.errors.push((x.join(" ") || m.text()) + " " + (m.location()?.url || ""))); });
  if (intercept) await page.setRequestInterception(true);
  if (intercept) page.on("request", (r) => { const u = r.url(); if (/^(data|blob):/.test(u) || /^http:\/\/127\.0\.0\.1:/.test(u)) r.continue(); else { page.outside.push(u); r.abort(); } });
  if (Object.keys(storage).length) await page.evaluateOnNewDocument((s) => { if (sessionStorage.getItem("seeded")) return; sessionStorage.setItem("seeded", "1"); for (const k in s) localStorage.setItem(k, s[k]); }, Object.fromEntries(Object.entries(storage).map(([k, v]) => [k, typeof v === "string" ? v : JSON.stringify(v)])));
  if (throttle > 1) await page.emulateCPUThrottling(throttle);
  if (!keep) await page.goto(server.url + at, { waitUntil: "load" });
  return { page, url: server.url, server, browser: b, done: async () => { await b.close(); await server.close(); } };
}
let bad = 0, good = 0;
export function check(name, ok, more) { if (process.env.LOUD) console.log((ok ? "ok   " : "FAIL ") + name); if (ok) good++; else { bad++; console.log("FAIL " + name + (more !== undefined ? "  " + (typeof more === "string" ? more : JSON.stringify(more)) : "")); } return ok; }
export function finish() { console.log(`${bad ? "FAILED" : "ok"}: ${good} passed, ${bad} failed`); process.exitCode = bad ? 1 : 0; }
