// How a person looks, read and drawn the same way everywhere: on their own screen, in the
// snapshot of their island that friends visit, and live in presence (realtime.js).
// A look is { p: "girl"|"boy", pk: companion id, wear: { player: { slot: id }, pet: { slot: id } } }.
// app.js look() is the source. cloud.js publishes it inside the island's public "wear":
// { player, pet, p, pk }.
import { Group } from "three";
import { rig } from "./companions.js";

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
