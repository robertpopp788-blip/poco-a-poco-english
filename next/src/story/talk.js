/* A conversation, without a page: each step is a beat, and picking something gives the next one (null = goodbye).
     const beat = open("en-bun")   { who, say: { main, help }, picks: [{ say, run, icon, kind, mark, card }], next?, card?, img?, typed?, move?, mood?, me? (what the player does), step? }
     beat.picks[0].run() -> the next beat     beat.next() after a line without picks     beat.typed("answer") for a question she'd rather write
   bar.js draws it, the villagers act it out (world/actors/folk.js). */
import app from "../core/app.js";
import { person } from "./people.js";
import * as H from "./hearts.js";
import * as V from "./voice.js";
import * as Q from "./quests.js";
import { news } from "./events.js";
import { order } from "./carts.js";
import { far } from "../ui/units.js";

const CLOCK = () => app.now?.hour ?? new Date().getHours();
let games = null; // geo-games.js, only on that side
export async function ready(side = app.side) {
  await Promise.all([V.load(side), app.content.load(side), app.needEco()]);
  if (side === "geo") games ||= await import("./geo-games.js");
}
const pick = (say, run, o = {}) => ({ say, run, ...o });

export function open(id, { hour = CLOCK(), game } = {}) {
  const c = { id, hour, chats: [], asked: false, told: 0 };
  if (game && games) return play(c, game);
  const fresh = !H.met(id), first = H.talked(id);
  if (fresh) return { ...beat(c, V.line(id, "intro") || V.line(id, "greet")), move: "wave", next: () => chat(c) };
  if (first && H.birthday(id)) return { ...menu(c, V.line(id, "birthday")), move: "cheer" };
  const s = V.secret(id); if (s) return { ...menu(c, s), move: "nod" };
  const n = first && app.side === person(id).side ? news(app.side) : null; if (n) return { ...beat(c, V.both(...n)), move: "cheer", next: () => chat(c) };
  if (first) return chat(c);
  return { ...menu(c, V.small(id, c)), move: "wave" };
}
const beat = (c, say, o = {}) => ({ who: c.id, say, picks: [], ...o });

function chat(c) {
  const x = V.chat(c.id, c.chats); if (!x) return menu(c, V.small(c.id, c));
  c.chats.push(x.key);
  return beat(c, x.say, { picks: x.picks.map((p) => pick(p.say, () => ({ ...menu(c, p.back), move: "laugh" }))) });
}
const STAGE = { quiz: "geo:quiz", who: "geo:walk" };
/* What there is to do with them: never more than four things and goodbye. */
function menu(c, say) {
  const { id } = c, who = person(id), picks = [], q = Q.ready() && app.side === who.side ? Q.forNpc(id) : null, r = who.guide ? null : H.request(id), g = games?.hostOf(id);
  if (q && q.state !== "done") picks.push(pick(V.both(q.state === "started" ? "Back to your favor" : "Can I help you?", q.state === "started" ? "Sigamos con tu favor" : "¿Te ayudo en algo?"), () => favor(c, q.q), { icon: "bulb", kind: "main" }));
  const real = STAGE[g] && app.world?.place === "geo" && app.world.thing?.(STAGE[g]); // the quiz has a stage, the walk has statues: there, not in this bar
  if (g) picks.push(pick(V.both(games.GAMES[g].ask, ""), () => { if (!real) return play(c, g); setTimeout(() => real.run(), 60); return null; }, { icon: games.GAMES[g].icon, kind: picks.length ? "soft" : "main" }));
  if (who.shop && app.hasScreen("shop") && app.unlocked("shop")) picks.push(pick(V.both("What do you sell?", "¿Qué vendes?"), () => { app.go("shop", { id: who.shop }); return null; }, { icon: "shop" }));
  const cart = order(id); if (cart && !c.ate) picks.push(pick(V.both(cart.ask.en, cart.ask.es), () => serve(c, cart), { icon: "pot", kind: picks.length ? "soft" : "main" }));
  if (r && r.have >= r.n) picks.push(pick(V.both("I brought you something", "Te traje algo"), () => { H.bring(id); return { ...menu(c, V.line(id, "thanks")), move: "cheer", hearts: true }; }, { icon: "gift", card: { item: r.item, n: r.n } }));
  else if (r && !c.asked) picks.push(pick(V.both("Do you need anything?", "¿Necesitas algo?"), () => { c.asked = true; return { ...menu(c, V.line(id, "ask")), card: { item: r.item, n: r.n, have: r.have } }; }, { icon: "bag" }));
  if (H.canGift(id) && H.gifts(id).length && !who.guide) picks.push(pick(V.both("I have a gift for you", "Te traje un regalo"), () => gifts(c), { icon: "gift" }));
  if (picks.length < 4 && c.chats.length < (app.side === "geo" ? 5 : 2)) picks.push(pick(V.both("Tell me something", "Cuéntame algo"), () => chat(c), { icon: "chat" }));
  picks.length = Math.min(picks.length, 4);
  picks.push(pick(V.both("Bye!", "¡Adiós!"), () => null, { kind: "quiet", bye: true }));
  return beat(c, say || V.line(id, "greet"), { picks });
}

/* At a food cart: one small question after another, then a taste of it. */
function serve(c, cart, chosen = []) {
  const step = cart.steps[chosen.length], both = (x) => V.both(x.en, x.es, c.id);
  if (step) return beat(c, both(step.say), { move: chosen.length ? "nod" : null, picks: step.picks.map((x) => pick(V.both(x.en, x.es), () => serve(c, cart, [...chosen, x]))) });
  c.ate = true; return { ...menu(c, both(cart.done(chosen))), move: "cheer", mood: "happy", me: "eat", card: { item: cart.item } };
}
function gifts(c) {
  const { id } = c, list = H.gifts(id).slice(0, 12);
  return beat(c, V.both("For me? What is it?", "¿Para mí? ¿Qué es?", id), {
    grid: true,
    picks: [...list.map((it) => pick(V.both(it.en, it.es), () => {
      const how = H.gift(id, it.id) || "again";
      return { ...menu(c, V.line(id, how, { item: it })), move: { love: "cheer", like: "clap", neutral: "bow", dislike: "shrug", again: "no" }[how], mood: how === "love" ? "happy" : null, hearts: how !== "dislike" && how !== "again" };
    }, { card: { item: it, n: it.n }, liked: it.known })), pick(V.both("Another day", "Otro día"), () => menu(c, V.line(id, "soon")), { kind: "quiet" })]
  });
}

/* ---------- a favour: one to three things she's learning ---------- */
function favor(c, q) {
  const a = Q.ask(q); if (!a) return menu(c, V.line(c.id, "favordone"));
  const why = a.i === 0 ? V.reason(app.side, a.kind, a.story, a.prompt) : null, es = app.side === "es";
  const say = a.kind === "word" ? V.both(`How do you say “${a.prompt}” in ${es ? "Spanish" : "English"}?`, `¿Cómo se dice “${a.prompt}” en ${es ? "español" : "inglés"}?`)
    : a.kind === "cap" ? V.both(`What's the capital of ${a.prompt}?`, "") : a.kind === "flag" ? V.both("Whose flag is it?", "") : V.both(`Who was the ${a.prompt}?`, "");
  const reply = (v, how) => {
    const r = Q.answer(q, v, how); if (!r || r.r === "empty") return null;
    if (r.r === "retry") return { retry: r.msg };
    return verdict(c, r, a.options, v, { next: () => (r.last ? thanks(c, r) : favor(c, q)) });
  };
  return beat(c, say, { why, img: a.img, step: a.n > 1 ? [a.i, a.n] : null, quiz: true, picks: a.options.map((o) => pick({ main: o, help: "" }, () => reply(o, "tap"))), typed: a.kind === "flag" || a.kind === "word" || a.kind === "cap" ? (v) => reply(v, "type") : null });
}
/* The same answers again, marked; the right one said out loud. */
function verdict(c, r, options, v, o) {
  const say = r.right ? V.line(c.id, "yes") : V.line(c.id, "no", { answer: r.answer });
  return beat(c, say, { quiz: true, done: true, answer: r.answer, spell: r.r === "close" || r.r === "accent" ? r.answer : null, move: r.right ? "nod" : "think", good: r.right, mark: true,
    picks: options.map((x) => pick(typeof x === "string" ? { main: x, help: "" } : x, () => null, { off: true, mark: (x.main || x) === r.answer ? "right" : (x.main || x) === v ? "wrong" : "" })),
    trouble: r.trouble && !r.trouble.on ? r.id : null, ...o });
}
function thanks(c, r) {
  const w = r.reward, say = V.line(c.id, w.right === w.n ? "allright" : w.right ? "someright" : "noneright");
  return { ...menu(c, say), reward: { carrots: w.carrots, item: w.gift, right: w.right, n: w.n }, hearts: true, move: w.right === w.n ? "cheer" : "bow" };
}

/* ---------- Geography's games ---------- */
export const gameInfo = (k) => games?.GAMES[k] || null;
function play(c, k) {
  const G = games.GAMES[k], g = games.game, en = (s) => ({ main: s, help: "" }); c.id = G.who;
  if (!H.met(c.id)) H.talked(c.id);
  const bye = pick(en("Later"), () => null, { kind: "quiet", bye: true });
  if (k === "flag") {
    const f = g.todayFlag(); if (!f) return null;
    const up = games.flagUp(); if (up) return beat(c, en(`Today's flag is up: ${up.name}. There are more by the pole, if you like.`), { img: up.pic, picks: [bye] });
    const t = Date.now();
    return beat(c, en(f.q.prompt), { why: en(G.say), quiz: true, flags: true, picks: f.q.choices.map((x, i) => pick({ main: x.t, help: "" }, () => {
      const ok = g.answer(f.q, i, Date.now() - t), r = g.raiseFlag(f.q, i);
      return beat(c, en(ok ? "Up she goes! Look at that." : `That's ${x.t}. This one is ${f.q.say}. We'll try another tomorrow.`), { quiz: true, flags: true, done: true, good: ok, move: ok ? "cheer" : "think", reward: r.reward ? { carrots: r.reward } : null, answer: f.q.say,
        picks: f.q.choices.map((y, j) => pick({ main: y.t, help: "" }, () => null, { off: true, img: y.img, mark: j === f.q.answer ? "right" : j === i ? "wrong" : "" })), next: () => null });
    }, { img: x.img, alt: "A flag" })) });
  }
  if (k === "globe") {
    const spin = (say) => {
      const x = g.spin(); if (!x) return null;
      return beat(c, en(say || `It stopped at ${x.name}!`), { img: x.flag, fact: { title: x.name, text: `Capital: ${x.capital}` }, picks: [pick(en("Spin again"), () => spin(), { icon: "refresh", kind: "main" }), pick(en("Ask me about it"), () => question(c, [g.capQ(x.R, x.row, Math.random)], 0, [], k), { icon: "bulb" }), bye] });
    };
    return beat(c, en(G.say), { picks: [pick(en("Spin it!"), () => spin(), { icon: "world", kind: "main" }), bye] });
  }
  if (k === "signs") {
    const all = g.signs();
    const sign = (s) => beat(c, en(`${s.title}. Which one is the farthest?`), { rows: s.rows.map((r) => ({ title: r.city, sub: r.place, end: far(r.km, 10) })), picks: [pick(en("Ask me one"), () => question(c, [g.signQ(s.k)], 0, [], k), { icon: "bulb", kind: "main" }), ...all.filter((o) => o !== s).map((o) => pick(en(o.title), () => sign(o))), bye] });
    return beat(c, en(G.say), { picks: [...all.map((s) => pick(en(s.title), () => sign(s))), bye] });
  }
  return beat(c, en(G.say), { picks: [pick(en("Start"), () => question(c, games.round(k), 0, [], k), { kind: "main" }), bye] });
}
function question(c, qs, i, res, k) {
  const q = qs[i], g = games.game, en = (s) => ({ main: s, help: "" }), t = Date.now(); if (!q) return null;
  return beat(c, en(q.prompt), { why: q.sub ? en(q.sub) : null, img: q.img, quiz: true, step: qs.length > 1 ? [i, qs.length, res.map((r, j) => (r.ok ? -1 : j)).filter((j) => j >= 0)] : null, picks: q.choices.map((x, n) => pick(en(x.t), () => {
    const ok = g.answer(q, n, Date.now() - t), right = q.choices[q.answer].t; res.push({ q, ok });
    return beat(c, ok ? V.line(c.id, "yes") : V.line(c.id, "no", { answer: right }), { quiz: true, done: true, good: ok, answer: q.say, step: qs.length > 1 ? [i + 1, qs.length, res.map((r, j) => (r.ok ? -1 : j)).filter((j) => j >= 0)] : null, img: q.img, move: ok ? "nod" : "think",
      picks: q.choices.map((y, j) => pick(en(y.t), () => null, { off: true, mark: j === q.answer ? "right" : j === n ? "wrong" : "" })), next: () => (i + 1 < qs.length ? question(c, qs, i + 1, res, k) : qs.length > 1 ? end(c, res, k) : play(c, k)) });
  })) });
}
function end(c, res, k) {
  const r = games.game.finish(k, res), en = (s) => ({ main: s, help: "" }), bad = r.trouble.reduce((n, x) => n + x.ids.length, 0);
  return beat(c, en(r.right === r.n ? "All of them! I've never seen that. Well, once. But you were faster." : r.right ? `${r.right} of ${r.n}. The others will come back in your warm-up.` : "A hard one! They'll all come back, and so will you."), {
    reward: { carrots: r.reward || 0, right: r.right, n: r.n }, move: r.right === r.n ? "cheer" : "clap",
    picks: [pick(en("Once more"), () => question(c, games.round(k), 0, [], k), { kind: "main", icon: "refresh" }), bad && pick(en(`Put ${bad} on my Trouble board`), () => { games.game.addTrouble(r.trouble); app.save(); return beat(c, en("Done. They're waiting for you there."), { picks: [pick(en("Bye!"), () => null, { kind: "quiet", bye: true })] }); }, { icon: "flag" }), pick(en("Bye!"), () => null, { kind: "quiet", bye: true })].filter(Boolean)
  });
}
