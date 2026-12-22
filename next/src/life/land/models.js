/* The things of island life as models: what grows, what was put out, what the tide brought. Everything that stands still is baked
   into a few big draws with the engine's own merging; only what just changed moves, for half a second, because a hand touched it. */
import { CylinderGeometry, Euler, Group, Matrix4, Mesh, Quaternion, SphereGeometry, Vector3 } from "three";
import { merge } from "../../world/engine/batch.js";
import { material } from "../../world/engine/paint.js";
import { app } from "../kit.js";

const FILES = { crop: "world/farms.glb", item: "world/items.glb", find: "world/life/collect-3d.glb" };
const FLAT = ["picnic", "rug", "pondrug"]; // you walk over these
/* v90's shapes for what lies on the beach, with their colours. */
export const FIND = { scallop: ["fan", "#ff807e"], sand_dollar: ["fan", "#ffebbd"], conch: ["spiral", "#ffaca1"], cowrie: ["pearl", "#fcc187"], sea_glass: ["gem", "#54e1c4"], driftwood: ["branch", "#bc834c"], sea_star: ["star", "#ff764a"], moon_snail: ["spiral", "#acbeff"], olive: ["spiral", "#eabb7c"], cockle: ["fan", "#ffa9d6"], clam: ["fan", "#cac4fc"], abalone: ["fan", "#7adace"], urchin: ["pearl", "#b791d4"], crab_molt: ["claw", "#ff8560"], sea_bean: ["pearl", "#c08352"], nautilus: ["spiral", "#ffd67a"], bottle: ["bottle", "#6cd6ab"], coral: ["branch", "#ff747e"], pearl: ["pearl", "#fffafa"], purple_snail: ["spiral", "#c47df8"] };
const STAGE = { dead: "wilted" };
export const cropModel = (crop, stage) => `crop_${crop}_${STAGE[stage] || stage}`;

const m4 = new Matrix4(), q = new Quaternion(), e = new Euler(), v = new Vector3(), s3 = new Vector3();
export class Models {
  constructor(ctx, engine, host) { this.ctx = ctx; this.host = host; this.engine = engine; this.files = new Map(); this.sets = new Map(); this.moving = new Set(); this.gone = false; ctx.onClose(() => { this.gone = true; }); }
  async file(kind) {
    if (!this.files.has(kind)) this.files.set(kind, this.ctx.load(app.asset(FILES[kind])).then((g) => { const by = new Map(g.children.map((o) => [o.name, o])); this.ctx.onClose(() => {}); return by; }));
    return this.files.get(kind);
  }
  /* A copy of one model standing at the middle, sharing its shape. null when there is no such model. */
  async one(kind, name) {
    const h = this.host, file = h && { crop: h.CROPS, item: h.FURNITURE || h.THINGS }[kind];
    if (file) { const { library, single } = await import("../../world/places/scatter.js").catch(() => ({})); if (single) return single(this.ctx, library(file), name); }
    const o = (await this.file(kind)).get(name); if (!o) return null;
    const c = o.clone(true); c.position.set(0, 0, 0); c.updateMatrixWorld(true); return c;
  }
  /* Show a set of still things, in place of the set with the same name: [{ kind, name, at: [x, y, z], turn, scale, color, wet }] */
  async still(set, list) {
    const turn = (this.turns ||= {})[set] = (this.turns[set] || 0) + 1, parts = [];
    for (const t of list) {
      const o = t.object || await this.one(t.kind, t.name); if (!o) continue;
      m4.compose(v.set(...t.at), q.setFromEuler(e.set(t.tilt || 0, t.turn || 0, 0)), s3.setScalar(t.scale ?? 1));
      o.traverse((c) => { if (!c.isMesh) return; const m = new Mesh(c.geometry, t.color ? material({ color: t.color, vertexColors: false }) : c.material); m.matrixWorld.multiplyMatrices(m4, c.matrixWorld); parts.push({ mesh: m }); });
    }
    const meshes = parts.length ? await merge(parts) : [];
    if (this.gone || turn !== this.turns[set]) { meshes.forEach((m) => m.geometry.dispose()); return; }
    this.drop(set);
    this.sets.set(set, meshes); if (meshes.length) { this.ctx.root.add(...meshes); this.engine.fixed.push(...meshes); }
    this.ctx.dirty();
  }
  drop(set) {
    const old = this.sets.get(set); if (!old) return; this.sets.delete(set);
    this.engine.fixed = this.engine.fixed.filter((m) => !old.includes(m));
    for (const m of old) { m.removeFromParent(); m.geometry.dispose(); }
  }
  /* A model that moves for a moment. how(u 0..1, object) places it; it is gone afterwards. Resolves when it is over. */
  async move(kind, name, at, turn, seconds, how) {
    if (app.calm()) return;
    const o = await this.one(kind, name); if (!o || this.gone) return;
    const g = new Group(); g.add(this.ctx.paint(o)); g.position.set(...at); g.rotation.y = turn || 0; how(0, g); this.ctx.root.add(g);
    await this.run(seconds, (u) => how(u, g)); g.removeFromParent();
  }
  run(seconds, step) {
    return new Promise((done) => {
      let t = 0; const off = this.ctx.frame((dt) => { t += dt; const u = Math.min(1, t / seconds); step(u); this.engine.wake(); if (u >= 1) { off(); done(); } });
      this.ctx.onClose(done);
    });
  }
  /* A handful of drops: water on a plant, seeds, crumbs. */
  async drops(at, color, n = 9) {
    if (app.calm() || this.gone) return;
    const g = new Group(), geo = new SphereGeometry(0.055, 8, 6), mat = material({ color, kind: "gloss", actor: true }), list = [];
    for (let i = 0; i < n; i++) { const m = new Mesh(geo, mat), a = i * 2.4, r = 0.1 + 0.3 * Math.sqrt(i / n); m.position.set(Math.cos(a) * r, 1.1, Math.sin(a) * r); m.scale.setScalar(0.7 + (i % 3) * 0.3); g.add(m); list.push([m, (i % 4) * 0.09]); }
    g.position.set(...at); this.ctx.root.add(g);
    await this.run(0.75, (u) => { for (const [m, late] of list) { const k = Math.max(0, Math.min(1, (u - late) / 0.62)); m.position.y = 1.1 - k * k * 0.95; m.visible = k > 0 && k < 1; } });
    g.removeFromParent(); geo.dispose();
  }
  /* Dark, freshly watered earth. */
  wet(at, y = 0.02) { this.disc ||= new CylinderGeometry(0.4, 0.44, 0.03, 22); const m = new Mesh(this.disc, material({ color: "#6d4a3a" })); m.updateMatrixWorld(); return { object: m, at: [at[0], at[1] + y, at[2]] }; }
  /* Loose earth: something is down there. */
  mound(at, turn) {
    this.ball ||= new SphereGeometry(1, 20, 12); const out = [];
    for (const [x, z, r, h, c] of [[0, 0, 0.46, 0.17, "#a8764f"], [0.3, 0.16, 0.2, 0.12, "#8f6040"], [-0.3, 0.2, 0.16, 0.1, "#b98a5e"], [-0.12, -0.34, 0.15, 0.09, "#8f6040"], [0.05, 0.02, 0.2, 0.22, "#b98a5e"]]) {
      const m = new Mesh(this.ball, material({ color: c })); m.position.set(x, 0.01, z); m.scale.set(r, h, r); m.updateMatrixWorld(); out.push({ object: m, at, turn });
    }
    return out;
  }
}
export { FLAT };
