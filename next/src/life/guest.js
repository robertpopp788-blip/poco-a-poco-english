/* A friend's published island, fit to be shown. What comes over the network can be from another version, or damaged: whatever can't be
   read is left out here, once, and the rest of their island stands. Nothing is ever written back.
     tidy(eco, known)     known(id) -> true for a thing this version can draw */
const plain = (v) => !!v && typeof v === "object" && !Array.isArray(v), fin = (n) => (typeof n === "number" || (typeof n === "string" && n.trim())) && isFinite(+n);
export function tidy(eco, known = () => true) {
  if (!plain(eco)) return null;
  const e = { ...eco }, spot = (p) => plain(p) && typeof p.id === "string" && known(p.id) && fin(p.x) && fin(p.z);
  const put = (l) => (Array.isArray(l) ? l : []).filter(spot).map((p) => ({ ...p, x: +p.x, z: +p.z, rot: fin(p.rot) ? +p.rot : 0 }));
  const fields = (v) => (plain(v) ? Object.fromEntries(Object.entries(v).filter(([, l]) => Array.isArray(l)).map(([k, l]) => [k, l.map((p) => (plain(p) ? p : { crop: null, stage: "empty" }))])) : undefined);
  e.placed = put(eco.placed); e.indoor = put(eco.indoor);
  e.land = plain(eco.land) ? { ...eco.land, size: fin(eco.land.size) ? +eco.land.size : 1 } : { size: 1 };
  if (e.land.crops !== undefined) e.land.crops = fields(e.land.crops);
  if (e.fields !== undefined) e.fields = fields(e.fields);
  if (e.coop !== undefined) e.coop = plain(eco.coop) ? { ...eco.coop, counts: Object.fromEntries(Object.entries(plain(eco.coop.counts) ? eco.coop.counts : {}).filter(([, n]) => fin(n) && +n > 0).map(([k, n]) => [k, Math.min(12, Math.round(+n))])) } : {};
  if (!plain(eco.housing)) delete e.housing;
  return e;
}
/* What the owner sends while a friend is there ("decor", v90's message: { placed, indoor, wall, floor, coop, fields }), checked as v90 does and
   a little more. Only what it says is in the answer. land.size is the remake's own: more land shows at once. */
const word = (s) => typeof s === "string" && /^[a-z][a-z0-9_]{0,23}$/.test(s), near = (n, m) => typeof n === "number" && Math.abs(n) <= m;
export function decorFrom(d, known = () => true) {
  if (!plain(d)) return {};
  const out = {}, own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const things = (l) => l.slice(0, 300).filter((p) => plain(p) && word(p.id) && known(p.id) && near(p.x, 60) && near(p.z, 60)).map((p) => ({ id: p.id, uid: String(p.uid || "").slice(0, 24), x: p.x, z: p.z, rot: near(p.rot, 10) ? p.rot : 0 }));
  for (const k of ["placed", "indoor"]) if (Array.isArray(d[k])) out[k] = things(d[k]);
  for (const k of ["wall", "floor"]) if (own(d, k) && (d[k] === null || word(d[k]))) out[k] = d[k];
  const f = d.fields || d.land?.crops;
  if (plain(f)) out.fields = Object.fromEntries(Object.entries(f).filter(([k, l]) => word(k) && Array.isArray(l)).slice(0, 12).map(([k, l]) => [k, l.slice(0, 20).map((p) => (plain(p) && word(p.crop) && word(p.stage) ? { crop: p.crop, stage: p.stage } : { crop: null, stage: "empty" }))]));
  if (plain(d.coop?.counts)) out.coop = { counts: Object.fromEntries(Object.entries(d.coop.counts).filter(([k, n]) => word(k) && Number.isInteger(n) && n > 0).slice(0, 12).map(([k, n]) => [k, Math.min(12, n)])) };
  if ([1, 2, 3, 4].includes(d.land?.size)) out.land = { size: d.land.size };
  return out;
}
