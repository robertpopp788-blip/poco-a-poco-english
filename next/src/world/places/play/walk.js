/* Presidents' Walk with today's six statues. Their names are on the stones, so the game is what they did: a clue is read, she says who is
   speaking, and the camera goes to them. Then all six in order, first to last. Twelve points; six other statues tomorrow. */
import app from "../../../core/app.js";
import { pick, shuffle } from "../../../core/progress.js";
import { el, Button } from "../../../ui/index.js";
import { play, calm } from "../rooms/room.js";
import * as Q from "../questions.js";
import { bestOf, options, paid, score, sound } from "./kit.js";

const SPOT = [-10.6, -8.1, -5.6, 5.6, 8.1, 10.6];
export async function walk(ctx) {
  const [{ game }, geo] = await Promise.all([import("../../../story/geo-games.js"), app.content.load("geo")]); if (ctx.world.place !== ctx.place) return;
  const six = Q.statues(geo, app.today()), who = six.map((k) => ({ k, name: geo.presidents[k][0], years: geo.presidents[k][1], clue: geo.presidents[k][3], pic: app.asset(Q.portrait(geo.presidents[k][0])), th: Q.ordinal(k + 1), id: geo.PRES[k]?.id })), S = {};
  let ui, picks, order, i = 0, at = null, wait = 0, then = null, mode = "";
  const look = (tall) => (mode === "end" ? { at: [-8.1, tall ? -0.9 : 0.1, -5.6], dist: tall ? 11.5 : 9.5, pitch: 9, yaw: 0, lift: 0 } : at === null ? tall ? { at: [i % 2 ? 8.1 : -8.1, -0.9, -5.6], dist: 11.5, pitch: 9, yaw: 0, lift: 0 } : { at: [0, -1.5, -5.6], dist: 16.5, pitch: 12, yaw: 0, lift: 0 } : { at: [SPOT[at], tall ? 0.1 : 0.28, -5.9], dist: tall ? 7 : 6.6, pitch: 9, yaw: 0, lift: 0 }), go = (n) => { at = n; ui.look(); };
  const line = () => ui.score(`${S.p} ${S.p === 1 ? "point" : "points"}`);
  const says = (w) => { const before = geo.presidents[w.k - 1], l = [[w.clue, 3], [`I was the ${w.th} president.`, 1], [`I was president ${/\d–\d/.test(w.years) ? "from " + w.years.replace("–", " to ") : w.years.endsWith("–") ? "from " + w.years.slice(0, 4) + " on" : "only in " + w.years}.`, 1], before && before[0] !== w.name ? [`I came right after ${before[0]}.`, 1] : null].filter(Boolean); return pick(l.flatMap(([t, n]) => Array(n).fill(t))); };
  function table(onPick) { picks?.node.remove(); picks = options(who.map((w) => ({ pic: w.pic, text: w.name })), onPick, { cols: 3 }); picks.node.classList.add("faces"); ui.box.insertBefore(picks.node, ui.foot); }
  function ask() { mode = "who"; go(null); const w = who[order[i]]; ui.title(`Who am I? ${i + 1} of 6`); ui.say(says(w)); line(); ui.buttons(); table((k) => answer(k)); }
  function answer(k) {
    if (mode !== "who") return; mode = ""; const n = order[i], w = who[n], ok = k === n; picks.off(); picks.mark(n, "right"); if (!ok) picks.mark(k, "wrong"); S.run = ok ? S.run + 1 : 0; S.p += +ok; sound.game.cue(ok, S.run);
    const q = { game: "pres", raw: w.id, choices: who.map((x) => ({ t: x.name })), answer: n }; game.answer(q, k, 0); S.res.push({ q, ok }); line();
    ui.say(ok ? `Yes! ${w.name}, the ${w.th} president, ${w.years}.` : `That's me, ${w.name}: the ${w.th} president, ${w.years}.`); go(n); wait = (ok ? 2.6 : 3.8) * (calm() ? 1.3 : 1); then = () => (++i < 6 ? ask() : sort());
  }
  function sort() {
    mode = "sort"; go(null); const right = who.map((w, k) => [w.k, k]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); let n = 0, clean = true; ui.title("Now all six in order"); ui.say("Who was president first?"); ui.buttons();
    table((k) => {
      if (mode !== "sort") return; if (k !== right[n]) { clean = false; S.run = 0; sound.game.cue(false, 0); const b = picks.all[k]; b.classList.remove("shake"); b.offsetWidth; b.classList.add("shake"); return ui.say("Somebody else came before me."); }
      picks.mark(k, "right"); picks.all[k].append(el("small.quiz-foe", who[k].years)); S.p += +clean; S.run++; sound.game.cue(true, S.run); line(); clean = true; n++; ui.say(n < 6 ? "And after that?" : "That's how it went."); if (n === 6) { mode = ""; wait = 2.2; then = finish; }
    });
  }
  function finish() {
    const r = game.finish("who", S.res), s = score(app, "walk", S.p); sound.game.finish((S.p / 12) * 100); picks.node.remove(); picks = null; mode = "end"; go(null); ui.title("Presidents' Walk");
    ui.say(S.p === 12 ? "Twelve out of twelve! They'd all vote for you." : s.more ? "Your best walk so far!" : S.p > 7 ? "You know these six well by now." : "Walk past them once more: the plates tell you who's who."); ui.score(`${S.p} of 12 points · best ${s.best}`); ui.buttons(Button("Play again", start), paid(+r.reward || 0));
  }
  function start() { order = shuffle([0, 1, 2, 3, 4, 5]); i = 0; Object.assign(S, { p: 0, run: 0, res: [] }); sound.game.start("geo"); ask(); }
  return play(ctx, {
    title: "Presidents' Walk", view: look, draw(u) { ui = u; ui.box.classList.add("play-on"); ui.key = (e) => !!mode && !!picks?.key(e); start(); const b = bestOf(app, "walk"); if (b) ui.score(`Your best: ${b} of 12`); },
    frame(dt) { if (wait > 0) { ctx.world.engine?.wake(); if ((wait -= dt) <= 0) { wait = 0; const f = then; then = null; f?.(); } } }, stop() { sound.game.leave(); }
  });
}
