/* How somebody stands at a grave: after the body has moved (world/actors/anim.js), the head goes down, the eyes close gently and the smile goes.
     grief(anim, { down: 0..1, up: 0..1, eyes: 1 open .. 0 closed })     every frame      calmed(anim)  the smile comes back
   Also for the pictures of the drawn goodbye (test/actors/grief.mjs). No three.js here. */
const HEAD = 2, EYES = 12, HAPPY = 13, MOUTH = 14, OPEN = 15;
export function grief(anim, { down = 1, up = 0, eyes = 0 } = {}) {
  const b = anim?.b; if (!b) return; anim.peek = Infinity; anim.lookTo = 0; // nobody looks about
  b[HEAD].rotation.x += (anim.quad ? 0.3 : 0.24) * down - 0.24 * up; const shut = eyes < 0.4, S = 0.001; // the glad eyes are two arches: turned over they are eyes that are gently closed
  b[HAPPY].scale.x = b[HAPPY].scale.y = b[HAPPY].scale.z = shut ? 1 : S; b[HAPPY].rotation.z = Math.PI; b[EYES].scale.x = b[EYES].scale.z = shut ? S : 1; b[EYES].scale.y = shut ? S : eyes;
  if (anim.beak) return; b[OPEN].scale.x = b[OPEN].scale.y = b[OPEN].scale.z = 0.001; b[MOUTH].rotation.z = Math.PI; b[MOUTH].scale.x = 0.62; b[MOUTH].scale.y = 0.42; b[MOUTH].scale.z = 1;
}
export const calmed = (anim) => { if (anim?.b) { anim.b[MOUTH].rotation.z = anim.b[HAPPY].rotation.z = 0; anim.peek = anim.time + 5; } };
