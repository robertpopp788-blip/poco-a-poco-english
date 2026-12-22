/* The Quiz Show, on its stage: Marco asks, she and Click stand at the desks with a buzzer each and their points on the front. The answers
   come up only for the one who buzzed, so one thinks first and then hits it. Wrong? Then the other one may. Click is quick, but he waits after
   a point, and he is wrong now and then. The last question counts double. Whatever Click takes away from her doesn't count for her memory.
   The questions, the memory and the carrot are the ones of the old quiz stand (story/geo-games.js). */
import app from "../../../core/app.js";
import { pick } from "../../../core/progress.js";
import { el, Button } from "../../../ui/index.js";
import { play, calm } from "../rooms/room.js";
import { bestOf, clock, guest, options, paid, place, score, sound, spots } from "./kit.js";

const AT = [-8.2, -0.6], TURN = 0.42, TIME = 9, QUICK = 4, SIDE = { me: -0.82, foe: 0.82 }, local = (x, z) => [AT[0] + x * Math.cos(TURN) + z * Math.sin(TURN), AT[1] - x * Math.sin(TURN) + z * Math.cos(TURN)];
export async function quiz(ctx) {
  const [{ game, round }] = await Promise.all([import("../../../story/geo-games.js"), app.content.load("geo")]); if (ctx.world.place !== ctx.place) return;
  const y = ctx.height(...local(0, 2.4)) + 0.26, home = place(ctx, local(SIDE.me, -0.42), local(SIDE.me, 9), 0.6), slow = calm() ? 1.5 : 1, up = (x, h, z = -0.05) => { const [a, b] = local(x, z); return [a, y + h, b]; };
  const click = guest(ctx, "geo_snap", "click", local(SIDE.foe, -0.42), local(SIDE.foe, 9), { lift: 0.6 }), marco = guest(ctx, "marco", "marco", local(0, 0.12), local(0, 9), { lift: 0.26 }), me = () => ctx.world.actor("player");
  const timer = clock(), S = {}, card = el("div.quiz-card"), dome = { me: ctx.node("dyn_buzz1"), foe: ctx.node("dyn_buzz2") }, rest = dome.me?.position.y, pushed = { me: 0, foe: 0 };
  let ui, hang, board, bubble = null, qs = [], i = 0, q, picks = null, mode = "", t = 0, left = 0, foe = null, tried = null, wait = 0, then = null;
  const last = () => i === qs.length - 1, after = (s, f) => { wait = s * slow; then = f; }, points = (quick) => (100 + (quick ? 50 : 0)) * (last() ? 2 : 1);
  const show = () => { for (const k of ["me", "foe"]) { board[k].lastChild.textContent = S[k]; board[k].setAttribute("aria-label", `${k === "me" ? "You" : "Click"}: ${S[k]}`); } };
  /* What somebody on the stage says, over their head */
  function says(who, text) { if (bubble) hang.drop(bubble); bubble = null; if (text) hang.add(bubble = el("p.quiz-says", { class: who, role: "status" }, text), who === "marco" ? up(0, 2.02, 0.12) : up(SIDE[who], 1.98, -0.42)); }
  function on(who) { for (const k of ["me", "foe"]) board[k].classList.toggle("on", k === who); }
  function ask() {
    q = qs[i]; mode = "think"; t = 0; tried = null; on(null); says(null); picks = null;
    const read = 2.5 + q.prompt.split(" ").length * 0.22, kind = S.took ? 5 : i ? 0 : 3; S.took = false; // after a point he lets her go first
    foe = { at: (read + 3 + kind + Math.random() * 4.5) * slow, i: Math.random() < 0.6 ? q.answer : pick(q.choices.map((_, k) => k).filter((k) => k !== q.answer)) };
    ui.title(last() ? "Last question: double points" : `Question ${i + 1} of ${qs.length}`); ui.say(q.prompt); marco.actor.play("point"); ui.buttons();
    card.replaceChildren(...[q.img && el("img.quiz-flag", { src: app.asset(q.img), alt: "A flag" }), el("button.quiz-buzz", { type: "button", onclick: buzz }, el("b", "Buzz!"), el("small", i ? "" : "when you know it"))].filter(Boolean));
  }
  function push(who) { pushed[who] = 1; on(who); (who === "me" ? me() : click.actor)?.play?.("give"); hang.add(Object.assign(el("i.play-wave", { "aria-hidden": "true" }), { onanimationend(e) { hang.drop(e.currentTarget); } }), up(SIDE[who], 1.0)); }
  function buzz() { if (mode !== "think") return; push("me"); mine(t < (QUICK + q.prompt.split(" ").length * 0.22) * slow); }
  /* Her turn: the four answers, and a few seconds */
  function mine(quick) {
    mode = "mine"; left = TIME * slow; foe.quick = quick; on("me"); picks = options(q.choices.map((c) => ({ text: c.t })), answer, { cols: innerHeight > innerWidth ? 2 : 4 }); if (tried !== null) { picks.mark(tried, "wrong"); picks.all[tried].append(el("small.quiz-foe", "Click")); }
    card.replaceChildren(...[q.img && el("img.quiz-flag", { src: app.asset(q.img), alt: "A flag" }), timer.node, picks.node].filter(Boolean)); timer.set(1);
  }
  function answer(k) {
    if (mode !== "mine") return; mode = "wait"; picks.off(); const ok = k === q.answer; game.answer(q, k, (TIME * slow - left) * 1000); S.res.push({ q, ok }); S.run = ok ? S.run + 1 : 0; sound.game.cue(ok, S.run); if (k >= 0) picks.mark(k, ok ? "right" : "wrong");
    if (ok) { const n = points(foe.quick); S.me += n; show(); me()?.play?.("cheer"); says("marco", `${pick(["Right!", "Correct!", "That's the one!"])} ${n} points.`); return after(1.9, next); }
    const right = q.choices[q.answer].t; if (tried !== null) return reveal(`Nobody! It's ${right}.`);
    says("marco", k < 0 ? "Time! Click?" : "Not this time. Click?"); foe.i = k !== q.answer && foe.i === k ? q.answer : foe.i; after(1.5, () => { push("foe"); foeSays(); });
  }
  function foeBuzz() { mode = "wait"; push("foe"); card.replaceChildren(...[q.img && el("img.quiz-flag", { src: app.asset(q.img), alt: "A flag" })].filter(Boolean)); says("foe", pick(["Me! Me!", "I know it!", "Click!"])); after(1.3, foeSays); }
  function foeSays() {
    const ok = foe.i === q.answer, his = q.choices[foe.i].t, first = !S.res.some((r) => r.q === q); says("foe", `${his}!`);
    after(1.5, () => {
      if (ok) { S.foe += points(false); S.took = true; show(); click.actor.play("cheer"); if (first) S.lost.push(q); return reveal(`Yes! ${his}.`); }
      tried = foe.i; click.actor.play("shrug"); if (!first) return reveal(`No. It's ${q.choices[q.answer].t}.`);
      says("marco", `Not ${his}. Your turn!`); mine(false);
    });
  }
  function reveal(text) { mode = "wait"; picks?.off(); picks?.mark(q.answer, "right"); says("marco", text); after(2.8, next); }
  const next = () => (++i < qs.length ? ask() : finish());
  function finish() {
    mode = ""; on(null); picks = null; const r = S.res.length ? game.finish("quiz", S.res) : { right: 0, trouble: [], misses: [] }, s = score(app, "quiz", S.me), won = S.me > S.foe; sound.game.leave(); (won ? me() : click.actor)?.play?.("cheer"); marco.actor.play("clap");
    says("marco", won ? "What a show!" : "What a duel!"); ui.title("Quiz Show"); ui.say(won ? (s.more ? "You win, with your best score ever!" : pick(["You win! Click wants a rematch.", "The star of the show is you."])) : S.me === S.foe ? "A tie! That calls for another round." : "Click wins by a flash. Another round?"); ui.score(`You ${S.me} · Click ${S.foe} · best ${s.best}`);
    const bad = r.trouble.reduce((n, x) => n + x.ids.length, 0), again = [...r.misses, ...S.lost].map((m) => m.choices[m.answer].t);
    card.replaceChildren(el("div.quiz-end", el("b", `You got ${r.right} of ${qs.length}`), el("span", again.length ? "To look at again: " + again.join(", ") : "Every single one!"), paid(+r.reward || 0)));
    ui.buttons(Button("Play again", start), bad && Button(`${bad} to Trouble`, (e) => { game.addTrouble(r.trouble); app.save(); e.currentTarget.remove(); app.toast?.("They're waiting for you there."); }, { kind: "soft" }));
  }
  function start() { qs = round("quiz"); i = 0; Object.assign(S, { me: 0, foe: 0, res: [], lost: [], run: 0, took: false }); if (!qs.length) return ui.end(); ui.score(""); show(); sound.game.start("geo"); ask(); }
  return play(ctx, {
    title: "Quiz Show", stay: true, view: (tall) => ({ at: [local(0, 1)[0], y + (tall ? -0.15 : -0.15), local(0, 1)[1]], dist: tall ? 5.6 : 7.4, pitch: tall ? 5 : 7, yaw: TURN * 180 / Math.PI, lift: 0 }),
    draw(u) {
      ui = u; hang = spots(ctx, ui); ui.box.classList.add("play-on", "quiz-on"); ui.box.insertBefore(card, ui.foot);
      board = Object.fromEntries(["me", "foe"].map((k) => [k, hang.add(el("div.quiz-board", { class: k, role: "img" }, el("span", k === "me" ? "You" : "Click"), el("b.num", "0")), up(SIDE[k], 0.42, 0.24))]));
      ui.key = (e) => { if (mode === "think" && [" ", "Enter"].includes(e.key) && !(e.target instanceof HTMLButtonElement && !e.target.matches(".quiz-buzz"))) return buzz(), true; return mode === "mine" && !!picks?.key(e); }; start();
      const b = bestOf(app, "quiz"); if (b) ui.score(`Your best: ${b}`);
    },
    frame(dt) {
      const e = ctx.world.engine; e?.wake(); hang.put(); if (e?.rig) { const a = e.project(...up(-1, 0.4, 0.24)), b = e.project(...up(1, 0.4, 0.24)); ui.box.style.setProperty("--m", `${(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2).toFixed(1)}px`); }
      for (const k of ["me", "foe"]) if (dome[k]) { pushed[k] = Math.max(0, pushed[k] - dt * 1.6); dome[k].position.y = rest - 0.075 * Math.min(1, pushed[k] * 2); }
      if (wait > 0) { if ((wait -= dt) <= 0) { wait = 0; const f = then; then = null; f?.(); } return; }
      if (mode === "think" && (t += dt) >= foe.at) foeBuzz(); else if (mode === "mine") { left -= dt; timer.set(left / (TIME * slow)); if (left <= 0) answer(-1); }
    },
    stop() { sound.game.leave(); for (const k of ["me", "foe"]) if (dome[k]) dome[k].position.y = rest; click.off(); marco.off(); home(); ctx.dirty(); }
  });
}
