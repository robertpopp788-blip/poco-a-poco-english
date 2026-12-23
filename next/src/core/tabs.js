/* Two pages of the game at once (two tabs, or an old one still open). One storage, so each page sees what the other wrote: the one that is only
   open takes it over, and when both went on they are brought together like two phones (merge.js) instead of the last one winning.
   A page of v90 left open since before the switch (or since going back to it) is the hard one: it never looks, and writes its old copy over
   everything. So whatever v90 wrote is always brought together with what this game had, and a copy of it is kept. It may do that again and again. */
import * as St from "./state.js";
import * as router from "./router.js";
import { key, isShut, shut } from "./guard.js";
import { merge, contains, fed, follows } from "./merge.js";
import { keep, texts, erased } from "./copies.js";
import { emit } from "./bus.js";

const old = (S) => S.next?.by !== S.savedAt; // v90 saved it: it doesn't know this mark
/* What both may have grown from: what this page read and wrote, what the account held, kept copies (v90's last save before the switch is one). */
const base = () => { try { return St.parse(JSON.parse(localStorage.getItem("pocoapoco.base"))?.json); } catch (e) { return null; } };
const from = () => [base(), ...[...new Set([...St.texts(), ...texts()])].map((x) => x && St.parse(x))].filter(Boolean);
St.meeting((was, there, mine) => {
  const theirs = St.parse(there); if (!theirs) { keep("broken", there); return mine; }
  const grown = from(); if (old(theirs)) keep("tab", there);
  const { S, ask } = merge(grown, theirs, mine), late = (X) => { X.savedAt = X.next.by = Math.max(theirs.savedAt || 0, mine.savedAt || 0) + 1; return X; }; // newer than either: it has to reach the account
  if (S) return late(S);
  const here = !document.hidden; if (here || !old(theirs)) keep("tab", here ? there : JSON.stringify(mine)); // both did something on the island: the page in front goes on, the other is kept
  return late(here || old(theirs) ? ask.mine : ask.theirs);
});
addEventListener("storage", (e) => {
  if (e.key !== key(St.KEY) || !St.state.S || isShut() || St.away()) return; // somebody else is in by now, and this page starts again (cloud.js)
  if (e.newValue === null) { const b = base(); if (!erased(St.state.S, null) && (!b || !contains(b, St.state.S))) keep("lost", St.state.S); St.forget(); if (localStorage.getItem(St.KEY) === null) return void router.reset("welcome"); shut(); return location.reload(); } // reload: somebody has started there since // signed out or erased over there
  const theirs = St.parse(e.newValue); if (theirs && old(theirs)) emit("old:page"); // it is about to write over the account too
  if (St.pending()) return St.flush();
  if (theirs && !old(theirs) && St.texts().includes(e.oldValue) && contains(theirs, St.state.S) && follows(theirs, St.state.S) && fed(theirs, St.state.S)) { if (!router.current()?.full) St.adopt(e.newValue); else St.heard(e.newValue); } // in a lesson: at its next save. Until then it knows that text, or three tabs in lessons would answer each other without end
  else { St.save({ quiet: true }); St.flush(); }
});
