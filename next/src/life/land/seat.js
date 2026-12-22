/* Sitting down on what you own. She walks up, sits where the seat really is, and stays until she walks on or taps "Get up".
   Where: [across, forward, height] in metres on the thing itself, turned with it. pet: where the companion sits beside her. */
import world from "../../world/index.js";
import { ECO } from "../eco.js";

export const SEATS = {
  bench: { at: [-0.32, 0.1, 0.47], pet: [0.75, 0.75] }, life_museum_bench: { at: [-0.3, 0.1, 0.45], pet: [0.75, 0.75] },
  picnic: { at: [-0.35, 0.15, 0.03], pet: [0.4, 0.2] }, umbrella: { at: [0, 0.55, 0.03], pet: [0.7, 0.5] }, campfire: { at: [0, 1.05, 0], pet: [0.85, 0.75], turn: Math.PI },
  sofa: { at: [-0.4, 0.14, 0.44], pet: [0.7, 0.95] }, armchair: { at: [0, 0.12, 0.44], pet: [0.75, 0.75] }, beanbag: { at: [0, 0.1, 0.34], pet: [0.75, 0.6] },
  swing: { at: [0, 0.05, 0.47], pet: [0.9, 0.8] }, hammock: { at: [-0.3, 0, 0.6], pet: [0.7, 0.8], turn: Math.PI / 2, sleep: true },
  bed: { at: [0, -0.4, 0.7], pet: [1.2, 0.5], sleep: true }, skybed: { at: [0, -0.4, 0.7], pet: [1.2, 0.5], sleep: true }
};
let on = null; // { uid, up() }
export const seated = (uid) => !!on && (!uid || on.uid === uid);
export const up = () => on?.up();
/* c: the place's ctx, p: { uid, id, x, z, rot }. false when there is no seat (or no 3D): then she only plays the move. */
export function sit(c, p) {
  const s = SEATS[p.id], me = world.actor("player"), w = me?.walker; if (!c || !s || !me?.model?.hold) return false;
  up();
  const r = +p.rot || 0, cos = Math.cos(r), sin = Math.sin(r), at = ([a, f]) => [+p.x + a * cos + f * sin, +p.z - a * sin + f * cos], back = [w.x, w.z, w.heading];
  const put = (a, [x, z], turn) => { const k = a.walker; k.halt(); k.x = x; k.z = z; k.vx = k.vz = k.speed = 0; k.aim = null; k.heading = turn; if (a.m) a.m.speed = 0; };
  put(me, at(s.at), r + (s.turn || 0)); me.model.hold(s.sleep ? "sleep" : "sit", { h: s.at[2] });
  const pal = ECO().pets?.active && world.actor("pet"), lead = pal?.leader, spot = at(s.pet);
  if (pal?.model?.hold && c.free(spot[0], spot[1], 0.2)) { pal.walkTo(spot).then((ok) => { if (ok && on?.uid === p.uid) { pal.face([spot[0] + sin * 2, spot[1] + cos * 2]); pal.model.hold("sit", {}); } }); }
  const here = [w.x, w.z], engine = world.engine;
  const off = c.frame(() => { if (w.path || w.speed > 0.1 || Math.hypot(w.x - here[0], w.z - here[1]) > 0.05) on?.up(true); });
  on = { uid: p.uid, up(walking) {
    on = null; off(); me.model?.hold(null); if (pal?.model) { pal.model.hold(null); if (lead) pal.follow(lead); }
    if (me.gone) return; w.x = back[0]; w.z = back[1]; if (!walking) { w.heading = back[2]; w.vx = w.vz = 0; } engine.wake();
  } };
  c.onClose(() => { on = null; }); engine.wake();
  return true;
}
