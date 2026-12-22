/* Two small things that belong to a day: the air mail tied up at the Geography quay (a postcard from another country every day) and the
   birthday cake in the cottage. Both stand still. Built from plain shapes in the world's own paint, baked into one or two draws.
     const x = await airmail(land)      const y = await cake(land, pet)      -> { thing } for land.offer, or null when there is no room */
import { BoxGeometry, ConeGeometry, CylinderGeometry, Group, LatheGeometry, Mesh, SphereGeometry, TorusGeometry, Vector2 } from "three";
import { merge } from "../../world/engine/batch.js";
import { material } from "../../world/engine/paint.js";
import world from "../../world/index.js";
import { app, el, Button, Sheet, T, W, words } from "../kit.js";
import { save } from "../eco.js";
import { card } from "./postcards.js";

export const part = (g, geo, color, at = [0, 0, 0], { turn = [0, 0, 0], scale = [1, 1, 1], kind } = {}) => { const m = new Mesh(geo, material({ color, ...(kind ? { kind } : {}) })); m.position.set(...at); m.rotation.set(...turn); m.scale.set(...scale); g.add(m); return m; };
export async function put(land, g, offs = land.offs) {
  g.updateMatrixWorld(true); const parts = []; g.traverse((m) => m.isMesh && parts.push({ mesh: m }));
  const meshes = await merge(parts); if (land.over) return meshes.forEach((m) => m.geometry.dispose());
  land.ctx.root.add(...meshes); world.engine.fixed.push(...meshes); land.ctx.dirty();
  offs.push(() => { for (const m of meshes) { m.removeFromParent(); m.geometry.dispose(); } if (world.engine) world.engine.fixed = world.engine.fixed.filter((m) => !meshes.includes(m)); });
  return meshes;
}

/* ---------- the air mail ---------- */
export async function airmail(land) {
  const c = land.ctx, dock = c?.spot("dock")?.at; if (!dock) return null;
  const at = [[-6.4, -2], [-7.6, -2], [-5, -2], [-9, -2]].map(([x, z]) => [dock[0] + x, dock[1] + z]).find(([x, z]) => c.free(x, z, 0.4) && c.nav.nearest(x, z)); if (!at) return null;
  const g = new Group(), ship = new Group(), y0 = c.height(...at) || 0; g.position.set(at[0] - 2, y0, at[1] + 0.5); g.add(ship); ship.position.y = 2.75; ship.rotation.y = 0.32;
  // the balloon: cream, with the red and blue stripes of an air mail envelope round its middle
  const hull = new LatheGeometry([[0, -1.5], [0.3, -1.4], [0.58, -1.05], [0.72, -0.5], [0.76, 0], [0.7, 0.55], [0.52, 1.05], [0.26, 1.4], [0, 1.5]].map(([r, h]) => new Vector2(r, h)), 28);
  part(ship, hull, "#fff3df", [0, 0, 0], { turn: [0, 0, -Math.PI / 2] });
  for (const [x, r, color] of [[-0.62, 0.7, "#d9344f"], [-0.34, 0.75, "#2f6fd6"], [0.34, 0.735, "#2f6fd6"], [0.62, 0.68, "#d9344f"]]) part(ship, new TorusGeometry(r, 0.05, 8, 32), color, [x, 0, 0], { turn: [0, Math.PI / 2, 0], scale: [1, 1, 1.9] });
  for (const a of [0, 1, 2, 3]) part(ship, new BoxGeometry(0.46, 0.5, 0.05), a % 2 ? "#2f6fd6" : "#d9344f", [-1.28, Math.cos((a * Math.PI) / 2) * 0.42, Math.sin((a * Math.PI) / 2) * 0.42], { turn: [(a * Math.PI) / 2, 0, 0.12] });
  // the letter on its side, toward us
  part(ship, new BoxGeometry(0.62, 0.42, 0.04), "#ffffff", [0, 0.02, 0.76]); part(ship, new BoxGeometry(0.36, 0.035, 0.03), "#c9b8d8", [-0.14, 0.11, 0.785], { turn: [0, 0, -0.62] }); part(ship, new BoxGeometry(0.36, 0.035, 0.03), "#c9b8d8", [0.14, 0.11, 0.785], { turn: [0, 0, 0.62] }); part(ship, new SphereGeometry(0.055, 12, 8), "#d9344f", [0, 0, 0.785], { scale: [1, 1, 0.5] });
  // the basket and the sacks
  part(ship, new BoxGeometry(0.95, 0.3, 0.46), "#b9783f", [0, -1.05, 0]); part(ship, new BoxGeometry(1.03, 0.07, 0.54), "#8a5630", [0, -0.9, 0]);
  for (const x of [-0.4, 0.4]) for (const z of [-0.2, 0.2]) part(ship, new CylinderGeometry(0.02, 0.02, 0.42, 6), "#8a5630", [x, -0.72, z]);
  for (const [x, color] of [[-0.22, "#f1dcb4"], [0.12, "#e6c48c"]]) { part(ship, new SphereGeometry(0.17, 14, 10), color, [x, -0.78, 0.02], { scale: [1, 1.05, 0.9] }); part(ship, new ConeGeometry(0.07, 0.13, 10), color, [x, -0.58, 0.02], { turn: [Math.PI, 0, 0] }); }
  // tied to a post, with the day's letters in a box
  const len = 1.62; part(g, new CylinderGeometry(0.014, 0.014, len, 6), "#8a5630", [0.02, 0.72 + len / 2 - 0.25, -0.32], { turn: [0.36, 0, 0] });
  part(g, new CylinderGeometry(0.09, 0.11, 0.62, 12), "#6d4327", [0, 0.31, -0.6]); part(g, new SphereGeometry(0.12, 12, 8), "#ffc02e", [0, 0.66, -0.6]);
  if (!(await put(land, g))) return null;
  return { thing: { id: "life:airmail", at: [at[0] - 1.3, at[1] + 0.2], stand: at, radius: 1.7, priority: 1, icon: "letter", label: "Air mail", action: "Read the postcard", run: () => postcard() } };
}
export function postcard(day = app.today()) {
  const p = card(day), s = Sheet(el("div.li-postcard", el("img", { src: app.asset(`flags/${p.code}.png`), alt: "" }), el("p.lead", `Greetings from ${p.city}!`), el("p", p.line)), { title: `Air mail from ${p.name}`, width: 440 });
  s.body.append(Button("Thank you", () => s.close(), { wide: true, kind: "main" })); return s;
}

/* ---------- the birthday cake ---------- */
export async function cake(land, pet) {
  const c = land.ctx, me = world.actor("player")?.at || [0, 1], things = land.out().filter((p) => p.x !== undefined);
  const roomy = (x, z) => c.free(x, z, 0.62) && !things.some((p) => Math.hypot(p.x - x, p.z - z) < 1) && Object.values(world.engine.spots).every((s) => Math.hypot(s.at[0] - x, s.at[1] - z) > 1.1);
  const spots = []; for (let x = -3.6; x <= 3.6; x += 0.4) for (let z = -3; z <= 3.2; z += 0.4) if (roomy(x, z)) spots.push([x, z]);
  const at = spots.sort((a, b) => Math.hypot(a[0] - 1.4, a[1] + 0.4) - Math.hypot(b[0] - 1.4, b[1] + 0.4)).find(([x, z]) => { const n = c.nav.nearest(x - 0.85, z + 0.5, me); return n && Math.hypot(n[0] - x + 0.85, n[1] - z - 0.5) < 0.35; }); if (!at) return null;
  const g = new Group(), y0 = c.height(...at) || 0, s = ((app.S.life ||= {}).events ||= {}), mark = app.today() + pet.id; g.position.set(at[0], y0, at[1]);
  part(g, new CylinderGeometry(0.5, 0.58, 0.6, 28), "#ff9dba", [0, 0.3, 0]); part(g, new CylinderGeometry(0.52, 0.52, 0.05, 28), "#fff3f6", [0, 0.62, 0]); // a small round table with a cloth
  part(g, new CylinderGeometry(0.4, 0.42, 0.03, 28), "#ffffff", [0, 0.66, 0], { kind: "gloss" });
  part(g, new CylinderGeometry(0.31, 0.31, 0.2, 28), "#f7c9a0", [0, 0.77, 0]); part(g, new TorusGeometry(0.3, 0.035, 8, 28), "#ff5f92", [0, 0.87, 0], { turn: [Math.PI / 2, 0, 0] }); part(g, new CylinderGeometry(0.31, 0.31, 0.03, 28), "#ff8fb1", [0, 0.88, 0]);
  part(g, new CylinderGeometry(0.2, 0.2, 0.16, 28), "#fff3df", [0, 0.97, 0]); part(g, new TorusGeometry(0.19, 0.03, 8, 28), "#ff5f92", [0, 1.05, 0], { turn: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; part(g, new SphereGeometry(0.035, 10, 8), "#e8274f", [Math.sin(a) * 0.25, 0.92, Math.cos(a) * 0.25]); }
  const lit = new Group(); lit.position.copy(g.position); [0, 1, 2, 3].forEach((i) => { const a = (i * Math.PI) / 2 + 0.4, x = Math.sin(a) * 0.1, z = Math.cos(a) * 0.1; part(g, new CylinderGeometry(0.014, 0.014, 0.13, 8), ["#4f9dff", "#ffc02e", "#4fc37a", "#ff4f9a"][i], [x, 1.12, z]); const f = part(lit, new SphereGeometry(0.026, 10, 8), "#ffd35c", [x, 1.22, z], { scale: [1, 1.7, 1], kind: "glow" }); f.castShadow = false; });
  if (!(await put(land, g))) return null;
  lit.visible = s.blown !== mark; c.root.add(lit); land.offs.push(() => lit.removeFromParent()); c.nav.block?.("life:cake", [[at[0], at[1], 0.5]]); c.dirty();
  const [en, es] = pet.name;
  return { thing: { id: "life:cake", at: [at[0], at[1]], stand: [at[0] - 0.85, at[1] + 0.5], radius: 1.4, height: 1.5, priority: 2, icon: "gift", label: () => T([`${en}'s birthday cake`, `El pastel de cumpleaños (${es})`]), action: () => T(lit.visible ? ["Make a wish", "Pedir un deseo"] : ["Light the candles", "Encender las velas"]),
    run() {
      lit.visible = !lit.visible; world.engine?.wake(); const who = world.actor("player"), pal = world.actor("pet");
      if (lit.visible) return delete s.blown, save(); s.blown = mark; save();
      who?.play?.("cheer"); if (!app.calm()) { pal?.play?.("hop"); } app.toast(T([`Happy birthday, ${en.toLowerCase()}!`, `¡Feliz cumpleaños!`]), { icon: "gift" });
    } } };
}
