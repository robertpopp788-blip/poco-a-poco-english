/* THE BOARD: everything to be found is on screen at once. One engine for presidents, flags and words; what is on the tiles, what is
   asked and what counts as right comes from the game.

   board(game) -> the view play() wants
     mode     "find": something is asked, you press its tile.   "type": one tile is lit, you type (or say) what it is
     hard     false: won tiles stay open.   true: they show for a moment and close again
     cells    the items in board order             queue   the items in the order they are asked
     packs    [3, 2, ...] tiles that stay side by side (cells already in that order)
     tile     { ratio, minW, minH, tall, texts, names, under } how the tiles like to be. texts: what must fit in them.
              names: what a won tile says under its picture (under: the least height of that picture): on a laptop always, on a phone when it fits
              pairs: [[word, meaning]]  what a won tile says: beside a picture when there is room, else over the foot of it
              read: how wide a tile should be on the finished board, which is a page to read: tiles grow for it, and it may scroll
     front(item) / open(item, { tw, th, ok, named }) -> html of a closed / a won tile          alt(item) what a screen reader hears
     ask(item, info) -> { label, main, sub, art }       (type mode: art is the big picture of what is asked, or "")
     meet     who has to be introduced before being asked (meet.js), or null
     real(text, item) -> { html, free } what a wrong answer really is ("That's Iceland"), or null. free: a fair answer, no try is lost
     learned(item) -> html to say when it is found after a mix-up            more(missed) -> element under the finished board
     same(cell, item, isOpen) -> true | false | "a message": this tile is neither right nor a miss
     named(cell, have, item, tries) -> html for "That's ..."               judge(text, item) -> { r: "ok" | "close" | "no" | "empty" | "wait", msg }
     seen(item, ok), say(item), peek(item) -> { img, kicker, title, sub, text, say }
     keys     { type: "number" | "letters", of(item) }   laptop: type the number, or the word's first letters, to reach a tile
     voice    { match, name(item), ask, on, set(on) }    ph: the input's placeholder
     start    the first line under the question   */
import { app, el, esc, t, words, Icon, Button, hush, canListen } from "./deps.js";
import { line, TRIES } from "./score.js";
import { fit, fitText, textHeight, pairHeight, packRows } from "./fit.js";
import { anim, flip, pop, slide, ripple, burst } from "./fx.js";
import { listener } from "./listen.js";
import { peek } from "./peek.js";
import "./boards.css";

const cv = document.createElement("canvas").getContext("2d");
const measure = (family, weight) => { const memo = new Map(); return (s, px) => { const k = s + "|" + px; if (!memo.has(k)) { cv.font = `${weight} ${px}px ${family}`; memo.set(k, cv.measureText(s).width); } return memo.get(k); }; };
const mouse = () => matchMedia("(hover: hover) and (pointer: fine)").matches;
const tries = (k) => [`${k} ${k === 1 ? "try" : "tries"} left.`, `Te queda${k === 1 ? "" : "n"} ${k} ${k === 1 ? "intento" : "intentos"}.`];
export const triesLeft = (k) => words(...tries(k));
/* "Not quite. 2 tries left. It starts with ..."   the whole line in English, then the whole line of help */
export const notQuite = (k, hint, lead) => { const parts = [...(lead ? [] : [["Not quite.", "Casi."]]), tries(k), ...(hint ? [hint] : [])]; return (lead ? lead + " " : "") + words(parts.map((p) => p[0]).join(" "), parts.map((p) => p[1] || "").join(" ").trim()); };
export const RIGHT = ["Right!", "Yes!", "Nice!", "Got it!", "Exactly!"];

/* An answer box: Enter checks. After a miss the wrong answer stays, to be fixed; the first key typed at its end starts a new one. */
export function typed(inp, check) {
  inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); if (!e.repeat) check(); } });
  inp.addEventListener("input", (e) => { if (inp.classList.contains("wrong")) { const n = +inp.dataset.len; if (e.inputType === "insertText" && inp.value.length === n + 1 && inp.selectionStart === inp.value.length) inp.value = inp.value.slice(n); } inp.classList.remove("wrong", "right"); });
}

export const board = (game) => (table) => {
  const { hard } = game, was = table.kept?.cells, cells = was ? was.map((id) => table.by.get(id)) : game.cells, packs = was ? table.kept.packs : game.packs, typing = game.mode === "type", L = line(game.queue, table.kept, table.by), won = new Map((table.kept?.won || []).map(([id, ok]) => [table.by.get(id), !!ok])), T = game.tile, root = table.el, ctl = new AbortController(), signal = ctl.signal;
  root.classList.add("bd", `bd-${game.kind}`, typing ? "typing" : "finding");
  const save = () => table.save({ q: L.q, won: [...won], cells: cells.map(game.id), packs });
  let over = false, extra = null, timers = new Set(), size = { cols: 1, tw: 60, th: 60 }, buffer = "", bufferT = 0;
  const later = (f, ms) => { const id = setTimeout(() => { timers.delete(id); f(); }, ms); timers.add(id); return id; };

  /* ---------- the parts ---------- */
  const label = el("p.bd-label"), who = el("h1.display.bd-who"), sub = el("p.bd-sub"), msg = el("p.bd-msg", { role: "status" }), art = el("div.bd-art");
  const skip = Button(t("Skip", "Saltar"), () => doSkip(), { kind: "soft", end: Icon("next"), small: true, class: "bd-skip" });
  const inp = typing && el("input.input.bd-in", { type: "text", enterkeyhint: "go", autocomplete: "off", autocapitalize: "words", autocorrect: "off", spellcheck: "false", placeholder: game.ph, "aria-label": game.ph });
  const mic = typing && game.voice && canListen && el("button.press.icon-btn.bd-mic", { type: "button", "aria-label": "Say it", "aria-pressed": "false" }, Icon("mic"));
  const show = typing && Button(t("Show me", "Muéstrame"), () => reveal(), { kind: "soft", small: true, class: "bd-show" });
  const ask = el("div.bd-ask", el("div.bd-row", label, table.count, !typing && skip), art, el("div.bd-q", who, sub), typing && el("div.bd-type", inp, mic, show), msg);
  const grid = el("div.bd-grid", { role: "group", "aria-label": game.title }), scroller = el("div.bd-scroll", grid);
  root.replaceChildren(ask, scroller);
  const tiles = new Map();
  let at = 0;
  const tileOf = (item) => { const b = el("button.press.bd-t", { type: "button", "aria-label": game.alt(item) }); b.item = item; const tone = game.tone?.(item); if (tone) b.dataset.tone = tone; b.innerHTML = game.front(item); tiles.set(item, b); return b; };
  if (packs) packs.forEach((n, i) => { const f = el("div.bd-fam", { "data-hue": 1 + (i % 6) }); f.style.setProperty("--n", n); for (let k = 0; k < n; k++) f.append(tileOf(cells[at++])); grid.append(f); });
  else cells.forEach((c) => grid.append(tileOf(c)));

  /* ---------- fitting ---------- */
  const family = getComputedStyle(root).fontFamily, ruler = measure(family, 800), texts = T.texts;
  let tallest = 0, wide = 0, laid = null;
  function layout() {
    const w = scroller.clientWidth, h = scroller.clientHeight; if (!w || !h) return;
    if (w !== wide) { wide = w; tallest = 0; }
    tallest = typing ? Math.max(tallest, h) : h; // the phone's keyboard makes the board scroll, it doesn't shrink the tiles
    const gap = w < 620 ? 6 : 9, padX = 12, padY = 10, room = tallest - 8 - (extra ? 58 : 0);
    const names = T.names && ((tw) => textHeight(T.names, 15, tw - 14, ruler, 1.1) + T.under), pairs = T.pairs && ((tw, loose) => Math.max(pairHeight(T.pairs, 15, tw - 10, ruler, loose) + 9, textHeight(texts, 15, tw - padX, ruler) + padY)), must = names && w >= 700;
    const lay = (need, want = 0, keep = 0) => fit({ keep, n: cells.length, w: w - 2, h: room, gap, ratio: T.ratio, minW: T.minW, minH: T.minH, tall: T.tall, packs, need, want, roomy: app.S?.next?.bigTiles && T.roomy ? { w: T.roomy } : null });
    // Once it is laid out the tiles keep their places: a question that needs another line only makes them a little lower
    const stay = laid && laid.w === w && Math.abs(laid.h - room) < 90 && !over && lay(must ? names : pairs ? (tw) => pairs(tw, true) : texts && ((tw) => textHeight(texts, 15, tw - padX, ruler) + padY), 0, laid.cols);
    if (stay && !stay.scroll) size = stay;
    else if (must) size = lay(names, 118);
    else if (over && (names || T.read)) size = lay(names || ((tw) => (tw < T.read ? Infinity : tw)), names ? 112 : T.read);
    else if (pairs && over) size = lay((tw) => pairs(tw) + (T.pic ? Math.max(52, Math.min(tw * 0.72, 110)) : 4), w < 620 ? 80 : 130); // the page to read: it may scroll
    else if (pairs) { size = T.pic ? lay((tw) => pairs(tw) + 46) : null; if (!size || size.scroll) size = lay(pairs); if (size.scroll) size = lay((tw) => pairs(tw, true)); } // the drawing beside the text, else under it
    else size = lay(texts && ((tw) => textHeight(texts, 15, tw - padX, ruler) + padY));
    if (!stay || stay.scroll) laid = { w, h: room, cols: size.cols };
    // Families of five are too wide for names on a phone: on the finished board each one takes the lines it needs
    const apart = over && packs && names && names(size.tw) > size.th && isFinite(names((w - 28 - gap * 2) / 3)); grid.classList.toggle("apart", !!apart);
    if (apart) { const tw = (w - 28 - gap * 2) / 3; size = { ...size, cols: 3, tw, th: names(tw), scroll: true }; }
    const was = size.named; size.named = !!names && names(size.tw) <= size.th;
    if ((names && was !== size.named) || (T.read && over)) tiles.forEach((b, item) => { if (b.classList.contains("open")) b.innerHTML = game.open(item, { ...size, ok: won.get(item) }); });
    const st = grid.style; if (pairs) grid.classList.toggle("tight", size.th - pairs(size.tw, true) < 45);
    st.setProperty("--cols", size.cols); st.setProperty("--tw", Math.floor(size.tw * 10) / 10 + "px"); st.setProperty("--th", Math.floor(size.th * 10) / 10 + "px"); st.setProperty("--gap", gap + "px");
    if (texts) st.setProperty("--fs", fitText(texts, size.tw - padX, size.th - padY, ruler, { max: 27 }) + "px");
    grid.classList.toggle("scrolls", size.scroll); grid.dataset.size = size.tw >= 150 ? "l" : size.tw >= 92 ? "m" : "s"; grid.classList.toggle("short", size.th < 74);
    if (apart) [...grid.children].forEach((f) => { f.style.gridArea = ""; });
    else if (packs) { const rows = packRows(packs, size.cols), fams = [...grid.children]; rows.forEach((r, y) => { let x = 1; r.forEach((i) => { fams[i].style.gridArea = `${y + 1} / ${x} / auto / span ${packs[i]}`; x += packs[i]; }); }); }
  }
  const ro = new ResizeObserver(layout); ro.observe(scroller);
  // The question's box only grows: a longer sentence makes room once, and the tiles stay put after that
  let tall = 0, tallW = 0;
  // ... and the longest question of a board of words is measured before it starts
  function longest() {
    if (!T.pairs) return 0;
    const now = [who, sub].map((x) => [x, x.innerHTML, x.hidden]); let most = 0; ask.style.minHeight = "";
    game.queue.forEach((q) => { const a = game.ask(q, { won, cells }); who.innerHTML = a.main || ""; sub.innerHTML = a.sub || ""; sub.hidden = !a.sub; most = Math.max(most, ask.offsetHeight); });
    now.forEach(([x, html, hid]) => { x.innerHTML = html; x.hidden = hid; }); return most;
  }
  const steady = () => { if (typing || over) return; if (tallW !== root.clientWidth) { tallW = root.clientWidth; tall = longest(); } ask.style.minHeight = ""; tall = Math.max(tall, ask.offsetHeight); ask.style.minHeight = tall + "px"; };

  /* ---------- asking ---------- */
  const say = (html, tone = "") => { msg.className = "bd-msg " + tone; msg.innerHTML = html || "&nbsp;"; };
  const cur = () => L.cur;
  const lit = () => grid.querySelectorAll(".now, .hint").forEach((x) => x.classList.remove("now", "hint"));
  const toView = (b, quick) => { if (!b) return; const r = b.getBoundingClientRect(), s = scroller.getBoundingClientRect(); if (r.top < s.top + 4 || r.bottom > s.bottom - 4) scroller.scrollBy({ top: r.top - s.top - (s.height - r.height) / 2, behavior: quick || app.calm() ? "auto" : "smooth" }); };
  // Somebody can own two tiles (a president with two terms): the hint is the one still closed
  const rightTile = () => { const it = cur().item; return cells.find((c) => !won.has(c) && game.same(c, it, false) === true) || it; };
  function next(first) {
    lit(); if (L.over) return;
    const q = cur(), a = game.ask(q.item, { won, cells });
    label.innerHTML = a.label; who.innerHTML = a.main || ""; who.hidden = !a.main; sub.innerHTML = a.sub || ""; sub.hidden = !a.sub;
    if (typing) { art.innerHTML = a.art || ""; inp.value = ""; inp.classList.remove("wrong"); inp.dataset.len = ""; const b = tiles.get(q.item); b.classList.add("now"); later(() => { if (!L.over && cur() === q) toView(b, first); }, first ? 0 : game.jumps ? 650 : 60); if (a.art && !first) pop(art, 1.05); }
    else { skip.hidden = L.left < 2; if (!first) slide(who); glow(); }
    steady();
    game.meet?.hold(q.item, () => { if (root.isConnected && inp && !(voice && voice.on())) inp.focus({ preventScroll: true }); }, first ? 250 : 1000);
  }
  function glow() {
    if (typing || cur().tries < TRIES) return;
    const b = tiles.get(rightTile()); b.classList.add("hint"); say(words("It's the glowing one. Press it.", "Es la que brilla. Tócala."), "tip"); toView(b);
  }
  function doSkip() { if (over || game.meet?.on() || !L.skip()) return; save(); say(""); next(); if (inp) inp.focus(); }

  /* ---------- opening tiles ---------- */
  const face = (b, item, ok) => { b.innerHTML = game.open(item, { ...size, ok }); b.classList.add("open", ok ? "ok" : "help"); };
  const close = (b, item) => { b.classList.remove("open", "ok", "help"); b.innerHTML = game.front(item); };
  function place(cell, ok) {
    const b = tiles.get(cell); won.set(cell, ok); L.place(ok, cell); buffer = "";
    table.ok(b, ok, game.id?.(cell)); save(); game.seen(cell, ok); lit();
    b.style.zIndex = 2; flip(b, () => face(b, cell, ok)); later(() => { b.style.zIndex = ""; }, 460);
    b.setAttribute("aria-label", `${game.alt(cell, true)}, done`);
    if (hard) later(() => { if (!over) flip(b, () => close(b, cell), { back: true }); }, ok ? 950 : 1700);
    game.say?.(cell);
    if (L.over) return finish();
    next();
  }
  function press(b, typed) { // typed: reached by its number or its letters, so nothing may come between it and the next one
    const c = b.item; buffer = "";
    if (over) return peek(game.peek(c));
    if (game.meet?.on()) return;
    if (typing) { if (won.has(c) && !hard) peek(game.peek(c)); else inp.focus(); return; }
    const q = cur(), same = game.same(c, q.item, won.has(c));
    if (won.has(c) && !hard) { if (!typed) return peek(game.peek(c)); say(typeof same === "string" ? same : `${game.named(c, true)} ${words("You have it already.", "Ya la tienes.")}`, "tip"); pop(b, 1.04); return; }
    if (typeof same === "string") { say(same); pop(b, 1.04); return; }
    if (same && !won.has(c)) { const ok = !q.tries, x = !ok && game.learned?.(c); say(words(RIGHT[L.n % RIGHT.length], "¡Bien!") + (x ? " " + x : ""), "good"); return place(c, ok); }
    L.miss(); table.no(b, game.id?.(q.item)); save(); b.classList.add("no"); later(() => b.classList.remove("no"), 620);
    if (q.tries >= TRIES) glow(); else say(`${game.named(c, false, q.item, q.tries)} ${triesLeft(TRIES - q.tries)}`, "bad");
  }
  grid.addEventListener("click", (e) => { const b = e.target.closest(".bd-t"); if (b) press(b); });

  /* ---------- typing and saying ---------- */
  function reveal() { if (over || L.over || game.meet?.on()) return; const it = cur().item; say(game.was(it), "tip"); place(it, false); if (!(voice && voice.on())) inp.focus({ preventScroll: true }); }
  function miss(said, real = said && game.real?.(said, cur().item)) {
    if (real?.free) { say(real.html, "tip"); return; }
    const lead = real?.html || (said ? esc(said) + "?" : "");
    L.miss(); table.no(inp, game.id?.(cur().item)); save(); inp.classList.add("wrong"); inp.dataset.len = inp.value.length;
    if (cur().tries >= TRIES) { const was = game.was(cur().item); reveal(); if (real) say(`${lead} ${was}`, "tip"); return; }
    say(notQuite(TRIES - cur().tries, null, lead), "bad");
  }
  function check() {
    if (over || L.over || game.meet?.on()) return;
    const it = cur().item, v = game.judge(inp.value, it);
    if (v.r === "empty") return;
    if (v.r === "wait") { say(v.msg, "tip"); inp.select(); return; }
    if (v.r === "no") { miss("", game.real?.(inp.value, it)); inp.select(); return; }
    say(v.msg || words(RIGHT[L.n % RIGHT.length], "¡Bien!"), "good"); place(it, !cur().tries);
  }
  const voice = typing && game.voice && listener({
    match: game.voice.match, alive: () => !over && inp.isConnected, target: () => (over || L.over || game.meet?.on() ? null : cur().item), placed: (nm) => [...won.keys()].some((c) => game.voice.name(c) === nm),
    hit: () => { say(words("Right!", "¡Bien!"), "good"); place(cur().item, !cur().tries); }, miss, reveal, which: (nm) => say(`Which ${esc(nm)}? Say the full name.`, "tip"),
    heard: (x, fin) => say(`I heard “${esc(x.length > 34 ? "…" + x.slice(-34) : x)}”${fin ? ". Try again." : ""}`, "tip"),
    state: (on, why) => { mic.classList.toggle("on", on); mic.setAttribute("aria-pressed", on); inp.placeholder = on ? "Listening…" : game.ph; if (on) { inp.blur(); say(game.voice.ask); } else say(why || ""); }
  });
  if (mic && !voice) mic.remove(); else if (mic) mic.addEventListener("click", () => game.voice.set(voice.toggle()));
  if (inp) typed(inp, check);

  /* ---------- the keyboard on a laptop: arrows walk the tiles, a number or a word's letters go straight to one ---------- */
  function walk(dx, dy) {
    const all = [...tiles.values()], a = document.activeElement, here = all.includes(a) ? a.getBoundingClientRect() : null;
    if (!here) return (all.find((b) => !b.classList.contains("open")) || all[0]).focus();
    const cx = here.left + here.width / 2, cy = here.top + here.height / 2; let best = null, bd = 1e9;
    all.forEach((b) => { if (b === a) return; const r = b.getBoundingClientRect(), x = r.left + r.width / 2 - cx, y = r.top + r.height / 2 - cy, along = x * dx + y * dy, off = Math.abs(x * dy) + Math.abs(y * dx); if (along < 6) return; const d = along + off * 3; if (d < bd) { bd = d; best = b; } });
    if (best) { best.focus({ preventScroll: true }); toView(best); }
  }
  let found = null; // the tile the typed number or letters lead to
  function reach() {
    const K = game.keys, b = buffer; found = cells.find((c) => (K.type === "number" ? K.of(c) === b : K.of(c).startsWith(b) && !(won.has(c) && !hard))) || null;
    if (found) { const x = tiles.get(found); x.focus({ preventScroll: true }); toView(x); }
    return found;
  }
  const keys = (e) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || document.querySelector("dialog[open]") || e.target.tagName === "INPUT") return;
    const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (dir) { e.preventDefault(); walk(...dir); return; }
    if (over && e.key === "Enter") { e.preventDefault(); return; } // one Enter too many after the last answer opens nothing
    if (over || typing) { if (typing && !over && e.key.length === 1) inp.focus(); return; }
    if (e.key === "/") { e.preventDefault(); doSkip(); return; }
    const K = game.keys;
    if (e.key === "Enter") { // what was typed is pressed, and the next number starts clean; holding the key down is one press
      if (e.repeat) { e.preventDefault(); return; }
      if (!buffer) return;
      e.preventDefault(); const hit = found, was = buffer; buffer = "";
      if (hit) press(tiles.get(hit), true); else say(K.type === "number" ? `There's no ${esc(was)} here.` : words("No word starts like that.", "Ninguna empieza así."), "tip");
      return;
    }
    if (e.key === "Escape" || e.key === " " || e.key === "Tab") { buffer = ""; return; }
    if (e.key === "Backspace" && buffer) { buffer = buffer.slice(0, -1); if (buffer) reach(); return; }
    const fits = K && (K.type === "number" ? /^\d$/ : /^\p{L}$/u).test(e.key);
    if (!fits) return;
    clearTimeout(bufferT); bufferT = setTimeout(() => { buffer = ""; }, 1600); buffer += e.key.toLowerCase();
    if (!reach() && buffer.length > 1) { buffer = e.key.toLowerCase(); reach(); }
  };
  document.addEventListener("keydown", keys, { signal });

  /* The phone's keyboard came up or went away: keep the lit tile in sight */
  if (typing) globalThis.visualViewport?.addEventListener("resize", () => { if (!L.over) later(() => toView(tiles.get(cur().item), true), 80); }, { signal });

  /* ---------- the finish: every tile opens, the board ripples, and it stays to be read until you go on ---------- */
  function finish() {
    over = true; game.meet?.done(); voice && voice.off(); inp && inp.blur();
    const pct = Math.round((L.clean / L.total) * 100);
    later(() => {
      root.classList.add("done"); lit(); grid.classList.add("finished");
      label.innerHTML = words("Board complete", "Tablero completo"); who.hidden = false; who.innerHTML = `<b class="num">${pct}%</b>`; sub.innerHTML = words(`${L.clean} of ${L.total} first try`, `${L.clean} de ${L.total} a la primera`); sub.hidden = false; say(""); art.innerHTML = ""; table.count.hidden = true; ask.style.minHeight = ""; skip.hidden = true; ask.querySelector(".bd-type")?.remove();
      extra = game.more?.(); if (extra) { scroller.append(extra); grid.classList.add("on"); }
      scroller.scrollTo({ top: 0 }); layout();
      const all = [...tiles.values()], ms = ripple(all, size.cols, (b, i, d = 0) => { if (!b.classList.contains("open")) later(() => face(b, b.item, won.get(b.item)), d + 160); });
      pop(who, 1.15);
      if (pct >= 90) later(() => { burst(who, { n: 24, far: 190 }); }, ms * 0.7);
      let gone = false; ask.append(Button(t("Continue", "Seguir"), () => go(), { small: true, end: Icon("next"), id: "on" })); const go = () => { if (gone || !root.isConnected) return; gone = true; table.end(); };
      later(() => { ask.addEventListener("click", go); document.addEventListener("keydown", (e) => { if (e.key === "Enter" && !document.querySelector("dialog[open]")) { e.preventDefault(); go(); } }, { signal }); }, 500);
    }, hard ? 700 : 560);
  }

  if (table.kept && !hard) won.forEach((ok, c) => { const b = tiles.get(c); face(b, c, ok); b.setAttribute("aria-label", `${game.alt(c, true)}, done`); });
  if (table.kept) game.meet?.had([...won.keys()]);
  next(true); layout();
  if (L.over) finish(); // left on the finished board: it is still there to be read
  anim(grid, [{ opacity: 0 }, { opacity: 1 }], { duration: 260 });
  if (!L.over && (typing || cur().tries < TRIES)) say(typing ? game.start || "" : mouse() && game.keys ? (game.keys.type === "number" ? "Click his number, or type it and press Enter." : words("Click the word, or type its first letters and press Enter.", "Haz clic en la palabra, o escribe sus primeras letras y presiona Enter.")) : game.start || "");
  document.fonts?.ready.then(() => { if (root.isConnected) layout(); });
  if (typing && !L.over) { if (voice && game.voice.on) voice.start(); else later(() => inp.focus({ preventScroll: true }), 120); }
  return () => { over = true; game.meet?.off(); timers.forEach(clearTimeout); ro.disconnect(); voice && voice.off(); hush(); ctl.abort(); };
};
