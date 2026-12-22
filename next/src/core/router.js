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
   go() options: { replace: true } takes this screen's place in the history (the end card after a round). params must be plain data. */
import { side } from "./state.js";
import { emit, on } from "./bus.js";

const defs = new Map(), layer = () => document.getElementById("screen");
let now = null, depth = 0, turn = 0, skip = 0, forgot = null;
const entry = (name, params) => ({ poco: depth, name, params, side: side() });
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
  close(old, dir);
  if (dir !== "none" && !calm()) el.animate?.(dir === "back" ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { duration: 220, easing: "cubic-bezier(.2,.8,.3,1)" });
  try { me.cleanup = await mod.default(el, params, ctx) || null; } catch (e) { console.error("screen " + name, e); if (now === me) emit("screen:failed", { name, error: e, el }); }
  if (now !== me) { try { me.cleanup?.(); } catch (e) { /* closed while it was drawing */ } return; }
  if (!el.contains(document.activeElement)) el.focus({ preventScroll: true });
  emit("screen", { name, params, full: me.full });
}
const url = (name) => "#" + name;
export function go(name, params = {}, { replace = false } = {}) {
  const same = now && now.name === name;
  if (!replace && !(same && JSON.stringify(now.params) === JSON.stringify(params))) { depth++; history.pushState(entry(name, params), "", url(name)); }
  else history.replaceState(entry(name, params), "", url(name));
  return draw(name, params, same && replace ? "none" : "go");
}
/* Asks the open screen first. true = it stays. */
const stays = () => !!now && now.asks.some((f) => { try { return f() === true; } catch (e) { console.error(e); return false; } });
export function back() {
  if (stays()) return;
  if (depth > 0) { skip = 1; history.back(); } else if (now?.name !== "home") go("home", {}, { replace: true });
}
/* Back to the first screen, forgetting the way here (after switching side, signing out). */
export async function reset(name = "home", params = {}) {
  const mine = turn;
  if (depth > 0) { const n = depth; depth = 0; await new Promise((r) => { forgot = r; history.go(-n); setTimeout(r, 600); }); forgot = null; }
  if (mine === turn) return go(name, params, { replace: true }); // unless something else was opened meanwhile
}

export function start(name, params = {}) {
  addEventListener("popstate", (e) => {
    if (forgot) return forgot();
    let st = e.state; if (!st || !st.poco && st.poco !== 0) return;
    const asked = skip === 1; skip = 0;
    if (st.poco < depth && !asked && stays()) { history.pushState(entry(now.name, now.params), "", url(now.name)); return; }
    // A page of another side (the browser's forward, or from before a reload): that side is closed now, so this one's first screen
    if ((st.side ?? null) !== (side() ?? null)) { depth = st.poco; return void go(side() ? "home" : "welcome", {}, { replace: true }); }
    const dir = st.poco < depth ? "back" : "go";
    depth = st.poco; draw(st.name, st.params || {}, dir);
  });
  addEventListener("keydown", (e) => { 
    if (e.key !== "Escape" || e.defaultPrevented || document.querySelector("dialog[open]")) return;
    e.preventDefault();
    if (now?.name === "home") { if (!stays()) emit("escape", {}); } else back(); // on the island it only closes what is open there
  });
  history.replaceState(entry(name, params), "", url(name));
  return draw(name, params, "none");
}
