/* ONE AT A TIME: something comes up big, you type, say or pick the answer. Three tries, then the answer shows and it comes back a few
   later until it's right. For flags, capitals, words and the presidents' practice.

   solo(game) -> the view play() wants.   game = {
     kind, items (in order), gap (how many later a missed one comes back), wait: [ms after a right answer, ms after a miss]
     ask(item, { again }) -> { label, main, sub, art }      html; art is the picture on the card
     judge(text, item) -> { r: "ok" | "close" | "accent" | "no" | "empty" | "wait", msg }          choices(item) -> [{ text, ok }] instead
     real(text, item) -> { html, free } what a wrong answer really is, meet: who is introduced first (both as in board.js)     slow(item) -> more ms for a told answer with more to read
     hint(item, tries) -> [English, Spanish] after a miss, or null   answer(item, ok) -> { main, art }: what the card turns into
     tools(item) -> element, next to the question           seen(item, first), say(item), id(item), ph, caps, lang, start, voice (see board.js) } */
import { el, esc, t, words, Icon, Button, hush, canListen } from "./deps.js";
import { drill, TRIES } from "./score.js";
import { flip, pop, drop } from "./fx.js";
import { listener } from "./listen.js";
import { notQuite, RIGHT, typed } from "./board.js";
import "./boards.css";

export const solo = (game) => (table) => {
  const root = table.el, D = drill(game.items, game.gap || 3, table.kept, table.by), save = () => table.save({ q: D.q, won: D.won }), wait = game.wait || [1100, 2400], ctl = new AbortController(), signal = ctl.signal;
  root.classList.add("bd", "so", "typing", `so-${game.kind}`);
  let pause = false, right = false, over = false, timer = 0, turn = 0, goNow = null, recent = [], asked = 0;

  const label = el("p.bd-label"), art = el("div.so-art"), who = el("h1.display.so-main"), sub = el("p.so-sub"), tool = el("span.so-tool"), card = el("div.so-card", art, who, sub), msg = el("p.bd-msg", { role: "status" });
  const skip = Button(t("Skip", "Saltar"), () => doSkip(), { kind: "soft", end: Icon("next"), small: true, class: "bd-skip" });
  const inp = el("input.input.bd-in", { type: "text", enterkeyhint: "go", autocomplete: "off", autocapitalize: game.caps || "words", autocorrect: "off", spellcheck: "false", lang: game.lang, placeholder: game.ph || "", "aria-label": game.ph || "Your answer" });
  const mic = game.voice && canListen && el("button.press.icon-btn.bd-mic", { type: "button", "aria-label": "Say it", "aria-pressed": "false" }, Icon("mic"));
  const enter = Button("Enter", () => { check(); if (!pause && !over) inp.focus({ preventScroll: true }); }, { small: true, class: "so-enter" }), show = Button(t("Show me", "Muéstrame"), () => reveal(), { kind: "quiet", small: true, class: "so-show" });
  const type = el("div.bd-type", inp, mic, enter), opts = el("div.so-opts"), foot = el("div.so-foot", type, opts, el("div.so-under", msg, show));
  root.replaceChildren(el("div.bd-row", label, tool, table.count, skip), el("div.so-mid", card), foot);

  const say = (html, tone = "") => { msg.className = "bd-msg " + tone; msg.innerHTML = html || "&nbsp;"; };
  const cur = () => D.cur, id = (x) => game.id?.(x) ?? x.id;
  const face = (a, tone) => { card.classList.remove("ok", "no"); if (tone) card.classList.add(tone); art.innerHTML = a.art || ""; art.hidden = !a.art; who.innerHTML = a.main || ""; who.hidden = !a.main; who.dataset.len = who.textContent.length > 22 ? "l" : who.textContent.length > 12 ? "m" : "s"; sub.innerHTML = a.sub || ""; sub.hidden = !a.sub; };
  function ask(first) {
    pause = false; turn++; root.classList.remove("told"); const q = cur(), a = game.ask(q.item, { again: !!q.seen }), many = game.choices?.(q.item);
    label.innerHTML = a.label; face(a); tool.replaceChildren(...[game.tools?.(q.item)].filter(Boolean));
    if (many) inp.value = ""; // letters typed while the last answer was still up belong to this question
    inp.classList.remove("wrong", "right"); inp.dataset.len = ""; skip.hidden = D.left < 2; show.hidden = false;
    type.hidden = !!many; opts.hidden = !many;
    if (many) opts.replaceChildren(...many.map((c, i) => el("button.press.so-opt", { type: "button", onclick: (e) => choose(c, e.currentTarget, many) }, el("kbd", String(i + 1)), c.text)));
    if (!first) { drop(card); if (!many && asked && !voice?.on()) inp.focus({ preventScroll: true }); }
    asked++;
    game.meet?.hold(q.item, () => { if (root.isConnected && !many && !voice?.on()) inp.focus({ preventScroll: true }); }, first ? 250 : 0);
  }
  function settle(ok) {
    const q = cur(), it = q.item; pause = true; right = ok; const mine = ++turn;
    const { first } = D.done(ok);
    recent.push(game.voice?.name(it)); if (recent.length > 2) recent.shift();
    if (ok) table.ok(card, first, id(it)); else if (!q.tries) table.no(null, id(it));
    save(); game.seen?.(it, first, q); game.say?.(it, ok);
    show.hidden = skip.hidden = true; inp.value = ""; if (ok) inp.classList.add("right"); root.classList.add("told");
    const a = game.answer(it, ok); if (a.flip === false) { face(a, ok ? "ok" : "no"); pop(who, 1.1); } else flip(card, () => { if (turn === mine) face(a, ok ? "ok" : "no"); });
    goNow = () => { clearTimeout(timer); goNow = null; if (!root.isConnected || over) return; if (D.over) { over = true; game.meet?.done(); voice?.off(); inp.blur(); return table.end(); } say(""); ask(); };
    timer = setTimeout(goNow, wait[ok ? 0 : 1] + (game.slow?.(it, ok) || 0));
  }
  const back = () => words("It'll come back in a moment.", "Volverá en un momento.");
  function reveal() { if (pause || over || game.meet?.on()) return; say(back()); settle(false); }
  function doSkip() { if (pause || over || game.meet?.on() || !D.skip()) return; save(); say(""); inp.value = ""; ask(); }
  function miss(said, real = said && game.real?.(said, cur().item)) {
    if (real?.free) { say(real.html, "tip"); return; }
    const lead = real?.html || (said ? esc(said) + "?" : ""), n = D.miss(), it = cur().item; table.no(inp, id(it)); save(); inp.classList.add("wrong"); inp.dataset.len = inp.value.length;
    if (n >= TRIES) { say(real ? `${lead} ${back()}` : back()); return settle(false); }
    say(notQuite(TRIES - n, game.hint?.(it, n), lead), "bad");
  }
  function check() {
    if (pause) { goNow?.(); return; } // Enter goes on now
    if (over || game.meet?.on()) return;
    const v = game.judge(inp.value, cur().item);
    if (v.r === "empty") return;
    if (v.r === "wait") { say(v.msg, "tip"); inp.select(); return; }
    if (v.r === "no") { miss("", game.real?.(inp.value, cur().item)); inp.select(); return; }
    say(v.msg || words(RIGHT[D.n % RIGHT.length], "¡Bien!"), "good"); settle(true);
  }
  function choose(c, b, many) {
    if (pause || over) return;
    [...opts.children].forEach((x, i) => { x.disabled = true; if (many[i].ok) x.classList.add("right"); });
    if (c.ok) { say(words(RIGHT[D.n % RIGHT.length], "¡Bien!"), "good"); return settle(true); }
    b.classList.add("wrong"); D.miss(); table.no(b, id(cur().item)); say(back()); settle(false);
  }
  const voice = !mic ? null : listener({
    match: game.voice.match, alive: () => !over && inp.isConnected, target: () => (pause || over || game.meet?.on() ? null : cur().item), placed: (nm) => recent.includes(nm),
    hit: () => { say(words("Right!", "¡Bien!"), "good"); settle(true); }, miss, reveal, which: (nm) => say(`Which ${esc(nm)}? Say the full name.`, "tip"),
    heard: (x, fin) => say(`I heard “${esc(x.length > 34 ? "…" + x.slice(-34) : x)}”${fin ? ". Try again." : ""}`, "tip"),
    state: (on, why) => { mic.classList.toggle("on", on); mic.setAttribute("aria-pressed", on); inp.placeholder = on ? "Listening…" : game.ph; if (on) { inp.blur(); say(game.voice.ask); } else say(why || ""); }
  });
  mic && mic.addEventListener("click", () => game.voice.set(voice.toggle()));
  typed(inp, check);
  // Typing the next answer already: after a right one it comes up at the first letter. A told answer stays for its time, the letters wait
  inp.addEventListener("input", () => { if (pause && right && inp.value.trim()) goNow?.(); });
  card.addEventListener("click", () => pause && goNow?.());
  document.addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || document.querySelector("dialog[open]") || e.target.tagName === "INPUT") return;
    if (pause && e.key === "Enter" && !e.target.closest?.("button")) { e.preventDefault(); goNow?.(); return; }
    if (pause && right && e.key.length === 1 && e.key !== " ") { goNow?.(); if (!opts.hidden) return; }
    if (!opts.hidden && /^[1-9]$/.test(e.key)) { opts.children[+e.key - 1]?.click(); return; }
    if (opts.hidden && e.key.length === 1 && e.key !== " ") inp.focus();
  }, { signal });
  if (table.kept) game.meet?.had(D.won.map((x) => x[0]));
  if (D.over) { over = true; setTimeout(() => root.isConnected && table.end()); } else { ask(true); say(game.start || ""); }
  if (over) opts.hidden = false; else if (voice && game.voice.on) voice.start(); else if (opts.hidden) setTimeout(() => root.isConnected && inp.focus({ preventScroll: true }), 120);
  return () => { over = true; game.meet?.off(); clearTimeout(timer); voice?.off(); hush(); ctl.abort(); };
};
