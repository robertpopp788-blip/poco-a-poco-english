import { Frustum, Group, Matrix4, Sphere, Vector3 } from "three";
import { loadScene } from "./index.js";
import { visible } from "./helpers.js";
import { spots } from "./spots.js";

const point = (p) => (Array.isArray(p) ? new Vector3(p[0], 0, p.at(-1)) : new Vector3(p.x, 0, p.z));

export function mountLife(base) {
  const { scene, camera, player, map, api, el, root, island, reduce } = base;
  const abort = new AbortController(),
    signal = abort.signal;
  const guide = el.querySelector("#islBub");
  const handlers = new Map(),
    ticks = new Set(),
    cleanup = [],
    moves = new Map(),
    tags = new Map();
  const pauses = new Set(),
    layer = document.createElement("div"),
    projection = new Vector3(),
    origin = new Vector3();
  layer.className = "life-layer";
  layer.style.cssText = "position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:3";
  if (island === "deep-sea") {
    layer.style.setProperty("display", "block", "important");
    layer.style.zIndex = 13;
  }
  el.append(layer);
  let dialog,
    busy = false;
  function pause() {
    const token = {};
    pauses.add(token);
    base.halt();
    return () => {
      if (pauses.delete(token) && !pauses.size && !signal.aborted) base.restore();
    };
  }
  function card(html, actions = {}) {
    dialog?.close();
    const box = document.createElement("dialog"),
      release = pause();
    box.className = "life-card";
    box.style.cssText =
      "position:absolute;inset:auto 0 max(12px,env(safe-area-inset-bottom));margin:auto;width:min(92%,440px);max-height:75%;box-sizing:border-box;padding:18px;border:none;border-radius:24px;background:#fffaf0;color:#14374c;font:inherit;box-shadow:0 6px 32px #1236";
    box.innerHTML = '<button type="button" class="isl-btn" style="float:right" data-life-close>×</button>' + html;
    if (island === "deep-sea") box.style.setProperty("display", "block", "important");
    el.append(box);
    dialog = box;
    const close = () => {
      if (dialog === box) dialog = null;
      box.remove();
      release();
    };
    box.onclose = close;
    box.onclick = (e) => {
      const b = e.target.closest("[data-life-close],[data-action],[data-act],[data-life]");
      if (!b) return;
      e.stopPropagation();
      if (b.hasAttribute("data-life-close")) return box.close();
      const id = b.dataset.action || b.dataset.act || b.dataset.life;
      if (Object.hasOwn(actions, id)) actions[id](b, box, e);
    };
    box.showModal();
    return box;
  }
  function tag(obj, text, ms, height, fn, range) {
    const node = document.createElement(fn ? "button" : "div");
    node.className = fn ? "life-tag" : "life-bubble";
    node.style.cssText =
      "position:absolute;left:0;top:0;transform:translate(-50%,-100%);border:0;border-radius:14px;background:" +
      (fn
        ? "#14354ee8;color:white;font-size:12px;padding:4px 9px;min-height:26px;pointer-events:auto"
        : "#fff9e9;color:#16314a;font-size:15px;padding:9px 13px;white-space:pre-line;z-index:2") +
      ";font-weight:700;line-height:1.25;box-shadow:0 2px 6px #10264238;width:max-content;max-width:min(280px,86%);text-align:center";
    node.textContent = text;
    node.hidden = true;
    if (fn)
      node.onclick = (e) => {
        e.stopPropagation();
        if (!busy) fn(null, obj);
      };
    layer.append(node);
    const remove = () => {
      node.remove();
      tags.delete(node);
    };
    tags.set(node, { obj, height, range, end: ms ? performance.now() + ms : Infinity, remove });
    return remove;
  }
  function say(obj, text, ms = 3000) {
    base.hush();
    for (const [node, t] of tags) if (t.obj === obj && node.className === "life-bubble") t.remove();
    return tag(obj, text, ms, obj.userData?.lifeHeight || 2.35, null, 40);
  }
  function tap(obj, fn, label = "", options = {}) {
    const item = { fn, hidden: options.hidden || options.includeHidden };
    if (!handlers.has(obj)) handlers.set(obj, new Set());
    const list = handlers.get(obj);
    list.add(item);
    const remove = label && tag(obj, label, 0, options.height ?? 2, fn, options.range ?? 7);
    return () => {
      if (remove) remove();
      list.delete(item);
      if (!list.size) handlers.delete(obj);
    };
  }
  function pick(ray) {
    if (busy || dialog || !handlers.size) return false;
    const hits = [];
    for (const [obj, items] of handlers) {
      const hidden = [...items].some(h => h.hidden);
      if (!hidden && !visible(obj, scene)) continue;
      const hit = ray.intersectObject(obj, true).find(h => hidden || visible(h.object, scene));
      if (hit) hits.push({ obj, hit, items });
    }
    for (const { obj, hit, items } of hits.sort((a, b) => a.hit.distance - b.hit.distance)) {
      for (const item of items)
        if ((item.hidden || visible(hit.object, scene)) && item.fn(hit, obj) !== false) return true;
    }
    return false;
  }
  function walk(obj, to, opts = {}) {
    if (!to) {
      moves.delete(obj);
      return;
    }
    const path = map.route(point(obj.position), point(to));
    const move = { path, speed: typeof opts === "number" ? opts : (opts.speed ?? 1.7), done: opts.onArrive };
    moves.set(obj, move);
    return () => {
      if (moves.get(obj) === move) moves.delete(obj);
    };
  }
  function onTick(fn) {
    ticks.add(fn);
    return () => ticks.delete(fn);
  }
  function npc(model, opts = {}) {
    const group = new Group();
    group.name = opts.id || opts.name || "npc";
    group.add(model);
    group.position.copy(point(opts.at || opts.position || opts));
    group.rotation.y = opts.yaw || 0;
    group.userData.lifeHeight = (opts.height ?? 2) + 0.6;
    root.add(group);
    const y = model.position.y,
      phase = Math.random() * 6;
    const off = onTick((dt, now) => {
      if (!reduce && group.visible && group.position.distanceToSquared(player.position) < 225 && inView(group.position, 3))
        model.position.y =
          y +
          (moves.has(group) ? 0.082 * Math.abs(Math.sin(now * 9 + phase)) : 0.022 * Math.sin(now * 2.7 + phase));
    });
    const fn = opts.onTap || opts.tap;
    const untap = fn && tap(group, (hit) => fn(group, hit), opts.label ?? opts.name, opts);
    group.walk = (to, o) => walk(group, to, o ?? opts);
    group.stop = () => moves.delete(group);
    group.say = (text, ms) => say(group, text, ms);
    Object.defineProperty(group, "walking", { get: () => moves.has(group) });
    group.dispose = () => {
      off();
      untap?.();
      moves.delete(group);
      group.removeFromParent();
    };
    cleanup.push(group.dispose);
    return group;
  }
  const side = window.POCO_APP?.side?.() || api.world,
    lang = api.lang || (api.bilingual ? "bi" : "en");
  // The areas' models (world/life/*.glb) wait until the island has drawn and gone quiet, so they never compete with
  // the island's own first frames and downloads.
  let settle;
  const settled = new Promise((r) => (settle = r));
  // One camera test per frame, shared by all nearby animations (world coordinates).
  const frustum = new Frustum(), matrix = new Matrix4(), bounds = new Sphere();
  let stale = true;
  function inView(p, radius = 2) {
    if (stale) {
      camera.updateMatrixWorld();
      frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
      stale = false;
    }
    bounds.center.set(p.x, p.y ?? 0, p.z);
    bounds.radius = radius;
    return frustum.intersectsSphere(bounds);
  }
  const ctx = {
    ...base,
    load: base.load && ((path) => settled.then(() => base.load(path))),
    id: island,
    side,
    lang,
    api: { ...api, side, lang },
    two: api.two,
    save: api.save,
    timeOfDay: api.timeOfDay,
    signal,
    ground: base.ground,
    obstacles: base.colliders,
    spots: (kind) => spots(base, kind),
    tap,
    say,
    card,
    walk,
    npc,
    onTick,
    pause,
    walking: (obj) => moves.has(obj),
    clear: map.clear,
    route: (from, to) => map.route(point(from), point(to)).reverse(),
    goTo: (to) => base.navigate(point(to)),
    inView,
    get busy() {
      return busy;
    },
    get paused() {
      return !!pauses.size;
    },
  };
  function register(result) {
    if (!result) return;
    if (signal.aborted) return result.dispose?.();
    if (result.dispose) cleanup.push(() => result.dispose());
    if (result.tick) onTick((dt, t) => result.tick(dt, t));
  }
  // Far life: what the areas add to the island (villagers, decorations, critters, rides) stops drawing when it is
  // far from the player, so the islands keep to the draw budget in PERFORMANCE.md. A mesh is put on layer 31 (not
  // drawn, not tapped) and back on layer 0 when the player comes near. userData.lifeKeep on an object keeps it and its
  // children. window.__lifeCull sets the distance (0: off); instanced meshes and big batches always stay.
  const seen = new Set(), ownBefore = new Set(root.children), culled = new Set(), sphere = new Sphere(), at = new Vector3();
  const FAR = { en: 15, geo: 15, es: 15, home: 15 }[island] || 0;
  let cullWait = 0;
  function cull(dt) {
    if ((cullWait -= dt) > 0) return;
    cullWait = 0.4;
    const far = typeof window.__lifeCull === "number" ? window.__lifeCull : FAR;
    if (!far) return uncull();
    player.getWorldPosition(at);
    seen.clear();
    const walk = (o) => {
      if (o === player || o === base.pet || o.userData?.lifeKeep) return;
      if (o.isMesh && !o.isInstancedMesh && !o.isBatchedMesh && o.geometry && !o.geometry.isInstancedBufferGeometry) {
        if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
        sphere.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld);
        const hide = sphere.radius < far / 2 && (sphere.center.x - at.x) ** 2 + (sphere.center.z - at.z) ** 2 > (far + sphere.radius) ** 2;
        if (hide) { seen.add(o); if (!culled.has(o)) { o.layers.disable(0); o.layers.enable(31); culled.add(o); } }
      }
      for (const c of o.children) walk(c);
    };
    for (const c of root.children) if (!ownBefore.has(c)) walk(c);
    for (const o of culled) if (!seen.has(o)) { o.layers.enable(0); o.layers.disable(31); culled.delete(o); }
  }
  function uncull() { for (const o of culled) { o.layers.enable(0); o.layers.disable(31); } culled.clear(); }
  cleanup.push(uncull);
  // Tests can keep one area alone on the island: window.__lifeOnly = ["homeDecor", ...] (index.js names).
  const only = Array.isArray(window.__lifeOnly) ? window.__lifeOnly : null;
  // Resolves once scene handlers are registered. Models may still be loading.
  ctx.ready = loadScene(island).then(features => {
    if (signal.aborted) return;
    for (const [name, feature] of Object.entries(features)) {
      if (only && !only.includes(name)) continue;
      try {
        const result = feature.install(ctx);
        if (result?.then) result.then(register).catch(e => console.error(name, e));
        else register(result);
      } catch (e) { console.error(name, e); }
    }
  }).catch(e => console.error("life scene", island, e));
  const placed = [], speaking = new Set();
  function tick(dt, now, blocked = false) {
    stale = true;
    busy = blocked;
    if (settle) {
      const go = settle;
      settle = null;
      if (window.requestIdleCallback) requestIdleCallback(() => go(), { timeout: 1500 });
      else setTimeout(go, 600);
    }
    for (const [obj, m] of moves) {
      let d = dt * m.speed;
      const p = obj.position;
      while (d > 0 && m.path.length) {
        const q = m.path.at(-1),
          x = q.x - p.x,
          z = q.z - p.z,
          r = Math.hypot(x, z);
        if (r < 0.001) {
          m.path.pop();
          continue;
        }
        const k = Math.min(1, d / r),
          a = p.x + x * k,
          b = p.z + z * k;
        if (!map.clear(a, b)) {
          moves.delete(obj);
          break;
        }
        p.x = a;
        p.z = b;
        obj.rotation.y = Math.atan2(x, z);
        d -= r;
        if (k === 1) m.path.pop();
      }
      if (!m.path.length && moves.delete(obj)) {
        try {
          m.done?.(obj);
        } catch (e) {
          console.error("life arrival", e);
        }
      }
    }
    if (FAR) cull(dt);
    for (const fn of ticks) {
      try {
        fn(dt, now);
      } catch (e) {
        ticks.delete(fn);
        console.error("life tick", e);
      }
    }
    if (layer.hidden !== busy) layer.hidden = busy;
    if (!tags.size) return;
    camera.updateMatrixWorld();
    const w = el.clientWidth,
      h = el.clientHeight,
      stamp = performance.now();
    const rect = guide?.classList.contains("on") && guide.getBoundingClientRect();
    player.getWorldPosition(origin);
    placed.length = 0;
    speaking.clear();
    for (const [node, t] of tags) if (node.className === "life-bubble") speaking.add(t.obj);
    for (const [node, t] of tags) {
      if (stamp >= t.end) {
        t.remove();
        continue;
      }
      const label = node.className === "life-tag";
      if (busy || !visible(t.obj, scene) || (label && speaking.has(t.obj))) {
        if (!node.hidden) node.hidden = true;
        continue;
      }
      t.obj.getWorldPosition(projection);
      if (projection.distanceToSquared(origin) > t.range * t.range) {
        if (!node.hidden) node.hidden = true;
        continue;
      }
      projection.y += t.height;
      projection.project(camera);
      if (Math.abs(projection.x) > 1 || Math.abs(projection.y) > 1 || Math.abs(projection.z) > 1) {
        if (!node.hidden) node.hidden = true;
        continue;
      }
      const margin = label ? 34 : Math.min(144, w * 0.44);
      const x = Math.round(Math.max(margin, Math.min(w - margin, ((1 + projection.x) * w) / 2)));
      const y = Math.round(Math.max(label ? 82 : 132, ((1 - projection.y) * h) / 2));
      if (label) {
        if (
          (rect && x > rect.left - 32 && x < rect.right + 32 && y > rect.top && y < rect.bottom + 26) ||
          placed.some((p) => Math.abs(x - p.x) < 53 && Math.abs(y - p.y) < 27)
        ) {
          if (!node.hidden) node.hidden = true;
          continue;
        }
        placed.push(t);
      }
      if (node.hidden) node.hidden = false;
      if (t.x !== x || t.y !== y) {
        t.x = x;
        t.y = y;
        node.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
      }
    }
  }
  function dispose() {
    if (signal.aborted) return;
    abort.abort();
    dialog?.close();
    dialog?.remove();
    layer.remove();
    for (const fn of cleanup.reverse())
      try {
        fn();
      } catch (e) {
        console.error("life dispose", e);
      }
    handlers.clear();
    moves.clear();
    tags.clear();
    ticks.clear();
    pauses.clear();
  }
  return {
    tick,
    pick,
    dispose,
    ctx,
    get paused() {
      return !!pauses.size;
    },
  };
}
