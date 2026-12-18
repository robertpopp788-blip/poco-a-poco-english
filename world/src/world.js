// Bundled into world/world3d.js by world/src/build.sh.
// start(el, api): api.world "en"|"geo"|"es", api.player "girl"|"boy",
// api.info() -> [{k, done, status, title, sub, pics}], api.open(k), api.exit(),
// api.sail(to), api.arrive (true = arrive by boat), api.name, api.fail(e)
import { CircleGeometry, DirectionalLight, Fog, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshLambertMaterial, NoToneMapping, PCFSoftShadowMap, PerspectiveCamera, Raycaster, RingGeometry, SRGBColorSpace, Scene, Vector2, Vector3, WebGLRenderer } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { terrain } from "./terrain.js";
import { furnish } from "./furnish.js";
import { islandUI } from "./islandUI.js";
import { bunny } from "./bunny.js";
import { fishing } from "./fishing.js";
import LAYOUT_EN from "./layout.json";
import LAYOUT_GEO from "./layout_geo.json";
import LAYOUT_ES from "../layout_es.json";

const WORLDS = {
  en: {
    file: "island.glb", layout: LAYOUT_EN, pet: "art/cozy/bunny.png", star: true,
    places: {
      vocab: { name: "Word House", es: "la Casa de palabras", tile: ["Vocabulary", "Vocabulario"], tall: 4.6, say: ["New words live here!", "¡Aquí viven las palabras nuevas!"], what: ["Learn new words with pictures and sound, then review old ones.", "Aprende palabras nuevas con dibujos y sonido, y repasa las de antes."] },
      grammar: { name: "Grammar Workshop", es: "el Taller de gramática", tile: ["Grammar", "Gramática"], tall: 4.4, say: ["Let's build some sentences.", "Armemos unas oraciones."], what: ["Build sentences and pick the right word.", "Arma oraciones y elige la palabra correcta."] },
      reading: { name: "Book Tower", es: "la Torre de libros", tile: ["Reading", "Lectura"], tall: 7.0, say: ["Story time!", "¡Hora del cuento!"], what: ["Read one short story.", "Lee un cuento corto."] },
      speaking: { name: "Chat Café", es: "el Café de charla", tile: ["Speaking", "Pronunciación"], tall: 4.2, say: ["Say it out loud!", "¡Dilo en voz alta!"], what: ["Listen, then say the phrase out loud.", "Escucha y luego di la frase en voz alta."] },
      boards: { name: "Word Market", es: "el Mercado de palabras", tile: ["Word boards", "Tableros de palabras"], tall: 3.6, say: ["Match the words and pictures.", "Une las palabras con los dibujos."], what: ["Match each word to its picture.", "Une cada palabra con su dibujo."] }
    },
    boat: ["Sail to English Island"]
  },
  geo: {
    file: "geo.glb", layout: LAYOUT_GEO, pet: "art/parrot.png", star: false,
    places: {
      pres: { name: "Presidents' Hall", tile: ["US Presidents"], tall: 4.4, say: ["Who was number 16?"], what: ["Name the presidents in order, on the board."] },
      capus: { name: "The Capitol", tile: ["US Capitals"], tall: 4.4, say: ["What's the capital of Texas?"], what: ["Type the capital of each state, or tap it on the map."] },
      capeu: { name: "The Castle", tile: ["Europe Capitals"], tall: 4.9, say: ["Paris, Rome, Madrid and more!"], what: ["Type the capital of each country, or tap it on the map."] },
      flags: { name: "Flag Tower", tile: ["Flags"], tall: 5.8, say: ["So many flags!"], what: ["Name the flags of the world, region by region."] },
      looks: { name: "Twin Flags", tile: ["Look-alike flags"], tall: 3.4, say: ["Can you spot the difference?"], what: ["Tell apart the flags that look almost the same."] }
    },
    boat: ["Sail to Geography Island", "Navega a la isla de Geografía"]
  },
  es: {
    file: "es.glb", layout: LAYOUT_ES, star: true,
    places: {
      vocab: { name: "Word House", es: "La Casa de Palabras", tile: ["Vocabulary"], tall: 4.55, say: ["¡Hola! Let's learn some new words."], what: ["Learn Mexican Spanish words with pictures and audio, then review them."] },
      grammar: { name: "Workshop", es: "El Taller", tile: ["Grammar"], tall: 4.3, say: ["Let's put a sentence together."], what: ["Build Spanish sentences and choose the right word."] },
      reading: { name: "Library", es: "La Biblioteca", tile: ["Reading"], tall: 4.5, say: ["¿Listo? It's story time!"], what: ["Read a short story in Spanish and answer questions about it."] },
      speaking: { name: "Café", es: "La Cafetería", tile: ["Speaking"], tall: 3.9, say: ["¡Un café, por favor!"], what: ["Listen to Mexican Spanish, then say the phrase out loud."] },
      boards: { name: "Market", es: "El Mercado", tile: ["Word boards"], tall: 3.5, say: ["How many words do you know?"], what: ["Match Spanish words to pictures on a word board."] }
    },
    boat: ["Sail to Spanish Island", "Navega a la isla de Español"]
  }
};
const BASE = new URL(".", import.meta.url).href; // the world/ folder
const CACHE = {}; // models stay loaded between visits
const LAST = {}; // where you stood when you went into a building, per island

function load(file) {
  if (CACHE[file]) return Promise.resolve(CACHE[file]);
  const loader = new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath(BASE + "draco/"));
  return loader.loadAsync(BASE + file).then((g) => (CACHE[file] = g));
}

export function supported() {
  try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) { return false; }
}

export async function start(el, api) {
  const Wd = WORLDS[api.world] || WORLDS.en, PLACES = Wd.places, LAYOUT = Wd.layout;
  const english = Wd === WORLDS.en, spanish = Wd === WORLDS.es;
  const who = ["girl", "boy"].includes(api.player) ? api.player : english ? "girl" : "boy";
  const two = (en, es) => (english && es ? `${en} · ${es}` : en);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.classList.toggle("isl-es", spanish);
  el.innerHTML = `<div class="isl-load">${Wd.pet ? `<img src="${Wd.pet}" alt="">` : ""}<p>${two("Getting the island ready…", "Preparando la isla…")}</p></div>`;
  // Only English Island speaks two languages. Elsewhere drop the " · Spanish" half of the shared island UI.
  if (!english) {
    const cut = (x) => String(x).replace(/\s·\s[^·]*$/, "");
    const strip = (root) => { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode());) if (n.nodeValue.includes(" · ")) n.nodeValue = cut(n.nodeValue); };
    new MutationObserver((ms) => ms.forEach((m) => { m.addedNodes.forEach((n) => (n.nodeType === 3 ? n.nodeValue.includes(" · ") && (n.nodeValue = cut(n.nodeValue)) : strip(n))); if (m.type === "characterData" && m.target.nodeValue.includes(" · ")) m.target.nodeValue = cut(m.target.nodeValue); }))
      .observe(el, { childList: true, subtree: true, characterData: true });
    const toast0 = api.toast; api = { ...api, toast: (x) => toast0 && toast0(cut(x)) };
  }
  const visit = api.visit;
  // Every island can be decorated. One wallet per person; each placed item remembers its island (w, "en" when missing).
  let eco = visit?.eco || api.eco || null;
  if (eco) {
    const all = eco, wk = api.world || "en", mine = (all.placed || []).filter((p) => (p.w || "en") === wk);
    eco = new Proxy(all, { get: (t, k) => (k === "placed" ? mine : k === "otherPlaced" ? (t.placed || []).filter((p) => (p.w || "en") !== wk) : t[k]), set: (t, k, v) => { if (k === "placed") mine.splice(0, mine.length, ...v); else t[k] = v; return true; } });
    if (!visit) {
      const save0 = api.save;
      api = { ...api, save: () => { mine.forEach((p) => { p.w = wk; }); all.placed = (all.placed || []).filter((p) => (p.w || "en") !== wk).concat(mine); save0 && save0(); } };
    }
  }
  const own = visit && api.eco === visit.eco ? window.POCO_APP?.S?.eco : api.eco;
  const arrive = api.arrive || !!visit;
  let gltf, characters, items;
  try {
    [gltf, characters, items] = await Promise.all([load(Wd.file), load("characters.glb"), eco && load("items.glb").catch(() => null)]);
  } catch (e) { api.fail(e); return; }
  if (!el.isConnected) return;
  el.classList.toggle("isl-geo", api.world === "geo");
  el.classList.toggle("isle", !!eco);
  el.innerHTML = `<div class="isl-ui">
      <button class="isl-btn" data-w="exit" title="Back to the list">‹ ${two("List", "Lista")}</button>
      <div class="isl-prog" id="islProg"></div>
      <div class="isl-zoom"><button class="isl-btn" data-w="zin" aria-label="Zoom in">+</button><button class="isl-btn" data-w="zout" aria-label="Zoom out">−</button></div>
    </div>
    <div class="isl-bubble" id="islBub"></div>
    <div id="islLabels"></div>
    <div class="isl-sign" id="islCard" hidden></div>
    <p class="isl-help" id="islHelp">${two("Tap the ground to walk, or tap a building", "Toca el suelo para caminar, o toca un edificio")}</p>
    <div class="isl-fade" id="islFade"></div>`;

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
  const sea = new Mesh(new CircleGeometry(220, 64), new MeshLambertMaterial({ color: 0x86cdef }));
  sea.rotation.x = -Math.PI / 2; sea.position.y = -0.9; sea.receiveShadow = true; scene.add(sea);
  const foam = new Mesh(new RingGeometry(12.2, 13.6, 96), new MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 }));
  foam.rotation.x = -Math.PI / 2; foam.position.y = -0.86; scene.add(foam);

  // Clone the hierarchy, sharing geometry but keeping clothing and poses local to this visit.
  const world = gltf.scene.clone();
  const player = characters.scene.getObjectByName("player_" + who).clone();
  world.add(player);
  const node = (n) => world.getObjectByName(n);
  world.traverse((o) => {
    if (!o.isMesh) return;
    const m = o.material, emit = m.emissive && (m.emissive.r + m.emissive.g + m.emissive.b) > 0;
    o.material = new MeshLambertMaterial({ name: m.name, color: m.color, emissive: emit ? m.emissive.clone().multiplyScalar(0.35) : 0x000000 });
    o.castShadow = !/^(island|paths|flowers|tufts|cloud|far)/.test(o.name);
    o.receiveShadow = !/^(cloud|marker)/.test(o.name);
  });
  scene.add(world);
  const pet = node("pet"), marker = node("marker"), boat = node("boat");
  const earL = node("pet_earL"), earR = node("pet_earR"), arm = node("pet_arm"), pBody = node(player.name + "_body");
  // Hop as one, with ears, wings or gills still free to turn about their own pivots.
  const bBody = new Group();
  bBody.add(...pet.children.slice());
  pet.add(bBody);
  pet.rotation.order = "YXZ";
  marker.visible = Wd.star && !visit;
  const islet = eco?.land?.islet && LAYOUT.islet;
  if (english) for (const key of ["exp_islet", "exp_bridge"]) {
    const mesh = node(key);
    if (mesh) mesh.visible = !!islet;
  }
  const clouds = ["cloud1", "cloud2", "cloud3", "cloud4"].map(node).filter(Boolean);
  clouds.forEach((c) => (c.userData.x0 = c.userData.x0 ?? c.position.x));
  const bld = {};
  Object.keys(PLACES).forEach((k) => {
    const b = node("bld_" + k), L = LAYOUT.buildings[k];
    b.traverse((o) => (o.userData.place = k));
    bld[k] = { mesh: b, pos: new Vector3(L.pos[0], 0, L.pos[1]), door: new Vector3(L.door[0], 0, L.door[1]), r: k === "boards" || k === "looks" ? 2.0 : L.r };
  });
  boat.traverse((o) => (o.userData.place = "boat"));
  const BOAT0 = new Vector3(LAYOUT.boat[0], 0, LAYOUT.boat[1]);
  const DOCKEND = new Vector3(LAYOUT.dock[1][0], 0, LAYOUT.dock[1][1] - 0.7);
  let via = null, boatHold = !!arrive; // just got off the boat: no "sail back" sign until you've walked off the dock
  const groundMeshes = ["island", "paths", "dock"].map(node).filter(Boolean);

  if (islet) groundMeshes.push(...["exp_islet", "exp_bridge"].map(node).filter(Boolean));
  // ---------- state ----------
  const info = () => { const m = {}; api.info().forEach((x) => (m[x.k] = x)); return m; };
  let INFO = info();
  const skills = ["vocab", "grammar", "reading", "speaking"];
  const nextPlace = () => {
    if (Wd.star) for (const k of skills) if (INFO[k] && !INFO[k].done) return k;
    return null;
  };
  const meadow = islet && new Vector3(islet.x, 0, islet.z);
  const lastSpot = arrive ? DOCKEND.clone() : LAST[api.world];
  const spot = lastSpot ? lastSpot.clone() : new Vector3(0, 0, 2.6);
  player.position.copy(spot); player.rotation.y = lastSpot ? Math.atan2(-spot.x, -spot.z) : 0;
  pet.position.set(spot.x + 1, 0, spot.z + 0.8);
  boat.position.copy(BOAT0); boat.rotation.y = Math.PI; // moored, bow toward the island
  let target = null, goal = null, keys = {}, near = null, zoom = 1, camT = player.position.clone();
  let sailing = arrive ? { dir: -1, t: 0 } : null; // -1 = arriving, 1 = leaving
  const camOff = new Vector3(0, 12.5, 14.5);

  // ---------- labels over the buildings ----------
  const $q = (s) => el.querySelector(s);
  const labels = $q("#islLabels"), prog = $q("#islProg"), bub = $q("#islBub"), card = $q("#islCard"), help = $q("#islHelp"), fade = $q("#islFade");
  function drawLabels() {
    INFO = info();
    labels.innerHTML = Object.keys(PLACES).map((k) => `<button class="isl-lab ${INFO[k] && INFO[k].done ? "done" : ""}" data-w="go" data-k="${k}">${INFO[k] && INFO[k].done ? '<i class="ck">✓</i>' : ""}${PLACES[k].name}${spanish ? `<small lang="es">${PLACES[k].es}</small>` : ""}</button>`).join("")
      + `<button class="isl-lab boat" data-w="go" data-k="boat">Ecocat</button>`
      + (meadow ? '<button class="isl-lab" data-w="go" data-k="islet">Meadow · Pradera</button>' : "");
    if (visit) prog.textContent = `Visiting ${visit.name}'s island · Visitando la isla de ${visit.name}`;
    else if (Wd.star) {
      const n = skills.filter((k) => INFO[k] && INFO[k].done).length;
      prog.innerHTML = `<b>${n}</b> ${two("of 4 today", "de 4 hoy")}<span class="bar"><i style="width:${n * 25}%"></i></span>`;
    } else prog.innerHTML = `<b>Geography Island</b>`;
  }
  drawLabels();

  // ---------- the companion talks ----------
  let bubT = 0;
  function say(en, es, ms) {
    bub.innerHTML = `${en}${english && es ? `<small>${es}</small>` : ""}`;
    bub.classList.add("on"); clearTimeout(bubT);
    bubT = setTimeout(() => bub.classList.remove("on"), ms || 5200);
  }
  const nm = api.name ? ", " + esc(api.name) : "";
  const toEs = (k) => PLACES[k].es.replace(/^el /, "al ").replace(/^la /, "a la ");
  function greet() {
    if (visit || ui?.editing || fish?.active) return;
    if (!Wd.star) return say(api.arrive ? "Land ho! Welcome to Geography Island." : `Hi${nm}! Pick a game. Beat a best score?`, "", 6000);
    const k = nextPlace();
    if (spanish) {
      if (api.arrive) return say("¡Hola! I'm Ajo. Welcome to Spanish Island.");
      if (!k) return say("¡Muy bien! You finished all four today. The Market is still open!");
      return say(`¡Hola${nm}! I'm Ajo. Follow the star to the ${PLACES[k].name}.`);
    }
    if (api.arrive) say("Land ho! Welcome home.", "¡Tierra a la vista! ¡Ya estamos en casa!");
    else if (!k) say(`You did all 4 today${nm}! Bravo!`, "¡Hiciste las 4 hoy! El Mercado de palabras sigue abierto.");
    else if (!lastSpot) say(`Hi${nm}! Let's go to the ${PLACES[k].name}. Follow the star!`, `¡Hola! Vamos ${toEs(k)}. ¡Sigue la estrella!`, 7000);
    else say(`Welcome back! Next: the ${PLACES[k].name}.`, `¡Hola otra vez! Ahora vamos ${toEs(k)}.`);
  }
  const greeting = !sailing && setTimeout(greet, 500);

  // ---------- the sign that pops up outside a building (or the boat) when you get close ----------
  function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]); }
  function showCard(k) {
    near = k;
    card.dataset.c = k;
    if (visit) {
      card.innerHTML = k === "boat"
        ? '<div class="isl-stop"><b>Ecocat</b></div><button class="btn cta" data-w="sail">Sail home · Volver a casa</button>'
        : `<div class="isl-stop"><b>${PLACES[k].name}</b></div><p class="isl-what">Closed while visiting · Cerrado de visita</p>`;
    } else if (k === "boat") {
      const destinations = Object.entries(WORLDS).filter(([, w]) => w !== Wd);
      card.innerHTML = `<div class="isl-stop"><b>Ecocat</b><span>${two("Where to?", "¿Adónde vamos?")}</span></div>
        ${destinations.map(([to, w]) => `<button class="btn cta" data-w="sail" data-to="${to}">${w.boat[0]}${english ? `<small>${w.boat[1]}</small>` : ""}</button>`).join("")}
        ${eco?.inv?.rod ? '<button class="isl-btn" data-w="fish">Fish · Pescar</button>' : ""}`;
    } else {
      const i = INFO[k] || {}, P = PLACES[k], T = P.tile;
      const pic = i.pics && i.pics.length ? `<span class="isl-fan">${i.pics.slice(0, 3).map((s) => `<img src="${s}" alt="">`).join("")}</span>` : english ? `<img class="isl-tic" src="art/cozy/${k === "boards" ? "vocab" : k}.png" alt="">` : "";
      const title = spanish ? P.name : i.title || T[0], sub = spanish ? P.es : i.title ? i.sub : T[1] || i.sub;
      card.innerHTML = `<div class="isl-stop">${pic}<div><b>${esc(title)}</b><span>${esc(sub || "")}</span></div></div>
        <p class="isl-what">${spanish && i.title ? `<b>${esc(i.title)}</b> ` : ""}${P.what[0]}${english ? `<small>${P.what[1]}</small>` : ""}</p>
        <p class="isl-cs">${i.done ? two("✓ Done today", "Ya lo hiciste hoy") : esc(i.status || "")}</p>
        <button class="btn cta" data-w="open" data-k="${k}"><span>${english ? (i.done ? "Play again · Otra vez" : "Play · Jugar") : i.done ? "Play again" : "Play"}</span><small>${english && k !== "boards" ? "2 min" : ""}</small></button>
        <span class="isl-place">${spanish ? T[0] : P.name}</span>`;
      say(P.say[0], P.say[1], 4000);
    }
    card.hidden = false; card.classList.remove("pop"); void card.offsetWidth; card.classList.add("pop");
    for (const l of labels.children) l.style.opacity = l.dataset.k === k ? "0" : "";
  }
  function hideCard() { if (!near) return; near = null; card.hidden = true; for (const l of labels.children) l.style.opacity = ""; }
  const doorOf = (k) => (k === "boat" ? DOCKEND : bld[k].door);

  // ---------- input ----------
  const ray = new Raycaster(), v2 = new Vector2();
  let path = [];
  function navigate(to, k) {
    goal = k;
    path = map.route(player.position, to);
    target = path.pop() || null;
    via = path.at(-1) || null;
    help.classList.add("gone");
  }
  function pointerRay(x, y) {
    const r = cv.getBoundingClientRect();
    v2.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(v2, cam);
    return ray;
  }
  function pick(x, y) {
    if (sailing || fish?.active) return;
    pointerRay(x, y);
    if (ui?.editing) return ui.pick(ray);
    const hit = ray.intersectObjects(Object.values(bld).map((b) => b.mesh).concat([boat], groundMeshes), true)[0];
    if (!hit) return;
    const k = hit.object.userData.place;
    if (k) return walkTo(k);
    navigate(hit.point.clone().setY(0), null);
  }
  function walkTo(k) {
    if (sailing || fish?.active || ui?.editing) return;
    if (k === "islet") return navigate(meadow, null);
    if (k === "boat") boatHold = false;
    navigate(doorOf(k).clone(), k);
    if (near !== k) hideCard();
  }
  let down = null, pinch = null;
  const pts = new Map();
  cv.addEventListener("pointerdown", (e) => { if (fish?.active) { fish.reel(); return; }
    if (ui?.editing) ui.pan(pointerRay(e.clientX, e.clientY), true);
    pts.set(e.pointerId, e); down = { x: e.clientX, y: e.clientY, t: Date.now() }; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), z: zoom }; } });
  cv.addEventListener("pointermove", (e) => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, e);
    if (ui?.editing && !pinch && down && Math.hypot(e.clientX - down.x, e.clientY - down.y) >= 12) ui.pan(pointerRay(e.clientX, e.clientY));
    if (pinch && pts.size === 2) { const [a, b] = [...pts.values()]; zoom = clampZ(pinch.z * pinch.d / Math.max(20, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY))); } });
  const up = (e) => { pts.delete(e.pointerId); if (pts.size === 0 && !pinch && down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 12 && Date.now() - down.t < 600) pick(e.clientX, e.clientY); if (pts.size === 0) { pinch = null; down = null; } };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", (e) => { pts.delete(e.pointerId); pinch = null; });
  const clampZ = (z) => Math.min(1.6, Math.max(0.55, z));
  cv.addEventListener("wheel", (e) => { e.preventDefault(); zoom = clampZ(zoom * Math.exp(Math.max(-50, Math.min(50, e.deltaY)) * 0.004)); }, { passive: false });
  function go(k) {
    if (k === "boat") return card.querySelector('[data-w="sail"]')?.focus();
    if (visit) return;
    LAST[api.world] = bld[k].door.clone(); api.open(k);
  }
  const kd = (e) => { if (!el.isConnected || ui?.editing || fish?.active) return; const k = e.key.toLowerCase(); if (["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d"].includes(k)) { keys[k] = true; e.preventDefault(); } else if (k === "enter" && near && !sailing && !e.target.closest?.("button")) go(near); };
  const ku = (e) => { keys[e.key.toLowerCase()] = false; };
  addEventListener("keydown", kd); addEventListener("keyup", ku);
  el.addEventListener("click", (e) => {
    const b = e.target.closest("[data-w]"); if (!b) return;
    const w = b.dataset.w;
    if (w === "exit") api.exit();
    else if (w === "go") walkTo(b.dataset.k);
    else if (w === "open") go(b.dataset.k);
    else if (w === "fish" && near === "boat") fish?.cast();
    else if (w === "sail") setSail(b.dataset.to);
    else if (w === "zin") zoom = clampZ(zoom / 1.25);
    else if (w === "zout") zoom = clampZ(zoom * 1.25);
  });
  function setSail(to) {
    if (sailing || near !== "boat" || (!visit && (!WORLDS[to] || WORLDS[to] === Wd))) return;
    hideCard(); help.classList.add("gone"); target = null; goal = null;
    companion?.stop();
    sailing = { dir: 1, t: 0, to };
    say(english ? "All aboard! Anchors up!" : "All aboard!", "¡Todos a bordo!", 3000);
  }

  // ---------- movement ----------
  const obst = Object.values(bld).map((b) => ({ x: b.pos.x, z: b.pos.z, r: b.r + 0.35 })).concat(LAYOUT.trees.map(([x, z, r]) => ({ x, z, r: r + 0.3 })));
  const D0 = LAYOUT.dock[0], D1 = LAYOUT.dock[1];
  const onDock = (p) => Math.abs(p.x - D0[0]) < 0.75 && p.z > D0[1] - 1.5 && p.z < D1[1] - 0.3;
  function legal(p) {
    if (!map.shore(p.x, p.z)) return p.copy(player.position);
    for (const o of obst) {
      const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz);
      if (d < o.r) { p.x = o.x + (d ? dx / d : 1) * o.r; p.z = o.z + (dz / (d || 1)) * o.r; }
    }
    if (!map.shore(p.x, p.z)) p.copy(player.position);
    return p;
  }
  const tmp = new Vector3(), fwd = new Vector3();
  function turn(obj, ang, k) { let d = ang - obj.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); obj.rotation.y += d * Math.min(1, k); }

  const map = terrain(LAYOUT, obst, islet);
  let ui, furniture, companion, fish;
  if (eco) {
    const catalog = new Map((window.ISLAND_CATALOG?.items || []).map(d => [d.id, d]));
    furniture = furnish({ scene, models: items?.scene, player, pet, visit, own, eco, map, obstacles: obst, catalog, reduce });
    companion = bunny({ player, pet, arm, earL, earR, bBody, api, visit, eco, furniture, map, reduce, turn });
    function pause() {
      keys = {}; via = target = goal = null;
      companion.stop(); hideCard(); help.classList.add("gone"); bub.classList.remove("on");
      marker.visible = false;
    }
    function resume() {
      marker.visible = true;
      legal(player.position);
    }
    if (!visit) fish = fishing({ el, scene, player, eco, api, reduce, pause, resume });
    ui = islandUI({ el, api, eco, visit, scene, player, furniture, catalog, map, pause, resume });
    if (api.place && !sailing) ui.open(api.place);
  }

  // ---------- the boat trip ----------
  const SEAT_P = new Vector3(-0.45, -0.13, 1.25), SEAT_B = new Vector3(0.5, -0.13, 1.5);
  function seat() { // you and your companion ride on the front deck
    boat.updateMatrixWorld();
    boat.localToWorld(player.position.copy(SEAT_P)); boat.localToWorld(pet.position.copy(SEAT_B));
    player.rotation.y = pet.rotation.y = boat.rotation.y;
  }
  const ease = (x) => x * x * (3 - 2 * x);
  function sailStep(dt) {
    sailing.t += dt;
    const T = sailing.t;
    if (sailing.dir > 0) { // leave: turn around, sail away, fade to white, then the other island
      boat.rotation.y = Math.PI * (1 - ease(Math.min(1, T / 1.6)));
      boat.position.z = BOAT0.z + Math.max(0, T - 0.8) ** 1.6 * 4;
      boat.position.x = BOAT0.x + Math.max(0, T - 0.8) * 1.2;
      seat();
      fade.style.opacity = Math.max(0, Math.min(1, (T - 3.4) / 0.8));
      if (T > 4.3 && !sailing.done) { sailing.done = true; if (visit) api.home(); else api.sail(sailing.to); }
    } else { // arrive: sail in from the sea, then step onto the dock
      const k = Math.min(1, T / 3.2);
      boat.rotation.y = Math.PI; boat.position.set(BOAT0.x + (1 - ease(k)) * 6, 0, BOAT0.z + (1 - ease(k)) * 28);
      seat();
      fade.style.opacity = Math.max(0, 1 - T / 0.7);
      if (T > 3.4) {
        sailing = null; boat.position.copy(BOAT0);
        player.position.copy(DOCKEND); pet.position.set(DOCKEND.x + 0.8, 0, DOCKEND.z + 0.6);
        player.rotation.y = Math.PI; greet();
        if (api.place) ui?.open(api.place);
      }
    }
    boat.position.y = Math.sin(T * 2.2) * 0.05; boat.rotation.z = Math.sin(T * 1.7) * 0.025;
  }

  // ---------- loop ----------
  let last = performance.now(), t = 0, alive = true, bIdle = 0, sw = 0, sh = 0;
  function resize() {
    const w = el.clientWidth || innerWidth, h = el.clientHeight || innerHeight;
    if (w === sw && h === sh) return;
    sw = w; sh = h;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    const distance = spanish ? Math.min(2.25, Math.max(1.3, h / w)) : w < h ? 1.55 : 1;
    camOff.set(0, 12.5, 14.5).multiplyScalar(distance);
  }
  resize(); addEventListener("resize", resize);
  const P2 = new Vector3();
  function placeSign(k) { // above the building (or the boat), kept inside the screen
    if (k === "boat") { P2.copy(BOAT0); P2.y += 3.5; } else { P2.copy(bld[k].pos); P2.y += PLACES[k].tall + 0.3; }
    P2.project(cam);
    const W = el.clientWidth, H = el.clientHeight, cw = card.offsetWidth, ch = card.offsetHeight;
    const x = Math.min(W - cw / 2 - 8, Math.max(cw / 2 + 8, ((P2.x + 1) / 2) * W)), y = Math.min(H - 12, Math.max(ch + 64, ((1 - P2.y) / 2) * H));
    card.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
  }
  function project(v, dy, elx) {
    P2.copy(v); P2.y += dy; P2.project(cam);
    const vis = P2.z < 1 && Math.abs(P2.x) < 1.2 && Math.abs(P2.y) < 1.2;
    let x = ((P2.x + 1) / 2) * sw, y = ((1 - P2.y) / 2) * sh;
    if (eco && elx.parentNode === labels) y = Math.max(P2.x > 0.63 ? 129 : visit ? 92 : 84, y);
    if (spanish && elx.parentNode === labels) {
      const edge = elx.offsetWidth / 2 + 5;
      x = Math.min(sw - edge, Math.max(edge, x));
      y = Math.max(x > sw - edge - 50 ? 145 : 104, y);
    }
    elx.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
    elx.style.visibility = vis ? "" : "hidden";
  }
  const back = new Vector3(), side = new Vector3(), want = new Vector3();
  function frame(now) {
    if (!alive) return;
    if (!cv.isConnected) return stop();
    resize(); // the page slides in when it opens, so the size can change after the start
    const seconds = Math.min(0.5, (now - last) / 1000);
    const dt = Math.min(eco ? 0.06 : 0.05, seconds); last = now; t += dt;
    let moving = false, bl = 0, step = 4.6 * dt;

    const busy = sailing || ui?.editing || fish?.active;
    if (eco) el.classList.toggle("isle-sailing", !!sailing);
    if (sailing) { sailStep(dt); pBody.position.y *= 0.8; bBody.position.y *= 0.8; }
    else if (!busy) {
      // walking: keys (camera-relative) or toward the tapped spot
      const mx = (keys.arrowright || keys.d ? 1 : 0) - (keys.arrowleft || keys.a ? 1 : 0), mz = (keys.arrowdown || keys.s ? 1 : 0) - (keys.arrowup || keys.w ? 1 : 0);
      if (mx || mz) { target = null; goal = null; via = null; const l = Math.hypot(mx, mz); fwd.set(mx / l, 0, mz / l); moving = true; help.classList.add("gone"); }
      else if (target) {
        fwd.subVectors(target, player.position); fwd.y = 0;
        const d = fwd.length();
        step = Math.min(step, d);
        const close = d < 0.01;
        if (close && via) { target = path.pop(); via = path.at(-1) || null; }
        else if (close) { target = null; if (goal) { const g = goal === "boat" ? BOAT0 : bld[goal].pos; turn(player, Math.atan2(g.x - player.position.x, g.z - player.position.z), 1); } }
        else { fwd.divideScalar(d); moving = true; }
      }
      if (moving) {
        tmp.copy(player.position).addScaledVector(fwd, step);
        legal(tmp);
        const stuck = tmp.distanceTo(player.position) < 0.3 * step;
        player.position.copy(tmp);
        turn(player, Math.atan2(fwd.x, fwd.z), dt * 12);
        if (stuck && target) target = via = null;
        pBody.position.y = Math.abs(Math.sin(t * 13)) * 0.12; pBody.rotation.z = Math.sin(t * 13) * 0.08;
      } else { pBody.position.y *= 0.8; pBody.rotation.z *= 0.8; pBody.scale.y = 1 + Math.sin(t * 2.4) * 0.012; }

      // close to a building or the boat: its sign pops up (and stays until you walk a bit further away)
      let at = null, best = 1e9;
      for (const k in bld) { const d = player.position.distanceTo(bld[k].door); if (d < best) { best = d; at = k; } }
      const db = player.position.distanceTo(DOCKEND);
      if (db > 3.4) boatHold = false;
      if (db < best && !boatHold) { best = db; at = "boat"; }
      if ((!target || !goal || goal === at) && best < (at === "boat" ? 2.6 : 4.2) && at !== near) showCard(at);
      else if (near && player.position.distanceTo(doorOf(near)) > (near === "boat" ? 3.4 : 5.2)) hideCard();

      // the companion follows a little behind and to the side, hopping
      if (!companion?.tick(dt, seconds, moving)) {
        back.set(Math.sin(player.rotation.y), 0, Math.cos(player.rotation.y));
        side.set(back.z, 0, -back.x);
        want.copy(player.position).addScaledVector(back, -1.25).addScaledVector(side, 0.75);
        if (onDock(player.position)) want.set(D0[0] + 0.38, 0, player.position.z - 1.42);
        legal(want);
        const bd = tmp.subVectors(want, pet.position).setY(0); bl = bd.length();
        if (bl > 0.25) {
          pet.position.addScaledVector(bd.normalize(), Math.min(bl * 3.2, 6.5) * dt);
          turn(pet, Math.atan2(bd.x, bd.z), dt * 10);
          bBody.position.y = reduce ? 0 : Math.abs(Math.sin(t * 11)) * 0.28;
          earL.rotation.x = earR.rotation.x = -0.35 + Math.abs(Math.sin(t * 11)) * 0.3;
          bIdle = 0;
        } else {
          bIdle += dt;
          const lookAt = bub.classList.contains("on") ? cam.position : player.position; // looks at you while talking
          turn(pet, Math.atan2(lookAt.x - pet.position.x, lookAt.z - pet.position.z), dt * 4);
          const ph = bIdle % 4; // a little happy hop now and then, and an ear twitch
          bBody.position.y = !reduce && bIdle > 1 && ph < 0.35 ? Math.sin((ph / 0.35) * Math.PI) * 0.2 : bBody.position.y * 0.8;
          earL.rotation.x = earR.rotation.x *= 0.9;
          earL.rotation.z = 0.12 + (ph > 2 && ph < 2.3 ? Math.sin((ph - 2) * 21) * 0.3 : 0); earR.rotation.z = -0.12;
        }
      }
    }
    if (!companion?.active) arm.rotation.z = bub.classList.contains("on") && !reduce ? Math.sin(t * 9) * 0.35 : arm.rotation.z * 0.9; // waves while talking

    // star over the suggested building
    const nk = nextPlace() || (INFO.boards ? "boards" : null);
    if (nk && Wd.star) {
      const pos = bld[nk].pos;
      // Keep the guide above the inner roof edge in a narrow portrait view.
      marker.position.set(pos.x * (spanish && sw < sh ? 0.84 : 1), PLACES[nk].tall + 1.9 + Math.sin(t * 2.5) * 0.2, pos.z);
      marker.rotation.y = t * 1.8;
    }
    clouds.forEach((c, i) => (c.position.x = c.userData.x0 + Math.sin(t * 0.05 + i * 2) * 4));
    foam.scale.setScalar(1 + Math.sin(t * 1.2) * 0.012);
    if (!sailing) { boat.position.y = Math.sin(t * 1.6) * 0.04; boat.rotation.z = Math.sin(t * 1.3) * 0.015; }

    // camera follows smoothly
    furniture?.tick(t, dt);
    if (eco) player.visible = pet.visible = !ui.editing;
    if (ui?.editing) {
      camT.copy(ui.focus);
      cam.position.set(camT.x, 25 * zoom, camT.z + 7 * zoom);
    } else {
      want.copy(player.position);
      if (companion?.active && !reduce) want.lerp(pet.position, 0.75).setY(0);
      camT.lerp(want, Math.min(1, dt * 3));
      cam.position.copy(camT).addScaledVector(camOff, zoom);
    }
    cam.lookAt(camT.x, camT.y + 0.6, camT.z);
    renderer.render(scene, cam);

    if (fish?.active) fish.tick(now, project);
    labels.style.display = busy ? "none" : "";
    if (!busy) for (const b of labels.children) {
      const k = b.dataset.k;
      if (k === "boat") project(BOAT0, 7.2, b);
      else if (k === "islet") project(meadow, 2.4, b);
      else project(bld[k].pos, PLACES[k].tall + 0.5, b);
    }
    // Leave the strip between a lesson card and the walking player clear.
    const below = spanish && !!near;
    bub.classList.toggle("below", below);
    project(pet.position, below ? -1 : 2.0 + bBody.position.y, bub);
    if (near) placeSign(near);
    requestAnimationFrame(frame);
  }
  function stop() {
    alive = false;
    removeEventListener("resize", resize); removeEventListener("keydown", kd); removeEventListener("keyup", ku);
    clearTimeout(greeting); clearTimeout(bubT);
    if (fish?.active) fish.stop();
    scene.remove(world); // keep the loaded model for next time
    renderer.dispose(); renderer.forceContextLoss();
  }
  window.__isl = { get p() { return [player.position.x, player.position.z].map((v) => +v.toFixed(2)); }, get t() { return target && [target.x, target.z]; }, get via() { return via && [via.x, via.z]; }, get goal() { return goal; }, get sailing() { return !!sailing; } }; // for the tests
  requestAnimationFrame(frame);
  return { refresh: drawLabels, stop };
}
