/* Name it on Geography Island, in English: the statues, the flagpole, the maps, the signpost and the balloon ask who, whose and where.
     look     touch a statue, a flag or a building and hear what it is
     name     five of them light up one by one: tap the answer, type it or say it
     find     you read what someone did, or what a place is for, and touch the right one
   What it asks: places.js (rules) and sights.js (landmarks). Presidents, flags and capitals are the same items as in the lessons (S.mem), so an answer
   here counts there; the rest is kept in S.next.nameit.geo = { right: { id: times }, rounds }. It pays nothing, as before. */
import app from "../../core/app.js";
import world from "../../world/index.js";
import { geoRound } from "../../core/progress.js";
import { el, Button, Choice, Chip, Icon, IconButton, Panel, Pick, Pill, Steps } from "../../ui/index.js";
import { cover, openPlace } from "../../screens/shell.js";
import { statues } from "../../world/places/questions.js";
import { game as sound } from "../player/sound.js";
import { Mic, selfCheck } from "../es/mic.js";
import old from "../../../../life/name-it.js?core";
import * as M from "../memory/index.js";
import * as K from "./keep.js";
import { PLACES, Questions, choose, heardName, spotOf } from "./places.js";
import { drawing } from "./sights.js";
import { Tags } from "./tags.js";
import { Eye } from "./eye.js";
import "../es/es.css";
import "./nameit.css";

const nap = (ms) => new Promise((r) => setTimeout(r, ms)), ROUND = 5, HOW = [["tap", "Tap"], ["type", "Type"], ["say", "Say"]].map(([id, title]) => ({ id, title })), good = (v) => v === "ok" || v === "accent", SAID = new Set(["ok", "accent", "close", "no", "empty"]);
const mix = (l) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
export const kept = () => { const g = (K.mine().geo ||= {}); g.right ||= {}; g.rounds ||= 0; return g; };
export const speak = (text) => old.speak(String(text), "en-US");
const tag = (name, { tone = "", ask, small } = {}) => el("div.nm-tag", { class: tone }, el("i"), el("b", ask ? "?" : name), small && !ask && el("small", small));

/** The outline of a state or a country, with a star where its capital is. */
export function shape([k, place]) {
  const box = el("div.nm-shape"); app.content.map(k).then((m) => {
    const c = m.c[place]; if (!c) return box.remove(); box.innerHTML = `<svg role="img" aria-label="The shape of the place"><path d="${c.d}"/></svg>`; const svg = box.firstChild, paint = () => {
      const b = svg.firstChild.getBBox(); if (!b.width) return requestAnimationFrame(paint); const far = Math.max(b.width, b.height), pad = far * 0.09, s = far * 0.055;
      svg.setAttribute("viewBox", [b.x - pad, b.y - pad, b.width + 2 * pad, b.height + 2 * pad].join(" ")); svg.style.setProperty("--w", far * 0.012); svg.insertAdjacentHTML("beforeend", `<circle cx="${c.x}" cy="${c.y}" r="${s}"/>`); };
    if (box.isConnected) paint(); else requestAnimationFrame(paint);
  }).catch(() => box.remove()); return box;
}
/** What there is to see: a portrait, a flag, a landmark, an outline or the arm of the signpost. */
export function picture(q, open) {
  if (q.art) return el("div.nm-art", { html: drawing(q.art) }); if (q.flag) return el("img.nm-flagpic", { src: app.asset(q.flag), alt: open ? "Flag of " + q.name : "A flag" });
  if (q.shape || (open && q.after)) return shape(q.shape || q.after); if (q.sign) return el("div.nm-arm", el("span", q.sign));
  return q.pic && (q.kind !== "find" || open) ? el("img.nm-face", { src: app.asset(q.pic), alt: open ? q.name : "A president", onerror: (e) => e.target.remove() }) : null;
}

export default async function (root, params, ctx) {
  root.classList.add("nm"); document.body.classList.add("nm-on");
  const E = () => (world.flat || world.place !== "geo" ? null : world.engine), panel = Panel({ class: "nm-panel" }), body = panel.body;
  let W = null, tags = null, lit = null, list = [], ask = null, six = [], r = null, mic = null, touched = null, offs = [], flying = false;
  const head = el("div.nm-top"); root.append(head, panel);
  const fit = () => { cover(panel); const p = panel.getBoundingClientRect(), wide = innerWidth >= 900; tags?.free({ l: wide ? p.right : 0, t: 66, r: innerWidth, b: wide ? innerHeight : p.top }); };
  const size = new ResizeObserver(fit); size.observe(panel); addEventListener("resize", fit, { signal: ctx.signal });
  const eye = Eye({ panel, list: () => list, where: (x) => W.where(x) }), token = (n) => getComputedStyle(root).getPropertyValue(n).trim();

  /* ---------- the island ---------- */
  const survey = () => { list = E()?.live && W ? W.survey(E(), app, { nameOf: spotOf, only: true }) : []; return list; }, thing = (spot) => list.find((x) => x.key === spot);
  const shine = (x, color) => { lit?.off(); lit = x && E() ? W.light(E(), x, { color: color || token("--pop") }) : null; };
  const pin = (x, node) => ({ id: x.id, at: () => W.top(x), node, always: true });
  /* The names on the stones would give a statue away, so they go while one is asked. */
  const stones = (on) => { if (E()) E().unnamed = !on; const m = E()?.root.children.find((o) => o.name === "plates"); if (m && m.visible !== on) { m.visible = on; E().dirty(); } };
  const fly = (pic) => { if (!world.pole || (!pic && !flying)) return; flying = !!pic; Promise.resolve(pic ? world.pole.fly(pic) : world.pole.back()).catch(() => {}); };
  const about = (key) => { const n = /^bust([1-6])$/.exec(key); if (n) { const q = ask.pres(app.content.get("geo").PRES[six[n[1] - 1]], key); return { name: q.name, small: q.small, note: q.note, q }; } const p = PLACES[key]; return { name: p[0], small: "", note: p[1] }; };

  /* ---------- the panel ---------- */
  function draw(...kids) { mic?.off?.(); mic = null; const n = Object.keys(kept().right).length; head.replaceChildren(n ? Pill("tag", String(n), { "aria-label": `${n} named so far` }) : "", el("span.nm-gap"), IconButton("close", r ? "Stop" : "Done", () => (r ? (stop(), look()) : ctx.signal.aborted || app.back()), { kind: "night" })); body.replaceChildren(...kids.flat().filter(Boolean)); body.scrollTop = 0; fit(); }
  const big = (name, small, note) => [el("div.nm-word", el("p.display", name), IconButton("sound", "Hear it", () => speak(name), { kind: "soft" }), small && el("p.lead", small)), note && el("p.nm-fact", note)];

  function look(x = null) {
    survey(); touched = x; stones(true); fly(null); if (!x) { shine(null); world.look(null); }
    const a = x && about(x.key); tags?.show(x ? [pin(x, tag(a.name, { tone: "now" }))] : []);
    draw(x ? el("div.nm-q", picture(a.q || {}, true), el("div", big(a.name, a.small, a.note))) : el("div", el("h1.display", "Name it"), el("p.lead", world.flat ? "Presidents, flags, capitals and landmarks." : "Touch a statue, a flag or a building.")),
      Button("Name five", () => begin("name"), { wide: true, id: "nm-go", icon: "play" }), Pick(HOW, K.mine().how, (v) => { K.mine().how = v; app.save(); }, { label: "How to answer" }),
      el("div.nm-two", !world.flat && Button("Find it", () => begin("find"), { kind: "soft", icon: "search", id: "nm-find" }), Button("My list", () => app.go("mywords"), { kind: "soft", icon: "cards", id: "nm-words" })));
  }

  /* ---------- five of them ---------- */
  function begin(mode) { stop(); survey(); r = { mode, asked: 0, right: 0, ids: [], spots: [], out: [], missed: [], streak: 0, plan: mix(["statue", "flag", "sight", Math.random() < 0.5 ? "capital" : "city", ["statue", "flag", "sight", "capital"][Math.floor(Math.random() * 4)]]) }; sound.start("geo"); next(); }
  function stop() { if (r) sound.leave(); r = null; K.hush(); shine(null); stones(true); fly(null); }
  const steps = () => Steps(r.asked, ROUND, r.missed, "Questions");
  function pick() {
    const late = new Set([...M.trouble.BOARDS.geo].flatMap((k) => M.missedLately(k))), o = { asked: r.ids, late, items: M.mem().items, recall: M.rules.recall, day: app.today(), right: kept().right };
    if (r.mode === "find") { const all = ask.find().filter((q) => thing(q.spot) && !r.spots.includes(q.spot)); return choose(mix(all), { ...o, late: new Set() }); }
    for (const kind of [r.plan[r.asked], "sight", "flag"]) { const q = choose(ask.pool[kind](), o); if (q) return q; }
  }
  function next() {
    const q = pick(); if (!q) { stop(); return look(); } Object.assign(r, { q, x: thing(q.spot), tries: 0, hint: false, over: false, first: 0, t0: performance.now() }); r.ids.push(q.id); r.spots.push(q.spot); touched = null;
    return r.mode === "find" ? find(q) : name(q);
  }
  const see = (x) => { if (x) { shine(x); eye.visit(x); } };
  const point = () => { see(r.x); tags?.show(r.x ? [pin(r.x, tag("", { ask: true, tone: "ask" }))] : []); };
  function name(q) {
    stones(q.kind !== "statue"); fly(q.flag || null); point();
    const top = [steps(), el("div.nm-q", { class: q.kind }, picture(q), el("div", el("h2.title", q.ask), q.clue && el(q.kind === "statue" ? "p.lead" : "p.display.nm-clue", q.clue)))];
    ({ tap: byTap, type: byType, say: bySay })[K.mine().how](q, top);
  }
  const pass = (q) => Button("Show me", () => judge(false, { shown: true }), { kind: "quiet", id: "nm-pass" });
  const whoIs = (t) => { const G = app.content.get("geo"), p = r.q.kind === "statue" && G.PRES.find((x) => x.name === t); return p ? `${p.name} was the ${G.ordinal(p.n)} president.` : `Not ${t}. Have another look.`; };
  function byTap(q, top) {
    const note = el("p.nm-note", { role: "status" }), cs = q.options().map((t, i) => { const c = Choice(t, () => {
      if (r?.over || c.disabled) return; if (t === q.name) { c.mark("right"); return judge(!r.tries, { easy: true, wait: 380 }); }
      c.mark("wrong"); c.disabled = true; r.tries++; sound.cue(false, 0); note.textContent = whoIs(t); if (r.tries >= 2) judge(false, { easy: true, wait: 900 });
    }, { n: innerWidth >= 900 ? i + 1 : null, "data-k": t }); return c; });
    draw(...top, el("div.nm-opts", cs), note);
  }
  function byType(q, top) {
    const input = el("input.input", { type: "text", id: "nm-in", autocomplete: "off", autocapitalize: "words", spellcheck: false, enterkeyhint: "done", "aria-label": "Your answer", placeholder: { statue: "A president", flag: "A country", city: "A country or a state", capital: "A city" }[q.kind] || "Its name" }), note = el("p.nm-note", { role: "status" });
    const go = () => {
      const v = q.check(input.value); if (v === "empty" || r.over) return input.focus(); if (good(v)) return judge(!r.tries, { ms: r.first || performance.now() - r.t0 });
      if (!SAID.has(v)) { note.textContent = String(v).replace(/<[^>]+>/g, ""); return input.select(); } // "Which Adams?" is a question, not a miss
      r.first ||= performance.now() - r.t0; if (r.tries++) return judge(false); sound.cue(false, 0); note.textContent = v === "close" ? "So close. Look at the letters once more." : "Not that one. Have another look."; input.select();
    };
    const hint = Button("Hint", () => { r.hint = true; note.replaceChildren("It starts with ", el("b", q.name.slice(0, 2)), "."); hint.disabled = true; input.focus(); }, { kind: "quiet" });
    draw(...top, el("form.nm-form", { onsubmit: (e) => { e.preventDefault(); go(); } }, input, Button("Check", null, { type: "submit", id: "nm-check" })), note, el("div.nm-foot", hint, pass(q)));
    if (matchMedia("(pointer: fine)").matches) input.focus({ preventScroll: true });
  }
  function bySay(q, top) {
    const note = el("p.nm-note", { role: "status" }), foot = el("div.nm-say"), self = (quiet) => { note.textContent = ""; mic?.off(); mic = selfCheck({ model: q.name, quiet, speak: () => speak(q.name), onRate: (ok, hard) => judge(ok && !hard, { mute: true }) }); foot.replaceChildren(mic.el); };
    draw(...top, foot, note, el("div.nm-foot", pass(q)));
    mic = Mic({ lang: "en", hint: "Tap and say it", onSelf: self, onHeard(text) {
      const v = q.check(heardName(text)); if (good(v) || (v === "close" && q.kind !== "statue")) return judge(r.tries < 2); // a name has many spellings, and one mishearing is the phone's
      if (!SAID.has(v)) return note.replaceChildren(String(v).replace(/<[^>]+>/g, "")); if (++r.tries >= 3) return judge(false); note.replaceChildren("I heard ", el("b", text), ". Once more?");
    } }); foot.append(mic.el);
  }
  function find(q) {
    shine(null); world.look(null); tags?.show([]); stones(true); r.note = el("p.nm-note", { role: "status" });
    draw(steps(), el("div", el("h2.title", q.ask), el("p.nm-does", q.clue)), r.note, el("div.nm-foot", Button("Hint", (e) => { r.hint = true; r.note.replaceChildren("It's ", el("b", q.name), "."); e.currentTarget.disabled = true; }, { kind: "quiet", id: "nm-hint" }), pass(q)));
  }
  function foundIt(y) {
    if (!r || r.over) return; if (y.key === r.q.spot) return judge(!r.tries, { easy: true });
    r.tries++; sound.cue(false, 0); const a = about(y.key); tags?.show([pin(y, tag(a.name, { tone: "miss" }))]); r.note.replaceChildren("That's ", el("b", a.name), ". Look again."); fit(); if (r.tries >= 3) judge(false);
  }

  async function judge(ok, { easy = false, ms = 0, wait = 0, shown = false, mute = false } = {}) {
    if (!r || r.over) return; r.over = true; const me = r, { q, x } = r, k = kept(), fresh = ok && !k.right[q.id], hinted = r.hint;
    if (ok) { k.right[q.id] = (k.right[q.id] || 0) + 1; r.right++; r.streak++; } else { r.missed.push(r.asked); r.streak = 0; }
    if (q.mem && !(hinted && ok) && r.mode === "name") M.touched(q.mem, { ok, ms, easy }); else { M.dayRec().act = true; app.save(); }
    r.out.push({ q, ok, fresh }); r.asked++; if (ok || shown || !r.tries) sound.cue(ok, r.streak);
    if (wait) await nap(wait); if (r !== me || ctx.signal.aborted) return;
    if (r.mode === "find") see(x); stones(true); lit?.set(token(ok ? "--good" : "--pop")); tags?.show(x ? [pin(x, tag(q.name, { tone: ok ? "good" : "now" }))] : []);
    if (!mute) speak(q.name); if (ok) world.actor("player")?.play?.("cheer");
    const last = r.asked >= ROUND, on = Button(last ? "See how it went" : "Next", () => (last ? end() : next()), { wide: true, id: "nm-next", icon: last ? "check" : "next" });
    draw(steps(), el("p.nm-said", { class: ok ? "good" : "", role: "status" }, Icon(ok ? "check" : "tag"), el("span", ok ? (fresh ? "A new one for you" : "That's it") : r.tries || !shown ? "Now you know it" : "Here it is")),
      el("div.nm-q", picture(q, true), el("div", big(q.name, q.small, q.note))), on); on.focus({ preventScroll: true });
  }
  function end() {
    const s = r, k = kept(); k.rounds++; app.save(); if (s.asked >= ROUND) geoRound(); sound.finish(Math.round(100 * s.right / s.asked)); stop(); world.look(null); tags?.show([]);
    draw(el("div.nm-end", el("h2.display.nm-h", s.right === s.asked ? "All five!" : s.right ? `${s.right} of ${s.asked} at the first try` : "Five more seen")),
      el("ul.nm-out.geo", s.out.map(({ q, ok, fresh }) => el("li", tag(q.name, { tone: ok ? "good" : "", small: q.small }), fresh && Chip("New", { tone: "pop" })))),
      el("div.nm-two", Button("Five more", () => begin(s.mode), { id: "nm-again" }), Button("Look around", () => look(), { kind: "soft", id: "nm-look" })));
    app.emit("memory", {});
  }

  /* ---------- fingers and keys ---------- */
  function touch(px, py) {
    const y = W.touched(E(), list, px, py); if (r?.mode === "name" || r?.over) return true; if (!y || y.key === "sea") return false;
    const a = W.where(y); E().player.face([a[0], a[2]]); if (r) { foundIt(y); return true; } shine(y); look(y); speak(about(y.key).name); return true;
  }
  addEventListener("keydown", (e) => { if (e.target.closest?.("input, dialog") || e.ctrlKey || e.metaKey || e.altKey) return; const c = /^[1-4]$/.test(e.key) && body.querySelectorAll(".nm-opts .choice")[e.key - 1]; if (c) { e.preventDefault(); c.click(); } }, { signal: ctx.signal });
  ctx.onBack(() => (r ? (stop(), look(), true) : false));

  draw(el("p.lead", "Getting the island ready"));
  if (world.place !== "geo") openPlace("geo", {});
  const G = await app.content.load("geo").catch(() => null); if (ctx.signal.aborted || !G) return off;
  six = statues(G, app.today()); ask = Questions({ G, items: M.catalog("geo").items, options: M.choicesFor, statues: six, mix });
  async function ready() {
    if (ctx.signal.aborted) return; const e = E();
    if (!world.flat) { if (!e?.live) return; W = await import("./things.js"); if (ctx.signal.aborted) return; tags ||= Tags(root, E); world.touch(touch); }
    if (r) stop(); if (params.mode && !ready.once) { ready.once = true; begin(params.mode); } else look();
  }
  offs = [world.on("ready", () => setTimeout(ready, 700)), world.on("later", () => { if (!W) return; if (!r) return touched || look(); if (r.x || !r.q) return survey(); survey(); r.x = thing(r.q.spot); if (r.x && r.mode === "name" && !r.over) point(); }), world.on("fail", ready)];
  await ready();
  if (/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) globalThis.__nm = (key) => { // for the tests
    if (key === "?now") return r && { key: r.q.name, id: r.q.id, kind: r.q.kind, spot: r.q.spot, lit: !!lit || world.flat };
    if (key?.startsWith("?spot:")) { const p = panel.getBoundingClientRect(), k = key.slice(6), hits = []; for (let y = 80; y < (innerWidth >= 900 ? innerHeight : p.top) - 10; y += 12) for (let x = innerWidth >= 900 ? p.right + 12 : 12; x < innerWidth - 12; x += 12) if (W.touched(E(), list, x, y)?.key === k && document.elementFromPoint(x, y)?.closest("canvas")) hits.push([x, y]); return hits[hits.length >> 1] || null; }
    if (key?.startsWith("?kind:")) { stop(); survey(); r = { mode: "name", asked: 0, right: 0, ids: [], spots: [], out: [], missed: [], streak: 0, plan: Array(5).fill(key.slice(6)) }; return next(); }
    survey(); if (!key) return list.map(({ id, key, name }) => ({ id, key, name })); const x = thing(key); see(x); tags.show([pin(x, tag(about(key).name, { tone: "now" }))]);
  };
  function off() { document.body.classList.remove("nm-on"); if (r) stop(); else { stones(true); fly(null); } offs.forEach((f) => f()); lit?.off(); tags?.off(); mic?.off?.(); size.disconnect(); K.hush(); world.touch(null); world.look(null); cover(null); }
  return off;
}
