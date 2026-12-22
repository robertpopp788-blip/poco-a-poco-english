/* Penalty kicks. Pili sees where Lalo leaves the goal open and shouts it: "¡Arriba a la izquierda!" Tap that corner before the time is up and
   it goes in; anywhere else Lalo is already there. Every goal makes it a little faster and the words a little harder; three misses end it. */
import { Vector3 } from "three";
import app from "../../../core/app.js";
import { say as aloud, hush } from "../../../core/speech.js";
import { pick } from "../../../core/progress.js";
import { el, Button } from "../../../ui/index.js";
import { play, calm } from "../rooms/room.js";
import { smooth, tall } from "../trip.js";
import { bestOf, carrot, clock, guest, paid, place, score, sound, spots } from "./kit.js";

const TURN = 1.35, SIDE = new Vector3(Math.cos(TURN), 0, -Math.sin(TURN)), OUT = new Vector3(Math.sin(TURN), 0, Math.cos(TURN)), REST = [-17.5, 4.86], GOAL = [-20.4, 4.4], MISSES = 3, ALL = 25;
const V = ["arriba", "abajo"], H = ["a la izquierda", "al centro", "a la derecha"], EN = [["top", "bottom"], ["left", "middle", "right"]], up = (s) => s[0].toUpperCase() + s.slice(1);
/* What Pili shouts for one of the six places. Each list is for one level and up. */
const CALLS = [
  [(v, h) => `¡${up(V[v])} ${H[h]}!`],
  [(v, h) => `¡${up(H[h])}, por ${V[v]}!`, (v, h) => `¡Tira ${H[h]}, ${V[v]}!`],
  [(v, h) => `Por ${V[v]}, pero no ${H[(h + 1) % 3]} ni ${H[(h + 2) % 3]}.`, (v, h) => (h === 1 ? `¡Al centro! Lalo cuida los postes. Por ${V[v]}.` : `¡Pegada al poste ${h ? "derecho" : "izquierdo"}, por ${V[v]}!`), (v, h) => (v ? `¡Al ras del pasto, ${H[h]}!` : `¡Junto al travesaño, ${H[h]}!`)],
  [(v, h) => `Si yo fuera tú, no tiraría por ${V[1 - v]}. ¡${up(H[h])}!`, (v, h) => `Lalo ya se movió ${H[(h + 1) % 3]}, y ${H[(h + 2) % 3]} tampoco se puede. Por ${V[v]}.`, (v, h) => `Todos esperan que tires por ${V[1 - v]}. Sorpréndelos ${H[h]}.`]
];
export function call(level, r = Math.random) { const v = r() < .5 ? 0 : 1, h = Math.floor(r() * 3), l = CALLS.slice(0, level); return { v, h, say: pick(l[Math.max(0, l.length - 1 - (r() < .3 ? 1 : 0))])(v, h), en: `${EN[0][v]} ${EN[1][h]}` }; }

export function futbol(ctx, ball) {
  const level = Math.max(1, Math.min(4, app.P?.()?.level || 1)), slow = calm() ? 1.6 : 1, T = (en, es) => app.t(en, es), y0 = ctx.height(...GOAL), rest = ball.position.clone(), to = new Vector3();
  const zone = (v, h, out = 0) => new Vector3(GOAL[0], y0 + (v ? .28 : 1.02), GOAL[1]).addScaledVector(SIDE, (h - 1) * .84).addScaledVector(OUT, out);
  const aside = tall() ? 1.12 : 1.5, stand = [REST[0] + OUT.x * .5 - SIDE.x * aside, REST[1] + OUT.z * .5 - SIDE.z * aside], lalo = guest(ctx, "es_keeper", "lalo", [GOAL[0] + OUT.x * .3, GOAL[1] + OUT.z * .3], [REST[0], REST[1]]), pili = guest(ctx, "es_striker", "pili", [REST[0] + SIDE.x * 1.7 - OUT.x * .4, REST[1] + SIDE.z * 1.7 - OUT.z * .4], [GOAL[0], GOAL[1]]);
  const home = place(ctx, stand, GOAL), timer = clock(), S = {}; let ui, tags, rings = [], now = null, left = 0, fly = null, next = 0, dive = null, over = false;
  const limit = () => Math.max(1.5, 5 - S.goals * .22) * slow + now.say.length * .035;
  const line = () => ui.score(`${S.goals} ${S.goals === 1 ? "gol" : "goles"} · ${MISSES - S.miss} ${MISSES - S.miss === 1 ? "vida" : "vidas"}`);
  function ask() {
    now = call(Math.min(level, 1 + Math.floor(S.goals / 4))); left = limit(); ball.position.copy(rest); ball.rotation.set(0, 0, 0); lean(0, 0, 0); dive = null;
    ui.say(now.say); aloud(now.say); pili.actor.play("point"); rings.forEach((b) => { b.removeAttribute("data-is"); b.disabled = false; });
  }
  function kick(v, h) {
    if (!now || fly || over) return; const good = v === now.v && h === now.h; to.copy(zone(v, h)); fly = { t: 0, good, v, h }; rings.forEach((b) => { b.disabled = true; });
    ctx.world.actor("player")?.play?.("kick"); hush(); const aside = pick([0, 1, 2].filter((x) => x !== h)); dive = good ? [now.v ? 0 : 1, aside] : [v, h];
  }
  function lean(side, high, turn) { const o = lalo.actor.model?.object; if (!o) return; o.position.set(side * SIDE.z * -1, high, 0); o.rotation.z = turn; }
  function result(ok, late) {
    const c = now; now = null; S.n++; rings[c.v * 3 + c.h].dataset.is = "right"; if (fly && !ok) rings[fly.v * 3 + fly.h].dataset.is = "wrong";
    if (ok) { S.goals++; S.run++; sound.game.cue(true, S.run); ui.say({ main: pick(["¡Gol!", "¡Golazo!", "¡Qué tiro!", "¡Adentro!"]), help: c.en }); ctx.world.actor("player")?.play?.("cheer"); }
    else { S.miss++; S.run = 0; sound.game.cue(false, 0); ui.say({ main: late ? `¡Tarde! Era ${V[c.v]} ${H[c.h]}.` : `¡La paró Lalo! Era ${V[c.v]} ${H[c.h]}.`, help: c.en }); lalo.actor.play("clap"); }
    line(); next = (ok ? 1.5 : 2.6) * (calm() ? 1.3 : 1);
  }
  function finish() {
    over = true; const s = score(app, "futbol", S.goals), n = S.n >= 3 ? carrot(app, "futbol", S.goals / S.n) : 0; sound.game.finish(S.goals >= 10 ? 95 : 60); rings.forEach((b) => { b.disabled = true; }); timer.set(0);
    ui.say(S.goals >= ALL ? T("Twenty-five! Lalo wants your autograph.", "¡Veinticinco! Lalo quiere tu autógrafo.") : s.more ? T("A new record on this field!", "¡Nuevo récord de la cancha!") : S.goals > 9 ? T("What a game! Lalo needs to sit down.", "¡Qué partido! Lalo necesita sentarse.") : T("Listen to Pili: she sees where the goal is open.", "Escucha a Pili: ella ve dónde está libre."));
    ui.score(`${S.goals} ${S.goals === 1 ? "gol" : "goles"} · récord ${s.best}`); ui.buttons(Button(T("Play again", "Otra vez"), start), paid(n));
  }
  function start() { Object.assign(S, { goals: 0, miss: 0, n: 0, run: 0 }); over = false; fly = null; next = 0; sound.game.start("es"); ui.buttons(); line(); ask(); }
  return play(ctx, {
    title: "Tiros penales", stay: true, view: (tall) => ({ at: [-19.3, tall ? -.15 : .55, 4.62], dist: tall ? 7.3 : 6.8, pitch: tall ? 21 : 18, yaw: TURN * 180 / Math.PI, lift: 0 }),
    draw(u) {
      ui = u; ui.box.classList.add("play-on"); tags = spots(ctx, ui); ui.box.querySelector("header").append(timer.node);
      for (const v of [0, 1]) for (const h of [0, 1, 2]) rings.push(tags.add(el("button.play-ring", { type: "button", "aria-label": `${V[v]} ${H[h]}`, onclick: () => kick(v, h) }), zone(v, h).toArray()));
      ui.key = (e) => { const i = "123456".indexOf(e.key); if (i >= 0 && e.key) return kick(Math.floor(i / 3), i % 3), true; return false; };
      const b = bestOf(app, "futbol"); start(); if (b) ui.score(`Récord: ${b}`);
    },
    frame(dt) {
      ctx.world.engine?.wake(); tags.put();
      if (dive) { const k = smooth((fly ? fly.t : 1) / .42), [v, h] = dive; lean((h - 1) * .72 * k, v ? 0 : .34 * k, -(h - 1) * (v ? 1.15 : .75) * k * (calm() ? .3 : 1)); } else if (now && !calm()) lean(Math.sin(performance.now() / 260) * .1, 0, 0);
      if (fly) {
        const f = fly; f.t += dt; const k = Math.min(1, Math.max(0, f.t - .34) / .38), p = ball.position; p.lerpVectors(rest, to, k); p.y += Math.sin(k * Math.PI) * .3; ball.rotation.z += dt * 12 * (k > 0 && k < 1);
        if (k >= 1 && !f.told) { f.told = true; result(f.good); }
        if (k >= 1) { const a = smooth((f.t - .72) / .45); if (f.good) { p.addScaledVector(OUT, -.42 * a); p.y += (y0 + .12 - p.y) * a; } else { p.addScaledVector(OUT, 1.25 * a); p.y += (y0 + .12 - p.y) * a; } }
      } else if (now && !over) { left -= dt; timer.set(left / limit()); if (left <= 0) { dive = [now.v, now.h]; result(false, true); } }
      if (next > 0 && (next -= dt) <= 0) { fly = null; S.miss >= MISSES || S.goals >= ALL ? finish() : ask(); }
    },
    stop() { hush(); sound.game.leave(); lean(0, 0, 0); lalo.off(); pili.off(); home(); ball.position.copy(rest); ball.rotation.set(0, 0, 0); ctx.dirty(); }
  });
}
