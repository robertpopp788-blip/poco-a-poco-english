/* The piñata. First the star: hit it as it swings past, seven times, and it swings wider and faster each time. The sooner it bursts, the longer
   it rains sweets. Then catch the ones they call: "¡Los amarillos!", "¡Las paletas verdes!", "¡Todo menos los rojos!". */
import { Color, Euler, InstancedMesh, Matrix4, Quaternion, SphereGeometry, Vector3 } from "three";
import app from "../../../core/app.js";
import { say as aloud, hush } from "../../../core/speech.js";
import { pick } from "../../../core/progress.js";
import { el, Button } from "../../../ui/index.js";
import { play, calm } from "../rooms/room.js";
import { smooth } from "../trip.js";
import { bestOf, carrot, clock, guest, paid, place, score, sound, spots } from "./kit.js";

const HITS = 7, TIME = 26, REACH = .17, COUNT = ["uno", "dos", "tres", "cuatro", "cinco", "seis", "siete"], HEX = { rojo: "#e23c48", amarillo: "#ffc93c", verde: "#45b36b", azul: "#3f8fe0", morado: "#8a5ad0" }, COLORS = Object.keys(HEX);
const KINDS = { paleta: ["las paletas", "f", "lollipops"], caramelo: ["los caramelos", "m", "wrapped sweets"], estrella: ["las estrellas", "f", "stars"] }, TYPES = Object.keys(KINDS), EN = { rojo: "red", amarillo: "yellow", verde: "green", azul: "blue", morado: "purple" };
const many = (c, g = "m") => ({ rojo: g === "f" ? "rojas" : "rojos", amarillo: g === "f" ? "amarillas" : "amarillos", verde: "verdes", azul: "azules", morado: g === "f" ? "moradas" : "morados" })[c];
const DRAW = {
  paleta: (c) => `<path d="M30 34v24" stroke="#fffaf0" stroke-width="5" stroke-linecap="round"/><circle cx="30" cy="22" r="18" fill="${c}"/><path d="M30 22a5 5 0 1 1 5 5 11 11 0 1 1 6-12" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".85"/>`,
  caramelo: (c) => `<path d="M16 30L3 20v20ZM44 30l13-10v20Z" fill="${c}"/><path d="M16 30L3 20v20ZM44 30l13-10v20Z" fill="#fff" opacity=".35"/><circle cx="30" cy="30" r="16" fill="${c}"/><path d="M21 20q9 10 2 22M33 15q9 12 3 29" fill="none" stroke="#fff" stroke-width="3.5" opacity=".8"/>`,
  estrella: (c) => `<path d="M30 5l7.5 16 17.5 2-13 12 3.5 17.500L30 44l-15.5 8.500L18 35 5 23l17.5-2Z" fill="${c}" stroke="${c}" stroke-width="5" stroke-linejoin="round"/><path d="M22 27l6-10" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>`
};
/* What they shout: { say, en, is(kind, colour) } */
export function wish(level, r = Math.random) {
  const c = COLORS[Math.floor(r() * 5)], k = TYPES[Math.floor(r() * 3)], [name, g, en] = KINDS[k], d = COLORS[(COLORS.indexOf(c) + 1 + Math.floor(r() * 4)) % 5], how = level === 1 ? 0 : Math.max(level - 2, 0) + Math.floor(r() * 2);
  return [
    { say: `¡Los ${many(c)}!`, en: `the ${EN[c]} ones`, is: (t, x) => x === c },
    { say: `¡${name[0].toUpperCase()}${name.slice(1)}!`, en: `the ${en}`, is: (t) => t === k },
    { say: `¡Los ${many(c)} y los ${many(d)}!`, en: `the ${EN[c]} and the ${EN[d]} ones`, is: (t, x) => x === c || x === d },
    { say: `¡Todos menos ${name}!`, en: `everything but the ${en}`, is: (t) => t !== k },
    { say: `Ni los ${many(c)} ni los ${many(d)}: ¡los demás!`, en: `neither the ${EN[c]} nor the ${EN[d]} ones: the rest`, is: (t, x) => x !== c && x !== d }
  ][Math.min(4, how)];
}
export function pinata(ctx) {
  const star = ctx.node("dyn_pinata"); if (!star) return; const T = (en, es) => app.t(en, es), level = Math.max(1, Math.min(4, app.P?.()?.level || 1)), slow = calm() ? .62 : 1, pivot = star.position.clone(), under = [pivot.x, pivot.y - 1.3, pivot.z];
  const home = place(ctx, [pivot.x - .1, pivot.z + 1.05], [pivot.x, pivot.z]), kids = [guest(ctx, "es_player", "sol", [pivot.x - 1.9, pivot.z + .7], [pivot.x, pivot.z]), guest(ctx, "es_striker", "pili", [pivot.x + 1.9, pivot.z + .5], [pivot.x, pivot.z])];
  const timer = clock(), S = {}, bits = rain(ctx); let ui, over3d, ring, mode = "", t = 0, left = 0, rest = 0, jolt = 0, sweets = [], drop = 0, want = null, change = 0, keys = 0;
  const angle = () => Math.min(1.02, .52 + S.hits * .075) * Math.sin(t * (2.1 + S.hits * .24) * slow), me = () => ctx.world.actor("player");
  const btn = () => ui.buttons(Button("¡Dale!", hit));
  function hit() {
    if (mode !== "star" || rest > 0) return; me()?.play?.("hit"); rest = .42; S.tries++;
    if (Math.abs(angle()) > REACH * (calm() ? 1.7 : 1.25)) { sound.game.cue(false, 0); S.run = 0; return ui.say(pick([T("Just missed!", "¡Uy, casi!"), T("Wait for it…", "Espérala…")])); }
    jolt = 1; S.run++; const n = COUNT[S.hits++]; sound.game.cue(true, S.run); ui.say(`¡${n[0].toUpperCase()}${n.slice(1)}!`); aloud(n); line(); if (S.hits >= HITS) burst();
  }
  const line = () => ui.score(mode === "star" ? `${S.hits} de ${HITS}` : `${S.got} ${S.got === 1 ? "dulce" : "dulces"}`);
  function burst() {
    const extra = Math.max(0, left) / 2; mode = "wait"; rest = 1.5; ring.hidden = true; star.visible = false; bits.go([star.position.x + Math.sin(star.rotation.z) * 1.3, star.position.y - 1.25, star.position.z]); kids.forEach((k) => k.actor.play("cheer"));
    ui.say(T("It's raining sweets!", "¡Lluvia de dulces!")); ui.buttons(); S.time = left = 12 + extra;
  }
  const call = () => { let w; do w = wish(level); while (w.say === want?.say); want = w; change = 5.5; ui.say(w.say); aloud(w.say); };
  function sweet() {
    // every other one is what they asked for
    let kind, c, n = 0; const good = Math.random() < .5; do { kind = pick(TYPES); c = pick(COLORS); } while (want.is(kind, c) !== good && n++ < 40);
    const key = (keys++ % 9) + 1, w = ui.pad.clientWidth, half = Math.min(w / 2 - 44, 330), s = { kind, c, key, x: w / 2 + (Math.random() * 2 - 1) * half, y: -40, v: (105 + Math.random() * 70 + S.got * 1.5) * slow, r: Math.random() * 50 - 25, gone: false };
    s.node = el("button.play-sweet", { type: "button", "aria-label": kind + " " + c, onpointerdown: (e) => { e.preventDefault(); take(s); } }, el("span", { html: `<svg viewBox="0 0 60 60">${DRAW[kind](HEX[c])}</svg>` }), el("kbd", String(key))); sweets.push(s); ui.pad.append(s.node);
  }
  function take(s) {
    if (s.gone || mode !== "rain") return; const ok = want.is(s.kind, s.c); s.gone = true; s.node.dataset.is = ok ? "right" : "wrong"; setTimeout(() => s.node.remove(), 260); sweets = sweets.filter((x) => x !== s);
    if (ok) { S.got++; S.run++; sound.game.cue(true, Math.min(10, S.run)); } else { S.run = 0; S.bad++; S.got = Math.max(0, S.got - 1); sound.game.cue(false, 0); } line();
  }
  function finish() {
    mode = "over"; sweets.forEach((s) => s.node.remove()); sweets = []; hush(); timer.set(0); const s = score(app, "pinata", S.got), n = S.got >= 3 ? carrot(app, "pinata", S.got / (S.got + S.bad)) : 0; sound.game.finish(S.got >= 12 ? 95 : 60);
    ui.say(s.more ? T("Your fullest bag yet!", "¡Tu bolsa más llena!") : S.got >= 12 ? T("Enough for the whole plaza!", "¡Alcanza para toda la plaza!") : T("Sweet! The faster you break it, the longer it rains.", "¡Qué rico! Si la rompes antes, llueve más tiempo."));
    ui.score(`${S.got} ${S.got === 1 ? "dulce" : "dulces"} · récord ${s.best}`); star.visible = true; jolt = .5; S.hits = 0; ui.buttons(Button(T("Play again", "Otra vez"), start), paid(n));
  }
  function start() { Object.assign(S, { hits: 0, tries: 0, got: 0, bad: 0, run: 0, time: TIME }); mode = "star"; t = 0; left = TIME; rest = 0; star.visible = true; bits.stop(); ring.hidden = false; sound.game.start("es"); ui.say(T("Hit it as it swings past you!", "¡Pégale cuando pase frente a ti!")); line(); btn(); }
  return play(ctx, {
    title: "La piñata", stay: true, view: (tall) => ({ at: [pivot.x, tall ? 1.35 : 1.75, pivot.z + .4], dist: tall ? 9.4 : 7.6, pitch: tall ? 13 : 10, yaw: 0, lift: 0 }),
    draw(u) {
      ui = u; ui.box.classList.add("play-on"); ui.box.querySelector("header").append(timer.node); over3d = spots(ctx, ui); ring = over3d.add(el("i.play-reach", { "aria-hidden": "true" }), under); ui.pad.onpointerdown = (e) => { if (e.target === ui.pad || e.target === ring) hit(); };
      ui.key = (e) => { if ([" ", "Enter"].includes(e.key) && !(e.target instanceof HTMLButtonElement)) return hit(), true; const s = mode === "rain" && sweets.find((x) => String(x.key) === e.key); if (s) take(s); return !!s; };
      const b = bestOf(app, "pinata"); start(); if (b) ui.score(`Récord: ${b}`);
    },
    frame(dt) {
      ctx.world.engine?.wake(); rest = Math.max(0, rest - dt); bits.step(dt);
      if (mode === "star") {
        t += dt; left -= dt; timer.set(left / TIME); const a = angle(); star.rotation.z = a; star.rotation.x = (jolt = Math.max(0, jolt - dt * 2)) * .35 * Math.sin(jolt * 22); over3d.put(); ring.classList.toggle("now", Math.abs(a) < REACH);
        if (left <= 0) { ui.say(T("Sol gives it the last knock!", "¡Sol le da el último golpe!")); kids[0].actor.play("hit"); left = 0; burst(); }
      } else if (mode === "wait") { if (!rest) { mode = "rain"; S.run = 0; line(); call(); } } else if (mode === "rain") {
        left -= dt; timer.set(left / S.time); if ((change -= dt) <= 0 && left > 3) call(); if ((drop -= dt) <= 0 && left > 1.2) { sweet(); drop = calm() ? .75 : .42; }
        const h = ui.pad.clientHeight + 50; for (const s of sweets) { s.y += s.v * dt; s.node.style.transform = `translate(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px) translate(-50%, -50%) rotate(${s.r}deg)`; if (s.y > h) { s.gone = true; s.node.remove(); } } sweets = sweets.filter((s) => !s.gone);
        if (left <= 0) finish();
      } else if (mode === "over") { jolt = Math.max(0, jolt - dt * .5); star.rotation.set(0, 0, .5 * jolt * Math.sin(jolt * 14)); }
    },
    stop() { hush(); sound.game.leave(); bits.stop(); star.visible = true; star.rotation.set(0, 0, 0); kids.forEach((k) => k.off()); home(); ctx.dirty(); }
  });
}
/* The sweets that fly out of the star itself. */
function rain(ctx) {
  const N = 46, m = new Matrix4(), q = new Quaternion(), e = new Euler(), p = new Vector3(), s = new Vector3(), seeds = Array.from({ length: N }, () => [Math.random(), Math.random(), Math.random(), Math.random()]); let mesh = null, u = -1, from = [0, 0, 0];
  return {
    go(at) { if (calm()) return; from = at; u = 0; if (!mesh) { mesh = new InstancedMesh(new SphereGeometry(.055, 6, 5), ctx.material({ kind: "gloss" }), N); const c = new Color(); for (let i = 0; i < N; i++) mesh.setColorAt(i, c.set(Object.values(HEX)[i % 5])); ctx.paint(mesh); mesh.frustumCulled = false; ctx.root.add(mesh); } mesh.visible = true; },
    stop() { u = -1; if (mesh) mesh.visible = false; },
    step(dt) {
      if (u < 0) return; u += dt; const floor = ctx.height(from[0], from[2]) + .05, out = Math.min(u, .9); if (u > 7) return this.stop();
      for (let i = 0; i < N; i++) { const [a, b, c, d] = seeds[i], v = (.7 + b * 1.6) * out; p.set(from[0] + Math.sin(a * 6.283) * v, Math.max(floor, from[1] + (1.4 + 2 * c) * u - 5 * u * u), from[2] + Math.cos(a * 6.283) * v); mesh.setMatrixAt(i, m.compose(p, q.setFromEuler(e.set(u < 1 ? u * 6 * d : 0, a * 6, 0)), s.setScalar((1 + d * .5) * smooth(7 - u)))); }
      mesh.instanceMatrix.needsUpdate = true;
    }
  };
}
