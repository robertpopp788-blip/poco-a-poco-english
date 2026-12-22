/* The eye of Name it: how the camera looks at one thing on the island, and how she walks up beside it.
   Eye({ panel, list(): everything that can be named, where(thing) -> [x, y, z] }) -> { frame(thing) -> how to look at it, visit(thing) } */
import world from "../../world/index.js";

export function Eye({ panel, list, where }) {
  /* How to look at a thing: near enough to fill the picture, from a side where nothing stands in between. */
  function frame(x) {
    const e = world.engine, a = where(x), s = x.size || { x: 0.8, y: x.actor?.height || 1, z: 0.8 }, { rig } = e, p = panel.getBoundingClientRect(), wide = innerWidth >= 900, room = e.mood.indoor;
    const vh = 2 * Math.tan(rig.cam.fov * Math.PI / 360) * (rig.back || 1), fh = wide ? 0.86 : Math.max(0.3, (p.top - 70) / innerHeight), fw = wide ? 1 - p.right / innerWidth : 1;
    const dist = Math.max(room ? 8 : 6.5, Math.min(26, 1.35 * Math.max((s.y + 1.1) / (vh * fh), (Math.max(s.x, s.z * 0.8) + 1) / (vh * rig.cam.aspect * fw))));
    const mast = x.key !== "catamaran" && list().find((y) => y.id === "berth" || y.key === "catamaran"), m = mast && mast.size && where(mast), inBoat = (X, Y, Z) => m && Math.abs(X - m[0]) < mast.size.x / 2 && Math.abs(Z - m[2]) < mast.size.z / 2 && Y < m[1] + mast.size.y; // the boat at the dock isn't part of the island's plan
    const clear = ([pitch, yaw]) => { const P = pitch * Math.PI / 180, Y = yaw * Math.PI / 180, far = dist * (rig.back || 1); for (let d = Math.max(s.x, s.z) / 2 + 0.5; d < far; d += 0.4) { const X = a[0] + Math.sin(Y) * d, Z = a[2] + Math.cos(Y) * d, up = a[1] + Math.tan(P) * d + s.y * 0.15; if (e.plan.roof(X, Z) > up || inBoat(X, up, Z)) return false; } return true; };
    const me = e.player.at, beside = x.id === "actor pet" ? Math.atan2(a[0] - me[0], a[2] - me[1]) * 180 / Math.PI : null; // from its own side, so she never stands in front of it
    const dir = room ? [33, 30] : [...(beside == null ? [] : [[24, beside], [38, beside]]), [24, 0], [24, 32], [24, -32], [38, 0], [38, 40], [38, -40], [52, 0], [64, 0], [64, 60], [64, -60]].find(clear);
    return { at: a, dist, pitch: dir ? dir[0] : 45, yaw: dir ? dir[1] : 0, ms: 900, clear: !!dir, size: s };
  }
  /* The camera goes there, and she walks up beside it. */
  function visit(x) {
    const e = world.flat ? null : world.engine; if (!e) return; const f = frame(x), a = f.at, side = Math.sign(e.player.at[0] - a[0]) || 1; world.look(f);
    if (x.id === "actor pet") return void world.walkTo([...e.player.at]); // it follows her: if she walks, it leaves the picture
    const to = e.nav.nearest(a[0] + side * (f.size.x / 2 + 0.75), a[2] + f.size.z / 2 + 0.35, e.player.at); if (to) world.walkTo(to).then((ok) => ok && e.player?.face([a[0], a[2]]));
  }
  return { frame, visit };
}
