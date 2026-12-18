import { Vector3 } from "three";

const notes = {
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

export function bunny({ player, pet, arm, earL, earR, bBody, api, visit, eco, furniture, map, reduce, turn }) {
  const position = new Vector3(), delta = new Vector3(), scale = pet.scale.clone();
  let idle = 0, active = null, path, elapsed, lastUsed, returning;
  function stop(follow = false) {
    idle = 0;
    if (!follow) returning = null;
    if (!active) return;
    if (active.def.use === "swing" && active.anim) active.anim.rotation.x = active.rx;
    pet.rotation.x = pet.rotation.z = pet.position.y = bBody.position.y = arm.rotation.z = 0;
    pet.scale.copy(scale);
    // Rejoin the player along the bridge after playing on the other shore.
    if (follow && map.islet && pet.position.distanceTo(player.position) > 4) {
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
    if (diary.some(e => e.id === id)) return;
    const [en, es] = notes[use], now = new Date();
    const date = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    diary.push({ date, id, en, es });
    api.save(); api.toast("New diary page · Nueva página del diario");
  }
  function pose(s) {
    const { def, root, anim, rx } = active;
    const wave = reduce ? 0 : Math.sin(s * 4), hop = Math.abs(wave), yaw = root.rotation.y;
    let x = 0, y = 0, z = 0, angle = yaw;
    arm.rotation.z = pet.rotation.x = pet.rotation.z = 0;
    switch (def.use) {
      case "sit":
        if (def.id === "bench") y = 0.47;
        else if (def.id !== "picnic") { z = def.r + 0.48; angle += Math.PI; }
        pet.scale.y = scale.y * 0.85; pet.rotation.x = -0.12;
        break;
      case "sleep":
        x = 0.6; y = 0.58; pet.scale.y = scale.y * 0.8; pet.rotation.z = 1.25 + wave * 0.025;
        break;
      case "swing": {
        const a = wave * 0.47, pivot = anim?.position.y || 2;
        if (anim) anim.rotation.x = rx + a;
        y = pivot - (pivot - 0.55) * Math.cos(a); z = -(pivot - 0.55) * Math.sin(a);
        pet.rotation.x = a; pet.scale.y = scale.y * 0.81;
        break;
      }
      case "bounce": y = 0.48 + 1.65 * (1 - (1 - hop) ** 2); arm.rotation.z = hop; break;
      case "slide": {
        const p = reduce ? 0.5 : Math.min(1, s / 2.7);
        z = -0.65 + 1.95 * p; y = 1.36 * (1 - p); pet.rotation.x = -0.22;
        break;
      }
      case "splash": y = (def.id === "pond" ? 0 : 0.48) + hop * 0.27; arm.rotation.z = wave * 0.7; break;
      case "dance": z = def.r + 0.42; angle += reduce ? 0 : s * 2; y = hop * 0.19; pet.rotation.z = wave * 0.18; break;
      case "play": z = def.r + 0.48; angle += Math.PI + wave * 0.5; y = hop * 0.38; arm.rotation.z = hop; break;
      case "look": z = def.r + 0.51; angle += Math.PI; pet.rotation.x = -0.22; pet.rotation.z = wave * 0.12; break;
      case "paint": z = def.r + 0.36; angle += Math.PI; arm.rotation.z = wave * 0.85; break;
      case "eat": z = def.r + 0.15; angle += Math.PI; pet.rotation.x = 0.62 + hop * 0.18; break;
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
      const pool = furniture.entries.filter(e => notes[e.def.use] && (e !== lastUsed || furniture.entries.length === 1));
      active = pool[Math.floor(Math.random() * pool.length)];
      if (!active) return false;
      lastUsed = active; elapsed = 0;
      pose(0); pet.rotation.x = pet.rotation.z = 0; pet.scale.copy(scale);
      path = map.route(pet.position, position.clone().setY(0));
      active.approach = path[0];
      path.unshift(position.clone());
      bBody.position.y = 0;
    }
    if (path.length) return followPath(path, dt);
    if (!elapsed) write(active.def.id, active.def.use);
    elapsed += seconds;
    bBody.position.y = 0;
    turn(pet, pose(elapsed), dt * 10);
    pet.position.copy(position);
    earL.rotation.x = earR.rotation.x = active.def.use === "sleep" ? -0.9 : 0;
    if (elapsed >= 5.5) stop(true);
    return true;
  }
  return { tick, stop, get active() { return active; } };
}
