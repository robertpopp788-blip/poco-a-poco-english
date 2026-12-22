/* SAY: a sentence to say out loud. Its words fill with colour while she speaks. Three stages: hear it and repeat, read it first, from memory.
   item = { text, stage: 0 | 1 | 2, need: 0.7 (share of the words), tip?: html, 
            gap?: { s, accept: [answers] }   the sentence is shown with its gap, she says the whole thing
            ask?: { prompt, start }          only the meaning is shown, she says the word
            judge?(heard, attempts) -> { ok, again? }   instead of the share of words
            from?: what it means                she says it from the meaning: the words are hidden, and the sound is there if she wants it }
            before?: what it means              small under the sentence while she gets ready
   What came through is said honestly, the same way on both sides (spoken.js): a word that wasn't heard stays marked, also when it was
   enough to pass; then nothing moves on by itself, and she can say it again as often as she likes.
   Without a microphone (or when it fails) she rates herself. Space starts and stops listening. */
import { t } from "../../core/i18n.js";
import { canListen, canSpeak, listen, stopListening } from "../../core/speech.js";
import { compareSpoken, heardAll, heardInGap, spokenNote, inWords } from "./spoken.js";
import { sentence, clue } from "./bits.js";

const LABEL = [t("Listen, then say it", "Escucha y repite"), t("Read it out loud", "Léela en voz alta"), t("From memory", "De memoria")];
export default {
  render(_, item, x) {
    const { h } = x, stage = item.gap || item.ask ? 1 : item.stage || 0, tipBox = h("div.pl-tipbox"), sub = h("p.pl-heard", { "aria-live": "polite" });
    const quote = (s) => h("p.pl-hearing", {}, x.words(t("I heard:", "Oí:")), " ", h("q", { text: s, lang: x.lang }));
    const S = sentence(item.gap ? item.gap.s : item.text, { lang: x.lang }), W = S.words, hidden = stage === 2 || !!item.ask || !!item.from;
    if (hidden) S.el.classList.add("hush");
    let tries = 0, on = null, got = "", done = false;
    /* Colours the words heard so far. sure: a finished try, the missing ones are marked too and can be tapped. */
    const paint = (txt, sure) => {
      const c = compareSpoken(item.text, txt, x.lang); if (item.gap) return c;
      c.words.forEach(([, ok], i) => {
        const w = W[i]; if (!w) return; const now = ok && !!txt; if (now && !w.classList.contains("hit")) x.pop(w, 1.1);
        w.classList.toggle("hit", now); w.classList.toggle("lost", !!sure && !now);
        if (sure && !now) { w.setAttribute("role", "button"); w.tabIndex = 0; w.onclick = () => { if (!on) x.speak(w.textContent.replace(/[.,!?;:“”"]/g, ""), { slow: true, words: [w] }); }; w.onkeydown = (e) => { if (e.key === "Enter") { e.stopPropagation(); w.onclick(); } }; }
        else if (now) { w.removeAttribute("role"); w.removeAttribute("tabindex"); w.onclick = w.onkeydown = null; }
      });
      return c;
    };
    const told = (n) => (n.diffs.length ? h("div.pl-told", {}, n.diffs.map((d) => x.words(t(...inWords(d)), "p"))) : null);
    const cameThrough = (n) => (n.tier === "all" ? t("Every word came through!", "¡Se oyó todo!") : t(...n.count));
    const ears = h("div.pl-ears", { hidden: !canSpeak || stage === 1 }, h("button.pl-ear", { "aria-label": "Listen", html: x.icon("sound"), onclick: () => hear() }), h("button.pl-ear.small", { "aria-label": "Listen slowly", html: x.icon("slow"), onclick: () => hear(true) }));
    const hear = (slow) => { if (on) stop(true); x.speak(item.text, { slow, words: W }); };
    const mic = h("button.pl-mic", { "aria-label": "Speak", onclick: () => (on ? stop() : start()) }, h("i.pl-ring"), h("i.pl-ring"), h("span.pl-ic", { html: x.icon("mic") })), state = h("p.pl-micst", { role: "status" }, x.words(item.hint || t("Tap and say it", "Toca y dilo")));
    const say = (v) => state.replaceChildren(x.words(v));
    const finish = (ok, o = {}) => {
      if (done) return; done = true; stopListening(true); on = null; box.remove(); x.minor([]);
      if (hidden || item.gap) { S.el.classList.remove("hush"); if (item.gap) { S.gap.textContent = item.gap.accept[0]; S.gap.classList.add(ok ? "ok" : "fixed"); } }
      if (ok && item.ask) W.forEach((w) => w.classList.add("hit"));
      x.settle({ ok, at: S.el, value: got, title: ok ? undefined : t("We'll keep this one", "Esta la seguimos practicando"), say: ok && !item.gap ? null : item.text, words: W, ...o });
    };
    function start() {
      if (done) return;
      x.touched = true; got = ""; mic.classList.add("on"); say(t("Listening…", "Te escucho…")); if (!hidden) W.forEach((w) => w.classList.remove("hit", "lost"));
      on = listen({ onText: (s) => { if (x.dead || done) return; got = s; mic.classList.toggle("loud"); sub.replaceChildren(quote(s)); if (item.ask) return; paint(s); }, onEnd: (s, err) => { if (!x.dead && !done) heardIt(s || got, err); } });
    }
    const stop = (drop) => { on?.(drop); on = null; mic.classList.remove("on"); if (drop) say(t("Tap and say it", "Toca y dilo")); };
    function heardIt(s, err) {
      on = null; mic.classList.remove("on");
      if (/not-allowed/.test(err)) { say(t("Please allow the microphone, then try again.", "Permite el micrófono e inténtalo otra vez.")); return offer(); }
      if (!s) { say(t("I didn't hear anything. Tap and try again.", "No te oí. Toca e inténtalo otra vez.")); return offer(); }
      tries++; ears.hidden = !canSpeak || !!item.ask;
      const c = paint(s, true), n = spokenNote(c), inGap = !!item.gap && item.gap.accept.some((a) => heardAll(a, s, x.lang));
      const v = item.judge ? item.judge(s, tries) : item.gap ? { ok: inGap && c.score >= 0.75 } : item.ask ? { ok: heardAll(item.text, s, x.lang) } : { ok: c.score >= (item.need || 0.7) };
      if (stage === 2) S.el.classList.remove("hush");
      sub.replaceChildren(quote(s));
      if (v.ok) return item.ask || n.tier === "all" ? finish(true, { title: item.ask || item.gap ? undefined : cameThrough(n) }) : finish(true, { ...passed(n), wait: false });
      if (tries >= 2) return finish(false, { ...(item.gap || item.ask || n.tier === "none" ? {} : { title: cameThrough(n) }), body: h("div", {}, item.gap || item.ask ? h("b", { text: item.text }) : null, (item.gap || item.ask ? null : told(n)) || quote(s)), why: item.tip || null });
      if (item.gap || item.ask) {
        const wrong = item.gap && !inGap && heardInGap(item.gap.s, item.gap.accept[0], s, x.lang);
        return say(inGap ? t("That word is right! Now the whole sentence.", "¡Esa palabra es! Ahora la oración completa.") : wrong ? t(`I heard “${wrong}” in the gap. Try once more.`, `En el hueco oí “${wrong}”. Inténtalo otra vez.`) : t("Not that one. Try once more.", "Esa no. Inténtalo otra vez."));
      }
      if (n.tier === "none") { ears.hidden = !canSpeak; say(t("None of it came through yet. Listen once, then say it slowly.", "Todavía no se oyó nada. Escucha una vez y dilo despacio.")); }
      else if (n.tier === "most" && n.diffs.length) { const [en, es] = inWords(n.diffs[0]); say(t(`Nearly! ${en} Once more?`, `¡Casi! ${es} ¿Otra vez?`)); }
      else say(t(`${n.count[0]}. Tap a marked word to hear it, then try again.`, `${n.count[1]}. Toca una palabra marcada para oírla y repite.`));
      if (item.tip) tipBox.replaceChildren(h("div.pl-tip", { html: item.tip }));
    }
    /* Enough of it came through, not all: it counts, what was missing stays marked, and saying it again is one tap away. */
    function passed(n) {
      const body = h("div", {}, told(n) || quote(got)), label = (l) => again.replaceChildren(h("span.pl-ic", { html: x.icon("mic") }), x.words(l)); let off = null;
      const over = () => { off = on = null; again.classList.remove("on"); label(t("Say it again", "Dilo otra vez")); };
      const again = h("button.press.btn.small.pl-resay", { "data-id": "again", onclick: () => {
        if (off) { off(); return over(); }
        x.hush(); again.classList.add("on"); label(t("Listening…", "Te escucho…"));
        off = on = listen({ onText: (s) => { if (!x.dead) paint(s); }, onEnd: (s, err) => { if (x.dead) return; over(); if (!s || err) return; const m = spokenNote(paint(s, true)); body.replaceChildren(m.tier === "all" ? x.words(t("And now every word!", "¡Y ahora sí, todas!"), "p") : told(m) || quote(s)); if (m.tier === "all") { again.remove(); x.pop(S.el, 1.04); } } });
      } });
      over();
      return { title: item.gap ? t("That word is right!", "¡Esa palabra es!") : cameThrough(n), body, extra: canListen && !item.gap ? again : null };
    }
    const rate = () => {
      stop(true); mic.remove(); say(t("Say it out loud. How did it go?", "Dilo en voz alta. ¿Cómo te fue?"));
      if (item.ask) { S.el.classList.remove("hush"); x.speak(item.text, { words: W }); }
      x.main(t("I said it", "Lo dije"), () => finish(true)); x.minor([{ label: t("Not yet", "Todavía no"), run: () => finish(false, { why: item.tip || null }) }]);
    };
    const offer = () => {};
    const box = h("div.pl-micbox", {}, mic, state);
    x.el.append(h("p.pl-ask-l", {}, x.words(item.label || (item.from ? t("Say it in " + (x.lang === "es" ? "Spanish" : "English"), "Dilo en inglés") : item.gap ? t("Say the whole sentence", "Di la oración completa") : LABEL[stage]))),
      h("div.pl-card", {}, item.ask ? h("p.pl-word", { text: item.ask.prompt }) : item.from ? h("p.pl-prompt", { text: item.from, lang: x.lang === "es" ? "en" : "es" }) : null, S.el, item.before ? h("p.pl-sub", { text: item.before, lang: x.lang === "es" ? "en" : "es" }) : null, item.gap ? clue(S.hint) : null, item.ask?.start ? h("p.pl-clue", {}, h("span", { text: "starts with" }), h("b", { text: item.ask.start })) : null, sub, ears), tipBox, box);
    if (item.tip && stage === 0) tipBox.append(h("div.pl-tip", { html: item.tip }));
    if (!canListen) rate();
    else x.minor([hidden && !item.ask && { id: "peek", icon: "eye", label: t("Show the words", "Ver las palabras"), run: (b) => { b.remove(); S.el.classList.remove("hush"); } },
      (item.gap || item.ask) && { id: "show", label: t("Show me", "Muéstrame"), run: () => finish(false, { body: `<b>${h("i", { text: item.text }).innerHTML}</b>`, why: item.tip || null }) },
      { id: "self", label: item.instead ? t("Can't talk now", "No puedo hablar") : t("No mic?", "¿Sin micrófono?"), run: () => (item.instead ? x.swap(item.instead()) : rate()) }]);
    if (canSpeak && stage !== 1 && !item.from) x.later(() => hear(), 350);
    x.keys = (e) => { if (e.key !== " " || !canListen || e.target.closest?.(".pl-minor, .pl-ears")) return false; if (mic.isConnected) mic.click(); return true; };
    x.off(() => stopListening(true));
  }
};
