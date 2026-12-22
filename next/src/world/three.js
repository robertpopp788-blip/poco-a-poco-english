/* What `await import("three")` gives anywhere in the game (build.mjs sends it here). Without this list the whole library would travel to the
   phone, a quarter more than the world needs. Something missing? Add it here. Files of the world itself use `import { X } from "three"`. */
export { Box3, BoxGeometry, CanvasTexture, Color, Group, Matrix4, Mesh, PlaneGeometry, SRGBColorSpace, Vector2, Vector3 } from "three";
