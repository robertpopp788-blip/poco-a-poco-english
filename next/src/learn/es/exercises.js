/* The Spanish exercises. Each one draws itself on the lesson's stage and calls ctx.done(result) once.
     draw(q, ctx) -> cleanup?     ctx: { body, foot, box, isNew, done(result) }
     result: { ok, hard?, self?, title?, note? (node or text), say? }
   q.it is the content item (es/items.js, content.get("es")). Which exercise an item gets is decided in lessons.js. */
import app from "../../core/app.js";
import content from "../../core/content.js";
import { el, Button, IconButton, Icon, Choice, Word, Meter } from "../../ui/index.js";
import { say, canSpeak, hush } from "../../core/speech.js";
import { checkEs, checkTyped, esWordAnswers, enAnswers, bareEs, ART, scoreSpoken, heardAll, wordsEs } from "./check.js";
import * as I from "./items.js";
import { answerBox, accentWord } from "./typing.js";
import { Mic, selfCheck, canMic } from "./mic.js";
import TR from "../../../../translate.js?core";
import "./es.css";

const listenBtn = (text, slow) => canSpeak && IconButton({ icon: slow ? "slow" : "sound", label: slow ? "Listen slowly" : "Listen", onClick: () => say(text, { slow }) });
const sounds = (text) => (canSpeak ? el("div.es-sounds", listenBtn(text), listenBtn(text, true)) : null);
const auto = (text, ms = 300) => { const t = setTimeout(() => say(text), ms); return () => { clearTimeout(t); hush(); }; };
const task = (text) => el("p.es-task", text);
const es = (text) => el("span", { lang: "es" }, text);
/** Four corners of a painted tile. Only decoration. */
export const corners = () => ["tl", "tr", "br", "bl"].map((c) => el("span.es-corner", { class: c, ariaHidden: "true", html: '<svg viewBox="0 0 60 60"><path class="a" d="M0 0h52C50 30 30 50 0 52z"/><path class="b" d="M0 0h36C35 21 21 35 0 36z"/><path class="c" d="M6 6c14-3 24 2 26 8-7 1-12 3-14 7 5 1 7 5 6 11C14 30 4 20 6 6z"/><circle class="d" cx="11" cy="11" r="5"/></svg>' }));
export const tile = (...kids) => el("div.es-tile", corners(), ...kids);

/** "Yo ___ en una oficina." with its gap as a socket the answer lands in. who lights up the word that decides the answer. */
function sentence(it, { who } = {}) {
  const [a, b] = I.sentenceOf(it).split("___"), gap = el("span.es-gap", { ariaLabel: "blank" });
  const part = (t) => { if (!who) return [t]; const i = t.toLowerCase().indexOf(who.toLowerCase()); return i < 0 ? [t] : [t.slice(0, i), el("b.es-who", t.slice(i, i + who.length)), t.slice(i + who.length)]; };
  const p = el("p.es-sentence", { lang: "es" }, part(a), gap, part(b));
  p.fill = (text, tone = "") => { gap.className = "es-gap full " + tone; gap.replaceChildren(text); gap.removeAttribute("aria-label"); };
  p.gap = gap;
  return p;
}
const tip = (it, open) => el("details.es-tip", { open: !!open }, el("summary", Icon("bulb"), el("b", it.topic)), el("p", it.tip));
/** Moves a tile's picture from where it was tapped to where it lands. */
function fly(from, to, then) {
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
  if (app.calm() || !from.animate) return then();
  const x = b.left + b.width / 2 - a.left - a.width / 2, y = b.top + b.height / 2 - a.top - a.height / 2;
  from.animate([{ translate: "0 0" }, { translate: `${x}px ${y}px`, scale: 0.86 }], { duration: 230, easing: "cubic-bezier(.3,.7,.3,1)" }).finished.then(then, then);
}
/** Number keys 1-9 press the answers on a laptop. */
function numbers(buttons) {
  const f = (e) => { const b = buttons[+e.key - 1]; if (b && !b.disabled && !e.metaKey && !e.ctrlKey && !/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName)) { e.preventDefault(); b.click(); } };
  addEventListener("keydown", f); return () => removeEventListener("keydown", f);
}
const both = (...fs) => () => fs.forEach((f) => f && f());
const full = (it) => I.cleanFull(it);

/* ---------- grammar ---------- */
/** First sight: the sentence, its rule open, and the tiles that could fill it. */
export function choose(q, ctx) {
  const it = q.it, verb = I.verbOf(it);
  if (verb && verb.ends) return conjugate(q, ctx, verb);
  const s = sentence(it, { who: I.whoOf(it) }), { o, idx } = I.optionSet(it.a[0], it.d);
  let locked = false;
  const btns = o.map((w, i) => Word({ label: es(w), onClick: () => pick(i) }));
  ctx.body.append(task(verb ? `Who does it? Pick the right form of ${verb.inf}` : "Which one fits?"), s, tip(it, q.isNew && !q.retry));
  ctx.foot.append(el("div.es-picks", btns));
  function pick(i) {
    if (locked) return; locked = true; btns.forEach((b) => (b.disabled = true));
    const ok = i === idx;
    fly(btns[i], s.gap, () => {
      btns[i].style.visibility = "hidden"; s.fill(o[i], ok ? "good" : "bad");
      if (!ok) setTimeout(() => s.fill(o[idx], "good"), 620);
      ctx.done({ ok, say: full(it), note: ok ? null : ruleOf(it), answer: full(it) });
    });
  }
  return numbers(btns);
}
const ruleOf = (it) => el("p.es-rule", it.tip);
/** A verb: the stem stays, you pick the ending that belongs to the person. */
export function conjugate(q, ctx, verb = I.verbOf(q.it)) {
  const it = q.it, who = I.whoOf(it), s = sentence(it, { who }), order = I.shuffle(verb.ends.map((e, i) => i));
  const end = el("span.es-end", "?"), big = el("p.es-verb", { lang: "es" }, el("span.es-stem", verb.stem), end);
  let locked = false;
  const btns = order.map((i) => Word({ label: es("-" + verb.ends[i]), ariaLabel: verb.stem + verb.ends[i], onClick: (e) => pick(i, e.currentTarget) }));
  ctx.body.append(task(who ? "Give the verb its ending" : "Which ending fits?"), s, el("div.es-verbbox", el("p.es-inf", { lang: "es" }, verb.inf), big), tip(it, q.isNew && !q.retry));
  ctx.foot.append(el("div.es-picks", btns));
  function pick(i, b) {
    if (locked) return; locked = true; btns.forEach((x) => (x.disabled = true));
    const ok = i === 0, put = (k, tone) => { end.textContent = verb.ends[k]; big.dataset.tone = tone; s.fill(verb.stem + verb.ends[k], tone); };
    fly(b, end, () => { b.style.visibility = "hidden"; put(i, ok ? "good" : "bad"); if (!ok) setTimeout(() => put(0, "good"), 700); ctx.done({ ok, say: full(it), note: ok ? null : ruleOf(it), answer: full(it) }); });
  }
  return numbers(btns);
}
/** Build the sentence from its words. One doesn't belong. */
export function build(q, ctx) {
  const it = q.it, { bank, trap } = I.tilesOf(it), hint = I.hintOf(it), line = el("div.es-line", { lang: "es", ariaLabel: "Your sentence" }), pool = el("div.es-pool", { lang: "es" });
  let built = [], locked = false;
  const check = Button({ label: "Check", kind: "main", wide: true, onClick: () => end() });
  const tiles = new Map(bank.map((t) => [t, Word({ label: t.w, onClick: () => move(t) })]));
  const slots = new Map(bank.map((t) => [t, el("span.es-slot", tiles.get(t))]));
  pool.append(...bank.map((t) => slots.get(t)));
  function move(t) {
    if (locked) return;
    const b = tiles.get(t), a = b.getBoundingClientRect(), up = !built.includes(t);
    if (up) { slots.get(t).style.width = a.width + "px"; built.push(t); line.append(b); } else { built = built.filter((x) => x !== t); slots.get(t).append(b); slots.get(t).style.width = ""; }
    const z = b.getBoundingClientRect();
    if (!app.calm()) b.animate?.([{ translate: `${a.left - z.left}px ${a.top - z.top}px` }, { translate: "0 0" }], { duration: 200, easing: "cubic-bezier(.2,.8,.2,1)" });
    check.disabled = !built.length; line.classList.toggle("empty", !built.length); b.focus({ preventScroll: true });
  }
  function end() {
    if (locked || !built.length) return; locked = true; tiles.forEach((b) => (b.disabled = true)); check.hidden = true;
    const ok = I.builtRight(it, built.map((t) => t.w));
    line.dataset.tone = ok ? "good" : "bad";
    ctx.done({ ok, say: full(it), answer: full(it), note: ok ? trap && el("p", "You left out the trap: ", el("b", es(trap))) : ruleOf(it) });
  }
  line.classList.add("empty"); check.disabled = true;
  const shape = el("p.es-shape", { lang: "es" }, I.sentenceOf(it).replace("___", "_____")), peek = Button({ label: "Show it with a gap", kind: "quiet", onClick: () => peek.replaceWith(shape) });
  ctx.body.append(task(canSpeak ? "Listen, then build it. One word doesn't belong" : "Build the sentence. One word doesn't belong"), canSpeak && sounds(full(it)), hint && el("p.es-hint", "Verb: ", el("b", es(hint))), line, canSpeak ? peek : shape);
  ctx.foot.append(pool, check);
  const key = (e) => { if (e.key === "Enter" && !locked && built.length && !(document.activeElement instanceof HTMLButtonElement)) { e.preventDefault(); e.stopImmediatePropagation(); end(); } else if (e.key === "Backspace" && built.length) move(built[built.length - 1]); };
  addEventListener("keydown", key);
  return both(auto(full(it)), () => removeEventListener("keydown", key));
}
/** Type the missing word. */
export function typeGap(q, ctx) {
  const it = q.it, s = sentence(it, { who: I.whoOf(it) }), hint = I.hintOf(it);
  const box = answerBox({ placeholder: "The missing word", onAnswer: (v) => {
    const r = checkEs(v, it.a); if (r === "empty") return;
    box.lock(); box.input.blur(); box.hidden = true;
    const ok = r !== "no";
    s.fill(ok ? (r === "accent" ? accentWord(v, it.a) : r === "close" ? it.a[0] : v.trim()) : v.trim(), ok ? "good" : "bad");
    if (!ok) setTimeout(() => s.fill(it.a[0], "good"), 700);
    ctx.done({ ok, say: full(it), answer: full(it), ...spelling(r, v, it.a), ...(ok ? {} : { note: ruleOf(it) }) });
  } });
  ctx.body.append(task("Type what's missing"), s, hint && el("p.es-hint", "Verb: ", el("b", es(hint))), tip(it));
  ctx.foot.append(box);
  focusSoon(box.input);
}
const spelling = (r, v, answers) => (r === "accent" ? { title: "Right! Mind the accent", note: el("p", accentWord(v, answers)) } : r === "close" ? { title: "Almost! Check the spelling", note: el("p", el("b", es(answers[0]))) } : {});
const focusSoon = (input) => setTimeout(() => input.isConnected && input.focus({ preventScroll: true }), 60);

/** Say the whole sentence, gap filled. */
export function sayGap(q, ctx) {
  const it = q.it, s = sentence(it, { who: I.whoOf(it) }), hint = I.hintOf(it); let tries = 0;
  const mic = Mic({ lang: "es", hint: "Fill the gap in your head, then say it all", selfLabel: "I can't talk now", onSelf: () => { clear(); drop = build(q, ctx); }, onHeard: (txt) => {
    const { score, words } = scoreSpoken(full(it), txt), gap = it.a.some((a) => heardAll(a, txt)), ok = gap && score >= 0.75;
    if (ok || ++tries >= 2) { mic.off(); mic.el.remove(); s.replaceWith(heardLine(words)); return ctx.done({ ok, say: ok ? null : full(it), answer: full(it), note: ok ? heardNote(txt) : ruleOf(it) }); }
    mic.hint(gap ? "Good word. Now the whole sentence, clearly" : "Look at the gap again, then say it all");
  } });
  let drop = null;
  const clear = () => { ctx.body.replaceChildren(); ctx.foot.replaceChildren(); };
  ctx.body.append(task("Say the whole sentence"), s, hint && el("p.es-hint", "Verb: ", el("b", es(hint))));
  ctx.foot.append(mic.el);
  return () => { mic.off(); drop?.(); };
}
const heardLine = (words) => el("p.es-sentence.heard", { lang: "es" }, words.map(([w, ok]) => [el("button.es-w", { type: "button", class: ok ? "yes" : "no", ariaLabel: `${w}${ok ? "" : ", not heard"}`, onclick: () => say(w, { slow: true }) }, w), " "]));
const heardNote = (txt) => el("p.small", "I heard: ", el("i", es(txt)));

/* ---------- vocabulary ---------- */
let pics = null;
/** The board drawing for a word, found by its English meaning. */
function picOf(it) {
  if (!pics) { pics = new Map(); Object.values(content.get("es")?.boards || {}).forEach((A) => (A.all || [A]).forEach((B) => B.list.forEach((w) => w.pic && pics.set(w.es.toLowerCase(), w.pic)))); }
  const p = enAnswers(it.en).map((x) => pics.get(x.toLowerCase())).find(Boolean); return p ? app.asset(p) : "";
}
const example = (it) => { const c = I.clozeOf(it); return it.ex && el("p.es-ex", { lang: "es" }, c ? [c.split("___")[0], el("b", it.ex.slice(c.indexOf("___"), it.ex.length - (c.length - c.indexOf("___") - 3))), c.split("___")[1]] : it.ex, el("span.help", { lang: "en" }, it.exEn)); };
/** Meet a word, then find it among others straight away. */
export function meet(q, ctx) {
  const it = q.it, pic = picOf(it); let off = auto(it.es);
  ctx.body.append(task("A new word"), tile(pic && el("img.es-pic", { src: pic, alt: "" }), el("p.es-word", { lang: "es" }, it.es), el("p.es-mean", it.en), sounds(it.es)), example(it) || "");
  const b = Button({ label: "Got it", kind: "main", wide: true, onClick: () => { off(); ctx.body.replaceChildren(); ctx.foot.replaceChildren(); off = pick({ ...q, back: true }, ctx); } });
  ctx.foot.append(b); setTimeout(() => b.focus({ preventScroll: true }), 60);
  return () => off && off();
}
const wordCard = (it) => el("div.es-answercard", el("b", es(it.es)), " ", I.plainMeaning(it.en));
/** Four meanings, or (back) four Spanish words. */
export function pick(q, ctx) {
  const it = q.it, back = q.back ?? Math.random() < 0.5, key = back ? "es" : "en", V = content.get("es").vocab, clean = (x) => (back ? x : I.plainMeaning(x));
  const { o, idx } = I.optionSet(clean(it[key]), I.others(V, it, key, 3).map(clean)); let locked = false;
  const btns = o.map((w, i) => Choice({ label: back ? es(w) : w, n: i + 1, onClick: () => { if (locked) return; locked = true; const ok = i === idx; btns.forEach((b, j) => { b.disabled = true; b.mark(j === idx ? "right" : j === i ? "wrong" : "off"); }); ctx.done({ ok, say: it.es, answer: it.es, note: ok ? null : wordCard(it) }); } }));
  ctx.body.append(task(back ? "Which one is" : "What does it mean?"), back ? el("p.es-word.en", I.plainMeaning(it.en)) : el("p.es-word", { lang: "es" }, it.es), !back && sounds(it.es));
  ctx.foot.append(el("div.es-grid", btns));
  return both(numbers(btns), back ? null : auto(it.es));
}
/** Hear it, find it. */
export function hear(q, ctx) {
  const it = q.it, V = content.get("es").vocab, { o, idx } = I.optionSet(it.es, I.others(V, it, "es", 3)); let locked = false;
  const btns = o.map((w, i) => Choice({ label: es(w), n: i + 1, onClick: () => { if (locked) return; locked = true; const ok = i === idx; btns.forEach((b, j) => { b.disabled = true; b.mark(j === idx ? "right" : j === i ? "wrong" : "off"); }); ctx.done({ ok, say: ok ? null : it.es, answer: it.es, note: wordCard(it) }); } }));
  ctx.body.append(task("What do you hear?"), el("div.es-ear", listenBtn(it.es), listenBtn(it.es, true)));
  ctx.foot.append(el("div.es-grid", btns));
  return both(numbers(btns), auto(it.es));
}
const accepted = (it, k) => ((app.S.extra?.[it.id]?.[k]) || []).concat(content.fixes.words[it.id]?.[k] || []);
/** Write the Spanish word (from its meaning, a gap in its example, or by ear), or (mean) its meaning in English. */
export function typeWord(q, ctx, how = "type") {
  const it = q.it, mean = how === "mean", cloze = how === "cloze" && I.clozeOf(it), ear = how === "dictate";
  const answers = mean ? enAnswers(it.en).concat(accepted(it, "en")) : esWordAnswers(it).concat(accepted(it, "es"));
  const box = answerBox({ lang: mean ? "en" : "es", placeholder: mean ? "In English" : "In Spanish", onAnswer: (v) => {
    const r = mean ? checkTyped(v, answers, true) : checkEs(v, answers); if (r === "empty") return;
    box.lock(); box.hidden = true; box.input.blur(); idk.remove();
    ctx.done({ ok: r !== "no", say: it.es, answer: it.es, typed: v, ...spelling(r, v, mean ? [it.en] : answers), ...(r === "ok" ? {} : { note: r === "accent" ? el("p", accentWord(v, answers)) : wordCard(it) }) });
  } });
  const idk = Button({ label: "Not yet, show me", kind: "quiet", onClick: () => { box.lock(); box.hidden = true; idk.remove(); ctx.done({ ok: false, title: "Now you know", say: it.es, answer: it.es, note: wordCard(it) }); } });
  const c = cloze && cloze.split("___");
  ctx.body.append(task(ear ? "Write what you hear" : mean ? "What does it mean?" : cloze ? "Finish the sentence" : "How do you say it in Spanish?"),
    ear ? el("div.es-ear", listenBtn(it.es), listenBtn(it.es, true)) : mean ? el("p.es-word", { lang: "es" }, it.es) : cloze ? el("p.es-sentence", { lang: "es" }, c[0], el("span.es-gap"), c[1]) : el("p.es-word.en", I.plainMeaning(it.en)),
    cloze && el("p.es-hint", I.plainMeaning(it.en)), !mean && !ear && el("p.small.dim", `Starts with ${bareEs(it.es)[0]}. The article is optional.`), mean && sounds(it.es));
  ctx.foot.append(box, idk);
  focusSoon(box.input);
  return ear || mean ? auto(it.es) : null;
}
/** Say the word. */
export function sayWord(q, ctx) {
  const it = q.it, T = bareEs(it.es.split("/")[0]); let tries = 0;
  const end = (ok, note) => { mic.off(); mic.el.remove(); ctx.done({ ok, say: it.es, answer: it.es, note }); };
  const mic = Mic({ lang: "es", hint: "Tap and say it in Spanish", selfLabel: "Type it instead", onSelf: () => { mic.off(); ctx.body.replaceChildren(); ctx.foot.replaceChildren(); typeWord(q, ctx); }, onHeard: (t) => { if (heardAll(T, t)) return end(true); if (++tries >= 2) return end(false, wordCard(it)); mic.hint(`I heard ${t}. Once more`); } });
  ctx.body.append(task("Say it in Spanish"), el("p.es-word.en", I.plainMeaning(it.en)));
  ctx.foot.append(mic.el);
  return () => mic.off();
}

/** el or la? One noun at a time goes through its door. q.g comes from items.genderOf. */
export function gender(q, ctx) {
  const { g, it } = q; let locked = false;
  const card = tile(picOf(it) && el("img.es-pic", { src: picOf(it), alt: "" }), el("p.es-word", { lang: "es" }, g.word), el("p.es-mean", I.plainMeaning(it.en)));
  card.classList.add("es-noun");
  const door = (a) => el("button.press.es-door", { type: "button", lang: "es", dataset: { a }, onclick: () => pick(a) }, a), doors = { el: door("el"), la: door("la") };
  ctx.body.append(task("Which door?"), card);
  ctx.foot.append(el("div.es-doors", doors.el, doors.la));
  function pick(a) {
    if (locked) return; locked = true;
    const ok = a === g.art, go = (to, then) => { const c = card.getBoundingClientRect(), d = doors[to].getBoundingClientRect(); if (app.calm() || !card.animate) return then(); card.animate([{}, { translate: `${d.left + d.width / 2 - c.left - c.width / 2}px ${d.top - c.top - c.height * 0.3}px`, scale: 0.3, opacity: 0.2 }], { duration: 260, easing: "cubic-bezier(.4,0,.6,1)", fill: "forwards" }).finished.then(then, then); };
    const land = () => { doors[a].classList.add(ok ? "good" : "bad"); if (!ok) doors[g.art].classList.add("good"); };
    go(a, () => { land(); ctx.done({ ok, quick: ok && !g.odd, say: `${g.art} ${g.word}`, answer: `${g.art} ${g.word}`, note: (!ok || g.odd) && g.why ? el("p", g.why) : null }); });
  }
  // Arrow keys, or a flick of the card
  const key = (e) => { if (e.key === "ArrowLeft") pick("el"); if (e.key === "ArrowRight") pick("la"); };
  let x0 = null;
  card.addEventListener("pointerdown", (e) => { if (locked) return; x0 = e.clientX; card.setPointerCapture(e.pointerId); });
  card.addEventListener("pointermove", (e) => { if (x0 != null) { const d = e.clientX - x0; card.style.translate = d + "px 0"; card.style.rotate = d / 22 + "deg"; } });
  const up = (e) => { if (x0 == null) return; const d = e.clientX - x0; x0 = null; card.style.rotate = ""; if (Math.abs(d) > 70) pick(d < 0 ? "el" : "la"); else card.style.translate = ""; };
  card.addEventListener("pointerup", up); card.addEventListener("pointercancel", () => { x0 = null; card.style.translate = card.style.rotate = ""; });
  addEventListener("keydown", key);
  return () => removeEventListener("keydown", key);
}

/* ---------- speaking ---------- */
/** stage 0: hear it and repeat. 1: read it yourself, then compare. 2: from memory. */
export function speak(q, ctx) {
  const it = q.it, stage = q.stage ?? 0, pass = q.pass ?? 0.7; let tries = 0, drop = null, over = false;
  const line = el("p.es-sentence", { lang: "es" }, stage === 2 ? el("span.es-hidden", "Listen, then say it") : it.text), snd = sounds(it.text), tipBox = it.tip && el("p.es-saytip", Icon("bulb"), el("span", it.tip));
  const show = Button({ label: "Show the words", kind: "quiet", onClick: () => { line.replaceChildren(it.text); show.remove(); } });
  if (snd && stage === 1) snd.hidden = true;
  const end = (r) => { over = true; mic.off(); ctx.foot.replaceChildren(); if (snd) snd.hidden = false; ctx.done({ answer: it.text, ...r }); };
  const mic = Mic({ lang: "es", hint: stage === 1 ? "Tap and read it out loud" : "Tap and say it", onSelf: self, onHeard: (txt) => {
    tries++; if (snd) snd.hidden = false; show.remove();
    const { score, words } = scoreSpoken(it.text, txt), n = words.filter((w) => w[1]).length;
    line.replaceChildren(...heardLine(words).childNodes); line.classList.add("heard");
    if (score >= pass) return end({ ok: true, title: n === words.length ? "Every word came through" : `${n} of ${words.length} words came through` });
    if (tries >= 2) return end({ ok: false, title: "This one comes back", note: el("p", `${n} of ${words.length} words came through. Tap a marked word to hear it slowly.`) });
    mic.hint(`${n} of ${words.length} words came through. Tap a marked one to hear it, then try again`);
  } });
  function self() {
    if (over) return;
    if (stage !== 0) line.replaceChildren(it.text);
    show.remove(); if (snd) snd.hidden = false;
    const c = selfCheck({ model: it.text, onRate: (ok, hard) => end({ ok, hard, self: true, title: ok ? (hard ? "Almost. It comes back tomorrow" : "Good. Your own call") : "It comes back tomorrow" }) });
    drop = c.off; ctx.foot.replaceChildren(c.el);
  }
  ctx.body.append(task(["Listen and repeat", "Read it out loud", "Say it from memory"][stage]), line, stage === 2 ? show : "", snd || "", tipBox || "");
  ctx.foot.append(mic.el);
  if (!canMic()) self();
  return both(stage === 1 ? null : auto(it.text), () => { mic.off(); drop?.(); });
}
/** Free talk: the words you say fill the jar. */
export function talk(q, ctx) {
  const it = q.it; let drop = null, over = false;
  const n = el("b.num", "0"), jar = Meter({ value: 0, label: "Words said" }), box = el("div.es-talk", el("p.lead", n, ` of about ${it.min} words`), jar);
  const count = (t) => { const k = wordsEs(t).length; n.textContent = k; jar.set(k / it.min); return k; };
  const end = (r) => { over = true; mic.off(); ctx.foot.replaceChildren(); ctx.done(r); };
  const mic = Mic({ lang: "es", talk: true, hint: "Tap, talk, tap again when you're done", onText: count, onSelf: self, onHeard: (t) => { const k = count(t), ok = k >= it.min; end({ ok, title: ok ? `${k} words. That's real talking` : `${k} words. A bit more next time`, note: el("p.small", el("i", es(t))) }); } });
  function self() { if (over) return; const c = selfCheck({ talk: true, onRate: (ok, hard) => end({ ok, hard, self: true, title: ok && !hard ? "Good. Your own call" : "It comes back tomorrow" }) }); drop = c.off; box.hidden = true; ctx.foot.replaceChildren(c.el); }
  ctx.body.append(task("Talk about it. Mistakes don't matter"), el("p.es-sentence", { lang: "es" }, it.text), it.tip && el("p.es-saytip", Icon("bulb"), el("span", it.tip)), box);
  ctx.foot.append(mic.el);
  if (!canMic()) self();
  return () => { mic.off(); drop?.(); };
}

/* ---------- reading ---------- */
/** A story. Words with a line under them give their meaning; then its questions. onAnswer(ok) counts each. */
export function storyText(it, onWord) {
  const open = el("p.es-gloss", { role: "status" });
  const p = el("p.es-story", { lang: "es" }, I.glossed(it).map((x) => (x.en ? el("button.es-gl", { type: "button", onclick: (e) => { p.querySelector(".on")?.classList.remove("on"); e.currentTarget.classList.add("on"); open.replaceChildren(el("b", es(x.t)), " ", x.en); say(x.t); onWord?.(x); } }, x.t) : x.t)));
  return { p, open };
}
export function story(q, ctx) {
  const it = q.it, { p, open } = storyText(it);
  let off = null, n = 0, right = 0;
  const qs = I.shuffle(it.qs), read = () => { ctx.body.replaceChildren(el("h2.title", { lang: "es" }, it.title), p); };
  read(); ctx.body.append(sounds(it.text) || "");
  ctx.foot.append(open, Button({ label: "I've read it", kind: "main", wide: true, onClick: ask }));
  open.textContent = "Tap an underlined word for its meaning.";
  function ask() {
    hush(); const [text, good, bad] = qs[n], { o, idx } = I.optionSet(good, bad); let locked = false;
    const peek = el("details.es-tip", el("summary", Icon("reading"), el("b", "Look at the story")), p, open);
    const next = Button({ label: n + 1 < qs.length ? "Next question" : "Finish", kind: "main", wide: true, onClick: () => { n++; if (n < qs.length) ask(); else ctx.done({ ok: right >= 2, score: [right, qs.length], title: `${right} of ${qs.length} questions right`, answer: it.title }); } });
    const btns = o.map((w, i) => Choice({ label: w, n: i + 1, onClick: () => { if (locked) return; locked = true; const ok = i === idx; if (ok) right++; ctx.answer?.(ok); btns.forEach((b, j) => { b.disabled = true; b.mark(j === idx ? "right" : j === i ? "wrong" : "off"); }); ctx.foot.append(next); next.focus({ preventScroll: true }); } }));
    off?.(); off = numbers(btns); open.textContent = "";
    ctx.body.replaceChildren(task(`Question ${n + 1} of ${qs.length}`), el("p.es-sentence.q", text), peek);
    ctx.foot.replaceChildren(el("div.es-grid.one", btns));
  }
  return () => { off?.(); hush(); };
}

/* ---------- translate the paragraph ---------- */
/** One sentence of the paragraph at a time, then the whole of it and your own verdict. The key-word check is v90's (translate.js), on the
    whole paragraph as before; the sentences only make it a pleasure on a phone. */
export function translate(q, ctx) {
  const it = q.it, pairs = it.pairs || it.s.map((x) => [String(x[1]).split(" | ")[0].trim(), x[0]]), mine = [], vocab = content.get("es").vocab;
  const page = el("p.es-story.es-para", { lang: "es" }, pairs.map(([t], i) => [el("span", { dataset: { i } }, t), " "])), spans = [...page.querySelectorAll("span")];
  let n = 0;
  const words = el("div.es-help"), back = el("div.es-back");
  const box = answerBox({ lang: "en", caps: "sentences", area: true, placeholder: "In English", go: "Next", onAnswer: (v) => { if (!v.trim()) return box.input.focus(); mine[n] = v.trim(); show(n); n++; box.input.value = ""; if (n < pairs.length) step(); else end(); } });
  const skip = Button({ label: "Show me this one", kind: "quiet", onClick: () => { mine[n] = ""; show(n); n++; box.input.value = ""; if (n < pairs.length) step(); else end(); } });
  /* What was just written, against the model: the words that carry the meaning, found or missing. */
  function show(i) {
    const r = TR.check(mine[i], pairs[i][1], "en");
    spans[i].dataset.tone = !mine[i] ? "off" : r.verdict === "ok" ? "good" : r.verdict === "close" ? "mid" : "bad";
    back.replaceChildren(el("p.small.dim", mine[i] ? (r.missed.length ? "The model says" : "You have it all") : "It means"), marked(pairs[i][1], r.parts));
  }
  function step() {
    spans.forEach((s, i) => s.classList.toggle("now", i === n)); spans[n].scrollIntoView({ block: "nearest", behavior: app.calm() ? "auto" : "smooth" });
    box.button.querySelector("span").textContent = n + 1 < pairs.length ? "Next" : "Finish";
    const help = I.helpWords(pairs[n][0], vocab, 4);
    words.replaceChildren(help.length ? el("details.es-tip", el("summary", Icon("bulb"), el("b", "Words that help")), el("p", help.map((v) => el("span.chip", es(v.es), " ", I.plainMeaning(v.en))))) : "");
    say(pairs[n][0]); focusSoon(box.input);
  }
  function end() {
    const r = TR.check(mine.join(" "), it.model, "en"), pct = Math.round(r.score * 100);
    hush(); spans.forEach((s) => s.classList.remove("now"));
    ctx.body.replaceChildren(task(it.title), el("p.es-score", el("b.num", pct + "%"), " of the key words"),
      el("div.es-compare", pairs.map(([t, m], i) => { const c = TR.check(mine[i], m, "en"); return el("div.es-pair", el("p.es-src", { lang: "es" }, t), marked(m, c.parts), el("p.es-mine", mine[i] || "Skipped")); })));
    // Other words can be right too, so the learner decides. The score only sets the reward: at least 80% for "got it", at most 50% for "not yet".
    ctx.foot.replaceChildren(el("p.lead", { tabIndex: -1 }, "Did you get the meaning?"), el("div.es-two", Button({ label: "Not yet", onClick: () => finish(false) }), Button({ label: "I got it", onClick: () => finish(true) })));
    const finish = (got) => ctx.done({ ok: got, acc: got ? Math.max(r.score, 0.8) : Math.min(r.score, 0.5), title: got ? "Understood" : "It comes back tomorrow", answer: it.title, self: true });
    ctx.foot.firstChild.focus({ preventScroll: true });
  }
  ctx.body.append(task("What does it say?"), el("h2.title", { lang: "es" }, it.title), page, sounds(it.text) || "", words);
  ctx.foot.append(back, box, skip);
  step();
  return hush;
}
const marked = (text, parts) => { let j = 0; return el("p.es-model", String(text).split(/([\p{L}\p{N}’']+)/u).map((x, i) => { if (!(i % 2)) return x; const p = parts[j++] || {}; return p.key ? el("span", { class: p.hit ? "hit" : "miss" }, x) : x; })); };
export { ART };
