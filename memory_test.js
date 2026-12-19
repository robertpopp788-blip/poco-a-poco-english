/* Unit tests for the review scheduler in memory.js (its core runs in node without the app).
   Run: node memory_test.js   (exits 1 on any failure) */
"use strict";
const M = require("./memory.js");

let fails = 0, passes = 0;
const ok = (cond, msg) => { if (cond) passes++; else { fails++; console.log("  FAIL " + msg); } };
const near = (a, b, eps) => Math.abs(a - b) <= (eps || 0.011);
const section = (t) => console.log("\n" + t);
function rng(seed) { // mulberry32: the same numbers every run
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const D0 = "2026-12-01", day = (n) => M.addD(D0, n);
const deckOf = (key, n, side) => ({ key, side: side || "geo", items: Array.from({ length: n }, (_, i) => `${key}#${i}`) });

/* ---------- growth and lapses ---------- */
section("Growth and lapses");
{
  const m = M.newMem();
  M.seen(m, "a", { ok: true, ms: 2500, day: day(0) }); // fast, first time
  M.seen(m, "b", { ok: true, ms: 20000, day: day(0) }); // slow
  M.seen(m, "c", { ok: true, ms: 2500, hint: true, day: day(0) }); // hinted
  M.seen(m, "d", { ok: true, ms: 2500, easy: true, day: day(0) }); // tapped a picture
  M.seen(m, "e", { ok: false, day: day(0) }); // new and missed
  ok(near(m.items.a.s, 3), `new item, fast and right: s = 3 (got ${m.items.a.s})`);
  ok(near(m.items.b.s, 1.8), `slow: s = 1.8 (got ${m.items.b.s})`);
  ok(near(m.items.c.s, 1.8), `hinted: s = 1.8 (got ${m.items.c.s})`);
  ok(m.items.d.s > 1.8 && m.items.d.s < 2.2, `tap (recognition) grows less: ${m.items.d.s}`);
  ok(m.items.e.s === 1 && m.items.e.l === 0, "a new item missed starts at s = 1 with no lapse");
  ok(near(M.recall(m.items.a, day(3)), 0.9), `R = 0.9^(elapsed/S): after 3 days at s = 3, R = 0.9 (got ${M.recall(m.items.a, day(3)).toFixed(3)})`);

  const s0 = m.items.a.s;
  M.seen(m, "a", { ok: true, ms: 2500, day: day(0) });
  ok(m.items.a.s === s0, "a same-day replay adds nothing (no inflating s by replaying a board)");
  M.seen(m, "a", { ok: true, ms: 2500, day: day(1) }); // reviewed early: 1 of 3 days
  ok(m.items.a.s > s0 && m.items.a.s < s0 * 1.8, `an early review grows a little: ${s0} -> ${m.items.a.s}`);
  const s1 = m.items.a.s;
  M.seen(m, "a", { ok: true, ms: 2500, day: M.addD(day(1), Math.ceil(s1 * 1.6)) }); // reviewed after fading
  ok(near(m.items.a.s / s1, 3, 0.02), `a review once it faded grows the full 3x: ${s1} -> ${m.items.a.s}`);
  const big = m.items.a.s;
  M.seen(m, "a", { ok: false, day: day(40) });
  ok(m.items.a.s === 1 && m.items.a.l === 1, `a learned item missed drops to s = 1 and lapses go up (from ${big})`);
  ok(M.growth({ ms: 9000 }) > 1.8 && M.growth({ ms: 9000 }) < 3, "medium speed lands between 1.8 and 3");
}

/* ---------- checks: weak items, canaries, credit, wobble ---------- */
section("Checks and canaries");
{
  const m = M.newMem(), deck = deckOf("flags:eu", 30), today = day(20);
  m.decks[deck.key] = { side: "geo", learned: day(0), medal: 1, wob: 0, checks: 0, next: today };
  deck.items.forEach((id, i) => { m.items[id] = i < 4 ? { s: 2, t: day(10), l: 0, n: 1 } : { s: 40, t: day(15), l: 0, n: 3 }; });
  const qs = M.buildCheck(m, deck, today, rng(1));
  const weak = qs.filter((q) => !q.canary), can = qs.filter((q) => q.canary);
  ok(weak.length === 4, `every weak item is asked (${weak.length} of 4)`);
  ok(can.length === 5, `plus 5 canaries from the strong ones (${can.length})`);
  ok(qs.length <= 12, `at most about 12 questions (${qs.length})`);
  ok(weak.every((q) => M.recall(m.items[q.id], today) < 0.85) && can.every((q) => M.recall(m.items[q.id], today) >= 0.85), "weak means R < 0.85, canaries are strong");

  // all right: strong items not asked get x1.5, the medal goes up with the age of the deck (20 days: Solid)
  const before = deck.items.map((id) => m.items[id].s);
  const asked = new Set(qs.map((q) => q.id));
  qs.forEach((q) => M.seen(m, q.id, { ok: true, ms: 4000, day: today }));
  const out = M.finishCheck(m, deck, qs.map((q) => ({ id: q.id, ok: true, canary: q.canary })), today, { rng: rng(2) });
  const credited = deck.items.filter((id, i) => !asked.has(id) && near(m.items[id].s, before[i] * 1.5));
  ok(credited.length === 30 - qs.length, `all canaries passed: the ${30 - qs.length} strong items not asked got S x 1.5 (${credited.length})`);
  ok(out.passed && out.medalUp === 2 && m.decks[deck.key].medal === 2, "passed 20 days after learning: Solid");
  ok(out.next > today, `next check is in the future (${out.next})`);

  // a canary missed: the deck wobbles, comes back sooner with a bigger sample; the missed item resets
  const m2 = M.newMem();
  m2.decks[deck.key] = { side: "geo", learned: day(0), medal: 2, wob: 0, checks: 0, next: today };
  deck.items.forEach((id, i) => { m2.items[id] = i < 4 ? { s: 2, t: day(10), l: 0, n: 1 } : { s: 40, t: day(15), l: 0, n: 3 }; });
  const qs2 = M.buildCheck(m2, deck, today, rng(3)), bad = qs2.find((q) => q.canary);
  const res2 = qs2.map((q) => ({ id: q.id, ok: q !== bad, canary: q.canary }));
  res2.forEach((r) => M.seen(m2, r.id, { ok: r.ok, ms: 4000, day: today }));
  const out2 = M.finishCheck(m2, deck, res2, today, { rng: rng(4) });
  ok(out2.wobble && m2.decks[deck.key].wob === 1, "a canary missed: the deck wobbles");
  ok(M.diff(today, out2.next) <= 4, `its next check comes sooner (${M.diff(today, out2.next)} days, against ${M.diff(today, out.next)} when it passed)`);
  ok(m2.items[bad.id].s === 1 && m2.items[bad.id].l === 1, "the missed canary is reset to s = 1 with a lapse");
  const later = out2.next;
  const big2 = M.checkCounts(m2, deck, later);
  ok(big2.nCan === 7, `the wobbly deck's next check samples more canaries (${big2.nCan} instead of 5)`);
  // passing again brings it back: a comeback
  const qs3 = M.buildCheck(m2, deck, later, rng(5));
  qs3.forEach((q) => M.seen(m2, q.id, { ok: true, ms: 4000, day: later }));
  const out3 = M.finishCheck(m2, deck, qs3.map((q) => ({ id: q.id, ok: true, canary: q.canary })), later, { rng: rng(6) });
  ok(out3.passed && out3.comeback && m2.decks[deck.key].wob === 0, "the wobbly deck passes again: comeback, the wobble clears");

  // lots of weak items: weak come first, canaries shrink to 3, still capped at 12
  const m3 = M.newMem(), d3 = deckOf("caps", 40);
  m3.decks[d3.key] = { side: "geo", learned: day(0), medal: 1, wob: 0, next: today };
  d3.items.forEach((id, i) => { m3.items[id] = i < 25 ? { s: 1, t: day(10), l: 0, n: 1 } : { s: 60, t: day(19), l: 0, n: 3 }; });
  const c3 = M.checkCounts(m3, d3, today);
  ok(c3.n === 12 && c3.nCan === 3 && c3.nWeak === 9, `25 weak: 9 weakest + 3 canaries = 12 (${c3.nWeak} + ${c3.nCan})`);
}

/* ---------- learning a deck ---------- */
section("Learned after the first clean run");
{
  const m = M.newMem(), deck = deckOf("pres:1-12", 12);
  const r1 = M.learnRun(m, deck, { acc: 0.75, cover: 1, day: day(0) }, { rng: rng(1) });
  ok(!r1.learned && m.decks[deck.key].tried === day(0) && !m.decks[deck.key].learned, "75% on the first try: tried, not learned");
  deck.items.forEach((id) => M.seen(m, id, { ok: true, ms: 5000, day: day(2) }));
  const r2 = M.learnRun(m, deck, { acc: 0.92, cover: 1, day: day(2) }, { rng: rng(2) });
  ok(r2.learned && r2.quick && m.decks[deck.key].medal === 1, "92% two days after first trying: Learned, and quick (within 3 days)");
  ok(m.decks[deck.key].next > day(2), `first check scheduled (${m.decks[deck.key].next})`);
  const r3 = M.learnRun(m, deck, { acc: 0.95, cover: 1, day: day(12) }, { rng: rng(3) });
  ok(r3.passed && m.decks[deck.key].medal === 2, "a 95% full run 10 days later counts as a passed check: Solid");
}

/* ---------- budget, rollover ---------- */
section("Daily budget and rollover");
{
  const m = M.newMem(), decks = Array.from({ length: 12 }, (_, i) => deckOf("d" + i, 20)), today = day(30);
  decks.forEach((d, i) => {
    m.decks[d.key] = { side: "geo", learned: day(0), medal: 1, wob: 0, next: day(25 + (i % 5)) };
    d.items.forEach((id, j) => { m.items[id] = { s: 3 + i / 2, t: day(20), l: 0, n: 1 }; if (j >= 8) m.items[id].s = 50; });
  });
  const p = M.plan(m, decks, today, { budget: 5, spi: 6 });
  ok(p.due.length === 12, `12 checks due (${p.due.length})`);
  ok(p.fitSecs <= 300, `today's plan fits the 5-minute budget (${p.fitSecs}s, ${p.fit.length} checks)`);
  ok(p.rolled.length === 12 - p.fit.length && p.rolled.length > 0, `the rest roll to tomorrow (${p.rolled.length})`);
  ok(p.heavy, "the plan knows today's load is over budget");
  const rs = p.fit.concat(p.rolled).map((x) => x.r - 0.03 * x.late); // recall, nudged up for each day a check has waited
  ok(rs.every((r, i) => !i || rs[i - 1] <= r), "lowest recall first, in order (nothing skips ahead of a check that rolled)");
  // do today's checks, all right
  p.fit.forEach((x) => { const qs = M.buildCheck(m, x.deck, today, rng(7)); qs.forEach((q) => M.seen(m, q.id, { ok: true, ms: 5000, day: today })); M.finishCheck(m, x.deck, qs.map((q) => ({ id: q.id, ok: true, canary: q.canary })), today, { rng: rng(8), cap: 4, load: () => 0 }); });
  const tomorrow = M.addD(today, 1), p2 = M.plan(m, decks, tomorrow, { budget: 5, spi: 6 });
  const rolledKeys = p.rolled.map((x) => x.deck.key);
  ok(p2.fit.length && p2.fit.every((x) => rolledKeys.includes(x.deck.key)), "tomorrow starts with what rolled over");
  ok(p2.fitSecs <= 300, `and stays in budget (${p2.fitSecs}s)`);
  const p3 = M.plan(m, decks, today, { budget: 10, spi: 6 });
  ok(p3.fit.length > p.fit.length, `a 10-minute budget fits more (${p3.fit.length} vs ${p.fit.length})`);
  const p4 = M.plan(m, decks, today, { budget: 5, spi: 6, lessons: 280 });
  ok(p4.fitSecs <= 150 + 100 && p4.fit.length >= 1, `lesson reviews share the budget but never take more than half (${p4.fitSecs}s of checks)`);
}

/* ---------- load leveling ---------- */
section("Load leveling");
{
  const m = M.newMem(), side = "geo", sm = M.sideMem(m, side), decks = Array.from({ length: 14 }, (_, i) => deckOf("lv" + i, 12)), r = rng(11);
  decks.forEach((d) => { d.items.forEach((id) => M.seen(m, id, { ok: true, ms: 5000, day: day(0) })); M.learnRun(m, d, { acc: 1, cover: 1, day: day(0) }, M.levelCtx(m, side, sm, r, d.key)); });
  const by = {}; decks.forEach((d) => { const k = m.decks[d.key].next; by[k] = (by[k] || 0) + 1; });
  const cap = M.dayCap(sm), days = Object.keys(by).sort();
  ok(Object.values(by).every((n) => n <= cap), `14 decks learned the same day: at most ${cap} come due on any one day (${days.map((k) => `${k.slice(5)}:${by[k]}`).join(" ")})`);
  ok(days.length >= Math.ceil(14 / cap), `spread over ${days.length} days`);
  const ivs = decks.map((d) => M.diff(day(0), m.decks[d.key].next));
  ok(Math.min(...ivs) >= 1, "never due the same day they were learned");
}

/* ---------- bootstrap from past best scores ---------- */
section("Bootstrap from history");
{
  const m = M.newMem(), side = "geo", sm = M.sideMem(m, side), today = day(10), r = rng(21);
  // learned states, flags and presidents last week: bests on different days, one not learned yet
  const decks = [["pres:1-12", 12, 3, 100], ["pres:13-24", 12, 4, 95], ["pres:25-36", 12, 4, 92], ["pres:37-47", 11, 5, 91], ["caps:1", 10, 6, 100], ["caps:2", 10, 6, 90],
    ["caps:3", 10, 7, 100], ["caps:4", 10, 8, 100], ["caps:5", 10, 9, 90], ["flags:eu", 44, 5, 93], ["flags:af1", 24, 8, 96], ["flags:am", 22, 9, 70]]
    .map(([k, n, at, pct]) => ({ deck: deckOf(k, n), hist: [{ pct, at: day(at) }, { pct: 40, at: day(at - 1) }] }));
  const got = M.bootstrap(m, decks, today, (d) => M.levelCtx(m, side, sm, r, d.key));
  ok(got.length === 11, `11 of 12 decks marked Learned from bests of 90%+ (${got.length})`);
  ok(!m.decks["flags:am"].learned && m.decks["flags:am"].tried === day(8), "a 70% best: tried, not learned");
  ok(m.decks["pres:1-12"].learned === day(3) && m.decks["pres:1-12"].tried === day(2), "learned on the date of the best, tried on the earliest score");
  const nexts = got.map((k) => m.decks[k].next), offs = nexts.map((k) => M.diff(today, k));
  ok(offs.every((x) => x >= 1), `no first check is due today (${offs.join(", ")} days out)`);
  ok(new Set(nexts).size >= 4, `first checks are staggered over ${new Set(nexts).size} different days`);
  const it = m.items["pres:1-12#0"];
  ok(it.s === 7 && it.t === day(3), `items seeded with s = days since learned (7) and t = that day`);
  ok(m.items["caps:5#0"].s === 2, "seed s is clamped to at least 2");
  const p = M.plan(m, decks.map((x) => x.deck), today, { budget: 5, spi: 6 });
  ok(p.due.length === 0, "nothing is due on the first day");
  const again = M.bootstrap(m, decks, today, () => ({}));
  ok(again.length === 0, "running it again changes nothing");
}

/* ---------- keep streak ---------- */
section("Keep streak");
{
  const sm = M.sideMem(M.newMem(), "geo");
  sm.days[day(0)] = { plan: ["a"], kept: true, next: day(1) };
  sm.days[day(1)] = { plan: ["b"], kept: true, next: day(3) };
  // day 2 not opened, but nothing was due until day 3: free
  sm.days[day(3)] = { plan: [], rest: true, act: false, next: day(4) }; // opened, nothing due: rest, not counted
  sm.days[day(4)] = { plan: ["c"], kept: true, next: day(5) };
  ok(M.keepStreak(sm, day(4)) === 3, `free and rest days don't break the streak (${M.keepStreak(sm, day(4))})`);
  ok(M.keepStreak(sm, day(5)) === 3, "today not done yet doesn't break it either");
  // day 5 not opened and something was due: broken
  ok(M.keepStreak(sm, day(6)) === 0, "a missed day with checks due breaks it");
  sm.days[day(6)] = { plan: ["d"], kept: true, next: day(7) };
  ok(M.keepStreak(sm, day(6)) === 1, "and it starts again");
}

/* ---------- achievements ---------- */
section("Achievements");
{
  const m = M.newMem(), sm = M.sideMem(m, "geo"), decks = [deckOf("caps:1", 10), deckOf("caps:2", 10)];
  const defs = M.achDefs([{ fam: "caps", decks, n: 20, title: (l) => `All 20 capitals level ${l}` }], null,
    { keep: (n) => `keep ${n}`, zero: "zero", pb: (n) => `pb ${n}`, quick: (n) => `quick ${n}`, comeback: "comeback", balanced: "balanced" });
  ok(defs.filter((a) => a.kind === "milestone").length === 4, "4 medal milestones per family, generated from its decks");
  ok(defs.every((a) => a.pay >= 10 && a.pay <= 50), "each pays 10 to 50 carrots");
  m.decks["caps:1"] = { medal: 2 }; m.decks["caps:2"] = { medal: 1 };
  const got = M.earn(defs, { mem: m, sm, day: day(0) }).map((a) => a.id);
  ok(got.includes("m:caps:1") && !got.includes("m:caps:2"), `all learned, not all solid: ${got.join(", ")}`);
  ok(M.earn(defs, { mem: m, sm, day: day(1) }).length === 0, "an achievement pays only once");
  sm.days[day(0)] = { sn: 500, sr: 200 };
  ok(M.balancedWeek(sm, day(3)), "70% of the week's time on new material: balanced week");
}

/* ---------- 90 days of a learner ---------- */
section("Simulation: 90 days, a new set added whenever the load allows");
function simulate(o) {
  const r = rng(o.seed), m = M.newMem(), side = "geo", sm = M.sideMem(m, side);
  sm.budget = o.budget; sm.spi = 6;
  const pool = o.sizes.map((n, i) => deckOf("set" + i, n));
  const truth = {}; // the learner's real memory, hidden from the scheduler: some items are harder
  // h = how hard the item is for this learner: hard items are answered slower and really grow 1.7x per review, easy ones 3.1x
  pool.forEach((d) => d.items.forEach((id) => { truth[id] = { h: r(), s: 0, t: null }; }));
  const msOf = (id) => Math.round(3500 + 11000 * truth[id].h + (r() - 0.5) * 3000);
  const answer = (id, dy) => {
    const tr = truth[id];
    const p = tr.t ? Math.pow(0.9, M.diff(tr.t, dy) / tr.s) : 0.15;
    const right = r() < p;
    const g = 1.7 + 1.4 * (1 - tr.h) + (r() - 0.5) * 0.4;
    if (right) { const w = tr.t ? Math.min(1, M.diff(tr.t, dy) / tr.s) : 1; tr.s = Math.max(tr.s, (tr.s || 1) * (1 + (g - 1) * w)); }
    else tr.s = 1;
    tr.t = dy;
    return right;
  };
  const active = [], log = [];
  let lastAdd = -99, learning = null, maxRev = 0, revTotal = 0, fullTotal = 0, maxRolled = 0, checks = 0, wobbles = 0;
  for (let i = 0; i < o.days; i++) {
    const dy = day(i);
    // 1. today's quick checks, within the budget
    const p = M.plan(m, active, dy, { budget: sm.budget, spi: sm.spi });
    M.noteDay(sm, m, active, dy, p);
    let rev = 0, full = 0;
    p.fit.forEach((x) => {
      const qs = M.buildCheck(m, x.deck, dy, r), res = qs.map((q) => ({ id: q.id, canary: q.canary, ok: answer(q.id, dy) }));
      res.forEach((z) => M.seen(m, z.id, { ok: z.ok, ms: msOf(z.id), day: dy }));
      const out = M.finishCheck(m, x.deck, res, dy, M.levelCtx(m, side, sm, r, x.deck.key));
      rev += qs.length * sm.spi + 4; full += x.deck.items.length * sm.spi; checks++; if (out.wobble) wobbles++;
    });
    M.clearedCheck(sm, m, active, dy);
    maxRolled = Math.max(maxRolled, p.rolled.length);
    // 2. new material: keep learning the current set, or start the next one when the load is light
    if (!learning && active.length + 1 <= pool.length && i - lastAdd >= o.gap && (p.light || !p.due.length) && !p.hold) { learning = pool[active.length]; active.push(learning); lastAdd = i; }
    if (learning) {
      const res = learning.items.map((id) => ({ id, ok: answer(id, dy) }));
      res.forEach((z) => M.seen(m, z.id, { ok: z.ok, ms: msOf(z.id), day: dy }));
      const acc = res.filter((z) => z.ok).length / res.length;
      if (M.learnRun(m, learning, { acc, cover: 1, day: dy }, M.levelCtx(m, side, sm, r, learning.key)).learned) learning = null;
    }
    maxRev = Math.max(maxRev, rev); revTotal += rev; fullTotal += full;
    log.push({ i, rev, due: p.due.length, fit: p.fit.length, rolled: p.rolled.length, decks: active.length });
  }
  const learned = active.filter((d) => m.decks[d.key] && m.decks[d.key].learned);
  const items = [].concat(...learned.map((d) => d.items)), end = day(o.days);
  const recall = items.reduce((a, id) => a + (truth[id].t ? Math.pow(0.9, M.diff(truth[id].t, end) / truth[id].s) : 0), 0) / (items.length || 1);
  const medals = [1, 2, 3, 4].map((l) => learned.filter((d) => m.decks[d.key].medal === l).length);
  const added = active.map((d) => d.key + "@day" + log.findIndex((x) => x.decks >= active.indexOf(d) + 1));
  return { log, maxRev, avgRev: revTotal / o.days, fullAvg: fullTotal / o.days, maxRolled, checks, wobbles, learned: learned.length, recall, medals, added, keep: M.keepStreak(sm, day(o.days - 1)), bestKeep: sm.bestKeep };
}
{
  const s = simulate({ seed: 42, days: 90, budget: 5, sizes: [12, 12, 12, 11, 44, 24], gap: 7 });
  const weeks = []; for (let w = 0; w < 13; w++) { const xs = s.log.slice(w * 7, w * 7 + 7); weeks.push(Math.round(xs.reduce((a, x) => a + x.rev, 0) / xs.length)); }
  console.log(`  6 sets, 5-minute budget. Sets added: ${s.added.join(", ")}`);
  console.log(`  review per day: average ${Math.round(s.avgRev)}s, most on any day ${s.maxRev}s (budget 300s). Replaying every due set in full would average ${Math.round(s.fullAvg)}s.`);
  console.log(`  average review seconds per day, week by week: ${weeks.join(" ")}`);
  console.log(`  ${s.checks} quick checks, ${s.wobbles} wobbles, most rolled to tomorrow on one day: ${s.maxRolled}`);
  console.log(`  learned ${s.learned} of 6; medals (learned/solid/locked in/permanent): ${s.medals.join("/")}; real recall of learned items on day 90: ${(s.recall * 100).toFixed(1)}%`);
  console.log(`  keep streak at the end: ${s.keep} days (best ${s.bestKeep})`);
  ok(s.maxRev <= 300, `review time stays under the 5-minute budget every day (max ${s.maxRev}s)`);
  ok(s.learned === 6, "all 6 sets get learned while reviews continue");
  ok(s.recall >= 0.8, `what was learned is still remembered at the end (${(s.recall * 100).toFixed(1)}%)`);
  ok(s.avgRev < s.fullAvg * 0.6, `quick checks take ${Math.round((100 * s.avgRev) / s.fullAvg)}% of the time full replays of the same sets would`);
  ok(s.maxRolled <= 3, `no backlog pile-up (at most ${s.maxRolled} rolled over on a day)`);

  const h = simulate({ seed: 7, days: 90, budget: 5, sizes: [12, 12, 12, 11, 44, 24, 31, 25, 24, 13, 14, 22, 10, 10, 10, 10, 10, 23, 22], gap: 3 });
  console.log(`  Heavier: 19 sets offered every 3 days. Learned ${h.learned}; review average ${Math.round(h.avgRev)}s, max ${h.maxRev}s; full replays would average ${Math.round(h.fullAvg)}s; most rolled ${h.maxRolled}; recall ${(h.recall * 100).toFixed(1)}%`);
  ok(h.maxRev <= 300, `even with 19 sets the daily review stays in budget (max ${h.maxRev}s)`);
  ok(h.recall >= 0.75, `and the learned sets stay remembered (${(h.recall * 100).toFixed(1)}%)`);
}

/* ---------- Trouble board items ---------- */
section("Trouble board items count as weak");
{
  const m = M.newMem(), d = deckOf("geo:t", 10), hot = new Set(["geo:t#3", "geo:t#7"]);
  d.items.forEach((id) => { for (let k = 0; k < 4; k++) M.seen(m, id, { ok: true, ms: 2500, day: day(k * 5) }); }); // all well learned
  const plain = M.deckView(m, d, day(16));
  ok(plain.weak.length === 0, `a well-learned deck has no weak items (${plain.weak.length})`);
  const hd = Object.assign({}, d, { hot: (id) => hot.has(id) }), v = M.deckView(m, hd, day(16));
  ok(v.weak.length === 2 && v.weak.every((x) => hot.has(x.id)), `its two Trouble board items read as weak (${v.weak.map((x) => x.id)})`);
  const qs = M.buildCheck(m, hd, day(16), rng(4)).filter((q) => !q.canary).map((q) => q.id);
  ok(qs.length === 2 && qs.every((id) => hot.has(id)), `a check asks them as weak questions (${qs})`);
  const far = M.nextDate(m, d, day(16), { rng: rng(1) }), near3 = M.nextDate(m, hd, day(16), { rng: rng(1) });
  ok(M.diff(day(16), near3) <= 4 && M.diff(day(16), far) > M.diff(day(16), near3), `with trouble items the next check comes sooner (${M.diff(day(16), near3)} days, not ${M.diff(day(16), far)})`);
}

console.log(`\n${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
