/* What somebody did on the island, as one text: things bought, placed and used, plants, companions, work, villagers and finds. Carrots, goals and
   whatever the days do by themselves (hunger, what is ripe, eggs) are left out. The same text = nobody did anything there in between.
   eco.js notes each change of it in S.next.did, minus what the missed days did; merge.js asks whether two copies both did something. */
export function projection(S) {
  const e = S?.eco || {}, l = S?.life || {}, of = (o, f) => Object.keys(o || {}).sort().map((k) => [k, f(o[k])]), on = (o) => of(o, (v) => v).filter((x) => x[1]);
  try {
    return JSON.stringify([on(e.inv), e.placed || [], e.indoor || [], e.wall ?? null, e.floor ?? null, e.wear || null, on(e.fish), e.land || null, (e.diary || []).length,
      of(e.crops?.farms, (f) => [(f.plots || []).map((p) => p && [p.crop, p.planted]), f.sprinkler || 0]), on(e.crops?.harvested), of(e.farm?.pens, (p) => [(p.animals || []).length, p.limit || 0]),
      (e.pets?.owned || []).map((p) => p.id), e.pets?.active || null, (e.jobs?.workers || []).map((w) => [w.pet, w.job]), e.jobs?.house || 0, (e.tax?.bills || []).map((b) => b.paid || 0), e.kitchen || null, e.offshore || null,
      of(l.npc?.people, (p) => p.points || 0), (l.npc?.mail || []).length, l.quests?.count || null, l.collect || null, (l.social?.album || []).length, l.shops || null]);
  } catch (err) { return "?"; }
}
