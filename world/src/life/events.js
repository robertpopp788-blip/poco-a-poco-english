// Island calendar decorations (life/events.js holds the calendar itself as window.POCO_LIFE_EVENTS).
// Each event that is on now, here, gets a few merged meshes: market stalls, the Friday fiesta in the
// Spanish plaza (lights, band, dancers, fireworks at 9 pm), the Sunday tournament at the home dock,
// full-moon glow and moths, meteor streaks, birthday cake and balloons, holiday lights, the ofrenda,
// posada piñata, bunting and New Year fireworks. Everything is procedural: no GLB to load.
import {
  AdditiveBlending, Box3, BoxGeometry, DataTexture, RGBAFormat, BufferAttribute, BufferGeometry, CircleGeometry, Color, ConeGeometry, CylinderGeometry,
  Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, Object3D, PlaneGeometry,
  Points, PointsMaterial, Raycaster, SphereGeometry, TorusGeometry, Vector3, DoubleSide
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const ISLANDS = new Set(["en", "geo", "es", "home", "house"]);
const tmp = new Object3D(), col = new Color(), up = new Vector3(0, 1, 0);

/* ---------- a small kit: coloured primitives merged into one mesh ---------- */
function kit() {
  const list = [];
  function put(g, c, x, y, z, o = {}) {
    if (o.s) g.scale(...(Array.isArray(o.s) ? o.s : [o.s, o.s, o.s]));
    if (o.rx) g.rotateX(o.rx);
    if (o.rz) g.rotateZ(o.rz);
    if (o.ry) g.rotateY(o.ry);
    g.translate(x, y, z);
    g.deleteAttribute("uv");
    const n = g.attributes.position.count, a = new Float32Array(n * 3);
    col.set(c);
    for (let i = 0; i < n; i++) { a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b; }
    g.setAttribute("color", new BufferAttribute(a, 3));
    list.push(g);
    return g;
  }
  return {
    list,
    box: (w, h, d, c, x, y, z, o) => put(new BoxGeometry(w, h, d), c, x, y, z, o),
    cyl: (rt, rb, h, c, x, y, z, o = {}) => put(new CylinderGeometry(rt, rb, h, o.seg || 8, 1, !!o.open), c, x, y, z, o),
    cone: (r, h, c, x, y, z, o = {}) => put(new ConeGeometry(r, h, o.seg || 8), c, x, y, z, o),
    ball: (r, c, x, y, z, o = {}) => put(new SphereGeometry(r, o.seg || 8, o.seg ? Math.ceil(o.seg / 2) + 1 : 6), c, x, y, z, o),
    ring: (r, t, c, x, y, z, o = {}) => put(new TorusGeometry(r, t, 5, o.seg || 12, o.arc || Math.PI * 2), c, x, y, z, o),
    plane: (w, h, c, x, y, z, o) => put(new PlaneGeometry(w, h), c, x, y, z, o),
    disc: (r, c, x, y, z, o = {}) => put(new CircleGeometry(r, o.seg || 12), c, x, y, z, o),
    // a hanging string between two points that sags in the middle
    rope(a, b, sag, c, r = .025) {
      const n = 8;
      for (let i = 0; i < n; i++) {
        const p = sagAt(a, b, sag, i / n), q = sagAt(a, b, sag, (i + 1) / n), d = q.clone().sub(p), len = d.length();
        const g = new CylinderGeometry(r, r, len, 4, 1, true);
        g.applyMatrix4(new Matrix4().lookAt(new Vector3(), d, up).multiply(new Matrix4().makeRotationX(Math.PI / 2)));
        put(g, c, (p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2);
      }
    },
    mesh(glow, o = {}) {
      if (!list.length) return null;
      const g = mergeGeometries(list.map((x) => (x.index ? x.toNonIndexed() : x)), false);
      list.forEach((x) => x.dispose());
      const m = new Mesh(g, glow ? new MeshBasicMaterial({ vertexColors: true, toneMapped: false, side: o.side, transparent: !!o.opacity, opacity: o.opacity ?? 1, depthWrite: !o.opacity })
        : new MeshLambertMaterial({ vertexColors: true, side: o.side }));
      m.castShadow = !glow && o.shadow !== false;
      m.receiveShadow = !glow;
      return m;
    }
  };
}
function sagAt(a, b, sag, u) { return new Vector3(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u - sag * 4 * u * (1 - u), a.z + (b.z - a.z) * u); }

const SKIN = ["#f1c7a5", "#c98d64", "#8d5a3b", "#e8b48f", "#a86d48"];
// A small villager: body, head, hair or hat. Returns kit parts already placed at (x, 0, z).
function person(k, x, z, o = {}) {
  const y = o.y || 0, s = o.s || 1;
  if (o.skirt) k.cone(.36 * s, .78 * s, o.body, x, y + .39 * s, z, { seg: 10 });
  else k.cyl(.2 * s, .24 * s, .74 * s, o.body, x, y + .37 * s, z, { seg: 8 });
  k.ball(.17 * s, o.skin || SKIN[0], x, y + .93 * s, z, { seg: 10 });
  if (o.hat === "sombrero") { k.cyl(.36 * s, .36 * s, .03 * s, o.hatc || "#e9c46a", x, y + 1.05 * s, z, { seg: 12 }); k.cone(.14 * s, .2 * s, o.hatc || "#e9c46a", x, y + 1.16 * s, z, { seg: 8 }); }
  else if (o.hat === "cap") { k.ball(.175 * s, o.hatc || "#2b59ff", x, y + 1.0 * s, z, { seg: 8, s: [1, .55, 1] }); k.box(.16 * s, .03 * s, .14 * s, o.hatc || "#2b59ff", x, y + .99 * s, z + .17 * s); }
  else k.ball(.18 * s, o.hair || "#3a2418", x, y + 1.0 * s, z - .02 * s, { seg: 8, s: [1, .7, 1] });
  return k;
}

/* ---------- fireworks: one Points pool, bursts of coloured sparks ---------- */
let sparkTex = null;
function spark() { // a soft round dot, made once
  if (sparkTex) return sparkTex;
  const n = 32, d = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const r = Math.hypot(x - n / 2 + .5, y - n / 2 + .5) / (n / 2), a = Math.max(0, 1 - r) ** 1.6, i = (y * n + x) * 4;
    d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = Math.round(a * 255);
  }
  sparkTex = new DataTexture(d, n, n, RGBAFormat);
  sparkTex.needsUpdate = true;
  return sparkTex;
}
function fireworks(ctx, centre, colors, height) {
  const N = 6, P = 56, pos = new Float32Array(N * P * 3), clr = new Float32Array(N * P * 3);
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(pos, 3));
  g.setAttribute("color", new BufferAttribute(clr, 3));
  const m = new Points(g, new PointsMaterial({ size: 1.5, map: spark(), alphaTest: .02, vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending, sizeAttenuation: true, toneMapped: false }));
  m.frustumCulled = false;
  m.renderOrder = 5;
  m.name = "events_fireworks";
  const shells = [...Array(N)].map((_, i) => ({ t: -i * .55, dur: 2.1, o: new Vector3(), v: [], c: new Color() }));
  const palette = (colors && colors.length ? colors : ["#ff4f9a", "#ffd23f", "#3ee0c8", "#8f7bff", "#ff8a3d", "#ffffff"]).map((c) => new Color(c));
  let on = false;
  function launch(s) {
    s.t = 0; s.dur = 1.8 + Math.random() * .8;
    const c = typeof centre === "function" ? centre() : centre;
    s.o.set(c.x + (Math.random() - .5) * 8, (typeof centre === "function" ? c.y : height) + Math.random() * 2.5, c.z + (Math.random() - .5) * 5);
    s.c.copy(palette[Math.floor(Math.random() * palette.length)]);
    s.v = [...Array(P)].map(() => new Vector3().randomDirection().multiplyScalar(2.2 + Math.random() * 1.6));
    ctx.sound("pop");
  }
  function tick(dt) {
    if (!on && shells.every((s) => s.t < 0 || s.t >= s.dur)) { m.visible = false; return; }
    m.visible = true;
    shells.forEach((s, i) => {
      s.t += dt;
      if (s.t >= s.dur && on) launch(s);
      const live = s.t >= 0 && s.t < s.dur, u = live ? s.t / s.dur : 1, fade = live ? (1 - u) * (1 - u) : 0;
      for (let j = 0; j < P; j++) {
        const k = (i * P + j) * 3, v = s.v[j];
        if (!v || !live) { clr[k] = clr[k + 1] = clr[k + 2] = 0; continue; }
        const e = 1 - Math.exp(-3 * s.t);
        pos[k] = s.o.x + v.x * e; pos[k + 1] = s.o.y + v.y * e - 1.1 * s.t * s.t; pos[k + 2] = s.o.z + v.z * e;
        const w = (j % 7 === 0 ? 1.4 : 1.15) * fade + (j % 7 === 0 ? .4 * (1 - u) : 0); // a few sparks stay white-hot
        clr[k] = s.c.r * w; clr[k + 1] = s.c.g * w; clr[k + 2] = s.c.b * w;
      }
    });
    g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true;
  }
  m.visible = false;
  return { obj: m, tick, set(v) { if (v && !on) shells.forEach((s, i) => { s.t = -i * .45; s.dur = 0; }); on = v; }, get on() { return on; }, burst() { const s = shells.find((x) => x.t < 0 || x.t >= x.dur) || shells[0]; launch(s); } };
}

/* ---------- the module ---------- */
export function install(ctx) {
  const E = window.POCO_LIFE_EVENTS;
  if (!E || !E.active || !ISLANDS.has(ctx.island)) return;
  const island = ctx.island, root = ctx.root, two = ctx.two, reduce = ctx.reduce;
  const here = new Group();
  here.name = "life_events";
  root.add(here);
  const ray = new Raycaster();
  const S = () => { const app = window.POCO_APP, st = app && app.S; if (!st) return {}; st.life = st.life || {}; return st.life.events = st.life.events || {}; };
  const groundY = (x, z) => {
    if (island === "house" || !ctx.ground || !ctx.ground.length) return 0;
    root.updateMatrixWorld();
    const p = root.localToWorld(new Vector3(x, 40, z));
    ray.set(p, new Vector3(0, -1, 0));
    const h = ray.intersectObjects(ctx.ground, true)[0];
    return h ? root.worldToLocal(h.point.clone()).y : 0;
  };
  const clear = (x, z) => !ctx.clear || ctx.clear(x, z);
  const dockLine = ctx.layout && ctx.layout.dock;
  const plazaC = new Vector3(0, 0, 0);
  // Points along the walk from the dock to the plaza: where stalls, petals and luminarias go.
  function alongDock(from, to, step) {
    if (!dockLine) return [];
    const a = new Vector3(dockLine[0][0], 0, dockLine[0][1]);
    const path = (ctx.route ? ctx.route(a, island === "home" || island === "house" ? a : plazaC) : []).map((p) => new Vector3(p.x, 0, p.z));
    if (!path.length || path[0].distanceTo(a) > .5) path.unshift(a);
    const out = [];
    let d = 0;
    for (let i = 1; i < path.length; i++) {
      const p = path[i - 1], q = path[i], seg = p.distanceTo(q);
      for (let t = Math.ceil(d / step) * step - d; t < seg; t += step) {
        const at = d + t;
        if (at >= from && at <= to) { const v = p.clone().lerp(q, t / seg); v.userData = { dir: q.clone().sub(p).normalize() }; out.push(v); }
      }
      d += seg;
    }
    return out;
  }

  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  // A point in the sky the camera can see: ahead of the player, a few metres up.
  const fwd = new Vector3();
  function skyAhead() {
    ctx.camera.getWorldDirection(fwd); fwd.y = 0; fwd.normalize();
    const p = ctx.player.position;
    return new Vector3(p.x + fwd.x * 8, groundY(p.x, p.z) + 3.6, p.z + fwd.z * 8);
  }
  const decor = new Map(); // uid -> { group, tick, dispose }
  let fw = null, fwUid = "", lastCheck = -1, list = [];

  /* ---------- builders, one per event ---------- */
  const B = {};

  B.market = () => {
    const g = new Group(), k = kit(), cols = [["#ff6b8b", "#fff3e0"], ["#3ec7b5", "#fff3e0"], ["#ffb703", "#fff3e0"], ["#7b6cff", "#fff3e0"]];
    const goods = [["#ff8a3d", "#ffd23f", "#7cc04a"], ["#e63946", "#ff8fab", "#ffd23f"], ["#8bc34a", "#ffeb3b", "#ff7043"], ["#b5651d", "#f4a261", "#e9c46a"]];
    const vendors = [], WORDS = [["Mangoes! Three for ten!", "¡Mangos! ¡Tres por diez!"], ["Fresh tomatoes and strawberries!", "¡Jitomates y fresas frescas!"],
      ["Limes, lemons and corn!", "¡Limones y elotes!"], ["Bread, still warm!", "¡Pan calientito!"]];
    // around the plaza, facing in, starting on the side the boats come from (the camera's side)
    const spots = [], dz = dockLine ? Math.sign(dockLine[0][1]) || 1 : 1;
    for (const r of [8.2, 9.4, 7.2]) for (let i = 0; i < 24 && spots.length < 4; i++) {
      const a = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (Math.PI / 12) + .5, q = new Vector3(Math.sin(a) * r, 0, Math.cos(a) * r * dz);
      const side = new Vector3(Math.cos(a), 0, -Math.sin(a) * dz).multiplyScalar(1);
      if (!clear(q.x, q.z) || !clear(q.x + side.x, q.z + side.z) || !clear(q.x - side.x, q.z - side.z) || !clear(q.x * 1.1, q.z * 1.1)) continue;
      if (!spots.every((o) => o.distanceTo(q) > 3.4)) continue;
      q.userData = { face: Math.atan2(-q.x, -q.z) }; spots.push(q);
    }
    spots.forEach((q, i) => {
      const y = groundY(q.x, q.z), [a, b] = cols[i % 4], sub = kit();
      sub.box(1.7, .7, .8, "#c98b52", 0, .35, 0);                   // counter
      for (const x of [-.8, .8]) for (const z of [-.36, .36]) sub.cyl(.04, .04, 1.9, "#8a5a33", x, .95, z);
      for (let j = 0; j < 6; j++) sub.box(.3, .05, 1.1, j % 2 ? b : a, -.75 + j * .3, 1.92, 0, { rx: -.22 }); // striped awning
      goods[i % 4].forEach((c, j) => { for (let m = 0; m < 4; m++) sub.ball(.09, c, -.55 + j * .55 + (m % 2) * .14 - .07, .77 + (m > 1 ? .1 : 0), -.1 + (m % 2) * .14, { seg: 6 }); });
      sub.box(.42, .26, .3, "#d9a066", .55, .13, .62); sub.box(.42, .26, .3, "#d9a066", -.6, .13, .66);
      const st = sub.mesh();
      st.position.set(q.x, y, q.z); st.rotation.y = q.userData.face;
      g.add(st);
      const vk = person(kit(), 0, 0, { body: ["#e76f51", "#2a9d8f", "#f4a261", "#8e7dbe"][i % 4], skin: SKIN[i % 5], hat: i % 2 ? "sombrero" : "", skirt: i % 2 === 0 }).mesh();
      const back = new Vector3(0, 0, -.85).applyAxisAngle(up, q.userData.face);
      const v = ctx.npc(vk, { name: "vendor", label: "", at: [q.x + back.x, q.z + back.z], yaw: q.userData.face, height: 1.2, range: 4,
        onTap: (n) => { ctx.sound("hello"); ctx.say(n, two(...WORDS[i % 4]), 3200); } });
      v.position.y = y;
      vendors.push(v);
      ctx.tap(st, () => { ctx.sound("tap"); ctx.say(v, two(...WORDS[(i + 1) % 4]), 3000); });
    });
    return { group: g, dispose: () => vendors.forEach((v) => v.dispose()) };
  };

  // String lights from the kiosk roof out over the plaza. Bulb colours twinkle when motion is allowed.
  function lights(g, centre, top, n, len, colors, tw = true) {
    const bulbs = [], k = kit();
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + .3, end = new Vector3(centre.x + Math.sin(a) * len, 2.5, centre.z + Math.cos(a) * len);
      if (!clear(end.x, end.z)) end.lerp(centre, .2);
      const start = new Vector3(centre.x + Math.sin(a) * .9, top, centre.z + Math.cos(a) * .9);
      k.cyl(.05, .06, 2.5, "#6b4a3a", end.x, groundY(end.x, end.z) + 1.25, end.z);
      end.y += groundY(end.x, end.z);
      k.rope(start, end, .55, "#3b3b3b", .018);
      for (let j = 1; j < 9; j++) bulbs.push(sagAt(start, end, .55, j / 9).add(new Vector3(0, -.08, 0)));
    }
    g.add(k.mesh(false, { shadow: false }));
    const m = new InstancedMesh(new SphereGeometry(.075, 6, 4), new MeshBasicMaterial({ toneMapped: false }), bulbs.length);
    bulbs.forEach((p, i) => { tmp.position.copy(p); tmp.updateMatrix(); m.setMatrixAt(i, tmp.matrix); m.setColorAt(i, col.set(colors[i % colors.length])); });
    m.name = "events_bulbs";
    g.add(m);
    const base = bulbs.map((_, i) => new Color(colors[i % colors.length]));
    return (t) => {
      if (!tw || reduce) return;
      for (let i = 0; i < bulbs.length; i++) { const f = .55 + .45 * Math.max(0, Math.sin(t * 2.3 + i * 1.7)); m.setColorAt(i, col.copy(base[i]).multiplyScalar(f)); }
      m.instanceColor.needsUpdate = true;
    };
  }

  B.fiesta = () => {
    const g = new Group(), twinkle = lights(g, plazaC, 3.4, 8, 8.5, ["#ff4f9a", "#ffd23f", "#3ee0c8", "#ff8a3d", "#8f7bff"]);
    // the band: three musicians beside the kiosk, facing the street from the dock
    const bk = kit(), bx = -3.1, bz = 2.4;
    [[-.7, "#1d3557", "sombrero", "#e9c46a"], [0, "#9b2226", "sombrero", "#e9c46a"], [.7, "#1d3557", "sombrero", "#e9c46a"]].forEach(([dx, c, h, hc], i) => {
      person(bk, dx, 0, { body: c, skin: SKIN[i + 1], hat: h, hatc: hc });
      if (i === 0) { bk.ball(.2, "#b5651d", dx + .1, .55, .22, { s: [1, 1.2, .5] }); bk.box(.05, .05, .5, "#6b3e1e", dx + .1, .7, .4, { rx: -.6 }); } // guitar
      if (i === 1) { bk.cone(.08, .4, "#ffd23f", dx + .02, .86, .3, { rx: -1.4 }); }          // trumpet
      if (i === 2) { bk.cyl(.28, .28, .6, "#b5651d", dx, .55, .25, { rx: .2, seg: 10 }); }    // guitarrón
    });
    const band = ctx.npc(bk.mesh(), { name: "band", label: "", at: [bx, bz], yaw: Math.atan2(-bx, -bz) + Math.PI, height: 1.2, range: 5,
      onTap: (n) => { ctx.sound("music"); tempo = 2.4; n.say(two(...pick([["This one's for you!", "¡Esta va para ti!"], ["Dance, dance!", "¡A bailar!"], ["One more song!", "¡Otra canción!"]])), 3000); } });
    band.position.y = groundY(bx, bz);
    // dancers circle the kiosk: two instanced draws (skirts, heads)
    const bodyK = kit(), headK = kit();
    bodyK.cyl(.12, .42, .62, "#ffffff", 0, .31, 0, { seg: 12 }); bodyK.cyl(.13, .15, .34, "#ffffff", 0, .78, 0, { seg: 8 });
    bodyK.cyl(.04, .04, .4, "#ffffff", -.2, .86, 0, { rz: 1.9 }); bodyK.cyl(.04, .04, .4, "#ffffff", .2, .86, 0, { rz: -1.9 });
    headK.ball(.17, "#ffffff", 0, 1.1, 0, { seg: 10 }); headK.ball(.18, "#4a3020", 0, 1.16, -.03, { seg: 8, s: [1, .75, 1] }); headK.ball(.08, "#4a3020", 0, 1.06, -.18, { seg: 6 });
    const merged = (k) => { const g = mergeGeometries(k.list.map((x) => x.toNonIndexed()), false); k.list.forEach((x) => x.dispose()); return g; };
    const D = 8, skirts = new InstancedMesh(merged(bodyK), new MeshLambertMaterial({ vertexColors: true }), D);
    const heads = new InstancedMesh(merged(headK), new MeshLambertMaterial({ vertexColors: true }), D);
    const dress = ["#ff4f9a", "#ffd23f", "#3ec7b5", "#ff8a3d", "#8f7bff", "#e63946", "#2a9d8f", "#f4a261"];
    for (let i = 0; i < D; i++) { skirts.setColorAt(i, col.set(dress[i])); heads.setColorAt(i, col.set(SKIN[i % 5])); }
    skirts.name = "events_dancers"; skirts.castShadow = true;
    g.add(skirts, heads);
    let tempo = 1, spin = 0;
    const R = 3.4, y0 = groundY(R, 0);
    function place(t) {
      for (let i = 0; i < D; i++) {
        const a = spin + (i / D) * Math.PI * 2, hop = reduce ? 0 : Math.abs(Math.sin(t * 4 * tempo + i)) * .12;
        tmp.position.set(Math.sin(a) * R, y0 + hop, Math.cos(a) * R);
        tmp.rotation.set(0, a + Math.PI / 2 + (reduce ? 0 : Math.sin(t * 3 * tempo + i) * .6), 0);
        tmp.scale.setScalar(1); tmp.updateMatrix();
        skirts.setMatrixAt(i, tmp.matrix); heads.setMatrixAt(i, tmp.matrix);
      }
      skirts.instanceMatrix.needsUpdate = heads.instanceMatrix.needsUpdate = true;
    }
    place(0);
    ctx.tap(skirts, () => { ctx.sound("happy"); tempo = 2.6; ctx.say(band, two("¡Olé! Faster, faster!", "¡Olé! ¡Más rápido!"), 2600); });
    return {
      group: g,
      tick(dt, t) { twinkle(t); if (!reduce) { spin += dt * .35 * tempo; tempo = Math.max(1, tempo - dt * .3); } place(t); },
      dispose: () => band.dispose()
    };
  };
  B.posadas = () => {
    const g = new Group(), k = kit(), px = 4.6, pz = 3.6, y = groundY(px, pz);
    for (const s of [-1, 1]) k.cyl(.06, .07, 3.4, "#7a5230", px + s * 1.6, y + 1.7, pz);
    k.rope(new Vector3(px - 1.6, y + 3.3, pz), new Vector3(px + 1.6, y + 3.3, pz), .25, "#d9c08a", .02);
    // luminarias: paper bags with a candle, along the walk from the dock
    const glow = kit();
    for (const p of alongDock(3, 22, 1.6)) for (const s of [-1, 1]) {
      const n = new Vector3(-p.userData.dir.z, 0, p.userData.dir.x).multiplyScalar(1.35 * s), q = p.clone().add(n);
      if (!clear(q.x, q.z)) continue;
      const gy = groundY(q.x, q.z);
      k.box(.22, .28, .22, "#f3dfb4", q.x, gy + .14, q.z, { ry: .3 });
      glow.ball(.06, "#ffcf6b", q.x, gy + .3, q.z, { seg: 6 });
    }
    g.add(k.mesh(), glow.mesh(true));
    // the star piñata: seven cones around a ball, hanging from the rope; tap to hit it, five hits and it bursts
    const pk = kit(), star = new Group(), cones = ["#ff4f9a", "#ffd23f", "#3ec7b5", "#ff8a3d", "#8f7bff", "#e63946", "#2a9d8f"];
    pk.ball(.34, "#f6f0e0", 0, 0, 0, { seg: 12 });
    cones.forEach((c, i) => { const a = (i / cones.length) * Math.PI * 2; pk.cone(.13, .5, c, Math.sin(a) * .42, Math.cos(a) * .42, 0, { rz: -a, seg: 8 }); pk.ball(.05, "#fff", Math.sin(a) * .7, Math.cos(a) * .7, 0, { seg: 5 }); });
    const pm = pk.mesh(); star.add(pm);
    star.position.set(px, y + 2.5, pz); star.name = "events_pinata";
    g.add(star);
    const conf = fireworks(ctx, star.position, cones, star.position.y);
    conf.obj.material.size = .2; conf.obj.name = "events_confetti"; g.add(conf.obj);
    let swing = 0, vel = 0;
    const st = S(), today = E.now ? keyOfDate(E.now()) : "";
    let hits = st.pinata === today ? 5 : 0;
    star.visible = hits < 5;
    const LINES = [["Dale, dale, dale!", "¡Dale, dale, dale!"], ["Don't lose your aim!", "¡No pierdas el tino!"], ["Almost!", "¡Ya casi!"], ["One more!", "¡Una más!"]];
    ctx.tap(star, () => {
      if (hits >= 5) return false;
      hits++; vel += 2.6 * (Math.random() < .5 ? -1 : 1); ctx.sound("tap");
      if (hits >= 5) {
        star.visible = false; conf.burst(); conf.burst(); ctx.sound("happy");
        const s = S(); s.pinata = today; ctx.save && ctx.save();
        ctx.say(ctx.player, two("Candy for everyone!", "¡Dulces para todos!"), 3200);
      } else ctx.say(star, two(...LINES[hits - 1]), 1800);
    }, two("Piñata", "Piñata"), { height: .8, range: 8 });
    return { group: g, tick(dt) { vel += -swing * 9 * dt; vel *= Math.exp(-1.3 * dt); swing += vel * dt; star.rotation.z = swing * .6; star.position.x = px + Math.sin(swing) * .25; if (!reduce) pm.rotation.z += dt * .4; conf.tick(dt); } };
  };

  B.christmas = (x) => {
    const g = new Group(), k = kit(), glowC = ["#ff3b3b", "#ffd23f", "#3ee06b", "#4fa3ff", "#ffffff"];
    const inside = island === "house";
    // the tree: by the plaza in villages, by the cottage at home, in a free corner of the house
    let at;
    if (inside) at = firstClear([[-3.9, -3.5], [3.9, -3.5], [-3.9, 3.4], [3.9, 3.4], [-3.4, -2.9]]);
    else if (island === "home") at = firstClear([[-2, -.6], [2.1, -.4], [-2.4, .6], [2.4, .8]]);
    else at = firstClear([[5.8, -2.6], [-5.8, -2.6], [5.2, 3.2], [-5.2, 3.2], [6.4, 4.4]]);
    if (!at) at = new Vector3(inside ? -3.9 : 5.2, 0, inside ? -3.5 : 3.2);
    const s = inside ? .55 : island === "home" ? .75 : 1.2, y = groundY(at.x, at.z);
    k.cyl(.12 * s, .16 * s, .5 * s, "#6b4226", at.x, y + .25 * s, at.z);
    [[1.1, 1.2, .75], [.86, 1.0, 1.45], [.6, .85, 2.05], [.36, .7, 2.55]].forEach(([r, h, yy]) => k.cone(r * s, h * s, "#2f8f4e", at.x, y + yy * s, at.z, { seg: 9 }));
    const glow = kit();
    glow.cone(.14 * s, .22 * s, "#ffd23f", at.x, y + 3.08 * s, at.z, { seg: 5 });
    for (let i = 0; i < 22; i++) {
      const u = i / 22, a = i * 2.4, r = (1.05 - u * .8) * s, yy = y + (.6 + u * 2.1) * s;
      glow.ball(.055 * Math.max(.8, s), glowC[i % 5], at.x + Math.sin(a) * r, yy, at.z + Math.cos(a) * r, { seg: 5 });
    }
    k.box(.3 * s, .26 * s, .3 * s, "#e63946", at.x + .5 * s, y + .13 * s, at.z + .55 * s); k.box(.28 * s, .22 * s, .28 * s, "#3e7cff", at.x - .55 * s, y + .11 * s, at.z + .45 * s);
    const tree = k.mesh(); tree.name = "events_tree";
    const gm = glow.mesh(true);
    g.add(tree, gm);
    let twinkleT = 0;
    const tw = !inside && island !== "home" ? lights(g, plazaC, 3.4, 6, 7.5, glowC) : null;
    ctx.tap(tree, () => { ctx.sound("happy"); twinkleT = 2; ctx.say(tree, two(...pick(x.say && x.say.length ? x.say : [["Happy holidays!", "¡Felices fiestas!"]])), 3000); }, "", { range: 8 });
    tree.userData.lifeHeight = 3.2 * s;
    return { group: g, tick(dt, t) { if (tw) tw(t); if (twinkleT > 0) { twinkleT -= dt; gm.visible = Math.sin(t * 18) > -.3; } else gm.visible = true; } };
  };
  function firstClear(cands) { for (const [x, z] of cands) if (clear(x, z)) return new Vector3(x, 0, z); return null; }

  B.muertos = () => {
    const g = new Group(), k = kit(), glow = kit(), inside = island === "house";
    const at = inside ? firstClear([[3.6, -3.8], [-3.6, -3.8], [3.8, 3.4]]) || new Vector3(3.6, 0, -3.8) : firstClear([[-5.6, 2.6], [5.6, 2.6], [-5.6, -3], [5.8, -3.2]]) || new Vector3(-5.6, 0, 2.6);
    const s = inside ? .7 : 1.35, y = groundY(at.x, at.z), face = Math.atan2(-at.x, -at.z);
    const o = new Group(); o.position.set(at.x, y, at.z); o.rotation.y = face;
    // three steps with a purple and pink cloth, photos, candles, bread and cempasúchil
    [[1.8, .45, .9, 0], [1.4, .4, .65, .45], [1.0, .38, .45, .85]].forEach(([w, h, d, yy], i) => k.box(w * s, h * s, d * s, i % 2 ? "#ff5fa2" : "#7b3fa0", 0, (yy + h / 2) * s, (-.25 * i) * s));
    for (let i = 0; i < 3; i++) { k.box(.24 * s, .3 * s, .03 * s, "#5c3b1e", (-.4 + i * .4) * s, 1.38 * s, -.46 * s); k.plane(.18 * s, .23 * s, ["#9ad1ff", "#ffd6a5", "#caffbf"][i], (-.4 + i * .4) * s, 1.38 * s, -.44 * s); }
    k.ball(.12 * s, "#d39b5a", -.45 * s, .98 * s, .1 * s, { s: [1, .6, 1] }); k.ball(.12 * s, "#d39b5a", .45 * s, .98 * s, .1 * s, { s: [1, .6, 1] });
    for (let i = 0; i < 18; i++) { const side = i % 2 ? 1 : -1, j = Math.floor(i / 2); k.ball(.11 * s, i % 3 ? "#ff8c00" : "#ffb703", side * (.92 + (j % 3) * .12) * s, (.12 + (j % 2) * .08 + Math.floor(j / 3) * .17) * s, (.38 - (j % 4) * .12) * s, { seg: 6 }); }
    // the arch of marigolds
    k.ring(.95 * s, .07 * s, "#ff8c00", 0, 1.55 * s, -.2 * s, { arc: Math.PI, seg: 14 });
    for (let i = 0; i < 9; i++) { const a = (i / 8) * Math.PI; k.ball(.1 * s, i % 2 ? "#ffb703" : "#ff7b00", Math.cos(a) * .95 * s, 1.55 * s + Math.sin(a) * .95 * s, -.2 * s, { seg: 6 }); }
    for (let i = 0; i < 6; i++) { const x = (-.75 + i * .3) * s, yy = i % 2 ? .47 : .87; k.cyl(.03 * s, .03 * s, .16 * s, "#fff6e0", x, (yy + .08) * s, (.38 - (i % 2 ? 0 : .25)) * s); glow.ball(.035 * s, "#ffcf6b", x, (yy + .2) * s, (.38 - (i % 2 ? 0 : .25)) * s, { seg: 5 }); }
    o.add(k.mesh(false, { side: DoubleSide }), glow.mesh(true));
    o.name = "events_ofrenda";
    g.add(o);
    // a path of petals from the dock (villages only)
    if (!inside) {
      const pts = alongDock(0, 30, .55), m = new InstancedMesh(new CircleGeometry(.09, 5).rotateX(-Math.PI / 2), new MeshLambertMaterial(), pts.length * 2);
      let n = 0;
      for (const p of pts) for (let j = 0; j < 2; j++) {
        tmp.position.set(p.x + (Math.random() - .5) * .9, groundY(p.x, p.z) + .03, p.z + (Math.random() - .5) * .5);
        tmp.rotation.set(0, Math.random() * 6, 0); tmp.scale.setScalar(.8 + Math.random() * .7); tmp.updateMatrix();
        m.setMatrixAt(n, tmp.matrix); m.setColorAt(n, col.set(Math.random() < .7 ? "#ff8c00" : "#ffb703")); n++;
      }
      m.count = n; m.receiveShadow = true;
      g.add(m);
    }
    ctx.tap(o, () => { ctx.sound("soft"); ctx.say(o, two(...pick([["We remember the people we love.", "Recordamos a quienes queremos."], ["Cempasúchil lights the way home.", "El cempasúchil ilumina el camino."], ["Pan de muerto: sweet bread for the day.", "Pan de muerto para el día."]])), 3400); }, "", { range: 8 });
    o.userData.lifeHeight = 2.4 * s;
    return { group: g };
  };

  // Bunting: triangles in a nation's colours along the main streets.
  function bunting(g, colors) {
    const k = kit();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + .5, end = new Vector3(Math.sin(a) * 8, 2.7, Math.cos(a) * 8), start = new Vector3(Math.sin(a) * 1.2, 3.6, Math.cos(a) * 1.2);
      if (!clear(end.x, end.z)) continue;
      k.cyl(.05, .06, 2.7, "#6b4a3a", end.x, groundY(end.x, end.z) + 1.35, end.z);
      end.y += groundY(end.x, end.z);
      k.rope(start, end, .5, "#444", .015);
      for (let j = 1; j < 12; j++) {
        const p = sagAt(start, end, .5, j / 12), dir = end.clone().sub(start);
        k.cone(.13, .26, colors[j % colors.length], p.x, p.y - .15, p.z, { seg: 3, rx: Math.PI, ry: Math.atan2(dir.x, dir.z), s: [1, 1, .15] });
      }
    }
    const m = k.mesh(false, { shadow: false });
    if (m) { m.name = "events_bunting"; g.add(m); }
    return m;
  }
  B.nation = (x) => { const g = new Group(); const m = bunting(g, x.colors || ["#e63946", "#ffffff", "#1d3557"]); if (m) ctx.tap(m, () => { ctx.sound("happy"); ctx.say(ctx.player, two(...x.title), 2500); }); return { group: g }; };
  B.grito = (x) => B.nation(x);
  B.newyear = () => {
    const g = new Group();
    if (island !== "house") { const tw = lights(g, island === "home" ? new Vector3(0, 0, 2) : plazaC, island === "home" ? 2.6 : 3.4, island === "home" ? 4 : 6, island === "home" ? 3.6 : 7.5, ["#ffd23f", "#fff2b3", "#ffffff", "#c9a2ff"]); return { group: g, tick: (dt, t) => tw(t) }; }
    return { group: g };
  };
  B.friendship = () => {
    const g = new Group(), k = kit(), at = island === "home" ? new Vector3(1.6, 0, .2) : new Vector3(4.6, 0, 3);
    const y = groundY(at.x, at.z);
    for (let i = 0; i < 5; i++) { const a = i * 1.26; heart(k, at.x + Math.sin(a) * .5, y + 1.6 + (i % 3) * .3, at.z + Math.cos(a) * .3, i % 2 ? "#ff5f8f" : "#ff9cc2"); k.rope(new Vector3(at.x + Math.sin(a) * .5, y + 1.4 + (i % 3) * .3, at.z + Math.cos(a) * .3), new Vector3(at.x, y + .9, at.z), 0, "#ffffff", .008); }
    k.box(.12, .12, .12, "#b5651d", at.x, y + .9, at.z);
    const m = k.mesh(); g.add(m);
    ctx.tap(m, () => { ctx.sound("happy"); ctx.say(m, two("Happy Friendship Day!", "¡Feliz Día del Amor y la Amistad!"), 3000); }, "", { range: 7 });
    m.userData.lifeHeight = 2.4;
    return { group: g, tick: (dt, t) => { if (!reduce) m.position.y = Math.sin(t * 1.3) * .06; } };
  };
  function heart(k, x, y, z, c) { k.ball(.12, c, x - .07, y, z, { seg: 6 }); k.ball(.12, c, x + .07, y, z, { seg: 6 }); k.cone(.17, .22, c, x, y - .13, z, { rx: Math.PI, seg: 6 }); }

  B.tournament = () => {
    const g = new Group(), k = kit();
    const d0 = dockLine ? new Vector3(dockLine[0][0], 0, dockLine[0][1]) : new Vector3(2, 0, 11.2), y = groundY(d0.x, d0.z - .6);
    // an arch where the dock starts, with a blue banner and pennants
    for (const s of [-1, 1]) k.cyl(.08, .1, 2.8, "#f4f1e8", d0.x + s * 1.25, y + 1.4, d0.z - .4);
    k.box(2.9, .5, .08, "#1d6fa8", d0.x, y + 2.75, d0.z - .4);
    for (let i = 0; i < 7; i++) k.cone(.12, .26, ["#ffd23f", "#ff4f9a", "#3ec7b5"][i % 3], d0.x - 1.2 + i * .4, y + 2.38, d0.z - .4, { rx: Math.PI, seg: 3, s: [1, 1, .2] });
    // a fish drawn on the banner, simple shapes
    k.ball(.16, "#ffd23f", d0.x, y + 2.75, d0.z - .35, { s: [1.6, .8, .3], seg: 8 }); k.cone(.12, .2, "#ffd23f", d0.x + .3, y + 2.75, d0.z - .35, { rz: Math.PI / 2, seg: 3, s: [1, 1, .3] });
    // the leaderboard sign beside the arch
    const sp = firstClear([[d0.x - 2.2, d0.z - 1.2], [d0.x + 2.2, d0.z - 1.2], [d0.x - 1.8, d0.z - 2.6], [d0.x + 1.8, d0.z - 2.6], [d0.x - 1.2, d0.z - 3.4]]) || new Vector3(d0.x - 1.6, 0, d0.z - .8);
    const bx = sp.x, bz = sp.z, by = groundY(bx, bz), sk = kit();
    sk.cyl(.05, .05, 1.4, "#8a5a33", bx - .5, by + .7, bz); sk.cyl(.05, .05, 1.4, "#8a5a33", bx + .5, by + .7, bz);
    sk.box(1.3, .9, .08, "#f6efe0", bx, by + 1.35, bz); sk.box(1.38, .14, .12, "#1d6fa8", bx, by + 1.86, bz);
    for (let i = 0; i < 4; i++) sk.box(.9 - i * .14, .07, .02, ["#ffc300", "#c7d2dc", "#e09a5a", "#bbb"][i], bx + .05, by + 1.6 - i * .18, bz + .05);
    const board = sk.mesh(); board.name = "events_board";
    g.add(k.mesh(), board);
    ctx.tap(board, () => { ctx.sound("tap"); openBoard(); }, two("Tournament", "Torneo"), { height: 2.1, range: 6 });
    // three rival anglers on the shore near the dock, with rods
    const rivals = E.core.rivals(keyOfDate(E.now())), npcs = [];
    const shore = (ctx.spots("shore") || []).filter((p) => p.distanceTo(d0) > 2.2).sort((a, b) => a.distanceTo(d0) - b.distanceTo(d0)).slice(0, 3);
    shore.forEach((p, i) => {
      const rk = person(kit(), 0, 0, { body: ["#2a9d8f", "#e76f51", "#457b9d"][i], skin: SKIN[(i + 2) % 5], hat: "cap", hatc: ["#ffd23f", "#1d3557", "#ff4f9a"][i] });
      rk.cyl(.015, .02, 2.2, "#3b2a1a", .25, 1.25, .45, { rx: .75 });
      const out = Math.atan2(p.x, p.z);
      const n = ctx.npc(rk.mesh(), { name: rivals[i].name[0], label: "", at: p, yaw: out, height: 1.2, range: 5,
        onTap: (o) => { ctx.sound("hello"); o.say(two(`My best today: ${rivals[i].cm} cm!`, `Mi mejor pez hoy: ¡${rivals[i].cm} cm!`), 3000); } });
      n.position.y = groundY(p.x, p.z);
      npcs.push(n);
    });
    return { group: g, dispose: () => npcs.forEach((n) => n.dispose()) };
  };
  function openBoard() {
    const st = E.standings && E.standings(), k = keyOfDate(E.now()), esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    const rows = st ? st.rows : E.core.rivals(k).sort((a, b) => b.cm - a.cm);
    const html = `<h3 style="margin:0 0 8px">${esc(two("Fishing tournament", "Torneo de pesca"))}</h3>
      <p style="margin:0 0 10px;font-size:14px">${esc(two("Biggest fish before 5 pm wins a cup. Fish from the dock.", "El pez más grande antes de las 5 gana una copa. Pesca desde el muelle."))}</p>
      <ol style="margin:0;padding-left:22px;font-weight:700;line-height:1.7">${rows.map((r) => `<li${r.you ? ' style="color:#c4006b"' : ""}>${esc(r.you ? two("You", "Tú") : two(...r.name))}: ${r.cm} cm</li>`).join("")}</ol>
      <p style="margin:12px 0 0"><button class="isl-btn" data-action="cal">${esc(two("Island calendar", "Calendario"))}</button></p>`;
    ctx.card(html, { cal: (b, d) => { d.close(); E.page && E.page(); } });
  }

  B.birthday = (x) => {
    const g = new Group(), k = kit(), name = x.title || ["Birthday", "Cumpleaños"];
    if (island === "house") {
      // the cake goes on a table when there is one
      let at = new Vector3(1.75, .62, -.5);
      const t = (ctx.furniture?.entries || []).find((e) => e.item && /table/.test(e.item.id));
      if (t && t.root) { const box = new Box3().setFromObject(t.root); if (!box.isEmpty()) at = root.worldToLocal(new Vector3((box.min.x + box.max.x) / 2, box.max.y, (box.min.z + box.max.z) / 2)); }
      const cake = new Group(), ck = kit(), flames = kit();
      ck.cyl(.26, .26, .16, "#ffd6e0", 0, .08, 0, { seg: 14 }); ck.cyl(.27, .27, .03, "#ff7aa8", 0, .17, 0, { seg: 14 }); ck.cyl(.18, .18, .12, "#fff4f7", 0, .24, 0, { seg: 14 }); ck.cyl(.31, .33, .02, "#ffffff", 0, .01, 0, { seg: 14 });
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .4; ck.cyl(.012, .012, .1, ["#4fa3ff", "#ffd23f", "#3ee06b", "#ff4f9a"][i], Math.sin(a) * .1, .35, Math.cos(a) * .1); flames.cone(.018, .05, "#ffb703", Math.sin(a) * .1, .425, Math.cos(a) * .1, { seg: 5 }); }
      const cm = ck.mesh(), fm = flames.mesh(true);
      cake.add(cm, fm); cake.position.copy(at); cake.name = "events_cake";
      g.add(cake);
      const st = S(), today = keyOfDate(E.now());
      fm.visible = st.blown !== today + x.pet;
      ctx.tap(cake, () => {
        if (fm.visible) { fm.visible = false; ctx.sound("happy"); const s = S(); s.blown = today + x.pet; ctx.save && ctx.save(); ctx.say(cake, two("Make a wish! Happy birthday!", "¡Pide un deseo! ¡Feliz cumpleaños!"), 3200); }
        else { fm.visible = true; ctx.sound("tap"); ctx.say(cake, two("Candles lit again. Sing!", "Velas encendidas otra vez. ¡A cantar!"), 2600); }
      }, two("Cake", "Pastel"), { height: .7, range: 6 });
      cake.userData.lifeHeight = .8;
      // bunting over the room
      const bk = kit();
      bk.rope(new Vector3(-4.6, 2.6, -4.3), new Vector3(4.6, 2.6, -4.3), .4, "#ffffff", .012);
      for (let i = 1; i < 14; i++) { const p = sagAt(new Vector3(-4.6, 2.6, -4.3), new Vector3(4.6, 2.6, -4.3), .4, i / 14); bk.cone(.12, .24, ["#ff4f9a", "#ffd23f", "#3ec7b5", "#8f7bff"][i % 4], p.x, p.y - .14, p.z, { rx: Math.PI, seg: 3, s: [1, 1, .2] }); }
      g.add(bk.mesh(false, { shadow: false }));
      return { group: g };
    }
    // home island: balloons tied by the cottage door
    const at = firstClear([[1.3, -.7], [-1.3, -.7], [1.6, .2], [-1.6, .2]]) || new Vector3(1.3, 0, -.7), y = groundY(at.x, at.z);
    const bal = new Group(); bal.position.set(at.x, y, at.z); bal.name = "events_balloons";
    const colors = ["#ff4f9a", "#ffd23f", "#3ec7b5", "#8f7bff", "#ff8a3d"], balls = [];
    k.box(.16, .12, .16, "#8a5a33", 0, .06, 0);
    g.add(bal);
    colors.forEach((c, i) => {
      const a = i * 1.26, top = new Vector3(Math.sin(a) * .35, 1.75 + (i % 3) * .25, Math.cos(a) * .25);
      const bk = kit(); bk.ball(.22, c, 0, 0, 0, { seg: 10, s: [1, 1.18, 1] }); bk.cone(.04, .06, c, 0, -.27, 0, { rx: Math.PI, seg: 5 });
      const b = bk.mesh(false, { shadow: false }); b.position.copy(top); bal.add(b); balls.push({ b, top, a });
      k.rope(new Vector3(0, .1, 0), top.clone().add(new Vector3(0, -.3, 0)), 0, "#ffffff", .006);
    });
    bal.add(k.mesh(false, { shadow: false }));
    let popped = 0;
    ctx.tap(bal, () => {
      const live = balls.filter((x) => x.b.visible);
      if (live.length > 1) { const v = live[live.length - 1]; v.b.visible = false; popped++; ctx.sound("pop"); ctx.say(bal, two(...pick([[`Happy birthday, ${name[0].replace(/'s birthday$/, "")}!`, `¡Feliz cumpleaños!`], ["Pop!", "¡Pum!"], ["Party time!", "¡Hora de la fiesta!"]])), 2200); }
      else { balls.forEach((x) => (x.b.visible = true)); ctx.sound("happy"); ctx.say(bal, two("More balloons! The cake is inside.", "¡Más globos! El pastel está adentro."), 2600); }
    }, "", { range: 7 });
    bal.userData.lifeHeight = 2.6;
    return { group: g, tick: (dt, t) => { if (!reduce) balls.forEach(({ b, top, a }) => { b.position.x = top.x + Math.sin(t * 1.1 + a) * .06; b.position.y = top.y + Math.sin(t * 1.7 + a) * .05; }); } };
  };

  B.fullmoon = () => {
    if (island === "house") return null;
    const g = new Group();
    // the moon: the night sky draws a crescent at 78% across the top; tonight a full disc covers it
    const moon = document.createElement("button");
    moon.type = "button"; moon.className = "events-moon"; moon.setAttribute("aria-label", two("Full moon", "Luna llena"));
    moon.style.cssText = "position:absolute;z-index:1;width:34px;height:34px;margin:-17px 0 0 -17px;padding:0;border:0;border-radius:50%;cursor:pointer;" +
      "background:radial-gradient(circle at 42% 38%,#fffdf0,#fff3c4 55%,#f1dc93);box-shadow:0 0 22px 8px #fff4c855;transition:opacity .6s";
    moon.onclick = (e) => { e.stopPropagation(); ctx.sound("soft"); ctx.say(ctx.player, two("A full moon! Moon moths come out on nights like this.", "¡Luna llena! Las polillas lunares salen en noches así."), 3400); };
    ctx.el.append(moon);
    // glowing sand: soft dots along the shore
    const shore = ctx.spots("shore") || [], dots = new InstancedMesh(new CircleGeometry(.13, 8).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: "#8ff0ff", transparent: true, opacity: .5, blending: AdditiveBlending, depthWrite: false, toneMapped: false }), Math.max(1, shore.length));
    shore.forEach((p, i) => { const q = p.clone().multiplyScalar(1.025 + ((i * 3) % 4) * .008); tmp.position.set(q.x, groundY(q.x, q.z) + .04, q.z); tmp.rotation.set(0, 0, 0); tmp.scale.setScalar(.6 + ((i * 7) % 5) * .2); tmp.updateMatrix(); dots.setMatrixAt(i, tmp.matrix); });
    dots.count = shore.length; dots.name = "events_glowsand";
    g.add(dots);
    // moon moths: a rare bug for the night, three near the shore. Tap one to catch it for your journal.
    const MOTHS = 3, mk = kit();
    mk.plane(.22, .16, "#d8fff4", -.1, 0, 0, { rx: -Math.PI / 2, rz: .4 }); mk.plane(.22, .16, "#d8fff4", .1, 0, 0, { rx: -Math.PI / 2, rz: -.4 }); mk.box(.04, .04, .14, "#9ff2ff", 0, 0, 0);
    const mothGeo = mergeGeometries(mk.list.map((x) => x.toNonIndexed()), false);
    const moths = [];
    const near = shore.length ? shore : [new Vector3(3, 0, 3)];
    for (let i = 0; i < MOTHS; i++) {
      const p = near[Math.floor(((i + 1) / (MOTHS + 1)) * near.length)] || near[0], home = p.clone().multiplyScalar(.93);
      const m = new Mesh(mothGeo, new MeshBasicMaterial({ vertexColors: true, side: DoubleSide, toneMapped: false }));
      m.position.set(home.x, groundY(home.x, home.z) + 1.1, home.z); m.name = "events_moth";
      g.add(m);
      const o = { m, home: m.position.clone(), seed: i * 2.1, caught: false };
      moths.push(o);
      ctx.tap(m, () => {
        if (o.caught) return false;
        o.caught = true; m.visible = false; ctx.sound("happy");
        const s = S(); s.moths = (s.moths || 0) + 1; ctx.save && ctx.save();
        try { window.POCO_LIFE_COLLECT && window.POCO_LIFE_COLLECT.add && window.POCO_LIFE_COLLECT.add("moon-moth", { island }); } catch (e) { /* optional */ }
        ctx.say(ctx.player, two(`A moon moth! (${s.moths} caught)`, `¡Una polilla lunar! (${s.moths} atrapadas)`), 3000);
      }, "", { range: 8 });
    }
    return {
      group: g,
      dispose: () => moon.remove(),
      tick(dt, t) {
        const h = ctx.el.clientHeight || 1, dark = ctx.timeOfDay ? ctx.timeOfDay().darkness : 1;
        moon.style.left = Math.round(.78 * (ctx.el.clientWidth || 1)) + "px";
        moon.style.top = Math.round(Math.max(.122, Math.min(.29, 95 / h)) * h) + "px";
        moon.style.opacity = dark > .55 ? 1 : 0; moon.style.pointerEvents = dark > .55 ? "auto" : "none";
        moon.hidden = !!ctx.busy;
        dots.material.opacity = reduce ? .45 : .38 + .2 * Math.sin(t * 1.4);
        for (const o of moths) if (!o.caught) {
          o.m.position.set(o.home.x + Math.sin(t * .7 + o.seed) * 1.2, o.home.y + (reduce ? 0 : Math.sin(t * 2.3 + o.seed) * .25), o.home.z + Math.cos(t * .5 + o.seed) * 1.2);
          o.m.rotation.y = t * .7 + o.seed; o.m.scale.x = reduce ? 1 : .6 + .4 * Math.abs(Math.sin(t * 14 + o.seed));
        }
      }
    };
  };

  B.meteors = () => {
    if (island === "house") return null;
    const g = new Group(), N = 5, mat = new MeshBasicMaterial({ color: "#e8f0ff", transparent: true, opacity: .9, blending: AdditiveBlending, depthWrite: false, toneMapped: false, fog: false });
    const geo = new CylinderGeometry(.02, .12, 6, 5, 1, true).rotateZ(Math.PI / 2).translate(3, 0, 0);
    const v = new Vector3(), list2 = [...Array(N)].map((_, i) => { const m = new Mesh(geo, mat.clone()); m.visible = false; m.name = "events_meteor"; g.add(m); return { m, t: -i * 1.7 - Math.random() * 2, dur: .8 }; });
    return {
      group: g,
      tick(dt) {
        ctx.camera.getWorldDirection(v); v.y = 0; v.normalize();
        const c = root.worldToLocal(ctx.camera.position.clone()), side = new Vector3(-v.z, 0, v.x);
        for (const s of list2) {
          s.t += dt * (reduce ? .4 : 1);
          if (s.t > s.dur + 2 + Math.random() * 4) {
            s.t = 0; s.dur = .7 + Math.random() * .5;
            const off = (Math.random() - .5) * 50;
            s.m.position.set(c.x + v.x * 45 + side.x * off, 18 + Math.random() * 10, c.z + v.z * 45 + side.z * off);
            s.m.rotation.set(0, Math.atan2(-side.z, side.x) + (Math.random() - .5) * .6, -.5 - Math.random() * .3);
          }
          const live = s.t >= 0 && s.t < s.dur;
          s.m.visible = live;
          if (live) { s.m.translateX(-dt * 26); s.m.material.opacity = .9 * (1 - s.t / s.dur); }
        }
      }
    };
  };

  /* ---------- keeping in step with the calendar ---------- */
  function sync(now) {
    let next;
    try { next = E.active(island); } catch (e) { return; }
    list = next;
    const want = new Set(next.map((x) => x.uid));
    for (const [uid, d] of decor) if (!want.has(uid)) drop(uid, d);
    for (const x of next) {
      if (decor.has(x.uid) || !B[x.id]) continue;
      let d = null;
      try { d = B[x.id](x); } catch (e) { console.error("events", x.id, e); }
      decor.set(x.uid, d || { group: null });
      if (d && d.group) { d.group.name = "events_" + x.id; here.add(d.group); }
    }
    // fireworks: any event here with a fireworks window that is open now
    const show = island !== "house" && next.find((x) => x.fireworksNow);
    if (show && (!fw || fwUid !== show.uid)) {
      dropFw();
      fw = fireworks(ctx, skyAhead, show.colors);
      fwUid = show.uid;
      here.add(fw.obj);
    }
    if (fw) fw.set(!!show);
    void now;
  }
  function drop(uid, d) {
    decor.delete(uid);
    if (!d) return;
    try { d.dispose && d.dispose(); } catch (e) { console.error(e); }
    if (d.group) { d.group.removeFromParent(); freeAll(d.group); }
  }
  function dropFw() { if (fw) { fw.obj.removeFromParent(); freeAll(fw.obj); fw = null; fwUid = ""; } }
  function freeAll(o) { o.traverse((m) => { if (m.geometry) m.geometry.dispose(); if (m.material) [].concat(m.material).forEach((x) => x.dispose()); if (m.dispose && m.isInstancedMesh) m.dispose(); }); }

  sync(0);
  // the first time an event shows on a day, the toast says what it is
  setTimeout(() => { if (!ctx.signal.aborted && list.length) try { E.announce && E.announce(island); } catch (e) { /* app not ready */ } }, 1800);
  addEventListener("poco:time-of-day", () => { lastCheck = -99; }, { signal: ctx.signal });

  window.__events = { // for the tests, like window.__isl
    get list() { return list; }, get decor() { return [...decor.keys()]; }, get fireworks() { return !!fw && fw.on; }, group: here, burst: () => fw && fw.burst() };
  return {
    tick(dt, now) {
      if (now - lastCheck > 5) { lastCheck = now; sync(now); }
      for (const d of decor.values()) if (d && d.tick) d.tick(dt, now);
      if (fw) fw.tick(dt);
    },
    dispose() {
      for (const [uid, d] of [...decor]) drop(uid, d);
      dropFw();
      here.removeFromParent();
      if (window.__events && window.__events.group === here) delete window.__events;
    }
  };
}

function keyOfDate(d) { const p = (n) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; }
