/* node next/test/fuzz.mjs [games] [seed]   Random lives of one account: two or three devices, some with a wrong clock, the remake and pages of v90 left
   open side by side, no connection for days, saves that arrive without an answer or never arrive, a person who picks an island when asked. The real
   core (state, cloud, tabs, copies, merge, the island's rules) runs in a small page of its own per opening, on a clock that is only thought.
   Afterwards everybody opens the game online, and then: everything learned is there, every payment came once, everybody who was fed, watered or given
   a meal still is, and all devices hold the same. A game that fails prints its seed: run it again with  fuzz.mjs 1 <seed>  (and LOUD=1). */
import { readFileSync } from "node:fs"; import * as esbuild from "esbuild"; import vm from "node:vm"; import path from "node:path"; import { pathToFileURL } from "node:url";
import { NEXT, options } from "../build.mjs"; import { oldSave } from "./old-save.mjs";
import { lived } from "../src/core/care.js";
const DAY = 864e5, LOUD = process.env.LOUD, START = Date.parse("2026-12-21T17:00:00Z"), ME = "00000000-0000-4000-8000-000000000001";
const o = options({ stdin: { contents: `export * as St from "./src/core/state.js"; export { cloud, startCloud } from "./src/core/cloud.js"; export * as eco from "./src/core/eco.js"; export * as bus from "./src/core/bus.js"; export * as copies from "./src/core/copies.js"; export * as M from "./src/core/merge.js"; export * as half from "./src/learn/boards/half.js"; export const tabs = () => import("./src/core/tabs.js");`, resolveDir: NEXT, loader: "js" }, format: "iife", globalName: "G", write: false, platform: "neutral", logLevel: "error" });
const swap = (re, contents) => ({ name: "swap" + re, setup(b) { b.onLoad({ filter: re }, () => ({ contents, loader: "js", resolveDir: path.join(NEXT, "src/core") })); } });
const HALF = readFileSync(path.join(NEXT, "src/learn/boards/half.js"), "utf8").replace(/^import app from.*$/m, 'import * as St from "./state.js"; const app = { get S() { return St.state.S; }, side: "en", save: St.save };'); // the real one, on this stand-in
o.plugins = [swap(/[\\/]boards[\\/]half\.js$/, HALF), swap(/[\\/]core[\\/]mode\.js$/, 'export const PREVIEW = false; export const VERSION = "test";'), swap(/[\\/]core[\\/]router\.js$/, "export const current = () => null; export const reset = async () => {};"), swap(/[\\/]packs[\\/]rules\.js$/, 'import "../life/rules/index.js";'), swap(/[\\/]next[\\/]\.\.[\\/]realtime\.js$|[\\/]packs[\\/]live\.js$/, ""), ...o.plugins];
const code = new vm.Script((await esbuild.build(o)).outputFiles[0].text, { filename: "game.js" }), tick = () => new Promise((r) => setImmediate(r));

export async function game(seed) {
  let x = (seed * 2654435761) >>> 0 || 1; const rnd = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }, int = (n) => Math.floor(rnd() * n), pick = (l) => l[int(l.length)];
  let now = START, timers = [], seq = 0; let spent = 0, asked = 0, needless = 0; const cared = [], errors = [], island = new Set(), log = [], say = (...a) => { log.push(a.join(" ")); if (LOUD) console.log(new Date(now).toISOString().slice(5, 19), ...a); };
  /* ---------- the thought clock ---------- */
  const settle = async (n = 6) => { for (let i = 0; i < n; i++) await tick(); };
  async function pass(ms) { const end = now + ms; for (;;) { const t = timers.filter((t) => t.at <= end && !t.page?.gone).sort((a, b) => a.at - b.at || a.id - b.id)[0]; if (!t) break; now = Math.max(now, t.at); if (t.every) t.at = now + t.every; else timers.splice(timers.indexOf(t), 1); t.fn(); await settle(3); } timers = timers.filter((t) => !t.page?.gone); now = end; }
  /* ---------- the account ---------- */
  let row = null; const guard = rnd() < 0.5, must = new Map(), acts = []; // must: what has to be there in the end
  const stamp = () => new Date(now + 1e-3 * ++seq).toISOString().replace("Z", "+00:00"), rev = (j) => JSON.parse(j).next?.rev;
  const put = (body) => { if (guard && row && rev(row.json) != null && (rev(body.json) || 0) < rev(row.json)) return false; row = { json: body.json, at: body.at, updated: body.updated || stamp() }; return true; };
  function server(url, q = {}) {
    const u = new URL(url), p = u.pathname, body = q.body ? JSON.parse(q.body) : null, cut = (r) => Object.fromEntries((u.searchParams.get("select") || "json,at,updated").split(",").map((k) => [k, r[k]])), m = q.method || "GET";
    if (p !== "/rest/v1/progress") return p.endsWith("is_admin") ? false : [];
    if (m === "GET") return row ? [cut(row)] : [];
    if (m === "PATCH") { const hit = row && ["at", "updated"].every((k) => (u.searchParams.get(k) || "").replace(/^eq\./, "") === String(row[k])); return hit && put({ ...body, updated: body.updated }) ? [cut(row)] : []; }
    if (/ignore-duplicates/.test(q.headers?.Prefer) && row) return []; put(body); return [cut(row)];
  }
  /* What is in a save: the acts whose traces it has. What v90 wrote counts from the moment the remake could see it. */
  const traces = { learn: (S, a) => (S.items[a.id]?.seen || 0) >= 1, first: (S, a) => !!S[a.lvl]?.bests?.[a.n + ":tap"] };
  const witness = (j) => { if (!j) return; const S = JSON.parse(j); for (const a of acts) if (!must.has(a) && a.old && traces[a.kind]?.(S, a)) must.set(a, true); for (const c of cared) if (!c.sure && c.old && shows(S, c)) c.sure = true; };
  const plot = (S, c) => S.eco.crops?.farms?.milpa?.plots?.[c.i], shows = (S, c) => (c.kind === "meal" ? S.eco.pets.owned.some((x) => x.id === c.id && x.through >= c.through) : c.kind === "water" ? plot(S, c)?.planted === c.planted && (plot(S, c).wet || "") >= c.wet : S.eco.farm.date === c.day && JSON.stringify(S.eco.farm.pens.coop) === JSON.stringify(c.pen));
  /* ---------- a device ---------- */
  const device = (name, off) => {
    const d = { name, off, disk: new Map(), pages: [], online: true, lose: 0 };
    d.store = (page) => ({ getItem: (k) => (d.disk.has(k) ? d.disk.get(k) : null), removeItem: (k) => { const was = d.disk.get(k); if (d.disk.delete(k)) d.tell(page, k, was, null); }, setItem: (k, v) => { const was = d.disk.get(k) ?? null; v = String(v); if (was !== v) { d.disk.set(k, v); d.tell(page, k, was, v); } } });
    d.tell = (from, key, oldValue, newValue) => { for (const p of d.pages) if (p !== from && p.hear) timers.push({ id: ++seq, at: now + 2, page: p, fn: () => p.hear({ key, oldValue, newValue }) }); };
    d.disk.set("pocoapoco.session", JSON.stringify({ access: "a", refresh: "r", exp: START + 900 * DAY, id: ME, email: "me@test.test" })); d.disk.set("pocoapoco.side", "en"); d.disk.set("pocoapoco.me", "girl");
    d.fetch = async (url, q) => {
      await null; if (!d.online) throw new TypeError("no connection"); const fate = d.lose && q?.method && q.method !== "GET" && rnd() < d.lose ? (rnd() < 0.5 ? "never" : "mute") : "";
      if (fate === "never") throw new TypeError("lost"); const a = server(url, q); if (fate === "mute") { say(name, "a save arrived without an answer"); throw new TypeError("lost answer"); }
      if (!q?.method && /json/.test(url)) witness(row?.json); return { ok: true, status: 200, text: async () => JSON.stringify(a), json: async () => a };
    };
    return d;
  };
  const clockOf = (d) => class extends Date { constructor(...a) { a.length ? super(...a) : super(now + d.off); } static now() { return now + d.off; } };
  function later(page, fn, ms, every) { const t = { id: ++seq, at: now + (ms || 0), page, fn, every }; timers.push(t); return t.id; }
  async function open(d) { // the remake
    witness(d.disk.get("pocoapoco.v1")); const p = { d, gone: false }, listen = {}, doc = {}; d.pages.push(p);
    const on = (to) => (e, f) => (to[e] ||= []).push(f), document = { hidden: false, addEventListener: on(doc), querySelector: () => null, body: { classList: { contains: () => false }, dataset: {} } };
    const g = { console: LOUD ? console : { log() {}, warn() {}, info() {}, error: (...a) => p.errors.push(a.map((x) => x?.stack || x).join(" ")) }, localStorage: d.store(p), document, addEventListener: on(listen), location: { search: "", href: "http://x/", hostname: "x", hash: "", origin: "http://x", pathname: "/" }, history: { replaceState() {} }, navigator: { onLine: true }, fetch: d.fetch, URL, URLSearchParams, setTimeout: (f, ms) => later(p, f, ms), setInterval: (f, ms) => later(p, f, ms, ms), clearTimeout: (id) => { timers = timers.filter((t) => t.id !== id); }, clearInterval: () => {}, Date: clockOf(d), performance: { now: () => now }, structuredClone, TextEncoder, TextDecoder, AbortController };
    p.errors = []; g.window = g.self = g; vm.createContext(g); code.runInContext(g); const G = p.G = vm.runInContext("G", g); p.g = g; g.POCO_CONFIG = { url: "http://account", key: "k" };
    p.hear = (e) => { if (e.key.startsWith("pocoapoco")) (listen.storage || []).forEach((f) => f(e)); }; p.touch = () => (doc.pointerdown || []).forEach((f) => f({}));
    p.close = () => { (listen.pagehide || []).forEach((f) => f()); p.gone = true; d.pages = d.pages.filter((q) => q !== p); };
    G.St.load(); if (G.St.visited()) { await G.tabs(); G.St.save({ quiet: true }); G.St.flush(); } await G.eco.needEco(); await G.tabs(); G.startCloud(); await settle(12); await pass(300); await settle(12); await choose(p); return p;
  }
  async function choose(p) { const c = p.G.cloud.choice; if (!c) return; asked++; if (island.size < 2) needless++; if (rnd() < 0.8 || p.last) { const side = pick(["mine", "theirs"]); say(p.d.name, "picks", side); p.G.cloud.pick(side); await settle(12); await pass(200); } }
  async function page90(d) { // v90: reads once, then writes its own copy over whatever is there
    const p = { d, old: true, gone: false, S: JSON.parse(d.disk.get("pocoapoco.v1") || "null"), store: d.store(null), errors: [] }; p.store = d.store(p); d.pages.push(p); if (!p.S) { p.S = null; }
    if (d.online && row) { const r = JSON.parse(row.json); if (!p.S || (r.savedAt || 0) > (p.S.savedAt || 0)) { p.S = r; p.store.setItem("pocoapoco.v1", JSON.stringify(r)); } } p.sync = d.online; if (!p.S) p.S = JSON.parse(JSON.stringify(first));
    p.save = () => { p.S.savedAt = now + d.off; p.store.setItem("pocoapoco.v1", JSON.stringify(p.S)); clearTimeout(p.t); timers = timers.filter((t) => t.id !== p.t); if (p.sync) p.t = later(p, () => { d.fetch("http://account/rest/v1/progress", { method: "POST", headers: { Prefer: "resolution=merge-duplicates" }, body: JSON.stringify({ json: JSON.stringify(p.S), at: p.S.savedAt }) }).catch(() => {}); }, 1500); };
    p.close = () => { p.gone = true; d.pages = d.pages.filter((q) => q !== p); }; return p;
  }
  /* ---------- what she does ---------- */
  const dayOf = (d) => { const t = new Date(now + d.off); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`; };
  let n = 0; const halves = new Map(), ended = new Set(); // boards left half way: id -> { name, n: tiles won }, and those that are over
  function act(p) {
    const { d } = p, S = p.old ? p.S : p.G.St.state.S, today = dayOf(d), W = p.old ? rules : p.g, e = S?.eco; if (!S || p.gone) return; if (!p.old) p.touch(); else rulesDay(S, today);
    const save = () => (p.old ? p.save() : p.G.St.save()), did = () => island.add(p), what = pick(["learn", "learn", "first", "first", "same", "again", "buy", "hens", "meal", "water", "feedbag", "goal", "half", "half", "half"]), note = (a) => { a.old = !!p.old; a.by = d.name; acts.push(a); if (!p.old) must.set(a, true); say(d.name, p.old ? "v90" : "remake", what, a.id || a.thing || "", a.lvl || "", a.n || ""); };
    if (what === "learn") { const id = "v2-" + ++n; S.items[id] = { box: 1, due: today, seen: 1, right: 1, wrong: 0, last: today }; note({ kind: "learn", id }); return save(); }
    if (what === "first" || what === "same") { // "same": a board another device may have finished too
      const lvl = "c1", k = what === "same" ? 2 + int(4) : 10 + ++n, B = (S[lvl] ||= { bests: {} }).bests ||= {}; if (B[k + ":tap"]) return; const acc = pick([0.5, 0.9, 1]), pay = 30 + Math.round(10 * acc);
      B[k + ":tap"] = { pct: Math.round(acc * 100), secs: 50, at: today }; if (p.old) { const D = e.day?.date === today ? e.day : (e.day = { date: today, earned: 0, runs: {}, paid: {} }), key = `en:wb:${lvl}:${k}`; D.runs[key] = (D.runs[key] || 0) + 1; D.earned += pay; e.carrots += pay; e.total += pay; } else p.G.eco.pay(`wb:${lvl}:${k}`, "first", acc);
      note({ kind: "first", lvl, n: k, pay }); return save(); }
    if (what === "half") { // a board of four tiles, one more each time; the fourth ends it, as learn/boards/play.js and report.js do. Other devices may have the same one
      if (p.old) return; const H = p.G.half, k = 90 + int(4), name = "h" + k, was = H.half(name), id = was?.id || H.newId(), won = [...(was?.won || []), ["t" + (was?.won.length || 0), 1]];
      if (was && rnd() < 0.1) { H.drop(name, id); ended.add(id); return say(d.name, "starts over", name, id); }
      halves.set(id, { name, n: Math.max(halves.get(id)?.n || 0, won.length), d }); say(d.name, "half", name, id, won.length);
      if (won.length < 4) return H.keep(name, { id, x: { set: "words", mode: "tap", title: name, pics: [] }, params: {}, total: 4, q: Array.from({ length: 4 - won.length }, (_, i) => ["q" + i, 0]), won }, "en");
      H.drop(name, id); ended.add(id); const B = (S.c1 ||= { bests: {} }).bests ||= {}, first = !B[k + ":tap"]; B[k + ":tap"] ||= { pct: 100, secs: 50, at: today }; p.G.eco.pay(`wb:c1:${k}`, first ? "first" : "again", 1); if (first) note({ kind: "first", lvl: "c1", n: k, pay: 40 }); return save(); }
    if (what === "again") { if (p.old) return; const r = p.G.eco.pay("lesson:grammar", "again"); if (r.amount) say(d.name, "again"); return; }
    if (what === "goal") { if (p.old || rnd() < 0.5) return; const w = p.G.M && today, st = S.mission ||= {}, m = (st.en ||= {}), start = monday(w); if (m.w?.start !== start) m.w = { start, from: today, days: [], list: [{ id: "learn3", goal: 1, pay: 25, n: 1, ev: "lesson", done: today }] }; const it = m.w.list[0]; if (it.got) return; it.got = true; if (p.G.eco.isPaid(p.G.eco.goalName("w", it.id))) return save(); e.carrots += 25; e.total += 25; note({ kind: "goal", id: "w" + start, pay: 25 }); p.G.bus.emit("goal", { type: "claim", id: it.id, which: "w", n: 25 }); return save(); }
    if (what === "buy") { const id = pick(["bench", "lantern", "table"]); if (e.carrots < 30) return; e.carrots -= 30; e.inv[id] = (e.inv[id] || 0) + 1; spent += 30; did(); say(d.name, p.old ? "v90" : "remake", "buys", id); return save(); }
    if (what === "feedbag") { if (e.carrots < 20) return; e.carrots -= 20; e.farm.feed += 10; spent += 20; did(); say(d.name, "buys feed"); return save(); }
    if (what === "hens") { const pen = e.farm?.pens?.coop; if (!pen?.animals.length || !e.farm.feed) return; if (!W.POCO_FARM.fill(e, "coop")) return; cared.push({ sure: !p.old, n: lived(S), kind: "hens", old: !!p.old, d, p, day: e.farm.date, pen: JSON.parse(JSON.stringify(pen)) }); say(d.name, p.old ? "v90" : "remake", "feeds the hens", JSON.stringify(pen.animals.map((a) => a.hunger)), pen.stock); return save(); }
    if (what === "meal") { const pet = pick(e.pets?.owned || []); if (!pet || !W.POCO_PETS.feed(e, pet.id, today)) return; spent += 3; cared.push({ sure: !p.old, n: lived(S), kind: "meal", old: !!p.old, d, p, id: pet.id, through: pet.through }); say(d.name, p.old ? "v90" : "remake", "gives a meal", pet.id, pet.through); return save(); }
    if (what === "water") { const l = e.crops?.farms?.milpa?.plots || [], i = l.findIndex((q) => q && !q.dead); if (i < 0 || !W.POCO_CROPS.water(e, "milpa:" + i, today)) return; cared.push({ sure: !p.old, n: lived(S), kind: "water", old: !!p.old, d, p, i, planted: l[i].planted, wet: l[i].wet }); say(d.name, p.old ? "v90" : "remake", "waters", i, l[i].wet); return save(); }
  }
  const monday = (k) => { const t = Date.parse(k) / DAY; return new Date((t - ((t + 3) % 7)) * DAY).toISOString().slice(0, 10); };
  const rulesDay = (S, today) => { rules.POCO_JOBS?.sync(S.eco, today); rules.POCO_FARM.sync(S.eco, today); rules.POCO_CROPS.sync(S.eco, today); rules.POCO_PETS.sync(S.eco, today, "en"); };
  const look = () => { if (LOUD) { const f = (j) => { if (!j) return "-"; const S = JSON.parse(j); return `${S.eco.total - base}${S.next?.by === S.savedAt ? "" : "v"} did${S.next?.did || 0} isle${(S.next?.isle || 0) % 1e6} ${S.eco.farm.date.slice(5)}:${S.eco.farm.pens.coop.stock}:${S.eco.farm.pens.coop.animals.map((a) => a.hunger)} n${lived(S)} bag${S.eco.farm.feed} ${S.eco.pets.owned.map((x) => x.through.slice(5))} [${Object.keys(S.c1?.bests || {}).map((k) => k.split(":")[0]).filter((k) => k !== "tap")}]`; }; console.log("      row", f(row?.json), ...D.map((d) => "| " + d.name + " " + f(d.disk.get("pocoapoco.v1")))); } };
  /* ---------- a life ---------- */
  const first = JSON.parse(JSON.stringify(seedSave)); first.savedAt = START - 3 * 36e5; row = { json: JSON.stringify(first), at: first.savedAt, updated: stamp() };
  const base = first.eco.total, D = Array.from({ length: 2 + int(2) }, (_, i) => device("ABC"[i], rnd() < 0.6 ? 0 : pick([-3 * DAY, -DAY, -9 * 36e5, 7 * 36e5, DAY, 40 * DAY, -200 * DAY]))); for (const d of D) if (rnd() < 0.7) d.disk.set("pocoapoco.v1", JSON.stringify(first));
  const late = rnd() < 0.7, steps = 14 + int(26);
  for (let i = 0; i < steps; i++) {
    const d = pick(D), r = rnd(), olds = d.pages.filter((p) => p.old), news = d.pages.filter((p) => !p.old);
    if (r < 0.08) { d.online = !d.online; say(d.name, d.online ? "online" : "offline"); if (d.online) for (const p of news) p.G.cloud.sync(); }
    else if (r < 0.13) d.lose = d.lose ? 0 : 0.6;
    else if (r < 0.2 && late && olds.length < 1) { await page90(d); say(d.name, "opens v90"); }
    else if (r < 0.27 && d.pages.length) { const p = pick(d.pages); say(d.name, "closes", p.old ? "v90" : "the remake"); p.close(); }
    else if (r < 0.42) { if (!news.length || (rnd() < 0.2 && news.length < 2)) { say(d.name, "opens the remake"); await open(d); } }
    else if (d.pages.length) { const p = pick(d.pages); if (!p.old) await choose(p); for (let k = 1 + int(3); k--;) { act(p); await pass(pick([50, 400, 4000])); } }
    look();
    await pass(pick([200, 2000, 5000, 60000, 36e5, 8 * 36e5, rnd() < 0.3 ? DAY : 5000])); await settle(4);
  }
  /* Everybody comes home: v90 is closed for good (its last save on this device still waits there), every device opens the remake with a connection */
  for (const d of D) for (const p of d.pages.slice()) { if (p.G) { await pass(400); errors.push(...p.errors); } p.close(); }
  for (const d of D) { d.online = true; d.lose = 0; }
  for (let round = 0; round < 3; round++) for (const d of D) { const p = await open(d); p.last = true; for (let k = 0; k < 6; k++) { await choose(p); await pass(3000); } errors.push(...p.errors); p.close(); await pass(2000); if (LOUD) console.log(d.name, "comes home", dayOf(d)); look(); }
  /* ---------- and now ---------- */
  const bad = [], S = JSON.parse(row.json), all = D.map((d) => JSON.parse(d.disk.get("pocoapoco.v1"))), list = [...must.keys()];
  /* An old page wrote over the account while she hadn't answered yet: what was there waits under "Your other progress" on the phone that asked */
  const aside = D.flatMap((d) => JSON.parse(d.disk.get("pocoapoco.others") || "[]").map((x) => { try { return JSON.parse(x.json); } catch (e) { return null; } })).filter(Boolean); let saved = 0;
  for (const a of list.slice()) if (a.old && traces[a.kind] && !traces[a.kind](S, a) && aside.some((x) => traces[a.kind](x, a))) { list.splice(list.indexOf(a), 1); saved++; }
  for (const a of list) if (traces[a.kind] && !traces[a.kind](S, a)) bad.push(`${a.by} ${a.old ? "v90" : "remake"} ${a.kind} ${a.id || a.lvl + ":" + a.n} is lost`);
  /* A goal of a week long gone (a clock months behind) that v90, which names nothing, may have taken in its time: nobody can tell, and then it is not paid again */
  const pays = new Map(); for (const a of list) if (a.pay) { const k = a.kind + (a.lvl || "") + (a.n || a.id), was = pays.get(k) || [Infinity, 0]; pays.set(k, [Math.min(was[0], a.kind === "goal" && a.id < "w2026-11" ? 0 : a.pay), Math.max(was[1], a.pay)]); }
  const lo = [...pays.values()].reduce((a, x) => a + x[0], 0), hi = [...pays.values()].reduce((a, x) => a + x[1], 0), again = (S.next?.pays || []).filter((x) => /^again/.test(x[0])).length, got = S.eco.total - base;
  if (got < lo) bad.push(`carrots lost: ${got} of ${lo}`); if (got > hi + again) bad.push(`paid twice: ${got}, not ${hi + again}`); if (S.eco.carrots < first.eco.carrots + lo - spent || S.eco.carrots < 0) bad.push(`the purse: ${S.eco.carrots}`);
  all.forEach((x, i) => { if (x.eco.total !== S.eco.total || Object.keys(x.items).length !== Object.keys(S.items).length) bad.push(`device ${D[i].name} holds something else: ${x.eco.total} / ${S.eco.total}`); });
  /* A board left half way: over is over on every device; one that nobody ended is still there, as far as anybody got with it */
  for (const [i, X] of [S, ...all].entries()) for (const h of Object.values(X.next?.half?.en || {})) if (ended.has(h.id)) bad.push(`a finished board is back (${i ? D[i - 1].name : "account"}): ${h.id}`);
  if (D.every((d) => Math.abs(d.off) <= DAY)) for (const [id, h] of halves) if (!ended.has(id) && [...halves.values()].filter((x) => x.name === h.name).length === 1 && !((S.next?.half?.en?.[h.name]?.won.length || 0) >= h.n)) bad.push(`a board left half way is lost: ${h.name} ${id}, ${S.next?.half?.en?.[h.name]?.won.length || 0} of ${h.n}`);
  /* Fed is fed: nobody is worse off than the day after that meal, thought forward by the rules */
  const far = Math.max(...D.map((d) => Date.parse(dayOf(d)) / DAY), Date.parse(S.eco.farm.date) / DAY), num = (k) => Date.parse(k) / DAY;
  for (const c of cared.filter((c) => c.sure)) {
    const who = `${c.d.name} ${c.old ? "v90" : "remake"}`;
    if (c.kind === "meal") { const q = S.eco.pets.owned.find((x) => x.id === c.id); if ((q ? q.through < c.through : true) && far - num(c.through) < 3) bad.push(`the meal of ${c.id} (${who}) is lost: ${q?.through} < ${c.through}`); }
    if (c.kind === "water") { const q = plot(S, c); if (q && q.planted === c.planted ? (q.wet || "") < c.wet || (q.dead && far - num(c.wet) < 3) : far - num(c.wet) < 3) bad.push(`the water (${who}) is lost: ${JSON.stringify(q)} < ${c.wet}`); }
    if (c.kind === "hens" && !D.some((d) => d.off > 2 * DAY)) { // on a phone that is weeks ahead they really lived those weeks, and ate
      const pen = JSON.parse(JSON.stringify(c.pen)), days = c.n === null ? Math.max(num(S.eco.farm.date) - num(c.day), lived(S)) : lived(S) - c.n, now = S.eco.farm.pens.coop; if (days < 0) continue;
      for (let i = 0; i < days; i++) { for (const a of pen.animals.slice().sort((x, y) => y.hunger - x.hunger)) { if (pen.stock > 0) { pen.stock--; a.hunger = 0; } else a.hunger++; } pen.animals = pen.animals.filter((a) => a.hunger < 3); }
      if (now.stock < pen.stock) bad.push(`the hens' food (${who}) is lost: ${now.stock} < ${pen.stock}`);
      for (const a of pen.animals) { const q = now.animals.find((x) => x.name === a.name && x.born === a.born); if (!q || q.hunger > a.hunger) bad.push(`${a.name} went hungry although fed (${who}): ${q?.hunger} > ${a.hunger}`); }
    }
  }
  return { seed, bad, saved, log, asked, needless, fed: cared.filter((c) => c.sure).length, errors, S, cared, must: list.length, D, base: first };
}
/* The rules alone, for v90's pages, and a save everybody starts from: hens, a companion, a field. */
const rg = { console, setTimeout, clearTimeout, AbortController, Date, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, document: { addEventListener() {}, body: { classList: { contains: () => false } } }, addEventListener() {}, location: { search: "", href: "http://x/" }, navigator: {}, URL, URLSearchParams, fetch: async () => { throw new Error(); } }; rg.window = rg.self = rg; vm.createContext(rg);
{ const r = options({ stdin: { contents: 'import "./src/life/rules/index.js"', resolveDir: NEXT, loader: "js" }, format: "iife", write: false, platform: "neutral", logLevel: "error" }); vm.runInContext((await esbuild.build(r)).outputFiles[0].text, rg); }
const rules = rg, seedSave = oldSave("2026-12-21"); { const e = seedSave.eco; e.crops = { date: "2026-12-21", farms: { milpa: { plots: [{ crop: "corn", grown: 0, dry: 0, wet: null, planted: "2026-12-21" }, null, null], sprinkler: 3, since: "2026-12-01" } }, harvested: {} }; rules.POCO_FARM.sync(e, "2026-12-21"); rules.POCO_CROPS.sync(e, "2026-12-21"); e.farm.feed = 60; e.day = { date: "2026-12-20", earned: 0, runs: {}, paid: {} }; }

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const N = +process.argv[2] || 200, from = +process.argv[3] || 1; let bad = 0, asked = 0, needless = 0, aside = 0, acts = 0, fed = 0; const kinds = {}, t0 = Date.now();
  for (let i = 0; i < N; i++) { const r = await game(from + i); asked += r.asked ? 1 : 0; acts += r.must; fed += r.fed; needless += r.needless ? 1 : 0; aside += r.saved ? 1 : 0; if (r.needless && LOUD) console.log("a needless question", r.seed); if (r.bad.length || r.errors.length) { bad++; const k = (r.bad[0] || "error").replace(/\d+/g, "#"); kinds[k] = (kinds[k] || 0) + 1; if (bad <= 5) console.log("FAIL seed", r.seed, r.bad.slice(0, 4), r.errors.slice(0, 1).map((e) => e.slice(0, 300))); } if ((i + 1) % 500 === 0) console.log(i + 1, "games", bad, "bad", Math.round((Date.now() - t0) / 1000) + " s"); }
  console.log(`${bad ? "FAILED" : "ok"}: ${N} games, ${bad} bad, ${asked} with a question (${needless} needless), ${acts} things and ${fed} feedings that had to survive, ${aside} with something waiting in a kept copy, ${Math.round((Date.now() - t0) / 1000)} s`, kinds); process.exit(bad ? 1 : 0);
}
