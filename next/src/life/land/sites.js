/* What the tide brought and where the ground is soft, a new set every day, by v90's rules: the same number of places, the same odds,
   and what was taken is kept in the same part of the save: S.life["collect-3d"][island] = { day, spots: { beach0: true } }.
   Pure: the places to choose from come in as lists of [x, z]. */
const COUNT = { home: { beach: 4, fossil: 3 }, other: { beach: 9, fossil: 6 } };
export function random(seed) {
  let n = 17;
  for (const ch of seed) n = Math.imul(n, 31) + ch.charCodeAt(0);
  return () => ((n = Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
}
/* table: collect.spawnTable(island, time). spots: { beach: [[x, z]...], fossil: [...], sure: { beach, fossil } } (sure: places made for it, used first)
   -> [{ key, kind, id, reward, at, turn }] */
export function sites(island, day, table, spots) {
  const out = [], used = [], home = island === "home";
  const choose = (points, rng, gap) => {
    const start = Math.floor(rng() * points.length);
    for (let i = 0; i < points.length; i++) { const p = points[(start + i) % points.length]; if (used.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) > gap)) { used.push(p); return p; } }
    return null;
  };
  for (const [kind, count] of Object.entries(COUNT[home ? "home" : "other"])) {
    const all = table[kind] || [], rng = random(day + island + kind), gap = home ? 1.8 : 3, sure = (spots.sure?.[kind] || []).slice(); let pool = all.slice();
    if (!all.length) continue;
    for (let i = 0; i < count; i++) {
      if (!pool.length) pool = all.slice();
      let r = rng() * pool.reduce((s, o) => s + o.weight, 0);
      const [it] = pool.splice(Math.max(0, pool.findIndex((o) => (r -= o.weight) < 0)), 1);
      const at = (sure.length && choose(sure, rng, 0.5)) || choose(spots[kind] || [], rng, gap);
      const bottle = kind === "fossil" && i === count - 1 && (table.beach || []).find((o) => ["bottle", "pearl"].includes(o.id)); // someone buried something
      if (at) out.push({ key: kind + i, kind, id: bottle ? bottle.id : it.id, reward: bottle ? "beach" : kind, at, turn: rng() * 6.28 });
    }
  }
  return out;
}
/* Today's list of what was taken here. */
export function taken(S, island, day) {
  const log = ((S.life ||= {})["collect-3d"] ||= {});
  if (log[island]?.day !== day) log[island] = { day, spots: {} };
  return log[island].spots;
}
