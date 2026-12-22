/* Easy or hard: one switch for every board of the game (S.next.learn.hard), what it means in each game, and which best score belongs to
   it. Everything that shows the switch or a best score takes its words from here. Light: it only needs the app and the kit.

     isHard()  setHard(true)          a board opened without { hard } follows it
     levelPick("flags", redraw)       the switch itself, with the right explanation.  "words" | "presidents" | "caps" (us, eu, af) | "flags" | "looks"
     levelText("caps")                -> [{ id: "easy", title, sub }, { id: "hard", title, sub }]
     bestShown(way, hard)             way = { best, bestHard, go(hard) }, as in screens/shelves.js
                                      -> { pct, secs, at, hard, label } or null.   label: "Best, hard: 92%"; a way with one level: "Best: 92%"
     topShown(ways)                   -> the same for the best of several ways, or null
     bestLabel(pct, hard)             hard: true | false | null (this way has no levels) */
import app from "../../core/app.js";
import { Pick } from "../../ui/index.js";
const t = app.t, box = () => { const n = (app.S.next = app.S.next || {}); return (n.learn = n.learn || {}); };
// A save from before the switch was shared: hard if any of its games was
const before = (S) => [S.pres, S.flags, S.caps, S.capsEu, S.capsAf, ...["a1", "a2", "b1", "b2", "c1", "c2"].flatMap((k) => [S[k], S.es?.[k]])].some((x) => x?.hard);
export const isHard = () => !!(app.S && (app.S.next?.learn?.hard ?? before(app.S)));
export const setHard = (v) => { box().hard = !!v; app.save(); };

const TEXT = {
  words: [["Found ones stay, with hints", "Se quedan, con pistas"], ["They close again, no hints", "Se cierran, sin pistas"]],
  presidents: [["Faces you find stay"], ["They close again"]],
  caps: [["Hints help you out"], ["No hints"]],
  flags: [["Flags you find stay"], ["They close again"]]
};
const GAME = { pres: "presidents", looks: "flags", us: "caps", eu: "caps", af: "caps" };
export const levelName = (hard) => (hard ? t("Hard", "Difícil") : t("Easy", "Fácil"));
export const levelText = (game) => (TEXT[GAME[game] || game] || TEXT.words).map(([en, es], i) => ({ id: i ? "hard" : "easy", title: levelName(!!i), sub: t(en, es || "") }));
export const levelPick = (game, onPick) => Pick(levelText(game), isHard() ? "hard" : "easy", (v) => { setHard(v === "hard"); onPick?.(isHard()); }, { label: "Easy or hard" });

/* One flag at a time is the same at both levels. */
export const oneLevel = (set, mode) => /^(flags|looks)$/.test(set) && mode === "one";
export const bestLabel = (pct, hard = null) => (hard === null ? t(`Best: ${pct}%`, `Tu mejor: ${pct}%`) : hard ? t(`Best, hard: ${pct}%`, `Tu mejor en difícil: ${pct}%`) : t(`Best, easy: ${pct}%`, `Tu mejor en fácil: ${pct}%`));
const shown = (b, hard) => (b ? { ...b, hard, label: bestLabel(b.pct, hard) } : null);
export function bestShown(way, hard = isHard()) {
  const p = way.go?.(hard)?.[1] || {};
  return oneLevel(p.set, p.mode) ? shown(way.best, null) : hard ? shown(way.bestHard, true) : shown(way.best, false);
}
export const topShown = (ways) => ways.flatMap((w) => [bestShown(w, true), bestShown(w, false)]).filter(Boolean).sort((a, b) => b.pct - a.pct || !!b.hard - !!a.hard || (a.secs || 0) - (b.secs || 0))[0] || null;
