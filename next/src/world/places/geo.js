/* Geography: a harbour town of ideas. The model is built by next/art3d/geo; its spots and walls come along in layout/geo.json. */
import layout from "./layout/geo.json";
import { moor } from "./trip.js";
export const glb = "models/geo.glb", later = ["models/geo-more.glb"], mood = "fiesta";
export const spawn = { at: "dock", face: [0, 0] };
export const { spots, colliders } = layout;
export const shots = [{ at: [0, 15.5], r: 5, dist: 30, pitch: 22, lift: 4.5 }, { at: [-16.6, 6.2], r: 5, dist: 24, pitch: 22, lift: 5 }, { at: [12.6, 1.6], r: 4, dist: 21, pitch: 24, lift: 2.6 },
  { at: [0, -5.5], r: 5.5, dist: 22, pitch: 24, lift: 3 }, { at: [0, -10], r: 5, dist: 20, pitch: 24, lift: 3 }];
export function build(ctx) {
  moor(ctx, { at: [4.2, 22.4], turn: 0 });
}
