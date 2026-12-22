/* THE BOARD: everything to be found is on screen at once. One engine for presidents, flags and words; what is on the tiles, what is
   asked and what counts as right comes from the game.

   playBoard(host, ctx, game) -> cleanup
     mode     "find": something is asked, you press its tile.   "type": one tile is lit, you type (or say) what it is
     hard     false: won tiles stay open.   true: they show for a moment and close again
     cells    the items in board order             queue   the items in the order they are asked
     packs    [3, 2, ...] tiles that stay side by side (cells already in that order)
     tile     { ratio, minW, minH, tall, texts(font) } how the tiles like to be; texts: what must fit in them
     front(item) / open(item, size) -> html of a closed / a won tile          alt(item) what a screen reader hears
     ask(item, info) -> { label, main, sub, art }       (type mode: art is the big picture of what is asked, or "")
     same(cell, item, isOpen) -> true | false | "a message": this tile is neither right nor a miss
     named(cell) -> html for "That's ..."               judge(text, item) -> { r: "ok" | "close" | "no" | "empty" | "wait", msg }
     seen(item, ok), say(item), peek(item) -> { img, kicker, title, sub, text, say }
     keys     { type: "number" | "letters", of(item) }   laptop: type the number, or the word's first letters, to reach a tile
     voice    { match, name(item), ask, on, set(on) }    ph: the input's placeholder
     end({ clean, total, missed, secs, streak, marks })  */
import { app, el, esc, words, Icon, IconButton, Button, hush } from "./deps.js";
import { line, TRIES } from "./score.js";
import { fit, fitText, textHeight, packRows } from "./fit.js";
import { shell } from "./shell.js";
import { anim, flip, pop, slide, ripple, burst } from "./fx.js";
import { listener } from "./listen.js";
import { peek } from "./peek.js";
import "./boards.css";

const cv = document.createElement("canvas").getContext("2d");
const measure = (family, weight) => { const memo = new Map(); return (s, px) => { const k = s + "|" + px; if (!memo.has(k)) { cv.font = `${weight} ${px}px ${family}`; memo.set(k, cv.measureText(s).width); } return memo.get(k); }; };
const mouse = () => matchMedia("(hover: hover) and (pointer: fine)").matches;
export const triesLeft = (k) => words(`${k} ${k === 1 ? "try" : "tries"} left.`, `Te queda${k === 1 ? "" : "n"} ${k} ${k === 1 ? "intento" : "intentos"}.`);
export const RIGHT = ["Right!", "Yes!", "Nice!", "Got it!", "Exactly!"];

export function playBoard(host, ctx, game) {
  const { cells, hard, packs } = game, typing = game.mode === "type", L = line(game.queue), won = new Map(), t0 = Date.now(), T = game.tile;
  const sh = shell(host, ctx, { total: L.total, chip: game.title, cls: `bd-${game.kind} ${typing ? "typing" : "finding"}` });
  let over = false, timers = new Set(), size = { cols: 1, tw: 60, th: 60 }, buffer = "", bufferT = 0;
  const later = (f, ms) => { const id = setTimeout(() => { timers.delete(id); f(); }, ms); timers.add(id); return id; };

  /* ---------- the parts ---------- */
  const label = el("p.bd-label"), who = el("h1.display.bd-who"), sub = el("p.bd-sub"), msg = el("p.bd-msg", { role: "status" }), art = el("div.bd-art");
  const skip = Button({ label: words1("Skip", "Saltar"), end: Icon("next"), small: true, class: "bd-skip", onClick: () => doSkip() });
  const inp = typing && el("input.input.bd-in", { type: "text", enterKeyHint: "go", autocomplete: "off", autocapitalize: "words", autocorrect: "off", spellcheck: false, placeholder: game.ph, "aria-label": game.ph });
  const mic = typing && game.voice && el("button.press.icon-btn.bd-mic", { type: "button", ariaLabel: "Say it", "aria-pressed": "false" }, Icon("mic"));
  const show = typing && Button({ label: words1("Show me", "Muéstrame"), small: true, class: "bd-show", onClick: () => reveal() });
  const ask = el("div.bd-ask", el("div.bd-row", label, sh.streak, !typing && skip), art, el("div.bd-q", who, sub), typing && el("div.bd-type", inp, mic, show), msg);
  const grid = el("div.bd-grid", { role: "group", ariaLabel: game.title }), scroller = el("div.bd-scroll", grid);
  sh.body.replaceChildren(ask, scroller);
  const tiles = new Map();
  let at = 0;
  const tileOf = (item) => { const b = el("button.press.bd-t", { type: "button", ariaLabel: game.alt(item) }); b.item = item; b.innerHTML = game.front(item); tiles.set(item, b); return b; };
  if (packs) packs.forEach((n, i) => { const f = el("div.bd-fam", { "data-hue": 1 + (i % 6) }); f.style.setProperty("--n", n); for (let k = 0; k < n; k++) f.append(tileOf(cells[at++])); grid.append(f); });
  else cells.forEach((c) => grid.append(tileOf(c)));

  /* ---------- fitting ---------- */
  const family = getComputedStyle(sh.stage).fontFamily, ruler = measure(family, 800), texts = T.texts;
  let tallest = 0, wide = 0;
  function layout() {
    const w = scroller.clientWidth, h = scroller.clientHeight; if (!w || !h) return;
    if (w !== wide) { wide = w; tallest = 0; }
    tallest = Math.max(tallest, h); // the phone's keyboard makes the board scroll, it doesn't shrink the tiles
    const gap = w < 620 ? 6 : 9, padX = 12, padY = 10, room = tallest - 8;
    size = fit({ n: cells.length, w: w - 2, h: room, gap, ratio: T.ratio, minW: T.minW, minH: T.minH, tall: T.tall, packs, need: texts && ((tw) => textHeight(texts, 15, tw - padX, ruler) + padY), roomy: app.S?.next?.bigTiles && T.roomy ? { w: T.roomy } : null });
    const st = grid.style;
    st.setProperty("--cols", size.cols); st.setProperty("--tw", Math.floor(size.tw * 10) / 10 + "px"); st.setProperty("--th", Math.floor(size.th * 10) / 10 + "px"); st.setProperty("--gap", gap + "px");
    if (texts) st.setProperty("--fs", fitText(texts, size.tw - padX, size.th - padY, ruler, { max: 27 }) + "px");
    grid.classList.toggle("scrolls", size.scroll); grid.dataset.size = size.tw >= 150 ? "l" : size.tw >= 92 ? "m" : "s"; grid.classList.toggle("short", size.th < 74);
    if (packs) { const rows = packRows(packs, size.cols), fams = [...grid.children]; rows.forEach((r, y) => { let x = 1; r.forEach((i) => { fams[i].style.gridArea = `${y + 1} / ${x} / auto / span ${packs[i]}`; x += packs[i]; }); }); }
  }
  const ro = new ResizeObserver(layout); ro.observe(scroller);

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
    sh.progress(L.n);
  }
  function glow() {
    if (typing || cur().tries < TRIES) return;
    const b = tiles.get(rightTile()); b.classList.add("hint"); say(words("It's the glowing one. Press it.", "Es la que brilla. Tócala."), "tip"); toView(b);
  }
  function doSkip() { if (over || !L.skip()) return; say(""); next(); if (inp) inp.focus(); }

  /* ---------- opening tiles ---------- */
  const face = (b, item, ok) => { b.innerHTML = game.open(item, { ...size, ok }); b.classList.add("open", ok ? "ok" : "help"); };
  const close = (b, item) => { b.classList.remove("open", "ok", "help"); b.innerHTML = game.front(item); };
  function place(cell, ok) {
    const b = tiles.get(cell); won.set(cell, ok); L.place(ok, cell);
    game.seen(cell, ok); sh.ok(b, ok); lit();
    b.style.zIndex = 2; flip(b, () => face(b, cell, ok)); later(() => { b.style.zIndex = ""; }, 460);
    b.setAttribute("aria-label", `${game.alt(cell, true)}, done`);
    if (hard) later(() => { if (!over) flip(b, () => close(b, cell), { back: true }); }, ok ? 950 : 1700);
    game.say?.(cell);
    if (L.over) return finish();
    next();
  }
  function press(b) {
    const c = b.item;
    if (over) return peek(game.peek(c));
    if (typing) { if (won.has(c) && !hard) peek(game.peek(c)); else inp.focus(); return; }
    const q = cur(), same = game.same(c, q.item, won.has(c));
    if (won.has(c) && !hard) return peek(game.peek(c));
    if (typeof same === "string") { say(same); pop(b, 1.04); return; }
    if (same && !won.has(c)) { const ok = !q.tries; say(words(RIGHT[L.n % RIGHT.length], "¡Bien!"), "good"); return place(c, ok); }
    L.miss(); sh.no(b); b.classList.add("no"); later(() => b.classList.remove("no"), 620);
    if (q.tries >= TRIES) glow(); else say(`${game.named(c)} ${triesLeft(TRIES - q.tries)}`, "bad");
  }
  grid.addEventListener("click", (e) => { const b = e.target.closest(".bd-t"); if (b) press(b); });

  /* ---------- typing and saying ---------- */
  function reveal() { if (over || L.over) return; const it = cur().item; say(game.was(it), "tip"); place(it, false); if (!(voice && voice.on())) inp.focus({ preventScroll: true }); }
  function miss(said) {
    L.miss(); sh.no(inp); inp.classList.add("wrong"); inp.dataset.len = inp.value.length;
    if (cur().tries >= TRIES) return reveal();
    say(`${said ? esc(said) + "? " : ""}${words("Not quite.", "Casi.")} ${triesLeft(TRIES - cur().tries)}`, "bad");
  }
  function check() {
    if (over || L.over) return;
    const it = cur().item, v = game.judge(inp.value, it);
    if (v.r === "empty") return;
    if (v.r === "wait") { say(v.msg, "tip"); inp.select(); return; }
    if (v.r === "no") { miss(); inp.select(); if (v.msg && cur()?.item === it) say(`${v.msg} ${triesLeft(TRIES - cur().tries)}`, "bad"); return; }
    say(v.msg || words(RIGHT[L.n % RIGHT.length], "¡Bien!"), "good"); place(it, !cur().tries);
  }
  const voice = typing && game.voice && listener({
    match: game.voice.match, alive: () => !over && inp.isConnected, target: () => (over || L.over ? null : cur().item), placed: (nm) => [...won.keys()].some((c) => game.voice.name(c) === nm),
    hit: () => { say(words("Right!", "¡Bien!"), "good"); place(cur().item, !cur().tries); }, miss, reveal, which: (nm) => say(`Which ${esc(nm)}? Say the full name.`, "tip"),
    heard: (x, fin) => say(`I heard “${esc(x.length > 34 ? "…" + x.slice(-34) : x)}”${fin ? ". Try again." : ""}`, "tip"),
    state: (on, why) => { mic.classList.toggle("on", on); mic.setAttribute("aria-pressed", on); inp.placeholder = on ? "Listening…" : game.ph; if (on) { inp.blur(); say(game.voice.ask); } else say(why || ""); }
  });
  if (mic && !voice) mic.remove(); else if (mic) mic.addEventListener("click", () => game.voice.set(voice.toggle()));
  if (inp) {
    inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); check(); } });
    // After a miss the wrong answer stays, to be fixed; the first key typed at its end starts a new one
    inp.addEventListener("input", (e) => { if (inp.classList.contains("wrong")) { const n = +inp.dataset.len; if (e.inputType === "insertText" && inp.value.length === n + 1 && inp.selectionStart === inp.value.length) inp.value = inp.value.slice(n); } inp.classList.remove("wrong"); });
  }

  /* ---------- the keyboard on a laptop: arrows walk the tiles, a number or a word's letters go straight to one ---------- */
  function walk(dx, dy) {
    const all = [...tiles.values()], a = document.activeElement, here = all.includes(a) ? a.getBoundingClientRect() : null;
    if (!here) return (all.find((b) => !b.classList.contains("open")) || all[0]).focus();
    const cx = here.left + here.width / 2, cy = here.top + here.height / 2; let best = null, bd = 1e9;
    all.forEach((b) => { if (b === a) return; const r = b.getBoundingClientRect(), x = r.left + r.width / 2 - cx, y = r.top + r.height / 2 - cy, along = x * dx + y * dy, off = Math.abs(x * dy) + Math.abs(y * dx); if (along < 6) return; const d = along + off * 3; if (d < bd) { bd = d; best = b; } });
    if (best) { best.focus({ preventScroll: true }); toView(best); }
  }
  const keys = (e) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || document.querySelector("dialog[open]") || e.target.tagName === "INPUT") return;
    const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (dir) { e.preventDefault(); walk(...dir); return; }
    if (over || typing) { if (typing && !over && e.key.length === 1) inp.focus(); return; }
    if (e.key === "/") { e.preventDefault(); doSkip(); return; }
    const K = game.keys, fits = K && (K.type === "number" ? /^\d$/ : /^\p{L}$/u).test(e.key);
    if (!fits) return;
    clearTimeout(bufferT); bufferT = setTimeout(() => { buffer = ""; }, 1100); buffer += e.key.toLowerCase();
    const find = (b) => cells.find((c) => (K.type === "number" ? K.of(c) === b : K.of(c).startsWith(b) && !(won.has(c) && !hard)));
    let hit = find(buffer); if (!hit && buffer.length > 1) { buffer = e.key.toLowerCase(); hit = find(buffer); }
    if (hit) { const b = tiles.get(hit); b.focus({ preventScroll: true }); toView(b); }
  };
  document.addEventListener("keydown", keys, { signal: ctx.signal });

  /* A phone's keyboard covers the page instead of resizing it: keep the stage in the part you can see. */
  const vv = globalThis.visualViewport, seat = () => { const kb = innerHeight - vv.height > 120; sh.stage.classList.toggle("kb", kb); sh.stage.style.height = kb ? vv.height + "px" : ""; sh.stage.style.top = kb ? vv.offsetTop + "px" : ""; if (kb && typing && !L.over) later(() => toView(tiles.get(cur().item), true), 60); };
  if (vv && typing) { vv.addEventListener("resize", seat, { signal: ctx.signal }); vv.addEventListener("scroll", seat, { signal: ctx.signal }); }

  /* ---------- the finish: every tile opens, the board ripples, and the last thing you see is your finished board ---------- */
  function finish() {
    over = true; voice && voice.off(); inp && inp.blur(); sh.progress(L.n);
    const total = L.total, clean = L.clean, pct = Math.round((clean / total) * 100), secs = Math.round((Date.now() - t0) / 1000), out = { clean, total, missed: L.missed, secs, streak: sh.run.best, marks: cells.map((c) => won.get(c)) };
    later(() => {
      sh.over(pct); sh.stage.classList.add("done"); lit(); grid.classList.add("finished");
      label.innerHTML = words("Board complete", "Tablero completo"); who.hidden = false; who.innerHTML = `<b class="num">0%</b>`; sub.innerHTML = ""; sub.hidden = true; say(""); art.innerHTML = ""; sh.streak.hidden = true; skip.hidden = true; ask.querySelector(".bd-type")?.remove();
      scroller.scrollTo({ top: 0 }); layout();
      const all = [...tiles.values()], ms = ripple(all, size.cols, (b, i, d = 0) => { if (!b.classList.contains("open")) later(() => face(b, b.item, won.get(b.item)), d + 160); });
      const n = who.firstChild, s = performance.now(), up = (now) => { const p = Math.min(1, (now - s) / Math.max(300, ms * 0.8)); n.textContent = Math.round(pct * (1 - Math.pow(1 - p, 2))) + "%"; if (p < 1 && n.isConnected) requestAnimationFrame(up); }; up(s);
      if (pct >= 90) later(() => { burst(who, { n: 24, far: 190 }); }, ms * 0.7);
      let gone = false; const go = () => { if (gone || !sh.stage.isConnected) return; gone = true; game.end(out); };
      later(go, ms + 1100);
      later(() => { ask.addEventListener("click", go); document.addEventListener("keydown", (e) => { if (e.key === "Enter" && !document.querySelector("dialog[open]")) { e.preventDefault(); go(); } }, { signal: ctx.signal }); }, 500);
    }, hard ? 700 : 560);
  }

  layout(); next(true); sh.stage.classList.add("ready");
  anim(grid, [{ opacity: 0 }, { opacity: 1 }], { duration: 260 });
  say(typing ? game.start || "" : mouse() && game.keys ? (game.keys.type === "number" ? "Click its tile, or type the number and press Enter." : words("Click the word, or type its first letters and press Enter.", "Haz clic en la palabra, o escribe sus primeras letras y presiona Enter.")) : game.start || "");
  document.fonts?.ready.then(() => { if (sh.stage.isConnected) { layout(); } });
  if (typing) { if (voice && game.voice.on) voice.start(); else later(() => inp.focus({ preventScroll: true }), 120); }
  return () => { over = true; timers.forEach(clearTimeout); ro.disconnect(); voice && voice.off(); hush(); sh.close(); };
}
/* A button label with its help line, as the kit wants it. */
function words1(en, es) { return app.t(en, es); }
