/* What somebody did on the island, as one text: things bought, placed and used, plants, animals, companions, work, evenings out and finds. Left out,
   because it never has to make two copies compete: carrots and goals; care (meals, feeding, water) and keepsakes (friendships, photos, the diary),
   which care.js brings together; whatever the days do by themselves (hunger, what is ripe, somebody who died, an egg that hatched); and whatever the
   game writes when a page is only looked at (the shops' day and stock, what the cookbook has seen). life/SAVED.md lists every field and who writes
   it. The same text = nobody did anything there in between. eco.js notes each change of it in S.next.did, minus what the missed days did. */
export function projection(S) {
  const e = S?.eco || {}, l = S?.life || {}, of = (o, f) => Object.keys(o || {}).sort().map((k) => [k, f(o[k])]), on = (o) => of(o, (v) => v).filter((x) => x[1]), n = (x) => (Array.isArray(x) ? x.length : 0), pens = Object.values(e.farm?.pens || {});
  try {
    return JSON.stringify([on(e.inv).filter(([k]) => k !== "memorial" && k !== "egg"), e.placed || [], e.indoor || [], e.wall ?? null, e.floor ?? null, e.wear || null, on(e.fish), e.land || null,
      of(e.crops?.farms, (f) => [(f.plots || []).map((p) => p && [p.crop, p.planted]), f.sprinkler || 0]), on(e.crops?.harvested), pens.reduce((a, p) => a + n(p?.animals), 0) + n(e.farm?.losses) + n(e.coop?.eggs), of(e.farm?.pens, (p) => p?.limit || 0),
      [...new Set((e.pets?.owned || []).map((p) => p?.id).concat((e.diary || []).filter((x) => x?.id === "memorial").map((x) => x.pet)))].sort(), e.pets?.active || null,
      (e.jobs?.workers || []).map((w) => [w.pet, w.job, w.off || 0, w.gift || 0]), e.jobs?.house || 0, e.jobs?.outing?.date || 0, (e.tax?.bills || []).filter((b) => b.paid && b.by !== "accountant").map((b) => b.week), on(e.kitchen?.cooked), e.offshore || null, l.collect || null]);
  } catch (err) { return "?"; }
}
/* Feed bought and not yet given: what is in the bag and in the troughs. */
export const feed = (S) => (S?.eco?.farm ? (Number(S.eco.farm.feed) || 0) + Object.values(S.eco.farm.pens || {}).reduce((a, p) => a + (Number(p?.stock) || 0), 0) : 0);
/* That, with how often feed was bought, as a short mark. S.next.trail is the marks this island went through, the newest last (eco.js): a copy whose
   mark is in another one's trail is simply an earlier moment of it, and nobody has to choose between them (merge.js). */
export function mark(S) {
  const s = projection(S) + (S?.next?.food || 0); let a = 0x811c9dc5, b = 5381;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193); b = (Math.imul(b, 33) + c) | 0; }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36);
}
export function walk(S) { const n = S?.next, m = n && mark(S), l = Array.isArray(n?.trail) ? n.trail : []; if (n && l.at(-1) !== m) n.trail = l.filter((x) => x !== m).concat(m).slice(-80); }
