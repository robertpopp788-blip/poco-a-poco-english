/* Poco a Poco - Name it: every thing in the 3D world has a word (world/src/life/name-it.js draws the mode on the islands).
   This file is the part without three.js, so node can test it (life/name-it_test.js):
   - which word a tapped object is (its node name, a catalog id, a lesson building, a village prop),
   - how the word reads for the learner: the English side learns English (Spanish under it), the Spanish and Geography
     sides learn Mexican Spanish, with el/la (English under it),
   - checking a typed answer (article and accents are forgiven, but said),
   - memory: every answer is a memory.js item "ni:<lang>:<word>", and a word that is also on a word board feeds that board
     item too (MEM.seen), like the boards do,
   - carrots: only the English side pays, only at the end of a round of questions, through the app's own lesson rule
     (new words: lesson pay; nothing new: 1 carrot once a day for "lesson:nameit"). Tapping and listening pay nothing.
   State: S.life.nameIt = { on, seen: {word: taps}, right: {word: n}, rounds } (made when first used; old saves load). */
(function (root) {
  "use strict";
  const D = root.POCO_NAME_IT_WORDS || (typeof require === "function" ? require("./name-it-words.js") : null);
  const { WORDS, IDS, PLACES, PROPS, NODES, FAMILY, GROUND } = D;
  const ROUND = 5;

  /* ---------- words ---------- */
  const split = (s) => String(s || "").split("|").map((x) => x.trim()).filter(Boolean);
  const ARTICLE = /^(el|la|los|las)\s+/i;
  function word(key) {
    const w = WORDS[key];
    if (!w) return null;
    const [en, es, enAlt, esAlt] = w, art = (es.match(ARTICLE) || [""])[0].trim().toLowerCase();
    return { key, en, es, bare: es.replace(ARTICLE, ""), article: art, g: art === "la" || art === "las" ? "f" : art ? "m" : "", plural: art === "los" || art === "las", enAlt: split(enAlt), esAlt: split(esAlt) };
  }
  // The side decides the language being learned: English side -> English, Spanish and Geography sides -> Spanish.
  const learning = (side) => (side === "en" ? "en" : "es");
  // big = the word being learned, small = its translation, lang = the voice.
  function label(key, learn) {
    const w = word(key);
    if (!w) return null;
    return learn === "en" ? { key, big: w.en, small: w.es, lang: "en-US", g: "", say: w.en }
      : { key, big: w.es, small: w.en, lang: "es-MX", g: w.g, article: w.article, say: w.es };
  }

  /* ---------- what a tapped object is ---------- */
  // name: an object's name. Returns a word key, "ground" (walk there), or null (not known: pass the tap on).
  function fromName(name) {
    name = String(name || "");
    if (!name) return null;
    if (GROUND.test(name)) return "ground";
    for (const [re, k] of NODES) if (re.test(name)) return k;
    const m = name.match(FAMILY);
    if (m) return fromId(m[1] || m[2]);
    if (/^chunk_|^detail_/.test(name)) return "prop"; // a merged village chunk: the 3D side looks the prop up by position
    return null;
  }
  const fromId = (id) => (id && (IDS[id] || IDS[String(id).replace(/^dish_/, "")])) || (id && WORDS[id] ? id : null);
  const fromPlace = (place, island) => (place && ((PLACES[island] || {})[place] || PLACES.any[place])) || null;
  const fromProp = (kind) => PROPS[kind] || null;
  // The parent chain, nearest first: [{ name, place }]. The first that means something wins.
  function resolve(chain, island) {
    for (const o of chain) {
      const k = fromPlace(o.place, island) || fromName(o.name);
      if (k) return k;
    }
    return null;
  }

  /* ---------- answers ---------- */
  const deaccent = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const norm = (s) => String(s).toLowerCase().replace(/[’‘']/g, "").replace(/[^a-z0-9áéíóúüñ\s]/g, " ").replace(/\s+/g, " ").trim();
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
  /* "ok", "accent" (right but an accent is missing: counts), "article" (Spanish noun with the wrong el/la: does not count),
     "close" (one letter off: does not count), "no", "empty". */
  function check(input, key, learn) {
    const w = word(key);
    let n = norm(input);
    if (!w || !n) return "empty";
    if (learn === "en") {
      n = n.replace(/^(a|an|the|some)\s+/, "");
      const as = [w.en].concat(w.enAlt).map(norm);
      if (as.includes(n)) return "ok";
      return as.some((a) => a.length >= 5 && lev(n, a) <= 1) ? "close" : "no";
    }
    const said = (n.match(/^(el|la|los|las|un|una|unos|unas)\s+/) || [""])[0].trim();
    const bare = said ? n.slice(said.length).trim() : n;
    const as = [w.bare].concat(w.esAlt).map(norm);
    const plain = as.map(deaccent);
    let r = as.includes(bare) ? "ok" : plain.includes(deaccent(bare)) ? "accent" : plain.some((a) => a.length >= 5 && lev(deaccent(bare), a) <= 1) ? "close" : "no";
    if ((r === "ok" || r === "accent") && said && deaccent(bare) === deaccent(w.bare) && w.article) {
      const fem = /^(la|las|una|unas)$/.test(said);
      if (fem !== (w.g === "f")) return "article";
    }
    return r;
  }
  const counts = (r) => r === "ok" || r === "accent";

  /* ---------- links to the lessons and word boards ---------- */
  const LINKS = {};
  // { board: true if a board word, lesson: true if a lesson word }. Board decks come from memory.js when it is loaded.
  function link(key, learn) {
    const id = learn + ":" + key;
    if (LINKS[id]) return LINKS[id];
    const w = word(key), out = { board: false, lesson: false };
    if (!w) return out;
    const target = norm(learn === "en" ? w.en : w.bare), mine = (x) => norm(String(x).replace(ARTICLE, "")) === target;
    const rows = learn === "en" ? [].concat(...Object.values(root.WORD_BOARDS || {}), root.C1_WORDS || [], ...Object.values(root.WORD_BOARDS_MORE || {}).map((l) => [].concat(...l.map((m) => m.w || []))))
      : [].concat(...Object.values(root.ES_BOARDS || {}));
    out.board = rows.some((r) => Array.isArray(r) && mine(learn === "en" ? r[0] : r[1]));
    const lessons = ((learn === "en" ? root.CONTENT : root.ES_CONTENT) || {}).vocab || [];
    out.lesson = lessons.some((v) => String(learn === "en" ? v.en : v.es).split(/\s*[/,]\s*/).some(mine));
    return (LINKS[id] = out);
  }
  // The word board deck that holds this word, from memory.js's catalogue of the open side.
  function boardDeck(key, learn) {
    const M = root.MEM, w = word(key);
    if (!M || !M.catalog || !w) return null;
    const target = norm(learn === "en" ? w.en : w.bare);
    try {
      const deck = M.catalog().decks.find((d) => d.board && d.board.list.some((x) => norm(x.en) === target));
      return deck ? { board: deck.board, item: deck.board.list.find((x) => norm(x.en) === target).en } : null;
    } catch (e) { return null; }
  }

  /* ---------- state, memory and carrots ---------- */
  const app = () => root.POCO_APP;
  function state() {
    const S = app() && app().S;
    if (!S) return null;
    const life = (S.life = S.life || {});
    const st = (life.nameIt = life.nameIt || {});
    st.seen = st.seen || {}; st.right = st.right || {}; st.rounds = st.rounds || 0;
    return st;
  }
  const todayKey = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  function tapped(key) {
    const st = state();
    if (!st || !WORDS[key]) return;
    st.seen[key] = (st.seen[key] || 0) + 1;
  }
  const memId = (key, learn) => "ni:" + learn + ":" + key;
  // One answer, first try. Returns { fresh }: fresh = right for the very first time (a new word for the carrot rule).
  function answer(key, learn, ok, o) {
    o = o || {};
    const st = state(), S = app() && app().S, M = root.MEM;
    const id = memId(key, learn);
    let fresh = false;
    if (st && ok) { fresh = !st.right[learn + ":" + key]; st.right[learn + ":" + key] = (st.right[learn + ":" + key] || 0) + 1; }
    if (S && M && M.core) {
      const mem = (S.mem = M.core.fixMem(S.mem));
      M.core.seen(mem, id, { ok: !!ok, ms: o.ms > 0 && o.ms < 60000 ? o.ms : 0, hint: !!o.hint, easy: !!o.easy, day: todayKey() });
      const b = boardDeck(key, learn);
      if (b && M.seen) try { M.seen(b.board, b.item, { ok: !!ok, easy: !!o.easy }); } catch (e) { /* the board item is optional */ }
    }
    return { fresh };
  }
  /* A round: ROUND questions. finish() pays through the app's lesson rule on the English side only, and only for a full round.
     rewardHtml is "" when nothing is paid (other sides, or the app hook is missing). */
  function round(learn, side) {
    const r = { learn, side, asked: 0, right: 0, fresh: 0, done: false, size: ROUND };
    r.add = (ok, fresh) => { r.asked++; if (ok) r.right++; if (fresh) r.fresh++; return r.asked >= ROUND; };
    r.finish = () => {
      if (r.done) return "";
      r.done = true;
      const st = state();
      if (st) st.rounds++;
      if (side !== "en" || r.asked < ROUND) return ""; // a round stopped early pays nothing
      const pay = root.__poco && root.__poco.carrots && root.__poco.carrots.lessonReward;
      if (!pay) return "";
      try { return pay("nameit", r.right / r.asked, "learn", r.fresh); } catch (e) { return ""; }
    };
    return r;
  }

  /* ---------- the voice ---------- */
  const ROBOTIC = /albert|bad news|bahh|bells|boing|bubbles|cellos|fred|good news|jester|junior|organ|ralph|superstar|trinoids|whisper|wobble|zarvox|espeak/i;
  function voiceFor(lang) {
    const synth = root.speechSynthesis;
    if (!synth) return null;
    const S = app() && app().S, want = S && S.settings && S.settings[lang === "es-MX" ? "voiceEs" : "voice"];
    const pre = lang.slice(0, 2), list = synth.getVoices().filter((v) => v.lang && v.lang.toLowerCase().startsWith(pre));
    const score = (v) => (ROBOTIC.test(v.name) ? -100 : 0) + (v.name === want ? 500 : 0) + (v.lang.replace("_", "-") === lang ? 40 : 0)
      + (/premium|natural|neural/i.test(v.name) ? 50 : /enhanced/i.test(v.name) ? 45 : 0);
    return list.sort((a, b) => score(b) - score(a))[0] || null;
  }
  function speak(text, lang, slow) {
    const synth = root.speechSynthesis;
    if (!synth || !root.SpeechSynthesisUtterance || !text) return false;
    try {
      synth.cancel();
      const u = new root.SpeechSynthesisUtterance(text), v = voiceFor(lang);
      u.lang = v ? v.lang : lang;
      if (v) u.voice = v;
      const S = app() && app().S;
      u.rate = (slow ? 0.7 : 0.92) * (S && S.settings && S.settings.rate ? S.settings.rate : 1);
      synth.speak(u);
      return true;
    } catch (e) { return false; }
  }

  /* ---------- the list of words found (a page for the 2D side) ---------- */
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  function listHtml(learn) {
    const st = state() || { seen: {}, right: {} };
    const keys = Object.keys(st.seen).filter((k) => WORDS[k]).sort((a, b) => label(a, learn).big.localeCompare(label(b, learn).big));
    if (!keys.length) return "";
    return `<ul class="ni-list">${keys.map((k) => { const l = label(k, learn), n = st.right[learn + ":" + k] || 0;
      return `<li><b${l.g ? ` class="ni-${l.g}"` : ""}>${esc(l.big)}</b> <span>${esc(l.small)}</span>${n ? ` <i>${n}</i>` : ""}</li>`; }).join("")}</ul>`;
  }

  root.POCO_LIFE_NAME_IT = { ROUND, word, label, learning, fromName, fromId, fromPlace, fromProp, resolve, check, counts, link, boardDeck,
    state, tapped, answer, round, speak, voiceFor, memId, listHtml, keys: () => Object.keys(WORDS) };
  if (typeof module !== "undefined") module.exports = root.POCO_LIFE_NAME_IT;
})(typeof window !== "undefined" ? window : globalThis);
