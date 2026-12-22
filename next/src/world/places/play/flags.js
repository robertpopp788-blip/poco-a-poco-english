/* Flags on the pole: Knot names a country, she picks its flag out of four, and it goes up. A wrong one is told whose it is. Ten flags a
   round, and the ones she misses come back at the end of it. */
import app from "../../../core/app.js";
import { pick, shuffle } from "../../../core/progress.js";
import { Button } from "../../../ui/index.js";
import { play, calm } from "../rooms/room.js";
import { bestOf, clock, guest, options, paid, score, sound } from "./kit.js";

const N = 10, TIME = 14;
/* hoist(pic, rise) puts a flag on the pole; back() puts today's there again. */
export async function flags(ctx, { hoist, back }) {
  const [{ game }] = await Promise.all([import("../../../story/geo-games.js"), app.content.load("geo")]); if (ctx.world.place !== ctx.place) return;
  const pole = ctx.box("bld_flagpole"), x = (pole.min.x + pole.max.x) / 2, z = (pole.min.z + pole.max.z) / 2, knot = guest(ctx, "geo_master", "knot", [x + 1.15, z + 0.75], [x, z + 6]), timer = clock(), S = {}, slow = calm() ? 1.6 : 1;
  let ui, list, q, picks, left = 0, wait = 0, then = null, over = true;
  const all = () => app.content.get("geo").FLAGS, line = () => ui.score(`${S.ok} up · ${Math.min(S.n + 1, S.of)} of ${S.of}`);
  const deal = () => { const l = shuffle(all()).filter((f) => f.code !== app.S?.life?.geoLearn?.flag?.code).map((f) => ({ f, w: game.weight("f:" + f.code) * (0.4 + Math.random()) })); return l.sort((a, b) => b.w - a.w).slice(0, N).map((o) => o.f); };
  function ask() {
    const f = list[S.n]; q = game.flagQ(f, Math.random, 4, "pick"); left = TIME * slow; over = false; picks?.node.remove(); picks = options(q.choices.map((c) => ({ pic: app.asset(c.img), alt: "A flag" })), answer, { cols: innerHeight > innerWidth ? 2 : 4 });
    ui.box.insertBefore(picks.node, ui.foot); ui.say(`Raise the flag of ${f.name}.`); line(); ui.buttons();
  }
  function answer(k) {
    if (over) return; over = true; const again = S.missed.has(q.code), ok = k === q.answer; if (!again) game.answer(q, Math.max(-1, k), (TIME * slow - left) * 1000);
    picks.off(); picks.mark(q.answer, "right"); if (!ok && k >= 0) picks.mark(k, "wrong"); S.run = ok ? S.run + 1 : 0; sound.game.cue(ok, S.run);
    if (ok) { S.ok++; hoist(q.choices[k].img, true); knot.actor.play("pull"); ui.say(pick(["Up she goes!", "That's the one.", "Fair wind to them!"])); } else { ui.say(k < 0 ? `Too slow, sailor! This one is ${q.say}.` : `That's ${q.choices[k].t}. The green one is ${q.say}.`); if (!again) { S.missed.add(q.code); if (list.length < N + 3) list.push(list[S.n]); S.of = list.length; } }
    if (!again) S.res.push({ q, ok }); S.n++; line(); wait = (ok ? 1.7 : 3.2) * (calm() ? 1.3 : 1); then = () => (S.n < list.length ? ask() : finish());
  }
  function finish() {
    picks.node.remove(); const r = game.finish("poleflags", S.res), s = score(app, "poleflags", r.right); sound.game.finish((r.right / N) * 100); timer.set(0);
    ui.say(r.right === N ? "Ten out of ten. I'd sail with you." : s.more ? "Your best run on this pole!" : r.right > 6 ? "Not bad at all. Not that I'd say so twice." : "Flags are like people: you know them after the third time."); ui.score(`${r.right} of ${N} at the first try · best ${s.best}`); ui.buttons(Button("Play again", start), paid(+r.reward || 0));
  }
  function start() { list = deal(); Object.assign(S, { n: 0, ok: 0, of: list.length, run: 0, res: [], missed: new Set() }); sound.game.start("geo"); ask(); }
  return play(ctx, {
    title: "Flags on the pole", view: (tall) => ({ at: [x + (tall ? 0.4 : 0.8), pole.max.y - (tall ? 2.9 : 1.9), z + 1], dist: tall ? 9 : 7.5, pitch: 6, yaw: 0, lift: 0 }),
    draw(u) { ui = u; ui.box.classList.add("play-on"); ui.box.querySelector("header").append(timer.node); ui.key = (e) => !over && !!picks?.key(e); start(); const b = bestOf(app, "poleflags"); if (b) ui.score(`Your best: ${b} of ${N}`); },
    frame(dt) { ctx.world.engine?.wake(); if (wait > 0) { if ((wait -= dt) <= 0) { wait = 0; const f = then; then = null; f?.(); } return; } if (over) return; left -= dt; timer.set(left / (TIME * slow)); if (left <= 0) answer(-1); },
    stop() { sound.game.leave(); knot.off(); back(); }
  });
}
