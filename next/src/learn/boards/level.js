/* Easy or hard: one switch for each kind of game (S.next.learn.levels), what it means in each, and which best score belongs to
   it. Everything that shows the switch or a best score takes its words from here. Light: it only needs the app and the kit.
   Every kind starts on Easy, also for a save from v90 (one old hard board made every new one hard), and stays on Hard once that is
   chosen here for that kind. The words of each language have their own.

     isHard("flags")  setHard(true, "flags")          a board opened without { hard } follows it
     isHard()  setHard(true)          without a kind: all the kinds of this side together
     levelPick("flags", redraw)       the switch itself, with the right explanation.  "words" | "presidents" | "caps" (us, eu, af) | "flags" | "looks"
     levelText("caps")                -> [{ id: "easy", title, sub }, { id: "hard", title, sub }]
     bestShown(way, hard)             way = { best, bestHard, go(hard) }, as in screens/shelves.js
                                      -> { pct, secs, at, hard, label } or null.   label: "Best, hard: 92%"; a way with one level: "Best: 92%"
     topShown(ways)                   -> the same for the best of several ways, or null
     bestLabel(pct, hard)             hard: true | false | null (this way has no levels) */
import app from "../../core/app.js";
import { Pick } from "../../ui/index.js";
const t = app.t, box = () => { const n = (app.S.next = app.S.next || {}); return (n.learn = n.learn || {}); };
const GAME = { pres: "presidents", looks: "flags", us: "caps", eu: "caps", af: "caps" }, kind = (g) => (g === "words" ? `words:${app.side}` : GAME[g] || g);
const kinds = (g) => (g ? [kind(g)] : app.side === "geo" ? ["presidents", "caps", "flags"] : [kind("words")]);
export const isHard = (game) => !!app.S && kinds(game).every((k) => app.S.next?.learn?.levels?.[k] === true);
export const setHard = (v, game) => { const b = box(); b.levels = { ...b.levels }; kinds(game).forEach((k) => { b.levels[k] = !!v; }); app.save(); };

const TEXT = {
  words: [["Found ones stay, with hints", "Se quedan, con pistas"], ["They close again, no hints", "Se cierran, sin pistas"]],
  presidents: [["Faces you find stay"], ["They close again"]],
  caps: [["Hints help you out"], ["Three tries, no hints"]],
  flags: [["Flags you find stay"], ["They close again"]]
};
export const levelName = (hard) => (hard ? t("Hard", "Difícil") : t("Easy", "Fácil"));
export const levelText = (game) => (TEXT[GAME[game] || game] || TEXT.words).map(([en, es], i) => ({ id: i ? "hard" : "easy", title: levelName(!!i), sub: t(en, es || "") }));
export const levelPick = (game, onPick) => Pick(levelText(game), isHard(game) ? "hard" : "easy", (v) => { setHard(v === "hard", game); onPick?.(v === "hard"); }, { label: "Easy or hard" });

/* One flag at a time is the same at both levels. */
export const oneLevel = (set, mode) => /^(flags|looks)$/.test(set) && mode === "one";
export const bestLabel = (pct, hard = null) => (hard === null ? t(`Best: ${pct}%`, `Tu mejor: ${pct}%`) : hard ? t(`Best, hard: ${pct}%`, `Tu mejor en difícil: ${pct}%`) : t(`Best, easy: ${pct}%`, `Tu mejor en fácil: ${pct}%`));
const shown = (b, hard) => (b ? { ...b, hard, label: bestLabel(b.pct, hard) } : null);
export function bestShown(way, hard) {
  const p = way.go?.(!!hard)?.[1] || {}; hard ??= isHard(p.set);
  return oneLevel(p.set, p.mode) ? shown(way.best, null) : hard ? shown(way.bestHard, true) : shown(way.best, false);
}
export const topShown = (ways) => ways.flatMap((w) => [bestShown(w, true), bestShown(w, false)]).filter(Boolean).sort((a, b) => b.pct - a.pct || !!b.hard - !!a.hard || (a.secs || 0) - (b.secs || 0))[0] || null;
