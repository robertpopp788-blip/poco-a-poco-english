/* TALK: free speaking. Her words come up as she says them, and a ring closes towards the goal. Mistakes don't matter.
   item = { text: the question, min: how many words, tip? (an idea to start from) } */
import { t } from "../../core/i18n.js";
import { canListen, listen, stopListening } from "../../core/speech.js";
import { wordsIn } from "./check.js";

export default {
  render(stage, item, x) {
    const { h } = x, C = 2 * Math.PI * 54;
    let on = null, got = "", done = false;
    const num = h("b", { text: "0" }), arc = h("div.pl-goal", { html: `<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54"/><circle class="v" cx="60" cy="60" r="54" stroke-dasharray="${C}" stroke-dashoffset="${C}" transform="rotate(-90 60 60)"/></svg>` });
    const ring = arc.querySelector(".v"), mic = h("button.pl-mic", { "aria-label": "Talk", onclick: () => (on ? on() : start()) }, h("i.pl-ring"), h("i.pl-ring"), h("span.pl-ic", { html: x.icon("mic") }));
    arc.append(mic);
    const mine = h("p.pl-mine", { "aria-live": "polite" }), state = h("p.pl-micst", {}, x.words(t("Tap, talk, tap to stop", "Toca, habla, toca para parar"))), count = h("p.pl-count", {}, num, ` of ${item.min} words`);
    const show = (s) => { const n = wordsIn(s, x.lang).length; got = s; mine.textContent = s; mine.scrollTop = 1e6; if (+num.textContent !== n) { num.textContent = n; if (n && n === item.min) x.burst(arc, { n: 14 }); } ring.style.strokeDashoffset = C * (1 - Math.min(1, n / item.min)); arc.classList.toggle("full", n >= item.min); return n; };
    const finish = (ok, title) => { if (done) return; done = true; stopListening(true); x.settle({ ok, at: arc, value: got, title, noRetry: true, wait: 2200 }); };
    function start() {
      if (done) return; x.touched = true; mic.classList.add("on"); state.replaceChildren(x.words(t("Listening… tap to stop", "Te escucho… toca para parar")));
      on = listen({ talk: true, onText: (s) => { if (!x.dead && !done) { mic.classList.toggle("loud"); show(s); } }, onEnd: (s, err) => {
        on = null; mic.classList.remove("on"); if (x.dead || done) return; s = s || got;
        if (/not-allowed/.test(err)) return state.replaceChildren(x.words(t("Please allow the microphone, then try again.", "Permite el micrófono e inténtalo otra vez.")));
        if (!s) return state.replaceChildren(x.words(t("I didn't hear anything. Tap and try again.", "No te oí. Toca e inténtalo otra vez.")));
        const n = show(s); finish(n >= item.min, n >= item.min ? t(`${n} words. Great talking!`, `${n} palabras. ¡Muy bien!`) : t(`${n} words. A bit more next time.`, `${n} palabras. La próxima, un poco más.`));
      } });
    }
    const rate = () => { arc.remove(); count.remove(); mine.remove(); on?.(true); state.replaceChildren(x.words(t("Say your answer out loud. Did you?", "Di tu respuesta en voz alta. ¿Lo hiciste?"))); x.main(t("I did it", "Lo hice"), () => finish(true)); x.minor([{ label: t("Not yet", "Todavía no"), run: () => finish(false, t("Next time!", "¡La próxima!")) }]); };
    x.el.append(h("p.pl-ask-l", {}, x.words(t("Free talk. Mistakes are fine!", "Habla libre. ¡No importan los errores!"))), h("div.pl-card", {}, h("p.pl-sentence", { text: item.text, "data-len": "m" }), item.tip ? h("p.pl-help", { text: item.tip }) : null), arc, count, mine, state);
    if (!canListen) rate(); else x.minor([{ id: "self", label: t("No mic?", "¿Sin micrófono?"), run: rate }]);
    x.keys = (e) => { if (e.key !== " " || !mic.isConnected) return false; mic.click(); return true; };
    x.off(() => stopListening(true));
  }
};
