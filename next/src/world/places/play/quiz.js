/* The Quiz Show, on its stage: Marco asks, Click stands at the other desk. The sooner the right answer, the more points; the last question
   counts double. The questions, the memory and the carrot are the ones of the old quiz stand (story/geo-games.js). */
import app from "../../../core/app.js";
import { pick } from "../../../core/progress.js";
import { el, Button } from "../../../ui/index.js";
import { play, calm } from "../rooms/room.js";
import { bestOf, clock, guest, options, paid, place, score, sound } from "./kit.js";

const AT = [-8.2, -0.6], TURN = 0.42, TIME = 12, local = (x, z) => [AT[0] + x * Math.cos(TURN) + z * Math.sin(TURN), AT[1] - x * Math.sin(TURN) + z * Math.cos(TURN)];
export async function quiz(ctx) {
  const [{ game, round }] = await Promise.all([import("../../../story/geo-games.js"), app.content.load("geo")]); if (ctx.world.place !== ctx.place) return;
  const y = ctx.height(...local(0, 2.4)) + 0.26, home = place(ctx, local(-0.82, -0.42), local(-0.82, 9), 0.6), slow = calm() ? 1.5 : 1;
  const click = guest(ctx, "geo_snap", "click", local(0.82, -0.42), local(0.82, 9), { lift: 0.6 }), marco = guest(ctx, "marco", "marco", local(2.35, 1.5), local(0.6, 4)), timer = clock(), S = {}, card = el("div.quiz-card");
  let ui, qs, i, q, picks, left = 0, wait = 0, then = null, foe = null, mine = null, over = true;
  const line = () => ui.score(`You ${S.me} · Click ${S.click}`), worth = (t) => (50 + Math.round(5 * Math.max(0, t / (TIME * slow)) * 10)) * (i === qs.length - 1 ? 2 : 1);
  function ask() {
    q = qs[i]; mine = null; left = TIME * slow; const good = Math.random() < 0.62; // Click is quick, and wrong now and then
    foe = { at: left * (0.62 - Math.random() * 0.42), i: good ? q.answer : pick(q.choices.map((_, k) => k).filter((k) => k !== q.answer)), done: false };
    picks = options(q.choices.map((c) => ({ text: c.t })), answer, { cols: 2 }); card.replaceChildren(...[q.img && el("img.quiz-flag", { src: app.asset(q.img), alt: "A flag" }), timer.node, picks.node].filter(Boolean)); over = false;
    ui.say(q.prompt); ui.title(i === qs.length - 1 ? "Last question: double points" : `Question ${i + 1} of ${qs.length}`); marco.actor.play("point"); ui.buttons();
  }
  function answer(k) {
    if (over || mine) return; const ok = game.answer(q, k, (TIME * slow - left) * 1000), n = ok ? worth(left) : 0; mine = { k, ok }; S.me += n; S.res.push({ q, ok }); S.run = ok ? S.run + 1 : 0; sound.game.cue(ok, S.run);
    picks.all[k].dataset.mine = ""; show(ok ? `+${n}` : null);
  }
  /* Both have answered, or the time is up: what was right. */
  function show(won) {
    over = true; picks.off(); picks.mark(q.answer, "right"); if (mine && !mine.ok) picks.mark(mine.k, "wrong"); if (!foe.done) foe.t = Math.min(foe.at, left); foe.ok = foe.i === q.answer; if (foe.ok) S.click += worth(foe.t);
    picks.all[foe.i].append(el("small.quiz-foe", "Click")); line(); (mine?.ok ? ctx.world.actor("player") : foe.ok ? click.actor : null)?.play?.("cheer"); const right = q.choices[q.answer].t;
    ui.say(won ? `${pick(["Right!", "Correct!", "That's the one!"])} ${won} points.` : mine ? `Not this time. It's ${right}.` : `Time! It was ${right}.`); if (!mine) { S.res.push({ q, ok: false }); game.answer(q, -1, 0); S.run = 0; sound.game.cue(false, 0); }
    wait = (won ? 1.9 : 3) * slow; then = () => (++i < qs.length ? ask() : finish());
  }
  function finish() {
    const r = game.finish("quiz", S.res), s = score(app, "quiz", S.me), won = S.me > S.click; sound.game.finish(won ? 95 : 60); (won ? ctx.world.actor("player") : click.actor)?.play?.("cheer"); marco.actor.play("clap");
    ui.title("Quiz Show"); ui.say(won ? (s.more ? "You win, with your best score ever!" : pick(["You win! Click wants a rematch.", "The star of the show is you."])) : S.me === S.click ? "A tie! That calls for another round." : "Click wins by a flash. Another round?"); ui.score(`You ${S.me} · Click ${S.click} · best ${s.best}`);
    const bad = r.trouble.reduce((n, x) => n + x.ids.length, 0);
    card.replaceChildren(el("div.quiz-end", el("b", `${r.right} of ${r.n} right`), r.misses.length ? el("span", "To look at again: " + r.misses.map((m) => m.choices[m.answer].t).join(", ")) : el("span", "Every single one!"), paid(+r.reward || 0)));
    ui.buttons(Button("Play again", start), bad && Button(`${bad} to Trouble`, (e) => { game.addTrouble(r.trouble); app.save(); e.currentTarget.remove(); app.toast?.("They're waiting for you there."); }, { kind: "soft" }));
  }
  function start() { qs = round("quiz"); i = 0; Object.assign(S, { me: 0, click: 0, res: [], run: 0 }); if (!qs.length) return ui.end(); line(); sound.game.start("geo"); ask(); }
  return play(ctx, {
    title: "Quiz Show", stay: true, view: (tall) => ({ at: [local(0, 2.2)[0], y + (tall ? -0.35 : 0.35), local(0, 2.2)[1]], dist: tall ? 5.7 : 5.6, pitch: tall ? 6 : 8, yaw: tall ? 14 : TURN * 180 / Math.PI, lift: 0 }),
    draw(u) { ui = u; ui.box.classList.add("play-on", "quiz-on"); ui.box.insertBefore(card, ui.foot); ui.key = (e) => !over && !!picks?.key(e); start(); const b = bestOf(app, "quiz"); if (b) ui.score(`Your best: ${b}`); },
    frame(dt) {
      ctx.world.engine?.wake(); if (wait > 0) { if ((wait -= dt) <= 0) { wait = 0; const f = then; then = null; f?.(); } return; } if (over) return;
      left -= dt; timer.set(left / (TIME * slow)); if (!foe.done && left <= foe.at) { foe.done = true; foe.t = left; click.actor.play("nod"); ui.title("Click has answered!"); } if (left <= 0) show(null);
    },
    stop() { sound.game.leave(); click.off(); marco.off(); home(); }
  });
}
