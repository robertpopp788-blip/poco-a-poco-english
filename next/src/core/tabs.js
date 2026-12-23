/* Two pages of the game at once (two tabs, or an old one still open). One storage, so each page sees what the other wrote: the one that is only
   open takes it over, and when both went on they are brought together like two phones (merge.js) instead of the last one winning.
   A page of v90 left open since before the switch (or since going back to it) is the hard one: it never looks, and writes its old copy over
   everything. So whatever v90 wrote is always brought together with what this game had, and a copy of it is kept. It may do that again and again. */
import * as St from "./state.js";
import * as router from "./router.js";
import { key, isShut, shut } from "./guard.js";
import { merge, contains, fed, follows, same } from "./merge.js";
import { keep, texts, erased } from "./copies.js";
import { emit } from "./bus.js";

const old = (S) => S.next?.by !== S.savedAt; // v90 saved it: it doesn't know this mark
/* What both may have grown from: what this page read and wrote, what the account held, kept copies (v90's last save before the switch is one). */
const base = () => { try { return St.parse(JSON.parse(localStorage.getItem("pocoapoco.base"))?.json); } catch (e) { return null; } };
const from = () => [base(), ...[...new Set([...St.texts(), ...texts()])].map((x) => x && St.parse(x))].filter(Boolean);
const epoch = (S) => +S?.next?.epoch || 0; // rises when a backup is loaded or the account starts over, on purpose
/* How often a word was seen, counted by two tabs at once: the higher count. Added up, as between two phones, it would grow at every meeting. */
const TIMES = ["seen", "right", "wrong"], counted = (r, a, b) => {
  for (const S of [r.S, r.ask?.mine, r.ask?.theirs]) for (const of of [(X) => X?.items, (X) => X?.pres?.items]) { const T = of(S) || {}, x = of(a), y = of(b); for (const k in T) if (x?.[k] && y?.[k]) for (const f of TIMES) if (f in T[k]) T[k][f] = Math.max(+x[k][f] || 0, +y[k][f] || 0); }
  return r;
};
St.meeting((was, there, mine) => {
  const theirs = St.parse(there); if (!theirs) { keep("broken", there); return mine; }
  if (!old(theirs) && epoch(theirs) !== epoch(mine)) { // one of them started over: nothing of the other comes back in, it is kept
    if (epoch(theirs) > epoch(mine)) { if (!contains(theirs, mine)) keep("tab", mine); return theirs; }
    if (!contains(mine, theirs)) keep("tab", there); mine.savedAt = mine.next.by = Math.max(theirs.savedAt || 0, mine.savedAt || 0) + 1; return mine;
  }
  const grown = from(); if (old(theirs)) keep("tab", there);
  const plain = (X) => ({ ...X, savedAt: 0, next: { ...X.next, by: 0 } });
  const { S, ask } = counted(merge(grown, theirs, mine), theirs, mine), late = (X) => { X.savedAt = X.next.by = Math.max(theirs.savedAt || 0, mine.savedAt || 0) + 1; return X; }; // newer than either: it has to reach the account
  if (S && !old(theirs) && (theirs.savedAt || 0) >= (mine.savedAt || 0) && same(plain(S), plain(theirs))) return theirs; // it is all there: the same text once more is no news to anybody
  if (S) return late(S);
  const here = !document.hidden; if (here || !old(theirs)) keep("tab", here ? there : JSON.stringify(mine)); // both did something on the island: the page in front goes on, the other is kept
  return late(here || old(theirs) ? ask.mine : ask.theirs);
});
/* now has everything of was, and wasn't started over before it. */
const has = (now, was) => !!was && epoch(now) >= epoch(was) && contains(now, was) && follows(now, was) && fed(now, was);
/* Every text that ever lay there comes by here, late and in a row. When two tabs write in the same moment each still finds its own text there while the news has the other's:
   then the news is brought in, once. Only what is missing is ever a reason to write, or three tabs would answer each other without end. */
addEventListener("storage", (e) => {
  if (e.key !== key(St.KEY) || !St.state.S || isShut() || St.away()) return; // somebody else is in by now, and this page starts again (cloud.js)
  if (e.newValue === null) { const b = base(); if (!erased(St.state.S, null) && (!b || !contains(b, St.state.S))) keep("lost", St.state.S); St.forget(); if (localStorage.getItem(St.KEY) === null) return void router.reset("welcome"); shut(); return location.reload(); } // reload: somebody has started there since // signed out or erased over there
  const theirs = St.parse(e.newValue); if (theirs && old(theirs)) emit("old:page"); // it is about to write over the account too
  if (St.pending()) return St.flush();
  const there = localStorage.getItem(St.KEY), now = St.parse(there), ours = theirs && !old(theirs), full = router.current()?.full; if (there === null) return; // gone since: that news is on its way
  if (ours && there === St.texts()[0]) { if (!has(St.state.S, theirs)) St.bring(e.newValue); return; }
  if (now && !old(now) && has(now, theirs) && has(now, St.state.S)) { if (!full) St.adopt(there); } // in a lesson: at its next save
  else if (ours && there !== e.newValue && !full && has(theirs, St.state.S)) St.adopt(e.newValue); // written over since by a page that never saw it: the next news brings them together
  else { St.save({ quiet: true }); St.flush(); }
});
