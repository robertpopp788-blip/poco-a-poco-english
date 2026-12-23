/* Screens and moving between them.
     screen("shop", { load: () => import("./shop.js"), full: false })      full: covers the world (lessons, boards)
     go("shop", { tab: "hats" })   back()   current() -> { name, params }
   The loaded module's default export draws the screen:
     export default function (el, params, ctx) { el.innerHTML = ...; return () => { cleanup } }      (may be async)
     ctx.on(event, fn)   app events, stopped when the screen closes          ctx.signal   an AbortSignal, aborted then (addEventListener, fetch)
     ctx.onBack(fn)      asked before leaving by back, Escape or a swipe: return true to stay (a sheet closed, "leave the lesson?").
                         On "home" Escape never leaves; it is the app event "escape", for what is open over the island
     ctx.redraw()        draws the same screen again in place                  ctx.title(text)   the window's title
   A name can be registered per side: go("lesson") opens "lesson:en" on the English side if there is one, else "lesson".
   What is open over the page (layers.js: every Sheet, Dialog and ask) goes first: Back, a swipe and Escape close the topmost and the page stays.
   When the page goes, all of it goes.
   go() options: { replace: true } takes this screen's place in the history (the end card after a round). params must be plain data. */
import { side } from "./state.js";
import { emit, on } from "./bus.js";
import { layers, holding, closeTop, closeAll, onLayer } from "./layers.js";

const defs = new Map(), layer = () => document.getElementById("screen");
let now = null, turn = 0, skip = 0, forgot = null;
/* Where we are in the browser's history. at: the number of the entry we stand on, 0 is the first of ours. A sheet has an entry of its own on top of
   its page's, so Back closes it also on the very first screen; up: how many of those lie under us now. One whose sheet was closed another way stays:
   the next page or sheet takes its place, or Back steps over it. want: the page these belong to. held: the entry we are on our way back to. */
let at = 0, up = 0, want = null, held = null, clock = 0;
const entry = () => ({ poco: at, over: up, name: want.name, params: want.params, side: side() });
export const screen = (name, def) => { defs.set(name, def); };
export const has = (name) => defs.has(name + ":" + side()) || defs.has(name);
export const current = () => (now ? { name: now.name, params: now.params, full: now.full } : null);
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

async function load(name) {
  const def = defs.get(name + ":" + side()) || defs.get(name) || defs.get("missing");
  try { return [def, (def.mod = def.mod || await def.load())]; } catch (e) {
    // A chunk that is gone: a newer version was published while this page was open. Load the page again, once.
    if (navigator.onLine && !sessionStorage.getItem("poco.retry")) { sessionStorage.setItem("poco.retry", "1"); location.reload(); return new Promise(() => {}); }
    throw e;
  }
}
function close(old, dir) {
  if (!old) return;
  old.ctl.abort(); old.offs.forEach((f) => f());
  try { old.cleanup?.(); } catch (e) { console.error("close " + old.name, e); }
  const el = old.el; el.inert = true; el.dataset.leaving = dir;
  const gone = () => el.remove();
  if (dir === "none" || calm() || !el.animate) return gone();
  el.animate(dir === "back" ? [{ opacity: 1 }, { opacity: 0, transform: "translateY(14px)" }] : [{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: "ease-in", fill: "forwards" }).finished.then(gone, gone);
}
async function draw(name, params, dir) {
  const mine = ++turn;
  document.body.classList.add("busy");
  let def, mod;
  try { [def, mod] = await load(name); sessionStorage.removeItem("poco.retry"); } catch (e) {
    if (mine !== turn) return; document.body.classList.remove("busy"); console.error("screen " + name, e); emit("offline", { screen: name }); if (!now) throw e; return;
  }
  if (mine !== turn) return;
  document.body.classList.remove("busy");
  const el = document.createElement("section");
  el.className = "screen"; el.dataset.screen = name; el.tabIndex = -1;
  const me = { name, params, el, full: !!def.full, ctl: new AbortController(), offs: [], asks: [], cleanup: null };
  const ctx = { signal: me.ctl.signal, el, name, params, on: (e, f) => { const off = on(e, f); me.offs.push(off); return off; }, onBack: (f) => me.asks.unshift(f), redraw: () => now === me && draw(name, params, "none"), title: (x) => { document.title = x ? x + " · Poco a Poco" : "Poco a Poco"; } };
  const old = now; now = me;
  document.body.dataset.screen = name; document.body.classList.toggle("full", me.full);
  ctx.title("");
  layer().append(el);
  if (dir !== "none") closeAll(); // opened while this page was on its way
  close(old, dir);
  if (dir !== "none" && !calm()) el.animate?.(dir === "back" ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { duration: 220, easing: "cubic-bezier(.2,.8,.3,1)" });
  try { me.cleanup = await mod.default(el, params, ctx) || null; } catch (e) { console.error("screen " + name, e); if (now === me) emit("screen:failed", { name, error: e, el }); }
  if (now !== me) { try { me.cleanup?.(); } catch (e) { /* closed while it was drawing */ } return; }
  if (!el.contains(document.activeElement)) el.focus({ preventScroll: true });
  emit("screen", { name, params, full: me.full });
}
const url = (name) => "#" + name;
const put = (how) => history[how + "State"](entry(), "", url(want.name));
export function go(name, params = {}, { replace = false } = {}) {
  const same = now && now.name === name;
  closeAll();
  if (held !== null) { held = null; up = 0; }
  const over = up > 0, fresh = !replace && !(same && JSON.stringify(now.params) === JSON.stringify(params));
  want = { name, params };
  if (fresh) { up = 0; if (!over) at++; }
  put(fresh && !over ? "push" : "replace");
  return draw(name, params, same && replace ? "none" : "go");
}
/* Asks the open screen first. true = it stays. */
const stays = () => !!now && now.asks.some((f) => { try { return f() === true; } catch (e) { console.error(e); return false; } });
export function back() {
  if (closeTop() || stays()) return;
  if (at - up > 0) { skip++; history.go(-up - 1); } else if (now?.name !== "home") go("home", {}, { replace: true });
}
/* Back to the first screen, forgetting the way here (after switching side, signing out). */
export async function reset(name = "home", params = {}) {
  const mine = turn; closeAll();
  if (at > 0) { const n = at; await new Promise((r) => { forgot = r; history.go(-n); setTimeout(r, 600); }); forgot = null; const p = history.state; at = p?.poco || 0; up = p?.over || 0; }
  if (mine === turn) return go(name, params, { replace: true }); // unless something else was opened meanwhile
}
/* The page stays although the browser went back: return to its entry. */
function hold(to) { held = to; clearTimeout(clock); clock = setTimeout(() => { held = null; }, 800); history.go(to - at); }

function moved(e) {
  const p = e.state; if (typeof p?.poco !== "number") return;
  if (forgot) return forgot();
  const was = at, asked = skip > 0, base = at - up, over = p.over || 0; if (asked) skip--;
  at = p.poco;
  if (held !== null) { if (at === held) held = null; else history.go(held - at); return; }
  if (holding()) return hold(was); // a scene is watched to its end
  const here = at - over === base; // still the same page
  if (at < was && !asked) {
    let n = was - at, shut = false; while (n > 0 && closeTop()) { n--; shut = true; }
    if (here) { up = over; if (!shut) { put("replace"); history.go(-up - 1); } return; } // its sheet was closed already: one more step
    if (!n) return hold(was);
    held = was; const no = stays(); held = null; if (no) return hold(was);
  } else if (here) { up = over; return; }
  closeAll(); up = over;
  // A page of another side (the browser's forward, or from before a reload): that side is closed now, so this one's first screen
  if ((p.side ?? null) !== (side() ?? null)) return void go(side() ? "home" : "welcome", {}, { replace: true });
  want = { name: p.name, params: p.params || {} }; draw(p.name, want.params, at < was ? "back" : "go");
}
function opened() {
  if (!want || held !== null || layers() <= up) return;
  const u = navigator.userActivation; if (u && !u.isActive && at - up > 0) return; // browsers step over what a page adds by itself; moved() keeps the page then
  at++; up++; put("push");
}

export function start(name, params = {}) {
  addEventListener("popstate", moved); onLayer(opened);
  addEventListener("keydown", (e) => { 
    if (e.key !== "Escape" || e.defaultPrevented || document.querySelector("dialog[open]")) return;
    e.preventDefault(); if (closeTop()) return;
    if (now?.name === "home") { if (!stays()) emit("escape", {}); } else back(); // on the island it only closes what is open there
  });
  at = history.state?.poco || 0; want = { name, params }; put("replace"); // after a reload the way back is still there
  return draw(name, params, "none");
}
