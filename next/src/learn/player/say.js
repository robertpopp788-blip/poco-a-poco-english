/* SAY: a sentence to say out loud. Its words fill with colour while she speaks. Three stages: hear it and repeat, read it first, from memory.
   item = { text, stage: 0 | 1 | 2, need: 0.7 (share of the words), tip?: html, 
            gap?: { s, accept: [answers] }   the sentence is shown with its gap, she says the whole thing
            ask?: { prompt, start }          only the meaning is shown, she says the word
            judge?(heard, attempts) -> { ok, again? }   instead of the share of words
            from?: what it means                she says it from the meaning: the words are hidden, and the sound is there if she wants it }
   Without a microphone (or when it fails) she rates herself. Space starts and stops listening. */
import { t } from "../../core/i18n.js";
import { canListen, canSpeak, listen, stopListening } from "../../core/speech.js";
import { heardAll } from "../../core/answers.js";
import { spoken } from "./check.js";
import { sentence, clue } from "./bits.js";

const LABEL = [t("Listen, then say it", "Escucha y repite"), t("Read it out loud", "Léela en voz alta"), t("From memory", "De memoria")];
export default {
  render(_, item, x) {
    const { h } = x, stage = item.gap || item.ask ? 1 : item.stage || 0, tipBox = h("div.pl-tipbox"), sub = h("p.pl-heard", { "aria-live": "polite" });
    const quote = (s) => h("p.pl-hearing", {}, x.words(t("I heard:", "Oí:")), " ", h("q", { text: s, lang: x.lang }));
    const S = sentence(item.gap ? item.gap.s : item.text, { lang: x.lang }), W = S.words, hidden = stage === 2 || !!item.ask || !!item.from;
    if (hidden) S.el.classList.add("hush");
    let tries = 0, on = null, got = "", done = false;
    /* Colours the words heard so far. sure: a finished try, the missing ones are marked too. */
    const paint = (txt, sure) => {
      if (item.gap) return;
      const r = spoken(item.text, txt, x.lang);
      r.chunks.forEach((c, i) => { const w = W[i]; if (!w) return; const now = c.ok && !!txt; if (now && !w.classList.contains("hit")) x.pop(w, 1.1); w.classList.toggle("hit", now); w.classList.toggle("lost", !!sure && !now); });
    };
    const ears = h("div.pl-ears", { hidden: !canSpeak || stage === 1 }, h("button.pl-ear", { "aria-label": "Listen", html: x.icon("sound"), onclick: () => hear() }), h("button.pl-ear.small", { "aria-label": "Listen slowly", html: x.icon("slow"), onclick: () => hear(true) }));
    const hear = (slow) => { if (on) stop(true); x.speak(item.text, { slow, words: W }); };
    const mic = h("button.pl-mic", { "aria-label": "Speak", onclick: () => (on ? stop() : start()) }, h("i.pl-ring"), h("i.pl-ring"), h("span.pl-ic", { html: x.icon("mic") })), state = h("p.pl-micst", { role: "status" }, x.words(item.hint || t("Tap and say it", "Toca y dilo")));
    const say = (v) => state.replaceChildren(x.words(v));
    const finish = (ok, o) => {
      if (done) return; done = true; stopListening(true); on = null; box.remove(); x.minor([]);
      if (hidden || item.gap) { S.el.classList.remove("hush"); if (item.gap) { S.gap.textContent = item.gap.accept[0]; S.gap.classList.add(ok ? "ok" : "fixed"); } }
      if (ok) W.forEach((w) => { w.classList.remove("lost"); w.classList.add("hit"); });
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
      const r = spoken(item.text, s, x.lang), pct = Math.round(r.score * 100);
      const v = item.judge ? item.judge(s, tries) : item.gap ? { ok: item.gap.accept.some((a) => heardAll(a, s)) && r.score >= 0.75 } : item.ask ? { ok: heardAll(item.text, s) } : { ok: r.score >= (item.need || 0.7) };
      if (stage === 2) S.el.classList.remove("hush"); paint(s, true);
      sub.replaceChildren(quote(s));
      if (v.ok) return finish(true, { body: pct === 100 ? null : quote(s), title: item.gap || item.ask ? undefined : pct === 100 ? t("Every word!", "¡Todas las palabras!") : t(`I understood you! ${pct}%`, `¡Se entendió! ${pct}%`) });
      if (tries >= 2) return finish(false, { body: h("div", {}, item.gap || item.ask ? h("b", { text: item.text }) : null, quote(s)), why: item.tip || null });
      if (!item.gap && !item.ask) {
        say(t("Almost! Tap a marked word to hear it, then try again.", "¡Casi! Toca una palabra marcada para oírla y repite."));
        W.forEach((w) => { if (w.classList.contains("lost")) { w.setAttribute("role", "button"); w.tabIndex = 0; w.onclick = () => !done && x.speak(w.textContent.replace(/[.,!?;:“”"]/g, ""), { slow: true, words: [w] }); } });
        if (item.tip) tipBox.replaceChildren(h("div.pl-tip", { html: item.tip }));
      } else say(item.gap && item.gap.accept.some((a) => heardAll(a, s)) ? t("That word is right! Now the whole sentence.", "¡Esa palabra es! Ahora la oración completa.") : t("Not that one. Try once more.", "Esa no. Inténtalo otra vez."));
    }
    const rate = () => {
      stop(true); mic.remove(); say(t("Say it out loud. How did it go?", "Dilo en voz alta. ¿Cómo te fue?"));
      if (item.ask) { S.el.classList.remove("hush"); x.speak(item.text, { words: W }); }
      x.main(t("I said it", "Lo dije"), () => finish(true)); x.minor([{ label: t("Not yet", "Todavía no"), run: () => finish(false, { why: item.tip || null }) }]);
    };
    const offer = () => {};
    const box = h("div.pl-micbox", {}, mic, state);
    x.el.append(h("p.pl-ask-l", {}, x.words(item.label || (item.from ? t("Say it in " + (x.lang === "es" ? "Spanish" : "English"), "Dilo en inglés") : item.gap ? t("Say the whole sentence", "Di la oración completa") : LABEL[stage]))),
      h("div.pl-card", {}, item.ask ? h("p.pl-word", { text: item.ask.prompt }) : item.from ? h("p.pl-prompt", { text: item.from, lang: x.lang === "es" ? "en" : "es" }) : null, S.el, item.gap ? clue(S.hint) : null, item.ask?.start ? h("p.pl-clue", {}, h("span", { text: "starts with" }), h("b", { text: item.ask.start })) : null, sub, ears), tipBox, box);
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
