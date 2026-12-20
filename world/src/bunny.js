import { Vector3 } from "three";

const notes = {
  read: ["I found a story about a tiny boat.", "Encontré un cuento sobre un barquito."],
  cushion: ["I curled up on a soft cushion.", "Me acurruqué en un cojín suave."],
  quilt: ["I dreamed of stars under my quilt.", "Soñé con estrellas bajo mi colcha."],
  sit: ["I rested my paws and watched the clouds.", "Descansé las patitas y miré las nubes."],
  sleep: ["I napped in the hammock. So comfy!", "Dormí en la hamaca. ¡Qué cómoda!"],
  swing: ["My ears flew up on the swing!", "¡Mis orejas volaron en el columpio!"],
  bounce: ["One more jump and I'll touch a cloud!", "¡Un salto más y toco una nube!"],
  slide: ["Wheee! Can I go again?", "¡Yuju! ¿Me puedo lanzar otra vez?"],
  look: ["I found a new favorite spot to sit and wonder.", "Encontré un rincón para sentarme a soñar."],
  dance: ["My little paws made up a new dance.", "Mis patitas inventaron un baile."],
  splash: ["I splashed water all the way up to my ears!", "¡Me salpiqué hasta las orejas!"],
  play: ["The wind took my kite out to play!", "¡El viento se llevó mi papalote a jugar!"],
  paint: ["I painted a sunset the color of carrots.", "Pinté un atardecer color zanahoria."],
  eat: ["Crunch, crunch! The sweetest carrot ever.", "¡Croc, croc! La zanahoria más dulce de todas."]
};

export function bunny({ player, pet, book, arm, earL, earR, bBody, api, visit, eco, furniture, map, reduce, turn }) {
  const position = new Vector3(), delta = new Vector3(), scale = pet.scale.clone();
  if (book) {
    bBody.add(book);
    book.position.set(0, .34, .39);
    book.rotation.x = -.57;
  }
  let sack;
  let idle = 0, active = null, path, elapsed, lastUsed, returning;
  function stop(follow = false) {
    idle = 0;
    if (!follow) returning = null;
    if (book) book.visible = false;
    if (sack) sack.visible = false;
    if (!active) return;
    if (active.def.use === "swing" && active.anim) active.anim.rotation.x = active.rx;
    pet.rotation.x = pet.rotation.z = pet.position.y = bBody.position.y = arm.rotation.z = 0;
    pet.scale.copy(scale);
    // Route around furniture and the cottage after a trip across the lawn.
    if (follow && pet.position.distanceTo(player.position) > 4) {
      const approach = path?.length ? path[path.length - 1] : active.approach;
      const start = approach && map.clear(approach.x, approach.z) ? approach : pet.position;
      returning = map.route(start, player.position.clone());
      if (start !== pet.position) returning.push(start);
    }
    active = null;
  }
  function write(id, use) {
    if (visit) return;
    const diary = eco.diary ||= [];
    const author = eco.pets?.active;
    if (diary.some(e => e.id === id && (!e.pet || e.pet === author))) return;
    const indoor = map.rect && ({ sleep: "quilt", sit: "cushion" })[use];
    const [en, es] = notes[indoor || use], now = new Date();
    const date = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    diary.push({ date, id, en, es, pet: author });
    api.save(); api.toast(api.two("New diary page", "Nueva página del diario"));
  }
  function pose(s) {
    const { def, root } = active;
    const yaw = root.rotation.y;
    let x = 0, y = 0, z = 0, angle = yaw;
    arm.rotation.z = pet.rotation.x = pet.rotation.z = 0;
    switch (def.use) {
      case "sit":
        if (def.seat) { y = def.seat; z = .16; }
        else if (def.id === "bench") y = 0.47;
        else if (def.id !== "picnic") { z = def.r + 0.48; angle += Math.PI; }
        pet.scale.y = scale.y * 0.85; pet.rotation.x = -0.12;
        break;
      case "sleep":
        if (map.rect) {
          y = 1.13; z = .49; angle += Math.PI/2;
          pet.scale.y = scale.y * .76; pet.rotation.z = -1.43;
          break;
        }
        x = 0.6; y = 0.58; pet.scale.y = scale.y * 0.8; pet.rotation.z = 1.25;
        break;
      case "read":
        z = 1.32; pet.rotation.x = .15; arm.rotation.z = -1.4;
        book.visible = s > 0;
        break;
      case "swing": y = .55; pet.scale.y = scale.y * .81; break;
      case "bounce": y = .48; break;
      case "slide": z = .325; y = .68; pet.rotation.x = -.22; break;
      case "splash": y = def.id === "pond" ? 0 : .48; break;
      case "dance": z = def.r + .42; break;
      case "play": z = def.r + .48; angle += Math.PI; break;
      case "look": z = def.r + .51; angle += Math.PI; pet.rotation.x = -.22; break;
      case "paint": z = def.r + .36; angle += Math.PI; arm.rotation.z = .65; break;
      case "eat": z = def.r + .15; angle += Math.PI; pet.rotation.x = .62; break;
    }
    position.set(x, y, z).applyAxisAngle(up, yaw).add(root.position);
    return angle;
  }
  const up = new Vector3(0, 1, 0);
  function followPath(route, dt) {
    const dest = route[route.length - 1];
    delta.subVectors(dest, pet.position);
    const d = delta.length();
    if (d < 0.12) route.pop();
    else {
      pet.position.addScaledVector(delta, Math.min(1, dt * 5 / d));
      turn(pet, Math.atan2(delta.x, delta.z), dt * 12);
      bBody.position.y = reduce ? 0 : Math.abs(Math.sin(idle * 11)) * 0.23;
      idle += dt;
    }
    return true;
  }
  function tick(dt, seconds, moving) {
    if (api.bedtime?.main) {
      if (active || returning) stop();
      bBody.position.y = 0;
      earL.rotation.x = earR.rotation.x = -.54;
      arm.rotation.z = -.34;
      idle = 0;
      return api.bedtime.rest(pet,0);
    }
    if (moving && active) stop(true);
    if (returning?.length) {
      followPath(returning, dt);
      if (!returning.length) idle = 0;
      return true;
    }
    if (moving) { idle = 0; return false; }
    if (!active) {
      idle += seconds;
      if (idle < 8 || !furniture.entries.length) return false;
      const usable = furniture.entries.filter(e => notes[e.def.use] && (e.def.use !== "read" ||
        map.clear(e.item.x + Math.sin(e.root.rotation.y)*1.32, e.item.z + Math.cos(e.root.rotation.y)*1.32)));
      const choices = usable.filter(e => e !== lastUsed);
      const pool = choices.length ? choices : usable;
      active = pool[Math.floor(Math.random() * pool.length)];
      if (!active) return false;
      // Carry some of the owner's stocked rations out to the animals.
      // Daily meal accounting stays in farm-state, even when the app is closed.
      if (!visit && eco.farm?.pens[active.def.id]?.stock) {
        if (!sack) {
          sack = furniture.itemModel({ id: "feed", cat: "farm", r: .3 });
          sack.position.set(0, .12, .47);
          sack.scale.setScalar(.84);
          bBody.add(sack);
        }
        sack.visible = true;
      }
      lastUsed = active; elapsed = 0;
      pose(0); arm.rotation.z = pet.rotation.x = pet.rotation.z = 0; pet.scale.copy(scale);
      path = map.route(pet.position, position.clone().setY(0));
      active.approach = path[0];
      path.unshift(position.clone());
      bBody.position.y = 0;
    }
    if (path.length) return followPath(path, dt);
    if (!elapsed) { write(active.def.id, active.def.use); if (!visit) api.note?.("use"); } // missions: the companion used something
    elapsed += seconds;
    if (sack && elapsed > 1.5) sack.visible = false;
    bBody.position.y = 0;
    turn(pet, pose(elapsed), dt * 10);
    pet.position.copy(position);
    earL.rotation.x = earR.rotation.x = active.def.use === "sleep" ? -0.9 : 0;
    if (elapsed >= 5.5) stop(true);
    return true;
  }
  return { tick, stop, get active() { return active; } };
}
