/* Mistakes turned into teaching (round 3). First without a browser: whether a translation says the same, pictures by meaning, the boards
   for beginners. Then in a real one: a word that wasn't heard, a taxi for a bus, the end that doesn't lead to a claim, how often the same
   kind of question may come, and a day that is full. Build first (bash next/build.sh js). */
import { existsSync, readFileSync, readdirSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { load, check, finish } from "./lib.mjs";
import { open, wait } from "./learn/drive.mjs"; import ANSWERS from "./learn/lines-good-wrong.mjs";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");

{ /* ---------- the same idea? ---------- */
  const { mods: [I, C, St, Pi, P, A], close } = await load(["src/learn/player/idea.js", "src/core/content.js", "src/core/state.js", "src/learn/pictures.js", "src/core/progress.js", "src/learn/wordart.js"], { storage: { "pocoapoco.next.side": "en" } });
  St.load(); await C.default.load("en"); const now = C.default.now(), vocab = now.vocab;
  const kind = (text, model, typed, to = "es") => I.sameIdea({ vocab, text, model, typed, to });
  const bus = ["Then I take the bus to work.", "Luego tomo el camión al trabajo."], taxi = kind(...bus, "Luego tomo un taxi al trabajo");
  check("a taxi is not a bus, and the word is named", taxi.kind === "word" && taxi.wrong.length === 1 && taxi.wrong[0].sure && /taxi/i.test(taxi.wrong[0].got) && /cami/i.test(taxi.wrong[0].want), taxi);
  for (const s of ["Luego tomo el autobús al trabajo", "Luego tomo el camion al trabajo"]) check("right: " + s, kind(...bus, s).kind === "right", kind(...bus, s));
  check("something else altogether is far", kind(...bus, "Me gusta el helado").kind === "far"); check("nothing is empty", kind(...bus, " ").kind === "empty");
  check("a brother is not a sister", kind("My sister is young.", "Mi hermana es joven.", "Mi hermano es joven").kind === "word");
  check("a lost no is seen", kind("I don't like the rain.", "No me gusta la lluvia.", "Me gusta la lluvia").no);
  check("into English too", kind("Luego tomo el camión al trabajo.", "Then I take the bus to work.", "Then I take a taxi to work", "en").kind === "word");
  for (const l of now.translate) for (const [es, en] of l.s) { const m = String(en).split(" | ")[0]; if (kind(es, m, m, "en").kind !== "right" || kind(m, es, es).kind !== "right") check("the model itself is right", false, [es, m]); }
  check("every model line counts as right", true);

  /* ---------- a long list of good and wrong answers, every line of every paragraph ---------- */
  const lines = new Map(), add = (list, en) => list.forEach((p) => p.s.forEach((s, k) => lines.set(p.id + "-" + k, en ? { es: s[0], en: s[1] } : { en: s[0], es: s[1].split(" | ")[0] })));
  add(now.translate, true); const es = await load(["src/core/content.js", "src/core/state.js"], { storage: { "pocoapoco.next.side": "es" } }); es.mods[1].load(); await es.mods[0].default.load("es"); const esNow = es.mods[0].default.now(); add(esNow.translate, false); es.close?.();
  const say = (d, s) => { const L = lines.get(d.id), k = I.sameIdea({ vocab: d.id[0] === "e" ? esNow.vocab : vocab, text: L[d.to === "es" ? "en" : "es"], model: L[d.to], typed: s, to: d.to }).kind; return k === "right" || k === "nearly"; };
  const every = (key) => ANSWERS.flatMap((d) => d[key].map((s) => [d, s])), good = every("good"), wrongs = every("wrong"), refused = good.filter(([d, s]) => !say(d, s)), let_in = wrongs.filter(([d, s]) => say(d, s));
  check("at least 200 good and 200 wrong ones", good.length >= 200 && wrongs.length >= 200, [good.length, wrongs.length]);
  const both = [...lines.keys()].filter((id) => !(id[0] === "e" ? ["en"] : ["en", "es"]).every((to) => ANSWERS.some((d) => d.id === id && d.to === to && d.good.length && d.wrong.length))); check("every line, in every direction Translate asks it", !both.length, both);
  check(`${good.length} good answers count`, !refused.length, refused.map(([d, s]) => d.id + " " + s)); check(`${wrongs.length} wrong answers don't`, !let_in.length, let_in.map(([d, s]) => d.id + " " + s));
  /* Half a sentence: every line, cut before its last word that says something. Without a last "please", "too" or "anymore" it is whole. */
  const cut = []; for (const [id, L] of lines) for (const to of ["en", "es"]) { const w = L[to].split(" "), r = I.sameIdea({ vocab, text: "", model: L[to], typed: "x", to }), last = r.model.map(([x, m]) => (m ? x : "")).filter(Boolean).pop(); const at = w.map((x) => x.includes(last)).lastIndexOf(true); if (at > 0 && !/^(too|please|anymore)$/.test(last) && !w.slice(0, at).some((x) => x.replace(/[^\p{L}]/gu, "").toLowerCase() === last.toLowerCase()) && say({ id, to }, w.slice(0, at).join(" "))) cut.push(id + " " + w.slice(0, at).join(" ")); }
  check("half a sentence is never right", !cut.length, cut);
  /* Digits and words are one number, all of them, in both languages. */
  const EN = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" "), TEN = "x x twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
  const ES = "cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve".split(" "), DIEZ = "x x x treinta cuarenta cincuenta sesenta setenta ochenta noventa".split(" "), CIEN = "x ciento doscientos trescientos cuatrocientos quinientos seiscientos setecientos ochocientos novecientos".split(" ");
  const inEn = (n) => (n < 20 ? EN[n] : n < 100 ? TEN[(n / 10) | 0] + (n % 10 ? "-" + EN[n % 10] : "") : n < 1000 ? EN[(n / 100) | 0] + " hundred" + (n % 100 ? (n % 2 ? " and " : " ") + inEn(n % 100) : "") : inEn((n / 1000) | 0) + " thousand" + (n % 1000 ? " " + inEn(n % 1000) : ""));
  const inEs = (n) => (n < 30 ? ES[n] : n < 100 ? DIEZ[(n / 10) | 0] + (n % 10 ? " y " + ES[n % 10] : "") : n === 100 ? "cien" : n < 1000 ? CIEN[(n / 100) | 0] + (n % 100 ? " " + inEs(n % 100) : "") : (n < 2000 ? "mil" : inEs((n / 1000) | 0) + " mil") + (n % 1000 ? " " + inEs(n % 1000) : ""));
  const off = []; for (let n = 2; n < 10000; n += n < 220 ? 1 : 37) for (const [to, f, a, b] of [["en", inEn, "It's ", " pesos."], ["es", inEs, "Son ", " pesos."]]) for (const [m, s] of [[f(n), String(n)], [String(n), f(n)]]) { const o = n % 10 ? n - 1 : n + 10; if (kind("", a + m + b, a + s + b, to).kind !== "right") off.push([m, s]); if (["right", "nearly"].includes(kind("", a + m + b, a + (s === String(n) ? o : f(o)) + b, to).kind)) off.push([m, "not", o]); }
  check("digits and words are the same number, up to 9,999, in both languages", !off.length, off.slice(0, 20));
  check("30, thirty, $30, but not thirteen", ["that's 30 pesos", "It's $30", "thirty pesos"].every((s) => kind("Son treinta pesos.", "It's thirty pesos.", s, "en").kind === "right") && ["It's 13 pesos", "It's thirty"].every((s) => kind("Son treinta pesos.", "It's thirty pesos.", s, "en").kind !== "right"));

  /* ---------- pictures ---------- */
  check("a picture needs both languages to agree", !Pi.pictureOf("watch", "mirar") && !Pi.pictureOf("charge", "cobrar") && /art\/words\/bus\.svg$/.test(Pi.pictureOf("bus", "camión / autobús")));
  const files = readdirSync(path.join(root, "next/art/words")).filter((f) => f.endsWith(".svg"));
  check("every drawing is there, none is left over", A.DRAWN.length === files.length && A.DRAWN.every(([f]) => files.includes(f + ".svg")), [A.DRAWN.length, files.length]);
  check("the drawings are light", files.every((f) => readFileSync(path.join(root, "next/art/words", f)).length < 15000), files.filter((f) => readFileSync(path.join(root, "next/art/words", f)).length >= 15000));
  const have = vocab.filter((v) => Pi.pictureOf(v.en, v.es)).length; check("many more lesson words have one", have >= 260, have);

  /* ---------- boards for beginners ---------- */
  const boards = P.allBoards(), mine = boards.filter((B) => B.mine), all = mine.flatMap((B) => B.list.map((w) => [B, w]));
  check("three more boards for A1 and for A2, one for B1, after v90's", mine.map(P.boardThing).join() === "wb:a1:2,wb:a1:3,wb:a1:4,wb:a2:2,wb:a2:3,wb:a2:4,wb:b1:2" && boards.filter((B) => B.key === "b2").every((B) => !B.mine));
  check("24 words each", mine.every((B) => B.list.length === 24 && B.about && B.aboutEs));
  const wrong = all.filter(([B, w]) => { const v = vocab.find((x) => x.en === w.en); return !v || v.lvl !== { a1: 1, a2: 2, b1: 3 }[B.key] || ![v.es, v.es.replace(/ \(.*/, ""), ...v.es.split(" / ")].includes(w.es); }); check("words the lessons of that level teach, said the same way", !wrong.length, wrong.map(([, w]) => w.en));
  const art = all.filter(([, w]) => !existsSync(path.join(root, w.pic))); check("each with its drawing", !art.length, art.map(([, w]) => w.pic));
  const gap = all.filter(([, w]) => w.ex.split("___").length !== 2); check("each with a sentence with one gap", !gap.length, gap.map(([, w]) => w.en));
  const twice = all.filter(([B, w]) => boards.some((o) => o !== B && o.list.some((x) => x.en === w.en))); check("no word on two boards", !twice.length, twice.map(([, w]) => w.en));
  close?.();
}

const flowers = (d) => d.round((r) => ({ right: r.right, streak: r.streak }));
{ /* ---------- translating: a wrong word is said, the end is honest ---------- */
  const d = await open({ width: 1280, height: 800, help: true }), p = d.page;
  await d.lesson("translate"); const L = await d.round((r) => r.item.lines.map((l) => [l.text, l.model.split(" | ")[0]])), i = L.findIndex(([t]) => /\bbus\b/.test(t));
  check("the first paragraph has the bus in it", i >= 0, L);
  for (let k = 0; k < L.length; k++) {
    const before = await flowers(d); await p.type(".pl-write", k === i ? "Luego tomo un taxi al trabajo" : L[k][1]); await p.keyboard.press("Enter"); await wait(700);
    const a = await flowers(d), box = await p.evaluate(() => { const v = document.querySelector(".pl-verdict"); return { cls: v.className, text: v.innerText, both: !!document.querySelector(".pl-compare .pl-yours") && document.querySelectorAll(".pl-compare > *").length }; });
    if (k === i) { check("a taxi for a bus: no flower, no streak", a.right === before.right && a.streak === 0, [before, a]); check("the verdict says so and names the word", /notyet/.test(box.cls) && /taxi/.test(box.text) && /cami/.test(box.text), box); check("hers beside a good one", box.both === 2, box); }
    else check("a right line counts", a.right === before.right + 1 && /\byes\b/.test(box.cls), [L[k], a, box]);
    await p.keyboard.press("Enter"); await wait(450);
  }
  const end = await p.evaluate(() => { const s = document.querySelector(".pl-stage"); return { main: document.querySelector(".pl-main").innerText, minor: document.querySelector(".pl-minor").innerText, fits: s.scrollHeight <= s.clientHeight + 1 }; });
  check("with a wrong line the big button claims nothing", /Again tomorrow/.test(end.main) && !/got it/i.test(end.main), end); check("she can still say she had the meaning", /had the meaning/i.test(end.minor), end); check("the whole review fits a laptop", end.fits, end);
  const numbers = (s) => p.$eval(s, (x) => x.innerText.match(/\d+\s*%|\d+\s*(?:\/|of)\s*\d+/g) || []), said = await numbers(".pl-verdict"); check("the review says one number", said.length === 1 && said[0] === `${L.length - 1} of ${L.length}`, said);
  await p.keyboard.press("Enter"); await p.waitForSelector(".pl-end", { timeout: 6000 }); await wait(900); const ring = await p.$eval(".pl-score", (x) => x.innerText.trim()); check("the end says the same one, no percent", ring === `${L.length - 1}/${L.length}` && !/%/.test(await p.$eval(".pl-end", (x) => x.innerText)), ring); check("the line is there to remember at the end", /bus/.test(await p.$eval(".pl-end", (x) => x.innerText)));
  check("no errors", !p.errors.length, p.errors); await d.done();
}
{ /* the same, all right: then "I got it"; and a claim that can't be true is refused */
  const d = await open({ width: 390, height: 844, help: true }), p = d.page; await d.lesson("translate"); const L = await d.round((r) => r.item.lines.map((l) => [l.text, l.model.split(" | ")[0]])), i = L.findIndex(([t]) => /\bbus\b/.test(t));
  for (let k = 0; k < L.length; k++) { await p.type(".pl-write", L[k][1]); await p.keyboard.press("Enter"); await wait(450); await p.keyboard.press("Enter"); await wait(400); }
  check("every line right: I got it", /I got it/.test(await p.$eval(".pl-main", (x) => x.innerText))); await p.keyboard.press("Enter"); await p.waitForSelector(".pl-end", { timeout: 6000 }); await wait(600);
  await p.evaluate(() => { app.P().days = {}; app.P().skills.translate.ptr = 0; app.S.items = {}; app.S.next.round = {}; }); await d.lesson("translate");
  for (let k = 0; k <= i; k++) { await p.type(".pl-write", k === i ? "Luego tomo un taxi al trabajo" : L[k][1]); await p.keyboard.press("Enter"); await wait(700); if (k < i) { await p.keyboard.press("Enter"); await wait(400); } }
  const b = await flowers(d); await p.click('.pl-minor [data-id="claim"]'); await wait(300); const v = await p.$eval(".pl-verdict", (x) => x.innerText);
  check("a taxi stays a taxi when she claims it", /two different things/.test(v) && (await flowers(d)).right === b.right, v); check("no errors", !p.errors.length, p.errors); await d.done();
}
{ /* ---------- speaking: the word that wasn't heard ---------- */
  const d = await open({ width: 390, height: 844, mic: true, help: true }), p = d.page; await d.lesson("speaking");
  for (let i = 0; i < 6 && (await d.type()) !== "say"; i++) { await d.answer(true); await wait(400); }
  const text = await d.round((r) => r.item.text), w = text.split(" "), at = w.length > 4 ? 2 : 1, miss = w[at].replace(/[^\p{L}'’]/gu, "");
  await p.evaluate((s) => { window.HEAR = s; }, w.filter((_, i) => i !== at).join(" ")); await p.click(".pl-mic"); await wait(3200);
  const s = await p.evaluate(() => ({ sheet: document.querySelector(".pl-fb:not([hidden])")?.innerText || "", words: [...document.querySelectorAll(".pl-ex .lost")].map((x) => x.textContent.trim()), next: !!document.querySelector(".pl-next"), again: !!document.querySelector(".pl-resay") }));
  check(`“${miss}” was never said: it is named`, s.sheet.includes(miss), [text, s]); check("only that word is marked", s.words.length === 1 && s.words[0].includes(miss), s); check("it waits for her, with another try", s.next && s.again, s);
  if (s.again) { await p.evaluate((x) => { window.HEAR = x; }, text); await p.click(".pl-resay"); await wait(3000); check("the second try has every word", /every word/i.test(await p.$eval(".pl-fb", (x) => x.innerText)), await p.$eval(".pl-fb", (x) => x.innerText)); }
  check("no errors", !p.errors.length, p.errors); await d.done();
}
/* ---------- never three of the same kind; a day that is full ---------- */
const run = (p) => p.evaluate(async () => { const R = document.querySelector(".pl").round; for (let i = 0; i < 400 && !R.ended; i++) { const x = R.api(); if (!x) { await new Promise((r) => setTimeout(r, 30)); continue; } if (x.item.intro) x.next(); else { x.quietly({ ok: i % 3 !== 1 }); x.next(); } await new Promise((r) => setTimeout(r, 40)); } return { looks: R.looks, ended: R.ended }; });
for (const [side, skills] of [["en", ["grammar", "speaking", "words"]], ["es", ["grammar", "speaking", "vocab"]]]) {
  const d = await open({ side, width: 1280, height: 800, help: true, mic: true, calm: true }), p = d.page;
  for (const box of [-1, 1, 3, 5]) for (const skill of skills) {
    await p.evaluate((box) => { const c = app.content.now(), P = app.P(); app.S.items = {}; app.S.next = { ...app.S.next, rounds: undefined, fresh: undefined, round: {} }; P.days = {}; for (const k of ["grammar", "speaking", "vocab"]) { P.skills[k].load = box < 0 ? 7 : 2; P.skills[k].ptr = 0; if (box >= 0) { c[k].slice(0, 12).forEach((it) => { app.S.items[it.id] = { box, due: app.today(), seen: 2, right: 2, wrong: 0 }; }); P.skills[k].ptr = 12; } } }, box);
    await p.evaluate((skill) => app.go("lesson", { skill, mode: "normal", again: true }), skill); await p.waitForSelector(".pl-ex"); await wait(120);
    const r = await run(p); let n = 0, max = 0, last = ""; for (const l of r.looks) { n = l === last ? n + 1 : 1; last = l; max = Math.max(max, n); }
    check(`${side} ${skill}, box ${box}: at most twice the same way in a row`, r.ended && max <= 2, r.looks);
  }
  if (side === "en") {
    await p.evaluate(() => { app.S.items = {}; app.S.next = { ...app.S.next, fresh: undefined, round: {} }; app.P().days = {}; app.P().skills.grammar.ptr = 0; });
    const seen = []; for (let i = 0; i < 6; i++) { await p.evaluate((i) => app.go("lesson", { skill: "grammar", mode: i ? "extra" : "normal", again: true }), i); await p.waitForSelector(".pl-ex"); await wait(120); await run(p); await p.waitForSelector(".pl-end", { timeout: 6000 }); seen.push(await p.evaluate(() => Object.keys(app.S.items).length)); }
    check("the lesson and two extra rounds bring new things", seen[0] > 0 && seen[2] > seen[1] && seen[1] > seen[0], seen); check("after that only review", seen[5] === seen[2], seen);
    await wait(600); const end = await p.$eval(".pl", (x) => x.innerText); check("and a gentle word", /enough new things for today/i.test(end), end);
  }
  check(side + ": no errors", !p.errors.length, p.errors); await d.done();
}
finish(); process.exit();
