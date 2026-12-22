/* The app object every area talks to. The full list of what's here, with examples, is in next/NOTES.md. */
import * as St from "./state.js";
import { on, emit } from "./bus.js";
import * as router from "./router.js";
import content from "./content.js";
import { t, gx, esc, helpOn } from "./i18n.js";
import { asset, own } from "./asset.js";
import { today, addDays } from "./dates.js";
import * as eco from "./eco.js";
import * as progress from "./progress.js";
import * as unlock from "./unlock.js";
import { cloud } from "./cloud.js";
import { PREVIEW, VERSION } from "./mode.js";

let switching = 0;
const app = {
  PREVIEW, VERSION,
  get S() { return St.state.S; }, save: St.save, flush: St.flush, P: St.P,
  get side() { return St.side(); }, get me() { return St.me(); }, setMe: St.setMe, look: St.look,
  /* Opens another side: its content and its home. False when it couldn't. A person who is new to that side goes to its welcome first. */
  async setSide(side, { to = "home", params = {} } = {}) {
    if (!St.SIDES[side]) return false;
    // Its content first, then everything at once: the side, the look and the place never tell different stories, also when there is no connection
    const mine = ++switching; document.body.classList?.add("busy");
    try { await content.load(side); } catch (e) { if (mine === switching) emit("offline", { side }); return false; } finally { document.body.classList?.remove("busy"); }
    if (mine !== switching) return false;
    const was = St.side();
    St.storeSide(side); dress();
    if (was !== side) emit("side", { side, was });
    if (app.S) { app.S.next.lastSide = side; }
    if (St.state.S?.eco) eco.eco();
    if (to) await router.reset(app.isNew ? "welcome" : to, params);
    return true;
  },
  /* True when this person still has to choose a level (or a side) before this side has anything for them. */
  get isNew() { const S = app.S; return !app.side || !S || (app.side === "en" && !!S.noLevel) || (app.side === "es" && !S.es); },
  /* Starts a side: a new save, or the first time on a side for someone who already plays another. */
  async begin({ name, level = 1 } = {}) {
    const side = app.side, c = side === "geo" ? null : await content.load(side);
    let S = app.S;
    if (side === "es") {
      if (!S) { S = St.newState(name, 1, null); S.noLevel = true; } else if (name) S.settings.name = name;
      S.es = St.newProg(level, c);
    } else if (side === "geo") {
      if (!S) { S = St.newState(name, 1, null); S.noLevel = true; } else if (name) S.settings.name = name;
    } else if (S) {
      St.SKILLS.forEach((k) => (S.skills[k].ptr = St.firstIdx(c, k, level))); S.level = level; if (name) S.settings.name = name; delete S.noLevel;
    } else S = St.newState(name, level, c);
    St.state.S = St.repair(S); content.measure(); St.save(); emit("state", S);
  },
  on, emit,
  screen: router.screen, go: router.go, back: router.back, current: router.current, reset: router.reset, hasScreen: router.has,
  content, t, gx, esc, helpOn, asset, own, today, addDays,
  eco: eco.eco, needEco: eco.needEco, soonEco: eco.soonEco, pay: eco.pay, payLesson: eco.payLesson, payTag: eco.payTag,
  nextStep: progress.nextStep, levelNow: progress.levelNow, addStep: progress.addStep, streak: (d) => St.streak(d || app.days()), bestStreak: (d) => St.bestStreak(d || app.days()),
  /* The open side's days played: { "2026-12-21": ... } */
  days: () => (app.side === "geo" ? St.geoDays() : app.P()?.days) || {},
  unlocked: unlock.unlocked, unlockNext: unlock.next,
  cloud,
  toast: (text, o) => emit("toast", { text, ...o }),
  calm: () => matchMedia("(prefers-reduced-motion: reduce)").matches
};
/* body[data-side] picks the theme (ui/tokens.css); data-me the character. */
export function dress() {
  document.body.dataset.side = app.side || "none"; document.body.dataset.me = app.me;
  document.documentElement.lang = "en";
  const c = getComputedStyle(document.body).getPropertyValue("--bar").trim(), m = document.querySelector('meta[name="theme-color"]');
  if (c && m) m.content = c;
}
on("me", dress);

/* The old modules (farm-state.js, jobs.js, kitchen.js, crops-state.js ...) talk to window.POCO_APP. */
const old = globalThis.POCO_APP = {
  get S() { return app.S; }, save: app.save, ECO: () => eco.eco(), today, esc, bi: (en, es) => { const x = t(en, es); return x.help ? `${x.main} · ${x.help}` : x.main; },
  side: () => app.side, me: () => app.me, look: app.look, isGeo: () => app.side !== "en", toast: (h) => app.toast(String(h).replace(/<[^>]+>/g, "")), get view() { return router.current()?.name || ""; }, onSave: [], lib: {}
};
on("save", (S) => old.onSave.forEach((f) => { try { f(S); } catch (e) { console.error(e); } }));

globalThis.app = app; // for the console and the tests
export default app;
