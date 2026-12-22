/* Memory for all three sides: what is learned, what is due, medals and achievements. Same data as v90 (S.mem), same rules (core.js).
   For the other areas:
     seen(game, raw, { ok, ms?, hint?, easy? })   one answer in a board or game, the first time an item comes up in a round
     done(game, key, { pct, secs, better, prev, all })   the end of a round
         game: "pres" | "flags" | "capsus" | "capseu" | "capsaf" | a word board object; raw and key are what v90 passed
     today()        the day's plan (helpings.js)            step()   the warm-up as a next step, or null
     sets(game)     its sets with their medal and next date, for a card
     overview()     everything known, for the memory screen
   Emits: "memory" (something changed), "medal" { deck, level }, "trophies" { list, carrots } */
import app from "../../core/app.js";
import content from "../../core/content.js";
import { geoRound } from "../../core/progress.js";
import { checkTyped, checkEs, esAnswers, deaccent, articleNote, bareEs, ART } from "../es/check.js";
import * as C from "./core.js";
import * as H from "./helpings.js";
import * as T from "./trouble.js";

export { C as rules, H as helpings, T as trouble };
const S = () => app.S, day = () => app.today();
export const mem = () => (S().mem = C.fixMem(S().mem));
export const side = () => app.side;
export const sideRec = (s = side()) => C.sideMem(mem(), s);
export const ctxFor = (deck) => C.levelCtx(mem(), deck.side, sideRec(deck.side), Math.random, deck.key);

export const LEVEL = ["Not learned", "Learned", "Solid", "Locked in", "For good"], LEVEL_ES = ["Sin aprender", "Aprendido", "Firme", "Asegurado", "Para siempre"];
const FLAG_FAM = { eu: "Europe", af: "Africa", as: "Asia", ca: "the Caribbean", oc: "Oceania", am: "the Americas" };
const FAMS = { pres: ["US Presidents", "presidents"], capsus: ["US capitals", "state capitals"], capseu: ["Capitals of Europe", "capitals of Europe"], capsaf: ["Capitals of Africa", "capitals of Africa"] };

/* ---------- the catalog: every set and every item that can be reviewed ----------
   An item: { kind, ask, askEs, prompt, answer, img? (a whole address), pic? (for app.asset), hint, say?, check(v) -> verdict, note(v, verdict) -> [text, bold?], pool } */
const cats = {};
export const ready = (s = side()) => !!content.get(s);
export function catalog(s = side()) {
  if (cats[s]) return cats[s];
  const data = content.get(s); if (!data) return null;
  const decks = [], items = {}, byGame = {};
  const add = (game, deck) => { deck.side = s; deck.game = game; decks.push(deck); (byGame[game] ||= []).push(deck); };
  if (s === "geo") geography(data, add, items); else words(data.boards, s, add, items);
  decks.forEach((d) => { d.hot = (id) => T.isTrouble(S(), id); });
  return (cats[s] = { side: s, decks, items, byGame, byKey: Object.fromEntries(decks.map((d) => [d.key, d])), fams: families(decks) });
}
function geography(G, add, items) {
  G.PB_RANGES.forEach(([a, b]) => {
    const list = G.PRES.filter((p) => p.n >= a && p.n <= b);
    add("pres", { key: `geo:pres:${a}-${b}`, fam: "pres", name: `Presidents ${a} to ${b}`, short: `${a}–${b}`, a, b, items: list.map((p) => p.id), go: ["board", { set: "presidents", id: `${a}-${b}` }] });
    list.forEach((p) => { items[p.id] = { kind: "pres", ask: "Who was the", prompt: `${G.ordinal(p.n)} president`, answer: p.name, img: app.asset(G.presPic(p)), after: true, hint: p.name.split(" ").pop(), check: (v) => G.presTyped(v, p), pool: () => G.PRES.map((x) => x.id) }; });
  });
  Object.values(G.CAPREG).forEach((R) => {
    const z = G.capSize(R), N = R.list.length;
    for (let g = 1; g <= R.groups; g++) {
      const list = R.list.slice(g * z - z, Math.min(g * z, N));
      add("caps" + R.k, { key: `geo:caps${R.k}:${g}`, fam: "caps" + R.k, name: `${R.where} capitals ${g}`, short: `${g}`, range: `${g * z - z + 1}–${Math.min(g * z, N)}`, sub: `${list[0].st} to ${list[list.length - 1].st}`, items: list.map((c) => R.mem + c.st), go: ["geo", { game: "caps", region: R.k, groups: [g] }] });
      list.forEach((c) => { items[R.mem + c.st] = { kind: "cap", ask: "The capital of", prompt: c.st, answer: c.cap, hint: c.cap, check: (v) => checkTyped(deaccent(v), c.alts.map(deaccent)), pool: () => R.list.map((x) => R.mem + x.st) }; });
    }
  });
  G.FLAG_SETS.forEach((g) => add("flags", { key: `geo:flags:${g.key}`, fam: "flags:" + g.key.replace(/\d$/, ""), name: `Flags of ${g.name}`, short: g.name, items: g.list.map((f) => "f:" + f.code), go: ["geo", { game: "flags", group: g.key }] }));
  ["lk1", "lk2"].filter((k) => G.LOOKS[k]).forEach((k, i) => add("looks", { key: `geo:flags:${k}`, fam: "looks", name: G.LOOKS[k].name, short: `Set ${i + 1}`, items: G.LOOKS[k].list.map((f) => "f:" + f.code), go: ["geo", { game: "looks", set: k }] }));
  G.FLAGS.forEach((f) => { items["f:" + f.code] = { kind: "flag", ask: "Whose flag is this?", prompt: "", answer: f.name, img: app.asset(G.flagPic(f)), hint: f.name, check: (v) => G.flagTyped(v, f), pool: () => { const set = G.FLAG_SETS.find((g) => g.list.includes(f)); return (set ? set.list : G.FLAGS).map((x) => "f:" + x.code); } }; });
}
function words(boards, s, add, items) {
  const es = s === "es", pre = es ? "ws:" : "we:";
  Object.values(boards || {}).forEach((A) => (A.all || [A]).forEach((B) => {
    const n = B.n || 1, k = `${pre}${B.key}:${n}:`;
    const about = String(B.about || "").split(" · ")[0], plain = !(B.theme || B.n) || /drawings/i.test(about), name = `${B.key.toUpperCase()} ${plain ? "first words" : about}`.trim(); // as the shelves of Learn call them
    add("words", { key: `${s}:wb:${B.key}:${n}`, fam: "wb:" + B.key, name, short: plain ? "First words" : about || name, level: B.key.toUpperCase(), board: B, n, items: B.list.map((w) => k + w.en), go: ["board", { set: "words", id: es && B.n ? `${B.key}-${B.n}` : B.key, n }] });
    B.list.forEach((w) => {
      const answers = es ? esAnswers(w.en) : [w.en];
      items[k + w.en] = {
        kind: "word", ask: es ? "In Spanish" : "In English", askEs: "En inglés", prompt: w.es, answer: w.en, pic: w.pic || "", hint: w.en, say: w.en, art: es && w.pos === "noun" ? w : null, pool: () => B.list.map((x) => k + x.en),
        check: (v) => (es ? checkEs(ART.test(w.en) ? v : bareEs(v), answers) : checkTyped(v, [w.en], true)),
        answers, article: (v) => (es ? articleNote(v, w) : "")
      };
    });
  }));
}
const uniq = (ds) => new Set([].concat(...ds.map((d) => d.items))).size;
/* Families keep v90's keys: they name achievements already earned (S.mem.sides.*.ach). */
function families(decks) {
  const by = {}, low = (l) => LEVEL[l].toLowerCase(), los = (l) => LEVEL_ES[l].toLowerCase();
  decks.forEach((d) => (by[d.fam] ||= []).push(d));
  const fams = Object.entries(by).map(([fam, ds]) => {
    const n = uniq(ds), F = FAMS[fam], where = fam.startsWith("flags:") ? FLAG_FAM[fam.slice(6)] || ds[0].short : "", L = ds[0].level;
    const [name, title, titleEs] = F ? [F[0], (l) => `All ${n} ${F[1]}: ${low(l)}`]
      : fam === "looks" ? ["Look-alike flags", (l) => `Every look-alike flag: ${low(l)}`]
      : where ? [`Flags: ${where.replace(/^the /, "The ")}`, (l) => `Every flag of ${where}: ${low(l)}`]
      : [`${L} words`, (l) => `Every ${L} board: ${low(l)}`, (l) => `Todos los tableros ${L}: ${los(l)}`];
    return { fam, decks: ds, n, name, title, titleEs };
  });
  const world = decks.filter((d) => d.fam.startsWith("flags:"));
  if (world.length > 1) fams.push({ fam: "world", decks: world, n: uniq(world), name: "The whole world", title: (l) => `Every flag in the world: ${low(l)}` });
  return fams;
}
/** Three wrong answers for a choice, from the same set, never one that would also be right. */
export function choicesFor(id, rng = Math.random) {
  const c = catalog(), it = c.items[id];
  const wrong = C.shuffle(it.pool().filter((x) => x !== id && c.items[x].answer !== it.answer && (!it.prompt || c.items[x].prompt !== it.prompt)), rng)
    .map((x) => c.items[x].answer).filter((a, i, all) => all.indexOf(a) === i && it.check(a) === "no").slice(0, 3);
  return C.shuffle([it.answer, ...wrong], rng);
}

/* ---------- what the games tell us ---------- */
let RUN = { ids: new Map(), at: 0 };
export const itemId = (game, raw) => (game === "pres" ? raw : game === "flags" || game === "looks" ? "f:" + raw : typeof game === "string" && game.startsWith("caps") ? { us: "cu:", eu: "ce:", af: "ca:" }[game.slice(4)] + raw
  : game && game.list ? `${side() === "es" ? "ws:" : "we:"}${game.key}:${game.n || 1}:${raw}` : null);
export const dayRec = () => (sideRec().days[day()] ||= {});
const pace = (ms) => { if (ms > 800 && ms < 60000) { const sm = sideRec(); sm.spi = Math.max(3, Math.round((sm.spi * 0.9 + Math.min(30, ms / 1000) * 0.1) * 10) / 10); } };
export { pace };
/** A new round begins (optional; ten quiet minutes or done() do the same). */
export const begin = () => { RUN = { ids: new Map(), at: Date.now() }; };
export function seen(game, raw, o = {}) {
  const id = itemId(game, raw), now = Date.now();
  if (!id || !S()) return;
  if (now - RUN.at > 10 * 60000) RUN = { ids: new Map(), at: 0 };
  const ms = o.ms || (RUN.at ? now - RUN.at : 0);
  RUN.at = now;
  if (RUN.ids.has(id)) return;
  RUN.ids.set(id, !!o.ok);
  C.seen(mem(), id, { ok: !!o.ok, ms: ms > 0 && ms < 60000 ? ms : 0, hint: !!o.hint, easy: !!o.easy, day: day() });
  if (!o.easy) pace(ms);
  note(id, !!o.ok);
  dayRec().act = true;
  app.save();
}
export function setsFor(game, key) {
  const c = catalog(); if (!c) return [];
  const list = c.byGame[game && game.list ? "words" : game] || [];
  if (game && game.list) return list.filter((d) => d.board === game || (d.board.key === game.key && d.n === (game.n || 1)));
  key = String(key || "");
  if (game === "pres") { const m = key.replace(/:hard$/, "").match(/^(\d+)-(\d+)$/); return m ? list.filter((d) => d.a >= +m[1] && d.b <= +m[2]) : list; }
  if (game === "flags" || game === "looks") {
    const G = content.get("geo"), g = key.split(":")[0];
    return (G.LOOKS[g] ? (g === "lk" ? ["lk1", "lk2"] : [g]) : G.flagParts(g)).map((k) => c.byKey[`geo:flags:${k}`]).filter(Boolean);
  }
  if (typeof game === "string" && game.startsWith("caps")) {
    const R = content.get("geo").CAPREG[game.slice(4)], z = content.get("geo").capSize(R), k = key.replace(/:hard$/, "").replace(/^map:?/, "");
    if (!k || k === `1-${R.list.length}`) return list;
    const gs = k.split("+").map((r) => Math.ceil(+r.split("-")[1] / z));
    return list.filter((d) => gs.includes(+d.short));
  }
  return [];
}
/** Returns what changed, for the end screen: [{ deck, learned | medalUp, next }] */
export function done(game, key, o = {}) {
  if (!S() || !catalog()) return [];
  const ds = setsFor(game, key), m = mem(), sm = sideRec(), dy = day(), r = dayRec(), news = [];
  const k = ds.some((d) => !(m.decks[d.key] || {}).learned) ? "sn" : "sr";
  r[k] = (r[k] || 0) + (o.secs || 0); r.act = true;
  if (o.better && o.prev && o.all !== false) sm.pb++;
  if (o.all !== false) ds.forEach((d) => {
    const asked = d.items.filter((id) => RUN.ids.has(id));
    let cover = asked.length / d.items.length, acc = asked.length ? asked.filter((id) => RUN.ids.get(id)).length / asked.length : 0;
    if (cover < 0.5 && ds.length === 1 && o.pct != null) { acc = o.pct / 100; cover = 1; }
    const res = C.learnRun(m, d, { acc, cover, day: dy }, ctxFor(d));
    if (res.quick) sm.quick++;
    if (res.comeback) sm.comeback++;
    if (res.learned || res.medalUp) news.push({ deck: d, level: res.learned ? 1 : res.medalUp, learned: !!res.learned, next: m.decks[d.key].next });
  });
  RUN = { ids: new Map(), at: 0 };
  C.clearedCheck(sm, m, catalog().decks, dy);
  app.save(); app.emit("memory", {});
  news.forEach((x) => app.emit("medal", { deck: x.deck, level: x.level, next: x.next }));
  award();
  return news;
}

/* ---------- today ---------- */
const LESSON_SPI = { grammar: 9, translate: 120, speaking: 9 };
let lessonDue = () => ({});
/** The lessons' own reviews share the day's minutes. fn() -> { grammar: n, ... }; learn/ sets it. */
export const lessonsDue = (fn) => { lessonDue = fn; };
export function today() {
  const c = catalog(); if (!c || !S()) return null;
  const due = side() === "geo" ? {} : lessonDue(), lessons = Object.entries(due).reduce((a, [k, n]) => a + n * (LESSON_SPI[k] || 8), 0);
  const p = H.today(S(), mem(), sideRec(), c.decks, side(), day(), { lessons });
  p.learned = c.decks.filter((d) => (mem().decks[d.key] || {}).learned).length;
  p.kept = !!(sideRec().days[day()] || {}).kept;
  p.streak = C.keepStreak(sideRec(), day());
  p.mins = H.minutes(p.secs);
  p.next = p.upcoming[0] || null;
  // Three days over the budget: new sets can wait. Otherwise the set begun but not learned, or the next one never tried.
  p.hold = [0, 1, 2].every((i) => (sideRec().days[app.addDays(day(), -i)] || {}).over);
  p.suggest = p.hold ? null : c.decks.find((d) => { const r = mem().decks[d.key]; return r && r.tried && !r.learned; }) || c.decks.find((d) => !(mem().decks[d.key] || {}).tried) || null;
  return p;
}
let muted = false;
export const mute = (v) => { muted = v; };
export function step() {
  const p = muted ? null : today(); if (!p || !p.n) return null;
  const n = p.helpings[0];
  return { kind: "review", id: "review", icon: "checks", title: "Warm up", titleEs: "Calentamiento", sub: `${n} answers, ${p.mins ? `about ${p.mins} min` : "under a minute"}`, subEs: `${n} respuestas, ${p.mins ? `unos ${p.mins} min` : "menos de un minuto"}`, n, mins: p.mins, go: ["warmup", {}] };
}

/* ---------- a helping of review ---------- */
/** The next helping: [{ deck, id, canary }], or [] */
export function helping() { const p = today(); return p && p.n ? H.serve(S(), mem(), p, day()) : []; }
/** One answer of it, on the first try. -> { keeps, was: days it keeps now and before, set: { deck, right, n, next, medalUp, wobble, passed } when that finished its set } */
export function reviewed(q, { ok, ms = 0, easy = false }) {
  const m = mem(), sm = sideRec(), was = H.keepsFor(m.items[q.id]);
  C.seen(m, q.id, { ok, ms: ms < 60000 ? ms : 0, easy, day: day() });
  if (ok && !easy) pace(ms);
  note(q.id, ok);
  dayRec().act = true;
  let set = null; const o = H.answered(S(), q.deck.key, q, ok);
  if (o) {
    set = { deck: q.deck, ...C.finishCheck(m, q.deck, o.res, day(), ctxFor(q.deck)) };
    if (set.comeback) sm.comeback++;
    C.clearedCheck(sm, m, catalog().decks, day());
    if (set.medalUp) app.emit("medal", { deck: q.deck, level: set.medalUp, next: set.next });
  }
  app.save();
  return { keeps: H.keepsFor(m.items[q.id]), was, set };
}
/** After a helping: the time spent, the day kept, achievements. */
export function reviewDone(secs, n) {
  const r = dayRec(); r.sr = (r.sr || 0) + secs;
  if (n) H.notePace(S(), side(), sideRec(), (secs / n) * 1000);
  if (side() === "geo") geoRound();
  C.clearedCheck(sideRec(), mem(), catalog().decks, day());
  app.save(); app.emit("memory", {});
  return award();
}
/** An answer outside a set (the Trouble board): the item learns from it, no set is touched. */
export function touched(id, { ok, ms = 0, easy = false }) { C.seen(mem(), id, { ok, ms: ms < 60000 ? ms : 0, easy, day: day() }); note(id, ok); dayRec().act = true; app.save(); }
/* The last misses of every game, newest first (S.next.mem.missed): what the Trouble board offers. One leaves the list when it is answered right. */
const MISSED = 40;
function note(id, ok) { const o = H.own(S()), l = (o.missed || []).filter((x) => x !== id); if (!ok) l.unshift(id); o.missed = l.slice(0, MISSED); }
/** Missed the last time it was asked, the newest first. A new word that went wrong at its first sight is here too, and the words missed in a lesson. */
export function missedLately(key) {
  const c = catalog(), it = mem().items, own = (id) => c.items[id] && T.boardOf(id)[0] === key, list = (H.own(S()).missed || []).filter(own);
  const older = Object.keys(c.items).filter((id) => own(id) && it[id] && it[id].n === 0).sort((a, b) => (it[a].t < it[b].t ? 1 : it[a].t > it[b].t ? -1 : 0));
  return [...new Set([...list, ...lessonMisses(key, c), ...older])];
}
/* Vocabulary lessons keep their own schedule. A word that fell back there is the board's word when it is spelled the same and means the same. */
function lessonMisses(key, c) {
  if (!key.startsWith("words:")) return [];
  const es = key === "words:es", items = S().items || {}, V = (content.now()?.vocab || []).filter((v) => items[v.id]?.wrong > 0 && items[v.id].box <= 1 && items[v.id].last);
  if (!V.length) return []; const by = new Map(), cut = (x) => String(x).toLowerCase().split(/[/,;(]/).map((w) => w.trim().replace(/^(el|la|los|las|to|an?|the) /, "")).filter(Boolean);
  for (const id in c.items) if (c.items[id].kind === "word" && T.boardOf(id)[0] === key) { const w = cut(c.items[id].answer)[0]; if (!by.has(w)) by.set(w, []); by.get(w).push(id); }
  return V.sort((a, b) => (items[a.id].last < items[b.id].last ? 1 : -1)).map((v) => { const mean = cut(es ? v.en : v.es); return (by.get(cut(es ? v.es : v.en)[0]) || []).find((id) => cut(c.items[id].prompt).some((m) => mean.includes(m))); }).filter(Boolean);
}
/** Items worth putting on a trouble board: just missed first, then the ones that slipped before and aren't back yet, the shakiest first. */
export function slipping(key, n = 24) {
  const c = catalog(), it = mem().items, now = missedLately(key), have = new Set(now);
  return [...now, ...Object.keys(c.items).filter((id) => !have.has(id) && T.boardOf(id)[0] === key && it[id] && it[id].l > 0 && H.keepsFor(it[id]) < 14).sort((a, b) => it[a].s - it[b].s || it[b].l - it[a].l)].slice(0, n);
}
/** Everything of a board that she has met, the weakest first; then what is still new, in the order of the boards. */
export const known = (key) => { const it = mem().items, all = itemsOf(key), met = all.filter((id) => it[id]); return [...met.sort((a, b) => H.keepsFor(it[a]) - H.keepsFor(it[b])), ...all.filter((id) => !it[id])]; };
export const itemsOf = (key) => Object.keys(catalog().items).filter((id) => T.boardOf(id)[0] === key);

/* ---------- medals and achievements ---------- */
export function defs() {
  const c = catalog(); if (!c) return [];
  const s = side(), en = s === "en", low = (l) => LEVEL[l].toLowerCase(), T2 = (a, b) => app.t(a, en ? b : "");
  const fams = c.fams.map((f) => ({ ...f, title: (l) => T2(f.title(l), f.titleEs && f.titleEs(l)) }));
  const w = s === "geo" ? null : { decks: c.decks, total: c.decks.reduce((a, d) => a + d.items.length, 0), label: (n, l) => T2(`${n} ${s === "es" ? "Spanish" : "English"} words: ${low(l)}`, `${n} palabras en inglés: ${LEVEL_ES[l].toLowerCase()}`) };
  return C.achDefs(fams, w, {
    keep: (n) => T2(`Kept up ${n} days in a row`, `${n} días seguidos al día`), zero: T2("Nothing waiting for a week", "Nada pendiente por una semana"),
    pb: (n) => (n === 1 ? T2("Beat your own best", "Superaste tu récord") : T2(`${n} personal bests`, `${n} récords personales`)),
    quick: (n) => (n === 1 ? T2("Learned a set within 3 days", "Aprendiste un set en 3 días") : T2(`${n} sets learned within 3 days`, `${n} sets aprendidos en 3 días`)),
    comeback: T2("A wobbly set made solid again", "Un set tambaleante, firme otra vez"), balanced: T2("A balanced week: mostly new things", "Semana equilibrada: casi todo nuevo")
  });
}
export function trophies() {
  const sm = sideRec(), ctx = { mem: mem(), sm, day: day() };
  return defs().map((a) => { const [x, n] = a.prog(ctx); return { ...a, have: !!sm.ach[a.id], at: sm.ach[a.id], x, n }; });
}
/** Pays newly earned achievements, by v90's amounts. Safe to call any time. */
export function award() {
  if (!S() || !catalog()) return [];
  const got = C.earn(defs(), { mem: mem(), sm: sideRec(), day: day() });
  if (!got.length) return got;
  const e = app.eco(), paid = got.reduce((a, x) => a + x.pay, 0);
  e.carrots += paid; e.total += paid;
  app.save(); app.emit("trophies", { list: got, carrots: paid });
  app.emit("carrots", { n: paid, why: "trophy" });
  return got;
}

/* ---------- views of it ---------- */
export function setInfo(d) {
  const r = mem().decks[d.key] || {}, dy = day();
  return { deck: d, medal: r.medal || 0, wobbly: !!r.wob, tried: !!r.tried, learned: !!r.learned, due: !!(r.learned && r.next && r.next <= dy), next: r.next || null, inDays: r.next ? C.diff(dy, r.next) : null };
}
export const sets = (game) => { const c = catalog(); return c ? (game && game.list ? setsFor(game) : c.byGame[game] || []).map(setInfo) : []; };
export function overview() {
  const c = catalog(); if (!c) return null;
  const known = H.tiers(mem(), c.decks), sm = sideRec();
  return { known, learnedItems: known[1] + known[2] + known[3] + known[4], forGood: known[4], total: uniq(c.decks), streak: C.keepStreak(sm, day()), bestStreak: sm.bestKeep || 0, budget: sm.budget, fams: c.fams.filter((f) => f.fam !== "world").map((f) => ({ ...f, sets: f.decks.map(setInfo) })) };
}
export const setBudget = (min) => { sideRec().budget = min; app.save(); app.emit("memory", {}); };

/** Medal: a disc with its level drawn in it. size in px. */
const MC = [null, ["#d98943", "#8a4b18", "#ffd9b0"], ["#aebccb", "#52657a", "#f1f5f9"], ["#f5b400", "#8f6600", "#fff0b8"], ["#2b59ff", "#142f8f", "#cfdaff"]];
const GLYPH = ["", '<path d="M13.5 20.500l4.500 4.500 8.500-9.500" fill="none" stroke-width="3.600"/>', '<path d="M20 11.500l7.500 3v5.200c0 4.500-3.200 7.300-7.500 9-4.300-1.700-7.500-4.500-7.500-9v-5.200z"/>', '<path d="M13.500 19h13v9h-13zM16 19v-3.200a4 4 0 0 1 8 0V19" fill-opacity=".9" stroke-width="2.600"/>', '<path d="M20 10.500l2.900 6 6.600.900-4.800 4.600 1.200 6.500-5.900-3.200-5.900 3.200 1.200-6.500-4.800-4.600 6.600-.900z"/>'];
export const medalSvg = (lvl, size = 40, label = "") => `<svg class="mm-medal" data-l="${lvl}" width="${size}" height="${size}" viewBox="0 0 40 40" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${lvl ? `<circle cx="20" cy="20" r="18.500" fill="${MC[lvl][0]}" stroke="${MC[lvl][1]}" stroke-width="2.500"/><g fill="${MC[lvl][2]}" stroke="${MC[lvl][2]}" stroke-linecap="round" stroke-linejoin="round" stroke-width="1">${GLYPH[lvl]}</g>` : '<circle cx="20" cy="20" r="17.500" fill="none" stroke="currentColor" stroke-opacity=".45" stroke-width="2.500" stroke-dasharray="5 5"/>'}</svg>`;
