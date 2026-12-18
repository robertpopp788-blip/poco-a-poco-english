// The 3D island home (English side). Bundled into world/world3d.js by world/src/build.sh.
// start(el, api): api.info() -> [{k, done, status}], api.open(k), api.exit(), api.name
import { CircleGeometry, DirectionalLight, Fog, HemisphereLight, Mesh, MeshBasicMaterial, MeshLambertMaterial, NoToneMapping, PCFSoftShadowMap, PerspectiveCamera, Raycaster, RingGeometry, SRGBColorSpace, Scene, Vector2, Vector3, WebGLRenderer } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import LAYOUT from "./layout.json";

const PLACES = {
  vocab: { name: "Word House", es: "la Casa de palabras", skill: "Vocabulary", say: ["New words live here!", "¡Aquí viven las palabras nuevas!"] },
  grammar: { name: "Grammar Workshop", es: "el Taller de gramática", skill: "Grammar", say: ["Let's build some sentences.", "Armemos unas oraciones."] },
  reading: { name: "Book Tower", es: "la Torre de libros", skill: "Reading", say: ["Story time!", "¡Hora del cuento!"] },
  speaking: { name: "Chat Café", es: "el Café de charla", skill: "Speaking", say: ["Say it out loud!", "¡Dilo en voz alta!"] },
  boards: { name: "Word Market", es: "el Mercado de palabras", skill: "Word boards", say: ["Match the words and pictures.", "Une las palabras con los dibujos."] }
};
const WHAT = {
  vocab: ["Learn new words with pictures and sound, then review old ones.", "Aprende palabras nuevas con dibujos y sonido, y repasa las de antes."],
  grammar: ["Build sentences and pick the right word.", "Arma oraciones y elige la palabra correcta."],
  reading: ["Read one short story.", "Lee un cuento corto."],
  speaking: ["Listen, then say the phrase out loud.", "Escucha y luego di la frase en voz alta."],
  boards: ["Match each word to its picture.", "Une cada palabra con su dibujo."]
};
const TILE = { vocab: ["Vocabulary", "Vocabulario"], grammar: ["Grammar", "Gramática"], reading: ["Reading", "Lectura"], speaking: ["Speaking", "Pronunciación"], boards: ["Word boards", "Tableros de palabras"] };
const TALL = { vocab: 4.6, grammar: 4.4, reading: 7.0, speaking: 4.2, boards: 3.6 }; // roof heights, for labels and the star
const toEs = (k) => PLACES[k].es.replace(/^el /, "al ").replace(/^la /, "a la ");
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const BASE = new URL(".", import.meta.url).href; // the world/ folder
let gltfCache = null; // the model stays loaded between visits
let lastSpot = null; // where she stood when she went into a building

function load() {
  if (gltfCache) return Promise.resolve(gltfCache);
  const draco = new DRACOLoader().setDecoderPath(BASE + "draco/");
  const loader = new GLTFLoader().setDRACOLoader(draco);
  return loader.loadAsync(BASE + "island.glb").then((g) => (gltfCache = g));
}

export function supported() {
  try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) { return false; }
}

export async function start(el, api) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.innerHTML = `<div class="isl-load"><img src="art/cozy/bunny.png" alt=""><p>Getting the island ready… · Preparando la isla…</p></div>`;
  let gltf;
  try { gltf = await load(); } catch (e) { api.fail(e); return; }
  if (!el.isConnected) return;
  el.innerHTML = `<div class="isl-ui">
      <button class="isl-btn" data-w="exit" title="Back to the list">‹ List · Lista</button>
      <div class="isl-prog" id="islProg"></div>
      <div class="isl-zoom"><button class="isl-btn" data-w="zin" aria-label="Zoom in">+</button><button class="isl-btn" data-w="zout" aria-label="Zoom out">−</button></div>
    </div>
    <div class="isl-bubble" id="islBub"></div>
    <div id="islLabels"></div>
    <div class="isl-sign" id="islCard" hidden></div>
    <p class="isl-help" id="islHelp">Tap the ground to walk, or tap a building · Toca el suelo para caminar, o toca un edificio</p>`;

  // ---------- renderer, scene, camera ----------
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NoToneMapping;
  const cv = renderer.domElement; cv.className = "isl-cv";
  el.prepend(cv);
  const scene = new Scene();
  scene.fog = new Fog(0xdcefff, 45, 110);
  const cam = new PerspectiveCamera(36, 1, 0.5, 300);

  scene.add(new HemisphereLight(0xfff4fa, 0xb7e3a6, 1.9));
  const sun = new DirectionalLight(0xfff0de, 2.1);
  sun.position.set(-9, 20, 12); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 60 });
  sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4;
  scene.add(sun, sun.target);

  // sea and a soft ring of foam around the island
  const sea = new Mesh(new CircleGeometry(220, 64), new MeshLambertMaterial({ color: 0x86cdef }));
  sea.rotation.x = -Math.PI / 2; sea.position.y = -0.9; sea.receiveShadow = true; scene.add(sea);
  const foam = new Mesh(new RingGeometry(12.2, 13.6, 96), new MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 }));
  foam.rotation.x = -Math.PI / 2; foam.position.y = -0.86; scene.add(foam);

  // the model: soft matte colours, shadows on
  const world = gltf.scene;
  const node = (n) => world.getObjectByName(n);
  world.traverse((o) => {
    if (!o.isMesh) return;
    const m = o.material, emit = m.emissive && (m.emissive.r + m.emissive.g + m.emissive.b) > 0;
    o.material = new MeshLambertMaterial({ color: m.color, emissive: emit ? m.emissive.clone().multiplyScalar(0.35) : 0x000000 });
    o.castShadow = !/^(island|paths|flowers|tufts|cloud|far)/.test(o.name);
    o.receiveShadow = !/^(cloud|marker)/.test(o.name);
  });
  scene.add(world);
  const player = node("player"), bunny = node("bunny"), marker = node("marker");
  const earL = node("bunny_earL"), earR = node("bunny_earR"), arm = node("bunny_arm"), pBody = node("player_body"), bBody = node("bunny_body");
  const clouds = ["cloud1", "cloud2", "cloud3", "cloud4"].map(node).filter(Boolean);
  clouds.forEach((c) => (c.userData.x0 = c.position.x));
  const bld = {};
  Object.keys(PLACES).forEach((k) => {
    const b = node("bld_" + k), L = LAYOUT.buildings[k];
    b.traverse((o) => (o.userData.place = k));
    bld[k] = { mesh: b, pos: new Vector3(L.pos[0], 0, L.pos[1]), door: new Vector3(L.door[0], 0, L.door[1]), r: k === "boards" ? 2.0 : L.r };
  });
  const groundMeshes = ["island", "paths", "dock"].map(node).filter(Boolean);

  // ---------- state ----------
  const info = () => { const m = {}; api.info().forEach((x) => (m[x.k] = x)); return m; };
  let INFO = info();
  const nextPlace = () => ["vocab", "grammar", "reading", "speaking"].find((k) => INFO[k] && !INFO[k].done) || null;
  const spot = lastSpot ? lastSpot.clone() : new Vector3(0, 0, 2.6);
  player.position.copy(spot);
  if (lastSpot) player.rotation.y = Math.atan2(-spot.x, -spot.z); // facing the plaza
  bunny.position.set(spot.x + 1, 0, spot.z + 0.8);
  let target = null, goal = null, keys = {}, near = null, zoom = 1, camT = player.position.clone();
  const camOff = new Vector3(0, 12.5, 14.5);

  // ---------- labels over the buildings ----------
  const labels = $q("#islLabels"), prog = $q("#islProg"), bub = $q("#islBub"), card = $q("#islCard"), help = $q("#islHelp");
  function $q(s) { return el.querySelector(s); }
  function drawLabels() {
    INFO = info();
    labels.innerHTML = Object.keys(PLACES).map((k) => `<button class="isl-lab ${INFO[k] && INFO[k].done ? "done" : ""}" data-w="go" data-k="${k}">${INFO[k] && INFO[k].done ? '<i class="ck">✓</i>' : ""}${PLACES[k].name}</button>`).join("");
    const four = ["vocab", "grammar", "reading", "speaking"], n = four.filter((k) => INFO[k] && INFO[k].done).length;
    prog.innerHTML = `<b>${n}</b> of 4 today · de 4 hoy<span class="bar"><i style="width:${n * 25}%"></i></span>`;
  }
  drawLabels();

  // ---------- the bunny talks ----------
  let bubT = 0;
  function say(en, es, ms) {
    bub.innerHTML = `${en}${es ? `<small>${es}</small>` : ""}`;
    bub.classList.add("on"); clearTimeout(bubT);
    bubT = setTimeout(() => bub.classList.remove("on"), ms || 5200);
  }
  const nm = api.name ? ", " + api.name : "";
  setTimeout(() => {
    const k = nextPlace();
    if (!k) say(`You did all 4 today${nm}! Bravo!`, "¡Hiciste las 4 hoy! El Mercado de palabras sigue abierto.");
    else if (!lastSpot) say(`Hi${nm}! Let's go to the ${PLACES[k].name}. Follow the star!`, `¡Hola! Vamos ${toEs(k)}. ¡Sigue la estrella!`, 7000);
    else say(`Welcome back! Next: the ${PLACES[k].name}.`, `¡Hola otra vez! Ahora vamos ${toEs(k)}.`);
  }, 500);

  // ---------- the sign that pops up outside a building when she gets close: which game it is ----------
  function showCard(k) {
    near = k;
    const i = INFO[k] || {}, T = TILE[k], W = WHAT[k];
    const pic = i.pics && i.pics.length ? `<span class="isl-fan">${i.pics.slice(0, 3).map((s) => `<img src="${s}" alt="">`).join("")}</span>` : `<img class="isl-tic" src="art/cozy/${k === "boards" ? "vocab" : k}.png" alt="">`;
    card.dataset.c = k;
    card.innerHTML = `<div class="isl-stop">${pic}<div><b>${i.title || T[0]}</b><span>${i.title ? esc(i.sub || "") : T[1]}</span></div></div>
      <p class="isl-what">${W[0]}<small>${W[1]}</small></p>
      <p class="isl-cs">${i.done ? "✓ Done today · Ya lo hiciste hoy" : i.status || ""}</p>
      <button class="btn cta" data-w="open" data-k="${k}"><span>${i.done ? "Play again · Otra vez" : "Play · Jugar"}</span><small>${k === "boards" ? "" : "2 min"}</small></button>
      <span class="isl-place">${PLACES[k].name}</span>`;
    card.hidden = false; card.classList.remove("pop"); void card.offsetWidth; card.classList.add("pop");
    for (const l of labels.children) l.style.opacity = l.dataset.k === k ? "0" : "";
    say(PLACES[k].say[0], PLACES[k].say[1], 4000);
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]); }
  function hideCard() { if (!near) return; near = null; card.hidden = true; for (const l of labels.children) l.style.opacity = ""; }

  // ---------- input ----------
  const ray = new Raycaster(), v2 = new Vector2();
  function pick(x, y) {
    const r = cv.getBoundingClientRect();
    v2.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(v2, cam);
    const hit = ray.intersectObjects(Object.values(bld).map((b) => b.mesh).concat(groundMeshes), true)[0];
    if (!hit) return;
    const k = hit.object.userData.place;
    if (k) return walkTo(k);
    goal = null; target = hit.point.clone().setY(0); help.classList.add("gone");
  }
  function walkTo(k) { goal = k; target = bld[k].door.clone(); if (near !== k) hideCard(); help.classList.add("gone"); }
  let down = null, pinch = null;
  const pts = new Map();
  cv.addEventListener("pointerdown", (e) => { pts.set(e.pointerId, e); down = { x: e.clientX, y: e.clientY, t: Date.now() }; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), z: zoom }; } });
  cv.addEventListener("pointermove", (e) => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, e); if (pinch && pts.size === 2) { const [a, b] = [...pts.values()]; zoom = clampZ(pinch.z * pinch.d / Math.max(20, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY))); } });
  const up = (e) => { pts.delete(e.pointerId); if (pts.size === 0 && !pinch && down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 12 && Date.now() - down.t < 600) pick(e.clientX, e.clientY); if (pts.size === 0) { pinch = null; down = null; } };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", (e) => { pts.delete(e.pointerId); pinch = null; });
  const clampZ = (z) => Math.min(1.6, Math.max(0.55, z));
  cv.addEventListener("wheel", (e) => { e.preventDefault(); zoom = clampZ(zoom * Math.exp(Math.max(-50, Math.min(50, e.deltaY)) * 0.004)); }, { passive: false });
  const kd = (e) => { if (!el.isConnected) return; const k = e.key.toLowerCase(); if (["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d"].includes(k)) { keys[k] = true; e.preventDefault(); } else if (k === "enter" && near) { lastSpot = bld[near].door.clone(); api.open(near); } };
  const ku = (e) => { keys[e.key.toLowerCase()] = false; };
  addEventListener("keydown", kd); addEventListener("keyup", ku);
  el.addEventListener("click", (e) => {
    const b = e.target.closest("[data-w]"); if (!b) return;
    const w = b.dataset.w;
    if (w === "exit") api.exit();
    else if (w === "go") walkTo(b.dataset.k);
    else if (w === "open") { lastSpot = bld[b.dataset.k].door.clone(); api.open(b.dataset.k); }
    else if (w === "zin") zoom = clampZ(zoom / 1.25);
    else if (w === "zout") zoom = clampZ(zoom * 1.25);
  });

  // ---------- movement ----------
  const obst = Object.values(bld).map((b) => ({ x: b.pos.x, z: b.pos.z, r: b.r + 0.35 })).concat(LAYOUT.trees.map(([x, z, r]) => ({ x, z, r: r + 0.3 })));
  const D0 = LAYOUT.dock[0], D1 = LAYOUT.dock[1];
  const onDock = (p) => Math.abs(p.x - D0[0]) < 0.75 && p.z > D0[1] - 1.5 && p.z < D1[1] - 0.3;
  function legal(p) {
    if (Math.hypot(p.x, p.z) > LAYOUT.radius && !onDock(p)) {
      if (Math.hypot(p.x, p.z) > LAYOUT.radius) { const f = LAYOUT.radius / Math.hypot(p.x, p.z); if (!onDock(p)) { p.x *= f; p.z *= f; } }
    }
    for (const o of obst) {
      const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz);
      if (d < o.r) { p.x = o.x + (dx / (d || 1)) * o.r; p.z = o.z + (dz / (d || 1)) * o.r; }
    }
    return p;
  }
  const tmp = new Vector3(), fwd = new Vector3();
  function turn(obj, ang, k) { let d = ang - obj.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); obj.rotation.y += d * Math.min(1, k); }

  // ---------- loop ----------
  let last = performance.now(), t = 0, alive = true, bIdle = 0;
  let sw = 0, sh = 0;
  function resize() {
    const w = el.clientWidth || innerWidth, h = el.clientHeight || innerHeight;
    if (w === sw && h === sh) return;
    sw = w; sh = h;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    camOff.set(0, 12.5, 14.5).multiplyScalar(w < h ? 1.55 : 1);
  }
  resize(); addEventListener("resize", resize);
  const P2 = new Vector3();
  function placeSign(k) { // above the building, kept inside the screen
    P2.copy(bld[k].pos); P2.y += TALL[k] + 0.3; P2.project(cam);
    const W = el.clientWidth, H = el.clientHeight, cw = card.offsetWidth, ch = card.offsetHeight;
    const x = Math.min(W - cw / 2 - 8, Math.max(cw / 2 + 8, ((P2.x + 1) / 2) * W)), y = Math.min(H - 12, Math.max(ch + 64, ((1 - P2.y) / 2) * H));
    card.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
  }
  function project(v, dy, elx) {
    P2.copy(v); P2.y += dy; P2.project(cam);
    const vis = P2.z < 1 && Math.abs(P2.x) < 1.2 && Math.abs(P2.y) < 1.2;
    elx.style.transform = `translate(${((P2.x + 1) / 2) * el.clientWidth}px, ${((1 - P2.y) / 2) * el.clientHeight}px) translate(-50%, -100%)`;
    elx.style.visibility = vis ? "" : "hidden";
  }
  function frame(now) {
    if (!alive) return;
    if (!cv.isConnected) return stop();
    resize(); // the page slides in when it opens, so the size can change after the start
    const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;

    // walking: keys (camera-relative) or toward the tapped spot
    let mx = (keys.arrowright || keys.d ? 1 : 0) - (keys.arrowleft || keys.a ? 1 : 0), mz = (keys.arrowdown || keys.s ? 1 : 0) - (keys.arrowup || keys.w ? 1 : 0);
    let moving = false;
    if (mx || mz) { target = null; goal = null; const l = Math.hypot(mx, mz); fwd.set(mx / l, 0, mz / l); moving = true; help.classList.add("gone"); }
    else if (target) {
      fwd.subVectors(target, player.position); fwd.y = 0;
      const d = fwd.length();
      if (d < 0.15) { target = null; if (goal) { turn(player, Math.atan2(bld[goal].pos.x - player.position.x, bld[goal].pos.z - player.position.z), 1); } }
      else { fwd.divideScalar(d); moving = true; }
    }
    if (moving) {
      tmp.copy(player.position).addScaledVector(fwd, 4.6 * dt);
      legal(tmp);
      const stuck = tmp.distanceTo(player.position) < 0.3 * 4.6 * dt;
      player.position.copy(tmp);
      turn(player, Math.atan2(fwd.x, fwd.z), dt * 12);
      if (stuck && target && !goal) target = null;
      pBody.position.y = Math.abs(Math.sin(t * 13)) * 0.12; pBody.rotation.z = Math.sin(t * 13) * 0.08;
    } else { pBody.position.y *= 0.8; pBody.rotation.z *= 0.8; pBody.scale.y = 1 + Math.sin(t * 2.4) * 0.012; }

    // close to a building: its sign pops up (and stays until she walks a bit further away)
    let at = null, best = 1e9;
    for (const k in bld) { const d = player.position.distanceTo(bld[k].door); if (d < best) { best = d; at = k; } }
    if (best < 4.2 && at !== near) showCard(at);
    else if (near && player.position.distanceTo(bld[near].door) > 5.2) hideCard();

    // the bunny follows a little behind and to the side, hopping
    const back = new Vector3(Math.sin(player.rotation.y), 0, Math.cos(player.rotation.y));
    const side = new Vector3(back.z, 0, -back.x);
    const want = player.position.clone().addScaledVector(back, -1.25).addScaledVector(side, 0.75);
    legal(want);
    const bd = tmp.subVectors(want, bunny.position).setY(0), bl = bd.length();
    if (bl > 0.25) {
      const sp = Math.min(bl * 3.2, 6.5);
      bunny.position.addScaledVector(bd.normalize(), sp * dt);
      turn(bunny, Math.atan2(bd.x, bd.z), dt * 10);
      bBody.position.y = reduce ? 0 : Math.abs(Math.sin(t * 11)) * 0.28;
      earL.rotation.x = earR.rotation.x = -0.35 + Math.abs(Math.sin(t * 11)) * 0.3;
      bIdle = 0;
    } else {
      bIdle += dt;
      const lookAt = bub.classList.contains("on") ? cam.position : player.position; // looks at you while she talks
      turn(bunny, Math.atan2(lookAt.x - bunny.position.x, lookAt.z - bunny.position.z), dt * 4);
      const ph = bIdle % 4; // a little happy hop now and then, and an ear twitch
      bBody.position.y = !reduce && bIdle > 1 && ph < 0.35 ? Math.sin((ph / 0.35) * Math.PI) * 0.2 : bBody.position.y * 0.8;
      earL.rotation.x = earR.rotation.x *= 0.9;
      earL.rotation.z = 0.12 + (ph > 2 && ph < 2.3 ? Math.sin((ph - 2) * 21) * 0.3 : 0); earR.rotation.z = -0.12;
    }

    arm.rotation.z = bub.classList.contains("on") && !reduce ? Math.sin(t * 9) * 0.35 : arm.rotation.z * 0.9; // waves while talking

    // star over the suggested building
    const nk = nextPlace() || (INFO.boards ? "boards" : null);
    if (nk) { marker.position.set(bld[nk].pos.x, TALL[nk] + 1.9 + Math.sin(t * 2.5) * 0.2, bld[nk].pos.z); marker.rotation.y = t * 1.8; }
    clouds.forEach((c, i) => (c.position.x = c.userData.x0 + Math.sin(t * 0.05 + i * 2) * 4));
    foam.scale.setScalar(1 + Math.sin(t * 1.2) * 0.012);

    // camera follows smoothly
    camT.lerp(player.position, Math.min(1, dt * 3));
    cam.position.copy(camT).addScaledVector(camOff, zoom);
    cam.lookAt(camT.x, camT.y + 0.6, camT.z);
    renderer.render(scene, cam);

    for (const b of labels.children) { const k = b.dataset.k; project(bld[k].pos, TALL[k] + 0.5, b); }
    project(bunny.position, 2.0 + bBody.position.y, bub);
    if (near) placeSign(near);
    requestAnimationFrame(frame);
  }
  function stop() {
    alive = false;
    removeEventListener("resize", resize); removeEventListener("keydown", kd); removeEventListener("keyup", ku);
    scene.remove(world); // keep the loaded model for next time
    renderer.dispose(); renderer.forceContextLoss();
  }
  requestAnimationFrame(frame);
  return { refresh: drawLabels, stop };
}
