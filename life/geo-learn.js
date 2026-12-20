/* Poco a Poco - Geography village learning spots (world/src/LIFE_SPEC.md, area "geo-learn"). English only.
   The 3D side (world/src/life/geo-learn.js) puts these in the Geography village; this file holds the questions, the cards
   and the bookkeeping, so it runs in node too (life/geo-learn_test.js).

     Presidents' Walk   one statue per president: tap = name, number, years, a fact. "Who am I?" walks the row: 5 statues,
                        in order, each gives its clue, you pick its name from 4.
     Flag pole          at the harbour. Today's country is the same all day; pick its flag from 3. Raised flag flies all day.
     Tour guide         walks you round the World Capitals district: 5 stops, a capital at each (Europe and Africa).
     Globe kiosk        spin it: it stops on a country (weak ones first). Capital + flag; "Ask me" turns it into a question.
     Quiz booth         5 quick mixed questions (presidents, flags, US, Europe and Africa capitals); the streak carries over.
     Signposts          capitals and their distance from Washington, D.C.; tap for a "which country?" question.

   Every answer goes to memory.js like any other first try (POCO_APP.mem.seen, picked from choices = easy), so a miss makes the
   item weak and it comes back in quick checks. Capital misses can be sent to that region's Trouble board.
   Carrots: practice rules only (app.js payCarrots "again"): a finished round of Who am I, the tour or the quiz pays 1 carrot
   once a day each, and so does today's flag when it is right. Nothing else pays, so nothing can be farmed.
   State: S.life.geoLearn = { flag: { day, code, pick, ok }, quiz: { streak, best, rounds }, who: { best, rounds },
     tour: { rounds, best }, seen: { statue n: 1 }, globe: { spins } }. */
(function (root) {
  "use strict";
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const ordinal = (n) => n + (["th", "st", "nd", "rd"][(n % 100 >= 11 && n % 100 <= 13) ? 0 : n % 10 < 4 ? n % 10 : 0]);
  const DAY = 86400000;
  const dnum = (k) => { const [y, m, d] = k.split("-").map(Number); return Math.round(Date.UTC(y, m - 1, d) / DAY); };
  const localDay = () => { const d = new Date(), p = (n) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
  // A small seeded random, so "today's flag" is the same all day and tests are repeatable.
  function seeded(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const shuffle = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // Capitals with their place on Earth, for the signposts. Distances are measured from Washington, D.C.
  const HOME = { city: "Washington, D.C.", lat: 38.907, lon: -77.037 };
  const SIGNS = {
    europe: { title: "Europe", rows: [["Paris", "France", 48.857, 2.352], ["London", "United Kingdom", 51.507, -0.128], ["Rome", "Italy", 41.903, 12.496], ["Moscow", "Russia", 55.756, 37.617], ["Reykjavik", "Iceland", 64.147, -21.943], ["Athens", "Greece", 37.984, 23.728]] },
    africa: { title: "Africa", rows: [["Cairo", "Egypt", 30.044, 31.236], ["Nairobi", "Kenya", -1.286, 36.817], ["Pretoria", "South Africa", -25.747, 28.229], ["Dakar", "Senegal", 14.716, -17.467], ["Abuja", "Nigeria", 9.076, 7.399], ["Rabat", "Morocco", 34.02, -6.841]] },
    states: { title: "US states", rows: [["Honolulu", "Hawaii", 21.307, -157.858], ["Juneau", "Alaska", 58.302, -134.42], ["Sacramento", "California", 38.582, -121.494], ["Austin", "Texas", 30.267, -97.743], ["Boston", "Massachusetts", 42.36, -71.059], ["Tallahassee", "Florida", 30.438, -84.281]] }
  };
  const rad = (d) => (d * Math.PI) / 180;
  // Great-circle distance in km, and the first compass bearing (0 = north, 90 = east).
  function distance(a, b) {
    const dla = rad(b.lat - a.lat), dlo = rad(b.lon - a.lon);
    const h = Math.sin(dla / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dlo / 2) ** 2;
    return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
  }
  function bearing(a, b) {
    const y = Math.sin(rad(b.lon - a.lon)) * Math.cos(rad(b.lat)), x = Math.cos(rad(a.lat)) * Math.sin(rad(b.lat)) - Math.sin(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.cos(rad(b.lon - a.lon));
    return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
  }
  const km = (n) => Math.round(n / 10) * 10;
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  /* ---------- the environment: the running app, or plain objects in the tests ---------- */
  function appEnv() {
    const A = () => root.POCO_APP || {}, L = () => A().lib || {}, P = () => root.__poco || {};
    return {
      S: () => A().S,
      save: () => A().save && A().save(),
      today: () => (A().today ? A().today() : localDay()),
      data: () => {
        const l = L();
        if (!l.PRES || !l.FLAGS || !l.CAPREG) return null;
        return { pres: l.PRES, flags: l.FLAGS, flagSets: l.FLAG_SETS || [], caps: l.CAPREG, flagPic: l.flagPic || ((f) => `flags/${f.code}.png`) };
      },
      seen: (game, raw, o) => { const m = A().mem; if (m && m.seen) m.seen(game, raw, o); },
      round: () => { const l = L(); if (l.geoRound) l.geoRound(); },
      pay: (thing, acc) => { const c = P().carrots; return c && c.payCarrots ? c.payCarrots(thing, "again", acc) : ""; },
      trouble: () => P().trouble || null
    };
  }

  function create(env) {
    env = env || appEnv();
    const rnd0 = env.rnd || Math.random;
    const S = () => env.S() || {};
    function st() {
      const s = S(), life = s.life = s.life || {}, g = life.geoLearn = life.geoLearn || {};
      g.flag = g.flag || {}; g.quiz = g.quiz || { streak: 0, best: 0, rounds: 0 }; g.who = g.who || { best: 0, rounds: 0 };
      g.tour = g.tour || { best: 0, rounds: 0 }; g.seen = g.seen || {}; g.globe = g.globe || { spins: 0 };
      return g;
    }
    const D = () => env.data() || { pres: [], flags: [], flagSets: [], caps: {}, flagPic: (f) => `flags/${f.code}.png` };
    const today = () => env.today();

    /* ---------- how weak an item is: memory.js recall, read straight from S.mem ---------- */
    function recall(memId) {
      const it = ((S().mem || {}).items || {})[memId];
      if (!it) return null;
      return Math.pow(0.9, Math.max(0, dnum(today()) - dnum(it.t)) / it.s);
    }
    // Weight for picking: weak items much more often, new ones a bit more, strong ones still now and then.
    // An item whose last answer was a miss (n = 0) counts as weak even on the same day.
    const weight = (memId) => { const r = recall(memId), it = ((S().mem || {}).items || {})[memId]; return r == null ? 1.5 : it && !it.n ? 6 : 1 + 4 * (1 - r) + (r < 0.85 ? 2 : 0); };
    function pickWeighted(list, memOf, n, rnd) {
      const pool = list.slice(), out = [];
      while (out.length < n && pool.length) {
        const w = pool.map((x) => weight(memOf(x))), sum = w.reduce((a, b) => a + b, 0);
        let r = rnd() * sum, i = 0;
        while (i < pool.length - 1 && (r -= w[i]) > 0) i++;
        out.push(pool.splice(i, 1)[0]);
      }
      return out;
    }

    /* ---------- questions. q = { kind, game, raw, mem, prompt, img, choices:[{t, img}], answer (index), say, trouble } ---------- */
    const capRegions = () => Object.values(D().caps || {});
    const capRow = (R, st_) => R.list.find((c) => c.st === st_);
    function choicesFrom(right, others, n, rnd, key) {
      const seenK = new Set([key(right)]), pick = [];
      for (const o of shuffle(others, rnd)) { if (pick.length >= n - 1) break; if (!seenK.has(key(o))) { seenK.add(key(o)); pick.push(o); } }
      const all = shuffle([right].concat(pick), rnd);
      return { all, answer: all.indexOf(right) };
    }
    function presQ(p, rnd, style) {
      const pres = D().pres;
      // Neighbours in time make it fair but not trivial: 3 others within 6 places.
      const near = pres.filter((x) => x !== p && Math.abs(x.n - p.n) <= 6 && x.name !== p.name);
      const c = choicesFrom(p, near.length >= 3 ? near : pres.filter((x) => x !== p), 4, rnd, (x) => x.name);
      const prompt = style === "number" ? `Who was the ${ordinal(p.n)} president?` : `${p.clue} Who am I?`;
      return { kind: "pres", game: "pres", raw: p.id, mem: p.id, prompt, sub: style === "number" ? p.yrs : `The ${ordinal(p.n)} president, ${p.yrs}`, choices: c.all.map((x) => ({ t: x.name })), answer: c.answer, say: p.name, n: p.n };
    }
    function capQ(R, row, rnd) {
      const others = R.list.filter((x) => x !== row);
      const c = choicesFrom(row, others, 4, rnd, (x) => x.cap);
      return { kind: "cap", game: "caps" + R.k, raw: row.st, mem: R.mem + row.st, prompt: `What is the capital of ${row.st}?`, sub: R.title, choices: c.all.map((x) => ({ t: x.cap })), answer: c.answer, say: row.cap, trouble: "caps:" + R.k, region: R.k };
    }
    // Which country is this capital in? Recognition, from a signpost.
    function capBackQ(R, row, rnd) {
      const c = choicesFrom(row, R.list.filter((x) => x !== row), 3, rnd, (x) => x.st);
      return { kind: "cap", game: "caps" + R.k, raw: row.st, mem: R.mem + row.st, prompt: `${row.cap} is the capital of…`, sub: R.title, choices: c.all.map((x) => ({ t: x.st })), answer: c.answer, say: row.st, trouble: "caps:" + R.k, region: R.k };
    }
    const flagRegion = (f) => (D().flagSets.find((g) => g.list.some((x) => x.code === f.code)) || {}).list;
    function flagQ(f, rnd, n, mode) {
      const pic = D().flagPic, same = (flagRegion(f) || D().flags).filter((x) => x.code !== f.code);
      const c = choicesFrom(f, same.length >= n - 1 ? same : D().flags.filter((x) => x.code !== f.code), n || 4, rnd, (x) => x.code);
      if (mode === "pick") // the name is given, pick the flag (the flag pole)
        return { kind: "flag", game: "flags", raw: f.code, mem: "f:" + f.code, prompt: `Raise the flag of ${f.name}`, sub: "Pick the right one", choices: c.all.map((x) => ({ img: pic(x), t: x.name, alt: "A flag" })), answer: c.answer, say: f.name, code: f.code, pickFlag: true };
      return { kind: "flag", game: "flags", raw: f.code, mem: "f:" + f.code, prompt: "Which country has this flag?", img: pic(f), choices: c.all.map((x) => ({ t: x.name })), answer: c.answer, say: f.name, code: f.code };
    }

    /* ---------- the places ---------- */
    // Presidents' Walk: the statue facts, and "Who am I?" over 5 statues in row order.
    function statue(n) {
      const p = D().pres[n - 1];
      if (!p) return null;
      st().seen[n] = 1;
      return { n, name: p.name, yrs: p.yrs, party: p.party, fact: p.clue, title: `${ordinal(p.n)} president` };
    }
    function whoAmI(rnd) {
      rnd = rnd || rnd0;
      const pres = D().pres, pick = pickWeighted(pres, (p) => p.id, Math.min(5, pres.length), rnd).sort((a, b) => a.n - b.n);
      return pick.map((p) => presQ(p, rnd, "clue"));
    }
    // Today's flag: the same country all day for this learner; weak flags are likelier.
    function todayFlag() {
      const g = st(), day = today(), flags = D().flags;
      if (!flags.length) return null;
      const rnd = seeded(hash("flag:" + day));
      const f = pickWeighted(flags, (x) => "f:" + x.code, 1, rnd)[0];
      const q = flagQ(f, rnd, 3, "pick");
      return { q, raised: g.flag.day === day ? g.flag : null };
    }
    function raiseFlag(q, i) {
      const g = st(), ok = i === q.answer;
      if (g.flag.day === today()) return { ok: g.flag.ok, again: true };
      g.flag = { day: today(), code: q.code, pick: q.choices[i] && q.choices[i].img, ok };
      // A right flag is practice like any other: 1 carrot, once a day (it can only be raised once a day anyway).
      let reward = "";
      if (ok) { try { env.round(); } catch (e) { /* optional */ } reward = env.pay("life:flag", 1) || ""; }
      env.save();
      return { ok, reward };
    }
    // The tour: 5 capitals from the World Capitals regions (Europe and Africa), weak ones first.
    function tour(rnd) {
      rnd = rnd || rnd0;
      const regs = capRegions().filter((R) => R.world), rows = [].concat(...regs.map((R) => R.list.map((c) => ({ R, c }))));
      return pickWeighted(rows, (x) => x.R.mem + x.c.st, 5, rnd).map((x) => capQ(x.R, x.c, rnd));
    }
    // The quiz show: 5 quick mixed questions, one of each kind, in a random order.
    function quiz(rnd) {
      rnd = rnd || rnd0;
      const d = D(), qs = [], regs = capRegions();
      if (d.pres.length) { const p = pickWeighted(d.pres, (x) => x.id, 1, rnd)[0]; qs.push(presQ(p, rnd, rnd() < 0.5 ? "number" : "clue")); }
      if (d.flags.length) { const f = pickWeighted(d.flags, (x) => "f:" + x.code, 1, rnd)[0]; qs.push(flagQ(f, rnd, 4)); }
      for (const R of regs) { const c = pickWeighted(R.list, (x) => R.mem + x.st, 1, rnd)[0]; if (c) qs.push(capQ(R, c, rnd)); }
      while (qs.length < 5 && d.flags.length) { const f = pickWeighted(d.flags.filter((x) => !qs.some((q) => q.code === x.code)), (x) => "f:" + x.code, 1, rnd)[0]; qs.push(flagQ(f, rnd, 4)); }
      return shuffle(qs.slice(0, 5), rnd);
    }
    // The globe stops on a country from the World Capitals regions; weak capitals first.
    function spin(rnd) {
      rnd = rnd || rnd0;
      const rows = [].concat(...capRegions().filter((R) => R.world).map((R) => R.list.map((c) => ({ R, c }))));
      if (!rows.length) return null;
      st().globe.spins++;
      const x = pickWeighted(rows, (y) => y.R.mem + y.c.st, 1, rnd)[0];
      return country(x.R.k, x.c.st);
    }
    function country(k, name) {
      const R = (D().caps || {})[k], row = R && capRow(R, name);
      if (!row) return null;
      const f = D().flags.find((x) => x.name === name || (x.ans || []).includes(String(name).toLowerCase()) || flagAlias(x, name));
      return { k, region: R.where, name: row.st, capital: row.cap, flag: f ? D().flagPic(f) : "", R, row };
    }
    // A few capitals lists use other names than the flag list.
    const ALIAS = { "Czechia": "Czech Republic", "Côte d'Ivoire": "Ivory Coast", "DR Congo": "Democratic Republic of the Congo", "Cabo Verde": "Cape Verde", "Eswatini": "Swaziland" };
    const flagAlias = (f, name) => { const a = ALIAS[name]; return a && (f.name === a || (f.ans || []).includes(a.toLowerCase())); };
    const countries = (k) => { const R = (D().caps || {})[k]; return R ? R.list.map((c) => c.st) : []; };
    function signs() {
      return Object.keys(SIGNS).map((k) => ({ k, title: SIGNS[k].title, rows: SIGNS[k].rows.map(([city, place, lat, lon]) => ({ city, place, km: km(distance(HOME, { lat, lon })), bearing: Math.round(bearing(HOME, { lat, lon })) })) }));
    }
    function signQ(k, rnd) {
      rnd = rnd || rnd0;
      const sg = SIGNS[k], R = (D().caps || {})[k === "europe" ? "eu" : k === "africa" ? "af" : "us"];
      if (!sg || !R) return null;
      const rows = sg.rows.map((r) => capRow(R, r[1])).filter(Boolean);
      const row = pickWeighted(rows, (x) => R.mem + x.st, 1, rnd)[0];
      return row ? capBackQ(R, row, rnd) : null;
    }

    /* ---------- answering ---------- */
    // One first try. Choices are recognition, so memory.js grows the item less than typing (easy).
    function answer(q, i, ms) {
      const ok = i === q.answer;
      try { env.seen(q.game, q.raw, { ok, ms: ms > 0 && ms < 60000 ? ms : 0, easy: true }); } catch (e) { /* memory is optional */ }
      return ok;
    }
    // A finished round. results: [{ q, ok }]. Pays 1 carrot once a day for this activity (practice rule), records the
    // geography day, and lists capital misses that can go to a Trouble board.
    function finish(activity, results) {
      const g = st(), n = results.length, right = results.filter((r) => r.ok).length;
      let reward = "";
      if (n >= 3) {
        try { env.round(); } catch (e) { /* optional */ }
        reward = env.pay("life:" + activity, n ? right / n : 0) || "";
      }
      const rec = g[activity] = g[activity] || { best: 0, rounds: 0 };
      rec.rounds = (rec.rounds || 0) + 1; rec.best = Math.max(rec.best || 0, right);
      if (activity === "quiz") {
        // The streak counts right answers in a row across rounds; a miss sets it back to 0.
        results.forEach((r) => { g.quiz.streak = r.ok ? (g.quiz.streak || 0) + 1 : 0; g.quiz.best = Math.max(g.quiz.best || 0, g.quiz.streak); });
      }
      env.save();
      return { right, n, reward, misses: results.filter((r) => !r.ok).map((r) => r.q), trouble: troubleList(results) };
    }
    // Capital misses, by Trouble board, that are not on it yet.
    function troubleList(results) {
      const T = env.trouble(), by = {};
      results.filter((r) => !r.ok && r.q.trouble).forEach((r) => {
        if (T && T.CATS && !T.CATS[r.q.trouble]) return;
        if (T && T.has && T.has(r.q.trouble, r.q.raw)) return;
        (by[r.q.trouble] = by[r.q.trouble] || []).includes(r.q.raw) || by[r.q.trouble].push(r.q.raw);
      });
      return Object.keys(by).map((key) => ({ key, ids: by[key] }));
    }
    function addTrouble(list) {
      const T = env.trouble();
      if (!T || !T.add) return 0;
      return (list || []).reduce((a, x) => a + T.add(x.key, x.ids), 0);
    }

    /* ---------- card HTML (ctx.card shows it; buttons carry data-action) ---------- */
    function qHtml(q, i, n, extra) {
      const opts = q.choices.map((c, k) => c.img
        ? `<button type="button" class="gl-opt gl-flagopt" data-action="pick" data-i="${k}"><img src="${esc(c.img)}" alt="${esc(c.alt || "A flag")}"></button>`
        : `<button type="button" class="gl-opt" data-action="pick" data-i="${k}">${esc(c.t)}</button>`).join("");
      return `<div class="gl-card" data-q="${i}">
        <div class="gl-top"><span class="gl-chip">${n > 1 ? `${i + 1} of ${n}` : "Question"}</span>${extra ? `<span class="gl-chip gl-hot">${esc(extra)}</span>` : ""}</div>
        ${q.img ? `<div class="gl-flag"><img src="${esc(q.img)}" alt="A flag"></div>` : ""}
        <p class="gl-prompt">${esc(q.prompt)}</p>${q.sub ? `<p class="gl-sub">${esc(q.sub)}</p>` : ""}
        <div class="gl-opts${q.pickFlag ? " gl-flags" : ""}">${opts}</div><p class="gl-msg" aria-live="polite"></p></div>`;
    }
    // After a pick: mark the buttons. Works on the card's DOM.
    function mark(box, q, i) {
      box.querySelectorAll("[data-action=pick]").forEach((b, k) => { b.disabled = true; b.classList.toggle("ok", k === q.answer); b.classList.toggle("no", k === i && i !== q.answer); });
      const m = box.querySelector(".gl-msg"), right = q.choices[q.answer];
      if (m) m.innerHTML = i === q.answer ? `<b class="gl-ok">Right!</b>` : `<b class="gl-no">Not quite.</b> It's ${esc(right.t)}. It will come back in your quick checks.`;
    }
    function endHtml(title, res, more) {
      const tr = res.trouble.reduce((a, x) => a + x.ids.length, 0);
      return `<div class="gl-card gl-end"><p class="gl-score">${res.right}/${res.n}</p><p class="gl-prompt">${esc(title)}</p>
        ${res.misses.length ? `<p class="gl-sub">To review: ${res.misses.map((q) => esc(q.choices[q.answer].t)).join(", ")}</p>` : `<p class="gl-sub">Every one right.</p>`}
        ${more || ""}${res.reward ? `<div class="gl-reward">${res.reward}</div>` : ""}
        <div class="gl-row">${tr ? `<button type="button" class="gl-btn alt" data-action="trouble">Add ${tr} to Trouble board</button>` : ""}<button type="button" class="gl-btn" data-action="again">Play again</button></div></div>`;
    }
    function statueHtml(s) {
      return `<div class="gl-card"><span class="gl-chip">Presidents' Walk</span><p class="gl-num">${s.n}</p><p class="gl-prompt">${esc(s.name)}</p>
        <p class="gl-sub">${esc(s.title)} · ${esc(s.yrs)}${s.party && s.party !== "None" ? ` · ${esc(s.party)}` : ""}</p><p class="gl-fact">${esc(s.fact)}</p>
        <div class="gl-row"><button type="button" class="gl-btn alt" data-action="prev">‹ ${s.n > 1 ? s.n - 1 : ""}</button><button type="button" class="gl-btn" data-action="who">Who am I? game</button><button type="button" class="gl-btn alt" data-action="next">${s.n < D().pres.length ? s.n + 1 : ""} ›</button></div></div>`;
    }
    function countryHtml(c) {
      if (!c) return `<div class="gl-card"><p class="gl-prompt">The globe is still loading.</p></div>`;
      return `<div class="gl-card"><span class="gl-chip">${esc(c.region)}</span>${c.flag ? `<div class="gl-flag"><img src="${esc(c.flag)}" alt="Flag of ${esc(c.name)}"></div>` : ""}
        <p class="gl-prompt">${esc(c.name)}</p><p class="gl-sub">Capital: <b>${esc(c.capital)}</b></p>
        <div class="gl-row"><button type="button" class="gl-btn" data-action="spin">Spin again</button><button type="button" class="gl-btn alt" data-action="ask" data-k="${esc(c.k)}" data-c="${esc(c.name)}">Ask me one</button><button type="button" class="gl-btn alt" data-action="browse">Pick a country</button></div></div>`;
    }
    function browseHtml(k) {
      const regs = capRegions().filter((R) => R.world || R.k === "us");
      k = k || (regs[0] && regs[0].k);
      return `<div class="gl-card"><div class="gl-row gl-tabs">${regs.map((R) => `<button type="button" class="gl-btn ${R.k === k ? "" : "alt"}" data-action="region" data-k="${esc(R.k)}">${esc(R.where)}</button>`).join("")}</div>
        <div class="gl-chips">${countries(k).map((c) => `<button type="button" class="gl-c" data-action="country" data-k="${esc(k)}" data-c="${esc(c)}">${esc(c)}</button>`).join("")}</div></div>`;
    }
    function signHtml(sg) {
      return `<div class="gl-card"><span class="gl-chip">${esc(sg.title)} · from ${esc(HOME.city)}</span>
        <ul class="gl-dist">${sg.rows.map((r) => `<li><b>${esc(r.city)}</b> <span>${esc(r.place)}</span><i>${fmt(r.km)} km</i></li>`).join("")}</ul>
        <div class="gl-row"><button type="button" class="gl-btn" data-action="ask">Quiz me on this sign</button></div></div>`;
    }
    function introHtml(title, lines, go) {
      return `<div class="gl-card"><p class="gl-prompt">${esc(title)}</p>${lines.map((l) => `<p class="gl-sub">${esc(l)}</p>`).join("")}<div class="gl-row"><button type="button" class="gl-btn" data-action="start">${esc(go || "Start")}</button></div></div>`;
    }

    return { st, statue, whoAmI, todayFlag, raiseFlag, tour, quiz, spin, country, countries, signs, signQ, presQ, capQ, flagQ,
      answer, finish, addTrouble, troubleList, recall, weight, qHtml, mark, endHtml, statueHtml, countryHtml, browseHtml, signHtml, introHtml,
      count: () => D().pres.length, data: D };
  }

  const api = create();
  api.create = create;
  api.distance = distance; api.bearing = bearing; api.seeded = seeded; api.hash = hash; api.SIGNS = SIGNS; api.HOME = HOME; api.esc = esc;
  root.POCO_LIFE_GEO_LEARN = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
