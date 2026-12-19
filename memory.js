/* Poco a Poco - memory: how well each thing is remembered, quick checks instead of full replays, a daily review budget,
   medals and achievements. Loaded after app.js; app.js calls in through POCO_APP.mem (see "MEMORY HOOKS" in app.js).

   The model, per item (a president, a flag, a state capital, a board word):
     s  stability in days, t  last seen (YYYY-MM-DD), l  lapses, n  right answers in a row
     recall R = 0.9 ^ (days since t / s). New items start at s = 1.
     Right on the first try: s grows 1.8-3.0x (fast and unhinted grows most; tapping a picture is easier than typing, so it grows less).
       The growth is scaled by how far the item had faded (days since / s), so replaying a board the same day adds nothing.
     Missed: s drops to 1 day and, if it had been learned, lapses go up.
   A deck is a presidents range, a flag region, a capitals group or a word board.
     Learned: the first run with 90% or more right on the first try. From then on it is never replayed in full for review:
     a CHECK asks every item with R < 0.85 plus about 5 strong ones as canaries, at most about 12 questions.
     Every canary right: the strong items not asked get credit (s x 1.5). A canary missed: the deck wobbles, its next check
     comes sooner with a bigger sample.
     Medals: Learned, then Solid (a check passed 7+ days after learning), Locked in (30+), Permanent (90+).
   Today: due checks, lowest recall first, fill a time budget (3, 5, 10 or 15 minutes, estimated from the person's own
     seconds per answer). The rest rolls to tomorrow. Check dates get +-20% jitter and a per-day cap so decks learned the
     same week don't all come due together.
   Everything lives in S.mem (synced with the rest of S). Each side keeps its own budget, days, streak and trophies,
   because each side can be a different learner. */
(function (root) {
  "use strict";

  /* ================= core: plain functions on a mem object (run by memory_test.js in node) ================= */
  const DAY = 86400000;
  const dnum = (k) => { const [y, m, d] = k.split("-").map(Number); return Math.round(Date.UTC(y, m - 1, d) / DAY); };
  const dkey = (n) => new Date(n * DAY).toISOString().slice(0, 10);
  const addD = (k, n) => dkey(dnum(k) + n);
  const diff = (a, b) => dnum(b) - dnum(a); // days from a to b
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const TARGET = 0.85; // an item under this recall is "weak" and gets asked in the next check
  const HOT_R = 0.5, HOT_IV = 3; // a Trouble board item reads as this weak at most, and its deck's next check is at most 3 days away
  const DUE_K = Math.log(TARGET) / Math.log(0.9); // R hits TARGET after 1.54 x s days
  const CANARIES = 5, CHECK_CAP = 12, LEARN = 0.9, PASS = 0.8, CREDIT = 1.5;
  const MEDAL_DAYS = [0, 0, 7, 30, 90];

  function newMem() { return { v: 1, items: {}, decks: {}, sides: {}, boot: {} }; }
  function fixMem(m) {
    m = m || newMem();
    m.items = m.items || {}; m.decks = m.decks || {}; m.sides = m.sides || {}; m.boot = m.boot || {};
    return m;
  }
  function sideMem(mem, side) {
    const x = mem.sides[side] = mem.sides[side] || {};
    x.budget = x.budget || 5; x.days = x.days || {}; x.ach = x.ach || {}; x.spi = x.spi || 6;
    x.pb = x.pb || 0; x.quick = x.quick || 0; x.comeback = x.comeback || 0; x.bestKeep = x.bestKeep || 0;
    return x;
  }
  const deckRec = (mem, deck) => (mem.decks[deck.key] = mem.decks[deck.key] || { side: deck.side, medal: 0, wob: 0, checks: 0 });
  const recall = (it, day) => (it ? Math.pow(0.9, Math.max(0, diff(it.t, day)) / it.s) : 0);
  const dueIn = (it, day) => (it ? dnum(it.t) + DUE_K * it.s - dnum(day) : -1); // days until the item turns weak (negative: already weak)
  const round2 = (x) => Math.round(x * 100) / 100;

  // How much a right answer multiplies s, before it is scaled by how far the item had faded.
  function growth(o) {
    let g = 2.4; // timing unknown
    if (o.ms > 0) g = o.ms <= 4000 ? 3 : o.ms >= 15000 ? 1.8 : 3 - (1.2 * (o.ms - 4000)) / 11000;
    if (o.hint) g = 1.8;
    if (o.easy) g = 1.8 + (g - 1.8) / 4; // tap the right picture: recognition, not recall
    return g;
  }
  // One answer. o = { ok, ms, hint, easy, day }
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
  // deck.hot(id), if given, marks items the learner put on a Trouble board: they count as weak (recall at most HOT_R).
  function deckView(mem, deck, day) {
    const rs = deck.items.map((id) => { const r = recall(mem.items[id], day); return { id, r: deck.hot && deck.hot(id) ? Math.min(r, HOT_R) : r }; });
    const weak = rs.filter((x) => x.r < TARGET).sort((a, b) => a.r - b.r), strong = rs.filter((x) => x.r >= TARGET);
    return { weak, strong, meanR: rs.length ? rs.reduce((a, x) => a + x.r, 0) / rs.length : 1 };
  }
  // How many weak and canary questions a check of this deck asks.
  function checkCounts(mem, deck, day) {
    const v = deckView(mem, deck, day), wob = Math.min(2, (mem.decks[deck.key] || {}).wob || 0);
    const cap = CHECK_CAP + 3 * wob, canWant = CANARIES + 2 * wob;
    let nCan = Math.min(v.strong.length, canWant, Math.max(3, cap - v.weak.length));
    const nWeak = Math.min(v.weak.length, cap - nCan);
    nCan = Math.min(v.strong.length, canWant, cap - nWeak);
    return { v, nWeak, nCan, n: nWeak + nCan };
  }
  function shuffle(a, rng) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  // The questions of one check: the weakest items first, then canaries picked at random from the strong ones.
  function buildCheck(mem, deck, day, rng) {
    rng = rng || Math.random;
    const c = checkCounts(mem, deck, day);
    const qs = c.v.weak.slice(0, c.nWeak).map((x) => ({ id: x.id, canary: false }))
      .concat(shuffle(c.v.strong, rng).slice(0, c.nCan).map((x) => ({ id: x.id, canary: true })));
    return shuffle(qs, rng);
  }
  /* The next check date: when about a quarter of the deck has turned weak. Then +-20% jitter, and the per-day cap:
     the date moves to the nearest day in the window that still has room. ctx = { rng, cap, load(dateKey) } */
  function nextDate(mem, deck, day, ctx) {
    ctx = ctx || {};
    const ds = deck.items.map((id) => dueIn(mem.items[id], day)).sort((a, b) => a - b);
    let iv = Math.max(1, Math.round(ds.length ? ds[Math.floor((ds.length - 1) * 0.25)] : 1));
    const d = mem.decks[deck.key] || {};
    if (d.wob) iv = Math.max(1, Math.min(Math.round(iv / 2), 4 - Math.min(2, d.wob)));
    if (deck.hot && deck.items.some((id) => deck.hot(id))) iv = Math.min(iv, HOT_IV); // a deck with Trouble board items comes back sooner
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
  // A passed check or a good full run: medals go up with time since learning, a wobble clears.
  function passed(mem, deck, rec, day, credit) {
    const age = diff(rec.learned, day), lvl = age >= MEDAL_DAYS[4] ? 4 : age >= MEDAL_DAYS[3] ? 3 : age >= MEDAL_DAYS[2] ? 2 : 1;
    const out = { medalUp: lvl > rec.medal ? lvl : 0, comeback: rec.wob > 0 && Math.max(lvl, rec.medal) >= 2 };
    if (lvl > rec.medal) rec.medal = lvl;
    rec.wob = 0; rec.passes = (rec.passes || 0) + 1;
    if (credit) credit.forEach((id) => { const it = mem.items[id]; if (it) it.s = round2(Math.min(3650, it.s * CREDIT)); });
    return out;
  }
  // results = [{ id, ok, canary }] from one check (each answer already went through seen()).
  function finishCheck(mem, deck, results, day, ctx) {
    const rec = deckRec(mem, deck), asked = new Set(results.map((r) => r.id));
    const canFail = results.some((r) => r.canary && !r.ok), right = results.filter((r) => r.ok).length;
    const acc = results.length ? right / results.length : 1;
    let out = { medalUp: 0, comeback: false };
    const strongLeft = deck.items.filter((id) => !asked.has(id) && recall(mem.items[id], day) >= TARGET && !(deck.hot && deck.hot(id)));
    if (canFail) rec.wob = Math.min(3, (rec.wob || 0) + 1);
    else if (acc >= PASS) out = passed(mem, deck, rec, day, strongLeft);
    else strongLeft.forEach((id) => { const it = mem.items[id]; if (it) it.s = round2(it.s * CREDIT); }); // canaries held: the strong ones still get credit
    rec.checks = (rec.checks || 0) + 1; rec.last = day;
    rec.next = nextDate(mem, deck, day, ctx);
    return Object.assign(out, { passed: !canFail && acc >= PASS, wobble: canFail, acc, right, n: results.length, next: rec.next });
  }
  /* A normal game run that covered this deck. acc = first-try accuracy on the deck's items, cover = share of the deck asked.
     Not learned yet: 90%+ makes it Learned. Learned already: a run this good counts as a passed check; a poor one wobbles it. */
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
  /* Today's plan for one side. decks = that side's decks. o = { budget (minutes), spi (seconds per answer), lessons (seconds of
     lesson reviews due) }. Lesson reviews come first (they are part of the daily lessons) but never take more than half the budget. */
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
    // Riskiest first. Each day a check waits it moves up a little, so one that rolled over is never starved.
    due.sort((a, b) => a.r - 0.03 * a.late - (b.r - 0.03 * b.late) || b.late - a.late);
    upcoming.sort((a, b) => (a.next < b.next ? -1 : a.next > b.next ? 1 : 0));
    const room = Math.max(budget * 0.5, budget - lessons), fit = [], rolled = [];
    let used = 0;
    due.forEach((x) => { if (!rolled.length && (!fit.length || used + x.est <= room)) { fit.push(x); used += x.est; } else rolled.push(x); });
    const total = due.reduce((a, x) => a + x.est, 0) + lessons;
    return { due, fit, rolled, upcoming, fitSecs: used, totalSecs: total, lessons, budget, heavy: total > budget, light: total <= budget * 0.5 };
  }
  // Per-day cap of checks, from the budget: a full check is 12 answers.
  const dayCap = (sm) => Math.max(2, Math.floor((sm.budget * 60) / (CHECK_CAP * (sm.spi || 6) + 4)));
  // The leveling context for one side: how many of that side's other decks already have a check on a date.
  function levelCtx(mem, side, sm, rng, exceptKey) {
    return {
      rng: rng || Math.random, cap: dayCap(sm),
      load: (k) => Object.keys(mem.decks).filter((dk) => dk !== exceptKey && mem.decks[dk].side === side && mem.decks[dk].next === k).length
    };
  }
  /* First run: decks with an old best of 90%+ are Learned on that date. Their items get s = days since (2 to 10) and
     t = that date, so each is at R ~ 0.9 now and the first checks fall 1 to 5 days out, older ones later; then leveling spreads them.
     entries = [{ deck, hist: [{ pct, at }] }] */
  function bootstrap(mem, entries, day, ctxFor) {
    const out = [];
    entries.map((e) => ({ e, ok: e.hist.filter((h) => h.pct >= LEARN * 100 && h.at && h.at <= day).map((h) => h.at).sort()[0] }))
      .sort((a, b) => ((a.ok || "9") < (b.ok || "9") ? -1 : 1))
      .forEach(({ e, ok }) => {
        const rec = deckRec(mem, e.deck);
        if (rec.learned || rec.tried) return;
        const tried = e.hist.map((h) => h.at).filter(Boolean).sort()[0];
        if (tried) rec.tried = tried;
        if (!ok) return;
        rec.learned = ok; rec.medal = 1; rec.boot = 1;
        const s = clamp(diff(ok, day), 2, 10);
        e.deck.items.forEach((id) => { if (!mem.items[id]) mem.items[id] = { s, t: ok, l: 0, n: 1 }; });
        rec.next = nextDate(mem, e.deck, day, ctxFor ? ctxFor(e.deck) : {});
        out.push(e.deck.key);
      });
    return out;
  }
  /* Days. sm.days[day] = { plan: [deck keys in today's budget], rest (nothing was due), kept (today's budgeted checks done),
     all (nothing left due at all), act (practiced something), next (earliest check date after the day), sn/sr (seconds new/review) } */
  function noteDay(sm, mem, decks, day, p) {
    const r = sm.days[day] = sm.days[day] || {};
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
  // A day not opened is free (doesn't break the streak) if nothing was due that day, judging by the last record before it.
  function freeDay(sm, d) {
    for (let i = 1; i <= 90; i++) { const p = sm.days[addD(d, -i)]; if (p) return !!(p.next && p.next > d); }
    return false;
  }
  const keptDay = (r) => !!(r && (r.kept || (r.rest && r.act)));
  // Days in a row with today's checks cleared. Rest days and free days are skipped, not counted. Today never breaks it.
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
  // Calendar days in a row (ending today) with nothing left overdue. Needs some checking in it, not just quiet days.
  function zeroRun(sm, day) {
    let span = 0, checked = 0, d = day;
    for (let i = 0; i < 400; i++, d = addD(d, -1)) {
      const r = sm.days[d];
      if (r && r.kept && r.all) { span++; checked++; continue; }
      if (r ? r.rest && r.all !== false : i > 0 && freeDay(sm, d)) { span++; continue; }
      if (i === 0) continue; // today, not finished yet
      break;
    }
    return checked >= 3 ? span : 0;
  }
  function balancedWeek(sm, day) {
    let sn = 0, sr = 0;
    for (let i = 0; i < 7; i++) { const r = sm.days[addD(day, -i)]; if (r) { sn += r.sn || 0; sr += r.sr || 0; } }
    return sn + sr >= 600 && sn / (sn + sr) >= 0.6;
  }
  /* Achievements, generated from the decks that exist. fams = [{ fam, decks, n (items), title(levelIndex) }],
     words = { total, label(n, levelIndex) } or null, text = { keep(n), zero, pb(n), quick(n), comeback, balanced } */
  function achDefs(fams, words, text) {
    const defs = [];
    const medal = (ctx, d) => ((ctx.mem.decks[d.key] || {}).medal || 0);
    fams.forEach((f) => [1, 2, 3, 4].forEach((lvl) => defs.push({
      id: `m:${f.fam}:${lvl}`, kind: "milestone", lvl, name: f.title(lvl), pay: clamp(Math.round(8 + f.n / 5 + lvl * 6), 10, 50),
      prog: (ctx) => [f.decks.filter((d) => medal(ctx, d) >= lvl).length, f.decks.length]
    })));
    if (words) [50, 100, 250, 500, 1000].filter((n) => n <= words.total).forEach((n) => [2, 4].forEach((lvl) => defs.push({
      id: `w:${n}:${lvl}`, kind: "milestone", lvl, name: words.label(n, lvl), pay: clamp(Math.round(8 + n / 5 + lvl * 6), 10, 50),
      prog: (ctx) => [Math.min(n, words.decks.filter((d) => medal(ctx, d) >= lvl).reduce((a, d) => a + d.items.length, 0)), n]
    })));
    [[7, 15], [30, 30], [100, 50]].forEach(([n, pay]) => defs.push({ id: `k:${n}`, kind: "habit", name: text.keep(n), pay, prog: (ctx) => [Math.min(n, ctx.sm.bestKeep || 0), n] }));
    defs.push({ id: "z:7", kind: "habit", name: text.zero, pay: 25, prog: (ctx) => [Math.min(7, zeroRun(ctx.sm, ctx.day)), 7] });
    [[1, 10], [10, 25]].forEach(([n, pay]) => defs.push({ id: `pb:${n}`, kind: "self", name: text.pb(n), pay, prog: (ctx) => [Math.min(n, ctx.sm.pb), n] }));
    [[1, 15], [5, 30]].forEach(([n, pay]) => defs.push({ id: `q:${n}`, kind: "self", name: text.quick(n), pay, prog: (ctx) => [Math.min(n, ctx.sm.quick), n] }));
    defs.push({ id: "cb:1", kind: "self", name: text.comeback, pay: 20, prog: (ctx) => [Math.min(1, ctx.sm.comeback), 1] });
    defs.push({ id: "bal:1", kind: "self", name: text.balanced, pay: 20, prog: (ctx) => [balancedWeek(ctx.sm, ctx.day) || ctx.sm.ach["bal:1"] ? 1 : 0, 1] });
    return defs;
  }
  // Newly earned achievements: stamped with the date. The caller pays them (once ever, outside the daily carrot cap).
  function earn(defs, ctx) {
    const out = [];
    defs.forEach((a) => { if (ctx.sm.ach[a.id]) return; const [x, n] = a.prog(ctx); if (n && x >= n) { ctx.sm.ach[a.id] = ctx.day; out.push(a); } });
    return out;
  }

  const CORE = { newMem, fixMem, sideMem, deckRec, recall, dueIn, growth, seen, deckView, checkCounts, buildCheck, nextDate, level, finishCheck, learnRun, plan, dayCap, levelCtx, bootstrap, noteDay, clearedCheck, keepStreak, zeroRun, balancedWeek, achDefs, earn, addD, diff, TARGET, DUE_K };
  if (typeof module !== "undefined" && module.exports) module.exports = CORE;
  if (!root || !root.POCO_APP || !root.POCO_APP.lib) return;

  /* ================= the app side: hooks, Today card, checks, medals, trophy room ================= */
  const app = root.POCO_APP, L = app.lib, esc = app.esc;
  const side = () => app.side();
  const T = (en, es) => (side() === "en" ? `${en} · ${es}` : en); // Geography and Spanish: English UI. English side: both.
  const S = () => app.S;
  const mem = () => (S().mem = fixMem(S().mem));
  const day = () => app.today();
  const SM = () => sideMem(mem(), side());
  const ctxFor = (deck) => levelCtx(mem(), deck.side, sideMem(mem(), deck.side), Math.random, deck.key);
  const LEVEL = ["", "Learned", "Solid", "Locked in", "Permanent"], LEVEL_ES = ["", "Aprendido", "Firme", "Asegurado", "Permanente"];
  const lvlWord = (l) => T(LEVEL[l].toLowerCase(), LEVEL_ES[l].toLowerCase());

  /* ---------- drawings: medals and trophies, flat cut paper ---------- */
  const MEDAL_C = [null, ["#d98943", "#a85f24", "#f2b27a"], ["#aebccb", "#6f8193", "#dde5ee"], ["#f5b400", "#b37f00", "#ffdd6e"], ["#2b59ff", "#1a3aa8", "#8fa8ff"]];
  function medal(lvl, size, wob) {
    size = size || 26;
    if (!lvl) return `<svg class="mem-medal" width="${size}" height="${Math.round(size * 1.2)}" viewBox="0 0 40 48" aria-hidden="true"><circle cx="20" cy="30" r="12" fill="none" stroke="currentColor" stroke-opacity=".35" stroke-width="2.5" stroke-dasharray="4 3.2"/></svg>`;
    const [c, edge, lite] = MEDAL_C[lvl];
    const glyph = lvl === 1 ? `<path d="M14.5 30.5l4 4 7-8.5" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`
      : lvl === 2 ? `<path d="M20 22.5l7 3v5c0 4-3 6.5-7 8-4-1.5-7-4-7-8v-5z" fill="#fff"/>`
      : lvl === 3 ? `<rect x="14.5" y="28" width="11" height="8.5" rx="1.6" fill="#fff"/><path d="M16.8 28.5v-2.8a3.2 3.2 0 0 1 6.4 0v2.8" fill="none" stroke="#fff" stroke-width="2.4"/>`
      : `<path d="M20 21.5l2.6 5.4 5.9.8-4.3 4.1 1.1 5.8-5.3-2.8-5.3 2.8 1.1-5.8-4.3-4.1 5.9-.8z" fill="#ffd84d" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/>`;
    return `<svg class="mem-medal${wob ? " wob" : ""}" width="${size}" height="${Math.round(size * 1.2)}" viewBox="0 0 40 48" aria-hidden="true">
      <path d="M11 1h8l3.5 17h-8z" fill="#e4007c"/><path d="M21 1h8l-3.5 17h-8z" fill="#00a39a"/><path d="M11 1h8l1 5h-8z" fill="#000" opacity=".12"/>
      <circle cx="21.6" cy="31.6" r="13" fill="#2a0a2e" opacity=".22"/><circle cx="20" cy="30" r="13" fill="${c}" stroke="${edge}" stroke-width="2"/>
      <circle cx="20" cy="30" r="9.6" fill="${lite}" opacity=".45"/>${glyph}</svg>`;
  }
  function cup(on, size) {
    size = size || 46;
    const c = on ? "#ffc300" : "#d9d0dd", e = on ? "#c99400" : "#b3a8b8", b = on ? "#e4007c" : "#c7bccc";
    return `<svg class="mem-cup" width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">
      <path d="M13 9H6.5c0 7 3 11 8.5 11.5M35 9h6.5c0 7-3 11-8.5 11.5" fill="none" stroke="${e}" stroke-width="3" stroke-linecap="round"/>
      <path d="M14.4 7.4h21v9.5c0 7-4.6 11.2-10.5 11.2S14.4 23.9 14.4 16.9z" fill="#2a0a2e" opacity=".18"/>
      <path d="M13 6h21v9.5C34 22.5 29.4 26.7 23.5 26.7S13 22.5 13 15.5z" fill="${c}" stroke="${e}" stroke-width="1.8"/>
      <path d="M18 10.5v5c0 2.6 1.3 4.6 3.3 5.6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>
      <rect x="20.5" y="26" width="6" height="8" fill="${e}"/><rect x="13.5" y="34" width="20" height="7.5" rx="2" fill="${b}"/>
      <rect x="15.5" y="36" width="16" height="2" rx="1" fill="#fff" opacity=".35"/></svg>`;
  }
  const keepIcon = (size) => `<svg class="mem-keepic" width="${size || 20}" height="${size || 20}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12.8" cy="12.8" r="10" fill="#2a0a2e" opacity=".18"/><circle cx="12" cy="12" r="10" fill="#00a39a"/><path d="M7.4 12.4l3.1 3.1 6.2-6.7" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  /* ---------- the decks of the open side, and every item's question ---------- */
  let CAT = null;
  const FLAG_FAM = { eu: "Europe", af: "Africa", as: "Asia", ca: "the Caribbean", oc: "Oceania", am: "the Americas" };
  function catalog() {
    const sd = side(), boards = sd === "geo" ? null : L.boards;
    if (CAT && CAT.sd === sd && CAT.boards === boards) return CAT;
    const decks = [], items = {}, byGame = {};
    const add = (game, deck) => { deck.side = sd; deck.game = game; decks.push(deck); (byGame[game] = byGame[game] || []).push(deck); };
    if (sd === "geo") {
      L.PB_RANGES.forEach(([a, b]) => {
        const list = L.PRES.filter((p) => p.n >= a && p.n <= b);
        add("pres", { key: `geo:pres:${a}-${b}`, fam: "pres", name: `Presidents ${a}–${b}`, short: `${a}–${b}`, a, b, items: list.map((p) => p.id), open: () => L.presBoard(a, b, !!L.PS().hard) });
        list.forEach((p) => { items[p.id] = { kind: "pres", c: "var(--pres)", label: "Type the name", prompt: `Who was the ${L.ordinal(p.n)} president?`, answer: p.name, pic: L.presPic(p), hint: p.name.split(" ").pop(), check: (v) => L.presTyped(v, p), say: p.name }; });
      });
      Object.values(L.CAPREG).forEach((R) => {
        const z = L.capSize(R), N = R.list.length;
        for (let g = 1; g <= R.groups; g++) {
          const list = R.list.slice(g * z - z, Math.min(g * z, N)), pre = R.mem;
          add("caps" + R.k, { key: `geo:caps${R.k}:${g}`, fam: "caps" + R.k, name: `${R.where} capitals ${g}`, short: `${g}`, sub: `${list[0].st} to ${list[list.length - 1].st}`, items: list.map((c) => pre + c.st),
            open: () => { L.CS(R).groups = R.groups > 1 ? [g] : undefined; app.save(); L.capPlay(R); } });
          list.forEach((c) => { items[pre + c.st] = { kind: "cap", c: "#5b21b6", label: "What's the capital of", prompt: c.st, answer: c.cap, hint: c.cap, check: (v) => L.checkTyped(L.deaccent(v), c.alts.map(L.deaccent)) }; });
        }
      });
      L.FLAG_SETS.forEach((g) => {
        add("flags", { key: `geo:flags:${g.key}`, fam: "flags:" + g.key.replace(/\d$/, ""), name: `${g.name} flags`, short: g.name, items: g.list.map((f) => "f:" + f.code), open: () => { L.FS().group = g.key; app.save(); L.flagStart(g.key); } });
      });
      ["lk1", "lk2"].filter((k) => L.LOOKS[k]).forEach((k, i) => {
        add("looks", { key: `geo:flags:${k}`, fam: "looks", name: L.LOOKS[k].name, short: `Set ${i + 1}`, items: L.LOOKS[k].list.map((f) => "f:" + f.code), open: () => { L.FS().look = k; app.save(); L.flagStart(k); } });
      });
      L.FLAGS.forEach((f) => { items["f:" + f.code] = { kind: "flag", c: "var(--flags)", label: "Which country is this?", img: L.flagPic(f), prompt: "", answer: f.name, hint: f.name, check: (v) => L.flagTyped(v, f) }; });
    } else {
      const es = sd === "es", pre = es ? "ws:" : "we:";
      Object.values(boards || {}).forEach((A) => (A.all || [A]).forEach((B) => {
        const n = B.n || 1, k = `${pre}${B.key}:${n}:`;
        add("words", { key: `${sd}:wb:${B.key}:${n}`, fam: "wb:" + B.key, name: B.name, short: B.name, level: B.key.toUpperCase(), board: B, items: B.list.map((w) => k + w.en),
          open: () => { const P = L.P(); P.wbLevel = B.key; P.wbNum = P.wbNum || {}; P.wbNum[B.key] = n; app.save(); L.wbPlay(B); } });
        B.list.forEach((w) => {
          items[k + w.en] = { kind: "word", c: "var(--pink)", label: es ? "In Spanish?" : "In English? · ¿En inglés?", prompt: w.es, answer: w.en, pic: w.pic || "", hint: w.en, say: w.en, wpic: !!w.pic,
            check: (v) => { if (!es) return L.checkTyped(v, [w.en], true); const r = L.checkEs(v, L.esAnswers(w.en)); return r; }, accent: es ? (v) => L.accentMsg(v, L.esAnswers(w.en)) : null };
        });
      }));
    }
    decks.forEach((d) => { d.hot = (id) => !!(L.isTrouble && L.isTrouble(id)); }); // Trouble board items (app.js TROUBLE_CATS)
    const byKey = {}; decks.forEach((d) => { byKey[d.key] = d; });
    CAT = { sd, boards, decks, items, byGame, byKey, fams: famsOf(decks, sd) };
    return CAT;
  }
  function famsOf(decks, sd) {
    const by = {};
    decks.forEach((d) => { (by[d.fam] = by[d.fam] || []).push(d); });
    const fams = Object.keys(by).map((fam) => {
      const ds = by[fam], n = new Set([].concat(...ds.map((d) => d.items))).size;
      let title;
      if (fam === "pres") title = (l) => `All ${n} presidents ${lvlWord(l)}`;
      else if (fam === "capsus") title = (l) => `All ${n} state capitals ${lvlWord(l)}`;
      else if (fam === "capseu") title = (l) => `All ${n} capitals of Europe ${lvlWord(l)}`;
      else if (fam === "capsaf") title = (l) => `All ${n} capitals of Africa ${lvlWord(l)}`;
      else if (fam === "looks") title = (l) => `Every look-alike flag ${lvlWord(l)}`;
      else if (fam.startsWith("flags:")) title = (l) => `Every flag of ${FLAG_FAM[fam.slice(6)] || ds[0].short} ${lvlWord(l)}`;
      else title = (l) => T(`Every ${ds[0].level} board ${LEVEL[l].toLowerCase()}`, `Todos los tableros ${ds[0].level}: ${LEVEL_ES[l].toLowerCase()}`);
      return { fam, decks: ds, n, title };
    });
    const world = decks.filter((d) => d.fam.startsWith("flags:"));
    if (world.length > 1) fams.push({ fam: "world", decks: world, n: new Set([].concat(...world.map((d) => d.items))).size, title: (l) => `Every flag in the world ${lvlWord(l)}` });
    return fams;
  }
  function defs() {
    const c = catalog(), sd = side();
    const words = sd === "geo" ? null : {
      decks: c.decks, total: c.decks.reduce((a, d) => a + d.items.length, 0),
      label: (n, l) => (sd === "es" ? `${n} Spanish words ${LEVEL[l].toLowerCase()}` : T(`${n} English words ${LEVEL[l].toLowerCase()}`, `${n} palabras en inglés: ${LEVEL_ES[l].toLowerCase()}`))
    };
    return achDefs(c.fams, words, {
      keep: (n) => T(`Kept up ${n} days in a row`, `${n} días seguidos al día`),
      zero: T("Zero overdue for a week", "Nada pendiente por una semana"),
      pb: (n) => (n === 1 ? T("Beat your own best", "Superaste tu récord") : T(`${n} personal bests`, `${n} récords personales`)),
      quick: (n) => (n === 1 ? T("Learned a set within 3 days", "Aprendiste un set en 3 días") : T(`${n} sets learned within 3 days`, `${n} sets aprendidos en 3 días`)),
      comeback: T("Comeback: a wobbly set back to solid", "Regreso: un set tambaleante otra vez firme"),
      balanced: T("Balanced week: 60% on new things", "Semana equilibrada: 60% en cosas nuevas")
    });
  }

  /* ---------- toasts, one after another ---------- */
  let TQ = [], tBusy = false, tSide = null;
  function toastQ(html) { if (tSide !== side()) { TQ = []; tSide = side(); } TQ.push(html); if (!tBusy) pump(); }
  function pump() { if (tSide !== side()) TQ = []; const h = TQ.shift(); if (!h) { tBusy = false; return; } tBusy = true; app.toast(`<span class="mem-toast">${h}</span>`); setTimeout(pump, 2800); }
  // Pay and announce what was just earned. quiet: one toast for all of them (the first run, from history).
  function award(quiet) {
    const sm = SM(), got = earn(defs(), { mem: mem(), sm, day: day() });
    if (!got.length) return [];
    const e = app.ECO(); let paid = 0;
    got.forEach((a) => { e.carrots += a.pay; e.total += a.pay; paid += a.pay; });
    app.save();
    if (quiet || got.length > 2) toastQ(`${cup(true, 30)}<span><b>${T(quiet ? `${got.length} trophies from your past work` : `${got.length} new trophies`, quiet ? `${got.length} trofeos por lo que ya hiciste` : `${got.length} trofeos nuevos`)}</b><br>+${paid} ${T("carrots", "zanahorias")}</span>`);
    else got.forEach((a) => toastQ(`${cup(true, 30)}<span><b>${esc(a.name)}</b><br>+${a.pay} ${T("carrots", "zanahorias")}</span>`));
    return got;
  }

  /* ---------- hooks from the games ---------- */
  let RUN = { ids: new Map(), at: 0 };
  const runReset = () => { RUN = { ids: new Map(), at: 0 }; };
  function itemId(game, raw) {
    if (game === "pres") return raw;
    if (game === "flags") return "f:" + raw;
    if (typeof game === "string" && game.startsWith("caps") && L.CAPREG[game.slice(4)]) return L.CAPREG[game.slice(4)].mem + raw; // cu:, ce:, ca:
    if (game && game.list) return `${side() === "es" ? "ws:" : "we:"}${game.key}:${game.n || 1}:${raw}`; // a word board
    return null;
  }
  function dayRec() { const sm = SM(); return (sm.days[day()] = sm.days[day()] || {}); }
  // MEM.seen(deck or game, item, { ok, ms, hint, easy }): one answer, first try. Only the first answer to an item in a run counts.
  function seenHook(game, raw, o) {
    const id = itemId(game, raw), now = Date.now();
    if (!id || !S()) return;
    if (now - RUN.at > 10 * 60000) runReset();
    const ms = o.ms || (RUN.at ? now - RUN.at : 0);
    RUN.at = now;
    if (RUN.ids.has(id)) return;
    RUN.ids.set(id, !!o.ok);
    seen(mem(), id, { ok: !!o.ok, ms: ms > 0 && ms < 60000 ? ms : 0, hint: !!o.hint, easy: !!o.easy, day: day() });
    if (!o.easy && ms > 800 && ms < 60000) { const sm = SM(); sm.spi = Math.max(3, Math.round((sm.spi * 0.9 + Math.min(30, ms / 1000) * 0.1) * 10) / 10); }
    dayRec().act = true;
  }
  function decksFor(game, key) {
    const c = catalog(), list = c.byGame[game && game.list ? "words" : game] || [];
    if (game && game.list) return list.filter((d) => d.board === game);
    key = String(key || "");
    if (game === "pres") {
      const k = key.replace(/:hard$/, ""), m = k.match(/^(\d+)-(\d+)$/);
      return m ? list.filter((d) => d.a >= +m[1] && d.b <= +m[2]) : list;
    }
    if (game === "flags") {
      const g = key.split(":")[0];
      if (L.LOOKS[g]) return (g === "lk" ? ["lk1", "lk2"] : [g]).map((k) => c.byKey[`geo:flags:${k}`]).filter(Boolean);
      return L.flagParts(g).map((k) => c.byKey[`geo:flags:${k}`]).filter(Boolean);
    }
    if (typeof game === "string" && game.startsWith("caps") && L.CAPREG[game.slice(4)]) {
      const R = L.CAPREG[game.slice(4)], z = L.capSize(R), k = key.replace(/:hard$/, "").replace(/^map:?/, "");
      if (!k) return list;
      const gs = k.split("+").map((r) => Math.ceil(+r.split("-")[1] / z));
      if (k === `1-${R.list.length}`) return list;
      return list.filter((d) => gs.includes(+d.short));
    }
    return [];
  }
  // MEM.done(game, best-score key, { pct, secs, prev, better, all }): a game's end screen.
  function doneHook(game, key, o) {
    if (!S()) return;
    const ds = decksFor(game, key), m = mem(), sm = SM(), dy = day(), r = dayRec();
    const wasNew = ds.some((d) => !(m.decks[d.key] || {}).learned);
    if (wasNew) r.sn = (r.sn || 0) + (o.secs || 0); else r.sr = (r.sr || 0) + (o.secs || 0);
    r.act = true;
    if (o.better && o.prev && o.all !== false) sm.pb++;
    const notes = [];
    if (o.all !== false) ds.forEach((d) => {
      const asked = d.items.filter((id) => RUN.ids.has(id)), cover = asked.length / d.items.length;
      let acc = asked.length ? asked.filter((id) => RUN.ids.get(id)).length / asked.length : 0, cv = cover;
      if (cover < 0.5 && ds.length === 1 && o.pct != null) { acc = o.pct / 100; cv = 1; } // the run's answers weren't seen (an old page): trust its score
      const res = learnRun(m, d, { acc, cover: cv, day: dy }, ctxFor(d));
      if (res.quick) sm.quick++;
      if (res.comeback) sm.comeback++;
      if (res.learned) notes.push(`${medal(1, 24)}<span><b>${T("Learned", "Aprendido")}: ${esc(d.name)}</b><br>${T(`First quick check ${inDays(m.decks[d.key].next)}`, `Primer repaso ${inDaysEs(m.decks[d.key].next)}`)}</span>`);
      else if (res.medalUp) notes.push(`${medal(res.medalUp, 24)}<span><b>${esc(d.name)}: ${T(LEVEL[res.medalUp], LEVEL_ES[res.medalUp])}</b></span>`);
    });
    runReset();
    clearedCheck(sm, m, catalog().decks, dy);
    app.save();
    notes.forEach(toastQ);
    award();
  }
  const inDays = (k) => { const n = diff(day(), k); return n <= 0 ? "today" : n === 1 ? "tomorrow" : `in ${n} days`; };
  const inDaysEs = (k) => { const n = diff(day(), k); return n <= 0 ? "hoy" : n === 1 ? "mañana" : `en ${n} días`; };
  const inDaysT = (k) => T(inDays(k), inDaysEs(k));

  /* ---------- first run on a side: learn from the best scores already saved ---------- */
  function history(d) {
    const s = S(), hist = [], push = (b, test) => Object.keys(b || {}).forEach((k) => { if (test(k)) hist.push(b[k]); });
    const hit = (game) => (k) => decksFor(game, k).includes(d);
    if (d.game === "pres") push((s.pres || {}).best, hit("pres"));
    else if (d.game === "flags" || d.game === "looks") push((s.flags || {}).bests, hit("flags"));
    else if (d.game === "capsus") push((s.caps || {}).bests, hit("capsus"));
    else if (d.game.startsWith("caps") && L.CAPREG[d.game.slice(4)]) push((s[L.CAPREG[d.game.slice(4)].store] || {}).bests, hit(d.game));
    else if (d.game === "words") { const n = d.board.n || 1; push((L.P()[d.board.key] || {}).bests, (k) => (n === 1 ? !/^\d+:/.test(k) : k.startsWith(n + ":"))); }
    return hist.filter((h) => h && h.at);
  }
  function boot() {
    const m = mem(), sd = side();
    if (m.boot[sd] || !S()) return;
    m.boot[sd] = day();
    if (sd === "geo") L.FS(); // older saves keep their flag best under a different name until this runs
    const got = bootstrap(m, catalog().decks.map((d) => ({ deck: d, hist: history(d) })), day(), ctxFor);
    app.save();
    if (got.length) award(true);
  }

  /* ---------- Today ---------- */
  const LESSON_SPI = { grammar: 9, translate: 120, speaking: 9 }; // seconds per lesson review
  function lessonSecs() {
    if (side() === "geo" || !L.lessonDue) return { n: 0, secs: 0 };
    const due = L.lessonDue();
    return { n: due.reduce((a, [, n]) => a + n, 0), secs: due.reduce((a, [k, n]) => a + n * (LESSON_SPI[k] || 8), 0) };
  }
  function today() {
    const c = catalog(), sm = SM(), ls = lessonSecs();
    const p = plan(mem(), c.decks, day(), { budget: sm.budget, spi: sm.spi, lessons: ls.secs });
    p.lessonN = ls.n;
    noteDay(sm, mem(), c.decks, day(), p);
    p.hold = [0, 1, 2].every((i) => (sm.days[addD(day(), -i)] || {}).over);
    p.suggest = c.decks.find((d) => { const r = mem().decks[d.key]; return r && r.tried && !r.learned; }) || c.decks.find((d) => !(mem().decks[d.key] || {}).tried);
    return p;
  }
  const mins = (secs) => Math.max(1, Math.round(secs / 60));
  function todayCard() {
    if (!S() || !side()) return "";
    runReset(); boot();
    const p = today(), sm = SM(), keep = keepStreak(sm, day()), m = mem();
    const n = p.fit.length, names = p.fit.slice(0, 3).map((x) => esc(x.deck.name)).join(", ") + (n > 3 ? T(` and ${n - 3} more`, ` y ${n - 3} más`) : "");
    const learned = catalog().decks.filter((d) => (m.decks[d.key] || {}).learned).length;
    let body = "";
    if (n) {
      body += `<button class="btn cta" data-act="memChecks"><span>${T(`${n} quick check${n === 1 ? "" : "s"}`, `${n} repaso${n === 1 ? "" : "s"} rápido${n === 1 ? "" : "s"}`)}</span><small>${T(`about ${mins(p.fitSecs)} min`, `unos ${mins(p.fitSecs)} min`)}</small></button>
        <p class="mem-note">${T("Weakest first", "Lo más débil primero")}: ${names}${p.rolled.length ? `. ${T(`${p.rolled.length} more wait for tomorrow.`, `${p.rolled.length} más quedan para mañana.`)}` : ""}</p>`;
    } else if (learned) {
      const nx = p.upcoming[0];
      body += `<p class="mem-big">${keepIcon(22)} ${(sm.days[day()] || {}).kept ? T("Checks done for today", "Repasos listos por hoy") : T("No checks due today", "No hay repasos hoy")}</p>
        ${nx ? `<p class="mem-note">${T("Next", "Siguiente")}: ${esc(nx.deck.name)} ${inDaysT(nx.next)}</p>` : ""}`;
    } else {
      body += `<p class="mem-note" style="margin-top:0">${T("Finish a set with 90% or more on the first try and it joins your quick checks. You won't need to replay it in full again.", "Termina un set con 90% o más al primer intento y se suma a tus repasos rápidos. No tendrás que repetirlo completo.")}</p>`;
    }
    if (p.lessonN) body += `<p class="mem-note">${T(`${p.lessonN} lesson review${p.lessonN === 1 ? "" : "s"} wait in your mini lessons (about ${mins(p.lessons)} min)`, `${p.lessonN} repaso${p.lessonN === 1 ? "" : "s"} en tus mini lecciones (unos ${mins(p.lessons)} min)`)}.</p>`;
    if (p.hold) body += `<p class="mem-hold">${T("Hold off on new sets until checks are under control.", "Espera para empezar sets nuevos hasta ponerte al día.")}</p>`;
    else if (p.suggest && (p.light || !n)) body += `<button class="btn alt li" data-act="memLearn" data-k="${esc(p.suggest.key)}"><span>${T("Learn something new", "Aprende algo nuevo")}: <b>${esc(p.suggest.name)}</b></span><small>›</small></button>`;
    return `<div class="card mem-today" id="memToday"><div class="mem-th"><h3>${T("Today", "Hoy")}</h3>
      ${learned ? `<span class="mem-keep" title="${T("Days in a row with your checks done", "Días seguidos con tus repasos hechos")}">${keepIcon(18)} ${keep} ${T(keep === 1 ? "day kept" : "days kept", "al día")}</span>` : ""}</div>
      ${body}
      <div class="mem-foot"><button class="link small" data-act="memTrophy">${cup(true, 20)} ${T("Trophy room", "Trofeos")}</button><button class="link small" data-act="memTrophy">${T(`${sm.budget} min a day`, `${sm.budget} min al día`)}</button></div></div>`;
  }

  /* ---------- medals on the game cards ---------- */
  function chipFor(d, long) {
    const r = mem().decks[d.key] || {}, dy = day();
    let st;
    if (!r.learned) st = r.tried ? T("not learned yet", "aún no") : "";
    else if (r.next && r.next <= dy) st = T("check due", "repaso hoy");
    else if (r.next) { const n = diff(dy, r.next); st = long ? T(`next check in ${n} day${n === 1 ? "" : "s"}`, `próximo repaso en ${n} día${n === 1 ? "" : "s"}`) : `${n}d`; }
    const due = r.learned && r.next && r.next <= dy;
    return `<span class="mem-chip${due ? " due" : ""}${r.wob ? " wob" : ""}" title="${esc(d.name)}${r.medal ? ": " + LEVEL[r.medal] : ""}${r.wob ? ", wobbly" : ""}">${medal(r.medal || 0, 18, r.wob)}<span>${esc(d.short)}</span>${st ? `<small>${st}</small>` : ""}</span>`;
  }
  function chips(game) {
    if (!S() || !side()) return "";
    const c = catalog();
    const ds = game && game.list ? c.decks.filter((d) => d.board === game) : c.byGame[game] || [];
    if (!ds.length) return "";
    return `<div class="mem-chips" aria-label="Medals">${ds.map((d) => chipFor(d, ds.length === 1)).join("")}</div>`;
  }

  /* ---------- the checks: every due deck's check, back to back, one question at a time ---------- */
  function startChecks(list) {
    L.stopRec();
    const c = catalog(), m = mem(), dy = day(), t0 = Date.now();
    const blocks = list.map((x) => ({ deck: x.deck, qs: buildCheck(m, x.deck, dy, Math.random), res: [] })).filter((b) => b.qs.length);
    const total = blocks.reduce((a, b) => a + b.qs.length, 0), outcomes = [];
    if (!total) return app.home();
    let bi_ = 0, qi = 0, done = 0, right = 0, over = false, pause = false, tries = 0, shownAt = 0, firstMs = 0, timer = 0;
    const finishBlock = (b) => { const o = finishCheck(m, b.deck, b.res, dy, ctxFor(b.deck)); if (o.comeback) SM().comeback++; outcomes.push({ deck: b.deck, o }); };
    const end = () => {
      over = true; clearTimeout(timer);
      const r = dayRec(); r.sr = (r.sr || 0) + Math.round((Date.now() - t0) / 1000); r.act = true;
      if (side() === "geo" && L.geoRound) L.geoRound();
      clearedCheck(SM(), m, c.decks, dy);
      app.save();
      summary(outcomes, { right, done, secs: Math.round((Date.now() - t0) / 1000) });
    };
    const quit = () => {
      if (done && !confirm(T("Stop here? Finished sets are saved; the rest stay due.", "¿Parar aquí? Lo terminado se guarda; lo demás sigue pendiente."))) return;
      over = true; clearTimeout(timer);
      if (outcomes.length) end(); else { app.save(); app.home(); }
    };
    function ask() {
      const b = blocks[bi_], q = b.qs[qi], it = c.items[q.id];
      tries = 0; pause = false; firstMs = 0; shownAt = Date.now();
      app.setAct({ quit, memEnter: () => check(), memShow: () => reveal() });
      app.show(`<div style="--c:${it.c}"><div class="topbar"><button class="x" data-act="quit" aria-label="Close">✕</button>
        <div class="bar"><i style="width:${Math.round((done / total) * 100)}%"></i></div><span class="chip">${T("Check", "Repaso")} · ${esc(b.deck.name)}</span></div>
        <div class="row spread small"><span class="ex-label" style="margin:0">${esc(it.label)}</span><span class="muted">${done + 1}/${total}</span></div>
        ${it.img ? `<div class="fg-flag mem-qimg"><img src="${it.img}" alt="Flag"></div>` : ""}
        ${it.prompt ? `<div class="prompt" style="margin:8px 0 6px">${esc(it.prompt)}</div>` : ""}
        <div class="wo-ans" id="memAns"></div>
        <div class="row" style="margin-top:6px"><input class="input" id="memIn" enterkeyhint="go" autocomplete="off" autocapitalize="${it.kind === "word" ? "off" : "words"}" autocorrect="off" spellcheck="false" placeholder="${T("Type it", "Escríbelo")}…" style="margin:0;flex:1;min-width:0"><button class="btn small" data-act="memEnter" style="margin:0">Enter</button></div>
        <div class="small" id="memMsg" style="min-height:1.5em;margin-top:8px">&nbsp;</div>
        <div class="row" style="justify-content:center;margin-top:6px"><button class="btn alt small" data-act="memShow">${T("Show me", "Muéstrame")}</button></div></div>`, "block");
      const inp = document.getElementById("memIn");
      inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); check(); } });
      setTimeout(() => inp.focus(), 60);
    }
    const msg = (h) => { const x = document.getElementById("memMsg"); if (x) x.innerHTML = h; };
    function resolve(ok) {
      const b = blocks[bi_], q = b.qs[qi], it = c.items[q.id];
      pause = true;
      const first = ok && tries === 0;
      seen(m, q.id, { ok: first, ms: firstMs || Date.now() - shownAt, day: dy });
      if (first && firstMs > 800 && firstMs < 60000) { const sm = SM(); sm.spi = Math.max(3, Math.round((sm.spi * 0.9 + Math.min(30, firstMs / 1000) * 0.1) * 10) / 10); }
      b.res.push({ id: q.id, ok: first, canary: q.canary });
      done++; if (first) right++;
      const a = document.getElementById("memAns");
      if (a) a.innerHTML = `${it.pic ? `<img src="${it.pic}" alt="">` : ""}<b class="${ok ? "ok" : "no"}">${esc(it.answer)}</b>`;
      if (L.beep) L.beep(first);
      if (ok && it.say) { if (it.wpic && L.sayWord) L.sayWord(it.say); else if (L.say && side() !== "geo") L.say(it.say); }
      timer = setTimeout(() => {
        if (over) return;
        qi++;
        if (qi >= b.qs.length) { finishBlock(b); bi_++; qi = 0; app.save(); }
        if (bi_ >= blocks.length) return end();
        ask();
      }, ok ? 1000 : 2300);
    }
    function check() {
      if (pause || over) return;
      const inp = document.getElementById("memIn"), b = blocks[bi_], it = c.items[b.qs[qi].id], v = inp.value;
      const r = it.check(v);
      if (r === "empty") return;
      if (!firstMs) firstMs = Date.now() - shownAt;
      if (r === "ok" || r === "close" || r === "accent") {
        msg(r === "accent" && it.accent ? it.accent(v) : r === "close" ? T(`Close enough: <b>${esc(it.answer)}</b>`, `Casi: <b>${esc(it.answer)}</b>`) : T("Right!", "¡Bien!"));
        return resolve(true);
      }
      if (r !== "no") { msg(esc(r)); inp.select(); return; } // "Which Congo?": not a miss
      tries++;
      if (L.inputMiss) L.inputMiss(inp); else { inp.classList.remove("shake"); void inp.offsetWidth; inp.classList.add("shake"); }
      if (tries >= 3) { msg(T("Here it is. It will come back soon.", "Aquí está. Volverá pronto.")); return resolve(false); }
      msg(`${T("Not quite", "Casi")}. ${T(`Starts with “${esc(it.hint.slice(0, tries))}”`, `Empieza con “${esc(it.hint.slice(0, tries))}”`)}`);
      inp.select();
    }
    function reveal() { if (pause || over) return; tries = Math.max(tries, 1); msg(T("Here it is. It will come back soon.", "Aquí está. Volverá pronto.")); resolve(false); }
    ask();
  }
  function summary(outcomes, t) {
    const m = mem(), got = award(), p = today();
    const top = outcomes.reduce((a, x) => Math.max(a, (m.decks[x.deck.key] || {}).medal || 0), 0);
    const rows = outcomes.map(({ deck, o }) => {
      const r = m.decks[deck.key] || {};
      const st = o.medalUp ? T(`Moved up to ${LEVEL[o.medalUp]}`, `Subió a ${LEVEL_ES[o.medalUp]}`) : o.wobble ? T("Wobbly: a strong one slipped, so it comes back sooner", "Tambaleante: algo se olvidó, vuelve pronto") : o.passed ? T("Holding strong", "Firme") : T("Some weak spots, practiced", "Algunos puntos débiles, practicados");
      return `<li class="mem-row">${medal(r.medal || 0, 30, r.wob)}<span class="grow"><b>${esc(deck.name)}</b> <span class="muted small">${o.right}/${o.n}</span><br><span class="small">${st}</span></span><span class="chip">${T("next", "próximo")} ${inDaysT(o.next)}</span></li>`;
    }).join("");
    app.setAct({ home: () => app.home(), more: () => startChecks(p.fit), trophy: () => trophy() });
    app.show(`<div class="fin center"><div class="pop">${medal(top || 1, 84)}</div><div class="score pop">${t.right}/${t.done}</div>
      <p class="muted">${T("Quick checks done", "Repasos rápidos listos")} · ${Math.floor(t.secs / 60)}:${String(t.secs % 60).padStart(2, "0")}</p></div>
      <div class="card"><h3>${T("How your sets moved", "Cómo van tus sets")}</h3><ul class="list mem-list">${rows}</ul></div>
      ${got.length ? `<div class="card"><h3>${T("New trophies", "Trofeos nuevos")}</h3><div class="mem-ach">${got.map((a) => achTile(a, true)).join("")}</div></div>` : ""}
      <div class="stack" style="margin-top:16px">${p.fit.length ? `<button class="btn" data-act="more">${T(`Keep going: ${p.fit.length} more (about ${mins(p.fitSecs)} min)`, `Seguir: ${p.fit.length} más (unos ${mins(p.fitSecs)} min)`)}</button>` : ""}
      <button class="btn ${p.fit.length ? "alt" : ""}" data-act="home">${T("Back home", "Volver al inicio")}</button><button class="btn ghost" data-act="trophy">${T("Trophy room", "Trofeos")}</button></div>`, "summary");
  }

  /* ---------- trophy room, progress card, budget setting ---------- */
  function achTile(a, on, prog) {
    const [x, n] = prog || [1, 1];
    return `<div class="${on ? "on" : "off"}">${cup(on, 44)}<b>${esc(a.name)}</b><small>${on ? `+${a.pay} ${T("carrots", "zanahorias")}` : n > 1 ? `${x} / ${n}` : T(`${a.pay} carrots`, `${a.pay} zanahorias`)}</small></div>`;
  }
  const budgetSeg = () => { const sm = SM(); return `<div class="seg" role="group" aria-label="Daily review time" style="grid-template-columns:repeat(4,1fr)">${[3, 5, 10, 15].map((b) => `<button class="${sm.budget === b ? "on" : ""}" data-act="memBudget" data-m="${b}" aria-pressed="${sm.budget === b}"><b>${b} min</b></button>`).join("")}</div>`; };
  function famName(f) {
    if (f.fam === "pres") return "US Presidents";
    if (f.fam === "capsus") return "US Capitals";
    if (f.fam === "capseu") return "Europe Capitals";
    if (f.fam === "capsaf") return "Africa Capitals";
    if (f.fam === "looks") return "Look-alike flags";
    if (f.fam === "world") return "";
    if (f.fam.startsWith("flags:")) return `Flags: ${(FLAG_FAM[f.fam.slice(6)] || "").replace(/^the /, "The ")}`;
    return T(`${f.decks[0].level} boards`, `Tableros ${f.decks[0].level}`);
  }
  function trophy(showAll) {
    if (!S()) return;
    const c = catalog(), m = mem(), sm = SM(), dy = day(), ctx = { mem: m, sm, day: dy }, all = defs();
    const keep = keepStreak(sm, dy), have = all.filter((a) => sm.ach[a.id]), counts = [1, 2, 3, 4].map((l) => c.decks.filter((d) => ((m.decks[d.key] || {}).medal || 0) === l).length);
    const shelf = c.fams.filter((f) => f.fam !== "world").map((f) => `<div class="card"><h3>${esc(famName(f))}</h3><ul class="list mem-list">${f.decks.map((d) => {
      const r = m.decks[d.key] || {}, st = !r.learned ? (r.tried ? T("Tried, not learned yet (90% on the first try)", "Intentado, aún no aprendido (90% al primer intento)") : T("Not started", "Sin empezar"))
        : `${T(LEVEL[r.medal], LEVEL_ES[r.medal])}${r.wob ? T(", wobbly", ", tambaleante") : ""} · ${r.next ? (r.next <= dy ? T("check due", "repaso hoy") : T(`next check ${inDays(r.next)}`, `próximo repaso ${inDaysEs(r.next)}`)) : ""}`;
      return `<li class="mem-row">${medal(r.medal || 0, 30, r.wob)}<span class="grow"><b>${esc(d.name)}</b>${d.sub ? ` <span class="small muted">${esc(d.sub)}</span>` : ""}<br><span class="small muted">${st}</span></span></li>`;
    }).join("")}</ul></div>`).join("");
    // Milestones: the ones earned and the six closest to it, unless all are asked for. Habit and beating yourself: all.
    const groups = [["milestone", T("Milestones", "Metas")], ["habit", T("Habit", "Constancia")], ["self", T("Beating yourself", "Superándote")]].map(([k, nm]) => {
      const frac = (a) => { const [x, n] = a.prog(ctx); return n ? x / n : 0; };
      const list = all.filter((a) => a.kind === k).sort((a, b) => !!sm.ach[b.id] - !!sm.ach[a.id] || frac(b) - frac(a) || a.lvl - b.lvl);
      const cut = k === "milestone" && !showAll ? list.filter((a) => sm.ach[a.id]).length + 6 : list.length;
      return `<div class="card"><h3>${nm}</h3><div class="mem-ach">${list.slice(0, cut).map((a) => achTile(a, !!sm.ach[a.id], a.prog(ctx))).join("")}</div>
        ${cut < list.length ? `<button class="btn alt small" style="margin-top:10px" data-act="all">${T(`Show all ${list.length}`, `Ver las ${list.length}`)}</button>` : ""}</div>`;
    }).join("");
    app.setAct({ back: () => L.go("stats"), home: () => app.home(), all: () => trophy(true) });
    app.show(`<div class="band"><h1>${T("Trophy room", "Trofeos")}</h1><div class="es">${side() === "en" ? "Lo que ya es tuyo" : ""}</div></div>
      <button class="btn ghost small mem-back" data-act="back">‹ ${T("Progress", "Progreso")}</button>
      ${root.MISSIONS ? root.MISSIONS.tabs("trophy") : "" /* missions.js: Trophies | Missions */}
      <div class="card row spread center mem-keepcard"><div class="grow"><div class="score">${keep}</div><div class="small muted">${T("days kept", "días al día")}</div></div>
        <div class="grow"><div class="score">${sm.bestKeep || keep}</div><div class="small muted">${T("best", "mejor")}</div></div>
        <div class="grow"><div class="score">${have.length}</div><div class="small muted">${T(`of ${all.length} trophies`, `de ${all.length} trofeos`)}</div></div></div>
      <div class="card"><h3>${T("Medals", "Medallas")}</h3><div class="mem-medals">${counts.map((n, i) => `<div>${medal(i + 1, 40)}<b>${n}</b><small>${T(LEVEL[i + 1], LEVEL_ES[i + 1])}</small></div>`).join("")}</div>
        <p class="small muted" style="margin:10px 0 0">${T("Learned: 90% on the first try. Solid: a check passed a week later. Locked in: a month later. Permanent: three months later.", "Aprendido: 90% al primer intento. Firme: un repaso aprobado una semana después. Asegurado: un mes después. Permanente: tres meses después.")}</p></div>
      <div class="card"><h3>${T("Daily review time", "Tiempo de repaso al día")}</h3><p class="small muted" style="margin:0 0 8px">${T(`Quick checks fit in this. What doesn't fit moves to tomorrow, weakest first. You answer in about ${sm.spi} seconds, so 5 minutes is about ${Math.round(300 / sm.spi)} questions.`, `Los repasos caben en este tiempo. Lo que no quepa pasa a mañana. Respondes en unos ${sm.spi} segundos.`)}</p>${budgetSeg()}</div>
      ${window.POCO_SHOP?.trophies?.(cup) || ""}${groups}${shelf}
      <button class="btn ghost" style="margin-top:12px" data-act="home">${T("Back home", "Volver al inicio")}</button>`, "stats");
  }
  function statsCard() {
    if (!S() || !side()) return "";
    boot();
    const c = catalog(), m = mem(), sm = SM(), all = defs(), have = all.filter((a) => sm.ach[a.id]).length;
    const counts = [1, 2, 3, 4].map((l) => c.decks.filter((d) => ((m.decks[d.key] || {}).medal || 0) >= l).length);
    return `<div class="card mem-stats"><div class="row spread"><b>${T("Medals and trophies", "Medallas y trofeos")}</b><span class="mem-keep">${keepIcon(18)} ${keepStreak(sm, day())} ${T("days kept", "días al día")}</span></div>
      <div class="mem-medals sm">${counts.map((n, i) => `<div>${medal(i + 1, 26)}<b>${n}</b></div>`).join("")}<div>${cup(true, 30)}<b>${have}</b></div></div>
      <button class="btn alt" data-act="memTrophy" style="margin-top:10px">${T("Open the trophy room", "Ver los trofeos")}</button></div>`;
  }
  function settingsCard() {
    if (!S() || !side()) return "";
    return `<div class="card"><h3>${T("Daily review time", "Tiempo de repaso al día")}</h3><p class="small muted" style="margin:0 0 8px">${T("How long your quick checks take each day. The rest waits for tomorrow.", "Cuánto duran tus repasos rápidos cada día. Lo demás espera a mañana.")}</p>${budgetSeg()}</div>`;
  }

  /* ---------- styles (kept here so the system stays in one file) ---------- */
  const css = document.createElement("style");
  css.textContent = `
.mem-today { margin: 0 0 14px; }
.mem-th { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 10px; } .mem-th h3 { margin: 0; font-size: 1.3rem; }
.mem-keep { display: inline-flex; align-items: center; gap: 5px; font-weight: 800; font-size: .88rem; color: var(--ink); white-space: nowrap; }
.mem-note { font-size: .92rem; color: var(--muted); margin: 8px 0 0; } .mem-big { display: flex; align-items: center; gap: 8px; font-weight: 800; margin: 0; }
.mem-hold { background: var(--bad-bg); color: var(--bad); border-radius: 14px; padding: 9px 12px; font-weight: 700; font-size: .92rem; margin: 10px 0 0; }
.mem-today .btn.li { margin-top: 12px; } .mem-today .btn.li b { font-weight: 800; }
.mem-foot { display: flex; justify-content: space-between; align-items: center; margin-top: 10px; gap: 8px; } .mem-foot .link { display: inline-flex; align-items: center; gap: 4px; }
.mem-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
.mem-chip { display: inline-flex; align-items: center; gap: 4px; padding: 2px 10px 2px 4px; border-radius: 99px; background: var(--card); border: 2px solid var(--line); font-size: .8rem; font-weight: 700; color: var(--ink); line-height: 1.2; }
.mem-chip small { color: var(--muted); font-weight: 600; font-size: .78rem; } .mem-chip.due { border-color: var(--primary); } .mem-chip.due small { color: var(--primary); font-weight: 800; }
.mem-medal { flex: none; display: inline-block; vertical-align: middle; color: var(--muted); } .mem-medal.wob { transform: rotate(-12deg); }
.mem-list { list-style: none; padding: 0; margin: 4px 0 0; } .mem-row { display: flex; align-items: center; gap: 10px; padding: 8px 0; border-bottom: 2px solid var(--line); } .mem-row:last-child { border: 0; }
.mem-row .chip { white-space: nowrap; }
.mem-ach { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 10px; }
.mem-ach > div { background: var(--soft); border-radius: 18px; padding: 12px 10px; text-align: center; } .mem-ach > .off { opacity: .6; }
.mem-ach b { display: block; font-size: .92rem; line-height: 1.2; margin-top: 4px; } .mem-ach small { display: block; color: var(--muted); font-size: .8rem; font-weight: 700; margin-top: 4px; }
.mem-medals { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; text-align: center; } .mem-medals.sm { grid-template-columns: repeat(5, 1fr); margin-top: 10px; }
.mem-medals > div { display: flex; flex-direction: column; align-items: center; } .mem-medals b { font-size: 1.3rem; line-height: 1.1; } .mem-medals small { color: var(--muted); font-size: .8rem; font-weight: 700; }
.mem-back { margin: -44px 0 8px -12px; }
.mem-keepcard .score { font-size: 2.4rem; }
.mem-qimg { height: min(180px, 26vh); margin: 6px 0; }
.mem-toast { display: inline-flex; align-items: center; gap: 10px; text-align: left; }
`;
  document.head.appendChild(css);

  /* ---------- wiring ---------- */
  const act = (k, f) => app.act(k, f);
  act("memChecks", () => { const p = today(); if (p.fit.length) startChecks(p.fit); else app.home(); });
  act("memTrophy", () => trophy());
  act("memLearn", (b) => { const d = catalog().byKey[b.dataset.k]; if (d) d.open(); });
  act("memBudget", (b) => { SM().budget = +b.dataset.m; app.save(); if (app.view === "settings") L.go("settings"); else trophy(); });
  const API = { seen: seenHook, done: doneHook, todayCard, chips, statsCard, settingsCard, trophy, checks: () => ACTS(), core: CORE, catalog, plan: () => { if (S() && side()) { runReset(); boot(); } return today(); }, medal }; // plan: the Today tab's Continue reads it before any card is drawn
  function ACTS() { const p = today(); if (p.fit.length) startChecks(p.fit); }
  app.mem = API; root.MEM = API;
  if (app.S && (app.view === "home" || app.view === "learn" || app.view === "stats")) L.go(app.view); // app.js drew its first screen before this file loaded
})(typeof window !== "undefined" ? window : null);
