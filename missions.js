/* Poco a Poco - missions: three small daily missions and three bigger weekly ones, each with a carrot reward.
   Loaded after memory.js. app.js calls in through window.MISSIONS (see "MISSION HOOKS" in app.js); the 3D world reaches
   it through the api app.js hands it (carrots, missions, dot, hud, note).

   Picking: the missions fit the open side and the person's real state. memory.js decides the review/learn balance:
     checks due today come first; when the checks are over the daily budget there is no "learn something new".
     Island missions only when they can be done: fishing needs the rod, placing needs a spare item, the companion needs
     something placed it can use, visiting needs a friend (with no friends yet, "add a friend", if signed in).
   Progress: events (a lesson, a board, 90% on a board, a fish, a placed item, the companion using something, a visit,
     a new friend) count up; the rest is read from memory.js (checks cleared, decks learned, medals, days kept).
   Refresh: daily lists at local midnight, weekly lists on Monday. A finished mission stays claimable until then.
   Claims pay into ECO() outside the daily lesson cap.
   State: S.mission = { friends: n | null, en|geo|es: { d: { date, list }, w: { start, from, days, list } } },
     a mission = { id, goal, pay, n, ev?, b?, mb?, done?: date, got?: true } */
(function (root) {
  "use strict";

  /* ================= core: plain functions (run by missions_test.js in node) ================= */
  const DAY = 86400000;
  const dnum = (k) => { const [y, m, d] = k.split("-").map(Number); return Math.round(Date.UTC(y, m - 1, d) / DAY); };
  const dkey = (n) => new Date(n * DAY).toISOString().slice(0, 10);
  const addD = (k, n) => dkey(dnum(k) + n);
  const weekStart = (k) => { const n = dnum(k); return dkey(n - ((new Date(n * DAY).getUTCDay() + 6) % 7)); }; // the Monday on or before
  const span = (from, to) => { const out = []; for (let n = dnum(from), e = dnum(to); n <= e && out.length < 400; n++) out.push(dkey(n)); return out; };
  function rngFor(seed) { // mulberry32 from a string, so a day's picks are the same on every reload
    let h = 1779033703;
    for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    return () => { h |= 0; h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const LEARN_EVENTS = ["lesson", "board", "ace", "best"];

  /* Definitions. t: "d" daily or "w" weekly. ev: the event that counts one (a function of the side when it differs).
     calc(ctx, m, w): progress read from the person's state. */
  const DEFS = {
    checks: { t: "d", goal: 1, pay: (c) => (c.heavy ? 30 : 20), calc: (c) => (c.kept ? 1 : 0) },
    lessons: { t: "d", goal: 2, pay: () => 15, ev: (c) => (c.side === "geo" ? "board" : "lesson") },
    learn: { t: "d", goal: 1, pay: () => 25, calc: (c, m) => c.learnedToday - (m.b || 0) },
    ace: { t: "d", goal: 1, pay: () => 20, ev: () => "ace" },
    best: { t: "d", goal: 1, pay: () => 15, ev: () => "best" },
    fish: { t: "d", goal: 1, pay: () => 10, ev: () => "fish" },
    place: { t: "d", goal: 1, pay: () => 10, ev: () => "place" },
    use: { t: "d", goal: 1, pay: () => 10, ev: () => "use" },
    visit: { t: "d", goal: 1, pay: () => 15, ev: () => "visit" },
    friend: { t: "d", goal: 1, pay: () => 20, ev: () => "friend" },
    keep5: { t: "w", goal: 5, pay: () => 100, calc: (c, m, w) => c.keptSince(w.from) },
    days5: { t: "w", goal: 5, pay: () => 80, calc: (c, m, w) => c.activeSince(w.from, w.days) },
    learn2: { t: "w", goal: 2, pay: () => 100, calc: (c, m, w) => c.learnedSince(w.from) },
    medal: { t: "w", goal: 1, pay: () => 90, calc: (c, m) => c.medalsUp(m.mb || {}) },
    lots: { t: "w", goal: (c) => (c.side === "geo" ? 8 : 12), pay: () => 70, ev: (c) => (c.side === "geo" ? "board" : "lesson") },
    fish5: { t: "w", goal: 5, pay: () => 50, ev: () => "fish" },
    harvest: { t: "d", goal: 1, pay: () => 10, ev: () => "harvest" }, // crops-state.js notes "harvest" for each plot picked
    harvest5: { t: "w", goal: 5, pay: () => 50, ev: () => "harvest" },
    taxes: { t: "d", goal: 1, pay: () => 10, ev: () => "tax" }, // jobs.js notes "tax" when you pay the collector yourself
    outing: { t: "d", goal: 1, pay: () => 10, ev: () => "outing" }, // jobs.js notes "outing" for a night at the tavern
    cook: { t: "d", goal: 1, pay: () => 10, ev: () => "cook" }, // kitchen.js notes "cook" for each dish cooked
    cook3: { t: "w", goal: 3, pay: () => 50, ev: () => "cook" }
  };

  // Today's three: two for learning and one on the island when one fits, else three for learning.
  function pickDaily(c, rng) {
    rng = rng || Math.random;
    const learn = [], rest = rng() < 0.5 ? ["lessons", "ace"] : ["ace", "lessons"];
    const canLearn = c.canLearn && !c.heavy && !c.hold;
    if (c.due && !c.kept) learn.push("checks");
    if (canLearn && c.light) learn.push("learn");
    learn.push(rest[0]);
    if (canLearn && !c.light) learn.push("learn");
    learn.push(rest[1], "best");
    const isle = [];
    if (c.rod) isle.push("fish");
    if (c.crops) isle.push("harvest");
    if (c.taxDue) isle.push("taxes");
    if (c.tavern) isle.push("outing");
    if (c.cook) isle.push("cook");
    if (c.spare) isle.push("place");
    if (c.usable) isle.push("use");
    if (c.friends > 0) isle.push("visit");
    else if (c.friends === 0 && c.account) isle.push("friend");
    const one = isle.length ? isle[Math.floor(rng() * isle.length)] : null;
    return learn.slice(0, one ? 2 : 3).concat(one ? [one] : []);
  }
  // The week's three: keeping up first, then a medal or new sets, then a lot of lessons (or fishing now and then).
  function pickWeekly(c, rng) {
    rng = rng || Math.random;
    const out = [c.learned ? "keep5" : "days5"], more = [];
    if (c.canMedal) more.push("medal");
    if (!c.hold && !c.heavy) more.push("learn2");
    more.push("lots");
    if (c.rod) more.splice(rng() < 0.4 ? 1 : more.length, 0, "fish5");
    if (c.crops && !more.slice(0, 2).includes("fish5")) more.splice(rng() < 0.4 ? 1 : more.length, 0, "harvest5");
    if (c.recipes && !more.slice(0, 2).some((id) => id === "fish5" || id === "harvest5")) more.splice(rng() < 0.4 ? 1 : more.length, 0, "cook3");
    if (more.length < 2) more.push("learn2");
    return out.concat(more.slice(0, 2));
  }
  function make(id, c) {
    const D = DEFS[id], m = { id, goal: typeof D.goal === "function" ? D.goal(c) : D.goal, pay: D.pay(c), n: 0 };
    if (D.ev) m.ev = D.ev(c);
    if (id === "learn") m.b = c.learnedToday;
    if (id === "medal") m.mb = c.medals();
    return m;
  }
  /* A themed mission from another system (life/events.js: one on event days), added as a fourth daily mission. It counts an
     event like the others; its text, icon and colours travel with it: { id, goal, pay, ev, en, es, tag: [en, es], icon, tint }.
     Carrots only come from learning, so ev must be a learning event (lesson, board, ace, best). */
  function extra(x) {
    const ok = LEARN_EVENTS.includes(x.ev);
    return { id: x.id, goal: x.goal || 1, pay: Math.max(10, Math.min(40, x.pay || 15)), n: 0, ev: ok ? x.ev : "lesson", en: x.en, es: x.es, tag: x.tag, icon: x.icon, tint: x.tint, extra: 1 };
  }
  // The side's lists, made fresh at midnight and on Monday.
  function ensure(st, c, rng) {
    const s = st[c.side] = st[c.side] || {};
    if (!s.d || s.d.date !== c.day) s.d = { date: c.day, list: pickDaily(c, rng || rngFor("d" + c.side + c.day)).map((id) => make(id, c)) };
    if (!s.d.list.some((m) => m.extra)) { const x = (c.extras || [])[0]; if (x && x.id) s.d.list.push(extra(x)); } // also when the day began before the event was known
    const ws = weekStart(c.day);
    if (!s.w || s.w.start !== ws) s.w = { start: ws, from: c.day, days: [], list: pickWeekly(c, rng || rngFor("w" + c.side + ws)).map((id) => make(id, c)) };
    return s;
  }
  // A mission's progress (0..goal). Never goes down; reaching the goal stamps it done.
  function progress(m, c, w) {
    const D = DEFS[m.id];
    let n = m.n || 0;
    if (D && D.calc && !m.done) n = Math.max(n, D.calc(c, m, w || {}) || 0);
    n = Math.min(m.goal, n);
    m.n = n;
    if (n >= m.goal && !m.done) m.done = c.day;
    return n;
  }
  // One event on this side. Returns the missions it finished (with .changed when anything moved).
  function note(st, side, kind, day) {
    const s = st[side], done = [];
    if (!s) return done;
    const lists = [];
    if (s.d && s.d.date === day) lists.push(s.d.list);
    if (s.w && s.w.start === weekStart(day)) {
      lists.push(s.w.list);
      if (LEARN_EVENTS.includes(kind) && !s.w.days.includes(day)) { s.w.days.push(day); done.changed = true; }
    }
    lists.forEach((list) => list.forEach((m) => {
      if (m.got || m.done || m.ev !== kind) return;
      m.n = Math.min(m.goal, (m.n || 0) + 1); done.changed = true;
      if (m.n >= m.goal) { m.done = day; done.push(m); }
    }));
    return done;
  }
  function status(st, c) {
    const s = st[c.side];
    if (!s) return { d: [], w: [], done: 0, ready: 0, dDone: 0 };
    const row = (w) => (m) => ({ m, n: progress(m, c, w) });
    const d = s.d && s.d.date === c.day ? s.d.list.map(row(s.d)) : [];
    const w = s.w && s.w.start === weekStart(c.day) ? s.w.list.map(row(s.w)) : [];
    const all = d.concat(w);
    return { d, w, done: all.filter((x) => x.m.done).length, dDone: d.filter((x) => x.m.done).length, ready: all.filter((x) => x.m.done && !x.m.got).length };
  }
  // Pays a finished mission once. Returns the carrots paid (0 if it can't be claimed).
  function claim(st, c, which, id, eco) {
    const s = st[c.side], part = s && s[which];
    if (!part || (which === "d" ? part.date !== c.day : part.start !== weekStart(c.day))) return 0;
    const m = part.list.find((x) => x.id === id);
    if (!m || m.got) return 0;
    progress(m, c, part);
    if (!m.done) return 0;
    m.got = true;
    eco.carrots = (eco.carrots || 0) + m.pay; eco.total = (eco.total || 0) + m.pay; // outside the daily lesson cap
    return m.pay;
  }

  const CORE = { DEFS, pickDaily, pickWeekly, make, extra, ensure, progress, note, status, claim, weekStart, addD, span, rngFor };
  if (typeof module !== "undefined" && module.exports) module.exports = CORE;
  if (!root || !root.POCO_APP || !root.POCO_APP.lib) return;

  /* ================= the app side: context, panel, home card, trophy-room tab, island pill ================= */
  const app = root.POCO_APP, L = app.lib, esc = app.esc;
  const side = () => app.side();
  const T = (en, es) => (side() === "en" ? `${en} · ${es}` : en); // Geography and Spanish: English. English side: both.
  const TT = (en, es) => (side() === "en" ? `${en}<span class="msn-es" lang="es">${es}</span>` : en); // both, Spanish on its own line
  const day = () => app.today();
  const T1 = T;
  const ST = () => { const s = app.S; s.mission = s.mission || {}; if (s.mission.friends === undefined) s.mission.friends = null; return s.mission; };
  const MEDAL_DAYS = [0, 0, 7, 30, 90];
  const account = () => { const c = root.POCO_CLOUD; try { return !!(c && c.on && c.user && c.user() && c.user().id); } catch (e) { return false; } };

  // The person's state, read lazily: memory.js's plan is only worked out when a mission needs it.
  function context() {
    const sd = side(), dy = day(), M = root.MEM, S = app.S, e = app.ECO(), st = ST();
    let plan = null, decks = null;
    const P = () => plan || (plan = (M && M.plan && M.plan()) || { fit: [], heavy: false, light: true, hold: false });
    const mem = () => S.mem || { decks: {}, sides: {} };
    const mine = () => decks || (decks = ((M && M.catalog && M.catalog().decks) || []).map((d) => ({ d, r: (mem().decks || {})[d.key] || {} })));
    const sm = () => ((mem().sides || {})[sd] || { days: {} });
    const keptDay = (r) => !!(r && (r.kept || (r.rest && r.act)));
    const cat = (root.ISLAND_CATALOG && root.ISLAND_CATALOG.items) || [];
    const used = (id) => (e.placed || []).concat(e.indoor || []).filter((p) => p.id === id).length;
    const lessonDay = (d) => (sd === "geo" ? !!((S.geo || {}).days || {})[d] : !!Object.keys((L.P().days || {})[d] || {}).length);
    const weekEnd = addD(weekStart(dy), 6);
    return {
      side: sd, day: dy,
      get due() { return P().fit.length; }, get kept() { return !!((sm().days || {})[dy] || {}).kept; },
      get heavy() { return !!P().heavy; }, get light() { return !!P().light; }, get hold() { return !!P().hold; }, get canLearn() { return !!P().suggest; },
      get learned() { return mine().filter((x) => x.r.learned).length; },
      get learnedToday() { return mine().filter((x) => x.r.learned === dy).length; },
      learnedSince: (from) => mine().filter((x) => x.r.learned && x.r.learned >= from && !x.r.boot).length,
      keptSince: (from) => span(from, dy).filter((d) => keptDay((sm().days || {})[d])).length,
      activeSince: (from, days) => span(from, dy).filter((d) => (days || []).includes(d) || ((sm().days || {})[d] || {}).act || lessonDay(d)).length,
      medals: () => { const o = {}; mine().forEach((x) => { if (x.r.medal) o[x.d.key] = x.r.medal; }); return o; },
      medalsUp: (base) => mine().filter((x) => (x.r.medal || 0) >= 2 && x.r.medal > Math.max(1, base[x.d.key] || 0)).length,
      get canMedal() {
        return mine().some((x) => { const r = x.r, lv = r.medal || 0; return r.learned && lv && lv < 4 && r.next && r.next <= weekEnd && CORE.span(r.learned, weekEnd).length - 1 >= MEDAL_DAYS[lv + 1]; });
      },
      rod: !!(e.inv || {}).rod,
      get tavern() { const j = e.jobs; return !!(j && j.tavern && (j.workers || []).length); }, // a tavern and a crew to treat
      get taxDue() { const t = root.POCO_JOBS && root.POCO_JOBS.tax(); return !!(t && t.bills.length && !t.late && !t.accountant); }, // a bill to pay on time
      get cook() { return !!root.POCO_KITCHEN?.canCook?.(e); }, // a known recipe has its ingredients now
      get recipes() { return !!(e.kitchen && e.kitchen.known && e.kitchen.known.length); },
      get crops() { return Object.values((e.crops || {}).farms || {}).some((f) => f.plots.some((p) => p && !p.dead)); }, // something growing on a farm
      get spare() { return cat.some((d) => d.r && !d.noPlace && (e.inv[d.id] || 0) > used(d.id)); },
      get usable() { return (e.placed || []).concat(e.indoor || []).some((p) => { const d = cat.find((x) => x.id === p.id); return d && d.use; }); },
      friends: st.friends, account: account(),
      get extras() { return (root.POCO_MISSION_EXTRAS || []).flatMap((f) => { try { return f({ side: sd, day: dy }) || []; } catch (e) { return []; } }); }
    };
  }
  function lists() {
    if (!app.S || !side()) return null;
    const c = context(), st = ST();
    ensure(st, c);
    return { c, st, s: status(st, c) };
  }

  /* ---------- drawings ---------- */
  const PATH = {
    flag: "M5 21V4M5 4h12l-2.5 4.5L17 13H5",
    checks: "M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM8 12.2l2.8 2.8 5.2-6",
    lessons: "M3 5.5Q7.5 3.5 12 6.5 16.5 3.5 21 5.5v13q-4.5-2-9 1-4.5-3-9-1zM12 6.5v13",
    learn: "M12 3l2.4 5.6 6.1.6-4.6 4 1.4 6L12 16.1 6.7 19.2l1.4-6-4.6-4 6.1-.6z",
    ace: "M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM12 7.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zM12 11.5v1",
    best: "M4 20h16M6 20V11h3v9M10.5 20V6h3v14M15 20v-6h3v6",
    fish: "M2.5 12Q8 5.5 15 10l5-3.5v11L15 14Q8 18.5 2.5 12zM7.5 11v.5",
    place: "M5 3h14v7H5zM19 6h3v7H12v3M10 16h4v6h-4z",
    use: "M12 21C8 18 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-6 10-10 13Z",
    visit: "M2 16h20l-4 5H6zM11 3v10H4zM14 5v8h6z",
    friend: "M12 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M1 20v-1a7 6 0 0 1 14 0v1M19 8v6M16 11h6",
    keep5: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8.5 14.5l2.2 2.2 4.6-4.6",
    days5: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8 14h.5M12 14h.5M16 14h.5M8 17h.5M12 17h.5",
    learn2: "M12 3l2.4 5.6 6.1.6-4.6 4 1.4 6L12 16.1 6.7 19.2l1.4-6-4.6-4 6.1-.6z",
    medal: "M8 2.5h3l1 5.5 1-5.5h3l-2 7.5M12 21.5a6 6 0 1 1 0-12 6 6 0 0 1 0 12zM12 13v4",
    lots: "M3 5.5Q7.5 3.5 12 6.5 16.5 3.5 21 5.5v13q-4.5-2-9 1-4.5-3-9-1zM12 6.5v13",
    fish5: "M2.5 12Q8 5.5 15 10l5-3.5v11L15 14Q8 18.5 2.5 12zM7.5 11v.5",
    harvest: "M12 21V10M12 10C12 6 9 4 5 4c0 4 3 6 7 6zM12 13c0-4 3-6 7-6 0 4-3 6-7 6zM6 21h12",
    harvest5: "M12 21V10M12 10C12 6 9 4 5 4c0 4 3 6 7 6zM12 13c0-4 3-6 7-6 0 4-3 6-7 6zM6 21h12",
    taxes: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3",
    outing: "M6 4h9v15a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2zM15 8h2a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-2M6 8h9",
    cook: "M4 11h16v3a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6zM2 11h2M20 11h2M9 7q-1-2 0-4M12 7q-1-2 0-4M15 7q-1-2 0-4",
    cook3: "M4 11h16v3a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6zM2 11h2M20 11h2M9 7q-1-2 0-4M12 7q-1-2 0-4M15 7q-1-2 0-4",
    close: "M6 6l12 12M18 6 6 18",
    tick: "M5 12.5l4.5 4.5L19 7"
  };
  const svg = (k, size, d) => `<svg width="${size || 22}" height="${size || 22}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${d || PATH[k] || PATH.flag}"/></svg>`;
  const tintOf = (m) => TINT[m.id] || m.tint || ["#ffe3ef", "#9a2558"];
  const carrot = (size) => `<svg class="msn-carrot" viewBox="0 0 28 28" width="${size || 20}" height="${size || 20}" aria-hidden="true"><path d="M17 11Q12 0 17 1Q20 1 19 8Q23 0 26 3Q28 6 21 9Q30 8 26 13L17 12" fill="#429660"/><path d="M3 25Q1 23 10 10C15 3 25 12 19 17Q5 27 3 25" fill="#fa8234" stroke="#d45d21"/><path d="m10 12 3 2m0 5 2 1m-9-2 2 1" stroke="#ffcc81" stroke-width="2" stroke-linecap="round"/></svg>`;
  // Each mission's colour pair: a soft tile and its ink.
  const TINT = { checks: ["#c9f0df", "#1d6b55"], lessons: ["#ffe3ef", "#9a2558"], learn: ["#fff0bf", "#8a5a00"], ace: ["#ffe0d2", "#a13d18"], best: ["#e5deff", "#513a83"],
    fish: ["#d6ecff", "#1d4f7a"], place: ["#c9f0df", "#265c50"], use: ["#ffe3ef", "#a92356"], visit: ["#e5deff", "#513a83"], friend: ["#e5deff", "#513a83"],
    keep5: ["#c9f0df", "#1d6b55"], days5: ["#c9f0df", "#1d6b55"], learn2: ["#fff0bf", "#8a5a00"], medal: ["#ffe9b8", "#8a5a00"], lots: ["#ffe3ef", "#9a2558"], fish5: ["#d6ecff", "#1d4f7a"],
    harvest: ["#e2f3d6", "#33603a"], harvest5: ["#e2f3d6", "#33603a"], taxes: ["#ffe9b8", "#7a4f00"], outing: ["#ffe0d2", "#a13d18"],
    harvest: ["#e2f3d6", "#33603a"], harvest5: ["#e2f3d6", "#33603a"], cook: ["#ffe9d6", "#9a4a12"], cook3: ["#ffe9d6", "#9a4a12"] };

  function title(m, html) {
    const geo = side() === "geo", board = geo ? "set" : "board", T = html ? TT : T1;
    if (m.extra) return T(esc(m.en || m.id), esc(m.es || m.en || m.id));
    switch (m.id) {
      case "checks": return T("Clear today's quick checks", "Termina los repasos de hoy");
      case "lessons": return geo ? `Finish ${m.goal} boards` : T(`Finish ${m.goal} lessons`, `Termina ${m.goal} lecciones`);
      case "learn": return T("Learn something new", "Aprende algo nuevo");
      case "ace": return T("Get 90% or more on a board", "Saca 90% o más en un tablero");
      case "best": return T("Beat one of your best scores", "Supera uno de tus récords");
      case "fish": return T("Catch a fish", "Pesca un pez");
      case "place": return T("Place something on your island", "Pon algo en tu isla");
      case "use": return T("Let your companion enjoy something", "Que tu compañero disfrute algo");
      case "visit": return T("Visit a friend's island", "Visita la isla de una amistad");
      case "friend": return T("Add a friend", "Agrega una amistad");
      case "keep5": return T(`Keep up your checks ${m.goal} days`, `Al día con tus repasos ${m.goal} días`);
      case "days5": return T(`Practice on ${m.goal} different days`, `Practica ${m.goal} días distintos`);
      case "learn2": return T(`Learn ${m.goal} new ${board}s`, `Aprende ${m.goal} tableros nuevos`);
      case "medal": return T(`Move a ${board} up a medal`, "Sube un tablero de medalla");
      case "lots": return geo ? `Finish ${m.goal} boards` : T(`Finish ${m.goal} lessons`, `Termina ${m.goal} lecciones`);
      case "fish5": return T(`Catch ${m.goal} fish`, `Pesca ${m.goal} peces`);
      case "harvest": return T("Harvest something on a farm", "Cosecha algo en una granja");
      case "harvest5": return T(`Harvest ${m.goal} times`, `Cosecha ${m.goal} veces`);
      case "taxes": return T("Pay your taxes on time", "Paga tus impuestos a tiempo");
      case "outing": return T("Treat your crew", "Invita a tu equipo");
      case "cook": return T("Cook a dish in your kitchen", "Cocina un platillo en tu cocina");
      case "cook3": return T(`Cook ${m.goal} dishes`, `Cocina ${m.goal} platillos`);
    }
    return m.id;
  }
  function hint(m) {
    const T = T1;
    if (m.extra) return T("Today only", "Solo hoy");
    switch (m.id) {
      case "learn": return T("A new set with 90% on the first try", "Un set nuevo con 90% al primer intento");
      case "learn2": return T("90% on the first try makes it Learned", "90% al primer intento lo aprende");
      case "medal": return T("Pass a quick check on an older set", "Aprueba un repaso de un set anterior");
      case "use": return T("Spend a little time near your things", "Quédate un rato cerca de tus cosas");
      case "fish": case "fish5": return T("Cast from the Ecocat dock", "Pesca desde el muelle del Ecocat");
      case "keep5": return T("Rest days count too", "Los días de descanso también cuentan");
      case "taxes": return T("The collector waits in Taxes", "El cobrador espera en Impuestos");
      case "outing": return T("Take them to the tavern after 5 pm", "Llévalos a la taberna después de las 5 pm");
      case "harvest": case "harvest5": return T("Water your plants and pick them when ready", "Riega tus plantas y cosecha cuando estén listas");
      case "cook": case "cook3": return T("The kitchen is in your house", "La cocina está en tu casa");
    }
    return "";
  }
  const hoursLeft = () => { const n = new Date(), h = 24 - n.getHours() - (n.getMinutes() ? 1 : 0); return h >= 1 ? T(`New in ${h} h`, `Nuevas en ${h} h`) : T(`New in ${60 - n.getMinutes()} min`, `Nuevas en ${60 - n.getMinutes()} min`); };
  const daysLeft = () => { const n = 7 - CORE.span(weekStart(day()), day()).length + 1; return n <= 1 ? T("New on Monday", "Nuevas el lunes") : T(`New in ${n} days`, `Nuevas en ${n} días`); };
  const GO = { checks: true, learn: true };
  function row(x, which) {
    const m = x.m, [bg, ink] = tintOf(m), pct = Math.round((x.n / m.goal) * 100), h = hint(m);
    const right = m.got ? `<span class="msn-got">${svg("tick", 16)}<span>${TT("Claimed", "Cobrado")}</span></span>`
      : m.done ? `<button class="msn-claim" data-msn="claim" data-k="${which}" data-id="${m.id}"><span>${TT("Claim", "Cobrar")}</span>${carrot(18)}<b>${m.pay}</b></button>`
      : `<span class="msn-pay" title="${T("Reward", "Premio")}">${carrot(18)}<b>${m.pay}</b></span>`;
    const go = !m.done && GO[m.id] ? `<button class="msn-go" data-msn="go" data-id="${m.id}">${T("Start", "Empezar")} ›</button>`
      : m.extra && root.POCO_LIFE_EVENTS && root.POCO_LIFE_EVENTS.page ? `<button class="msn-go" data-msn="go" data-id="calendar">${T("Calendar", "Calendario")} ›</button>` : "";
    const tag = m.extra && m.tag ? `<span class="msn-tag">${esc(T1(m.tag[0], m.tag[1]))}</span>` : "";
    return `<li class="msn-row${m.done ? " done" : ""}${m.got ? " got" : ""}" style="--bg:${bg};--ink:${ink}" data-id="${m.id}">
      <span class="msn-ic">${svg(m.id, 22, m.extra && m.icon)}</span>
      <div class="msn-txt">${tag}<b>${title(m, true)}</b>${h && !m.done ? `<small>${esc(h)}</small>` : ""}
        <div class="msn-prog"><span class="msn-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${m.goal}" aria-valuenow="${x.n}"><i style="width:${pct}%"></i></span><em>${x.n}/${m.goal}</em>${go}</div></div>
      ${right}</li>`;
  }
  function body(s) {
    return `<section class="msn-sec"><h3><span>${TT("Today", "Hoy")}</span><small>${hoursLeft()}</small></h3><ul class="msn-list">${s.d.map((x) => row(x, "d")).join("")}</ul></section>
      <section class="msn-sec"><h3><span>${TT("This week", "Esta semana")}</span><small>${daysLeft()}</small></h3><ul class="msn-list">${s.w.map((x) => row(x, "w")).join("")}</ul></section>`;
  }
  function summary(s) {
    const n = s.d.length, en = [`${s.dDone} of ${n} done today`], es = [`${s.dDone} de ${n} hoy`];
    if (s.ready) { en.push(`${s.ready} reward${s.ready === 1 ? "" : "s"} to claim`); es.push(`${s.ready} premio${s.ready === 1 ? "" : "s"} por cobrar`); }
    return TT(en.join(" · "), es.join(" · "));
  }

  /* ---------- actions ---------- */
  function doClaim(which, id, btn) {
    const x = lists();
    if (!x) return 0;
    const paid = claim(x.st, x.c, which, id, app.ECO());
    if (!paid) return 0;
    if (btn) {
      const pop = document.createElement("span");
      pop.className = "msn-pop"; pop.innerHTML = `+${paid} ${carrot(18)}`;
      const r = btn.getBoundingClientRect();
      pop.style.left = r.left + r.width / 2 + "px"; pop.style.top = r.top + "px";
      document.body.append(pop); setTimeout(() => pop.remove(), 1200);
    }
    app.save();
    return paid;
  }
  function go(id) {
    close();
    if (id === "checks" && root.MEM) return root.MEM.checks();
    if (id === "learn" && root.MEM) { const p = root.MEM.plan(); if (p.suggest) return p.suggest.open(); }
    if (id === "calendar" && root.POCO_LIFE_EVENTS && root.POCO_LIFE_EVENTS.page) return root.POCO_LIFE_EVENTS.page();
  }
  function onClick(e, after) {
    const b = e.target.closest("[data-msn]");
    if (!b) return;
    const k = b.dataset.msn;
    if (k === "close") close();
    else if (k === "claim") { if (doClaim(b.dataset.k, b.dataset.id, b)) after(); }
    else if (k === "go") go(b.dataset.id);
  }

  /* ---------- the panel (a sheet over any screen, the 3D island included) ---------- */
  let SHEET = null, lastFocus = null, returnToApps = null;
  function close() {
    if (!SHEET) return;
    SHEET.remove(); SHEET = null;
    removeEventListener("keydown", esc_, true);
    refreshHome();
    if (lastFocus && lastFocus.isConnected) lastFocus.focus({ preventScroll: true });
    const back = returnToApps;
    lastFocus = returnToApps = null;
    back?.();
  }
  function esc_(e) { if (e.key === "Escape") { e.stopPropagation(); close(); } else if (SHEET && /^Arrow|^[wasd]$/i.test(e.key) && !e.target.closest("input")) e.stopPropagation(); }
  function open(host, back) {
    const x = lists();
    if (!x) return;
    close();
    lastFocus = host ? null : document.activeElement;
    returnToApps = back;
    SHEET = document.createElement("div");
    SHEET.className = "msn-wrap";
    SHEET.innerHTML = `<div class="msn-sheet" role="dialog" aria-modal="true" aria-labelledby="msnTitle"></div>`;
    SHEET.addEventListener("click", (e) => { if (e.target === SHEET) close(); else onClick(e, paint); });
    (host || document.body).append(SHEET);
    if (!host) addEventListener("keydown", esc_, true);
    paint();
    const f = SHEET.querySelector(".msn-claim") || SHEET.querySelector(".msn-x");
    if (f) f.focus({ preventScroll: true });
  }
  function paint() {
    const x = lists();
    if (!SHEET || !x) return;
    const sheet = SHEET.querySelector(".msn-sheet"), top = sheet.scrollTop;
    sheet.innerHTML = `<header class="msn-head"><span class="msn-flag">${svg("flag", 24)}</span>
        <div class="msn-ht"><h2 id="msnTitle">${TT("Missions", "Misiones")}</h2><p>${summary(x.s)}</p></div>
        <div class="msn-wallet" aria-label="${T("Carrots", "Zanahorias")}">${carrot(24)}<b>${app.ECO().carrots}</b></div>
        <button class="msn-x" data-msn="close" aria-label="${T("Close", "Cerrar")}">${svg("close", 20)}</button></header>
      ${body(x.s)}`;
    sheet.scrollTop = top;
  }

  /* ---------- the Missions card on each 2D home ---------- */
  function card() {
    const x = lists();
    if (!x || !x.s.d.length) return "";
    const s = x.s;
    return `<div class="card msn-card" id="msnCard"><div class="msn-ch"><span class="msn-flag sm${s.ready ? " dot" : ""}">${svg("flag", 20)}</span><div class="grow"><h3>${TT("Missions", "Misiones")}</h3><p>${summary(s)}</p></div></div>
      <ul class="msn-mini">${s.d.map(({ m, n }) => `<li class="${m.done ? "done" : ""}"><span class="msn-ic sm" style="--bg:${tintOf(m)[0]};--ink:${tintOf(m)[1]}">${svg(m.done ? "tick" : m.id, 16, !m.done && m.extra && m.icon)}</span><span class="grow">${title(m, true)}</span><em>${m.got ? T("Claimed", "Cobrado") : `${n}/${m.goal}`}</em></li>`).join("")}</ul>
      <button class="btn ${s.ready ? "" : "alt"} msn-open" data-act="msnOpen">${s.ready ? T(`Claim ${s.ready === 1 ? "your reward" : `${s.ready} rewards`}`, "Cobrar premios") : T("See all missions", "Ver las misiones")}</button></div>`;
  }
  function refreshHome() {
    const el = document.getElementById("msnCard");
    if (el) { const h = card(); if (h) el.outerHTML = h; }
    const w = document.querySelector(".eco-wallet b");
    if (w && app.S) w.textContent = w.textContent.replace(/^\d+/, String(app.ECO().carrots));
  }

  /* ---------- the trophy room's Missions tab ---------- */
  function tabs(on) {
    return `<div class="msn-tabs" role="tablist"><button role="tab" aria-selected="${on === "trophy"}" data-act="memTrophy">${T("Trophies", "Trofeos")}</button>
      <button role="tab" aria-selected="${on === "missions"}" data-act="msnPage">${svg("flag", 18)}${T("Missions", "Misiones")}${lists() && lists().s.ready ? '<i class="msn-dotc"></i>' : ""}</button></div>`;
  }
  function page() {
    const x = lists();
    if (!x) return;
    app.setAct({ back: () => L.go("stats"), home: () => app.home() });
    app.show(`<div class="band"><h1>${T("Trophy room", "Trofeos")}</h1><div class="es">${side() === "en" ? "Lo que ya es tuyo" : ""}</div></div>
      <button class="btn ghost small mem-back" data-act="back">‹ ${T("Progress", "Progreso")}</button>
      ${tabs("missions")}
      <div class="card msn-page"><div class="msn-pw">${carrot(24)}<b>${app.ECO().carrots}</b><span class="grow">${summary(x.s)}</span></div>${body(x.s)}</div>
      <button class="btn ghost" style="margin-top:12px" data-act="home">${T("Back home", "Volver al inicio")}</button>`, "stats");
    const el = document.querySelector(".msn-page");
    el.addEventListener("click", (e) => onClick(e, page));
  }

  /* ---------- on the 3D islands: the quick-checks pill near the top ---------- */
  function hud(el) {
    if (!el) return "";
    const draw = () => {
      if (!el.isConnected) return removeEventListener("poco:saved", draw);
      let n = 0;
      try { n = root.MEM && side() ? root.MEM.plan().fit.length : 0; } catch (e) { n = 0; }
      el.innerHTML = n ? `<button class="msn-pill" type="button">${svg("checks", 18)}<span>${T(`${n} quick check${n === 1 ? "" : "s"}`, `${n} repaso${n === 1 ? "" : "s"}`)}</span></button>` : "";
    };
    el.onclick = (e) => { if (e.target.closest(".msn-pill") && root.MEM) { close(); root.MEM.checks(); } };
    draw();
    addEventListener("poco:saved", draw);
    return "";
  }

  /* ---------- hooks ---------- */
  let toastT = 0;
  function noteHook(kind) {
    const x = lists();
    if (!x) return "";
    const done = note(x.st, side(), kind, day());
    if (done.changed) app.save();
    if (done.length) {
      clearTimeout(toastT);
      const m = done[0];
      toastT = setTimeout(() => app.toast(`<span class="msn-toast">${carrot(26)}<span><b>${T("Mission done", "Misión cumplida")}</b><br>${T(`${m.pay} carrots to claim in Missions`, `${m.pay} zanahorias en Misiones`)}</span></span>`), 1600);
    }
    return "";
  }
  function dot() { const x = lists(); return !!(x && x.s.ready); }
  function friends(n) { if (!app.S) return; const st = ST(); if (st.friends !== n) { st.friends = n; app.save(); } }
  // Board end screens already report to memory.js: count them here too (all sides, every game).
  const M = root.MEM;
  if (M && M.done && !M.done.msn) {
    const done0 = M.done;
    M.done = function (game, key, o) {
      const r = done0.apply(this, arguments);
      try {
        noteHook("board");
        if (o && o.pct >= 90 && o.all !== false) noteHook("ace");
        if (o && o.better && o.prev && o.all !== false) noteHook("best");
      } catch (e) { console.error("missions", e); }
      return r;
    };
    M.done.msn = true;
  }
  // The island bar and pill redraw after every save.
  let evT = 0;
  app.onSave.push(() => { clearTimeout(evT); evT = setTimeout(() => dispatchEvent(new Event("poco:saved")), 0); });
  // How many friends: known once the Friends page has loaded, or asked once here when signed in.
  setTimeout(() => {
    try {
      const c = root.POCO_CLOUD;
      if (!account() || !c.isl || !c.isl.friends || !app.S) return;
      c.isl.friends().then((l) => friends((l || []).length)).catch(() => {});
    } catch (e) { /* offline */ }
  }, 2500);

  /* ---------- styles (kept here so the system stays in one file) ---------- */
  const css = document.createElement("style");
  css.textContent = `
.msn-wrap { position: fixed; inset: 0; z-index: 45; display: flex; align-items: flex-end; justify-content: center; background: #3a1f4a59; padding: 12px 8px calc(env(safe-area-inset-bottom) + 10px); animation: msnFade .18s ease-out; font-family: "Fredoka", "Bricolage Grotesque", system-ui, sans-serif; }
@media (min-width: 720px) { .msn-wrap { align-items: center; } }
.msn-sheet { --ink: #563846; width: min(560px, 100%); max-height: min(88vh, 760px); overflow-y: auto; overscroll-behavior: contain; color: var(--ink); background: #fffaf3; border: 3px solid #fff; border-radius: 28px; box-shadow: 0 10px 34px #39265750; padding: 14px 14px 16px; animation: msnUp .24s cubic-bezier(.2,1.3,.5,1); }
@keyframes msnFade { from { opacity: 0; } } @keyframes msnUp { from { transform: translateY(40px); opacity: 0; } }
.msn-head { display: flex; align-items: center; gap: 10px; margin-bottom: 6px; }
.msn-flag { flex: none; width: 46px; height: 46px; border-radius: 16px; display: grid; place-items: center; background: #d6ecff; color: #1d4f7a; box-shadow: inset 0 -3px 0 #1d4f7a1c; position: relative; }
.msn-flag.sm { width: 38px; height: 38px; border-radius: 13px; }
.msn-flag.dot::after, .msn-dotc { content: ""; position: absolute; top: -3px; right: -3px; width: 13px; height: 13px; border-radius: 50%; background: #ff3d7f; border: 2.5px solid #fff; }
.msn-es { display: block; font-weight: 500; font-size: .8em; opacity: .72; letter-spacing: 0; }
.msn-sec h3 .msn-es { display: inline; } .msn-sec h3 .msn-es::before { content: " · "; } .msn-ht h2 .msn-es { font-size: .62em; }
.msn-claim > span, .msn-got > span { display: flex; flex-direction: column; align-items: center; line-height: 1.05; } .msn-claim .msn-es { font-size: .72em; opacity: .9; }
.msn-ht { flex: 1; min-width: 0; } .msn-ht h2 { margin: 0; font-size: 1.45rem; font-weight: 700; letter-spacing: 0; } .msn-ht p { margin: 1px 0 0; font-size: .86rem; opacity: .8; line-height: 1.25; }
.msn-wallet { flex: none; display: flex; align-items: center; gap: 4px; background: #fff1cb; border-radius: 16px; padding: 6px 10px; font-size: 1.08rem; box-shadow: inset 0 -3px 0 #59204214; }
.msn-x { flex: none; width: 42px; height: 42px; border: 0; border-radius: 50%; background: #efe7e3; color: var(--ink); display: grid; place-items: center; cursor: pointer; }
.msn-sec h3 { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin: 14px 4px 8px; font-size: 1.08rem; font-weight: 700; letter-spacing: 0; }
.msn-sec h3 small { font-size: .8rem; font-weight: 500; opacity: .7; }
.msn-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.msn-row { display: flex; align-items: center; gap: 10px; background: #fff; border-radius: 20px; padding: 10px 10px 10px 10px; box-shadow: 0 2px 0 #ecd9cb; }
.msn-row.done:not(.got) { background: #fffdf2; box-shadow: 0 0 0 2.5px #ffcf4d, 0 3px 0 #ecd9cb; }
.msn-row.got { opacity: .72; }
.msn-ic { flex: none; width: 42px; height: 42px; border-radius: 14px; display: grid; place-items: center; background: var(--bg); color: var(--ink); box-shadow: inset 0 -3px 0 #59204214; }
.msn-ic.sm { width: 28px; height: 28px; border-radius: 10px; box-shadow: none; }
.msn-tag { display: inline-block; font-size: .7rem; font-weight: 700; text-transform: uppercase; letter-spacing: .04em; color: var(--ink); background: var(--bg); border-radius: 8px; padding: 1px 7px; margin-bottom: 3px; }
.msn-txt { flex: 1; min-width: 0; } .msn-txt b { display: block; font-weight: 600; font-size: .95rem; line-height: 1.2; } .msn-txt small { display: block; font-size: .78rem; opacity: .7; margin-top: 1px; }
.msn-prog { display: flex; align-items: center; gap: 7px; margin-top: 6px; } .msn-prog em { font-style: normal; font-size: .78rem; font-weight: 600; opacity: .8; white-space: nowrap; }
.msn-bar { flex: 1; height: 9px; border-radius: 6px; background: #f3e6dc; overflow: hidden; } .msn-bar i { display: block; height: 100%; border-radius: 6px; background: linear-gradient(90deg, #ff9cc2, #ed3f86); transition: width .5s; }
.msn-row.done .msn-bar i { background: linear-gradient(90deg, #7fe0b4, #19a974); }
.msn-go { border: 0; background: none; color: #b62768; font: inherit; font-size: .8rem; font-weight: 700; padding: 2px 0 2px 4px; cursor: pointer; white-space: nowrap; }
.msn-pay, .msn-claim, .msn-got { flex: none; display: inline-flex; align-items: center; gap: 3px; border-radius: 14px; font: inherit; font-weight: 700; font-size: .95rem; white-space: nowrap; }
.msn-pay { background: #fff1cb; padding: 6px 9px; }
.msn-claim { border: 0; cursor: pointer; background: #19a974; color: #fff; padding: 9px 11px; min-height: 44px; box-shadow: inset 0 -3px 0 #0e7a52; animation: msnPulse 1.6s ease-in-out infinite; }
.msn-claim .msn-carrot { margin-left: 2px; } .msn-claim:active { transform: translateY(2px); box-shadow: none; }
@keyframes msnPulse { 50% { transform: scale(1.05); } }
.msn-got { color: #1d6b55; font-size: .85rem; padding: 6px 4px; }
.msn-pop { position: fixed; z-index: 60; transform: translate(-50%, -50%); pointer-events: none; display: inline-flex; align-items: center; gap: 3px; font: 700 1.3rem "Fredoka", system-ui, sans-serif; color: #d45d21; text-shadow: 0 2px 0 #fff; animation: msnRise 1.2s ease-out forwards; }
@keyframes msnRise { to { transform: translate(-50%, -150%); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .msn-wrap, .msn-sheet, .msn-claim, .msn-pop { animation: none; } }
#toast { z-index: 50; } .msn-toast { display: inline-flex; align-items: center; gap: 10px; text-align: left; }
.msn-card { margin: 0 0 14px; } .msn-ch { display: flex; align-items: center; gap: 10px; } .msn-ch h3 { margin: 0; } .msn-ch p { margin: 2px 0 0; font-size: .9rem; color: var(--muted); }
.msn-mini { list-style: none; margin: 10px 0 12px; padding: 0; display: grid; gap: 6px; }
.msn-mini li { display: flex; align-items: center; gap: 9px; font-size: .92rem; } .msn-mini em { font-style: normal; font-weight: 700; font-size: .85rem; color: var(--muted); white-space: nowrap; }
.msn-mini li.done span.grow { text-decoration: line-through; text-decoration-thickness: 2px; opacity: .7; }
.msn-tabs { display: flex; gap: 6px; padding: 5px; margin: 0 0 12px; border-radius: 20px; background: var(--soft); }
.msn-tabs button { flex: 1; position: relative; display: inline-flex; align-items: center; justify-content: center; gap: 6px; border: 0; border-radius: 15px; padding: 10px; font: inherit; font-weight: 700; background: transparent; color: var(--ink); cursor: pointer; }
.msn-tabs button[aria-selected="true"] { background: var(--card); box-shadow: 0 2px 6px #39265722; }
.msn-tabs .msn-dotc { position: static; width: 10px; height: 10px; border-width: 0; }
.msn-page { font-family: "Fredoka", "Bricolage Grotesque", system-ui, sans-serif; --ink: #563846; color: var(--ink); background: #fffaf3; }
.msn-page .msn-sec:first-of-type h3 { margin-top: 8px; }
.msn-pw { display: flex; align-items: center; gap: 6px; font-size: .9rem; } .msn-pw b { font-size: 1.1rem; margin-right: 6px; }
.msn-pill { display: inline-flex; align-items: center; gap: 6px; border: 0; border-radius: 16px; padding: 6px 12px; min-height: 36px; background: rgba(255,255,255,.92); color: #1d6b55; font: inherit; font-weight: 700; font-size: .85rem; box-shadow: 0 3px 10px rgba(60,40,80,.18); cursor: pointer; }
.msn-pill:active { transform: translateY(1px); }
@media (max-width: 420px) { .msn-sheet { padding: 12px 10px 14px; } .msn-row { gap: 8px; padding: 9px 8px; } .msn-ic { width: 38px; height: 38px; } .msn-ht h2 { font-size: 1.3rem; } .msn-wallet { padding: 5px 8px; font-size: 1rem; } }
`;
  document.head.appendChild(css);

  /* ---------- wiring ---------- */
  app.act("msnOpen", () => open());
  app.act("msnPage", () => page());
  const API = { open, close, card, tabs, page, hud, note: noteHook, dot, friends, status: () => lists(), core: CORE };
  root.MISSIONS = API;
  if (app.S && app.view === "home" && !document.getElementById("msnCard")) L.go("home"); // app.js drew its first screen before this file loaded
})(typeof window !== "undefined" ? window : null);
