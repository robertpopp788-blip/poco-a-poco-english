/* Hands-free answering: the microphone stays on from one item to the next (v90's rules, from geo.js).
   h = { alive(), target() -> item | null, match(text, item) -> { end, wrong: [names], which }, placed(name) -> bool (an earlier name the
   phone repeats is no mistake), hit(), miss(name), which(name), reveal(), heard(text, final), state(on, why) }
   -> { on(), toggle(), start(), off() }. Several names in one breath are fine, and "show me" shows the answer. */
import { normT, deaccent } from "./text.js";
import { hush } from "./deps.js";
const SR = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
const MIC_NO = "The microphone isn't available here. Allow it in your browser's settings, or type the answer.";
let open = null; // the recogniser that is running
export function listener(h) {
  if (!SR) return null;
  let on = false, quick = 0, timer = 0, hitAt = 0;
  const drop = () => { const r = open; open = null; try { r?.abort(); } catch (e) { /* over already */ } };
  const off = (why) => { if (!on) return; on = false; clearTimeout(timer); drop(); h.state(false, why); };
  const begin = () => {
    if (!on || !h.alive()) return;
    drop();
    const r = new SR(), used = {}, t0 = Date.now(); let err = "", tail = [], got = false;
    r.lang = "en-US"; r.interimResults = true; r.continuous = true; r.maxAlternatives = 5;
    r.onresult = (e) => {
      if (!on || open !== r) return;
      if (!h.alive()) return off();
      got = true;
      for (let k = e.resultIndex; k < e.results.length; k++) {
        const res = e.results[k], alts = Array.from({ length: res.length }, (_, j) => normT(deaccent(res[j].transcript)).split(" ").filter(Boolean)), left = (a) => tail.concat(a.slice(used[k] || 0));
        for (let guard = 0; guard < 50 && h.target(); guard++) {
          let end = 0; for (const a of alts) { end = h.match(left(a).join(" "), h.target()).end; if (end) break; }
          if (!end) break;
          used[k] = (used[k] || 0) + Math.max(0, end - tail.length); tail = []; hitAt = Date.now(); h.hit();
        }
        if (!h.target() || !alts.length) return;
        const rest = left(alts[0]);
        if (!res.isFinal) { if (rest.length && Date.now() - hitAt > 1200) h.heard(rest.join(" ")); continue; }
        if (!rest.length) continue;
        tail = [];
        if (/\b(show me|i dont know|i do not know)\b/.test(rest.join(" "))) { h.reveal(); continue; }
        const v = h.match(rest.join(" "), h.target()), wrong = v.wrong.find((nm) => !h.placed(nm));
        if (wrong) h.miss(wrong); else if (v.which) h.which(v.which); else { tail = rest.slice(-2); if (!v.wrong.length) h.heard(rest.join(" "), true); } // tail: "John" ... "Adams", said slowly
      }
    };
    r.onerror = (e) => { err = e.error || "error"; };
    r.onend = () => { // phones stop listening after a pause: start again
      if (open === r) open = null; else if (open) return;
      if (!on) return;
      if (!h.alive()) { on = false; return; }
      if (document.hidden) return off();
      if (/not-allowed|service-not-allowed|audio-capture|language-not-supported/.test(err)) return off(MIC_NO);
      quick = !got && Date.now() - t0 < 1500 ? quick + 1 : 0;
      if (quick >= 5) return off(err === "network" ? "Voice needs internet. Check the connection and tap the microphone again." : MIC_NO);
      timer = setTimeout(begin, 200 + quick * 300);
    };
    try { r.start(); open = r; } catch (e) { off(MIC_NO); }
  };
  const start = () => { if (on) return; on = true; quick = 0; hush(); h.state(true); begin(); };
  return { on: () => on, start, off, toggle: () => { if (on) off(); else start(); return on; } };
}
