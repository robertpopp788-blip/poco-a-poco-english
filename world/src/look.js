// How a person looks, read and drawn the same way everywhere: on their own screen, in the
// snapshot of their island that friends visit, and live in presence (realtime.js).
// A look is { p: "girl"|"boy", pk: companion id, wear: { player: { slot: id }, pet: { slot: id } } }.
// app.js look() is the source. cloud.js publishes it inside the island's public "wear":
// { player, pet, p, pk }.
import { Group, Mesh, MeshBasicMaterial, SphereGeometry } from "three";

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

const ID = /^[a-z][a-z0-9_]{0,23}$/;
function slots(w) {
  const out = {};
  if (w && typeof w === "object") for (const s in w) if (ID.test(s) && typeof w[s] === "string" && ID.test(w[s])) out[s] = w[s];
  return out;
}
// Any look from anywhere (the app, a friend's snapshot, presence), checked. Missing parts come from `fallback`.
export function readLook(l, fallback = {}) {
  const p = ["girl", "boy"].includes(l?.p) ? l.p : fallback.p || "girl";
  const pk = typeof l?.pk === "string" && ID.test(l.pk) ? l.pk : fallback.pk ?? "bunny";
  const wear = l?.wear || fallback.wear || {};
  return { p, pk, wear: { player: slots(wear.player), pet: slots(wear.pet) } };
}
// The look an island snapshot was published with. Snapshots from before this had no p/pk:
// the character falls back to `fallback.p` and no companion is shown.
export function islandLook(eco, fallback = {}) {
  const w = eco?.wear || {};
  return readLook({ p: w.p, pk: w.pk, wear: w }, { p: fallback.p, pk: null });
}
// A character and its companion, built and dressed exactly like your own.
// `dress` is wardrobe().dress; `shade` turns glTF materials into the island's.
export function avatar({ look, characters, extras, shade, dress }) {
  const body = characters.scene.getObjectByName("player_" + look.p).clone();
  body.traverse(shade);
  if (dress) dress(body, "player", look.wear.player);
  body.userData.look = look;
  if (!look.pk) return { body, buddy: null, hop: null };
  const buddy = rig(look.pk, characters, extras);
  buddy.name = "pet";
  buddy.traverse(shade);
  const hop = new Group();
  hop.add(...buddy.children.slice());
  buddy.add(hop);
  buddy.rotation.order = "YXZ";
  if (dress) dress(buddy, "pet", look.wear.pet, look.pk);
  buddy.userData.look = look;
  return { body, buddy, hop };
}
