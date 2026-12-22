/* The review scheduler: recall per item, quick checks, the daily budget, medals and achievements.
   Moved from memory.js line for line, so the saved data (S.mem) and every rule stay the same: next/test/memory-core.mjs runs
   v90's own tests against this file and compares both on random learners. Change the feel elsewhere, not here. */
const DAY = 86400000;
const dnum = (k) => { const [y, m, d] = String(k).split("-"); return Math.round(Date.UTC(y, m - 1, parseInt(d, 10)) / DAY); };
const addD = (k, n) => new Date((dnum(k) + n) * DAY).toISOString().slice(0, 10);
const diff = (a, b) => dnum(b) - dnum(a);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const TARGET = 0.85;
const HOT_R = 0.5, HOT_IV = 3;
const DUE_K = Math.log(TARGET) / Math.log(0.9);
const CANARIES = 5, CHECK_CAP = 12, LEARN = 0.9, PASS = 0.8, CREDIT = 1.5;
const MEDAL_DAYS = [0, 0, 7, 30, 90];

const newMem = () => ({ v: 1, items: {}, decks: {}, sides: {} });
function fixMem(m) {
  m = m || newMem();
  for (const k of ["items", "decks", "sides"]) m[k] ||= {};
  return m;
}
function sideMem(mem, side) {
  const x = mem.sides[side] ||= {};
  x.budget ||= 5; x.days ||= {}; x.ach ||= {}; x.spi ||= 6;
  for (const k of ["pb", "quick", "comeback", "bestKeep"]) x[k] ||= 0;
  return x;
}
const deckRec = (mem, deck) => (mem.decks[deck.key] ||= { side: deck.side, medal: 0, wob: 0, checks: 0 });
const recall = (it, day) => (it ? Math.pow(0.9, Math.max(0, diff(it.t, day)) / it.s) : 0);
const dueIn = (it, day) => (it ? dnum(it.t) + DUE_K * it.s - dnum(day) : -1);
const round2 = (x) => Math.round(x * 100) / 100;

function growth(o) {
  let g = 2.4;
  if (o.ms > 0) g = o.ms <= 4000 ? 3 : o.ms >= 15000 ? 1.8 : 3 - (1.2 * (o.ms - 4000)) / 11000;
  if (o.hint) g = 1.8;
  if (o.easy) g = 1.8 + (g - 1.8) / 4;
  return g;
}

function seen(mem, id, o) {
  let it = mem.items[id];
  const fresh = !it;
  if (fresh) it = mem.items[id] = { s: 1, t: o.day, l: 0, n: 0 };
  if (o.ok) {
    const w = fresh ? 1 : Math.min(1, Math.max(0, diff(it.t, o.day)) / it.s);
    it.s = round2(Math.min(3650, it.s * (1 + (growth(o) - 1) * w)));
    it.n++;
  } else {
    if (!fresh && it.n > 0) it.l++;
    it.s = 1; it.n = 0;
  }
  it.t = o.day;
  return it;
}

function deckView(mem, deck, day) {
  const rs = deck.items.map((id) => { const r = recall(mem.items[id], day); return { id, r: deck.hot && deck.hot(id) ? Math.min(r, HOT_R) : r }; });
  const weak = rs.filter((x) => x.r < TARGET).sort((a, b) => a.r - b.r), strong = rs.filter((x) => x.r >= TARGET);
  return { weak, strong, meanR: rs.length ? rs.reduce((a, x) => a + x.r, 0) / rs.length : 1 };
}

function checkCounts(mem, deck, day) {
  const v = deckView(mem, deck, day), wob = Math.min(2, (mem.decks[deck.key] || {}).wob || 0);
  const cap = CHECK_CAP + 3 * wob, canWant = CANARIES + 2 * wob;
  let nCan = Math.min(v.strong.length, canWant, Math.max(3, cap - v.weak.length));
  const nWeak = Math.min(v.weak.length, cap - nCan);
  nCan = Math.min(v.strong.length, canWant, cap - nWeak);
  return { v, nWeak, nCan, n: nWeak + nCan };
}
function shuffle(a, rng) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

function buildCheck(mem, deck, day, rng) {
  rng = rng || Math.random;
  const c = checkCounts(mem, deck, day);
  const qs = c.v.weak.slice(0, c.nWeak).map((x) => ({ id: x.id, canary: false }))
    .concat(shuffle(c.v.strong, rng).slice(0, c.nCan).map((x) => ({ id: x.id, canary: true })));
  return shuffle(qs, rng);
}

function nextDate(mem, deck, day, ctx) {
  ctx = ctx || {};
  const ds = deck.items.map((id) => dueIn(mem.items[id], day)).sort((a, b) => a - b);
  let iv = Math.max(1, Math.round(ds.length ? ds[Math.floor((ds.length - 1) * 0.25)] : 1));
  const d = mem.decks[deck.key] || {};
  if (d.wob) iv = Math.max(1, Math.min(Math.round(iv / 2), 4 - Math.min(2, d.wob)));
  if (deck.hot && deck.items.some((id) => deck.hot(id))) iv = Math.min(iv, HOT_IV);
  return level(day, Math.min(iv, 180), ctx);
}
function level(day, iv, ctx) {
  const rng = ctx.rng || Math.random, cap = ctx.cap || 4, load = ctx.load || (() => 0);
  const lo = Math.max(1, Math.floor(iv * 0.8)), hi = Math.max(lo, Math.ceil(iv * 1.2));
  const base = lo + Math.floor(rng() * (hi - lo + 1));
  const span = []; for (let x = lo; x <= hi; x++) span.push(x);
  const order = span.slice().sort((a, b) => Math.abs(a - base) - Math.abs(b - base));
  for (const x of order) if (load(addD(day, x)) < cap) return addD(day, x);
  for (let x = hi + 1; x <= hi + Math.max(2, Math.ceil(iv * 0.3)); x++) if (load(addD(day, x)) < cap) return addD(day, x);
  return addD(day, span.reduce((b, x) => (load(addD(day, x)) < load(addD(day, b)) ? x : b), base));
}

function passed(mem, deck, rec, day, credit) {
  const age = diff(rec.learned, day), lvl = age >= MEDAL_DAYS[4] ? 4 : age >= MEDAL_DAYS[3] ? 3 : age >= MEDAL_DAYS[2] ? 2 : 1;
  const out = { medalUp: lvl > rec.medal ? lvl : 0, comeback: rec.wob > 0 && Math.max(lvl, rec.medal) >= 2 };
  if (lvl > rec.medal) rec.medal = lvl;
  rec.wob = 0; rec.passes = (rec.passes || 0) + 1;
  if (credit) credit.forEach((id) => { const it = mem.items[id]; if (it) it.s = round2(Math.min(3650, it.s * CREDIT)); });
  return out;
}

function finishCheck(mem, deck, results, day, ctx) {
  const rec = deckRec(mem, deck), asked = new Set(results.map((r) => r.id));
  const canFail = results.some((r) => r.canary && !r.ok), right = results.filter((r) => r.ok).length;
  const acc = results.length ? right / results.length : 1;
  let out = { medalUp: 0, comeback: false };
  const strongLeft = deck.items.filter((id) => !asked.has(id) && recall(mem.items[id], day) >= TARGET && !(deck.hot && deck.hot(id)));
  if (canFail) rec.wob = Math.min(3, (rec.wob || 0) + 1);
  else if (acc >= PASS) out = passed(mem, deck, rec, day, strongLeft);
  else strongLeft.forEach((id) => { const it = mem.items[id]; if (it) it.s = round2(it.s * CREDIT); });
  rec.checks = (rec.checks || 0) + 1; rec.last = day;
  rec.next = nextDate(mem, deck, day, ctx);
  return Object.assign(out, { passed: !canFail && acc >= PASS, wobble: canFail, acc, right, n: results.length, next: rec.next });
}

function learnRun(mem, deck, o, ctx) {
  const rec = deckRec(mem, deck), day = o.day;
  if (!rec.tried) rec.tried = day;
  if (o.cover < 0.8) return {};
  if (!rec.learned) {
    if (o.acc < LEARN) return {};
    rec.learned = day; rec.medal = Math.max(1, rec.medal || 0);
    rec.next = nextDate(mem, deck, day, ctx);
    return { learned: true, quick: !rec.boot && diff(rec.tried, day) <= 3 };
  }
  let out = {};
  if (o.acc >= LEARN) { out = passed(mem, deck, rec, day, null); out.passed = true; }
  else if (o.acc < 0.75) { rec.wob = Math.min(3, (rec.wob || 0) + 1); out.wobble = true; }
  rec.last = day; rec.next = nextDate(mem, deck, day, ctx);
  return out;
}

function plan(mem, decks, day, o) {
  const budget = (o.budget || 5) * 60, spi = o.spi || 6, lessons = o.lessons || 0;
  const due = [], upcoming = [];
  decks.forEach((deck) => {
    const rec = mem.decks[deck.key];
    if (!rec || !rec.learned || !rec.next) return;
    if (rec.next > day) { upcoming.push({ deck, next: rec.next }); return; }
    const c = checkCounts(mem, deck, day);
    due.push({ deck, n: c.n, est: Math.round(c.n * spi + 4), r: c.v.meanR, late: diff(rec.next, day) });
  });

  due.sort((a, b) => a.r - 0.03 * a.late - (b.r - 0.03 * b.late) || b.late - a.late);
  upcoming.sort((a, b) => (a.next < b.next ? -1 : a.next > b.next ? 1 : 0));
  const room = Math.max(budget * 0.5, budget - lessons), fit = [], rolled = [];
  let used = 0;
  due.forEach((x) => { if (!rolled.length && (!fit.length || used + x.est <= room)) { fit.push(x); used += x.est; } else rolled.push(x); });
  const total = due.reduce((a, x) => a + x.est, 0) + lessons;
  return { due, fit, rolled, upcoming, fitSecs: used, totalSecs: total, lessons, budget, heavy: total > budget, light: total <= budget * 0.5 };
}

const dayCap = (sm) => Math.max(2, Math.floor((sm.budget * 60) / (CHECK_CAP * (sm.spi || 6) + 4)));

function levelCtx(mem, side, sm, rng, exceptKey) {
  return {
    rng: rng || Math.random, cap: dayCap(sm),
    load: (k) => Object.keys(mem.decks).filter((dk) => dk !== exceptKey && mem.decks[dk].side === side && mem.decks[dk].next === k).length
  };
}

function noteDay(sm, mem, decks, day, p) {
  const r = sm.days[day] ||= {};
  if (!r.plan) { r.plan = p.fit.map((x) => x.deck.key); r.rest = !r.plan.length; }
  r.over = r.over || p.heavy;
  r.next = p.upcoming.length ? p.upcoming[0].next : null;
  clearedCheck(sm, mem, decks, day);
  return r;
}
function clearedCheck(sm, mem, decks, day) {
  const r = sm.days[day];
  if (!r || !r.plan) return false;
  const done = (k) => { const d = mem.decks[k]; return !d || d.last === day || !d.next || d.next > day; };
  if (r.plan.length && r.plan.every(done)) r.kept = true;
  const mine = decks.map((d) => mem.decks[d.key]).filter((d) => d && d.learned && d.next);
  r.all = mine.every((d) => d.next > day);
  const nx = mine.map((d) => d.next).filter((k) => k > day).sort()[0];
  if (nx) r.next = nx;
  sm.bestKeep = Math.max(sm.bestKeep || 0, keepStreak(sm, day));
  return !!r.kept;
}

function freeDay(sm, d) {
  for (let i = 1; i <= 90; i++) { const p = sm.days[addD(d, -i)]; if (p) return !!(p.next && p.next > d); }
  return false;
}
const keptDay = (r) => !!(r && (r.kept || (r.rest && r.act)));

function keepStreak(sm, day, test) {
  test = test || keptDay;
  let n = test(sm.days[day]) ? 1 : 0, d = day;
  for (let i = 0; i < 2000; i++) {
    d = addD(d, -1); const r = sm.days[d];
    if (test(r)) { n++; continue; }
    if (r ? r.rest && !r.kept : freeDay(sm, d)) continue;
    break;
  }
  return n;
}

function zeroRun(sm, day) {
  let span = 0, checked = 0, d = day;
  for (let i = 0; i < 400; i++, d = addD(d, -1)) {
    const r = sm.days[d];
    if (r && r.kept && r.all) { span++; checked++; continue; }
    if (r ? r.rest && r.all !== false : i > 0 && freeDay(sm, d)) { span++; continue; }
    if (i === 0) continue;
    break;
  }
  return checked >= 3 ? span : 0;
}
function balancedWeek(sm, day) {
  let sn = 0, sr = 0;
  for (let i = 0; i < 7; i++) { const r = sm.days[addD(day, -i)]; if (r) { sn += r.sn || 0; sr += r.sr || 0; } }
  return sn + sr >= 600 && sn / (sn + sr) >= 0.6;
}

function achDefs(fams, words, text) {
  const defs = [], medal = (ctx, d) => (ctx.mem.decks[d.key] || {}).medal || 0;
  const add = (id, kind, name, pay, n, get, lvl) => defs.push({ id, kind, lvl, name, pay, prog: (ctx) => [Math.min(n, get(ctx)), n] });
  const mile = (id, name, x, lvl, n, get) => add(id, "milestone", name, clamp(Math.round(8 + x / 5 + lvl * 6), 10, 50), n, get, lvl);
  fams.forEach((f) => [1, 2, 3, 4].forEach((lvl) => mile(`m:${f.fam}:${lvl}`, f.title(lvl), f.n, lvl, f.decks.length, (ctx) => f.decks.filter((d) => medal(ctx, d) >= lvl).length)));
  if (words) [50, 100, 250, 500, 1000].filter((n) => n <= words.total).forEach((n) => [2, 4].forEach((lvl) =>
    mile(`w:${n}:${lvl}`, words.label(n, lvl), n, lvl, n, (ctx) => words.decks.filter((d) => medal(ctx, d) >= lvl).reduce((a, d) => a + d.items.length, 0))));
  [[7, 15], [30, 30], [100, 50]].forEach(([n, pay]) => add(`k:${n}`, "habit", text.keep(n), pay, n, (ctx) => ctx.sm.bestKeep || 0));
  add("z:7", "habit", text.zero, 25, 7, (ctx) => zeroRun(ctx.sm, ctx.day));
  [[1, 10], [10, 25]].forEach(([n, pay]) => add(`pb:${n}`, "self", text.pb(n), pay, n, (ctx) => ctx.sm.pb));
  [[1, 15], [5, 30]].forEach(([n, pay]) => add(`q:${n}`, "self", text.quick(n), pay, n, (ctx) => ctx.sm.quick));
  add("cb:1", "self", text.comeback, 20, 1, (ctx) => ctx.sm.comeback);
  add("bal:1", "self", text.balanced, 20, 1, (ctx) => (balancedWeek(ctx.sm, ctx.day) || ctx.sm.ach["bal:1"] ? 1 : 0));
  return defs;
}

function earn(defs, ctx) {
  return defs.filter((a) => { if (ctx.sm.ach[a.id]) return false; const [x, n] = a.prog(ctx); return n && x >= n && (ctx.sm.ach[a.id] = ctx.day); });
}

export { newMem, fixMem, sideMem, deckRec, recall, dueIn, growth, seen, deckView, checkCounts, buildCheck, nextDate, level, finishCheck, learnRun, plan, dayCap, levelCtx, noteDay, clearedCheck, keepStreak, zeroRun, balancedWeek, achDefs, earn, addD, dnum, diff, shuffle, TARGET, DUE_K };
