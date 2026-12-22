/* The Spanish island: a Talavera pueblo. The model is built by next/art3d/es; its spots and walls come along in layout/es.json. */
import layout from "./layout/es.json";
export const glb = "models/es.glb", later = ["models/es-more.glb"], mood = "talavera";
export const spawn = { at: "dock", face: [0, 0] };
export const { spots, colliders } = layout;
export const shots = [
  { at: [0, 19.5], r: 5, dist: 30, pitch: 22, lift: 4.5 },               // arriving: over the bridge to the church
  { at: [-6.8, -7.4], r: 5.5, dist: 24, pitch: 20, lift: 4.6 },          // the church, with its dome and tower
  { at: [9, -7], r: 4.5, dist: 19, pitch: 28, lift: 1.4 }                // along the arcade
];
export function build(ctx) {}
