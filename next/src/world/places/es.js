/* The Spanish island: a Talavera pueblo. The model is built by next/art3d/es; its spots and walls come along in layout/es.json.
   Names of places are in Spanish, like the signs in a real town; the verb on the button is in English.

   Spots, for any area (`at: "panaderia"`):
     learning   grammar (the potters' workshop) · reading (the tiled house) · speaking (the café under the arcade) · boards (the market)
     shops      panaderia · floreria · boutique · mercado
     carts      elote · tamal
     people     mariachi · singer · knitter · fountain · church
     play       bells · loteria · futbol · pinata · trajinera · bike
     the shore  dock (where Ecocat lands) · boat · canal · fishing */
import { today as flagged } from "../today.js";
import { CanvasTexture, Mesh, PlaneGeometry, SRGBColorSpace } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import layout from "./layout/es.json";
import { one } from "./still.js";
import { bikes, chase, course, moor, ride, smooth } from "./trip.js";
export const glb = "models/es.glb", later = ["models/es-more.glb"], laterCell = 30, mood = "talavera";
export const spawn = { at: "dock", face: [0, 0] };
export const { spots, colliders } = layout;
export const shots = [
  { at: [0, 19.5], r: 5, dist: 30, pitch: 22, lift: 4.5 },               // arriving: over the bridge to the church
  { at: [-11.6, -10.4], r: 2.6, dist: 23, pitch: 13, lift: 4.4 },        // the bell tower, up to the bell
  { at: [-6.8, -7.4], r: 5.5, dist: 24, pitch: 20, lift: 4.6 },          // the church, with its dome and tower
  { at: [9, -7], r: 4.5, dist: 19, pitch: 28, lift: 1.4 }                // along the arcade
];
const DOORS = [
  ["grammar", "bld_grammar", "El taller", "Grammar", "grammar", () => ["lesson", { skill: "grammar" }]],
  ["reading", "bld_reading", "La casa de los cuentos", "Translate", "translate", () => ["lesson", { skill: "translate" }]],
  ["speaking", "bld_portales", "El café", "Speaking", "speaking", () => ["lesson", { skill: "speaking" }]],
  ["boards", "bld_boards", "El mercado de palabras", "Word boards", "type", () => ["boards", { set: "es" }]]
];
export async function build(ctx) {
  const { app } = ctx;
  for (const [at, hit, label, action, icon, go] of DOORS) ctx.add({ id: "es:" + at, at, hit, radius: 2.1, priority: 2, today: () => (at === "boards" ? flagged.board() : flagged.lesson(go()[1].skill)), label, action, icon, run: () => app.go(...go()) });
  moor(ctx, { at: [4.2, 26.2] });
  one(ctx.node("dyn_bell")); one(ctx.node("dyn_trajinera2"));

  ctx.add({ id: "es:loteria", at: "loteria", hit: "bld_loteria", radius: 1.9, icon: "boards", label: "La lotería", action: "Play", run: () => import("./play/loteria.js").then((m) => { m.loteria(ctx); }) });
  penalty(ctx); trajinera(ctx);
  ctx.add({ id: "es:bells", at: "bells", hit: "bld_tower", radius: 2.2, icon: "bell", label: "Las campanas", action: "Ring", run: () => import("./play/campanas.js").then((m) => { m.campanas(ctx); }) });
  ctx.add({ id: "es:pinata", at: "pinata", hit: "dyn_pinata", radius: 1.8, icon: "gift", label: "La piñata", action: "Play", when: () => !!ctx.node("dyn_pinata"), run: () => import("./play/pinata.js").then((m) => { m.pinata(ctx); }) });
  bikes(ctx, { spot: "bike", at: [-12, -1], turn: 0.5 });
}
/* The ball waits on its spot and comes with the goal, after the first picture; the game is play/futbol.js. */
function penalty(ctx) {
  const ball = new Promise((r) => { if (ctx.world.flat) return r(); const off = ctx.on("later", () => { off(); r(); }); }).then(() => ctx.load("models/rides.glb")).then((all) => {
    const b = all.getObjectByName("dyn_ball"); b.position.set(-17.5, ctx.height(-17.5, 4.86), 4.86); ctx.root.add(b); ctx.dirty(); return b;
  }).catch(() => null);
  ctx.add({ id: "es:futbol", at: "futbol", hit: "bld_goal", radius: 1.9, icon: "play", label: "La cancha", action: "Penalty kicks", run: async () => { const b = await ball; if (b) (await import("./play/futbol.js")).futbol(ctx, b); } });
}
/* Down the canal, out along the beach and home again. The boat carries her name. */
function trajinera(ctx) {
  const boat = ctx.node("dyn_trajinera2"); if (!boat) return;
  nameplate(ctx, boat, String(ctx.app.S?.settings?.name || "").trim() || "Mi amor");
  ctx.add({ id: "es:trajinera", at: "trajinera", hit: "dyn_trajinera2", radius: 2.1, icon: "play", label: "La trajinera", action: "Get on", run() {
    const { x, z } = boat.position, way = course([[x, z], [20, 10.5], [26.5, 13.3], [33, 17.5], [34.5, 23.5], [28, 27.5], [20, 26.5], [16.5, 23.8], [19.5, 20.8], [25.5, 19.8], [30, 17.6], [27.2, 13.9], [20, 10.6], [x + 0.5, z]]);
    return ride(ctx, { on: boat, seats: [[-0.52, 0.5, 0.3], [0.52, 0.5, 0.1]], seconds: way.length / 2.9, back: "trajinera", text: { main: "Un paseo en trajinera", help: "A ride on a painted boat" },
      move(k, o, t) { const p = way.at(way.length * (k + smooth(k)) / 2); o.position.set(p.x, 0.02 * Math.sin(t * 1.4), p.z); o.rotation.set(0, p.turn, 0.012 * Math.sin(t * 1.1)); }, view: chase({ dist: 17, pitch: 12, lift: 0.3 }) });
  } });
}
function nameplate(ctx, boat, name) {
  const cv = Object.assign(document.createElement("canvas"), { width: 512, height: 112 }), g = cv.getContext("2d");
  const paint = () => {
    g.fillStyle = "#1f5fae"; g.fillRect(0, 0, 512, 112); g.strokeStyle = "#ffd45c"; g.lineWidth = 9; g.strokeRect(8, 8, 496, 96); g.fillStyle = "#fffaf0"; g.textAlign = "center"; g.textBaseline = "middle";
    let px = 74; do { px -= 4; g.font = `900 ${px}px "Poco Display", system-ui, sans-serif`; } while (px > 20 && g.measureText(name).width > 440); g.fillText(name, 256, 60);
  };
  paint(); const map = new CanvasTexture(cv); map.colorSpace = SRGBColorSpace; map.anisotropy = 4; document.fonts?.ready.then(() => { paint(); map.needsUpdate = true; });
  const side = (turn, z) => new PlaneGeometry(1.42, 0.31).rotateY(turn).translate(0, 1.12, z), long = (k) => new PlaneGeometry(1.9, 0.42).rotateX(-0.25).rotateY(k * Math.PI / 2).translate(k * 1.09, 1.88, 0); // at both ends, and on the awning's sides, which is what one sees from the square and on the way
  const board = new Mesh(mergeGeometries([side(0, 1.84), side(Math.PI, 1.6), long(1), long(-1)]), ctx.material({ kind: "matte", map })); boat.add(ctx.paint(board, { cast: false }));
  ctx.onClose(() => map.dispose());
}
