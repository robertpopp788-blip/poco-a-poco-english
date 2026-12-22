/* Where the ten fields are. The home island says so itself (world/places/home.js: fieldsFor(level) or fields); until it does, beds in
   two rows west of the lawn stand in. -> { garden: { at, stand, plots: [[x, y, z]...] } } */
const ROWS = ["garden", "orchard", "berries", "flowers", "mushrooms", "pond", "agave", "milpa", "greenhouse", "cacao"];
export async function layout(level, height, farms) {
  try {
    const m = await import("../../world/places/home.js"), f = m.fieldsFor?.(level) || m.fields;
    if (f && Object.keys(f).length) return f;
  } catch (e) { /* the stand-in */ }
  const out = {};
  farms.forEach((f) => {
    const i = ROWS.indexOf(f.key), x = -11.2 + (i % 2) * 4.1, z = 4.4 - Math.floor(i / 2) * 3.6, plots = [];
    for (let k = 0; k < f.maxPlots; k++) { const px = x + (k % 3) * 1.15, pz = z + Math.floor(k / 3) * 1.15; plots.push([px, height(px, pz), pz]); }
    out[f.key] = { at: [x + 1.15, z + 1.15], stand: [x + 1.15, z + 3], plots, soil: true };
  });
  return out;
}
