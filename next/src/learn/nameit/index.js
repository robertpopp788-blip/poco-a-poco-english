/* Name it, on the island where you stand. Three ways to play, in one panel beside the picture:
     look     touch anything and hear its word; what you named before carries its tag
     name     five things light up one by one; name each by tapping the word, typing it or saying it
     find     you hear a word and touch the thing
   Rules in words.js, the save in keep.js, the light in things.js (three.js, loaded with the island). Without 3D the same words are asked as cards. */
import app from "../../core/app.js";
import world from "../../world/index.js";
import { el, Button, Choice, Chip, Icon, IconButton, Panel, Pick, Pill, Reward, Steps } from "../../ui/index.js";
import { cover, openPlace } from "../../screens/shell.js";
import { game as sound } from "../player/sound.js";
import { letters } from "../es/typing.js";
import { Mic, selfCheck } from "../es/mic.js";
import { ROUND, WIDE, choices, check, counts, heard, label, startOf } from "./words.js";
import * as K from "./keep.js";
import { Tag, Tags } from "./tags.js";
import "../es/es.css";
import "./nameit.css";

const nap = (ms) => new Promise((r) => setTimeout(r, ms)), HOW = [["tap", "Tap", "Tocar"], ["type", "Type", "Escribir"], ["say", "Say", "Decir"]];
const FLAT = { en: "house cafe workshop market store blossom pine tree bush flowers tulip bench streetlight sign mailbox pond lantern dock catamaran rabbit", geo: "capitol building globe tower flag stall palm pine tree flowers bench rock dock catamaran parrot", es: "church market workshop library fountain stall palm tree flowers agave plant bench table trajinera dock catamaran axolotl", home: "cottage tree blossom pine bush flowers rock dock mailbox boat", house: "window door bed table lamp rug picture bookshelf" };

export default async function (root, params, ctx) {
  root.classList.add("nm"); document.body.classList.add("nm-on");
  const t = app.t, learn = K.learn(), E = () => (world.flat ? null : world.engine), panel = Panel({ class: "nm-panel" }), body = panel.body;
  let W = null, tags = null, lit = null, list = [], r = null, mic = null, touched = null, offs = [];
  const head = el("div.nm-top"); root.append(head, panel);
  const done = () => { ctx.signal.aborted || app.back(); };
  const fit = () => { cover(panel); const p = panel.getBoundingClientRect(), wide = innerWidth >= 900; tags?.free({ l: wide ? p.right : 0, t: 66, r: innerWidth, b: wide ? innerHeight : p.top }); };
  const size = new ResizeObserver(fit); size.observe(panel); addEventListener("resize", fit, { signal: ctx.signal });

  /* ---------- the island ---------- */
  const survey = () => { list = E()?.live && W ? W.survey(E(), app) : world.flat ? FLAT[world.place || app.side].split(" ").map((key, d) => ({ id: key, key, d })) : []; if (E()?.live) for (const x of list) { const [px, pz] = E().player.at, a = W.where(x); x.d = Math.hypot(a[0] - px, a[2] - pz); } return list; };
  const here = () => { const keys = new Set(list.map((x) => x.key)); for (const k of WIDE) keys.delete(k); return { all: keys.size, have: [...keys].filter(K.named).length }; };
  const shine = (x, color) => { lit?.off(); lit = x && x.key !== "sea" && E() ? W.light(E(), x, { color: color || token("--pop") }) : null; };
  const token = (n) => getComputedStyle(root).getPropertyValue(n).trim();
  const tagOn = (x, o) => ({ id: x.id, at: () => (x.key === "sea" ? x.at : W.top(x)), node: Tag(x.key, learn, o), always: true });
  /* What she has named, near her: one tag a word. */
  function known() { if (!tags) return []; const seen = new Set(); return list.filter((x) => !WIDE.has(x.key) && K.named(x.key) && x !== touched && x.key !== touched?.key).sort((a, b) => a.d - b.d).filter((x) => !seen.has(x.key) && seen.add(x.key)).slice(0, 7).map((x) => ({ ...tagOn(x), always: false })); }
  /* How to look at a thing: near enough to fill the picture, from a side where nothing stands in between. */
  function frame(x) {
    const e = E(), a = W.where(x), s = x.size || { x: 0.8, y: x.actor?.height || 1, z: 0.8 }, { rig } = e, p = panel.getBoundingClientRect(), wide = innerWidth >= 900, room = e.mood.indoor;
    const vh = 2 * Math.tan(rig.cam.fov * Math.PI / 360) * (rig.back || 1), fh = wide ? 0.86 : Math.max(0.3, (p.top - 70) / innerHeight), fw = wide ? 1 - p.right / innerWidth : 1;
    const dist = Math.max(room ? 8 : 6.5, Math.min(26, 1.35 * Math.max((s.y + 1.1) / (vh * fh), (Math.max(s.x, s.z * 0.8) + 1) / (vh * rig.cam.aspect * fw))));
    const mast = x.key !== "catamaran" && list.find((y) => y.id === "berth" || y.key === "catamaran"), m = mast && mast.size && W.where(mast), inBoat = (X, Y, Z) => m && Math.abs(X - m[0]) < mast.size.x / 2 && Math.abs(Z - m[2]) < mast.size.z / 2 && Y < m[1] + mast.size.y; // the boat at the dock isn't part of the island's plan
    const clear = ([pitch, yaw]) => { const P = pitch * Math.PI / 180, Y = yaw * Math.PI / 180, far = dist * (rig.back || 1); for (let d = Math.max(s.x, s.z) / 2 + 0.5; d < far; d += 0.4) { const X = a[0] + Math.sin(Y) * d, Z = a[2] + Math.cos(Y) * d, up = a[1] + Math.tan(P) * d + s.y * 0.15; if (e.plan.roof(X, Z) > up || inBoat(X, up, Z)) return false; } return true; };
    const me = e.player.at, beside = x.id === "actor pet" ? Math.atan2(a[0] - me[0], a[2] - me[1]) * 180 / Math.PI : null; // from its own side, so she never stands in front of it
    const dir = room ? [33, 30] : [...(beside == null ? [] : [[24, beside], [38, beside]]), [24, 0], [24, 32], [24, -32], [38, 0], [38, 40], [38, -40], [52, 0], [64, 0], [64, 60], [64, -60]].find(clear);
    return { at: a, dist, pitch: dir ? dir[0] : 45, yaw: dir ? dir[1] : 0, ms: 900, clear: !!dir, size: s };
  }
  /* The camera goes there, and she walks up beside it. */
  function visit(x) {
    const e = E(); if (!e) return; const f = frame(x), a = f.at, side = Math.sign(e.player.at[0] - a[0]) || 1; world.look(f);
    if (x.id === "actor pet") return void world.walkTo([...e.player.at]); // it follows her: if she walks, it leaves the picture
    const to = e.nav.nearest(a[0] + side * (f.size.x / 2 + 0.75), a[2] + f.size.z / 2 + 0.35, e.player.at); if (to) world.walkTo(to).then((ok) => ok && e.player?.face([a[0], a[2]]));
  }

  /* ---------- the panel ---------- */
  const leaveBtn = () => IconButton("close", t(r ? "Stop" : "Done", ""), () => (r ? (stop(), look()) : done()), { kind: "night" });
  function draw(...kids) { mic?.off?.(); mic = null; const h = here(); head.replaceChildren(h.all ? Pill("tag", `${h.have} of ${h.all}`, { "aria-label": `${h.have} of ${h.all} things here have their name` }) : "", el("span.nm-gap"), leaveBtn()); body.replaceChildren(...kids.flat().filter(Boolean)); body.scrollTop = 0; fit(); }
  const big = (key, o = {}) => { const l = label(key, learn); return el("div.nm-word", o, el("p.display", { lang: learn }, l.article && el("em", { "data-g": l.g }, l.article), " ", l.article ? l.big.slice(l.article.length + 1) : l.big), IconButton("sound", "Hear it again, slowly", () => K.say(key, true), { kind: "soft" }), el("p.lead", { lang: learn === "en" ? "es" : "en" }, l.small)); };
  const from = (key) => { const k = K.link(key); return k.deck ? `Also on your board ${k.deck.name}` : k.lesson ? "Also in your lessons" : ""; };

  function look(x = null) {
    survey(); touched = x; if (!x) { shine(null); world.look(null); }
    const how = Pick(HOW.map(([id, en, es]) => ({ id, title: t(en, es) })), K.mine().how, (v) => { K.mine().how = v; app.save(); }, { label: "How to answer" });
    tags?.show([...(x ? [tagOn(x, { tone: "now" })] : []), ...known()]);
    draw(x ? [big(x.key), from(x.key) && el("p.small.dim", from(x.key))] : el("div", el("h1.display", t("Name it", "¿Cómo se dice?").main), el("p.lead", ...line(world.flat ? ["Words for the things on this island.", "Palabras para las cosas de esta isla."] : ["Touch anything to hear its name.", "Toca lo que sea y oye su nombre."]))),
      Button(t("Name five things", "Nombra cinco cosas"), () => begin("name"), { wide: true, id: "nm-go", icon: "play" }), how,
      el("div.nm-two", !world.flat && Button(t("Find it", "Búscalo"), () => begin("find"), { kind: "soft", icon: "search", id: "nm-find" }), Button(t("My words", "Mis palabras"), () => app.go("mywords"), { kind: "soft", icon: "cards", id: "nm-words" })));
  }
  const line = ([en, es]) => { const x = t(en, es); return [x.main, x.help && el("small.nm-help", { lang: "es" }, x.help)].filter(Boolean); };

  /* ---------- five things ---------- */
  function begin(mode) { if (!list.length) return; stop(); r = { mode, asked: 0, right: 0, fresh: 0, keys: [], out: [], missed: [], streak: 0 }; sound.start(app.side); ask(); }
  function stop() { if (r) sound.leave(); r = null; K.hush(); shine(null); }
  const steps = () => Steps(r.asked, ROUND, r.missed, "Things");
  function ask() {
    survey(); const x = seen(K.next); if (!x) { stop(); return look(); }
    Object.assign(r, { x, tries: 0, hint: false, t0: performance.now(), over: false }); r.keys.push(x.key); touched = null;
    return r.mode === "find" ? find(x) : name(x);
  }
  /* Only what can be seen: a bush behind a parasol waits for another day. */
  function seen(next) { let from = list; for (let i = 0; i < 24; i++) { const x = next(from, r.keys); if (!x || world.flat || frame(x).clear) return x; from = from.filter((y) => y !== x); } return next(list, r.keys); }
  function name(x) {
    shine(x); visit(x); tags?.show([tagOn(x, { ask: true, tone: "ask" })]);
    const flat = world.flat && el("p.nm-flat.display", { lang: learn === "en" ? "es" : "en" }, label(x.key, learn).small),
      top = [steps(), el("h2.title", ...(world.flat ? [learn === "en" ? "In English?" : "In Spanish?"] : line(["What's this?", "¿Qué es esto?"])))];
    ({ tap: byTap, type: byType, say: bySay })[K.mine().how](x, [...top, flat]);
  }
  const pass = (x) => Button("Show me", () => judge(x, false, { shown: true }), { kind: "quiet", id: "nm-pass" });
  function byTap(x, top) {
    const pool = list.map((y) => y.key).filter((k) => !WIDE.has(k)), all = choices(x.key, pool, learn), note = el("p.nm-note", { role: "status" });
    const cs = all.map((k, i) => { const c = Choice(label(k, learn).big, () => {
      if (r?.over || c.disabled) return; if (k === x.key) { c.mark("right"); return judge(x, !r.tries, { easy: true, wait: 380 }); }
      c.mark("wrong"); c.disabled = true; r.tries++; sound.cue(false, 0); K.say(k); const l = label(k, learn); note.replaceChildren(el("b", { lang: learn }, l.big), ` is `, el("span", { lang: learn === "en" ? "es" : "en" }, l.small), ".");
      if (r.tries >= 2) judge(x, false, { easy: true, wait: 700 });
    }, { n: innerWidth >= 900 ? i + 1 : null, lang: learn, "data-k": k }); return c; });
    draw(...top, el("div.nm-opts", cs), note);
  }
  function byType(x, top) {
    const input = el("input.input", { type: "text", id: "nm-in", lang: learn, autocomplete: "off", autocapitalize: "none", spellcheck: false, enterkeyhint: "done", "aria-label": "Its name", placeholder: learn === "en" ? "Its name in English" : "el or la, and its name" }), note = el("p.nm-note", { role: "status" });
    const go = () => {
      const v = check(input.value, x.key, learn); if (v === "empty" || r.over) return input.focus();
      if (counts(v)) return judge(x, !r.tries, { note: v, ms: r.first || performance.now() - r.t0 });
      r.first ||= performance.now() - r.t0; if (r.tries++ || v === "article") return judge(x, false, { note: v });
      sound.cue(false, 0); note.textContent = v === "close" ? "So close. Look at the letters once more." : "Not that one. Have another look."; input.select();
    };
    const hint = Button("Hint", () => { r.hint = true; note.replaceChildren("It starts with ", el("b", { lang: learn }, startOf(x.key, learn)), world.flat ? "" : `, and it's “${label(x.key, learn).small}”`); hint.disabled = true; input.focus(); }, { kind: "quiet" });
    r.first = 0;
    draw(...top, el("form.nm-form", { onsubmit: (e) => { e.preventDefault(); go(); } }, input, Button("Check", null, { type: "submit", id: "nm-check" })), learn === "es" && letters(input), note, el("div.nm-foot", hint, pass(x)));
    if (matchMedia("(pointer: fine)").matches) input.focus({ preventScroll: true });
  }
  function bySay(x, top) {
    const note = el("p.nm-note", { role: "status" }), l = label(x.key, learn), foot = el("div.nm-say"), self = (quiet) => { note.textContent = ""; mic?.off(); mic = selfCheck({ model: l.say, quiet, speak: () => K.say(x.key), onRate: (ok, hard) => judge(x, ok && !hard, { hint: hard, mute: true }) }); foot.replaceChildren(mic.el); };
    mic = null; draw(...top, foot, note, el("div.nm-foot", pass(x)));
    mic = Mic({ lang: learn, hint: learn === "en" ? "Tap and say its name in English" : "Tap and say its name in Spanish", onSelf: self, onHeard(text) {
      const v = heard(text, x.key, learn); if (counts(v)) return judge(x, r.tries < 2, { hint: !!r.tries }); // one mishearing is the phone's, not hers
      if (++r.tries >= 3) return judge(x, false, { note: v }); note.replaceChildren("I heard ", el("b", { lang: learn }, text), v === "article" ? `. Nearly: is it el or la?` : ". Once more?");
    } }); foot.append(mic.el);
  }

  function find(x) {
    shine(null); world.look(null); tags?.show([]); const l = label(x.key, learn), note = el("p.nm-note", { role: "status" });
    r.note = note; draw(steps(), el("h2.title", ...line(["Find it on the island", "Búscalo en la isla"])), el("div.nm-word", el("p.display", { lang: learn }, l.article && el("em", { "data-g": l.g }, l.article), " ", l.article ? l.big.slice(l.article.length + 1) : l.big), IconButton("sound", "Hear it", () => K.say(x.key), { kind: "soft" })), note,
      el("div.nm-foot", Button("Hint", (e) => { r.hint = true; note.textContent = `It means “${l.small}”.`; e.currentTarget.disabled = true; show(x); }, { kind: "quiet", id: "nm-hint" }), pass(x)));
    K.say(x.key);
  }
  const show = (x) => { shine(x); visit(x); };
  function foundIt(y) {
    if (!r || r.over) return; const x = r.x;
    if (y.key === x.key || counts(check(label(y.key, learn).big, x.key, learn))) { r.x = y.key === x.key ? y : x; return judge(r.x, !r.tries, { easy: true, found: true }); }
    r.tries++; sound.cue(false, 0); const l = label(y.key, learn); tags?.show([tagOn(y, { tone: "miss", help: true })]); r.note.replaceChildren("That's ", el("b", { lang: learn }, l.big), ". Look for ", el("b", { lang: learn }, label(x.key, learn).big), "."); fit();
    if (r.tries >= 2 && !r.hint) { r.hint = true; show(x); }
  }

  /* One thing named, or shown. Its tag stays on it. */
  async function judge(x, ok, { easy = false, note = "", ms = 0, wait = 0, shown = false, mute = false, hint = false, found = false } = {}) {
    if (!r || r.over) return; r.over = true; const me = r, { fresh } = K.answer(x.key, ok, { easy, ms, hint: hint || r.hint });
    if (ok) { r.right++; r.streak++; } else { r.missed.push(r.asked); r.streak = 0; } if (fresh) r.fresh++; r.out.push({ key: x.key, ok, fresh }); r.asked++;
    if (ok || shown || r.tries === 0) sound.cue(ok, r.streak);
    if (wait) await nap(wait); if (r !== me || ctx.signal.aborted) return;
    if (found || r.mode === "find") { shine(x); if (!found) visit(x); } lit?.set(token(ok ? "--good" : "--pop")); tags?.show([tagOn(x, { tone: ok ? "good" : "now" })]);
    if (!mute) K.say(x.key); if (ok) world.actor("player")?.play?.("cheer");
    const l = label(x.key, learn), said = note === "accent" ? ["Right. Mind the accent", ""] : note === "article" ? [`Nearly. It's ${l.article}`, ""] : ok ? (fresh ? ["A new one for you", "Una nueva para ti"] : ["That's it", "Eso es"]) : r.tries || !shown ? ["Now you know it", "Ahora ya la sabes"] : ["Here it is", "Aquí está"];
    const last = r.asked >= ROUND, on = Button(last ? t("See how it went", "Ver cómo te fue") : t("Next", "Siguiente"), () => (last ? end() : ask()), { wide: true, id: "nm-next", icon: last ? "check" : "next" });
    draw(steps(), el("p.nm-said", { class: ok ? "good" : "", role: "status" }, Icon(ok ? "check" : "tag"), el("span", ...line(said))), big(x.key), from(x.key) && el("p.small.dim", from(x.key)), on); on.focus({ preventScroll: true });
  }
  function end() {
    const s = r, pay = K.finish(s); sound.finish(Math.round(100 * s.right / s.asked)); stop(); survey(); world.look(null); tags?.show(known()); const h = here();
    draw(el("div.nm-end", el("h2.display.nm-h", ...line(s.right === s.asked ? ["All five!", "¡Las cinco!"] : s.right ? [`${s.right} of ${s.asked} at the first try`, `${s.right} de ${s.asked} a la primera`] : ["Five more words seen", "Cinco palabras más"])), pay?.amount ? el("p.nm-pay", Reward(pay.amount)) : null),
      el("ul.nm-out", s.out.map((o) => el("li", Tag(o.key, learn, { tone: o.ok ? "good" : "", help: true }), o.fresh && Chip("New", { tone: "pop" })))),
      h.all && h.have === h.all && !world.flat ? el("p.lead", ...line(["Everything here has its name now.", "Aquí todo tiene ya su nombre."])) : null,
      el("div.nm-two", Button(t("Five more", "Cinco más"), () => begin(s.mode), { id: "nm-again" }), Button(t("Look around", "Mirar"), () => look(), { kind: "soft", id: "nm-look" })));
    app.emit("memory", {});
  }

  /* ---------- fingers and keys ---------- */
  function touch(px, py) {
    const y = W.touched(E(), list, px, py);
    if (r?.mode === "name" || r?.over) return true;
    if (!y) return false; const a = W.where(y); E().player.face([a[0], a[2]]);
    if (r) { foundIt(y); return true; }
    K.tapped(y.key); shine(y); look(y); K.say(y.key); return true;
  }
  addEventListener("keydown", (e) => { if (e.target.closest?.("input, dialog") || e.ctrlKey || e.metaKey || e.altKey) return; const c = /^[1-4]$/.test(e.key) && body.querySelectorAll(".nm-opts .choice")[e.key - 1]; if (c) { e.preventDefault(); c.click(); } }, { signal: ctx.signal });
  ctx.onBack(() => (r ? (stop(), look(), true) : false));

  draw(el("p.lead", ...line(["Getting the island ready", "Preparando la isla"])));
  if (!world.place || world.place === "sea") openPlace(app.side, {});
  await app.content.load(app.side).catch(() => {}); if (ctx.signal.aborted) return off;
  async function ready() {
    if (ctx.signal.aborted) return; const e = E();
    if (!world.flat) { if (!e?.live) return; W = await import("./things.js"); if (ctx.signal.aborted) return; tags ||= Tags(root, E); world.touch(touch); }
    if (r) stop(); if (params.mode && !ready.once) { ready.once = true; survey(); begin(params.mode); } else look();
  }
  offs = [world.on("ready", () => setTimeout(ready, 700)), world.on("later", () => !r && !touched && W && look()), world.on("fail", ready)];
  await ready();
  if (/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) globalThis.__nm = (key) => { // for the tests: what is asked now, where a thing is on the screen, or go and look at it
    if (key === "?now") return r && { key: r.x.key, lit: !!lit || world.flat, ...label(r.x.key, learn), bare: label(r.x.key, learn).big.replace(/^(el|la|los|las) /, "") };
    if (key?.startsWith("?spot:")) { const k = key.slice(6), hits = [], p = panel.getBoundingClientRect(), wide = innerWidth >= 900; for (let y = 80; y < (wide ? innerHeight : p.top) - 10; y += 12) for (let x = wide ? p.right + 12 : 12; x < innerWidth - 12; x += 12) if (W.touched(E(), list, x, y)?.key === k && document.elementFromPoint(x, y)?.closest("canvas")) hits.push([x, y]); const mid = [0, 1].map((i) => hits.reduce((n, h) => n + h[i], 0) / hits.length); return hits.sort((c, d) => Math.hypot(c[0] - mid[0], c[1] - mid[1]) - Math.hypot(d[0] - mid[0], d[1] - mid[1]))[0] || null; }
    survey(); if (!key) return list.map(({ id, key, name, d }) => ({ id, key, name, d })); const x = list.find((y) => y.key === key && frame(y).clear) || list.find((y) => y.key === key); shine(x); visit(x); tags.show([tagOn(x, { tone: "now", help: true })]);
  };
  function off() { document.body.classList.remove("nm-on"); if (r) stop(); offs.forEach((f) => f()); lit?.off(); tags?.off(); mic?.off?.(); size.disconnect(); K.hush(); world.touch(null); world.look(null); cover(null); }
  return off;
}
