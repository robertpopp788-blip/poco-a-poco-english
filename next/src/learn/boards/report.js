/* The end of a round: the best score, the carrots, the memory, and what to play next. The rules are v90's.

   finish(o)(sum) -> the view of the end screen (learn/player/end.js).   o = {
     game      what the memory calls it: "pres" | "flags" | "capsus" ... | a word board      key    the name of its best score ("1-12", "eu:tap:hard")
     bests     where the best scores live            thing  what is paid for ("pres:1-12")     first()  is this its first finish ever?
     again()   the same round once more              next: { title, icon, go }                  the next best thing to play
     missed()  [{ text, sub, say, id }]              practise(ids)                              a round of only those
     real      false: a round of only some items (missed ones, quick practice). No best score, no first finish
     hard      true | false: the level, for the best score's label; null when this way has only one        last   see last.js
     after()   more to write down                    line, tags, notes()                        more for the end screen } */
import { app, el, finished, esc, words } from "./deps.js";
import { mmss, today, result } from "./score.js";
import { bestLabel } from "./level.js";
import { remember } from "./last.js";
import { FIRST_MAX } from "../../core/eco.js";

/* Opens a round, or another screen, in this one's place. */
export const go = (params, name = "board") => app.go(name, params, { replace: true });

const when = (d) => { const n = Math.round((new Date(d + "T12:00") - new Date(today() + "T12:00")) / 864e5); return n <= 1 ? ["tomorrow", "mañana"] : [`in ${n} days`, `en ${n} días`]; };
/* What the memory says about the sets of this round: learned for the first time, or a better medal. */
const medals = ({ news, m }) => news.slice(0, 3).map((x) => `<span class="bd-medal">${m?.medalSvg?.(x.level, 34) || ""}<span><b>${esc(x.deck.name)}</b>: ${standing(x, m)}</span></span>`);
const standing = (x, m) => { const l = x.learned ? 1 : x.level, [a, b] = x.next ? when(x.next) : ["", ""], low = (s) => (s?.[l] || "").toLowerCase(); return words(low(m?.LEVEL) + (a && `. Next check ${a}`), (m?.LEVEL_ES?.[l] || "") + (b && `. Próximo repaso ${b}`)); };

export const finish = (o) => async (sum) => {
  const real = o.real !== false, first = real && o.first();
  const { prev, better } = result(o.bests, o.key, sum.right, sum.total, sum.secs, real);
  o.after?.(); if (real && o.last) remember(o.last); app.save();
  const mem = await finished(o.game, o.key, { pct: sum.pct, secs: sum.secs, prev, better, all: real });
  const reward = app.pay(o.thing, first ? "first" : "again", sum.acc), missed = o.missed?.() || [], n = missed.length;
  const less = first && reward?.why === "first" && reward.amount < FIRST_MAX ? words(`${sum.pct}% pays ${reward.amount}, 100% pays ${FIRST_MAX}.`, `${sum.pct}% da ${reward.amount}, 100% da ${FIRST_MAX}.`) : "";
  return {
    score: sum.pct + "%", scoreSub: app.t(`${sum.right} of ${sum.total} first try`, `${sum.right} de ${sum.total} a la primera`), isNew: first, reward, best: { better }, line: o.line ?? null, goal: better && !!prev,
    tags: [...(prev ? [better ? { icon: "star", text: o.hard ? app.t("New best on hard!", "¡Tu mejor en difícil!") : app.t("New best!", "¡Tu mejor!"), cls: "pop" } : { text: bestLabel(prev.pct, o.hard ?? null) }] : []), { icon: "clock", text: mmss(sum.secs) }, ...(o.tags || [])], notes: [...medals(mem), ...(o.notes?.(sum) || []), less].filter(Boolean).map((x) => (typeof x === "string" ? el("span", { html: x }) : x)),
    missed: missed.slice(0, 12).map(({ text, sub, say }) => ({ text, sub, say })),
    missedRun: n && o.practise ? { title: app.t(n === 1 ? "Practice this one" : `Practice these ${n}`, n === 1 ? "Practica esta" : `Practica estas ${n}`), icon: "refresh", go: () => o.practise(missed.map((x) => x.id)) } : null,
    again: { title: app.t("Play again", "Otra vez"), go: o.again }, next: o.next || null
  };
};
