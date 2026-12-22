/* What moves because a hand touched it, and what the tide brought. The farms, the furniture and everything put out are drawn by the
   places themselves (world/places/home.js and house.js); this takes loose copies out of the same model files for the half second that
   a tomato jumps into the basket, and bakes today's finds into the picture. */
import { Group, Matrix4, Mesh, Quaternion, SphereGeometry, Vector3 } from "three";
import { merge } from "../../world/engine/batch.js";
import { material } from "../../world/engine/paint.js";
import { library, single } from "../../world/places/scatter.js";
import { app } from "../kit.js";

/* v90's shapes for what lies on the beach, with their colours. */
export const FIND = { scallop: ["fan", "#ff807e"], sand_dollar: ["fan", "#ffebbd"], conch: ["spiral", "#ffaca1"], cowrie: ["pearl", "#fcc187"], sea_glass: ["gem", "#54e1c4"], driftwood: ["branch", "#bc834c"], sea_star: ["star", "#ff764a"], moon_snail: ["spiral", "#acbeff"], olive: ["spiral", "#eabb7c"], cockle: ["fan", "#ffa9d6"], clam: ["fan", "#cac4fc"], abalone: ["fan", "#7adace"], urchin: ["pearl", "#b791d4"], crab_molt: ["claw", "#ff8560"], sea_bean: ["pearl", "#c08352"], nautilus: ["spiral", "#ffd67a"], bottle: ["bottle", "#6cd6ab"], coral: ["branch", "#ff747e"], pearl: ["pearl", "#fffafa"], purple_snail: ["spiral", "#c47df8"] };
const UP = new Vector3(0, 1, 0), m4 = new Matrix4(), q = new Quaternion(), v = new Vector3(), s3 = new Vector3();

export class Models {
  constructor(ctx, engine) { this.ctx = ctx; this.engine = engine; this.gone = false; ctx.onClose(() => { this.gone = true; }); }
  one(file, name) { return single(this.ctx, library(file), name).catch(() => null); }

  /* ---------- today's finds, standing still: [{ name, color, object, at: [x, y, z], turn, scale }] ---------- */
  async finds(list) {
    const turn = this.turn = (this.turn || 0) + 1, parts = [], shapes = await library(app.asset("world/life/collect-3d.glb"));
    for (const t of list) {
      const o = t.object || shapes.get(t.name)?.clone(true); if (!o) continue;
      if (!t.object) { o.position.set(0, 0, 0); o.updateMatrixWorld(true); }
      m4.compose(v.set(...t.at), q.setFromAxisAngle(UP, t.turn || 0), s3.setScalar(t.scale ?? 1));
      o.traverse((c) => { if (!c.isMesh) return; const m = new Mesh(c.geometry, t.color ? material({ color: t.color }) : c.material); m.matrixWorld.multiplyMatrices(m4, c.matrixWorld); parts.push({ mesh: m }); });
    }
    const meshes = parts.length ? await merge(parts, { cell: 30 }) : []; // small and few: larger pieces, fewer draws
    if (this.gone || turn !== this.turn) return meshes.forEach((m) => m.geometry.dispose());
    const old = this.shown || []; this.shown = meshes;
    this.engine.fixed = this.engine.fixed.filter((m) => !old.includes(m)).concat(meshes);
    for (const m of old) { m.removeFromParent(); m.geometry.dispose(); }
    if (meshes.length) this.ctx.root.add(...meshes); this.ctx.dirty();
  }
  /* Loose earth: something is down there. */
  mound(at, turn) {
    this.ball ||= new SphereGeometry(1, 12, 4, 0, Math.PI * 2, 0, Math.PI / 2); // only what is above the ground
    const out = [];
    for (const [x, z, r, h, c] of [[0, 0, 0.46, 0.17, "#a8764f"], [0.3, 0.16, 0.2, 0.12, "#8f6040"], [-0.3, 0.2, 0.16, 0.1, "#b98a5e"], [-0.12, -0.34, 0.15, 0.09, "#8f6040"], [0.05, 0.02, 0.2, 0.22, "#b98a5e"]]) {
      const m = new Mesh(this.ball, material({ color: c })); m.position.set(x, 0.01, z); m.scale.set(r, h, r); m.updateMatrixWorld(); out.push({ object: m, at, turn });
    }
    return out;
  }

  /* ---------- for a moment ---------- */
  /* how(u 0..1, group) places it; it is gone afterwards. Resolves when it is over. */
  async move(file, name, at, turn, seconds, how) {
    const o = await this.one(file, name); if (!o || this.gone) return;
    const g = new Group(); o.position.set(0, 0, 0); g.add(o); g.position.set(...at); g.rotation.y = turn || 0; how(0, g); this.ctx.root.add(g);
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
}
