import { DoubleSide, Group, Mesh, MeshBasicMaterial, Shape, ShapeGeometry, SphereGeometry } from "three";

import { workers } from "./workers.js";

const lines = {
  kitten: [
    ["I saved you the sunny spot.", "Te guardé el lugar soleado."],
    ["That leaf moved first!", "¡Esa hoja se movió primero!"],
    ["My purr sounds like a tiny boat.", "Mi ronroneo suena como un barquito."]],
  puppy: [
    ["I found our old footprints!", "¡Encontré nuestras huellas!"],
    ["Race you to the door?", "¿Corremos hasta la puerta?"],
    ["My tail says hello too!", "¡Mi cola también te saluda!"]],
  fox: [
    ["I can hear a beetle walking.", "Oigo caminar a un escarabajo."],
    ["I know a shortcut through the flowers.", "Conozco un atajo entre las flores."],
    ["Can you see my tail? I’m hiding!", "¿Ves mi cola? ¡Estoy jugando a las escondidas!"]],
  panda: [
    ["I like my naps in pairs.", "Me gustan las siestas de dos en dos."],
    ["Let’s have a picnic in the shade.", "Hagamos un picnic a la sombra."],
    ["I tried to hug a whole tree!", "¡Intenté abrazar un árbol entero!"]],
  penguin: [
    ["My best dance is a waddle.", "Mi mejor baile es el balanceo."],
    ["I brought you a smooth pebble.", "Te traje una piedrita lisa."],
    ["The waves are clapping for us!", "¡Las olas nos aplauden!"]],
  hamster: [
    ["I keep treasures in my cheeks.", "Guardo tesoros en mis mejillas."],
    ["I counted my steps. I lost count!", "Conté mis pasos. ¡Perdí la cuenta!"],
    ["A seed! Just my size.", "¡Una semilla! Justo de mi tamaño."]],
  frog: [
    ["Listen! The pond is singing.", "¡Escucha! El estanque canta."],
    ["One hop or two?", "¿Un salto o dos?"],
    ["I practice my songs in the rain.", "Practico mis canciones bajo la lluvia."]],
  duckling: [
    ["Follow my little webbed feet!", "¡Sigue mis patitas de pato!"],
    ["A puddle is a tiny lake.", "Un charco es un laguito."],
    ["I quacked and the sea answered.", "Hice cuac y el mar me contestó."]],
  redpanda: [
    ["My tail doubles as a blanket.", "Mi cola también sirve de manta."],
    ["I can balance on one paw!", "¡Puedo sostenerme en una patita!"],
    ["Let’s climb up to the breeze.", "Subamos para sentir la brisa."]],
  koala: [
    ["I dream in shades of green.", "Sueño en tonos verdes."],
    ["This branch is my armchair.", "Esta rama es mi sillón."],
    ["I woke up just for you!", "¡Me desperté solo para verte!"]],
  dragon: [
    ["My hiccups make sparks!", "¡Mi hipo echa chispas!"],
    ["I’m guarding a treasure. It’s a shell.", "Cuido un tesoro. Es una concha."],
    ["I warmed up the sand for us.", "Calenté la arena para los dos."]],
  unicorn: [
    ["A rainbow tickled my nose!", "¡Un arcoíris me hizo cosquillas en la nariz!"],
    ["My hooves can tap out a tune.", "Mis cascos tocan una melodía."],
    ["I caught a sunbeam on my horn.", "Atrapé un rayo de sol con mi cuerno."]],
  cloudsheep: [
    ["Do I look like that cloud?", "¿Me parezco a esa nube?"],
    ["Count me if you can’t sleep.", "Cuéntame si no puedes dormir."],
    ["The wind just combed my wool!", "¡El viento me peinó la lana!"]],
  starjelly: [
    ["I glow when you’re near.", "Brillo cuando estás cerca."],
    ["I float to the rhythm of the tide.", "Floto al ritmo de la marea."],
    ["I found my star in the sea.", "Encontré mi estrella en el mar."]],
  mushroom: [
    ["My cap is an umbrella for ants.", "Mi sombrero es un paraguas para hormigas."],
    ["I grew a little in the rain!", "¡Crecí un poquito con la lluvia!"],
    ["The moss told me a secret.", "El musgo me contó un secreto."]]
};

export function rig(kind, characters, extras) {
  const pet = (characters.scene.getObjectByName("pet_" + kind) || extras?.scene.getObjectByName("pet_" + kind) || characters.scene.getObjectByName("pet_bunny")).clone();
  for (const part of pet.children) part.name = part.userData.pivot || part.userData.name;
  return pet;
}

// A low cushion distinguishes the guide even when the player owns the same starter.
export function islandGuide(kind, characters, reduce) {
  const root = new Group(), sitter = rig(kind, characters);
  root.name = "guide";
  root.position.set(-3.24, 0, .1); // Grass between the two west paths, beside the plaza.
  const obstacle = { x: root.position.x, z: root.position.z, r: 1.28 };
  const left = sitter.getObjectByName("pet_earL"), right = sitter.getObjectByName("pet_earR");
  const arm = sitter.getObjectByName("pet_arm");
  sitter.position.y = .15;
  sitter.rotation.set(-.15, .32, 0, "YXZ");
  const cushion = new Mesh(new SphereGeometry(1, 24, 12), new MeshBasicMaterial({ color: 0xffb64a }));
  cushion.scale.set(.83, .15, .74);
  cushion.position.y = .06;
  root.add(cushion, sitter);
  function tick(t, talking) {
    const wave = reduce ? 0 : Math.sin(t * 3);
    sitter.scale.y = .91 + .018 * wave;
    left.rotation.z = .11 + .08 * wave;
    right.rotation.z = -left.rotation.z;
    arm.rotation.z = talking && !reduce ? Math.sin(t * 9) * .35 : 0;
  }
  // Trailing companions interpolate between legal points and can cut corners.
  function avoid(p) {
    const dx = p.x - obstacle.x, dz = p.z - obstacle.z, d = Math.hypot(dx, dz);
    if (d < obstacle.r) {
      p.x = obstacle.x + (d ? dx / d : 1) * obstacle.r;
      p.z = obstacle.z + dz / (d || 1) * obstacle.r;
    }
  }
  return { root, obstacle, tick, avoid };
}

// Keep stones as ordinary, movable outdoor items. A crowded lawn leaves them in the bag.
function memorials(eco, map, furniture, api) {
  if (!eco.pets.stones) return;
  const def = window.ISLAND_CATALOG.items.find(d => d.id === "memorial");
  const placed = [];
  for (let z = -1; z <= 4 && eco.pets.stones; z++) {
    for (const x of [-1.5, -2.5, 2.5, 3.5, -3.5, 4.5, -4.5]) {
      if (!map.allowed(x, z, def) || !eco.pets.stones) continue;
      placed.push({ id: def.id, uid: "stone"+Date.now().toString(36)+"-"+placed.length, x, z, rot: 0 });
      eco.pets.stones--;
    }
  }
  eco.pets.stones = 0;
  eco.placed.push(...placed);
  if (placed.length) furniture.rebuild();
  api.save();
}

function worried(body, kind) {
  // Tilt two brows up towards the centre, just above each rig's eye line.
  const [x, y, z] = ({
    parrot: [.14, 1.08, .294], ajo: [.21, 1.02, .403], frog: [.25, 1.268, .273],
    penguin: [.15, .977, .378], panda: [.15, .977, .38], puppy: [.15, .977, .38]
  })[kind] || [.15, .974, .351];
  for (const s of [-1, 1]) {
    const brow = new Mesh(new SphereGeometry(1, 10, 6), new MeshBasicMaterial({color: 0x532846}));
    brow.name = "worried";
    brow.position.set(s*x, y, z);
    brow.scale.set(.064, .015, .018);
    brow.rotation.z = -.48*s;
    body.add(brow);
  }
}

function heart(body) {
  const path = new Shape();
  path.moveTo(0, -.1);
  path.bezierCurveTo(-.22,.04,-.075,.17,0,.065);
  path.bezierCurveTo(.075,.17,.22,.04,0,-.1);
  const mesh = new Mesh(new ShapeGeometry(path, 8), new MeshBasicMaterial({color:0xff307a, side:DoubleSide}));
  mesh.name = "happy-heart";
  body.add(mesh);
  return mesh;
}

export function companions({ player, pet, obstacles, dock, el, esc, eco, api, bBody, earL, earR, arm, map, furniture, world, characters, extras, shade, reduce }) {
  const care = window.POCO_PETS, { active, owned } = eco.pets;
  memorials(eco, map, furniture, api);
  const hungry = p => care.mood(p, api.today()).missed > 0;
  const current = care.find(eco, active), sad = hungry(current);
  if (sad) worried(bBody, active);
  const love = !sad && heart(bBody);
  const resting = new Group();
  resting.name = "resting";
  world.add(resting);
  // Short, separate walking circuits around the house. Recheck after decorating.
  const makePet = id => {
    const model = rig(id, characters, extras);
    model.traverse(shade);
    return model;
  };
  const crew = workers({ player, bBody, world, api, eco, map, pet, makePet, reduce, obstacles, dock, el, esc });
  let walkers = [];
  function settle() {
    resting.clear();
    walkers = [];
    const spots = [[-2.6,-.7],[2.9,-.55],[-4.1,-.16],[4.5,.35],[-2.9,1.45],[3.5,1.8]];
    for (const friend of owned) {
      if (walkers.length >= Math.min(3,6-(crew?.working.size || 0))) break;
      if (friend.id === active || crew?.working.has(friend.id)) continue;
      const slot = spots.findIndex(([x,z]) => map.allowed(x,z,{r:.83}) && (!crew || crew.free(x,z)));
      if (slot < 0) break;
      const model = makePet(friend.id), sad = hungry(friend);
      if (sad) worried(model, friend.id);
      model.scale.multiplyScalar(.78);
      model.name = "resting_" + friend.id;
      resting.add(model);
      walkers.push({ model, sad, center:spots.splice(slot,1)[0] });
    }
  }
  settle();
  const flying = ["duckling","penguin","dragon","starjelly","parrot"].includes(active);
  const spring = ["frog","bunny","hamster","puppy"].includes(active);
  const pace = flying ? 5 : spring ? 3.8 : 2.6;
  function tick(t, busy, idle, editing, dt, indoors) {
    if (crew?.tick(t,dt,editing,indoors) || (!editing && !resting.visible)) settle();
    resting.visible = !editing;
    walkers.forEach(({model, sad, center}, i) => {
      if (!model.visible) return;
      if (api.bedtime) {
        if (!model.userData.settled) {
          model.position.set(center[0],0,center[1]);
          model.userData.settled = true;
        }
        if (api.bedtime.rest(model,i+1)) return;
      }
      const phase = reduce ? 0 : t*(sad ? .35 : .68) + i*2;
      const step = reduce ? 0 : Math.abs(Math.sin(phase*10));
      model.position.set(center[0]+.34*Math.sin(phase), step*(sad ? .022 : .071), center[1]+.16*Math.cos(phase));
      model.rotation.y = Math.cos(phase)*1.23;
      model.rotation.x = sad ? .18 : 0;
    });
    bBody.rotation.z = bBody.rotation.x = 0;
    if (love) love.visible = false;
    if (busy || api.bedtime?.main) return;
    if (sad) {
      bBody.rotation.x = .17;
      bBody.position.y *= .25;
      earL.rotation.x = earR.rotation.x = -.57;
      arm.rotation.z = -.97;
      return;
    }
    const phase = (t+1)%6, wave = Math.sin(phase*Math.PI*2);
    const happy = phase < 2;
    if (idle && !reduce) {
      bBody.rotation.z = happy ? wave*.113 : Math.sin(t*pace)*.044;
      if (active === "starjelly") bBody.position.y = .15+.12*Math.sin(t*pace);
      else if (happy) bBody.position.y = Math.abs(wave)*(spring ? .31 : .104);
      earL.rotation.z = -(earR.rotation.z = (flying ? .38 : .14)*Math.sin(t*pace*(happy ? 2 : 1)));
      if (happy) arm.rotation.z = .15 + wave*.62;
    }
    if (happy || reduce) {
      love.visible = true;
      love.position.set(.51, 1.33+(reduce ? 0 : phase*.19), .18);
      love.scale.setScalar(reduce ? .85 : Math.sin(phase*Math.PI/2));
    }
  }
  function greet(say) {
    if (sad && care.isStarter(current) && care.mood(current, api.today()).warning) return care.starterRequest(say);
    if (sad) return say("I’m hungry. Carrots, please!", "Tengo hambre. ¡Zanahorias, por favor!");
    if (crew?.report(say)) return;
    const choices = lines[active];
    if (choices) return say(...choices[Math.floor(Math.random()*choices.length)], 4200);
    say("Welcome home!", "¡Ya estamos en casa!", 3200);
  }
  return { crew, greet, tick, speed: sad ? .55 : 1 };
}
