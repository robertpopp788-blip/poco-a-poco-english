/* Poco a Poco - the Geography & History side: US presidents, flags, capitals and maps, the trouble boards, and the side's Home and stats.
   Loaded only on the Geography side (POCO_LOAD, after presidents.js and flags.js). app.js starts it the first time it is needed:
   window.POCO_GEO(core) gets app.js's helpers and returns this side's API. */
window.POCO_GEO = function (K) {
  "use strict";
  const { payCarrots, stopRec, setAct, home, show, band, streak, UI, memo, icon, cloudLine, switchLine, checksStep, FIRST_MAX, esc, today, parrot, todayGo, wallet, mis, island, save, $, normT, lev, checkTyped, SR, deaccent, TTS_OK, INTERVALS, addDays, pick, shuffle, runner, sayBtn, PRAISE, say, optionSet, mcUI, wireMC, typedUI, wireType, startRec, geoRound, endCard, missCard, endFx, gxCount, pinHead, yay, nope, flash, triesLeft, result, faceOf, mmss, inputClear, kick, inputMiss, onEnter, rwTag, rwSide, diffSeg, toast, typeRound, confetti, streakRow, art, fb, cue } = K;

  // Days with a finished presidents or flags round. Older rounds are recovered from the dates saved with them.
  function geoDays() {
    const d = Object.assign({}, (K.S.geo || {}).days), add = (k) => { if (k) d[k] = d[k] || 1; }, ps = K.S.pres || {}, fs = K.S.flags || {};
    Object.values(ps.items || {}).forEach((x) => add(x.last)); Object.values(ps.best || {}).concat(Object.values(fs.bests || {}), Object.values((K.S.caps || {}).bests || {}), Object.values((K.S.capsEu || {}).bests || {}), Object.values((K.S.capsAf || {}).bests || {})).forEach((x) => add(x.at));
    return d;
  }
  /* Geography: every game, group and mode a first finish pays for, with whether it's done. thing = game + ":" + its best-score key.
     Mixes of groups or regions are not on the list: a mix repeats material, so it pays like practice. */
  function geoThings() {
    const out = new Map(), hs = ["", ":hard"], pb = PS().best || {}, fb = FS().bests;
    PB_RANGES.map(([a, b]) => a + "-" + b).concat(["1-" + PRES.length, "type", "rand"]).forEach((k) => hs.forEach((h) => out.set("pres:" + k + h, !!pb[k + h])));
    FLAG_SETS.map((g) => g.key).concat(["af", "as", flagKey(FLAG_SETS)], Object.keys(LOOKS)).filter((g, i, a) => a.indexOf(g) === i)
      .forEach((g) => ["one", "tap", "tap:hard", "type", "type:hard"].forEach((m) => out.set(`flags:${g}:${m}`, !!fb[g + ":" + m])));
    Object.values(CAPREG).forEach((R) => {
      const cb = (K.S[R.store] || {}).bests || {}, z = capSize(R), N = R.list.length;
      capAll(R).map((g) => `${g * z - z + 1}-${Math.min(g * z, N)}`).concat(R.groups > 1 ? [`1-${N}`] : []).forEach((r) => hs.forEach((h) => {
        out.set(`caps${R.k}:${r}${h}`, !!cb[r + h]);
        if (R.map) { const mk = (r === `1-${N}` ? "map" : "map:" + r) + h; out.set(`caps${R.k}:${mk}`, !!cb[mk]); }
      }));
    });
    return out;
  }
  // Geography end screens: thing = game + ":" + best-score key. only = practising just the missed ones.
  const geoReward = (thing, prev, pct, only) => payCarrots(thing, !prev && !only && geoThings().has(thing) ? "first" : "again", pct / 100);
  function geoIslandInfo() {
    const fg = flagGroup(FS().group), lk = lookNow();
    return [{ k: "pres", status: `${PRES.length} presidents` }, { k: "capus", status: "50 states" }, { k: "capeu", status: `${EUCAPS.length} countries` }, { k: "capaf", status: `${AFCAPS.length} countries` },
      { k: "world", status: `${EUCAPS.length + AFCAPS.length} countries` },
      { k: "flags", status: `${fg.name}, ${fg.list.length} flags` }, { k: "looks", status: lk ? `${lk.name}, ${lk.list.length} flags` : "" }];
  }
  // One Geography game's card on its own page, opened from its building on Geography Island.
  // geoGame("world"): the World Capitals page (every region with world: true, so Europe and Africa).
  function geoGame(k) {
    stopRec();
    const card = { pres: presCard, capus: () => capCard(CAPREG.us), capeu: () => capCard(CAPREG.eu), capaf: () => capCard(CAPREG.af), world: worldCaps, flags: flagCard, looks: lookCard }[k];
    const g = GEO_GAMES.find((x) => x[0] === k);
    setAct(Object.assign(geoActs(), { isl: () => home() }));
    show(`${band(g ? g[1] : k === "world" ? "World Capitals" : "Geography", "")}${card ? card() : ""}`, "game");
  }
  /* ---------- geography & history home: presidents and flags ---------- */
  // Geography games, and how many of each one's first finishes are done: { pres: [done, all], capus, capeu, flags, looks }
  function geoCounts() {
    const n = { pres: [0, 0], capus: [0, 0], capeu: [0, 0], capaf: [0, 0], flags: [0, 0], looks: [0, 0] };
    geoThings().forEach((done, k) => {
      const [g, x] = k.split(":"), key = g === "pres" ? "pres" : g.startsWith("caps") ? "cap" + g.slice(4) : LOOKS[x] ? "looks" : "flags";
      if (!n[key]) return;
      n[key][1]++; if (done) n[key][0]++;
    });
    return n;
  }
  const GEO_GAMES = [["pres", "US Presidents", "landmark", "Presidents"], ["capus", "US Capitals", "pin", "US states"], ["capeu", "Europe Capitals", "pin", "Europe"], ["capaf", "Africa Capitals", "pin", "Africa"], ["flags", "Flags", "flag", "Flags"], ["looks", "Look-alike flags", "twins", "Look-alikes"]];
  /* ---------- geography & history home: Today (the next game) and Learn (every game) ---------- */
  function geoHome() {
    const days = geoDays(), n = streak(days), G = geoCounts(), sum = (ks) => ks.reduce((a, k) => [a[0] + G[k][0], a[1] + G[k][1]], [0, 0]);
    const pct = (x) => (x[1] ? x[0] / x[1] : 0), line = (x) => `${x[0]} of ${x[1]} finished`;
    setAct(geoActs());
    if (UI.tab() === "learn") {
      const p = memo("plan"), nFit = p && p.fit ? p.fit.length : 0, caps = sum(["capus", "capeu", "capaf"]);
      show(`${band("Learn", "Every game, in one place")}<div class="lr-list">
        ${UI.section("pres", { ic: icon("landmark"), title: "US Presidents", status: line(G.pres), pct: pct(G.pres) }, presCard())}
        ${UI.section("caps", { ic: icon("pin"), title: "Capitals", status: `US states, Europe and Africa · ${line(caps)}`, pct: pct(caps), shut: true }, capCards())}
        ${UI.section("flags", { ic: icon("flag"), title: "Flags", status: line(G.flags), pct: pct(G.flags), shut: true }, flagCard())}
        ${UI.section("looks", { ic: icon("twins"), title: "Look-alike flags", status: line(G.looks), pct: pct(G.looks), shut: true }, lookCard())}
        ${UI.section("checks", { ic: icon("bolt"), title: "Quick checks", status: nFit ? `${nFit} due now` : "Nothing due right now", badge: nFit || "" }, memo("todayCard") || `<p class="small muted">Finish a game to start your quick checks.</p>`)}
      </div><div class="lr-foot">${cloudLine()}${switchLine()}</div>`, "learn");
      return UI.restore();
    }
    // Today: quick checks first, then the first game with new finishes left, else beat a best score.
    const g = GEO_GAMES.find(([k]) => G[k][0] < G[k][1]), all = sum(GEO_GAMES.map((x) => x[0]));
    const step = checksStep() || (g ? { a: `data-act="ggame" data-k="${g[0]}"`, ic: g[2], t: g[1], s: `${G[g[0]][1] - G[g[0]][0]} games still to finish · +${FIRST_MAX} carrots each` }
      : { a: `data-act="ggame" data-k="pres"`, ic: "landmark", t: "Beat a best score", s: "Every game is finished. Play any again." });
    show(`
      <div class="homehead"><div class="papel"></div><div class="hi"><div><h1>Hi${K.S.settings.name ? ", " + esc(K.S.settings.name) : ""}!</h1>
        <p>${days[today()] ? "You've played today. Beat a best score?" : "Pick a board to play."}</p></div>
        <div class="streak" title="Days in a row">${icon("fire")} ${n}</div></div>${parrot(118, days[today()] ? "happy" : "")}</div>
      ${todayGo(step, pct(all), `${Math.round(pct(all) * 100)}%`)}
      <div class="tiles today-steps">${GEO_GAMES.filter((x) => ["pres", "capus", "flags", "looks"].includes(x[0])).map(([k, , ic, nm]) => `<button class="tile" data-act="ggame" data-k="${k}"><span class="ts-ic">${icon(G[k][1] && G[k][0] === G[k][1] ? "check" : ic, 20)}</span><span class="nm">${nm}</span></button>`).join("")}</div>
      ${wallet()}${mis("card") /* MISSION HOOK */}`, "home");
  }
  function geoActs() {
    return {
      island: () => island(), shop: () => window.POCO_SHOP.page(),
      ggame: (b) => geoGame(b.dataset.k),
      pres: () => presStart(),
      pball: () => presBoard(1, PRES.length, !!PS().hard),
      pbr: (b) => presBoard(+b.dataset.a, +b.dataset.b, !!PS().hard),
      fplay: (b) => { const k = flagGroup(FS().group).key, m = b.dataset.m; if (m === "one") flagStart(k); else flagBoard(k, m === "type"); },
      fgroup: (b) => flagToggle(b.dataset.k),
      fmode: (b) => { FS().hard = b.dataset.h === "1"; save(); flagRedraw(); lookRedraw(); },
      flook: (b) => { FS().look = b.dataset.k; save(); lookRedraw(); },
      lplay: (b) => { const k = lookNow().key, m = b.dataset.m; if (m === "one") flagStart(k); else if (m === "see") lookSee(lookNow()); else flagBoard(k, m === "type"); },
      cplay: (b) => capPlay(CAPREG[b.dataset.r]),
      cgroup: (b) => { const R = CAPREG[b.dataset.r], cs = CS(R), g = +b.dataset.g, gs = capSel(R).gs; cs.groups = gs.includes(g) ? (gs.length > 1 ? gs.filter((x) => x !== g) : gs) : gs.concat(g); if (cs.groups.length === R.groups) delete cs.groups; save(); capRedraw(R); },
      cmode: (b) => { const R = CAPREG[b.dataset.r]; CS(R).hard = b.dataset.h === "1"; save(); capRedraw(R); },
      csee: (b) => capSee(CAPREG[b.dataset.r]),
      ctrouble: (b) => trPage("caps:" + b.dataset.r),
      cmap: (b) => openMap(CAPREG[b.dataset.r], b),
      ptall: () => presTypeAll(!!PS().hard),
      ptrand: () => presTypeAll(!!PS().hard, true),
      pbmode: (b) => { PS().hard = b.dataset.h === "1"; save(); const c = $("#presCard"); if (c) c.outerHTML = presCard(); }
    };
  }

  /* ---------- US PRESIDENTS: a separate little spaced-repetition deck ---------- */
  /* The presidents and flags are built by geoData() the first time their data (presidents.js, flags.js) is there.
     Until then the lists are empty (the English and Spanish sides may never load them). */
  let PRES = [], PB_RANGES = [], presAns = () => [], presNames = { flat: (t) => normT(t).replace(/ /g, ""), exact: {}, keys: [] };
  let FLAG_SETS = [], FLAG_LOOK = {}, FLAGS = [], LOOKS = {}, flagNames = { exact: {}, keys: [] };
  function geoData() {
    if (!PRES.length && window.PRESIDENTS) {
      PRES = window.PRESIDENTS.map((r, i) => ({ id: "pr" + (i + 1), n: i + 1, name: r[0], yrs: r[1], party: r[2], clue: r[3], alt: (r[4] || "").split("|").filter(Boolean) }));
      PB_RANGES = [[1, 12], [13, 24], [25, 36], [37, PRES.length]];
      presAns = presAnswers(); presNames = presDict();
    }
    if (!FLAGS.length && window.FLAG_SETS) {
      FLAG_SETS = Object.keys(window.FLAG_SETS).map((k) => ({ key: k, name: window.FLAG_SETS[k].name, list: window.FLAG_SETS[k].list.map(flagRow) }));
      FLAG_LOOK = window.FLAG_LOOK || {}; FLAGS = [].concat(...FLAG_SETS.map((g) => g.list), (FLAG_LOOK.extra || []).map(flagRow));
      LOOKS = lookSets();
      const exact = {}; (window.FLAG_WHICH || []).forEach((x) => { exact[presNames.flat(x)] = "?" + x; }); FLAGS.forEach((f) => f.ans.forEach((a) => { exact[presNames.flat(a)] = f.name; }));
      flagNames = { exact, keys: Object.keys(exact) };
    }
  }
  const PRES_NEW = 3, PRES_CAP = 8;
  const ordinal = (n) => n + (["th", "st", "nd", "rd"][(n % 100 >= 11 && n % 100 <= 13) ? 0 : n % 10 < 4 ? n % 10 : 0]);
  function presAnswers() {
    const cnt = (f) => { const m = {}; Array.from(new Set(PRES.map((p) => p.name))).forEach((nm) => { const k = f(nm); m[k] = (m[k] || 0) + 1; }); return m; };
    const parts = (nm) => nm.replace(/\./g, "").split(/\s+/);
    const lastC = cnt((nm) => parts(nm).slice(-1)[0].toLowerCase()), fl = cnt((nm) => (parts(nm)[0] + " " + parts(nm).slice(-1)[0]).toLowerCase());
    return (p) => {
      const ps = parts(p.name), last = ps[ps.length - 1], fk = (ps[0] + " " + last).toLowerCase();
      const a = [p.name];
      if (fl[fk] === 1) a.push(ps[0] + " " + last);
      if (lastC[last.toLowerCase()] === 1) a.push(last);
      return a.concat(p.alt);
    };
  }
  /* Saying a president out loud. Speech arrives as loose text ("um george hw bush"), so names are looked for inside it.
     The longest name wins ("george h w bush" is never read as "w bush"), and a shared last name alone counts as nobody. */
  function presDict() {
    const flat = presNames.flat, exact = {}, uniq = Array.from(new Set(PRES.map((p) => p.name)));
    const add = (t, nm) => { const k = flat(t); exact[k] = exact[k] && exact[k] !== nm ? "?" : nm; };
    uniq.forEach((nm) => presAns(PRES.find((p) => p.name === nm)).forEach((t) => add(t, nm)));
    add("hw bush", "George H. W. Bush"); add("george w", "George W. Bush");
    uniq.forEach((nm) => { // "Adams", "Johnson", "George Bush"...: could be two people
      const ps = nm.replace(/\./g, "").split(" "), last = ps[ps.length - 1];
      if (uniq.some((x) => x !== nm && x.split(" ").pop() === last)) { const k = flat(last); if (!exact[k]) exact[k] = "?" + last; }
      if (uniq.some((x) => x !== nm && x.split(" ").pop() === last && x.split(" ")[0] === ps[0])) { const k = flat(ps[0] + last); if (!exact[k]) exact[k] = "?" + ps[0] + " " + last; }
    });
    return { flat, exact, keys: Object.keys(exact) };
  }
  // What speech recognition tends to write instead. Only used for the president being asked, never against you.
  const PRES_EAR = { Polk: "poke|pulk|pork|folk", Pierce: "peers|pears|pearce|piers", Taft: "taffed|daft|tapped|tough", Hayes: "hays|haze|hey's", Tyler: "tiler", Monroe: "munro|monro", Grant: "grand|granted",
    Reagan: "regan|raegan|region", Biden: "bidden|byden", McKinley: "mckinney|mackinley|mc kinley", Fillmore: "fill more|filmore|phil more", Truman: "true man", Coolidge: "cooledge|college", Buchanan: "buchannon|buchannan|bucanan",
    Nixon: "nickson|nixen", Obama: "a bama", Hoover: "hoofer", Harding: "hard in|hardin", Madison: "medicine|matteson", Garfield: "gar field", Cleveland: "cleaveland", "Van Buren": "van buran|van beuren|van burren|van bjorn|band buren",
    Eisenhower: "eisen hower|isenhower|eyes in hour", Arthur: "author", Lincoln: "lincon|link in|linkin", Carter: "cater", Ford: "fort|forward", Trump: "trumped|tromp", Wilson: "willson", Clinton: "clint in" };
  function presMentions(words, dict) {
    const { exact, keys } = dict || presNames, out = [];
    for (let i = 0; i < words.length; i++) {
      let hit = null;
      for (let n = Math.min(6, words.length - i); n && !hit; n--) { const w = words.slice(i, i + n).join(""); if (Object.prototype.hasOwnProperty.call(exact, w)) hit = { who: exact[w], end: i + n, sure: true }; }
      for (let n = Math.min(5, words.length - i); n && !hit; n--) { // close enough, but only if it is closest to one single president
        const w = words.slice(i, i + n).join(""); if (w.length < 6) continue;
        let best = 9; const who = new Set();
        keys.forEach((k) => { if (k.length < 6 || Math.abs(k.length - w.length) > 2) return; const d = lev(w, k); if (d > (k.length >= 9 ? 2 : 1) || d > best) return; if (d < best) { best = d; who.clear(); } who.add(exact[k]); });
        if (who.size === 1) hit = { who: Array.from(who)[0], end: i + n, sure: false };
      }
      if (hit) { out.push(hit); i = hit.end - 1; }
    }
    return out;
  }
  // Was p said? Returns { end } = how many words are used up, or { wrong } = another president, or { which } = a shared last name.
  function presHeard(text, p) {
    const words = normT(text).split(" ").filter(Boolean), m = presMentions(words), hit = m.find((x) => x.who === p.name);
    if (hit) return { end: hit.end };
    const ear = (PRES_EAR[surname(p.name)] || "").split("|").filter(Boolean).map(presNames.flat);
    if (ear.length) for (let i = 0; i < words.length; i++) for (let n = 1; n <= 3 && i + n <= words.length; n++) if (ear.includes(words.slice(i, i + n).join(""))) return { end: i + n };
    const other = m.filter((x) => x.sure && x.who[0] !== "?").map((x) => x.who), amb = m.find((x) => x.who.length > 1 && x.who[0] === "?");
    return { end: 0, wrong: other, which: amb ? amb.who.slice(1) : "" };
  }
  // A typo is fine, but never when what was typed is exactly somebody else ("George W Bush" for George H. W. Bush).
  const presTyped = (v, p) => { const r = checkTyped(v, presAns(p), false), who = presNames.exact[presNames.flat(v)]; return r === "close" && who && who !== p.name ? "no" : r; };
  const MIC_NO = "The microphone isn't available here. Allow it in your phone's settings, or tap the box and use the microphone on your keyboard.";
  /* Hands-free listening: stays on from one president to the next. h = { alive, target, hit, miss, which, reveal, heard, state } */
  function presListen(h) {
    const match = h.match || presHeard;
    let on = false, quick = 0, timer = 0, hitAt = 0;
    const off = (why) => { on = false; clearTimeout(timer); stopRec(); h.state(false, why); };
    const begin = () => {
      if (!on || !h.alive()) return;
      stopRec();
      const r = new SR(), used = {}, t0 = Date.now(); let err = "", tail = [], got = false;
      r.lang = "en-US"; r.interimResults = true; r.continuous = true; r.maxAlternatives = 5;
      r.onresult = (e) => {
        if (!on || K.REC !== r) return;
        if (!h.alive()) return off();
        got = true;
        for (let k = e.resultIndex; k < e.results.length; k++) {
          const res = e.results[k], alts = Array.from({ length: res.length }, (_, j) => normT(deaccent(res[j].transcript)).split(" ").filter(Boolean));
          const left = (a) => tail.concat(a.slice(used[k] || 0));
          for (let guard = 0; guard < 50 && h.target(); guard++) { // several names in one breath are fine
            let end = 0; for (const a of alts) { end = match(left(a).join(" "), h.target()).end; if (end) break; }
            if (!end) break;
            used[k] = (used[k] || 0) + Math.max(0, end - tail.length); tail = [];
            hitAt = Date.now(); h.hit();
          }
          if (!h.target() || !alts.length) return;
          const rest = left(alts[0]);
          if (!res.isFinal) { if (rest.length && Date.now() - hitAt > 1200) h.heard(rest.join(" ")); continue; } // leave "Right!" up while the end of the name is still arriving
          if (!rest.length) continue;
          tail = [];
          if (/\b(show me|i dont know|i do not know)\b/.test(rest.join(" "))) { h.reveal(); continue; }
          const v = match(rest.join(" "), h.target()), wrong = v.wrong.find((nm) => !h.placed(nm));
          if (wrong) h.miss(wrong); else if (v.which) h.which(v.which); else { tail = rest.slice(-2); if (!v.wrong.length) h.heard(rest.join(" "), true); } // tail: "John" ... "Adams" said slowly
        }
      };
      r.onerror = (e) => { err = e.error || "error"; };
      r.onend = () => { // phones stop listening after a pause: start again
        if (K.REC === r) K.REC = null; else if (K.REC) return;
        if (!on) return;
        if (!h.alive()) { on = false; return; }
        if (document.hidden) return off();
        if (/not-allowed|service-not-allowed|audio-capture|language-not-supported/.test(err)) return off(MIC_NO);
        quick = !got && Date.now() - t0 < 1500 ? quick + 1 : 0; // ended at once without hearing anything
        if (quick >= 5) return off(err === "network" ? "Voice needs internet. Check the connection and tap the mic again." : MIC_NO);
        timer = setTimeout(begin, 200 + quick * 300);
      };
      try { r.start(); K.REC = r; } catch (e) { off(MIC_NO); }
    };
    const start = () => { if (on) return; on = true; quick = 0; if (TTS_OK) speechSynthesis.cancel(); h.state(true); begin(); };
    return { off, start, on: () => on, toggle: (st) => { st.voice = !on; save(); if (st.voice) start(); else off(); } }; // st: where the game remembers the mic is on
  }
  const PS = () => (K.S.pres = K.S.pres || { items: {} });
  function presRecord(p, ok, practice) {
    const st = PS().items; let s = st[p.id];
    if (!s) s = st[p.id] = { box: 0, due: today(), seen: 0, right: 0, wrong: 0 };
    s.seen++; s.last = today();
    if (ok) { s.right++; if (!practice) { s.box = Math.min(INTERVALS.length - 1, s.box + 1); s.due = addDays(today(), INTERVALS[s.box]); } }
    else { s.wrong++; s.box = Math.max(0, s.box - 2); s.due = addDays(today(), 1); }
    save();
  }
  const presDue = () => { const t = today(), st = PS().items; return PRES.filter((p) => st[p.id] && st[p.id].due <= t).sort((a, b) => (st[a.id].due < st[b.id].due ? -1 : 1)); };
  const presFresh = () => PRES.filter((p) => !PS().items[p.id]);
  // Learning phase: everything goes in order (1st, 2nd, 3rd...). Once all 47 are started and each has been
  // answered correctly a couple of times, rounds get shuffled and the question types mix.
  const presOrdered = () => { const it = PS().items; return !PRES.every((p) => it[p.id] && it[p.id].box >= 2); };
  function presMode(p, q) {
    const s = PS().items[p.id];
    if (!s && !q.retry) return "typeNameNum"; // brand new: ask first, show the answer after
    if (q.retry || s.box <= 3 || presOrdered()) return "typeNameNum"; // always recall, never multiple choice, while learning
    return pick(["typeNum", "typeNameNum", "mcYears"]);
  }
  function presStart() {
    stopRec();
    const due = presDue(), st = PS().items;
    const ordered = presOrdered(), arrange = (a) => (ordered ? a.slice().sort((x, y) => x.n - y.n) : shuffle(a));
    let queue = arrange(due.slice(0, PRES_CAP)).map((p) => ({ p }));
    if (!queue.length) { // nothing due: pull forward the ones coming up soonest
      const soon = PRES.filter((p) => st[p.id]).sort((a, b) => (st[a.id].due < st[b.id].due ? -1 : 1)).slice(0, PRES_CAP);
      queue = arrange(soon).map((p) => ({ p, practice: true }));
    }
    const fresh = due.length > PRES_CAP + 2 ? [] : presFresh().slice(0, PRES_NEW);
    queue = queue.concat(fresh.map((p) => ({ p, isNew: true })));
    if (!queue.length) { home(); return; }
    K.RUN = runner();
    presRun({ queue, total: new Set(queue.map((q) => q.p.id)).size, done: 0, correct: 0, missed: [] });
  }
  function presShell(r, inner) {
    const pct = Math.round((r.done / r.total) * 100);
    return `<div class="gx-play" style="--c:var(--pres)"><div class="topbar"><button class="x" data-act="quit" aria-label="Close">✕</button>
      <div class="bar"><i style="width:${pct}%"></i></div>${K.RUN ? K.RUN.html() : ""}<span class="chip">Presidents</span></div>${inner}<div id="fb"></div></div>`;
  }
  function presRun(r) {
    if (!r.queue.length) return presFinish(r);
    const q = r.queue.shift(), p = q.p;
    const quit = () => { if (confirm("Leave this round? Your answers so far are saved.")) home(); };
    const mode = presMode(p, q);
    const detail = `<img class="pres-thumb" src="${presPic(p)}" alt=""><b>${ordinal(p.n)}: ${esc(p.name)}</b> (${esc(p.yrs)}, ${esc(p.party)}) ${sayBtn(p.name)}`;
    let fin = false;
    const finish = (ok, note) => {
      if (fin) return; fin = true;
      stopRec(); ["#sayName", "#sayMsg"].forEach((x) => { const el = $(x); if (el) el.hidden = true; });
      if (!q.retry) { r.done++; if (ok) r.correct++; else r.missed.push(p); presRecord(p, ok, !!q.practice); }
      if (!q.retry) memo("seen", "pres", p.id, { ok, easy: /^mc/.test(mode) }); // MEMORY HOOK
      if (!ok && !q.retry) r.queue.splice(Math.min(3, r.queue.length), 0, { p, retry: true });
      setAct(Object.assign({}, K.ACT, { cont: () => { if (Date.now() - K.fbAt > 250) presRun(r); } }));
      fb(ok, ok ? (note || pick(PRAISE)) : "Not quite:", detail);
      if (ok) say(p.name);
    };
    setAct({ quit, idk: () => { const i = $("#ans"); if (i) { i.readOnly = true; i.blur(); } const c = $("#check"); if (c) c.hidden = true; finish(false); } });
    if (mode === "mcYears") {
      const others = shuffle(PRES.filter((x) => x.yrs !== p.yrs)).slice(0, 3).map((x) => x.yrs);
      const { o, idx } = optionSet(p.yrs, others);
      show(presShell(r, `<div class="ex-label">When was he in office?</div><div class="prompt">${esc(p.name)}</div>${mcUI(o)}`), "block");
      wireMC(idx, (ok) => finish(ok));
    } else if (mode === "typeNum") {
      show(presShell(r, `<div class="ex-label">What number president?</div><div class="prompt">${esc(p.name)}</div><p class="small muted">Type just the number, like 16</p>${typedUI("Number…")}`), "block");
      wireType((v) => { const m = v.match(/\d+/); return !m ? "empty" : +m[0] === p.n ? "ok" : "no"; }, (ok) => finish(ok));
    } else { // typeNameNum: the number is given, type the name
      show(presShell(r, `<div class="ex-label">Type the name</div><div class="prompt">Who was the ${ordinal(p.n)} president?</div><p class="small muted">${q.isNew ? "Take a guess! If you don't know, tap “I don't know” and I'll show you. " : ""}Last name is fine${PRES.some((x) => x !== p && x.name.split(" ").pop() === p.name.split(" ").pop() && x.name !== p.name) ? " (use the first name too for this one)" : ""}.</p>${typedUI("Name…")}${SR ? `<button class="btn alt" style="margin-top:10px" id="sayName" data-act="sayname">Say it</button><p class="center small muted" id="sayMsg" style="margin:6px 0 0"></p>` : ""}<p class="center"><button class="link small" data-act="idk">I don't know</button></p>`), "block");
      K.ACT.sayname = () => {
        const b = $("#sayName"), m = $("#sayMsg"), inp = $("#ans");
        if (K.REC) { stopRec(true); return; }
        if (TTS_OK) speechSynthesis.cancel();
        inp.blur(); b.textContent = "Listening…"; m.textContent = "";
        startRec(false, (t) => { if (inp.isConnected && !inp.readOnly) inp.value = t; }, (t, err) => {
          if (!b.isConnected || inp.readOnly) return;
          b.textContent = "Say it";
          if (/not-allowed|audio-capture/.test(err)) { m.textContent = MIC_NO; return; }
          if (!t) { m.textContent = "I didn't hear anything. Try again."; return; }
          const v = presHeard(t, p);
          if (v.end) { inp.value = p.name; K.ACT.check(); }
          else { inp.value = t; m.textContent = v.which ? `Which ${v.which}? Say his first name too.` : "Is that what you said? Tap Check, or say it again."; }
        });
      };
      wireType((v) => presTyped(v, p), (ok, res) => finish(ok, res === "close" ? "Almost! Check the spelling." : null));
    }
  }
  function presFinish(r) {
    geoRound();
    const acc = r.total ? r.correct / r.total : 1, left = presFresh().length, known = Object.keys(PS().items).length, reward = payCarrots("pres:practice", "again", acc);
    save();
    const face = acc >= 0.85 ? "star" : acc >= 0.6 ? "good" : "try";
    setAct({ again: presStart, home: () => home() });
    const run = K.RUN && K.RUN.best >= 3 ? ` · ${K.RUN.best} in a row` : ""; K.RUN = null;
    show(endCard({ face, score: `${r.correct}/${r.total}`, title: "Presidents · typing", line: `${known} of ${PRES.length} presidents started${left ? "" : " — all of them!"}${run}`, reward,
      missed: r.missed.length ? missCard("To remember", `<ul class="list">${r.missed.map((p) => `<li class="hart"><img class="pres-thumb" src="${presPic(p)}" alt=""><span>${ordinal(p.n)}: <b>${esc(p.name)}</b> (${esc(p.yrs)})</span></li>`).join("")}</ul>`) : "",
      again: ["again", "Another round"] }), "summary");
    endFx(Math.round(acc * 100), false);
  }
  /* Board: every slot 1..47 is on screen; a name appears and you tap its number (like a map quiz). */
  const surname = (nm) => (/ Van /.test(nm) ? nm.slice(nm.indexOf("Van ")) : nm.split(" ").slice(-1)[0]);
  const presPic = (p) => "pics/" + p.name.toLowerCase().normalize("NFD").replace(/[^a-z ]/g, "").trim().replace(/ +/g, "-") + ".jpg";
  // Download the portraits when a board opens, so a face is ready the moment it's needed.
  const presPics = {};
  const preloadPics = (list) => list.forEach((p) => { const u = presPic(p); if (!presPics[u]) { const im = presPics[u] = new Image(); im.onerror = () => { delete presPics[u]; }; im.src = u; } });
  function presPopup(p) {
    const el = document.createElement("div"); el.className = "pb-pop";
    el.innerHTML = `<div class="card"><img src="${presPic(p)}" alt="${esc(p.name)}"><div class="chip" style="margin-top:10px">${ordinal(p.n)} president</div>
      <h2 style="margin:6px 0 2px">${esc(p.name)}</h2><div class="muted"><b>${esc(p.yrs)}</b> · ${esc(p.party)}</div><p class="small muted" style="margin:10px 0 0">Tap anywhere to close</p></div>`;
    el.addEventListener("click", () => el.remove());
    document.body.appendChild(el);
    say(p.name);
  }
  function presBoard(a, b, hard) {
    stopRec();
    a = a || 1; b = b || PRES.length;
    // Easy: placed presidents stay on the board. Hard: they flash green, then the box goes blank again.
    const pool = PRES.filter((p) => p.n >= a && p.n <= b), key = a + "-" + b + (hard ? ":hard" : "");
    const order = shuffle(pool.slice()), filled = {}, missed = [];
    preloadPics(order);
    let i = 0, tries = 0, firstTry = 0, wrongTaps = 0, lock = false, last = null;
    const triesBy = {}, run = runner(); // wrong taps are remembered if you skip a president and he comes back later
    const t0 = Date.now();
    const quit = () => { if (confirm("Leave the board? Your progress on it won't be saved.")) home(); };
    const cur = () => order[i];
    const askText = () => {
      const p = cur(), twice = pool.filter((x) => x.name === p.name).length > 1;
      const again = twice && pool.some((x) => x.name === p.name && filled[x.n]);
      return `${esc(p.name)}${twice ? `<div class="small muted">${again ? "(his other term)" : "(he served twice: either term)"}</div>` : ""}`;
    };
    const head = () => `<div class="row spread small"><span class="ex-label" style="margin:0">Where is</span><span class="gx-meta">${run.html()}<span class="muted gx-count" style="white-space:nowrap">${gxCount(i, pool.length, firstTry)}</span></span></div>
      <div class="pb-whorow"><div class="who" id="pbWho">${askText()}</div>${pool.length - i > 1 ? `<button class="pb-skip" data-act="skip" aria-label="Skip">Skip ➜</button>` : ""}</div>
      <div class="small muted" id="pbMsg">&nbsp;</div>`;
    // The header (close, progress, the name to find, skip) is pinned to the top of the screen while the board scrolls under it.
    show(`<div style="--c:var(--pres)"><div class="pb-head" id="pbHead"><div class="pb-headin"><div class="topbar"><button class="x" data-act="quit" aria-label="Close">✕</button>
      <div class="bar"><i id="pbBar" style="width:0%"></i></div><span class="chip">${hard ? "Hard" : "Presidents"} ${a}–${b}</span></div>
      <div class="pb-ask" id="pbAsk">${head()}</div></div></div><div id="pbSpace"></div>
      <div class="pb-grid">${pool.map((p) => `<button class="pb-cell" data-act="cell" data-n="${p.n}"><b>${p.n}</b><small></small></button>`).join("")}</div></div>`, "block");
    const cell = (n) => document.querySelector(`.pb-cell[data-n="${n}"]`);
    pinHead(true);
    const msg = (t) => { const m = $("#pbMsg"); if (m) m.innerHTML = t; };
    const refresh = () => { $("#pbAsk").innerHTML = head(); $("#pbBar").style.width = Math.round((i / pool.length) * 100) + "%"; };
    const showHint = () => {
      if (tries < 3) return;
      const p = cur(), right = pool.find((x) => x.name === p.name && !filled[x.n]);
      cell(right.n).classList.add("hint");
      msg(`It's <b>${right.n}</b>, tap it to place him`);
      cell(right.n).scrollIntoView({ block: "center", behavior: "smooth" });
    };
    const skip = () => { // send this one to the back of the line; he comes back later
      if (lock || pool.length - i < 2) return;
      triesBy[cur().id] = tries;
      document.querySelectorAll(".pb-cell.hint").forEach((c) => c.classList.remove("hint"));
      order.push(order.splice(i, 1)[0]);
      tries = triesBy[cur().id] || 0;
      refresh(); showHint();
    };
    const tap = (btn) => {
      if (lock) return;
      if (i >= pool.length) return;
      const n = +btn.dataset.n, p = cur(), hit = PRES[n - 1];
      if (filled[n] && !hard) { presPopup(hit); return; }
      if (filled[n] && hit.name === p.name) { msg(`He's already at ${n} — find his other term`); return; }
      if (!filled[n] && hit.name === p.name) {
        filled[n] = true;
        const clean = tries === 0;
        if (clean) firstTry++; else missed.push(hit);
        const st = PS().items[hit.id];
        presRecord(hit, clean, !(st && st.due <= today()) && clean);
        memo("seen", "pres", hit.id, { ok: clean, easy: true }); // MEMORY HOOK
        document.querySelectorAll(".pb-cell.hint").forEach((c) => c.classList.remove("hint"));
        btn.classList.add(clean ? "ok" : "help");
        btn.classList.add("face"); // the number is replaced by his face, name and term
        yay(btn, clean ? run.hit() : 1);
        btn.innerHTML = `<img src="${presPic(hit)}" alt=""><span class="cap"><small>${esc(hit.name)}</small><small class="yrs">${esc(hit.yrs)}</small></span>`;
        last = hit;
        i++; tries = i < pool.length ? triesBy[cur().id] || 0 : 0;
        if (hard) { // quick flash, then back to a blank box
          setTimeout(() => { btn.classList.remove("ok", "help", "face"); btn.innerHTML = `<b>${n}</b><small></small>`; }, 900);
        }
        if (i >= pool.length) { if (!hard) return done(); lock = true; return setTimeout(done, 900); }
        refresh(); showHint();
        if (hard) msg("Right!");
        return;
      }
      tries++; wrongTaps++; nope(btn); run.miss();
      flash(btn);
      triesBy[p.id] = tries;
      if (tries >= 3) showHint();
      else msg(`Not ${n}. ${triesLeft(3 - tries)} before I show you`);
    };
    const done = () => {
      lock = true;
      const ps = PS(), { secs, pct, prev, better } = result(ps.best = ps.best || {}, key, firstTry, pool.length, t0);
      memo("done", "pres", key, { pct, secs, prev, better }); // MEMORY HOOK
      geoRound(); const reward = geoReward("pres:" + key, prev, pct, false);
      const face = faceOf(pct);
      const ri = PB_RANGES.findIndex(([x, y]) => x === a && y === b), nr = ri >= 0 ? PB_RANGES[ri + 1] : null;
      setAct({ again: () => presBoard(a, b, hard), nextr: () => presBoard(nr[0], nr[1], hard), home: () => home() });
      show(endCard({ face, score: `${pct}%`, title: `${hard ? "Hard · " : ""}Presidents ${a}–${b}`, prev, better, reward,
        line: `${firstTry} of ${pool.length} on the first try · ${mmss(secs)}${run.best >= 3 ? ` · ${run.best} in a row` : ""}`,
        missed: missed.length ? missCard("To remember", `<ul class="list">${missed.sort((x, y) => x.n - y.n).map((p) => `<li class="hart"><img class="pres-thumb" src="${presPic(p)}" alt=""><span>${p.n}: <b>${esc(p.name)}</b> (${esc(p.yrs)})</span></li>`).join("")}</ul>`) : "",
        again: ["again", "Again"], next: nr ? ["nextr", `Next: ${nr[0]}–${nr[1]} →`] : null }), "summary");
      endFx(pct, better && prev);
    };
    setAct({ quit, cell: tap, skip });
  }
  /* Type them all: the board is blank, you type the presidents in order (1st, 2nd, 3rd...). A right name fills its box with his face. */
  function presTypeAll(hard, random) { // hard: a right name flashes his face, then the box goes blank again. random: numbers come in random order
    stopRec();
    const pool = random ? shuffle(PRES.slice()) : PRES.slice(), cellsHtml = PRES.map((p) => `<div class="pb-cell" data-n="${p.n}"><b>${p.n}</b><small></small></div>`).join("");
    let i = 0, tries = 0, clean = 0, lock = false, scrollT = 0;
    const run = runner();
    preloadPics(pool);
    const missed = [], t0 = Date.now();
    const quit = () => { if (confirm("Leave? Your progress on this list won't be saved.")) home(); };
    show(`<div style="--c:var(--pres)"><div class="pb-head" id="pbHead"><div class="pb-headin"><div class="topbar"><button class="x" data-act="quit" aria-label="Close">✕</button>
      <div class="bar"><i id="pbBar" style="width:0%"></i></div><span class="chip">${hard ? "Hard" : random ? "Random" : "In order"}</span></div>
      <div class="row spread small"><span class="ex-label" style="margin:0" id="ptLabel"></span><span class="gx-meta">${run.html()}<span class="muted gx-count" style="white-space:nowrap" id="ptCount"></span></span></div>
      <div class="pb-whorow"><input class="input" id="ptIn" enterkeyhint="go" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" placeholder="Type his name…" style="flex:1;min-width:0">${SR ? `<button class="pb-mic" id="ptMic" data-act="voice" aria-label="Say the name" aria-pressed="false">${icon("speaking", 28)}</button>` : ""}<button class="pb-skip" data-act="reveal">Show me</button></div>
      <div class="small muted" id="pbMsg">Last name is fine. Type it and press Enter${SR ? ", or tap the mic and say it" : ""}.</div></div></div><div id="pbSpace"></div>
      <div class="pb-grid">${cellsHtml}</div></div>`, "block");
    const inp = $("#ptIn"), cell = (n) => document.querySelector(`.pb-cell[data-n="${n}"]`);
    const msg = (t) => { $("#pbMsg").innerHTML = t; };
    pinHead(true);
    const twiceNote = (p) => (PRES.some((x) => x !== p && x.name === p.name) ? " (a name can come twice)" : "");
    const ask = () => {
      const p = pool[i]; inputClear(inp);
      $("#ptLabel").textContent = `Who was ${ordinal(p.n)}?`;
      $("#ptCount").innerHTML = gxCount(i, pool.length, clean);
      $("#pbBar").style.width = Math.round((i / pool.length) * 100) + "%";
      document.querySelectorAll(".pb-cell.hint").forEach((c) => c.classList.remove("hint"));
      const c = cell(p.n); c.classList.add("hint");
      clearTimeout(scrollT); // random: stay on the face you just placed for a moment, then go to the next number
      if (random) scrollT = setTimeout(() => c.scrollIntoView({ block: "center", behavior: "smooth" }), i ? 1000 : 0);
      else if (i > 0) c.scrollIntoView({ block: "nearest", behavior: "smooth" });
    };
    const place = (p, ok) => {
      const c = cell(p.n);
      c.classList.remove("hint"); c.classList.add("face", ok ? "ok" : "help");
      c.innerHTML = `<img src="${presPic(p)}" alt=""><span class="cap"><small>${esc(p.name)}</small><small class="yrs">${esc(p.yrs)}</small></span>`;
      if (ok) clean++; else missed.push(p);
      yay(c, ok ? run.hit() : 1); kick(inp, "gx-okin");
      if (hard) setTimeout(() => { c.classList.remove("face", "ok", "help"); c.innerHTML = `<b>${p.n}</b><small></small>`; }, 900);
      const st = PS().items[p.id];
      presRecord(p, ok, !(st && st.due <= today()) && ok);
      memo("seen", "pres", p.id, { ok }); // MEMORY HOOK
      i++; tries = 0; inp.value = "";
      if (i >= pool.length) { if (!hard) return done(); lock = true; return setTimeout(done, 900); }
      ask();
    };
    const check = () => { // typed answers only count on Enter
      if (lock || i >= pool.length) return;
      const p = pool[i], r = presTyped(inp.value, p);
      if (r === "ok" || r === "close") { msg(r === "close" ? `Close enough: <b>${esc(p.name)}</b>` : hard ? "Right!" : "&nbsp;"); return place(p, tries === 0); }
      if (r === "empty") return;
      miss(); inp.select(); // the next try replaces the wrong one
      // "Last name is fine" — except for a shared one (Adams, Harrison, Johnson, Roosevelt, Bush): say so instead of a bare "Not quite".
      const last = p.name.replace(/\./g, "").split(/\s+/).pop();
      if (pool[i] === p && presNames.flat(inp.value) === presNames.flat(last) && PRES.some((x) => x.name !== p.name && x.name.replace(/\./g, "").split(/\s+/).pop() === last))
        msg(`${esc(last)}? Two presidents have that last name: add the first name. ${triesLeft(3 - tries)}, or tap Show me`);
    };
    const miss = (said) => {
      const p = pool[i];
      tries++; nope(inp); run.miss();
      inputMiss(inp);
      if (tries >= 3) { msg(`It was <b>${esc(p.name)}</b>${twiceNote(p)}`); place(p, false); }
      else msg(`${said ? `${esc(said)}? ` : ""}Not quite. ${triesLeft(3 - tries)}, or tap Show me`);
    };
    onEnter(inp, check);
    const reveal = () => { if (lock || i >= pool.length) return; const p = pool[i]; msg(`${ordinal(p.n)} was <b>${esc(p.name)}</b>`); place(p, false); if (!(voice && voice.on())) inp.focus(); };
    const voice = SR && presListen({
      alive: () => inp.isConnected && !lock,
      target: () => (lock || i >= pool.length ? null : pool[i]),
      placed: (nm) => pool.slice(0, i).some((x) => x.name === nm), // an earlier name repeated by the phone is not a mistake
      hit: () => { msg("Right!"); place(pool[i], tries === 0); },
      miss, reveal: () => reveal(),
      which: (nm) => msg(`Which ${esc(nm)}? Say his first name too`),
      ...micHooks("#ptMic", inp, msg, "Type his name…", "Say his name. You can also say “show me”.")
    });
    const done = () => {
      lock = true; inp.blur(); if (voice) voice.off();
      const ps = PS(), bk = (random ? "rand" : "type") + (hard ? ":hard" : ""), { secs, pct, prev, better } = result(ps.best = ps.best || {}, bk, clean, pool.length, t0);
      memo("done", "pres", bk, { pct, secs, prev, better }); // MEMORY HOOK
      geoRound(); const reward = geoReward("pres:" + bk, prev, pct, false);
      setAct({ again: () => presTypeAll(hard, random), nextm: () => presTypeAll(hard, true), home: () => home() });
      show(endCard({ face: faceOf(pct), score: `${pct}%`, title: `${hard ? "Hard · " : ""}All ${pool.length} ${random ? "in random order" : "in order"}`, prev, better, reward,
        line: `${clean} of ${pool.length} without help · ${mmss(secs)}${run.best >= 3 ? ` · ${run.best} in a row` : ""}`,
        missed: missed.length ? missCard("To remember", `<ul class="list">${missed.sort((x, y) => x.n - y.n).map((p) => `<li class="hart"><img class="pres-thumb" src="${presPic(p)}" alt=""><span>${p.n}: <b>${esc(p.name)}</b> (${esc(p.yrs)})</span></li>`).join("")}</ul>`) : "",
        again: ["again", "Again"], next: random ? null : ["nextm", "Next: random order →"] }), "summary");
      endFx(pct, better && prev);
    };
    setAct({ quit, reveal, voice: () => voice.toggle(PS()) });
    ask();
    if (voice && PS().voice) voice.start(); else setTimeout(() => inp.focus(), 100);
  }
  function presCard() {
    if (!PRES.length) return "";
    const ps = PS(), hard = !!ps.hard, sfx = hard ? ":hard" : "", best = (ps.best || {})["1-" + PRES.length + sfx];
    const bestOf = (a, b) => { const x = (ps.best || {})[a + "-" + b + sfx]; return (x ? ` · ${x.pct}%` : "") + " " + rwTag(`pres:${a}-${b}${sfx}`, !!x); };
    const bt = (k) => { const x = (ps.best || {})[k + sfx]; return rwSide(x ? `<small>best ${x.pct}%</small>` : "", rwTag("pres:" + k + sfx, !!x)); };
    return `<div class="card game gp" id="presCard"><div class="gtop"><div><h2>US Presidents</h2><p>${best ? `Best ${best.pct}% of ${PRES.length}` : `All ${PRES.length}, in order`}</p></div><span class="fan">${PRES.slice(0, 3).map((p) => `<img src="${presPic(p)}" alt="">`).join("")}</span></div>
      ${diffSeg("pbmode", hard, "they stay", "they disappear")}
      <button class="btn cta" data-act="pball"><span>Full board, 1–${PRES.length}</span>${bt("1-" + PRES.length)}</button>
      <div class="pb-ranges">${PB_RANGES.map(([a, b]) => `<button class="btn alt small" data-act="pbr" data-a="${a}" data-b="${b}">${a}–${b}${bestOf(a, b)}</button>`).join("")}</div>
      <button class="btn alt li" data-act="ptall"><span>${SR ? "Type or say" : "Type"} them all in order</span>${bt("type")}</button>
      <button class="btn alt li" data-act="ptrand"><span>Random number, ${SR ? "type or say" : "type"} the name</span>${bt("rand")}</button>
      <p class="center small" style="margin:10px 0 0"><button class="link small" data-act="pres">Typing practice instead</button></p>${memo("chips", "pres")}</div>`; // MEMORY HOOK
  }

  /* ---------- FLAGS: one flag at a time, type or say the country ---------- */
  const flagRow = (r) => ({ code: r[0], name: r[1], ans: [r[1]].concat(r[2] ? r[2].split("|") : []).map(deaccent), ear: r[3] ? r[3].split("|") : [] });
  // Look-alike flags: two sets of families of flags that are easy to mix up, or both sets together ("lk")
  function lookSets() {
    if (!FLAG_LOOK.one) return {};
    const by = (c) => FLAGS.find((f) => f.code === c), mk = (key, name, fams) => { fams = fams.map((x) => x.map(by).filter(Boolean)); return { key, name, fams, list: [].concat(...fams) }; };
    return { lk1: mk("lk1", "Look-alikes 1", FLAG_LOOK.one), lk2: mk("lk2", "Look-alikes 2", FLAG_LOOK.two), lk: mk("lk", "All look-alikes", FLAG_LOOK.one.concat(FLAG_LOOK.two)) };
  }
  const flagPic = (f) => `flags/${f.code}.png`;
  // "ok", "no", "empty", "close" (small typo), or "?..." = can't tell which country is meant, so it isn't counted as a miss
  const flagTwin = (a, b) => [a, b].sort().join() === "Chad,Romania"; // practically the same flag, so mixing them up is never a miss
  const TWIN_MSG = "Those two flags are almost identical. It's the other one! Chad's blue is a bit darker.";
  function flagTyped(v, f) {
    v = deaccent(v);
    const k = presNames.flat(v), who = flagNames.exact[k];
    if (who === f.name) return "ok";
    if (who) return who[0] === "?" ? `Which ${who.slice(1)}?` : flagTwin(who, f.name) ? TWIN_MSG : "no"; // Iceland is not a typo of Ireland
    const r = checkTyped(v, f.ans, false);
    return r === "close" && flagNames.keys.some((x) => flagNames.exact[x] !== f.name && lev(x, k) <= 1) ? "Check the spelling?" : r; // "Nigera": Niger or Nigeria?
  }
  function flagHeard(text, f) {
    const words = normT(deaccent(text)).split(" ").filter(Boolean), m = presMentions(words, flagNames), hit = m.find((x) => x.who === f.name);
    if (hit) return { end: hit.end };
    const ear = f.ear.map(presNames.flat);
    for (let i = 0; i < words.length; i++) for (let n = 1; n <= 4 && i + n <= words.length; n++) if (ear.includes(words.slice(i, i + n).join(""))) return { end: i + n };
    return { end: 0, wrong: m.filter((x) => x.sure && x.who[0] !== "?" && !flagTwin(x.who, f.name)).map((x) => x.who), which: (m.find((x) => x.who[0] === "?") || { who: "?" }).who.slice(1) };
  }
  const FS = () => { const fs = K.S.flags = K.S.flags || {}; fs.bests = fs.bests || {}; if (fs.best) { fs.bests["eu:one"] = fs.bests["eu:one"] || fs.best; delete fs.best; } return fs; };
  // Any mix of regions can be played as one set. Its key is "eu+af1"; both Africas together are "af", as in older saves, and both Asias "as".
  const flagParts = (k) => { const ks = String(k || "").split("+"), on = FLAG_SETS.filter((g) => ks.includes(g.key) || (/\d$/.test(g.key) && ks.includes(g.key.slice(0, -1)))); return on.length ? on : FLAG_SETS.slice(0, 1); };
  const flagKey = (parts) => parts.map((g) => g.key).join("+").replace("af1+af2", "af").replace("as1+as2", "as");
  function flagGroup(k) {
    if (LOOKS[k]) return LOOKS[k];
    const ps = flagParts(k);
    if (ps.length === 1) return ps[0];
    return { key: flagKey(ps), name: ps.length === FLAG_SETS.length ? "All regions" : ps.map((g) => g.name).join(" + ").replace("Africa 1 + Africa 2", "All Africa").replace("Asia 1 + Asia 2", "All Asia"), list: [].concat(...ps.map((g) => g.list)) };
  }
  function flagToggle(k) { // turn a region on or off; at least one always stays on
    const on = flagParts(FS().group).map((g) => g.key), next = FLAG_SETS.filter((g) => on.includes(g.key) !== (g.key === k));
    if (!next.length) return toast("Keep at least one region on.");
    FS().group = flagKey(next); save(); flagRedraw();
  }
  function flagEnd(o) { // shared end screen. o = { g, mode, title, set, all, clean, missed, t0, again }
    const bk = o.g.key + ":" + o.mode, missed = o.missed, { secs, pct, prev, better } = result(FS().bests, bk, o.clean, o.set.length, o.t0, o.all);
    memo("done", "flags", bk, { pct, secs, prev, better, all: o.all }); // MEMORY HOOK
    geoRound(); const reward = geoReward("flags:" + bk, prev, pct, !o.all);
    const fi = FLAG_SETS.findIndex((x) => x.key === o.g.key), nx = o.all && fi >= 0 ? FLAG_SETS[fi + 1] : null, m = o.mode.split(":")[0];
    setAct({ again: o.again, missed: () => flagStart(o.g.key, missed), home: () => home(),
      nextr: () => { FS().group = nx.key; save(); if (m === "one") flagStart(nx.key); else flagBoard(nx.key, m === "type"); } });
    show(endCard({ face: faceOf(pct), score: `${pct}%`, title: o.title, prev: o.all ? prev : null, better, reward,
      line: `${o.clean} of ${o.set.length} flags on the first try · ${mmss(secs)}${o.run && o.run.best >= 3 ? ` · ${o.run.best} in a row` : ""}`,
      missed: missed.length ? missCard("To remember", `<div class="fg-list">${missed.map((f) => `<div><img src="${flagPic(f)}" alt=""><b>${esc(f.name)}</b></div>`).join("")}</div>`, "missed", missed.length) : "",
      again: ["again", `All ${o.g.list.length} again`], next: nx ? ["nextr", `Next: ${esc(nx.name)} →`] : null }), "summary");
    endFx(pct, better && prev);
  }
  /* Flag board: every flag of the region is on screen, in a new random order each time.
     say = false: a country's name pops up, you tap its flag. say = true: one flag is outlined, you type or say it.
     Easy: the flags you've done gray out, with their name. Hard: the name flashes, then the flag looks untouched again. */
  function flagBoard(key, say_) {
    stopRec();
    const g = flagGroup(key), set = g.list, hard = !!FS().hard, cells = g.fams ? [].concat(...shuffle(g.fams).map(shuffle)) : shuffle(set.slice()); // look-alikes stay side by side
    const queue = (say_ ? cells : shuffle(set.slice())).map((f) => ({ f, tries: 0 })), done = {}, missed = [], recent = [], t0 = Date.now(), run = runner();
    let clean = 0, n = 0, over = false;
    const cur = () => queue[0], title = `${hard ? "Hard · " : ""}${g.name}`;
    show(`<div style="--c:var(--flags)"><div class="pb-head" id="pbHead"><div class="pb-headin"><div class="topbar"><button class="x" data-act="quit" aria-label="Close">✕</button>
      <div class="bar"><i id="fbBar" style="width:0%"></i></div><span class="chip">${title}</span></div>
      <div class="row spread small"><span class="ex-label" style="margin:0">${say_ ? "Which country?" : "Where is"}</span><span class="gx-meta">${run.html()}<span class="muted gx-count" style="white-space:nowrap" id="fbCount"></span></span></div>
      ${say_ ? `<div class="pb-whorow"><input class="input" id="fbIn" enterkeyhint="go" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" placeholder="Type the country…" style="flex:1;min-width:0">${SR ? `<button class="pb-mic" id="fbMic" data-act="voice" aria-label="Say the country" aria-pressed="false">${icon("speaking", 28)}</button>` : ""}<button class="pb-skip" data-act="reveal">Show me</button></div>`
        : `<div class="pb-whorow"><div class="who" id="fbWho"></div><button class="pb-skip" id="fbSkip" data-act="skip">Skip ➜</button></div>`}
      <div class="small muted" id="fbMsg">${say_ ? `Type it and press Enter${SR ? ", or tap the mic and say it" : ""}.` : "Tap its flag."}</div></div></div><div id="pbSpace"></div>
      <div class="fb-grid">${cells.map((f) => `<button class="fb-cell" data-act="cell" data-c="${f.code}"><span class="im"><img src="${flagPic(f)}" alt="Flag"></span><span class="cap"></span></button>`).join("")}</div></div>`, "block");
    const inp = $("#fbIn"), cell = (f) => document.querySelector(`.fb-cell[data-c="${f.code}"]`), msg = (t) => { const m = $("#fbMsg"); if (m) m.innerHTML = t; };
    pinHead(true);
    const ask = (scroll) => {
      const q = cur();
      $("#fbCount").innerHTML = gxCount(n, set.length, clean); $("#fbBar").style.width = Math.round((n / set.length) * 100) + "%";
      document.querySelectorAll(".fb-cell.hint, .fb-cell.now").forEach((c) => c.classList.remove("hint", "now"));
      if (say_) { inp.value = ""; inputClear(inp); cell(q.f).classList.add("now"); if (scroll) cell(q.f).scrollIntoView({ block: "nearest", behavior: "smooth" }); }
      else { $("#fbWho").textContent = q.f.name; $("#fbSkip").hidden = queue.length < 2; if (q.tries >= 3) glow(); }
    };
    const glow = () => { const c = cell(cur().f); c.classList.add("hint"); msg("It's the glowing one. Tap it."); c.scrollIntoView({ block: "center", behavior: "smooth" }); };
    const place = (ok) => {
      const f = queue.shift().f, c = cell(f), cap = c.querySelector(".cap");
      done[f.code] = true; n++; recent.push(f.name); if (recent.length > 2) recent.shift();
      if (ok) clean++; else missed.push(f);
      c.classList.remove("no"); c.classList.add(ok ? "ok" : "help"); cap.textContent = f.name;
      yay(c, ok ? run.hit() : 1); if (inp) kick(inp, "gx-okin");
      memo("seen", "flags", f.code, { ok, easy: !say_ }); // MEMORY HOOK
      if (hard) setTimeout(() => { c.classList.remove("ok", "help"); cap.textContent = ""; }, ok ? 900 : 1800);
      else setTimeout(() => c.classList.add("done"), ok ? 500 : 1200); // easy: a quick flash of colour, then it grays out
      if (queue.length) return ask(true);
      over = true; if (voice) voice.off(); if (inp) inp.blur();
      setTimeout(() => { if (c.isConnected) flagEnd({ g, run, mode: (say_ ? "type" : "tap") + (hard ? ":hard" : ""), title: `${say_ ? "Type" : "Tap"} · ${title}`, set, all: true, clean, missed, t0, again: () => flagBoard(key, say_) }); }, 900);
    };
    const tap = (b) => {
      if (over) return;
      const f = set.find((x) => x.code === b.dataset.c), q = cur();
      if (say_) { if (done[f.code] && !hard) msg(esc(f.name)); return; }
      if (f === q.f) { msg("Right!"); return place(!q.tries); }
      if (done[f.code] && !hard) { msg(`That's ${esc(f.name)}, already done`); return; }
      if (flagTwin(f.name, q.f.name)) return msg(TWIN_MSG);
      q.tries++; nope(b); run.miss();
      flash(b);
      if (q.tries >= 3) glow(); else msg(`That's ${esc(f.name)}. ${triesLeft(3 - q.tries)}`);
    };
    const reveal = () => { if (over) return; msg(`It was <b>${esc(cur().f.name)}</b>`); place(false); };
    const skip = () => { if (over || queue.length < 2) return; queue.push(queue.shift()); msg("&nbsp;"); ask(); };
    const miss = (said) => {
      const q = cur(); q.tries++; nope(inp); run.miss();
      inputMiss(inp);
      if (q.tries >= 3) return reveal();
      msg(`${said ? `${esc(said)}? ` : ""}Not quite. ${triesLeft(3 - q.tries)}`);
    };
    const check = () => {
      if (over) return;
      const r = flagTyped(inp.value, cur().f);
      if (r === "empty") return;
      if (r === "ok" || r === "close") { msg(r === "ok" ? "Right!" : `Close enough: <b>${esc(cur().f.name)}</b>`); return place(!cur().tries); }
      if (r === "no") miss(); else msg(r);
      if (inp.value) inp.select();
    };
    const voice = say_ && SR ? presListen({
      match: flagHeard, alive: () => inp.isConnected && !over, target: () => (over ? null : cur().f), placed: (nm) => recent.includes(nm),
      hit: () => { msg("Right!"); place(!cur().tries); }, miss, reveal,
      which: (nm) => msg(`Which ${esc(nm)}? Say the full name`),
      ...micHooks("#fbMic", inp, msg, "Type the country…", "Say the country. You can also say “show me”.")
    }) : null;
    setAct({ cell: tap, reveal, skip, quit: () => { if (confirm("Leave the board? Your progress on it won't be saved.")) { over = true; home(); } },
      voice: () => voice.toggle(FS()) });
    if (inp) onEnter(inp, check);
    ask();
    if (voice && FS().voice) voice.start(); else if (inp) setTimeout(() => inp.focus({ preventScroll: true }), 100);
  }
  function flagStart(key, only) {
    stopRec();
    const g = flagGroup(key), all = !only, set = only || g.list, queue = shuffle(set.slice()).map((f) => ({ f }));
    set.forEach((f) => { new Image().src = flagPic(f); });
    const missed = [], recent = [], t0 = Date.now(), run = runner();
    let clean = 0, done = 0, pause = false, over = false, timer = 0, goNow = null;
    const cur = () => queue[0];
    show(`<div class="fullc gx-play" style="--c:var(--flags)"><div class="topbar"><button class="x" data-act="quit" aria-label="Close">✕</button>
      <div class="bar"><i id="fgBar" style="width:0%"></i></div>${run.html()}<span class="chip gx-count" id="fgCount"></span></div>
      <div class="prompt center">Which country is this?</div>
      <div class="fg-flag"><img id="fgImg" alt="Flag"></div>
      <div class="fg-name" id="fgName">&nbsp;</div>
      <div class="field"><input class="input" id="fgIn" enterkeyhint="go" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" placeholder="Type the country…"><button data-act="enter">Enter</button></div>
      <div class="small center" id="fgMsg">Type it and press Enter${SR ? ", or tap the mic and say it" : ""}.</div>
      ${SR ? `<button class="pb-mic xl" id="fgMic" data-act="voice" aria-label="Say the country" aria-pressed="false">${icon("speaking", 42)}</button>` : ""}
      <div class="row" style="justify-content:center;gap:10px;margin-top:14px"><button class="pb-skip" data-act="reveal">Show me</button><button class="pb-skip" id="fgSkip" data-act="skip">Skip ➜</button></div></div>`, "block");
    const inp = $("#fgIn"), msg = (t) => { const m = $("#fgMsg"); if (m) m.innerHTML = t; };
    const ask = () => {
      pause = false; inp.value = ""; inputClear(inp);
      $("#fgImg").src = flagPic(cur().f); $("#fgName").innerHTML = "&nbsp;"; $("#fgName").className = "fg-name";
      $("#fgCount").innerHTML = gxCount(done, set.length, clean); $("#fgBar").style.width = Math.round((done / set.length) * 100) + "%";
      $("#fgSkip").hidden = queue.length < 2;
    };
    const next = (ok) => { // show the name for a moment; a missed flag comes back a few flags later until it's right
      const q = queue.shift();
      pause = true; recent.push(q.f.name); if (recent.length > 2) recent.shift();
      if (ok) { done++; if (!q.bad) clean++; } else { if (!q.bad) missed.push(q.f); queue.splice(Math.min(4, queue.length), 0, { f: q.f, bad: true, tries: 0 }); }
      memo("seen", "flags", q.f.code, { ok: ok && !q.bad }); // MEMORY HOOK
      $("#fgName").textContent = q.f.name; $("#fgName").className = "fg-name " + (ok ? "ok" : "no");
      if (ok) yay($("#fgName"), q.bad ? 1 : run.hit()); else run.miss();
      inp.value = "";
      goNow = () => { clearTimeout(timer); goNow = null; if (!inp.isConnected) return; if (!queue.length) return finish(); msg("&nbsp;"); ask(); }; // Enter on an empty box: go on now
      timer = setTimeout(goNow, ok ? 900 : 2200);
    };
    const right = (note) => { msg(note || "Right!"); next(true); };
    const miss = (said) => {
      const q = cur(); q.tries = (q.tries || 0) + 1; nope(inp); run.miss();
      inputMiss(inp);
      if (q.tries >= 3) { msg("It'll come back in a moment."); next(false); return; }
      if (!q.bad) { q.bad = true; missed.push(q.f); }
      msg(`${said ? `${esc(said)}? ` : ""}Not quite. ${triesLeft(3 - q.tries)}`);
    };
    const check = () => { // typed answers only count on Enter
      if (pause && goNow && !inp.value.trim()) return goNow();
      if (pause || over) { inp.value = ""; return; }
      const r = flagTyped(inp.value, cur().f);
      if (r === "empty") return;
      if (r === "ok") return right();
      if (r === "close") return right("Close enough! Check the spelling.");
      if (r === "no") miss(); else msg(r);
      inp.select();
    };
    onEnter(inp, check);
    const reveal = () => { if (pause || over) return; msg("It'll come back in a moment."); next(false); };
    const skip = () => { if (pause || over || queue.length < 2) return; queue.push(queue.shift()); msg("&nbsp;"); ask(); };
    const voice = SR && presListen({
      match: flagHeard,
      alive: () => inp.isConnected && !over,
      target: () => (pause || over ? null : cur().f),
      placed: (nm) => recent.includes(nm),
      hit: () => right(), miss, reveal, which: (nm) => msg(`Which ${esc(nm)}? Say the full name`),
      ...micHooks("#fgMic", inp, msg, "Type the country…", "Say the country. You can also say “show me”.")
    });
    const finish = () => {
      over = true; inp.blur(); if (voice) voice.off();
      flagEnd({ g, run, mode: "one", title: `${g.name}`, set, all, clean, missed, t0, again: () => flagStart(key) });
    };
    const quit = () => { if (confirm("Leave? Your progress on this round won't be saved.")) { over = true; clearTimeout(timer); home(); } };
    setAct({ quit, reveal, skip, enter: () => { check(); if (!pause && !over) inp.focus(); }, voice: () => voice.toggle(FS()) });
    ask();
    if (voice && FS().voice) voice.start(); else setTimeout(() => inp.focus(), 100);
  }
  const flagRedraw = () => { const c = $("#flagCard"); if (c) c.outerHTML = flagCard(); }; // keeps your place on Home
  function flagCard() {
    if (!FLAGS.length) return "";
    const fs = FS(), g = flagGroup(fs.group), parts = flagParts(fs.group), hard = !!fs.hard, gt = geoThings(), sfx = hard ? ":hard" : "";
    const best = (m) => { const x = fs.bests[g.key + ":" + m], t = `flags:${g.key}:${m}`; return rwSide(x ? `<small>best ${x.pct}%</small>` : "", rwTag(t, !!x, gt.has(t))); };
    const open = (k) => ["one", "tap", "tap:hard", "type", "type:hard"].some((m) => gt.get(`flags:${k}:${m}`) === false); // a first finish still to get
    return `<div class="card game gf" id="flagCard"><div class="gtop"><div><h2>Flags</h2><p>${g.name}, <span class="chip">${g.list.length}</span> flags</p></div><span class="fls">${[].concat(...parts.map((x) => x.list.slice(0, Math.ceil(6 / parts.length)))).slice(0, 6).map((f) => `<img src="${flagPic(f)}" alt="">`).join("")}</span></div>
      <p class="small muted" style="margin:0">Tap regions on or off to mix them.</p>
      <div class="pb-ranges">${FLAG_SETS.map((x) => { const on = parts.includes(x); return `<button class="btn ${on ? "pick" : "alt"} small" data-act="fgroup" data-k="${x.key}" aria-pressed="${on}">${on ? "✓ " : ""}${x.name}${open(x.key) ? ` <small class="rw new">+${FIRST_MAX}</small>` : ""}</button>`; }).join("")}</div>
      <button class="btn cta" data-act="fplay" data-m="one"><span>One flag pops up</span>${best("one")}</button>
      <h3>All flags on a board</h3>
      ${diffSeg("fmode", hard, "they gray out", "they disappear")}
      <button class="btn alt li" data-act="fplay" data-m="tap"><span>Tap the right flag</span>${best("tap" + sfx)}</button>
      <button class="btn alt li" data-act="fplay" data-m="type"><span>${SR ? "Type or say" : "Type"} each flag</span>${best("type" + sfx)}</button>${memo("chips", "flags")}</div>`; // MEMORY HOOK
  }

  // Look-alike flags card on the Geography home, and a page to study the families side by side
  const lookNow = () => LOOKS[FS().look] || LOOKS.lk1;
  const lookRedraw = () => { const c = $("#lookCard"); if (c) c.outerHTML = lookCard(); };
  function lookCard() {
    if (!LOOKS.lk) return "";
    const fs = FS(), g = lookNow(), hard = !!fs.hard, sfx = hard ? ":hard" : "", gt = geoThings();
    const best = (m) => { const x = fs.bests[g.key + ":" + m], t = `flags:${g.key}:${m}`; return rwSide(x ? `<small>best ${x.pct}%</small>` : "", rwTag(t, !!x, gt.has(t))); };
    const open = (k) => ["one", "tap", "tap:hard", "type", "type:hard"].some((m) => gt.get(`flags:${k}:${m}`) === false);
    return `<div class="card game gf gl" id="lookCard"><div class="gtop"><div><h2>Look-alike flags</h2><p>Easy to mix up, side by side. <span class="chip">${g.list.length}</span> flags</p></div><span class="fls">${g.list.slice(0, 6).map((f) => `<img src="${flagPic(f)}" alt="">`).join("")}</span></div>
      <div class="pb-ranges">${[["lk1", "Set 1"], ["lk2", "Set 2"], ["lk", "Both"]].map(([k, nm]) => `<button class="btn ${g.key === k ? "pick" : "alt"} small" data-act="flook" data-k="${k}" aria-pressed="${g.key === k}">${g.key === k ? "✓ " : ""}${nm}${open(k) ? ` <small class="rw new">+${FIRST_MAX}</small>` : ""}</button>`).join("")}</div>
      <button class="btn cta" data-act="lplay" data-m="one"><span>One flag pops up</span>${best("one")}</button>
      ${diffSeg("fmode", hard, "they gray out", "they disappear", "", " style=\"margin-top:12px\"")}
      <button class="btn alt li" data-act="lplay" data-m="tap"><span>Tap the right flag</span>${best("tap" + sfx)}</button>
      <button class="btn alt li" data-act="lplay" data-m="type"><span>${SR ? "Type or say" : "Type"} each flag</span>${best("type" + sfx)}</button>
      <button class="btn ghost small" data-act="lplay" data-m="see">See them side by side</button>${memo("chips", "looks")}</div>`; // MEMORY HOOK
  }
  function lookSee(g) {
    setAct({ quit: () => home(), go: () => flagBoard(g.key, false) });
    show(`<div style="--c:var(--flags)"><div class="topbar"><button class="x" data-act="quit" aria-label="Close">✕</button><div class="grow"><b>${g.name}</b></div></div>
      ${g.fams.map((fam) => `<div class="card"><div class="fg-list">${fam.map((f) => `<div><img src="${flagPic(f)}" alt=""><b>${esc(f.name)}</b></div>`).join("")}</div></div>`).join("")}
      <button class="btn" style="margin-top:16px" data-act="go">Play the board</button></div>`, "look");
  }

  /* ---------- CAPITALS (US states, Europe): a state or country comes up, type its capital. One at a time; 3 tries with hints, then the answer shows and the state comes back later ---------- */
  const CAPS = "Alabama:Montgomery;Alaska:Juneau;Arizona:Phoenix;Arkansas:Little Rock;California:Sacramento;Colorado:Denver;Connecticut:Hartford;Delaware:Dover;Florida:Tallahassee;Georgia:Atlanta;Hawaii:Honolulu;Idaho:Boise;Illinois:Springfield;Indiana:Indianapolis;Iowa:Des Moines;Kansas:Topeka;Kentucky:Frankfort;Louisiana:Baton Rouge;Maine:Augusta;Maryland:Annapolis;Massachusetts:Boston;Michigan:Lansing;Minnesota:Saint Paul|St Paul|St. Paul;Mississippi:Jackson;Missouri:Jefferson City;Montana:Helena;Nebraska:Lincoln;Nevada:Carson City;New Hampshire:Concord;New Jersey:Trenton;New Mexico:Santa Fe;New York:Albany;North Carolina:Raleigh;North Dakota:Bismarck;Ohio:Columbus;Oklahoma:Oklahoma City;Oregon:Salem;Pennsylvania:Harrisburg;Rhode Island:Providence;South Carolina:Columbia;South Dakota:Pierre;Tennessee:Nashville;Texas:Austin;Utah:Salt Lake City;Vermont:Montpelier;Virginia:Richmond;Washington:Olympia;West Virginia:Charleston;Wisconsin:Madison;Wyoming:Cheyenne"
    .split(";").map((r) => { const [st, c] = r.split(":"), alts = c.split("|"); return { st, cap: alts[0], alts }; });
  const EUCAPS = "Albania:Tirana|Tirane;Andorra:Andorra la Vella|Andorra;Austria:Vienna;Belarus:Minsk;Belgium:Brussels;Bosnia and Herzegovina:Sarajevo;Bulgaria:Sofia;Croatia:Zagreb;Cyprus:Nicosia;Czechia:Prague;Denmark:Copenhagen;Estonia:Tallinn;Finland:Helsinki;France:Paris;Germany:Berlin;Greece:Athens;Hungary:Budapest;Iceland:Reykjavik;Ireland:Dublin;Italy:Rome;Kosovo:Pristina|Prishtina;Latvia:Riga;Liechtenstein:Vaduz;Lithuania:Vilnius;Luxembourg:Luxembourg|Luxembourg City;Malta:Valletta;Moldova:Chisinau;Monaco:Monaco|Monaco City;Montenegro:Podgorica;Netherlands:Amsterdam;North Macedonia:Skopje;Norway:Oslo;Poland:Warsaw;Portugal:Lisbon;Romania:Bucharest;Russia:Moscow;San Marino:San Marino|City of San Marino;Serbia:Belgrade;Slovakia:Bratislava;Slovenia:Ljubljana;Spain:Madrid;Sweden:Stockholm;Switzerland:Bern|Berne;Ukraine:Kyiv|Kiev;United Kingdom:London"
    .split(";").map((r) => { const [st, c] = r.split(":"), alts = c.split("|"); return { st, cap: alts[0], alts }; });
  // Africa: the 54 countries, A to Z. Typing ignores accents, apostrophes and hyphens (Lome, Ndjamena, Porto Novo all count).
  const AFCAPS = "Algeria:Algiers;Angola:Luanda;Benin:Porto-Novo;Botswana:Gaborone;Burkina Faso:Ouagadougou;Burundi:Gitega;Cabo Verde:Praia;Cameroon:Yaoundé;Central African Republic:Bangui;Chad:N'Djamena|N Djamena;Comoros:Moroni;Côte d'Ivoire:Yamoussoukro;Djibouti:Djibouti|Djibouti City;DR Congo:Kinshasa;Egypt:Cairo;Equatorial Guinea:Ciudad de la Paz|Oyala;Eritrea:Asmara;Eswatini:Mbabane;Ethiopia:Addis Ababa|Addis Abeba;Gabon:Libreville;Gambia:Banjul;Ghana:Accra;Guinea:Conakry;Guinea-Bissau:Bissau;Kenya:Nairobi;Lesotho:Maseru;Liberia:Monrovia;Libya:Tripoli;Madagascar:Antananarivo;Malawi:Lilongwe;Mali:Bamako;Mauritania:Nouakchott;Mauritius:Port Louis;Morocco:Rabat;Mozambique:Maputo;Namibia:Windhoek;Niger:Niamey;Nigeria:Abuja;Republic of the Congo:Brazzaville;Rwanda:Kigali;São Tomé and Príncipe:São Tomé;Senegal:Dakar;Seychelles:Victoria;Sierra Leone:Freetown;Somalia:Mogadishu;South Africa:Pretoria|Tshwane;South Sudan:Juba;Sudan:Khartoum;Tanzania:Dodoma;Togo:Lomé;Tunisia:Tunis;Uganda:Kampala;Zambia:Lusaka;Zimbabwe:Harare"
    .split(";").map((r) => { const [st, c] = r.split(":"), alts = c.split("|"); return { st, cap: alts[0], alts }; });
  // What a place is called on screen: the same names as in flags.js. st stays the key of the maps and of saved progress.
  const SHOWN = { "Cabo Verde": "Cape Verde", "Côte d'Ivoire": "Ivory Coast", "Gambia": "The Gambia" };
  [CAPS, EUCAPS, AFCAPS].forEach((l) => l.forEach((c) => { c.name = SHOWN[c.st] || c.st; }));
  // One set of capitals games for each place. US keeps its saved scores in S.caps, Europe in S.capsEu, Africa in S.capsAf.
  // mem: the memory.js item id prefix; file: the map, loaded on first use; world: shown under "World Capitals".
  const CAPREG = {
    us: { k: "us", title: "US Capitals", where: "US", list: CAPS, unit: "states", one: "state", store: "caps", groups: 5, map: () => window.US_MAP && { w: 975, h: 610, c: window.US_MAP }, see: "US state capitals", mem: "cu:", file: "usmap.js" },
    eu: { k: "eu", title: "Europe Capitals", where: "Europe", list: EUCAPS, unit: "countries", one: "country", store: "capsEu", groups: 2, map: () => window.EU_MAP, see: "Capitals of Europe", mem: "ce:", file: "euromap.js", world: true },
    af: { k: "af", title: "Africa Capitals", where: "Africa", list: AFCAPS, unit: "countries", one: "country", store: "capsAf", groups: 3, map: () => window.AF_MAP, see: "Capitals of Africa", mem: "ca:", file: "africamap.js", world: true }
  };
  const CS = (R) => { R = R || CAPREG.us; const x = K.S[R.store] = K.S[R.store] || {}; x.bests = x.bests || {};
    if (R.k === "eu" && !x.g2) { Object.keys(x.bests).forEach((k) => { if (!/^(map:?)?(1-45)?(:hard)?$/.test(k)) delete x.bests[k]; }); delete x.groups; x.g2 = 1; } // Europe went from 5 groups to 2 (v58)
    return x; };
  // 5 groups, A–Z (10 states each for the US, 9 countries for Europe), picked on the card; any mix.
  // Best-score keys: "1-50" for all (US; Europe "1-45"), "1-10", "1-10+21-30", ...; the map adds "map".
  const capSize = (R) => Math.ceil(R.list.length / R.groups), capAll = (R) => Array.from({ length: R.groups }, (_, i) => i + 1);
  const capSel = (R) => { R = R || CAPREG.us; const cs = CS(R), z = capSize(R), N = R.list.length, gs0 = (cs.groups || []).filter((g) => g <= R.groups), gs = (gs0.length ? gs0 : capAll(R)).slice().sort(), all = gs.length === R.groups;
    return { gs, all, key: all ? `1-${N}` : gs.map((g) => `${g * z - z + 1}-${Math.min(g * z, N)}`).join("+"), name: all ? `All ${N}` : `Group${gs.length > 1 ? "s" : ""} ${gs.join(" + ")}`, list: [].concat(...gs.map((g) => R.list.slice(g * z - z, g * z))) }; };
  const capName = (R, k) => { const z = capSize(R), m = k.startsWith("map"), r = k.replace(/^map:?/, ""); const nm = !r || r === `1-${R.list.length}` ? `All ${R.list.length}` : `Group${r.includes("+") ? "s" : ""} ${r.split("+").map((x) => Math.ceil(+x.split("-")[1] / z)).join(" + ")}`; return m ? "Map, " + nm : nm; };
  const capRedraw = (R) => { const c = $("#capCard-" + R.k); if (c) c.outerHTML = capCard(R); };
  const worldCaps = () => `<h2 class="sect-h" id="worldCaps">World Capitals</h2>${Object.values(CAPREG).filter((R) => R.world).map(capCard).join("")}`;
  const capCards = () => Object.values(CAPREG).filter((R) => !R.world).map(capCard).join("") + worldCaps();
  function capCard(R) {
    const cs = CS(R), hard = !!cs.hard, sfx = hard ? ":hard" : "", gt = geoThings(), N = R.list.length, z = capSize(R), all = cs.bests[`1-${N}` + sfx], sel = capSel(R);
    const bt = (k) => { const x = cs.bests[k + sfx], t = `caps${R.k}:${k}${sfx}`; return rwSide(x ? `<small>best ${x.pct}%</small>` : "", rwTag(t, !!x, gt.has(t))); };
    const open = (g) => { const r = `${g * z - z + 1}-${Math.min(g * z, N)}`; return [r, "map:" + r].some((k) => gt.get(`caps${R.k}:${k}`) === false || gt.get(`caps${R.k}:${k}:hard`) === false); };
    return `<div class="card game gc gc-${R.k}" id="capCard-${R.k}"><div class="gtop"><div><h2>${R.title}</h2><p>${all ? `Best ${all.pct}% of ${N}` : `${N} ${R.unit}, type the capital`}</p></div></div>
      ${diffSeg("cmode", hard, "hints after a miss", "no hints", ` data-r="${R.k}"`)}
      <p class="small muted" style="margin:0">${R.groups} groups of ${z}, A to Z. Tap them on or off to mix: <b>${sel.list.length} ${R.unit}</b></p>
      <div class="pb-ranges">${capAll(R).map((g) => { const on = sel.gs.includes(g); return `<button class="btn ${on ? "pick" : "alt"} small" data-act="cgroup" data-r="${R.k}" data-g="${g}" aria-pressed="${on}" title="${esc(R.list[g * z - z].st)} to ${esc(R.list[Math.min(g * z, N) - 1].st)}">${on ? "✓ " : ""}${g}${open(g) ? ` <small class="rw new">+${FIRST_MAX}</small>` : ""}</button>`; }).join("")}</div>
      <button class="btn cta" data-act="cplay" data-r="${R.k}"><span>Type the capital, one at a time</span>${bt(sel.key)}</button>
      <button class="btn alt li" data-act="cmap" data-r="${R.k}"><span>Map: tap the capital</span>${bt(sel.all ? "map" : "map:" + sel.key)}</button>
      ${trButton("caps:" + R.k, "ctrouble", R.k)}
      <button class="btn ghost small" data-act="csee" data-r="${R.k}">See them all, pick trouble ones</button>${memo("chips", "caps" + R.k)}</div>`; // MEMORY HOOK
  }
  /* ---------- TROUBLE BOARDS ----------
     Items a learner keeps missing, picked by hand and practised on a board of their own. One board per category:
       S.trouble[key] = { ids: ["Alabama", ...], run: { Alabama: 2 } }   (run: right on the first try, in a row, on the trouble board)
     A category plugs in with TROUBLE_CATS[key] = { title, unit, mem(id), plays: [[act, label, run(button)]], back() }:
     the item ids are the category's own (capitals: the state or country), mem(id) is the memory.js item id, so reviews
     treat trouble items as weak. After GRAD right in a row an item is offered to graduate; it leaves only when the
     learner taps to take it off. Trouble rounds are practice: 1 carrot a day per board, never a best score. */
  const GRAD = 3;
  const TROUBLE_CATS = {};
  const trRec = (key) => { const t = K.S.trouble = K.S.trouble || {}, x = t[key] = t[key] || {}; x.ids = x.ids || []; x.run = x.run || {}; return x; };
  const trIds = (key) => ((((K.S && K.S.trouble) || {})[key] || {}).ids || []).slice();
  const trHas = (key, id) => trIds(key).includes(id);
  const trRun = (key, id) => (((((K.S && K.S.trouble) || {})[key] || {}).run || {})[id]) || 0;
  const trReady = (key) => trIds(key).filter((id) => trRun(key, id) >= GRAD);
  // Add or take off several at once. Both save and return how many changed.
  function trAdd(key, ids) { const x = trRec(key), add = ids.filter((id, i) => !x.ids.includes(id) && ids.indexOf(id) === i); add.forEach((id) => { x.ids.push(id); x.run[id] = 0; }); save(); return add.length; }
  function trRemove(key, ids) { const x = trRec(key), had = x.ids.length; x.ids = x.ids.filter((id) => !ids.includes(id)); ids.forEach((id) => delete x.run[id]); if (!x.ids.length) delete K.S.trouble[key]; save(); return had - x.ids.length; }
  // One first-try answer on the trouble board (only items on the board count). The caller saves. Returns the run.
  function trSeen(key, id, ok) { if (!trHas(key, id)) return 0; const x = trRec(key); x.run[id] = ok ? (x.run[id] || 0) + 1 : 0; return x.run[id]; }
  const trIsMem = (memId) => Object.keys(TROUBLE_CATS).some((k) => trIds(k).some((id) => TROUBLE_CATS[k].mem(id) === memId));
  const trDots = (n) => `<span class="tr-dots" title="${Math.min(n, GRAD)} of ${GRAD} right in a row">${Array.from({ length: GRAD }, (_, i) => `<i class="${i < n ? "on" : ""}"></i>`).join("")}</span>`;
  const trSay = (n, cat) => `${n} ${n === 1 ? cat.one : cat.unit}`;
  /* A list to pick items from, with Send and Take off buttons. rows: [{ id, q, a, missed }], o.more: rows folded under
     "The other N", o.pre(row): ticked at the start, o.dots: show trouble progress, o.off: label for taking off ("Graduate"),
     o.board: the rows are the board itself (progress dots only, no Send button).
     Returns { html, acts }: put html on the page and merge acts into setAct. It redraws itself in place. */
  function trPicker(key, rows, o = {}) {
    const cat = TROUBLE_CATS[key], all = rows.concat(o.more || []), byId = new Map(all.map((r) => [r.id, r])), sel = new Set(all.filter((r) => o.pre && o.pre(r)).map((r) => r.id));
    const row = (r) => { const on = sel.has(r.id), t = trHas(key, r.id);
      return `<button class="tr-row${on ? " on" : ""}${t ? " in" : ""}" data-act="trtog" data-id="${esc(r.id)}" aria-pressed="${on}">${icon(on ? "boxon" : "box", "1.35em")}<span class="tr-q">${esc(r.q)}${t && o.board ? trDots(trRun(key, r.id)) : t ? `<small class="tr-tag">${icon("trouble", "1em")} on the board${o.dots ? trDots(trRun(key, r.id)) : ""}</small>` : r.missed ? `<small class="tr-miss">missed</small>` : ""}</span><b class="tr-a">${esc(r.a)}</b></button>`; };
    const bar = () => { const ids = [...sel], add = ids.filter((id) => !trHas(key, id)).length, off = ids.length - add, miss = all.filter((r) => r.missed && !sel.has(r.id)).length;
      return `${miss ? `<button class="btn alt small" data-act="trmissed">Select all missed (${all.filter((r) => r.missed).length})</button>` : ""}
        ${ids.length ? `<button class="btn ghost small" data-act="trnone">Clear</button>` : ""}
        ${o.board ? "" : `<button class="btn small tr-send" data-act="trsend" ${add ? "" : "disabled"}>${icon("trouble")} ${add ? `Send ${add} to Trouble board` : "Send to Trouble board"}</button>`}
        ${off ? `<button class="btn ${o.board ? "" : "alt "}small tr-off" data-act="troff">${o.off ? `${o.off} ${off}` : `Take ${off} off the board`}</button>` : ""}`; };
    const paint = () => { const box = $(`#trPick-${o.id || "a"}`); if (!box) return;
      box.querySelectorAll(".tr-row").forEach((b) => { const r = byId.get(b.dataset.id); if (o.board && !trHas(key, b.dataset.id)) b.remove(); else if (r) b.outerHTML = row(r); }); // graduated rows leave the board's list
      if (o.board && !box.querySelector(".tr-row")) box.querySelector(".tr-list").innerHTML = `<p class="muted center">Your Trouble board is empty. Nice work.</p>`;
      box.querySelector(".tr-bar").innerHTML = bar(); if (o.after) o.after(); };
    const html = `<div class="tr-pick" id="trPick-${o.id || "a"}">
      <div class="tr-list">${rows.map(row).join("")}</div>
      ${o.more && o.more.length ? `<details class="tr-more"><summary>The other ${o.more.length}</summary><div class="tr-list">${o.more.map(row).join("")}</div></details>` : ""}
      <div class="tr-bar">${bar()}</div></div>`;
    const acts = {
      trtog: (b) => { const id = b.dataset.id; if (sel.has(id)) sel.delete(id); else sel.add(id); paint(); },
      trmissed: () => { all.forEach((r) => { if (r.missed) sel.add(r.id); }); paint(); },
      trnone: () => { sel.clear(); paint(); },
      trsend: () => { const n = trAdd(key, [...sel].filter((id) => !trHas(key, id))); sel.clear(); paint(); if (n) toast(`${trSay(n, cat)} on your Trouble board`); },
      troff: () => { const n = trRemove(key, [...sel].filter((id) => trHas(key, id))); sel.clear(); if (o.board) document.querySelectorAll(".tr-ready").forEach((e) => e.remove()); paint(); if (n) toast(`${trSay(n, cat)} off your Trouble board`); }
    };
    return { html, acts };
  }
  // The board's own page: its items with their progress, play buttons, and ticks to take items off.
  function trPage(key) {
    stopRec();
    const cat = TROUBLE_CATS[key], ids = trIds(key);
    if (!ids.length) return cat.back();
    const ready = trReady(key), items = cat.items(), rows = ids.map((id) => items.find((r) => r.id === id)).filter(Boolean);
    const pk = trPicker(key, rows, { pre: (r) => ready.includes(r.id), dots: true, board: true, off: "Graduate", id: "page", after: () => { if (!trIds(key).length) cat.back(); } });
    setAct(Object.assign({ quit: () => cat.back() }, pk.acts, Object.fromEntries(cat.plays.map(([a, , run]) => [a, run]))));
    show(`<div class="tr-page" style="--c:${cat.color}"><div class="topbar"><button class="x" data-act="quit" aria-label="Close">✕</button><div class="grow"><b>${esc(cat.title)}: Trouble board</b></div><span class="chip">${trSay(ids.length, cat)}</span></div>
      <div class="card tr-head"><p>The ones you keep missing, on their own. Get one right ${GRAD} times in a row and you can graduate it.${cat.mode ? ` <b>${cat.mode()}</b>` : ""}</p>
        <div class="tr-plays">${cat.plays.map(([a, label]) => `<button class="btn cta" data-act="${a}"><span>${label}</span><small>${trSay(ids.length, cat)}</small></button>`).join("")}</div></div>
      ${ready.length ? `<p class="tr-ready">${icon("boxon")} ${trSay(ready.length, cat)} ready to graduate. They're ticked: tap Graduate to take them off, or untick to keep them.</p>` : ""}
      <div class="card"><h3>On the board</h3>${pk.html}</div></div>`, "caps");
  }
  // The card button (hidden when the board is empty).
  function trButton(key, act, r) {
    const cat = TROUBLE_CATS[key], n = trIds(key).length, ready = trReady(key).length;
    return n ? `<button class="btn alt li tr-card" data-act="${act}" data-r="${r}"><span>${icon("trouble")} Trouble board</span>${rwSide(`<small>${trSay(n, cat)}${ready ? ` · ${ready} ready` : ""}</small>`, rwTag("trouble:" + key, true))}</button>` : "";
  }
  // The small toggle on the current item during a round.
  const trFlag = (key, id) => { const on = trHas(key, id); return `<button class="tr-flag${on ? " on" : ""}" data-act="trflag" aria-pressed="${on}" title="${on ? "On your Trouble board: tap to take it off" : "Put this on your Trouble board"}">${icon("trouble")}<span>${on ? "On trouble board" : "Trouble"}</span></button>`; };
  // End of a trouble round: carrots (practice), progress, and the offer to graduate.
  function trEnd(key, list, clean, total, secs, again) {
    const cat = TROUBLE_CATS[key], pct = Math.round((clean / Math.max(1, total)) * 100);
    const reward = payCarrots("trouble:" + key, "again", clean / Math.max(1, total)); save();
    const rows = list.filter((c) => trHas(key, c.id)), ready = trReady(key);
    const pk = trPicker(key, rows, { pre: (r) => ready.includes(r.id), dots: true, board: true, off: "Graduate", id: "end" });
    setAct(Object.assign({ again: () => (trIds(key).length ? again() : cat.back()), board: () => trPage(key), home: () => cat.back() }, pk.acts));
    show(endCard({ face: faceOf(pct), score: `${pct}%`, title: `${esc(cat.title)} · Trouble board`,
      line: `${clean} of ${total} on the first try · ${mmss(secs)}`, reward,
      missed: (ready.length ? `<p class="tr-ready">${icon("boxon")} ${trSay(ready.length, cat)} right ${GRAD} times in a row. Graduate ${ready.length === 1 ? "it" : "them"} off the board? Untick any you want to keep.</p>` : "")
        + (rows.length ? missCard("Your Trouble board", pk.html) : `<p class="center muted">Your Trouble board is empty. Nice work.</p>`),
      again: rows.length ? ["again", "Play it again"] : null, next: rows.length ? ["board", "See the Trouble board →"] : null }), "summary");
    endFx(pct, false);
  }
  // Capitals plug in here: one board for the US, one for Europe.
  Object.values(CAPREG).forEach((R) => {
    TROUBLE_CATS["caps:" + R.k] = { side: "geo", title: R.title, unit: R.unit, one: R.one, color: "#5b21b6", mem: (id) => R.mem + id,
      items: () => R.list.map((c) => ({ id: c.st, q: c.st, a: c.cap })),
      mode: () => (CS(R).hard ? "Hard: no hints." : "Easy: hints after a miss."),
      plays: [["trtype", "Type the capital", () => capPlay(R, null, true)], ["trmap", "On the map", (b) => openMap(R, b, true)]],
      back: () => home() };
  });

  function capSee(R) {
    const key = "caps:" + R.k, pk = trPicker(key, TROUBLE_CATS[key].items(), { dots: true, id: "see" });
    setAct(Object.assign({ quit: () => home() }, pk.acts));
    show(`<div style="--c:#5b21b6"><div class="topbar"><button class="x" data-act="quit" aria-label="Close">✕</button><div class="grow"><b>${R.see}</b></div></div>
      <p class="small muted tr-how">Tap the ones you keep missing, then send them to your Trouble board.</p>
      <div class="card">${pk.html}</div></div>`, "caps");
  }
  // only: practise just these (the missed ones); tb: play the Trouble board.
  function capPlay(R, only, tb) {
    stopRec();
    const key = "caps:" + R.k;
    if (tb) { only = R.list.filter((c) => trHas(key, c.st)); if (!only.length) return home(); }
    const cs = CS(R), hard = !!cs.hard, sel = capSel(R), list = only || sel.list, back = "It'll come back in a moment.";
    typeRound({ id: "ca", color: "#5b21b6", items: list, chip: `${hard ? "Hard · " : ""}${tb ? "Trouble board" : only ? "Practice" : sel.name}`, label: "What's the capital of",
      prompt: `<div class="tr-prow"><div class="prompt" id="caSt" style="margin-bottom:6px"></div><span id="caFlag"></span></div>`,
      caps: "words", ph: "Type the capital…", start: "Type it and press Enter.", show: "Show me", back, wait: [1100, 2400],
      ask: (c) => { $("#caSt").textContent = c.st; $("#caFlag").innerHTML = trFlag(key, c.st); },
      judge: (v, c) => { const r = checkTyped(deaccent(v), c.alts.map(deaccent)); return r === "ok" || r === "close" ? [r, r === "ok" ? "Right!" : `Close enough! It's spelled <b>${esc(c.cap)}</b>.`] : [r]; },
      hint: (c, t) => `Not quite. ${triesLeft(3 - t)}${hard ? "" : `. Starts with “${esc(c.cap.slice(0, t))}”`}`,
      seen: (c, ok, q) => { memo("seen", "caps" + R.k, c.st, { ok }); /* MEMORY HOOK */ if (tb && !q.counted) { q.counted = true; trSeen(key, c.st, ok); } },
      answer: (c, ok) => `<b class="${ok ? "ok" : "no"}">${esc(c.cap)}</b>`,
      acts: (cur, inp) => ({ trflag: () => { const c = cur(); if (!c) return; if (trHas(key, c.st)) trRemove(key, [c.st]); else trAdd(key, [c.st]); $("#caFlag").innerHTML = trFlag(key, c.st); inp.focus(); } }),
      end: ({ clean, total, missed, run, t0 }) => {
        const bk = sel.key + (hard ? ":hard" : ""), { secs, pct, prev, better } = result(cs.bests, bk, clean, total, t0, !only);
        if (tb) return trEnd(key, list.map((c) => ({ id: c.st, q: c.st, a: c.cap })), clean, total, secs, () => capPlay(R, null, true));
        memo("done", "caps" + R.k, bk, { pct, secs, prev, better, all: !only }); // MEMORY HOOK
        geoRound(); const reward = geoReward("caps" + R.k + ":" + bk, prev, pct, only);
        const pk = capPicker(R, list, missed);
        setAct(Object.assign({ again: () => capPlay(R), missed: () => capPlay(R, missed), board: () => trPage(key), home: () => home(), nextmap: (b) => openMap(R, b) }, pk.acts));
        show(endCard({ face: faceOf(pct), score: `${pct}%`, title: `${hard ? "Hard · " : ""}${only ? "Practice" : sel.name}`, prev: only ? null : prev, better, reward,
          line: `${clean} of ${total} on the first try · ${mmss(secs)}${run.best >= 3 ? ` · ${run.best} in a row` : ""}`,
          missed: capPick(R, list, missed, pk), again: ["again", `All ${sel.list.length} again`], next: ["nextmap", "Next: on the map →"],
          more: `<span id="trEndBtn">${trButton(key, "board", R.k)}</span>` }), "summary");
        endFx(pct, better && prev);
      } });
  }

  // End of a capitals round: the missed ones ticked, the rest of the round folded away, ready to send to the Trouble board.
  function capPicker(R, list, missed) {
    const key = "caps:" + R.k, row = (c) => ({ id: c.st, q: c.st, a: c.cap, missed: missed.includes(c) });
    return trPicker(key, missed.map(row), { more: list.filter((c) => !missed.includes(c)).map(row), pre: (r) => r.missed && !trHas(key, r.id), id: "end",
      after: () => { const b = $("#trEndBtn"); if (b) b.innerHTML = trButton(key, "board", R.k); } });
  }
  const capPick = (R, list, missed, pk) => missCard(missed.length ? "To remember" : "This round", `<p class="small muted tr-how">${missed.length ? "The ones you missed are ticked. Send them to your Trouble board to practise them on their own." : "Tap any you want on your Trouble board."}</p>${pk.html}`, "missed", missed.length);
  // A type-or-say game's mic button, for presListen: what was heard, and the mic going on or off.
  const micHooks = (id, inp, msg, ph, ask) => ({
    heard: (t, final) => msg(`I heard “${esc(t.length > 34 ? "…" + t.slice(-34) : t)}”${final ? " Try again" : ""}`),
    state: (on, why) => { const m = $(id); if (!m) return; m.classList.toggle("rec", on); m.setAttribute("aria-pressed", on); inp.placeholder = on ? "Listening…" : ph; if (on) { inp.blur(); msg(ask); } else msg(why || "Mic off"); }
  });
  // Both maps are installed for offline use. Parse the paths only on demand.
  function openMap(R, button, tb) {
    if (R.map()) return capMap(R, tb);
    const script = document.createElement("script");
    script.src = R.file;
    button.disabled = true;
    script.onload = script.onerror = () => {
      script.remove();
      if (!button.isConnected) return;
      button.disabled = false;
      if (R.map()) capMap(R, tb);
      else toast("The map couldn't load. Try again.");
    };
    document.head.append(script);
  }
  function capMap(R, tb) {
    stopRec();
    const key = "caps:" + R.k;
    if (tb && !R.list.some((c) => trHas(key, c.st))) return home();
    const MAP = R.map(), M = MAP.c, cs = CS(R), hard = !!cs.hard, sel = capSel(R), list = (tb ? R.list.filter((c) => trHas(key, c.st)) : sel.list).filter((c) => M[c.st]), queue = shuffle(list.slice()).map((c) => ({ c, tries: 0 })), total = queue.length, missed = [], t0 = Date.now();
    let clean = 0, n = 0, over = false, run = 0, bestRun = 0;
    show(`<div style="--c:#5b21b6"><div class="pb-head" id="pbHead"><div class="pb-headin"><div class="topbar"><button class="x" data-act="quit" aria-label="Close">✕</button>
      <div class="bar"><i id="cmBar" style="width:0%"></i></div><span class="chip">${hard ? "Hard · " : ""}Map${tb ? " · Trouble board" : sel.all ? "" : " · " + sel.name}</span></div>
      <div class="row spread small"><span class="ex-label" style="margin:0">Tap the capital</span><span class="cm-runrow"><span class="cm-run" id="cmRun"></span><span class="muted" style="white-space:nowrap" id="cmCount"></span></span></div>
      <div class="pb-whorow"><div class="who" id="cmWho"></div><span id="cmFlag"></span><button class="pb-skip" id="cmSkip" data-act="skip">Skip ➜</button></div>
      <div class="small muted" id="cmMsg">&nbsp;</div></div></div><div id="pbSpace"></div>
      <div class="cm-wrap cm-wrap-${R.k}" id="cmWrap" style="--ar:${(MAP.w / MAP.h).toFixed(3)}"><svg class="cm-map cm-${R.k}" id="cmMap" viewBox="0 0 ${MAP.w} ${MAP.h}" role="img" aria-label="Map">${MAP.bg ? `<rect class="cm-sea" x="-2000" y="-2000" width="${MAP.w + 4000}" height="${MAP.h + 4000}"/><path class="cm-bg" d="${MAP.bg}"/>` : ""}
        ${R.list.filter((c) => M[c.st]).map((c) => `<path class="cm-st${list.includes(c) ? "" : " off"}" data-st="${esc(c.st)}" d="${M[c.st].d}"/>`).join("")}
        <g id="cmFx"></g>
        ${list.map((c) => `<circle class="cm-dot" data-st="${esc(c.st)}" cx="${M[c.st].x}" cy="${M[c.st].y}" r="7"/>`).join("")}</svg>
        <div class="cm-zoom"><button data-act="zin" aria-label="Zoom in">+</button><button data-act="zout" aria-label="Zoom out">−</button><button data-act="zreset" aria-label="Reset zoom">⟲</button></div>
        <div class="cm-tip" id="cmTip">Pinch or Ctrl + scroll to zoom</div></div></div>`, "block");
    const svg = $("#cmMap"), wrap = $("#cmWrap"), fx = $("#cmFx"), msg = (t) => { const m = $("#cmMsg"); if (m) m.innerHTML = t; };
    const dot = (st) => svg.querySelector(`.cm-dot[data-st="${st}"]`), shape = (st) => svg.querySelector(`.cm-st[data-st="${st}"]`);
    const fit = pinHead(false);
    setTimeout(() => { const t = $("#cmTip"); if (t) t.classList.add("gone"); }, 3500);
    // zoom and pan by moving the viewBox
    const W = MAP.w, H = MAP.h, vb = { x: 0, y: 0, w: W, h: H };
    const k = () => W / vb.w;
    const apply = () => {
      vb.w = Math.min(W, Math.max(W / 8, vb.w)); vb.h = vb.w * H / W;
      vb.x = Math.min(W - vb.w, Math.max(0, vb.x)); vb.y = Math.min(H - vb.h, Math.max(0, vb.y));
      svg.setAttribute("viewBox", `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
      const r = 7 / Math.pow(k(), 0.55); svg.style.setProperty("--r", r); svg.querySelectorAll(".cm-dot").forEach((d) => d.setAttribute("r", r));
      wrap.classList.toggle("zoomed", k() > 1.01);
    };
    const toMap = (cx, cy) => { const b = svg.getBoundingClientRect(); return { x: vb.x + (cx - b.left) / b.width * vb.w, y: vb.y + (cy - b.top) / b.height * vb.h }; };
    const zoomAt = (f, cx, cy) => { const p = toMap(cx, cy), nw = Math.min(W, Math.max(W / 8, vb.w / f)), s = nw / vb.w; vb.x = p.x - (p.x - vb.x) * s; vb.y = p.y - (p.y - vb.y) * s; vb.w = nw; apply(); };
    const zoomMid = (f) => { const b = svg.getBoundingClientRect(); zoomAt(f, b.left + b.width / 2, b.top + b.height / 2); };
    svg.addEventListener("wheel", (e) => {
      if (e.ctrlKey || e.metaKey) { e.preventDefault(); zoomAt(Math.exp(-Math.max(-50, Math.min(50, e.deltaY)) * 0.01), e.clientX, e.clientY); return; }
      if (k() > 1.01) { e.preventDefault(); const b = svg.getBoundingClientRect(); vb.x += e.deltaX / b.width * vb.w; vb.y += e.deltaY / b.height * vb.h; apply(); }
    }, { passive: false });
    // Safari trackpad pinch
    let gs0 = 1; svg.addEventListener("gesturestart", (e) => { e.preventDefault(); gs0 = 1; });
    svg.addEventListener("gesturechange", (e) => { e.preventDefault(); zoomAt(e.scale / gs0, e.clientX, e.clientY); gs0 = e.scale; });
    // drag to move, two fingers to pinch; a tap that didn't move counts as a tap
    const pts = new Map(); let moved = false, pinch0 = 0;
    svg.addEventListener("pointerdown", (e) => { pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = false; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); } });
    svg.addEventListener("pointermove", (e) => {
      const p = pts.get(e.pointerId);
      if (!p) return hover(e);
      if (pts.size === 2) { const o = [...pts.entries()].find(([id]) => id !== e.pointerId)[1], d = Math.hypot(e.clientX - o.x, e.clientY - o.y); if (pinch0) zoomAt(d / pinch0, (e.clientX + o.x) / 2, (e.clientY + o.y) / 2); pinch0 = d; moved = true; }
      else if (k() > 1.01 && (moved || Math.hypot(e.clientX - p.x, e.clientY - p.y) > 6)) { if (!moved) svg.setPointerCapture(e.pointerId); moved = true; const b = svg.getBoundingClientRect(); vb.x -= (e.clientX - p.x) / b.width * vb.w; vb.y -= (e.clientY - p.y) / b.height * vb.h; apply(); }
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    });
    const up = (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinch0 = 0; };
    svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
    svg.addEventListener("touchmove", (e) => { if (e.touches.length > 1 || k() > 1.01) e.preventDefault(); }, { passive: false });
    // the dot nearest the pointer, if it's close enough
    const near = (cx, cy) => { const p = toMap(cx, cy); let best = null, bd = 1e9; list.forEach((c) => { const m = M[c.st], d = (m.x - p.x) ** 2 + (m.y - p.y) ** 2; if (d < bd) { bd = d; best = c; } }); const lim = 40 / k(); return bd <= lim * lim ? best : null; };
    let hov = null;
    const hover = (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      const c = near(e.clientX, e.clientY), d = c && dot(c.st);
      if (d === hov) return;
      if (hov) { hov.classList.remove("hov"); shape(hov.dataset.st).classList.remove("hov"); }
      hov = d; if (d) { d.classList.add("hov"); shape(c.st).classList.add("hov"); d.parentNode.appendChild(d); }
      svg.style.cursor = d ? "pointer" : k() > 1.01 ? "grab" : "default";
    };
    svg.addEventListener("pointerleave", () => { if (hov) { hov.classList.remove("hov"); shape(hov.dataset.st).classList.remove("hov"); hov = null; } });
    const ring = (c, cls) => { const m = M[c.st], r = 7 / Math.pow(k(), 0.55); fx.insertAdjacentHTML("beforeend", `<circle class="cm-ring ${cls}" cx="${m.x}" cy="${m.y}" r="${r}" style="--r2:${r * 5}px"/>`); const el = fx.lastChild; setTimeout(() => el.remove(), 900); };
    const plus = (c, text) => { const m = M[c.st], s = 1 / Math.pow(k(), 0.8); fx.insertAdjacentHTML("beforeend", `<text class="cm-plus" x="${m.x}" y="${m.y - 14 * s}" style="font-size:${22 * s}px">${text}</text>`); const el = fx.lastChild; setTimeout(() => el.remove(), 1000); };
    const glow = () => { const q = queue[0]; if (q.tries < 3) return; const d = dot(q.c.st); d.classList.add("hint"); d.parentNode.appendChild(d); msg(`It's in <b>${esc(q.c.st)}</b>, tap the blinking dot`); };
    const showRun = () => { const el = $("#cmRun"); el.textContent = run >= 2 ? `${run} in a row` : ""; el.classList.toggle("hot", run >= 5); el.classList.remove("bump"); void el.offsetWidth; if (run >= 2) el.classList.add("bump"); };
    const ask = () => {
      svg.querySelectorAll(".hint").forEach((d) => d.classList.remove("hint"));
      const c = queue[0].c, who = $("#cmWho"); who.innerHTML = `${esc(c.cap)}${hard ? "" : `<span class="small" style="display:block;font-weight:600">${esc(c.st)}</span>`}`;
      who.classList.remove("cm-in"); void who.offsetWidth; who.classList.add("cm-in"); $("#cmFlag").innerHTML = trFlag(key, c.st);
      $("#cmCount").textContent = `${n}/${total} · ${clean} right`; $("#cmBar").style.width = Math.round((n / total) * 100) + "%"; $("#cmSkip").hidden = queue.length < 2;
      fit(); glow();
    };
    svg.addEventListener("click", (e) => {
      if (over || moved) return;
      const best = near(e.clientX, e.clientY); if (!best) return;
      const q = queue[0];
      if (best !== q.c) {
        q.tries++; run = 0; showRun(); cue(false);
        const d = dot(best.st); d.classList.remove("no"); void d.getBBox(); d.classList.add("no"); setTimeout(() => d.classList.remove("no"), 600); ring(best, "bad");
        const h = $("#pbHead"); h.classList.remove("cm-shake"); void h.offsetWidth; h.classList.add("cm-shake");
        if (q.tries >= 3) glow(); else msg(`That's ${esc(best.cap)}, ${esc(best.st)}. ${triesLeft(3 - q.tries)}`);
        return;
      }
      queue.shift(); n++; const ok = !q.tries; if (ok) { clean++; run++; bestRun = Math.max(bestRun, run); } else missed.push(q.c);
      memo("seen", "caps" + R.k, q.c.st, { ok, easy: true }); // MEMORY HOOK
      if (tb) trSeen(key, q.c.st, ok);
      const d = dot(q.c.st); d.classList.remove("hint", "hov"); d.classList.add(ok ? "ok" : "help", "pop"); shape(q.c.st).classList.add(ok ? "ok" : "help");
      ring(q.c, ok ? "good" : "meh"); cue(true, ok ? run : 1); if (ok) plus(q.c, run >= 3 ? `+1 ×${run}` : "+1");
      showRun();
      if (ok && run > 0 && run % 10 === 0) { confetti(50); msg(`<b>${run} in a row!</b> On fire`); }
      else msg(ok ? `${["Right!", "Nice!", "Yes!", "Got it!", "Boom!"][Math.floor(Math.random() * 5)]} ${esc(q.c.cap)}, ${esc(q.c.st)}` : `${esc(q.c.cap)}, ${esc(q.c.st)}`);
      if (queue.length) return ask();
      $("#cmBar").style.width = "100%"; over = true; setTimeout(() => { if (svg.isConnected) end(); }, 1000);
    });
    const end = () => {
      const bk = (sel.all ? "map" : "map:" + sel.key) + (hard ? ":hard" : ""), { secs, pct, prev, better } = result(cs.bests, bk, clean, total, t0, !tb);
      if (tb) return trEnd(key, list.map((c) => ({ id: c.st, q: c.st, a: c.cap })), clean, total, secs, () => capMap(R, true));
      geoRound(); const reward = geoReward("caps" + R.k + ":" + bk, prev, pct, false);
      memo("done", "caps" + R.k, bk, { pct, secs, prev, better }); // MEMORY HOOK
      const pk = capPicker(R, list, missed);
      setAct(Object.assign({ again: () => capMap(R), missed: () => capPlay(R, missed), board: () => trPage(key), home: () => home(), nexttype: () => capPlay(R) }, pk.acts));
      show(endCard({ face: faceOf(pct), score: `${pct}%`, title: `${hard ? "Hard · " : ""}Map${sel.all ? "" : " · " + sel.name}`, prev, better, reward,
        line: `${clean} of ${total} on the first try · ${mmss(secs)}${bestRun >= 3 ? ` · longest streak ${bestRun}` : ""}`,
        missed: capPick(R, list, missed, pk), again: ["again", "Play the map again"], next: ["nexttype", "Next: type them →"],
        more: `<span id="trEndBtn">${trButton(key, "board", R.k)}</span>` }), "summary");
      endFx(pct, better && prev);
    };
    setAct({ skip: () => { if (over || queue.length < 2) return; queue.push(queue.shift()); run = 0; showRun(); msg("&nbsp;"); ask(); },
      trflag: () => { if (over || !queue.length) return; const st = queue[0].c.st; if (trHas(key, st)) trRemove(key, [st]); else trAdd(key, [st]); $("#cmFlag").innerHTML = trFlag(key, st); },
      zin: () => zoomMid(1.6), zout: () => zoomMid(1 / 1.6), zreset: () => { vb.x = 0; vb.y = 0; vb.w = W; apply(); },
      quit: () => { if (n === 0 || confirm("Leave the map? Your progress on it won't be saved.")) { over = true; home(); } } });
    apply(); ask();
  }
  function geoStats() {
    const days = geoDays(), ps = PS(), fs = FS(), best = ps.best || {};
    const dots = Array.from({ length: 14 }, (_, i) => { const k = addDays(today(), i - 13); return `<i class="${days[k] ? "on" : ""}" title="${k}"></i>`; }).join("");
    const list = (rows) => `<ul class="list">${rows.map(([nm, v]) => `<li class="row spread"><span>${nm}</span><b>${v}</b></li>`).join("")}</ul>`;
    const modes = (get, defs) => [].concat(...defs.map(([k, nm]) => [[k, nm], [k + ":hard", nm + ", hard"]])).map(([k, nm]) => [nm, get(k)]).filter((x) => x[1]).map(([nm, x]) => [nm, `${x.pct}%`]);
    const pr = modes((k) => best[k], [["1-" + PRES.length, "Full board"]].concat(PB_RANGES.map(([a, b]) => [a + "-" + b, `Board ${a}–${b}`]), [["type", "All in order"], ["rand", "Random number"]]));
    const st = ps.items, known = PRES.filter((p) => st[p.id]).length, strong = PRES.filter((p) => st[p.id] && st[p.id].box >= 4).length;
    const weak = PRES.filter((p) => st[p.id] && st[p.id].wrong > 0).sort((a, b) => st[b.id].wrong - st[a.id].wrong).slice(0, 6);
    const none = `<p class="small muted" style="margin:6px 0 0">Not played yet.</p>`;
    setAct({});
    show(`${band("Progress", "")}${memo("statsCard")}${streakRow(days)}
      <div class="card"><div class="hart">${art("calendar")}<b>Last 14 days</b></div><div class="dots" style="margin-top:8px">${dots}</div></div>
      ${Object.values(CAPREG).map((R) => { const b = CS(R).bests, ks = Object.keys(b).sort((x, y) => (x.endsWith(":hard") - y.endsWith(":hard")) || (x.startsWith("map") - y.startsWith("map")) || x.localeCompare(y)); return `<div class="card"><h3>${R.title}, best scores</h3>${ks.length ? list(ks.map((k) => [capName(R, k.replace(/:hard$/, "")) + (k.endsWith(":hard") ? ", hard" : ""), `${b[k].pct}%`])) : none}</div>`; }).join("")}
      <div class="card"><h3>US Presidents, best scores</h3>${pr.length ? list(pr) : none}${known ? `<p class="small muted" style="margin:10px 0 0">Typing practice: ${known} of ${PRES.length} started, ${strong} strong</p>` : ""}</div>
      ${FLAG_SETS.concat(Array.from(new Set(Object.keys(fs.bests).map((k) => k.split(":")[0]))).filter((k) => !FLAG_SETS.some((g) => g.key === k)).sort((a, b) => !!LOOKS[a] - !!LOOKS[b]).map(flagGroup)).map((g) => { const f = modes((k) => fs.bests[g.key + ":" + k], [["one", "One flag pops up"], ["tap", "Tap the right flag"], ["type", "Type each flag"]]); return `<div class="card"><h3>Flags: ${g.name}</h3>${f.length ? list(f) : none}</div>`; }).join("")}
      ${weak.length ? `<div class="card"><h3>Presidents to practice</h3><ul class="list">${weak.map((p) => `<li><img class="pres-thumb" src="${presPic(p)}" alt="">${p.n}: <b>${esc(p.name)}</b> <span class="muted small">(${st[p.id].wrong} miss${st[p.id].wrong === 1 ? "" : "es"})</span></li>`).join("")}</ul></div>` : ""}`, "stats");
  }

  const w = (f) => (...a) => { geoData(); return f(...a); }; // the data are built the first time they're needed
  return {
    home: w(geoHome), stats: w(geoStats), islandInfo: w(geoIslandInfo), game: w(geoGame), geoReward: w(geoReward), geoThings: w(geoThings),
    // Today's carrots still to earn: each game, and each trouble board with something on it (practice, 1 a day).
    grabs: w((add) => { geoThings().forEach((done, k) => add(k, done)); Object.keys(TROUBLE_CATS).forEach((k) => { if (TROUBLE_CATS[k].side === K.side() && trIds(k).length) add("trouble:" + k, true); }); }),
    get PRES() { geoData(); return PRES; }, get PB_RANGES() { geoData(); return PB_RANGES; },
    get FLAG_SETS() { geoData(); return FLAG_SETS; }, get FLAGS() { geoData(); return FLAGS; }, get LOOKS() { geoData(); return LOOKS; },
    PS, presPic, presTyped: w(presTyped), presHeard: w(presHeard), ordinal, presBoard: w(presBoard), FS, flagPic, flagTyped: w(flagTyped), flagHeard: w(flagHeard),
    flagParts: w((k) => flagParts(k).map((g) => g.key)), flagStart: w(flagStart), CAPS, EUCAPS, AFCAPS, CAPREG, CS, capSize, capPlay, isTrouble: trIsMem,
    trouble: { GRAD, CATS: TROUBLE_CATS, ids: trIds, has: trHas, run: trRun, ready: trReady, add: trAdd, remove: trRemove, seen: trSeen, isMem: trIsMem, page: trPage },
  };
};
