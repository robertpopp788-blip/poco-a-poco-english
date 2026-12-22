/* The clock of the tower. Count the bells and say what time it is; or read the time and ring it yourself. Big strokes are the hours, small
   ones the quarters (from level 2). It strikes a little faster every time; three misses end it. */
import app from "../../../core/app.js";
import { say as aloud, hush } from "../../../core/speech.js";
import { pick, shuffle } from "../../../core/progress.js";
import { el, Button } from "../../../ui/index.js";
import { play, calm } from "../rooms/room.js";
import { bestOf, carrot, options, paid, score, sound, spots } from "./kit.js";

const HOURS = ["", "una", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce"], MISSES = 3, ALL = 20, at = (h) => ((h + 11) % 12) + 1;
const las = (h) => (h === 1 ? "la una" : "las " + HOURS[h]), is = (h) => (h === 1 ? "Es " : "Son ") + las(h);
/* 7 and 3 quarters is said as a quarter to eight, as in Mexico */
export const clockText = (h, q) => (q === 3 ? `Es cuarto para ${las(at(h + 1))}.` : `${is(h)}${["", " y cuarto", " y media"][q]}.`);
/* One question: { h, q, ring: she rings it, ask, options, right } */
export function hour(level, n, r = Math.random) {
  const most = Math.min(12, 5 + n), h = 1 + Math.floor(r() * most), q = level < 2 || n < 1 ? 0 : level === 2 ? (r() < .5 ? 2 : 0) : Math.floor(r() * 4), ring = n > 1 && r() < .4;
  if (ring) return { h, q, ring, ask: clockText(h, q) };
  const later = level === 4 && n > 2 && r() < .45 ? 1 : 0, H = at(h + later), ask = later ? "¿Qué hora será dentro de una hora?" : "¿Qué hora es?", right = clockText(H, q);
  const near = level < 2 ? [[at(H + 1), 0], [at(H + 11), 0], [at(H + 2), 0]] : [[at(H + 1), q], [at(H + 11), q], [H, q === 2 ? 0 : 2], [H, level > 2 && q !== 1 ? 1 : 0]];
  return { h, q, ring, ask, right, options: shuffle([right, ...[...new Set(near.map((x) => clockText(...x)))].filter((x) => x !== right).slice(0, 3)]) };
}
export function campanas(ctx) {
  const bell = ctx.node("dyn_bell"), T = (en, es) => app.t(en, es), level = Math.max(1, Math.min(4, app.P?.()?.level || 1)), S = {}; if (!bell) return;
  const top = [bell.position.x, bell.position.y - .2, bell.position.z], queue = []; let ui, marks, pick4 = null, now = null, swing = 0, swung = 1, wait = 0, then = null, rung = null, quiet = 0, over = false;
  const hours = () => `${S.ok} ${S.ok === 1 ? "hora" : "horas"}`, line = () => ui.score(`${hours()} · ${MISSES - S.miss} ${MISSES - S.miss === 1 ? "vida" : "vidas"}`), after = (s, f) => { wait = s; then = f; };
  function strike(small) {
    swing = small ? .45 : 1; swung = -swung; app.emit("bell", { place: "es", small }); sound.strike(small);
    const n = marks.add(el("i.play-wave", { class: small ? "small" : "", "aria-hidden": "true" }), top); setTimeout(() => marks.drop(n), 900);
  }
  function toll() { queue.length = 0; const gap = Math.max(.42, .85 - S.ok * .03); for (let i = 0; i < now.h; i++) queue.push([gap, false]); for (let i = 0; i < now.q; i++) queue.push([i ? gap * .7 : gap * 1.8, true]); queue[0][0] = .5; }
  function ask() {
    now = hour(level, S.ok); rung = null; pick4?.node.remove(); pick4 = null; hush();
    if (now.ring) {
      rung = [0, 0]; quiet = 0; ui.say({ main: now.ask, help: T("Ring it!", "¡Tócala!").main }); aloud(now.ask);
      return ui.buttons(Button(now.q || level > 1 ? T("Hour", "Hora") : T("Ring", "Tocar"), () => pull(0)), level > 1 && Button(T("Quarter", "Cuarto"), () => pull(1), { kind: "soft" }));
    }
    ui.say(now.ask); toll(); pick4 = options(now.options.map((text) => ({ text })), answer, { cols: 2 }); ui.box.insertBefore(pick4.node, ui.foot); ui.buttons(Button(T("Again", "Otra vez"), () => { if (now && !wait) toll(); }, { kind: "soft" }));
  }
  function pull(k) { if (!rung || wait) return; rung[k]++; quiet = 1.9 * (calm() ? 1.4 : 1); strike(!!k); }
  function answer(i) { if (!now || wait) return; const ok = now.options[i] === now.right; queue.length = 0; pick4.mark(now.options.indexOf(now.right), "right"); if (!ok) pick4.mark(i, "wrong"); pick4.off(); done(ok, now.right); }
  function done(ok, right) {
    if (ok) { S.ok++; } else { S.miss++; }
    line(); ui.say(ok ? pick(["¡Eso es!", "¡Muy bien!", "¡A tiempo!"]) : now.ring ? { main: `Fueron ${rung[0]}${rung[1] ? ` y ${rung[1]}` : ""}. ${right}`, help: "" } : right); if (!ok || !now.ring) aloud(right); after(ok ? 1.5 : 3, () => (S.miss >= MISSES || S.ok >= ALL ? finish() : ask()));
  }
  function finish() {
    over = true; now = null; pick4?.node.remove(); pick4 = null; const s = score(app, "campanas", S.ok), n = S.ok >= 3 ? carrot(app, "campanas", S.ok / (S.ok + S.miss)) : 0;
    ui.say(S.ok >= ALL ? T("The whole town set its clocks by you.", "Todo el pueblo puso su reloj contigo.") : s.more ? T("Your longest shift in the tower!", "¡Tu turno más largo en la torre!") : S.ok > 7 ? T("A good ear and a steady hand.", "Buen oído y buena mano.") : T("Count on your fingers, it helps.", "Cuenta con los dedos, ayuda."));
    ui.score(`${hours()} · récord ${s.best}`); ui.buttons(Button(T("Play again", "Otra vez"), start), paid(n));
  }
  function start() { Object.assign(S, { ok: 0, miss: 0 }); over = false; line(); ask(); }
  return play(ctx, {
    title: "Las campanas", view: (tall) => ({ at: [top[0], top[1] - (tall ? 1.8 : 1.5), top[2] + 2.4], dist: tall ? 9 : 8, pitch: tall ? 3 : 4, yaw: 6, lift: 0 }) /* in front of the tower: what stands before the point looked at steps aside */,
    draw(u) {
      ui = u; ui.box.classList.add("play-on"); marks = spots(ctx, ui);
      ui.key = (e) => { if (rung && !(e.target instanceof HTMLButtonElement) && [" ", "Enter"].includes(e.key)) return pull(0), true; if (rung && level > 1 && e.key.toLowerCase() === "c") return pull(1), true; return !!pick4?.key(e); };
      const b = bestOf(app, "campanas"); start(); if (b) ui.score(`Récord: ${b}`);
    },
    frame(dt) {
      ctx.world.engine?.wake(); marks.put();
      swing = Math.max(0, swing - dt * 1.5); bell.rotation.x = calm() ? 0 : .7 * swung * Math.sin((1 - swing) * 9) * swing;
      if (wait > 0) { if ((wait -= dt) <= 0) { wait = 0; const f = then; then = null; f?.(); } return; } if (over) return;
      if (queue.length && (queue[0][0] -= dt) <= 0) strike(queue.shift()[1]);
      if (rung && rung[0] + rung[1] && (quiet -= dt) <= 0) done(rung[0] === now.h && rung[1] === now.q, clockText(now.h, now.q));
    },
    stop() { hush(); bell.rotation.set(0, 0, 0); ctx.dirty(); }
  });
}
