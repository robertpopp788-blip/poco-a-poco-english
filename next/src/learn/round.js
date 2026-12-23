/* The "round" screen: the engine that plays what startRound was given. What it offers to exercises (`api`) is listed in README.md. */
import "./player/types.js";
import "./player.css";
import app from "../core/app.js";
import { state, side as openSide } from "../core/state.js";
import { emit } from "../core/bus.js";
import { today } from "../core/dates.js";
import { t } from "../core/i18n.js";
import { stopListening } from "../core/speech.js";
import { iconSvg } from "../ui/icons.js";
import { Dialog } from "../ui/index.js";
import { Companion } from "../ui/companion.js";
import { player, exercise, lookOf, keepRound, dropSaved, resumeRound, meaning, roundsToday, countRound } from "./player.js";
import { h, words, esc, buzz, anim, pop, wobble, rise, burst, fly, glide, calm, fitWords } from "./player/dom.js";
import { garland } from "./player/garland.js";
import { game, onBeat, heatOf } from "./player/sound.js";
import { speak, hush, quiet, talking } from "./player/follow.js";

async function typeOf(name) {
  const d = exercise(name); if (!d) throw new Error("No exercise type: " + name);
  if (!d.render && d.load) Object.assign(d, (await d.load()).default);
  return d;
}
const PRAISE = ["Nice!", "Yes!", "You got it!", "Lovely!", "Perfect!", "Exactly!", "That's it!", "Good one!", "Spot on!", "Just right!", "Of course!", "Easy for you!"], FIXED = ["Now you have it!", "Got it this time!", "And it's fixed!"];
const CHEER = { 3: "3 in a row", 5: "5 in a row!", 7: "On a roll!", 10: "10! Unstoppable", 15: "15! Wow", 20: "20 in a row!" };
let praise = Math.floor(Math.random() * 12);
const SKIES = ["morning", "noon", "gold", "sunset", "night"]; // the day goes on from round to round

/* The land behind the round. The sun climbs with every answer and grows its rays with the streak; the nearest hill is the paper she
   works on, and her companion looks over it. */
const hills = (n) => `<svg class="pl-hills" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true">${LAND[n].map((d, i) => `<path class="${"abc"[i]}" d="${d}"/>`).join("")}</svg>`;
const STARS = `<svg class="pl-stars" viewBox="0 0 400 100" preserveAspectRatio="xMidYMid slice">${[[24, 62], [58, 28], [96, 74], [128, 40], [171, 66], [203, 30], [238, 58], [276, 76], [301, 34], [338, 62], [374, 44]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1 : 1.7}"/>`).join("")}</svg>`;
const LAND = [["M0 66C50 18 118 18 186 56S320 96 400 34V121H0z", "M0 96C40 60 96 44 168 72S330 104 400 64V121H0z", "M0 104C96 84 176 84 250 97S360 108 400 98V121H0z"],
  ["M0 40C70 14 120 70 190 62S300 12 400 58V121H0z", "M0 84C60 92 120 50 210 66S340 92 400 52V121H0z", "M0 96C90 108 170 86 240 90S350 104 400 94V121H0z"],
  ["M0 74C80 70 130 22 214 24S340 74 400 60V121H0z", "M0 70C70 48 140 88 220 84S330 48 400 76V121H0z", "M0 100C80 90 180 104 262 92S360 88 400 100V121H0z"]];
const SUN = `<svg class="pl-sun" viewBox="-100 -100 200 200" aria-hidden="true"><g class="rays">${Array.from({ length: 16 }, (_, i) => `<path transform="rotate(${i * 22.5})" d="M-6-54L0-94 6-54z"/>`).join("")}</g><circle r="46"/></svg>`;

export default function (el, params, ctx) {
  const o = player.round;
  // Opened again after the page was reloaded, or by the browser's back: go on with the round that was kept, or go home.
  if (!o || o.closed) { app.content.load(app.side || "en").then(async () => { await import("./player/lessons.js"); if (app.side === "en") await import("./en/words.js"); if (app.side === "es") await import("./es/lessons.js"); if (!resumeRound()) app.go("home", {}, { replace: true }); }).catch(() => app.go("home", {}, { replace: true })); return; }
  const side = openSide() || "en", lang = o.lang || (side === "es" ? "es" : "en"), title = String(o.title?.main ?? o.title ?? "Round");
  const scored = (x) => !x.intro && !x.uncounted, size = (x) => (scored(x) && !x.retry ? x.count || 1 : 0);
  const keep = o.restore || null, queue = o.items.map((i, k) => { const s = keep?.items?.[k]; return s && s.id === i.id ? { ...i, ...s, type: i.type } : { ...i }; });
  let total = keep ? keep.total : o.total || queue.reduce((n, x) => n + size(x), 0);
  const g = garland(side, total), t0 = Date.now() - (keep?.secs || 0) * 1000;
  const r = { id: o.id, kind: o.kind, title: o.title, side, lang, total, done: keep?.done || 0, right: keep?.right || 0, best: keep?.best || 0, streak: 0, looks: [], missed: [], newCount: keep?.newCount ?? queue.filter((x) => x.isNew).length, queue, item: null, ended: false, gone: false, extra: {}, garland: g };
  (keep?.marks || []).forEach((m, k) => m && g.set(k, m));
  ctx.title(title);

  /* ---------- the screen ---------- */
  const badge = h("div.pl-streak", { role: "status" }), top = h("header.pl-top", {}, h("button.press.icon-btn.bare.pl-x", { "aria-label": "Leave", html: iconSvg("close"), onclick: () => app.back() }), g.el, h("div.pl-badge", {}, badge));
  const stage = h("main.pl-stage"), minor = h("div.pl-minor"), main = h("button.press.btn.main.pl-main", { hidden: true }), dock = h("footer.pl-dock", {}, minor, main), sheet = h("section.pl-fb", { hidden: true, "aria-live": "polite" });
  const cheer = h("div.pl-cheer", { "aria-hidden": "true" }), rest = Companion(), glad = Companion({ mood: "happy" }), pal = h("div.pl-pal", {}, rest, glad), sky = h("div.pl-sky", { "aria-hidden": "true", html: STARS + SUN });
  const mood = (m) => { rest.hidden = m === "happy"; glad.hidden = !rest.hidden; }; mood(); // both are there from the start, so nothing blinks
  sky.append(pal); sky.insertAdjacentHTML("beforeend", hills(roundsToday() % 3));
  /* A phone closes its keyboard when the field it writes in goes away. This one holds it open between two typed answers. */
  const keeper = h("input.pl-keeper", { tabindex: "-1", "aria-hidden": "true", autocomplete: "off", autocapitalize: "off" });
  const root = h("div.pl", { "data-kind": o.kind, "data-sky": SKIES[roundsToday() % SKIES.length], "data-land": roundsToday() % 3, "aria-label": title }, sky, top, stage, dock, sheet, cheer, keeper);
  root.round = r; r.root = root; root.tabIndex = -1; el.append(root); player.live = r;
  root.style.setProperty("--p", total ? r.done / total : 0);
  root.focus({ preventScroll: true });
  /* The keyboard of a phone covers the page: the round lives in what is left. */
  const vv = globalThis.visualViewport, fit = () => { const H = vv ? vv.height : innerHeight; root.style.setProperty("--vh", H + "px"); root.style.setProperty("--vt", (vv ? vv.offsetTop : 0) + "px"); root.classList.toggle("keys", H < 520); };
  fit(); vv?.addEventListener("resize", fit, { signal: ctx.signal }); vv?.addEventListener("scroll", fit, { signal: ctx.signal }); addEventListener("resize", fit, { signal: ctx.signal });
  game.start(side);
  const offBeat = onBeat((b, heat) => { if (heat >= 2 && badge.firstChild) anim(badge, [{ transform: "scale(1)" }, { transform: `scale(${b % 2 ? 1.04 : 1.1})`, offset: 0.25 }, { transform: "scale(1)" }], { duration: 320 }); });

  let moodT = 0;
  /* The companion is glad with her, and looks closer when something went wrong. Never sad. */
  const face = (ok) => {
    clearTimeout(moodT); mood(ok ? "happy" : "");
    if (ok) { anim(pal, [{ transform: "none" }, { transform: `translateY(${-16 - 4 * heatOf(r.streak)}px) rotate(${r.streak % 2 ? -5 : 5}deg)`, offset: 0.4 }, { transform: "none" }], { duration: 460 }); if (r.streak < 3) moodT = setTimeout(mood, 1500); }
    else anim(pal, [{ transform: "none" }, { transform: "translateY(-6px) rotate(9deg)", offset: 0.3 }, { transform: "translateY(-6px) rotate(9deg)", offset: 0.75 }, { transform: "none" }], { duration: 1300 });
  };
  const setHeat = () => { root.dataset.heat = heatOf(r.streak); badge.innerHTML = r.streak >= 2 ? `${iconSvg("fire")}<b>${r.streak}</b><span class="pl-sr"> in a row</span>` : ""; badge.classList.toggle("on", r.streak >= 2); };
  setHeat();
  const spot = () => (g.one ? Math.min(g.n - 1, r.done) : Math.min(g.n - 1, Math.floor((r.done / total) * g.n)));
  const progress = () => { root.style.setProperty("--p", total ? Math.min(1, r.done / total) : 1); if (!g.one) g.fill(r.done / total); };

  /* A question that needs little room gives it to the land: the hills rise, and the letters grow. 0, 1 or 2 steps, only as many as fit. */
  const settleRoom = (under = 0) => {
    if (!x || o.kind === "board") return; const e = x.el, H = root.clientHeight; e.style.minHeight = "0"; const free = H * 0.81 - e.offsetHeight - (under || dock.offsetHeight || 96); e.style.minHeight = "";
    room = under ? Math.min(room, free > H * 0.2 ? 2 : free > H * 0.09 ? 1 : 0) : free > H * 0.36 ? 2 : free > H * 0.22 ? 1 : 0; root.dataset.room = room; root.style.setProperty("--room", room);
  };
  let room = 0;

  /* ---------- one question ---------- */
  let x = null, busy = false, fbAt = 0, goOn = null, leaving = false, asking = false, undo = null;
  function clearX() { if (!x) return; x.dead = true; x.offs.forEach((f) => { try { f(); } catch (e) { console.error(e); } }); x = null; }
  function apiFor(item, def, k) {
    const alive = (f) => (...a) => { if (!me.dead) return f(...a); };
    const me = {
      item, first: !item.retry, ctx, el: null, round: r, side, lang, total, get S() { return state.S; }, def, offs: [], dead: false, settled: false, k,
      h, words, t, esc, icon: iconSvg, pop, wobble, burst, fly, glide, buzz, calm, rise,
      later: (f, ms) => { const id = setTimeout(alive(f), ms); me.offs.push(() => clearTimeout(id)); return id; },
      wait: (ms) => new Promise((ok) => me.later(ok, ms)),
      on: (e, ev, f, opt) => { e.addEventListener(ev, f, opt); me.offs.push(() => e.removeEventListener(ev, f, opt)); },
      off: (f) => me.offs.push(f),
      say: (text, opt) => speak(text, opt), speak: (text, opt) => speak(text, opt), hush, talking,
      main(label, run, { disabled = false, icon } = {}) {
        const put = (l) => main.replaceChildren(...(icon ? [h("span.pl-ic", { html: iconSvg(icon) })] : []), words(l));
        put(label); main.hidden = false; main.disabled = disabled; main.onclick = () => { if (!main.disabled && !busy) run(); };
        return { el: main, enable: (v = true) => { main.disabled = !v; }, label: put, hide: () => { main.hidden = true; } };
      },
      minor(list) { minor.replaceChildren(...(list || []).filter(Boolean).map((b) => h("button.press", { class: b.label ? "btn small" : "icon-btn", onclick: (e) => { if (!busy) b.run(e.currentTarget); }, "aria-label": b.aria, "data-id": b.id }, b.icon ? h("span.pl-ic", { html: iconSvg(b.icon) }) : null, b.label ? words(b.label) : null))); },
      answer(value) {
        if (me.settled || me.dead) return null;
        const res = def.check ? def.check(item, value, me) : value;
        if (res && res.ok != null) me.settle({ value, ...res });
        return res;
      },
      settle, tick, next: () => advance(),
      /** Keeps a phone's keyboard up while the field she wrote in is replaced. */
      hold() { if (/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName)) { keeper.value = ""; keeper.focus({ preventScroll: true }); } },
      swap: (other) => { r.looks.pop(); queue.unshift({ ...item, ...other }); advance(); },
      keep(v) { me.kept = v; stash(); },
      /** This question can't be asked (its picture didn't load): it leaves the round and nothing is counted. */
      drop(why) { if (me.dead || me.settled) return; me.settled = true; if (!item.intro && !item.retry && !item.uncounted) { r.total = total -= item.count || 1; g.less(); } if (why) app.toast(why); if (!total && !queue.length) { r.ended = true; return app.back(); } progress(); advance().then(stash); },
      quietly(res) { settle({ ...res, bare: true }); }
    };
    return me;
  }
  /* Never the same kind of question three times running: the third is the same item, asked another way. */
  const varied = (item) => {
    if (item.intro) return item; const L = r.looks, look = lookOf(item);
    const other = o.vary && L.length > 1 && L.at(-1) === look && L.at(-2) === look ? o.vary(item, look) : null, now = other && lookOf(other) !== look ? { ...other, retry: item.retry, isNew: item.isNew, practice: item.practice, uncounted: item.uncounted, k: item.k } : item;
    L.push(lookOf(now)); return now;
  };
  async function advance() {
    if (r.gone || r.ended) return;
    goOn = undo = null; stopListening(true); clearX();
    if (!queue.length) { main.hidden = true; minor.replaceChildren(); hideSheet(); busy = false; return end(); }
    const item = r.item = varied(queue.shift()), def = await typeOf(item.type); if (r.gone || r.item !== item) return;
    main.hidden = true; minor.replaceChildren(); hideSheet(); busy = false;
    const me = x = apiFor(item, def, item.retry || !scored(item) ? -1 : spot());
    if (me.k >= 0) g.set(me.k, "now");
    game.scene(item.scene || (scored(item) && !item.retry && r.total > 3 && r.done === r.total - 1 && !queue.some(scored) ? "last" : null));
    me.el = h("div.pl-ex", { class: "pl-t-" + item.type.replace(/\W/g, "-"), "data-id": item.id });
    stage.replaceChildren(me.el); stage.scrollTop = 0; root.classList.remove("fb-ok", "fb-no");
    if (item.retry) me.el.append(h("p.pl-again", {}, h("span.pl-ic", { html: iconSvg("refresh") }), words(t("Once more", "Otra vez"))));
    const out = def.render(me.el, item, me); if (typeof out === "function") me.off(out);
    fitWords(me.el); settleRoom();
    anim(me.el, [{ opacity: 0, transform: "translateX(30px)" }, { opacity: 1, transform: "none" }], { duration: 260 });
    if (!root.contains(document.activeElement) || document.activeElement === keeper) root.focus({ preventScroll: true });
  }
  function hit(ok, at) {
    r.streak = ok ? r.streak + 1 : 0; r.best = Math.max(r.best, r.streak);
    game.cue(ok, r.streak); setHeat(); face(ok);
    if (!ok) return buzz([30, 50, 30]);
    const heat = heatOf(r.streak); buzz(14); if (at) burst(at, { n: 8 + heat * 3, far: 70 + heat * 14, host: root }); pop(badge, 1.3);
    const c = CHEER[r.streak]; if (!c) return; // it hangs from the streak badge, so the garland stays in sight
    cheer.textContent = c;
    anim(cheer, [{ opacity: 0, transform: "scale(.3)" }, { opacity: 1, transform: "scale(1.08)", offset: 0.2 }, { opacity: 1, transform: "none", offset: 0.75 }, { opacity: 0, transform: "scale(.6)" }], { duration: 1400 });
  }
  /** One answer inside a longer game (a line of a paragraph, a card of a deck). at: the element it landed on. A miss gives back what takes it back. */
  function tick(ok, { at, id, count = true, mark, quiet: silent = false, bonus = false } = {}) {
    if (!x || r.gone) return; const me = x, was = r.streak, k = count ? spot() : -1;
    if (count) { r.done++; if (ok) r.right++; if (g.one) { g.set(k, ok ? mark || "full" : ""); if (r.done < total) g.set(spot(), "now"); } if (!ok) g.nudge(k); progress(); }
    if (!silent) { hit(ok, ok ? at : null); if (!ok && at) wobble(at); }
    emit("answer", { ok, streak: r.streak, kind: o.kind, id: id ?? x.item.id, bonus });
    if (!bonus) stash();
    /* "My answer should count" was accepted: the miss is taken back. */
    if (!ok && count) return () => { if (x !== me || r.gone) return; r.right++; if (g.one) g.set(k, "full"); r.streak = was; hit(true, at?.isConnected ? at : null); stash(); };
  }
  /** The answer to this question. res = { ok, at?, title?, body?, note? or why?, answer?, say?, words?, hard?, wait?, bare?, noRetry?, value? } */
  function settle(res) {
    const me = x; if (!me || me.settled || r.gone) return;
    me.settled = busy = true; stopListening(true);
    const item = me.item, ok = !!res.ok, counts = !item.uncounted && !item.count, before = { streak: r.streak, item: JSON.stringify(state.S.items?.[item.id] ?? null) };
    if (!item.intro) {
      if (!item.retry) {
        const k = me.k;
        if (counts) { r.done++; if (ok) r.right++; if (g.one) { g.set(k, ok ? "full" : ""); if (!ok) g.nudge(k); } }
        if (!ok && !r.missed.includes(item)) r.missed.push(item);
        o.onAnswer?.(item, ok, true, res);
        if (!ok && o.retry !== false && !item.noRetry && !res.noRetry) queue.splice(Math.min(3, queue.length), 0, { ...(o.again ? o.again(item) : item), retry: true, isNew: false, k });
      } else { if (ok && g.one && item.k >= 0) g.set(item.k, "mended"); o.onAnswer?.(item, ok, false, res); }
      progress();
      if (!item.count) { hit(ok, ok ? res.at || me.el.querySelector(".pl-gap") || me.el : null); emit("answer", { ok, streak: r.streak, kind: o.kind, id: item.id }); }
      stash();
    }
    undo = ok ? null : () => {
      if (x !== me || ok) return; undo = null;
      if (item.retry) { if (g.one && item.k >= 0) g.set(item.k, "mended"); o.onAnswer?.(item, true, false, res); } else {
        const S = state.S, was = JSON.parse(before.item); if (S.items) { if (was) S.items[item.id] = was; else delete S.items[item.id]; }
        if (counts) { r.right++; if (g.one) g.set(me.k, "full"); }
        r.missed = r.missed.filter((m) => m !== item); const again = queue.findIndex((q) => q.retry && q.id === item.id); if (again >= 0) queue.splice(again, 1);
        o.onAnswer?.(item, true, true, { ...res, ok: true, overturned: true });
      }
      r.streak = before.streak; hit(true, sheet.querySelector(".pl-fbt")); root.classList.replace("fb-no", "fb-ok"); sheet.classList.replace("no", "ok"); stash();
    };
    if (res.say) speak(res.say, { words: res.words });
    if (!res.bare) showSheet(me, res, ok);
  }
  /** "My answer should count" was accepted: the miss is taken back. */
  r.overturn = () => undo?.();
  /* What it meant. On the English side that is Spanish help, so the setting decides. */
  const meansOf = (item) => item.means ?? (item.type === "es-talk" && item.lvl === 1 ? "" : item.english || null) ?? (side === "en" && !state.S.settings.es ? "" : meaning(item.ref, side));
  const node = (v) => (v == null || v === "" ? null : typeof v === "string" ? h("div", { html: v }) : v);
  function showSheet(me, res, ok) {
    fbAt = Date.now();
    const list = me.item.retry ? FIXED : PRAISE, mean = meansOf(me.item), head = res.title ?? (ok ? list[praise++ % list.length] : t("Let's look", "Vamos a ver")), next = h("button.press.btn.pl-next", { class: ok ? "good" : "main", onclick: () => go() }, words(ok ? t("Next", "Seguir") : t("Got it", "Entendido")), h("i.pl-fuse"));
    const body = res.body ?? (!ok && res.answer ? h("b", { text: res.answer }) : null), why = res.why ?? (res.note ? h("p", { text: res.note }) : null);
    sheet.className = "pl-fb " + (ok ? "ok" : "no"); root.classList.add(ok ? "fb-ok" : "fb-no");
    sheet.replaceChildren(h("div.pl-fbin", {}, h("div.pl-fbt", {}, h("span.pl-ic", { html: iconSvg(ok ? "check" : "bulb") }), words(head, "b")),
      ...[body && h("div.pl-fbb", {}, node(body)), mean && h("p.pl-meant", { text: mean, lang: side === "en" ? "es" : "en" }), why && h("div.pl-why", {}, node(why)), node(res.extra)].filter(Boolean)), next);
    sheet.hidden = false; main.hidden = true; minor.replaceChildren(); settleRoom(sheet.offsetHeight);
    me.el.querySelector(".pl-gap, .pl-sentence, .pl-typed, .pl-line")?.scrollIntoView({ block: "center" });
    anim(sheet, [{ transform: "translateY(100%)" }, { transform: "none" }], { duration: 300 });
    if (!/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName)) next.focus({ preventScroll: true });
    const go = () => { if (goOn === go && Date.now() - fbAt > 250) { goOn = null; advance(); } };
    goOn = go;
    /* A right answer goes on by itself once the sentence has been said. A miss waits for her. */
    if (ok && res.wait !== false && !why && !calm()) {
      const read = mean ? 700 + 36 * mean.length : 0, min = Math.max(res.wait || 1100, read) * (heatOf(r.streak) >= 2 ? 0.8 : 1), hold = () => { clearTimeout(timer); sheet.classList.add("held"); };
      sheet.style.setProperty("--wait", min + "ms"); sheet.classList.add("auto");
      const timer = setTimeout(async () => { await quiet(5000); if (goOn === go && !asking && !sheet.classList.contains("held")) { goOn = null; advance(); } }, min);
      me.off(() => clearTimeout(timer));
      sheet.querySelectorAll("button").forEach((b) => b !== next && b.addEventListener("click", hold));
    }
  }
  function hideSheet() { if (!sheet.hidden) { sheet.hidden = true; sheet.replaceChildren(); } }
  root.addEventListener("click", (e) => { if (goOn && x && Date.now() - fbAt > 250 && !e.composedPath().some((n) => n.matches?.("button, a, input, textarea, [role=button], .pl-top, .pl-fb"))) goOn(); });

  /* ---------- keys ---------- */
  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector("dialog[open]")) return;
    if (r.ended) { // the last Enter of the round must not run past the end screen
      if (e.key !== "Enter") return;
      if (e.repeat || Date.now() - endAt < 900) return e.preventDefault();
      const b = root.querySelector(".pl-ebtns .main"); if (b && !e.target.closest?.("button, a, input, summary")) { e.preventDefault(); b.click(); }
      return;
    }
    const typing = /^(INPUT|TEXTAREA)$/.test(e.target.tagName) && !e.target.readOnly && e.target !== keeper;
    if (goOn) { if (e.key === "Enter" || (e.key === " " && !typing)) { if (e.target.closest?.(".pl-fbin button, .pl-top")) return; e.preventDefault(); if (!e.repeat) goOn(); } return; }
    if (x && !busy && x.keys && x.keys(e, typing)) { e.preventDefault(); return; }
    /* Enter is the main button, wherever it is: the round's own, one an exercise drew in the stage, or the microphone. A button she went
       to with Tab keeps its own Enter; one she clicked a moment ago doesn't. */
    if (e.key !== "Enter" || e.repeat || (e.target.tagName === "TEXTAREA" && e.shiftKey)) return;
    const tabbed = e.target.closest?.("button, a, summary, [role=button]"); if (tabbed && root.contains(tabbed) && tabbed.matches(":focus-visible") && tabbed !== main) return;
    const go = main.hidden ? [...stage.querySelectorAll(".btn.main, [data-enter], .pl-mic, .es-mic")].find((b) => b.offsetWidth && !b.disabled) : main;
    if (go && !go.disabled) { e.preventDefault(); go.click(); } else if (tabbed && !main.hidden) e.preventDefault();
  }, { signal: ctx.signal });

  /* ---------- leaving ---------- */
  function stash() {
    if (!o.resume || r.ended || r.gone) return;
    const items = (x && !x.settled ? [x.item] : []).concat(queue).filter((i) => !i.finale && !i.intro).map((i) => ({ id: i.id, type: i.type, isNew: i.isNew || undefined, practice: i.practice || undefined, retry: i.retry || undefined, uncounted: i.uncounted || undefined, k: i.k, kept: i === x?.item ? x.kept : i.kept }));
    keepRound(side, { kind: o.kind, id: o.id, title, params: o.resume === true ? {} : o.resume, day: today(), items, marks: g.marks.slice(), done: r.done, right: r.right, total, best: r.best, newCount: r.newCount, secs: Math.round((Date.now() - t0) / 1000), missed: (keep?.missed || []).concat(r.missed.map((i) => i.id)) });
  }
  ctx.onBack(() => {
    if (r.ended || leaving || (!r.done && !x?.touched)) return false;
    if (asking) return true;
    hush(); asking = true;
    const n = total - r.done, text = o.resume ? t(n > 0 ? `${n} to go. Your place is kept for today.` : "Almost done. Your place is kept for today.", n > 0 ? `Faltan ${n}. Guardamos tu lugar por hoy.` : "Ya casi. Guardamos tu lugar por hoy.") : (typeof o.leaveNote === "function" ? o.leaveNote(r) : o.leaveNote) || t("This round won't be saved.", "Esta ronda no se guarda.");
    const go = h("button.press.btn.main.wide", { onclick: () => d.close("stay") }, words(t("Keep going", "Seguir"))), d = Dialog([words(text, "p"), h("div.acts", {}, go, h("button.press.btn.quiet.wide", { onclick: () => d.close("leave") }, words(t("Leave", "Salir"))))], { title: t("Take a break?", "¿Un descanso?") });
    go.focus({ preventScroll: true });
    d.done.then((v) => { asking = false; if (v === "leave") { leaving = true; app.back(); } else root.focus({ preventScroll: true }); });
    return true;
  });

  /* ---------- the end ---------- */
  let endAt = 0;
  async function end() {
    const fin = !r.finaleDone && o.finale?.(r); r.finaleDone = true;
    if (fin) { queue.push({ ...fin, intro: true, finale: true }); return advance(); }
    r.ended = true; endAt = Date.now(); clearX(); r.nth = countRound();
    if (o.resume) dropSaved(side);
    const pct = total ? Math.round((r.right / total) * 100) : 100;
    const sum = { kind: o.kind, id: o.id, title: o.title, side, right: r.right, total, pct, acc: total ? r.right / total : 1, best: r.best, secs: Math.round((Date.now() - t0) / 1000), missed: r.missed, missedIds: (keep?.missed || []).concat(r.missed.map((i) => i.id)), newCount: r.newCount, marks: g.marks.slice(), extra: r.extra, nth: r.nth, items: o.items };
    const view = (await o.onEnd?.(sum)) || {};
    if (r.gone) return;
    game.finish(view.pct ?? pct);
    emit("round:end", { kind: o.kind, id: o.id, pct: view.pct ?? pct, isNew: !!view.isNew, right: r.right, total, best: r.best, secs: sum.secs });
    const { endScreen } = await import("./player/end.js"); if (r.gone) return;
    clearTimeout(moodT); dock.remove(); sheet.remove(); badge.classList.remove("on"); g.el.style.visibility = "hidden";
    root.classList.add("ended"); root.style.setProperty("--p", 1); mood("happy");
    endAt = Date.now(); r.view = view; endScreen({ stage, root, sum, view, close: () => app.back(), side });
  }
  /** Puts more questions in: next (0) or further back. */
  r.add = (items, at = queue.length) => { queue.splice(at, 0, ...items); stash(); };
  r.advance = advance; r.music = game.state; r.api = () => x;
  advance().catch((e) => { console.error(e); app.toast(t("This round couldn't open.", "No se pudo abrir.")); app.go("home", {}, { replace: true }); });

  return () => {
    if (!r.ended && (r.done || x?.touched)) emit("round:leave", { kind: o.kind, id: o.id, done: r.done, total });
    r.gone = o.closed = true; clearTimeout(moodT); clearX(); stopListening(true); hush(); offBeat();
    if (player.live === r) player.live = null;
    game.leave();
  };
}
