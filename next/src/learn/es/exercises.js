/* The questions only Spanish has. The rest (pick, build, talk about lines, meet) are area 3's and used as they are.
   Registered by lessons.js as "es-type", "es-verb", "es-gender", "es-hear", "es-say", "es-talk", "es-story".
   x is the round's question (learn/round.js): x.el to draw in, x.settle({ ok, title, body, why, say, at, hard, wait }) once. */
import app from "../../core/app.js";
import { say, canSpeak } from "../../core/speech.js";
import { shuffle } from "../../core/progress.js";
import { t } from "../../core/i18n.js";
import { el, Meter } from "../../ui/index.js";
import { sentence, tipHtml, hintButton, keycap } from "../player/bits.js";
import { draggable } from "../player/dom.js";
import typeGame from "../player/type.js";
import pickGame from "../player/pick.js";
import { wordsEs, accentMarks } from "./check.js";
import { compareSpoken, heardAll, heardInGap, spokenNote, inWords } from "../player/spoken.js";
import * as I from "./items.js";
import { letters } from "./typing.js";
import { Mic, selfCheck, canMic } from "./mic.js";
import "./es.css";

const top = (text) => el("p.pl-ask-l", text);
const card = (...kids) => el("div.pl-card", ...kids);
const ears = (x, text) => canSpeak && el("div.pl-ears", el("button.pl-ear", { type: "button", "aria-label": "Listen", html: x.icon("sound"), onclick: () => x.speak(text) }), el("button.pl-ear.small", { type: "button", "aria-label": "Listen slowly", html: x.icon("slow"), onclick: () => x.speak(text, { slow: true }) }));
/** Lights up the word that decides the answer: "Nosotros ___". */
export function lightWho(S, who) {
  if (!who) return;
  const want = who.toLowerCase().split(" "), bare = S.words.map((w) => w.textContent.toLowerCase().replace(/[^\p{L}]/gu, ""));
  const i = bare.findIndex((_, k) => want.every((w, j) => bare[k + j] === w));
  if (i >= 0) want.forEach((_, j) => S.words[i + j].classList.add("es-who"));
}
const swapped = (bad, good) => el("p", el("s", bad), " ", el("b", good));

/** Typing with the accent keys under the box. An answer that only lacks its accent counts, and the letter that was missed lights up. */
export const typing = {
  render(_, item, x) {
    const spanish = item.lang !== "en", settle = x.settle;
    if (spanish) x.settle = (res) => settle(res.verdict === "accent" ? { ...res, title: "Right! Mind the accent", body: accentWord(res.value, item.answers) } : res);
    const out = typeGame.render(_, item, x), input = x.el.querySelector("input");
    if (input && spanish) { const row = letters(input); (x.el.querySelector(".pl-card") || input).after(row); x.off(() => row.remove()); }
    return out;
  }
};
const accentWord = (typed, answers) => el("b.es-accent", { lang: "es" }, accentMarks(typed, answers).map(([c, missed]) => (missed ? el("mark", c) : c)));

/** Hear it, find it among four. */
export const hear = {
  render(_, item, x) {
    const out = pickGame.render(_, item, x), box = x.el.querySelector(".pl-card");
    box.replaceChildren(ears(x, item.hear)); x.later(() => x.speak(item.hear), 300);
    return out;
  }
};

/** A verb: its stem stays and you give it the ending. item = { it, verb: { inf, stem, ends }, who, full, tip } */
export const verb = {
  render(_, item, x) {
    const { verb: V, who } = item, S = sentence(item.it.s, { lang: "es" });
    lightWho(S, who);
    const end = el("span.es-end", "?"), word = el("p.es-verb", { lang: "es" }, el("span.es-stem", V.stem), end), tip = el("div.pl-tipbox");
    let locked = false;
    const chips = shuffle(V.ends.map((_, i) => i)).map((i, n) => el("button.press.word.pl-chip.es-ending", { type: "button", lang: "es", "aria-label": V.stem + V.ends[i], "data-i": i, onclick: () => choose(i) }, el("span", "-" + V.ends[i]), keycap(n + 1)));
    const chip = (i) => chips.find((c) => +c.dataset.i === i);
    async function snap(i, tone) {
      chip(i).classList.add("gone"); await x.fly(chip(i), end); if (x.dead) return;
      end.textContent = V.ends[i]; word.dataset.tone = tone; S.gap.textContent = V.stem + V.ends[i]; S.gap.className = "pl-gap in " + (tone === "good" ? "ok" : tone === "bad" ? "no" : "fixed"); x.pop(word, 1.06);
    }
    async function choose(i) {
      if (locked) return; locked = x.touched = true;
      const ok = i === 0; chips.forEach((c) => +c.dataset.i !== i && +c.dataset.i !== 0 && c.classList.add("dim"));
      await snap(i, ok ? "good" : "bad"); if (x.dead) return;
      if (ok) return x.settle({ ok, at: word, say: item.full, words: S.words, wait: item.quick ? 900 : undefined });
      x.wobble(word); await new Promise((r) => x.later(r, 700)); await snap(0, "fixed"); if (x.dead) return;
      x.settle({ ok, say: item.full, words: S.words, body: swapped(V.stem + V.ends[i], V.stem + V.ends[0]), why: item.tip && tipHtml(item.tip) });
    }
    x.el.append(top(who ? "Who does it? Give the verb its ending" : "Give the verb its ending"), card(S.el, el("div.es-verbbox", el("span.es-inf", { lang: "es" }, V.inf), word)), tip, el("div.pl-chips", chips));
    if (item.isNew && !item.retry && item.tip) tip.append(el("div.pl-tip", { html: tipHtml(item.tip) })); else x.minor([hintButton(x, tip, item.tip)]);
    x.keys = (e, typing) => { const c = !typing && /^[1-9]$/.test(e.key) && chips[+e.key - 1]; if (c) c.click(); return !!c; };
  }
};

/** el or la? The word goes through one of two doors: tap a door, throw the card, or use the arrow keys. item = { g (items.genderOf), means, pic } */
export const gender = {
  render(_, item, x) {
    const { g, means, pic } = item; let locked = false;
    const word = el("div.pl-card.es-noun", pic && el("img.pl-pic", { src: pic, alt: "" }), el("p.es-word", { lang: "es" }, g.word), el("p.es-mean", means));
    const door = (a, icon) => el("button.es-door", { type: "button", lang: "es", "data-a": a, onclick: () => go(a) }, el("span.es-arch", { "aria-hidden": "true" }), keycap(a === "el" ? "←" : "→"), el("b", a), el("small", { lang: "en" }, icon)), doors = { el: door("el", "masculine"), la: door("la", "feminine") };
    async function go(a) {
      if (locked) return; locked = x.touched = true; const ok = a === g.art, right = `${g.art} ${g.word}`;
      doors[a].classList.add("open"); word.style.visibility = "hidden"; await x.fly(word, doors[a], { duration: 300, arc: 26, scale: 0.35 }); if (x.dead) return;
      if (ok) { doors[a].classList.add("good"); word.style.visibility = ""; word.classList.add("es-in"); word.querySelector(".es-word").replaceChildren(el("em", g.art + " "), g.word); return x.settle({ ok, at: doors[a], say: right, why: g.odd ? el("p", g.why) : null, wait: g.odd ? 2600 : 900 }); }
      doors[a].classList.add("bad"); x.wobble(doors[a]); word.style.visibility = ""; await new Promise((r) => x.later(r, 420));
      doors[g.art].classList.add("good"); word.querySelector(".es-word").replaceChildren(el("em", g.art + " "), g.word);
      x.settle({ ok, say: right, body: swapped(`${a} ${g.word}`, right), why: g.why ? el("p", g.why) : null });
    }
    x.el.append(top("Which door does it go through?"), word, el("div.es-doors", doors.el, doors.la));
    draggable(word, { axis: "x", start: () => !locked, move: (e, dx) => Object.values(doors).forEach((d) => d.classList.toggle("near", Math.abs(dx) > 50 && (dx < 0) === (d.dataset.a === "el"))), drop: (e, under, dx) => { word.style.transform = ""; Object.values(doors).forEach((d) => d.classList.remove("near")); if (Math.abs(dx) > 70) go(dx < 0 ? "el" : "la"); } });
    x.keys = (e) => { const a = { ArrowLeft: "el", ArrowRight: "la" }[e.key]; if (a) go(a); return !!a; };
  }
};

/* ---------- speaking ---------- */
/* "I can't talk now" holds for the rest of the round: the next sentences open on the self check straight away. */
let hushed = null;
const told = (diffs) => diffs.map((d) => inWords(d)[0]).join(" ");
/** Say a sentence. item = { text, english: shown small before she speaks, stage: 0 hear and repeat | 1 read it, then compare | 2 from memory, need, tip,
      gap?: { s, accept }  say it with the gap filled     ask?: prompt  only the meaning is shown, say the word } */
export const speaking = {
  render(_, item, x) {
    const stage = item.gap || item.ask ? 1 : item.stage || 0, S = sentence(item.gap ? item.gap.s : item.text, { lang: "es" }), hidden = stage === 2 || !!item.ask;
    let tries = 0, over = false, check = null;
    if (hidden) S.el.classList.add("es-veil"); if (item.gap) lightWho(S, item.who);
    const sounds = el("div", { hidden: stage === 1 }, ears(x, item.text)), foot = el("div.es-foot"), note = item.tip && el("div.pl-tip", { html: tipHtml(item.tip).replace(/(\p{L})-(?=\p{L})/gu, "$1\u2011") }); // "CÓ-mo" stays on one line
    const show = () => { S.el.classList.remove("es-veil"); sounds.hidden = !!item.ask && !over; };
    const fill = (tone) => { if (item.gap && S.gap) { S.gap.textContent = item.gap.accept[0]; S.gap.className = "pl-gap in " + tone; } };
    const paint = (txt, sure) => { const r = compareSpoken(item.text, txt); if (!item.gap) r.words.forEach(([, ok], i) => { const w = S.words[i]; if (!w) return; if (ok && !w.classList.contains("hit")) x.pop(w, 1.1); w.classList.toggle("hit", ok); w.classList.toggle("lost", !!sure && !ok); }); return r; };
    const end = (r) => { over = true; mic.off(); foot.remove(); show(); fill(r.ok ? "ok" : "fixed"); x.settle({ at: S.el, words: S.words, ...r }); };
    const mic = Mic({
      lang: "es", hint: item.gap ? "Fill the gap in your head, then say it all" : stage === 1 && !item.ask ? "Tap and read it out loud" : "Tap and say it", onSelf: (quiet) => { if (quiet) hushed = x.round; self(); },
      onText: (txt) => { if (!hidden) paint(txt); },
      onHeard: (txt) => {
        tries++;
        const c = paint(txt, true), n = spokenNote(c), diffs = told(n.diffs), gap = !item.gap || item.gap.accept.some((a) => heardAll(a, txt)), ok = item.ask ? heardAll(item.text, txt) : gap && c.score >= (item.gap ? 0.75 : item.need || 0.7);
        if (!item.ask) show();
        if (ok) return end({ ok, title: item.gap || item.ask ? undefined : n.tier === "all" ? "Every word came through!" : n.count[0], body: diffs && !item.ask ? el("p.es-heard", diffs) : null, wait: diffs ? 4200 : 1600 });
        const inGap = item.gap && !gap && heardInGap(item.gap.s, item.gap.accept[0], txt);
        if (tries >= 2) return end({ ok: false, title: item.gap || item.ask || n.tier === "none" ? "It didn't come through this time" : n.count[0], body: el("div", el("p", { lang: "es" }, item.text), diffs && !item.ask && !item.gap ? el("p.es-heard", diffs) : null, inGap ? el("p.es-heard", `In the gap I heard “${inGap}”.`) : null, el("p.es-heard", "We'll practice this one again.")), say: item.text, why: item.tip ? tipHtml(item.tip) : null });
        if (item.ask) return mic.hint("Not that one. Once more?");
        if (item.gap) return mic.hint(gap ? "The gap is right. Now the whole sentence" : inGap ? `I heard “${inGap}” in the gap. Look at it again, then say it all` : "Look at the gap again, then say it all");
        S.words.forEach((w) => { if (w.classList.contains("lost")) { w.setAttribute("role", "button"); w.tabIndex = 0; w.onclick = () => say(w.textContent.replace(/[^\p{L}\s]/gu, ""), { slow: true }); w.onkeydown = (e) => { if (e.key === "Enter") { e.stopPropagation(); w.onclick(); } }; } });
        mic.hint(n.tier === "none" ? "None of it came through yet. Listen once, then say it slowly" : n.tier === "some" ? `${n.count[0]}. Tap a marked word to hear it, then try again` : `Nearly. ${diffs} Once more?`);
        if (n.tier === "none") sounds.classList.add("es-look");
      }
    });
    function self() {
      if (over || check) return; mic.off(); show(); x.minor([]);
      if (item.gap) fill("fixed");
      check = selfCheck({ model: item.text, quiet: hushed === x.round, onRate: (ok, hard) => end({ ok, hard, noRetry: true, title: ok && !hard ? "Good. Your own call" : "It comes back tomorrow", wait: 1300 }) });
      foot.replaceChildren(check.el);
    }
    x.el.append(top(item.gap ? "Say the whole sentence" : item.ask ? "Say it in Spanish" : ["Listen, then say it", "Read it out loud", "Say it from memory"][stage]), card(item.ask && el("p.es-word", item.ask), S.el, item.english && !item.gap && !item.ask && el("p.es-mean.es-before", item.english), item.gap && S.hint && el("p.pl-clue", el("span", "use"), el("b", { lang: "es" }, S.hint)), sounds), note && stage === 0 && !item.gap ? note : "", foot);
    foot.append(mic.el);
    if (stage === 2 && canMic()) x.minor([{ id: "peek", icon: "eye", label: t("Show the words"), run: (b) => { b.remove(); show(); } }]);
    if (!canMic() || hushed === x.round) self();
    if (stage !== 1) x.later(() => x.speak(item.text, { words: S.words }), 350);
    x.keys = (e) => { if (check) return selfKey(e, check); if (e.key !== " " || e.target.closest?.("button, [role=button]")) return false; mic.tap(); return true; };
    x.off(() => { mic.off(); check?.off(); });
  }
};
/* Enter says "I've said it". How it went is hers to say, so there no key answers. */
const selfKey = (e, check) => e.key === "Enter" && !e.repeat && !e.target.closest?.("button") && check.said();
/** Talk about something. Every word counts, right or wrong. item = { text, min, tip, english, lvl } - at A1 the English stands under the question */
export const talking = {
  render(_, item, x) {
    let over = false, check = null, fin = null; // fin: "I'm done", there from the first word on
    const n = el("b.num", "0"), jar = Meter(0, item.min, "Words said"), count = (txt) => { const k = wordsEs(txt).length; if (k >= item.min && +n.textContent < item.min) x.burst(jar, { n: 14 }); n.textContent = k; jar.set(k); return k; };
    const box = el("div.es-talk", el("p.lead", n, ` of ${item.min} words`), jar), foot = el("div.es-foot");
    const end = (r) => { over = true; mic.off(); foot.remove(); x.settle({ at: box, noRetry: true, ...r }); };
    const mic = Mic({ lang: "es", talk: true, hint: "Tap and talk. Pauses are fine", onText: (txt) => { if (count(txt) && !fin) fin = x.main(t("I'm done"), () => mic.done()); }, onSelf: (quiet) => { if (quiet) hushed = x.round; self(); }, onHeard: (txt) => { const k = count(txt), ok = k >= item.min; end({ ok, title: ok ? `${k} words. That's real talking!` : `${k} words. A little more next time`, body: el("p", { lang: "es" }, "“" + txt + "”"), wait: 2600 }); } });
    function self() {
      if (over || check) return; mic.off(); fin?.hide(); box.hidden = true;
      check = selfCheck({ talk: true, quiet: hushed === x.round, onRate: (ok, hard) => end({ ok, hard, title: ok && !hard ? "Good. Your own call" : "It comes back tomorrow", wait: 1300 }) }); foot.replaceChildren(check.el);
    }
    x.el.append(top("Talk about it. Mistakes don't matter"), card(sentence(item.text, { lang: "es" }).el, item.lvl === 1 && item.english && el("p.es-mean", item.english), item.tip && el("p.es-aside", item.tip)), box, foot); foot.append(mic.el);
    if (item.lvl > 1 && item.english) x.minor([{ id: "en", icon: "eye", label: t("In English"), run: (b) => { b.remove(); x.el.querySelector(".pl-card .pl-sentence").after(el("p.es-mean", item.english)); } }]);
    if (!canMic() || hushed === x.round) self();
    x.keys = (e) => { if (check) return selfKey(e, check); if (e.key !== " " || e.target.closest?.("button")) return false; mic.tap(); return true; };
    x.off(() => { mic.off(); check?.off(); });
  }
};

/* ---------- reading ---------- */
/** A short story, then its questions. Words with a dotted line give their meaning. item = { it, count: questions } */
export const story = {
  render(_, item, x) {
    const it = item.it, open = el("p.es-gloss", { role: "status" }, "Tap an underlined word for its meaning."), qs = shuffle(it.qs); let n = 0, right = 0;
    const text = el("p.es-story", { lang: "es" }, I.glossed(it).map((g) => (g.en ? el("button.es-gl", { type: "button", onclick: (e) => { text.querySelector(".on")?.classList.remove("on"); e.currentTarget.classList.add("on"); open.replaceChildren(el("b", { lang: "es" }, g.t), " " + g.en); x.speak(g.t); } }, g.t) : g.t)));
    x.el.append(top("Read it"), card(el("h2.title", { lang: "es" }, it.title), text), open);
    x.minor(canSpeak ? [{ id: "hear", icon: "sound", label: t("Listen"), run: () => x.speak(it.text) }, { id: "slow", icon: "slow", aria: "Listen slowly", run: () => x.speak(it.text, { slow: true }) }] : []);
    x.main(t("I've read it"), ask);
    function ask() {
      x.hush(); x.minor([]);
      const [q, good, bad] = qs[n], { o } = I.optionSet(good, bad); let locked = false;
      const peek = el("details.es-peek", el("summary", "Look at the story"), text, open);
      open.replaceChildren();
      const btns = o.map((w, i) => el("button.press.word.pl-chip.es-opt", { type: "button", onclick: (e) => {
        if (locked) return; locked = true; const ok = w === good, b = e.currentTarget; if (ok) right++;
        btns.forEach((c, j) => c.classList.add(o[j] === good ? "ok" : c === b ? "no" : "dim"));
        x.tick(ok, { at: b, id: it.id + ":" + n }); n++;
        x.main(n < qs.length ? t("Next question") : t("Finish"), () => (n < qs.length ? ask() : done())).el.focus({ preventScroll: true });
      } }, el("span", w), keycap(i + 1)));
      const m = x.main(t("Next question"), () => {}); m.hide();
      x.el.replaceChildren(top(`Question ${n + 1} of ${qs.length}`), card(sentence(q, {}).el), peek, el("div.pl-chips.long", btns));
      x.keys = (e) => { const c = /^[1-9]$/.test(e.key) && btns[+e.key - 1]; if (c && !locked) c.click(); return !!c; };
    }
    const done = () => { x.quietly({ ok: right >= Math.min(2, qs.length), noRetry: true }); x.next(); };
  }
};
