// The three things that point the way: one pin over a thing, a trail to the goal, a ring where you tapped.
import { CircleGeometry, Color, DoubleSide, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, RingGeometry, ShaderMaterial, Vector2, Vector3 } from "three";

const GAP = 0.85, DOTS = 16;
export class Guide {
  constructor(scene) {
    this.color = new Color("#ffffff"); this.accent = new Color("#e8417a");
    // Pin: a rounded drop with a white collar, always drawn on top so nothing hides it.
    const drop = [[0, 0], [0.05, 0.05], [0.19, 0.25], [0.235, 0.4], [0.2, 0.55], [0.1, 0.63], [0, 0.65]].map(p => new Vector2(...p));
    const mk = (points, k) => new LatheGeometry(points.map(p => new Vector2(p.x * k, (p.y - 0.34) * k + 0.34)), 20);
    this.pin = new Mesh(mk(drop, 1), new ShaderMaterial({
      uniforms: { c: { value: this.accent }, on: { value: 0 } }, transparent: true, depthTest: false,
      vertexShader: "varying vec3 n; varying float y; void main(){ n = normalize(normalMatrix * normal); y = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: "uniform vec3 c; uniform float on; varying vec3 n; varying float y; void main(){ float e = smoothstep(.36, .5, n.z); float l = .82 + .24 * n.y + .2 * smoothstep(.9, 1., dot(n, normalize(vec3(-.3, .6, .75)))); gl_FragColor = linearToOutputTexel(vec4(mix(vec3(1.), c * l, e), on)); }",
    }));
    this.pin.renderOrder = 60; this.pin.frustumCulled = false;
    this.pop = 0; this.at = null; this.shown = null;
    const flat = { transparent: true, depthWrite: false, side: DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 };
    this.dots = new InstancedMesh(new CircleGeometry(0.13, 16).rotateX(-Math.PI / 2), new MeshBasicMaterial({ ...flat, opacity: 0.85 }), DOTS);
    this.dots.frustumCulled = false; this.dots.renderOrder = 30; this.dots.count = 0;
    this.ring = new Mesh(new RingGeometry(0.24, 0.33, 32).rotateX(-Math.PI / 2), new MeshBasicMaterial({ ...flat, opacity: 0 }));
    this.ring.renderOrder = 30; this.ring.visible = false; this.life = 0;
    for (const o of [this.pin, this.dots, this.ring]) { o.raycast = () => {}; scene.add(o); }
    this.path = null; this.goal = null; this.m = new Matrix4(); this.v = new Vector3();
  }
  /** Theme colours from the design tokens. */
  tint(accent) { this.accent.set(accent); }
  tapped(x, y, z) { this.ring.position.set(x, y + 0.03, z); this.life = 1; this.ring.visible = true; }
  setGoal(at) { this.goal = at; this.path = null; this.last = null; if (!at) this.dots.count = 0; }
  update(dt, { nav, player, pin, cam, reduce, hide }) {
    // Ring: grows a little and goes.
    if (this.life > 0) {
      this.life -= dt * 1.8; const k = 1 - Math.max(0, this.life);
      this.ring.scale.setScalar(reduce ? 1 : 0.7 + 0.55 * (1 - (1 - k) ** 3)); this.ring.material.opacity = Math.max(0, this.life) * 0.9; this.ring.visible = this.life > 0;
    }
    // Pin: pops up when it moves to something new, then stays still.
    const key = pin && !hide ? pin.key : null;
    if (key !== this.shown && (this.pop <= 0.01 || this.shown === null)) { this.shown = key; this.pop = 0; }
    const want = key !== null && key === this.shown ? 1 : 0;
    this.pop += (want - this.pop) * (1 - Math.exp(-(want ? 11 : 22) * dt)); if (Math.abs(want - this.pop) < 0.003) this.pop = want;
    if (want && pin) this.at = pin.at;
    this.pin.visible = this.pop > 0.01 && !!this.at;
    if (this.pin.visible) {
      const d = cam.position.distanceTo(this.v.set(...this.at)), s = Math.max(0.75, Math.min(1.9, d / 17)); // about the same size at any zoom
      this.pin.position.set(this.at[0], this.at[1] + (reduce ? 0 : (1 - this.pop) * -0.3), this.at[2]);
      this.pin.scale.setScalar(s * (reduce ? 1 : 0.4 + 0.6 * this.pop)); this.pin.rotation.y = Math.atan2(cam.position.x - this.at[0], cam.position.z - this.at[2]);
      this.pin.material.uniforms.on.value = Math.min(1, this.pop * 1.3);
    }
    // Trail: dots stand still on the ground; walking picks them up one by one.
    if (!this.goal || hide) { this.dots.count = 0; return; }
    const p = player.at; this.wait = (this.wait || 0) - dt;
    const strayed = !this.path || this.#off(p) > 1.1;
    if (strayed && this.wait <= 0) { this.wait = 0.35; const route = nav.path(p, this.goal); this.path = route.length ? [p, ...route] : null; }
    if (!this.path) { this.dots.count = 0; return; }
    // Measured back from the goal, so dots don't slide when she moves.
    const pts = this.path; let left = 0; const lens = [];
    for (let i = pts.length - 1; i > 0; i--) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); lens[i] = l; left += l; }
    const { s: along } = this.#project(p), from = left - along; let n = 0;
    for (let k = Math.floor((from - 0.9) / GAP); k >= 1 && n < DOTS; k--) {
      let s = left - k * GAP, i = 1; while (i < pts.length - 1 && s > lens[i]) { s -= lens[i]; i++; }
      const t = Math.min(1, s / (lens[i] || 1)), x = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, z = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t;
      const fade = Math.min(1, (from - k * GAP - 0.9) / 0.6) * (1 - Math.max(0, (n - 7) / (DOTS - 7)));
      this.m.makeScale(fade, 1, fade).setPosition(x, nav.height(x, z) + 0.035, z); this.dots.setMatrixAt(n++, this.m);
    }
    this.dots.count = n; this.dots.instanceMatrix.needsUpdate = true;
  }
  #project([x, z]) {
    let best = { d: Infinity, s: 0 }, s = 0; const p = this.path;
    for (let i = 1; i < p.length; i++) {
      const [ax, az] = p[i - 1], dx = p[i][0] - ax, dz = p[i][1] - az, l = Math.hypot(dx, dz) || 1e-6, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (l * l))), d = Math.hypot(x - ax - dx * t, z - az - dz * t);
      if (d < best.d) best = { d, s: s + t * l }; s += l;
    }
    return best;
  }
  #off(p) { return this.path ? this.#project(p).d : Infinity; }
}
