/* A small table, three balls, as few shots as you can. Touch where the white ball should go: further away is harder. Let go to shoot. */
import { CylinderGeometry, Group, Mesh, SphereGeometry, TorusGeometry, Vector3 } from "three";
import app from "../../../core/app.js";
import { Button } from "../../../ui/index.js";
import { STEP, TABLE, left, meets, rack, rolling, shoot, spotCue, step } from "./rules.js";
import { play } from "./room.js";

export const AT = { x: 2.35, y: 0.8, z: 1.35 }; // art3d/inn: POOL
const COLORS = ["#fffaf0", "#e5455f", "#f5b52e", "#6a5bd0"], FAR = 1.15, UP = new Vector3(0, 1, 0);
let best = 0;
export function pool(ctx) {
  const root = new Group(), { R, L, D } = TABLE, y = AT.y + R, paint = (color, kind = "gloss") => ctx.material({ kind, color }), chalk = paint("#fff3cf", "flat"), engine = ctx.world.engine;
  let balls = rack(), shots = 0, angle = 0, force = 0.45, aiming = false, busy = false, rest = 0, ui = null; const drop = new Map();
  const shape = new SphereGeometry(R, 18, 12), mesh = COLORS.map((c) => new Mesh(shape, paint(c)));
  const dots = Array.from({ length: 16 }, () => new Mesh(new SphereGeometry(0.011, 6, 5), chalk)), ghost = new Mesh(new TorusGeometry(R, 0.006, 6, 24), chalk); ghost.rotation.x = Math.PI / 2;
  const stick = new Group(), wood = new Mesh(new CylinderGeometry(0.009, 0.019, 1.25, 10), paint("#e2b685")), tip = new Mesh(new CylinderGeometry(0.0095, 0.0095, 0.03, 8), paint("#6fb7e8")); wood.position.y = -0.64; stick.add(wood, tip);
  root.position.set(AT.x, 0, AT.z); root.add(...mesh, ...dots, ghost, stick); ctx.root.add(root);
  const say = (en, es) => ui.say(app.t(en, es));

  /* The table's x and y are the room's x and z. */
  const draw = () => {
    engine.wake();
    balls.forEach((b, i) => { const k = drop.get(b.id) || 0; mesh[i].visible = !b.in || k > 0; mesh[i].position.set(b.x, b.in ? y - 0.12 * (1 - k) : y, b.y); });
    const on = !busy && left(balls) > 0; stick.visible = ghost.visible = on; if (!on) { dots.forEach((d) => { d.visible = false; }); return; }
    const c = balls[0], m = meets(balls, angle), ux = Math.cos(angle), uz = Math.sin(angle), far = Math.hypot(m.x - c.x, m.y - c.y); ghost.position.set(m.x, y, m.y);
    // dots along the white ball's way, then along the way of the one it meets
    const nx = m.ball ? (m.ball.x - m.x) / (2 * R) : 0, nz = m.ball ? (m.ball.y - m.y) / (2 * R) : 0;
    dots.forEach((d, i) => {
      if (i < 11) { const s = R * 1.6 + i * 0.13; d.visible = s < far - R; d.position.set(c.x + ux * s, y, c.y + uz * s); return; }
      const s = R * 1.5 + (i - 11) * 0.075, x = m.ball ? m.ball.x + nx * s : 9, z = m.ball ? m.ball.y + nz * s : 9; d.visible = Math.abs(x) < L / 2 && Math.abs(z) < D / 2; d.position.set(x, y, z);
    });
    const back = R + 0.03 + force * 0.3; stick.position.set(c.x - ux * back, y + 0.035, c.y - uz * back); stick.quaternion.setFromUnitVectors(UP, new Vector3(ux, -0.1, uz).normalize());
  };
  const point = (e) => { // where a finger points on the cloth
    const { cam } = engine.rig, v = new Vector3((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2, 0.5).unproject(cam).sub(cam.position).normalize(), k = (y - cam.position.y) / v.y;
    return [cam.position.x + v.x * k - AT.x, cam.position.z + v.z * k - AT.z];
  };
  const aim = (e) => { const [x, z] = point(e), c = balls[0], d = Math.hypot(x - c.x, z - c.y); if (d > R) { angle = Math.atan2(z - c.y, x - c.x); force = Math.min(1, Math.max(0, (d - 0.12) / FAR)); } draw(); };
  const go = () => { if (busy || !left(balls)) return; busy = true; rest = 0; shots++; shoot(balls, angle, force); draw(); };
  const again = () => {
    balls = rack(); drop.clear(); shots = 0; angle = 0; force = 0.45; busy = false; ui.score(""); ui.buttons(Button(app.t("Shoot", "Tirar"), go));
    say("Touch where the white ball should go. Further away is harder.", "Toca hacia dónde va la bola blanca. Más lejos, más fuerte."); draw();
  };
  const still = () => {
    busy = false; const lost = spotCue(balls), n = left(balls); if (lost) drop.delete(0);
    if (n) {
      ui.score(`${3 - n} / 3 · ${app.side === "es" ? "tiros" : "shots"}: ${shots}`);
      if (lost) say("The white ball fell in. It's back on the table.", "Se fue la blanca. Ya está de vuelta."); else if (n === 1) say("One more to go.", "Falta una."); else say(`${n} balls to go.`, `Faltan ${n} bolas.`);
      const b = balls.find((q) => q.id && !q.in); angle = Math.atan2(b.y - balls[0].y, b.x - balls[0].x); return draw();
    }
    const top = best > 0 && shots < best; best = best ? Math.min(best, shots) : shots; draw(); ui.score("");
    say(`All three in ${shots} shots.${top ? " Your best so far." : ""}`, `Las tres en ${shots} tiros.${top ? " Tu mejor marca." : ""}`); ui.buttons(Button(app.t("Play again", "Otra vez"), again));
  };
  play(ctx, {
    title: app.t("Pool", "Billar"), view: (tall) => (tall ? { at: [AT.x, AT.y - 0.75, AT.z], dist: 3.7, pitch: 62, yaw: 90 } : { at: [AT.x, AT.y - 0.75, AT.z + 0.1], dist: 4.3, pitch: 56, yaw: 0 }),
    draw(u) {
      ui = u; const { pad } = u, can = () => !busy && left(balls) > 0;
      pad.onpointerdown = (e) => { if (!can()) return; aiming = true; pad.setPointerCapture?.(e.pointerId); aim(e); };
      pad.onpointermove = (e) => { if (can() && (aiming || e.pointerType === "mouse")) aim(e); };
      pad.onpointerup = () => { if (aiming) { aiming = false; go(); } }; pad.onpointercancel = () => { aiming = false; };
      u.key = (e) => {
        if (!can()) return false; const turn = { ArrowLeft: -0.03, ArrowRight: 0.03 }[e.key], more = { ArrowUp: 0.08, ArrowDown: -0.08 }[e.key];
        if (turn) angle += turn; else if (more) force = Math.min(1, Math.max(0, force + more)); else if (e.key === " " && !(e.target instanceof HTMLButtonElement)) { go(); return true; } else return false;
        draw(); return true;
      };
      again();
    },
    frame(dt) {
      for (const [id, k] of drop) if (k > 0) drop.set(id, Math.max(0, k - dt * 6));
      if (!busy) { if ([...drop.values()].some((k) => k > 0)) draw(); return; }
      rest += Math.min(dt, 0.05); while (rest > STEP) { rest -= STEP; const was = balls.map((b) => b.in); step(balls); balls.forEach((b, i) => { if (b.in && !was[i]) drop.set(b.id, 1); }); }
      draw(); if (!rolling(balls)) still();
    },
    stop() { ctx.root.remove(root); shape.dispose(); ctx.dirty(); }
  });
}
