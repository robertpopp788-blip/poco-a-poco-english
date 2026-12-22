/* What Name it saves: v90's S.life.nameIt and memory items, word for word, and how she likes to answer (S.next.nameit). */
import app from "../../core/app.js";
import content from "../../core/content.js";
import old from "../../../../life/name-it.js?core";
import * as M from "../memory/index.js";
import { word, label, learning, memId, pick, ROUND } from "./words.js";

export const learn = () => learning(app.side);
export const state = () => old.state();
export const mine = () => (app.S.next.nameit ||= { how: "tap" });
export const tapped = (key) => { if (word(key)) { old.tapped(key); app.save(); } };
export const say = (key, slow) => { const l = label(key, learn()); return old.speak(l.say, l.lang, slow); };
export const hush = () => globalThis.speechSynthesis?.cancel?.();
export const named = (key) => state().right[learn() + ":" + key] || 0;

const norm = (s) => String(s).toLowerCase().replace(/[’‘']/g, "").replace(/[^a-z0-9áéíóúüñ\s]/g, " ").replace(/\s+/g, " ").trim(), bare = (s) => norm(String(s).replace(/^(el|la|los|las)\s+/i, ""));
/** The word board and the lesson that have this word too. */
const links = {};
export function link(key) {
  const l = learn(), id = l + ":" + key, w = word(key), target = norm(l === "en" ? w.en : w.bare); if (links[id]) return links[id];
  const c = M.catalog(), deck = app.side === "geo" ? null : c?.decks.find((d) => d.board?.list.some((x) => bare(x.en) === target)); if (!c) return {};
  const lesson = ((content.now() || {}).vocab || []).some((v) => String(l === "en" ? v.en : v.es).split(/\s*[/,]\s*/).some((x) => bare(x) === target));
  return (links[id] = { deck: deck || null, item: deck?.board.list.find((x) => bare(x.en) === target).en, lesson });
}
/** One answer, as it went on the first try. -> { fresh }: right for the first time ever */
export function answer(key, ok, { ms = 0, hint = false, easy = false } = {}) {
  const st = state(), id = learn() + ":" + key, fresh = !!ok && !st.right[id];
  if (ok) st.right[id] = (st.right[id] || 0) + 1;
  M.rules.seen(M.mem(), memId(key, learn()), { ok: !!ok, ms: ms > 0 && ms < 60000 ? ms : 0, hint: !!hint, easy: !!easy, day: app.today() });
  M.dayRec().act = true;
  const b = link(key); if (b.deck) M.seen(b.deck.board, b.item, { ok: !!ok, easy: !!easy });
  app.save(); return { fresh };
}
/** The end of a round. Carrots as in v90: a whole round, on the English side. */
export function finish(r) {
  state().rounds++; app.save();
  return app.side === "en" && r.asked >= ROUND ? app.payLesson("nameit", r.right / r.asked, "learn", r.fresh) : null;
}
export const next = (things, asked) => pick(things, { asked, right: state().right, items: M.mem().items, learn: learn(), day: app.today(), core: M.rules });
