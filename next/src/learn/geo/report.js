/* The end of a Geography round: the best score, the carrots, the day, the memory, and what to play next. The rules are v90's.

   finish(o)(sum) -> the view of the end screen (learn/player/end.js).   o = {
     game      "pres" | "flags" | "capsus" | "capseu" | "capsaf"          key    the name of its best score ("1-12", "eu:tap:hard")
     bests     where the best scores live                                 thing  what is paid for ("pres:1-12")
     again()   the same round once more       next: { title, icon, go }    the next best thing to play
     missed()  [{ text, sub, say, id }]       practise(ids)               a round of only those
     real      false: a round of only some items (missed ones, quick practice). No best score, no first finish
     tags, notes, line   more for the end screen } */
import { app, finished } from "../boards/deps.js";
import { mmss, today, result } from "../boards/score.js";
import { geoRound, things } from "./state.js";

export const go = (params, name = "board") => app.go(name, params, { replace: true });

const when = (d) => { const n = Math.round((new Date(d + "T12:00") - new Date(today() + "T12:00")) / 864e5); return n <= 1 ? "tomorrow" : `in ${n} days`; };
/* What the memory says about the sets of this round: learned for the first time, or a better medal. */
export const medals = ({ news, m }) => news.slice(0, 3).map((x) => `<span class="bd-medal">${m.medalSvg?.(x.level, 34) || ""}<span><b>${x.deck.name}</b>: ${x.learned ? "learned" : (m.LEVEL?.[x.level] || "").toLowerCase()}${x.next ? `. Next check ${when(x.next)}` : ""}</span></span>`);

export const finish = (o) => async (sum) => {
  const real = o.real !== false, map = things(), known = map.has(o.thing), first = real && known && !map.get(o.thing);
  const { prev, better } = result(o.bests, o.key, sum.right, sum.total, sum.secs, real);
  if (better) app.save();
  geoRound();
  const mem = await finished(o.game, o.key, { pct: sum.pct, secs: sum.secs, prev, better, all: real });
  const reward = app.pay(o.thing, first ? "first" : "again", sum.acc), missed = o.missed?.() || [];
  return {
    score: sum.pct + "%", scoreSub: `${sum.right} of ${sum.total}`, isNew: first, reward, best: { prev, better }, line: o.line ?? null, goal: better && !!prev,
    tags: [{ icon: "clock", text: mmss(sum.secs) }, ...(o.tags || [])], notes: [...medals(mem), ...(o.notes || [])],
    missed: missed.slice(0, 12).map(({ text, sub, say }) => ({ text, sub, say })),
    missedRun: missed.length && o.practise ? { title: missed.length === 1 ? "Practise this one" : `Practise these ${missed.length}`, icon: "refresh", go: () => o.practise(missed.map((x) => x.id)) } : null,
    again: { title: "Play again", go: o.again }, next: o.next || null
  };
};
