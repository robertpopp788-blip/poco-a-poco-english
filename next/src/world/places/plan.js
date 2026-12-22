/* What stands where on the home island and in the cottage: pure rules, no three.js, tested in test/places_test.mjs.
   Positions are game metres [x, z], +z is south, towards the camera. The save is v90's and is never changed here. */

/* ---- the island ---- */
export const landSize = (eco) => Math.min(4, Math.max(1, Math.round(eco?.land?.size) || 1));

/* The farms, in the order they were bought: that is the order of the rafts. A friend's island publishes { farm: [{crop, stage}] }. */
export function farmsOf(eco, live) {
  if (live) { const order = Object.keys(eco?.crops?.farms || {}); return live.filter((f) => f.unlocked).sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key)).map((f) => ({ key: f.key, sprinkler: f.sprinkler, plots: f.plots })); }
  const view = eco?.fields || eco?.land?.crops;
  return view && typeof view === "object" ? Object.entries(view).filter(([k, v]) => FIELD[k] && Array.isArray(v)).map(([key, v]) => ({ key, sprinkler: 1, plots: v.slice(0, FIELD[key].max).map((p, n) => ({ id: key + ":" + n, ...p })) })) : [];
}
/* How a raft is planted: columns and rows for the most plots it can ever have, and what the plants stand in. */
export const FIELD = {
  garden: { max: 9, cols: 3, bed: "soil" }, orchard: { max: 6, cols: 3, bed: "soil", size: 1.45 }, berries: { max: 8, cols: 4, bed: "soil", size: 1.15 },
  flowers: { max: 9, cols: 3, bed: "soil", size: 1.1 }, mushrooms: { max: 6, cols: 3, bed: "log", up: 0.2, size: 1.2 }, pond: { max: 6, cols: 3, bed: "", up: 0.06, size: 1.5 },
  agave: { max: 6, cols: 3, bed: "", up: 0.02, size: 1.1 }, milpa: { max: 9, cols: 3, bed: "soil" }, greenhouse: { max: 8, cols: 4, bed: "soil", size: 1.1 }, cacao: { max: 6, cols: 3, bed: "soil", size: 1.35 },
};
/* The middle of plot n on a raft at [x, z] (the first plots are the ones nearest the camera). */
export function plotAt(key, n, [x, z]) {
  const f = FIELD[key], rows = Math.ceil(f.max / f.cols), r = Math.floor(n / f.cols), c = n % f.cols;
  const dx = f.cols === 4 ? 0.82 : 1.06, dz = rows === 3 ? 0.84 : 1.12;
  return [x + (c - (f.cols - 1) / 2) * dx, z + 0.18 + ((rows - 1) / 2 - r) * dz];
}
const STAGE = { seed: "seed", sprout: "sprout", growing: "growing", ready: "ready", wilted: "wilted", dead: "wilted" };
/* Which model a plot shows. */
export function plantOf(key, plot) {
  if (!plot?.crop || !STAGE[plot.stage]) return null;
  const s = STAGE[plot.stage];
  if (key === "pond") return s === "seed" || s === "sprout" ? "crop_fry" : `crop_${plot.crop}_${s === "ready" ? "ready" : "growing"}`;
  return s === "growing" || s === "ready" ? `crop_${plot.crop}_${s}` : "crop_" + s;
}
/* Everything on one raft: [{ model, at: [x, z], up, scale, turn }] on top of the soil. */
export function raft(farm, at) {
  const f = FIELD[farm.key], out = [{ model: "farm_" + farm.key, at, low: true }, { model: "mark_" + farm.key, at }];
  farm.plots.slice(0, f.max).forEach((p, n) => {
    const q = plotAt(farm.key, n, at), plant = plantOf(farm.key, p), rows = Math.ceil(f.max / f.cols);
    if (f.bed) out.push({ model: f.bed === "log" ? "crop_log" : p?.watered ? "crop_wet" : "crop_soil", at: q, up: 0.02, scale: f.cols === 4 ? 0.92 : rows === 2 ? 1.15 : 1 });
    if (plant) out.push({ model: plant, at: q, up: f.up ?? 0.1, scale: f.size || 1, turn: farm.key === "orchard" || farm.key === "cacao" ? 0 : (n * 2.4) % 0.9 - 0.45, plot: p.id });
  });
  if (farm.sprinkler > 1) out.push({ model: farm.sprinkler >= 7 ? "farm_sprinkler7" : "farm_sprinkler", at: [at[0] + 1.78, at[1] + 0.35] });
  return out;
}

/* ---- things that were placed ---- */
/* Not solid: you walk over a blanket, a rug, a flower. The rest is a circle of the catalog's radius, or a box that fits better. */
const FLAT = new Set(["picnic", "rug", "pondrug", "sunflower", "banner"]);
const BOX = { bench: [1.5, 0.55], life_museum_bench: [1.5, 0.5], sofa: [2.2, 0.9], bed: [1.75, 2.2], skybed: [1.75, 2.2], bookshelf: [1.6, 0.45], desk: [1.9, 1.3], dresser: [1.7, 0.7], aquarium: [1.5, 0.65], piano: [1.45, 1.1], flowerbed: [1.2, 0.65],
  fridge: [1.05, 0.85], stove: [1.18, 0.88], hammock: [2.3, 0.7], slide: [0.7, 2.2], life_fish_tank: [1, 0.55], barn: [1.75, 1.8], toybox: [1.2, 0.75], counter: [2.3, 0.95], swing: [1.7, 0.7] };
export const LIGHTS = { lantern: [1.05, 4], campfire: [0.7, 5], life_shell_lamp: [0.8, 3], floorlamp: [1.5, 4.5] };       // [height, reach]
const num = (v) => (Number.isFinite(+v) ? +v : 0);
export const solidOf = (def, x, z, turn, scale = 1) => def.hang || def.rug || FLAT.has(def.id) ? null : BOX[def.id] ? { box: [x, z, BOX[def.id][0] * scale, BOX[def.id][1] * scale], turn } : [x, z, def.r * 0.82 * scale];

/* Where the animals of a pen stand (metres from its middle, before it is turned), and how big they are. */
const HERD = { chicken: [[-0.55, 0.35], [0.1, 0.55], [0.5, 0.1], [-0.05, 0.05], [0.75, 0.6], [-0.8, 0.8]], duck: [[-0.1, 0.5], [0.45, 0.2], [-0.45, 0.25], [0.7, 0.75]], rabbit: [[-0.4, 0.4], [0.15, 0.65], [0.5, 0.35], [-0.1, 0.25]],
  sheep: [[0.35, 0.25], [-0.45, 0.55], [0.6, -0.4]], goat: [[-0.1, 0.45], [0.6, 0.35], [-0.6, 0.15]], pig: [[0.45, 0.3], [-0.35, 0.45], [0.7, -0.3]], cow: [[-0.05, 1.15]] };
const GROWN = { chicken: 1.15, duck: 1.2, rabbit: 1.2, sheep: 1.15, goat: 1.15, pig: 1.2, cow: 1.15 };

/* The animals before their house p = { id, x, z, rot }: [{ model: "animal_chicken", at, turn, scale }]. */
export function herd(p, kind, n) {
  const turn = num(p.rot), c = Math.cos(turn), s = Math.sin(turn);
  return (HERD[kind] || []).slice(0, n).map(([a, b], i) => ({ model: "animal_" + kind, at: [p.x + a * c + b * s, p.z - a * s + b * c], turn: turn + ((i * 1.7) % 1.8) - 0.9, scale: GROWN[kind], up: 0.02, pen: p.id }));
}

/* What a list of placed things looks like: models and solids. defs = Map(id -> catalog item). hide: uids to leave out, "pen:coop" = its animals. */
export function placements(list, defs, { pens = {}, animals = {}, hide = new Set() } = {}) {
  const models = [], solids = [], lights = [], items = [];
  for (const p of Array.isArray(list) ? list : []) {
    const def = p && !hide.has(p.uid) && defs.get(p.id); if (!def?.r || !Number.isFinite(p.x) || !Number.isFinite(p.z)) continue;
    const turn = def.hang ? (p.x <= -4.9 ? Math.PI / 2 : 0) : num(p.rot), at = [p.x, p.z];
    items.push({ uid: p.uid, id: p.id, at, turn, r: def.r, def });
    models.push({ model: "item_" + p.id, at, turn, up: def.hang ? 2.55 : def.rug ? 0.012 : 0, uid: p.uid });
    const s = solidOf(def, p.x, p.z, turn); if (s) solids.push(s);
    if (LIGHTS[p.id]) lights.push({ at, up: LIGHTS[p.id][0], r: LIGHTS[p.id][1] });
    if (animals[p.id] && !hide.has("pen:" + p.id)) models.push(...herd(p, animals[p.id], pens[p.id]?.animals?.length ?? pens[p.id] ?? 0));
  }
  return { models, solids, lights, items };
}

/* ---- the kitchen counter in the cottage: v90's search for a free place, so every furnished room keeps its kitchen ---- */
export function counterAt(items, room) {
  const [x0, z0, x1, z1] = room.rect, free = (x, z, r) => x - r >= x0 && x + r <= x1 && z - r >= z0 && z + r <= z1 && room.solids.every(([a, b, q]) => Math.hypot(a - x, b - z) >= q + r) && items.every((i) => i.def.hang || i.def.rug || Math.hypot(i.at[0] - x, i.at[1] - z) >= i.r + r - 1e-6);
  for (const scale of [1, 0.79, 0.6]) { const r = 1.28 * scale; for (let z = z0 + r; z < z1 - r + 1e-6; z += 0.5) for (let x = x1 - r; x > x0 + r - 1e-6; x -= 0.5) if (free(x, z, r)) return { at: [x, z], scale }; }
  return null;
}
