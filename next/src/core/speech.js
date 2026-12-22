/* Speaking out loud and listening. The voice ranking, the recordings of the word boards and the microphone work as in v90.
     say(text, { slow })      the phone's voice, in the learned language (Spanish side: Mexican Spanish)
     sayWord(word, sentence)  the recording of an English board word when there is one, then the sentence
     hush()  talking()        listen({ talk, onText, onEnd }) -> stop();  canSpeak, canListen */
import { state, side } from "./state.js";
import { asset } from "./asset.js";
export const canSpeak = typeof speechSynthesis !== "undefined";
const SR = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
export const canListen = !!SR;
const isEs = () => side() === "es", set = () => state.S?.settings || {};

/* Voice choice: phones and browsers ship many voices; the robotic ones are often listed first.
   Rank them so the most natural-sounding English voice wins (Premium/Enhanced/Natural/Neural). */
const ROBOTIC = /albert|bad news|bahh|bells|boing|bubbles|cellos|fred|good news|jester|junior|organ|ralph|superstar|trinoids|whisper|wobble|zarvox|eddy|flo\b|grandma|grandpa|reed|rocko|sandy|shelley|espeak/i;
function enVoices() {
  if (!canSpeak) return [];
  return speechSynthesis.getVoices().filter((v) => /^en[-_]/i.test(v.lang));
}
export function voiceScore(v) {
  const n = v.name; let s = 0;
  if (ROBOTIC.test(n)) s -= 100;
  if (/premium/i.test(n)) s += 60;
  if (/natural|neural/i.test(n)) s += 50;
  if (/enhanced/i.test(n)) s += 45;
  if (/google us english/i.test(n)) s += 35;
  if (/online/i.test(n)) s += 10;
  if (/\b(ava|zoe|evan|nathan|allison|susan|noelle|aria|jenny|guy|michelle|samantha|joelle|tom)\b/i.test(n)) s += 15;
  if (/^en[-_]US/i.test(v.lang)) s += 10; else if (/^en[-_](GB|CA|AU|IE|NZ)/i.test(v.lang)) s += 4;
  return s;
}
// Spanish side: Mexican Spanish first, then any other Spanish voice.
const esVoices = () => (canSpeak ? speechSynthesis.getVoices().filter((v) => /^es[-_]/i.test(v.lang)) : []);
function esScore(v) {
  const n = v.name; let s = 0;
  if (ROBOTIC.test(n)) s -= 100;
  if (/premium|natural|neural/i.test(n)) s += 50;
  if (/enhanced/i.test(n)) s += 45;
  if (/online/i.test(n)) s += 10;
  if (/^es[-_]MX/i.test(v.lang)) s += 40; else if (/^es[-_](US|419)/i.test(v.lang)) s += 25; else if (/^es[-_](CO|AR|CL|PE)/i.test(v.lang)) s += 12;
  if (/\b(paulina|dalia|jorge|sabina|raul|monica|marisol)\b/i.test(n)) s += 15;
  return s;
}
export function rankedVoices() { return isEs() ? esVoices().sort((a, b) => esScore(b) - esScore(a)) : enVoices().sort((a, b) => voiceScore(b) - voiceScore(a)); }
export const voiceKey = () => (isEs() ? "voiceEs" : "voice"); // each language remembers its own voice
export function voice() {
  const vs = rankedVoices(), want = set()[voiceKey()];
  return (want && vs.find((v) => v.name === want)) || vs[0] || null;
}
if (canSpeak) speechSynthesis.getVoices(); // the browser starts loading its voices

/* Recordings (voice/<word>.mp3) are downloaded first and played from memory through one shared player, which the first tap
   unlocks (iPhones need that). If anything fails, the phone's own voice says the word. */
const player = typeof Audio !== "undefined" && typeof URL !== "undefined" && URL.createObjectURL ? new Audio() : null, clips = {};
let turn = 0; // goes up with every new thing said, so a slow download never talks over the next one
if (player) document.addEventListener("click", () => { if (player.src) return; player.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA="; player.play()?.catch(() => {}); }, { capture: true, once: true });
export function hush() { turn++; if (player) player.pause(); if (canSpeak) speechSynthesis.cancel(); }
export const talking = () => (canSpeak && speechSynthesis.speaking) || !!(player && player.src && !player.paused && !player.ended);
const clip = (word) => (clips[word] = clips[word] || fetch(asset(`voice/${word}.mp3`)).then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); }).then((b) => URL.createObjectURL(b)).catch((e) => { delete clips[word]; throw e; }));
export const unrecorded = new Set(); // English board words without a recording: the voice says them and nothing is looked for
export function sayWord(word, then) {
  const aloud = () => say(then ? word + ". " + then : word);
  if (!player || isEs() || unrecorded.has(word)) return aloud(); // the recordings are English
  hush();
  const mine = turn;
  clip(word).then((url) => {
    if (mine !== turn) return;
    player.onended = () => { player.onended = null; if (then && mine === turn) say(then); };
    player.src = url; player.playbackRate = set().rate || 1;
    return player.play();
  }).catch(() => { if (mine === turn) aloud(); });
}
export function say(text, { slow = false } = {}) {
  hush();
  if (!canSpeak || !text) return;
  try {
    const v = voice();
    // Sentence by sentence: real pauses, and Chrome doesn't cut long text off
    (String(text).match(/[^.!?]+[.!?]+["”’]?|[^.!?]+$/g) || [text]).map((p) => p.trim()).filter(Boolean).forEach((p) => {
      const u = new SpeechSynthesisUtterance(p);
      u.lang = v ? v.lang : isEs() ? "es-MX" : "en-US"; u.rate = (slow ? 0.68 : 0.95) * (set().rate || 1); u.pitch = 1; if (v) u.voice = v;
      speechSynthesis.speak(u);
    });
  } catch (e) { /* no voice */ }
}
let rec = null;
export const listening = () => !!rec;
/* Listens once, or (talk: true) until stop(). onText(text so far); onEnd(text, error: "" | "not-allowed" | "no-speech" | ...).
   stop() keeps what was heard; stop(true) throws it away and onEnd isn't called. */
export function listen({ talk = false, lang, onText, onEnd }) { // lang: "en" | "es", when it isn't the side's own
  stopListening(true);
  if (!SR) { onEnd("", "not-supported"); return () => {}; }
  hush();
  const r = new SR();
  r.lang = (lang ? lang === "es" : isEs()) ? "es-MX" : "en-US"; r.interimResults = true; r.continuous = talk; r.maxAlternatives = 1;
  let fin = "", interim = "", err = "";
  r.onresult = (e) => {
    interim = "";
    for (let i = e.resultIndex; i < e.results.length; i++) { const x = e.results[i][0].transcript; if (e.results[i].isFinal) fin += x + " "; else interim += x; }
    onText?.((fin + interim).trim());
  };
  r.onerror = (e) => { err = e.error || "error"; };
  r.onend = () => { if (rec === r) rec = null; if (!r.dropped) onEnd((fin + interim).trim(), err); };
  try { r.start(); rec = r; } catch (e) { onEnd("", "start-failed"); }
  return (drop) => { if (rec === r) stopListening(drop); };
}
export function stopListening(drop) { const r = rec; if (!r) return; if (drop) { r.dropped = true; rec = null; } try { if (drop) r.abort(); else r.stop(); } catch (e) { /* already over */ } }
if (typeof document !== "undefined") document.addEventListener("visibilitychange", () => { if (document.hidden) stopListening(); }); // never listen in the background
