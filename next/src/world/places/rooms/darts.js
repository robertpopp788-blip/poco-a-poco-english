/* Three darts. The ring sways over the board like a hand does; tap (or the button, or Space) and the dart goes where the ring is. */
import { Group, Mesh, SphereGeometry, TorusGeometry } from "three";
import app from "../../../core/app.js";
import { Button } from "../../../ui/index.js";
import { DARTS, points, sway } from "./rules.js";
import { calm, play } from "./room.js";

export const BOARD = { x: 3.35, y: 1.72, z: -3.65, r: 0.5 }; // art3d/inn: DART
let best = 0;
export function darts(ctx) {
  const node = ctx.node("dyn_dart"), root = new Group(), aim = new Group(), slow = calm(), ink = ctx.material({ kind: "flat", color: "#2b2350" });
  let t = Math.random() * 9, total = 0, n = 0, fly = null, ui = null, wait = 0;
  aim.add(new Mesh(new TorusGeometry(0.062, 0.011, 8, 30), ink), new Mesh(new SphereGeometry(0.014, 8, 6), ink)); root.add(aim); ctx.root.add(root);
  const say = (en, es) => ui.say(app.t(en, es)), count = () => ui.score(n ? `${n} / ${DARTS} · ${total} / 30` : "");
  const again = () => {
    for (const o of [...root.children]) if (o !== aim) root.remove(o);
    total = n = wait = 0; fly = null; aim.visible = true; count(); say("Tap when the ring is over the middle.", "Toca cuando el aro esté en el centro."); ui.buttons(Button(app.t("Throw", "Lanzar"), shot)); ctx.dirty();
  };
  const shot = () => {
    if (fly || wait > 0 || n >= DARTS || !node) return;
    const [x, y] = sway(t, slow), d = node.clone(); d.visible = true; root.add(d); aim.visible = false; fly = { d, x: x * BOARD.r, y: y * BOARD.r, k: 0, p: points(x, y) };
  };
  const land = () => {
    const p = fly.p; fly = null; total += p; n++; count(); ctx.dirty();
    if (n < DARTS) { wait = 0.35; if (p === 10) say("Right in the middle!", "¡Justo en el centro!"); else if (p) say(`${p} points.`, `${p} puntos.`); else say("Off the board. It happens.", "Fuera del tablero. Pasa."); return; }
    const more = best > 0 && total > best; best = Math.max(best, total);
    if (total === 30) say("A perfect 30!", "¡30 perfectos!"); else if (more) say(`${total} points, your best so far.`, `${total} puntos, tu mejor marca.`); else say(`${total} points of 30.`, `${total} puntos de 30.`);
    ui.buttons(Button(app.t("Play again", "Otra vez"), again));
  };
  play(ctx, {
    title: app.t("Darts", "Dardos"), view: (tall) => ({ at: [BOARD.x, BOARD.y - 0.75, BOARD.z], dist: tall ? 2.9 : 3.2, pitch: 2, yaw: 0 }),
    draw(u) { ui = u; u.key = (e) => [" ", "Enter"].includes(e.key) && !(e.target instanceof HTMLButtonElement) && (shot(), true); u.pad.onpointerdown = shot; again(); },
    frame(dt) {
      ctx.world.engine.wake(); t += dt; if (wait > 0 && (wait -= dt) <= 0) aim.visible = true;
      const [x, y] = sway(t, slow); aim.position.set(BOARD.x + x * BOARD.r, BOARD.y + y * BOARD.r, BOARD.z + 0.03);
      if (!fly) return; const k = (fly.k = Math.min(1, fly.k + dt / 0.26));
      fly.d.position.set(BOARD.x + fly.x * k + 0.25 * (1 - k), BOARD.y + fly.y * k - 0.45 * (1 - k) + 0.16 * Math.sin(Math.PI * k), BOARD.z + (1 - k) * 2.3); fly.d.rotation.set(0.12 + 0.2 * (1 - k), 0, 0);
      if (k >= 1) land();
    },
    stop() { ctx.root.remove(root); ctx.dirty(); }
  });
}
