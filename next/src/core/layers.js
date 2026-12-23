/* What is open over the page: sheets, dialogs, a talk, a drawer. The topmost is on top of the pile. Back, a swipe back and Escape close it before
   the page changes, and none outlives its page (router.js). Whatever opens something puts it here:
     const gone = layer(() => box.close())     box.close is called when it has to go: at once, without asking and without an animation to wait for
     gone()                                    call it when it closes by itself; twice does no harm
   layer(close, { hold: 10000 })               a scene that is watched to its end (ui: Scene). For so many ms Back and Escape do nothing at all, then
                                               close is called whatever happened. Never more than LONGEST, so it can't keep anybody */
export const LONGEST = 15000;
const pile = []; let told = () => {};
export function layer(close, { hold = 0 } = {}) {
  const me = { close, hold: hold > 0 }; pile.push(me); told();
  if (me.hold) setTimeout(() => { me.hold = false; const i = pile.indexOf(me); if (i >= 0) { pile.splice(i, 1); close(); } }, Math.min(hold, LONGEST));
  return () => { const i = pile.indexOf(me); if (i >= 0) pile.splice(i, 1); };
}
export const layers = () => pile.length;
/* A scene is on: nothing closes and no page is left by hand. */
export const holding = () => pile.some((x) => x.hold);
export function closeTop() { if (holding()) return true; return shut(); }
function shut() { const me = pile.pop(); if (!me) return false; try { me.close(); } catch (e) { console.error("layer", e); } return true; }
export function closeAll() { for (let i = 0; i < 20 && shut(); i++); }
/* The router hears of each one that opens. */
export const onLayer = (f) => { told = f; };
