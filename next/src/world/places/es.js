/* The Spanish island: a Talavera pueblo. The model is built by next/art3d/es; its spots and walls come along in layout/es.json. */
import layout from "./layout/es.json";
export const glb = "models/es.glb", later = ["models/es-more.glb"], mood = "talavera";
export const spawn = { at: "dock", face: [0, 0] };
export const { spots, colliders } = layout;
export function build(ctx) {}
