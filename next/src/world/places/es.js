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
import { CanvasTexture, Color, Euler, InstancedMesh, Matrix4, Mesh, PlaneGeometry, Quaternion, SphereGeometry, SRGBColorSpace, Vector3 } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import layout from "./layout/es.json";
import { ask, today } from "./ask.js";
import * as Q from "./questions.js";
import { one } from "./still.js";
import { bikes, calm, chase, course, moor, ride, smooth } from "./trip.js";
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
  const { app, world } = ctx, says = (es, en) => world.say("player", { main: es, help: en }, { ms: 2600 });
  for (const [at, hit, label, action, icon, go] of DOORS) ctx.add({ id: "es:" + at, at, hit, radius: 2.1, priority: 2, today: () => (at === "boards" ? flagged.board() : flagged.lesson(go()[1].skill)), label, action, icon, run: () => app.go(...go()) });
  moor(ctx, { at: [4.2, 26.2] });
  bells(ctx, says); one(ctx.node("dyn_bell")); one(ctx.node("dyn_trajinera2"));

  // Lotería: a riddle, and four cards
  let card = 0;
  ctx.add({ id: "es:loteria", at: "loteria", hit: "bld_loteria", radius: 1.9, icon: "boards", label: "La lotería", action: "Play", async run() {
    const ok = await ask(app, Q.riddle(app.today(), card), { title: "¿Quién soy?", next: "Done", praise: "¡Lotería!", miss: (right) => right }); if (ok === null) return;
    card++; const d = today(app); d.cards = (d.cards || 0) + +ok; app.save();
  } });

  penalty(ctx, says); pinata(ctx, says); trajinera(ctx); bikes(ctx, { spot: "bike", at: [-12, -1], turn: 0.5 });
}
/* Four slow swings. Whoever owns the sounds listens to "bell". */
function bells(ctx, says) {
  let left = 0;
  ctx.add({ id: "es:bells", at: "bells", hit: "bld_tower", radius: 2.2, icon: "sound", label: "Las campanas", action: "Ring", run() { if (!left) left = 4.2; ctx.app.emit("bell", { place: "es" }); says("¡Tan, tan!", "Ding, dong!"); } });
  ctx.frame((dt) => { if (!left) return; left = Math.max(0, left - dt); const b = ctx.node("dyn_bell"); if (b) b.rotation.x = calm() ? 0 : 0.62 * Math.sin((4.2 - left) * 4.4) * smooth(left / 3); ctx.world.engine?.wake(); });
}
/* A ball on its spot. One kick, another corner each time; now and then the post. */
async function penalty(ctx, says) {
  let ball; try { ball = (await ctx.load("models/rides.glb")).getObjectByName("dyn_ball"); } catch (e) { return; }
  const rest = new Vector3(-17.5, 0, 4.86), side = new Vector3(Math.cos(1.35), 0, -Math.sin(1.35)), into = new Vector3(-0.98, 0, -0.22); rest.y = ctx.height(rest.x, rest.z); const goal = new Vector3(-20.4, rest.y, 4.4);
  ball.position.copy(rest); ctx.root.add(ball); let t = -1, kicks = 0, post = false, told = false; const to = new Vector3();
  ctx.add({ id: "es:futbol", at: "futbol", hit: "bld_goal", radius: 1.9, icon: "play", label: "La cancha", action: "Kick", when: () => t < 0, run() {
    post = ++kicks % 5 === 0; told = false; to.copy(goal).addScaledVector(side, post ? 1.22 : [-0.85, 0.75, 0.1, -0.5][kicks % 4]); to.y += post ? 0.6 : [0.75, 0.2, 0.95, 0.1][kicks % 4]; t = 0; ctx.world.actor("player").play?.("kick");
  } });
  ctx.frame((dt) => {
    if (t < 0) return; t += dt; ctx.world.engine?.wake(); const a = Math.min(1, t / 0.5), f = smooth((t - 0.5) / 0.5), p = ball.position;
    p.lerpVectors(rest, to, a); p.y += Math.sin(a * Math.PI) * 0.35; if (t < 1) ball.rotation.x -= dt * 14;
    if (a >= 1) { if (!told) { told = true; post ? says("¡Uy, el poste!", "Oh, the post!") : says("¡Golazo!", "What a goal!"); } p.addScaledVector(into, (post ? -1.2 : 0.4) * f); p.y = goal.y + (p.y - goal.y) * (1 - f); }
    if (t > 2.4) { t = -1; p.copy(rest); ball.rotation.set(0, 0, 0); }
  });
}
/* Three knocks and it bursts. A new one hangs there a little later. */
function pinata(ctx, says) {
  let hits = 0, swing = 0, burst = -1, bits = null; const N = 46, from = new Vector3(), m = new Matrix4(), q = new Quaternion(), e = new Euler(), p = new Vector3(), s = new Vector3();
  const seeds = Array.from({ length: N }, (_, i) => { const r = Q.dice("dulce" + i); return [r(), r(), r(), r()]; }), star = () => ctx.node("dyn_pinata");
  ctx.add({ id: "es:pinata", at: "pinata", hit: "dyn_pinata", radius: 1.8, icon: "gift", label: "La piñata", action: "Hit", when: () => burst < 0 && !!star(), run() {
    ctx.world.actor("player").play?.("hit"); swing = 1;
    if (++hits < 3) return says(["¡Dale! Faltan dos.", "¡Otra vez! Falta una."][hits - 1], ["Hit it! Two more.", "Again! One more."][hits - 1]);
    hits = 0; burst = 0; says("¡Lluvia de dulces!", "It's raining sweets!"); from.copy(star().position); from.y -= 1.35; star().visible = false; if (calm()) return;
    if (!bits) { bits = new InstancedMesh(new SphereGeometry(0.055, 6, 5), ctx.material({ kind: "gloss" }), N); const c = new Color(); for (let i = 0; i < N; i++) bits.setColorAt(i, c.set(["#e8408f", "#ffc93c", "#2f7fc0", "#ff7a3c", "#45b39d"][i % 5])); ctx.paint(bits); bits.frustumCulled = false; ctx.root.add(bits); }
    bits.visible = true;
  } });
  ctx.frame((dt) => {
    if (!star() || (!swing && burst < 0)) return; ctx.world.engine?.wake();
    swing = Math.max(0, swing - dt * 0.55); star().rotation.z = calm() ? 0 : 0.75 * swing * swing * Math.sin((1 - swing) * 15); star().rotation.x = star().rotation.z * 0.3;
    if (burst < 0) return; burst += dt;
    if (bits?.visible) {
      const floor = ctx.height(from.x, from.z) + 0.05, u = burst, out = Math.min(u, 0.9);
      for (let i = 0; i < N; i++) { const [a, b, c, d] = seeds[i], v = (0.7 + b * 1.6) * out; p.set(from.x + Math.sin(a * 6.283) * v, Math.max(floor, from.y + (1.4 + 2 * c) * u - 5 * u * u), from.z + Math.cos(a * 6.283) * v); bits.setMatrixAt(i, m.compose(p, q.setFromEuler(e.set(u < 1 ? u * 6 * d : 0, a * 6, 0)), s.setScalar((1 + d * 0.5) * smooth(6 - u)))); }
      bits.instanceMatrix.needsUpdate = true;
    }
    if (burst > 6.2) { burst = -1; if (bits) bits.visible = false; star().visible = true; swing = 0.35; }
  });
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
  const side = (turn, z) => new PlaneGeometry(1.42, 0.31).rotateY(turn).translate(0, 1.12, z), board = new Mesh(mergeGeometries([side(0, 1.84), side(Math.PI, 1.6)]), ctx.material({ kind: "matte", map })); boat.add(ctx.paint(board, { cast: false }));
  ctx.onClose(() => map.dispose());
}
