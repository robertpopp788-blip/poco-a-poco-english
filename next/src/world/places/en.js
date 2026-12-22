/* The English island: a cosy bay with an old blossom tree on the hill. Modelled in next/art3d/en (build.py has every position).

   Spots, for any area (`at: "cafe"`); doors stand on the path before the building:
     learning   cafe (speaking) · grammar · translate · boards (words)
     shops      hardware · furniture · petshop · shop_cafe (Clover Café, at the table outside)
     homes      home1 · home2
     the green  start · green · stage (band, stalls, events) · noticeboard · mailbox · bench_a · bench_b · bench_pond · bench_hill · pond
     rides      carousel · bikes · zipline -> zip_end · swing · tree
     the shore  dock (where Ecocat lands) · boat · pier (fishing) · beach_a · beach_b · find_1..6 (beach finds) · dig_1, dig_2 (fossils)
   Buildings you can tap: bld_cafe bld_grammar bld_translate bld_boards bld_shops bld_home1 bld_home2, landmark_tree.
   Moving parts, kept apart: dyn_carousel (turn it around y), dyn_swing (its origin is the seat's foot: tilt it around y = SWING_TOP). */
import { today as flagged } from "../today.js";
import { Group, Mesh, CylinderGeometry, TorusGeometry } from "three";
import { bikes, calm, moor, ride, smooth, tall } from "./trip.js";
export const glb = "models/en.glb", later = ["models/en-more.glb"];
export const mood = "cozy";
export const spawn = { at: "start" };
export const view = { dist: 17, pitch: 32, yaw: 0 };
export const SWING_TOP = 4;
export const rides = { zipline: { from: [-21.17, 5.5, -5.9], to: [-19.32, 2.4, 9.58] } };    // [x, height over the ground, z]

const LEARN = [
  ["cafe", "speaking", "chat", ["Chat Café", "Café de charla"], ["Speak", "Hablar"], () => ["lesson", { skill: "speaking" }]],
  ["grammar", "grammar", "grammar", ["Grammar Workshop", "Taller de gramática"], ["Build", "Construir"], () => ["lesson", { skill: "grammar" }]],
  ["translate", "translate", "translate", ["Story House", "Casa de los cuentos"], ["Translate", "Traducir"], () => ["lesson", { skill: "translate" }]],
  ["boards", "boards", "words", ["Word Market", "Mercado de palabras"], ["Play", "Jugar"], () => ["boards", { set: "en" }]],
];

export function build(ctx) {
  const { app } = ctx, say = ([main, help]) => (app.t ? app.t(main, help) : { main, help });
  for (const [at, id, icon, name, verb, to] of LEARN)
    ctx.add({ id: "en:" + id, at, icon, radius: 2.2, hit: "bld_" + at, priority: 2, today: () => (id === "boards" ? flagged.board() : flagged.lesson(id)), label: () => say(name), action: () => say(verb), run: () => app.go(...to()) });
  moor(ctx, { at: [4.6, 18.4] }); bikes(ctx, { spot: "bikes", at: [7.35, 13.1], turn: 1.2 });
  const fun = (at, name, verb, run, more) => ctx.add({ id: "en:" + at, at, icon: "play", radius: 1.8, label: () => say(name), action: () => say(verb), run: () => run(ctx, say), ...more });
  fun("carousel", ["Carousel", "Carrusel"], ["Ride", "Subir"], carousel, { hit: "dyn_carousel" });
  fun("swing", ["Swing", "Columpio"], ["Swing", "Columpiarse"], swing, { hit: "dyn_swing", radius: 1.5 });
  fun("zipline", ["Zip line", "Tirolesa"], ["Hold on!", "¡A volar!"], zip, { hit: "zip_tower" });
}
/* Three calm turns on a pony. */
function carousel(ctx, say) {
  const on = ctx.node("dyn_carousel"); if (!on) return; const r = 1.68, seat = (i) => { const a = Math.PI * 2 * i / 6; return [Math.sin(a) * r, 1.13 + 0.1 * (i % 2), Math.cos(a) * r, a + Math.PI / 2]; };
  return ride(ctx, { on, seats: [seat(0), seat(5)], seconds: calm() ? 4 : 16, back: "carousel", text: say(["Round and round", "Vueltas y vueltas"]),
    move(k, o) { if (!calm()) o.rotation.y = Math.PI * 6 * smooth(k); }, view: (k, o) => ({ at: [o.position.x, o.position.y + 0.55, o.position.z], dist: tall() ? 11 : 9.5, pitch: 4, yaw: 24 }) });
}
/* Under the blossom tree, the whole village in front of her. */
function swing(ctx, say) {
  const on = ctx.node("dyn_swing"); if (!on) return; const { x, y, z } = on.position;
  return ride(ctx, { on, seats: [[0, 0.42, 0]], seconds: calm() ? 4 : 14, back: "swing", text: say(["Higher and higher", "Cada vez más alto"]),
    move(k, o, t) { const a = calm() ? 0 : 0.62 * smooth(k * 3) * smooth((1 - k) * 4) * Math.sin(t * 1.55); o.rotation.x = a; o.position.set(x, y + SWING_TOP * (1 - Math.cos(a)), z - SWING_TOP * Math.sin(a)); },
    view: () => ({ at: [x + 0.6, y + 1.9, z], dist: tall() ? 12.5 : 11, pitch: 10, yaw: 38 }) });
}
/* From the tower over the café to the beach, hanging from a little wheel. */
async function zip(ctx, say) {
  const { from, to } = rides.zipline, a = [from[0], ctx.height(from[0], from[2] + 1.9) + from[1], from[2]], b = [to[0], ctx.height(to[0] + 0.6, to[2] + 1.1) + to[1], to[2]];
  const on = new Group(), paint = (g, color) => { const m = new Mesh(g, ctx.material({ kind: "gloss", color })); on.add(m); return m; };
  paint(new TorusGeometry(0.1, 0.035, 8, 16), "#4a3a55").rotation.y = Math.PI / 2; paint(new CylinderGeometry(0.02, 0.02, 0.5, 6), "#4a3a55").position.y = -0.3; paint(new CylinderGeometry(0.035, 0.035, 0.62, 8), "#ffc95e").rotation.z = Math.PI / 2; on.children[2].position.y = -0.55;
  ctx.root.add(ctx.paint(on));
  await ride(ctx, { on, seats: [[0, -1.92, 0]], seconds: 6.5, pose: null, back: "zip_end", text: say(["Whee!", "¡Yuju!"]),
    move(k, o, t) { const u = smooth(k) * 0.35 + k * k * 0.65, s = Math.sin(u * Math.PI) * 0.35, e = 0.93 * u; o.position.set(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e - s, a[2] + (b[2] - a[2]) * e); o.rotation.set(calm() ? 0 : -0.1 * Math.sin(u * Math.PI), Math.atan2(b[0] - a[0], b[2] - a[2]), calm() ? 0 : 0.05 * Math.sin(t * 3)); },
    view: (k, o) => ({ at: [o.position.x + 1.5, o.position.y - 1.2, o.position.z], dist: tall() ? 15 : 13, pitch: 14, yaw: 40 - 25 * k }) });
  on.removeFromParent();
}
