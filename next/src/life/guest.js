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
