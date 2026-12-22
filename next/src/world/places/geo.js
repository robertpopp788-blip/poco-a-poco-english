/* Geography: a harbour town of ideas. The model is built by next/art3d/geo; its spots and walls come along in layout/geo.json.

   Spots, for any area (`at: "fold"`):
     learning   pres (the Hall) · flags (the tower) · maps · world · looks · looks2 · quiz · signs · flagpole · bust1..6
     museum     museum (Alba's, for what the sea brings)
     shops      fold (maps and scrolls) · zest (spices) · twill (cloth) · pop (popcorn cart)
     people     walk · photo · waltz · spawn · knot (the harbour master)
     rides      balloon · kayak · bike
     the shore  dock (where Ecocat lands) · boat · fishing */
import { Mesh, PlaneGeometry, SRGBColorSpace, TextureLoader } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import layout from "./layout/geo.json";
import { today as flagged } from "../today.js";
import { ask, today } from "./ask.js";
import * as Q from "./questions.js";
import { one } from "./still.js";
import { bikes, chase, course, moor, ride, smooth, tall } from "./trip.js";
export const glb = "models/geo.glb", later = ["models/geo-more.glb"], laterCell = 30, mood = "fiesta";
export const spawn = { at: "dock", face: [0, 0] };
export const { spots, colliders } = layout;
export const shots = [{ at: [0, 15.5], r: 5, dist: 30, pitch: 22, lift: 4.5 }, { at: [-17.1, 12.2], r: 3.5, dist: 24, pitch: 22, lift: 5 }, { at: [-15.2, -2.5], r: 4, dist: 18, pitch: 21, yaw: 16, lift: 2.2 }, { at: [12.6, 1.6], r: 4, dist: 21, pitch: 24, lift: 2.6 },
  { at: [0, -5.5], r: 5.5, dist: 22, pitch: 24, lift: 3 }, { at: [0, -10], r: 5, dist: 20, pitch: 24, lift: 3 }, { at: [-6.6, 2.4], r: 3, dist: 15, pitch: 46 }];

/* The buildings: [spot, name, verb, icon, what the "geo" screen opens with] */
const DOORS = [
  ["pres", "Presidents' Hall", "Presidents", "landmark", { game: "pres" }], ["flags", "Flag Tower", "Flags", "flag", { game: "flags" }],
  ["maps", "Map House", "US capitals", "pin", { game: "caps", region: "us" }], ["world", "World Atlas", "World capitals", "pin", { game: "caps", region: "eu" }],
  ["looks", "Look-alikes", "Which is which?", "swap", { game: "looks", set: "lk1" }], ["looks2", "Look-alikes 2", "Which is which?", "swap", { game: "looks", set: "lk2" }]
];
/* Flags, signs and the quiz are asked by the people here, in the talk bar: carrots, memory and the Trouble boards come with it (story/geo-games.js). */
const counts = () => import("../../story/geo-games.js");
export async function build(ctx) {
  const { app } = ctx, geo = () => app.content.load("geo");
  for (const [at, label, action, icon, go] of DOORS) ctx.add({ id: "geo:" + at, at, hit: at === "pres" ? "bld_hall" : "bld_" + at, radius: 2.2, priority: 2, today: () => flagged.geo(at), label, action, icon, run: () => app.go("geo", go) });
  moor(ctx, { at: [4.2, 22.4] }); one(ctx.node("dyn_balloon"));

  // Presidents' Walk: six statues, other people every day
  for (let i = 0; i < 6; i++) ctx.add({ id: "geo:bust" + (i + 1), at: "bust" + (i + 1), hit: "bld_bust" + (i + 1), radius: 1.35, icon: "landmark",
    label: () => today(app).walk?.[i] || "Presidents' Walk", action: () => (today(app).walk?.[i] ? "Read again" : "Who am I?"),
    async run() {
      const g = await geo(), day = app.today(), first = !today(app).walk?.[i], k = Q.statues(g, day)[i], q = Q.president(g, k, day), ok = await ask(app, q, { title: "Who am I?" }); if (ok === null) return;
      const d = today(app), w = (d.walk = d.walk || {}); w[i] = q.right; if (first) (await counts()).statue(k, ok);
      if (Object.keys(w).length === 6 && !d.walked) { d.walked = true; app.toast("You met all six. New statues tomorrow."); }
      app.save();
    } });

  ctx.add({ id: "geo:walk", at: "walk", radius: 1.35, icon: "star", label: "Presidents' Walk", action: "Five in a row", run: () => app.talk(null, { game: "who" }) });

  // The flag of the day goes up once she has found it
  let up = false; const raise = async () => { await geo(); const f = (await counts()).flagUp(); if (f && !up) { up = true; hoist(ctx, f.pic); } };
  ctx.add({ id: "geo:flagpole", at: "flagpole", hit: "bld_flagpole", radius: 1.8, icon: "flag", label: "Flag of the day", action: () => (up ? "Look again" : "Raise it"), async run() { await app.talk(null, { game: "flag" }); await raise(); } });
  raise().catch(() => {});
  ctx.add({ id: "geo:signs", at: "signs", hit: "bld_signs", radius: 1.6, icon: "pin", label: "Signpost", action: "How far?", run: () => app.talk(null, { game: "signs" }) });
  ctx.add({ id: "geo:quiz", at: "quiz", hit: "bld_quiz", radius: 2.2, priority: 1, icon: "play", label: "Quiz Show", action: "Play", run: () => app.talk(null, { game: "quiz" }) });

  ctx.add({ id: "geo:balloon", at: "balloon", hit: "dyn_balloon", radius: 1.9, icon: "play", label: "Balloon", action: "Go up", run: () => balloon(ctx) });
  ctx.add({ id: "geo:kayak", at: "kayak", radius: 1.8, icon: "play", label: "Kayak", action: "Paddle", run: () => kayak(ctx) });
  bikes(ctx, { spot: "bike", at: [-12, 8], turn: 0.9 });
}
/* Once around the whole island, with the town always beyond the basket. */
function balloon(ctx) {
  const on = ctx.node("dyn_balloon"); if (!on) return;
  const from = on.position.clone(), a0 = Math.atan2(from.x, from.z), r0 = Math.hypot(from.x, from.z);
  return ride(ctx, { on, seats: [[-0.25, 0.82, 0.25], [0.28, 0.82, 0.2]], pose: null, seconds: 36, back: "balloon", text: "The whole town from above",
    move(k, o, t) {
      const up = smooth(k / 0.16) * smooth((1 - k) / 0.16), a = a0 - Math.PI * 2 * smooth((k - 0.06) / 0.88), r = r0 + (25 - r0) * up;
      o.position.set(Math.sin(a) * r, from.y + 9.5 * up + 0.25 * Math.sin(t * 0.8) * up, Math.cos(a) * r);
    },
    view(k, o) { const { x, y, z } = o.position, a = Math.atan2(x, z), aside = tall() ? 0 : 4.5; return { at: [x * 0.8 + Math.cos(a) * aside, y - 1.4, z * 0.8 - Math.sin(a) * aside], dist: tall() ? 25 : 25, yaw: a * 180 / Math.PI, pitch: 21, lift: 0 }; } });
}
async function kayak(ctx) {
  const all = await ctx.load("models/rides.glb"), boat = all.getObjectByName("dyn_kayak"), paddle = all.getObjectByName("dyn_paddle"); boat.add(paddle); ctx.root.add(boat); paddle.position.set(0, 0.74, 0.02);
  const way = course([[-14, 18.6], [-19, 21], [-26, 18], [-30.5, 9.5], [-30, 1.5], [-32.5, -1], [-35, 3], [-33.5, 12], [-27.5, 20], [-20, 23], [-13.6, 19.4]]);
  await ride(ctx, { on: boat, seats: [[0, 0.12, -0.45], [0, 0.17, 0.7]], seconds: way.length / 3.1, back: "kayak", text: "Around the west coast",
    move(k, o, t) { const p = way.at(way.length * (k + smooth(k)) / 2); o.position.set(p.x, 0.02 + 0.02 * Math.sin(t * 2), p.z); o.rotation.set(0, p.turn, 0.02 * Math.sin(t * 2.6)); paddle.rotation.set(0, 0.3 * Math.cos(t * 2.9), 0.42 * Math.sin(t * 2.9)); },
    view: chase({ dist: 12.5, pitch: 12, lift: -0.2 }) });
  boat.removeFromParent();
}
/* A real flag on the pole: cloth in a light breeze, cut once, not animated. */
async function hoist(ctx, file) {
  const pole = ctx.box("bld_flagpole"); if (!pole) return;
  const map = await new TextureLoader().loadAsync(ctx.app.asset(file)); map.colorSpace = SRGBColorSpace; map.anisotropy = 4;
  if (ctx.world.place !== ctx.place) return map.dispose();
  const wide = Math.min(2.5, 1.35 * map.image.width / map.image.height), front = new PlaneGeometry(wide, 1.35, 16, 4).translate(wide / 2, 0, 0), p = front.attributes.position;
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) / wide; p.setZ(i, 0.085 * wide * u * Math.sin(u * 7.5 + 0.4)); p.setY(i, p.getY(i) - 0.1 * u * u); }
  front.computeVertexNormals();
  const back = front.clone(), x = back.index.array, n = back.attributes.normal.array;
  for (let i = 0; i < x.length; i += 3) [x[i], x[i + 1]] = [x[i + 1], x[i]];
  for (let i = 0; i < n.length; i++) n[i] = -n[i];
  const look = ctx.material({ kind: "matte", map });
  const cloth = new Mesh(mergeGeometries([front, back]), look); cloth.name = "flag"; cloth.position.set((pole.min.x + pole.max.x) / 2 + 0.06, pole.max.y - 0.95, (pole.min.z + pole.max.z) / 2); cloth.rotation.y = -0.12; ctx.root.add(ctx.paint(cloth));
  ctx.onClose(() => map.dispose()); ctx.dirty();
}
