/* The microphone, for both languages. One place that knows everything that can go wrong with it, and says it plainly.

     const m = Mic({ hint, talk, onText(text), onHeard(text), onSelf(quiet) });   m.el   m.off()
     talk: free talk. Phones stop listening at the first pause: it listens again by itself and keeps what was said. After two silences in
           a row, or a tap, it waits; only m.done() (a button of yours) ends it and calls onHeard with everything.

   States (m.el.dataset.state):
     ready      tap to speak
     asking     the browser is asking for permission
     listening  it hears you; what it hears is shown as it comes. Tap to stop
     thinking   you stopped, the text isn't back yet
     paused     (talk) it waits, with all that was said. Tap to go on
     quiet      nothing was heard: say so, and try again
     blocked    permission refused, or dictation is off: how to turn it on, on this device
     missing    no microphone          offline   the browser needs the internet to listen
     none       this browser can't listen at all: the self check takes over (see selfCheck)

   Nothing here ever decides that an answer is right. selfCheck lets you compare yourself with the model and say how it went; it has
   no preselected answer, no key that answers for you, and it opens only after you've spoken. */
import { el, Button, Icon } from "../../ui/index.js";
import { listen, stopListening, canListen, canSpeak, say, hush } from "../../core/speech.js";

const UA = typeof navigator === "undefined" ? "" : navigator.userAgent || "";
export const device = (ua = UA, touch = typeof navigator !== "undefined" ? navigator.maxTouchPoints : 0) =>
  /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touch > 1) ? "ios" : /Android/.test(ua) ? "android" : "desktop";
/** What to do about a refused microphone, in one sentence for this device. */
export const howToAllow = (kind = device(), why = "") => (why === "service" && kind === "ios" ? "Turn on Dictation: Settings, General, Keyboard, Enable Dictation. Then come back."
  : { ios: "Allow it in Settings, Apps, Safari, Microphone. Then come back and try again.", android: "Tap the icon beside the web address, then Permissions, Microphone, Allow.", desktop: "Click the icon beside the web address, allow the microphone, then try again." }[kind]);
/** The browser's error name -> our state. */
export const stateOf = (err, text) => (text ? "heard" : /service-not-allowed/.test(err) ? "blocked" : /not-allowed/.test(err) ? "blocked" : err === "audio-capture" ? "missing" : err === "network" ? "offline" : err === "not-supported" || err === "language-not-supported" ? "none" : "quiet");

const TEXT = {
  ready: (o) => o.hint || "Tap and speak",
  asking: () => "Tap Allow so the game can hear you",
  listening: (o) => (o.talk ? "Listening. Take your time" : "Listening"),
  thinking: () => "One moment",
  paused: () => "Go on? Tap to keep talking.",
  quiet: (o, n) => (n > 1 ? "Still nothing. Come closer, or check yourself instead." : "I didn't hear anything. Tap and try once more."),
  blocked: (o, n, why) => "The microphone is off. " + howToAllow(device(), why),
  missing: () => "No microphone found on this device.",
  offline: () => "Listening needs the internet, and it isn't there right now.",
  none: () => "This browser can't listen. You can still say it and check yourself."
};
export const canMic = () => canListen;

export function Mic(o) {
  let state = "ready", stop = null, timer = 0, silent = 0, gone = false, why = "";
  const live = el("p.es-live", { "aria-live": "polite", lang: o.lang });
  const btn = el("button.press.es-mic", { type: "button", onclick: () => tap() }, el("span.es-rings", el("i"), el("i")), Icon("mic"));
  const line = el("p.es-micline", { role: "status" });
  let stuck = false;
  const self = Button("I can't talk now", () => { m.off(); o.onSelf?.(!stuck); }, { kind: "quiet" });
  const box = el("div.es-micbox", live, btn, line, o.onSelf && self);
  function set(s, reason) {
    state = s; why = reason || ""; box.dataset.state = s;
    line.textContent = TEXT[s](o, silent, why);
    btn.setAttribute("aria-label", s === "listening" ? "Stop" : "Speak"); btn.setAttribute("aria-pressed", String(s === "listening"));
    btn.disabled = s === "thinking" || s === "none" || s === "missing";
    // Once the microphone can't help, checking yourself becomes the main way on.
    stuck = ["blocked", "missing", "offline", "none"].includes(s) || (s === "quiet" && silent > 1);
    (self.querySelector(".tx") || self).textContent = stuck ? "Check myself instead" : "I can't talk now";
    self.hidden = !!o.talk && !stuck && !!all(); // she is talking
    self.classList.toggle("quiet", !stuck); self.classList.toggle("main", stuck); self.classList.toggle("wide", stuck);
    o.onState?.(s);
  }
  async function permission() { try { return (await navigator.permissions.query({ name: "microphone" })).state; } catch (e) { return ""; } }
  function tap() {
    if (gone) return;
    if (o.talk) return talkTap();
    if (state === "listening" || state === "asking") { stop?.(); if (state === "listening") set("thinking"); clearTimeout(timer); timer = setTimeout(() => finish("", "no-speech"), 4000); return; }
    hush(); live.textContent = "";
    let begun = false;
    set("listening");
    permission().then((p) => { if (p === "prompt" && state === "listening" && !begun) set("asking"); if (p === "denied" && state !== "listening") return; });
    let latest = "";
    stop = listen({
      lang: o.lang,
      onText: (t) => { if (gone) return; begun = true; latest = t; if (state === "asking") set("listening"); live.textContent = t; o.onText?.(t); wait(7000); },
      onEnd: (t, err) => finish(t || latest, err)
    });
    // Some phones never say that listening ended. Don't leave anyone waiting. Asking for permission has all the time it needs.
    if (state === "listening") wait(15000);
  }
  /* Free talk: one stretch of listening after another. kept: everything before this stretch. latest: this stretch. */
  let kept = "", latest = "", hearing = false, tapped = false, ending = false, pauses = 0;
  const all = () => (kept + " " + latest).trim();
  function talkTap() {
    if (state !== "listening" && state !== "asking") { tapped = ending = false; pauses = 0; return stretch(true); }
    tapped = true; if (!hearing) return stretchOver("", "");
    stop?.(); if (state === "listening") set("thinking"); clearTimeout(timer); timer = setTimeout(() => stretchOver("", "no-speech"), 4000);
  }
  function stretch(first) {
    if (gone) return;
    latest = ""; hearing = true; if (state !== "listening") set("listening");
    if (first) permission().then((p) => { if (p === "prompt" && state === "listening" && !latest) set("asking"); });
    const mine = (stretch.n = (stretch.n || 0) + 1), now = () => !gone && hearing && mine === stretch.n;
    stop = listen({ talk: true, lang: o.lang, onText: (t) => { if (!now()) return; const fresh = !all(); latest = t; if (fresh || state === "asking") set("listening"); live.textContent = all(); o.onText?.(all()); }, onEnd: (t, err) => { if (now()) stretchOver(t, err); } });
  }
  function stretchOver(t, err) {
    clearTimeout(timer); if (gone) return;
    stopListening(true); hearing = false; latest = t || latest;
    const s = stateOf(err || "", latest); pauses = latest ? 0 : pauses + 1;
    kept = all(); latest = ""; live.textContent = kept;
    if (ending) return over();
    if (!["heard", "quiet"].includes(s)) return set(s, /service/.test(err) ? "service" : "");
    // Only a pause: go on listening. Never while the page is out of sight.
    if (!tapped && pauses < 2 && err !== "start-failed" && !document.hidden) { timer = setTimeout(stretch, 120); return; }
    if (kept) set("paused"); else { silent++; set("quiet"); }
  }
  const over = () => { silent = 0; set("ready"); o.onHeard(kept); };
  function wait(ms) { clearTimeout(timer); timer = setTimeout(() => { if (state !== "listening") return; stop?.(); set("thinking"); timer = setTimeout(() => finish(live.textContent, "no-speech"), 3000); }, ms); }
  function finish(text, err) {
    clearTimeout(timer);
    if (gone || !["listening", "asking", "thinking"].includes(state)) return;
    stopListening(true);
    const s = stateOf(err || "", text);
    if (s === "heard") { silent = 0; set("ready"); o.onHeard(text); return; }
    if (s === "quiet") silent++;
    set(s, /service/.test(err) ? "service" : "");
  }
  const done = () => { if (gone || ending) return; ending = true; if (state === "listening" || state === "asking") talkTap(); else if (state !== "thinking") over(); };
  const m = { el: box, tap, done, get state() { return state; }, hint(text) { o.hint = text; if (state === "ready") line.textContent = text; }, off() { gone = true; clearTimeout(timer); stopListening(true); btn.disabled = true; } };
  set(canListen ? "ready" : "none");
  return m;
}

/* Recording yourself to hear it next to the model. It stays in this page's memory and is thrown away with the question. */
const canRecord = () => typeof MediaRecorder !== "undefined" && !!navigator.mediaDevices?.getUserMedia;
function recorder() {
  let stream, rec, parts = [], url = "";
  return {
    async start() { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); parts = []; rec = new MediaRecorder(stream); rec.ondataavailable = (e) => e.data.size && parts.push(e.data); rec.start(); },
    stop: () => new Promise((ok) => { if (!rec || rec.state === "inactive") return ok(""); rec.onstop = () => { stream.getTracks().forEach((t) => t.stop()); if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(new Blob(parts, { type: rec.mimeType })); ok(url); }; rec.stop(); }),
    drop() { try { stream?.getTracks().forEach((t) => t.stop()); } catch (e) { /* already closed */ } if (url) URL.revokeObjectURL(url); }
  };
}

/** selfCheck({ model, talk, quiet, speak, onRate(ok, hard) }): say it, hear both, then you decide. model: the sentence to compare with, or "" for
    free talk. quiet: this isn't a good moment to talk, so it is whispered or thought, and never recorded.
    said(): the first step is done (Enter); false when it isn't at that step.   onRate(true, false) clear, (true, true) almost, (false) not yet. */
export function selfCheck({ model = "", talk = false, quiet = false, speak = () => say(model), onRate }) {
  const box = el("div.es-self"), rec = canRecord() && !quiet ? recorder() : null;
  let player = null, over = false;
  const put = (...kids) => box.replaceChildren(...kids.filter(Boolean)); // without a recorder there is no button for it, and no word "null" either
  const model1 = (small) => model && canSpeak && Button("Hear it", () => { player?.pause(); speak(); }, { icon: "sound", kind: "soft", small });
  let at = "";
  function first() {
    at = "say";
    put(el("p.lead", quiet ? "Whisper it, or say it in your head." : talk ? "Say your answer out loud." : "Say it out loud, like you mean it."),
      rec && Button("Record myself", record, { icon: "mic", wide: true }),
      Button(talk ? "I've answered" : "I've said it", () => rate(""), { kind: rec ? "soft" : "main", wide: true }));
  }
  async function record() {
    at = "";
    hush();
    try { await rec.start(); } catch (e) { if (!over) { first(); box.append(el("p.es-aside", "The recorder didn't start. Just say it out loud.")); } return; }
    if (over) return rec.drop();
    const t = Button("Stop", async () => { const url = await rec.stop(); if (!over) rate(url); }, { icon: "pause", kind: "danger", wide: true });
    box.replaceChildren(el("p.lead", { role: "status" }, "Recording"), t); t.focus({ preventScroll: true });
  }
  function rate(url) {
    at = "rate";
    const pick = (ok, hard) => () => { if (over) return; over = true; player?.pause(); hush(); rec?.drop(); onRate(ok, hard); };
    if (url) { player = new Audio(url); player.play().catch(() => {}); }
    put(el("p.lead", { tabIndex: -1 }, url ? "Hear both. How did it go?" : "How did it go?"),
      el("div.es-both", url && Button("Hear me", () => { hush(); player.currentTime = 0; player.play().catch(() => {}); }, { icon: "play", kind: "soft", small: true }), model1(true)),
      el("div.es-rate", ...[[talk ? "I said enough" : "Clear", true, false], [talk ? "A little" : "Almost", true, true], ["Not yet", false, false]].map(([x, ok, hard]) => Button(x, pick(ok, hard), { kind: "soft" }))),
      el("p.es-aside", "Your call. Almost and Not yet bring it back tomorrow."));
    box.firstChild.focus({ preventScroll: true }); // on the question, not on an answer
  }
  first();
  return { el: box, said() { if (at !== "say") return false; rate(""); return true; }, off() { over = true; player?.pause(); rec?.drop(); } };
}
