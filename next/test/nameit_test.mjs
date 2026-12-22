/* Name it: the words of the new islands, what a round asks, the save beside v90's own file, and all four ways to play in real Chrome.
   SHOTS=folder node next/test/nameit_test.mjs */
import { createRequire } from "node:module";
import { browser, check, finish, load } from "./lib.mjs";
import { homeSave } from "./places/save.mjs";
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), SHOTS = process.env.SHOTS, T = new Date().toISOString().slice(0, 10), require = createRequire(import.meta.url);

/* ---------- the rules ---------- */
{
  const { mod: W, close } = await load("src/learn/nameit/words.js"), old = require("../../life/name-it.js"), w = (n, p) => W.wordFor(n, p);
  check("a model name gives its word, on the island where it stands", w("oak0_15", "en") === "tree" && w("bld_boards", "es") === "market" && w("bld_boards", "geo") === null && w("bld_hall", "geo") === "capitol" && w("post_108", "geo") === "streetlight" && w("bloom0.003", "en") === "blossom");
  check("v90's own table still names what it knows", w("item_bench", "home") === "bench" && w("crop_corn_ready", "home") === "corn" && w("item_sofa", "house") === "sofa");
  check("ground, grass and paving have no name", ["ground", "ground_top", "green_rose", "tuft_1", "bld_unknown", "raft_a"].every((n) => w(n, "en") === null));
  check("your companion, the guides and the neighbours", W.actorWord("pet", { pet: "bunny" }) === old.fromId("bunny") && W.actorWord("guide_ajo") === "axolotl" && W.actorWord("friend:x") === "friend" && W.actorWord("player", { me: "boy" }) === "boy" && W.actorWord("someone") === null);
  let same = true; for (const k of old.keys()) for (const l of ["en", "es"]) for (const v of [old.label(k, l).big, old.label(k, l).small, "la " + old.label(k, l).big, "casa", ""]) if (W.check(v, k, l) !== old.check(v, k, l)) same = false; check("answers are judged by v90's own check", same);
  check("speech: the sentence around the word doesn't matter", W.heard("It's a house.", "house", "en") === "ok" && W.heard("es la casa", "house", "es") === "ok" && !W.counts(W.heard("el árbol", "house", "es")));
  let fair = true, n = 0; for (const l of ["en", "es"]) for (const k of old.keys()) { const c = W.choices(k, ["tree", "house", "pine", "bench", "blossom"], l); n++; if (c.length !== 4 || new Set(c.map((x) => W.label(x, l).big)).size !== 4 || !c.includes(k) || c.some((x) => x !== k && W.counts(W.check(W.label(x, l).big, k, l)))) fair = false; }
  check("four choices, and only one is right, for every word in both languages", fair && n > 300, n);
  const near = [["tree", 2], ["house", 3], ["bench", 4], ["dock", 40], ["sea", 1], ["floor", 1]].map(([key, d]) => ({ key, d })), o = { learn: "es", day: T, core: { recall: (i) => i.r }, items: {} };
  check("it asks what is near, and never the sea or the floor", Array.from({ length: 60 }, () => W.pick(near, o).key).every((k) => ["tree", "house", "bench"].includes(k)));
  check("nothing twice in a round while there is something else", W.pick(near, { ...o, asked: ["tree", "house"] }).key !== "tree");
  check("what is new comes first, then what is fading", W.pick(near, { ...o, rng: () => 0, right: { "es:tree": 1, "es:house": 2 } }).key === "bench" && W.pick(near, { ...o, right: { "es:tree": 1, "es:house": 1, "es:bench": 1 }, items: { "ni:es:tree": { r: 0.95 }, "ni:es:house": { r: 0.4 }, "ni:es:bench": { r: 0.99 } }, rng: () => 0 }).key === "house");
  close();
}

/* ---------- the game ---------- */
const fake = () => {
  window.HEAR = []; class R { start() { const w = window.HEAR.shift() ?? "!no-speech"; this.on = true; setTimeout(() => { if (!this.on) return; if (w[0] === "!") { this.onerror?.({ error: w.slice(1) }); this.on = false; return this.onend?.(); } this.onresult?.({ resultIndex: 0, results: Object.assign([Object.assign([{ transcript: w, confidence: 0.9 }], { isFinal: true })], { length: 1 }) }); this.stop(); }, 120); window.LANG = this.lang; } stop() { if (this.on) { this.on = false; setTimeout(() => this.onend?.(), 30); } } abort() { this.on = false; setTimeout(() => this.onend?.(), 10); } }
  Object.defineProperty(window, "MediaRecorder", { value: undefined, configurable: true });
  for (const k of ["SpeechRecognition", "webkitSpeechRecognition"]) Object.defineProperty(window, k, { value: R, configurable: true, writable: true });
};
async function open(side, size, o = {}) {
  const [width, height] = size, S = homeSave(T, { size: 4, farms: 10, things: "all", crew: 1 }); delete S.life?.nameIt; o.save?.(S);
  const b = await browser({ width, height, keep: true, storage: { "pocoapoco.v1": S, "pocoapoco.side": side } }), { page } = b; if (o.calm) await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await page.evaluateOnNewDocument(fake); if (o.flat) await page.evaluateOnNewDocument(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return /webgl/.test(k) ? null : g.call(this, k, ...a); }; });
  await page.goto(b.url, { waitUntil: "load" }); const until = (f, ...a) => page.waitForFunction(f, { timeout: 15000 }, ...a).then(() => true, () => false);
  await page.waitForFunction((flat) => globalThis.app?.world && (flat ? document.body.classList.contains("ready") : app.world.state().ready), { timeout: 60000 }, !!o.flat);
  const g = { ...b, until, shot: async (n) => { if (SHOTS) { await wait(900); await page.screenshot({ path: `${SHOTS}/nameit-${n}.png` }); } },
    open: async (p = {}) => { await page.evaluate((p) => app.go("nameit", p), p); return until(() => !!document.querySelector("#nm-go, .nm .steps, .nm-opts")); },
    now: () => page.evaluate(() => globalThis.__nm("?now")), click: (s) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) throw new Error("not there: " + s); e.click(); }, s),
    next: async () => { const r = await until(() => document.querySelector("#nm-next")); await wait(120); await page.evaluate(() => document.querySelector("#nm-next")?.click()); await wait(120); return r; },
    st: () => page.evaluate(() => ({ n: app.S.life.nameIt, coins: app.S.eco.carrots, mem: Object.keys(app.S.mem?.items || {}).filter((k) => k.startsWith("ni:")) })) };
  return g;
}
const fits = (page) => page.evaluate(() => { const bad = [], W = innerWidth, H = innerHeight; for (const e of document.querySelectorAll(".nm button, .nm input, .nm h1, .nm h2, .nm p, .nm-words button, .nm-words h1")) { if (!e.checkVisibility()) continue; const r = e.getBoundingClientRect(), tag = e.className || e.tagName; if (r.left < -1 || r.right > W + 1) bad.push("off " + tag); if (e.matches(".nm button, .nm input") && (r.bottom > H + 1 || r.height < 43.5 || r.width < 43.5)) bad.push("small or low " + tag + " " + Math.round(r.width) + "x" + Math.round(r.height)); if (!e.matches(".nm-help, small") && e.innerText && parseFloat(getComputedStyle(e).fontSize) < 15) bad.push("tiny " + tag); } return bad; });

const only = process.env.ONLY || "";
if (!only || only === "phone") {
  const g = await open("en", [390, 844]), { page } = g;
  check("it opens on the island", await g.open()); await g.shot("phone-look"); check("everything fits, 390 wide", !(await fits(page)).length, await fits(page));
  await g.click("#nm-go"); let bad = []; const c0 = (await g.st()).coins;
  for (let i = 0; i < 5; i++) {
    await g.until(() => document.querySelector(".nm-opts")); const { key, lit } = await g.now(); if (!lit) bad.push("no light on " + key); if (i === 0) { await g.shot("phone-tap"); const f = await fits(page); if (f.length) bad.push(...f); }
    if (i === 2) { const wrong = await page.evaluate((k) => { const e = [...document.querySelectorAll(".nm-opts .choice")].find((x) => x.dataset.k !== k); e.click(); return e.dataset.k; }, key); check("a wrong tap says what that word is, and waits", await page.evaluate((k) => document.querySelector(".nm-note").innerText.includes(" is ") && !document.querySelector("#nm-next"), wrong)); }
    await g.click(`.nm-opts [data-k="${key}"]`); await g.until(() => document.querySelector("#nm-next")); if (i === 0) await g.shot("phone-right"); await g.next();
  }
  check("five things, each lit up", !bad.length, bad); await g.until(() => document.querySelector(".nm-out")); await g.shot("phone-end");
  const s = await g.st(); check("saved the way v90 saves it", s.n.rounds === 1 && Object.keys(s.n.right).length === 4 /* one took two taps */ && Object.keys(s.n.right).every((k) => /^en:/.test(k)) && s.mem.length === 5 && s.mem.every((k) => k.startsWith("ni:en:")), s.n);
  check("a full round on the English side pays", s.coins > c0, [c0, s.coins]); check("the end fits", !(await fits(page)).length, await fits(page));
  await g.click("#nm-look"); await wait(1200); check("what she named keeps its tag", (await page.evaluate(() => document.querySelectorAll(".nm-tag").length)) > 0); await g.shot("phone-after");
  await page.evaluate(() => app.go("mywords")); await wait(600); check("My words has them", (await page.evaluate(() => document.querySelectorAll(".nm-list li").length)) === 4); await g.shot("phone-words"); check("and fits", !(await fits(page)).length, await fits(page));
  check("no errors", !page.errors.length, page.errors.slice(0, 3)); await g.done();
}
if (!only || only === "type") {
  const g = await open("es", [1280, 800]), { page } = g; await g.open(); await page.evaluate(() => [...document.querySelectorAll(".nm .pick-item, .nm [role=radio], .nm .pick button")].find((x) => x.innerText.trim() === "Type").click()); await g.shot("wide-look"); await g.click("#nm-go");
  const c0 = (await g.st()).coins, put = async (v) => { await page.focus("#nm-in"); await page.keyboard.down("Control"); await page.keyboard.press("a"); await page.keyboard.up("Control"); await page.keyboard.type(v); await page.keyboard.press("Enter"); };
  for (let i = 0; i < 5; i++) {
    await g.until(() => document.querySelector("#nm-in")); const { key, big, bare } = await g.now(); if (i === 0) { check("the cursor is in the field", await page.evaluate(() => document.activeElement.id === "nm-in")); await page.keyboard.type("el"); await g.shot("wide-type"); check("fits at 1280x800", !(await fits(page)).length, await fits(page)); }
    if (i === 1) { await put("zzzz"); check("a wrong word gets a second look", await page.evaluate(() => !document.querySelector("#nm-next") && !!document.querySelector(".nm-note").innerText)); }
    await put(i === 2 ? bare : big); await g.until(() => document.querySelector("#nm-next")); check(`${key}: right with the keyboard alone`, await page.evaluate(() => document.activeElement.id === "nm-next")); if (i === 0) await g.shot("wide-right"); await wait(150); await page.keyboard.press("Enter"); await wait(200);
  }
  await g.until(() => document.querySelector(".nm-out")); const s = await g.st(); check("Spanish: learned, and free as in v90", s.n.rounds === 1 && s.coins === c0 && Object.keys(s.n.right).every((k) => k.startsWith("es:")), s); await g.shot("wide-end"); check("no errors", !page.errors.length, page.errors.slice(0, 3)); await g.done();
}
if (!only || only === "say") {
  const g = await open("geo", [360, 740], { calm: true }), { page } = g; await g.open(); await page.evaluate(() => [...document.querySelectorAll(".nm button, .nm [role=radio]")].find((x) => x.innerText.trim() === "Say").click()); await g.click("#nm-go");
  for (let i = 0; i < 5; i++) {
    await g.until(() => document.querySelector(".es-mic, .nm-say button")); const { big } = await g.now(); if (i === 0) { await g.shot("say-360"); check("fits at 360", !(await fits(page)).length, await fits(page)); }
    if (i === 1) { await page.evaluate(() => { HEAR.push("una pizza"); document.querySelector(".es-mic").click(); }); check("it says what it heard, and lets her try again", await g.until(() => /pizza/.test(document.querySelector(".nm-note").innerText))); }
    if (i === 2) { await page.evaluate(() => [...document.querySelectorAll(".nm button")].find((x) => /can't talk/.test(x.innerText)).click()); await wait(200); check("the self check says no nonsense", !(await page.evaluate(() => /null|undefined/.test(document.querySelector(".nm").innerText)))); await g.shot("self-360"); await page.evaluate(() => [...document.querySelectorAll(".nm button")].find((x) => /I've said it/.test(x.innerText)).click()); await wait(200); await page.evaluate(() => [...document.querySelectorAll(".nm button")].find((x) => x.innerText.trim() === "Clear").click()); }
    else await page.evaluate((b) => { HEAR.push(b); document.querySelector(".es-mic").click(); }, big);
    check("said and heard " + big, await g.next()); if (i === 0) check("it listens in Spanish here", /^es/.test(await page.evaluate(() => window.LANG)));
  }
  await g.until(() => document.querySelector(".nm-out")); const s = await g.st(); check("five said", Object.keys(s.n.right).length === 5, s.n); await g.shot("say-end"); check("no errors", !page.errors.length, page.errors.slice(0, 3)); await g.done();
}
if (!only || only === "find") {
  const g = await open("en", [1100, 700]), { page } = g; await g.open(); await wait(5000); // once the last things of the island are there (they start the screen again)
  for (const key of ["market", "cafe", "blossom"]) { await page.evaluate((k) => globalThis.__nm(k), key); await wait(3500); check(`${key}: what is asked never fades out, also when she stands behind it`, await page.evaluate((k) => { const ids = new Set(app.world.engine.veil.stays); return ids.size > 0 && app.world.engine.fixed.every((m) => [...(m.userData.hidden || [])].every((t) => !ids.has(t.owner.id))); }, key)); }
  await page.evaluate(() => app.back()); await wait(500); await g.open({ mode: "find" });
  const spot = async (key, not) => { await page.evaluate((k) => globalThis.__nm(k), key); let was = null, at = null; for (let i = 0; i < 14; i++) { await wait(600); at = await page.evaluate((k) => globalThis.__nm("?spot:" + k), key); if (at && was && Math.hypot(at[0] - was[0], at[1] - was[1]) < 14) break; was = at; } return at; }; // once the camera stands still
  for (let i = 0; i < 5; i++) {
    await g.until(() => document.querySelector("#nm-hint")); const { key } = await g.now(); if (i === 0) await g.shot("find");
    if (i === 1) { const x = await spot(key === "house" ? "tree" : "house"); await page.mouse.click(...x); await wait(300); check("another thing says its own name", await page.evaluate(() => /That's/.test(document.querySelector(".nm-note")?.innerText || "")), key); }
    let at = null, hit = false; for (let k = 0; k < 2 && !hit; k++) { at = await spot(key); if (at) await page.mouse.click(...at); hit = await page.waitForFunction(() => document.querySelector("#nm-next"), { timeout: 5000 }).then(() => true, () => false); } /* a tulip sways and somebody may walk by: a second tap is fair */ check(`found ${key} by touching it`, hit, at); if (i === 0) await g.shot("found"); if (!hit) await g.click("#nm-pass"); await g.next();
  }
  check("a round of finding ends too", await g.until(() => document.querySelector(".nm-out"))); check("Escape leaves", (await page.keyboard.press("Escape"), await wait(500), await page.keyboard.press("Escape"), await g.until(() => app.route?.name !== "nameit" && !document.querySelector(".nm"))));
  check("the dock and the island are as they were", await page.evaluate(() => !document.body.classList.contains("nm-on"))); check("no errors", !page.errors.length, page.errors.slice(0, 3)); await g.done();
}
if (!only || only === "flat") {
  const g = await open("es", [390, 844], { flat: true }), { page } = g; check("without 3D it still plays", await g.open()); await g.shot("flat"); await g.click("#nm-go"); await g.until(() => document.querySelector(".nm-opts")); await g.shot("flat-ask");
  for (let i = 0; i < 5; i++) { await g.until(() => document.querySelector(".nm-opts")); const { key } = await g.now(); await g.click(`.nm-opts [data-k="${key}"]`); await g.next(); }
  check("as cards, five of them", Object.keys((await g.st()).n.right).length === 5); check("fits", !(await fits(page)).length, await fits(page)); await g.done();
}
finish();
