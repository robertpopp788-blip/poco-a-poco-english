/* Poco a Poco English - app logic.
   Spaced repetition (review) + adaptive daily load (progressive overload). */
(function () {
  "use strict";
  let C = window.CONTENT; // the open side's lessons: CONTENT (English) or ES_CONTENT (Spanish), swapped by useSide()
  const KEY = "pocoapoco.v1";
  const SKILLS = ["vocab", "grammar", "reading", "speaking"];
  /* ---------- drawings: icons, the parrot, the papel picado banner ---------- */
  const IC = {
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    vocab: '<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1z"/><path d="M12 6v14"/>',
    grammar: '<path d="M5 9h4a2 2 0 1 1 4 0h5v4a2 2 0 1 1 0 4v3H5z"/>',
    reading: '<path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 15h7"/>',
    speaking: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    sound: '<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>',
    fire: '<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 2 1 2 1-2 0-5 2-8z" fill="currentColor"/>',
    island: '<path d="M3 20c2-1.500 4-1.500 6 0s4 1.500 6 0 4-1.500 6 0"/><path d="M12 17c0-4 0-7 1-10"/><path d="M13 7c-2-2-5-2-7 0 2 0 4 0 5 1M13 7c1-2 4-3 6-2-2 1-3 1-4 2M13 7c3 0 5 2 5 4-2-1-3-2-5-3"/>'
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
    speaking: { icon: icon("speaking"), name: "Speaking", es: "Pronunciación", noun: "speaking phrases" }
  };
  // Review spacing (days) by "box". Each correct answer moves an item up one box.
  const INTERVALS = [0, 1, 3, 7, 14, 30, 60, 120];
  const START_LOAD = { vocab: 3, grammar: 3, reading: 1, speaking: 2 }; // new items per mini-session
  const MAX_LOAD = { vocab: 8, grammar: 7, reading: 1, speaking: 5 };
  const DUE_CAP = { vocab: 8, grammar: 6, reading: 1, speaking: 4 };   // max review items per mini-session
  const PRACTICE_N = { vocab: 8, grammar: 6, reading: 1, speaking: 4 };

  [window.CONTENT, window.ES_CONTENT].filter(Boolean).forEach((c) => SKILLS.forEach((k) => c[k].forEach((it, i) => (it.i = i))));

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
  if (window.ES_CONTENT) SIDES.es = "Spanish · Español";
  let SIDE = null;
  try { SIDE = localStorage.getItem(SIDE_KEY); } catch (e) { /* ignore */ }
  if (!SIDES[SIDE]) SIDE = null;
  // The island character belongs to the person (this phone), not the side. The first side ever picked sets it: English gives the girl.
  const ME_KEY = "pocoapoco.me";
  const me = () => { try { return localStorage.getItem(ME_KEY) === "boy" ? "boy" : "girl"; } catch (e) { return "girl"; } };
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
  const isEs = () => SIDE === "es";
  const bi = (en, es) => (isGeo() ? en : `${en} · ${es}`); // Spanish only on the language sides
  const islandText = (en, es) => SIDE === "en" ? bi(en, es) : en;
  /* Progress of the open language side. The English side keeps it at the top of S (as it always has); the Spanish side under S.es.
     S.items is shared: Spanish ids start with "e". */
  const P = () => (isEs() ? S.es : S);
  // The word being learned and its meaning: English words on the English side, Spanish words on the Spanish side.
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
  function firstIdx(skill, lvl) { const i = C[skill].findIndex((x) => x.lvl >= lvl); return i < 0 ? 0 : i; }
  function newState(name, lvl) {
    const s = {
      v: 1, started: today(), level: lvl,
      settings: { name: name || "", es: true, sound: true, every: 3, times: hoursEvery(3) },
      skills: {}, items: {}, days: {}, sorted: {}, para: {}
    };
    SKILLS.forEach((k) => (s.skills[k] = { ptr: firstIdx(k, lvl), load: START_LOAD[k], good: 0, hist: [] }));
    return s;
  }
  // The Spanish side's own progress (S.es): the same parts as the English side, minus settings and items.
  function newProg(lvl) {
    const s = { started: today(), level: lvl, skills: {}, days: {}, sorted: {}, para: {} };
    SKILLS.forEach((k) => (s.skills[k] = { ptr: firstIdx(k, lvl), load: START_LOAD[k], good: 0, hist: [] }));
    return s;
  }
  function fixProg(x) { // forward-compat for a saved S.es (built with the Spanish content in use)
    const c = C; C = window.ES_CONTENT || C;
    x.skills = x.skills || {}; x.days = x.days || {}; x.sorted = x.sorted || {}; x.para = x.para || {};
    SKILLS.forEach((k) => { if (!x.skills[k]) x.skills[k] = { ptr: firstIdx(k, x.level || 1), load: START_LOAD[k], good: 0, hist: [] }; });
    C = c;
  }
  // True when nothing has been practiced yet on either side.
  const isBlank = (x) => !Object.keys(x.items || {}).length && !Object.keys(x.days || {}).length && !Object.keys(x.sorted || {}).length && !Object.keys(x.para || {}).length
    && !Object.keys((x.pres || {}).items || {}).length && !Object.keys((x.pres || {}).best || {}).length && !(x.flags || {}).best && !Object.keys((x.flags || {}).bests || {}).length && !Object.keys((x.caps || {}).bests || {}).length && !Object.keys((x.capsEu || {}).bests || {}).length && !["a1", "a2", "b1", "b2", "c1", "c2"].some((k) => Object.keys((x[k] || {}).bests || {}).length) && (!x.es || isBlank(x.es));
  // Days with a finished presidents or flags round. Older rounds are recovered from the dates saved with them.
  function geoDays() {
    const d = Object.assign({}, (S.geo || {}).days), add = (k) => { if (k) d[k] = d[k] || 1; }, ps = S.pres || {}, fs = S.flags || {};
    Object.values(ps.items || {}).forEach((x) => add(x.last)); Object.values(ps.best || {}).concat(Object.values(fs.bests || {}), Object.values((S.caps || {}).bests || {}), Object.values((S.capsEu || {}).bests || {})).forEach((x) => add(x.at));
    return d;
  }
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

  /* ---------- audio: speech out, speech in, beeps ---------- */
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
  let actx = null;
  function beep(ok) {
    if (!S || !S.settings.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain();
      o.connect(g); g.connect(actx.destination);
      const t = actx.currentTime;
      o.type = "sine";
      o.frequency.setValueAtTime(ok ? 660 : 200, t);
      if (ok) o.frequency.setValueAtTime(880, t + 0.09);
      g.gain.setValueAtTime(0.07, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      o.start(t); o.stop(t + 0.26);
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
  /* A Spanish-side vocab word: its Spanish answers, plus the ones its English note gives ("bedroom (also: el cuarto)",
     "friend (male; female: la amiga)"). Its English answers: each " / " choice without notes, with or without "to". */
  function esWordAnswers(it) {
    const notes = [].concat(...(String(it.en).match(/\(([^)]*)\)/g) || []).map((n) => n.slice(1, -1).split(";")))
      .map((p) => (p.trim().match(/^(?:also|female):\s*(.+)$/i) || [])[1]).filter(Boolean);
    return esAnswers(it.es, true).concat(...notes.map((x) => esAnswers(x.replace(/,/g, "/"))));
  }
  const enAnswers = (en) => String(en).split("/").map((x) => x.replace(/\([^)]*\)/g, "").trim()).filter(Boolean).reduce((a, x) => a.concat(x, /^to /i.test(x) ? [x.slice(3)] : []), []);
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
  // A whole Spanish word or phrase inside a text. \b only knows a-z, so the edges are "not a letter" in any alphabet (\p{L}, u flag).
  // The word is the second group: text.replace(re, (m, pre, w) => pre + ...).
  const esWordRe = (src, flags) => new RegExp("(^|[^\\p{L}\\p{N}])(" + src + ")(?![\\p{L}\\p{N}])", (flags || "") + "u");
  /* ---------- PROTEST: "my answer should count" -> re-checked by rules, not by a person ----------
     She's right if her answer
       - is the same word with a small typo, a different article, plural/singular, or (Spanish) the other gender, or
       - means the same thing according to the app's own 1,155-word dictionary (both directions), or
       - is on the hand-made synonym list below.
     Accepted answers are remembered for that word, so they count straight away next time. */
  const deaccent = (x) => String(x).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const esTerms = (es) => String(es).split("/").map((x) => deaccent(x.replace(/\([^)]*\)/g, "")).replace(/[^a-zñ0-9\s]/g, " ").replace(/\s+/g, " ").trim()).filter(Boolean);
  const SYN = [ // English words that mean the same in everyday use
    "dad|father", "mom|mother|mum", "kid|child", "kids|children", "big|large", "small|little", "begin|start", "end|finish",
    "buy|purchase", "car|automobile", "sofa|couch", "cab|taxi", "movie|film", "fall|autumn", "trash|garbage|rubbish",
    "pants|trousers", "apartment|flat", "store|shop", "street|road", "fast|quick", "rich|wealthy", "maybe|perhaps",
    "speak|talk", "angry|mad", "glad|happy", "sad|unhappy", "smart|intelligent|clever", "pretty|beautiful", "ill|sick",
    "near|close", "afraid|scared", "hard|difficult", "job|work", "jobs|work", "wife|spouse", "husband|spouse", "boss|manager",
    "doctor|physician", "teacher|professor", "listen|hear", "look|see|watch", "get|obtain|receive", "help|assist",
    "gift|present", "home|house", "photo|picture", "hi|hello", "bye|goodbye", "toilet|bathroom|restroom", "cookie|biscuit",
    "candy|sweets", "vacation|holiday", "sidewalk|pavement", "elevator|lift", "soccer|football", "cell phone|phone|mobile",
    "rude|impolite", "shy|timid", "tired|exhausted", "angry|furious", "gather|meet", "fix|repair", "quit|resign", "hire|employ",
    "fire|dismiss", "earn|make", "lend|loan", "chore|task", "meal|food", "journey|trip", "customer|client", "sad|upset"
  ].map((g) => g.split("|"));
  let DICT = null;
  function dict() {
    if (DICT && DICT.c === C) return DICT; // one dictionary per side
    const en2es = new Map(), es2en = new Map();
    const add = (m, k, v) => { if (!m.has(k)) m.set(k, new Set()); m.get(k).add(v); };
    C.vocab.forEach((v) => {
      const en = normT(v.en);
      esTerms(v.es).forEach((e) => { add(en2es, en, e); add(es2en, e, en); });
    });
    DICT = { en2es, es2en, c: C };
    return DICT;
  }
  const synOf = (w) => { const n = normT(w), out = new Set([n]); SYN.forEach((g) => { if (g.includes(n)) g.forEach((x) => out.add(x)); }); return out; };
  const stripEn = (w) => normT(w).replace(/^(to|a|an|the) /, "");
  const enForms = (w) => { const b = stripEn(w); return [b, b.replace(/(ies)$/, "y"), b.replace(/(es|s)$/, ""), b + "s"]; };
  const stripEs = (w) => esTerms(w)[0] ? esTerms(w)[0].replace(/^(el|la|los|las|un|una|unos|unas|lo) /, "") : "";
  const esStem = (w) => stripEs(w).replace(/(es|s)$/, "").replace(/[aoe]$/, ""); // gender + number
  const typo = (a, b) => (a.length >= 6 && lev(a, b) <= 1) || (a.length >= 9 && lev(a, b) <= 2); // short words: no typo leeway (horse ≠ house)
  // Returns { ok, why } for one word. toEs = she typed Spanish.
  function protestWord(it, input, toEs) {
    const D = dict();
    if (toEs) {
      const mine = stripEs(input), targets = esTerms(it.es).map((x) => x.replace(/^(el|la|los|las|un|una|lo) /, ""));
      if (!mine) return { ok: false, why: "Type an answer first." };
      if (targets.includes(mine)) return { ok: true, why: "Same word, the article doesn't matter." };
      // A real word with another meaning is never "just a typo" (caso ≠ casa).
      const meanings = D.es2en.get(mine) || D.es2en.get(deaccent(input).trim());
      const want = synOf(it.en);
      if (meanings && [...meanings].some((m) => want.has(m) || [...synOf(m)].some((x) => want.has(x)))) return { ok: true, why: `“${input}” also means “${it.en}”.` };
      if (meanings) return { ok: false, why: `“${input}” means “${[...meanings].slice(0, 2).join(" / ")}”, not “${it.en}”.` };
      const plural = (x, y) => [x + "s", x + "es"].includes(y) || [y + "s", y + "es"].includes(x);
      if (targets.some((x) => plural(x, mine))) return { ok: true, why: "Same word, singular or plural." };
      if (targets.some((x) => esStem(x) === esStem(mine) && esStem(x).length >= 4)) return { ok: true, why: "Same word, just the other gender (o/a)." };
      if (targets.some((x) => typo(x, mine))) return { ok: true, why: "Just a small spelling slip." };
      return { ok: false, why: `“${input}” isn't a Spanish word for “${it.en}” that I can find.` };
    }
    const forms = enForms(input), target = enForms(it.en);
    if (!forms[0]) return { ok: false, why: "Type an answer first." };
    if (forms.some((f) => target.includes(f))) return { ok: true, why: "Same word (article, “to” or plural)." };
    const want = synOf(target[0]);
    if (forms.some((f) => want.has(f))) return { ok: true, why: `“${input}” means the same as “${it.en}”.` };
    const targetEs = new Set(esTerms(it.es));
    for (const f of forms) {
      const es = D.en2es.get(f);
      if (es && [...es].some((x) => targetEs.has(x))) return { ok: true, why: `“${input}” is also “${[...es].find((x) => targetEs.has(x))}” in Spanish.` };
    }
    // A real word with another meaning is never "just a typo" (horse ≠ house).
    const es = forms.map((f) => D.en2es.get(f)).find(Boolean);
    if (es) return { ok: false, why: `“${input}” is “${[...es].slice(0, 2).join(" / ")}” in Spanish, a different word.` };
    if (typo(target[0], forms[0])) return { ok: true, why: "Just a small spelling slip." };
    return { ok: false, why: `“${input}” isn't an English word for “${it.es}” that I can find.` };
  }
  function remember(it, input, toEs) {
    S.extra = S.extra || {};
    const e = (S.extra[it.id] = S.extra[it.id] || { en: [], es: [] });
    const k = toEs ? "es" : "en", v = toEs ? deaccent(input).trim() : input.trim();
    if (!e[k].includes(v)) e[k].push(v);
    (S.protests = S.protests || []).push({ id: it.id, a: input, d: today(), ok: 1 });
    save();
  }
  const FIX = window.POCO_FIXES || { words: {}, sentences: {}, synonyms: [] };
  (FIX.synonyms || []).forEach((g) => SYN.push(g.map((x) => normT(x))));
  const extraAns = (it, k) => ((S.extra && S.extra[it.id] && S.extra[it.id][k]) || []).concat((FIX.words[it.id] && FIX.words[it.id][k]) || []);
  // Every protest (accepted or not) goes to the server for the daily review.
  const logProtest = (row) => { try { if (window.POCO_CLOUD) window.POCO_CLOUD.protests.log(row); } catch (e) { /* ignore */ } };
  const protestBtn = `<div id="protestWrap" class="small" style="margin-top:8px"><button class="link small" data-act="protest">My answer should count · Mi respuesta es correcta</button></div>`;
  // For a whole sentence: lenient re-score (synonyms, typos, gender/plural, ignores small words like "the"/"el").
  const SMALL = new Set(["a", "an", "the", "to", "el", "la", "los", "las", "un", "una", "unos", "unas", "lo", "yo", "tu", "de", "que"]);
  function protestSentence(model, input, toEs) {
    const D = dict();
    const split = (s) => (toEs ? deaccent(s).replace(/[^a-zñ0-9\s]/g, " ") : wordsOf(s).join(" ")).split(/\s+/).filter(Boolean);
    const target = split(model).filter((w) => !SMALL.has(w)), mine = split(input);
    if (!target.length) return { ok: true, why: "" };
    const same = (a, b) => {
      if (a === b) return true;
      const known = toEs ? D.es2en : D.en2es;
      if (typo(a, b) && !(known.has(a) && known.has(b))) return true;
      if (toEs) {
        if (esStem(a).length >= 3 && esStem(a) === esStem(b)) return true;
        const ma = D.es2en.get(a), mb = D.es2en.get(b);
        return !!(ma && mb && [...ma].some((x) => mb.has(x)));
      }
      if (enForms(a).some((f) => enForms(b).includes(f))) return true;
      if ([...synOf(a)].includes(b)) return true;
      const ea = D.en2es.get(a), eb = D.en2es.get(b);
      return !!(ea && eb && [...ea].some((x) => eb.has(x)));
    };
    const missing = target.filter((w) => !mine.some((m) => same(w, m)));
    const score = 1 - missing.length / target.length;
    return score >= 0.75
      ? { ok: true, why: missing.length ? `Close enough! Only small differences (${missing.join(", ")}).` : "Same meaning, different wording." }
      : { ok: false, why: `Still missing the meaning of: ${missing.map((w) => `<b>${esc(w)}</b>`).join(", ")}` };
  }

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
    return C[skill].filter((it) => { const s = S.items[it.id]; return s && s.due <= t; })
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
    if (skill === "vocab" && P().sorted) { // words she said "not yet" in the word sort get taught first
      const nope = fresh.filter((it) => P().sorted[it.id]);
      if (nope.length) fresh = nope.concat(fresh.filter((it) => !P().sorted[it.id]));
    }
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
      if (skill === "reading") {
        if (due[0]) return [{ it: due[0], isNew: false }];
        if (fresh[0]) return [{ it: fresh[0], isNew: true }];
        return soon[0] ? [{ it: soon[0], isNew: false, practice: true }] : [];
      }
      const review = due.slice(0, cap).map((it) => ({ it, isNew: false }))
        .concat(soon.slice(0, Math.max(0, cap - due.length)).map((it) => ({ it, isNew: false, practice: true })));
      const newN = due.length > cap + 2 ? 0 : sk.load;
      return shuffle(review).concat(fresh.slice(0, newN).map((it) => ({ it, isNew: true })));
    }
    if (skill === "reading") {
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
    if (skill === "reading") return "same";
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
  function show(html, v) {
    view = v || view;
    appEl.innerHTML = html;
    document.documentElement.style.scrollPaddingTop = "";
    // Restart the entrance without forcing layout of the page we just built.
    pageFade?.cancel();
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // A transformed ancestor temporarily sizes the fixed island to the page
      // column, moving projected tap targets between the first two frames.
      const start = view === "island" ? { opacity: 0 } : { opacity: 0, transform: "translateY(6px)" };
      pageFade = appEl.animate?.([start, { opacity: 1 }], { duration: 180, easing: "ease" });
    }
    window.scrollTo(0, 0);
    const tabs = $("#tabs");
    tabs.hidden = !(view === "home" || view === "stats" || view === "settings");
    document.body.classList.toggle("full", !!$(".fullc"));
    document.body.classList.toggle("geo", isGeo());
    document.body.classList.toggle("cozy", !isGeo() && !isEs()); // English side: soft pastel island look
    document.body.classList.toggle("esp", isEs()); // Spanish side: talavera tiles and marigold
    const top = $(".homehead, .band, .fin, .pb-head, .topbar"), tc = document.querySelector('meta[name="theme-color"]'); // the phone's status bar matches the screen
    if (top && tc) tc.content = getComputedStyle(top).backgroundColor || tc.content;
    tabs.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.nav === view));
  }
  let toastT = 0;
  function toast(html) {
    const t = $("#toast"); t.innerHTML = html; t.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2600);
  }
  document.addEventListener("click", (e) => {
    const nav = e.target.closest("[data-nav]");
    if (nav) { go(nav.dataset.nav); return; }
    const b = e.target.closest("[data-act]");
    if (b && ACT[b.dataset.act]) ACT[b.dataset.act](b, e);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    const t = e.target;
    if (t && t.id === "ans" && ACT.check) { e.preventDefault(); ACT.check(); }
    else if ($("#cont") && !(t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA"))) { e.preventDefault(); ACT.cont(); }
  });
  function go(v) { stopRec(); if (v === "stats") stats(); else if (v === "settings") settings(); else home(); }
  document.addEventListener("visibilitychange", () => { if (!document.hidden && view === "home" && S) home(); });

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
  // One clear job per screen: "up" = create an account, "in" = sign in, "forgot" = reset email.
  function accountForm(mode, back) {
    const PC = window.POCO_CLOUD;
    let saved = ""; try { saved = localStorage.getItem(LAST_EMAIL) || ""; } catch (e) { /* ignore */ }
    const cur = $("#em") ? $("#em").value : saved;
    const say = (t, ok) => { const m = $("#acmsg"); m.textContent = t; m.className = "ac-msg" + (ok ? " ok" : ""); };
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
      eye: () => { const p = $("#pw"); p.type = p.type === "password" ? "text" : "password"; $(".ac-eye").classList.toggle("on", p.type === "text"); }
    });
    const T = {
      up: [bi("Create your account", "Crea tu cuenta"), bi("Your progress is saved and follows you to any phone.", "Tu progreso se guarda y te sigue a cualquier teléfono."), bi("Create my account", "Crear mi cuenta"), "new-password"],
      in: [bi("Welcome back", "Hola de nuevo"), bi("Sign in with the email and password you used before.", "Entra con el correo y la contraseña que usaste antes."), bi("Sign in", "Entrar"), "current-password"],
      forgot: [bi("Forgot your password?", "¿Olvidaste tu contraseña?"), bi("Type your email and we'll send you a link to choose a new one.", "Escribe tu correo y te mandamos un enlace para elegir otra."), bi("Send me the link", "Mándame el enlace"), ""]
    }[mode];
    show(`<div class="ac">
      <div class="ac-tabs">${mode === "forgot" ? "" : `<button class="${mode === "up" ? "on" : ""}" data-act="toUp">${bi("New here", "Soy nuevo")}</button><button class="${mode === "in" ? "on" : ""}" data-act="toIn">${bi("I have an account", "Ya tengo cuenta")}</button>`}</div>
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
    $("#acf").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); submit(); } });
    const first = $("#em").value ? $("#pw") : $("#em"); if (first && window.matchMedia && matchMedia("(pointer: fine)").matches) first.focus();
  }
  // The "reset your password" email link opens the app here.
  function newPasswordView() {
    const PC = window.POCO_CLOUD;
    const say = (t, ok) => { const m = $("#acmsg"); m.textContent = t; m.className = "ac-msg" + (ok ? " ok" : ""); };
    const submit = async () => {
      const pw = $("#pw").value;
      if (pw.length < 6) return say(bi("The password needs at least 6 characters.", "La contraseña necesita al menos 6 caracteres."));
      say(bi("One moment…", "Un momento…"), true);
      try { await PC.setPassword(pw); await cloudInit(); if (S) home(); else onboarding(); toast(bi("New password saved. You're signed in.", "Contraseña nueva guardada. Ya entraste.")); }
      catch (e) { say(authMsg(e).replace(/Try again, or.*$/, "")); }
    };
    setAct({ go: submit, eye: () => { const p = $("#pw"); p.type = p.type === "password" ? "text" : "password"; } });
    show(`<div class="ac"><div class="card ac-card"><h2>${bi("Choose a new password", "Elige una contraseña nueva")}</h2>
      <form id="acf" onsubmit="return false"><label class="f" for="pw">${bi("New password", "Contraseña nueva")}</label>
      <div class="ac-pw"><input id="pw" type="password" autocomplete="new-password" placeholder="${bi("6+ characters", "6+ caracteres")}">${eyeBtn}</div>
      <p id="acmsg" class="ac-msg" role="status"></p><button class="btn ac-go" data-act="go" type="submit">${bi("Save and sign in", "Guardar y entrar")}</button></form></div></div>`, "account");
    $("#acf").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); submit(); } });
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
      const eco = x && x.eco, geoN = x ? Object.keys((x.flags || {}).bests || {}).length + Object.keys((x.caps || {}).bests || {}).length + Object.keys((x.capsEu || {}).bests || {}).length + Object.keys((x.pres || {}).best || {}).length : 0;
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
      <button class="side en" data-act="side" data-v="en"><span class="nm">English</span><span>Words, grammar, reading and speaking<br>Palabras, gramática, lectura y conversación</span><span class="fan sq">${["thrive", "craving", "wander"].map((w) => `<img src="art/c1/${w}.jpg" alt="">`).join("")}</span></button>
      <button class="side geo" data-act="side" data-v="geo"><span class="nm">Geography &amp; History</span><span>Flags and US presidents<br>Banderas y presidentes de EE. UU.</span><span class="fan">${PRES.slice(0, 3).map((p) => `<img src="${presPic(p)}" alt="">`).join("")}</span></button>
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
        <input id="nm" type="text" autocomplete="given-name" placeholder="Your name" value="${S ? esc(S.settings.name) : ""}">
        <button class="btn" style="margin-top:16px" data-act="check">Find my level (2 min)</button>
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
          <div class="bar"><i style="width:${Math.round((asked / maxQ) * 100)}%"></i></div><span class="chip">Level check</span></div>
        <div class="ex-label">${q.label}</div>
        <div class="prompt${q.big ? "" : " sentence"}">${q.prompt}</div>${mcUI(q.o)}
        <p class="center" style="margin-top:14px"><button class="link" data-act="idk">I don't know · No sé</button></p></div>`, "placement");
      wireMC(q.idx, (ok) => { if (ok) right++; asked++; i++; setTimeout(step, 650); });
    };
    const result = () => {
      // Placed at the highest level reached; failing level 1 still means A1.
      const placed = lvl;
      const lines = Object.keys(scores).map((l) => `<li>${C.levels[l]} — <b>${scores[l]}/5</b> ${scores[l] >= PASS ? "· passed" : ""}</li>`).join("");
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
        <div class="row" style="margin-top:10px;justify-content:center">${[1, 2, 3].filter((l) => l !== placed).map((l) => `<button class="btn ghost small" data-act="other" data-l="${l}">Start at ${C.levels[l].split(" · ")[0]} instead</button>`).join("")}</div>`, "placement");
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
  // PETS: settle local calendar days before drawing either home screen.
  let petSavePending = false, cloudChecked = false;
  const petWarning = () => window.POCO_PETS?.warning(ECO(), today(), islandText) || "";
  function wallet() {
    const grabs = upForGrabs(), warning = petWarning(), farmAlert = farmWarning(); // grabs: first finishes still open on this side, plus today's practice carrots
    return `<div class="eco-wallet">${carrot}<b>${ECO().carrots} ${islandText("carrots", "zanahorias")}<small class="eco-grabs" title="${islandText("New boards and games pay the most. Anything you finished before pays 1 a day.", "Lo nuevo paga más. Lo que ya terminaste paga 1 al día.")}">${islandText(`${grabs} more up for grabs`, `${grabs} más por ganar`)}</small></b>
      ${W3FAIL ? "" : `<button data-act="myIsland">${islandText("My island", "Mi isla")}</button>`}
      <button data-act="shop">${islandText("Shop", "Tienda")}</button></div>
      ${farmAlert ? `<button class="farm-alert" data-act="farm">${farmAlert}</button>` : ""}
      ${warning ? `<button class="pet-warning" data-act="pets">${esc(warning)}</button>` :
        window.POCO_PETS && ECO().pets.owned.some(p => window.POCO_PETS.mood(p, today()).missed)
          ? `<button class="pet-warning" data-act="pets">${islandText("Feed my companions", "Alimentar a mis compañeros")}</button>` : ""}`;
  }
  function home(first) {
    stopRec();
    if (S?.eco) ECO();
    if (!SIDE) return pickSide();
    if (isGeo()) return S.settings.islandGeo && !W3FAIL ? island() : geoHome();
    if (isEs() ? !S || !S.es : S.noLevel) return onboarding();
    if (S.settings[islandKey()] && (!first || W3ARRIVE) && !W3FAIL) return island();
    const t = today(), done = P().days[t] || {}, E = isEs();
    const remaining = SKILLS.filter((k) => !done[k]);
    const nDone = SKILLS.length - remaining.length;
    const h = new Date().getHours();
    const greet = h < 12 ? ["Good morning", "Buenos días"] : h < 19 ? ["Good afternoon", "Buenas tardes"] : ["Good evening", "Buenas noches"];
    const st = streak();
    const tiles = SKILLS.map((k) => {
      const m = META[k], isDone = !!done[k], nDue = dueItems(k).length;
      const status = isDone ? "✓ Done · tap for more" : k === "reading" ? "One short story" : nDue ? `${nDue} to review` : `${P().skills[k].load} new`;
      return `<button class="tile ${isDone ? "done" : ""}" data-c="${k}" data-act="tile" data-k="${k}">${E ? `<span class="tic">${icon(k, 30)}</span>` : `<img class="tic" src="art/cozy/${k}.png" alt="">`}<span class="nm">${m.name}</span><span class="tes">${m.es}</span><span class="st">${status}</span></button>`;
    }).join("");
    let cta;
    if (remaining.length) {
      const k = remaining[0];
      cta = `<button class="btn cta" data-act="tile" data-k="${k}"><span>Start ${META[k].name}</span><small>2 min</small></button>` +
        (remaining.length > 1 ? `<button class="btn alt" style="margin-top:10px" data-act="all">Do all ${remaining.length} now (~${remaining.length * 2} min)</button>` : "");
    } else {
      cta = `<div class="card center pop">${parrot(96, "happy")}<h2>All done for today!</h2>
        <p class="muted">Come back later — short sessions spread across the day work better than one long one.</p>
        <p class="es">¡Todo listo por hoy! Vuelve más tarde: sesiones cortas durante el día funcionan mejor.</p></div>
        <div class="card" style="margin-top:12px"><h3>Want more? · ¿Quieres más?</h3>
          <p class="small muted">Do another round — as many as you like. · Haz otra ronda, las que quieras.</p>
          <div class="morebtns">${SKILLS.map((k) => `<button class="btn alt small" data-act="extra" data-k="${k}">${META[k].icon} ${META[k].name}</button>`).join("")}</div></div>`;
    }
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
      sort: () => sortWords(),
      para: () => paraStart(),
      island: () => island()
    });
    show(`
      <div class="homehead"><div class="papel"></div><div class="hi"><div><h1>¡Hola${S.settings.name ? ", " + esc(S.settings.name) : ""}!</h1>
        <p>${greet[E ? 1 : 0]}. ${remaining.length ? `${remaining.length} mini lesson${remaining.length === 1 ? "" : "s"} left today` : "You did it all today!"}</p></div>
        <div class="streak" title="Days in a row">${icon("fire")} ${st}</div></div>${parrot(118, remaining.length ? "" : "happy")}</div>
      ${W3FAIL ? "" : E ? `<button class="isl-enter esn" data-act="island">${icon("island", 44)}<span><b>Walk the island</b><small>Explore with Ajo, your axolotl · Pasea por la isla</small></span><i>3D</i></button>`
        : `<button class="isl-enter" data-act="island"><img src="art/cozy/bunny.png" alt=""><span><b>Walk the island</b><small>Pasea por la isla con tu conejita</small></span><i>3D</i></button>`}
      ${wallet()}${memo("todayCard")}${mis("card") /* MISSION HOOK */}
      ${first ? `<div class="tipbox"><b>Welcome!</b>Each day: 4 mini-sessions of about 2 minutes. They get a little bigger when you do well, and old material keeps coming back so it sticks.<br><span class="es">Cada día: 4 mini-sesiones de unos 2 minutos. Crecen poco a poco cuando te va bien, y lo viejo regresa para que no se olvide.</span></div>` : ""}
      ${cta}
      <div class="tiles">${tiles}</div>
      ${wbCard(wbNow())}
      ${boostCards()}
      ${reviewNote()}
      ${window.__cloudOn ? `<p class="small muted center" style="margin-top:12px">Progress is saved to your account</p>`
        : window.POCO_CLOUD && window.POCO_CLOUD.on ? `<div class="card small center" style="margin-top:12px">${art("cloud", "mid")}<br>Save your progress so it follows you to any phone. <button class="link" data-act="acct">Sign in or create an account</button></div>` : ""}
      <p class="small muted center" style="margin-top:16px">Level · Nivel: <b>${lvlName("vocab")}</b> vocabulary · <b>${lvlName("grammar")}</b> grammar</p>
      ${noRemindersHint()}${switchLine()}`, "home");
  }
  /* ---------- 3D island home (world/): walk to a building to start its lesson, the bunny follows ---------- */
  let W3FAIL = false;
  function islandInfo() {
    const done = P().days[today()] || {};
    return SKILLS.map((k) => { const nDue = dueItems(k).length; return { k, done: !!done[k], status: k === "reading" ? islandText("One short story", "Un cuento corto") : nDue ? islandText(`${nDue} to review`, "por repasar") : islandText(`${P().skills[k].load} new`, "nuevas") }; })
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
    if (FARM().sync(e, today())) farmChanged = true;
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
  /* Geography: every game, group and mode a first finish pays for, with whether it's done. thing = game + ":" + its best-score key.
     Mixes of groups or regions are not on the list: a mix repeats material, so it pays like practice. */
  function geoThings() {
    const out = new Map(), hs = ["", ":hard"], pb = PS().best || {}, fb = FS().bests;
    PB_RANGES.map(([a, b]) => a + "-" + b).concat(["1-" + PRES.length, "type", "rand"]).forEach((k) => hs.forEach((h) => out.set("pres:" + k + h, !!pb[k + h])));
    FLAG_SETS.map((g) => g.key).concat(["af", "as", flagKey(FLAG_SETS)], Object.keys(LOOKS)).filter((g, i, a) => a.indexOf(g) === i)
      .forEach((g) => ["one", "tap", "tap:hard", "type", "type:hard"].forEach((m) => out.set(`flags:${g}:${m}`, !!fb[g + ":" + m])));
    Object.values(CAPREG).forEach((R) => {
      const cb = (S[R.store] || {}).bests || {}, z = capSize(R), N = R.list.length;
      capAll(R).map((g) => `${g * z - z + 1}-${Math.min(g * z, N)}`).concat(R.groups > 1 ? [`1-${N}`] : []).forEach((r) => hs.forEach((h) => {
        out.set(`caps${R.k}:${r}${h}`, !!cb[r + h]);
        if (R.map) { const mk = (r === `1-${N}` ? "map" : "map:" + r) + h; out.set(`caps${R.k}:${mk}`, !!cb[mk]); }
      }));
    });
    return out;
  }
  // Geography end screens: thing = game + ":" + best-score key. only = practising just the missed ones.
  const geoReward = (thing, prev, pct, only) => payCarrots(thing, !prev && !only && geoThings().has(thing) ? "first" : "again", pct / 100);
  // "N carrots up for grabs" on this side: every first finish still open, plus today's unclaimed practice carrots.
  function upForGrabs() {
    let n = 0;
    const add = (thing, done) => { n += !done ? FIRST_MAX : paidToday(thing) ? 0 : 1; };
    if (isGeo()) geoThings().forEach((done, k) => add(k, done));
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
  function geoIslandInfo() {
    const fg = flagGroup(FS().group), lk = lookNow();
    return [{ k: "pres", status: `${PRES.length} presidents` }, { k: "capus", status: "50 states" }, { k: "capeu", status: `${EUCAPS.length} countries` },
      { k: "flags", status: `${fg.name}, ${fg.list.length} flags` }, { k: "looks", status: lk ? `${lk.name}, ${lk.list.length} flags` : "" }];
  }
  let W3ARRIVE = false; // true right after sailing over on the Ecocat
  function island(opts) {
    opts = opts || {};
    const personal = !!(opts.home || opts.visit || opts.place);
    stopRec();
    if (!personal && !S.settings[islandKey()]) { S.settings[islandKey()] = true; save(); }
    setAct({});
    show(`<div class="isl" id="isl"></div>`, "island");
    const arrive = W3ARRIVE; W3ARRIVE = false;
    const el = $("#isl"), fail = (e) => { console.error("island", e && (e.stack || e.message || e)); W3FAIL = true; S.settings[islandKey()] = false; save(); toast(bi("The 3D island didn't load here", "La isla 3D no cargó")); home(); };
    import("./world/world3d.js").then((m) => {
      if (!m.supported()) return fail();
      return Promise.resolve(m.start(el, {
        world: personal ? "home" : SIDE, player: me(), arrive, place: opts.place,
        pet: isGeo() ? "parrot" : isEs() ? "ajo" : "bunny", lang: SIDE === "en" ? "bi" : "en",
        pets: BASE.pets, petWarning: petWarning(), today, // PETS
        eco: personal ? ECO() : null, visit: opts.visit || null,
        save, toast, shop: () => window.POCO_SHOP ? POCO_SHOP.page() : null, friends: () => window.POCO_FRIENDS ? POCO_FRIENDS.page() : null,
        name: S.settings.name || "",
        // MISSION HOOK: the island bar's live carrot count, its Missions button and badge, the quick-checks pill, progress from the island
        carrots: () => ECO().carrots, missions: () => mis("open"), dot: () => !!mis("dot"), hud: (el) => mis("hud", el), note: (k) => mis("note", k),
        info: isGeo() ? geoIslandInfo : islandInfo,
        open: (k) => isGeo() ? geoGame(k) : k === "boards" ? wbPlay(wbNow()) : startBlock(k, [], (P().days[today()] || {})[k] ? "extra" : "normal"),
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
  // One Geography game's card on its own page, opened from its building on Geography Island
  function geoGame(k) {
    stopRec();
    const card = { pres: presCard, capus: () => capCard(CAPREG.us), capeu: () => capCard(CAPREG.eu), flags: flagCard, looks: lookCard }[k];
    setAct(Object.assign(geoActs(), { isl: () => home() }));
    show(`<div class="topbar"><button class="btn ghost small" data-act="isl">‹ Back to the island</button></div>${card ? card() : ""}`, "home");
  }
  const switchLine = () => Object.keys(SIDES).filter((k) => k !== SIDE).map((k) => `<button class="btn ghost small swap" data-act="swap" data-v="${k}">Switch to ${esc(SIDES[k])}</button>`).join("");
  BASE.pets = () => window.POCO_SHOP.pets(); // PETS
  BASE.myIsland = () => island({ home: true });
  BASE.swap = (b) => { setSide(b.dataset.v); home(); };
  /* ---------- geography & history home: presidents and flags ---------- */
  function geoHome() {
    const days = geoDays(), n = streak(days);
    setAct(geoActs());
    show(`
      <div class="homehead"><div class="papel"></div><div class="hi"><div><h1>Hi${S.settings.name ? ", " + esc(S.settings.name) : ""}!</h1>
        <p>${days[today()] ? "You've played today. Beat a best score?" : "Pick a board to play."}</p></div>
        <div class="streak" title="Days in a row">${icon("fire")} ${n}</div></div>${parrot(118, days[today()] ? "happy" : "")}</div>
      ${W3FAIL ? "" : `<button class="isl-enter geo" data-act="island"><img src="art/parrot.png" alt=""><span><b>Walk Geography Island</b><small>Every game has its own building</small></span><i>3D</i></button>`}
      ${wallet()}${memo("todayCard")}${mis("card") /* MISSION HOOK */}
      ${presCard()}${capCards()}${flagCard()}${lookCard()}
      ${!window.__cloudOn && window.POCO_CLOUD && window.POCO_CLOUD.on ? `<div class="card small center" style="margin-top:16px">${art("cloud", "mid")}<br>Save your progress so it follows you to any phone. <button class="link" data-act="acct">Sign in or create an account</button></div>` : ""}
      ${switchLine()}`, "home");
  }
  function geoActs() {
    return {
      island: () => island(), shop: () => window.POCO_SHOP.page(),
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
      cmap: (b) => openMap(CAPREG[b.dataset.r], b),
      ptall: () => presTypeAll(!!PS().hard),
      ptrand: () => presTypeAll(!!PS().hard, true),
      pbmode: (b) => { PS().hard = b.dataset.h === "1"; save(); const c = $("#presCard"); if (c) c.outerHTML = presCard(); }
    };
  }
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
      total: skill === "reading" ? 3 : new Set(queue.map((q) => q.it.id)).size,
      done: 0, correct: 0, missed: [], newCount: queue.filter((q) => q.isNew).length
    };
    nextEx();
  }
  function nextEx() {
    if (!R) return home();
    if (!R.queue.length) return finishBlock();
    const q = R.queue.shift();
    R.cur = q; R.next = null;
    setAct({});
    ({ vocab: exVocab, grammar: exGrammar, reading: exReading, speaking: exSpeaking })[R.skill](q);
  }
  function resolve(q, ok, hard) {
    if (q.retry) return;
    if (!q.check) { R.done++; if (ok) R.correct++; }
    if (!ok) R.missed.push(q.it);
    record(R.skill, q.it, ok, !!q.practice, hard);
    if (!ok && q.it.kind !== "talk") R.queue.splice(Math.min(3, R.queue.length), 0, { it: q.it, retry: true });
  }
  function shell(inner) {
    const pct = R.skill === "reading" ? 0 : Math.round((R.done / R.total) * 100);
    return `<div style="--c:var(--${R.skill})"><div class="topbar"><button class="x" data-act="quit" aria-label="Close">✕</button>
      <div class="bar"><i style="width:${pct}%"></i></div><span class="chip">${META[R.skill].icon} ${R.mode === "extra" ? "Extra" : R.mode === "practice" ? "Review" : META[R.skill].name}</span></div>
      ${inner}<div id="fb"></div></div>`;
  }
  function fb(ok, title, detail, btnText) {
    fbAt = Date.now();
    const el = $("#fb");
    el.innerHTML = `<div class="fb ${ok ? "ok" : "no"}"><div class="t">${title}</div>${detail ? `<div class="d">${detail}</div>` : ""}<button class="btn" id="cont" data-act="cont">${btnText || "Continue"}</button></div>`;
    $("#cont").focus({ preventScroll: true });
    el.scrollIntoView({ block: "nearest", behavior: "smooth" });
    beep(ok);
  }
  const sayBtn = (t, slow, label) => `<button class="icon-btn" data-act="say" data-t="${esc(t)}" ${slow ? 'data-slow="1"' : ""} aria-label="${label || (slow ? "Listen slowly" : "Listen")}">${slow ? "<b>½×</b>" : icon("sound")}</button>`;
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
      onPick(ok);
    };
  }
  /* Wires up a typed answer. judge(input) -> 'ok'|'close'|'no'|'empty'. */
  function wireType(judge, onDone) {
    let locked = false;
    ACT.check = () => {
      if (locked) return;
      const inp = $("#ans"), r = judge(inp.value);
      if (r === "empty") { inp.focus(); return; }
      locked = true; inp.readOnly = true; inp.blur();
      inp.classList.add(r === "no" ? "wrong" : "right");
      $("#check").hidden = true;
      onDone(r !== "no", r);
    };
    const inp = $("#ans"); if (inp) setTimeout(() => inp.focus({ preventScroll: true }), 50);
  }
  function others(it, key, n) {
    const pool = shuffle(C.vocab.filter((x) => x.id !== it.id && x[key] !== it[key]));
    const same = pool.filter((x) => x.lvl === it.lvl);
    return same.concat(pool.filter((x) => x.lvl !== it.lvl)).slice(0, n).map((x) => x[key]);
  }
  function optionSet(correct, wrongs) {
    const o = shuffle([correct].concat(wrongs));
    return { o, idx: o.indexOf(correct) };
  }

  /* ---------- VOCAB ---------- */
  function clozeOf(it) {
    if (isEs()) { // the Spanish word (without its article) inside the Spanish example, between letters that aren't Spanish letters
      const re = esWordRe(escRe(bareEs(it.es)), "i");
      return it.ex && re.test(it.ex) ? it.ex.replace(re, "$1___") : null;
    }
    const re = new RegExp("\\b" + it.en.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i");
    return re.test(it.ex) ? it.ex.replace(re, "___") : null;
  }
  /* Ladder: first sight = multiple choice. After that it's all recall:
     flashcard -> say it out loud -> type it -> fill the sentence -> say it / dictation. */
  function vocabMode(q, s) {
    if (q.check || q.noMic) return "typeEsEn";
    // Words she is still learning are always translated by typing, in either direction.
    if (q.retry || !s || s.box <= 4) return (q.dir = q.dir || pick(["typeEsEn", "typeEnEs"]));
    const strong = [];
    if (SR) strong.push("sayEn");
    if (TTS_OK) strong.push("dictate");
    if (clozeOf(q.it)) strong.push("cloze");
    return strong.length ? pick(strong) : "typeEsEn";
  }

  /* Shared mic button logic: one tap = listen for one phrase. */
  function wireMic(onText) {
    let listening = false;
    ACT.mic = () => {
      const mic = $("#mic"), st = $("#mst");
      if (!mic || mic.dataset.off) return;
      if (listening) { stopRec(true); return; }
      listening = true; mic.classList.add("rec"); st.textContent = "Listening… speak now";
      if (TTS_OK) speechSynthesis.cancel();
      startRec(false, null, (txt, err) => {
        listening = false;
        if (!mic.isConnected || mic.dataset.off) return;
        mic.classList.remove("rec");
        if (err === "not-allowed" || err === "service-not-allowed") { st.textContent = "Please allow the microphone, then try again. · Permite el micrófono."; return; }
        if (!txt) { st.textContent = "I didn't hear anything. Tap the mic and try again."; return; }
        onText(txt, st);
      });
    };
  }
  const micUI = (hint, alt) => `<div id="res"></div><button class="big-mic" id="mic" data-act="mic" aria-label="Speak">${icon("speaking", 28)}</button>
      <p class="center small muted" id="mst">${hint}</p>${alt ? `<p class="center">${alt}</p>` : ""}`;
  const offMic = () => { const m = $("#mic"); if (m) { m.dataset.off = "1"; m.hidden = true; } stopRec(); };
  /* true if every word of `answer` appears in what was heard */
  function heardAll(answer, txt) {
    const t = wordsT(answer), hit = alignWords(t, wordsT(txt));
    return t.length > 0 && hit.every(Boolean);
  }

  /* Say it: see Spanish, say the English word out loud (on the Spanish side: see English, say the Spanish word). */
  function vocabSay(q) {
    const it = q.it, E = isEs(), T = E ? bareEs(it.es) : it.en;
    let tries = 0;
    const detail = vocabDetail(it);
    const finish = (ok, note) => { offMic(); resolve(q, ok); fb(ok, ok ? (note || pick(PRAISE)) : "The word is:", detail); say(tw(it)); };
    setAct({ giveup: () => finish(false), nomic: () => { offMic(); q.noMic = true; exVocab(q); } });
    show(shell(`<div class="ex-label">${E ? "Say it in Spanish · Dilo en español" : "Say it in English · Dilo en inglés"}</div>
      <div class="prompt">${esc(nw(it))}</div>
      <p class="small muted">Starts with “${esc(T[0])}”</p>
      ${micUI(E ? "Tap the mic and say the Spanish word" : "Tap the mic and say the English word", `<button class="link small" data-act="giveup">Show me · No me acuerdo</button> · <button class="link small" data-act="nomic">Can't talk now</button>`)}`), "block");
    wireMic((txt, st) => {
      tries++;
      if (heardAll(T, txt)) return finish(true, `Yes! “${esc(T)}”`);
      if (tries >= 2) return finish(false);
      $("#res").innerHTML = `<p class="heard center">I heard: “${esc(txt)}”</p>`;
      st.textContent = "Not quite — try once more.";
    });
  }
  // The answer card under a vocab question: the word, its meaning and the example sentence.
  const vocabDetail = (it) => isEs()
    ? `<b>${esc(it.es)}</b> = ${esc(it.en)}${it.ex ? `<br><span class="muted">“${esc(it.ex)}”</span>` : ""} ${sayBtn(it.es)}${it.exEn ? `<br><span class="small muted">${esc(it.exEn)}</span>` : ""}`
    : `<b>${esc(it.en)}</b> = ${esc(it.es)}<br><span class="muted">“${esc(it.ex)}”</span> ${sayBtn(it.en)}`;
  /* The shared end of a typed vocab question: feedback, the quick-learner re-check and "my answer should count".
     v.typed / v.es = what was typed and whether it was Spanish. */
  function vocabEnd(q) {
    const it = q.it, isNew = !S.items[it.id] && !q.retry, detail = vocabDetail(it), v = { typed: "", es: false, isNew };
    let snap = null;
    v.finish = (ok, note) => {
      if (!ok) snap = { item: S.items[it.id] ? JSON.parse(JSON.stringify(S.items[it.id])) : null, done: R.done, missed: R.missed.length, queue: R.queue.length };
      resolve(q, ok);
      // Quick learner: got a brand-new word right straight away -> check it again in a minute; pass and it skips a box.
      if (isNew && ok) R.queue.splice(Math.min(3, R.queue.length), 0, { it, isNew: false, check: true });
      fb(ok, ok ? (note || (q.check ? "Quick learner! This word jumps ahead." : pick(PRAISE))) : "Not quite — it's:", detail + (!ok && v.typed ? protestBtn : ""));
      if (ok) say(tw(it));
    };
    // Protest: re-check by rules. If she's right, undo the miss and count it as correct.
    v.protest = () => {
      const r = protestWord(it, v.typed, v.es), w = $("#protestWrap");
      logProtest({ kind: "word", item: it.id, to_es: v.es, prompt: v.es ? it.en : it.es, expected: v.es ? it.es : it.en, answer: v.typed, auto_ok: r.ok });
      if (!r.ok) { if (w) w.innerHTML = `<span class="muted">${esc(r.why)}</span>`; return; }
      if (snap) {
        if (snap.item) S.items[it.id] = snap.item; else delete S.items[it.id];
        R.done = snap.done; R.missed.length = snap.missed;
        if (R.queue.length > snap.queue) R.queue.splice(Math.min(3, snap.queue), 1);
      }
      remember(it, v.typed, v.es);
      resolve(q, true);
      const f = $("#fb .fb"); if (f) { f.classList.remove("no"); f.classList.add("ok"); const tt = f.querySelector(".t"); if (tt) tt.textContent = "You were right! · ¡Tenías razón!"; }
      if (w) w.innerHTML = `<span>${esc(r.why)}</span>`;
      beep(true);
    };
    v.idk = () => { v.typed = ""; const i = $("#ans"); if (i) { i.readOnly = true; i.blur(); } const c = $("#check"); if (c) c.hidden = true; v.finish(false); };
    const s = S.items[it.id], learning = isNew || q.retry || (s ? s.box : 0) <= 4;
    v.guessUI = learning ? `<p class="center"><button class="link small" data-act="idk">I don't know yet · No sé</button></p>` : "";
    v.guessNote = isNew ? `<p class="small">New word: take a guess! If you don't know, tap “I don't know”. · Palabra nueva: ¡adivina!</p>` : "";
    setAct({ idk: v.idk, protest: v.protest });
    return v;
  }
  function exVocab(q) {
    if (isEs()) return exVocabEs(q);
    const it = q.it, s = S.items[it.id];
    const mode = vocabMode(q, s);
    if (mode === "sayEn") return vocabSay(q);
    const v = vocabEnd(q), finish = v.finish, { guessNote, guessUI } = v;
    const label = q.check ? "Quick check: type it from memory" : { mcEnEs: "What does it mean?", mcEsEn: "How do you say it in English?", typeEsEn: "Type it in English", typeEnEs: "Type it in Spanish · Escríbelo en español", cloze: "Fill in the blank", dictate: "Listen and type what you hear" }[mode];
    if (mode === "mcEnEs") {
      const { o, idx } = optionSet(it.es, others(it, "es", 3));
      show(shell(`<div class="ex-label">${label}</div><div class="row spread"><div class="prompt">${esc(it.en)}</div>${sayBtn(it.en)}</div>${mcUI(o)}`), "block");
      wireMC(idx, (ok) => finish(ok));
    } else if (mode === "mcEsEn") {
      const { o, idx } = optionSet(it.en, others(it, "en", 3));
      show(shell(`<div class="ex-label">${label}</div><div class="prompt">${esc(it.es)}</div>${mcUI(o)}`), "block");
      wireMC(idx, (ok) => finish(ok));
    } else if (mode === "typeEsEn" || mode === "cloze") {
      const cl = mode === "cloze" ? clozeOf(it) : null;
      const hint = `Starts with “${esc(it.en[0])}” · ${it.en.replace(/ /g, "").length} letters`;
      show(shell(`<div class="ex-label">${label}</div>
        ${cl ? `<div class="prompt sentence">${esc(cl).replace("___", '<span class="blank">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>')}</div><p class="es">${esc(it.es)}</p>` : `<div class="prompt">${esc(it.es)}</div>`}
        <p class="small muted">${hint}</p>${guessNote}${typedUI()}${guessUI}`), "block");
      wireType((x) => { v.typed = x; return checkTyped(x, [it.en].concat(extraAns(it, "en")), !/^to /.test(it.en)); }, (ok, r) => finish(ok, r === "close" ? `Almost! Check the spelling: ${esc(it.en)}` : null));
    } else if (mode === "typeEnEs") {
      const deacc = (x) => String(x).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      const answers = it.es.split("/").map((x) => x.replace(/\([^)]*\)/g, "").trim()).filter(Boolean).map(deacc);
      const first = deacc(answers[0] || it.es);
      show(shell(`<div class="ex-label">${label}</div><div class="row spread"><div class="prompt">${esc(it.en)}</div>${sayBtn(it.en)}</div>
        <p class="small muted">Starts with “${esc(first[0])}” · accents don't matter</p>${guessNote}${typedUI("Escribe en español…")}${guessUI}`), "block");
      wireType((x) => { v.typed = x; v.es = true; return checkTyped(deacc(x), answers.concat(extraAns(it, "es")), false); }, (ok, r) => finish(ok, r === "close" ? "Almost! Check the spelling." : null));
    } else { // dictate
      show(shell(`<div class="ex-label">${label}</div><div class="center" style="margin:10px 0">${sayBtn(it.en)} ${sayBtn(it.en, true)}</div>${typedUI("What did you hear?")}`), "block");
      wireType((x) => checkTyped(x, [it.en], !/^to /.test(it.en)), (ok, r) => finish(ok, r === "close" ? `Almost! Check the spelling: ${esc(it.en)}` : null));
      setTimeout(() => say(it.en), 200);
    }
  }
  /* The Spanish side's vocab: the same ladder, reversed. "typeEsEn" = write the Spanish word, "typeEnEs" = say what a Spanish word means.
     Spanish answers forgive accents, ñ and a missing article, and point out the accent. */
  function exVocabEs(q) {
    const it = q.it, s = S.items[it.id], mode = vocabMode(q, s);
    if (mode === "sayEn") return vocabSay(q);
    const v = vocabEnd(q), T = it.es, bare = bareEs(T), ans = esWordAnswers(it).concat(extraAns(it, "es"));
    const note = (x, r) => (r === "accent" ? accentMsg(x, ans) : r === "close" ? `Almost! Check the spelling: <b>${esc(T)}</b>` : null);
    const toEs = (x) => { v.typed = x; v.es = true; return checkEs(x, ans); };
    const label = q.check ? "Quick check: type it from memory" : { typeEsEn: "Type it in Spanish · Escríbelo en español", typeEnEs: "What does it mean in English?", cloze: "Fill in the blank · Completa", dictate: "Listen and type what you hear · Escucha y escribe" }[mode];
    if (mode === "typeEsEn" || mode === "cloze") {
      const cl = mode === "cloze" ? clozeOf(it) : null;
      const hint = `Starts with “${esc(bare[0])}” · ${bare.replace(/ /g, "").length} letters${bare !== T ? " · the article is optional" : ""} · accents count, but gently`;
      show(shell(`<div class="ex-label">${label}</div>
        ${cl ? `<div class="prompt sentence">${esc(cl).replace("___", '<span class="blank">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>')}</div><p class="es">${esc(it.en)}</p>` : `<div class="prompt">${esc(it.en)}</div>`}
        <p class="small muted">${hint}</p>${v.guessNote}${typedUI("Escribe en español…")}${v.guessUI}`), "block");
      wireType(toEs, (ok, r) => v.finish(ok, note(v.typed, r)));
    } else if (mode === "typeEnEs") {
      show(shell(`<div class="ex-label">${label}</div><div class="row spread"><div class="prompt">${esc(T)}</div>${sayBtn(T)}</div>
        <p class="small muted">Starts with “${esc(enAnswers(it.en).concat(it.en)[0][0])}”</p>${v.guessNote}${typedUI("Type it in English…")}${v.guessUI}`), "block");
      wireType((x) => { v.typed = x; v.es = false; return checkTyped(x, enAnswers(it.en).concat(extraAns(it, "en")), true); }, (ok, r) => v.finish(ok, r === "close" ? `Almost! Check the spelling: ${esc(it.en)}` : null));
      setTimeout(() => say(T), 200);
    } else { // dictate
      show(shell(`<div class="ex-label">${label}</div><div class="center" style="margin:10px 0">${sayBtn(T)} ${sayBtn(T, true)}</div>${typedUI("¿Qué escuchaste?")}`), "block");
      wireType((x) => checkEs(x, ans), (ok, r) => v.finish(ok, note(document.getElementById("ans").value, r)));
      setTimeout(() => say(T), 200);
    }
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

  /* ---------- READING ---------- */
  function passageHtml(it) {
    let html = esc(it.text);
    const map = {};
    Object.keys(it.gloss).forEach((k) => (map[k.toLowerCase()] = it.gloss[k]));
    const keys = Object.keys(map).sort((a, b) => b.length - a.length).map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    if (keys.length && isEs()) { // \b doesn't see accented letters as part of a word, so Spanish gets its own edges
      const re = esWordRe(keys.join("|"), "gi");
      html = html.replace(re, (m, pre, w) => `${pre}<span class="gl" data-act="gloss" data-w="${esc(w)}" data-es="${esc(map[w.toLowerCase()] || "")}">${w}</span>`);
    } else if (keys.length) {
      const re = new RegExp("\\b(" + keys.join("|") + ")\\b", "gi");
      html = html.replace(re, (m) => `<span class="gl" data-act="gloss" data-w="${esc(m)}" data-es="${esc(map[m.toLowerCase()])}">${m}</span>`);
    }
    return html;
  }
  function exReading(q) {
    const it = q.it, s = S.items[it.id], box = s ? s.box : 0;
    setAct({
      toq: () => questions(),
      peek: () => { $("#pk").innerHTML = `<div class="card passage" style="margin-bottom:12px">${passageHtml(it)}</div>`; }
    });
    show(shell(`<div class="ex-label">${q.isNew ? "New story" : "Read it again"} · ${esc(C.levels[it.lvl].split(" · ")[0])}</div>
      <h2>${esc(it.title)}</h2>
      <div class="card passage">${passageHtml(it)}</div>
      <div class="row" style="margin:10px 0">${sayBtn(it.text)}${sayBtn(it.text, true)}<span class="small muted">${isEs() ? "Tap the dotted words for English" : "Tap the dotted words for Spanish · Toca las palabras con puntos"}</span></div>
      <button class="btn" data-act="toq">I read it → Questions</button>`), "block");
    function questions() {
      const qs = shuffle(it.qs.map((x, i) => i));
      let n = 0, score = 0;
      const hide = box >= 2;
      const renderQ = () => {
        const [qq, good, bad] = it.qs[qs[n]];
        const { o, idx } = optionSet(good, bad);
        show(shell(`<div class="ex-label">Question ${n + 1} of ${it.qs.length}</div>
          ${hide ? `<div id="pk"><button class="link" data-act="peek">Peek at the story</button></div>` : `<details style="margin-bottom:10px"><summary class="link">Show story</summary><div class="card passage" style="margin-top:8px">${passageHtml(it)}</div></details>`}
          <div class="prompt sentence">${esc(qq)}</div>${mcUI(o)}`), "block");
        setAct({
          peek: () => { $("#pk").innerHTML = `<div class="card passage" style="margin-bottom:12px">${passageHtml(it)}</div>`; },
          cont: () => { if (Date.now() - fbAt < 250) return; n++; if (n < it.qs.length) renderQ(); else end(); }
        });
        wireMC(idx, (ok) => { if (ok) score++; fb(ok, ok ? pick(PRAISE) : "Not quite", ok ? "" : `Answer: <b>${esc(good)}</b>`, n + 1 < it.qs.length ? "Next question" : "Finish"); });
      };
      const end = () => {
        const ok = score >= 2;
        record("reading", it, ok, !!q.practice);
        R.done = 3; R.correct = score; R.total = it.qs.length; if (!ok) R.missed.push(it);
        finishBlock();
      };
      renderQ();
    }
  }

  /* ---------- SPEAKING ---------- */
  function exSpeaking(q) {
    const it = q.it, s = S.items[it.id], box = s ? s.box : 0;
    if (it.kind === "talk") return exTalk(q, box);
    const thresh = box >= 3 ? 0.85 : 0.7;
    const target = wordsT(it.text), tipsOn = isEs() || S.settings.es; // Spanish side: the tips are in English, always shown
    let attempts = 0, listening = false, finished = false;
    const tipH = it.tip && tipsOn ? `<div class="tipbox"><b>Pronunciation tip</b><span class="es" style="font-style:normal">${esc(it.tip)}</span></div>` : "";
    // Stages: 0-1 listen & repeat · 2-3 read it yourself first (audio after your try) · 4+ repeat from memory (text hidden)
    const stage = q.retry || !SR ? 0 : box <= 1 ? 0 : box <= 3 ? 1 : 2;
    const label = ["Listen, then repeat · Escucha y repite", "Read it out loud yourself · Léela tú primero", "Listen — no text! · ¡Sin texto!"][stage];
    const autoplay = stage !== 1;
    const header = `<div class="ex-label">${q.isNew ? "New phrase" : "Say it again"} · ${label}</div>
      <div class="prompt sentence" id="tgt">${stage === 2 ? `<span class="muted">Listen carefully, then say it…</span> <button class="link small" data-act="showtxt">show text</button>` : esc(it.text)}</div>
      <div class="speak-row" id="sprow" ${stage === 1 ? "hidden" : ""}>${sayBtn(it.text)}${sayBtn(it.text, true)}</div>${stage === 1 ? "" : tipH}`;
    const finish = (ok, note) => {
      finished = true; resolve(q, ok);
      fb(ok, ok ? pick(PRAISE) : "Keep practicing this one", note || "", "Continue");
    };
    setAct({});
    if (!SR) {
      show(shell(`${header}<p class="muted small">Your browser can't listen to you (try Chrome or Safari). Say it out loud, then tell me how it went.</p>
        <div class="row"><button class="btn" data-act="self" data-ok="1">I said it</button><button class="btn alt" data-act="self" data-ok="0">Need more practice</button></div>`), "block");
      ACT.self = (b) => finish(b.dataset.ok === "1");
      setTimeout(() => say(it.text), 250);
      return;
    }
    show(shell(`${header}<div id="res"></div>
      <button class="big-mic" id="mic" data-act="mic" aria-label="Speak">${icon("speaking", 28)}</button>
      <p class="center small muted" id="mst">Tap the mic and say the sentence</p>
      <p class="center"><button class="link small" data-act="self" data-ok="1">Mic not working? Rate yourself</button></p>`), "block");
    if (autoplay) setTimeout(() => say(it.text), 250);
    ACT.showtxt = () => { $("#tgt").textContent = it.text; };
    ACT.self = () => { stopRec(); if (!finished) finish(true); };
    ACT.mic = () => {
      if (finished) return;
      const mic = $("#mic"), st = $("#mst");
      if (listening) { stopRec(true); return; }
      listening = true; mic.classList.add("rec"); st.textContent = "Listening… speak now";
      if (TTS_OK) speechSynthesis.cancel();
      startRec(false, null, (txt, err) => {
        listening = false;
        if (finished || !mic.isConnected) return;
        mic.classList.remove("rec");
        if (err === "not-allowed" || err === "service-not-allowed") { st.textContent = "Please allow the microphone, then try again. · Permite el micrófono."; return; }
        if (!txt) { st.textContent = "I didn't hear anything. Tap the mic and try again."; return; }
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
    };
  }
  function exTalk(q, box) {
    const it = q.it;
    let finished = false, listening = false, latest = "";
    const finish = (ok, note) => { finished = true; resolve(q, ok); fb(ok, ok ? "Great talking!" : "Good try — say a bit more next time", note || ""); };
    const header = `<div class="ex-label">Free speaking · Habla libre</div><div class="prompt sentence">${esc(it.text)}</div>
      ${it.tip && (isEs() || S.settings.es) ? `<div class="tipbox"><b>Idea</b><span class="es" style="font-style:normal">${esc(it.tip)}</span></div>` : ""}
      <p class="muted small">Goal: about ${it.min} words. Don't worry about mistakes!</p>`;
    setAct({});
    if (!SR) {
      show(shell(`${header}<p class="muted small">Say your answer out loud, then tell me:</p>
        <div class="row"><button class="btn" data-act="self" data-ok="1">I did it</button><button class="btn alt" data-act="self" data-ok="0">Not yet</button></div>`), "block");
      ACT.self = (b) => finish(b.dataset.ok === "1");
      return;
    }
    show(shell(`${header}<div id="res" class="card" hidden></div>
      <button class="big-mic" id="mic" data-act="mic" aria-label="Speak">${icon("speaking", 28)}</button>
      <p class="center small muted" id="mst">Tap the mic, talk, then tap again to stop</p>
      <p class="center"><button class="link small" data-act="self" data-ok="1">Mic not working? Rate yourself</button></p>`), "block");
    ACT.self = () => { stopRec(); if (!finished) finish(true); };
    ACT.mic = () => {
      if (finished) return;
      const mic = $("#mic"), st = $("#mst");
      if (listening) { stopRec(true); return; }
      listening = true; mic.classList.add("rec"); st.textContent = "Listening… tap to stop";
      startRec(true, (t) => { latest = t; const r = $("#res"); r.hidden = false; r.textContent = t; }, (txt, err) => {
        listening = false;
        if (finished || !mic.isConnected) return;
        mic.classList.remove("rec");
        if (err === "not-allowed" || err === "service-not-allowed") { st.textContent = "Please allow the microphone, then try again."; return; }
        txt = txt || latest;
        if (!txt) { st.textContent = "I didn't hear anything. Tap the mic and try again."; return; }
        const n = wordsT(txt).length;
        finish(n >= it.min, `You said <b>${n}</b> words (goal ${it.min}).<br><span class="muted">“${esc(txt)}”</span>`);
      });
    };
  }

  /* ---------- block summary ---------- */
  function finishBlock() {
    const r = R, skill = r.skill, m = META[skill];
    const acc = r.total ? r.correct / r.total : 1;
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
    if (trend && skill !== "reading") {
      const t = {
        up: ["tree", `Level up! Next time: <b>${sk.load} new ${m.noun}</b>.`],
        down: ["sprout", `Let's go a bit easier: <b>${sk.load} new ${m.noun}</b> next time, with more review.`],
        same: ["plant", `Steady: <b>${sk.load} new ${m.noun}</b> per session. Score 85%+ twice in a row and it goes up.`]
      }[trend];
      trendHtml = `<div class="trend" style="margin-top:14px">${art(t[0])}<span>${t[1]}</span></div>`;
    } else if (skill === "reading" && !r.practice) {
      trendHtml = `<div class="trend" style="margin-top:14px"><span>This story will come back in a few days to keep it fresh.</span></div>`;
    }
    const missed = r.missed.length ? `<div class="card" style="margin-top:14px"><h3>To remember · Para recordar</h3><ul class="list">${r.missed.map((it) =>
      `<li>${skill === "vocab" ? `<b>${esc(tw(it))}</b> — ${esc(nw(it))}` : skill === "grammar" ? esc(it.full) : skill === "reading" ? `Re-read “${esc(it.title)}”` : esc(it.text)}</li>`).join("")}</ul></div>` : "";
    const nextK = r.chain[0];
    const undone = SKILLS.filter((k) => !(P().days[today()] && P().days[today()][k]));
    const freshLeft = C[skill].slice(sk.ptr).some((it) => !S.items[it.id]);
    setAct({
      next: () => startBlock(nextK, r.chain.slice(1)),
      todo: () => startBlock(undone[0], undone.slice(1)),
      home: () => { R = null; home(); },
      extra: () => startBlock(skill, [], "extra"),
      more: () => startBlock(skill, [], "practice")
    });
    const modeLbl = r.mode === "extra" ? "Extra round · " : r.mode === "practice" ? "Review round · " : "";
    const keepGoing = `<button class="btn alt" data-act="extra">Keep going: another round of ${m.name.toLowerCase()} · Otra ronda</button>`;
    show(`<div class="fin center">${finArt(face)}
      <div class="score pop">${r.correct}/${r.total}</div><p class="muted">${modeLbl}${msg}</p></div>
      ${reward}${trendHtml}${missed}
      ${allDone && r.mode === "normal" ? `<div class="card center pop" style="margin-top:14px">${art("pinata", "big")}<h2>Today's goal complete!</h2><p>${streak()} day${streak() === 1 ? "" : "s"} in a row. ¡Muy bien!</p></div>` : ""}
      <div class="stack" style="margin-top:16px">
        ${nextK ? `<button class="btn" data-act="next">Next: ${META[nextK].icon} ${META[nextK].name} →</button>`
          : undone.length ? `<button class="btn" data-act="todo">Next: ${META[undone[0]].icon} ${META[undone[0]].name} →</button>` : ""}
        ${keepGoing}
        <button class="btn ghost" data-act="home">${nextK || undone.length ? "That's enough for now" : "Back home"}</button>
      </div>`, "summary");
    R = null;
  }

  /* ---------- WORD SORT: translate it right -> already-known box, otherwise it gets taught ---------- */
  const SORT_N = 12;
  const unsorted = () => (P().sorted = P().sorted || {}, C.vocab.filter((it) => !S.items[it.id] && !P().sorted[it.id]));
  function markKnown(it) {
    // Spread the first review over 10-35 days so 100s of known words don't all come back on one day.
    S.items[it.id] = { box: 4, due: addDays(today(), 10 + Math.floor(Math.random() * 26)), seen: 1, right: 1, wrong: 0, last: today(), kn: 1 };
  }
  function markNotYet(it) {
    P().sorted[it.id] = 1;
    const sk = P().skills.vocab; sk.ptr = Math.min(sk.ptr, it.i); // make sure it gets taught
  }
  function sortWords() {
    stopRec();
    const batch = unsorted().slice(0, SORT_N);
    if (!batch.length) { home(); return; }
    let i = 0, known = 0, no = 0;
    const card = () => {
      const it = batch[i];
      const toEs = Math.random() < 0.5; // English shown -> type Spanish, or the other way round
      const E = isEs(), shownT = E ? !toEs : toEs; // shownT: the word on screen is in the language being learned (it gets read aloud)
      const deacc = (x) => String(x).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      const answers = (toEs ? (E ? esWordAnswers(it) : it.es.split("/").map((x) => x.replace(/\([^)]*\)/g, "").trim()).filter(Boolean).map(deacc)) : E ? enAnswers(it.en) : [it.en]).concat(extraAns(it, toEs ? "es" : "en"));
      const place = (isKnown) => { if (isKnown) { markKnown(it); known++; } else { markNotYet(it); no++; } save(); i++; next(); };
      const reveal = () => {
        stopRec();
        const i2 = $("#ans"); if (i2) { i2.readOnly = true; i2.blur(); }
        $("#check").hidden = true; $("#idkrow").hidden = true;
        $("#res").innerHTML = `<div class="card center" style="margin-top:12px"><p><b>${esc(tw(it))}</b> = ${esc(nw(it))}</p>
          <p class="small muted">We'll practice this one. · Vamos a practicarla.</p>
          <button class="btn" id="cont" data-act="cont">Next · Siguiente</button>
          ${i2 && i2.value.trim() ? protestBtn : ""}
          </div>`;
        if (!shownT) say(tw(it));
      };
      setAct({
        cont: () => place(false),
        protest: () => {
          const v = $("#ans").value, r = protestWord(it, v, toEs), w = $("#protestWrap");
          logProtest({ kind: "word", item: it.id, to_es: toEs, prompt: toEs ? it.en : it.es, expected: toEs ? it.es : it.en, answer: v, auto_ok: r.ok });
          if (!r.ok) { if (w) w.innerHTML = `<span class="muted">${esc(r.why)}</span>`; return; }
          remember(it, v, toEs); beep(true); toast(esc(r.why)); place(true);
        },
        idk: () => { $("#ans").value = ""; reveal(); },
        quit: () => { stopRec(); home(); }
      });
      show(`<div style="--c:var(--vocab)"><div class="topbar"><button class="x" data-act="quit" aria-label="Close">✕</button>
        <div class="bar"><i style="width:${Math.round((i / batch.length) * 100)}%"></i></div><span class="chip">Sort</span></div>
        <div class="ex-label">${toEs ? "Translate to Spanish · Tradúcela al español" : "Translate to English · Tradúcela al inglés"}</div>
        <div class="row spread"><div class="prompt">${esc(toEs ? it.en : it.es)}</div>${shownT ? sayBtn(tw(it)) : ""}</div>
        ${typedUI(toEs ? "Escribe en español…" : "Type in English…")}
        <p class="center" id="idkrow"><button class="link small" data-act="idk">I don't know yet · No sé</button></p>
        <div id="res"></div></div>`, "block");
      wireType((v) => (E && toEs ? checkEs(v, answers) : checkTyped(toEs ? deacc(v) : v, answers, !toEs && (E || !/^to /.test(it.en)))), (ok, r) => {
        if (ok) { beep(true); toast(r === "accent" ? accentMsg($("#ans").value, answers) : `${esc(tw(it))} = ${esc(nw(it))}`); place(true); } else reveal();
      });
      if (shownT) say(tw(it));
    };
    const next = () => {
      if (i < batch.length) return card();
      const left = unsorted().length;
      setAct({ more: sortWords, home: () => home() });
      show(`<div class="fin center">${finArt("good")}
        <div class="score pop">${known} known · ${no} to learn</div>
        <p class="muted">Known words go to your “already know” box and come back later for a quick check. The others will be taught a few at a time.</p>
        <p class="es">Las que ya sabes van a tu caja de “ya sé” y vuelven después para una revisión rápida. Las demás se enseñan poco a poco.</p></div>
        <div class="stack" style="margin-top:16px">${left ? `<button class="btn" data-act="more">Sort ${Math.min(SORT_N, left)} more · ${left} left</button>` : `<div class="card center"><b>All ${C.vocab.length} words sorted!</b></div>`}
        <button class="btn ghost" data-act="home">${left ? "That's enough for now" : "Back home"}</button></div>`, "summary");
    };
    card();
  }

  /* ---------- TRANSLATE A PARAGRAPH: Spanish -> English, sentence by sentence (the Spanish side: mostly English -> Spanish) ---------- */
  const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  /* One set of paragraphs per side, made the first time the side opens. Every sentence is [spanish, english] on both sides
     (ES_PARAS is written [english, spanish] and turned round here). keys = the vocab words a sentence uses, found by
     their English word on the English side and by their Spanish word (without its article) on the Spanish side.
     An ES_PARAS Spanish sentence can list equally good versions, "A | B | C": x.alts keeps them all, x[0] is the first (the model). */
  const PARA_PACK = {};
  function paraPack(side) {
    if (PARA_PACK[side]) return PARA_PACK[side];
    const es = side === "es", c = es ? window.ES_CONTENT : window.CONTENT;
    // Reject absent words with a literal search. Only compile boundary patterns
    // for candidates, keeping vocabulary order and the original inflection rules.
    const words = c.vocab.map(v => (es ? bareEs(v.es.split("/")[0]) : v.en).toLowerCase());
    function vocabIn(text) {
      const lower = text.toLowerCase();
      return c.vocab.filter((v, i) => {
        const w = words[i];
        if ((es && w.length < 2) || !lower.includes(w)) return false;
        return es ? esWordRe(escRe(w), "i").test(text) : new RegExp("\\b" + escRe(w) + "(s|es|ed|d|ing)?\\b", "i").test(text);
      });
    }
    const list = es ? (window.ES_PARAS || []).filter((p) => p && Array.isArray(p.s)).map((p) => Object.assign({}, p, { s: p.s.map((x) => {
      const alts = String(x[1] || "").split(" | ").map((a) => a.trim()).filter(Boolean), y = [alts[0] || "", x[0]];
      y.alts = alts; return y;
    }) })) : window.PARAS || [];
    list.forEach((p, i) => {
      p.id = (es ? "ep" : "p") + i;
      p.s.forEach((x) => (x.keys = vocabIn(x[es ? 0 : 1])));
      p.words = Array.from(new Set([].concat(...p.s.map((x) => x.keys.map((v) => v.id)))));
    });
    const byId = {}; c.vocab.forEach((v) => (byId[v.id] = v));
    return (PARA_PACK[side] = { list, byId });
  }
  let PARAS = [], vById = {}; // the open side's, set by useSide()
  const paraCover = (p) => (p.words.length ? p.words.filter((id) => S.items[id]).length / p.words.length : 1);
  function nextPara() {
    const t = today(), st = (P().para = P().para || {});
    const due = PARAS.filter((p) => st[p.id] && st[p.id].due <= t).sort((a, b) => (st[a.id].due < st[b.id].due ? -1 : 1));
    if (due[0]) return { p: due[0], isNew: false };
    let maxL = P().level || 1;
    for (let L = 1; L < 3; L++) if (PARAS.filter((p) => p.lvl <= L).every((p) => st[p.id])) maxL = Math.max(maxL, L + 1);
    const fresh = PARAS.filter((p) => !st[p.id] && p.lvl <= maxL).sort((a, b) => paraCover(b) - paraCover(a) || a.lvl - b.lvl);
    if (fresh[0]) return { p: fresh[0], isNew: true };
    const any = PARAS.slice().sort((a, b) => (st[a.id] ? st[a.id].due : "") < (st[b.id] ? st[b.id].due : "") ? -1 : 1);
    return any[0] ? { p: any[0], isNew: false, practice: true } : null;
  }
  function paraStart() {
    stopRec();
    const nx = nextPara();
    if (!nx) { home(); return; }
    const p = nx.p;
    const chips = p.words.map((id) => vById[id]).map((v) => {
      const have = !!S.items[v.id];
      return `<span class="chip" style="margin:2px;${have ? "" : "background:var(--accent);color:#000"}" title="${esc(nw(v))}">${have ? "✓ " : "new · "}${esc(tw(v))}${have ? "" : " = " + esc(nw(v))}</span>`;
    }).join("");
    setAct({ go: () => paraSentence(p, nx, 0, []), quit: () => home() });
    show(`<div style="--c:var(--vocab)"><div class="topbar"><button class="x" data-act="quit" aria-label="Close">✕</button>
      <div class="bar"><i style="width:0%"></i></div><span class="chip">Translate</span></div>
      <div class="ex-label">${nx.isNew ? "New paragraph" : "Review paragraph"} · Párrafo</div>
      <div class="card"><h2 style="margin-bottom:2px">${esc(p.title)}</h2>
        <p class="small muted" style="margin:0 0 10px">Grammar: <b>${esc(p.g)}</b>${p.ges ? `<br><span class="es">${esc(p.ges)}</span>` : ""}</p>
        <p class="small" style="margin-bottom:4px"><b>Words in this paragraph · Palabras</b></p><div>${chips}</div></div>
      ${isEs() ? `<div class="tipbox"><b>How it works</b>Most sentences are in English: write them in Spanish. A few are in Spanish: write them in English. Missing accents won't cost you points.</div>`
        : `<div class="tipbox"><b>How it works</b>Some sentences are in Spanish (type them in English), some are in English (type them in Spanish). Accents don't matter.<br><span class="es">Unas oraciones están en español (escríbelas en inglés) y otras en inglés (escríbelas en español). Los acentos no importan.</span></div>`}
      <button class="btn" data-act="go">Start · Empezar →</button></div>`, "block");
  }
  function paraSentence(p, nx, i, scores) {
    const [es, en] = p.s[i], keys = p.s[i].keys;
    // Both directions: mostly Spanish -> English, but every paragraph mixes in English -> Spanish.
    // The Spanish side: two sentences in three go into Spanish.
    const E = isEs();
    if (!p.dirs || p.dirs.length !== p.s.length || i === 0) {
      const flip = Math.random() < 0.5, off = Math.floor(Math.random() * 3);
      p.dirs = p.s.map((_, k) => (E ? (k + off) % 3 !== 2 : (k % 2 === 1) !== flip));
    }
    const toEs = p.dirs[i];
    const tgt = E ? es : en, shownT = E ? !toEs : toEs; // tgt: the sentence in the language being learned, which gets read aloud
    const split = toEs ? wordsEs : wordsOf;
    const model = toEs ? es : en, shown = toEs ? en : es;
    const alts = toEs && p.s[i].alts ? p.s[i].alts : [model]; // the Spanish side's other good versions
    let target = split(model), best = model; // best: the version closest to what was typed
    let score = 0, hits = [], mine = false;
    const pct = Math.round((i / p.s.length) * 100);
    setAct({
      quit: () => { if (confirm("Leave this paragraph? Your progress on it is not saved.")) home(); },
      hint: () => { $("#hint").innerHTML = keys.length ? `Use: ${keys.map((v) => `<span class="chip">${esc(toEs ? v.es.split("/")[0].trim() : v.en)}</span>`).join(" ")}` : toEs ? (E ? "Start with the verb: the ending already says who (como, comes, come…)" : "Empieza con el verbo o la persona: yo / él / ella…") : "Start with the person: I / he / she / we…"; $("#hintbtn").hidden = true; },
      cont: () => { if (Date.now() - fbAt <= 250) return; scores.push(mine ? 1 : score); i + 1 < p.s.length ? paraSentence(p, nx, i + 1, scores) : paraDone(p, nx, scores); },
      protest: () => {
        const r = protestSentence(best, $("#ans").value, toEs), w = $("#protestWrap");
        logProtest({ kind: "sentence", item: p.id + "-" + i, to_es: toEs, prompt: shown, expected: model, answer: $("#ans").value, auto_ok: r.ok });
        if (!r.ok) { if (w) w.innerHTML = `<span class="muted">${r.why}</span>`; return; }
        mine = true; beep(true);
        (S.protests = S.protests || []).push({ id: p.id + "-" + i, a: $("#ans").value, d: today(), ok: 1 }); save();
        const f = $("#fb .fb"); if (f) { f.classList.remove("no"); f.classList.add("ok"); const tt = f.querySelector(".t"); if (tt) tt.textContent = "You were right! · ¡Tenías razón!"; }
        if (w) w.innerHTML = `<span>${esc(r.why)}</span>`;
      }
    });
    show(`<div style="--c:var(--vocab)"><div class="topbar"><button class="x" data-act="quit" aria-label="Close">✕</button>
      <div class="bar"><i style="width:${pct}%"></i></div><span class="chip">${i + 1}/${p.s.length}</span></div>
      <div class="ex-label">${esc(p.title)} · ${toEs ? "Translate into Spanish · Traduce al español" : "Translate into English · Traduce al inglés"}</div>
      <div class="row spread"><div class="prompt sentence">${esc(shown)}</div>${shownT ? sayBtn(tgt) : ""}</div>
      <div id="hint" class="small" style="margin:6px 0"></div>
      <p><button class="link small" id="hintbtn" data-act="hint">Need a hint? · Una pista</button></p>
      ${typedUI(toEs ? "Escríbelo en español…" : "Type it in English…")}<div id="fb"></div></div>`, "block");
    if (shownT) say(tgt);
    wireType((v) => {
      const heard = split(v);
      if (!heard.length) return "empty";
      if ((FIX.sentences[p.id + "-" + i] || []).some((x) => split(x).join(" ") === heard.join(" "))) { hits = target.map(() => true); score = 1; return "ok"; }
      score = -1; // score against every version, keep the best
      alts.forEach((a) => { const t = split(a), h = alignWords(t, heard), sc = h.filter(Boolean).length / t.length; if (sc > score) { score = sc; hits = h; target = t; best = a; } });
      return score >= 0.85 ? "ok" : score >= 0.6 ? "close" : "no";
    }, (ok, r) => {
      const missing = target.filter((w, k) => !hits[k]);
      const accents = E && toEs && r === "ok" && plainEs($("#ans").value) !== plainEs(best) && wordsEs($("#ans").value).join(" ") === wordsEs(best).join(" ");
      const detail = `<b>${esc(model)}</b> ${shownT ? "" : sayBtn(tgt)}` + (best !== model ? `<br><span class="small">${r === "ok" ? "Yours matches another good version:" : "Closest version:"} <b>${esc(best)}</b></span>` : "") +
        (accents ? `<br><span class="small">Watch the accents.</span>` : "") +
        (missing.length ? `<br><span class="small">Missing: ${missing.map((w) => `<b>${esc(w)}</b>`).join(", ")}</span>` : "") +
        (r !== "ok" ? protestBtn : "");
      fb(ok, r === "ok" ? "Great translation!" : r === "close" ? "Almost there:" : "Here's a model answer:", detail);
      if (r === "ok" && !shownT) say(tgt);
    });
  }
  function paraDone(p, nx, scores) {
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
    const st = P().para[p.id] || (P().para[p.id] = { box: 0, due: today(), seen: 0 });
    st.seen++; st.last = today(); st.best = Math.max(st.best || 0, avg);
    if (!nx.practice) {
      if (avg >= 0.8) { st.box = Math.min(INTERVALS.length - 1, st.box + 1); st.due = addDays(today(), INTERVALS[st.box]); }
      else if (avg < 0.55) { st.box = Math.max(0, st.box - 2); st.due = addDays(today(), 1); }
      else st.due = addDays(today(), 1);
    }
    save();
    const full = p.s.map((x) => x[isEs() ? 0 : 1]).join(" "); // the paragraph in the language being learned
    const face = avg >= 0.85 ? "star" : avg >= 0.6 ? "good" : "try";
    const msg = avg >= 0.85 ? "Excellent!" : avg >= 0.6 ? "Good job. This paragraph will come back soon." : "It's okay! This paragraph comes back tomorrow.";
    setAct({ again: paraStart, home: () => home() });
    show(`<div class="fin center">${finArt(face)}
      <div class="score pop">${Math.round(avg * 100)}%</div><p class="muted">${msg}</p></div>
      <div class="card"><b>Read it out loud · Léelo en voz alta</b>
        <p style="margin:8px 0">${esc(full)}</p>
        <div class="row">${sayBtn(full)}${sayBtn(full, true)}</div></div>
      <div class="stack" style="margin-top:16px"><button class="btn" data-act="again">Another paragraph · Otro párrafo</button>
        <button class="btn ghost" data-act="home">Back home</button></div>`, "summary");
  }

  /* Cards on the home screen for the two vocab boosters. */
  function boostCards() {
    const left = unsorted().length, total = C.vocab.length;
    const nx = PARAS.length ? nextPara() : null;
    const sortCard = left ? `<div class="card" style="margin-top:12px"><div class="row spread"><div class="hart">${art("basket")}<b>Sort your ${total} words · Ordena tus palabras</b></div><span class="chip">${total - left}/${total}</span></div>
      <p class="small muted" style="margin:6px 0 10px">Translate each word. The ones you get right go to your “already know” box. The rest get taught step by step.</p>
      <button class="btn alt small" data-act="sort">Sort ${Math.min(SORT_N, left)} words · ~1 min</button></div>` : "";
    const paraCard = nx ? `<div class="card" style="margin-top:12px"><div class="hart">${art("write")}<b>Translate a paragraph · Traduce un párrafo</b></div>
      <p class="small muted" style="margin:6px 0 10px">Next: <b>${esc(nx.p.title)}</b> · ${esc(nx.p.g)}. Uses words you know and are learning.</p>
      <button class="btn alt small" data-act="para">${nx.isNew ? "Start" : "Review"} · ~2 min</button></div>` : "";
    return sortCard + paraCard;
  }

  /* ---------- US PRESIDENTS: a separate little spaced-repetition deck ---------- */
  const PRES = (window.PRESIDENTS || []).map((r, i) => ({ id: "pr" + (i + 1), n: i + 1, name: r[0], yrs: r[1], party: r[2], clue: r[3], alt: (r[4] || "").split("|").filter(Boolean) }));
  const PRES_NEW = 3, PRES_CAP = 8;
  const ordinal = (n) => n + (["th", "st", "nd", "rd"][(n % 100 >= 11 && n % 100 <= 13) ? 0 : n % 10 < 4 ? n % 10 : 0]);
  const presAns = (() => {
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
  })();
  /* Saying a president out loud. Speech arrives as loose text ("um george hw bush"), so names are looked for inside it.
     The longest name wins ("george h w bush" is never read as "w bush"), and a shared last name alone counts as nobody. */
  const presNames = (() => {
    const flat = (t) => normT(t).replace(/ /g, ""), exact = {}, uniq = Array.from(new Set(PRES.map((p) => p.name)));
    const add = (t, nm) => { const k = flat(t); exact[k] = exact[k] && exact[k] !== nm ? "?" : nm; };
    uniq.forEach((nm) => presAns(PRES.find((p) => p.name === nm)).forEach((t) => add(t, nm)));
    add("hw bush", "George H. W. Bush"); add("george w", "George W. Bush");
    uniq.forEach((nm) => { // "Adams", "Johnson", "George Bush"...: could be two people
      const ps = nm.replace(/\./g, "").split(" "), last = ps[ps.length - 1];
      if (uniq.some((x) => x !== nm && x.split(" ").pop() === last)) { const k = flat(last); if (!exact[k]) exact[k] = "?" + last; }
      if (uniq.some((x) => x !== nm && x.split(" ").pop() === last && x.split(" ")[0] === ps[0])) { const k = flat(ps[0] + last); if (!exact[k]) exact[k] = "?" + ps[0] + " " + last; }
    });
    return { flat, exact, keys: Object.keys(exact) };
  })();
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
        if (!on || REC !== r) return;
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
        if (REC === r) REC = null; else if (REC) return;
        if (!on) return;
        if (!h.alive()) { on = false; return; }
        if (document.hidden) return off();
        if (/not-allowed|service-not-allowed|audio-capture|language-not-supported/.test(err)) return off(MIC_NO);
        quick = !got && Date.now() - t0 < 1500 ? quick + 1 : 0; // ended at once without hearing anything
        if (quick >= 5) return off(err === "network" ? "Voice needs internet. Check the connection and tap the mic again." : MIC_NO);
        timer = setTimeout(begin, 200 + quick * 300);
      };
      try { r.start(); REC = r; } catch (e) { off(MIC_NO); }
    };
    return { off, on: () => on, start: () => { if (on) return; on = true; quick = 0; if (TTS_OK) speechSynthesis.cancel(); h.state(true); begin(); } };
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) stopRec(true); }); // never listen in the background
  const PS = () => (S.pres = S.pres || { items: {} });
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
    presRun({ queue, total: new Set(queue.map((q) => q.p.id)).size, done: 0, correct: 0, missed: [] });
  }
  function presShell(r, inner) {
    const pct = Math.round((r.done / r.total) * 100);
    return `<div style="--c:var(--pres)"><div class="topbar"><button class="x" data-act="quit" aria-label="Close">✕</button>
      <div class="bar"><i style="width:${pct}%"></i></div><span class="chip">Presidents</span></div>${inner}<div id="fb"></div></div>`;
  }
  function presRun(r) {
    if (!r.queue.length) return presFinish(r);
    const q = r.queue.shift(), p = q.p;
    const quit = () => { if (confirm("Leave this round? Your answers so far are saved.")) home(); };
    const mode = presMode(p, q), s0 = PS().items[p.id];
    const detail = `<img class="pres-thumb" src="${presPic(p)}" alt=""><b>${ordinal(p.n)}: ${esc(p.name)}</b> (${esc(p.yrs)}, ${esc(p.party)}) ${sayBtn(p.name)}`; // clues (p.clue) are kept in the data but hidden for now
    let fin = false;
    const finish = (ok, note) => {
      if (fin) return; fin = true;
      stopRec(); ["#sayName", "#sayMsg"].forEach((x) => { const el = $(x); if (el) el.hidden = true; });
      if (!q.retry) { r.done++; if (ok) r.correct++; else r.missed.push(p); presRecord(p, ok, !!q.practice); }
      if (!q.retry) memo("seen", "pres", p.id, { ok, easy: /^mc/.test(mode) }); // MEMORY HOOK
      if (!ok && !q.retry) r.queue.splice(Math.min(3, r.queue.length), 0, { p, retry: true });
      setAct(Object.assign({}, ACT, { cont: () => { if (Date.now() - fbAt > 250) presRun(r); } }));
      fb(ok, ok ? (note || pick(PRAISE)) : "Not quite:", detail);
      if (ok) say(p.name);
    };
    setAct({ quit, idk: () => { const i = $("#ans"); if (i) { i.readOnly = true; i.blur(); } const c = $("#check"); if (c) c.hidden = true; finish(false); } });
    const names = (n) => shuffle(Array.from(new Set(PRES.filter((x) => x.name !== p.name).sort((a, b) => Math.abs(a.n - p.n) - Math.abs(b.n - p.n)).slice(0, 10).map((x) => x.name)))).slice(0, n);
    if (mode === "mcName") {
      const { o, idx } = optionSet(p.name, names(3));
      show(presShell(r, `<div class="ex-label">Who was it?</div><div class="chip">${ordinal(p.n)} president</div><div class="prompt sentence" style="margin-top:8px">${esc(p.clue)}</div>${mcUI(o)}`), "block");
      wireMC(idx, (ok) => finish(ok));
    } else if (mode === "mcYears") {
      const others = shuffle(PRES.filter((x) => x.yrs !== p.yrs)).slice(0, 3).map((x) => x.yrs);
      const { o, idx } = optionSet(p.yrs, others);
      show(presShell(r, `<div class="ex-label">When was he in office?</div><div class="prompt">${esc(p.name)}</div>${mcUI(o)}`), "block");
      wireMC(idx, (ok) => finish(ok));
    } else if (mode === "typeNum") {
      show(presShell(r, `<div class="ex-label">What number president?</div><div class="prompt">${esc(p.name)}</div><p class="small muted">Type just the number, like 16</p>${typedUI("Number…")}`), "block");
      wireType((v) => { const m = v.match(/\d+/); return !m ? "empty" : +m[0] === p.n ? "ok" : "no"; }, (ok) => finish(ok));
    } else { // typeName (with clue) / typeNameNum (number only)
      const prompt = mode === "typeName" ? `<div class="chip">${ordinal(p.n)} president</div><div class="prompt sentence" style="margin-top:8px">${esc(p.clue)}</div>` : `<div class="prompt">Who was the ${ordinal(p.n)} president?</div>`;
      show(presShell(r, `<div class="ex-label">Type the name</div>${prompt}<p class="small muted">${q.isNew ? "Take a guess! If you don't know, tap “I don't know” and I'll show you. " : ""}Last name is fine${PRES.some((x) => x !== p && x.name.split(" ").pop() === p.name.split(" ").pop() && x.name !== p.name) ? " (use the first name too for this one)" : ""}.</p>${typedUI("Name…")}${SR ? `<button class="btn alt" style="margin-top:10px" id="sayName" data-act="sayname">Say it</button><p class="center small muted" id="sayMsg" style="margin:6px 0 0"></p>` : ""}<p class="center"><button class="link small" data-act="idk">I don't know</button></p>`), "block");
      ACT.sayname = () => {
        const b = $("#sayName"), m = $("#sayMsg"), inp = $("#ans");
        if (REC) { stopRec(true); return; }
        if (TTS_OK) speechSynthesis.cancel();
        inp.blur(); b.textContent = "Listening…"; m.textContent = "";
        startRec(false, (t) => { if (inp.isConnected && !inp.readOnly) inp.value = t; }, (t, err) => {
          if (!b.isConnected || inp.readOnly) return;
          b.textContent = "Say it";
          if (/not-allowed|audio-capture/.test(err)) { m.textContent = MIC_NO; return; }
          if (!t) { m.textContent = "I didn't hear anything. Try again."; return; }
          const v = presHeard(t, p);
          if (v.end) { inp.value = p.name; ACT.check(); }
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
    show(`<div class="fin center">${finArt(face)}
      <div class="score pop">${r.correct}/${r.total}</div><p class="muted">${known} of ${PRES.length} presidents started${left ? "" : " — all of them!"}.</p></div>${reward}
      ${r.missed.length ? `<div class="card" style="margin-top:14px"><h3>To remember</h3><ul class="list">${r.missed.map((p) => `<li>${ordinal(p.n)}: <b>${esc(p.name)}</b> (${esc(p.yrs)})</li>`).join("")}</ul></div>` : ""}
      <div class="stack" style="margin-top:16px"><button class="btn" data-act="again">Another round</button><button class="btn ghost" data-act="home">Back home</button></div>`, "summary");
  }
  /* Board: every slot 1..47 is on screen; a name appears and you tap its number (like a map quiz). */
  const PB_RANGES = [[1, 12], [13, 24], [25, 36], [37, PRES.length]];
  const surname = (nm) => (/ Van /.test(nm) ? nm.slice(nm.indexOf("Van ")) : nm.split(" ").slice(-1)[0]);
  const lastName = (nm) => { // "Lincoln", but "J. Adams" / "J. Q. Adams" when two presidents share a last name
    const sn = surname(nm);
    if (!PRES.some((x) => x.name !== nm && surname(x.name) === sn)) return sn;
    return nm.slice(0, nm.length - sn.length).trim().split(" ").map((w) => w[0] + ".").join(" ") + " " + sn;
  };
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
    const triesBy = {}; // wrong taps are remembered if you skip a president and he comes back later
    const t0 = Date.now();
    const quit = () => { if (confirm("Leave the board? Your progress on it won't be saved.")) home(); };
    const cur = () => order[i];
    const askText = () => {
      const p = cur(), twice = pool.filter((x) => x.name === p.name).length > 1;
      const again = twice && pool.some((x) => x.name === p.name && filled[x.n]);
      return `${esc(p.name)}${twice ? `<div class="small muted">${again ? "(his other term)" : "(he served twice: either term)"}</div>` : ""}`;
    };
    const head = () => `<div class="row spread small"><span class="ex-label" style="margin:0">Where is · ¿Dónde está?</span><span class="muted" style="white-space:nowrap">${i}/${pool.length} · ${firstTry} right</span></div>
      <div class="pb-whorow"><div class="who" id="pbWho">${askText()}</div>${pool.length - i > 1 ? `<button class="pb-skip" data-act="skip" aria-label="Skip">Skip ➜</button>` : ""}</div>
      <div class="small muted" id="pbMsg">&nbsp;</div>`;
    // The header (close, progress, the name to find, skip) is pinned to the top of the screen while the board scrolls under it.
    show(`<div style="--c:var(--pres)"><div class="pb-head" id="pbHead"><div class="pb-headin"><div class="topbar"><button class="x" data-act="quit" aria-label="Close">✕</button>
      <div class="bar"><i id="pbBar" style="width:0%"></i></div><span class="chip">${hard ? "Hard" : "Presidents"} ${a}–${b}</span></div>
      <div class="pb-ask" id="pbAsk">${head()}</div></div></div><div id="pbSpace"></div>
      <div class="pb-grid">${pool.map((p) => `<button class="pb-cell" data-act="cell" data-n="${p.n}"><b>${p.n}</b><small></small></button>`).join("")}</div></div>`, "block");
    const cell = (n) => document.querySelector(`.pb-cell[data-n="${n}"]`);
    const fit = () => { const h = $("#pbHead"), sp = $("#pbSpace"); if (h && sp) { sp.style.height = h.offsetHeight + "px"; document.documentElement.style.scrollPaddingTop = h.offsetHeight + 10 + "px"; } };
    pageFade?.cancel(); fit(); setTimeout(fit, 50);
    if (window.ResizeObserver) new ResizeObserver(fit).observe($("#pbHead"));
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
      tries++; wrongTaps++;
      btn.classList.remove("no"); void btn.offsetWidth; btn.classList.add("no");
      setTimeout(() => btn.classList.remove("no"), 600);
      triesBy[p.id] = tries;
      if (tries >= 3) showHint();
      else msg(`Not ${n}. ${3 - tries} ${3 - tries === 1 ? "try" : "tries"} left before I show you`);
    };
    const done = () => {
      lock = true;
      const secs = Math.round((Date.now() - t0) / 1000), pct = Math.round((firstTry / pool.length) * 100);
      const ps = PS(); ps.best = ps.best || {};
      const prev = ps.best[key], better = !prev || pct > prev.pct || (pct === prev.pct && secs < prev.secs);
      if (better) ps.best[key] = { pct, secs, at: today() };
      memo("done", "pres", key, { pct, secs, prev, better }); // MEMORY HOOK
      geoRound(); const reward = geoReward("pres:" + key, prev, pct, false);
      const face = pct >= 90 ? "star" : pct >= 60 ? "good" : "try";
      setAct({ again: () => presBoard(a, b, hard), home: () => home() });
      show(`<div class="fin center">${finArt(face)}
        <div class="score pop">${pct}%</div>${hard ? `<div class="chip">Hard mode</div>` : ""}<p class="muted">${firstTry} of ${pool.length} on the first try · ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}${better && prev ? " · new best!" : prev ? ` · best ${prev.pct}%` : ""}</p></div>
        ${reward}${missed.length ? `<div class="card" style="margin-top:14px"><h3>To remember</h3><ul class="list">${missed.sort((x, y) => x.n - y.n).map((p) => `<li><img class="pres-thumb" src="${presPic(p)}" alt="">${p.n}: <b>${esc(p.name)}</b> (${esc(p.yrs)})</li>`).join("")}</ul></div>` : ""}
        <div class="stack" style="margin-top:16px"><button class="btn" data-act="again">Again</button><button class="btn ghost" data-act="home">Back home</button></div>`, "summary");
    };
    setAct({ quit, cell: tap, skip });
  }
  /* Type them all: the board is blank, you type the presidents in order (1st, 2nd, 3rd...). A right name fills its box with his face. */
  function presTypeAll(hard, random) { // hard: a right name flashes his face, then the box goes blank again. random: numbers come in random order
    stopRec();
    const pool = random ? shuffle(PRES.slice()) : PRES.slice(), cellsHtml = PRES.map((p) => `<div class="pb-cell" data-n="${p.n}"><b>${p.n}</b><small></small></div>`).join("");
    let i = 0, tries = 0, clean = 0, lock = false, scrollT = 0;
    preloadPics(pool);
    const missed = [], t0 = Date.now();
    const quit = () => { if (confirm("Leave? Your progress on this list won't be saved.")) home(); };
    show(`<div style="--c:var(--pres)"><div class="pb-head" id="pbHead"><div class="pb-headin"><div class="topbar"><button class="x" data-act="quit" aria-label="Close">✕</button>
      <div class="bar"><i id="pbBar" style="width:0%"></i></div><span class="chip">${hard ? "Hard" : random ? "Random" : "In order"}</span></div>
      <div class="row spread small"><span class="ex-label" style="margin:0" id="ptLabel"></span><span class="muted" style="white-space:nowrap" id="ptCount"></span></div>
      <div class="pb-whorow"><input class="input" id="ptIn" enterkeyhint="go" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" placeholder="Type his name…" style="flex:1;min-width:0">${SR ? `<button class="pb-mic" id="ptMic" data-act="voice" aria-label="Say the name" aria-pressed="false">${icon("speaking", 28)}</button>` : ""}<button class="pb-skip" data-act="reveal">Show me</button></div>
      <div class="small muted" id="pbMsg">Last name is fine. Type it and press Enter${SR ? ", or tap the mic and say it" : ""}.</div></div></div><div id="pbSpace"></div>
      <div class="pb-grid">${cellsHtml}</div></div>`, "block");
    const inp = $("#ptIn"), cell = (n) => document.querySelector(`.pb-cell[data-n="${n}"]`);
    const msg = (t) => { $("#pbMsg").innerHTML = t; };
    const fit = () => { const h = $("#pbHead"), sp = $("#pbSpace"); if (h && sp) { sp.style.height = h.offsetHeight + "px"; document.documentElement.style.scrollPaddingTop = h.offsetHeight + 10 + "px"; } };
    pageFade?.cancel(); fit(); setTimeout(fit, 50);
    if (window.ResizeObserver) new ResizeObserver(fit).observe($("#pbHead"));
    const twiceNote = (p) => (PRES.some((x) => x !== p && x.name === p.name) ? " (a name can come twice)" : "");
    const ask = () => {
      const p = pool[i];
      $("#ptLabel").textContent = `Who was ${ordinal(p.n)}? · ¿Quién fue el ${p.n}º?`;
      $("#ptCount").innerHTML = `${i}/${pool.length} · ${clean} right`;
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
    };
    const miss = (said) => {
      const p = pool[i];
      tries++;
      inp.classList.remove("shake"); void inp.offsetWidth; inp.classList.add("shake");
      if (tries >= 3) { msg(`It was <b>${esc(p.name)}</b>${twiceNote(p)}`); place(p, false); }
      else msg(`${said ? `${esc(said)}? ` : ""}Not quite. ${3 - tries} ${3 - tries === 1 ? "try" : "tries"} left, or tap Show me`);
    };
    inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); check(); } });
    const reveal = () => { if (lock || i >= pool.length) return; const p = pool[i]; msg(`${ordinal(p.n)} was <b>${esc(p.name)}</b>`); place(p, false); if (!(voice && voice.on())) inp.focus(); };
    const voice = SR && presListen({
      alive: () => inp.isConnected && !lock,
      target: () => (lock || i >= pool.length ? null : pool[i]),
      placed: (nm) => pool.slice(0, i).some((x) => x.name === nm), // an earlier name repeated by the phone is not a mistake
      hit: () => { msg("Right!"); place(pool[i], tries === 0); },
      miss, reveal: () => reveal(),
      which: (nm) => msg(`Which ${esc(nm)}? Say his first name too`),
      heard: (t, final) => msg(`I heard “${esc(t.length > 34 ? "…" + t.slice(-34) : t)}”${final ? " Try again" : ""}`),
      state: (on, why) => {
        const m = $("#ptMic"); if (!m) return;
        m.classList.toggle("rec", on); m.setAttribute("aria-pressed", on); inp.placeholder = on ? "Listening…" : "Type his name…";
        if (on) { inp.blur(); msg("Say his name. You can also say “show me”."); } else msg(why || "Mic off");
      }
    });
    const toggleVoice = () => { const on = !voice.on(); PS().voice = on; save(); if (on) voice.start(); else voice.off(); };
    const done = () => {
      lock = true; inp.blur(); if (voice) voice.off();
      const secs = Math.round((Date.now() - t0) / 1000), pct = Math.round((clean / pool.length) * 100);
      const ps = PS(); ps.best = ps.best || {};
      const bk = (random ? "rand" : "type") + (hard ? ":hard" : ""), prev = ps.best[bk], better = !prev || pct > prev.pct || (pct === prev.pct && secs < prev.secs);
      if (better) ps.best[bk] = { pct, secs, at: today() };
      memo("done", "pres", bk, { pct, secs, prev, better }); // MEMORY HOOK
      geoRound(); const reward = geoReward("pres:" + bk, prev, pct, false);
      setAct({ again: () => presTypeAll(hard, random), home: () => home() });
      show(`<div class="fin center">${finArt(pct >= 90 ? "star" : pct >= 60 ? "good" : "try")}
        <div class="score pop">${pct}%</div><div class="chip">${hard ? "Hard · " : ""}All ${pool.length} ${random ? "in random order" : "in order"}</div><p class="muted">${clean} of ${pool.length} without help · ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}${better && prev ? " · new best!" : prev ? ` · best ${prev.pct}%` : ""}</p></div>
        ${reward}${missed.length ? `<div class="card" style="margin-top:14px"><h3>To remember</h3><ul class="list">${missed.sort((x, y) => x.n - y.n).map((p) => `<li><img class="pres-thumb" src="${presPic(p)}" alt="">${p.n}: <b>${esc(p.name)}</b> (${esc(p.yrs)})</li>`).join("")}</ul></div>` : ""}
        <div class="stack" style="margin-top:16px"><button class="btn" data-act="again">Again</button><button class="btn ghost" data-act="home">Back home</button></div>`, "summary");
    };
    setAct({ quit, reveal, voice: toggleVoice });
    ask();
    if (voice && PS().voice) voice.start(); else setTimeout(() => inp.focus(), 100);
  }
  function presCard() {
    if (!PRES.length) return "";
    const ps = PS(), hard = !!ps.hard, sfx = hard ? ":hard" : "", best = (ps.best || {})["1-" + PRES.length + sfx];
    const bestOf = (a, b) => { const x = (ps.best || {})[a + "-" + b + sfx]; return (x ? ` · ${x.pct}%` : "") + " " + rwTag(`pres:${a}-${b}${sfx}`, !!x); };
    const bt = (k) => { const x = (ps.best || {})[k + sfx]; return rwSide(x ? `<small>best ${x.pct}%</small>` : "", rwTag("pres:" + k + sfx, !!x)); };
    return `<div class="card game gp" id="presCard"><div class="gtop"><div><h2>US Presidents</h2><p>${best ? `Best ${best.pct}% of ${PRES.length}` : `All ${PRES.length}, in order`}</p></div><span class="fan">${PRES.slice(0, 3).map((p) => `<img src="${presPic(p)}" alt="">`).join("")}</span></div>
      <div class="seg" role="group" aria-label="Difficulty"><button class="${hard ? "" : "on"}" data-act="pbmode" data-h="0" aria-pressed="${!hard}"><b>Easy</b><small>they stay</small></button><button class="${hard ? "on" : ""}" data-act="pbmode" data-h="1" aria-pressed="${hard}"><b>Hard</b><small>they disappear</small></button></div>
      <button class="btn cta" data-act="pball"><span>Full board, 1–${PRES.length}</span>${bt("1-" + PRES.length)}</button>
      <div class="pb-ranges">${PB_RANGES.map(([a, b]) => `<button class="btn alt small" data-act="pbr" data-a="${a}" data-b="${b}">${a}–${b}${bestOf(a, b)}</button>`).join("")}</div>
      <button class="btn alt li" data-act="ptall"><span>${SR ? "Type or say" : "Type"} them all in order</span>${bt("type")}</button>
      <button class="btn alt li" data-act="ptrand"><span>Random number, ${SR ? "type or say" : "type"} the name</span>${bt("rand")}</button>
      <p class="center small" style="margin:10px 0 0"><button class="link small" data-act="pres">Typing practice instead</button></p>${memo("chips", "pres")}</div>`; // MEMORY HOOK
  }

  /* ---------- FLAGS: one flag at a time, type or say the country ---------- */
  const flagRow = (r) => ({ code: r[0], name: r[1], ans: [r[1]].concat(r[2] ? r[2].split("|") : []).map(deaccent), ear: r[3] ? r[3].split("|") : [] });
  const FLAG_SETS = Object.keys(window.FLAG_SETS || {}).map((k) => ({ key: k, name: window.FLAG_SETS[k].name, list: window.FLAG_SETS[k].list.map(flagRow) }));
  const FLAG_LOOK = window.FLAG_LOOK || {}, FLAGS = [].concat(...FLAG_SETS.map((g) => g.list), (FLAG_LOOK.extra || []).map(flagRow));
  // Look-alike flags: two sets of families of flags that are easy to mix up, or both sets together ("lk")
  const LOOKS = (() => {
    if (!FLAG_LOOK.one) return {};
    const by = (c) => FLAGS.find((f) => f.code === c), mk = (key, name, fams) => { fams = fams.map((x) => x.map(by).filter(Boolean)); return { key, name, fams, list: [].concat(...fams) }; };
    return { lk1: mk("lk1", "Look-alikes 1", FLAG_LOOK.one), lk2: mk("lk2", "Look-alikes 2", FLAG_LOOK.two), lk: mk("lk", "All look-alikes", FLAG_LOOK.one.concat(FLAG_LOOK.two)) };
  })();
  const flagPic = (f) => `flags/${f.code}.png`;
  const flagNames = (() => { const exact = {}; (window.FLAG_WHICH || []).forEach((x) => { exact[presNames.flat(x)] = "?" + x; }); FLAGS.forEach((f) => f.ans.forEach((a) => { exact[presNames.flat(a)] = f.name; })); return { exact, keys: Object.keys(exact) }; })();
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
  const FS = () => { const fs = S.flags = S.flags || {}; fs.bests = fs.bests || {}; if (fs.best) { fs.bests["eu:one"] = fs.bests["eu:one"] || fs.best; delete fs.best; } return fs; };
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
    const secs = Math.round((Date.now() - o.t0) / 1000), pct = Math.round((o.clean / o.set.length) * 100), fs = FS(), bk = o.g.key + ":" + o.mode, prev = fs.bests[bk], missed = o.missed;
    const better = o.all && (!prev || pct > prev.pct || (pct === prev.pct && secs < prev.secs));
    if (better) fs.bests[bk] = { pct, secs, at: today() };
    memo("done", "flags", bk, { pct, secs, prev, better, all: o.all }); // MEMORY HOOK
    geoRound(); const reward = geoReward("flags:" + bk, prev, pct, !o.all);
    setAct({ again: o.again, missed: () => flagStart(o.g.key, missed), home: () => home() });
    show(`<div class="fin center">${finArt(pct >= 90 ? "star" : pct >= 60 ? "good" : "try")}
      <div class="score pop">${pct}%</div><div class="chip">${o.title}</div><p class="muted">${o.clean} of ${o.set.length} flags on the first try · ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}${better && prev ? " · new best!" : o.all && prev ? ` · best ${prev.pct}%` : ""}</p></div>
      ${reward}${missed.length ? `<div class="card" style="margin-top:14px"><h3>To remember</h3><div class="fg-list">${missed.map((f) => `<div><img src="${flagPic(f)}" alt=""><b>${esc(f.name)}</b></div>`).join("")}</div></div>` : ""}
      <div class="stack" style="margin-top:16px">${missed.length ? `<button class="btn" data-act="missed">Practice the ${missed.length} I missed</button>` : ""}<button class="btn ${missed.length ? "alt" : ""}" data-act="again">All ${o.g.list.length} again</button><button class="btn ghost" data-act="home">Back home</button></div>`, "summary");
  }
  /* Flag board: every flag of the region is on screen, in a new random order each time.
     say = false: a country's name pops up, you tap its flag. say = true: one flag is outlined, you type or say it.
     Easy: the flags you've done gray out, with their name. Hard: the name flashes, then the flag looks untouched again. */
  function flagBoard(key, say_) {
    stopRec();
    const g = flagGroup(key), set = g.list, hard = !!FS().hard, cells = g.fams ? [].concat(...shuffle(g.fams).map(shuffle)) : shuffle(set.slice()); // look-alikes stay side by side
    const queue = (say_ ? cells : shuffle(set.slice())).map((f) => ({ f, tries: 0 })), done = {}, missed = [], recent = [], t0 = Date.now();
    let clean = 0, n = 0, over = false;
    const cur = () => queue[0], title = `${hard ? "Hard · " : ""}${g.name}`;
    show(`<div style="--c:var(--flags)"><div class="pb-head" id="pbHead"><div class="pb-headin"><div class="topbar"><button class="x" data-act="quit" aria-label="Close">✕</button>
      <div class="bar"><i id="fbBar" style="width:0%"></i></div><span class="chip">${title}</span></div>
      <div class="row spread small"><span class="ex-label" style="margin:0">${say_ ? "Which country?" : "Where is"}</span><span class="muted" style="white-space:nowrap" id="fbCount"></span></div>
      ${say_ ? `<div class="pb-whorow"><input class="input" id="fbIn" enterkeyhint="go" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" placeholder="Type the country…" style="flex:1;min-width:0">${SR ? `<button class="pb-mic" id="fbMic" data-act="voice" aria-label="Say the country" aria-pressed="false">${icon("speaking", 28)}</button>` : ""}<button class="pb-skip" data-act="reveal">Show me</button></div>`
        : `<div class="pb-whorow"><div class="who" id="fbWho"></div><button class="pb-skip" id="fbSkip" data-act="skip">Skip ➜</button></div>`}
      <div class="small muted" id="fbMsg">${say_ ? `Type it and press Enter${SR ? ", or tap the mic and say it" : ""}.` : "Tap its flag."}</div></div></div><div id="pbSpace"></div>
      <div class="fb-grid">${cells.map((f) => `<button class="fb-cell" data-act="cell" data-c="${f.code}"><span class="im"><img src="${flagPic(f)}" alt="Flag"></span><span class="cap"></span></button>`).join("")}</div></div>`, "block");
    const inp = $("#fbIn"), cell = (f) => document.querySelector(`.fb-cell[data-c="${f.code}"]`), msg = (t) => { const m = $("#fbMsg"); if (m) m.innerHTML = t; };
    const fit = () => { const h = $("#pbHead"), sp = $("#pbSpace"); if (h && sp) { sp.style.height = h.offsetHeight + "px"; document.documentElement.style.scrollPaddingTop = h.offsetHeight + 10 + "px"; } };
    pageFade?.cancel(); fit(); setTimeout(fit, 50);
    if (window.ResizeObserver) new ResizeObserver(fit).observe($("#pbHead"));
    const tl = (k) => `${k} ${k === 1 ? "try" : "tries"} left`;
    const ask = (scroll) => {
      const q = cur();
      $("#fbCount").textContent = `${n}/${set.length} · ${clean} right`; $("#fbBar").style.width = Math.round((n / set.length) * 100) + "%";
      document.querySelectorAll(".fb-cell.hint, .fb-cell.now").forEach((c) => c.classList.remove("hint", "now"));
      if (say_) { inp.value = ""; cell(q.f).classList.add("now"); if (scroll) cell(q.f).scrollIntoView({ block: "nearest", behavior: "smooth" }); }
      else { $("#fbWho").textContent = q.f.name; $("#fbSkip").hidden = queue.length < 2; if (q.tries >= 3) glow(); }
    };
    const glow = () => { const c = cell(cur().f); c.classList.add("hint"); msg("It's the glowing one. Tap it."); c.scrollIntoView({ block: "center", behavior: "smooth" }); };
    const place = (ok) => {
      const f = queue.shift().f, c = cell(f), cap = c.querySelector(".cap");
      done[f.code] = true; n++; recent.push(f.name); if (recent.length > 2) recent.shift();
      if (ok) clean++; else missed.push(f);
      c.classList.remove("no"); c.classList.add(ok ? "ok" : "help"); cap.textContent = f.name;
      memo("seen", "flags", f.code, { ok, easy: !say_ }); // MEMORY HOOK
      if (hard) setTimeout(() => { c.classList.remove("ok", "help"); cap.textContent = ""; }, ok ? 900 : 1800);
      else setTimeout(() => c.classList.add("done"), ok ? 500 : 1200); // easy: a quick flash of colour, then it grays out
      if (queue.length) return ask(true);
      over = true; if (voice) voice.off(); if (inp) inp.blur();
      setTimeout(() => { if (c.isConnected) flagEnd({ g, mode: (say_ ? "type" : "tap") + (hard ? ":hard" : ""), title: `${say_ ? "Type" : "Tap"} · ${title}`, set, all: true, clean, missed, t0, again: () => flagBoard(key, say_) }); }, 900);
    };
    const tap = (b) => {
      if (over) return;
      const f = set.find((x) => x.code === b.dataset.c), q = cur();
      if (say_) { if (done[f.code] && !hard) msg(esc(f.name)); return; }
      if (f === q.f) { msg("Right!"); return place(!q.tries); }
      if (done[f.code] && !hard) { msg(`That's ${esc(f.name)}, already done`); return; }
      if (flagTwin(f.name, q.f.name)) return msg(TWIN_MSG);
      q.tries++;
      b.classList.remove("no"); void b.offsetWidth; b.classList.add("no"); setTimeout(() => b.classList.remove("no"), 600);
      if (q.tries >= 3) glow(); else msg(`That's ${esc(f.name)}. ${tl(3 - q.tries)}`);
    };
    const reveal = () => { if (over) return; msg(`It was <b>${esc(cur().f.name)}</b>`); place(false); };
    const skip = () => { if (over || queue.length < 2) return; queue.push(queue.shift()); msg("&nbsp;"); ask(); };
    const miss = (said) => {
      const q = cur(); q.tries++;
      inp.classList.remove("shake"); void inp.offsetWidth; inp.classList.add("shake");
      if (q.tries >= 3) return reveal();
      msg(`${said ? `${esc(said)}? ` : ""}Not quite. ${tl(3 - q.tries)}`);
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
      heard: (t, final) => msg(`I heard “${esc(t.length > 34 ? "…" + t.slice(-34) : t)}”${final ? " Try again" : ""}`),
      state: (on, why) => {
        const m = $("#fbMic"); if (!m) return;
        m.classList.toggle("rec", on); m.setAttribute("aria-pressed", on); inp.placeholder = on ? "Listening…" : "Type the country…";
        if (on) { inp.blur(); msg("Say the country. You can also say “show me”."); } else msg(why || "Mic off");
      }
    }) : null;
    setAct({ cell: tap, reveal, skip, quit: () => { if (confirm("Leave the board? Your progress on it won't be saved.")) { over = true; home(); } },
      voice: () => { const on = !voice.on(); FS().voice = on; save(); if (on) voice.start(); else voice.off(); } });
    if (inp) inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); check(); } });
    ask();
    if (voice && FS().voice) voice.start(); else if (inp) setTimeout(() => inp.focus({ preventScroll: true }), 100);
  }
  function flagStart(key, only) {
    stopRec();
    const g = flagGroup(key), all = !only, set = only || g.list, queue = shuffle(set.slice()).map((f) => ({ f }));
    set.forEach((f) => { new Image().src = flagPic(f); });
    const missed = [], recent = [], t0 = Date.now();
    let clean = 0, done = 0, pause = false, over = false, timer = 0;
    const cur = () => queue[0];
    show(`<div class="fullc" style="--c:var(--flags)"><div class="topbar"><button class="x" data-act="quit" aria-label="Close">✕</button>
      <div class="bar"><i id="fgBar" style="width:0%"></i></div><span class="chip" id="fgCount"></span></div>
      <div class="prompt center">Which country is this?</div>
      <div class="fg-flag"><img id="fgImg" alt="Flag"></div>
      <div class="fg-name" id="fgName">&nbsp;</div>
      <div class="field"><input class="input" id="fgIn" enterkeyhint="go" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" placeholder="Type the country…"><button data-act="enter">Enter</button></div>
      <div class="small center" id="fgMsg">Type it and press Enter${SR ? ", or tap the mic and say it" : ""}.</div>
      ${SR ? `<button class="pb-mic xl" id="fgMic" data-act="voice" aria-label="Say the country" aria-pressed="false">${icon("speaking", 42)}</button>` : ""}
      <div class="row" style="justify-content:center;gap:10px;margin-top:14px"><button class="pb-skip" data-act="reveal">Show me</button><button class="pb-skip" id="fgSkip" data-act="skip">Skip ➜</button></div></div>`, "block");
    const inp = $("#fgIn"), msg = (t) => { const m = $("#fgMsg"); if (m) m.innerHTML = t; };
    const ask = () => {
      pause = false; inp.value = "";
      $("#fgImg").src = flagPic(cur().f); $("#fgName").innerHTML = "&nbsp;"; $("#fgName").className = "fg-name";
      $("#fgCount").textContent = `${done}/${set.length} · ${clean} right`; $("#fgBar").style.width = Math.round((done / set.length) * 100) + "%";
      $("#fgSkip").hidden = queue.length < 2;
    };
    const next = (ok) => { // show the name for a moment; a missed flag comes back a few flags later until it's right
      const q = queue.shift();
      pause = true; recent.push(q.f.name); if (recent.length > 2) recent.shift();
      if (ok) { done++; if (!q.bad) clean++; } else { if (!q.bad) missed.push(q.f); queue.splice(Math.min(4, queue.length), 0, { f: q.f, bad: true, tries: 0 }); }
      memo("seen", "flags", q.f.code, { ok: ok && !q.bad }); // MEMORY HOOK
      $("#fgName").textContent = q.f.name; $("#fgName").className = "fg-name " + (ok ? "ok" : "no");
      inp.value = "";
      timer = setTimeout(() => { if (!inp.isConnected) return; if (!queue.length) return finish(); msg("&nbsp;"); ask(); }, ok ? 900 : 2200);
    };
    const right = (note) => { msg(note || "Right!"); next(true); };
    const miss = (said) => {
      const q = cur(); q.tries = (q.tries || 0) + 1;
      inp.classList.remove("shake"); void inp.offsetWidth; inp.classList.add("shake");
      if (q.tries >= 3) { msg("It'll come back in a moment."); next(false); return; }
      if (!q.bad) { q.bad = true; missed.push(q.f); }
      msg(`${said ? `${esc(said)}? ` : ""}Not quite. ${3 - q.tries} ${3 - q.tries === 1 ? "try" : "tries"} left`);
    };
    const check = () => { // typed answers only count on Enter
      if (pause || over) { inp.value = ""; return; }
      const r = flagTyped(inp.value, cur().f);
      if (r === "empty") return;
      if (r === "ok") return right();
      if (r === "close") return right("Close enough! Check the spelling.");
      if (r === "no") miss(); else msg(r);
      inp.select();
    };
    inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); check(); } });
    const reveal = () => { if (pause || over) return; msg("It'll come back in a moment."); next(false); };
    const skip = () => { if (pause || over || queue.length < 2) return; queue.push(queue.shift()); msg("&nbsp;"); ask(); };
    const voice = SR && presListen({
      match: flagHeard,
      alive: () => inp.isConnected && !over,
      target: () => (pause || over ? null : cur().f),
      placed: (nm) => recent.includes(nm),
      hit: () => right(), miss, reveal, which: (nm) => msg(`Which ${esc(nm)}? Say the full name`),
      heard: (t, final) => msg(`I heard “${esc(t.length > 34 ? "…" + t.slice(-34) : t)}”${final ? " Try again" : ""}`),
      state: (on, why) => {
        const m = $("#fgMic"); if (!m) return;
        m.classList.toggle("rec", on); m.setAttribute("aria-pressed", on); inp.placeholder = on ? "Listening…" : "Type the country…";
        if (on) { inp.blur(); msg("Say the country. You can also say “show me”."); } else msg(why || "Mic off");
      }
    });
    const finish = () => {
      over = true; inp.blur(); if (voice) voice.off();
      flagEnd({ g, mode: "one", title: `${g.name}`, set, all, clean, missed, t0, again: () => flagStart(key) });
    };
    const quit = () => { if (confirm("Leave? Your progress on this round won't be saved.")) { over = true; clearTimeout(timer); home(); } };
    setAct({ quit, reveal, skip, enter: () => { check(); if (!pause && !over) inp.focus(); }, voice: () => { const on = !voice.on(); FS().voice = on; save(); if (on) voice.start(); else voice.off(); } });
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
      <div class="seg" role="group" aria-label="Difficulty"><button class="${hard ? "" : "on"}" data-act="fmode" data-h="0" aria-pressed="${!hard}"><b>Easy</b><small>they gray out</small></button><button class="${hard ? "on" : ""}" data-act="fmode" data-h="1" aria-pressed="${hard}"><b>Hard</b><small>they disappear</small></button></div>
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
      <div class="seg" role="group" aria-label="Difficulty" style="margin-top:12px"><button class="${hard ? "" : "on"}" data-act="fmode" data-h="0" aria-pressed="${!hard}"><b>Easy</b><small>they gray out</small></button><button class="${hard ? "on" : ""}" data-act="fmode" data-h="1" aria-pressed="${hard}"><b>Hard</b><small>they disappear</small></button></div>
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
  // One set of capitals games for each place. US keeps its saved scores in S.caps, Europe in S.capsEu.
  const CAPREG = {
    us: { k: "us", title: "US Capitals", list: CAPS, unit: "states", one: "state", store: "caps", groups: 5, map: () => window.US_MAP && { w: 975, h: 610, c: window.US_MAP }, see: "US state capitals" },
    eu: { k: "eu", title: "Europe Capitals", list: EUCAPS, unit: "countries", one: "country", store: "capsEu", groups: 2, map: () => window.EU_MAP, see: "Capitals of Europe" }
  };
  const CS = (R) => { R = R || CAPREG.us; const x = S[R.store] = S[R.store] || {}; x.bests = x.bests || {};
    if (R.k === "eu" && !x.g2) { Object.keys(x.bests).forEach((k) => { if (!/^(map:?)?(1-45)?(:hard)?$/.test(k)) delete x.bests[k]; }); delete x.groups; x.g2 = 1; } // Europe went from 5 groups to 2 (v58)
    return x; };
  // 5 groups, A–Z (10 states each for the US, 9 countries for Europe), picked on the card; any mix.
  // Best-score keys: "1-50" for all (US; Europe "1-45"), "1-10", "1-10+21-30", ...; the map adds "map".
  const capSize = (R) => Math.ceil(R.list.length / R.groups), capAll = (R) => Array.from({ length: R.groups }, (_, i) => i + 1);
  const capSel = (R) => { R = R || CAPREG.us; const cs = CS(R), z = capSize(R), N = R.list.length, gs0 = (cs.groups || []).filter((g) => g <= R.groups), gs = (gs0.length ? gs0 : capAll(R)).slice().sort(), all = gs.length === R.groups;
    return { gs, all, key: all ? `1-${N}` : gs.map((g) => `${g * z - z + 1}-${Math.min(g * z, N)}`).join("+"), name: all ? `All ${N}` : `Group${gs.length > 1 ? "s" : ""} ${gs.join(" + ")}`, list: [].concat(...gs.map((g) => R.list.slice(g * z - z, g * z))) }; };
  const capName = (R, k) => { const z = capSize(R), m = k.startsWith("map"), r = k.replace(/^map:?/, ""); const nm = !r || r === `1-${R.list.length}` ? `All ${R.list.length}` : `Group${r.includes("+") ? "s" : ""} ${r.split("+").map((x) => Math.ceil(+x.split("-")[1] / z)).join(" + ")}`; return m ? "Map, " + nm : nm; };
  const capRedraw = (R) => { const c = $("#capCard-" + R.k); if (c) c.outerHTML = capCard(R); };
  const capCards = () => Object.values(CAPREG).map(capCard).join("");
  function capCard(R) {
    const cs = CS(R), hard = !!cs.hard, sfx = hard ? ":hard" : "", gt = geoThings(), N = R.list.length, z = capSize(R), all = cs.bests[`1-${N}` + sfx], sel = capSel(R);
    const bt = (k) => { const x = cs.bests[k + sfx], t = `caps${R.k}:${k}${sfx}`; return rwSide(x ? `<small>best ${x.pct}%</small>` : "", rwTag(t, !!x, gt.has(t))); };
    const open = (g) => { const r = `${g * z - z + 1}-${Math.min(g * z, N)}`; return [r, "map:" + r].some((k) => gt.get(`caps${R.k}:${k}`) === false || gt.get(`caps${R.k}:${k}:hard`) === false); };
    return `<div class="card game gc gc-${R.k}" id="capCard-${R.k}"><div class="gtop"><div><h2>${R.title}</h2><p>${all ? `Best ${all.pct}% of ${N}` : `${N} ${R.unit}, type the capital`}</p></div></div>
      <div class="seg" role="group" aria-label="Difficulty"><button class="${hard ? "" : "on"}" data-act="cmode" data-r="${R.k}" data-h="0" aria-pressed="${!hard}"><b>Easy</b><small>hints after a miss</small></button><button class="${hard ? "on" : ""}" data-act="cmode" data-r="${R.k}" data-h="1" aria-pressed="${hard}"><b>Hard</b><small>no hints</small></button></div>
      <p class="small muted" style="margin:0">${R.groups} groups of ${z}, A to Z. Tap them on or off to mix: <b>${sel.list.length} ${R.unit}</b></p>
      <div class="pb-ranges">${capAll(R).map((g) => { const on = sel.gs.includes(g); return `<button class="btn ${on ? "pick" : "alt"} small" data-act="cgroup" data-r="${R.k}" data-g="${g}" aria-pressed="${on}" title="${esc(R.list[g * z - z].st)} to ${esc(R.list[Math.min(g * z, N) - 1].st)}">${on ? "✓ " : ""}${g}${open(g) ? ` <small class="rw new">+${FIRST_MAX}</small>` : ""}</button>`; }).join("")}</div>
      <button class="btn cta" data-act="cplay" data-r="${R.k}"><span>Type the capital, one at a time</span>${bt(sel.key)}</button>
      <button class="btn alt li" data-act="cmap" data-r="${R.k}"><span>Map: tap the capital</span>${bt(sel.all ? "map" : "map:" + sel.key)}</button>
      <button class="btn ghost small" data-act="csee" data-r="${R.k}">See them all</button>${memo("chips", "caps" + R.k)}</div>`; // MEMORY HOOK
  }
  function capSee(R) {
    setAct({ quit: () => home() });
    show(`<div style="--c:#5b21b6"><div class="topbar"><button class="x" data-act="quit" aria-label="Close">✕</button><div class="grow"><b>${R.see}</b></div></div>
      <div class="card"><ul class="list">${R.list.map((c) => `<li class="row spread"><span>${esc(c.st)}</span><b>${esc(c.cap)}</b></li>`).join("")}</ul></div></div>`, "caps");
  }
  function capPlay(R, only) {
    stopRec();
    const cs = CS(R), hard = !!cs.hard, sel = capSel(R), list = only || sel.list, queue = shuffle(list.slice()).map((c) => ({ c, tries: 0 })), total = queue.length, missed = [], t0 = Date.now();
    let clean = 0, n = 0, pause = false, over = false;
    show(`<div style="--c:#5b21b6"><div class="topbar"><button class="x" data-act="quit" aria-label="Close">✕</button>
      <div class="bar"><i id="caBar" style="width:0%"></i></div><span class="chip">${hard ? "Hard · " : ""}${only ? "Practice" : sel.name}</span></div>
      <div class="row spread small"><span class="ex-label" style="margin:0">What's the capital of</span><span class="muted" id="caCount"></span></div>
      <div class="prompt" id="caSt" style="margin-bottom:6px"></div>
      <div class="wo-ans" id="caAns"></div>
      <div class="row" style="margin-top:6px"><input class="input" id="caIn" enterkeyhint="go" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" placeholder="Type the capital…" style="margin:0;flex:1;min-width:0"><button class="btn small" data-act="enter" style="margin:0">Enter</button></div>
      <div class="small" id="caMsg" style="min-height:1.5em;margin-top:8px">Type it and press Enter.</div>
      <div class="row" style="justify-content:center;gap:10px;margin-top:10px"><button class="btn alt small" data-act="reveal">Show me</button><button class="btn alt small" id="caSkip" data-act="skip">Skip ➜</button></div></div>`, "block");
    const inp = $("#caIn"), msg = (t) => { const m = $("#caMsg"); if (m) m.innerHTML = t; };
    const ask = () => {
      pause = false; inp.value = "";
      $("#caSt").textContent = queue[0].c.st; $("#caAns").innerHTML = "";
      $("#caCount").textContent = `${n}/${total} · ${clean} right`; $("#caBar").style.width = Math.round((n / total) * 100) + "%"; $("#caSkip").hidden = queue.length < 2;
    };
    const next = (ok) => {
      const q = queue.shift(), c = q.c; pause = true;
      if (ok) { n++; if (!q.bad) clean++; } else { if (!q.bad) missed.push(c); queue.splice(Math.min(3, queue.length), 0, { c, tries: 0, bad: true }); }
      memo("seen", "caps" + R.k, c.st, { ok: ok && !q.bad }); // MEMORY HOOK
      $("#caAns").innerHTML = `<b class="${ok ? "ok" : "no"}">${esc(c.cap)}</b>`;
      setTimeout(() => { if (!inp.isConnected || over) return; if (!queue.length) { over = true; return end(); } msg("&nbsp;"); ask(); inp.focus(); }, ok ? 1100 : 2400);
    };
    const check = () => {
      if (pause || over) { inp.value = ""; return; }
      const q = queue[0], r = checkTyped(deaccent(inp.value), q.c.alts.map(deaccent));
      if (r === "empty") return;
      if (r === "ok" || r === "close") { msg(r === "ok" ? "Right!" : `Close enough! It's spelled <b>${esc(q.c.cap)}</b>.`); return next(true); }
      q.tries++; if (!q.bad) { q.bad = true; missed.push(q.c); }
      inp.classList.remove("shake"); void inp.offsetWidth; inp.classList.add("shake");
      if (q.tries >= 3) { msg("It'll come back in a moment."); return next(false); }
      msg(`Not quite. ${3 - q.tries} ${3 - q.tries === 1 ? "try" : "tries"} left${hard ? "" : `. Starts with “${esc(q.c.cap.slice(0, q.tries))}”`}`); inp.select();
    };
    const end = () => {
      const secs = Math.round((Date.now() - t0) / 1000), pct = Math.round((clean / total) * 100), bk = sel.key + (hard ? ":hard" : ""), prev = cs.bests[bk];
      const better = !only && (!prev || pct > prev.pct || (pct === prev.pct && secs < prev.secs));
      if (better) cs.bests[bk] = { pct, secs, at: today() };
      memo("done", "caps" + R.k, bk, { pct, secs, prev, better, all: !only }); // MEMORY HOOK
      geoRound(); const reward = geoReward("caps" + R.k + ":" + bk, prev, pct, only);
      setAct({ again: () => capPlay(R), missed: () => capPlay(R, missed), home: () => home() });
      show(`<div class="fin center">${finArt(pct >= 90 ? "star" : pct >= 60 ? "good" : "try")}<div class="score pop">${pct}%</div>
        <p class="muted">${clean} of ${total} on the first try · ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}${better && prev ? " · new best!" : !only && prev ? ` · best ${prev.pct}%` : ""}</p></div>
        ${reward}${missed.length ? `<div class="card"><h3>To remember</h3><ul class="list">${missed.map((c) => `<li class="row spread"><span>${esc(c.st)}</span><b>${esc(c.cap)}</b></li>`).join("")}</ul></div>` : ""}
        <div class="stack" style="margin-top:16px">${missed.length ? `<button class="btn" data-act="missed">Practice the ${missed.length} I missed</button>` : ""}<button class="btn ${missed.length ? "alt" : ""}" data-act="again">All ${sel.list.length} again</button><button class="btn ghost" data-act="home">Back home</button></div>`, "summary");
    };
    inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); check(); } });
    setAct({ enter: () => { check(); inp.focus(); }, reveal: () => { if (pause || over) return; msg("It'll come back in a moment."); next(false); },
      skip: () => { if (pause || over || queue.length < 2) return; queue.push(queue.shift()); msg("&nbsp;"); ask(); inp.focus(); },
      quit: () => { if (n === 0 || confirm("Leave? Your progress won't be saved.")) { over = true; home(); } } });
    ask(); setTimeout(() => inp.focus(), 100);
  }

  /* Map version: a capital's name comes up, tap its dot on the map (the closest dot to the tap counts). Easy also names the state.
     Zoom: trackpad pinch or Ctrl/⌘ + scroll, two-finger pinch on a phone, the + and − buttons. When zoomed, scroll or drag to move.
     Hovering a dot lights it up. Right answers pop, ring out and count a streak; 3 misses and the right dot blinks. */
  function chime(step) { // rising notes for a streak
    if (!S || !S.settings.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const t = actx.currentTime, base = 523 * Math.pow(2, Math.min(step, 12) / 12);
      [0, 0.07].forEach((d, i) => { const o = actx.createOscillator(), g = actx.createGain(); o.connect(g); g.connect(actx.destination); o.type = "triangle"; o.frequency.setValueAtTime(base * (i ? 1.5 : 1), t + d); g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(0.08, t + d + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.28); o.start(t + d); o.stop(t + d + 0.3); });
    } catch (e) { /* ignore */ }
  }
  function confetti(n) {
    const box = document.createElement("div"); box.className = "cm-confetti";
    const cols = ["#e4007c", "#ffc300", "#00837d", "#ff7a1a", "#2b59ff", "#16a34a"];
    box.innerHTML = Array.from({ length: n || 60 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${cols[i % 6]};animation-delay:${Math.random() * 0.3}s;animation-duration:${1.2 + Math.random() * 1.2}s;--dx:${Math.round(Math.random() * 160 - 80)}px;--rot:${Math.round(Math.random() * 720)}deg"></i>`).join("");
    document.body.appendChild(box); setTimeout(() => box.remove(), 3000);
  }
  // Both maps are installed for offline use. Parse the paths only on demand.
  function openMap(R, button) {
    if (R.map()) return capMap(R);
    const script = document.createElement("script");
    script.src = R.k === "us" ? "usmap.js" : "euromap.js";
    button.disabled = true;
    script.onload = script.onerror = () => {
      script.remove();
      if (!button.isConnected) return;
      button.disabled = false;
      if (R.map()) capMap(R);
      else toast("The map couldn't load. Try again.");
    };
    document.head.append(script);
  }
  function capMap(R) {
    stopRec();
    const MAP = R.map(), M = MAP.c, cs = CS(R), hard = !!cs.hard, sel = capSel(R), list = sel.list.filter((c) => M[c.st]), queue = shuffle(list.slice()).map((c) => ({ c, tries: 0 })), total = queue.length, missed = [], t0 = Date.now();
    let clean = 0, n = 0, over = false, run = 0, bestRun = 0;
    show(`<div style="--c:#5b21b6"><div class="pb-head" id="pbHead"><div class="pb-headin"><div class="topbar"><button class="x" data-act="quit" aria-label="Close">✕</button>
      <div class="bar"><i id="cmBar" style="width:0%"></i></div><span class="chip">${hard ? "Hard · " : ""}Map${sel.all ? "" : " · " + sel.name}</span></div>
      <div class="row spread small"><span class="ex-label" style="margin:0">Tap the capital</span><span class="muted" style="white-space:nowrap" id="cmCount"></span></div>
      <div class="pb-whorow"><div class="who" id="cmWho"></div><span class="cm-run" id="cmRun"></span><button class="pb-skip" id="cmSkip" data-act="skip">Skip ➜</button></div>
      <div class="small muted" id="cmMsg">&nbsp;</div></div></div><div id="pbSpace"></div>
      <div class="cm-wrap" id="cmWrap" style="--ar:${(MAP.w / MAP.h).toFixed(3)}"><svg class="cm-map cm-${R.k}" id="cmMap" viewBox="0 0 ${MAP.w} ${MAP.h}" role="img" aria-label="Map">${MAP.bg ? `<rect class="cm-sea" x="-2000" y="-2000" width="${MAP.w + 4000}" height="${MAP.h + 4000}"/><path class="cm-bg" d="${MAP.bg}"/>` : ""}
        ${R.list.filter((c) => M[c.st]).map((c) => `<path class="cm-st${list.includes(c) ? "" : " off"}" data-st="${esc(c.st)}" d="${M[c.st].d}"/>`).join("")}
        <g id="cmFx"></g>
        ${list.map((c) => `<circle class="cm-dot" data-st="${esc(c.st)}" cx="${M[c.st].x}" cy="${M[c.st].y}" r="7"/>`).join("")}</svg>
        <div class="cm-zoom"><button data-act="zin" aria-label="Zoom in">+</button><button data-act="zout" aria-label="Zoom out">−</button><button data-act="zreset" aria-label="Reset zoom">⟲</button></div>
        <div class="cm-tip" id="cmTip">Pinch or Ctrl + scroll to zoom</div></div></div>`, "block");
    const svg = $("#cmMap"), wrap = $("#cmWrap"), fx = $("#cmFx"), msg = (t) => { const m = $("#cmMsg"); if (m) m.innerHTML = t; };
    const dot = (st) => svg.querySelector(`.cm-dot[data-st="${st}"]`), shape = (st) => svg.querySelector(`.cm-st[data-st="${st}"]`);
    const fit = () => { const h = $("#pbHead"), sp = $("#pbSpace"); if (h && sp) sp.style.height = h.offsetHeight + "px"; };
    pageFade?.cancel(); setTimeout(fit, 50);
    if (window.ResizeObserver) new ResizeObserver(fit).observe($("#pbHead"));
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
      who.classList.remove("cm-in"); void who.offsetWidth; who.classList.add("cm-in");
      $("#cmCount").textContent = `${n}/${total} · ${clean} right`; $("#cmBar").style.width = Math.round((n / total) * 100) + "%"; $("#cmSkip").hidden = queue.length < 2;
      fit(); glow();
    };
    svg.addEventListener("click", (e) => {
      if (over || moved) return;
      const best = near(e.clientX, e.clientY); if (!best) return;
      const q = queue[0];
      if (best !== q.c) {
        q.tries++; run = 0; showRun(); beep(false);
        const d = dot(best.st); d.classList.remove("no"); void d.getBBox(); d.classList.add("no"); setTimeout(() => d.classList.remove("no"), 600); ring(best, "bad");
        const h = $("#pbHead"); h.classList.remove("cm-shake"); void h.offsetWidth; h.classList.add("cm-shake");
        if (q.tries >= 3) glow(); else msg(`That's ${esc(best.cap)}, ${esc(best.st)}. ${3 - q.tries} ${3 - q.tries === 1 ? "try" : "tries"} left`);
        return;
      }
      queue.shift(); n++; const ok = !q.tries; if (ok) { clean++; run++; bestRun = Math.max(bestRun, run); } else missed.push(q.c);
      memo("seen", "caps" + R.k, q.c.st, { ok, easy: true }); // MEMORY HOOK
      const d = dot(q.c.st); d.classList.remove("hint", "hov"); d.classList.add(ok ? "ok" : "help", "pop"); shape(q.c.st).classList.add(ok ? "ok" : "help");
      ring(q.c, ok ? "good" : "meh"); if (ok) { plus(q.c, run >= 3 ? `+1 ×${run}` : "+1"); chime(run); } else beep(true);
      showRun();
      if (ok && run > 0 && run % 10 === 0) { confetti(50); msg(`<b>${run} in a row!</b> On fire`); }
      else msg(ok ? `${["Right!", "Nice!", "Yes!", "Got it!", "Boom!"][Math.floor(Math.random() * 5)]} ${esc(q.c.cap)}, ${esc(q.c.st)}` : `${esc(q.c.cap)}, ${esc(q.c.st)}`);
      if (queue.length) return ask();
      $("#cmBar").style.width = "100%"; over = true; setTimeout(() => { if (svg.isConnected) end(); }, 1000);
    });
    const end = () => {
      const secs = Math.round((Date.now() - t0) / 1000), pct = Math.round((clean / total) * 100), bk = (sel.all ? "map" : "map:" + sel.key) + (hard ? ":hard" : ""), prev = cs.bests[bk];
      const better = !prev || pct > prev.pct || (pct === prev.pct && secs < prev.secs);
      if (better) cs.bests[bk] = { pct, secs, at: today() };
      geoRound(); const reward = geoReward("caps" + R.k + ":" + bk, prev, pct, false);
      memo("done", "caps" + R.k, bk, { pct, secs, prev, better }); // MEMORY HOOK
      setAct({ again: () => capMap(R), home: () => home() });
      show(`<div class="fin center">${finArt(pct >= 90 ? "star" : pct >= 60 ? "good" : "try")}<div class="score pop">${pct}%</div>
        <p class="muted">${clean} of ${total} on the first try · ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}${bestRun >= 3 ? ` · longest streak ${bestRun}` : ""}${better && prev ? " · new best!" : prev ? ` · best ${prev.pct}%` : ""}</p></div>
        ${reward}${missed.length ? `<div class="card"><h3>To remember</h3><ul class="list">${missed.map((c) => `<li class="row spread"><span>${esc(c.st)}</span><b>${esc(c.cap)}</b></li>`).join("")}</ul></div>` : ""}
        <div class="stack" style="margin-top:16px"><button class="btn" data-act="again">Play the map again</button><button class="btn ghost" data-act="home">Back home</button></div>`, "summary");
      if (pct >= 90 || (better && prev)) confetti(pct === 100 ? 120 : 70);
    };
    setAct({ skip: () => { if (over || queue.length < 2) return; queue.push(queue.shift()); run = 0; showRun(); msg("&nbsp;"); ask(); },
      zin: () => zoomMid(1.6), zout: () => zoomMid(1 / 1.6), zreset: () => { vb.x = 0; vb.y = 0; vb.w = W; apply(); },
      quit: () => { if (n === 0 || confirm("Leave the map? Your progress on it won't be saved.")) { over = true; home(); } } });
    apply(); ask();
  }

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
  const BOARDS_EN = boardSet(false);
  let BOARDS = BOARDS_EN, BOARDS_ES = null; // the open side's boards (useSide)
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
    show(`<div style="--c:var(--pink)"><div class="pb-head" id="pbHead"><div class="pb-headin"><div class="topbar"><button class="x" data-act="quit" aria-label="Close">✕</button>
      <div class="bar"><i id="wbBar" style="width:0%"></i></div><span class="chip">${hard ? "Hard · " : ""}${B.name}</span></div>
      <div class="row spread small"><span class="ex-label" style="margin:0">Which word is · ¿Cuál es?</span><span class="muted" style="white-space:nowrap" id="wbCount"></span></div>
      <div class="pb-whorow"><div class="who" id="wbWho"></div><button class="pb-skip" id="wbSkip" data-act="skip">Skip ➜</button></div>
      <div id="wbEx"></div><div class="small muted" id="wbMsg">&nbsp;</div></div></div><div id="pbSpace"></div>
      <div class="wb-grid">${cells.map((w) => `<button class="wb-cell" data-act="cell" data-w="${esc(w.en)}"><b>${esc(w.en)}</b></button>`).join("")}</div></div>`, "block");
    const cell = (w) => document.querySelector(`.wb-cell[data-w="${w.en}"]`), msg = (t) => { const m = $("#wbMsg"); if (m) m.innerHTML = t; };
    const fit = () => { const h = $("#pbHead"), sp = $("#pbSpace"); if (h && sp) { sp.style.height = h.offsetHeight + "px"; document.documentElement.style.scrollPaddingTop = h.offsetHeight + 10 + "px"; } };
    pageFade?.cancel(); setTimeout(fit, 50);
    if (window.ResizeObserver) new ResizeObserver(fit).observe($("#pbHead"));
    const glow = () => { const q = queue[0]; if (q.tries < 3) return; const c = cell(q.w); c.classList.add("hint"); msg(`It's <b>${esc(q.w.en)}</b>, tap it`); c.scrollIntoView({ block: "center", behavior: "smooth" }); };
    const ask = () => {
      document.querySelectorAll(".wb-cell.hint").forEach((c) => c.classList.remove("hint"));
      $("#wbWho").textContent = queue[0].w.es; $("#wbEx").innerHTML = hard ? "" : wbFill(queue[0].w); // Hard: no sentence to help
      $("#wbCount").textContent = `${n}/${total} · ${clean} right`; $("#wbBar").style.width = Math.round((n / total) * 100) + "%"; $("#wbSkip").hidden = queue.length < 2;
      fit(); glow();
    };
    const tap = (b) => {
      if (over) return;
      const w = B.list.find((x) => x.en === b.dataset.w), q = queue[0];
      if (w !== q.w) {
        if (done[w.en] && !hard) return wbPopup(w);
        q.tries++;
        b.classList.remove("no"); void b.offsetWidth; b.classList.add("no"); setTimeout(() => b.classList.remove("no"), 600);
        if (q.tries >= 3) glow(); else msg(`“${esc(w.en)}” is ${esc(w.es)}. ${3 - q.tries} ${3 - q.tries === 1 ? "try" : "tries"} left`);
        return;
      }
      queue.shift(); n++; done[w.en] = true;
      const ok = !q.tries; if (ok) clean++; else missed.push(w);
      memo("seen", B, w.en, { ok, easy: true }); // MEMORY HOOK
      b.classList.remove("hint", "no"); b.classList.add("face", ok ? "ok" : "help"); b.innerHTML = wbFace(w);
      if (w.pic) sayWord(w.en); else say(w.en);
      if (hard) setTimeout(() => { b.classList.remove("face", "ok", "help"); b.innerHTML = `<b>${esc(w.en)}</b>`; }, 1100);
      if (queue.length) { msg("Right!"); return ask(); }
      over = true;
      setTimeout(() => { if (b.isConnected) end(); }, 1100);
    };
    const end = () => wbEnd({ B, hard, only, clean, total, missed, t0, mode: "tap", again: () => wbPlay(B), retry: () => wbPlay(B, missed) });
    setAct({ cell: tap, skip: () => { if (over || queue.length < 2) return; queue.push(queue.shift()); msg("&nbsp;"); ask(); }, quit: () => { if (confirm("Leave the board? Your progress on it won't be saved.")) { over = true; home(); } } });
    ask();
  }
  function wbEnd(o) { // shared end screen for the board and one-at-a-time
    const { B, hard, only, clean, total, missed, t0 } = o;
    {
      const secs = Math.round((Date.now() - t0) / 1000), pct = Math.round((clean / total) * 100), ws = WS(B), bk = wbKey(B, hard, o.mode), prev = ws.bests[bk];
      const fresh = !only && !wbDone(B); // this board was never finished before, in any mode
      const better = !only && (!prev || pct > prev.pct || (pct === prev.pct && secs < prev.secs));
      if (better) ws.bests[bk] = { pct, secs, at: today() };
      memo("done", B, bk, { pct, secs, prev, better, all: !only }); // MEMORY HOOK
      const reward = payCarrots(wbThing(B), fresh ? "first" : "again", clean / total); // practising the missed ones counts as practice
      save();
      setAct({ again: o.again, missed: o.retry, home: () => home() });
      show(`<div class="fin center">${finArt(pct >= 90 ? "star" : pct >= 60 ? "good" : "try")}<div class="score pop">${pct}%</div>
        <p class="muted">${clean} of ${total} words on the first try · ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}${better && prev ? " · new best!" : !only && prev ? ` · best ${prev.pct}%` : ""}</p></div>
        ${reward}
        ${missed.length ? `<div class="card"><h3>To remember · Para recordar</h3><ul class="list">${missed.map((w) => `<li class="hart">${w.pic ? `<img class="art" src="${w.pic}" alt="">` : ""}<span><b>${esc(w.en)}</b>, ${esc(w.es)}<br><span class="small muted">${wbFill(w, true)}</span></span></li>`).join("")}</ul></div>` : ""}
        <div class="stack" style="margin-top:16px">${missed.length ? `<button class="btn" data-act="missed">Practice the ${missed.length} I missed</button>` : ""}<button class="btn ${missed.length ? "alt" : ""}" data-act="again">All ${B.list.length} again</button><button class="btn ghost" data-act="home">Back home</button></div>`, "summary");
    }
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
    const hard = !!WL(B).hard, queue = shuffle((only || B.list).slice()).map((w) => ({ w, tries: 0 })), total = queue.length, missed = [], t0 = Date.now();
    if (!B.plain) B.list.forEach((w) => { new Image().src = w.pic; if (mp3()) clip(w.en).catch(() => {}); });
    let clean = 0, n = 0, pause = false, over = false;
    show(`<div style="--c:var(--pink)"><div class="topbar"><button class="x" data-act="quit" aria-label="Close">✕</button>
      <div class="bar"><i id="woBar" style="width:0%"></i></div><span class="chip">${hard ? "Hard · " : ""}${B.name}</span></div>
      <div class="row spread small"><span class="ex-label" style="margin:0">${isEs() ? "In Spanish? · ¿En español?" : "In English? · ¿En inglés?"}</span><span class="muted" id="woCount"></span></div>
      <div class="prompt" id="woEs" style="margin-bottom:6px"></div><div id="woPos" class="wo-pos"></div><div id="woEx" class="wo-ex"></div>
      <div class="wo-ans" id="woAns"></div>
      <div class="row" style="margin-top:6px"><input class="input" id="woIn" enterkeyhint="go" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${isEs() ? "Escríbelo en español…" : "Type it in English…"}" style="margin:0;flex:1;min-width:0"><button class="btn small" data-act="enter" style="margin:0">Enter</button></div>
      <div class="small" id="woMsg" style="min-height:1.5em;margin-top:8px">Type it and press Enter. <span class="es">Escríbelo y presiona Enter.</span></div>
      <div class="row" style="justify-content:center;gap:10px;margin-top:10px"><button class="btn alt small" data-act="reveal">Show me · Muéstrame</button><button class="btn alt small" id="woSkip" data-act="skip">Skip ➜</button></div></div>`, "block");
    const inp = $("#woIn"), msg = (t) => { const m = $("#woMsg"); if (m) m.innerHTML = t; };
    const ask = () => {
      pause = false; inp.value = ""; const w = queue[0].w;
      $("#woEs").textContent = w.es; $("#woEx").innerHTML = hard || isEs() ? "" : wbFill(w); $("#woAns").innerHTML = "";
      $("#woPos").innerHTML = isEs() && w.pos ? `<span class="chip">${wbPosLabel(w)}</span>` : "";
      $("#woCount").textContent = `${n}/${total} · ${clean} right`; $("#woBar").style.width = Math.round((n / total) * 100) + "%"; $("#woSkip").hidden = queue.length < 2;
    };
    const next = (ok) => {
      const q = queue.shift(), w = q.w; pause = true;
      if (ok) { n++; if (!q.bad) clean++; } else { if (!q.bad) missed.push(w); queue.splice(Math.min(3, queue.length), 0, { w, tries: 0, bad: true }); }
      memo("seen", B, w.en, { ok: ok && !q.bad }); // MEMORY HOOK
      const art = isEs() && w.pos === "noun" ? wbArt(w) : "";
      $("#woAns").innerHTML = `${w.pic ? `<img src="${w.pic}" alt="">` : ""}<b class="${ok ? "ok" : "no"}">${art ? `<small>${art}</small> ` : ""}${esc(w.en)}</b>`; $("#woEx").innerHTML = hard || isEs() ? "" : wbFill(w, true);
      if (w.pic) sayWord(w.en); else say(art && art !== "el/la" ? art + " " + w.en : w.en);
      setTimeout(() => { if (!inp.isConnected || over) return; if (!queue.length) { over = true; return wbEnd({ B, hard, only, clean, total, missed, t0, mode: "one", again: () => wbOne(B), retry: () => wbOne(B, missed) }); } msg("&nbsp;"); ask(); inp.focus(); }, ok ? 1400 : 2600);
    };
    const check = () => {
      if (pause || over) { inp.value = ""; return; }
      const q = queue[0], E = isEs(), ans = E ? esAnswers(q.w.en, q.w.pos === "adj") : null, typed = E && !ART.test(q.w.en) ? bareEs(inp.value) : inp.value; // a saying can start with an article
      const r = E ? checkEs(typed, ans) : checkTyped(inp.value, [q.w.en], true);
      if (r === "empty") return;
      const note = E && r !== "no" ? wbArtNote(inp.value, q.w) : "";
      if (r === "accent") { msg(accentMsg(typed, ans) + note); return next(true); }
      if (r === "ok" || r === "close") { msg((r === "ok" ? "Right! · ¡Bien!" : "Close enough! Check the spelling. · ¡Casi! Revisa la ortografía.") + note); return next(true); }
      q.tries++; if (!q.bad) { q.bad = true; missed.push(q.w); }
      inp.classList.remove("shake"); void inp.offsetWidth; inp.classList.add("shake");
      if (q.tries >= 3) { msg("It'll come back in a moment. · Volverá en un momento."); return next(false); }
      msg(`Not quite. ${3 - q.tries} ${3 - q.tries === 1 ? "try" : "tries"} left · Casi. ${q.tries === 1 ? `Starts with “${esc(q.w.en[0])}”` : `Starts with “${esc(q.w.en.slice(0, 2))}”`}`); inp.select();
    };
    inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); check(); } });
    setAct({ enter: () => { check(); inp.focus(); }, reveal: () => { if (pause || over) return; msg("It'll come back in a moment. · Volverá en un momento."); next(false); },
      skip: () => { if (pause || over || queue.length < 2) return; queue.push(queue.shift()); msg("&nbsp;"); ask(); inp.focus(); },
      quit: () => { if (n === 0 || confirm("Leave? Your progress won't be saved.")) { over = true; home(); } } });
    ask(); setTimeout(() => inp.focus(), 100);
  }
  function wbCard(B) {
    if (!B) return "";
    const hard = !!WL(B).hard, best = WS(B).bests[wbKey(B, hard)], all = B.n || B.all ? BOARDS[B.key].all : null, tag = rwTag(wbThing(B), wbDone(B));
    const lvlOpen = (A) => (A.all || [A]).some((x) => !wbDone(x)), optTag = (x) => (!wbDone(x) ? ` · +${FIRST_MAX}` : paidToday(wbThing(x)) ? ` · ✓ ${islandText("today", "hoy")}` : ` · +1 ${islandText("today", "hoy")}`);
    return `<div class="card game gw" id="wbCard"><div class="gtop"><div><h2>${B.name}</h2><p>${B.about}</p></div><span class="fan sq">${B.fan.map((w) => `<img src="art/${B.key}/${w}.jpg" alt="">`).join("")}</span></div>
      <p class="small muted" style="margin:0">Pick a level, A1 is the easiest. <span class="es">Elige un nivel, A1 es el más fácil.</span></p>
      <div class="pb-ranges">${Object.values(BOARDS).map((x) => `<button class="btn ${x.key === B.key ? "pick" : "alt"} small" data-act="wblevel" data-b="${x.key}" aria-pressed="${x.key === B.key}">${x.key.toUpperCase()}${lvlOpen(x) ? ` <small class="rw new">+${FIRST_MAX}</small>` : ""}</button>`).join("")}</div>
      ${all ? `<label class="f" for="wbPick" style="margin:0">Board <span class="es">· Tablero</span></label><select id="wbPick">${all.map((x, i) => { const b = WS(x).bests[wbKey(x, hard)]; return `<option value="${i + 1}" ${x === B ? "selected" : ""}>${i + 1}. ${esc(x.n || x.theme ? x.about : "With drawings · Con dibujos")}${b ? ` (best ${b.pct}%)` : ""}${optTag(x)}</option>`; }).join("")}</select>` : ""}
      <div class="seg" role="group" aria-label="Difficulty"><button class="${hard ? "" : "on"}" data-act="wbmode" data-h="0" aria-pressed="${!hard}"><b>Easy</b><small>they stay</small></button><button class="${hard ? "on" : ""}" data-act="wbmode" data-h="1" aria-pressed="${hard}"><b>Hard</b><small>no sentence, they disappear</small></button></div>
      <button class="btn cta" data-act="wbplay"><span>Play the board</span>${rwSide(best ? `<small>best ${best.pct}%</small>` : "", tag)}</button>
      <button class="btn alt li" data-act="wbone"><span>One word at a time · Una por una</span>${rwSide(WS(B).bests[wbKey(B, hard, "one")] ? `<small>best ${WS(B).bests[wbKey(B, hard, "one")].pct}%</small>` : "", tag)}</button>
      <button class="btn alt li" data-act="wblook"><span>See the ${B.list.length} words first</span></button>${memo("chips", B)}</div>`; // MEMORY HOOK
  }

  /* ---------- stats ---------- */
  function wordsCard() {
    const v = C.vocab, known = v.filter((x) => S.items[x.id] && S.items[x.id].kn).length;
    const learning = v.filter((x) => S.items[x.id] && !S.items[x.id].kn).length;
    const left = unsorted().length, pd = PARAS.filter((p) => (P().para || {})[p.id]).length;
    return `<div class="card"><b>Your ${v.length} words</b><div class="small muted" style="margin-top:6px">${known} already known · ${learning} learning · ${left} not sorted yet<br>Paragraphs translated: ${pd}/${PARAS.length}</div></div>`;
  }
  const streakRow = (days) => `<div class="card row spread center"><div class="grow"><div class="score nums">${icon("fire", 34)}${streak(days)}</div><div class="small muted">day streak</div></div>
        <div class="grow"><div class="score">${bestStreak(days)}</div><div class="small muted">best streak</div></div>
        <div class="grow"><div class="score">${Object.keys(days).length}</div><div class="small muted">days practiced</div></div></div>`;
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
  function stats() {
    if (isGeo()) return geoStats();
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
      const k = addDays(today(), -i), d = P().days[k], n = d ? Object.keys(d).length : 0;
      days.push(`<i class="${n >= 4 ? "on" : n > 0 ? "part" : ""}" title="${k}"></i>`);
    }
    const weak = [];
    SKILLS.forEach((k) => C[k].forEach((it) => { const s = S.items[it.id]; if (s && s.wrong > 0) weak.push({ k, it, s }); }));
    weak.sort((a, b) => b.s.wrong / b.s.seen - a.s.wrong / a.s.seen || b.s.wrong - a.s.wrong);
    const weakHtml = weak.slice(0, 6).map(({ k, it, s }) =>
      `<li>${META[k].icon} ${k === "vocab" ? `<b>${esc(tw(it))}</b> — ${esc(nw(it))}` : k === "grammar" ? esc(it.full) : k === "reading" ? esc(it.title) : esc(it.text)} <span class="muted small">(${s.wrong} miss${s.wrong === 1 ? "" : "es"})</span></li>`).join("");
    setAct({});
    show(`${band("Progress", "Tu progreso")}${memo("statsCard")}
      ${streakRow(P().days)}
      <div class="card"><div class="hart">${art("calendar")}<b>Last 14 days</b></div><div class="dots" style="margin-top:8px">${days.join("")}</div><div class="small muted" style="margin-top:6px">${isEs() ? "Dark = all 4 mini-sessions done · light = some" : "Bright pink = all 4 mini-sessions done · light pink = some"}</div></div>
      ${rows}
      ${wordsCard()}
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
    fixTimes();
    const st = S.settings;
    setAct({
      side: (b) => { if (b.dataset.v !== SIDE) { setSide(b.dataset.v); home(); } },
      me: (b) => { setMe(b.dataset.v); settings(); },
      name: () => { st.name = $("#sname").value.trim(); save(); },
      es: (b) => { st.es = b.checked; save(); },
      sound: (b) => { st.sound = b.checked; save(); },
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
      reset: () => { if (confirm(`Erase ALL progress, ${Object.values(SIDES).join(", ")}, and start over?`)) { try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ } S = null; setSide(null); onboarding(); } }
    });
    const times = `<label class="f" for="severy" style="margin-top:4px">${bi("Remind me", "Recordarme")}</label><select id="severy">${[2, 3, 4].map((n) => `<option value="${n}" ${st.every === n ? "selected" : ""}>${bi(`Every ${n} hours`, `Cada ${n} horas`)}</option>`).join("")}</select>
      <div class="row">${[["from", bi("Awake from", "Desde"), [5, 6, 7, 8, 9, 10, 11, 12], 9], ["to", bi("Until", "Hasta"), [18, 19, 20, 21, 22, 23], 21]].map(([k, label, hs, d]) => `<div class="grow"><label class="f" for="s${k}">${label}</label><select id="s${k}" data-k="${k}">${hs.map((h) => `<option value="${h}" ${(st[k] || d) === h ? "selected" : ""}>${pad(h)}:00</option>`).join("")}</select></div>`).join("")}</div>
      <p class="small muted">Reminders at ${st.times.join(", ")}. Nothing while you sleep.</p>`;
    show(`${band("Settings", "Ajustes")}
      <div class="card"><h3>${bi("This phone opens to", "Este teléfono abre en")}</h3>
        <div class="seg" role="group" aria-label="Side" style="margin:8px 0 0;grid-template-columns:repeat(${Object.keys(SIDES).length}, 1fr)">${Object.keys(SIDES).map((k) => `<button class="${k === SIDE ? "on" : ""}" data-act="side" data-v="${k}" aria-pressed="${k === SIDE}"><b>${esc(SIDES[k])}</b></button>`).join("")}</div>
        <p class="small muted" style="margin:8px 0 0">${bi("Each side keeps its own progress.", "Cada lado guarda su propio progreso.")}</p></div>
      <div class="card"><label class="f" for="sname" style="margin-top:0">Name</label><input id="sname" type="text" value="${esc(st.name)}" placeholder="Your name">
        ${isGeo() || isEs() ? "" : `<div class="switch" style="margin-top:8px"><span>Spanish help <span class="es">· Ayuda en español</span></span><input type="checkbox" id="ses" ${st.es ? "checked" : ""}></div>`}
        <div class="switch"><span>Sounds <span class="es">· Sonidos</span></span><input type="checkbox" id="ssd" ${st.sound ? "checked" : ""}></div></div>
      <div class="card"><h3>${bi("Your character", "Tu personaje")}</h3><p class="small muted" style="margin:0 0 8px">${bi("Who walks around the islands.", "Quién pasea por las islas.")}</p>
        <div class="seg" role="group" aria-label="Character">${[["girl", bi("Girl", "Niña")], ["boy", bi("Boy", "Niño")]].map(([k, l]) => `<button class="${me() === k ? "on" : ""}" data-act="me" data-v="${k}" aria-pressed="${me() === k}"><b>${l}</b></button>`).join("")}</div></div>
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
      ${memo("settingsCard")}
      <div class="card"><h3 class="hart">${art("bell")}Daily reminders</h3>
        <div id="pushbox"></div>
        <p class="small muted">Short sessions spread through the day work best. Choose how often. You can also add the times to your phone's calendar, each with an alarm.</p>
        ${times}
        <button class="btn" data-act="ics">Add reminders to my calendar</button>
        <p class="small muted" style="margin-top:8px">${/^https?:/.test(location.href) ? "" : "(Tip: once the site is online, the reminders will also include the link.) "}On iPhone: open the downloaded file → Add All. On Android: open it with Google Calendar.</p></div>
      <div class="card"><h3 class="hart">${art("phone")}Put it on your home screen</h3>
        <p class="small"><b>iPhone:</b> open in Safari → Share → <i>Add to Home Screen</i>.<br><b>Android:</b> Chrome menu ⋮ → <i>Install app</i>.</p></div>
      ${isGeo() ? "" : `<div class="card"><h3>Level · Nivel</h3><p class="small muted">Jump new material to a different level (your old progress stays).</p>
        <select id="lvl">${(isEs() ? [1, 2, 3, 4] : [1, 2, 3]).map((l) => `<option value="${l}" ${P().level === l ? "selected" : ""}>${C.levels[l]}</option>`).join("")}</select>
        <div class="row" style="margin-top:8px"><button class="btn alt small" data-act="level">Apply</button><button class="btn alt small" data-act="retest">Retake level check</button></div></div>`}
      ${window.POCO_CLOUD && window.POCO_CLOUD.on ? `<div class="card"><h3 class="hart">${art("cloud")}${bi("Account", "Cuenta")}</h3>${window.POCO_CLOUD.user() ? `<p class="small">Signed in as <b>${esc(window.POCO_CLOUD.user().email || "")}</b></p>` : `<p class="small muted">Sign in to keep your progress on every phone.</p>`}<button class="btn alt small" data-act="acct">${window.POCO_CLOUD.user() ? "Manage account" : "Sign in / Create account"}</button>${window.__admin ? `<button class="btn small" style="margin-top:8px" data-act="overseer">Overseer: see every account</button>` : ""}</div>` : ""}
      <div class="card"><h3>Backup</h3><p class="small muted">Progress lives on this device. Copy a backup if you change phones.</p>
        <textarea id="bk" placeholder="Paste a backup here to restore"></textarea>
        <div class="row" style="margin-top:8px"><button class="btn alt small" data-act="copy">Copy backup</button><button class="btn alt small" data-act="load">Load</button></div></div>
      <button class="btn ghost" data-act="reset">Erase everything</button>
      <p class="small muted center">Version 69</p>`, "settings");
    $("#sname").addEventListener("change", ACT.name);
    if ($("#ses")) $("#ses").addEventListener("change", (e) => ACT.es(e.target));
    $("#ssd").addEventListener("change", (e) => ACT.sound(e.target));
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
    ({ list: PARAS, byId: vById } = paraPack(es ? "es" : "en"));
    BOARDS = es ? (BOARDS_ES = BOARDS_ES || boardSet(true)) : BOARDS_EN;
  }
  // forward-compat: make sure every skill exists (each side measured with its own lessons)
  function fixState() {
    const c = C; C = window.CONTENT;
    SKILLS.forEach((k) => { if (!S.skills[k]) S.skills[k] = { ptr: firstIdx(k, S.level || 1), load: START_LOAD[k], good: 0, hist: [] }; });
    S.sorted = S.sorted || {}; S.para = S.para || {};
    C = c;
    if (S.es) fixProg(S.es);
  }
  S = loadState();
  if (S && S.skills) {
    fixState(); useSide();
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
      if (view === "home") home();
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
      if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => window.POCO_SHOP?.memorial(), { once: true });
      else window.POCO_SHOP?.memorial();
    }
    const PCr = window.POCO_CLOUD;
    if (S && PCr && PCr.on && PCr.user()) {
      if (PCr.admin) PCr.admin.is().then((v) => { window.__admin = v; if (v && view === "settings") settings(); });
      PCr.protests.flush();
      try { REVIEWS = await PCr.protests.reviewedSince(S.revSeen || 0); if (REVIEWS.length && view === "home") home(); } catch (e) { /* offline */ }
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
  window.POCO_APP = { get S() { return S; }, save, show, setAct, toast, home, island, sail: sailTo, esc, bi: islandText, carrot, ECO, today, farmWarning, farmStatus: () => FARM().status(ECO().farm), isGeo: () => isGeo() || isEs(), side: () => SIDE, me, onSave: window.POCO_APP ? window.POCO_APP.onSave : [] };
  // MEMORY HOOK: what memory.js (review checks, medals, achievements) reads and opens
  Object.assign(window.POCO_APP, {
    get view() { return view; }, act: (k, f) => { BASE[k] = f; ACT[k] = f; },
    lib: { PRES, PB_RANGES, PS, presPic, presTyped, ordinal, presBoard, FLAG_SETS, FLAGS, LOOKS, FS, flagPic, flagTyped, flagParts: (k) => flagParts(k).map((g) => g.key), flagStart,
      CAPREG, CS, capSize, capPlay, get boards() { return BOARDS; }, P, wbPlay, checkTyped, deaccent, checkEs, esAnswers, accentMsg,
      lessonDue: () => SKILLS.map((k) => [k, Math.min(dueItems(k).length, DUE_CAP[k])]), say, sayWord, beep, stopRec, geoRound, go }
  });
  window.__poco = { side(v) { setSide(v); home(); }, get BOARDS() { return BOARDS; }, get wb() { return wbNow(); }, presHeard, presTyped, PRES, flagHeard, flagTyped, FLAGS, FLAG_SETS, CAPS, EUCAPS, get S() { return S; }, get R() { return R; }, get C() { return C; }, checkEs, esWordAnswers, enAnswers, carrots: { payCarrots, lessonReward, geoReward, geoThings, upForGrabs, wbThing, wbDone, rwTag, FIRST_MAX } }; // handy for debugging
})();
