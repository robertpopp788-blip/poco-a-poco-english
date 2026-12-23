/* Poco a Poco English - app logic.
   Spaced repetition (review) + adaptive daily load (progressive overload). */
(function () {
  "use strict";
  let C = window.CONTENT; // the open side's lessons: CONTENT (English) or ES_CONTENT (Spanish), swapped by useSide()
  const KEY = "pocoapoco.v1";
  const SKILLS = ["grammar", "translate", "speaking"]; // today's mini lessons
  // Saved progress is kept for every skill. The Word House (vocab) and Book Tower (reading) lessons are gone, their progress stays.
  const ALL_SKILLS = ["vocab", "grammar", "reading", "speaking", "translate"];
  /* ---------- drawings: icons, the parrot, the papel picado banner ---------- */
  const IC = {
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    vocab: '<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1z"/><path d="M12 6v14"/>',
    grammar: '<path d="M5 9h4a2 2 0 1 1 4 0h5v4a2 2 0 1 1 0 4v3H5z"/>',
    reading: '<path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 15h7"/>',
    translate: '<path d="M3 5h9M7.500 3v2M5 5c.500 3 2.500 5.500 6 6.500M10 5c-.500 3-2.500 5.500-6.500 7"/><path d="M12 21l4.500-10 4.500 10M13.500 17.500h6"/>',
    speaking: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    sound: '<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>',
    trouble: '<path d="M5 21V4"/><path d="M5 4h12l-2.500 4.500L17 13H5"/>',
    box: '<rect x="4" y="4" width="16" height="16" rx="4"/>',
    boxon: '<rect x="4" y="4" width="16" height="16" rx="4" fill="currentColor"/><path d="M8 12.300l2.800 2.800L16.200 9" stroke="#fff"/>',
    fire: '<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 2 1 2 1-2 0-5 2-8z" fill="currentColor"/>',
    island: '<path d="M3 20c2-1.500 4-1.500 6 0s4 1.500 6 0 4-1.500 6 0"/><path d="M12 17c0-4 0-7 1-10"/><path d="M13 7c-2-2-5-2-7 0 2 0 4 0 5 1M13 7c1-2 4-3 6-2-2 1-3 1-4 2M13 7c3 0 5 2 5 4-2-1-3-2-5-3"/>'
    , back: '<path d="M15 5l-7 7 7 7"/>',
    down: '<path d="M6 9l6 6 6-6"/>',
    today: '<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2M12 19.500v2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M2.500 12h2M19.500 12h2M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400"/>',
    learn: '<path d="M4 19V6a2 2 0 0 1 2-2h13v13H6a2 2 0 0 0-2 2zm0 0a2 2 0 0 0 2 2h13"/><path d="M9 8.500h6"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5c0 2 1 4 3 4M16 6h3c0 2-1 4-3 4M12 13v5M8 20.500h8"/>',
    me: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
    bolt: '<path d="M13 2.500L4.500 14H11l-1 7.500L19.500 10H13z"/>',
    boards: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
    landmark: '<path d="M3 9.500l9-6 9 6M5 10v8M9.500 10v8M14.500 10v8M19 10v8M3 21h18"/>',
    pin: '<path d="M12 21s-7-6.500-7-12a7 7 0 0 1 14 0c0 5.500-7 12-7 12z"/><circle cx="12" cy="9" r="2.500"/>',
    flag: '<path d="M5 21V4"/><path d="M5 4c4-2 7 2 14 0v9c-7 2-10-2-14 0"/>',
    twins: '<rect x="2.500" y="6" width="8.500" height="12" rx="2"/><rect x="13" y="6" width="8.500" height="12" rx="2"/>',
    check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
    swap: '<path d="M7 7h13l-3.500-3.500M17 17H4l3.500 3.500"/>',
    friends: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c.800-3.500 3.400-5 6.500-5s5.700 1.500 6.500 5M16 4.500a3.500 3.500 0 0 1 0 7M18.500 15c1.800.700 2.700 2.300 3 5"/>',
    bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
    cloud: '<path d="M7 18a5 5 0 0 1-.500-9.980A6 6 0 0 1 18 9a4.500 4.500 0 0 1-.500 9z"/>',
    pot: '<path d="M4 11h16v3a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6zM2 11h2M20 11h2M9 7q-1-2 0-4M12 7q-1-2 0-4M15 7q-1-2 0-4"/>',
    sprout: '<path d="M12 21v-9M12 12c0-4-3-6-7-6 0 4 3 6 7 6zM12 10c0-3.500 2.500-5.500 7-5.500 0 3.500-2.500 5.500-7 5.500z"/>',
    barn: '<path d="M3 21V10l9-6 9 6v11z"/><path d="M9 21v-6h6v6M9 15l6 6M15 15l-6 6"/>',
    paw: '<circle cx="6" cy="11" r="2"/><circle cx="10" cy="6.500" r="2"/><circle cx="14" cy="6.500" r="2"/><circle cx="18" cy="11" r="2"/><path d="M8 18c0-3 2-5 4-5s4 2 4 5c0 2-2 2.500-4 2.500S8 20 8 18z"/>',
    bag: '<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    sliders: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>'
  };
  const icon = (k, size) => `<svg class="ic" width="${size || "1.15em"}" height="${size || "1.15em"}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;
  const carrot = `<svg class="eco-carrot" viewBox="0 0 36 36" aria-hidden="true">
    <path fill="#58bc76" stroke="#36895a" stroke-width="1.5" d="M20 14C15 3 22 1 23 9C27-2 35 2 27 10C36 6 37 14 23 16Z"/>
    <path fill="#ff983f" stroke="#d86136" stroke-width="1.8" d="M4 32C1 29 10 12 15 10C22 7 30 16 25 22C21 27 7 35 4 32Z"/>
    <path fill="none" stroke="#e76b32" stroke-width="2" stroke-linecap="round" d="M11 15l4 3m6 7-3-3m-12 2 3 2"/>
    <path stroke="#ffd08b" stroke-width="2.5" stroke-linecap="round" d="M16 13q2-1 4 1"/></svg>`;
  // mood: "happy" = smiling eye
  const parrot = (w, mood) => `<img class="parrot" width="${w}" src="art/${isGeo() || isEs() ? "parrot" : "cozy/bunny"}${mood === "happy" ? "-happy" : ""}.png" alt="">`; // the English side has a bunny
  // Top of every results screen. face: "star", "good" or "try".
  const finArt = (face) => `<div class="finart pop">${face === "star" ? Array.from({ length: 14 }, (_, i) => `<i style="left:${(i * 37) % 100}%;top:${(i * 53) % 88}%;--d:${(i * 47) % 360}deg"></i>`).join("") : ""}${parrot(124, face === "star" ? "happy" : "")}</div>`;
  const art = (name, cls) => `<img class="art ${cls || ""}" src="art/${name}.jpg" alt="">`; // drawings in /art
  const band = (en, es) => `<div class="band"><h1>${en}</h1><div class="es">${es}</div></div>`;

  const META = {
    vocab: { icon: icon("vocab"), name: "Vocabulary", es: "Vocabulario", noun: "words" },
    grammar: { icon: icon("grammar"), name: "Grammar", es: "Gramática", noun: "grammar questions" },
    reading: { icon: icon("reading"), name: "Reading", es: "Lectura", noun: "stories" },
    speaking: { icon: icon("speaking"), name: "Speaking", es: "Pronunciación", noun: "speaking phrases" },
    translate: { icon: icon("translate"), name: "Translate", es: "Traducir", noun: "paragraphs" }
  };
  // Review spacing (days) by "box". Each correct answer moves an item up one box.
  const INTERVALS = [0, 1, 3, 7, 14, 30, 60, 120];
  const START_LOAD = { vocab: 3, grammar: 3, reading: 1, speaking: 2, translate: 1 }; // new items per mini-session
  const MAX_LOAD = { vocab: 8, grammar: 7, reading: 1, speaking: 5, translate: 1 };
  const DUE_CAP = { vocab: 8, grammar: 6, reading: 1, speaking: 4, translate: 1 };   // max review items per mini-session
  const PRACTICE_N = { vocab: 8, grammar: 6, reading: 1, speaking: 4, translate: 1 };

  /* The Translate lesson: one short paragraph in the language being learned, to write in your own language.
     PARAS sentences are [spanish, english]; ES_PARAS sentences are [english, "spanish | other good versions"].
     So the model translation is always each sentence's first part. The id is the paragraph's place in its file, so it stays put. */
  function transItems(es) {
    return ((es ? window.ES_PARAS : window.PARAS) || []).map((p, n) => p && Array.isArray(p.s) && {
      id: (es ? "etp" : "tp") + n, lvl: p.lvl, title: p.title, kind: "translate",
      text: p.s.map((x) => String(x[1]).split(" | ")[0].trim()).join(" "), model: p.s.map((x) => x[0]).join(" ")
    }).filter(Boolean).sort((a, b) => a.lvl - b.lvl);
  }
  // A side's lessons are made ready the first time they are there (index.html may load each side's files only when it opens).
  function prep(c) {
    if (!c || c.translate) return;
    c.translate = transItems(c === window.ES_CONTENT);
    ALL_SKILLS.forEach((k) => c[k].forEach((it, i) => (it.i = i)));
  }

  /* ---------- tiny helpers ---------- */
  const $ = (s, el) => (el || document).querySelector(s);
  const appEl = $("#app");
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const pad = (n) => String(n).padStart(2, "0");
  const dkey = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const today = () => dkey(new Date());
  const addDays = (k, n) => { const [y, m, d] = k.split("-").map(Number); return dkey(new Date(y, m - 1, d + n)); };
  const PRAISE = ["Nice!", "Correct!", "You got it!", "Great!", "Perfect!", "Exactly!", "Muy bien!"];
  /* ---------- MEMORY HOOKS: memory.js (quick checks, medals, achievements) listens through POCO_APP.mem. Each hook is one
     call marked "MEMORY HOOK"; without memory.js they do nothing. ---------- */
  const memo = (f, ...a) => { try { const m = window.POCO_APP && window.POCO_APP.mem; return (m && m[f] && m[f](...a)) || ""; } catch (e) { console.error("memory", e); return ""; } };
  /* ---------- MISSION HOOKS: missions.js (daily and weekly missions) listens through window.MISSIONS. Each hook is one call
     marked "MISSION HOOK"; without missions.js they do nothing. Board end screens reach it through memory.js's "done". ---------- */
  const mis = (f, ...a) => { try { const m = window.MISSIONS; return (m && m[f] && m[f](...a)) || ""; } catch (e) { console.error("missions", e); return ""; } };

  // Reminders go out every N hours, only during awake hours (9:00-21:00 unless changed).
  const hoursEvery = (n, from, to) => { const a = []; for (let h = from || 9; h <= (to || 21); h += n) a.push(pad(h) + ":00"); return a; };
  function fixTimes() { // older saves had three fixed times
    if (S && S.settings && !S.settings.every) { S.settings.every = 3; S.settings.times = hoursEvery(3); save(); }
  }

  /* ---------- the sides: "en" = English lessons, "geo" = geography & history, "es" = Spanish lessons for English speakers ----------
     Which one opens is remembered per phone, not in the account, so two phones never change each other. */
  const SIDE_KEY = "pocoapoco.side", SIDES = { en: "English", geo: "Geography & History" };
  SIDES.es = "Spanish · Español";
  let SIDE = null;
  try { SIDE = localStorage.getItem(SIDE_KEY); } catch (e) { /* ignore */ }
  if (!SIDES[SIDE]) SIDE = null;
  // The island character belongs to the person (this phone), not the side. The first side ever picked sets it: English gives the girl.
  const ME_KEY = "pocoapoco.me";
  const me = () => { try { return localStorage.getItem(ME_KEY) === "boy" ? "boy" : "girl"; } catch (e) { return "girl"; } };
  // How I look, everywhere: my island, the snapshot friends visit (cloud.js), and live presence (realtime.js, world/src/look.js).
  function look() {
    const e = S?.eco || {}, w = e.wear || {};
    return { p: me(), pk: e.pets?.active || e.pets?.starter || "bunny", wear: { player: { ...(w.player || {}) }, pet: { ...(w.pet || {}) } } };
  }
  const setMe = (v) => { try { localStorage.setItem(ME_KEY, v); } catch (e) { /* ignore */ } };
  function meDefault(v) { try { if (v && !localStorage.getItem(ME_KEY)) setMe(v === "en" ? "girl" : "boy"); } catch (e) { /* ignore */ } }
  meDefault(SIDE);
  function setSide(v) {
    SIDE = v;
    try { if (v) localStorage.setItem(SIDE_KEY, v); else localStorage.removeItem(SIDE_KEY); } catch (e) { /* ignore */ }
    meDefault(v);
    useSide();
  }
  const isGeo = () => SIDE === "geo";
  // The Geography side lives in geo.js, loaded with that side's files. G() starts it the first time and hands it the helpers it
  // shares with the rest of the app; before it has loaded, NOGEO answers with empty lists.
  let GEO = null;
  const NOGEO = { PS: () => ({ items: {} }), FS: () => ({}), CS: () => ({}), PRES: [], PB_RANGES: [], FLAG_SETS: [], FLAGS: [], LOOKS: {}, CAPS: [], EUCAPS: [], AFCAPS: [], CAPREG: {}, isTrouble: () => false,
    grabs() {}, geoThings: () => new Map(), geoReward: () => "", home() {}, stats: () => "", islandInfo: () => "", game() {},
    trouble: { GRAD: 3, CATS: {}, ids: () => [], has: () => false, run: () => 0, ready: () => [], add: () => 0, remove: () => 0, seen: () => 0, isMem: () => false, page() {} } };
  const G = () => {
    if (!GEO && typeof window.POCO_GEO === "function") GEO = window.POCO_GEO({
      payCarrots, stopRec, setAct, home, show, band, streak, UI, memo, icon, cloudLine, switchLine, checksStep, FIRST_MAX, esc, today, parrot, todayGo, wallet, mis,
      island, save, $, normT, lev, checkTyped, SR, deaccent, TTS_OK, INTERVALS, addDays, pick, shuffle, runner, sayBtn, PRAISE, say, optionSet, mcUI, wireMC, typedUI,
      wireType, startRec, geoRound, endCard, missCard, endFx, gxCount, pinHead, yay, nope, flash, triesLeft, result, faceOf, mmss, inputClear, kick, inputMiss, onEnter,
      rwTag, rwSide, diffSeg, toast, typeRound, confetti, streakRow, art, fb, cue: (ok, n) => gm("cue", ok, n),
      get S() { return S; }, get ACT() { return ACT; }, get fbAt() { return fbAt; }, side: () => SIDE,
      get RUN() { return RUN; }, set RUN(v) { RUN = v; }, get REC() { return REC; }, set REC(v) { REC = v; } });
    return GEO || NOGEO;
  };
  // Adds the named Geography keys to o, read from geo.js when asked for.
  const viaGeo = (o, keys) => { keys.split(" ").forEach((k) => Object.defineProperty(o, k, { get: () => G()[k], enumerable: true })); return o; };
  const isEs = () => SIDE === "es";
  const gx = (s) => (window.POCO_UTIL ? window.POCO_UTIL.gx(s) : s); // "Soy nuev{o|a}": Spanish to the player follows the character (util.js)
  const bi = (en, es) => (isGeo() ? en : `${en} · ${gx(es)}`); // Spanish only on the language sides
  const islandText = (en, es) => SIDE === "en" ? bi(en, es) : en;
  /* Progress of the open language side. The English side keeps it at the top of S (as it always has); the Spanish side under S.es.
     S.items is shared: Spanish ids start with "e". */
  const P = () => (isEs() ? S.es : S);
  // The word being learned and its meaning: English words on the English side, Spanish words on the Spanish side.
  const cozyArt = (k) => (k === "translate" ? "reading" : k); // the Translate tile keeps the reading drawing
  const tw = (it) => (isEs() ? it.es : it.en), nw = (it) => (isEs() ? it.en : it.es);

  /* ---------- state ---------- */
  let S = null;
  function loadState() {
    try { const j = localStorage.getItem(KEY); if (j) return JSON.parse(j); } catch (e) { /* ignore */ }
    return null;
  }
  let CLOUD = null, cloudT = 0; // doc in the viewer's Claude account (only exists inside claude.ai)
  function save() {
    if (S) S.savedAt = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ }
    (window.POCO_APP && POCO_APP.onSave || []).forEach((f) => { try { f(S); } catch (e) { /* a listener failed */ } });
    if (CLOUD && S) {
      clearTimeout(cloudT);
      cloudT = setTimeout(() => { try { CLOUD.set({ json: JSON.stringify(S), at: S.savedAt }).catch(() => {}); } catch (e) { /* ignore */ } }, 1500);
    }
  }
  function firstIdx(skill, lvl) { const i = ((C && C[skill]) || []).findIndex((x) => x.lvl >= lvl); return i < 0 ? 0 : i; }
  const skill0 = (k, lvl) => ({ ptr: firstIdx(k, lvl), load: START_LOAD[k], good: 0, hist: [] });
  // The Spanish side's own progress (S.es) is the same as the English side's, minus settings and items.
  function newProg(lvl) {
    const s = { started: today(), level: lvl, skills: {}, days: {}, sorted: {}, para: {} };
    ALL_SKILLS.forEach((k) => (s.skills[k] = skill0(k, lvl)));
    return s;
  }
  const newState = (name, lvl) => Object.assign(newProg(lvl), { v: 1, settings: { name: name || "", es: true, sound: true, every: 3, times: hoursEvery(3) }, items: {} });
  // Forward-compat: every part of a saved side exists, each measured with its own side's lessons.
  function fixProg(x, content) {
    if (!content) return; // that side's lessons aren't loaded yet: useSide() comes back to it
    prep(content);
    const c = C; C = content;
    ["skills", "days", "sorted", "para"].forEach((k) => (x[k] = x[k] || {}));
    ALL_SKILLS.forEach((k) => { if (!x.skills[k]) x.skills[k] = skill0(k, x.level || 1); });
    C = c;
  }
  // True when nothing has been practiced yet on either side.
  const isBlank = (x) => ![x.items, x.days, x.sorted, x.para, (x.pres || {}).items, (x.pres || {}).best, ...["flags", "caps", "capsEu", "capsAf", "a1", "a2", "b1", "b2", "c1", "c2"].map((k) => (x[k] || {}).bests)].some((o) => o && Object.keys(o).length)
    && !(x.flags || {}).best && (!x.es || isBlank(x.es));
  function geoRound() { const g = S.geo = S.geo || {}; g.days = g.days || {}; g.days[today()] = (g.days[today()] || 0) + 1; save(); }
  function streak(days) {
    days = days || P().days;
    let n = 0, d = today();
    if (!days[d]) d = addDays(d, -1);
    while (days[d]) { n++; d = addDays(d, -1); }
    return n;
  }
  function bestStreak(days) {
    const keys = Object.keys(days || P().days).sort();
    let best = 0, run = 0, prev = null;
    keys.forEach((k) => { run = prev && addDays(prev, 1) === k ? run + 1 : 1; best = Math.max(best, run); prev = k; });
    return best;
  }

  /* ---------- audio: speech out, speech in ---------- */
  const TTS_OK = "speechSynthesis" in window;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  /* Voice choice: phones and browsers ship many voices; the robotic ones are often listed first.
     Rank them so the most natural-sounding English voice wins (Premium/Enhanced/Natural/Neural). */
  const ROBOTIC = /albert|bad news|bahh|bells|boing|bubbles|cellos|fred|good news|jester|junior|organ|ralph|superstar|trinoids|whisper|wobble|zarvox|eddy|flo\b|grandma|grandpa|reed|rocko|sandy|shelley|espeak/i;
  function enVoices() {
    if (!TTS_OK) return [];
    return speechSynthesis.getVoices().filter((v) => /^en[-_]/i.test(v.lang));
  }
  function voiceScore(v) {
    const n = v.name; let s = 0;
    if (ROBOTIC.test(n)) s -= 100;
    if (/premium/i.test(n)) s += 60;
    if (/natural|neural/i.test(n)) s += 50;
    if (/enhanced/i.test(n)) s += 45;
    if (/google us english/i.test(n)) s += 35;
    if (/online/i.test(n)) s += 10;
    if (/\b(ava|zoe|evan|nathan|allison|susan|noelle|aria|jenny|guy|michelle|samantha|joelle|tom)\b/i.test(n)) s += 15;
    if (/^en[-_]US/i.test(v.lang)) s += 10; else if (/^en[-_](GB|CA|AU|IE|NZ)/i.test(v.lang)) s += 4;
    return s;
  }
  // Spanish side: Mexican Spanish first, then any other Spanish voice.
  const esVoices = () => (TTS_OK ? speechSynthesis.getVoices().filter((v) => /^es[-_]/i.test(v.lang)) : []);
  function esScore(v) {
    const n = v.name; let s = 0;
    if (ROBOTIC.test(n)) s -= 100;
    if (/premium|natural|neural/i.test(n)) s += 50;
    if (/enhanced/i.test(n)) s += 45;
    if (/online/i.test(n)) s += 10;
    if (/^es[-_]MX/i.test(v.lang)) s += 40; else if (/^es[-_](US|419)/i.test(v.lang)) s += 25; else if (/^es[-_](CO|AR|CL|PE)/i.test(v.lang)) s += 12;
    if (/\b(paulina|dalia|jorge|sabina|raul|monica|marisol)\b/i.test(n)) s += 15;
    return s;
  }
  function rankedVoices() { return isEs() ? esVoices().sort((a, b) => esScore(b) - esScore(a)) : enVoices().sort((a, b) => voiceScore(b) - voiceScore(a)); }
  const voiceKey = () => (isEs() ? "voiceEs" : "voice"); // each language remembers its own voice
  function voice() {
    const vs = rankedVoices(), want = S && S.settings[voiceKey()];
    if (want) { const f = vs.find((v) => v.name === want); if (f) return f; }
    return vs[0] || null;
  }
  /* Board words have a recording (ElevenLabs, voice/<word>.mp3). It is downloaded first and played from memory, through one
     shared player that the first tap unlocks (iPhones need that). If anything fails, the phone's own voice says the word. */
  const player = window.Audio && window.fetch && window.URL && URL.createObjectURL ? new Audio() : null, clips = {};
  let sayNo = 0; // goes up with every new thing said, so a slow download never talks over the next one
  if (player) document.addEventListener("click", () => { if (player.src) return; player.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA="; const p = player.play(); if (p) p.catch(() => {}); }, true);
  document.addEventListener("change", (e) => { if (e.target.id !== "wbPick") return; const k = wbNow().key; (P().wbNum = P().wbNum || {})[k] = +e.target.value; save(); wbRedraw(); });
  function hush() { sayNo++; if (player) player.pause(); if (TTS_OK) speechSynthesis.cancel(); }
  const clip = (word) => (clips[word] = clips[word] || fetch(`voice/${word}.mp3`).then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); }).then((b) => URL.createObjectURL(b)).catch((e) => { delete clips[word]; throw e; }));
  const mp3 = () => player && !isEs(); // the recordings are English: never on the Spanish side
  function sayWord(word, then) { // then = a sentence for the phone's voice to read afterwards
    if (!mp3()) return say(then ? word + ". " + then : word);
    hush();
    const me = sayNo;
    clip(word).then((url) => {
      if (me !== sayNo) return;
      player.onended = () => { player.onended = null; if (then && me === sayNo) say(then); };
      player.src = url; player.playbackRate = S.settings.rate || 1;
      return player.play();
    }).catch(() => { if (me === sayNo) say(then ? word + ". " + then : word); });
  }
  function say(text, slow) {
    hush();
    if (!TTS_OK) return;
    try {
      const v = voice();
      // Speak sentence by sentence: sounds more natural (real pauses) and avoids Chrome cutting off long text.
      const parts = String(text).match(/[^.!?]+[.!?]+["”’]?|[^.!?]+$/g) || [text];
      parts.map((p) => p.trim()).filter(Boolean).forEach((p) => {
        const u = new SpeechSynthesisUtterance(p);
        u.lang = v ? v.lang : isEs() ? "es-MX" : "en-US";
        u.rate = (slow ? 0.68 : 0.95) * (S && S.settings.rate ? S.settings.rate : 1);
        u.pitch = 1;
        if (v) u.voice = v;
        speechSynthesis.speak(u);
      });
    } catch (e) { /* ignore */ }
  }
  let REC = null;
  function stopRec(soft) { try { if (REC) { if (soft) REC.stop(); else { const r = REC; REC = null; r.abort(); } } } catch (e) { /* ignore */ } }
  function startRec(continuous, onUpdate, onEnd) {
    stopRec();
    const r = new SR();
    r.lang = isEs() ? "es-MX" : "en-US"; r.interimResults = true; r.continuous = continuous; r.maxAlternatives = 1;
    let fin = "", interim = "", err = "";
    r.onresult = (e) => {
      interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) fin += t + " "; else interim += t;
      }
      if (onUpdate) onUpdate((fin + interim).trim());
    };
    r.onerror = (e) => { err = e.error || "error"; };
    r.onend = () => { if (REC === r) REC = null; onEnd((fin + interim).trim(), err); };
    try { r.start(); REC = r; } catch (e) { onEnd("", "start-failed"); }
  }

  /* ---------- text matching ---------- */
  const normT = (s) => String(s).toLowerCase().replace(/[’‘]/g, "'").replace(/'/g, "").replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
  function lev(a, b) {
    const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[n];
  }
  function checkTyped(input, answers, allowTo) {
    const n = normT(input);
    if (!n) return "empty";
    const as = answers.map(normT);
    if (as.includes(n)) return "ok";
    if (allowTo && n.startsWith("to ") && as.includes(n.slice(3))) return "ok";
    if (as.some((a) => a.length >= 5 && lev(n, a) <= 1)) return "close";
    return "no";
  }
  /* Spanish answers: missing accents, ñ (n) and ¿?¡! are forgiven, but "accent" is returned so the right spelling can be shown.
     answers can carry an article ("la casa"): typing just "casa" counts too. adj: a one-word answer without an article is an
     adjective (vocab keeps nouns with their article), stored masculine, so the feminine counts too (preocupado -> preocupada). */
  const ART = /^(el|la|los|las|un|una|unos|unas) /i;
  const bareEs = (w) => String(w).trim().replace(ART, "");
  const esAnswers = (w, adj) => String(w).split("/").map((x) => x.replace(/\([^)]*\)/g, "").trim()).filter(Boolean)
    .reduce((a, x) => a.concat(x, bareEs(x) !== x ? [bareEs(x)] : [], adj && !ART.test(x) && /^[^\s]{3,}os?$/i.test(x) ? [x.replace(/o(s?)$/i, "a$1")] : []), []);
  const plainEs = (s) => String(s).toLowerCase().replace(/[’‘']/g, "").replace(/[^a-z0-9áéíóúüñ\s]/g, " ").replace(/\s+/g, " ").trim();
  function checkEs(input, answers) {
    const r = checkTyped(deaccent(input), answers.map(deaccent), false);
    return r === "ok" && !answers.some((a) => plainEs(a) === plainEs(input)) ? "accent" : r;
  }
  // The right spelling to show after "accent": the answer that matched, accents and all.
  const esMatch = (input, answers) => answers.find((a) => normT(deaccent(a)) === normT(deaccent(input))) || answers[0];
  const accentMsg = (input, answers) => `Watch the accent: <b>${esc(esMatch(input, answers))}</b>`;
  // Words of a Spanish sentence, without accents (for comparing what was said or typed)
  const wordsEs = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);
  const wordsT = (s) => (isEs() ? wordsEs(s) : wordsOf(s)); // words in the language being learned
  const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); // text to match as-is in a RegExp
  // A whole Spanish word or phrase inside a text. \b only knows a-z, so the edges are "not a letter" in any alphabet (\p{L}, u flag).
  // The word is the second group: text.replace(re, (m, pre, w) => pre + ...).
  const esWordRe = (src, flags) => new RegExp("(^|[^\\p{L}\\p{N}])(" + src + ")(?![\\p{L}\\p{N}])", (flags || "") + "u");
  const deaccent = (x) => String(x).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

  function wordsOf(s) {
    return String(s).toLowerCase().replace(/[’‘]/g, "'").replace(/can't/g, "cannot").replace(/won't/g, "will not")
      .replace(/n't/g, " not").replace(/'m/g, " am").replace(/'re/g, " are").replace(/'ve/g, " have").replace(/'ll/g, " will").replace(/'d/g, " would")
      .replace(/[^a-z0-9'\s]/g, " ").split(/\s+/).filter(Boolean);
  }
  function alignWords(target, heard) {
    const eq = (a, b) => a === b || (a.length >= 5 && b.length >= 5 && lev(a, b) <= 1);
    const m = target.length, n = heard.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++)
      dp[i][j] = eq(target[i - 1], heard[j - 1]) ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
    const hit = new Array(m).fill(false);
    let i = m, j = n;
    while (i > 0 && j > 0) {
      if (eq(target[i - 1], heard[j - 1])) { hit[i - 1] = true; i--; j--; }
      else if (dp[i - 1][j] >= dp[i][j - 1]) i--; else j--;
    }
    return hit;
  }

  /* ---------- spaced repetition + queue building ---------- */
  /* hard = "almost knew it": counts as right but the item doesn't move up, and comes back tomorrow. */
  function record(skill, it, ok, practice, hard) {
    let s = S.items[it.id];
    if (!s) {
      s = S.items[it.id] = { box: 0, due: today(), seen: 0, right: 0, wrong: 0 };
      const sk = P().skills[skill]; sk.ptr = Math.max(sk.ptr, it.i + 1);
    }
    s.seen++; s.last = today();
    if (ok && hard) {
      s.right++;
      if (!practice) s.due = addDays(today(), 1);
    } else if (ok) {
      s.right++;
      if (!practice) { s.box = Math.min(INTERVALS.length - 1, s.box + 1); s.due = addDays(today(), INTERVALS[s.box]); }
    } else {
      s.wrong++; s.box = Math.max(0, s.box - 2); s.due = addDays(today(), 1);
    }
    save();
  }
  function dueItems(skill) {
    const t = today();
    return ((C && C[skill]) || []).filter((it) => { const s = S.items[it.id]; return s && s.due <= t; })
      .sort((a, b) => { const sa = S.items[a.id], sb = S.items[b.id]; return sa.due < sb.due ? -1 : sa.due > sb.due ? 1 : sa.box - sb.box; });
  }
  /* mode: "normal" (today's session), "practice" (review weakest, no new), "extra" (keep learning: new + a little review) */
  function weakest(skill, n) {
    const seen = C[skill].filter((it) => S.items[it.id])
      .sort((a, b) => { const sa = S.items[a.id], sb = S.items[b.id]; return sa.box - sb.box || sb.wrong - sa.wrong; })
      .slice(0, n * 2);
    return shuffle(seen).slice(0, n);
  }
  function buildQueue(skill, mode) {
    const list = C[skill], sk = P().skills[skill];
    let fresh = list.slice(sk.ptr).filter((it) => !S.items[it.id]);
    if (mode === "practice") {
      return weakest(skill, PRACTICE_N[skill]).map((it) => ({ it, isNew: false, practice: true }));
    }
    const due = dueItems(skill);
    if (mode === "extra") {
      // Another round, same shape as the normal session. If nothing is due, pull forward the reviews
      // coming up soonest (practice: true so reviewing early doesn't push them unrealistically far out).
      const cap = DUE_CAP[skill];
      const t = today();
      const soon = C[skill].filter((it) => S.items[it.id] && S.items[it.id].due > t)
        .sort((a, b) => { const sa = S.items[a.id], sb = S.items[b.id]; return sa.due < sb.due ? -1 : sa.due > sb.due ? 1 : sa.box - sb.box; });
      if (skill === "translate") {
        if (due[0]) return [{ it: due[0], isNew: false }];
        if (fresh[0]) return [{ it: fresh[0], isNew: true }];
        return soon[0] ? [{ it: soon[0], isNew: false, practice: true }] : [];
      }
      const review = due.slice(0, cap).map((it) => ({ it, isNew: false }))
        .concat(soon.slice(0, Math.max(0, cap - due.length)).map((it) => ({ it, isNew: false, practice: true })));
      const newN = due.length > cap + 2 ? 0 : sk.load;
      return shuffle(review).concat(fresh.slice(0, newN).map((it) => ({ it, isNew: true })));
    }
    if (skill === "translate") {
      const it = due[0] || fresh[0] || list.slice().sort((a, b) => (S.items[a.id] ? S.items[a.id].box : 0) - (S.items[b.id] ? S.items[b.id].box : 0))[0];
      return it ? [{ it, isNew: !S.items[it.id] }] : [];
    }
    const cap = DUE_CAP[skill];
    const take = shuffle(due.slice(0, cap));
    // Catch-up mode: if a pile of reviews has built up, hold back on new material.
    const newN = due.length > cap + 2 ? 0 : due.length > cap ? 1 : sk.load;
    return take.map((it) => ({ it, isNew: false })).concat(fresh.slice(0, newN).map((it) => ({ it, isNew: true })));
  }
  /* Progressive overload: do well twice in a row -> more new material tomorrow.
     Struggle -> ease off. */
  function overload(skill, acc) {
    const sk = P().skills[skill], before = sk.load;
    sk.hist = (sk.hist || []).concat(acc).slice(-8);
    if (skill === "translate") return "same";
    if (acc >= 0.85) sk.good++;
    else if (acc < 0.65) { sk.good = 0; sk.load = Math.max(1, sk.load - 1); }
    else sk.good = 0;
    if (sk.good >= 2) { sk.load = Math.min(MAX_LOAD[skill], sk.load + 1); sk.good = 0; }
    return sk.load > before ? "up" : sk.load < before ? "down" : "same";
  }

  /* ---------- view plumbing ---------- */
  let ACT = {}, view = "", R = null, fbAt = 0;
  const BASE = {
    say: (b) => say(b.dataset.t, b.dataset.slow === "1"),
    quit: () => { if (confirm("Leave this session? Your answers so far are saved.")) { stopRec(); R = null; home(); } },
    go: () => R && R.next && R.next(),
    cont: () => { if (Date.now() - fbAt > 250) nextEx(); },
    gloss: (b) => { toast(`<b>${esc(b.dataset.w)}</b> = ${esc(b.dataset.es)}`); say(b.dataset.w); }
  };
  function setAct(o) { ACT = Object.assign({}, BASE, o || {}); }
  let pageFade;
  const TABV = ["home", "learn", "stats", "settings"]; // pages with the tab bar; home is the Today tab
  const atHome = () => view === "home" || view === "learn";
  // GAME MUSIC HOOK (life/sound.js, loaded after the first screen): a quiet beat while a game is on screen ("block"), a cue on
  // each answer (yay, nope), a flourish at the end card ("summary", endFx), and quiet again when you leave.
  function gm(k, a, b) {
    const g = window.POCO_LIFE_SOUND && POCO_LIFE_SOUND.game;
    if (g) return g[k](a, b);
    if (k === "start" && window.POCO_LOAD) POCO_LOAD.need("after").then(() => { if (view === "block") gm("start", SIDE); }, () => {});
  }
  function gameScreen(was, now) {
    if (now === "block" && was !== "block") gm("start", SIDE);
    else if (now === "summary" && was !== "summary") setTimeout(() => gm("finish"), 0); // endFx (right after) gives the score first
    else if (now !== "block" && now !== "summary" && (was === "block" || was === "summary")) gm("stop");
  }
  function show(html, v) {
    UI.leave(view);
    const was = view;
    view = v || view;
    gameScreen(was, view);
    appEl.innerHTML = html;
    document.documentElement.style.scrollPaddingTop = "";
    // Restart the entrance without forcing layout of the page we just built.
    pageFade?.cancel();
    if (!UI.inVT && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // A transformed ancestor temporarily sizes the fixed island to the page
      // column, moving projected tap targets between the first two frames.
      const start = view === "island" ? { opacity: 0 } : { opacity: 0, transform: "translateY(6px)" };
      pageFade = appEl.animate?.([start, { opacity: 1 }], { duration: 180, easing: "ease" });
    }
    window.scrollTo(0, 0);
    const tabs = $("#tabs");
    tabs.hidden = !TABV.includes(view);
    tabs.querySelector('[data-nav="island"]').hidden = W3FAIL;
    document.body.dataset.view = view;
    document.body.classList.toggle("full", !!$(".fullc"));
    document.body.classList.toggle("geo", isGeo());
    document.body.classList.toggle("cozy", !isGeo() && !isEs()); // English side: soft pastel island look
    document.body.classList.toggle("esp", isEs()); // Spanish side: talavera tiles and marigold
    const top = $(".homehead, .band, .fin, .pb-head, .topbar"), tc = document.querySelector('meta[name="theme-color"]'); // the phone's status bar matches the screen
    if (top && tc) tc.content = getComputedStyle(top).backgroundColor || tc.content;
    tabs.querySelectorAll("button").forEach((b) => { b.classList.toggle("on", b.dataset.nav === view); b.setAttribute("aria-current", b.dataset.nav === view ? "page" : "false"); });
    UI.shown(view);
  }
  let toastT = 0;
  function toast(html) {
    $(".phone-toast.show, #toast.show")?.classList.remove("show");
    const t = $(".isle-phone[open] .phone-toast") || $("#toast"); t.innerHTML = html; t.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2600);
  }
  document.addEventListener("click", (e) => {
    const nav = e.target.closest("[data-nav]");
    if (nav) { UI.swap(() => tabGo(nav.dataset.nav)); return; }
    const b = e.target.closest("[data-act]");
    if (b && ACT[b.dataset.act]) ACT[b.dataset.act](b, e);
  });
  /* Keyboard: Enter checks a typed answer and, once it's checked, goes on (the input keeps the focus, so a phone keeps
     its keyboard up). Space goes on too when nothing is being typed. 1-4 pick a multiple-choice option. */
  const goOn = () => { const c = $("#cont"); if (!c) return; if (c.dataset.act === "cont") ACT.cont(); else c.click(); }; // Translate's "I got it" is #cont too
  document.addEventListener("keydown", (e) => {
    const t = e.target, typing = !!(t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT"));
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "Enter") {
      if (t && t.id === "ans" && ACT.check) { e.preventDefault(); ACT.check(); }
      else if ($("#cont") && !typing) { e.preventDefault(); goOn(); }
    } else if (e.key === " " && $("#cont") && !typing && !(t && t.tagName === "BUTTON")) { e.preventDefault(); goOn(); }
    else if (/^[1-9]$/.test(e.key) && !typing && ACT.pick && !$("#cont")) { const o = appEl.querySelectorAll(".opts .opt")[+e.key - 1]; if (o) { e.preventDefault(); ACT.pick(o); } }
  });
  function go(v) { stopRec(); if (waitSide(() => go(v))) return; if (v === "stats") stats(); else if (v === "settings") settings(); else if (v === "island" && SIDE) island(); else home(); }
  // A tab tapped: Today and Learn are remembered (home() opens the last one) and leave the 3D island; Island opens it.
  function tabGo(v) {
    if (v === "home" || v === "learn") { UI.tab(v === "learn" ? "learn" : "today"); if (S && SIDE && S.settings[islandKey()]) { S.settings[islandKey()] = false; save(); } }
    go(v);
  }
  // One step back (the page's arrow, Escape, the browser's back, a swipe): the page's own back, else the Today tab.
  function goBack() {
    if (!S || !SIDE) return;
    if (view === "island") { S.settings[islandKey()] = false; save(); return UI.swap(home, "back"); }
    const k = ["back", "isl", "quit", "home"].find((x) => ACT[x] && $(`#app [data-act="${x}"]`)) || (view === "shop" && ACT.island ? "island" : "");
    if (k === "quit") return ACT.quit();
    if (k) return UI.swap(() => ACT[k]({ dataset: {} }), "back");
    // A tab page: back to the island if it was open (the phone's Settings app), else to Today.
    if (view !== "home") UI.swap(() => (S.settings[islandKey()] && !W3FAIL ? home() : tabGo("home")), "back");
  }
  // ui.js may be absent (old tests load only app.js): fall back to plain pages on the Today tab.
  const UI = window.POCO_UI || { init() {}, tab: () => "today", ring: () => "", section: (k, o, body) => `<section class="lr-sec" data-sec="${k}"><h2>${o.title}</h2>${body}</section>`, leave() {}, restore() {}, shown() {}, swap: (f) => f(), inVT: false };
  UI.init({ side: () => SIDE || "", view: () => view, acts: () => ACT, back: goBack, icon });
  // The tab bar: Today, Learn, Island, Trophies, Me.
  $("#tabs").innerHTML = [["home", "today", "Today"], ["learn", "learn", "Learn"], ["island", "island", "Island"], ["stats", "trophy", "Trophies"], ["settings", "me", "Me"]]
    .map(([v, ic, l]) => `<button data-nav="${v}">${icon(ic, 26)}<span>${l}</span></button>`).join("");
  document.addEventListener("visibilitychange", () => { if (!document.hidden && atHome() && S) home(); });

  /* ---------- account (sign in / create account) ---------- */
  function accountView(b) {
    const PC = window.POCO_CLOUD, u = PC && PC.user();
    const back = () => (S ? settings() : onboarding());
    if (u) {
      setAct({
        back,
        out: async () => {
          if (!confirm("Sign out? This clears the progress on this device. It stays safe in your account.")) return;
          try { await PC.push.disable(); } catch (e) { /* offline: the server drops dead sign-ups later */ }
          PC.signOut(); CLOUD = null; window.__admin = false; window.__cloudOn = false; clearTimeout(cloudT);
          try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
          S = null; setSide(null); onboarding();
        }
      });
      show(`${band("Account", "Cuenta")}
        <div class="card"><p>Signed in as <b>${esc(u.email || "")}</b></p>
          <p class="small muted">${window.__cloudOn ? "Your progress is saved to your account." : "Syncing…"}</p>
          <button class="btn alt small" data-act="out">Sign out</button></div>
        <button class="btn ghost" data-act="back">Back</button>`, "account");
      return;
    }
    let had = ""; try { had = localStorage.getItem(LAST_EMAIL) || ""; } catch (e) { /* ignore */ }
    accountForm(b && b.dataset && b.dataset.mode || (had ? "in" : "up"), back);
  }
  // Plain, friendly words for what Supabase says.
  function authMsg(e) {
    const m = String((e && e.message) || "");
    if (/invalid login/i.test(m)) return bi("Wrong email or password. Try again, or tap “Forgot password?”.", "Correo o contraseña incorrectos. Intenta otra vez o toca “¿Olvidaste tu contraseña?”.");
    if (/already (registered|been registered|exists)/i.test(m)) return bi("This email already has an account. Sign in instead.", "Este correo ya tiene cuenta. Mejor entra.");
    if (/rate limit|too many|seconds/i.test(m)) return bi("Too many tries. Wait a minute and try again.", "Demasiados intentos. Espera un minuto.");
    if (/fetch|network|failed/i.test(m)) return bi("No internet connection. Try again when you're online.", "Sin conexión. Intenta cuando tengas internet.");
    if (/password/i.test(m)) return bi("That password won't work. Use at least 6 characters.", "Esa contraseña no sirve. Usa al menos 6 caracteres.");
    return m || bi("Something went wrong. Try again.", "Algo salió mal. Intenta otra vez.");
  }
  const LAST_EMAIL = "pocoapoco.email";
  const eyeBtn = `<button type="button" class="ac-eye" data-act="eye" aria-label="Show password">${icon("eye")}</button>`;
  const acSay = (t, ok) => { const m = $("#acmsg"); m.textContent = t; m.className = "ac-msg" + (ok ? " ok" : ""); };
  const eye = () => { const p = $("#pw"); p.type = p.type === "password" ? "text" : "password"; $(".ac-eye").classList.toggle("on", p.type === "text"); };
  // One clear job per screen: "up" = create an account, "in" = sign in, "forgot" = reset email.
  function accountForm(mode, back) {
    const PC = window.POCO_CLOUD;
    let saved = ""; try { saved = localStorage.getItem(LAST_EMAIL) || ""; } catch (e) { /* ignore */ }
    const cur = $("#em") ? $("#em").value : saved;
    const say = acSay;
    const submit = async () => {
      const email = ($("#em").value || "").trim().toLowerCase(), pw = $("#pw") ? $("#pw").value : "";
      if (!/^\S+@\S+\.\S+$/.test(email)) return say(bi("Type your email, like name@gmail.com.", "Escribe tu correo, por ejemplo nombre@gmail.com."));
      if (mode !== "forgot" && pw.length < 6) return say(bi("The password needs at least 6 characters.", "La contraseña necesita al menos 6 caracteres."));
      const btn = $("[data-act=go]"); btn.disabled = true; say(bi("One moment…", "Un momento…"), true);
      try { localStorage.setItem(LAST_EMAIL, email); } catch (e) { /* ignore */ }
      try {
        if (mode === "forgot") { await PC.recover(email); btn.disabled = false; return say(bi("Done! Check your email for a link to choose a new password.", "¡Listo! Revisa tu correo: ahí viene un enlace para elegir otra contraseña."), true); }
        if (mode === "up") {
          try { await PC.signUp(email, pw); }
          catch (e) { if (!/already/i.test(e.message || "")) throw e; await PC.signIn(email, pw); } // the account already existed and the password is right: just sign in
        } else await PC.signIn(email, pw);
        await cloudInit();
        if (PC.admin) PC.admin.is().then((v) => { window.__admin = v; });
        if (S) home(); else onboarding();
        toast(mode === "up" ? bi("Account ready! Your progress is saved.", "¡Cuenta lista! Tu progreso se guarda.") : bi("Welcome back!", "¡Hola de nuevo!"));
      } catch (e) {
        btn.disabled = false; say(authMsg(e));
        if (mode === "up" && /already/i.test(e.message || "")) setTimeout(() => accountForm("in", back), 1600);
      }
    };
    setAct({
      back, go: submit,
      toIn: () => accountForm("in", back), toUp: () => accountForm("up", back), forgot: () => accountForm("forgot", back),
      eye
    });
    const T = {
      up: [bi("Create your account", "Crea tu cuenta"), bi("Your progress is saved and follows you to any phone.", "Tu progreso se guarda y te sigue a cualquier teléfono."), bi("Create my account", "Crear mi cuenta"), "new-password"],
      in: [bi("Welcome back", "Hola de nuevo"), bi("Sign in with the email and password you used before.", "Entra con el correo y la contraseña que usaste antes."), bi("Sign in", "Entrar"), "current-password"],
      forgot: [bi("Forgot your password?", "¿Olvidaste tu contraseña?"), bi("Type your email and we'll send you a link to choose a new one.", "Escribe tu correo y te mandamos un enlace para elegir otra."), bi("Send me the link", "Mándame el enlace"), ""]
    }[mode];
    show(`${band("Account", "Cuenta")}<div class="ac">
      <div class="ac-tabs">${mode === "forgot" ? "" : `<button class="${mode === "up" ? "on" : ""}" data-act="toUp">${bi("New here", "Soy nuev{o|a}")}</button><button class="${mode === "in" ? "on" : ""}" data-act="toIn">${bi("I have an account", "Ya tengo cuenta")}</button>`}</div>
      <div class="card ac-card"><h2>${T[0]}</h2><p class="small muted">${T[1]}</p>
        <form id="acf" onsubmit="return false">
        <label class="f" for="em">${bi("Email", "Correo")}</label><input id="em" type="email" autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" placeholder="name@gmail.com" value="${esc(cur)}">
        ${mode === "forgot" ? "" : `<label class="f" for="pw">${bi("Password", "Contraseña")}</label>
        <div class="ac-pw"><input id="pw" type="password" autocomplete="${T[3]}" placeholder="${mode === "up" ? bi("6+ characters", "6+ caracteres") : ""}">${eyeBtn}</div>`}
        ${mode === "up" ? `<p class="small muted ac-hint">${bi("Pick something you'll remember. You'll use it to sign in on another phone.", "Elige algo fácil de recordar. Lo usarás para entrar en otro teléfono.")}</p>` : ""}
        <p id="acmsg" class="ac-msg" role="status"></p>
        <button class="btn ac-go" data-act="go" type="submit">${T[2]}</button></form>
        ${mode === "in" ? `<button class="link ac-forgot" data-act="forgot">${bi("Forgot password?", "¿Olvidaste tu contraseña?")}</button>` : ""}
        ${mode === "forgot" ? `<button class="link ac-forgot" data-act="toIn">${bi("Back to sign in", "Volver a entrar")}</button>` : ""}
      </div>
      <button class="btn ghost" data-act="back">${bi("Not now", "Ahora no")}</button></div>`, "account");
    onEnter($("#acf"), submit);
    const first = $("#em").value ? $("#pw") : $("#em"); if (first && window.matchMedia && matchMedia("(pointer: fine)").matches) first.focus();
  }
  // The "reset your password" email link opens the app here.
  function newPasswordView() {
    const PC = window.POCO_CLOUD;
    const say = acSay;
    const submit = async () => {
      const pw = $("#pw").value;
      if (pw.length < 6) return say(bi("The password needs at least 6 characters.", "La contraseña necesita al menos 6 caracteres."));
      say(bi("One moment…", "Un momento…"), true);
      try { await PC.setPassword(pw); await cloudInit(); if (S) home(); else onboarding(); toast(bi("New password saved. You're signed in.", "Contraseña nueva guardada. Ya entraste.")); }
      catch (e) { say(authMsg(e).replace(/Try again, or.*$/, "")); }
    };
    setAct({ go: submit, eye });
    show(`<div class="ac"><div class="card ac-card"><h2>${bi("Choose a new password", "Elige una contraseña nueva")}</h2>
      <form id="acf" onsubmit="return false"><label class="f" for="pw">${bi("New password", "Contraseña nueva")}</label>
      <div class="ac-pw"><input id="pw" type="password" autocomplete="new-password" placeholder="${bi("6+ characters", "6+ caracteres")}">${eyeBtn}</div>
      <p id="acmsg" class="ac-msg" role="status"></p><button class="btn ac-go" data-act="go" type="submit">${bi("Save and sign in", "Guardar y entrar")}</button></form></div></div>`, "account");
    onEnter($("#acf"), submit);
  }

  /* ---------- overseer (owner only, read-only): every account's progress ---------- */
  async function overseer() {
    const PC = window.POCO_CLOUD;
    setAct({ back: () => settings(), reload: () => overseer() });
    show(`${band("Overseer", "Every account")}<p class="center muted">Loading…</p>`, "overseer");
    let rows;
    try { rows = await PC.admin.list(); } catch (e) { rows = null; }
    if (view !== "overseer") return;
    if (!rows || !rows.length) { show(`${band("Overseer", "Every account")}<div class="card">${rows ? "Nothing to show. Only the overseer account can see this." : "Couldn't load. Check the connection."}</div><button class="btn ghost" data-act="back">Back</button>`, "overseer"); return; }
    const ago = (t) => { if (!t) return "never"; const m = Math.round((Date.now() - new Date(t)) / 60000); return m < 2 ? "just now" : m < 60 ? m + " min ago" : m < 1440 ? Math.round(m / 60) + " h ago" : Math.round(m / 1440) + " days ago"; };
    const strip = (days) => { let h = "", d = addDays(today(), -13); for (let i = 0; i < 14; i++, d = addDays(d, 1)) { const n = Object.keys((days || {})[d] || {}).length; h += `<i class="ov-d" style="opacity:${n ? .35 + n * .16 : 1}" data-on="${n ? 1 : 0}" title="${d}: ${n}"></i>`; } return `<div class="ov-strip">${h}</div>`; };
    const side = (name, d, items, pre) => {
      const days = d && d.days || {}, n = Object.keys(days).length;
      if (!n && !Object.keys(items || {}).some((k) => k.startsWith(pre))) return "";
      const words = Object.entries(items || {}).filter(([k, v]) => k.startsWith(pre) && v.box >= 2).length;
      return `<div class="ov-side"><b>${name}</b><span>${icon("fire")} ${streak(days)} day streak · ${n} day${n === 1 ? "" : "s"} practised · ${words} word${words === 1 ? "" : "s"} known</span>${strip(days)}</div>`;
    };
    const cards = rows.map((r) => {
      let x = null; try { x = JSON.parse(r.progress || "null"); } catch (e) { /* ignore */ }
      const eco = x && x.eco, geoN = x ? Object.keys((x.flags || {}).bests || {}).length + Object.keys((x.caps || {}).bests || {}).length + Object.keys((x.capsEu || {}).bests || {}).length + Object.keys((x.capsAf || {}).bests || {}).length + Object.keys((x.pres || {}).best || {}).length : 0;
      const name = x && x.settings && x.settings.name;
      return `<div class="card ov-card"><div class="ov-top"><div><h3>${esc(name || r.email || "?")}</h3><div class="small muted">${esc(r.email || "")}</div></div>
        <div class="small muted ov-when">Active ${ago(r.updated || r.last_sign_in)}<br>Joined ${r.created ? new Date(r.created).toLocaleDateString() : "?"}</div></div>
        ${x ? side("English", x, x.items, "v") + side("Spanish", x.es, x.items, "ev") : `<p class="small muted">No progress saved yet.</p>`}
        ${geoN ? `<div class="ov-side"><b>Geography</b><span>${geoN} saved scores</span></div>` : ""}
        ${eco ? `<div class="ov-side"><b>Island</b><span>${eco.carrots || 0} carrots now · ${eco.total || 0} earned in all · ${(eco.placed || []).length} things placed · ${((eco.coop || {}).chickens || []).length} chickens${r.island_code ? ` · code ${esc(r.island_code)}` : ""}</span></div>` : ""}
      </div>`;
    }).join("");
    show(`${band("Overseer", `${rows.length} account${rows.length === 1 ? "" : "s"}`)}${cards}
      <div class="row"><button class="btn alt" data-act="reload">Refresh</button><button class="btn ghost" data-act="back">Back</button></div>`, "overseer");
  }

  /* ---------- onboarding ---------- */
  const signInLine = () => (window.POCO_CLOUD && window.POCO_CLOUD.on && !S ? `<p class="small center" style="margin:14px 0 0">Already have an account? <button class="link" data-act="acct" data-mode="in">Sign in · Entrar</button></p>` : "");
  function pickSide() { // first screen: which side does this phone open to?
    setAct({
      acct: accountView,
      side: (b) => {
        setSide(b.dataset.v);
        if (!S && isGeo()) { S = newState("", 1); S.noLevel = true; save(); }
        if (isEs() && S && !S.es) return onboarding();
        if (S) home(); else onboarding();
      }
    });
    show(`<div class="fin center first"><h1><img class="logo" src="art/logo.png" alt="Poco a Poco"></h1>
        <p>What do you want to learn?<br>¿Qué quieres aprender?</p></div>
      <button class="side en" data-act="side" data-v="en"><span class="nm">English</span><span>Grammar, translation and speaking<br>Gramática, traducción y conversación</span><span class="fan sq">${["thrive", "craving", "wander"].map((w) => `<img src="art/c1/${w}.jpg" alt="">`).join("")}</span></button>
      <button class="side geo" data-act="side" data-v="geo"><span class="nm">Geography &amp; History</span><span>Flags and US presidents<br>Banderas y presidentes de EE. UU.</span><span class="fan">${["george-washington", "john-adams", "thomas-jefferson"].map((p) => `<img src="pics/${p}.jpg" alt="">`).join("")}</span></button>
      ${SIDES.es ? `<button class="side esn" data-act="side" data-v="es"><span class="nm">Spanish · Español</span><span>Mexican Spanish for English speakers<br>Español de México</span><span class="fan sq">${["house", "sun", "dog"].map((w) => `<img src="art/a1/${w}.jpg" alt="">`).join("")}</span></button>` : ""}
      <p class="small muted center" style="margin:14px 0 0">This phone will open here from now on. You can switch any time in Settings.<br>Puedes cambiarlo en Ajustes.</p>
      ${signInLine()}`, "side");
  }
  function begin(name, lvl) { // start English: a new person, or someone who has only used the geography side so far
    if (isEs()) { // start Spanish: its progress lives in S.es; a brand-new person also gets an (empty, unplaced) English side
      if (!S) { S = newState(name, 1); S.noLevel = true; } else if (name) S.settings.name = name;
      S.es = newProg(lvl); save(); return home(true);
    }
    if (S) { SKILLS.forEach((k) => (S.skills[k].ptr = firstIdx(k, lvl))); S.level = lvl; if (name) S.settings.name = name; delete S.noLevel; }
    else S = newState(name, lvl);
    save(); home(true);
  }
  function onboarding() {
    if (!SIDE || (!S && isGeo())) return pickSide();
    if (waitSide(onboarding)) return;
    const E = isEs();
    setAct({
      acct: accountView,
      other: () => { setSide(null); pickSide(); },
      start: (b) => {
        const name = ($("#nm").value || "").trim();
        begin(name, +b.dataset.l);
      },
      check: () => {
        const name = ($("#nm").value || "").trim();
        placement((lvl) => begin(name, lvl), onboarding);
      }
    });
    show(`
      <div class="fin center first">
        <h1><img class="logo" src="art/logo.png" alt="Poco a Poco"></h1>
        ${E ? `<p class="muted">Mexican Spanish, a few minutes a day. A little harder each time, and what you learned keeps coming back.</p>
        <p class="es">Poco a poco se va lejos.</p>` : `<p class="muted">A few minutes a day. A little harder each time. And we keep going back to what you already learned.</p>
        <p class="es">Unos minutos al día. Poco a poco, un poquito más difícil. Y repasamos lo que ya aprendiste.</p>`}
      </div>
      <div class="card">
        <label class="f" for="nm" style="margin-top:0">What's your name? <span class="es">¿Cómo te llamas?</span></label>
        <input id="nm" type="text" autocomplete="given-name" placeholder="Your name · Tu nombre" value="${S ? esc(S.settings.name) : ""}">
        <button class="btn" style="margin-top:16px" data-act="check">Find my level · Ver mi nivel (2&nbsp;min)</button>
        <p class="small muted center" style="margin:6px 0 0">A quick check so it starts at the right place. <span class="es">Una prueba rápida para empezar en tu nivel.</span></p>
      </div>
      ${signInLine()}
      <details class="card" style="margin-top:12px"><summary class="link">Or choose my level myself · O elegir mi nivel</summary>
        <div class="levels" style="margin-top:10px">
          <button class="opt" data-act="start" data-l="1">${art("sprout")}<span>Beginner (A1)<small>Simple words and sentences · Palabras y frases sencillas</small></span></button>
          <button class="opt" data-act="start" data-l="2">${art("plant")}<span>Elementary (A2)<small>Past tense, plans, daily life · Pasado, planes, vida diaria</small></span></button>
          <button class="opt" data-act="start" data-l="3">${art("tree")}<span>Intermediate (B1)<small>Opinions, longer reading · Opiniones, lecturas más largas</small></span></button>
          ${E ? `<button class="opt" data-act="start" data-l="4">${art("tree")}<span>Upper intermediate (B2)<small>Subjunctive, the news, real conversations · Subjuntivo y conversaciones reales</small></span></button>` : ""}
        </div>
        <p class="small muted" style="margin-top:12px">Not sure? Take the level check, or pick the easier one — it adapts quickly. <span class="es">¿No sabes? Haz la prueba o elige el más fácil.</span></p>
      </details>
      <button class="btn ghost" data-act="other">Back · Atrás</button>`, "onboarding");
  }

  /* ---------- placement test ----------
     Adaptive: 5 questions per level (2 vocab + 3 grammar from different topics).
     4/5 or better -> try the next level. Stops at the first level she doesn't pass. */
  const PASS = 4;
  function placementQs(lvl) {
    const v = shuffle(C.vocab.filter((x) => x.lvl === lvl)).slice(0, 2).map((it) => {
      const { o, idx } = optionSet(nw(it), others(it, isEs() ? "en" : "es", 3));
      return { label: "What does it mean? · ¿Qué significa?", prompt: esc(tw(it)), big: true, o, idx };
    });
    const byTopic = {};
    C.grammar.filter((x) => x.lvl === lvl).forEach((g) => (byTopic[g.topic] = byTopic[g.topic] || []).push(g));
    const g = shuffle(Object.keys(byTopic)).slice(0, 3).map((t) => {
      const it = pick(byTopic[t]);
      const { o, idx } = optionSet(it.a[0], it.d);
      return { label: "Fill the blank · Completa", prompt: esc(it.s).replace("___", '<span class="blank">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>'), big: false, o, idx };
    });
    return shuffle(v.concat(g));
  }
  function placement(onDone, onCancel) {
    let lvl = 1, qs = placementQs(1), i = 0, right = 0, asked = 0;
    const scores = {};
    const maxQ = 15;
    const step = () => {
      if (i >= qs.length) {
        scores[lvl] = right;
        if (right >= PASS && lvl < 3) { lvl++; qs = placementQs(lvl); i = 0; right = 0; }
        else return result();
      }
      const q = qs[i];
      setAct({
        quit: () => onCancel(),
        idk: () => { asked++; i++; step(); }
      });
      show(`<div style="--c:var(--primary)"><div class="topbar"><button class="x" data-act="quit" aria-label="Close">✕</button>
          <div class="bar"><i style="width:${Math.round((asked / maxQ) * 100)}%"></i></div><span class="chip">${bi("Level check", "Prueba de nivel")}</span></div>
        <div class="ex-label">${q.label}</div>
        <div class="prompt${q.big ? "" : " sentence"}">${q.prompt}</div>${mcUI(q.o)}
        <p class="center" style="margin-top:14px"><button class="link" data-act="idk">I don't know · No sé</button></p></div>`, "placement");
      wireMC(q.idx, (ok) => { if (ok) right++; asked++; i++; setTimeout(step, 650); });
    };
    const result = () => {
      // Placed at the highest level reached; failing level 1 still means A1.
      const placed = lvl;
      const lines = Object.keys(scores).map((l) => `<li>${C.levels[l]} — <b>${bi(`${scores[l]} of 5 right`, `${scores[l]} de 5 bien`)}</b>${scores[l] >= PASS ? ` · ${bi("passed", "aprobado")}` : ""}</li>`).join("");
      setAct({
        ok: () => onDone(placed),
        other: (b) => onDone(+b.dataset.l),
        quit: () => onCancel()
      });
      show(`<div class="center" style="margin-top:10px"><div class="pop">${art(["", "sprout", "plant", "tree"][placed], "big")}</div>
          <p class="muted" style="margin:0">Your starting level · Tu nivel</p>
          <h1 class="pop">${C.levels[placed]}</h1></div>
        <div class="card" style="margin-top:12px"><ul class="list">${lines}</ul>
          <p class="small muted" style="margin-top:8px">${placed === 1 && scores[1] < PASS ? "We'll start with the basics and move fast if it's easy. · Empezamos con lo básico y avanzamos rápido si es fácil." : "Everything adapts as you go. · Todo se ajusta mientras avanzas."}</p></div>
        <button class="btn" style="margin-top:14px" data-act="ok">Start here · Empezar aquí →</button>
        <div class="row" style="margin-top:10px;justify-content:center">${[1, 2, 3].filter((l) => l !== placed).map((l) => `<button class="btn ghost small" data-act="other" data-l="${l}">Start at ${C.levels[l].split(" · ")[0]} · Empezar en ${C.levels[l].split(" · ")[0]}</button>`).join("")}</div>`, "placement");
    };
    step();
  }

  /* ---------- home ---------- */
  function lvlName(skill) {
    const list = C[skill], sk = P().skills[skill];
    if (!list.length) return "–";
    return C.levels[list[Math.min(sk.ptr, list.length - 1)].lvl].split(" · ")[0];
  }
  // farm-state.js may be absent (old tests load only app.js): fall back to a no-op farm.
  const FARM = () => window.POCO_FARM || { status: () => ({}), sync: () => false, hatch: () => false };
  function farmWarning() {
    const f = ECO().farm;
    if (!FARM().status(f).urgent) return "";
    return f.pens.coop?.animals.some(a => a.hunger >= 2)
      ? islandText("Your chickens are hungry!", "¡Tus gallinas tienen hambre!")
      : islandText("Your animals are hungry!", "¡Tus animales tienen hambre!");
  }
  BASE.farm = () => window.POCO_SHOP.farm();
  // crops-state.js (the ten farms) may be absent too: same no-op fallback.
  const CROPS = () => window.POCO_CROPS || { status: () => ({}), sync: () => false };
  // jobs.js (companion jobs and taxes) may be absent too.
  const JOBS = () => window.POCO_JOBS || { sync: () => false, tax: () => ({ bills: [] }), locked: () => false };
  function taxWarning() {
    const t = JOBS().tax();
    if (!t.bills.length) return "";
    return t.late ? islandText("Taxes are late: the shop is closed", "Impuestos atrasados: la tienda está cerrada")
      : islandText("Pay my taxes", "Pagar mis impuestos");
  }
  BASE.jobs = () => window.POCO_SHOP.jobs();
  BASE.taxes = () => window.POCO_SHOP.taxes();
  // kitchen.js (cooking in the house) may be absent too: then the island phone has no Kitchen app.
  const KITCHEN = () => window.POCO_KITCHEN || { page: () => window.POCO_SHOP?.page(), canCook: () => false, missing: true };
  function cropsWarning() {
    const c = CROPS().status();
    if (c.wilting) return islandText("Your plants are wilting! Water them today.", "¡Tus plantas se marchitan! Riégalas hoy.");
    if (c.thirsty) return islandText("Water my fields", "Regar mis campos");
    if (c.ready) return islandText("My harvest is ready", "Mi cosecha está lista");
    return "";
  }
  BASE.fields = (b) => window.POCO_SHOP.fields(b?.dataset?.farm);
  // PETS: settle local calendar days before drawing either home screen.
  let petSavePending = false, cloudChecked = false;
  const petWarning = () => window.POCO_PETS?.warning(ECO(), today(), islandText) || "";
  function wallet() {
    const grabs = upForGrabs(), warning = petWarning(), farmAlert = farmWarning(), cropAlert = cropsWarning(), taxAlert = taxWarning(); // grabs: first finishes still open on this side, plus today's practice carrots
    return `<div class="eco-wallet">${carrot}<b>${ECO().carrots} ${islandText("carrots", "zanahorias")}<small class="eco-grabs" title="${islandText("New boards and games pay the most. Anything you finished before pays 1 a day.", "Lo nuevo paga más. Lo que ya terminaste paga 1 al día.")}">${islandText(`${grabs} more up for grabs`, `${grabs} más por ganar`)}</small></b>
      ${W3FAIL ? "" : `<button data-act="myIsland">${islandText("My island", "Mi isla")}</button>`}
      <button data-act="shop">${islandText("Shop", "Tienda")}</button></div>
      ${farmAlert ? `<button class="farm-alert" data-act="farm">${farmAlert}</button>` : ""}
      ${cropAlert ? `<button class="farm-alert" data-act="fields">${cropAlert}</button>` : ""}
      ${taxAlert ? `<button class="tax-alert" data-act="taxes">${taxAlert}</button>` : ""}
      ${warning ? `<button class="pet-warning" data-act="pets">${esc(warning)}</button>` :
        window.POCO_PETS && ECO().pets.owned.some(p => window.POCO_PETS.mood(p, today()).missed)
          ? `<button class="pet-warning" data-act="pets">${islandText("Feed my companions", "Alimentar a mis compañeros")}</button>` : ""}`;
  }
  function home(first) {
    stopRec();
    if (waitSide(() => home(first))) return;
    if (S?.eco) ECO();
    if (!SIDE) return pickSide();
    if (isGeo()) return S.settings.islandGeo && !W3FAIL ? island() : G().home();
    if (isEs() ? !S || !S.es : S.noLevel) return onboarding();
    if (S.settings[islandKey()] && (!first || W3ARRIVE) && !W3FAIL) return island();
    const t = today(), done = P().days[t] || {}, E = isEs();
    const remaining = SKILLS.filter((k) => !done[k]);
    const nDone = SKILLS.length - remaining.length;
    const h = new Date().getHours();
    const greet = h < 12 ? ["Good morning", "Buenos días"] : h < 19 ? ["Good afternoon", "Buenas tardes"] : ["Good evening", "Buenas noches"];
    const st = streak();
    const status = (k) => done[k] ? "Done · tap for more" : k === "translate" ? (E ? "One paragraph" : "One paragraph · Un párrafo") : dueItems(k).length ? `${dueItems(k).length} to review` : `${P().skills[k].load} new`;
    const learned = (k) => C[k].length ? C[k].filter((it) => S.items[it.id]).length / C[k].length : 0;
    const tic = (k) => E ? `<span class="tic">${icon(k, 30)}</span>` : `<img class="tic" src="art/cozy/${cozyArt(k)}.png" alt="">`;
    setAct({
      shop: () => window.POCO_SHOP.page(),
      wbplay: () => wbPlay(wbNow()),
      wblook: () => wbLook(wbNow()),
      wbone: () => wbOne(wbNow()),
      wbmode: (b) => { WL(wbNow()).hard = b.dataset.h === "1"; save(); wbRedraw(); },
      wblevel: (b) => { P().wbLevel = b.dataset.b; save(); wbRedraw(); },
      tile: (b) => startBlock(b.dataset.k, [], done[b.dataset.k] ? "extra" : "normal"),
      extra: (b) => startBlock(b.dataset.k, [], "extra"),
      all: () => { const r = remaining.slice(); startBlock(r[0], r.slice(1)); },
      island: () => island()
    });
    if (UI.tab() === "learn") {
      // Learn: every game, in sections that fold away. Lessons as compact tiles with how much of each course is learned.
      const tiles = SKILLS.map((k) => `<button class="tile lr-tile ${done[k] ? "done" : ""}" data-c="${k}" data-act="tile" data-k="${k}">${tic(k)}${UI.ring(learned(k), 34)}<span class="nm">${META[k].name}</span>${E ? "" : `<span class="tes">${META[k].es}</span>`}<span class="st">${done[k] ? icon("check") + " Done today" : status(k)}</span></button>`).join("");
      const more = remaining.length > 1 ? `<button class="btn alt" data-act="all">Do all ${remaining.length} now (~${remaining.length * 2} min)</button>`
        : remaining.length ? "" : `<p class="small muted lr-note">All done today. Another round? ${E ? "" : "· ¿Otra ronda?"}</p><div class="morebtns">${SKILLS.map((k) => `<button class="btn alt small" data-act="extra" data-k="${k}">${META[k].icon} ${META[k].name}</button>`).join("")}</div>`;
      const B = wbNow(), all = [].concat(...Object.values(BOARDS).map((A) => A.all || [A])), nb = all.filter(wbDone).length;
      const p = memo("plan"), nFit = p && p.fit ? p.fit.length : 0;
      show(`${band("Learn", E ? "Lessons, boards and checks" : "Aprender")}<div class="lr-list">
        ${UI.section("lessons", { ic: icon("learn"), title: E ? "Today's lessons" : "Today's lessons · Lecciones", status: `${nDone} of ${SKILLS.length} done today`, pct: nDone / SKILLS.length }, `<div class="tiles lr-tiles">${tiles}</div>${more}`)}
        ${B ? UI.section("boards", { ic: icon("boards"), title: E ? "Word boards" : "Word boards · Tableros", status: `${nb} of ${all.length} finished · now: ${esc(B.name)}`, pct: all.length ? nb / all.length : 0 }, wbCard(B)) : ""}
        ${UI.section("checks", { ic: icon("bolt"), title: E ? "Quick checks" : "Quick checks · Repasos", status: nFit ? `${nFit} due now` : "Nothing due right now", badge: nFit || "" }, memo("todayCard") || `<p class="small muted">Finish a lesson or a board to start your quick checks.</p>`)}
      </div>
      <p class="small muted center lr-level">Level · Nivel: <b>${lvlName("grammar")}</b> grammar · <b>${lvlName("translate")}</b> translation</p>
      <div class="lr-foot">${cloudLine()}${switchLine()}</div>`, "learn");
      return UI.restore();
    }
    // Today: one big button for the next best thing, today's lessons, carrots and missions.
    const step = nextStep(remaining);
    show(`
      <div class="homehead"><div class="papel"></div><div class="hi"><div><h1>¡Hola${S.settings.name ? ", " + esc(S.settings.name) : ""}!</h1>
        <p>${greet[E ? 1 : 0]}. ${remaining.length ? `${remaining.length} mini lesson${remaining.length === 1 ? "" : "s"} left today` : "You did it all today!"}</p></div>
        <div class="streak" title="Days in a row">${icon("fire")} ${st}</div></div>${parrot(118, remaining.length ? "" : "happy")}</div>
      ${todayGo(step, nDone / SKILLS.length, `${nDone}/${SKILLS.length}`)}
      <div class="tiles today-steps">${SKILLS.map((k) => `<button class="tile ${done[k] ? "done" : ""}" data-c="${k}" data-act="tile" data-k="${k}"><span class="ts-ic">${icon(done[k] ? "check" : k, 20)}</span><span class="nm">${META[k].name}</span></button>`).join("")}</div>
      ${first ? `<div class="tipbox"><b>Welcome!</b>Each day: 3 mini-sessions of about 2 minutes. They get a little bigger when you do well, and old material keeps coming back so it sticks.<br><span class="es">Cada día: 3 mini-sesiones de unos 2 minutos. Crecen poco a poco cuando te va bien, y lo viejo regresa para que no se olvide.</span></div>` : ""}
      ${reviewNote()}${wallet()}${mis("card") /* MISSION HOOK */}
      ${noRemindersHint()}`, "home");
  }
  // Under Learn: progress is saved to the account, or an invitation to make one.
  const cloudLine = () => window.__cloudOn ? `<p class="small muted center">Progress is saved to your account</p>`
    : window.POCO_CLOUD && window.POCO_CLOUD.on ? `<p class="small muted center">Save your progress so it follows you to any phone. <button class="link" data-act="acct">Sign in or create an account</button></p>` : "";
  // The Today tab's big button. step = { a (its data-act), ic, t (title), s (small line) }, ring = today's progress.
  const todayGo = (step, ring, label) => `<button class="today-go" ${step.a}><span class="tg-ic">${icon(step.ic, 30)}</span><span class="tg-t"><small>${bi("Continue", "Seguir")}</small><b>${step.t}</b><small>${step.s}</small></span>${UI.ring(ring, 52, label)}</button>`;
  // Due quick checks come first: they fade if left.
  function checksStep() {
    const p = memo("plan"), n = p && p.fit ? p.fit.length : 0;
    return n ? { a: `data-act="memChecks"`, ic: "bolt", t: `${n} quick check${n === 1 ? "" : "s"}`, s: `About ${Math.max(1, Math.round((p.fitSecs || 60) / 60))} min, before they fade` } : null;
  }
  // Language sides: quick checks, then today's next lesson, then a new word board, then another round of the most due lesson.
  function nextStep(remaining) {
    const c = checksStep(); if (c) return c;
    const n = SKILLS.length - remaining.length;
    if (remaining.length) { const k = remaining[0]; return { a: `data-act="tile" data-k="${k}"`, ic: k, t: META[k].name, s: `Lesson ${n + 1} of ${SKILLS.length} today · about 2 min` }; }
    const B = wbNow();
    if (B && !wbDone(B)) return { a: `data-act="wbplay"`, ic: "boards", t: esc(B.name), s: `A new word board · +${FIRST_MAX} carrots` };
    const k = SKILLS.slice().sort((x, y) => dueItems(y).length - dueItems(x).length)[0];
    return { a: `data-act="extra" data-k="${k}"`, ic: k, t: `Another round of ${META[k].name}`, s: "All done today. Extra practice keeps it fresh." };
  }
  /* ---------- 3D island home (world/): walk to a building to start its lesson, the bunny follows ---------- */
  let W3FAIL = false;
  function islandInfo() {
    const done = P().days[today()] || {};
    return SKILLS.map((k) => { const nDue = dueItems(k).length; return { k, done: !!done[k], status: k === "translate" ? islandText("One paragraph", "Un párrafo") : nDue ? islandText(`${nDue} to review`, "por repasar") : islandText(`${P().skills[k].load} new`, "nuevas") }; })
      .concat([(() => { const B = wbNow(); return { k: "boards", done: false, title: B ? B.name : "", sub: B ? B.about : "", pics: B && B.fan ? B.fan.map((x) => `art/${B.key}/${x}.jpg`) : [], status: B ? islandText(`${B.list.length} words`, "palabras") : "" }; })()]);
  }
  // One personal island per account, shared by all three sides.
  let farmChanged = false;
  function ECO() {
    const e = S.eco = S.eco || {};
    e.carrots = e.carrots || 0; e.total = e.total || 0; e.inv = e.inv || {}; e.placed = e.placed || []; e.diary = e.diary || []; e.fish = e.fish || {};
    if (!e.indoor && window.ISLAND_CATALOG?.starter) {
      e.indoor = ISLAND_CATALOG.starter.map(item => ({ ...item }));
      for (const item of e.indoor) e.inv[item.id] = (e.inv[item.id] || 0) + 1;
    }
    e.wall ??= null; e.floor ??= null;
    e.wear = e.wear || { player: {}, pet: {} }; e.coop = e.coop || { eggs: [], chickens: [] }; e.land = e.land || {};
    if (!e.land.size) {
      e.land.size = e.land.islet || e.inv.islet ? 4 : 1;
      delete e.land.islet; delete e.inv.islet;
      // Older placements share one lawn now. The world packs any that no longer fit.
      for (const p of e.placed) delete p.w;
    }
    if (!e.day || e.day.date !== today()) e.day = { date: today(), earned: 0, runs: {}, paid: {} };
    e.day.paid = e.day.paid || {}; e.day.runs = e.day.runs || {};
    if (JOBS().sync(e, today())) farmChanged = true; // first: workers act on each missed day, stepping the farm and fields
    if (FARM().sync(e, today())) farmChanged = true;
    if (CROPS().sync(e, today())) farmChanged = true;
    if (window.POCO_PETS?.sync(e, today(), SIDE)) { // PETS: don't advance savedAt before cloud comparison.
      if (cloudChecked) save(); else petSavePending = true;
    }
    return e;
  }
  /* ---------- CARROTS ----------
     New work pays well and is never capped: the first finish ever of a word board or of a Geography game, group and mode
     pays 30-40 (by accuracy), and a lesson round that brings new items pays 20-32 plus 3 a new item (up to 8).
     Anything already finished (a board or game played again, a review or practice round) pays 1 carrot, once a day per thing.
     A thing is the side + the board, game or lesson skill; the date is S.eco.day.date. Its second replay that day pays 0.
     There is no daily cap any more: replays are 1 a day each, and new work runs out with the content. */
  const FIRST_MAX = 40;
  const firstPay = (acc) => 30 + Math.round(10 * Math.max(0, Math.min(1, acc)));
  const lessonPay = (acc, nNew) => 20 + Math.round(12 * Math.max(0, Math.min(1, acc))) + 3 * Math.min(8, nNew);
  const paidKey = (thing) => SIDE + ":" + thing;
  const paidToday = (thing) => !!ECO().day.paid[paidKey(thing)];
  // how: "first" (first finish ever), "new" (a lesson round with nNew new items) or "again" (done before: 1 a day)
  function payCarrots(thing, how, acc, nNew) {
    const e = ECO(), { day } = e, key = paidKey(thing);
    let amount = 0, line;
    if (how === "first") { amount = firstPay(acc); line = bi(`+${amount} carrots for a first finish`, `+${amount} zanahorias por terminarlo por primera vez`); }
    else if (how === "new") { amount = lessonPay(acc, nNew || 0); line = bi(`+${amount} carrots for new material`, `+${amount} zanahorias por material nuevo`); }
    else if (!day.paid[key]) { amount = 1; line = bi("+1 carrot for practising (once a day)", "+1 zanahoria por practicar (una vez al día)"); }
    else line = bi("Already got today's carrot for this", "Ya ganaste la zanahoria de hoy por esto");
    if (how === "again") day.paid[key] = 1; // this thing's practice carrot for today is used (paid now, or already)
    day.runs[key] = (day.runs[key] || 0) + 1;
    day.earned += amount; e.carrots += amount; e.total += amount;

    const hatched = FARM().hatch(e);
    return `<div class="eco-reward">${carrot}<div><b>${line}</b>
      <div>${bi(`Total ${e.carrots}`, `En total ${e.carrots}`)}</div></div></div>
      ${hatched ? `<p class="eco-hatch">${bi("Your egg hatched!", "¡Tu huevo nació!")}</p>` : ""}`;
  }
  // Lessons: a round with new items pays for new material; a round of only old items (review, practice) is practice.
  const lessonReward = (skill, acc, mode, nNew) => payCarrots("lesson:" + skill, mode !== "practice" && nNew > 0 ? "new" : "again", acc, nNew);
  // Word boards: one thing a board, whatever the mode. done = finished before, in any mode.
  const wbThing = (B) => `wb:${B.key}:${B.n || 1}`;
  const wbDone = (B) => Object.keys((P()[wbId(B)] || {}).bests || {}).some((k) => isEs() || (B.n ? k.startsWith(B.n + ":") : !/^\d+:/.test(k)));
  // "N carrots up for grabs" on this side: every first finish still open, plus today's unclaimed practice carrots.
  function upForGrabs() {
    let n = 0;
    const add = (thing, done) => { n += !done ? FIRST_MAX : paidToday(thing) ? 0 : 1; };
    if (isGeo()) G().grabs(add); // its games and trouble boards
    else Object.values(BOARDS).forEach((A) => (A.all || [A]).forEach((B) => add(wbThing(B), wbDone(B))));
    return n;
  }
  // The reward tag on a board or game button: "+40" not finished yet, "+1 today", or a check once today's carrot is in.
  function rwTag(thing, done, canon) {
    if (!done && canon !== false) return `<small class="rw new">+${FIRST_MAX}</small>`;
    return paidToday(thing) ? `<small class="rw got">✓ ${islandText("today", "hoy")}</small>` : `<small class="rw">+1 ${islandText("today", "hoy")}</small>`;
  }
  const rwSide = (best, tag) => `<span class="rwr">${best}${tag}</span>`; // best score and reward, together on the right of a button
  const islandKey = () => (isGeo() ? "islandGeo" : isEs() ? "islandEs" : "island");
  let W3ARRIVE = false; // true right after sailing over on the Ecocat
  let ISL_LAST = null; // the island open last (its options), so pages opened from its phone can go back to it
  function island(opts) {
    opts = opts || {};
    if (waitSide(() => island(opts)) || waitLife(() => island(opts))) return;
    const personal = !!(opts.home || opts.visit || opts.place);
    ISL_LAST = opts;
    stopRec();
    if (!personal && !S.settings[islandKey()]) { S.settings[islandKey()] = true; save(); }
    setAct({});
    show(`<div class="isl" id="isl"></div>`, "island");
    const arrive = W3ARRIVE; W3ARRIVE = false;
    const el = $("#isl"), fail = (e) => { console.error("island", e && (e.stack || e.message || e)); W3FAIL = true; S.settings[islandKey()] = false; save(); toast(bi("The 3D island didn't load here", "La isla 3D no cargó")); home(); };
    import("./world/world3d.js").then((m) => {
      if (!m.supported()) return fail();
      return Promise.resolve(m.start(el, {
        world: personal ? "home" : SIDE, player: me(), look: look(), arrive, place: opts.place,
        lang: SIDE === "en" ? "bi" : "en",
        pets: BASE.pets, petWarning: petWarning(), today, // PETS
        eco: ECO(), visit: opts.visit || null,
        save, toast, shop: () => window.POCO_SHOP ? POCO_SHOP.page() : null, friends: () => window.POCO_FRIENDS ? POCO_FRIENDS.page() : null,
        kitchen: KITCHEN().missing ? null : () => KITCHEN().page(),
        name: S.settings.name || "",
        // MISSION HOOK: the island bar's live carrot count, its Missions button and badge, the quick-checks pill, progress from the island
        carrots: () => ECO().carrots, missions: (host, back) => mis("open", host, back), settings, dot: () => !!mis("dot"), hud: (el) => mis("hud", el), note: (k) => mis("note", k),
        info: isGeo() ? () => G().islandInfo() : islandInfo,
        open: (k) => isGeo() ? G().game(k) : k === "boards" ? wbPlay(wbNow()) : startBlock(k, [], (P().days[today()] || {})[k] ? "extra" : "normal"),
        exit: () => { S.settings[islandKey()] = false; save(); home(); },
        sail: sailTo,
        fail
      })).then(() => { if (!opts.visit && el.isConnected) window.POCO_SHOP?.warning(el); });
    }).catch(fail);
  }
  // Arrive by Ecocat: from the dock, or to join a friend from the Friends page (friends.js).
  function sailTo(to) {
    W3ARRIVE = true;
    if (to === "home") return island({ home: true });
    setSide(SIDES[to] ? to : isGeo() ? "en" : "geo");
    S.settings[islandKey()] = true; save(); home();
  }
  const switchLine = () => Object.keys(SIDES).filter((k) => k !== SIDE).map((k) => `<button class="btn ghost small swap" data-act="swap" data-v="${k}">Switch to ${esc(SIDES[k])}</button>`).join("");
  BASE.pets = () => window.POCO_SHOP.pets(); // PETS
  BASE.myIsland = () => island({ home: true });
  BASE.swap = (b) => { setSide(b.dataset.v); home(); };
  // Results of the daily protest review, shown once.
  let REVIEWS = [];
  function reviewNote() {
    if (!REVIEWS.length) return "";
    const yes = REVIEWS.filter((r) => /^approved/.test(r.verdict || ""));
    const rows = REVIEWS.slice(0, 5).map((r) => `<li>${/^approved/.test(r.verdict || "") ? "<b>Approved:</b>" : "<b>Not approved:</b>"} “${esc(r.answer)}” <span class="muted">(${esc(r.expected)})</span>${(r.verdict || "").split(":").slice(1).join(":").trim() ? `<br><span class="small muted">${esc((r.verdict || "").split(":").slice(1).join(":").trim())}</span>` : ""}</li>`).join("");
    return `<div class="card small" style="margin-top:12px"><div class="hart">${art("mail")}<b>Your protests were reviewed · Revisamos tus reclamos</b></div>
      <p style="margin:4px 0">${yes.length} of ${REVIEWS.length} approved. Approved answers now count as correct.</p><ul style="margin:6px 0 8px;padding-left:18px">${rows}</ul>
      <button class="link small" data-act="revok">OK, got it</button></div>`;
  }
  BASE.revok = () => { S.revSeen = Math.max(S.revSeen || 0, ...REVIEWS.map((r) => r.id)); REVIEWS = []; save(); home(); };
  function noRemindersHint() {
    if (S.settings.remindersSet) return "";
    return `<div class="card small center" style="margin-top:12px">${art("bell", "mid")}<br>Want a nudge? <button class="link" data-act="goset">Set daily reminders</button></div>`;
  }
  BASE.goset = () => settings();
  BASE.acct = (b) => accountView(b);
  BASE.overseer = () => overseer();

  /* ---------- block runner ---------- */
  function startBlock(skill, chain, mode) {
    stopRec();
    mode = mode || "normal";
    const queue = buildQueue(skill, mode);
    if (!queue.length) {
      if (mode === "normal") { P().days[today()] = P().days[today()] || {}; P().days[today()][skill] = { c: 0, n: 0, empty: true }; save(); }
      setAct({ back: () => (chain && chain.length ? startBlock(chain[0], chain.slice(1)) : home()) });
      show(`<div class="card center">${parrot(96, "happy")}<h2>Nothing to do here yet</h2><p class="muted">You're all caught up with ${META[skill].name.toLowerCase()}. New material appears as you progress.</p><button class="btn" data-act="back">Continue</button></div>`, "block");
      return;
    }
    R = {
      skill, mode, practice: mode !== "normal", chain: chain || [], queue,
      total: new Set(queue.map((q) => q.it.id)).size,
      done: 0, correct: 0, missed: [], newCount: queue.filter((q) => q.isNew).length
    };
    RUN = runner();
    nextEx();
  }
  function nextEx() {
    if (!R) return home();
    if (!R.queue.length) return finishBlock();
    const q = R.queue.shift();
    R.cur = q; R.next = null;
    setAct({});
    ({ grammar: exGrammar, translate: exTranslate, speaking: exSpeaking })[R.skill](q);
  }
  function resolve(q, ok, hard) {
    if (q.retry) return;
    if (!q.check) { R.done++; if (ok) R.correct++; }
    if (!ok) R.missed.push(q.it);
    record(R.skill, q.it, ok, !!q.practice, hard);
    if (!ok && q.it.kind !== "talk") R.queue.splice(Math.min(3, R.queue.length), 0, { it: q.it, retry: true });
  }
  function shell(inner) {
    const pct = R.skill === "translate" ? 0 : Math.round((R.done / R.total) * 100);
    return `<div class="gx-play" style="--c:var(--${R.skill})"><div class="topbar"><button class="x" data-act="quit" aria-label="Close">✕</button>
      <div class="bar"><i style="width:${pct}%"></i></div>${RUN ? RUN.html() : ""}<span class="chip">${META[R.skill].icon} ${R.mode === "extra" ? "Extra" : R.mode === "practice" ? "Review" : META[R.skill].name}</span></div>
      ${inner}<div id="fb"></div></div>`;
  }
  function fb(ok, title, detail, btnText) {
    fbAt = Date.now();
    const el = $("#fb");
    el.innerHTML = `<div class="fb ${ok ? "ok" : "no"}"><div class="t">${title}</div>${detail ? `<div class="d">${detail}</div>` : ""}<button class="btn" id="cont" data-act="cont">${btnText || "Continue"}<kbd class="gx-key">Enter</kbd></button></div>`;
    if (!(document.activeElement && document.activeElement.id === "ans")) $("#cont").focus({ preventScroll: true }); // a typed answer keeps its keyboard
    el.scrollIntoView({ block: "nearest", behavior: "smooth" });
    if (ok) yay(el.firstChild, RUN ? RUN.hit() : 1); else { nope(el.firstChild); if (RUN) RUN.miss(); }
  }
  const sayBtn = (t, slow, label) => `<button class="icon-btn" data-act="say" data-t="${esc(t)}" ${slow ? 'data-slow="1"' : ""} aria-label="${label || (slow ? "Listen slowly" : "Listen")}">${slow ? "<b>½×</b>" : icon("sound")}</button>`;
  /* Answer boxes that stay on screen between questions: a miss shakes the box red, and it goes back to plain as soon as
     the learner types again (same question) or the next question shows (inputClear in each game's ask). */
  function inputClear(inp) { if (inp) { inp.classList.remove("shake", "wrong", "right"); inp.removeAttribute("aria-invalid"); } }
  function inputMiss(inp) {
    if (!inp) return;
    inp.classList.remove("shake"); void inp.offsetWidth; inp.classList.add("shake"); inp.setAttribute("aria-invalid", "true");
    if (!inp.__clr) { inp.__clr = () => inputClear(inp); inp.addEventListener("input", inp.__clr); }
  }
  const typedUI = (ph) => `<input class="input" id="ans" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${ph || "Type here…"}"><button class="btn" id="check" data-act="check" style="margin-top:12px">Check</button>`;
  function mcUI(options) {
    return `<div class="opts">${options.map((o, i) => `<button class="opt" data-act="pick" data-i="${i}">${esc(o)}</button>`).join("")}</div>`;
  }
  /* Wires up a multiple-choice question. onPick(ok) is called once. */
  function wireMC(correctIdx, onPick) {
    let locked = false;
    ACT.pick = (b) => {
      if (locked) return; locked = true;
      const i = +b.dataset.i, ok = i === correctIdx;
      appEl.querySelectorAll(".opt").forEach((o, j) => {
        if (j === correctIdx) o.classList.add("right");
        else if (j === i) o.classList.add("wrong");
        else o.classList.add("dim");
      });
      kick(b, ok ? "gx-ok" : "gx-no");
      onPick(ok);
    };
  }
  /* Wires up a typed answer. judge(input) -> 'ok'|'close'|'no'|'empty'. */
  function wireType(judge, onDone) {
    let locked = false;
    ACT.check = () => {
      if (locked) { goOn(); return; } // Enter again: go on
      const inp = $("#ans"), r = judge(inp.value);
      if (r === "empty") { inp.focus(); return; }
      locked = true; inp.readOnly = true; // no blur: on a phone the keyboard stays up and nothing jumps
      inp.classList.add(r === "no" ? "wrong" : "right");
      $("#check").hidden = true;
      onDone(r !== "no", r);
    };
    const inp = $("#ans"); if (inp) setTimeout(() => inp.focus({ preventScroll: true }), 50);
  }
  // Words close enough that either answer is fair: never offer one as the wrong choice for the other.
  const CLOSE = [["manager", "boss"]];
  const close = (a, b) => CLOSE.some((g) => g.includes(a) && g.includes(b));
  function others(it, key, n) {
    const pool = shuffle(C.vocab.filter((x) => x.id !== it.id && x[key] !== it[key] && !close(x.en, it.en)));
    const same = pool.filter((x) => x.lvl === it.lvl);
    return same.concat(pool.filter((x) => x.lvl !== it.lvl)).slice(0, n).map((x) => x[key]);
  }
  function optionSet(correct, wrongs) {
    const o = shuffle([correct].concat(wrongs));
    return { o, idx: o.indexOf(correct) };
  }

  /* Shared mic button logic: one tap = listen for one phrase. */
  function wireMic(onText, talk) { // talk(text): free talk, listening until the mic is tapped again, the words shown as they come
    let listening = false, latest = "";
    ACT.mic = () => {
      const mic = $("#mic"), st = $("#mst");
      if (!mic || mic.dataset.off) return;
      if (listening) { stopRec(true); return; }
      listening = true; mic.classList.add("rec"); st.textContent = talk ? "Listening… tap to stop" : "Listening… speak now";
      if (TTS_OK) speechSynthesis.cancel();
      startRec(!!talk, talk && ((t) => { latest = t; talk(t); }), (txt, err) => {
        listening = false;
        if (!mic.isConnected || mic.dataset.off) return;
        mic.classList.remove("rec");
        if (/not-allowed/.test(err)) { st.textContent = "Please allow the microphone, then try again. · Permite el micrófono."; return; }
        if (!(txt = txt || latest)) { st.textContent = bi("I didn't hear anything. Tap the mic and try again.", "No te oí. Toca el micrófono e inténtalo otra vez."); return; }
        onText(txt, st);
      });
    };
  }
  const micUI = (hint, alt) => `<div id="res"></div><button class="big-mic" id="mic" data-act="mic" aria-label="Speak">${icon("speaking", 28)}</button>
      <p class="center small muted" id="mst">${hint}</p>${alt ? `<p class="center">${alt}</p>` : ""}`;
  const offMic = () => { const m = $("#mic"); if (m) { m.dataset.off = "1"; m.hidden = true; } stopRec(); };
  // "Mic not working? Rate yourself": swap the mic for two buttons so she really rates herself.
  const selfRow = (yes, no) => { offMic(); const l = $('#app .link[data-act="self"]'); const st = $("#mst"); if (st) st.hidden = true;
    if (l) l.parentElement.outerHTML = selfBtns(yes, no); };
  // Stacked full width, so the two-language labels stay on one line each on a small phone.
  const selfBtns = (yes, no) => `<div class="row" style="flex-direction:column;align-items:stretch"><button class="btn" data-act="self" data-ok="1">${yes}</button><button class="btn alt" data-act="self" data-ok="0">${no}</button></div>`;
  /* true if every word of `answer` appears in what was heard */
  function heardAll(answer, txt) {
    const t = wordsT(answer), hit = alignWords(t, wordsT(txt));
    return t.length > 0 && hit.every(Boolean);
  }

  /* ---------- GRAMMAR ---------- */
  /* Ladder: first sight = multiple choice with the tip. Then: word tiles -> type the word ->
     say the whole sentence -> mixed. */
  function grammarMode(q, s) {
    if (q.retry || !s) return "mc";
    if (s.box <= 1) return "tiles";
    if (s.box === 2) return "type";
    if (s.box === 3) return SR ? "say" : "tiles";
    return pick(SR ? ["type", "tiles", "say"] : ["type", "tiles"]);
  }
  const hintOf = (it) => { const m = it.s.match(/\(([^)]*)\)\s*$/); return m ? m[1] : ""; };
  const cleanFull = (it, ans) => it.s.replace("___", ans || it.a[0]).replace(/\s*\([^)]*\)\s*$/, "").trim();
  function exGrammar(q) {
    const it = q.it, s = S.items[it.id];
    const mode = grammarMode(q, s);
    if (mode === "tiles") return grammarTiles(q);
    if (mode === "say") return grammarSay(q);
    const typed = mode === "type";
    const tipHtml = `<div class="tipbox"><b>${esc(it.topic)}</b>${esc(it.tip)}${S.settings.es && it.tipEs ? `<br><span class="es">${esc(it.tipEs)}</span>` : ""}</div>`;
    const autoTip = q.isNew && !q.retry;
    const sentence = esc(it.s).replace("___", '<span class="blank">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>');
    const wrapTip = autoTip ? tipHtml : `<div id="tipslot"><button class="link" data-act="tip">Need a hint? · ¿Una pista?</button></div>`;
    setAct({ tip: () => { $("#tipslot").innerHTML = tipHtml; } });
    const done = (ok, r) => {
      resolve(q, ok);
      const full = `<b>${esc(it.full)}</b> ${sayBtn(it.full)}`;
      if (ok) { fb(true, r === "accent" ? accentMsg($("#ans").value, it.a) : r === "close" ? "Almost! Check the spelling." : pick(PRAISE), full); say(it.full); }
      else fb(false, "Not quite — the answer is:", full + (autoTip ? "" : tipHtml));
    };
    if (!typed) {
      const { o, idx } = optionSet(it.a[0], it.d);
      show(shell(`<div class="ex-label">Fill the blank</div>${wrapTip}<div class="prompt sentence">${sentence}</div>${mcUI(o)}`), "block");
      wireMC(idx, (ok) => done(ok));
    } else {
      show(shell(`<div class="ex-label">Type the missing word(s)</div>${wrapTip}<div class="prompt sentence">${sentence}</div>${typedUI()}`), "block");
      wireType((v) => (isEs() ? checkEs(v, it.a) : checkTyped(v, it.a, false)), (ok, r) => done(ok, r));
    }
  }
  const grammarTipHtml = (it) => `<div class="tipbox"><b>${esc(it.topic)}</b>${esc(it.tip)}${S.settings.es && it.tipEs ? `<br><span class="es">${esc(it.tipEs)}</span>` : ""}</div>`;
  function grammarResult(q, ok, extra) {
    const it = q.it, full = cleanFull(it);
    resolve(q, ok);
    const line = `<b>${esc(full)}</b> ${sayBtn(full)}`;
    if (ok) { fb(true, pick(PRAISE), line + (extra || "")); say(full); }
    else fb(false, "Not quite — the sentence is:", line + (extra || "") + grammarTipHtml(it));
  }

  /* Word tiles: hear the sentence, build it from tiles. One extra "trap" tile with the wrong form. */
  function grammarTiles(q) {
    const it = q.it, full = cleanFull(it), hint = hintOf(it);
    const words = full.split(/\s+/);
    const norm = isEs() ? (x) => normT(deaccent(x)) : normT; // Spanish: compare without accents ("él" isn't an empty word)
    const inSentence = new Set(words.map(norm));
    const trap = it.d.find((d) => !/\s/.test(d) && !inSentence.has(norm(d)));
    const bank = shuffle(words.concat(trap ? [trap] : []).map((w, i) => ({ w, i })));
    let built = [];
    const render = () => {
      $("#built").innerHTML = built.length ? built.map((t) => `<button class="tk" data-act="tk" data-from="built" data-i="${t.i}">${esc(t.w)}</button>`).join("") : `<span class="muted small">Tap the words in order · Toca las palabras en orden</span>`;
      $("#bank").innerHTML = bank.map((t) => built.includes(t) ? `<span class="tk ghost">${esc(t.w)}</span>` : `<button class="tk" data-act="tk" data-from="bank" data-i="${t.i}">${esc(t.w)}</button>`).join("");
      $("#check").disabled = !built.length;
    };
    let locked = false;
    setAct({
      tk: (b) => {
        if (locked) return;
        const t = bank.find((x) => x.i === +b.dataset.i);
        if (b.dataset.from === "bank") built.push(t); else built = built.filter((x) => x !== t);
        render();
      },
      ghint: () => { $("#ghint").innerHTML = `<div class="prompt sentence" style="font-size:1.1rem">${esc(it.s).replace("___", '<span class="blank">&nbsp;&nbsp;&nbsp;&nbsp;</span>')}</div>`; },
      check: () => {
        if (locked || !built.length) return;
        locked = true;
        const answer = norm(built.map((t) => t.w).join(" "));
        const ok = it.a.some((a) => norm(cleanFull(it, a)) === answer);
        $("#built").classList.add(ok ? "right" : "wrong");
        $("#check").hidden = true;
        grammarResult(q, ok, trap && ok ? `<br><span class="small muted">You skipped the trap word “${esc(trap)}”</span>` : "");
      }
    });
    show(shell(`<div class="ex-label">Build the sentence · Arma la oración</div>
      ${TTS_OK ? `<div class="row" style="margin-bottom:6px">${sayBtn(full)}${sayBtn(full, true)}<span class="small muted">Listen, then build it. One word doesn't belong!</span></div>` : `<p class="small muted">Build the sentence. One word doesn't belong!</p>`}
      ${hint ? `<p class="small"><b>Hint:</b> ${esc(hint)}</p>` : ""}
      <div id="ghint">${TTS_OK ? `<button class="link small" data-act="ghint">Show the sentence with a blank</button>` : `<div class="prompt sentence" style="font-size:1.1rem">${esc(it.s).replace("___", '<span class="blank">&nbsp;&nbsp;&nbsp;&nbsp;</span>')}</div>`}</div>
      <div id="built" class="tilebox built"></div>
      <div id="bank" class="tilebox"></div>
      <button class="btn" id="check" data-act="check" style="margin-top:12px">Check</button>`), "block");
    render();
    if (TTS_OK) setTimeout(() => say(full), 250);
  }

  /* Say it: see the sentence with a blank, say the whole correct sentence out loud. */
  function grammarSay(q) {
    const it = q.it, full = cleanFull(it);
    let tries = 0;
    setAct({ giveup: () => { offMic(); grammarResult(q, false); }, nomic: () => { offMic(); grammarTiles(q); } });
    show(shell(`<div class="ex-label">Say the whole sentence · Di la oración completa</div>
      <div class="prompt sentence">${esc(it.s).replace("___", '<span class="blank">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>')}</div>
      ${micUI("Fill the blank in your head, then say the full sentence", `<button class="link small" data-act="giveup">Show me</button> · <button class="link small" data-act="nomic">Can't talk now</button>`)}`), "block");
    wireMic((txt, st) => {
      tries++;
      const target = wordsT(full), hit = alignWords(target, wordsT(txt));
      const score = hit.filter(Boolean).length / target.length;
      const blankOk = it.a.some((a) => heardAll(a, txt));
      if (blankOk && score >= 0.75) { offMic(); return grammarResult(q, true, `<br><span class="small muted">I heard: “${esc(txt)}”</span>`); }
      if (tries >= 2) { offMic(); return grammarResult(q, false, `<br><span class="small muted">I heard: “${esc(txt)}”</span>`); }
      $("#res").innerHTML = `<p class="heard center">I heard: “${esc(txt)}”</p>`;
      st.textContent = blankOk ? "Say the whole sentence clearly — try again." : "Check the missing word and try again.";
    });
  }

  /* ---------- TRANSLATE: a short paragraph in the language being learned, written in your own ----------
     The check (translate.js) counts the model translation's key words in any order, then she decides: got it, or not quite. */
  const TR = window.POCO_TRANSLATE;
  // The lesson words in a paragraph, for "Words that help". Spanish words are found without their article.
  function helpWords(it) {
    if (it.words) return it.words;
    const lower = it.text.toLowerCase(); // a plain search first: a RegExp only for words that might be there
    const has = isEs() ? (v) => { const w = bareEs(v.es.split("/")[0]); return w.length > 1 && lower.includes(w.toLowerCase()) && esWordRe(escRe(w), "i").test(it.text); }
      : (v) => lower.includes(v.en.toLowerCase()) && new RegExp("\\b" + escRe(v.en) + "(s|es|ed|d|ing)?\\b", "i").test(it.text);
    return (it.words = C.vocab.filter(has).sort((a, b) => tw(b).length - tw(a).length).slice(0, 10));
  }
  // The model text with its key words marked: found (tr-hit) or missed (tr-miss). parts line up with the text's words.
  function trMark(text, parts) {
    let j = 0;
    return String(text).split(/([\p{L}\p{N}’']+)/u).map((x, i) => {
      if (!(i % 2)) return esc(x);
      const p = parts[j++] || {};
      return p.key ? `<span class="${p.hit ? "tr-hit" : "tr-miss"}">${esc(x)}</span>` : esc(x);
    }).join("");
  }
  function exTranslate(q) {
    const it = q.it, E = isEs(), two = (en, es) => (E ? en : `${en} · ${es}`);
    const words = helpWords(it);
    setAct({
      help: () => { $("#trhelp").innerHTML = words.map((v) => `<span class="chip">${esc(tw(v))} = ${esc(nw(v).replace(/\s*\([^)]*\)/g, ""))}</span>`).join(" "); }, // notes like "(also: …)" left out
      check: () => {
        const inp = $("#ans"), r = TR.check(inp.value, it.model, E ? "en" : "es");
        if (r.verdict === "empty") return inp.focus();
        inp.readOnly = true; $("#check").hidden = true; fbAt = Date.now();
        const pct = Math.round(r.score * 100);
        const head = r.verdict === "ok" ? two("Great translation!", "¡Muy buena traducción!") : r.verdict === "close" ? two("Close! Compare them:", "¡Casi! Compáralas:") : two("Compare them:", "Compáralas:");
        $("#fb").innerHTML = `<div class="tr-res"><div class="row spread"><b>${head}</b><span class="chip">${two(`${pct}% of the key words`, `${pct}% de las palabras clave`)}</span></div>
          <div class="tr-cols"><div><small>${two("Model", "Modelo")}</small><p>${trMark(it.model, r.parts)}</p></div>
            <div><small>${two("Yours", "La tuya")}</small><p>${esc(inp.value.trim())}</p></div></div>
          ${r.missed.length ? `<p class="small">${two("Key words you missed", "Palabras clave que faltaron")}: ${r.missed.map((w) => `<b class="tr-miss">${esc(w)}</b>`).join(", ")}</p>` : ""}
          <p class="small muted">${two("Other words can be right too. You decide: did you get the meaning?", "Otras palabras también pueden estar bien. Tú decides: ¿entendiste la idea?")}</p>
          <div class="tr-mark"><button class="btn" id="cont" data-act="got">${two("I got it", "Lo entendí")}</button><button class="btn alt" data-act="notyet">${two("Not quite", "Todavía no")}</button></div></div>`;
        $("#cont").focus({ preventScroll: true });
        $("#fb").scrollIntoView({ block: "nearest", behavior: "smooth" });
        if (r.verdict !== "no") yay($("#fb").firstChild, 1); else nope($("#fb").firstChild);
        // Her mark decides. The key-word score only sets how many carrots: at least 80% for "got it", at most 50% for "not quite".
        const end = (got) => {
          if (Date.now() - fbAt < 250) return;
          record("translate", it, got, !!q.practice);
          R.done = 1; R.correct = got ? 1 : 0; R.acc = got ? Math.max(r.score, 0.8) : Math.min(r.score, 0.5);
          if (!got) R.missed.push(it);
          finishBlock();
        };
        setAct({ got: () => end(true), notyet: () => end(false) });
      }
    });
    show(shell(`<div class="ex-label">${q.isNew ? two("New paragraph", "Párrafo nuevo") : two("Translate it again", "Tradúcelo otra vez")} · ${esc(C.levels[it.lvl].split(" · ")[0])}</div>
      <h2>${esc(it.title)}</h2>
      <div class="card passage" lang="${E ? "es" : "en"}">${esc(it.text)}</div>
      <div class="row" style="margin:10px 0">${sayBtn(it.text)}${sayBtn(it.text, true)}<span class="small muted">${E ? "Write it in English" : "Write it in Spanish · Escríbelo en español"}</span></div>
      <textarea class="input tr-in" id="ans" rows="5" autocomplete="off" autocapitalize="sentences" spellcheck="false" placeholder="${two("Your translation…", "Tu traducción…")}"></textarea>
      ${words.length ? `<div id="trhelp" class="small" style="margin:8px 0"><button class="link small" data-act="help">${two("Words that help", "Palabras de ayuda")}</button></div>` : ""}
      <button class="btn" id="check" data-act="check" style="margin-top:12px">${two("Check", "Revisar")}</button>`), "block");
    setTimeout(() => { const a = $("#ans"); if (a) a.focus({ preventScroll: true }); }, 50);
  }

  /* ---------- SPEAKING ---------- */
  function exSpeaking(q) {
    const it = q.it, s = S.items[it.id], box = s ? s.box : 0;
    if (it.kind === "talk") return exTalk(q, box);
    const thresh = box >= 3 ? 0.85 : 0.7;
    const target = wordsT(it.text), tipsOn = isEs() || S.settings.es; // Spanish side: the tips are in English, always shown
    let attempts = 0, finished = false;
    const tipH = it.tip && tipsOn ? `<div class="tipbox"><b>Pronunciation tip</b><span class="es" style="font-style:normal">${esc(it.tip)}</span></div>` : "";
    // Stages: 0-1 listen & repeat · 2-3 read it yourself first (audio after your try) · 4+ repeat from memory (text hidden)
    const stage = q.retry || !SR ? 0 : box <= 1 ? 0 : box <= 3 ? 1 : 2;
    const label = ["Listen, then repeat · Escucha y repite", "Read it out loud yourself · Léela tú primero", "Listen — no text! · ¡Sin texto!"][stage];
    const autoplay = stage !== 1;
    const header = `<div class="ex-label">${q.isNew ? "New phrase" : "Say it again"} · ${label}</div>
      <div class="prompt sentence" id="tgt">${stage === 2 ? `<span class="muted">Listen carefully, then say it…</span> <button class="link small" data-act="showtxt">show text</button>` : esc(it.text)}</div>
      <div class="speak-row" id="sprow" ${stage === 1 ? "hidden" : ""}>${sayBtn(it.text)}${sayBtn(it.text, true)}</div>${stage === 1 ? "" : tipH}`;
    const finish = (ok, note) => {
      finished = true; offMic(); resolve(q, ok);
      fb(ok, ok ? pick(PRAISE) : "Keep practicing this one", note || "", "Continue");
    };
    const self = `<button class="link small" data-act="self">${bi("Mic not working? Rate yourself", "¿No funciona el micrófono? Califícate tú")}</button>`;
    setAct({});
    if (!SR) {
      show(shell(`${header}<p class="muted small">Your browser can't listen to you (try Chrome or Safari). Say it out loud, then tell me how it went.</p>
        ${selfBtns(bi("I said it", "Lo dije"), bi("Need more practice", "Necesito practicar"))}`), "block");
      ACT.self = (b) => finish(b.dataset.ok === "1");
      setTimeout(() => say(it.text), 250);
      return;
    }
    show(shell(header + micUI(bi("Tap the mic and say the sentence", "Toca el micrófono y di la frase"), self)), "block");
    if (autoplay) setTimeout(() => say(it.text), 250);
    ACT.showtxt = () => { $("#tgt").textContent = it.text; };
    ACT.self = (b) => { stopRec(); if (finished) return; if (!b.dataset.ok) return selfRow(bi("I said it", "Lo dije"), bi("Need more practice", "Necesito practicar")); b.parentElement.remove(); finish(b.dataset.ok === "1"); };
    wireMic((txt, st) => {
      attempts++;
      const sp = $("#sprow"); if (sp) sp.hidden = false; // after a try, she can listen to compare
      const heard = wordsT(txt), hit = alignWords(target, heard);
      const score = hit.filter(Boolean).length / target.length;
      let off = 0;
      $("#tgt").innerHTML = it.text.split(/\s+/).map((w) => {
        const n = wordsT(w).length, idxs = [];
        for (let k = 0; k < n; k++) idxs.push(off + k);
        off += n;
        const matched = idxs.every((k) => hit[k]);
        return `<span class="${matched ? "m" : "x"}">${esc(w)}</span>`;
      }).join(" ");
      $("#tgt").classList.add("words");
      $("#res").innerHTML = `<p class="heard">I heard: “${esc(txt)}” · ${Math.round(score * 100)}%</p>`;
      if (score >= thresh) finish(true, `You said it clearly (${Math.round(score * 100)}%).`);
      else if (attempts >= 2) finish(false, `Listen once more and compare.${it.tip && tipsOn ? `<br><span class="es">${esc(it.tip)}</span>` : ""}`);
      else st.textContent = "Close! Red words need work. Listen and try again.";
    });
  }
  function exTalk(q, box) {
    const it = q.it;
    let finished = false;
    const finish = (ok, note) => { finished = true; offMic(); resolve(q, ok); fb(ok, ok ? "Great talking!" : "Good try — say a bit more next time", note || ""); };
    const header = `<div class="ex-label">Free speaking · Habla libre</div><div class="prompt sentence">${esc(it.text)}</div>
      ${it.tip && (isEs() || S.settings.es) ? `<div class="tipbox"><b>Idea</b><span class="es" style="font-style:normal">${esc(it.tip)}</span></div>` : ""}
      <p class="muted small">Goal: about ${it.min} words. Don't worry about mistakes!</p>`;
    setAct({});
    if (!SR) {
      show(shell(`${header}<p class="muted small">Say your answer out loud, then tell me:</p>
        ${selfBtns(bi("I did it", "Lo hice"), bi("Not yet", "Todavía no"))}`), "block");
      ACT.self = (b) => finish(b.dataset.ok === "1");
      return;
    }
    show(shell(header + micUI(bi("Tap the mic, talk, then tap again to stop", "Toca el micrófono, habla y toca otra vez para parar"), `<button class="link small" data-act="self">${bi("Mic not working? Rate yourself", "¿No funciona el micrófono? Califícate tú")}</button>`)), "block");
    $("#res").className = "card"; $("#res").hidden = true;
    ACT.self = (b) => { stopRec(); if (finished) return; if (!b.dataset.ok) return selfRow(bi("I did it", "Lo hice"), bi("Not yet", "Todavía no")); b.parentElement.remove(); finish(b.dataset.ok === "1"); };
    wireMic((txt) => {
      const n = wordsT(txt).length;
      finish(n >= it.min, `You said <b>${n}</b> words (goal ${it.min}).<br><span class="muted">“${esc(txt)}”</span>`);
    }, (t) => { const r = $("#res"); r.hidden = false; r.textContent = t; });
  }

  /* ---------- block summary ---------- */
  function finishBlock() {
    const r = R, skill = r.skill, m = META[skill];
    const acc = r.acc != null ? r.acc : r.total ? r.correct / r.total : 1; // Translate sets acc itself
    const reward = lessonReward(skill, acc, r.mode, r.newCount);
    mis("note", "lesson"); // MISSION HOOK
    let trend = null;
    if (r.mode === "normal") {
      P().days[today()] = P().days[today()] || {};
      P().days[today()][skill] = { c: r.correct, n: r.total, new: r.newCount };
      trend = overload(skill, acc);
    }
    save();
    const sk = P().skills[skill];
    const allDone = SKILLS.every((k) => P().days[today()] && P().days[today()][k]);
    const face = acc >= 0.85 ? "star" : acc >= 0.6 ? "good" : "try";
    const msg = acc >= 0.85 ? "Excellent work!" : acc >= 0.6 ? "Good job — it's getting easier!" : "Mistakes are how we learn. These will come back soon.";
    let trendHtml = "";
    if (trend && skill !== "translate") {
      const t = {
        up: ["tree", `Level up! Next time: <b>${sk.load} new ${m.noun}</b>.`],
        down: ["sprout", `Let's go a bit easier: <b>${sk.load} new ${m.noun}</b> next time, with more review.`],
        same: ["plant", `Steady: <b>${sk.load} new ${m.noun}</b> per session. Score 85%+ twice in a row and it goes up.`]
      }[trend];
      trendHtml = `<div class="trend" style="margin-top:14px">${art(t[0])}<span>${t[1]}</span></div>`;
    } else if (skill === "translate" && !r.practice) {
      trendHtml = `<div class="trend" style="margin-top:14px"><span>${r.correct ? "This paragraph will come back in a few days to keep it fresh." : "This paragraph comes back tomorrow."}</span></div>`;
    }
    const missed = r.missed.length ? missCard("To remember · Para recordar", `<ul class="list">${r.missed.map((it) =>
      `<li>${skill === "grammar" ? esc(it.full) : skill === "translate" ? `Translate “${esc(it.title)}” again` : esc(it.text)}</li>`).join("")}</ul>`) : "";
    const nextK = r.chain[0];
    const undone = SKILLS.filter((k) => !(P().days[today()] && P().days[today()][k]));
    setAct({
      next: () => startBlock(nextK, r.chain.slice(1)),
      todo: () => startBlock(undone[0], undone.slice(1)),
      home: () => { R = null; home(); },
      extra: () => startBlock(skill, [], "extra"),
      more: () => startBlock(skill, [], "practice")
    });
    const modeLbl = r.mode === "extra" ? "Extra round · " : r.mode === "practice" ? "Review round · " : "";
    const nx = nextK ? ["next", nextK] : undone.length ? ["todo", undone[0]] : null;
    const goal = allDone && r.mode === "normal" ? `<div class="gx-goal pop">${art("pinata", "big")}<div><h2>Today's goal complete!</h2><p>${streak()} day${streak() === 1 ? "" : "s"} in a row. ¡Muy bien!</p></div></div>` : "";
    const best = RUN && RUN.best >= 3 ? ` · ${RUN.best} in a row` : "";
    show(endCard({ face, score: r.acc != null ? Math.round(acc * 100) + "%" : `${r.correct}/${r.total}`, title: `${modeLbl}${m.name}`, line: msg + best,
      reward, missed, extra: goal + trendHtml,
      again: ["extra", `Another round · Otra ronda`], next: nx ? [nx[0], `Next: ${META[nx[1]].icon} ${META[nx[1]].name} →`] : null,
      home: nx ? "That's enough for now" : "Back home" }), "summary");
    endFx(Math.round(acc * 100), false);
    R = null; RUN = null;
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) stopRec(true); }); // never listen in the background
  /* One at a time: something comes up, type the answer and press Enter (capitals, a word board's words). Right: the answer shows
     for a moment, then the next one. 3 misses, Show me or a miss: it comes back a few later. Enter on an empty box goes on at once.
     o = { id (element ids' start), color, items, chip, label, prompt (html), caps, ph, start, show, back (messages), wait: [ms right, ms missed],
     ask(x), judge(typed, x) -> ["empty" | "no"] or [verdict, message], hint(x, tries), seen(x, firstTry, q), answer(x, ok) -> html, acts(cur, inp), end(round) } */
  function typeRound(o) {
    const p = o.id, queue = shuffle(o.items.slice()).map((x) => ({ x, tries: 0 })), total = queue.length, missed = [], t0 = Date.now(), run = runner();
    let clean = 0, n = 0, pause = false, over = false, timer = 0, goNow = null;
    show(`<div class="gx-play" style="--c:${o.color}"><div class="topbar"><button class="x" data-act="quit" aria-label="Close">✕</button>
      <div class="bar"><i id="${p}Bar" style="width:0%"></i></div><span class="chip">${o.chip}</span></div>
      <div class="row spread small"><span class="ex-label" style="margin:0">${o.label}</span><span class="gx-meta">${run.html()}<span class="muted gx-count" id="${p}Count"></span></span></div>
      ${o.prompt}
      <div class="row gx-field" style="margin-top:6px"><input class="input" id="${p}In" enterkeyhint="go" autocomplete="off" autocapitalize="${o.caps}" autocorrect="off" spellcheck="false" placeholder="${o.ph}" style="margin:0;flex:1;min-width:0"><button class="btn small" data-act="enter" style="margin:0">Enter</button></div>
      <div class="wo-ans gx-reveal" id="${p}Ans"></div>
      <div class="small gx-msg" id="${p}Msg" style="min-height:1.5em;margin-top:8px">${o.start}</div>
      <div class="row gx-aux" style="justify-content:center;gap:10px;margin-top:10px"><button class="btn alt small" data-act="reveal">${o.show}</button><button class="btn alt small" id="${p}Skip" data-act="skip">Skip ➜</button></div></div>`, "block");
    const inp = $(`#${p}In`), ans = $(`#${p}Ans`), msg = (t) => { const m = $(`#${p}Msg`); if (m) m.innerHTML = t; };
    const ask = () => {
      pause = false; inp.value = ""; inputClear(inp); ans.innerHTML = ""; o.ask(queue[0].x);
      $(`#${p}Count`).innerHTML = gxCount(n, total, clean); $(`#${p}Bar`).style.width = Math.round((n / total) * 100) + "%"; $(`#${p}Skip`).hidden = queue.length < 2;
    };
    const next = (ok) => {
      const q = queue.shift(), x = q.x; pause = true;
      if (ok) { n++; if (!q.bad) clean++; } else { if (!q.bad) missed.push(x); queue.splice(Math.min(3, queue.length), 0, { x, tries: 0, bad: true }); }
      o.seen(x, ok && !q.bad, q);
      ans.innerHTML = o.answer(x, ok);
      if (ok) yay(ans.querySelector("b"), q.bad ? 1 : run.hit()); else run.miss();
      inp.value = "";
      goNow = () => { clearTimeout(timer); goNow = null; if (!inp.isConnected || over) return; if (!queue.length) { over = true; return o.end({ clean, total, missed, run, t0 }); } msg("&nbsp;"); ask(); inp.focus(); };
      timer = setTimeout(goNow, o.wait[ok ? 0 : 1]);
    };
    const check = () => {
      if (pause && goNow && !inp.value.trim()) return goNow();
      if (pause || over) { inp.value = ""; return; }
      const q = queue[0], [r, m] = o.judge(inp.value, q.x);
      if (r === "empty") return;
      if (r !== "no") { msg(m); return next(true); }
      q.tries++; if (!q.bad) { q.bad = true; missed.push(q.x); }
      nope(inp); run.miss(); inputMiss(inp);
      if (q.tries >= 3) { msg(o.back); return next(false); }
      msg(o.hint(q.x, q.tries)); inp.select();
    };
    onEnter(inp, check);
    setAct(Object.assign({ enter: () => { check(); inp.focus(); }, reveal: () => { if (pause || over) return; msg(o.back); next(false); },
      skip: () => { if (pause || over || queue.length < 2) return; queue.push(queue.shift()); msg("&nbsp;"); ask(); inp.focus(); },
      quit: () => { if (n === 0 || confirm("Leave? Your progress won't be saved.")) { over = true; home(); } } }, o.acts ? o.acts(() => (over || !queue.length ? null : queue[0].x), inp) : {}));
    ask(); setTimeout(() => inp.focus(), 100);
  }
  /* Map version: a capital's name comes up, tap its dot on the map (the closest dot to the tap counts). Easy also names the state.
     Zoom: trackpad pinch or Ctrl/⌘ + scroll, two-finger pinch on a phone, the + and − buttons. When zoomed, scroll or drag to move.
     Hovering a dot lights it up. Right answers pop, ring out and count a streak; 3 misses and the right dot blinks. */
  function confetti(n) {
    const box = document.createElement("div"); box.className = "cm-confetti";
    const cols = ["#e4007c", "#ffc300", "#00837d", "#ff7a1a", "#2b59ff", "#16a34a"];
    box.innerHTML = Array.from({ length: n || 60 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${cols[i % 6]};animation-delay:${Math.random() * 0.3}s;animation-duration:${1.2 + Math.random() * 1.2}s;--dx:${Math.round(Math.random() * 160 - 80)}px;--rot:${Math.round(Math.random() * 720)}deg"></i>`).join("");
    document.body.appendChild(box); setTimeout(() => box.remove(), 3000);
  }
  /* ---------- PLAY FEEDBACK, shared by every game (looks in ui-games.css) ----------
     A right answer pops and rings a note that rises with the streak; a wrong one flashes and shakes. Both buzz the phone
     a little (settings: Buzz). A streak chip counts right-first-try answers in a row: it shows from 2, glows from 5,
     and every 10 throws a little confetti. All of it is sugar: the games work the same without it. */
  const calm = () => !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  // The pop, the shake and the green ring run as animations on the side, so no class is left on the element (tests read classes).
  const FX = {
    "gx-ok": [[{ transform: "scale(1)" }, { transform: "scale(1.08)", offset: 0.35 }, { transform: "scale(1)" }], { duration: 420, easing: "cubic-bezier(.2,1.5,.4,1)" }],
    "gx-no": [[{ transform: "none" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "translateX(-4px)" }, { transform: "translateX(3px)" }, { transform: "none" }], { duration: 340 }],
    "gx-okin": [[{ boxShadow: "0 0 0 0 rgba(31,183,104,.6)", borderColor: "#1fb768" }, { boxShadow: "0 0 0 14px rgba(31,183,104,0)" }], { duration: 600 }]
  };
  function kick(el, cls) {
    if (!el || !el.classList) return;
    if (FX[cls]) { if (!calm() && el.animate) try { el.animate(FX[cls][0], FX[cls][1]); } catch (e) { /* ignore */ } return; }
    el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
  }
  function buzz(p) { try { if (S && S.settings.buzz !== false && navigator.vibrate) navigator.vibrate(p); } catch (e) { /* ignore */ } }
  function yay(el, streak) { kick(el, "gx-ok"); buzz(14); gm("cue", true, streak); }
  function nope(el) { kick(el, "gx-no"); buzz([30, 50, 30]); gm("cue", false); }
  function runner(id) {
    let n = 0, best = 0, fresh = false; // fresh: a hit not yet shown with its bump (the header may be redrawn first)
    id = id || "gxRun";
    const inner = () => (n >= 2 ? `${icon("fire", 18)}<b>${n}</b><span> in a row</span>` : "");
    const paint = (bump) => { const e = document.getElementById(id); if (!e) return; e.innerHTML = inner(); e.classList.toggle("hot", n >= 5); if (bump && n >= 2) { kick(e, "bump"); fresh = false; } };
    return {
      html: () => { const b = fresh && n >= 2; fresh = false; return `<span class="gx-run${n >= 5 ? " hot" : ""}${b ? " bump" : ""}" id="${id}" aria-live="polite">${inner()}</span>`; },
      hit() { n++; best = Math.max(best, n); fresh = true; paint(true); if (n % 10 === 0 && !calm()) confetti(40); return n; },
      miss() { n = 0; paint(); },
      get n() { return n; }, get best() { return best; }
    };
  }
  let RUN = null; // the streak of the lesson or presidents round on screen (fb() counts it)
  // "4/24" for the eye; the full "4/24 · 3 right" stays in the text for screen readers
  const gxCount = (n, total, clean) => `<b>${n}</b>/${total}<span class="gx-sr"> · ${clean} right</span>`;
  const mmss = (secs) => `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`;
  const faceOf = (pct) => (pct >= 90 ? "star" : pct >= 60 ? "good" : "try");
  const triesLeft = (k) => `${k} ${k === 1 ? "try" : "tries"} left`;
  const onEnter = (el, f) => el.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); f(); } });
  function flash(el) { el.classList.remove("no"); void el.offsetWidth; el.classList.add("no"); setTimeout(() => el.classList.remove("no"), 600); }
  // A round's score and time. A new best (when the round can set one) is saved in bests[bk].
  function result(bests, bk, clean, total, t0, can = true) {
    const secs = Math.round((Date.now() - t0) / 1000), pct = Math.round((clean / total) * 100), prev = bests[bk];
    const better = can && (!prev || pct > prev.pct || (pct === prev.pct && secs < prev.secs));
    if (better) bests[bk] = { pct, secs, at: today() };
    return { secs, pct, prev, better };
  }
  // A board's header stays pinned on top while the board scrolls; #pbSpace keeps its room. pad: scrolling keeps clear of it too.
  function pinHead(pad) {
    const fit = () => { const h = $("#pbHead"), sp = $("#pbSpace"); if (h && sp) { sp.style.height = h.offsetHeight + "px"; if (pad) document.documentElement.style.scrollPaddingTop = h.offsetHeight + 10 + "px"; } };
    pageFade?.cancel(); fit(); setTimeout(fit, 50);
    if (window.ResizeObserver) new ResizeObserver(fit).observe($("#pbHead"));
    return fit;
  }
  const diffSeg = (act, hard, easy, hardTxt, attr = "", style = "") => `<div class="seg" role="group" aria-label="Difficulty"${style}>${[[0, "Easy", easy], [1, "Hard", hardTxt]].map(([h, b, s]) => `<button class="${!!h === hard ? "on" : ""}" data-act="${act}"${attr} data-h="${h}" aria-pressed="${!!h === hard}"><b>${b}</b><small>${s}</small></button>`).join("")}</div>`;
  /* One summary card for the end of every game: score and what was played up top, then time and best, carrots, what to
     remember, and two buttons: Again and Next. o = { face, score, title, line, prev, better, reward, missed, extra,
     again: [act, label], next: [act, label], more (html under the buttons), home (label, or false for none) } */
  function endCard(o) {
    const best = o.better && o.prev ? `<span class="gx-best new">New best!</span>` : o.prev ? `<span class="gx-best">Best ${o.prev.pct}%</span>` : "";
    const btn = (b, cls) => (b ? `<button class="btn ${cls}" data-act="${b[0]}">${b[1]}</button>` : "");
    return `<div class="fin center gx-end">
      <div class="gx-hero">${finArt(o.face)}<div class="score pop">${o.score}</div>${o.title ? `<div class="gx-title">${o.title}</div>` : ""}
        <p class="muted gx-line">${o.line || ""}</p>${best}</div>
      <div class="gx-body">${o.reward || ""}${o.missed || ""}${o.extra || ""}
        <div class="gx-btns${o.again && o.next ? "" : " one"}">${btn(o.again, o.next ? "alt" : "gx-main")}${btn(o.next, "gx-main")}</div>${o.more || ""}</div></div>
      ${o.home === false ? "" : `<p class="center gx-home"><button class="btn ghost" data-act="home">${o.home || "Back home"}</button></p>`}`;
  }
  // After an end card is on screen: Enter or Space presses the main button; a great round gets confetti and a buzz.
  function endFx(pct, better) {
    const b = appEl.querySelector(".gx-btns .gx-main"); if (b) b.focus({ preventScroll: true });
    gm("finish", pct);
    if (pct >= 90 || better) { buzz([20, 40, 20]); if (!calm()) confetti(pct === 100 ? 110 : 60); }
  }
  const missCard = (title, body, act, n) => `<div class="gx-missed"><div class="gx-mhead"><h3>${title}</h3>${act && n ? `<button class="btn alt small" data-act="${act}">Practice ${n === 1 ? "it" : `these ${n}`}</button>` : ""}</div>${body}</div>`;

  /* ---------- WORD BOARDS (A1 to C2): 24 English words on a board. A Spanish word comes up, you tap the English one and it turns into its picture ---------- */
  /* A board word: en = the word being learned, es = what it means, ex = a sentence with ___ for it.
     On the Spanish side the rows are [english, spanish, spanishSentence], so en holds the Spanish word and es the English one:
     the game below then works the same, reversed. The picture always goes by the English word. */
  /* The Spanish boards in es/boards_lo.js and es/boards_hi.js have rows [english, spanish, pos, sentence, gender]: pos is noun, verb, adj,
     adv or phrase, and gender (nouns only) is m, f, mp, fp or mf. One word at a time shows pos (and the article) in place of the sentence. */
  const WB_POS = ["noun", "verb", "adj", "adv", "phrase"];
  const wordBoard = (key, rows, about, fan, es) => ({ key, about, fan, name: key.toUpperCase() + " words", list: (rows || []).filter(Array.isArray).map((r) => {
    const nu = es && WB_POS.includes(r[2]);
    return { en: r[es ? 1 : 0], es: r[es ? 0 : 1], ex: (nu ? r[3] : r[2]) || "", pic: `art/${key}/${r[0]}.jpg`, pos: nu ? r[2] : "", g: nu ? r[4] || "" : "" };
  }) });
  const BOARD_LEVELS = [["a1", "Beginner · Principiante", ["apple", "dog", "sun"]], ["a2", "Elementary · Básico", ["butterfly", "beach", "cook"]], ["b1", "Intermediate · Intermedio", ["hug", "spicy", "lazy"]], ["b2", "Upper intermediate · Intermedio alto", ["achieve", "chase", "harvest"]], ["c1", "Advanced · Avanzado", ["thrive", "craving", "wander"]], ["c2", "Near native · Casi nativo", ["quaint", "engulf", "meander"]]];
  function boardSet(es) { // one board per level, easiest first
    const out = {}, main = es ? window.ES_BOARDS || {} : Object.assign({}, window.WORD_BOARDS, { c1: window.C1_WORDS }), more = es ? window.ES_BOARDS_MORE || {} : window.WORD_BOARDS_MORE || {};
    BOARD_LEVELS.forEach(([k, about, fan]) => { const rows = main[k]; if (rows && rows.length) out[k] = wordBoard(k, rows, about, fan, es); });
    // A level can have more boards (boards2.js). They are text only: no drawings or recordings yet, so pic is "" and plain is true.
    Object.keys(more).forEach((k) => { const A = out[k]; if (A && Array.isArray(more[k]) && more[k].length) A.all = [A].concat(more[k].map((m, i) => { const B = wordBoard(k, m.w, m.t, A.fan, es); B.list.forEach((w) => { w.pic = ""; }); return Object.assign(B, { n: i + 2, plain: true, name: `${A.name} ${i + 2}` }); })); });
    if (es) esBoards(out);
    return out;
  }
  /* Spanish side: 10 boards a level, from es/boards_lo.js (A1-B1) and es/boards_hi.js (B2-C2). A level or board they don't have
     comes from es/boards.js as before. Board 1 keeps its drawings when it is the same words as the drawn board; the others are plain. */
  function esBoards(out) {
    const lo = window.ES_BOARDS_LO || {}, hi = window.ES_BOARDS_HI || {};
    BOARD_LEVELS.forEach(([k, about, fan]) => {
      const nu = (Array.isArray(lo[k]) && lo[k].length ? lo[k] : Array.isArray(hi[k]) ? hi[k] : []).filter((m) => m && Array.isArray(m.w) && m.w.length);
      if (!nu.length) return;
      const A = out[k], old = A ? A.all || [A] : [], drawn = A && !A.plain ? A.list.map((w) => w.es).join("|") : null;
      const all = [], n = nu.length >= 10 ? nu.length : Math.max(nu.length, old.length);
      for (let i = 0; i < n; i++) {
        let B = old[i];
        if (nu[i]) {
          B = Object.assign(wordBoard(k, nu[i].w, nu[i].t || about, fan, true), { theme: true });
          if (!(i === 0 && drawn && B.list.map((w) => w.es).join("|") === drawn)) { B.list.forEach((w) => { w.pic = ""; }); B.plain = true; }
        }
        if (!B) continue;
        delete B.all; delete B.n; B.name = `${k.toUpperCase()} words${all.length ? " " + (all.length + 1) : ""}`;
        if (all.length) B.n = all.length + 1;
        all.push(B);
      }
      out[k] = all[0];
      if (all.length > 1) all[0].all = all;
    });
  }
  let BOARDS = {}, BOARDS_EN = null, BOARDS_ES = null; // the open side's boards (useSide), built once their files are there
  // The level picked on the card. Until one is picked, it follows the level of the daily lessons.
  const wbLevel = () => BOARDS[P().wbLevel] || BOARDS[["a1", "a2", "b1", "b2"][(P().level || 1) - 1]] || BOARDS.a1 || Object.values(BOARDS)[0];
  const wbNow = () => { const A = wbLevel(); return (A && A.all && A.all[(P().wbNum || {})[A.key] - 1]) || A; };
  // Best scores. English: one record a level, the first board's keys have no number. Spanish: one record a board (S.es.b1, S.es["b1-7"]).
  const wbKey = (B, hard, m) => (B.n && !isEs() ? B.n + ":" : "") + (m || "tap") + (hard ? ":hard" : "");
  const wbId = (B) => (isEs() && B.n ? `${B.key}-${B.n}` : B.key);
  const WL = (B) => (P()[B.key] = P()[B.key] || {}); // the level's record: Easy or Hard
  const wbRedraw = () => { const c = $("#wbCard"); if (c) c.outerHTML = wbCard(wbNow()); };
  const wbFill = (w, b) => esc(w.ex).replace("___", b ? `<b>${esc(w.en)}</b>` : "_____");
  const WS = (B) => { const id = wbId(B), x = P()[id] = P()[id] || {}; x.bests = x.bests || {}; return x; };
  const wbFace = (w) => `${w.pic ? `<img src="${w.pic}" alt="">` : ""}<span class="cap${w.pic ? "" : " full"}"><b>${esc(w.en)}</b><small>${esc(w.es)}</small></span>`;
  function wbPopup(w) {
    const el = document.createElement("div"); el.className = "pb-pop";
    el.innerHTML = `<div class="card">${w.pic ? `<img src="${w.pic}" alt="">` : ""}<h2 style="margin:12px 0 0">${esc(w.en)}</h2><div class="muted">${esc(w.es)}</div><p style="margin:10px 0 0">${wbFill(w, true)}</p><p class="small muted" style="margin:10px 0 0">Tap anywhere to close</p></div>`;
    el.addEventListener("click", () => el.remove());
    document.body.appendChild(el);
    if (w.pic) sayWord(w.en, w.ex.replace("___", w.en)); else say(w.en + ". " + w.ex.replace("___", w.en));
  }
  function wbLook(B) { // all 24 with their pictures, to learn them before playing
    setAct({ look: (b) => wbPopup(B.list[+b.dataset.i]), play: () => wbPlay(B), quit: () => home() });
    show(`<div style="--c:var(--pink)"><div class="topbar"><button class="x" data-act="quit" aria-label="Close">✕</button><div style="flex:1"></div><span class="chip">${B.name}</span></div>
      <p>Tap a ${B.plain ? "word" : "picture"} to hear ${B.plain ? "it" : "the word"} in a sentence. <span class="es">Toca ${B.plain ? "una palabra para escucharla" : "un dibujo para escuchar la palabra"}.</span></p>
      <div class="wb-grid">${B.list.map((w, i) => `<button class="wb-cell face" data-act="look" data-i="${i}">${wbFace(w)}</button>`).join("")}</div>
      <button class="btn" style="margin-top:16px" data-act="play">Play the board</button></div>`, "block");
  }
  function wbPlay(B, only) { // only = practice just these words (the whole board stays on screen)
    stopRec();
    const hard = !!WL(B).hard, cells = shuffle(B.list.slice()), queue = shuffle((only || B.list).slice()).map((w) => ({ w, tries: 0 })), total = queue.length, done = {}, missed = [], t0 = Date.now();
    if (!B.plain) B.list.forEach((w) => { new Image().src = w.pic; if (mp3()) clip(w.en).catch(() => {}); });
    let clean = 0, n = 0, over = false;
    const run = runner();
    show(`<div class="gx-play" style="--c:var(--pink)"><div class="pb-head" id="pbHead"><div class="pb-headin"><div class="topbar"><button class="x" data-act="quit" aria-label="Close">✕</button>
      <div class="bar"><i id="wbBar" style="width:0%"></i></div><span class="chip">${hard ? "Hard · " : ""}${B.name}</span></div>
      <div class="row spread small"><span class="ex-label" style="margin:0">Which word is · ¿Cuál es?</span><span class="gx-meta">${run.html()}<span class="muted gx-count" style="white-space:nowrap" id="wbCount"></span></span></div>
      <div class="pb-whorow"><div class="who" id="wbWho"></div><button class="pb-skip" id="wbSkip" data-act="skip">Skip ➜</button></div>
      <div id="wbEx"></div><div class="small muted" id="wbMsg">&nbsp;</div></div></div><div id="pbSpace"></div>
      <div class="wb-grid">${cells.map((w) => `<button class="wb-cell" data-act="cell" data-w="${esc(w.en)}"><b>${esc(w.en)}</b></button>`).join("")}</div></div>`, "block");
    const cell = (w) => document.querySelector(`.wb-cell[data-w="${w.en}"]`), msg = (t) => { const m = $("#wbMsg"); if (m) m.innerHTML = t; };
    const fit = pinHead(true);
    const glow = () => { const q = queue[0]; if (q.tries < 3) return; const c = cell(q.w); c.classList.add("hint"); msg(`It's <b>${esc(q.w.en)}</b>, tap it`); c.scrollIntoView({ block: "center", behavior: "smooth" }); };
    const ask = () => {
      document.querySelectorAll(".wb-cell.hint").forEach((c) => c.classList.remove("hint"));
      $("#wbWho").textContent = queue[0].w.es; $("#wbEx").innerHTML = hard ? "" : wbFill(queue[0].w); // Hard: no sentence to help
      $("#wbCount").innerHTML = gxCount(n, total, clean); $("#wbBar").style.width = Math.round((n / total) * 100) + "%"; $("#wbSkip").hidden = queue.length < 2;
      fit(); glow();
    };
    const tap = (b) => {
      if (over) return;
      const w = B.list.find((x) => x.en === b.dataset.w), q = queue[0];
      if (w !== q.w) {
        if (done[w.en] && !hard) return wbPopup(w);
        q.tries++; nope(b); run.miss();
        flash(b);
        if (q.tries >= 3) glow(); else msg(`“${esc(w.en)}” is ${esc(w.es)}. ${triesLeft(3 - q.tries)}`);
        return;
      }
      queue.shift(); n++; done[w.en] = true;
      const ok = !q.tries; if (ok) clean++; else missed.push(w);
      memo("seen", B, w.en, { ok, easy: true }); // MEMORY HOOK
      b.classList.remove("hint", "no"); b.classList.add("face", ok ? "ok" : "help"); b.innerHTML = wbFace(w);
      if (ok) yay(b, run.hit()); else kick(b, "gx-ok");
      if (w.pic) sayWord(w.en); else say(w.en);
      if (hard) setTimeout(() => { b.classList.remove("face", "ok", "help"); b.innerHTML = `<b>${esc(w.en)}</b>`; }, 1100);
      if (queue.length) { msg("Right!"); return ask(); }
      over = true;
      setTimeout(() => { if (b.isConnected) end(); }, 1100);
    };
    const end = () => wbEnd({ B, hard, only, clean, total, missed, t0, run, mode: "tap", again: () => wbPlay(B), retry: () => wbPlay(B, missed) });
    setAct({ cell: tap, skip: () => { if (over || queue.length < 2) return; queue.push(queue.shift()); msg("&nbsp;"); ask(); }, quit: () => { if (confirm("Leave the board? Your progress on it won't be saved.")) { over = true; home(); } } });
    ask();
  }
  function wbEnd(o) { // shared end screen for the board and one-at-a-time
    const { B, hard, only, clean, total, missed, t0 } = o;
    {
      const fresh = !only && !wbDone(B); // this board was never finished before, in any mode
      const bk = wbKey(B, hard, o.mode), { secs, pct, prev, better } = result(WS(B).bests, bk, clean, total, t0, !only);
      memo("done", B, bk, { pct, secs, prev, better, all: !only }); // MEMORY HOOK
      const reward = payCarrots(wbThing(B), fresh ? "first" : "again", clean / total); // practising the missed ones counts as practice
      save();
      const nb = only ? null : wbAfter(B), play = o.mode === "one" ? wbOne : wbPlay;
      setAct({ again: o.again, missed: o.retry, home: () => home(), nextb: () => { wbGoTo(nb); play(nb); } });
      show(endCard({ face: faceOf(pct), score: `${pct}%`, title: `${hard ? "Hard · " : ""}${only ? "Practice · " : ""}${B.name}`,
        line: `${clean} of ${total} words on the first try · ${mmss(secs)}${o.run && o.run.best >= 3 ? ` · ${o.run.best} in a row` : ""}`, prev: only ? null : prev, better, reward,
        missed: missed.length ? missCard("To remember · Para recordar", `<ul class="list">${missed.map((w) => `<li class="hart">${w.pic ? `<img class="art" src="${w.pic}" alt="">` : ""}<span><b>${esc(w.en)}</b>, ${esc(w.es)}<br><span class="small muted">${wbFill(w, true)}</span></span></li>`).join("")}</ul>`, "missed", missed.length) : "",
        again: ["again", `All ${B.list.length} again`], next: nb ? ["nextb", `Next: ${esc(nb.name)} →`] : null }), "summary");
      endFx(pct, better && prev);
    }
  }
  // The board after this one: the next in its level, then the first of the next level.
  function wbAfter(B) {
    const all = (BOARDS[B.key] && BOARDS[B.key].all) || [BOARDS[B.key]], i = all.indexOf(B);
    if (i >= 0 && all[i + 1]) return all[i + 1];
    const keys = Object.keys(BOARDS), k = keys[keys.indexOf(B.key) + 1];
    return k ? BOARDS[k] : null;
  }
  function wbGoTo(B) { // make B the board on the home card
    const A = BOARDS[B.key]; P().wbLevel = B.key;
    if (A && A.all) (P().wbNum = P().wbNum || {})[B.key] = A.all.indexOf(B) + 1;
    save();
  }
  /* One word at a time: the Spanish word (and in Easy its sentence) comes up, she types the English word.
     When it's right the picture shows and the word is said. 3 tries, then the answer shows and the word comes back a few words later.
     Spanish side: the English word comes up with only its part of speech ("noun (la)"), no sentence, and the Spanish is typed.
     Accents are forgiven with a note; the article is optional (a wrong one gets a note too). */
  const WB_POS_NAME = { noun: "noun", verb: "verb", adj: "adjective", adv: "adverb", phrase: "phrase" };
  const WB_EL = /^(agua|águila|alma|arma|acta|hambre|hacha|aula|área|ala|hada|ancla|arpa|asma|ave|habla)( |$)/; // feminine, but "el agua", "el acta de nacimiento"
  const wbArt = (w) => ({ m: "el", f: WB_EL.test(w.en) ? "el" : "la", mp: "los", fp: "las", mf: "el/la" })[w.g] || "";
  const wbPosLabel = (w) => (WB_POS_NAME[w.pos] || "") + (w.pos === "noun" && wbArt(w) ? ` (${wbArt(w)})` : "");
  function wbArtNote(input, w) {
    const a = (String(input).trim().toLowerCase().match(ART) || [])[1], want = wbArt(w);
    if (!a || !want || want === "el/la") return "";
    return ({ un: "el", una: "la", unos: "los", unas: "las" }[a] || a) === want ? "" : ` · It's <b>${want} ${esc(w.en)}</b>`;
  }
  function wbOne(B, only) {
    stopRec();
    const hard = !!WL(B).hard, E = isEs();
    if (!B.plain) B.list.forEach((w) => { new Image().src = w.pic; if (mp3()) clip(w.en).catch(() => {}); });
    typeRound({ id: "wo", color: "var(--pink)", items: only || B.list, chip: `${hard ? "Hard · " : ""}${B.name}`, label: E ? "In Spanish? · ¿En español?" : "In English? · ¿En inglés?",
      prompt: `<div class="prompt" id="woEs" style="margin-bottom:6px"></div><div id="woPos" class="wo-pos"></div><div id="woEx" class="wo-ex"></div>`,
      caps: "off", ph: E ? "Escríbelo en español…" : "Type it in English…", start: `Type it and press Enter. <span class="es">Escríbelo y presiona Enter.</span>`,
      show: "Show me · Muéstrame", back: "It'll come back in a moment. · Volverá en un momento.", wait: [1400, 2600],
      ask: (w) => { $("#woEs").textContent = w.es; $("#woEx").innerHTML = hard || E ? "" : wbFill(w); $("#woPos").innerHTML = E && w.pos ? `<span class="chip">${wbPosLabel(w)}</span>` : ""; },
      judge: (v, w) => { // Spanish: a saying can start with an article
        const ans = E ? esAnswers(w.en, w.pos === "adj") : null, typed = E && !ART.test(w.en) ? bareEs(v) : v, r = E ? checkEs(typed, ans) : checkTyped(v, [w.en], true);
        if (r === "empty" || r === "no") return [r];
        return [r, (r === "accent" ? accentMsg(typed, ans) : r === "ok" ? "Right! · ¡Bien!" : "Close enough! Check the spelling. · ¡Casi! Revisa la ortografía.") + (E ? wbArtNote(v, w) : "")];
      },
      hint: (w, t) => `Not quite. ${triesLeft(3 - t)} · Casi. Starts with “${esc(w.en.slice(0, t === 1 ? 1 : 2))}”`,
      seen: (w, ok) => memo("seen", B, w.en, { ok }), // MEMORY HOOK
      answer: (w, ok) => {
        const art = E && w.pos === "noun" ? wbArt(w) : "";
        $("#woEx").innerHTML = hard || E ? "" : wbFill(w, true);
        if (w.pic) sayWord(w.en); else say(art && art !== "el/la" ? art + " " + w.en : w.en);
        return `${w.pic ? `<img src="${w.pic}" alt="">` : ""}<b class="${ok ? "ok" : "no"}">${art ? `<small>${art}</small> ` : ""}${esc(w.en)}</b>`;
      },
      end: (o) => wbEnd(Object.assign(o, { B, hard, only, mode: "one", again: () => wbOne(B), retry: () => wbOne(B, o.missed) })) });
  }
  function wbCard(B) {
    if (!B) return "";
    const hard = !!WL(B).hard, best = WS(B).bests[wbKey(B, hard)], all = B.n || B.all ? BOARDS[B.key].all : null, tag = rwTag(wbThing(B), wbDone(B));
    const lvlOpen = (A) => (A.all || [A]).some((x) => !wbDone(x)), optTag = (x) => (!wbDone(x) ? ` · +${FIRST_MAX}` : paidToday(wbThing(x)) ? ` · ✓ ${islandText("today", "hoy")}` : ` · +1 ${islandText("today", "hoy")}`);
    return `<div class="card game gw" id="wbCard"><div class="gtop"><div><h2>${B.name}</h2><p>${B.about}</p></div><span class="fan sq">${B.fan.map((w) => `<img src="art/${B.key}/${w}.jpg" alt="">`).join("")}</span></div>
      <p class="small muted" style="margin:0">Pick a level, A1 is the easiest. <span class="es">Elige un nivel, A1 es el más fácil.</span></p>
      <div class="pb-ranges">${Object.values(BOARDS).map((x) => `<button class="btn ${x.key === B.key ? "pick" : "alt"} small" data-act="wblevel" data-b="${x.key}" aria-pressed="${x.key === B.key}">${x.key.toUpperCase()}${lvlOpen(x) ? ` <small class="rw new">+${FIRST_MAX}</small>` : ""}</button>`).join("")}</div>
      ${all ? `<label class="f" for="wbPick" style="margin:0">Board <span class="es">· Tablero</span></label><select id="wbPick">${all.map((x, i) => { const b = WS(x).bests[wbKey(x, hard)]; return `<option value="${i + 1}" ${x === B ? "selected" : ""}>${i + 1}. ${esc(x.n || x.theme ? x.about : "With drawings · Con dibujos")}${b ? ` (best ${b.pct}%)` : ""}${optTag(x)}</option>`; }).join("")}</select>` : ""}
      ${diffSeg("wbmode", hard, "they stay", "no sentence, they disappear")}
      <button class="btn cta" data-act="wbplay"><span>Play the board</span>${rwSide(best ? `<small>best ${best.pct}%</small>` : "", tag)}</button>
      <button class="btn alt li" data-act="wbone"><span>One word at a time · Una por una</span>${rwSide(WS(B).bests[wbKey(B, hard, "one")] ? `<small>best ${WS(B).bests[wbKey(B, hard, "one")].pct}%</small>` : "", tag)}</button>
      <button class="btn alt li" data-act="wblook"><span>See the ${B.list.length} words first</span></button>${memo("chips", B)}</div>`; // MEMORY HOOK
  }

  /* ---------- stats ---------- */
  const streakRow = (days) => `<div class="card row spread center"><div class="grow"><div class="score nums">${icon("fire", 34)}${streak(days)}</div><div class="small muted">day streak</div></div>
        <div class="grow"><div class="score">${bestStreak(days)}</div><div class="small muted">best streak</div></div>
        <div class="grow"><div class="score">${Object.keys(days).length}</div><div class="small muted">days practiced</div></div></div>`;
  function stats() {
    if (isGeo()) return G().stats();
    if (waitLife(stats)) return; // the collection card
    const rows = SKILLS.map((k) => {
      const list = C[k], learned = list.filter((it) => S.items[it.id]).length;
      const mastered = list.filter((it) => S.items[it.id] && S.items[it.id].box >= 4).length;
      const recent = (P().skills[k].hist || []).slice(-5);
      const avg = recent.length ? Math.round((recent.reduce((a, b) => a + b, 0) / recent.length) * 100) + "%" : "–";
      return `<div class="card" style="--c:var(--${k})"><div class="row spread"><b>${META[k].icon} ${META[k].name}</b><span class="chip">${lvlName(k)}</span></div>
        <div class="bar" style="margin:8px 0"><i style="width:${Math.round((learned / list.length) * 100)}%;background:var(--${k})"></i></div>
        <div class="small muted">Learned ${learned}/${list.length} · Strong (long-term) ${mastered} · Recent score ${avg}</div></div>`;
    }).join("");
    const days = [];
    for (let i = 13; i >= 0; i--) {
      const k = addDays(today(), -i), d = P().days[k], n = d ? SKILLS.filter((s) => d[s]).length : 0;
      days.push(`<i class="${n >= SKILLS.length ? "on" : n > 0 ? "part" : ""}" title="${k}"></i>`);
    }
    const weak = [];
    SKILLS.forEach((k) => C[k].forEach((it) => { const s = S.items[it.id]; if (s && s.wrong > 0) weak.push({ k, it, s }); }));
    weak.sort((a, b) => b.s.wrong / b.s.seen - a.s.wrong / a.s.seen || b.s.wrong - a.s.wrong);
    const weakHtml = weak.slice(0, 6).map(({ k, it, s }) =>
      `<li>${META[k].icon} ${k === "grammar" ? esc(it.full) : k === "translate" ? esc(it.title) : esc(it.text)} <span class="muted small">(${s.wrong} miss${s.wrong === 1 ? "" : "es"})</span></li>`).join("");
    setAct({});
    show(`${band("Progress", "Tu progreso")}${memo("statsCard")}${window.POCO_LIFE_UI?.trophyCard ? POCO_LIFE_UI.trophyCard() : ""}
      ${streakRow(P().days)}
      <div class="card"><div class="hart">${art("calendar")}<b>Last 14 days</b></div><div class="dots" style="margin-top:8px">${days.join("")}</div><div class="small muted" style="margin-top:6px">${isEs() ? "Dark = all 3 mini-sessions done · light = some" : "Bright pink = all 3 mini-sessions done · light pink = some"}</div></div>
      ${rows}
      <div class="card"><h3>Needs more practice</h3>${weakHtml ? `<ul class="list">${weakHtml}</ul>` : `<p class="muted">Nothing yet — keep going!</p>`}</div>`, "stats");
  }

  /* ---------- settings ---------- */
  function makeICS(times) {
    const url = /^https?:/.test(location.href) ? location.href.split("#")[0] : "";
    const now = new Date(), stamp = now.getUTCFullYear() + pad(now.getUTCMonth() + 1) + pad(now.getUTCDate()) + "T" + pad(now.getUTCHours()) + pad(now.getUTCMinutes()) + pad(now.getUTCSeconds()) + "Z";
    const day = today().replace(/-/g, "");
    const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Poco a Poco//EN", "CALSCALE:GREGORIAN"];
    times.filter(Boolean).forEach((t, i) => {
      const [h, m] = t.split(":").map(Number);
      const end = new Date(2000, 0, 1, h, m + 10);
      L.push("BEGIN:VEVENT", `UID:pocoapoco-${i}-${t.replace(":", "")}@pocoapoco`, `DTSTAMP:${stamp}`,
        `DTSTART:${day}T${pad(h)}${pad(m)}00`, `DTEND:${day}T${pad(end.getHours())}${pad(end.getMinutes())}00`,
        "RRULE:FREQ=DAILY", "SUMMARY:Poco a Poco – " + (isGeo() ? "flags and presidents" : isEs() ? "2 minutes of Spanish" : "2 minutes of English"),
        `DESCRIPTION:${isGeo() ? "Quick practice time!" : isEs() ? "Quick Spanish practice time!" : "Quick English practice time!"}${url ? " " + url : ""}`, ...(url ? [`URL:${url}`] : []),
        "BEGIN:VALARM", "TRIGGER:PT0M", "ACTION:DISPLAY", isGeo() ? "DESCRIPTION:Time to play!" : isEs() ? "DESCRIPTION:Spanish time!" : "DESCRIPTION:English time!", "END:VALARM", "END:VEVENT");
    });
    L.push("END:VCALENDAR");
    return L.join("\r\n");
  }
  function settings() {
    if (waitLife(settings)) return; // the Island life section
    fixTimes();
    const st = S.settings;
    setAct({
      side: (b) => { if (b.dataset.v !== SIDE) { setSide(b.dataset.v); home(); } },
      me: (b) => { setMe(b.dataset.v); settings(); },
      name: () => { st.name = $("#sname").value.trim(); save(); },
      es: (b) => { st.es = b.checked; save(); },
      sound: (b) => { st.sound = b.checked; save(); },
      buzz: (b) => { st.buzz = b.checked; save(); if (b.checked) buzz(20); },
      every: (b) => { st[b.dataset.k || "every"] = +b.value; st.times = hoursEvery(st.every, st.from, st.to); save(); if (window.POCO_CLOUD) window.POCO_CLOUD.push.update(st.times).catch(() => toast("Couldn't update notification times.")); },
      ics: async () => {
        const ics = makeICS(st.times), fname = "poco-a-poco-reminders.ics";
        const dl = window.claude && window.claude.use ? await window.claude.use("downloads").catch(() => null) : null;
        if (dl) { try { await dl.save({ filename: fname, data: ics }); } catch (e) { toast("Download cancelled."); return; } }
        else {
          const blob = new Blob([ics], { type: "text/calendar" });
          const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = fname;
          document.body.appendChild(a); a.click(); a.remove();
        }
        st.remindersSet = true; save();
        toast("Open the downloaded file to add the reminders to your calendar");
      },
      level: () => {
        const l = +$("#lvl").value;
        SKILLS.forEach((k) => (P().skills[k].ptr = Math.max(0, firstIdx(k, l))));
        P().level = l; save(); toast("Done! New material will start from that level.");
      },
      retest: () => placement((l) => {
        SKILLS.forEach((k) => (P().skills[k].ptr = Math.max(0, firstIdx(k, l))));
        P().level = l; save(); home(); toast(`New material now starts at ${C.levels[l]}`);
      }, settings),
      copy: () => { const t = $("#bk"); t.value = JSON.stringify(S); t.select(); try { document.execCommand("copy"); toast("Backup copied. Paste it somewhere safe."); } catch (e) { /* ignore */ } },
      load: () => {
        try {
          const o = JSON.parse($("#bk").value);
          if (!o || !o.skills || !o.items) throw new Error("bad");
          S = o; save(); toast("Progress loaded"); settings();
        } catch (e) { toast("That doesn't look like a backup."); }
      },
      friends: () => window.POCO_FRIENDS.page(),
      shopgo: (b) => window.POCO_SHOP[b.dataset.p](),
      reset: () => { if (confirm(`Erase ALL progress, ${Object.values(SIDES).join(", ")}, and start over?`)) { try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ } S = null; setSide(null); onboarding(); } }
    });
    const times = `<label class="f" for="severy" style="margin-top:4px">${bi("Remind me", "Recordarme")}</label><select id="severy">${[2, 3, 4].map((n) => `<option value="${n}" ${st.every === n ? "selected" : ""}>${bi(`Every ${n} hours`, `Cada ${n} horas`)}</option>`).join("")}</select>
      <div class="row">${[["from", bi("Awake from", "Desde"), [5, 6, 7, 8, 9, 10, 11, 12], 9], ["to", bi("Until", "Hasta"), [18, 19, 20, 21, 22, 23], 21]].map(([k, label, hs, d]) => `<div class="grow"><label class="f" for="s${k}">${label}</label><select id="s${k}" data-k="${k}">${hs.map((h) => `<option value="${h}" ${(st[k] || d) === h ? "selected" : ""}>${pad(h)}:00</option>`).join("")}</select></div>`).join("")}</div>
      <p class="small muted">Reminders at ${st.times.join(", ")}. Nothing while you sleep.</p>`;
    show(`${band("Me", bi("Settings, account and friends", "Ajustes, cuenta y amistades"))}
      <nav class="set-jump" aria-label="Sections">${[["you", "You"], ["learning", "Learning"], ["voice", "Sound and voice"], ["reminders", "Reminders"], ["island", "My island"], ...(window.POCO_LIFE_UI?.meSection ? [["life", "Island life"]] : []), ["account", "Account"], ["sides", "Other sides"]].map(([k, t]) => `<button class="chip" data-ui="jump" data-to="set-${k}">${t}</button>`).join("")}</nav>
      <section class="set-sec" id="set-you" data-sec="you"><h2 class="set-h">${icon("me")}You${isGeo() ? "" : ` <small class="es">· Tú</small>`}</h2>
      <div class="card"><label class="f" for="sname" style="margin-top:0">Name</label><input id="sname" type="text" value="${esc(st.name)}" placeholder="Your name"></div>
      <div class="card"><h3>${bi("Your character", "Tu personaje")}</h3><p class="small muted" style="margin:0 0 8px">${bi("Who walks around the islands.", "Quién pasea por las islas.")}</p>
        <div class="seg" role="group" aria-label="Character">${[["girl", bi("Girl", "Niña")], ["boy", bi("Boy", "Niño")]].map(([k, l]) => `<button class="${me() === k ? "on" : ""}" data-act="me" data-v="${k}" aria-pressed="${me() === k}"><b>${l}</b></button>`).join("")}</div></div>
      </section>
      <section class="set-sec" id="set-learning" data-sec="learning"><h2 class="set-h">${icon("sliders")}Learning${isGeo() ? "" : ` <small class="es">· Aprendizaje</small>`}</h2>
      ${isGeo() || isEs() ? "" : `<div class="card"><div class="switch"><span>Spanish help <span class="es">· Ayuda en español</span></span><input type="checkbox" id="ses" ${st.es ? "checked" : ""}></div></div>`}
      ${isGeo() ? "" : `<div class="card"><h3>Level · Nivel</h3><p class="small muted">Jump new material to a different level (your old progress stays).</p>
        <select id="lvl">${(isEs() ? [1, 2, 3, 4] : [1, 2, 3]).map((l) => `<option value="${l}" ${P().level === l ? "selected" : ""}>${C.levels[l]}</option>`).join("")}</select>
        <div class="row" style="margin-top:8px"><button class="btn alt small" data-act="level">Apply</button><button class="btn alt small" data-act="retest">Retake level check</button></div></div>`}
      ${memo("settingsCard")}
      </section>
      <section class="set-sec" id="set-voice" data-sec="voice"><h2 class="set-h">${icon("sound")}Sound and voice${isGeo() ? "" : ` <small class="es">· Sonido y voz</small>`}</h2>
      <div class="card"><div class="switch"><span>Sounds <span class="es">· Sonidos</span></span><input type="checkbox" id="ssd" ${st.sound ? "checked" : ""}></div>
        ${navigator.vibrate ? `<div class="switch"><span>Buzz on answers <span class="es">· Vibrar</span></span><input type="checkbox" id="sbz" ${st.buzz !== false ? "checked" : ""}></div>` : ""}</div>
      <div class="card"><h3 class="hart">${art("voice")}${bi("Voice", "Voz")}</h3>
        ${TTS_OK ? `<label class="f" for="svoice" style="margin-top:4px">Who reads to you</label><select id="svoice"></select>
        <label class="f" for="srate">${bi("Speed", "Velocidad")}</label>
        <select id="srate">${[[0.85, bi("Slower", "Más lento")], [1, "Normal"], [1.1, bi("Faster", "Más rápido")]].map(([r, l]) => `<option value="${r}" ${(st.rate || 1) === r ? "selected" : ""}>${l}</option>`).join("")}</select>
        <button class="btn alt small" style="margin-top:10px" data-act="vtest">▶ Test voice</button>
        ${isEs() ? `<p class="small muted" style="margin-top:10px">Voices marked ★ sound the most natural; Mexican voices come first. To get better ones (free):<br>
          <b>iPhone:</b> Settings → Accessibility → Spoken Content → Voices → Spanish → download <i>Paulina (Mexico)</i>, enhanced if offered, then reopen this page.<br>
          <b>Android:</b> Settings → search “Text-to-speech” → Google engine → Install voice data → Spanish (Mexico or United States).<br>
          <b>Computer:</b> Microsoft Edge has very natural “Dalia” and “Jorge” (Mexico) online voices.</p>`
        : `<p class="small muted" style="margin-top:10px">The word boards use a recorded voice by <a href="https://elevenlabs.io" target="_blank" rel="noopener">elevenlabs.io</a>.</p>
        <p class="small muted" style="margin-top:10px">Voices marked ★ sound the most natural. To get even better ones (free):<br>
          <b>iPhone:</b> Settings → Accessibility → Spoken Content → Voices → English → download <i>Ava (Premium)</i> or <i>Zoe (Premium)</i>, then reopen this page.<br>
          <b>Android:</b> Settings → search “Text-to-speech” → Google engine → Install voice data → English (US), pick a high-quality voice.<br>
          <b>Computer:</b> Microsoft Edge has very natural “Online (Natural)” voices.</p>`}` : `<p class="small muted">This browser can't read text aloud. Try Chrome, Safari or Edge.</p>`}</div>
      </section>
      <section class="set-sec" id="set-reminders" data-sec="reminders"><h2 class="set-h">${icon("bell")}Reminders${isGeo() ? "" : ` <small class="es">· Recordatorios</small>`}</h2>
      <div class="card"><h3 class="hart">${art("bell")}Daily reminders</h3>
        <div id="pushbox"></div>
        <p class="small muted">Short sessions spread through the day work best. Choose how often. You can also add the times to your phone's calendar, each with an alarm.</p>
        ${times}
        <button class="btn" data-act="ics">Add reminders to my calendar</button>
        <p class="small muted" style="margin-top:8px">${/^https?:/.test(location.href) ? "" : "(Tip: once the site is online, the reminders will also include the link.) "}On iPhone: open the downloaded file → Add All. On Android: open it with Google Calendar.</p></div>
      <div class="card"><h3 class="hart">${art("phone")}Put it on your home screen</h3>
        <p class="small"><b>iPhone:</b> open in Safari → Share → <i>Add to Home Screen</i>.<br><b>Android:</b> Chrome menu ⋮ → <i>Install app</i>.</p></div>
      </section>
      <section class="set-sec" id="set-island" data-sec="island"><h2 class="set-h">${icon("island")}My island${isGeo() ? "" : ` <small class="es">· Mi isla</small>`}</h2>
        <label class="switch card"><span>${bi("Weather on the islands", "Clima en las islas")}</span><input type="checkbox" id="sweather" ${st.weather !== false ? "checked" : ""}></label>
        <div class="set-grid">${[["myIsland", "island", "My island", "Mi isla", ""], ["shopgo", "sprout", "Fields", "Campos", "fields"], ["shopgo", "barn", "Farm", "Granja", "farm"], ["shopgo", "pot", "Kitchen", "Cocina", "kitchen"], ["pets", "paw", "Companions", "Compañeros", "pets"], ["shopgo", "bag", "Shop", "Tienda", "page"], ["friends", "friends", "Friends and chat", "Amistades y chat", ""]]
          .filter(([a, , , , p]) => (a === "friends" ? window.POCO_FRIENDS : a === "myIsland" ? !W3FAIL : window.POCO_SHOP && (!p || window.POCO_SHOP[p])))
          .map(([a, ic, en, es, p]) => `<button class="btn alt set-row" data-act="${a}"${p ? ` data-p="${p}"` : ""}>${icon(ic)}<span>${bi(en, es)}</span></button>`).join("")}</div>
      </section>
      ${window.POCO_LIFE_UI?.meSection ? POCO_LIFE_UI.meSection() : ""}
      <section class="set-sec" id="set-account" data-sec="account"><h2 class="set-h">${icon("cloud")}Account${isGeo() ? "" : ` <small class="es">· Cuenta</small>`}</h2>
      ${window.POCO_CLOUD && window.POCO_CLOUD.on ? `<div class="card"><h3 class="hart">${art("cloud")}${bi("Account", "Cuenta")}</h3>${window.POCO_CLOUD.user() ? `<p class="small">Signed in as <b>${esc(window.POCO_CLOUD.user().email || "")}</b></p>` : `<p class="small muted">Sign in to keep your progress on every phone.</p>`}<button class="btn alt small" data-act="acct">${window.POCO_CLOUD.user() ? "Manage account" : "Sign in / Create account"}</button>${window.__admin ? `<button class="btn small" style="margin-top:8px" data-act="overseer">Overseer: see every account</button>` : ""}</div>` : ""}
      <div class="card"><h3>Backup</h3><p class="small muted">Progress lives on this device. Copy a backup if you change phones.</p>
        <textarea id="bk" placeholder="Paste a backup here to restore"></textarea>
        <div class="row" style="margin-top:8px"><button class="btn alt small" data-act="copy">Copy backup</button><button class="btn alt small" data-act="load">Load</button></div></div>
      </section>
      <section class="set-sec" id="set-sides" data-sec="sides"><h2 class="set-h">${icon("swap")}Other sides${isGeo() ? "" : ` <small class="es">· Otros lados</small>`}</h2>
      <div class="card"><h3>${bi("This phone opens to", "Este teléfono abre en")}</h3>
        <div class="seg" role="group" aria-label="Side" style="margin:8px 0 0;grid-template-columns:repeat(${Object.keys(SIDES).length}, 1fr)">${Object.keys(SIDES).map((k) => `<button class="${k === SIDE ? "on" : ""}" data-act="side" data-v="${k}" aria-pressed="${k === SIDE}"><b>${esc(SIDES[k])}</b></button>`).join("")}</div>
        <p class="small muted" style="margin:8px 0 0">${bi("Each side keeps its own progress.", "Cada lado guarda su propio progreso.")}</p></div>
      </section>
      <button class="btn ghost set-erase" data-act="reset">Erase everything</button>
      <p class="small muted center">Version 91</p>`, "settings");
    $("#sname").addEventListener("change", ACT.name);
    if ($("#ses")) $("#ses").addEventListener("change", (e) => ACT.es(e.target));
    $("#ssd").addEventListener("change", (e) => ACT.sound(e.target));
    $("#sweather").addEventListener("change", e => { st.weather = e.target.checked; save(); });
    $("#sbz")?.addEventListener("change", (e) => ACT.buzz(e.target));
    ["#severy", "#sfrom", "#sto"].forEach((id) => $(id).addEventListener("change", (e) => { ACT.every(e.target); settings(); }));
    pushBox();
    if (TTS_OK) {
      fillVoices();
      const E = isEs();
      $("#svoice").addEventListener("change", (e) => { st[voiceKey()] = e.target.value; save(); say(E ? "¡Hola! Vamos a practicar español juntos." : "Hi! Let's practice English together."); });
      $("#srate").addEventListener("change", (e) => { st.rate = +e.target.value; save(); say(E ? "Así de rápido voy a hablar." : "This is how fast I will talk."); });
      ACT.vtest = () => say(E ? "¡Hola! Soy tu voz para practicar español. Vamos a aprender un poquito cada día." : "Hi! I'm your English practice voice. Let's learn a little every day.");
    }
  }
  function fillVoices() {
    const sel = $("#svoice"); if (!sel) return;
    const vs = rankedVoices(), cur = voice();
    if (!vs.length) { sel.innerHTML = `<option>Default voice</option>`; return; }
    sel.innerHTML = vs.map((v, i) => `<option value="${esc(v.name)}" ${cur && v.name === cur.name ? "selected" : ""}>${i < 3 && voiceScore(v) > 0 ? "★ " : ""}${esc(v.name.replace(/^Microsoft |^Google /, ""))} (${esc(v.lang)})</option>`).join("");
  }

  /* ---------- notifications ---------- */
  async function pushBox() {
    const PC = window.POCO_CLOUD;
    if (!PC || !PC.on || !$("#pushbox")) return;
    let on = false;
    const supported = PC.push.supported();
    if (supported && PC.user()) { try { on = await PC.push.isOn(); } catch (e) { /* show as off */ } }
    const box = $("#pushbox");
    if (!box || view !== "settings") return;
    const iphone = /iPhone|iPad/.test(navigator.userAgent);
    box.innerHTML = !supported
      ? `<p class="small">${iphone ? "For notifications on iPhone, add this app to your Home Screen and open it from the icon. <span class='es'>Agrégala a tu pantalla de inicio.</span>" : "This browser can't receive notifications. Try Chrome."}</p>`
      : !PC.user()
        ? `<p class="small"><button class="link" data-act="acct">Sign in</button> to get notifications from the app.</p>`
        : on
          ? `<p class="small">Notifications are <b>on</b> for this phone, at the times below. <span class="es">Notificaciones activadas.</span></p><div class="row" style="margin-bottom:10px"><button class="btn alt small" data-act="ptest">Send a test</button><button class="btn ghost small" data-act="poff">Turn off</button></div>`
          : `<button class="btn" style="margin-bottom:10px" data-act="pon">${bi("Turn on notifications", "Activar")}</button>`;
    const run = async (fn) => { try { await fn(); } catch (e) { toast(esc(e.message || "Something went wrong.")); } pushBox(); };
    ACT.pon = () => run(async () => { await PC.push.enable(S.settings.times); S.settings.remindersSet = true; save(); });
    ACT.poff = () => run(() => PC.push.disable());
    ACT.ptest = () => run(async () => { toast((await PC.push.test()) ? "Test sent" : "Couldn't send. Turn notifications off and on again."); });
  }

  /* ---------- boot ---------- */
  // Point C, the paragraphs and the boards at the open side's lessons.
  function useSide() {
    const es = isEs() && !!window.ES_CONTENT;
    C = es ? window.ES_CONTENT : window.CONTENT;
    prep(C); if (isGeo()) G();
    // Keep a side's boards only once its files are there, so a side opened before they load still gets them later.
    if (es) BOARDS = (BOARDS_ES = BOARDS_ES || (window.ES_BOARDS ? boardSet(true) : null)) || {};
    else BOARDS = (BOARDS_EN = BOARDS_EN || (window.WORD_BOARDS ? boardSet(false) : null)) || {};
    if (S && S.skills) fixState();
  }
  function fixState() { fixProg(S, window.CONTENT); if (S.es) fixProg(S.es, window.ES_CONTENT); }
  /* index.html can load each side's files the first time that side opens (window.POCO_LOAD). Until they are there, the page
     says so, then goes on with then(). Without POCO_LOAD every file is already loaded. */
  function waitSide(then) {
    const L = window.POCO_LOAD, s = SIDE;
    if (!L || !s || L.has(s)) return false;
    appEl.innerHTML = `<p class="center muted" style="padding-top:30vh">Loading…</p>`;
    L.side(s).then(() => { if (SIDE === s) { useSide(); then(); } }).catch(() => toast("Couldn't load. Check the connection."));
    return true;
  }
  // Island life (index.html's "later" files) comes the first time the island, Progress or Me opens, with friends and chat
  // ("after") if they haven't come yet.
  // The last screen asked for while it loads is the one that opens.
  let lifeThen = null;
  function waitLife(then) {
    const L = window.POCO_LOAD;
    if (!L || !L.need || (L.has("later") && L.has("after"))) return false;
    appEl.innerHTML = `<p class="center muted" id="lifeWait" style="padding-top:30vh">Loading…</p>`;
    if (!lifeThen) Promise.all([L.need("after"), L.need("later")]).then(() => { const f = lifeThen; lifeThen = null; if (f && document.getElementById("lifeWait")) f(); })
      .catch(() => { lifeThen = null; toast("Couldn't load. Check the connection."); });
    lifeThen = then;
    return true;
  }
  S = loadState();
  if (S && S.skills) {
    useSide();
    home();
  } else { S = null; useSide(); onboarding(); }
  /* Inside claude.ai the page's own storage doesn't stick (phone home-screen launches, cleared site data),
     so progress is also kept in the viewer's account. Newest copy wins. Elsewhere this does nothing. */
  async function cloudInit() {
    try {
      let ref;
      const PC = window.POCO_CLOUD;
      if (PC && PC.on) {
        if (!PC.user()) return; // accounts are on but nobody is signed in yet
        ref = PC.doc();
      } else {
        if (!window.claude || !window.claude.use) return;
        const db = await window.claude.use("db"), user = await window.claude.use("user");
        if (!db || !user) return;
        const id = await user.id();
        ref = db.collection("data/users/" + id).doc("state");
      }
      let snap = await ref.get();
      if (!snap.exists && snap.metadata && snap.metadata.fromCache) { await new Promise((r) => setTimeout(r, 3000)); snap = await ref.get(); }
      const idle = async () => { for (let i = 0; i < 40 && S && (view === "block" || view === "summary"); i++) await new Promise((r) => setTimeout(r, 1500)); };
      if (snap.exists) {
        const d = snap.data();
        let remote = null; try { remote = JSON.parse(d.json); } catch (e) { /* ignore */ }
        if (remote && remote.skills && (!S || (isBlank(S) && !isBlank(remote)) || (remote.savedAt || d.at || 0) > (S.savedAt || 0))) {
          await idle();
          S = remote; fixState();
          try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ }
          CLOUD = ref; window.__cloudOn = true;
          if (view !== "block" && view !== "summary") home();
          return;
        }
      }
      CLOUD = ref; window.__cloudOn = true;
      if (S) save();
      if (atHome()) home();
    } catch (e) { /* no cloud: local storage only */ }
  }
  if (window.POCO_CLOUD && window.POCO_CLOUD.recovering && window.POCO_CLOUD.recovering()) newPasswordView();
  cloudInit().then(async () => {
    cloudChecked = true;
    fixTimes();
    // Resolve a newer cloud save before stamping a local day's meals.
    if (S?.eco) {
      ECO();
      if (farmChanged || petSavePending) save();
      const mem = () => window.POCO_SHOP?.memorial(); // with POCO_LOAD, shop.js may come after this: "poco:ready" says the first screen's scripts have run
      if (window.POCO_SHOP) mem(); else if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mem, { once: true }); else addEventListener("poco:ready", mem, { once: true });
    }
    const PCr = window.POCO_CLOUD;
    if (S && PCr && PCr.on && PCr.user()) {
      if (PCr.admin) PCr.admin.is().then((v) => { window.__admin = v; if (v && view === "settings") settings(); });
      PCr.protests.flush();
      try { REVIEWS = await PCr.protests.reviewedSince(S.revSeen || 0); if (REVIEWS.length && atHome()) home(); } catch (e) { /* offline */ }
    }
    const PC = window.POCO_CLOUD;
    if (S && PC && PC.on) PC.push.update(S.settings.times).catch(() => {}); // keep the server's times current
  });
  if (TTS_OK) { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => fillVoices(); }
  if ("serviceWorker" in navigator && /^https?:/.test(location.protocol)) {
    // Check for a new version on every launch and whenever the app comes back to the front; reload once it's installed.
    const had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then((reg) => {
      reg.update().catch(() => {});
      document.addEventListener("visibilitychange", () => { if (!document.hidden) reg.update().catch(() => {}); });
    }).catch(() => {});
    let reloaded = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!had || reloaded || view === "block" || view === "summary") return; // never yank her out of an exercise
      reloaded = true; location.reload();
    });
  }
  // The island pages use bilingual labels on the English side.
  window.POCO_APP = { get S() { return S; }, save, show, cue: (ok, n) => gm("cue", ok, n),
    talking: () => (REC ? "mic" : (TTS_OK && speechSynthesis.speaking) || (player && !player.paused) ? "talk" : ""), // the game beat makes room
    setAct, toast, home, island, sail: sailTo, esc, bi: islandText, carrot, ECO, today, farmWarning, cropsWarning, taxWarning, farmStatus: () => FARM().status(ECO().farm), lastIsland: () => ISL_LAST, tab: tabGo, isGeo: () => isGeo() || isEs(), side: () => SIDE, me, look, get view() { return view; }, onSave: window.POCO_APP ? window.POCO_APP.onSave : [] };
  // MEMORY HOOK: what memory.js (review checks, medals, achievements) reads and opens
  Object.assign(window.POCO_APP, {
    act: (k, f) => { BASE[k] = f; ACT[k] = f; },
    // Carrots for learning done outside app.js (life/quests.js, life/geo-learn.js, life/name-it.js), by the same rules as
    // every lesson and board: lesson(skill, accuracy 0..1, mode, new items) and practice(thing, accuracy) (1 a day a thing).
    // Each returns the reward line's HTML.
    pay: { lesson: (skill, acc, mode, nNew) => lessonReward(skill, acc, mode, nNew), practice: (thing, acc) => payCarrots(thing, "again", acc) },
    lib: viaGeo({ inputMiss, inputClear, get boards() { return BOARDS; }, P, wbPlay, wbOne, checkTyped, deaccent, checkEs, esAnswers, accentMsg,
      lessonDue: () => SKILLS.map((k) => [k, Math.min(dueItems(k).length, DUE_CAP[k])]), say, sayWord, stopRec, geoRound, go },
      "PRES PB_RANGES PS presPic presTyped ordinal presBoard FLAG_SETS FLAGS LOOKS FS flagPic flagTyped flagParts flagStart CAPREG CS capSize capPlay isTrouble")
  });
  window.__poco = viaGeo({ side(v) { setSide(v); home(); }, get BOARDS() { return BOARDS; }, get wb() { return wbNow(); }, get geoGame() { return G().game; }, get trouble() { return G().trouble; },
    get S() { return S; }, get R() { return R; }, get C() { return C; }, checkEs,
    carrots: viaGeo({ payCarrots, lessonReward, upForGrabs, wbThing, wbDone, rwTag, FIRST_MAX }, "geoReward geoThings") },
    "presHeard presTyped PRES flagHeard flagTyped FLAGS FLAG_SETS CAPS EUCAPS AFCAPS CAPREG"); // handy for debugging
})();
