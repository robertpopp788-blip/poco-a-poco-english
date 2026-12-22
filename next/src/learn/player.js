/* The round engine: every lesson, board and quick check is a round. Usage and examples: README.md in this folder.
     startRound(options) -> round        registerExercise(type, { render, check, load, … })
     registerRound(kind, open)           savedRound(), resumeRound(), dropSaved()       currentRound() */
import "./player.css";
import { state, side as openSide, save } from "../core/state.js";
import { emit } from "../core/bus.js";
import { today } from "../core/dates.js";
import { t } from "../core/i18n.js";
import { stopListening } from "../core/speech.js";
import { iconSvg } from "../ui/icons.js";
import { h, words, buzz, anim, pop, wobble, rise, burst, fly, glide, calm } from "./player/dom.js";
import { garland } from "./player/garland.js";
import { game, onBeat, heatOf } from "./player/sound.js";
import { speak, hush, quiet, talking } from "./player/follow.js";

/* ---------- the games ---------- */
const TYPES = new Map(), OPEN = new Map();
/** A kind of question. def = { render(x), check?(value, item, x), load?: () => import(…) (its default export is the rest of def) } */
export function registerExercise(type, def) { TYPES.set(type, def); }
async function typeOf(name) {
  const d = TYPES.get(name); if (!d) throw new Error("No exercise type: " + name);
  if (!d.render && d.load) Object.assign(d, (await d.load()).default);
  return d;
}

/* ---------- leaving and coming back ---------- */
/** How to open a saved round of this kind again: open(params, saved) builds its items and calls startRound with restore: saved. */
export function registerRound(kind, open) { OPEN.set(kind, open); }
const shelf = () => { const n = state.S && (state.S.next = state.S.next || {}); return n && (n.round = n.round || {}); };
/** The round left half way today on this side, or null: { kind, id, title, params, done, total, items: [{ id, … }] } */
export function savedRound(side = openSide()) { const r = shelf()?.[side]; return r && r.day === today() && r.items?.length ? r : null; }
export function dropSaved(side = openSide()) { const b = shelf(); if (b?.[side]) { delete b[side]; save(); } }
export function resumeRound(side = openSide()) { const r = savedRound(side), open = r && OPEN.get(r.kind); return open ? open(r.params, r) : null; }

let R = null;
export const currentRound = () => R;
const PRAISE = ["Nice!", "Yes!", "You got it!", "Lovely!", "Perfect!", "Exactly!", "That's it!"];
const CHEER = { 3: t("3 in a row"), 5: t("5 in a row!"), 7: t("On a roll!"), 10: t("10! Unstoppable"), 15: t("15! Wow"), 20: t("20 in a row!!") };
let praise = 0;

/* Sky, sun and hills. The sun climbs with every answer and grows its rays with the streak. */
const HILLS = `<svg class="pl-hills" viewBox="0 0 400 130" preserveAspectRatio="none" aria-hidden="true"><path class="a" d="M0 62C60 20 120 22 190 52S330 88 400 40V130H0z"/><path class="b" d="M0 92C80 52 150 66 220 84S350 76 400 62V130H0z"/></svg>`;
const SUN = `<svg class="pl-sun" viewBox="-100 -100 200 200" aria-hidden="true"><g class="rays">${Array.from({ length: 16 }, (_, i) => `<path transform="rotate(${i * 22.5})" d="M-5-54L0-92 5-54z"/>`).join("")}</g><circle r="46"/></svg>`;

export function startRound(o) {
  R?.close(true);
  const S = state.S, side = o.side || openSide() || "en", lang = o.lang || (side === "es" ? "es" : "en");
  const scored = (x) => !x.intro && !x.uncounted, size = (x) => (scored(x) && !x.retry ? x.count || 1 : 0);
  const keep = o.restore || null, queue = o.items.map((i, k) => { const s = keep?.items?.[k]; return s && s.id === i.id ? { ...i, ...s, type: i.type } : i; });
  const total = keep ? keep.total : o.total || queue.reduce((n, x) => n + size(x), 0);
  const g = garland(side, total);
  const r = { id: o.id, kind: o.kind, title: o.title, side, lang, total, done: keep?.done || 0, right: keep?.right || 0, best: keep?.best || 0, streak: 0, missed: [], newCount: keep?.newCount ?? queue.filter((x) => x.isNew).length, queue, item: null, over: false };
  const t0 = Date.now() - (keep?.secs || 0) * 1000;
  (keep?.marks || []).forEach((m, k) => m && g.set(k, m));

  /* ---------- the screen ---------- */
  const badge = h("div.pl-streak", { role: "status" }), bar = h("header.pl-top", {}, h("button.pl-x", { "aria-label": "Leave the round", html: iconSvg("close"), onclick: () => ask() }), g.el, badge);
  const stage = h("main.pl-stage"), minor = h("div.pl-minor"), main = h("button.pl-main", { hidden: true }), dock = h("footer.pl-dock", {}, minor, main), sheet = h("section.pl-fb", { hidden: true, "aria-live": "polite" });
  const cheer = h("div.pl-cheer", { "aria-hidden": "true" });
  const root = h("div.pl", { "data-side": side, "data-kind": o.kind, role: "dialog", "aria-modal": "true", "aria-label": String(o.title?.main ?? o.title ?? "Round"), tabindex: "-1" },
    h("div.pl-sky", { html: SUN + HILLS }), bar, stage, dock, sheet, cheer);
  root.style.setProperty("--p", total ? r.done / total : 0);
  const before = document.activeElement;
  (o.host || document.body).append(root);
  document.documentElement.classList.add("pl-open");
  if (!calm()) root.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180 });
  root.focus({ preventScroll: true });
  /* The keyboard of a phone covers the page: the round lives in what is left. */
  const vv = globalThis.visualViewport, fit = () => { const H = vv ? vv.height : innerHeight; root.style.setProperty("--vh", H + "px"); root.style.setProperty("--vt", (vv ? vv.offsetTop : 0) + "px"); root.classList.toggle("keys", innerHeight - H > 120 || H < 480); };
  fit(); vv?.addEventListener("resize", fit); vv?.addEventListener("scroll", fit); addEventListener("resize", fit);
  game.start(side);
  const offBeat = onBeat((b, heat) => { if (heat >= 2 && badge.firstChild) anim(badge, [{ transform: "scale(1)" }, { transform: `scale(${b % 2 ? 1.05 : 1.12})`, offset: 0.25 }, { transform: "scale(1)" }], { duration: 320 }); });

  const setHeat = () => { const heat = heatOf(r.streak); root.dataset.heat = heat; badge.innerHTML = r.streak >= 2 ? `${iconSvg("fire")}<b>${r.streak}</b><span class="pl-sr"> in a row</span>` : ""; badge.classList.toggle("on", r.streak >= 2); };
  setHeat();
  const spot = () => (g.one ? Math.min(g.n - 1, r.done) : Math.min(g.n - 1, Math.floor((r.done / total) * g.n)));
  const progress = () => { root.style.setProperty("--p", total ? Math.min(1, r.done / total) : 1); if (!g.one) g.fill(r.done / total); };

  /* ---------- one question ---------- */
  let x = null, busy = false, fbAt = 0, goOn = null;
  function clearX() { if (!x) return; x.dead = true; x.offs.forEach((f) => { try { f(); } catch (e) { console.error(e); } }); x = null; }
  function buildX(item, def, k) {
    const alive = (f) => (...a) => { if (!me.dead) return f(...a); };
    const me = {
      item, el: null, round: r, side, lang, S, total, def, offs: [], dead: false, settled: false, k,
      h, words, t, icon: iconSvg, pop, wobble, burst, fly, glide, buzz, calm, rise,
      /** Runs f later, unless the question is over by then. */
      later: (f, ms) => { const id = setTimeout(alive(f), ms); me.offs.push(() => clearTimeout(id)); return id; },
      on: (el, ev, f, opt) => { el.addEventListener(ev, f, opt); me.offs.push(() => el.removeEventListener(ev, f, opt)); },
      off: (f) => me.offs.push(f),
      speak: (text, opt) => speak(text, opt), hush, talking,
      /** The big button. -> { enable(bool), label(text), hide(), el } */
      main(label, run, { disabled = false, icon } = {}) {
        const put = (l) => { main.replaceChildren(...(icon ? [h("span.pl-ic", { html: iconSvg(icon) })] : []), l?.main !== undefined ? words(l) : h("span", { text: l })); };
        put(label); main.hidden = false; main.disabled = disabled; main.onclick = () => { if (!main.disabled && !busy) run(); };
        return { el: main, enable: (v = true) => { main.disabled = !v; }, label: put, hide: () => { main.hidden = true; } };
      },
      /** Small buttons over the big one: [{ label, icon, run }] */
      minor(list) { minor.replaceChildren(...(list || []).filter(Boolean).map((b) => h("button.pl-small", { onclick: (e) => { if (!busy) b.run(e.currentTarget); }, "aria-label": b.aria, "data-id": b.id }, b.icon ? h("span.pl-ic", { html: iconSvg(b.icon) }) : null, b.label ? words(b.label) : null))); },
      /** Checks an answer with the exercise's own check() and lands it. */
      answer(value) { if (me.settled) return; const res = def.check(value, item, me); if (res && res.ok != null) me.settle(res); return res; },
      settle, tick, next: () => advance(),
      /** Asks this question in another way instead (no microphone: type it). */
      swap: (other) => { queue.unshift({ ...item, ...other }); advance(); },
      /** Something to have again (item.kept) when a round left half way is opened later. */
      keep(v) { me.kept = v; stash(); },
      /** Skips the feedback sheet: the exercise shows its own ending and calls next(). */
      quietly(res) { settle({ ...res, bare: true }); }
    };
    return me;
  }
  async function advance() {
    if (r.over) return;
    if (goOn) { goOn = null; }
    stopListening(true); clearX(); hideSheet();
    main.hidden = true; minor.replaceChildren(); busy = false;
    if (!queue.length) return end();
    const item = r.item = queue.shift(), def = await typeOf(item.type); if (r.over || r.item !== item) return;
    const me = x = buildX(item, def, item.retry || !scored(item) ? -1 : spot());
    if (me.k >= 0) g.set(me.k, "now");
    game.scene(item.scene || (scored(item) && !item.retry && r.total > 3 && r.done === r.total - 1 && !queue.some(scored) ? "last" : null));
    me.el = h("div.pl-ex", { class: "pl-t-" + item.type.replace(/\W/g, "-"), "data-id": item.id });
    stage.replaceChildren(me.el); stage.scrollTop = 0; root.classList.remove("fb-ok", "fb-no");
    if (item.retry) me.el.append(h("p.pl-again", { html: iconSvg("refresh") }, words(t("Once more", "Otra vez"))));
    const out = def.render(me); if (typeof out === "function") me.off(out);
    if (!calm()) me.el.animate([{ opacity: 0, transform: "translateX(26px)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: "cubic-bezier(.2,.8,.2,1)" });
    if (!root.contains(document.activeElement) || document.activeElement === document.body) root.focus({ preventScroll: true });
  }
  function hit(ok, at) {
    r.streak = ok ? r.streak + 1 : 0; r.best = Math.max(r.best, r.streak);
    game.cue(ok, r.streak); setHeat();
    if (ok) { buzz(14); if (at) burst(at, { n: 8 + heatOf(r.streak) * 3, far: 70 + heatOf(r.streak) * 14, host: root }); pop(badge, 1.3); } else buzz([30, 50, 30]);
    const c = ok && CHEER[r.streak];
    if (c) { cheer.textContent = c.main; anim(cheer, [{ opacity: 0, transform: "translate(-50%,20px) scale(.6) rotate(-6deg)" }, { opacity: 1, transform: "translate(-50%,0) scale(1.08) rotate(-3deg)", offset: 0.25 }, { opacity: 1, transform: "translate(-50%,-4px) scale(1) rotate(-3deg)", offset: 0.7 }, { opacity: 0, transform: "translate(-50%,-30px) scale(.95) rotate(-3deg)" }], { duration: 1300 }); }
  }
  /** One answer inside a longer game (a board's square, a line of a paragraph). at: the element it landed on. n: how much it counts. */
  function tick(ok, { at, id, count = true, mark, retry = false, quiet: hush1 = false, bonus = false } = {}) {
    if (!x || r.over) return;
    if (count && !retry) { const k = spot(); r.done++; if (ok) r.right++; if (g.one) g.set(k, ok ? mark || "full" : ""); if (!ok) g.nudge(k); progress(); }
    if (!hush1) { hit(ok, ok ? at : null); if (!ok && at) wobble(at); }
    emit("answer", { ok, streak: r.streak, kind: o.kind, id: id ?? x.item.id, bonus });
    if (!bonus) stash();
  }
  /** The answer to this question. res = { ok, at?, title?, body? (html or element), why? (html), say?, words?, hard?, wait?, bare?, noRetry? } */
  function settle(res) {
    const me = x; if (!me || me.settled || r.over) return;
    me.settled = busy = true; stopListening(true);
    const item = me.item, ok = !!res.ok;
    if (!item.intro) {
      if (!item.retry) {
        const k = me.k;
        if (!item.count && !item.uncounted) { r.done++; if (ok) r.right++; }
        if (!ok && !r.missed.some((m) => m.id === item.id)) r.missed.push(item);
        if (g.one && !item.count && !item.uncounted) { g.set(k, ok ? "full" : "x"); if (!ok) { g.marks[k] = ""; g.nudge(k); } }
        o.record?.(item, res);
        if (!ok && o.retry !== false && !item.noRetry && !res.noRetry) queue.splice(Math.min(3, queue.length), 0, { ...(o.again ? o.again(item) : item), retry: true, isNew: false, k });
      } else if (ok && g.one && item.k >= 0) g.set(item.k, "mended");
      progress();
      if (!item.count) { hit(ok, ok ? res.at || me.el.querySelector(".pl-gap") || me.el : null); emit("answer", { ok, streak: r.streak, kind: o.kind, id: item.id }); }
      stash();
    }
    if (res.say) speak(res.say, { words: res.words });
    if (res.bare) return;
    showSheet(me, res, ok);
  }
  function showSheet(me, res, ok) {
    fbAt = Date.now();
    const title = res.title ?? (ok ? PRAISE[praise++ % PRAISE.length] : t("Let's look", "Vamos a ver")), next = h("button.pl-next", { onclick: () => go() }, words(ok ? t("Next") : t("Got it", "Entendido")), h("i.pl-fuse"));
    const node = (v) => (v == null ? null : typeof v === "string" ? h("div", { html: v }) : v);
    sheet.className = "pl-fb " + (ok ? "ok" : "no"); root.classList.add(ok ? "fb-ok" : "fb-no");
    sheet.replaceChildren(h("div.pl-fbin", {}, h("div.pl-fbt", { html: iconSvg(ok ? "check" : "bulb") }, title?.main !== undefined ? words(title, "b") : h("b", { text: title })),
      res.body ? h("div.pl-fbb", {}, node(res.body)) : null, res.why ? h("div.pl-why", {}, node(res.why)) : null, node(res.extra)), next);
    sheet.hidden = false; main.hidden = true; minor.replaceChildren();
    anim(sheet, [{ transform: "translateY(100%)" }, { transform: "none" }], { duration: 300 });
    if (!(document.activeElement?.tagName === "INPUT" || document.activeElement?.tagName === "TEXTAREA")) next.focus({ preventScroll: true });
    const go = () => { if (goOn === go && Date.now() - fbAt > 250) { goOn = null; advance(); } };
    goOn = go;
    /* A right answer goes on by itself once the sentence has been said. A miss waits for her. */
    if (ok && res.wait !== false && !res.why) {
      const min = res.wait || 1100, hold = () => { clearTimeout(timer); sheet.classList.add("held"); };
      sheet.style.setProperty("--wait", min + "ms"); sheet.classList.add("auto");
      const timer = setTimeout(async () => { await quiet(5000); if (goOn === go && !sheet.classList.contains("held")) advance(); }, min);
      me.off(() => clearTimeout(timer));
      sheet.querySelectorAll("button").forEach((b) => b !== next && b.addEventListener("click", hold));
    }
  }
  function hideSheet() { if (!sheet.hidden) { sheet.hidden = true; sheet.replaceChildren(); } }
  root.addEventListener("click", (e) => { if (goOn && x && Date.now() - fbAt > 250 && !e.target.closest("button, a, input, textarea, .pl-top")) goOn(); });

  /* ---------- keys ---------- */
  function onKey(e) {
    if (r.over && !root.isConnected) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const box = root.querySelector("dialog[open]"); if (box) return;
    if (e.key === "Escape") { e.preventDefault(); ask(); return; }
    if (r.ended) return;
    const typing = /^(INPUT|TEXTAREA)$/.test(e.target.tagName) && !e.target.readOnly;
    if (goOn) { if (e.key === "Enter" || (e.key === " " && !typing)) { e.preventDefault(); goOn(); } return; }
    if (x && !busy && x.keys && x.keys(e, typing)) { e.preventDefault(); return; }
    const onButton = e.target.tagName === "BUTTON" && root.contains(e.target);
    if (e.key === "Enter" && !main.hidden && !main.disabled && !(e.target.tagName === "TEXTAREA" && e.shiftKey) && !(onButton && e.target !== main)) { e.preventDefault(); main.click(); }
  }
  document.addEventListener("keydown", onKey);

  /* ---------- leaving ---------- */
  function stash() {
    if (!o.resume || r.over) return;
    const items = (x && !x.settled ? [x.item] : []).concat(queue).filter((i) => !i.finale && !i.intro).map((i) => ({ id: i.id, type: i.type, isNew: i.isNew || undefined, practice: i.practice || undefined, retry: i.retry || undefined, uncounted: i.uncounted || undefined, k: i.k, kept: i === x?.item ? x.kept : i.kept }));
    const b = shelf(); if (!b) return;
    b[side] = { kind: o.kind, id: o.id, title: String(o.title?.main ?? o.title ?? ""), params: o.resume === true ? {} : o.resume, day: today(), items, marks: g.marks.slice(), done: r.done, right: r.right, total, best: r.best, newCount: r.newCount, secs: Math.round((Date.now() - t0) / 1000), missed: (keep?.missed || []).concat(r.missed.map((i) => i.id)) };
    save();
  }
  function ask() {
    if (r.ended) return leave();
    if (!r.done && !(x && x.touched)) return leave();
    if (root.querySelector("dialog")) return;
    hush();
    const n = total - r.done, d = h("dialog.pl-ask", { "aria-label": "Leave?" }, h("h2", { text: "Take a break?" }), words(o.resume ? t(n > 0 ? `${n} to go. Your place is kept for today.` : "Almost done. Your place is kept for today.", n > 0 ? `Faltan ${n}. Guardamos tu lugar por hoy.` : "Ya casi. Guardamos tu lugar por hoy.") : o.leaveNote || t("This round isn't saved.", "Esta ronda no se guarda."), "p"),
      h("button.pl-main", { onclick: () => d.close() }, words(t("Keep going", "Seguir"))), h("button.pl-small", { onclick: () => { d.close(); leave(); } }, words(t("Leave", "Salir"))));
    d.addEventListener("close", () => { d.remove(); root.focus({ preventScroll: true }); });
    root.append(d); if (d.showModal) d.showModal(); else d.setAttribute("open", "");
  }
  function leave() { const ended = r.ended; r.close(); if (!ended) { emit("round:leave", { kind: o.kind, id: o.id, done: r.done, total }); (o.onLeave || o.onExit)?.(r); } else o.onExit?.(r); }
  /** Takes the round off the screen. quick: another one is about to start. */
  r.close = (quick) => {
    if (r.over && !r.ended) return; if (r.gone) return; r.over = r.gone = true;
    clearX(); stopListening(true); hush(); document.removeEventListener("keydown", onKey); offBeat();
    vv?.removeEventListener("resize", fit); vv?.removeEventListener("scroll", fit); removeEventListener("resize", fit);
    root.remove(); if (R === r) R = null;
    if (!quick) { game.stop(); document.documentElement.classList.remove("pl-open"); if (before?.isConnected) before.focus?.({ preventScroll: true }); }
  };

  /* ---------- the end ---------- */
  async function end() {
    const fin = !r.finaleDone && o.finale?.(r); r.finaleDone = true;
    if (fin) { queue.push({ ...fin, intro: true, finale: true }); return advance(); }
    r.over = r.ended = true; clearX();
    if (o.resume) dropSaved(side);
    const pct = total ? Math.round((r.right / total) * 100) : 100;
    const sum = { kind: o.kind, id: o.id, title: o.title, side, right: r.right, total, pct, acc: total ? r.right / total : 1, best: r.best, secs: Math.round((Date.now() - t0) / 1000), missed: r.missed, missedIds: (keep?.missed || []).concat(r.missed.map((i) => i.id)), newCount: r.newCount, marks: g.marks.slice(), extra: r.extra || {} };
    const view = (await o.finish?.(sum)) || {};
    if (r.gone) return;
    sum.isNew = !!view.isNew;
    game.finish(view.pct ?? pct);
    emit("round:end", { kind: o.kind, id: o.id, pct: view.pct ?? pct, isNew: sum.isNew, right: r.right, total, best: r.best, secs: sum.secs });
    const { endScreen } = await import("./player/end.js"); if (r.gone) return;
    dock.remove(); badge.classList.remove("on"); g.el.style.visibility = "hidden";
    root.classList.add("ended"); root.style.setProperty("--p", 1);
    endScreen({ stage, root, sum, view, close: () => leave(), then: (f) => { r.close(true); f(); }, h, side });
    o.onEnd?.(sum, view);
  }
  Object.assign(r, { root, garland: g, advance, stash, leave: ask, /** Put more questions in: at the front (0) or anywhere. */ add: (items, at = queue.length) => queue.splice(at, 0, ...items) });
  R = r;
  advance();
  return r;
}
