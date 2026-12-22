/* Fishing where the pier really is: she stands at the edge with the rod in her hand, her companion sits beside her, and the fish are dark
   shapes under the real water. screens/fishing.js plays the game (games/line.js) and calls draw(g) for every picture; nothing is decided here.
   open(signal) -> null without 3D, else { draw(g, tension, dt), fresh(url), land(), end() } */
import { BufferAttribute, BufferGeometry, Color, CylinderGeometry, Group, InstancedMesh, Matrix4, Mesh, PlaneGeometry, RingGeometry, Shape, ShapeGeometry, SphereGeometry, SRGBColorSpace, TextureLoader, Vector3 } from "three";
import { app } from "../kit.js";
import { ECO } from "../eco.js";
import world from "../../world/index.js";
import { BONES } from "../../world/actors/anim.js";
import { material } from "../../world/engine/paint.js";

const SPOTS = ["fishing", "pier", "dock"], SEA = 0.035, UP = new Vector3(0, 1, 0), m4 = new Matrix4();
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (u) => u * u * (3 - 2 * u);

/* A thin bending rod or line: a tube through points that moves every picture. */
class Tube {
  constructor(n, sides, mat, color) {
    this.n = n; this.sides = sides; const v = (n + 1) * sides, idx = []; this.pos = new Float32Array(v * 3); this.nor = new Float32Array(v * 3);
    for (let i = 0; i < n; i++) for (let k = 0; k < sides; k++) { const a = i * sides + k, b = i * sides + (k + 1) % sides; idx.push(a, b, a + sides, b, b + sides, a + sides); }
    const g = this.geo = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(this.pos, 3)); g.setAttribute("normal", new BufferAttribute(this.nor, 3)); g.setIndex(idx);
    if (color) { const c = new Float32Array(v * 3), q = new Color(); for (let i = 0; i <= n; i++) { q.set(color(i / n)); for (let k = 0; k < sides; k++) q.toArray(c, (i * sides + k) * 3); } g.setAttribute("color", new BufferAttribute(c, 3)); }
    this.mesh = new Mesh(g, mat); this.mesh.frustumCulled = false; this.a = new Vector3(); this.b = new Vector3(); this.t = new Vector3(); this.p = new Vector3();
  }
  set(at, radius) {
    const { n, sides, pos, nor, a, b, t, p } = this;
    for (let i = 0; i <= n; i++) {
      at(Math.min(1, i / n + 0.01), t); at(Math.max(0, i / n - 0.01), p); t.sub(p).normalize(); at(i / n, p); a.crossVectors(t, Math.abs(t.y) > 0.95 ? SIDE : UP).normalize(); b.crossVectors(a, t);
      const r = radius(i / n);
      for (let k = 0; k < sides; k++) { const w = (k / sides) * Math.PI * 2, c = Math.cos(w), s = Math.sin(w), o = (i * sides + k) * 3; for (const [j, x] of ["x", "y", "z"].entries()) { nor[o + j] = a[x] * c + b[x] * s; pos[o + j] = p[x] + nor[o + j] * r; } }
    }
    this.geo.attributes.position.needsUpdate = this.geo.attributes.normal.needsUpdate = true;
  }
}
const SIDE = new Vector3(1, 0, 0);
function silhouette() {
  const s = new Shape(); s.moveTo(0.5, 0); s.bezierCurveTo(0.36, 0.2, 0, 0.24, -0.26, 0.06); s.lineTo(-0.5, 0.22); s.quadraticCurveTo(-0.42, 0, -0.5, -0.22); s.lineTo(-0.26, -0.06); s.bezierCurveTo(0, -0.24, 0.36, -0.2, 0.5, 0);
  const g = new ShapeGeometry(s, 8); g.rotateX(-Math.PI / 2); return g; // its nose points to +x, flat on the water
}

export async function open(signal) {
  if (world.flat) return null;
  // Another screen may still be opening its own island behind us: wait for that one, and fish there if it has a pier.
  const here = () => world.engine?.live && world.place && world.place !== "house" && world.place !== "sea" && SPOTS.some((n) => world.engine.spots[n]);
  for (let i = 0; i < 4 && !here(); i++) { try { await (world.place && !world.engine?.live ? world.open(world.place) : world.open("home", { at: "pier" })); } catch (e) { if (i > 1) return null; } if (signal.aborted || world.flat) return null; }
  if (!here()) return null;
  const E = world.engine, c = E.ctx, me = world.actor("player"), name = SPOTS.find((n) => E.spots[n]), s = E.spots[name]; if (!me || !s) return null;
  await me.ready; if (signal.aborted) return null;
  const [px, pz] = s.at, l = world.place === "home" ? [px - 0.5, pz + 2] : s.look || [px, pz + 2], d0 = Math.hypot(l[0] - px, l[1] - pz) || 1, dx = (l[0] - px) / d0, dz = (l[1] - pz) / d0, qx = dz, qz = -dx; // out to sea, and across
  let edge = 0; while (edge < 4 && c.height(px + dx * edge, pz + dz * edge) > 0.12) edge += 0.25;
  const calm = app.calm(), wide = innerWidth > innerHeight, NEAR = edge + 1, FAR = NEAR + (wide ? 3.2 : 3.5), deck = c.height(px, pz) || 0;

  /* ---------- she and her companion ---------- */
  world.resume("screen"); world.inset({}); world.freeze(true); world.hush();
  const turn = Math.atan2(dx, dz), put = (a, x, z, h) => { const w = a.walker; w.halt(); w.place ? w.place(x, z, h) : 0; w.x = x; w.z = z; w.vx = w.vz = w.speed = 0; w.aim = null; w.heading = h; if (a.m) a.m.speed = 0; a.sync(); };
  put(me, px, pz, turn); me.model?.hold?.("fish");
  const pal = ECO().pets?.active && world.actor("pet"), lead = pal?.leader;
  if (pal) { pal.follow(null); const beside = [[0.85, -0.25], [-0.85, -0.25], [0.7, -0.75], [-0.7, -0.75], [0.5, -1.1]].map(([k, f]) => [px + qx * k + dx * f, pz + qz * k + dz * f]), at = beside.find(([x, z]) => c.height(x, z) > 0.1 && c.free(x, z, 0.12)) || beside[3]; put(pal, at[0], at[1], turn); pal.model?.hold?.("sit", {}); }
  // seen from the water, a little from the side: her face, the rod, and the island behind her
  const side = Math.abs(turn) < 0.5 ? (wide ? 26 : 15) : -Math.sign(turn) * (wide ? 34 : 20), yaw = (turn * 180) / Math.PI + side, mid0 = edge + (wide ? 2.5 : 1.25);
  world.look({ at: [px + dx * mid0, 0.55, pz + dz * mid0], dist: wide ? 9.8 : 7.5, pitch: wide ? 32 : 31, yaw, ms: 10 });

  /* ---------- rod, line, float, fish ---------- */
  const g = new Group(); g.name = "fishing"; c.root.add(g);
  const gold = !!ECO().inv.golden_rod, rod = new Tube(14, 7, material({ vertexColors: true, kind: "gloss", actor: true }), (u) => (u < 0.16 ? "#d9a066" : u < 0.19 ? "#fff3df" : gold ? "#ffc02e" : u > 0.9 ? "#fff3df" : "#c2185b")), line = new Tube(18, 4, material({ color: "#ffffff", kind: "flat" }));
  const reel = new Mesh(new CylinderGeometry(0.075, 0.075, 0.07, 14), material({ color: gold ? "#fff3df" : "#ffd35c", kind: "gloss", actor: true }));
  const float = new Group(), ball = new SphereGeometry(0.15, 18, 12), top = new Mesh(new SphereGeometry(0.153, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), material({ color: "#e8274f", kind: "gloss", actor: true })), stick = new Mesh(new CylinderGeometry(0.018, 0.018, 0.2, 6), material({ color: "#e8274f", actor: true })); stick.position.y = 0.22;
  float.add(new Mesh(ball, material({ color: "#fffaf0", kind: "gloss", actor: true })), top, stick);
  g.add(rod.mesh, line.mesh, reel, float);
  const shadeGeo = silhouette(), fish = [0, 1].map((i) => { const m = new Mesh(shadeGeo, material({ color: "#0c2f52", kind: "flat", opacity: 0.45 }).clone()); m.material.kind = "flat"; m.renderOrder = 12; m.position.y = SEA; g.add(m); return { m, x: 0, z: 0, a: i * 2, on: 0 }; });
  const ringGeo = new RingGeometry(0.86, 1, 40).rotateX(-Math.PI / 2), ringOf = (color) => { const m = new Mesh(ringGeo, material({ color, kind: "flat", opacity: 0.9 }).clone()); m.material.kind = "flat"; m.renderOrder = 13; m.position.y = SEA + 0.01; m.visible = false; g.add(m); return m; };
  const rings = [0, 1, 2, 3].map(() => ({ m: ringOf("#ffffff"), t: 9 })), aim = ringOf("#ffd35c"), hole = new Mesh(new RingGeometry(0, 0.86, 40).rotateX(-Math.PI / 2), material({ color: "#ffffff", kind: "flat", opacity: 0.25 }).clone()); hole.material.kind = "flat"; hole.renderOrder = 12; aim.add(hole);
  const dropN = 14, drops = new InstancedMesh(new SphereGeometry(0.05, 8, 6), material({ color: "#dff6ff", kind: "gloss", actor: true }), dropN), bits = Array.from({ length: dropN }, () => ({ t: 9, p: new Vector3(), v: new Vector3() })); drops.frustumCulled = false; g.add(drops);
  const catchMat = material({ color: "#ffffff", kind: "flat", opacity: 0.999 }).clone(); catchMat.color.setRGB(1.6, 1.5, 1.45); const prize = new Mesh(new PlaneGeometry(1, 1), catchMat); prize.visible = false; prize.renderOrder = 40; g.add(prize);
  let tex = null, leap = -1, ringed = 0, was = "", bend = 0, back = 0, clock = 0, over = false;
  const bones = []; me.model?.object?.traverse((o) => { if (o.skeleton && !bones.length) bones.push(...o.skeleton.bones); }); const fore = bones[BONES.indexOf("foreR")];
  const hand = new Vector3(), tip = new Vector3(), mid = new Vector3(), end = new Vector3(), spot = new Vector3(), grip = new Vector3();
  const place = (u, across = 0, y = SEA, to = new Vector3()) => to.set(px + dx * (NEAR + (FAR - NEAR) * u) + qx * across, y, pz + dz * (NEAR + (FAR - NEAR) * u) + qz * across);
  const curve = (a, b, m) => (u, o) => o.set((1 - u) * (1 - u) * a.x + 2 * u * (1 - u) * m.x + u * u * b.x, (1 - u) * (1 - u) * a.y + 2 * u * (1 - u) * m.y + u * u * b.y, (1 - u) * (1 - u) * a.z + 2 * u * (1 - u) * m.z + u * u * b.z);
  const ripple = (p, size = 1) => { const r = rings.reduce((a, b) => (a.t > b.t ? a : b)); r.t = 0; r.s = size; r.m.position.set(p.x, SEA + 0.01, p.z); };
  const splash = (p, n, up = 2.6) => { if (calm) return; for (const b of bits) { if (b.t < 0.9 || n-- <= 0) continue; const a = Math.random() * 6.283, v = 0.4 + Math.random() * 0.9; b.t = 0; b.p.set(p.x, SEA, p.z); b.v.set(Math.cos(a) * v, up * (0.6 + Math.random() * 0.6), Math.sin(a) * v); } };

  function draw(game, tension, dt) {
    if (over) return; clock += dt; const ph = game?.phase, t = game?.t || 0, still = calm ? 0 : 1;
    const show = !!game; rod.mesh.visible = line.mesh.visible = reel.visible = float.visible = show;
    if (ph !== was) { if (ph === "wait" && was === "fly") { ripple(end, 0.7); splash(end, 6, 1.7); } if (ph === "bite") { splash(end, 8); ringed = 0; } if (ph === "away") { ripple(end, 1.2); splash(end, 8); } if (ph === "ready" || ph === "swing") leap = -1; was = ph; }
    if (show) {
      // the rod: from her right hand, up and out; back over her shoulder to swing, bending down when something pulls
      if (fore) { fore.updateWorldMatrix(true, false); grip.set(0, -0.13, 0.02).applyMatrix4(fore.matrixWorld); } else grip.set(px, deck + 0.75, pz);
      hand.copy(grip);
      const want = ph === "swing" ? 0.35 + 0.75 * game.swing : ph === "fly" ? -0.45 * (1 - clamp(t / 0.5)) : ph === "play" ? 0.16 : 0, pull = ph === "play" ? 0.25 + tension * 0.9 : ph === "bite" ? 0.35 : ph === "wait" ? 0.06 + (game.dip || 0) * 0.16 : 0.03;
      const k = calm ? 1 : 1 - Math.exp(-14 * dt); back += (want - back) * k; bend += (pull - bend) * k;
      const up = 0.82 + back, L = 2.15, wob = still * (ph === "play" && game.running ? 0.05 * Math.sin(t * 31) : 0.012 * Math.sin(clock * 1.7));
      const out = (r, a, o) => o.set(hand.x + dx * r * Math.cos(a) + qx * -0.5 * r, hand.y + r * Math.sin(a), hand.z + dz * r * Math.cos(a) + qz * -0.5 * r);
      out(-0.3, up, grip); out(L, up - bend * 0.95 + wob, tip); out(L * 0.6, up + bend * 0.12, mid); rod.set(curve(grip, tip, mid), (u) => 0.036 - 0.026 * u); out(0.2, up, reel.position); reel.position.y -= 0.085; reel.rotation.set(0, turn, Math.PI / 2, "YXZ");
      // where the line ends
      const bob = still * Math.sin(clock * 2.1) * 0.02; let slack = 0.25;
      if (ph === "ready" || ph === "swing") { end.copy(tip); end.y -= 0.62; end.x += still * Math.sin(clock * 1.9) * 0.04 - dx * back * 0.2; slack = 0; }
      else if (ph === "fly") { const u = clamp(t / 0.55); place(game.cast, 0, SEA, spot); end.lerpVectors(tip, spot, u); end.y += Math.sin(u * Math.PI) * 1.4; slack = -0.5 * Math.sin(u * Math.PI); }
      else if (ph === "wait") { place(game.cast, 0, SEA + bob - (game.dip || 0) * 0.13, end); slack = 0.55; if (game.dip > 0.5 && !ringed) { ringed = 1; ripple(end, 0.55); } if (!game.dip) ringed = 0; }
      else if (ph === "bite") { place(game.cast, still * Math.sin(t * 26) * 0.07, SEA - 0.24, end); slack = 0; ringed -= dt; if (ringed <= 0) { ringed = 0.32; ripple(end, 1); splash(end, 3); } }
      else if (ph === "play") { place(game.cast * (1 - game.progress) - 0.12 * game.progress, still * (game.running ? Math.sin(t * 9) * 0.55 : Math.sin(t * 2.6) * 0.18), SEA, end); slack = game.held ? 0 : 0.35; ringed -= dt; if (ringed <= 0) { ringed = game.running ? 0.18 : 0.42; ripple(end, game.running ? 1.1 : 0.6); if (game.running) splash(end, 4); } }
      else if (ph === "away") slack = 0.4;
      float.visible = !["play", "land", "away"].includes(ph); float.position.copy(end); float.position.y += ph === "ready" || ph === "swing" ? -0.1 : 0.03; float.rotation.z = ph === "wait" ? 0.16 + bob * 2 : 0;
      line.mesh.visible = ph !== "land" && ph !== "away"; if (line.mesh.visible) { const to = spot.copy(end); if (float.visible) to.y += 0.24; mid.lerpVectors(tip, to, 0.5); mid.y -= slack; line.set(curve(tip, to, mid), () => (wide ? 0.0085 : 0.011)); }
      aim.visible = ph === "swing"; if (aim.visible) { place(game.swing, 0, SEA + 0.02, aim.position); const hit = game.shadows.some((f) => Math.abs(f.x - game.swing) < 0.1); aim.scale.setScalar(hit ? 0.72 : 0.5); }
    } else aim.visible = false;
    // the fish: two shapes lying in wait; the nearer one comes to the float, and it is the one on the line
    const pick = game?.shadows?.length ? game.shadows.reduce((b, f, i) => (Math.abs(f.x - game.cast) < Math.abs(game.shadows[b].x - game.cast) ? i : b), 0) : 0;
    fish.forEach((f, i) => {
      const sh = game?.shadows?.[i], m = f.m; f.on += ((sh && !["land"].includes(ph) && !(ph === "play" && i !== pick) && !(ph === "away" && t > 0.5) ? 1 : 0) - f.on) * Math.min(1, dt * 4); m.visible = f.on > 0.02; if (!sh || !m.visible) return;
      const hooked = i === pick && (ph === "play" || ph === "bite"), to = place(sh.x, (i ? -0.35 : 0.35) + still * Math.sin(clock * 0.5 + i * 2) * 0.5, SEA, spot); to.x += still * dx * Math.cos(clock * 0.7 + i) * 0.16; to.z += still * dz * Math.cos(clock * 0.7 + i) * 0.16;
      if (hooked) { to.copy(end); to.y = SEA; } else if (ph === "wait" && i === pick && game.near) { to.lerp(end, soft(clamp(t / Math.max(0.5, game.wait))) * 0.85); to.y = SEA; } else if (ph === "away" && i === pick) { place(1.6, 1.5, SEA, to); }
      if (m.userData.set !== sh) { m.userData.set = sh; f.x = to.x; f.z = to.z; }
      const q = hooked ? 1 : Math.min(1, dt * 3), vx = (to.x - f.x) * q, vz = (to.z - f.z) * q; f.x += vx; f.z += vz;
      const go = Math.hypot(vx, vz) > 0.0015 && !hooked ? Math.atan2(-vz, vx) : hooked ? Math.atan2(-(dz + qz * Math.sin(t * 9) * 0.5 * still), dx + qx * Math.sin(t * 9) * 0.5 * still) : f.a; let da = go - f.a; da = Math.atan2(Math.sin(da), Math.cos(da)); f.a += da * Math.min(1, dt * 5);
      m.position.set(f.x, SEA, f.z); m.rotation.y = f.a + still * Math.sin(clock * (hooked ? 14 : 3.2) + i) * 0.1; m.scale.setScalar(0.7 * sh.size + 0.35); m.material.opacity = 0.5 * f.on;
    });
    for (const r of rings) { r.t += dt; const u = r.t / 1.1; r.m.visible = u < 1; if (r.m.visible) { r.m.scale.setScalar((0.2 + 0.75 * Math.sqrt(u)) * r.s); r.m.material.opacity = 0.75 * (1 - u); } }
    bits.forEach((b, i) => { b.t += dt; const y = SEA + b.v.y * b.t - 5.2 * b.t * b.t, on = b.t < 0.9 && y > 0; m4.makeScale(on ? 1 : 0, on ? 1 : 0, on ? 1 : 0).setPosition(b.p.x + b.v.x * b.t, y, b.p.z + b.v.z * b.t); drops.setMatrixAt(i, m4); }); drops.instanceMatrix.needsUpdate = true;
    // it jumps out of the water into her arms
    prize.visible = leap >= 0 && !!tex; if (prize.visible) {
      leap += dt; const u = calm ? 1 : soft(clamp(leap / 0.75)); place(-0.1, 0, SEA, spot); mid.set(px + dx * 0.55, deck + 0.95, pz + dz * 0.55); prize.position.lerpVectors(spot, mid, u); prize.position.y += Math.sin(u * Math.PI) * 1.1;
      prize.quaternion.copy(E.rig.cam.quaternion); if (!calm) prize.rotateZ((1 - u) * 1.3 * Math.sin(leap * 14)); const w = 0.55 + 0.55 * u; prize.scale.set(w, w * tex.k, 1);
    }
    E.wake();
  }
  const api = {
    draw,
    /* The next fish's picture, fetched before it is needed. */
    fresh(url) { leap = -1; const old = tex; tex = null; old?.dispose(); if (me.model) { me.model.hold?.("fish"); } new TextureLoader().load(url, (x) => { if (over) return x.dispose(); x.colorSpace = SRGBColorSpace; x.k = x.image.height / x.image.width; catchMat.map = x; catchMat.needsUpdate = true; tex = x; }); },
    land() { leap = 0; ripple(end, 1.4); splash(end, 12, 3.4); if (!calm) { me.play("cheer"); pal?.play?.("hop"); } },
    end() {
      if (over) return; over = true; g.removeFromParent(); for (const x of [rod.geo, line.geo, ball, shadeGeo, ringGeo, reel.geometry, top.geometry, stick.geometry, hole.geometry, drops.geometry, prize.geometry, tex, catchMat]) x?.dispose?.(); for (const m of [...rings.map((r) => r.m), aim, hole, ...fish.map((f) => f.m)]) m.material.dispose(); drops.dispose();
      me.model?.hold?.(null); pal?.model?.hold?.(null); if (pal && lead) pal.follow(lead); world.freeze(false); world.look(null); E.wake();
    }
  };
  signal.addEventListener("abort", api.end); c.onClose(api.end);
  return api;
}
