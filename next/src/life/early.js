/* What Today can say about the island before the rules are there: they come after the island itself, seconds after the first picture, and a line
   that arrives late pushes everything else down. So the island works out, each time something changed, what Today will have to say the next
   time: today, tomorrow and the day after (index.js, with the real rules on a copy). Kept on this device only, never in the progress.
     remember(S, { "2026-12-22": { say, only, late } | { news: true } | null, … })
     early() -> the note, or null       never a guess: only for exactly the island it was worked out for (mark), else the line waits as before
   Small, and without a rule in it: register.js brings it with the first picture. */
import app from "../core/app.js";

const KEY = "pocoapoco.care", t = (p) => app.t(p[0], p[1]);
/* The small second line: on the English side the same thing in Spanish, elsewhere a word more. */
export const helped = (l, more) => t(l).help || (more ? t(more) : "");
/* All that needs care, in one line right under Start. go: where one looks after it. */
export function careNote(c) {
  const tax = c.only === "tax", farm = app.unlocked("farm") ? ["farm"] : ["home", { walk: true, place: "home" }];
  return { id: "care", first: true, icon: tax ? "letter" : "paw", hue: 4, title: t(c.say), sub: helped(c.say, tax ? null : c.late ? ["The shop is closed until the taxes are paid.", "La tienda abre cuando pagues los impuestos."] : null), go: tax ? ["taxes"] : farm };
}
/* Back after days away, or somebody was lost: b is S.next.life.back (catchup.js), away: three days or more. */
export function backNote(b, away) {
  const l = away ? ["Welcome back", "Qué bueno que volviste"] : ["News from your island", "Noticias de tu isla"];
  return { id: "back", first: true, icon: "island", hue: 4, title: t(l), sub: helped(l, b?.quiet ? ["The island rested while you were away.", "La isla descansó mientras no estabas."] : b?.animals.length + b?.companions.length ? ["A harvest, and some sad news too", "Una cosecha, y también una noticia triste"] : ["See what the island did meanwhile", "Mira qué hizo la isla mientras tanto"]), go: ["back"] };
}
/* Everything the line depends on, as a short number. */
export function mark(S) {
  const e = S?.eco || {}, x = [e.pets?.active, (e.pets?.owned || []).map((p) => [p.id, p.through]), e.farm?.date, e.farm?.feed, Object.entries(e.farm?.pens || {}).map(([id, p]) => [id, p.stock, (p.animals || []).map((a) => a.hunger)]), e.crops?.date,
    Object.entries(e.crops?.farms || {}).map(([id, f]) => [id, (f.plots || []).map((p) => p && [p.crop, p.dry, p.wet, !!p.dead])]), (e.tax?.bills || []).filter((b) => !b.paid).map((b) => b.due), (e.jobs?.workers || []).map((w) => [w.pet, w.job])];
  let h = 5381; for (const c of JSON.stringify(x)) h = (h * 33 + c.charCodeAt(0)) >>> 0; return h.toString(36);
}
export const remember = (S, days) => { try { localStorage.setItem(KEY, JSON.stringify({ mark: mark(S), days })); } catch (e) { /* no storage: the line comes later */ } };
export function early() {
  const S = app.S; if (!S?.eco) return null; const b = S.next?.life?.back; if (b) return backNote(b, b.days >= 3);
  let m = null; try { m = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* unreadable */ } if (!m?.days || m.mark !== mark(S)) return null;
  const day = app.today(), l = Object.keys(m.days).sort(); if (day > l.at(-1)) return backNote(null, true); // longer away than it could work out
  const c = m.days[day]; return !c ? null : c.news ? backNote(null, false) : careNote(c);
}
