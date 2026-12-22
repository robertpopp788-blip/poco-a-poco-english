/* The clock of the tower. Count the swings of the bell and say what time it is; or read the time and ring it yourself. Big swings are the
   hours, small ones the quarters (from level 2). It is played by eye: the bell makes no sound (the game has no sound effects), so every
   stroke is one swing out and back, with a rest before the next. A little faster every time, never too fast to count; three misses end it. */
import app from "../../../core/app.js";
import { say as aloud, hush } from "../../../core/speech.js";
import { pick } from "../../../core/progress.js";
import { el, Button } from "../../../ui/index.js";
import { play, calm } from "../rooms/room.js";
import { clockText, hour } from "./words.js";
import { bestOf, carrot, options, paid, score, sound, spots } from "./kit.js";

const MISSES = 3, ALL = 20;
export function campanas(ctx) {
  const bell = ctx.node("dyn_bell"), T = (en, es) => app.t(en, es), level = Math.max(1, Math.min(4, app.P?.()?.level || 1)), S = {}; if (!bell) return;
  const base = bell.position.clone(), top = [base.x, base.y - .2, base.z], HANG = .58, queue = []; let ui, marks, pick4 = null, now = null, swing = null, side = 1, wait = 0, then = null, rung = null, quiet = 0, over = false;
  const hours = () => `${S.ok} ${S.ok === 1 ? "hora" : "horas"}`, line = () => ui.score(`${hours()} · ${MISSES - S.miss} ${MISSES - S.miss === 1 ? "vida" : "vidas"}`), after = (s, f) => { wait = s; then = f; };
  /* It turns on its beam, which is above the bell's own middle. */
  function hang(a) { bell.rotation.z = a; bell.position.set(base.x + HANG * Math.sin(a), base.y + HANG * (1 - Math.cos(a)), base.z); }
  function strike(small) {
    side = -side; swing = { t: 0, for: small ? .62 : .84, far: (small ? .26 : .72) * (calm() ? .6 : 1) * side }; app.emit("bell", { place: "es", small });
    const n = marks.add(el("i.play-wave", { class: small ? "small" : "", "aria-hidden": "true" }), top); setTimeout(() => marks.drop(n), 900);
  }
  function toll() { queue.length = 0; const gap = Math.max(.95, 1.25 - S.ok * .025); for (let i = 0; i < now.h; i++) queue.push([gap, false]); for (let i = 0; i < now.q; i++) queue.push([i ? gap * .85 : gap * 1.6, true]); queue[0][0] = S.ok + S.miss ? .9 : 1.8; /* time to look up first */ }
  function ask() {
    now = hour(level, S.ok); rung = null; pick4?.node.remove(); pick4 = null; hush();
    if (now.ring) {
      rung = [0, 0]; quiet = 0; ui.say({ main: now.ask, help: T("Ring it!", "¡Tócala!").main }); aloud(now.ask);
      return ui.buttons(Button(now.q || level > 1 ? T("Hour", "Hora") : T("Ring", "Tocar"), () => pull(0)), level > 1 && Button(T("Quarter", "Cuarto"), () => pull(1), { kind: "soft" }));
    }
    const small = now.q && !S.small, help = small ? T("Big swings are hours, small ones are quarters.", "Las grandes son horas; las chicas, cuartos.") : S.ok + S.miss ? null : T("Count how many times the bell swings.", "Cuenta cuántas veces se mueve la campana."); if (now.q) S.small = true;
    ui.say(help ? { main: now.ask, help: help.main || help } : now.ask); toll(); pick4 = options(now.options.map((text) => ({ text })), answer, { cols: 2 }); ui.box.insertBefore(pick4.node, ui.foot); ui.buttons(Button(T("Again", "Otra vez"), () => { if (now && !wait) toll(); }, { kind: "soft" }));
  }
  function pull(k) { if (!rung || wait || rung[0] > 12 || rung[1] > 3) return; rung[k]++; quiet = rung[0] > 12 || rung[1] > 3 ? .3 : 1.9 * (calm() ? 1.4 : 1); strike(!!k); } /* no hour has more strokes than that */
  function answer(i) { if (!now || wait) return; const ok = now.options[i] === now.right; queue.length = 0; pick4.mark(now.options.indexOf(now.right), "right"); if (!ok) pick4.mark(i, "wrong"); pick4.off(); done(ok, now.right); }
  function done(ok, right) {
    if (ok) { S.ok++; S.run++; } else { S.miss++; S.run = 0; } sound.game.cue(ok, S.run);
    line(); ui.say(ok ? pick(["¡Eso es!", "¡Muy bien!", "¡A tiempo!"]) : now.ring ? { main: `Fueron ${rung[0]}${rung[1] ? ` y ${rung[1]}` : ""}. ${right}`, help: "" } : right); if (!ok || !now.ring) aloud(right); after(ok ? 1.5 : 3, () => (S.miss >= MISSES || S.ok >= ALL ? finish() : ask()));
  }
  function finish() {
    over = true; now = null; sound.game.leave(); pick4?.node.remove(); pick4 = null; const s = score(app, "campanas", S.ok), n = S.ok >= 3 ? carrot(app, "campanas", S.ok / (S.ok + S.miss)) : 0;
    ui.say(S.ok >= ALL ? T("The whole town set its clocks by you.", "Todo el pueblo puso su reloj contigo.") : s.more ? T("Your longest shift in the tower!", "¡Tu turno más largo en la torre!") : S.ok > 7 ? T("A good eye and a steady hand.", "Buen ojo y buena mano.") : T("Count on your fingers, it helps.", "Cuenta con los dedos, ayuda."));
    ui.score(`${hours()} · récord ${s.best}`); ui.buttons(Button(T("Play again", "Otra vez"), start), paid(n));
  }
  function start() { Object.assign(S, { ok: 0, miss: 0, run: 0, small: false }); over = false; sound.game.start("es"); line(); ask(); }
  return play(ctx, {
    title: "Las campanas", view: (tall) => ({ at: [top[0], top[1] - (tall ? 1.8 : 1.5), top[2] + 2.4], dist: tall ? 7.6 : 6.8, pitch: tall ? 3 : 4, yaw: 6, lift: 0 }) /* in front of the tower: what stands before the point looked at steps aside */,
    draw(u) {
      ui = u; ui.box.classList.add("play-on"); marks = spots(ctx, ui);
      ui.key = (e) => { if (rung && !(e.target instanceof HTMLButtonElement) && [" ", "Enter"].includes(e.key)) return pull(0), true; if (rung && level > 1 && e.key.toLowerCase() === "c") return pull(1), true; return !!pick4?.key(e); };
      const b = bestOf(app, "campanas"); start(); if (b) ui.score(`Récord: ${b}`);
    },
    frame(dt) {
      ctx.world.engine?.wake(); marks.put();
      if (swing && (swing.t += dt) >= swing.for) swing = null; bell.rotation.z += ((swing ? swing.far * Math.sin(Math.PI * swing.t / swing.for) : 0) - bell.rotation.z) * Math.min(1, dt * 22); hang(bell.rotation.z);
      if (wait > 0) { if ((wait -= dt) <= 0) { wait = 0; const f = then; then = null; f?.(); } return; } if (over) return;
      if (queue.length && (queue[0][0] -= dt) <= 0) strike(queue.shift()[1]);
      if (rung && rung[0] + rung[1] && (quiet -= dt) <= 0) done(rung[0] === now.h && rung[1] === now.q, clockText(now.h, now.q));
    },
    stop() { hush(); sound.game.leave(); hang(0); ctx.dirty(); }
  });
}
