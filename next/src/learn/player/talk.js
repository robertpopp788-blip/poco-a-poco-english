/* TALK: free speaking. Her words come up as she says them, and a ring closes towards the goal. Mistakes don't matter.
   Phones stop listening at the first pause: it listens again by itself and keeps what she said. After two silences in a row it waits,
   and she goes on or finishes; only she ends it.
   item = { text: the question, min: how many words, tip? (an idea to start from) } */
import { t } from "../../core/i18n.js";
import { canListen, listen, stopListening } from "../../core/speech.js";
import { wordsIn } from "./check.js";

export default {
  render(stage, item, x) {
    const { h } = x, C = 2 * Math.PI * 54;
    let on = null, kept = "", got = "", done = false, stopped = false, silent = 0;
    const num = h("b", { text: "0" }), arc = h("div.pl-goal", { html: `<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54"/><circle class="v" cx="60" cy="60" r="54" stroke-dasharray="${C}" stroke-dashoffset="${C}" transform="rotate(-90 60 60)"/></svg>` });
    const ring = arc.querySelector(".v"), mic = h("button.pl-mic", { "aria-label": "Talk", onclick: () => (on ? pause() : start()) }, h("i.pl-ring"), h("i.pl-ring"), h("span.pl-ic", { html: x.icon("mic") }));
    arc.append(mic);
    const mine = h("p.pl-mine", { "aria-live": "polite" }), state = h("p.pl-micst", { role: "status" }), count = h("p.pl-count", {}, num, ` of ${item.min} words`);
    const say = (v) => state.replaceChildren(x.words(v)), n = () => wordsIn(got, x.lang).length;
    const show = (s) => { const was = n(); got = (kept + " " + s).trim(); const k = n(); mine.textContent = got; mine.scrollTop = 1e6; if (k !== was) { num.textContent = k; if (was < item.min && k >= item.min) x.burst(arc, { n: 14 }); } ring.style.strokeDashoffset = C * (1 - Math.min(1, k / item.min)); arc.classList.toggle("full", k >= item.min); if (k && !finishBtn) offer(); return k; };
    let finishBtn = null;
    const offer = () => { finishBtn = x.main(t("I'm done", "Ya terminé"), () => { stopped = true; if (on) on(); else end(); }); x.minor([]); };
    const finish = (ok, title) => { if (done) return; done = true; stopListening(true); x.settle({ ok, at: arc, value: got, title, noRetry: true, wait: 2200 }); };
    const end = () => { const k = n(); finish(k >= item.min, k >= item.min ? t(`${k} words. Great talking!`, `${k} palabras. ¡Muy bien!`) : t(`${k} words. A bit more next time.`, `${k} palabras. La próxima, un poco más.`)); };
    const pause = () => { silent = 9; on?.(); };
    function start(again) {
      if (done) return; x.touched = true; if (!again) { silent = 0; stopped = false; } mic.classList.add("on"); say(t("Listening… take your time", "Te escucho… sin prisa"));
      on = listen({ talk: true, onText: (s) => { if (!x.dead && !done) { mic.classList.toggle("loud"); show(s); } }, onEnd: (s, err) => {
        if (x.dead || done) return; const before = kept; if (s) show(s); kept = got; on = null;
        if (stopped) return end();
        if (/not-allowed/.test(err)) { mic.classList.remove("on"); return say(t("Please allow the microphone, then try again.", "Permite el micrófono e inténtalo otra vez.")); }
        if (silent < 9) silent = kept !== before ? 0 : silent + 1; // 9: she tapped to stop
        if (silent < 2 && !document.hidden && err !== "start-failed" && err !== "network" && err !== "audio-capture") return x.later(() => start(true), 120); // only a pause: go on listening
        mic.classList.remove("on");
        say(kept ? t("Go on? Tap to keep talking.", "¿Sigues? Toca para hablar más.") : t("I didn't hear anything. Tap and try again.", "No te oí. Toca e inténtalo otra vez."));
      } });
    }
    const rate = () => { arc.remove(); count.remove(); mine.remove(); on?.(true); say(t("Say your answer out loud. Did you?", "Di tu respuesta en voz alta. ¿Lo hiciste?")); x.main(t("I did it", "Lo hice"), () => finish(true)); x.minor([{ label: t("Not yet", "Todavía no"), run: () => finish(false, t("Next time!", "¡La próxima!")) }]); };
    say(t("Tap and talk", "Toca y habla"));
    x.el.append(h("p.pl-ask-l", {}, x.words(t("Free talk. Mistakes are fine!", "Habla libre. ¡No importan los errores!"))), h("div.pl-card", {}, h("p.pl-sentence", { text: item.text, "data-len": "m" }), item.tip ? h("p.pl-help", { text: item.tip }) : null), mine, arc, count, state);
    if (!canListen) rate(); else x.minor([{ id: "self", label: t("No mic?", "¿Sin micrófono?"), run: rate }]);
    x.keys = (e) => { if (e.key !== " " || !mic.isConnected) return false; mic.click(); return true; };
    x.off(() => stopListening(true));
  }
};
