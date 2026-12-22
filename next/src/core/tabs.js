/* Two pages of the game at once (two tabs, or an old one still open). One storage, so each page sees what the other wrote: the one that is only
   open takes it over, and when both went on they are brought together like two phones (merge.js) instead of the last one winning. */
import * as St from "./state.js";
import * as router from "./router.js";
import { key } from "./guard.js";
import { merge, contains } from "./merge.js";
import { keep } from "./copies.js";

St.meeting((was, there, mine) => {
  const theirs = St.parse(there); if (!theirs || contains(mine, theirs)) return mine;
  const { S, ask } = merge(was.map(St.parse).find((x) => x && contains(theirs, x)) || null, theirs, mine); // the newest text both grew from
  if (S) return S;
  const here = !document.hidden; keep("tab", here ? there : JSON.stringify(mine)); // both did something on the island: the page in front goes on, the other is kept
  return here ? ask.mine : ask.theirs;
});
addEventListener("storage", (e) => {
  if (e.key !== key(St.KEY) || !St.state.S) return;
  if (e.newValue === null) { St.forget(); return void router.reset("welcome"); } // signed out or erased over there
  if (St.pending()) return St.flush();
  const theirs = St.parse(e.newValue); if (!theirs) return;
  if (contains(theirs, St.state.S)) { if (!router.current()?.full) St.adopt(e.newValue); } // in a lesson: at its next save
  else { St.save(); St.flush(); }
});
