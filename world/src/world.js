// Bundled into world/world3d.js by world/src/build.sh.
// start(el, api): api.world "en"|"geo"|"es"|"home", api.player "girl"|"boy",
// api.info() -> [{k, done, status, title, sub, pics}], api.open(k), api.exit(),
// api.sail(to), api.arrive (true = arrive by boat), api.name, api.fail(e)
import { DirectionalLight, Fog, GreaterDepth, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshLambertMaterial, PCFShadowMap, PerspectiveCamera, Raycaster, Scene, Vector2, Vector3, WebGLRenderer } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { scenery, villageMap } from "./village.js";
import { coast } from "./coast.js";
import { islandClock } from "./timeOfDay.js";
import { daylight } from "./daylight.js";
import { quality } from "./quality.js";
import G from "../../util.js";
import { house, cottageDoor, roomDoor, roomAngle } from "./house.js";
import { terrain } from "./terrain.js";
import { islandBar } from "./phone.js";
import { islandGuide, rig, readLook, islandLook, avatar } from "./look.js";
import LAYOUT_EN from "./layout.json";
import LAYOUT_GEO from "./layout_geo.json";
import LAYOUT_ES from "../layout_es.json";

import LAYOUT_HOME from "../layout_home.json";

const WORLDS = {
  en: {
    file: "island.glb", layout: LAYOUT_EN, pet: "art/cozy/bunny.png", star: true,
    places: {
      grammar: { name: "Grammar Workshop", es: "el Taller de gramática", tile: ["Grammar", "Gramática"], tall: 4.4, say: ["Let's build some sentences.", "Armemos unas oraciones."], what: ["Build sentences and pick the right word.", "Arma oraciones y elige la palabra correcta."] },
      translate: { bld: "reading", name: "Translate", es: "Traducir", at: "Translate", toEs: "a Traducir", tile: ["Translate", "Traducir"], tall: 7.0, say: ["Let's translate!", "¡A traducir!"], what: ["Read a short paragraph in English, then write it in Spanish.", "Lee un párrafo corto en inglés y escríbelo en español."] },
      speaking: { name: "Chat Café", es: "el Café de charla", tile: ["Speaking", "Pronunciación"], tall: 4.2, say: ["Say it out loud!", "¡Dilo en voz alta!"], what: ["Listen, then say the phrase out loud.", "Escucha y luego di la frase en voz alta."] },
      boards: { name: "Word Market", es: "el Mercado de palabras", tile: ["Word boards", "Tableros de palabras"], tall: 3.6, say: ["Match the words and pictures.", "Une las palabras con los dibujos."], what: ["Match each word to its picture.", "Une cada palabra con su dibujo."] }
    },
    boat: ["Sail to English Island", "Navega a la isla de Inglés"]
  },
  geo: {
    file: "geo.glb", layout: LAYOUT_GEO, pet: "art/parrot.png", star: false,
    places: {
      pres: { name: "Presidents' Hall", tile: ["US Presidents"], tall: 4.4, say: ["Who was number 16?"], what: ["Name the presidents in order, on the board."] },
      capus: { name: "The Capitol", tile: ["US Capitals"], tall: 4.4, say: ["What's the capital of Texas?"], what: ["Type the capital of each state, or tap it on the map."] },
      capeu: { name: "World Capitals", game: "world", tile: ["World Capitals", "Europe, Africa"], tall: 5, say: ["From Paris to Nairobi, how many capitals do you know?"], what: ["Pick a continent and name each country's capital."] },
      flags: { name: "Flag Tower", tile: ["Flags"], tall: 5.8, say: ["So many flags!"], what: ["Name the flags of the world, region by region."] },
      looks: { name: "Twin Flags", tile: ["Look-alike flags"], tall: 3.4, say: ["Can you spot the difference?"], what: ["Tell apart the flags that look almost the same."] }
    },
    boat: ["Sail to Geography Island", "Navega a la isla de Geografía"]
  },
  es: {
    file: "es.glb", layout: LAYOUT_ES, star: true,
    places: {
      grammar: { name: "Workshop", es: "El Taller", tile: ["Grammar"], tall: 4.3, say: ["Let's put a sentence together."], what: ["Build Spanish sentences and choose the right word."] },
      translate: { bld: "reading", name: "Translate", es: "Traducir", at: "Translate", tile: ["Translate"], tall: 4.5, say: ["¿List{o|a}? Let's translate!"], what: ["Read a short paragraph in Spanish, then write it in English."] },
      speaking: { name: "Café", es: "La Cafetería", tile: ["Speaking"], tall: 3.9, say: ["¡Un café, por favor!"], what: ["Listen to Mexican Spanish, then say the phrase out loud."] },
      boards: { name: "Market", es: "El Mercado", tile: ["Word boards"], tall: 3.5, say: ["How many words do you know?"], what: ["Match Spanish words to pictures on a word board."] }
    },
    boat: ["Sail to Spanish Island", "Navega a la isla de Español"]
  },
  home: {
    file: "home.glb", layout: LAYOUT_HOME, places: {}, star: false,
    boat: ["Sail home", "Volver a casa"]
  }
};
const BASE = new URL(".", import.meta.url).href; // the world/ folder
const CACHE = {}; // models stay loaded between visits
const LAST = {}; // where you stood when you went into a building, per island

// One decoder pool across the islands, characters and furnishings. Cache the
// pending load too, but allow retries after an interrupted download.
let decoder;
function load(file, progress) {
  if (CACHE[file]) return CACHE[file];
  const draco = decoder ||= new DRACOLoader().setDecoderPath(BASE + "draco/").preload();
  const loader = new GLTFLoader().setDRACOLoader(draco);
  return CACHE[file] = loader.loadAsync(BASE + file, progress).then(({ scene }) => ({ scene })).catch(error => {
    delete CACHE[file];
    if (decoder === draco) decoder = null;
    throw error;
  });
}

export function supported() {
  try { const c = document.createElement("canvas"); return !!c.getContext("webgl2"); } catch (e) { return false; }
}

export async function start(el, api) {
  const visit = api.visit;
  const Wd = visit ? WORLDS.home : WORLDS[api.world] || WORLDS.en;
  const PLACES = Wd.places, LAYOUT = Wd.layout;
  const home = Wd === WORLDS.home, village = !home;
  const english = Wd === WORLDS.en, spanish = Wd === WORLDS.es;
  // How I look (app.js look()), drawn the same way here, in friends' snapshots and in presence (look.js).
  const mine = readLook(api.look, { p: ["girl", "boy"].includes(api.player) ? api.player : english ? "girl" : "boy", pk: api.eco?.pets?.active || api.pet || "bunny", wear: api.eco?.wear });
  const who = mine.p;
  const bilingual = api.lang ? api.lang === "bi" : english;
  const two = (en, es) => G.gx(bilingual && es ? `${en} · ${es}` : en); // gx: "¿List{o|a}?" follows the character
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.classList.toggle("isl-es", spanish);
  el.innerHTML = `<div class="isl-load">${Wd.pet ? `<img src="${Wd.pet}" alt="">` : ""}<p>${two("Getting the island ready…", "Preparando la isla…")}</p><progress aria-label="Loading" max="1" value="0"></progress></div>`;
  const eco = home ? visit?.eco || api.eco : null;
  const size = eco?.land?.size ?? (eco?.land?.islet ? 4 : 1);
  const tier = home && (LAYOUT.tiers[size - 1] || LAYOUT.tiers[0]);
  const owned = visit ? null : eco?.pets; // Only the player's own lawn hosts resting companions.
  const petKind = mine.pk;
  // Who greets you on a friend's island when they are not here live: their own character, clothes and companion.
  const hostLook = visit ? islandLook(visit.eco, { p: who }) : null;
  const guideKind = home ? null : spanish ? "ajo" : english ? "bunny" : "parrot";
  const localClock = islandClock();
  api = { ...api, two, bilingual, reduce, timeOfDay:localClock.read, photo() {
    // Read in the render task so normal frames need no preserved drawing buffer.
    renderer.render(scene, cam);
    const photo = document.createElement("canvas");
    photo.width = cv.width; photo.height = cv.height;
    const context = photo.getContext("2d");
    context.fillStyle = api.timeOfDay().darkness > .5 ? "#" + scene.fog.color.getHexString() : room ? "#ffefd9" : "#a6e6fa";
    context.fillRect(0, 0, cv.width, cv.height);
    context.drawImage(cv, 0, 0);
    return photo.toDataURL("image/png");
  } };
  const arrive = api.arrive || !!visit;
  const live = window.POCO_RT?.on && window.POCO_CLOUD?.user();
  const extra = id => !["bunny", "parrot", "ajo"].includes(id);
  const needsPets = extra(petKind) || (hostLook?.pk && extra(hostLook.pk)) || owned?.owned.some(p => extra(p.id)) || eco?.inv?.memorial || eco?.placed?.some(p => p.id === "memorial");
  const needsItems = eco || live || Object.keys(mine.wear.pet).length || Object.keys(mine.wear.player).length;
  const meter = el.querySelector("progress");
  const count = 2 + Number(!!needsItems) + Number(!!(needsPets || live));
  const fractions = {};
  function model(file) {
    const update = f => {
      fractions[file] = f;
      meter.value = Object.values(fractions).reduce((a,b) => a+b, 0) / count;
    };
    return load(file, e => { if (e.total) update(.85 * e.loaded / e.total); }).finally(() => update(1));
  }
  let gltf, characters, items, extras, life, residence, clothes;
  try {
    [gltf, characters, items, extras, residence, clothes] = await Promise.all([
      model(Wd.file), model("characters.glb"), needsItems && model("items.glb").catch(() => null),
      needsPets ? model("companions.glb") : live && model("companions.glb").catch(() => null),
      home && import("./home.js"),
      !home && needsItems && import("./wardrobe.js")
    ]);
  } catch (e) { api.fail(e); return; }
  if (!el.isConnected) return;
  el.classList.toggle("isl-geo", api.world === "geo");
  el.classList.toggle("isle", !!eco);
  el.innerHTML = `<div class="isl-ui">
      <button class="isl-btn" data-w="exit" title="Back to the list">‹ ${two("List", "Lista")}</button>
      <div class="isl-mid"><div class="isl-prog" id="islProg"></div><div class="isl-hud" id="islHud"></div></div>
      <div class="isl-zoom"><button class="isl-btn" data-w="zin" aria-label="Zoom in">+</button><button class="isl-btn" data-w="zout" aria-label="Zoom out">−</button></div>
    </div>
    <div id="islLabels"></div>
    <div class="isl-bubble" id="islBub"></div>
    <section class="isl-sign" id="islCard" aria-live="polite" hidden></section>
    <p class="isl-help" id="islHelp">${home ? visit ? two("Choose Ecocat to sail", "Elige Ecocat para navegar") : two("Ecocat to sail, La Reina to fish", "Ecocat para navegar, La Reina para pescar") : two("Tap to walk, hold to run", "Toca para caminar, mantén para correr")}</p>
    <div class="isl-fade" id="islFade"></div>`;

  // ---------- renderer, scene, camera ----------
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  const updateQuality = quality(renderer);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const cv = renderer.domElement; cv.className = "isl-cv";
  el.prepend(cv);
  const scene = new Scene();
  const style = home ? "home" : spanish ? "es" : english ? "en" : "geo";
  const radius = home ? tier.radius : LAYOUT.coast;
  const { sea, clock, haze, bounce, dark } = coast(style, radius);
  scene.add(sea);
  scene.fog = new Fog(haze, 36, 90);
  const outdoorCam = new PerspectiveCamera(36, 1, 0.5, 300);
  let cam = outdoorCam, room = null, transitioning = false;
  const sky = new HemisphereLight(0xfff5fc, bounce, 1.84);
  scene.add(sky);
  const sun = new DirectionalLight(0xfff0de, 2.1);
  sun.position.set(-9, 20, 12); sun.castShadow = true;
  const shadowSize = village && devicePixelRatio > 1 ? 1536 : 2048;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 60 });
  sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4;
  scene.add(sun, sun.target);

  // Clone the hierarchy, sharing geometry but keeping clothing and poses local to this visit.
  const world = gltf.scene.clone();
  const player = characters.scene.getObjectByName("player_" + who).clone();
  const pet = rig(petKind, characters, extras);
  pet.name = "pet";
  world.add(player, pet);
  const guide = guideKind && islandGuide(guideKind, characters);
  if (guide) world.add(guide.root);
  const node = (n) => world.getObjectByName(n);
  const paints = new Map();
  function shade(o) {
    if (!o.isMesh) return;
    const m = o.material, emit = m.emissive && (m.emissive.r + m.emissive.g + m.emissive.b) > 0;
    if (!paints.has(m)) paints.set(m, new MeshLambertMaterial({ name: m.name, color: m.color, vertexColors: m.vertexColors, emissive: emit ? m.emissive.clone().multiplyScalar(0.35) : 0x000000 }));
    o.material = paints.get(m);
    o.castShadow = !/^(island|paths|flowers|tufts|cloud|far)/.test(o.name);
    o.receiveShadow = !/^(cloud|marker)/.test(o.name);
  }
  world.traverse(shade);
  scene.add(world);
  const light = daylight({ style, layout:LAYOUT, scene, world, sky, sun, haze, bounce, dark, el });
  if (owned) api.bedtime = residence.bedtime(api,pet);
  const sceneryStep = village && scenery(world, sun);
  const marker = node("marker"), boat = node("boat");
  const earL = pet.getObjectByName("pet_earL"), earR = pet.getObjectByName("pet_earR"), arm = pet.getObjectByName("pet_arm"), pBody = node(player.name + "_body");
  // Hop as one, with ears, wings or gills still free to turn about their own pivots.
  const bBody = new Group();
  bBody.add(...pet.children.slice());
  pet.add(bBody);
  pet.rotation.order = "YXZ";
  marker.visible = false;
  // Behind a tree or a building the player still shows: a lavender silhouette drawn only where something hides her.
  // It draws after the scenery and before the player (render order 1, then 2), so her own parts never tint her.
  // Checked once a second so clothes put on later get one too.
  const ghostMat = new MeshBasicMaterial({ color: 0xb48cc0, depthFunc: GreaterDepth, depthWrite: false, fog: false });
  let ghostAt = -1e9;
  const ghosted = new WeakSet(); // not in userData: a clone of the player copies userData as JSON
  function ghosts(now) {
    ghostMat.visible = !sailing;
    if (now - ghostAt < 1000) return;
    ghostAt = now;
    pBody.traverse((o) => {
      if (!o.isMesh || ghosted.has(o) || o.userData.isGhost) return;
      const g = new Mesh(o.geometry, ghostMat);
      g.userData.isGhost = true; g.raycast = () => {}; g.renderOrder = 1; o.renderOrder = 2;
      ghosted.add(o); o.add(g);
    });
  }
  const bld = {};
  Object.keys(PLACES).forEach((k) => {
    const B = PLACES[k].bld || k, b = node("bld_" + B), L = LAYOUT.buildings[B]; // Translate uses the old reading building
    b.traverse((o) => (o.userData.place = k));
    bld[k] = { mesh: b, pos: new Vector3(L.pos[0], 0, L.pos[1]), door: new Vector3(L.door[0], 0, L.door[1]), r: k === "boards" || k === "looks" ? 2.0 : L.r };
  });
  boat.traverse((o) => (o.userData.place = "boat"));
  const BOAT0 = new Vector3(LAYOUT.boat[0], 0, LAYOUT.boat[1]);
  const DOCKEND = new Vector3(LAYOUT.dock[1][0], 0, LAYOUT.dock[1][1] - 0.7);
  let via = null, boatHold = !!arrive; // just got off the boat: no "sail back" sign until you've walked off the dock
  const groundMeshes = ["island", "paths", "dock"].map(node).filter(Boolean);

  if (home) {
    node("cottage").traverse(o => o.userData.place = "cottage");
    groundMeshes.push(node("boardwalk"));
    LAYOUT.tiers.forEach((t, i) => {
      const n = i + 1;
      node("land_" + n).visible = t.radius <= tier.radius;
      node("shore_" + n).visible = t === tier;
      if (t.radius <= tier.radius) groundMeshes.push(node("lawn_" + n));
    });
  }
  // ---------- state ----------
  let INFO, signsDirty, hadTags;
  const skills = ["grammar", "translate", "speaking"];
  const nextPlace = () => Wd.star && skills.find(k => INFO[k] && !INFO[k].done);
  const lastSpot = arrive ? DOCKEND : LAST[api.world];
  const spot = lastSpot || new Vector3(home ? .65 : 0, 0, home ? 1.2 : 2.6);
  player.position.copy(spot); player.rotation.y = lastSpot ? Math.atan2(-spot.x, -spot.z) : 0;
  if (home && !arrive) pet.position.set(spot.x + .75, 0, spot.z - 1.25);
  else pet.position.set(spot.x + 1, 0, spot.z + .8);
  boat.position.copy(BOAT0); boat.rotation.y = Math.PI; // moored, bow toward the island
  let target = null, goal = null, keys = {}, near = null, zoom = 1, camT = player.position.clone();
  let sailing = arrive ? { dir: -1, t: 0 } : null; // -1 = arriving, 1 = leaving
  const camOff = new Vector3(0, 12.5, 14.5);

  // ---------- labels over the buildings ----------
  const $q = (s) => el.querySelector(s);
  const labels = $q("#islLabels"), prog = $q("#islProg"), hud = $q("#islHud"), bub = $q("#islBub"), card = $q("#islCard"), help = $q("#islHelp"), fade = $q("#islFade");
  function drawLabels() {
    signsDirty = true;
    INFO = home ? {} : Object.fromEntries(api.info().map(x => [x.k, x]));
    labels.innerHTML = Object.keys(PLACES).map((k) => `<button class="isl-lab ${INFO[k] && INFO[k].done ? "done" : ""}" data-w="go" data-k="${k}">${INFO[k] && INFO[k].done ? '<i class="ck">✓</i>' : ""}${PLACES[k].name}${spanish ? `<small lang="es">${PLACES[k].es}</small>` : ""}</button>`).join("")
      + (home && !visit ? `<button class="isl-lab charter-label" data-w="go" data-k="charter">La Reina</button>` : "")
      + `<button class="isl-lab boat" data-w="go" data-k="boat">Ecocat</button>`;
    if (room?.bunks) prog.textContent = two("Bunkhouse","Dormitorio");
    else if (room) prog.textContent = visit ? two(`Visiting ${visit.name}’s house`, `En casa de ${visit.name}`) : two("My house", "Mi casa");
    else if (visit) prog.textContent = two(`Visiting ${visit.name}'s island`, `Visitando la isla de ${visit.name}`);
    else if (home) prog.textContent = two("My island", "Mi isla");
    else if (Wd.star) {
      const n = skills.filter((k) => INFO[k] && INFO[k].done).length;
      prog.innerHTML = `<b>${n}</b> ${two(`of ${skills.length} today`, `de ${skills.length} hoy`)}<span class="bar"><i style="width:${Math.round(n / skills.length * 100)}%"></i></span>`;
    } else prog.innerHTML = `<b>Geography Island</b>`;
  }
  drawLabels();

  // ---------- the companion talks ----------
  let bubT = 0;
  function say(en, es, ms) {
    bub.innerHTML = G.gx(`${en}${bilingual && es ? `<small>${es}</small>` : ""}`); // "¿List{o|a}?" follows the character
    bub.classList.add("on"); clearTimeout(bubT);
    bubT = setTimeout(() => bub.classList.remove("on"), ms || 5200);
  }
  const nm = api.name ? ", " + esc(api.name) : "";
  const at = (k) => PLACES[k].at || "the " + PLACES[k].name; // "the Chat Café", but just "Translate"
  const toEs = (k) => PLACES[k].toEs || PLACES[k].es.replace(/^el /, "al ").replace(/^la /, "a la ");
  function greet(arrival = api.arrive) {
    if (visit || room || transitioning || ui?.editing || fish?.active || sailing) return;
    if (life) return life.greet(say);
    if (home) return say(`Welcome home${nm}!`, "¡Ya estamos en casa!", 3200);
    if (!Wd.star) return say(arrival ? "Land ho! Welcome to Geography Island." : `Hi${nm}! Pick a game. Beat a best score?`, "", 6000);
    const k = nextPlace();
    if (spanish) {
      if (arrival) return say("¡Hola! I'm Ajo. Welcome to Spanish Island.");
      if (!k) return say("¡Muy bien! You finished all three today. The Market is still open!");
      return say(`¡Hola${nm}! I'm Ajo. Let’s go to ${at(k)}.`);
    }
    if (arrival) say("Land ho! Welcome to English Island.", "¡Tierra a la vista! ¡Llegamos a la isla de Inglés!");
    else if (!k) say(`You did all 3 today${nm}! Bravo!`, "¡Hiciste las 3 hoy! El Mercado de palabras sigue abierto.");
    else if (!lastSpot) say(`Hi${nm}! Let's go to ${at(k)}.`, `¡Hola! Vamos ${toEs(k)}.`, 7000);
    else say(`Welcome back! Next: ${at(k)}.`, `¡Hola otra vez! Ahora vamos ${toEs(k)}.`);
  }
  const greeting = !sailing && setTimeout(greet, 500);

  // ---------- the sign that pops up outside a building (or the boat) when you get close ----------
  function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]); }
  let dismissed = null;
  function showCard(k) {
    tools.close();
    near = k;
    card.dataset.c = k;
    if (k === "bunkhouse") {
      card.innerHTML = `<button class="btn cta" data-w="open" data-k="bunkhouse">${two("Enter bunkhouse", "Entrar al dormitorio")}</button>`;
    } else if (k === "cottage") {
      card.innerHTML = `<button class="btn cta" data-w="open" data-k="cottage">${two("Go inside", "Entrar")}</button>`;
    } else if (k === "boat") {
      const destinations = Object.entries(WORLDS).filter(([, w]) => visit ? w === WORLDS.home : w !== Wd);
      card.innerHTML = `<div class="isl-stop"><b>Ecocat</b><span>${two("Where to?", "¿Adónde vamos?")}</span></div>
        ${destinations.map(([to, w]) => `<button class="btn cta" data-w="sail" data-to="${to}">${w.boat[0]}${bilingual ? `<small>${w.boat[1]}</small>` : ""}</button>`).join("")}
        ${charter ? `<button class="btn cta" data-w="charter">La Reina<small>${two("Deep-sea fishing","Pesca de altura")}</small></button>` : ""}
        ${!visit && eco?.inv?.rod ? `<button class="isl-btn" data-w="fish">${two("Fish", "Pescar")}</button>` : ""}`;
    } else {
      const P = PLACES[k], T = P.tile, i = INFO[P.game || k] || {};
      const pic = i.pics && i.pics.length ? `<span class="isl-fan">${i.pics.slice(0, 3).map((s) => `<img src="${s}" alt="">`).join("")}</span>` : english ? `<img class="isl-tic" src="art/cozy/${k === "boards" ? "vocab" : P.bld || k}.png" alt="">` : "";
      const title = spanish ? P.name : i.title || T[0];
      const sub = spanish ? P.es : P.game ? T[1] : !bilingual ? "" : i.title ? i.sub : T[1] || i.sub;
      const place = spanish ? T[0] : P.name;
      card.innerHTML = `<div class="isl-stop">${pic}<div>${title !== place ? `<small class="isl-kicker">${esc(place)}</small>` : ""}<b>${esc(title)}</b><span>${esc(sub || "")}</span></div></div>
        <p class="isl-what">${spanish && i.title ? `<b>${esc(i.title)}</b> ` : ""}${P.what[0]}${bilingual && P.what[1] ? `<small>${P.what[1]}</small>` : ""}</p>
        <p class="isl-cs">${i.done ? two("✓ Done today", "Ya lo hiciste hoy") : esc(i.status || "")}</p>
        <button class="btn cta" data-w="open" data-k="${k}"><span>${i.done ? two("Play again", "Otra vez") : two("Play", "Jugar")}</span><small>${english && k !== "boards" ? "2 min" : ""}</small></button>
        <p class="isl-tip">${two(P.say[0], P.say[1])}</p>`;
      say(P.say[0], P.say[1], 4000);
    }
    card.insertAdjacentHTML("afterbegin", `<button type="button" class="isl-close" data-w="dismiss" aria-label="${two("Close", "Cerrar")}">×</button>`);
    if (atlas) atlas.moveCompass(card.querySelector(".isl-stop"));
    card.hidden = false; card.scrollTop = 0;
    el.classList.add("isle-sign");
  }
  function hideCard() {
    if (!near) return;
    if (atlas) atlas.moveCompass();
    near = null; card.hidden = true;
    el.classList.remove("isle-sign");
  }
  function dismissCard() {
    dismissed = near; hideCard(); bub.classList.remove("on");
  }
  const lodging = () => life?.crew?.evening?.sites;
  const doorOf = (k) => k === "boat" || k === "charter" ? DOCKEND : k === "cottage" ? cottageDoor :
    k === "bunkhouse" ? lodging().door : k === "outside" ? room.door || roomDoor : bld[k].door;

  // ---------- input ----------
  const ray = new Raycaster(), v2 = new Vector2();
  let path = [];
  let running = false;
  function navigate(to, k, run = false) {
    running = village && (run || !!k || player.position.distanceToSquared(to) > 100);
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
  function pick(x, y, run) {
    if (sailing || transitioning || fish?.active) return;
    pointerRay(x, y);
    if (ui?.editing) return ui.pick(ray);
    if (activity?.pick(ray) || activity?.paused) return;
    // Harvest replaces the farm meshes synchronously. A second tap can arrive
    // before the next render has updated the new meshes' world transforms.
    if (furniture?.plots) world.updateMatrixWorld();
    if (guide && guide.root.visible && ray.intersectObject(guide.root, true).length) {
      if (near) dismissCard();
      clearTimeout(greeting);
      return greet(false);
    }
    if (!room && life?.crew?.pick(ray)) {
      clearTimeout(greeting);
      if (life.crew.card.active) {
        if (near) dismissCard();
        target=goal=via=null;
        keys={};
        bub.classList.remove("on");
      }
      return;
    }
    const site = !room && lodging()?.pick(ray);
    if (site === "bunkhouse") return walkTo(site);
    if (site === "tavern") return window.POCO_JOBS.page();
    if (!room && furniture?.pickPen(ray)) return; // Farm care
    if (furniture?.plots.pick(ray)) return;
    if (mp?.pick(ray)) return;
    mp?.unfollow();
    if (room) {
      if (room.bunks && ray.intersectObject(room.beds,true).length) return window.POCO_JOBS.page();
      const hit = ray.intersectObjects([room.exit, room.boards], true)[0];
      if (hit && room.exit.getObjectById(hit.object.id)) walkTo("outside");
      else if (hit) navigate(hit.point.clone().setY(0), null);
      return;
    }
    const places = home ? [node("cottage")] : Object.values(bld).map(b => b.mesh).filter(o => o.visible);
    if (charter) places.push(charter.boat);
    const hit = ray.intersectObjects(places.concat([boat], groundMeshes), true)[0];
    if (!hit) return;
    const k = hit.object.userData.place;
    if (k) return walkTo(k);
    navigate(hit.point.clone().setY(0), null, run);
  }
  function walkTo(k) {
    if (sailing || transitioning || fish?.active || ui?.editing) return;
    mp?.unfollow();
    if (k === "boat" || k === "charter") boatHold = false;
    navigate(doorOf(k).clone(), k);
    dismissed = null;
    hideCard();
  }
  let down = null, pinch = null;
  let hold, lastTap;
  const pts = new Map();
  cv.addEventListener("pointerdown", (e) => { if (fish?.active) { fish.reel(); return; }
    if (ui?.editing) ui.pan(pointerRay(e.clientX, e.clientY), true);
    clearTimeout(hold);
    pts.set(e.pointerId, e); down = { x: e.clientX, y: e.clientY, t: Date.now() };
    if (village && pts.size === 1) hold = setTimeout(() => {
      pick(down.x, down.y, true);
      down = null;
    }, 310);
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), z: zoom }; } });
  cv.addEventListener("pointermove", (e) => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, e);
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) >= 12) clearTimeout(hold);
    if (ui?.editing && !pinch && down && Math.hypot(e.clientX - down.x, e.clientY - down.y) >= 12) ui.pan(pointerRay(e.clientX, e.clientY));
    if (pinch && pts.size === 2) { const [a, b] = [...pts.values()]; zoom = clampZ(pinch.z * pinch.d / Math.max(20, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY))); } });
  const up = e => {
    clearTimeout(hold);
    pts.delete(e.pointerId);
    if (pts.size) return;
    if (e.type === "pointerup" && !pinch && down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 12 && Date.now() - down.t < 600) {
      const twice = lastTap && down.t - lastTap.t < 360 && Math.hypot(down.x-lastTap.x, down.y-lastTap.y) < 44;
      pick(e.clientX, e.clientY, !!twice);
      lastTap = down;
    }
    pinch = down = null;
  };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  el.addEventListener("click", e => {
    if (!charter?.active || !e.target.matches(".charter") || activity?.ctx.island!=="deep-sea") return;
    pointerRay(e.clientX,e.clientY);
    ray.setFromCamera(v2,activity.ctx.camera);
    activity.pick(ray);
  });
  const clampZ = (z) => room ? Math.min(1.4, Math.max(.46, z)) : Math.min(home ? 3.3 : 3.6, Math.max(home ? .36 : .55, z));
  cv.addEventListener("wheel", (e) => { e.preventDefault(); zoom = clampZ(zoom * Math.exp(Math.max(-50, Math.min(50, e.deltaY)) * 0.004)); }, { passive: false });
  function go(k) {
    if (k === "boat") return card.querySelector('[data-w="sail"]')?.focus();
    if (k === "bunkhouse" && near === k) return changeRoom(true,null,true);
    if (k === "cottage" && near === k) return changeRoom(true);
    if (home) return;
    // The globe keeps its original castle door in the layout.
    LAST[api.world] = bld[k].door.clone(); api.open(PLACES[k].game || k);
  }
  const kd = (e) => {
    if (!el.isConnected || activity?.paused || charter?.active || tools.open || ui?.editing || fish?.active || document.querySelector("dialog[open], .msn-wrap")) return;
    const k = e.key.toLowerCase();
    keys.shift = e.shiftKey;
    if (k === "escape" && near) return dismissCard();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d"].includes(k)) {
      keys[k] = true; e.preventDefault();
    } else if (k === "enter" && near && !sailing && !e.target.closest?.("button")) go(near);
  };
  const ku = (e) => { keys[e.key.toLowerCase()] = false; };
  addEventListener("keydown", kd); addEventListener("keyup", ku);
  el.addEventListener("click", (e) => {
    const b = e.target.closest("[data-w]"); if (!b) return;
    const w = b.dataset.w;
    if (transitioning) return;
    if (w === "dismiss") dismissCard();
    else if (w === "outside") changeRoom(false);
    else if (w === "exit") api.exit();
    else if (w === "go") walkTo(b.dataset.k);
    else if (w === "open") go(b.dataset.k);
    else if (w === "charter" && near === "boat") charter?.open();
    else if (w === "fish" && near === "boat") fish?.cast();
    else if (w === "sail") setSail(b.dataset.to);
    else if (w === "zin") zoom = clampZ(zoom / 1.25);
    else if (w === "zout") zoom = clampZ(zoom * 1.25);
  });
  function setSail(to) {
    if (sailing || near !== "boat" || (visit ? to !== "home" : !WORLDS[to] || WORLDS[to] === Wd)) return;
    fade.style.transition = "";
    hideCard(); help.classList.add("gone"); target = null; goal = null;
    companion?.stop();
    sailing = { dir: 1, t: 0, to };
    say(english ? "All aboard! Anchors up!" : "All aboard!", "¡Todos a bordo!", 3000);
  }

  // ---------- movement ----------
  let obst = Object.values(bld).map((b) => ({ x: b.pos.x, z: b.pos.z, r: Math.min(b.r + .35, b.pos.distanceTo(b.door) - .08) })).concat((home ? tier.colliders : LAYOUT.trees).map(([x, z, r]) => ({ x, z, r: r + 0.3 })));
  if (village && LAYOUT.buildings.vocab) {
    const { pos, r } = LAYOUT.buildings.vocab;
    obst.push({ x: pos[0], z: pos[1], r });
  }
  if (guide) obst.push(guide.obstacle);
  const D0 = LAYOUT.approach || LAYOUT.dock[0], D1 = LAYOUT.dock[1];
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

  let map = terrain(LAYOUT, obst, tier);
  let lawn, ui, furniture, companion, fish, charter, changeRoom, dressUp, redecorate, mp;
  const gardens = [];
  let doorHold = false;
  const catalog = needsItems && new Map((window.ISLAND_CATALOG?.items || []).map(d => [d.id, d]));
  if (eco) {
    const { furnish, bunny, islandUI, deepSea, fishing } = residence;
    function space(root, map, obst, room = null) {
      const furniture = furnish({ scene: root, models: items?.scene, extras: extras?.scene, player, pet, petKind, visit, own: { wear: mine.wear }, eco, map, obstacles: obst, catalog, reduce, load, api });
      gardens.push(furniture.plots);
      const companion = bunny({ player, pet, book: room?.book, arm, earL, earR, bBody, api, visit, eco, furniture, map, reduce, turn });
      return { room, map, obst, furniture, companion };
    }
    lawn = space(world, map, obst);
    ({ furniture, companion } = lawn);
    dressUp = lawn.furniture.dress;
    if (visit) {
      const host = new Group(), a = avatar({ look: hostLook, characters, extras, shade, dress: dressUp });
      a.body.position.set(-1.8, 0, 0.4); a.body.rotation.y = 0.55;
      a.body.name = "visit_host_player";
      host.add(a.body);
      if (a.buddy) { a.buddy.position.set(-0.9, 0, 1.15); a.buddy.rotation.y = 0.3; a.buddy.name = "visit_host_pet"; host.add(a.buddy); }
      host.name = "visit_host";
      world.add(host);
    }
    if (!visit && furniture.entries.length !== (eco.placed || []).length) {
      // Old islands may have overlapped each other or extended past today's beach.
      eco.placed = furniture.entries.map(e => e.item);
      api.save();
      api.toast(two("Some items went back into My things", "Algunos objetos volvieron a Mis cosas"));
    }
    function pause() {
      keys = {}; via = target = goal = null;
      companion.stop(); hideCard(); help.classList.add("gone"); bub.classList.remove("on");
    }
    function resume() {
      if (room && !map.clear(player.position.x, player.position.z)) player.position.copy(roomDoor);
      legal(player.position);
    }
    if (!visit) charter = deepSea({ el, world, api, eco, player, characters, extras, shade, pause, resume, reduce });
    if (!visit) fish = fishing({ el, scene, player, eco, api, reduce, pause, resume });
    ui = islandUI({ el, api, eco, visit, scene, furniture, catalog, map, pause, resume });
    let inside, outdoorZoom;
    changeRoom = async (enter, place, bunks=false) => {
      if (transitioning || ui.editing || sailing || fish?.active || enter === !!room) return;
      transitioning = true;
      pause();
      const exit = $q("[data-w=exit], [data-w=outside]");
      el.classList.add("isle-changing");
      const ms = reduce || place ? 0 : 260;
      fade.style.transition = `opacity ${ms}ms`;
      fade.style.opacity = 1;
      try {
        const outside = room?.bunks ? lodging().door : cottageDoor;
        const [model] = await Promise.all([enter && !bunks && !inside && load("house.glb"), new Promise(resolve => setTimeout(resolve, ms))]);
        if (!el.isConnected) return;
        if (model) {
          const root = model.scene.clone();
          // Wall and floor finishes are editable independently of other surfaces.
          root.traverse(o => { shade(o); if (o.isMesh) o.material = o.material.clone(); });
          const interior = house(root, catalog, eco);
          const walls = interior.layout.colliders.map(([x,z,r]) => ({ x, z, r: r+.3 }));
          inside = space(root, terrain(interior.layout, walls), walls, interior);
          scene.add(root);
        }
        let next = enter ? inside : lawn;
        if (bunks) {
          const room = lodging().room;
          if (!room.root.parent) scene.add(room.root);
          next = { ...lawn, room, map: room.map, obst: room.walls };
        }
        if (room) room.root.visible = false;
        ({ room, map, obst, furniture, companion } = next);
        ui.space(next);
        if (enter) outdoorZoom = zoom;
        zoom = enter ? 1 : outdoorZoom;
        cam = room?.camera || outdoorCam;
        world.visible = sea.visible = !enter;
        if (room) room.root.visible = true;
        (enter ? room.root : world).add(player, pet);
        sky.groundColor.set(enter ? 0xffcfba : bounce);
        sun.position.set(enter ? 6 : -9, 20, 12);
        player.position.copy(enter ? room.door || roomDoor : outside);
        player.rotation.y = enter ? 1.15 : 0;
        pet.position.copy(player.position);
        if (enter) {
          pet.position.x += 1.1;
          pet.position.z -= .66;
          pet.rotation.y = roomAngle;
        } else pet.position.z += .72;
        legal(pet.position);
        camT.copy(player.position);
        doorHold = true;
        exit.dataset.w = enter ? "outside" : "exit";
        exit.textContent = enter ? "‹ " + two("Go outside", "Salir") : "‹ " + two("List", "Lista");
        exit.title = exit.textContent;
        el.classList.toggle("isle-room", enter);
        drawLabels();
        if (place) ui.open(place);
      } catch (error) {
        console.error(error);
        api.toast(two("The house couldn’t load. Try again.", "No se pudo cargar la casa. Inténtalo de nuevo."));
      } finally {
        fade.style.opacity = 0;
        el.classList.remove("isle-changing");
        transitioning = false;
      }
    };
    // A friend redecorated while you visit: rebuild their things in place.
    redecorate = (decor) => {
      Object.assign(eco, decor);
      for (const s of [lawn, inside]) if (s) { s.companion.stop(); s.furniture.rebuild(); }
      inside?.room.paint();
    };
    if (!visit && api.place && !sailing) {
      if (catalog.get(api.place)?.cat === "home") changeRoom(true, api.place);
      else ui.open(api.place);
    }
  } else if (needsItems) {
    dressUp = clothes.wardrobe({ models: items?.scene, extras: extras?.scene, catalog, petKind }).dress;
    dressUp(player, "player", mine.wear.player);
    dressUp(pet, "pet", mine.wear.pet);
  }
  // ---------- MISSIONS: the same bottom bar on the learning islands, and the quick-checks pill under the title ----------
  // "My island" fades to white and sails home; the personal island then greets you arriving by boat.
  function goHome() {
    if (sailing || transitioning || fish?.active) return;
    transitioning = true; keys = {}; target = goal = via = null;
    hideCard(); help.classList.add("gone"); companion?.stop();
    const ms = reduce ? 0 : 420;
    fade.style.transition = `opacity ${ms}ms`; fade.style.opacity = 1;
    setTimeout(() => { if (el.isConnected) api.sail("home"); }, ms + 20);
  }
  const tools = ui ? ui.tools : islandBar({ el, api, home: goHome });
  const atlas = !visit && villageMap(tools, home ? { ...LAYOUT, radius: tier.radius } : LAYOUT,
    PLACES, player, api, k => room ? changeRoom(false) : walkTo(k), nextPlace);
  tools.dialog.addEventListener("close", wake);
  if (!visit) api.hud?.(hud);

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
      if (T > 4.3 && !sailing.done) { sailing.done = true; api.sail(sailing.to); }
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
  let last, t = 0, alive = true, sw = 0, sh = 0;
  function resize() {
    const w = el.clientWidth || innerWidth, h = el.clientHeight || innerHeight;
    if (w === sw && h === sh) return;
    sw = w; sh = h;
    renderer.setSize(w, h, false); outdoorCam.aspect = w / h; outdoorCam.updateProjectionMatrix();
    const distance = home ? Math.max(1.15, Math.min(2.3, h / w * 1.17)) * (1 + .045 * (tier.radius - 7)) : Math.min(1.7, Math.max(1.1, h/w));
    camOff.set(0, 12.5, 14.5).multiplyScalar(distance);
  }
  resize();
  const sizes = new ResizeObserver(resize);
  sizes.observe(el);
  const P2 = new Vector3(), header = $q(".isl-ui");
  const alerts = tools.bar.querySelector(".isle-alerts");
  const bounds = { left: 0, top: 0, bottom: 0 };
  const signCamera = new Vector3();
  const hudSize = new ResizeObserver(() => { signsDirty = true; });
  for (const node of [el, header, tools.bar, alerts, help]) if (node) hudSize.observe(node);
  function measureHud() {
    bounds.left = header.firstElementChild.offsetLeft;
    bounds.top = header.offsetHeight;
    bounds.bottom = tools.bar.offsetTop - 8 - (alerts?.offsetHeight ? alerts.offsetHeight + 10 : 0);
    if (charter && !help.classList.contains("gone") && help.offsetHeight)
      bounds.bottom = Math.min(bounds.bottom, help.offsetTop - 6);
  }
  function position(label, x, y) {
    if (label._x === x && label._y === y) return;
    label._x = x; label._y = y;
    label.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
  }
  // Frame the player in the free space above a sheet. A view offset keeps the
  // perspective, pick rays, labels and shadows in sync without moving the player.
  let lift = 0, talkingZoom = 0, toastAngle = 0;
  function frameSheet(dt) {
    const work = life?.crew?.card;
    const to = work?.active ? work.dialog.offsetHeight*.45 : near ? Math.max(0, (sh - card.offsetTop - 70) * .5) : 0;
    if (lift === to && (!lift || (outdoorCam.view.fullWidth === sw && outdoorCam.view.fullHeight === sh))) return;
    lift = reduce || Math.abs(to - lift) < .5 ? to : lift + (to - lift) * (1 - Math.exp(-10 * dt));
    signsDirty = true;
    if (lift) outdoorCam.setViewOffset(sw, sh, 0, lift, sw, sh);
    else outdoorCam.clearViewOffset();
  }
  // Prioritise the dock, then fit signs between the two bars. Hide a sign when
  // it would cover another target. The building itself remains tappable.
  const placed = [];
  function placeLabel(label, x, y, top) {
    const boat = label.dataset.k === "boat";
    const w = label.offsetWidth, h = label.offsetHeight;
    const edge = w / 2 + bounds.left;
    const bottom = bounds.bottom;
    if (boat && P2.z > 1) { x = sw; y = sh; }
    x = Math.max(edge, Math.min(sw - edge, x));
    y = Math.max(top + h + 6, Math.min(bottom, y));
    if (y - h < top) { label.style.visibility = "hidden"; return; }
    for (const other of placed) {
      if (Math.abs(x - other._x) < (w + other.offsetWidth) / 2 + 4 &&
          y > other._y - other.offsetHeight - 4 && y - h < other._y + 4) {
        label.style.visibility = "hidden";
        return;
      }
    }
    position(label, x, y);
    placed.push(label);
  }
  function project(v, dy, elx) {
    P2.copy(v); P2.y += dy; P2.project(cam);
    const hint = guide && elx === bub;
    const vis = hint || (home && elx.dataset.k === "boat") || (P2.z < 1 && Math.abs(P2.x) < 1.2 && Math.abs(P2.y) < 1.2);
    if (elx.style.visibility !== (vis ? "" : "hidden")) elx.style.visibility = vis ? "" : "hidden";
    if (!vis) return;
    let x = ((P2.x + 1) / 2) * sw, y = ((1 - P2.y) / 2) * sh;
    const top = bounds.top;
    if (hint) {
      // Keep a distant guide's hint readable at the dock and lesson doors.
      const detached = P2.z > 1 || x < 20 || x > sw - 20 || y < top + 6 + bub.offsetHeight || y > bounds.bottom;
      bub.classList.toggle("detached", detached);
      if (detached) return position(bub, sw / 2, bounds.bottom - 4);
      const edge = bub.offsetWidth / 2 + 8;
      // The Café and Market signs are pinned to the edges on Spanish Island.
      const margin = spanish ? Math.min(74, bub.offsetWidth / 2 - 18) : 0;
      const center = Math.min(sw - edge - margin, Math.max(edge + margin, x));
      bub.style.setProperty("--tail", (x - center) + "px");
      x = center;
    }
    if (elx.classList.contains("work-voice")) {
      const margin=elx.offsetWidth/2+8;
      x=Math.max(margin,Math.min(sw-margin,x));
      y=Math.max(elx.offsetHeight+8,Math.min(sh-85,y));
    }
    if (elx.parentNode === labels || elx.classList.contains("mp-tag")) return placeLabel(elx, x, y, top);
    position(elx, x, y);
  }
  const back = new Vector3(), side = new Vector3(), want = new Vector3();
  // A single registry follows the active scene, including the tavern gathering.
  // Shops and the museum share one nearby entrance marker with lesson doors and the dock.
  const entrance = k => k === "charter" ? charter.boat.position : doorOf(k);
  function nearestEntrance(distance = 5) {
    let nearest;
    for (const b of labels.children) {
      const d = player.position.distanceTo(entrance(b.dataset.k));
      if (d < distance) { distance = d; nearest = b; }
    }
    return nearest;
  }
  let activity, activeSite, mountLife, lastDoor;
  function syncLife() {
    if (!mountLife) return;
    const offshore=charter?.view, party=!room && life?.crew?.evening?.focus;
    const site=offshore || room || party || world;
    if(site===activeSite) return;
    activity?.dispose();
    activeSite=site;
    const island=offshore?"deep-sea":room?room.bunks?"bunkhouse":"house":party?"tavern":home?"home":api.world;
    const layout=offshore?{rect:[-1.5,1,1.5,3.7]}:room?.layout || LAYOUT;
    const colliders=offshore?[]:obst;
    const ground=offshore?[offshore.ship]:room?[room.boards]:groundMeshes;
    activity=mountLife({
      island, el, api, scene:offshore?.scene || scene, camera:offshore?.camera || cam,
      root:offshore?.deck || room?.root || world, world, player:offshore?.player || player,
      pet:offshore?.captain || pet, furniture:offshore?null:furniture, room, visit, reduce, load, layout, ground,
      tier:room || offshore?null:tier, map:offshore?terrain(layout,colliders):map, colliders, buildings:bld,
      nearerEntrance: nearestEntrance,
      navigate:to=>{ if(!offshore) navigate(to,null); },
      hush(){ clearTimeout(greeting); bub.classList.remove("on"); help.classList.add("gone"); },
      halt(){ keys={}; target=goal=via=null; mp?.unfollow(); if(near) dismissCard(); },
      restore(){ if(!offshore) legal(player.position); }
    });
  }
  // Defer secondary actors until the canvas has painted. A slow import may
  // finish after leaving the island or stepping into a room.
  function populate() {
    if (!alive || !cv.isConnected) return;
    if (document.hidden) { painted = false; return; }
    function install(chunk, init) {
      chunk.then(mod => { if (alive && cv.isConnected) init(mod); })
        .catch(e => console.error("Island activities", e));
    }
    if (owned) install(import("./companions.js"), mod => {
      life = mod.companions({ player, pet, obstacles: lawn.obst, dock: DOCKEND, el, esc, eco, api, bBody, earL, earR, arm, map: lawn.map, furniture: lawn.furniture, world, characters, extras, shade, reduce });
    });
    if (live) install(import("./multiplayer.js"), mod => {
      mp = mod.multiplayer({ el, api, esc, tools, scene, world, characters, extras, guide, shade, player, pet, petKind, who, look: mine, home, visit, reduce, turn, project, dress: dressUp, redecorate,
        navigate: (to) => navigate(to, null), room: () => room, enterHouse: () => changeRoom?.(true),
        busy: () => !!(transitioning || sailing || ui?.editing || fish?.active || charter?.active) });
    });
    install(import("./life/runtime.js"), mod => { mountLife = mod.mountLife; syncLife(); });
  }

  let raf, painted = false;
  function wake() {
    cancelAnimationFrame(raf);
    keys = {};
    last = performance.now();
    if (alive && !document.hidden && !tools.open) raf = requestAnimationFrame(frame);
  }
  function frame(now) {
    if (!alive) return;
    if (!cv.isConnected) return stop();
    if (document.hidden || tools.open) return;
    if (!painted) {
      painted = true;
      // Give input and the first paint priority over parsing optional modules.
      requestAnimationFrame(() => {
        if (window.requestIdleCallback) requestIdleCallback(populate, { timeout: 250 });
        else setTimeout(populate);
      });
    }
    raf = requestAnimationFrame(frame);
    const seconds = Math.max(0, Math.min(0.5, (now - last) / 1000));
    const dt = Math.min(village && !sailing ? .09 : eco ? 0.06 : 0.05, seconds); last = now; t += dt;
    localClock.refresh(now);
    syncLife();
    if (charter?.active) {
      ghostMat.visible = false; // the deep-sea scene frames the boat, not the player behind its cabin
      updateQuality(now, seconds, false);
      activity?.tick(dt,t);
      charter.tick(renderer, sw, sh, seconds);
      return;
    }
    api.bedtime?.refresh(dt,map,furniture,!transitioning && !sailing && !ui.editing && !fish?.active,life?.crew?.managesPet);
    let moving = false, bl = 0, step = 4.6 * dt;

    const speaker = life?.crew?.card.active;
    const blocked = transitioning || sailing || ui?.editing || fish?.active || !!speaker;
    const busy = blocked || activity?.paused;
    let managing = false;
    el.classList.toggle("isle-sailing", !!sailing);
    ghosts(now);
    if (sailing) { sailStep(dt); pBody.position.y *= 0.8; bBody.position.y *= 0.8; }
    else if (!busy) {
      // walking: keys (camera-relative) or toward the tapped spot
      const mx = (keys.arrowright || keys.d ? 1 : 0) - (keys.arrowleft || keys.a ? 1 : 0), mz = (keys.arrowdown || keys.s ? 1 : 0) - (keys.arrowup || keys.w ? 1 : 0);
      if (village) step = dt * ((atlas.run || (mx || mz ? keys.shift : running)) ? 11 : 6.2);
      if (mx || mz) {
        target = goal = via = null; mp?.unfollow();
        fwd.set(mx, 0, mz).normalize();
        if (room && !room.bunks) fwd.applyAxisAngle(player.up, roomAngle);
        moving = true; help.classList.add("gone");
      } else if (target) {
        while (village && via && player.position.distanceTo(target) <= step) {
          step -= player.position.distanceTo(target);
          player.position.copy(target);
          target = path.pop();
          via = path.at(-1) || null;
        }
        fwd.subVectors(target, player.position); fwd.y = 0;
        const d = fwd.length();
        step = Math.min(step, d);
        const close = d < 0.01;
        if (close && via) { target = path.pop(); via = path.at(-1) || null; }
        else if (close) {
          target = null;
          if (goal && !room) {
            const g = goal === "boat" ? BOAT0 : goal === "charter" ? charter.boat.position : goal === "bunkhouse" ? doorOf(goal) : home ? node("cottage").position : bld[goal].pos;
            turn(player, Math.atan2(g.x - player.position.x, g.z - player.position.z), 1);
          }
        }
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
      } else { pBody.position.y *= 0.8; pBody.rotation.z *= 0.8; pBody.scale.y = 1; }

      // close to a building or the boat: its sign pops up (and stays until you walk a bit further away)
      const doorDistance = home && player.position.distanceTo(room ? room.door || roomDoor : cottageDoor);
      if (doorDistance > 1.55 && (room || !lodging()?.door || player.position.distanceTo(lodging().door)>1.1)) doorHold = false;
      if (room) {
        if (!target && (goal === "outside" || (!doorHold && doorDistance < .6))) changeRoom(false);
      } else {
        let at = null, best = 1e9;
        if (home && (!doorHold || goal === "cottage")) { at = "cottage"; best = doorDistance; }
        if (lodging()?.door && (!doorHold || goal === "bunkhouse")) {
          const d = player.position.distanceTo(lodging().door);
          if (d < best && d < 1.08) { at = "bunkhouse"; best = d; }
        }
        for (const k in bld) { const d = player.position.distanceTo(bld[k].door); if (d < best) { best = d; at = k; } }
        const db = player.position.distanceTo(DOCKEND);
        if (db > 3.4) boatHold = false;
        if (db < best && !boatHold) { best = db; at = "boat"; }
        if (dismissed && (at !== dismissed || best > (at === "boat" ? 3.4 : at === "cottage" ? 1.7 : 5.2))) dismissed = null;
        if (moving && near) dismissCard();
        if (!moving && !target && goal === "charter" && at === "boat" && best < 2.6) {
          charter.open();
          return;
        }
        if (!moving && !target && at !== dismissed && best < (at === "boat" ? 2.6 : at === "cottage" ? 1.28 : 4.2) && at !== near) showCard(at);
        else if (near && player.position.distanceTo(doorOf(near)) > (near === "boat" ? 3.4 : near === "cottage" ? 1.7 : 5.2)) hideCard();
      }

      // the companion follows a little behind and to the side, hopping
      const petStep = dt * (life?.speed ?? 1); // PETS
      managing = life?.crew?.patrol(t,dt,!room && !companion.active && !bub.classList.contains("on"));
      if (!managing && (room?.bunks || !companion?.tick(petStep, seconds, moving))) {
        back.set(Math.sin(player.rotation.y), 0, Math.cos(player.rotation.y));
        side.set(back.z, 0, -back.x);
        want.copy(player.position).addScaledVector(back, -1.25).addScaledVector(side, 0.75);
        if (room && doorHold && !moving) want.set(player.position.x+1.1, 0, player.position.z-.66);
        if (onDock(player.position)) want.set(D0[0] + 0.38, 0, player.position.z - 1.42);
        legal(want);
        const bd = tmp.subVectors(want, pet.position).setY(0); bl = bd.length();
        if (bl > 0.25) {
          pet.position.addScaledVector(bd.normalize(), Math.min(bl * (village ? 5 : 3.2), village ? 13 : 6.5) * petStep);
          guide?.avoid(pet.position);
          turn(pet, Math.atan2(bd.x, bd.z), dt * 10);
          bBody.position.y = reduce ? 0 : Math.abs(Math.sin(t * 11)) * 0.28;
          earL.rotation.x = earR.rotation.x = -0.35 + Math.abs(Math.sin(t * 11)) * 0.3;

        } else {

          const lookAt = (room && doorHold) || bub.classList.contains("on") ? cam.position : player.position;
          turn(pet, Math.atan2(lookAt.x - pet.position.x, lookAt.z - pet.position.z), dt * 4);
          bBody.position.y = 0;
          earL.rotation.x = earR.rotation.x *= 0.9;
          earL.rotation.z = 0.12; earR.rotation.z = -0.12;
        }
      }
    }
    if (!guide && !companion?.active) arm.rotation.z = 0;
    life?.tick(t, busy || managing || companion.active, ui.editing, dt, !!room); // PETS

    if (!room && !reduce) clock.value = t;

    tools.motion(moving);
    // camera follows smoothly
    furniture?.tick(t, dt);
    if (eco) {
      player.visible = !ui.editing;
      pet.visible = player.visible && (!life?.crew?.managesPet || !!sailing);
      if (!pet.visible) bub.classList.remove("on");
    }
    if (room) {
      room.frame(sw, sh, zoom, ui.editing ? ui.focus : player.position, ui.height);
    } else if (ui?.editing) {
      camT.copy(ui.focus);
      cam.position.set(camT.x, 25 * zoom, camT.z + 7 * zoom);
    } else {
      const party = !sailing && life?.crew?.evening?.focus;
      want.copy(party ? party.position : speaker ? speaker.root.position : player.position);
      if (party) want.y = .78;
      talkingZoom += ((party || speaker ? 1 : 0)-talkingZoom)*(reduce ? 1 : 1-Math.exp(-6*dt));
      if (!party && !speaker && companion?.active && !reduce) want.lerp(pet.position, 0.75).setY(0);
      if (camT.distanceToSquared(want) < 1e-6) camT.copy(want);
      else camT.lerp(want, speaker ? (reduce ? 1 : 1-Math.exp(-8*dt)) : village ? 1 - Math.exp(-6*dt) : Math.min(1, dt * 3));
      const distance = party ? party.scale.x*Math.max(9.85, 12.9*sh/sw) : 10;
      const focusZoom = talkingZoom>.001 ? zoom+(distance/camOff.length()-zoom)*talkingZoom : zoom;
      cam.position.copy(camT).addScaledVector(camOff, focusZoom);
      toastAngle += ((party ? .35 : 0)-toastAngle)*(reduce ? 1 : 1-Math.exp(-5*dt));
      if (toastAngle>.001) {
        const d = camOff.length()*focusZoom, angle = .7115-toastAngle;
        cam.position.set(camT.x,camT.y+d*Math.sin(angle),camT.z+d*Math.cos(angle));
      }
    }
    if (!room) cam.lookAt(camT.x, camT.y + 0.6, camT.z);
    if (village) {
      sceneryStep(camT, zoom, sailing, api.timeOfDay().isNight);
      scene.fog.near = camOff.length() * zoom + 8;
      scene.fog.far = scene.fog.near + 43;
    }
    light(api.timeOfDay(), room, sw, sh);
    frameSheet(dt);
    updateQuality(now, seconds, busy || moving || bl > .25 || companion?.active);
    mp?.tick(dt);
    activity?.tick(dt, t, blocked);
    renderer.render(scene, cam);
    // Signs are fixed in world space. Live name tags compete with them for space.
    const show = !busy && !room && !near;
    if (lastDoor !== activity?.doorDistance) { lastDoor = activity?.doorDistance; signsDirty = true; }
    if (!show || hadTags || mp?.hasTags || !signCamera.equals(cam.position)) signsDirty = true;
    hadTags = mp?.hasTags;
    placed.length = 0;
    if (!busy && !near && signsDirty) measureHud();
    mp?.draw();

    life?.crew?.draw(project, busy || room || near || bub.classList.contains("on"),dt);
    if (fish?.active) fish.tick(now, project);
    const display = show ? "" : "none";
    if (labels.style.display !== display) labels.style.display = display;
    if (show && signsDirty) {
      signCamera.copy(cam.position);
      signsDirty = false;
      const nearest = nearestEntrance(Math.min(5, activity?.doorDistance ?? 5));
      for (const b of labels.children) if (b !== nearest) b.style.visibility = "hidden";
      if (nearest) project(entrance(nearest.dataset.k), 2.5, nearest);
    }
    if (!busy && !near && bub.classList.contains("on")) {
      if (guide) project(guide.root.position, 1.9, bub);
      else project(pet.position, 2.0 + bBody.position.y, bub);
    }
  }
  function stop() {
    if (!alive) return;
    alive = false;
    cancelAnimationFrame(raf);
    document.removeEventListener("visibilitychange", wake);
    detached.disconnect();
    hudSize.disconnect();
    sizes.disconnect(); removeEventListener("keydown", kd); removeEventListener("keyup", ku);
    clearTimeout(greeting); clearTimeout(bubT); clearTimeout(hold);
    activity?.dispose();
    charter?.stop();
    if (fish?.active) fish.stop();
    life?.crew?.stop();
    mp?.stop();
    tools.stop();
    for (const garden of gardens) garden.dispose();
    scene.remove(world); // keep the loaded model for next time
    renderer.dispose(); renderer.forceContextLoss();
  }
  window.__isl = { get life() { return activity?.ctx; }, get p() { return [player.position.x, player.position.z].map((v) => +v.toFixed(2)); }, get t() { return target && [target.x, target.z]; }, get via() { return via && [via.x, via.z]; }, get goal() { return goal; }, get sailing() { return !!sailing; } }; // for the tests
  // Leaving via the phone can remove the canvas while no frame is pending.
  const detached = new MutationObserver(() => { if (!cv.isConnected) stop(); });
  detached.observe(el.parentNode, {childList:true});
  document.addEventListener("visibilitychange", wake);
  wake();
  return { refresh: drawLabels, stop, timeOfDay:localClock.read };
}
