/* Poco a Poco - learning quests from villagers (world/src/LIFE_SPEC.md, area "quests").
   Villagers ask small favours that use what the player is studying: "How do you say 'bakery' in English?",
   "¿Cómo se dice 'kitchen'?", "My cousin lives in Malawi. What's the capital?", "Whose flag is this?".
   3-5 quests a day on each side, spread across the villagers, each 1-3 questions from memory.js items (weak ones first,
   then Trouble board items, then what was seen lately, then the first decks). Answer by tapping one of 4 options or by
   typing (accents and small typos forgiven, the same checks as the games).
   Every answer goes to memory.js (a miss is a miss: the item comes back sooner). A miss can go on the Trouble board.
   A finished quest with a right answer pays 1 carrot like practice (once a day per quest: payCarrots "again", so it can't be
   farmed), raises friendship through POCO_LIFE_NPC.thank(id, points) when that is loaded, and sometimes brings a small gift.
   State: S.life.quests = { v: 1, day, sides: { en|geo|es: { list: [quest] } }, count: { side: n } }, created lazily.
     quest = { id: "q0", npc, kind: "word"|"cap"|"pres"|"flag", qs: [memory id], res: [1|0], done, story, gift, got }

   ===================== API (window.POCO_LIFE_QUESTS) =====================
     forNpc(id)        -> { id, npc, state: "new"|"started"|"done", kind, n, title } or null. Cheap: 3D can call it every frame.
                          An open quest wins over a finished one. Hide the marker when state is "done" (or show a check).
     villagers(ids)    -> registers the current side's villagers by id (array of ids or of { id }). Optional: without it the
                          side's villagers come from POCO_LIFE_NPC.villagers() (island === side), else a default five.
                          Quests not started yet move to registered villagers; started ones stay with whoever asked.
     open(idOrNpc, { onClose })  shows the quest card (an overlay of its own; works in 2D and over the 3D island).
     page()            -> shows today's quests on this side as a list (2D, no island needed).
     today()           -> [{ id, npc, name, kind, n, state }] for this side.
     answer(questId, value, "tap"|"type") -> { r, right, answer, accent, trouble, last, reward }: one answer, as the card does.
     addTrouble(questId, index) -> true when the missed item went on its Trouble board.
     marker(state, size) -> an SVG string: the floating quest icon ("new": gold "!", "started": dots, "done": check).
     onChange(fn)      -> unsubscribe. fn({ type: "new"|"answer"|"done", side, quest }). Also a "poco:quests" window event. */
(function (root) {
  "use strict";
  const app = () => root.POCO_APP;
  const S = () => (app() ? app().S : null);
  const side = () => app().side();
  const T = (en, es) => (side() === "en" ? `${en} · ${es}` : en); // English side: both. Geography and Spanish: English.
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const MEM = () => app() && app().mem;
  const L = () => app().lib || {};
  const NPC = () => root.POCO_LIFE_NPC;

  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rngOf = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const shuffle = (a, rng) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const MIN = 3, MAX = 5, QMAX = 3, OPTS = 4;
  const GIFT_ODDS = 0.3; // about one quest in three brings a small gift
  const GIFTS = ["sunflower", "flowerbed", "lantern", "bench"]; // cheap things to place on the island (world/catalog.js)
  const POINTS = 5, POINTS_ALL = 10; // friendship points (10 make a heart): for helping, and for getting every answer right
  // The real villagers of each island (world/src/life/en-folk.js, es-folk.js, geo-folk.js), so quests wait for people you can
  // walk up to before the island has loaded. Shop keepers stay behind their counters and don't hand out quests; busy hands
  // (the trajinera's boatman, the lotería table, the food carts) neither. [id, name]: the names are their own, in both languages.
  const DEFAULT = {
    en: [["en-bun", "Bun"], ["en-dash", "Dash"], ["en-skiff", "Skiff"], ["en-pearl", "Pearl"], ["en-oak", "Oak"], ["en-lyric", "Lyric"], ["en-fern", "Fern"], ["en-kite", "Kite"], ["en-wick", "Wick"], ["en-dab", "Dab"], ["en-pip", "Pip"], ["en-dot", "Dot"]],
    es: [["es_guitar", "Nico"], ["es_trumpet", "Inés"], ["es_violin", "Toño"], ["es_keeper", "Lalo"], ["es_striker", "Pili"], ["es_knitter", "Doña Licha"], ["es_singer", "Doña Cata"]],
    geo: [["geo_snap", "Click"], ["geo_map", "Fold"], ["geo_chef", "Pop"], ["geo_music", "Waltz"], ["geo_loom", "Twill"], ["geo_spice", "Zest"], ["geo_master", "Knot"], ["geo_keeper", "Flint"]]
  };
  const REG = {}; // side -> ids, from villagers()
  const SHOWN = {}; // quest id -> when its current question appeared (for memory's timing)
  const listeners = new Set();

  /* ---------- state ---------- */
  function state() {
    const s = S();
    if (!s) return null;
    const life = s.life = s.life || {};
    const q = life.quests = life.quests || { v: 1, day: null, sides: {}, count: {} };
    q.sides = q.sides || {}; q.count = q.count || {};
    return q;
  }
  function fire(type, quest) {
    const ev = { type, side: side(), quest: quest ? quest.id : null };
    listeners.forEach((fn) => { try { fn(ev); } catch (e) { console.error("quests", e); } });
    try { root.dispatchEvent(new root.CustomEvent("poco:quests", { detail: ev })); } catch (e) { /* no window events in node */ }
  }
  function roster(sd) {
    if (REG[sd] && REG[sd].length) return REG[sd];
    const N = NPC();
    const busy = ["es_boatman", "es_caller", "es_player", "es_elote", "es_tamal"];
    const vs = N && typeof N.villagers === "function" ? N.villagers().filter((v) => v && v.island === sd && !v.shop && !busy.includes(v.id)).map((v) => v.id) : [];
    return vs.length ? vs : DEFAULT[sd].map((v) => v[0]);
  }
  function npcName(id) {
    const N = NPC(), v = N && typeof N.villager === "function" ? N.villager(id) : null;
    if (v && v.name) return typeof v.name === "string" ? v.name : T(v.name.en, v.name.es || v.name.en);
    const d = (DEFAULT[side()] || []).concat(DEFAULT.en, DEFAULT.es, DEFAULT.geo).find((x) => x[0] === id);
    if (d) return d[2] ? T(d[1], d[2]) : d[1]; // villagers' names are the same in both languages
    return String(id).replace(/[_-]+/g, " ").replace(/^\w/, (c) => c.toUpperCase());
  }
  // Today's quests on this side: made once a day (and saved), so the same favours wait however often the island opens.
  function day(make) {
    const q = state(), M = MEM();
    if (!q || !M || !M.catalog) return null;
    const d = app().today(), sd = side();
    if (q.day !== d) { q.day = d; q.sides = {}; }
    let x = q.sides[sd];
    if (!x && make !== false) {
      x = q.sides[sd] = { list: make_(sd, d) };
      if (x.list.length) { app().save(); fire("new"); }
    }
    if (x) rebind(x, sd);
    return x;
  }
  // Quests nobody has started move to villagers who live here now (an island registered its people after the list was made).
  function rebind(x, sd) {
    const r = roster(sd);
    if (x.r === r.join()) return;
    x.r = r.join();
    const free = r.filter((id) => !x.list.some((q) => q.npc === id && (q.res.length || q.done)));
    let i = 0;
    x.list.forEach((q) => {
      if (q.res.length || q.done || r.includes(q.npc)) return;
      q.npc = free.length ? free[i++ % free.length] : r[i++ % r.length];
    });
    // Spread again when two open quests ended up with one villager and someone has none.
    x.list.forEach((q) => {
      if (q.res.length || q.done) return;
      const twice = x.list.filter((o) => o.npc === q.npc && !o.done).length > 1, none = r.find((id) => !x.list.some((o) => o.npc === id));
      if (twice && none) q.npc = none;
    });
  }

  /* ---------- what to ask: the items the player is studying ---------- */
  function pool(sd, d, rng) {
    const M = MEM(), C = M.core, c = M.catalog(), mem = C.fixMem(S().mem); // read only
    const known = (id) => !!c.items[id];
    const weak = [], hot = [];
    c.decks.forEach((deck) => C.deckView(mem, deck, d).weak.forEach((w) => {
      if (mem.items[w.id]) weak.push(w);
      else if (deck.hot && deck.hot(w.id)) hot.push(w.id); // on a Trouble board, never answered yet
    }));
    weak.sort((a, b) => a.r - b.r);
    const recent = Object.keys(mem.items).filter(known).sort((a, b) => (mem.items[a].t < mem.items[b].t ? 1 : -1));
    const first = [];
    Object.keys(c.byGame).forEach((g) => { const dk = c.byGame[g][0]; if (dk) first.push(...dk.items); });
    const out = [], have = new Set();
    [shuffle(weak.slice(0, 24).map((w) => w.id).concat(hot), rng), shuffle(recent.slice(0, 40), rng), shuffle(first, rng)]
      .forEach((tier) => tier.forEach((id) => { if (known(id) && !have.has(id) && c.items[id].answer) { have.add(id); out.push(id); } }));
    return out;
  }
  function make_(sd, d) {
    const c = MEM().catalog(), rng = rngOf(hash("quests:" + sd + ":" + d));
    const ids = pool(sd, d, rng), used = new Set(), r = roster(sd);
    const n = MIN + Math.floor(rng() * (MAX - MIN + 1)), start = Math.floor(rng() * r.length), list = [];
    for (let i = 0; i < n; i++) {
      const free = ids.filter((id) => !used.has(id)), last = list.length ? list[list.length - 1].kind : null;
      const head = free.slice(0, 12).find((id) => c.items[id].kind !== last) || free[0]; // Geography: vary the kind of favour
      if (!head) break;
      const kind = c.items[head].kind, want = 1 + Math.floor(rng() * QMAX), qs = [];
      ids.forEach((id) => { if (qs.length < want && !used.has(id) && c.items[id].kind === kind) { used.add(id); qs.push(id); } });
      list.push({ id: "q" + i, npc: r[(start + i) % r.length], kind, qs, res: [], done: false, story: Math.floor(rng() * 3), gift: rng() < GIFT_ODDS ? GIFTS[Math.floor(rng() * GIFTS.length)] : null });
    }
    return list;
  }

  /* ---------- words ---------- */
  const STORY = {
    word: { en: [["I'm making a sign for my shop.", "Estoy haciendo un letrero para mi tienda."], ["My pen pal writes to me in English.", "Mi amigo por correspondencia me escribe en inglés."], ["A visitor is coming and I want to surprise them.", "Viene un visitante y lo quiero sorprender."]],
      es: [["I'm writing a menu in Spanish.", ""], ["My neighbour only speaks Spanish.", ""], ["I'm labelling everything in my house in Spanish.", ""]] },
    cap: [["My cousin lives in {p}.", "What's the capital?"], ["I'm mailing a postcard to the capital of {p}.", "Which city is it?"], ["I'm sailing to {p} next week.", "What's its capital called?"]],
    pres: [["Settle a question for me.", ""], ["I'm doing a history crossword.", ""], ["My grandpa quizzed me and I forgot.", ""]],
    flag: [["A boat sailed in flying this flag.", "Whose flag is this?"], ["I found this flag in a bottle on the beach.", "Whose flag is this?"], ["A pen pal sent me this sticker.", "Whose flag is this?"]]
  };
  const TITLE = { word: ["A word, please", "Una palabra, por favor"], cap: ["A capital", ""], pres: ["A president", ""], flag: ["A flag", ""] };
  const title = (q) => { const t = TITLE[q.kind] || TITLE.word; return side() === "es" && q.kind === "word" ? "¿Cómo se dice?" : t[1] ? T(t[0], t[1]) : t[0]; };
  function lead(q) {
    const sd = side();
    if (q.kind === "word") { const s = STORY.word[sd === "es" ? "es" : "en"][q.story % 3]; return s[1] ? T(s[0], s[1]) : s[0]; }
    const s = STORY[q.kind][q.story % 3], first = MEM().catalog().items[q.qs[0]];
    return s[0].replace("{p}", first ? first.prompt : "");
  }
  // The question for item id: { text, sub, img }
  function ask(q, id) {
    const it = MEM().catalog().items[id], sd = side();
    if (q.kind === "word" && sd === "es") return { text: `¿Cómo se dice “${it.prompt}”?`, sub: `How do you say “${it.prompt}” in Spanish?` };
    if (q.kind === "word") return { text: T(`How do you say “${it.prompt}” in English?`, `¿Cómo se dice “${it.prompt}” en inglés?`), sub: "" };
    if (q.kind === "cap") return { text: q.qs.length > 1 && id !== q.qs[0] ? `And the capital of ${it.prompt}?` : `${STORY.cap[q.story % 3][1]}`, sub: q.qs.length > 1 && id !== q.qs[0] ? "" : `The capital of ${it.prompt}` };
    if (q.kind === "flag") return { text: STORY.flag[q.story % 3][1], sub: "", img: it.img };
    return { text: it.prompt, sub: "" };
  }
  // Four answers to tap: the right one and three from the same deck (else the same kind), the same every time it opens.
  function options(q, i) {
    const c = MEM().catalog(), id = q.qs[i], it = c.items[id], rng = rngOf(hash(day_() + side() + q.id + ":" + i));
    const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
    const deck = c.decks.find((d) => d.items.includes(id));
    const near = shuffle((deck ? deck.items : []).filter((x) => x !== id), rng);
    const far = shuffle(Object.keys(c.items).filter((x) => x !== id && c.items[x].kind === it.kind), rng).slice(0, 40);
    const out = [it.answer], seen = new Set([norm(it.answer)]);
    near.concat(far).forEach((x) => { const a = c.items[x] && c.items[x].answer; if (out.length < OPTS && a && !seen.has(norm(a))) { seen.add(norm(a)); out.push(a); } });
    return shuffle(out, rng);
  }
  const day_ = () => app().today();

  /* ---------- answering ---------- */
  const find = (x) => { const d = day(); return d ? d.list.find((q) => q.id === x) || d.list.find((q) => q.npc === x && !q.done) || d.list.find((q) => q.npc === x) || null : null; };
  // One answer to the current question. how: "tap" (one of the options) or "type".
  function answer(qid, v, how) {
    const q = find(qid);
    if (!q || q.done) return null;
    const i = q.res.length, id = q.qs[i], it = MEM().catalog().items[id];
    if (!it) { q.res.push(0); return answer(qid, v, how); }
    const r = how === "tap" ? (String(v) === String(it.answer) ? "ok" : "no") : it.check(String(v == null ? "" : v));
    if (r === "empty") return { r };
    const right = r === "ok" || r === "close" || r === "accent";
    if (!right && r !== "no") return { r: "retry", msg: r }; // "Which Congo?", "Check the spelling?": not a miss, try again
    q.res.push(right ? 1 : 0);
    const C = MEM().core, t0 = SHOWN[q.id], ms = t0 ? Date.now() - t0 : 0;
    C.seen(S().mem = C.fixMem(S().mem), id, { ok: right, ms: ms > 0 && ms < 60000 ? ms : 0, easy: how === "tap", day: day_() });
    SHOWN[q.id] = Date.now();
    const out = { r, right, answer: it.answer, accent: r === "accent" && it.accent ? it.accent(v) : "", close: r === "close", trouble: right ? null : troubleFor(id), last: q.res.length >= q.qs.length };
    if (out.last) out.reward = finish(q);
    app().save();
    fire(out.last ? "done" : "answer", q);
    return out;
  }
  // A finished quest: carrots like practice (1 a day per quest, only with a right answer), friendship, sometimes a gift.
  function finish(q) {
    q.done = true;
    const st = state(), sd = side(), n = q.qs.length, good = q.res.filter(Boolean).length;
    st.count[sd] = (st.count[sd] || 0) + 1;
    const out = { right: good, n, carrots: "", points: 0, gift: null };
    if (good) {
      const lib = L(), pay = lib.learnPay || (root.__poco && root.__poco.carrots && ((t, a) => root.__poco.carrots.payCarrots(t, "again", a)));
      if (pay) out.carrots = pay("quest:" + q.id, good / n);
    }
    const N = NPC(), pts = good === n ? POINTS_ALL : POINTS;
    if (N && typeof N.thank === "function") { try { N.thank(q.npc, pts); out.points = pts; } catch (e) { console.error("quests: thank", e); } }
    if (q.gift && good) {
      const e = app().ECO(), cat = root.ISLAND_CATALOG, item = cat && cat.items.find((x) => x.id === q.gift);
      if (item && (e.inv[item.id] || 0) < (item.max || 1)) { e.inv[item.id] = (e.inv[item.id] || 0) + 1; q.got = item.id; out.gift = item; }
    }
    return out;
  }
  // The Trouble board a missed item can go on (capitals so far), as { key, id, on, title } or null.
  function troubleFor(memId) {
    const TR = root.__poco && root.__poco.trouble;
    if (!TR || !TR.CATS) return null;
    for (const key of Object.keys(TR.CATS)) {
      const cat = TR.CATS[key];
      if (cat.side && cat.side !== side()) continue;
      const row = cat.items().find((x) => cat.mem(x.id) === memId);
      if (row) return { key, id: row.id, on: TR.has(key, row.id), title: cat.title };
    }
    return null;
  }
  function addTrouble(qid, i) {
    const q = find(qid), TR = root.__poco && root.__poco.trouble;
    if (!q || !TR || q.res[i] !== 0) return false;
    const t = troubleFor(q.qs[i]);
    if (!t) return false;
    if (!t.on) TR.add(t.key, [t.id]);
    return true;
  }

  /* ---------- public reads ---------- */
  const stateOf = (q) => (q.done ? "done" : q.res.length ? "started" : "new");
  function forNpc(id) {
    const d = day();
    if (!d) return null;
    const q = d.list.find((x) => x.npc === id && !x.done) || d.list.find((x) => x.npc === id);
    return q ? { id: q.id, npc: q.npc, state: stateOf(q), kind: q.kind, n: q.qs.length, title: title(q) } : null;
  }
  function today() {
    const d = day();
    return d ? d.list.map((q) => ({ id: q.id, npc: q.npc, name: npcName(q.npc), kind: q.kind, n: q.qs.length, state: stateOf(q), right: q.res.filter(Boolean).length, gift: q.got || null })) : [];
  }
  function villagers(ids) {
    const sd = side();
    REG[sd] = (ids || []).map((v) => (typeof v === "string" ? v : v && v.id)).filter(Boolean);
    const d = day(false);
    if (d) { rebind(d, sd); fire("new"); }
    return REG[sd].slice();
  }

  /* ---------- drawings: the floating marker and a villager's face (flat cut paper, like the medals) ---------- */
  function marker(st, size) {
    size = size || 28;
    const c = st === "done" ? ["#00a39a", "#00766f"] : st === "started" ? ["#2b59ff", "#1a3aa8"] : ["#ffc300", "#c99400"];
    const glyph = st === "done" ? `<path d="M10.5 17.5l4 4 8-9" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`
      : st === "started" ? `<circle cx="11" cy="16" r="2.2" fill="#fff"/><circle cx="17" cy="16" r="2.2" fill="#fff"/><circle cx="23" cy="16" r="2.2" fill="#fff"/>`
      : `<rect x="15" y="7.5" width="4.2" height="11" rx="2.1" fill="#2a0a2e"/><circle cx="17.1" cy="23" r="2.4" fill="#2a0a2e"/>`;
    return `<svg class="lq-marker" width="${size}" height="${Math.round(size * 1.15)}" viewBox="0 0 34 39" aria-hidden="true">
      <path d="M18.6 3.5a14 14 0 1 1-6 26.7L8 37.5l1-9a14 14 0 0 1 9.6-25z" fill="#2a0a2e" opacity=".2"/>
      <path d="M17 2a14 14 0 1 1-6 26.7L6.4 36l1-9A14 14 0 0 1 17 2z" fill="${c[0]}" stroke="${c[1]}" stroke-width="2"/>${glyph}</svg>`;
  }
  function face(id) {
    const h = hash(String(id)), tones = ["#f2c7a5", "#d9a27a", "#a86f4c", "#7a4b31", "#f6d3b8"], hair = ["#2a0a2e", "#6b3a1f", "#c26b2b", "#e8c35a", "#9aa3ad"];
    const tone = tones[h % 5], hr = hair[(h >>> 3) % 5], bg = ["#ffe5f1", "#dff7f4", "#fff4cc", "#e5ebff"][(h >>> 6) % 4];
    return `<svg class="lq-face" width="54" height="54" viewBox="0 0 54 54" aria-hidden="true"><circle cx="27" cy="27" r="26" fill="${bg}"/>
      <path d="M10 54c1-10 8-15 17-15s16 5 17 15z" fill="${["#e4007c", "#00a39a", "#2b59ff", "#ff8a00"][(h >>> 9) % 4]}"/>
      <circle cx="27" cy="25" r="11.5" fill="${tone}"/><path d="M15.5 24c0-8 5-13 11.5-13s11.5 5 11.5 13c-3-4-7-6-11.5-6s-8.5 2-11.5 6z" fill="${hr}"/>
      <circle cx="23" cy="27" r="1.6" fill="#2a0a2e"/><circle cx="31" cy="27" r="1.6" fill="#2a0a2e"/><path d="M23.5 31.5q3.5 3 7 0" fill="none" stroke="#2a0a2e" stroke-width="1.6" stroke-linecap="round"/></svg>`;
  }

  /* ---------- the card ---------- */
  let BOX = null, onClose = null;
  function overlay(html) {
    const doc = root.document;
    if (!BOX) {
      BOX = doc.createElement("div");
      BOX.id = "lqBox"; BOX.className = "lq-wrap";
      BOX.addEventListener("click", onTap);
      BOX.addEventListener("submit", (e) => { e.preventDefault(); const inp = BOX.querySelector(".lq-type input"); if (inp) react(BOX.dataset.q, inp.value, "type"); });
    }
    if (!BOX.isConnected) doc.body.appendChild(BOX);
    BOX.innerHTML = `<div class="lq-back" data-lq="close"></div><div class="lq-card" role="dialog" aria-modal="true">${html}</div>`;
    BOX.hidden = false;
  }
  function close() {
    if (BOX) { BOX.hidden = true; BOX.innerHTML = ""; }
    const f = onClose; onClose = null;
    if (f) { try { f(); } catch (e) { console.error(e); } }
  }
  const x = () => `<button class="lq-x" data-lq="close" aria-label="${esc(T("Close", "Cerrar"))}">×</button>`;
  const who = (q) => `<div class="lq-who">${face(q.npc)}<div><b>${esc(npcName(q.npc))}</b><small>${esc(title(q))}</small></div></div>`;
  function open(idOrNpc, o) {
    if (onClose && (!o || o.onClose !== onClose)) { const f = onClose; onClose = null; try { f(); } catch (e) { console.error(e); } }
    onClose = (o && o.onClose) || null;
    const q = find(idOrNpc);
    if (!q) { overlay(`${x()}<p class="lq-bubble">${esc(T("Nothing to ask today. Come back tomorrow!", "Hoy no necesito nada. ¡Vuelve mañana!"))}</p><button class="btn lq-done" data-lq="close">${esc(T("OK", "Va"))}</button>`); return false; }
    if (q.done) { overlay(`${x()}${who(q)}<p class="lq-bubble">${esc(T("Thanks again for your help today!", "¡Gracias otra vez por tu ayuda hoy!"))}</p>${q.got ? gotLine(q.got) : ""}<button class="btn lq-done" data-lq="close">${esc(T("You're welcome", "De nada"))}</button>`); return true; }
    question(q);
    return true;
  }
  function question(q) {
    const i = q.res.length, a = ask(q, q.qs[i]), opts = options(q, i);
    SHOWN[q.id] = Date.now();
    overlay(`${x()}${who(q)}
      <p class="lq-bubble">${i === 0 ? esc(lead(q)) + " " : ""}${q.qs.length > 1 ? `<small class="lq-step">${esc(T(`Question ${i + 1} of ${q.qs.length}`, `Pregunta ${i + 1} de ${q.qs.length}`))}</small>` : ""}</p>
      <div class="lq-q">${a.img ? `<img class="lq-flag" src="${esc(a.img)}" alt="${esc(T("A flag", "Una bandera"))}">` : ""}<b>${esc(a.text)}</b>${a.sub ? `<small>${esc(a.sub)}</small>` : ""}</div>
      <div class="lq-opts">${opts.map((v) => `<button class="lq-opt" data-lq="tap" data-v="${esc(v)}">${esc(v)}</button>`).join("")}</div>
      <button class="lq-link" data-lq="typeit">${esc(T("Type it instead", "Mejor escribirlo"))}</button>
      <form class="lq-type" hidden><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${esc(T("Your answer", "Tu respuesta"))}"><button class="btn small" type="submit">${esc(T("Check", "Revisar"))}</button></form>
      <div class="lq-fb" aria-live="polite"></div>`);
    BOX.dataset.q = q.id;
  }
  function gotLine(id) {
    const cat = root.ISLAND_CATALOG, it = cat && cat.items.find((g) => g.id === id);
    return it ? `<div class="lq-gift"><img src="art/items/${esc(id)}.png" alt="" onerror="this.remove()"><span>${esc(T(`A gift for your island: ${it.en.toLowerCase()}`, `Un regalo para tu isla: ${it.es.toLowerCase()}`))}</span></div>` : "";
  }
  function react(qid, v, how) {
    const q = find(qid);
    if (!q) return;
    const fb = BOX.querySelector(".lq-fb"), i = q.res.length, out = answer(qid, v, how);
    if (!out) return;
    if (out.r === "empty") { fb.innerHTML = `<p class="lq-hint">${esc(T("Type an answer first.", "Primero escribe una respuesta."))}</p>`; return; }
    if (out.r === "retry") { fb.innerHTML = `<p class="lq-hint">${esc(out.msg)}</p>`; const inp = BOX.querySelector(".lq-type input"); if (inp) inp.focus(); return; }
    BOX.querySelectorAll(".lq-opt").forEach((b) => { b.disabled = true; if (b.dataset.v === out.answer) b.classList.add("ok"); else if (how === "tap" && b.dataset.v === String(v)) b.classList.add("no"); });
    BOX.querySelectorAll(".lq-type input, .lq-type button, .lq-link").forEach((b) => { b.disabled = true; });
    const good = [["Yes, that's it! Thank you!", "¡Sí, eso es! ¡Gracias!"], ["Perfect, just what I needed.", "Perfecto, justo lo que necesitaba."], ["You're so smart!", "¡Qué inteligente eres!"]][hash(q.id + i) % 3];
    let html = out.right ? `<p class="lq-yes">${esc(T(good[0], good[1]))}</p>${out.accent ? `<p class="lq-hint">${out.accent}</p>` : out.close ? `<p class="lq-hint">${esc(T("Spelled:", "Se escribe:"))} <b>${esc(out.answer)}</b></p>` : ""}`
      : `<p class="lq-nope">${esc(T("Hmm, I don't think so. It's", "Mmm, creo que no. Es"))} <b>${esc(out.answer)}</b>.</p>${out.trouble ? (out.trouble.on ? `<p class="lq-hint">${esc(T("It's on your Trouble board already.", "Ya está en tu Trouble board."))}</p>` : `<button class="btn alt small lq-tr" data-lq="trouble" data-i="${i}">${esc(T("Add to Trouble board", "Agregar al Trouble board"))}</button>`) : ""}`;
    html += `<button class="btn lq-next" data-lq="${out.last ? "end" : "next"}">${esc(out.last ? T("Finish", "Terminar") : T("Next", "Siguiente"))}</button>`;
    fb.innerHTML = html;
    BOX._reward = out.reward || null;
    const nx = BOX.querySelector(".lq-next"); if (nx && nx.focus) nx.focus();
  }
  function end(q) {
    const r = BOX._reward || { right: q.res.filter(Boolean).length, n: q.qs.length, carrots: "", points: 0, gift: null };
    const line = r.right === r.n ? T("You helped me so much. Thank you, friend!", "Me ayudaste muchísimo. ¡Gracias, amigo!")
      : r.right ? T("Thank you for helping me!", "¡Gracias por ayudarme!") : T("Thanks for trying. Let's practise again another day!", "Gracias por intentarlo. ¡Practiquemos otro día!");
    overlay(`${x()}${who(q)}<p class="lq-bubble">${esc(line)}</p>
      <p class="lq-score">${esc(T(`${r.right} of ${r.n} right`, `${r.right} de ${r.n} bien`))}</p>
      ${r.carrots || ""}${r.points ? `<p class="lq-hearts">${heart()} ${esc(T(`${npcName(q.npc)} likes you more`, `Le caes mejor a ${npcName(q.npc)}`))}</p>` : ""}
      ${r.gift ? gotLine(r.gift.id) : ""}
      <button class="btn lq-done" data-lq="close">${esc(T("You're welcome", "De nada"))}</button>`);
  }
  const heart = () => `<svg width="18" height="16" viewBox="0 0 18 16" aria-hidden="true"><path d="M9 15S1 10 1 5a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 5-8 10-8 10z" fill="#e4007c"/></svg>`;
  function onTap(e) {
    const b = e.target.closest("[data-lq]");
    if (!b || b.disabled) return;
    const k = b.dataset.lq, q = find(BOX.dataset.q || "");
    b.classList.add("tapped");
    if (k === "close") return close();
    if (k === "tap") return react(BOX.dataset.q, b.dataset.v, "tap");
    if (k === "typeit") { const f = BOX.querySelector(".lq-type"); f.hidden = false; b.hidden = true; BOX.querySelector(".lq-opts").classList.add("dim"); const inp = f.querySelector("input"); if (inp.focus) inp.focus(); return; }
    if (k === "trouble") { const okd = addTrouble(BOX.dataset.q, +b.dataset.i); b.outerHTML = `<p class="lq-hint">${esc(okd ? T("Added to your Trouble board.", "Agregado a tu Trouble board.") : T("Couldn't add it.", "No se pudo agregar."))}</p>`; return; }
    if (k === "next" && q) return question(q);
    if (k === "end" && q) return end(q);
    if (k === "go") return open(b.dataset.id);
  }
  // Today's quests as a list: the 2D way in (and the island's notice board).
  function page() {
    const list = today(), sd = side();
    const kind = { word: T("Words", "Palabras"), cap: "Capitals", pres: "Presidents", flag: "Flags" };
    const rows = list.map((q) => `<button class="lq-row ${q.state}" data-lq="go" data-id="${esc(q.id)}">${marker(q.state, 24)}<span><b>${esc(q.name)}</b><small>${esc(sd === "es" && q.kind === "word" ? "Spanish words" : kind[q.kind] || "")} · ${esc(T(`${q.n} ${q.n === 1 ? "question" : "questions"}`, `${q.n} ${q.n === 1 ? "pregunta" : "preguntas"}`))}</small></span><em>${esc(q.state === "done" ? T("Done", "Listo") : q.state === "started" ? T("Keep going", "Sigue") : T("Help", "Ayudar"))}</em></button>`).join("");
    if (onClose) { const f = onClose; onClose = null; try { f(); } catch (e) { console.error(e); } }
    overlay(`${x()}<h3 class="lq-h">${esc(T("Favours for villagers", "Favores para los vecinos"))}</h3>
      <p class="lq-sub">${esc(T("Help with what you're learning. New favours every day.", "Ayuda con lo que estás aprendiendo. Hay favores nuevos cada día."))}</p>
      <div class="lq-list">${rows || `<p class="lq-sub">${esc(T("Nobody needs help yet. Learn a few things first!", "Nadie necesita ayuda todavía. ¡Primero aprende algunas cosas!"))}</p>`}</div>`);
  }

  const API = { forNpc, villagers, open, close, page, today, answer, addTrouble, marker, onChange: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    _: { options, ask, roster, troubleFor, DEFAULT, GIFTS, MIN, MAX, QMAX } };
  if (root) root.POCO_LIFE_QUESTS = API;
})(typeof window !== "undefined" ? window : null);
