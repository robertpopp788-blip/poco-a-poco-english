/* Read along: while the app says a sentence, its words light up one after the other.
   Phones don't say which word they are on, so the pace is worked out from the length of the words and corrected by when the voice
   starts and stops. speak(text, { slow, words: [element per written word], done }) -> stop() */
import { state } from "../../core/state.js";
import { say, sayWord, hush, talking, canSpeak } from "../../core/speech.js";
export { hush, talking, canSpeak };

let off = null;
export function speak(text, { slow = false, words = null, done, word = false } = {}) {
  off?.(); off = null;
  if (word) sayWord(text); else say(text, { slow });
  const els = [...(words || [])];
  if (!els.length && !done) return () => {};
  const rate = (slow ? 0.68 : 0.95) * (state.S?.settings?.rate || 1);
  const cost = els.map((e) => { const s = e.textContent; return 130 + s.length * 52 + (/[.,!?;:]$/.test(s) ? 230 : 0); }), marks = [];
  cost.reduce((a, c, i) => (marks[i] = a, a + c / rate), 0);
  let t0 = 0, stop = false; const asked = performance.now();
  const end = () => { if (stop) return; stop = true; clearInterval(timer); els.forEach((e) => e.classList.remove("saying")); done?.(); };
  const timer = setInterval(() => {
    const now = performance.now(), on = talking();
    if (!t0) { if (on) t0 = now; else if (now - asked > 1500) end(); return; } // no voice on this phone
    if (!on && now - t0 > 250) return end();
    const at = now - t0; let k = 0; while (k + 1 < els.length && marks[k + 1] <= at) k++;
    els.forEach((e, i) => e.classList.toggle("saying", i === k));
  }, 60);
  return (off = () => { if (stop) return; stop = true; clearInterval(timer); els.forEach((e) => e.classList.remove("saying")); });
}
/** Resolves when the voice is quiet, at the latest after max ms. */
export const quiet = (max = 6000) => new Promise((ok) => { const t = performance.now(), i = setInterval(() => { if (!talking() || performance.now() - t > max) { clearInterval(i); ok(); } }, 80); });
