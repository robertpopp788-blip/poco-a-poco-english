// Blender exports full RGBA. Give each 128 px inventory portrait its own
// palette, including edge transparency, before the offline cache fetches it.
import { readdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const dir = new URL("../../art/items/", import.meta.url);
let saved = 0;
for (const file of await readdir(dir)) {
  if (!file.endsWith(".png")) continue;
  const url = new URL(file, dir);
  const src = await readFile(url);
  const image = sharp(src);
  const { width, height, isPalette } = await image.metadata();
  if (isPalette || width !== 128 || height !== 128) continue;
  const png = await image.png({ palette: true, colours: 256, effort: 8, dither: 0.7 }).toBuffer();
  if (png.length >= src.length) continue;
  await writeFile(url, png);
  saved += src.length - png.length;
}
console.log("Inventory PNG bytes saved:", saved);
