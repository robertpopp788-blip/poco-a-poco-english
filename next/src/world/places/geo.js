/* Geography: a harbour town of ideas. The model is built by next/art3d/geo; its spots and walls come along in layout/geo.json.

   Spots, for any area (`at: "fold"`):
     learning   pres (the Hall) · flags (the tower) · maps · world · looks · looks2 · quiz · signs · flagpole · bust1..6
     shops      fold (maps and scrolls) · zest (spices) · twill (cloth) · pop (popcorn cart)
     people     walk · photo · waltz · spawn · knot (the harbour master)
     rides      balloon · kayak · bike
     the shore  dock (where Ecocat lands) · boat · fishing */
import { Mesh, PlaneGeometry, SRGBColorSpace, TextureLoader } from "three";
import layout from "./layout/geo.json";
import { ask, today } from "./ask.js";
import * as Q from "./questions.js";
import { bikes, chase, course, moor, ride, smooth, tall } from "./trip.js";
export const glb = "models/geo.glb", later = ["models/geo-more.glb"], mood = "fiesta";
export const spawn = { at: "dock", face: [0, 0] };
export const { spots, colliders } = layout;
export const shots = [{ at: [0, 15.5], r: 5, dist: 30, pitch: 22, lift: 4.5 }, { at: [-16.6, 6.2], r: 3.5, dist: 24, pitch: 22, lift: 5 }, { at: [12.6, 1.6], r: 4, dist: 21, pitch: 24, lift: 2.6 },
  { at: [0, -5.5], r: 5.5, dist: 22, pitch: 24, lift: 3 }, { at: [0, -10], r: 5, dist: 20, pitch: 24, lift: 3 }, { at: [-6.6, 2.4], r: 3, dist: 15, pitch: 46 }];

/* The buildings: [spot, name, verb, icon, what the "geo" screen opens with] */
const DOORS = [
  ["pres", "Presidents' Hall", "Presidents", "landmark", { game: "pres" }], ["flags", "Flag Tower", "Flags", "flag", { game: "flags" }],
  ["maps", "Map House", "US capitals", "pin", { game: "caps", region: "us" }], ["world", "World Atlas", "World capitals", "pin", { game: "caps", region: "eu" }],
  ["looks", "Look-alikes", "Which is which?", "swap", { game: "looks", set: "lk1" }], ["looks2", "Look-alikes 2", "Which is which?", "swap", { game: "looks", set: "lk2" }]
];
export async function build(ctx) {
  const { app } = ctx, geo = () => app.content.load("geo");
  for (const [at, label, action, icon, go] of DOORS) ctx.add({ id: "geo:" + at, at, hit: at === "pres" ? "bld_hall" : "bld_" + at, radius: 2.2, priority: 2, label, action, icon, run: () => app.go("geo", go) });
  moor(ctx, { at: [4.2, 22.4] });

  // Presidents' Walk: six statues, other people every day
  for (let i = 0; i < 6; i++) ctx.add({ id: "geo:bust" + (i + 1), at: "bust" + (i + 1), hit: "bld_bust" + (i + 1), radius: 1.35, icon: "landmark",
    label: () => today(app).walk?.[i] || "Presidents' Walk", action: () => (today(app).walk?.[i] ? "Read again" : "Who am I?"),
    async run() {
      const g = await geo(), day = app.today(), q = Q.president(g, Q.statues(g, day)[i], day), ok = await ask(app, q, { title: "Who am I?" }); if (ok === null) return;
      const d = today(app), w = (d.walk = d.walk || {}); w[i] = q.right;
      if (Object.keys(w).length === 6 && !d.walked) { d.walked = true; app.toast("You met all six. New statues tomorrow."); }
      app.save();
    } });

  // The flag of the day, on its pole
  ctx.add({ id: "geo:flagpole", at: "flagpole", hit: "bld_flagpole", radius: 1.8, icon: "flag", label: () => today(app).flag || "Flag of the day", action: () => (today(app).flag ? "Look again" : "Whose flag?"),
    async run() { const q = Q.flag(await geo(), app.today()), ok = await ask(app, q, { title: "Flag of the day" }); if (ok !== null) { today(app).flag = q.right; app.save(); } } });
  geo().then((g) => hoist(ctx, Q.flag(g, app.today()).flag)).catch(() => {});

  // The signpost: another corner of the world each time
  let read = 0;
  ctx.add({ id: "geo:signs", at: "signs", hit: "bld_signs", radius: 1.6, icon: "pin", label: "Signpost", action: "How far?", async run() { if (await ask(app, Q.distance(app.today() + "." + read), { title: "How far is it?" }) !== null) read++; } });

  // The quiz show: five in a row, a bit of everything
  let shows = 0;
  ctx.add({ id: "geo:quiz", at: "quiz", hit: "bld_quiz", radius: 2.2, priority: 1, icon: "play", label: "Quiz Show", action: "Play", async run() {
    const list = Q.show(await geo(), app.today() + "." + shows++); let good = 0;
    for (let i = 0; i < 5; i++) { const ok = await ask(app, list[i], { title: `Question ${i + 1} of 5`, next: i < 4 ? "Next" : "See how it went" }); if (ok === null) return; good += +ok; }
    const d = today(app), best = d.best || 0; d.best = Math.max(best, good); app.save();
    app.toast(good === 5 ? "Five out of five!" : `${good} out of 5.${best && good > best ? " Your best so far." : best > good ? ` Your best is ${best}.` : ""}`);
  } });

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
  for (const g of [front, back]) { const cloth = new Mesh(g, look); cloth.name = "flag"; cloth.position.set((pole.min.x + pole.max.x) / 2 + 0.06, pole.max.y - 0.95, (pole.min.z + pole.max.z) / 2); cloth.rotation.y = -0.12; ctx.root.add(ctx.paint(cloth)); }
  ctx.onClose(() => map.dispose()); ctx.dirty();
}
