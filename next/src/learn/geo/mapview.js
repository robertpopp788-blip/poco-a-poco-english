/* A map you can hold: drawn on a canvas, panned, pinched and zoomed smoothly, filling in as places are won.

   new MapView(host, { map, ids, active, state, onPick, onTooClose, interactive, label })
     map     { w, h, bg?, c: { id: { d, x, y } } }  as in usmap.js, euromap.js, africamap.js
     active  the ids in play (the others are drawn faded, without a dot)
     state   { id: 0 | 1 | 2 }  1 = won with help, 2 = won on the first try
   How it stays smooth: the land is drawn sharp into an off-screen picture a little bigger than the screen. While you move,
   only that picture is moved; it is drawn sharp again when you stop or go past its edge. Dots, names, rings and the colour that
   spreads over a country are drawn on top every frame. Nothing runs when nothing changes. */
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = (t) => 1 - Math.pow(1 - t, 3);
const back = (t) => { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const HUES = 6, TOUCH = 26, REACH = 40;

/* ---------- geometry, worked out once per map ---------- */
const GEO = new WeakMap();
export function rings(d) { return d.split("M").slice(1).map((r) => r.replace(/[LZ]/g, " ").trim().split(/\s+/).map((p) => p.split(",").map(Number))); }
const areaOf = (r) => { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1]); return Math.abs(a / 2); };
const boxOf = (pts) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 }; };
export function geometry(map) {
  if (GEO.has(map)) return GEO.get(map);
  const shapes = {}, at = new Map(), near = {};
  for (const [id, c] of Object.entries(map.c)) {
    const rs = rings(c.d), big = rs.reduce((a, r) => (areaOf(r) > areaOf(a) ? r : a), rs[0]);
    shapes[id] = { id, path: new Path2D(c.d), box: boxOf(rs.flat()), main: boxOf(big), x: c.x, y: c.y };
    near[id] = new Set();
    rs.forEach((r) => r.forEach(([x, y]) => { const k = x + "," + y, s = at.get(k); if (s) s.add(id); else at.set(k, new Set([id])); }));
  }
  at.forEach((s) => { if (s.size > 1) s.forEach((a) => s.forEach((b) => a !== b && near[a].add(b))); }); // neighbours share border points
  // Neighbours never share a colour: most-connected first, then the least used colour that is free
  const hue = {}, used = Array(HUES).fill(0);
  Object.keys(near).sort((a, b) => near[b].size - near[a].size || (a < b ? -1 : 1)).forEach((id) => {
    const taken = new Set([...near[id]].map((n) => hue[n])); let best = -1;
    for (let h = 0; h < HUES; h++) if (!taken.has(h) && (best < 0 || used[h] < used[best])) best = h;
    hue[id] = Math.max(0, best); used[hue[id]]++;
  });
  const all = Object.values(shapes), g = { shapes, hue, near, bg: map.bg ? new Path2D(map.bg) : null, all: new Path2D(), box: boxOf(all.flatMap((s) => [[s.main.x0, s.main.y0], [s.main.x1, s.main.y1], [s.x, s.y]])) };
  all.forEach((s) => g.all.addPath(s.path));
  // The view that shows every place, but never more than the map itself
  g.box.x0 = Math.max(0, g.box.x0); g.box.y0 = Math.max(0, g.box.y0); g.box.x1 = Math.min(map.w, g.box.x1); g.box.y1 = Math.min(map.h, g.box.y1);
  GEO.set(map, g);
  return g;
}

/* One place on its own, as an svg: its outline, big and centred, with the capital's dot. Far-off islands don't shrink it. */
export function outline(map, id, cls = "") {
  const c = map.c[id]; if (!c) return "";
  const rs = rings(c.d).map((r) => ({ r, a: areaOf(r), b: boxOf(r) })).sort((a, b) => b.a - a.a), m = rs[0].b, reach = Math.max(m.w, m.h) * 0.6;
  const keep = rs.filter((p) => p.b.x1 > m.x0 - reach && p.b.x0 < m.x1 + reach && p.b.y1 > m.y0 - reach && p.b.y0 < m.y1 + reach);
  const inReach = c.x > m.x0 - reach && c.x < m.x1 + reach && c.y > m.y0 - reach && c.y < m.y1 + reach;
  const b = boxOf(keep.flatMap((p) => p.r).concat(inReach ? [[c.x, c.y]] : [])), s = Math.max(b.w, b.h, 0.5), p = s * 0.07;
  const f = (n) => +n.toFixed(2);
  return `<svg class="mp-shape ${cls}" viewBox="${f(b.x0 - p)} ${f(b.y0 - p)} ${f(b.w + 2 * p)} ${f(b.h + 2 * p)}" aria-hidden="true" style="--u:${f(s / 100)}px"><path d="${keep.map((k) => "M" + k.r.map((q) => q.join(",")).join("L") + "Z").join("")}"/>${inReach ? `<circle cx="${c.x}" cy="${c.y}" r="${f(s * 0.035)}"/>` : ""}</svg>`;
}

export class MapView {
  constructor(host, o) {
    Object.assign(this, { host, map: o.map, active: new Set(o.active || Object.keys(o.map.c)), state: Object.assign({}, o.state), pick: o.onPick, tooClose: o.onTooClose, interactive: o.interactive !== false, names: o.label || ((id) => id), maxZoom: o.maxZoom || 9, pad: o.pad == null ? 14 : o.pad, dots: o.dots !== false });
    this.frame = this.frame.bind(this); this.g = geometry(this.map);
    this.cv = document.createElement("canvas"); this.cv.className = "mp-canvas"; host.appendChild(this.cv);
    this.cx = this.cv.getContext("2d");
    this.v = { x: 0, y: 0, k: 1 }; this.fx = []; this.labels = {}; this.hint = null; this.hover = null; this.cursor = null;
    this.readColours(); this.resize(true);
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(host);
    if (this.interactive) this.listen();
    this.ask();
    document.fonts?.ready.then(() => { this.dirty = true; this.ask(); });
  }
  destroy() { this.dead = true; this.ro.disconnect(); cancelAnimationFrame(this.raf); this.cv.remove(); this.base = null; }

  readColours() {
    const p = document.createElement("i"); p.style.display = "none"; this.host.appendChild(p);
    const px = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const get = (v) => { p.style.color = `var(${v})`; px.canvas.width = 1; px.fillStyle = getComputedStyle(p).color; px.fillRect(0, 0, 1, 1); const [r, g, b] = px.getImageData(0, 0, 1, 1).data; return `rgb(${r}, ${g}, ${b})`; };
    this.c = { sea: get("--map-sea"), shore: get("--map-shore"), far: get("--map-far"), land: get("--map-land"), off: get("--map-off"), border: get("--map-border"), dot: get("--map-dot"), dotIn: get("--map-dot-in"), ink: get("--map-ink"), halo: get("--map-halo"), good: get("--good"), bad: get("--bad"), hint: get("--main"), hue: [1, 2, 3, 4, 5, 6].map((n) => get(`--hue-${n}`)), onHue: get("--on-hue") };
    // Won with help: the same colour, striped
    this.stripes = this.c.hue.map((h) => { const c = document.createElement("canvas"), x = c.getContext("2d"); c.width = c.height = 12; x.fillStyle = this.c.land; x.fillRect(0, 0, 12, 12); x.strokeStyle = h; x.lineWidth = 4.6; for (const o of [-12, 0, 12]) { x.beginPath(); x.moveTo(o - 3, 15); x.lineTo(o + 15, -3); x.stroke(); } return x.createPattern(c, "repeat"); });
    this.font = getComputedStyle(this.host).fontFamily || "sans-serif";
    p.remove();
  }
  // The colour a won place gets
  fill(id) { return this.c.hue[this.g.hue[id]]; }
  // Fills a won place; Stripes keep their width on screen, whatever the zoom.
  colour(x, id, level, k) {
    if (level === 2) x.fillStyle = this.fill(id);
    else { const p = this.stripes[this.g.hue[id]]; p.setTransform(new DOMMatrix().scale(1 / k)); x.fillStyle = p; }
  }

  resize(first) {
    const w = this.host.clientWidth, h = this.host.clientHeight;
    if (!w || !h || (w === this.w && h === this.h)) return;
    const was = first || !this.w ? null : { cx: this.v.x + this.w / 2 / this.v.k, cy: this.v.y + this.h / 2 / this.v.k, z: this.v.k / this.fitK };
    this.w = w; this.h = h; this.dpr = Math.min(2.5, window.devicePixelRatio || 1);
    this.cv.width = Math.round(w * this.dpr); this.cv.height = Math.round(h * this.dpr); this.cv.style.width = w + "px"; this.cv.style.height = h + "px";
    const b = this.g.box, p = this.pad;
    this.fitK = Math.min((w - 2 * p) / (b.x1 - b.x0), (h - 2 * p) / (b.y1 - b.y0));
    if (was) { this.v.k = this.fitK * was.z; this.v.x = was.cx - w / 2 / this.v.k; this.v.y = was.cy - h / 2 / this.v.k; this.hold(); } else this.v = this.home();
    this.to = null; this.dirty = true; this.shoreImg = null; this.ask();
  }
  home() { const b = this.g.box, k = this.fitK; return { k, x: (b.x0 + b.x1) / 2 - this.w / 2 / k, y: (b.y0 + b.y1) / 2 - this.h / 2 / k }; }
  get zoom() { return this.v.k / this.fitK; }

  // Keep the land in view: when zoomed in you can go to the edge of the places, never past it
  held(v) {
    const b = this.g.box, m = 60 / v.k, w = this.w / v.k, h = this.h / v.k;
    const one = (p, a, z, s) => (z - a + 2 * m <= s ? (a + z) / 2 - s / 2 : clamp(p, a - m, z + m - s));
    return { k: v.k, x: one(v.x, b.x0, b.x1, w), y: one(v.y, b.y0, b.y1, h) };
  }
  hold() { this.v = this.held(this.v); }
  /* The map opens up by itself for a hint, or for two dots too close to tell apart. What the player was looking at is remembered first, and
     comes back with back(). A player who zooms meanwhile has chosen: then it stays. */
  aside() { const v = this.to ? this.to.v : this.v; if (!this.was) this.was = { x: v.x + this.w / 2 / v.k, y: v.y + this.h / 2 / v.k, z: v.k / this.fitK }; }
  back() { const w = this.was; this.was = null; if (!w) return; const k = this.fitK * w.z; this.glide({ k, x: w.x - this.w / 2 / k, y: w.y - this.h / 2 / k }, 520); }
  // Is this place on the screen, or about to be?
  inView(id, m = 14) { const p = this.screen(id); return p.x >= m && p.y >= m && p.x <= this.w - m && p.y <= this.h - m; }

  /* ---------- moving ---------- */
  glide(v, ms = 420) { if (calm()) ms = 1; this.to = { from: { ...this.v }, v: this.held(v), t0: performance.now(), ms }; this.vel = null; this.ask(); }
  zoomBy(f, px = this.w / 2, py = this.h / 2, ms = 260) {
    this.was = null;
    const base = this.to ? this.to.v : this.v, k = clamp(base.k * f, this.fitK, this.fitK * this.maxZoom), mx = base.x + px / base.k, my = base.y + py / base.k;
    const v = { k, x: mx - px / k, y: my - py / k };
    if (ms) this.glide(v, ms); else { this.to = null; this.v = v; this.hold(); this.ask(); }
  }
  reset() { this.was = null; this.glide(this.home()); }
  focus(id, z = 3) { const s = this.g.shapes[id], k = clamp(Math.max(this.v.k, this.fitK * z), this.fitK, this.fitK * this.maxZoom); this.glide({ k, x: s.x - this.w / 2 / k, y: s.y - this.h / 2 / k }, 600); }
  // Bring several places apart far enough to tap
  spread(ids) {
    this.aside();
    const s = ids.map((i) => this.g.shapes[i]); let d = 1e9;
    s.forEach((a, i) => s.slice(i + 1).forEach((b) => { d = Math.min(d, Math.hypot(a.x - b.x, a.y - b.y)); }));
    const k = clamp(64 / d, this.v.k * 1.8, this.fitK * this.maxZoom), x = s.reduce((a, p) => a + p.x, 0) / s.length, y = s.reduce((a, p) => a + p.y, 0) / s.length;
    this.glide({ k, x: x - this.w / 2 / k, y: y - this.h / 2 / k }, 480);
  }
  screen(id) { const s = this.g.shapes[id], v = this.to ? this.to.v : this.v; return { x: (s.x - v.x) * v.k, y: (s.y - v.y) * v.k }; }

  /* ---------- finding what was tapped ----------
     The nearest dot under the finger wins; far from any dot, the country itself. Two dots under one finger, with room to zoom:
     nothing is counted, the map opens up there instead. */
  hit(px, py, touch) {
    const v = this.v, mx = v.x + px / v.k, my = v.y + py / v.k;
    const ds = [...this.active].map((id) => { const s = this.g.shapes[id]; return { id, d: Math.hypot((s.x - mx) * v.k, (s.y - my) * v.k) }; }).sort((a, b) => a.d - b.d);
    const near = ds[0]; if (!near) return null;
    if (near.d <= TOUCH) {
      const rival = ds[1], tight = touch ? 9 : 3;
      if (!touch && rival && rival.d <= TOUCH) { const mine = ds.find((x) => x.d <= TOUCH && x.d - near.d < 6 && this.cx.isPointInPath(this.g.shapes[x.id].path, mx, my)); if (mine) return { id: mine.id }; } // a mouse is exact: the country under it settles it
      return { id: near.id, close: rival && rival.d <= TOUCH && rival.d - near.d < tight && this.zoom < this.maxZoom * 0.7 ? ds.filter((x) => x.d <= TOUCH).slice(0, 3).map((x) => x.id) : null };
    }
    const land = [...this.active].find((id) => { const b = this.g.shapes[id].box; return mx >= b.x0 && mx <= b.x1 && my >= b.y0 && my <= b.y1 && this.cx.isPointInPath(this.g.shapes[id].path, mx, my); });
    if (land) return { id: land };
    return near.d <= REACH ? { id: near.id } : null;
  }

  listen() {
    const c = this.cv, pts = new Map(); let moved = false, start = null, last = null, grip = null; // grip: what the two fingers took hold of
    const at = (e) => { const b = c.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top, t: performance.now() }; };
    c.style.touchAction = "none"; c.tabIndex = 0; c.setAttribute("role", "application");
    c.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      pts.set(e.pointerId, at(e)); try { c.setPointerCapture(e.pointerId); } catch (x) { /* synthetic */ }
      this.to = null; this.vel = null;
      if (pts.size === 1) { moved = false; start = last = at(e); } else { moved = true; const [a, b] = [...pts.values()], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; grip = { d: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), k: this.v.k, x: this.v.x + mx / this.v.k, y: this.v.y + my / this.v.k }; }
    });
    c.addEventListener("pointermove", (e) => {
      const p = pts.get(e.pointerId), q = at(e);
      if (!p) { if (e.pointerType === "mouse") this.setHover(q); return; }
      if (pts.size === 2) {
        const o = [...pts.entries()].find(([id]) => id !== e.pointerId)[1], d = Math.hypot(q.x - o.x, q.y - o.y), mx = (q.x + o.x) / 2, my = (q.y + o.y) / 2;
        if (grip) { this.was = null; const k = clamp((grip.k * d) / grip.d, this.fitK, this.fitK * this.maxZoom); this.v = this.held({ k, x: grip.x - mx / k, y: grip.y - my / k }); this.ask(); }
      } else if (moved || Math.hypot(q.x - start.x, q.y - start.y) > (e.pointerType === "mouse" ? 4 : 9)) {
        if (!moved) { moved = true; c.style.cursor = "grabbing"; this.hover = null; }
        this.v.x -= (q.x - p.x) / this.v.k; this.v.y -= (q.y - p.y) / this.v.k; this.hold();
        const dt = Math.max(1, q.t - last.t), f = 0.7; this.push = { x: (this.push?.x || 0) * (1 - f) + ((q.x - p.x) / dt) * f, y: (this.push?.y || 0) * (1 - f) + ((q.y - p.y) / dt) * f, t: q.t }; last = q;
        this.ask();
      }
      pts.set(e.pointerId, q);
    });
    const up = (e) => {
      if (!pts.delete(e.pointerId)) return;
      grip = null; c.style.cursor = "";
      if (pts.size) { last = [...pts.values()][0]; return; }
      const q = at(e);
      if (moved) { if (this.push && q.t - this.push.t < 60 && !calm() && Math.hypot(this.push.x, this.push.y) > 0.15) this.vel = { ...this.push, last: q.t }; this.push = null; this.dirty = true; this.ask(); return; }
      if (e.type === "pointerup") { this.cursor = null; this.tap(q.x, q.y, e.pointerType !== "mouse"); }
    };
    c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up);
    c.addEventListener("pointerleave", () => this.setHover(null));
    // Pinch on a trackpad or Ctrl + scroll zooms; a mouse wheel zooms; two fingers on a trackpad move the map
    c.addEventListener("wheel", (e) => {
      e.preventDefault(); const p = at(e), wheel = !e.ctrlKey && !e.metaKey && !e.deltaX && (e.deltaMode === 1 || Math.abs(e.deltaY) >= 90);
      if (e.ctrlKey || e.metaKey) this.zoomBy(Math.exp(-clamp(e.deltaY, -50, 50) * 0.011), p.x, p.y, 0);
      else if (wheel) this.zoomBy(e.deltaY < 0 ? 1.35 : 1 / 1.35, p.x, p.y, 200);
      else { this.to = null; this.v.x += e.deltaX / this.v.k; this.v.y += e.deltaY / this.v.k; this.hold(); this.ask(); }
    }, { passive: false });
    let g = 1; c.addEventListener("gesturestart", (e) => { e.preventDefault(); g = 1; }); c.addEventListener("gesturechange", (e) => { e.preventDefault(); const p = at(e); this.zoomBy(e.scale / g, p.x, p.y, 0); g = e.scale; });
    c.addEventListener("keydown", (e) => {
      const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (dir) this.step(dir); else if (e.key === "Enter" || e.key === " ") { if (!this.cursor) return; this.pick?.(this.cursor); }
      else if (e.key === "+" || e.key === "=") this.zoomBy(1.6); else if (e.key === "-") this.zoomBy(1 / 1.6); else if (e.key === "0") this.reset(); else return;
      e.preventDefault(); e.stopPropagation();
    });
  }
  tap(px, py, touch) {
    const h = this.hit(px, py, touch); if (!h) return;
    if (h.close && this.pick && this.tooClose && this.tooClose(h.id)) { this.spread(h.close); return; }
    this.pick?.(h.id);
  }
  // Arrow keys walk from capital to capital
  step([dx, dy]) {
    const v = this.v, from = this.cursor ? this.g.shapes[this.cursor] : { x: v.x + this.w / 2 / v.k, y: v.y + this.h / 2 / v.k };
    let best = null, bd = 1e9;
    this.active.forEach((id) => { if (id === this.cursor) return; const s = this.g.shapes[id], ax = s.x - from.x, ay = s.y - from.y, along = ax * dx + ay * dy, off = Math.abs(ax * dy) + Math.abs(ay * dx); if (this.cursor && along <= 0.5) return; const d = this.cursor ? along + off * 2.2 : Math.hypot(ax, ay); if (d < bd) { bd = d; best = id; } });
    if (!best) return;
    this.cursor = best; this.hover = null;
    const p = this.screen(best), m = 60; if (p.x < m || p.y < m || p.x > this.w - m || p.y > this.h - m) { const s = this.g.shapes[best], k = this.v.k; this.glide({ k, x: s.x - this.w / 2 / k, y: s.y - this.h / 2 / k }, 260); }
    this.ask();
  }
  setHover(p) { const h = p && this.hit(p.x, p.y, false), id = h ? h.id : null; if (id === this.hover) return; this.hover = id; this.cv.style.cursor = id ? "pointer" : this.zoom > 1.02 ? "grab" : ""; this.ask(); }

  /* ---------- things that happen ---------- */
  win(id, level) { this.state[id] = level; if (this.hint === id) this.hint = null; this.fx.push({ kind: "win", id, level, t0: performance.now(), ms: calm() ? 1 : 620 }); this.ask(); }
  miss(id) { this.fx.push({ kind: "miss", id, t0: performance.now(), ms: calm() ? 300 : 620 }); this.ask(); }
  showHint(id) { this.hint = id; if (!id) this.back(); else if (this.zoom < 1.9 || !this.inView(id, 46)) { this.aside(); this.focus(id, 2.2); } this.ask(); }
  // The finish: every won place lights up once, from west to east
  parade() { if (calm()) return 0; const ids = Object.keys(this.state).filter((id) => this.state[id]).sort((a, b) => this.g.shapes[a].x - this.g.shapes[b].x), gap = Math.min(45, 1100 / Math.max(1, ids.length)); this.reset(); ids.forEach((id, i) => this.fx.push({ kind: "wave", id, t0: performance.now() + 450 + i * gap, ms: 460 })); this.ask(); return 950 + ids.length * gap; }

  /* ---------- drawing ---------- */
  ask() { if (!this.raf && !this.dead) this.raf = requestAnimationFrame(this.frame); }
  shore() { // the pale water along the coasts, drawn once, soft enough to be stretched
    if (this.shoreImg) return this.shoreImg;
    const s = 1.5, pad = 80, cv = document.createElement("canvas"); cv.width = (this.map.w + 2 * pad) * s; cv.height = (this.map.h + 2 * pad) * s;
    const x = cv.getContext("2d"); x.setTransform(s, 0, 0, s, pad * s, pad * s); x.lineJoin = "round"; x.strokeStyle = this.c.shore;
    [[22, 0.16], [13, 0.2], [6, 0.3]].forEach(([w, a]) => { x.lineWidth = w; x.globalAlpha = a; if (this.g.bg) x.stroke(this.g.bg); x.stroke(this.g.all); });
    return (this.shoreImg = { cv, pad });
  }
  drawBase() {
    const m = 1.35, v = this.v, W = this.w * m, H = this.h * m, q = Math.min(this.dpr, 2), b = this.base || (this.base = document.createElement("canvas"));
    const pw = Math.round(W * q), ph = Math.round(H * q); if (b.width !== pw || b.height !== ph) { b.width = pw; b.height = ph; }
    const x = b.getContext("2d"), ox = v.x - (W - this.w) / 2 / v.k, oy = v.y - (H - this.h) / 2 / v.k, k = v.k * q;
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.fillStyle = this.c.sea; x.fillRect(0, 0, pw, ph);
    x.setTransform(k, 0, 0, k, -ox * k, -oy * k);
    const sh = this.shore(); x.drawImage(sh.cv, -sh.pad, -sh.pad, this.map.w + 2 * sh.pad, this.map.h + 2 * sh.pad);
    if (this.g.bg) { x.fillStyle = this.c.far; x.fill(this.g.bg); }
    x.lineJoin = "round"; x.lineWidth = 1.1 / v.k; x.strokeStyle = this.c.border;
    const moving = new Set(this.fx.filter((f) => f.kind === "win").map((f) => f.id));
    for (const s of Object.values(this.g.shapes)) {
      const on = this.active.has(s.id), st = moving.has(s.id) ? 0 : this.state[s.id] || 0;
      x.fillStyle = on ? this.c.land : this.c.off; x.fill(s.path);
      if (st) { this.colour(x, s.id, st, v.k); x.fill(s.path); }
    }
    x.stroke(this.g.all);
    if (this.g.bg) { // fade the four edges of the map into the sea
      const e = 46, { w, h } = this.map, far = 4000, clear = this.c.sea.replace("rgb(", "rgba(").replace(")", ", 0)");
      [[0, 0, e, 0, -far, -far, far + e, h + 2 * far], [w, 0, w - e, 0, w - e, -far, far + e, h + 2 * far], [0, 0, 0, e, -far, -far, w + 2 * far, far + e], [0, h, 0, h - e, -far, h - e, w + 2 * far, far + e]].forEach(([x0, y0, x1, y1, rx, ry, rw, rh]) => {
        const g = x.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, this.c.sea); g.addColorStop(1, clear); x.fillStyle = g; x.fillRect(rx, ry, rw, rh);
      });
    }
    this.baseV = { x: ox, y: oy, k: v.k, w: W, h: H }; this.dirty = false;
  }
  frame(now) {
    this.raf = 0; if (this.dead || !this.w) return;
    let busy = false;
    if (this.to) { const t = clamp((now - this.to.t0) / this.to.ms, 0, 1), e = ease(t), a = this.to.from, b = this.to.v;
      // zoom at an even pace, and keep the point under the finger still
      const k = a.k * Math.pow(b.k / a.k, e), u = Math.abs(b.k - a.k) < 1e-6 ? e : (1 / a.k - 1 / k) / (1 / a.k - 1 / b.k);
      this.v = { k, x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u };
      if (t >= 1) { this.v = { ...b }; this.to = null; this.dirty = true; } busy = true; }
    if (this.vel) { const dt = Math.min(40, now - this.vel.last), f = Math.exp(-dt / 260), before = { ...this.v }; this.vel.last = now; this.v.x -= (this.vel.x * dt) / this.v.k; this.v.y -= (this.vel.y * dt) / this.v.k; this.hold(); this.vel.x *= f; this.vel.y *= f;
      if (Math.hypot(this.vel.x, this.vel.y) < 0.02 || (Math.abs(before.x - this.v.x) < 1e-9 && Math.abs(before.y - this.v.y) < 1e-9)) { this.vel = null; this.dirty = true; } busy = true; }
    this.fx = this.fx.filter((f) => { if (now - f.t0 < f.ms) return true; if (f.kind === "win") this.dirty = true; return false; });
    if (this.fx.length || this.hint) busy = true;
    const v = this.v, b = this.baseV, still = !this.to && !this.vel && !this.push;
    const out = !b || v.x < b.x || v.y < b.y || v.x + this.w / v.k > b.x + b.w / b.k || v.y + this.h / v.k > b.y + b.h / b.k;
    if (this.dirty && (still || !b) || (out && (!b || v.k >= b.k * 0.999 || still)) || (b && (v.k > b.k * 2.2)) || (still && b && Math.abs(v.k / b.k - 1) > 0.02)) { this.drawBase(); }
    this.paint(now);
    if (busy) this.ask();
  }
  paint(now) {
    const x = this.cx, v = this.v, b = this.baseV, d = this.dpr;
    x.setTransform(d, 0, 0, d, 0, 0); x.globalAlpha = 1; x.fillStyle = this.c.sea; x.fillRect(0, 0, this.w, this.h);
    x.drawImage(this.base, (b.x - v.x) * v.k, (b.y - v.y) * v.k, (b.w / b.k) * v.k, (b.h / b.k) * v.k);
    const inMap = () => x.setTransform(d * v.k, 0, 0, d * v.k, -v.x * v.k * d, -v.y * v.k * d), inPx = () => x.setTransform(d, 0, 0, d, 0, 0);
    const lit = this.hover || this.cursor;
    if (lit && this.active.has(lit)) { inMap(); x.fillStyle = this.c.ink; x.globalAlpha = 0.16; x.fill(this.g.shapes[lit].path); x.globalAlpha = 1; }
    if (this.hint) { inMap(); x.fillStyle = this.c.hint; x.globalAlpha = calm() ? 0.5 : 0.34 + 0.22 * Math.sin(now / 210); x.fill(this.g.shapes[this.hint].path); x.globalAlpha = 1; }
    for (const f of this.fx) {
      const t = (now - f.t0) / f.ms, s = this.g.shapes[f.id]; if (t < 0) continue;
      inMap();
      if (f.kind === "win") { // the colour spreads from the capital to the borders
        const r = Math.max(...[[s.box.x0, s.box.y0], [s.box.x1, s.box.y0], [s.box.x0, s.box.y1], [s.box.x1, s.box.y1]].map(([a, c]) => Math.hypot(a - s.x, c - s.y)));
        x.save(); x.clip(s.path); this.colour(x, f.id, f.level, v.k); x.beginPath(); x.arc(s.x, s.y, Math.max(0.1, r * ease(Math.min(1, t * 1.25)) * 1.02), 0, 7); x.fill(); x.restore();
        x.globalAlpha = 1 - t; x.lineWidth = (2 + 3 * (1 - t)) / v.k; x.strokeStyle = this.c.ink; x.stroke(s.path); x.globalAlpha = 1;
      } else if (f.kind === "miss") { x.fillStyle = this.c.bad; x.globalAlpha = 0.75 * (1 - t); x.fill(s.path); x.globalAlpha = 1; }
      else { x.fillStyle = "#fff"; x.globalAlpha = 0.6 * Math.sin(Math.PI * t); x.fill(s.path); x.globalAlpha = 1; }
    }
    inPx();
    if (this.dots) this.paintDots(x, now);
  }
  paintDots(x, now) {
    const v = this.v, z = this.zoom, small = this.w < 520, r0 = clamp((small ? 4.2 : 5.2) * Math.pow(z, 0.42), 4, 10), boxes = [], P = {};
    const winning = new Map(this.fx.filter((f) => f.kind === "win").map((f) => [f.id, clamp((now - f.t0) / f.ms, 0, 1)]));
    this.active.forEach((id) => { const s = this.g.shapes[id]; P[id] = [(s.x - v.x) * v.k, (s.y - v.y) * v.k]; });
    const seen = ([a, b]) => a > -20 && b > -20 && a < this.w + 20 && b < this.h + 20;
    const order = [...this.active].filter((id) => seen(P[id])).sort((a, b) => (a === this.hint || a === this.hover || a === this.cursor) - (b === this.hint || b === this.hover || b === this.cursor));
    for (const id of order) {
      const [px, py] = P[id], st = this.state[id] || 0, t = winning.get(id), s = this.g.shapes[id], tiny = Math.max(s.main.w, s.main.h) * v.k < 13, hot = id === this.hover || id === this.cursor;
      let r = st ? (tiny ? r0 * 1.35 : r0 * 0.8) : r0; if (hot) r = r0 * 1.45; if (id === this.hint) r = r0 * (calm() ? 1.6 : 1.55 + 0.2 * Math.sin(now / 210)); if (t != null) r *= t < 0.15 ? 1.4 : Math.max(0.6, back(Math.min(1, t * 1.6)) );
      x.beginPath(); x.arc(px, py, r + 2, 0, 7); x.fillStyle = this.c.halo; x.fill();
      x.beginPath(); x.arc(px, py, r, 0, 7); x.fillStyle = id === this.hint ? this.c.hint : st ? (tiny ? this.fill(id) : this.c.onHue) : this.c.dot; x.fill();
      if (!st && id !== this.hint) { x.beginPath(); x.arc(px, py, r * 0.42, 0, 7); x.fillStyle = this.c.dotIn; x.fill(); }
      if (t != null) { x.beginPath(); x.arc(px, py, r0 + 46 * ease(t), 0, 7); x.lineWidth = 5 * (1 - t); x.strokeStyle = s && this.state[id] === 2 ? this.fill(id) : this.c.ink; x.globalAlpha = 1 - t; x.stroke(); x.globalAlpha = 1; }
      boxes.push([px - r - 3, py - r - 3, px + r + 3, py + r + 3]);
    }
    for (const f of this.fx) if (f.kind === "miss" && P[f.id]) { const t = clamp((now - f.t0) / f.ms, 0, 1), [px, py] = P[f.id], q = r0 * 1.5; x.save(); x.translate(px + Math.sin(t * 22) * 6 * (1 - t), py); x.strokeStyle = this.c.halo; x.lineCap = "round"; for (const [w, c] of [[7, this.c.halo], [4, this.c.bad]]) { x.lineWidth = w; x.strokeStyle = c; x.beginPath(); x.moveTo(-q, -q); x.lineTo(q, q); x.moveTo(q, -q); x.lineTo(-q, q); x.stroke(); } x.restore(); }
    // Names of the places you've won, wherever there is room; more of them as you zoom in
    x.font = `700 15px ${this.font}`; x.textBaseline = "middle"; x.lineJoin = "round";
    const hitBox = (b) => b[0] < 4 || b[1] < 4 || b[2] > this.w - 4 || b[3] > this.h - 4 || boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
    const latest = [...winning.keys()].pop();
    order.filter((id) => this.state[id]).sort((a, b) => (b === latest) - (a === latest)).forEach((id) => {
      const name = this.names(id), w = this.labels[name] || (this.labels[name] = x.measureText(name).width), [px, py] = P[id], g = r0 + 5;
      const spot = [[px + g, py], [px - g - w, py], [px - w / 2, py - g - 9], [px - w / 2, py + g + 9]].find(([a, c]) => !hitBox([a - 2, c - 9, a + w + 2, c + 9]));
      if (!spot) return;
      boxes.push([spot[0] - 2, spot[1] - 9, spot[0] + w + 2, spot[1] + 9]);
      x.globalAlpha = winning.has(id) ? clamp(winning.get(id) * 2 - 0.4, 0, 1) : 1;
      x.lineWidth = 4; x.strokeStyle = this.c.halo; x.strokeText(name, ...spot); x.fillStyle = this.c.ink; x.fillText(name, ...spot); x.globalAlpha = 1;
    });
  }
}
