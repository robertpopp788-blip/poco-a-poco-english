/* Spanish and memory in real Chrome: the level check, typing with accents, every state of the microphone, leaving a lesson, the warm-up,
   the Trouble board, the keyboard alone, and nothing cut off on small and large screens.   SHOTS=folder ONLY=level|lessons|mic|speak|missed|memory|fit node next/test/es-memory-ui_test.mjs */
import { browser, check, finish } from "./lib.mjs";
import { learned } from "./es-memory-save.mjs";
const only = process.env.ONLY, wait = (ms) => new Promise((r) => setTimeout(r, ms)), SHOTS = process.env.SHOTS;

/* A pretend recogniser: HEAR = what it hears next ("!error" fails, "!hang" never answers, "~words" ends by itself after them, as phones do at a pause). */
const fakeSpeech = (mode) => {
  if (mode === "none") { for (const k of ["SpeechRecognition", "webkitSpeechRecognition"]) Object.defineProperty(window, k, { value: undefined, configurable: true }); return; }
  window.HEAR = [];
  class R {
    start() { const w = window.HEAR.shift() ?? "!no-speech"; this.on = true; setTimeout(() => { if (!this.on || w === "!hang") return; if (w[0] === "!") { this.onerror?.({ error: w.slice(1) }); this.on = false; return this.onend?.(); } this.onresult?.({ resultIndex: 0, results: Object.assign([Object.assign([{ transcript: w.replace(/^~/, ""), confidence: 0.9 }], { isFinal: true })], { length: 1 }) }); if (!this.continuous || w[0] === "~") this.stop(); }, 120); }
    stop() { if (this.on) { this.on = false; setTimeout(() => this.onend?.(), 30); } } abort() { this.on = false; setTimeout(() => this.onend?.(), 10); }
  }
  for (const k of ["SpeechRecognition", "webkitSpeechRecognition"]) Object.defineProperty(window, k, { value: R, configurable: true, writable: true });
};
async function open(o = {}) {
  const b = await browser({ ...o, keep: true }), { page } = b;
  await page.evaluateOnNewDocument(fakeSpeech, o.speech || "ok"); await page.goto(b.url, { waitUntil: "load" });
  await page.waitForFunction(() => globalThis.app && document.body.classList.contains("ready"), { timeout: 15000 });
  const until = (f, ...a) => page.waitForFunction(f, { timeout: 8000 }, ...a).then(() => true, () => false);
  return { ...b, until,
    shot: async (n) => { if (SHOTS) { await wait(350); await page.screenshot({ path: `${SHOTS}/${n}.png` }); } },
    side: (s, level = 1) => page.evaluate(async (s, level) => { await app.setSide(s, { to: "" }); if (app.isNew || !app.S) await app.begin({ level }); await app.content.load(s); await app.reset("home"); }, s, level),
    go: async (n, p = {}) => { await page.evaluate((n, p) => app.go(n, p), n, p); await wait(500); },
    tap: (t) => page.evaluate((t) => { const e = [...document.querySelectorAll("button")].find((x) => x.checkVisibility() && !x.disabled && (x.innerText + " " + (x.getAttribute("aria-label") || "")).includes(t)); if (!e) throw new Error("no button: " + t); e.click(); }, t),
    says: (t) => until((t) => document.body.innerText.includes(t), t),
    item: () => page.evaluate(() => { const r = document.querySelector(".pl")?.round, i = r?.item; return i && { id: i.id, type: i.type, right: i.right, answers: i.answers, text: i.text, choice: !!i.choice, retry: !!i.retry, done: r.done, total: r.total, ended: r.ended, art: i.g?.art }; }),
    ready: () => until(() => { const r = document.querySelector(".pl")?.round; return r && (r.ended || (document.querySelector(".pl-fb")?.hidden && document.querySelector(".pl-ex")?.children.length)); }),
    next: async () => { await until(() => !document.querySelector(".pl-fb")?.hidden); await wait(320); await page.evaluate(() => document.querySelector(".pl-next")?.click()); await wait(80); } };
}
const type = (page, v) => page.evaluate((v) => { const i = document.querySelector(".pl-in"); i.value = v; i.dispatchEvent(new Event("input", { bubbles: true })); }, v);

/* ---------- the level check ---------- */
if (!only || only === "level") {
  const b = await open({}), { page } = b;
  await page.evaluate(() => app.setSide("es", { to: "" })); await b.go("levelcheck", { name: "Test" });
  check("three ways to start", await b.says("I'm new to Spanish") && await b.says("I'll choose my level"));
  await b.shot("levelcheck-start"); await b.tap("I know some already"); let n = 0;
  while (n < 12 && !(await page.evaluate(() => document.body.innerText.includes("This is your place")))) { if (await page.evaluate(() => { const x = [...document.querySelectorAll(".stage-foot button")].find((e) => e.innerText.includes("new to me") && !e.disabled); x?.click(); return !!x; })) n++; await wait(200); }
  check("someone new is done after three questions", n > 0 && n <= 3, n);
  check("and never sees a score or a wrong count", await page.evaluate(() => !/\d\s*\/\s*\d|wrong|failed/i.test(document.querySelector(".mm-level").innerText)));
  await b.tap("Start here"); check("it begins at A1", await b.until(() => document.body.dataset.screen === "home" && app.S?.es?.level === 1 && app.S.settings.name === "Test"));
  // From Me, for someone who plays already: only the place moves
  await page.evaluate(() => { app.S.items["ev1-0"] = { box: 3, due: app.today(), seen: 4 }; app.save(); }); await b.go("levelcheck"); await b.tap("I'll choose my level"); await b.tap("B1"); await b.tap("Start here");
  check("a level picked later keeps what was learned", await b.until(() => document.body.dataset.screen === "home" && app.S.es.level === 3 && app.S.items["ev1-0"].box === 3 && app.S.es.skills.grammar.ptr > 0));
  await b.go("levelcheck", { start: true }); check("from the welcome the boat leaves at once", await b.says("This is new to me") && !(await page.evaluate(() => document.body.innerText.includes("Where do we start?"))));
  check("no errors", !page.errors.length, page.errors); await b.done();
}

if (!only || only === "level") for (const [side, width, height] of [["es", 360, 780], ["en", 1280, 800]]) { // someone who knows A1, and half of A2: the score of each level, as in v90
  const b = await open({ width, height }), { page } = b; await page.evaluate((s) => app.setSide(s, { to: "" }), side); await b.go("levelcheck", { name: "Test", start: true });
  for (let n = 0; n < 16 && !(await page.evaluate(() => document.body.innerText.includes("This is your place"))); n++) {
    await b.until(() => document.querySelector(".mm-opts button:not(:disabled)") || document.querySelector(".mm-scores"));
    await page.evaluate((side) => { const C = app.content.get(side), q = document.querySelector(".mm-q p")?.innerText; if (!q) return; const clean = (s) => String(s).replace(/\s*\([^)]*\)/g, ""), own = side === "es" ? "en" : "es", learn = side === "es" ? "es" : "en";
      const w = C.vocab.filter((x) => x[learn] === q), g = C.grammar.filter((x) => x.s.replace("___", "_____") === q), it = w[0] || g[0], right = [...w.map((x) => clean(x[own])), ...g.map((x) => x.a[0])], bs = [...document.querySelectorAll(".mm-opts button")], hit = (e) => right.some((r) => e.innerText.replace(/^\d\s*|\s*\d$/g, "").trim() === r);
      const lvl2 = it.lvl > 1, ok = !lvl2 || !(window.N2 = (window.N2 || 0) + 1, N2 % 2 === 0); (bs.find((e) => hit(e) === ok) || bs[0]).click(); }, side);
    await wait(900);
    await b.until(() => document.querySelector(".mm-opts button:not(:disabled)") || document.body.innerText.includes("This is your place"));
  }
  const s = await page.evaluate(() => [...document.querySelectorAll(".mm-scores li")].map((e) => e.innerText.replace(/\s+/g, " ")));
  check(side + ": the level check says how each level went", s.length === 2 && /^A1 4 of [45] right/.test(s[0]) && /^A2 [12] of [34] right/.test(s[1]), s);
  await wait(500); await b.shot("levelcheck-scores-" + side); check(side + ": and it fits", await page.evaluate(() => { const l = document.querySelector(".mm-scores").getBoundingClientRect(); const f = document.querySelector(".stage-foot").getBoundingClientRect(); return document.querySelector(".mm-known").getBoundingClientRect().bottom <= f.top + 1 && l.left >= 0 && l.right <= innerWidth && document.documentElement.scrollWidth <= innerWidth; }));
  check("no errors", !page.errors.length, page.errors); await b.done();
}

/* ---------- lessons ---------- */
if (!only || only === "lessons") {
  const b = await open({}), { page } = b; await b.side("es", 1);
  await page.evaluate(() => { const past = app.addDays(app.today(), -1), G = app.content.get("es").grammar.filter((g) => /^[^áéíóúñ]+[áéíóúñ].+$/.test(g.a[0]) && !/\s/.test(g.a[0])).slice(0, 3); G.forEach((it) => (app.S.items[it.id] = { box: 2, due: past, last: past, seen: 3 })); app.save(); });
  await b.go("lesson", { skill: "grammar", mode: "normal" }); await b.ready();
  let q = await b.item(); check("an item she half knows is typed", q.type === "es-type", q);
  check("with a row of Spanish letters", (await page.evaluate(() => [...document.querySelectorAll(".es-letter")].map((e) => e.innerText).join(""))) === "áéíóúñ");
  const bare = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, ""), word = q.answers[0], k = [...word].findIndex((c) => /[áéíóúñ]/.test(c));
  await type(page, bare(word.slice(0, k + 1))); await page.evaluate((c) => [...document.querySelectorAll(".es-letter")].find((e) => e.innerText === c).click(), word[k]);
  check("a letter key puts the accent on what was typed", (await page.evaluate(() => document.querySelector(".pl-in").value)) === word.slice(0, k + 1));
  await type(page, bare(word)); await b.shot("typing"); await b.tap("Check");
  check("without the accent it still counts, and says which one", await b.until(() => document.querySelector(".pl-fb.ok .es-accent mark")));
  check("and the schedule moves", await page.evaluate((id) => app.S.items[id].box === 3, q.id)); await b.next();
  // Leaving half way, and coming back to the same place
  const at = await b.item(); await page.evaluate(() => app.back()); await b.tap("Leave"); await b.until(() => document.body.dataset.screen === "home");
  await b.go("lesson", { skill: "grammar", mode: "normal" }); await b.ready(); const back = await b.item();
  check("a lesson left half way goes on where it was", back.done === at.done && back.total === at.total && back.id === at.id, [at, back]);
  // el or la, with the keyboard alone
  await page.evaluate(() => app.reset("home")); await wait(300); await b.go("lesson", { skill: "gender" }); let right = 0, guard = 0;
  while (guard++ < 30) { await b.ready(); q = await b.item(); if (!q || q.ended) break; if (guard === 1) await b.shot("gender"); await page.keyboard.press(q.art === "el" ? "ArrowLeft" : "ArrowRight"); await b.until(() => !document.querySelector(".pl-fb")?.hidden); right++; await wait(320); await page.keyboard.press("Enter"); await wait(120); }
  check("el or la is played with the arrow keys", right >= 8 && (await b.until(() => document.querySelector(".pl.ended"))), right);
  check("its best is kept under S.next", await page.evaluate(() => app.S.next.es.gender.pct === 100)); check("one carrot for playing today", await page.evaluate(() => app.pay("play:gender", "again")?.amount === 0));
  for (const s of ["verbs", "reading", "vocab", "translate"]) { await page.evaluate(() => app.reset("home")); await wait(250); await b.go("lesson", { skill: s }); check(s + " opens", await b.ready()); }
  check("no errors", !page.errors.length, page.errors); await b.done();
}

/* ---------- the microphone ---------- */
if (!only || only === "mic") {
  const b = await open({}), { page } = b, state = (s) => b.until((s) => document.querySelector(".es-micbox")?.dataset.state === s, s), hear = async (w) => { await page.evaluate((w) => { HEAR = [w]; document.querySelector(".es-mic").click(); }, w); };
  await b.side("es", 1); await b.go("lesson", { skill: "speaking" }); await b.ready(); const q = await b.item(), box = () => page.evaluate((id) => app.S.items[id]?.box, q.id);
  check("what it means is in sight before she speaks", await page.evaluate(() => (document.querySelector(".pl-ex .es-before")?.innerText || "").length > 3)); check("speaking starts with listening", q.type === "es-say" && await state("ready"));
  await hear("!no-speech"); check("silence is not a mistake", await state("quiet") && (await b.item()).done === 0);
  await hear("!not-allowed"); check("a refused microphone says how to allow it", await state("blocked") && await b.says("The microphone is off.") && await b.says("Check myself instead")); await b.shot("mic-blocked");
  await hear("!network"); check("no internet", await state("offline")); await hear("!audio-capture"); check("no microphone", await state("missing"));
  await page.evaluate(() => { document.querySelector(".es-mic").disabled = false; }); await hear(q.text.split(" ")[0]); check("half a sentence: another try, the missing words marked", await b.until(() => document.querySelector(".pl-sentence .lost")) && (await box()) === undefined); await b.shot("mic-almost");
  await hear(q.text); check("the whole sentence is right", await b.until(() => document.querySelector(".pl-fb.ok")) && (await box()) > 0);
check("its English was on the card and isn't said twice", await page.evaluate(() => { const e = document.querySelector(".pl-ex .es-before"); return e?.innerText === document.querySelector(".pl").round.item.english && !document.querySelector(".pl-fb .pl-meant"); })); await b.shot("speaking-english"); await b.next(); await b.ready();
  // Checking herself: nothing is chosen for her, no key answers
  const q2 = await b.item(); await b.tap("I can't talk now"); await b.says("I've said it");
  check("no stray words on the self check", await page.evaluate(() => !/null|undefined/.test(document.querySelector(".pl").innerText)));
  await page.keyboard.press("Enter"); check("Enter says that she has said it", await b.says("How did it go?")); await b.shot("self-check");
  await page.keyboard.press("Enter"); await page.keyboard.press(" "); await wait(300);
  check("the self check never marks anything by itself", await page.evaluate((id) => document.querySelector(".pl-fb").hidden && !app.S.items[id], q2.id));
  await b.tap("Not yet"); check("not yet is an answer like any other", await b.until(() => !document.querySelector(".pl-fb").hidden) && await page.evaluate((id) => app.S.items[id]?.box === 0, q2.id));
  // Free talk on a phone: a pause doesn't end it, only she does
  const talk = async (hear) => { await page.evaluate(() => app.reset("home")); await wait(300); await page.evaluate(async (hear) => { HEAR = hear; if (app.S.next?.round) app.S.next.round = {}; const it = app.content.get("es").speaking.find((x) => x.kind === "talk"); app.S.items = { [it.id]: { box: 1, due: app.today(), seen: 1, right: 1, wrong: 0 } }; }, hear); await b.go("lesson", { skill: "speaking", mode: "review" }); for (let i = 0; i < 40; i++) { await b.ready(); const q = await b.item(); if (!q || q.ended) return false; if (q.type === "es-talk") return true; await page.evaluate(() => document.querySelector(".pl").round.api().settle({ ok: true })); await b.next(); } };
  const said = () => page.evaluate(() => document.querySelector(".es-live").textContent), mic = () => page.evaluate(() => document.querySelector(".es-mic").click()), over = () => page.evaluate(() => !document.querySelector(".pl-fb").hidden);
  check("free talk comes up", await talk(["~Me llamo Ana", "~soy de Chicago", "!no-speech", "~y vivo en Puebla", "!no-speech", "!no-speech", "~con mi familia"])); await mic();
  check("a pause doesn't end the talk", await b.until(() => /Me llamo Ana soy de Chicago y vivo en Puebla/.test(document.querySelector(".es-live").textContent)) && !(await over()), await said());
  check("after two silences it waits and keeps the words", await state("paused") && !(await over()) && await b.says("Go on? Tap to keep talking.")); await b.shot("talk-paused");
  await mic(); check("a tap goes on where she was", await b.until(() => /Puebla con mi familia$/.test(document.querySelector(".es-live").textContent)), await said());
  await b.tap("I'm done"); check("she ends it herself, and every word counts", await b.until(() => !document.querySelector(".pl-fb").hidden && /Me llamo Ana.*con mi familia/.test(document.querySelector(".pl-fb").innerText)) && await b.says("13 words")); await b.shot("talk-done");
  check("a second talk", await talk(["Hola", "~soy Ana"])); await mic(); await b.until(() => document.querySelector(".es-live").textContent === "Hola"); await mic();
  check("a tap pauses, it doesn't end", await state("paused") && !(await over())); await page.keyboard.press("Enter"); check("Enter is the button I'm done", await b.until(() => !document.querySelector(".pl-fb").hidden));
  check("a third talk", await talk(["!not-allowed", "!no-speech", "!no-speech"])); await mic(); check("a refused microphone is said in free talk too", await state("blocked")); await mic(); check("only silence: try again", await state("quiet") && !(await over()));
  check("no errors", !page.errors.length, page.errors); await b.done();
  const c = await open({ speech: "none" }); await c.side("es", 1); await c.go("lesson", { skill: "speaking" }); await c.ready();
  check("a browser that can't listen goes straight to the self check", await c.until(() => document.querySelector(".es-self") && !document.querySelector(".es-mic"))); check("no errors", !c.page.errors.length, c.page.errors); await c.done();
}

/* ---------- honest speaking, and a paragraph into Spanish ---------- */
if (!only || only === "speak") {
  const b = await open({}), { page } = b, hear = async (w) => { await page.evaluate((w) => { HEAR = [w]; document.querySelector(".es-mic").click(); }, w); }, fb = () => page.evaluate(() => (document.querySelector(".pl-fb").hidden ? "" : document.querySelector(".pl-fb").innerText)), hint = (re) => b.until((r) => new RegExp(r).test(document.querySelector(".es-micbox")?.innerText || ""), re.source), lost = () => page.evaluate(() => [...document.querySelectorAll(".pl-sentence .lost")].map((e) => e.innerText.replace(/[^\p{L}]/gu, "")).join());
  await b.side("es", 1); const one = async (skill, id, box) => { await page.evaluate(async (skill, id, box) => { await app.reset("home"); if (app.S.next?.round) app.S.next.round = {}; app.S.items = { [id]: { box, due: app.today(), last: app.addDays(app.today(), -3), seen: 3, right: 3, wrong: 0 } }; await app.go("lesson", { skill, mode: "review" }); }, skill, id, box); await b.ready(); await wait(400); };
  const [hola, tacos] = await page.evaluate(() => { const L = app.content.get("es").speaking; return [L.find((x) => /mucho gusto/i.test(x.text) && x.text.split(" ").length < 5), L.find((x) => /^Quiero tres tacos/.test(x.text)) || L.find((x) => x.text.split(" ").length === 7 && !x.ask)].map((x) => ({ id: x.id, text: x.text })); });
  await one("speaking", hola.id, 2); await hear(hola.text.replace(/gusto/i, "susto")); check("mucho susto: it says which word came out differently", await b.until(() => /I heard “susto” where it says “gusto”/.test(document.querySelector(".pl").innerText)) && !(await b.page.evaluate(() => /Every word came through/.test(document.querySelector(".pl").innerText)))); check("and that word stays marked", (await lost()) === "gusto", await lost()); await b.shot("say-susto");
  await one("speaking", tacos.id, 2); const box = await page.evaluate((id) => app.S.items[id].box, tacos.id); await hear("hoy no hay nadie aquí"); check("none of the words: no Almost, listen once more", await hint(/None of it came through yet/) && !/Almost|Nearly/.test(await page.evaluate(() => document.querySelector(".pl").innerText))); await b.shot("say-none");
  await hear("hoy no hay nadie aquí"); check("twice: it comes again, kindly", await b.until(() => /didn't come through this time/.test(document.querySelector(".pl-fb").innerText)) && (await page.evaluate((id) => app.S.items[id].box, tacos.id)) < box, await fb());
  await one("speaking", tacos.id, 2); await hear(tacos.text); check("every word right is still praised", await b.until(() => /Every word came through!/.test(document.querySelector(".pl-fb").innerText)), await fb());
  // A paragraph she knows goes the other way round
  const T = await page.evaluate(() => { const L = app.content.get("es").translate; return { id: L[1].id, ways: L[1].s.map((x) => x[1].split(" | ")[0].trim()), en: L[1].s[0][0] }; }), field = () => page.evaluate(() => document.querySelector(".pl-write").lang);
  await one("translate", T.id, 1); check("a paragraph is first read into English", (await field()) !== "es"); await one("translate", T.id, 3); check("once she knows it, it goes into Spanish", (await field()) === "es" && await b.says("You know this one. Now the other way round, into Spanish.") && await b.says(T.en)); check("with the Spanish letters", await page.evaluate(() => document.querySelectorAll(".es-letter").length) === 6); await b.shot("into-spanish");
  const put = (t) => page.evaluate((t) => { const i = document.querySelector(".pl-write"); i.value = t; i.dispatchEvent(new Event("input", { bubbles: true })); }, t), press = () => page.evaluate(() => document.querySelector(".pl-main:not([hidden])")?.click()), write = async (t) => { await put(t); await press(); await wait(300); };
  await write(T.ways[0].split(" ").slice(0, -1).join(" ")); check("half a sentence isn't right, and what is missing is named", await b.until((w) => (document.querySelector(".pl-verdict.notyet")?.innerText || "").includes(`Missing: “${w}”`), T.ways[0].split(" ").pop().replace(/[.!?]/g, "")) && await page.evaluate(() => ![...document.querySelectorAll("button")].some((e) => e.checkVisibility() && /should count/.test(e.innerText)))); await b.shot("into-spanish-half"); await one("translate", T.id, 3);
  const free = () => b.until(() => { const i = document.querySelector(".pl-write"); return i && i.checkVisibility() && !i.readOnly && !i.value; });
  for (let k = 0; k < T.ways.length; k++) { await free(); if (k === 1) { await write(T.ways[k].replace(/ [^ ]+$/, " zapato.")); check("another word isn't right, and it says which", await b.until(() => /You wrote “zapato”/.test(document.querySelector(".pl-verdict.notyet")?.innerText || "")) && await page.evaluate(() => document.querySelector(".pl-yours .key.miss")?.innerText === "zapato.")); await b.shot("into-spanish-diff"); } else await write(T.ways[k]); if (k === 0) check("its own version is right", await b.until(() => document.querySelector(".pl-verdict.yes"))); await wait(200); await press(); }
  check("at the end she decides", await b.says(`${T.ways.length - 1} of ${T.ways.length} lines say the same`) && await b.says("do yours say the same?") && await b.says("I had the meaning")); await b.shot("into-spanish-end"); check("it fits", await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); check("no errors", !page.errors.length, page.errors); await b.done();
}

/* ---------- the Trouble board offers what was just missed ---------- */
if (!only || only === "missed") for (const side of ["en", "es", "geo"]) {
  const b = await open({ width: 360, height: 740 }), { page } = b; await b.side(side, 1); await b.go("reviews"); await b.until(() => app.memory?.decks().length);
  const ids = await page.evaluate((s) => { const d = app.memory.decks().find((x) => s !== "geo" || x.fam.startsWith("flags")), ids = [7, 3].map((k) => d.items[k]); ids.forEach((id) => { app.S.mem.items[id] = { s: 1, t: app.today(), l: 0, n: 1 }; }); (app.S.next.mem ||= {}).missed = ids; app.save(); return ids; }, side);
  await b.go("trouble", side === "geo" ? { cat: "flags" } : {}); check(side + ": what she just missed is offered", await b.until(() => document.querySelectorAll(".mm-plus").length === 2)); check(side + ": it fits at 360", await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll(".mm-plus")].every((e) => e.getBoundingClientRect().height >= 44))); await b.shot(side + "-trouble-lately");
  await page.evaluate(() => document.querySelector(".mm-plus").click()); check(side + ": one tap puts it on the board", await b.until((n) => document.querySelectorAll(".mm-plus").length === 1 && JSON.stringify(app.S.trouble || app.S.next).includes(n), ids[0].split(":").pop())); await page.evaluate(() => document.querySelector(".mm-plus").click()); check(side + ": and the section goes when all are on it", await b.until(() => !document.querySelector(".mm-late")));
  if (side === "en") check("one Spanish name for it", !/Tablero de problemas/.test(await page.evaluate(() => document.body.innerText))); check("no errors", !page.errors.length, page.errors); await b.done();
}

/* ---------- memory, on each side ---------- */
if (!only || only === "memory") for (const side of ["es", "en", "geo"]) {
  const b = await open({ storage: await learned(side) }), { page } = b;
  check(side + ": home offers the warm-up", await b.says("Warm up"));
  await b.go("reviews"); check(side + ": a helping, not everything at once", await page.evaluate(() => { const m = document.body.innerText.match(/(\d+) answers, about (\d+) min/); return m && +m[1] <= 12 && +m[2] >= 2; })); await b.shot(side + "-know");
  await b.tap("Warm up"); await b.ready(); let miss = 1, guard = 0, total = 0;
  while (guard++ < 40) {
    await b.ready(); const q = await b.item(); if (!q || q.ended) break; total = q.total; const bad = miss > 0 && !q.retry; if (bad) miss--;
    if (q.choice) await page.evaluate((r, bad) => [...document.querySelectorAll(".pl-chip")].find((x) => (x.dataset.w === r) !== bad).click(), q.right, bad); else { await type(page, bad ? "zzzz" : q.answers[0]); await page.evaluate(() => document.querySelector(".pl-main:not([hidden])")?.click()); }
    if (guard === 2) { await b.until(() => !document.querySelector(".pl-fb").hidden); check(side + ": an answer says how long it keeps now", await b.until(() => /(Keeps for \d+|Yours for good)/.test(document.querySelector(".mm-keep")?.innerText || ""))); await b.shot(side + "-keeps"); }
    await b.next();
  }
  check(side + ": the warm-up ends with what is hers", await b.until(() => document.querySelector(".pl.ended") && /Warmed up/.test(document.body.innerText)) && total <= 12, total); await b.shot(side + "-warm-end");
  check(side + ": plain words, no markup on the end screen", await page.evaluate(() => !/<\w|NaN|undefined|null/.test(document.querySelector(".pl").innerText)));
  await page.evaluate(() => app.reset("home")); await wait(300); await b.go("trouble"); check(side + ": one is ready to leave the board", await b.says("One is ready to leave")); await b.shot(side + "-trouble");
  const n = await page.evaluate(() => document.querySelectorAll(".mm-t").length); await b.tap("Take it off"); check(side + ": it leaves when she takes it off", await b.until((n) => document.querySelectorAll(".mm-t").length === n - 1, n));
  await b.tap("Practice"); await b.ready(); const q = await b.item(); await type(page, q.answers[0]); await page.evaluate(() => document.querySelector(".pl-main:not([hidden])")?.click());
  check(side + ": right answers in a row are counted", await b.until(() => /in a row|Ready to leave/.test(document.querySelector(".mm-keep")?.innerText || "")));
  if (side === "geo") for (const [name, sel] of [["On the map", ".pl svg path"], ["Type", ".pl input"]]) { await page.evaluate(() => app.reset("home")); await wait(300); await b.go("trouble", { cat: "caps:us" }); await b.tap(name); check("the capitals' board also opens: " + name, await b.until((sel) => document.body.dataset.screen === "round" && document.querySelector(".screen " + sel), sel)); await wait(600); await b.shot("geo-trouble-" + name.replace(/ /g, "")); }
  check(side + ": no errors", !page.errors.length, page.errors); await b.done();
}

/* ---------- the English of every sentence, after the answer ---------- */
if (!only || only === "memory") {
  const b = await open({}), { page } = b; await b.side("es", 1); await b.go("lesson", { skill: "grammar" }); let n = 0, shown = 0, early = 0, wrong = 0, guard = 0; const kinds = new Set();
  while (guard++ < 60 && n < 14) {
    await b.ready(); const q = await b.item(); if (!q) break; if (q.ended) { await page.evaluate(() => app.reset("home")); await wait(300); await b.go("lesson", { skill: "grammar", mode: "extra" }); continue; } // a first lesson is only three questions
    if (q.type === "rule") { if (guard < 3) { await wait(1100); await b.shot("rule-english"); } await page.evaluate(() => document.querySelector(".pl-main").click()); await wait(350); continue; }
    if (q.type === "dash") { await page.evaluate(() => document.querySelector("[data-id=skip]").click()); await wait(400); continue; }
    if (await page.evaluate(() => !!document.querySelector(".pl-ex .pl-en, .pl-ex .pl-meant"))) early++;
    kinds.add(q.type); n++; const miss = n % 3 === 1;
    if (q.type === "es-verb") await page.evaluate((m) => document.querySelector(m ? '.es-ending:not([data-i="0"])' : '.es-ending[data-i="0"]').click(), miss);
    else if (q.type === "spot") await page.evaluate((r, m) => [...document.querySelectorAll(".pl-strip")].find((e) => (e.dataset.w === r) !== m).click(), q.right, miss);
    else if (q.type === "pick") await page.evaluate((r, m) => [...document.querySelectorAll(".pl-chip")].find((e) => (e.dataset.w === r) !== m).click(), q.right, miss);
    else await page.evaluate(() => document.querySelector(".pl").round.api().settle({ ok: true })); // building is area 3's; here only its sheet
    await b.until(() => !document.querySelector(".pl-fb").hidden); const got = await page.evaluate(() => ({ en: document.querySelector(".pl-fb .pl-meant")?.innerText, want: document.querySelector(".pl").round.item.english, ok: document.querySelector(".pl-fb").classList.contains("ok") }));
    if (got.en && got.en === got.want) shown++; if (!got.ok) wrong++;
    if (n < 3) { await wait(300); await b.shot(`grammar-english-${n}`); } await b.next();
  }
  check("every answer shows what the sentence means, right or wrong", n >= 4 && shown === n && wrong > 0, { n, shown, wrong, kinds: [...kinds] }); check("and never before it", early === 0, early);
  check("no errors", !page.errors.length, page.errors); await b.done();
}

/* ---------- pictures ---------- */
if (!only || only === "memory") for (const side of ["geo", "en", "es"]) {
  const b = await open({ storage: await learned(side) }), { page } = b; await page.evaluate((s) => app.content.load(s), side); await b.go("reviews");
  const pics = await page.evaluate(async () => {
    const all = Object.values(app.memory.items()).map((x) => x.img || (x.pic && app.asset(x.pic))).filter(Boolean), bad = [], list = [...new Set(all)];
    for (let i = 0; i < list.length; i += 24) await Promise.all(list.slice(i, i + 24).map((u) => new Promise((ok) => { const im = new Image(); im.onload = ok; im.onerror = () => { bad.push(u); ok(); }; im.src = u; })));
    return { n: list.length, bad: bad.slice(0, 5) };
  });
  check(`${side}: every picture of the reviews loads`, pics.n >= (side === "geo" ? 240 : 50) && !pics.bad.length, pics);
  if (side === "geo") { await b.go("trouble", { cat: "flags" }); await b.go("trouble", { cat: "flags" }); }
  check(`${side}: no errors`, !page.errors.length, page.errors.slice(0, 3)); await b.done();
}
if (!only || only === "memory") {
  // A flag that can't be shown is no question: it goes, and nothing about it is written down.
  const b = await open({ storage: await learned("geo"), intercept: false }), { page } = b; await page.setRequestInterception(true);
  page.on("request", (r) => (/\/flags\//.test(r.url()) ? r.abort() : r.continue()));
  const before = await page.evaluate(() => JSON.stringify(Object.entries(app.S.mem.items).filter(([k]) => k.startsWith("f:")))); let guard = 0, flags = 0, first = 0;
  await b.go("warmup"); await b.ready();
  while (guard++ < 30) {
    await wait(500); const q = await b.item(); if (!q || q.ended) break; if (q.id.startsWith("f:")) { flags++; continue; } first ||= q.total;
    if (q.choice) await page.evaluate((r) => [...document.querySelectorAll(".pl-chip")].find((x) => x.dataset.w === r).click(), q.right); else { await type(page, q.answers[0]); await page.evaluate(() => document.querySelector(".pl-main:not([hidden])")?.click()); }
    await b.next();
  }
  const end = await page.evaluate(() => ({ items: JSON.stringify(Object.entries(app.S.mem.items).filter(([k]) => k.startsWith("f:"))), n: document.querySelector(".pl")?.round.total, done: document.querySelector(".pl")?.round.done, screen: document.body.dataset.screen }));
  check("a flag that doesn't load is never asked or counted", end.items === before && flags === 0 && (end.screen !== "round" || end.n === end.done), { flags, first, ...end, items: end.items === before });
  await b.done();
}

/* ---------- nothing cut, nothing tiny ---------- */
const storage = await learned("es");
if (!only || only === "fit") for (const [width, height] of [[360, 640], [390, 844], [1280, 800]]) {
  const b = await open({ width, height, storage }), { page } = b, bad = [];
  for (const [n, p] of [["reviews"], ["trouble"], ["levelcheck"], ["levelcheck", { start: true }], ...["grammar", "speaking", "reading", "gender", "verbs"].map((skill) => ["lesson", { skill }])]) {
    await page.evaluate(() => app.reset("home")); await wait(250); await b.go(n, p); await wait(400);
    (await page.evaluate(() => {
      const out = [], W = innerWidth; if (document.documentElement.scrollWidth > W) out.push("wider than the screen");
      document.querySelectorAll(".screen *").forEach((e) => {
        if (e.closest("svg, [aria-hidden='true'], .pl-top, .pl-sky, .mm-sea") || !e.checkVisibility({ opacityProperty: true })) return; const r = e.getBoundingClientRect(); if (!r.width) return;
        if (r.right > W + 1 || r.left < -1) out.push(`cut: ${e.className}`);
        if (e.matches("button, summary, input") && !e.matches(".es-gl") && (r.height < 43.5 || r.width < 43.5)) out.push(`small: ${e.className} ${r.width | 0}x${r.height | 0}`);
        if ([...e.childNodes].some((x) => x.nodeType === 3 && x.data.trim()) && parseFloat(getComputedStyle(e).fontSize) < 15) out.push(`tiny: ${e.className}`);
      }); return [...new Set(out)];
    })).forEach((x) => bad.push(`${n} ${p?.skill || ""} ${x}`));
  }
  check(`everything fits at ${width}`, !bad.length, bad.slice(0, 8)); check("no errors", !page.errors.length, page.errors.slice(0, 3)); await b.done();
}
finish();
