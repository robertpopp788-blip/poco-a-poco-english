/* Two copies of one island, one of which goes on (merge.js). Two things are never lost with the other one:
     care(e, o, life, days)  somebody was fed, given a meal or watered there: then they are, here too. e: the island that goes on, o: the other one's S.eco.
                          days: how many days e lived more than o (null: by their dates). Nobody dies of hunger who was looked after on another phone; who did die here comes back
     lived(S)             how many days this island has lived through (eco.js counts them in S.next.days; what v90 added shows in the farm's date)
     keepsakes(S, o)      what costs nothing and gives nothing away: friendships, photos, the diary, records (o: the whole other copy)
   The two may stand on different days. The one that is behind is thought forward by the rules of life/rules (farm.js, crops.js, hunger.js), so
   being fed yesterday counts for a day less than being fed today. The food itself was paid on the other island: a gift of a few carrots at most. */
const DAY = 864e5, dnum = (k) => Math.round(Date.parse(k) / DAY), dkey = (n) => new Date(n * DAY).toISOString().slice(0, 10);
const num = (v) => (typeof v === "number" && isFinite(v) ? v : 0), copy = (v) => JSON.parse(JSON.stringify(v)), list = (l) => (Array.isArray(l) ? l : []), late = (a, b) => ((a || "") > (b || "") ? a : b), gap = (a, b) => (a && b ? dnum(b) - dnum(a) || 0 : 0);

export const lived = (S) => (S?.next?.days ? num(S.next.days.n) + (S.next.days.f ? Math.max(0, gap(S.next.days.f, S.eco?.farm?.date)) : 0) : null);
/* A pen some days later, as farm.js does it: who is hungriest eats first, three days without food are too many. */
function later(pen, days) {
  const p = copy(pen); p.stock = num(p.stock);
  for (let i = 0; i < Math.min(days, 60); i++) { for (const a of list(p.animals).slice().sort((x, y) => num(y.hunger) - num(x.hunger))) { if (p.stock > 0) { p.stock--; a.hunger = 0; } else a.hunger = num(a.hunger) + 1; } p.animals = list(p.animals).filter((a) => a.hunger < 3); }
  return p;
}
const who = (a) => (l) => list(l).find((x) => x.id === a.id && x.name === a.name) || list(l).find((x) => x.id === a.id && x.born === a.born);
function pens(e, o, days) {
  const f = e.farm, g = o.farm; if (!f?.pens || !g?.pens) return; const ahead = days ?? gap(g.date, f.date); // days this island is ahead of the other
  for (const k in f.pens) {
    const p = f.pens[k], q = g.pens[k]; if (!q || !Array.isArray(p.animals)) continue;
    const there = later(q, Math.max(0, ahead)), here = ahead < 0 ? later(p, -ahead) : p; let better = there.stock > num(here.stock); // compared on the same day
    for (const b of list(there.animals)) {
      const a = who(b)(p.animals), h = who(b)(here.animals);
      if (a) { if (!h || num(b.hunger) < num(h.hunger)) { a.hunger = ahead < 0 ? 0 : num(b.hunger); better = true; } }
      else if (list(f.losses).includes(b.name) && !list(g.losses).includes(b.name)) { // starved here, fed there
        p.animals.push(copy(b)); f.losses.splice(f.losses.indexOf(b.name), 1); better = true;
        const i = list(e.diary).findLastIndex((x) => String(x.en).startsWith(`In memory of ${b.name}.`)); if (i >= 0) e.diary.splice(i, 1);
      }
    }
    if (!better) continue;
    const most = Math.max(num(p.stock), there.stock + Math.max(0, -ahead) * p.animals.length), add = Math.max(0, most - num(p.stock)); /* behind: with what they will eat until that day, even if the trough holds less */ p.stock = num(p.stock) + add; f.feed = Math.max(0, num(f.feed) - add);
  }
  if (e.coop) { e.coop.chickens = list(f.pens.coop?.animals).map(({ color, born }) => ({ color, born })); e.coop.counts = Object.fromEntries(Object.entries(f.pens).map(([k, p]) => [k, list(p.animals).length])); } // the mirror v90 reads
}
function meals(e, o) {
  const P = e.pets, Q = o.pets; if (!P?.owned || !Q?.owned) return; const day = late(e.farm?.date, e.day?.date) || "";
  for (const q of list(Q.owned)) {
    const p = P.owned.find((x) => x.id === q.id);
    if (p) { p.through = late(p.through, q.through); const m = late(p.lastMeal, q.lastMeal); if (m) p.lastMeal = m; continue; }
    const i = list(e.diary).findLastIndex((x) => x?.id === "memorial" && x.pet === q.id); // it died here, and was fed there
    if (i < 0 || list(o.diary).some((x) => x?.id === "memorial" && x.pet === q.id && x.date === e.diary[i].date) || !q.through || dnum(day || e.diary[i].date) - dnum(q.through) >= 3) continue;
    e.diary.splice(i, 1); P.owned.push(copy(q)); if (P.stones > 0) P.stones--; if (e.inv?.memorial > 0 && !--e.inv.memorial) delete e.inv.memorial;
  }
}
/* The same plant (what, and planted when). grown is never taken from the other: a tree that was picked would be ripe again. */
function plots(e, o, days) {
  const c = e.crops, d = o.crops; if (!c?.farms || !d?.farms) return; const ahead = days ?? gap(d.date, c.date);
  for (const k in c.farms) list(c.farms[k]?.plots).forEach((p, i) => {
    const q = d.farms[k]?.plots?.[i]; if (!p || !q || p.crop !== q.crop || p.planted !== q.planted) return;
    const x = copy(q); for (let n = 0; n < ahead && !x.dead; n++) { if (x.wet && dkey(dnum(d.date) + n) <= x.wet) { x.grown = num(x.grown) + 1; x.dry = 0; } else if ((x.dry = num(x.dry) + 1) >= 3 && p.dead) x.dead = true; }
    if (x.dead) return;
    if (p.dead) { c.farms[k].plots[i] = x; return; }
    const w = late(p.wet, x.wet); if (w) p.wet = w; if (ahead >= 0) p.dry = Math.min(num(p.dry), num(x.dry)); // behind: water covers every day until then
  });
}
export function care(e, o, life, days = null) {
  if (!e || !o) return e;
  for (const f of [meals, pens, plots]) { const was = JSON.stringify(e); try { f(e, o, days); } catch (err) { console.error("care", err); for (const k in e) delete e[k]; Object.assign(e, JSON.parse(was)); } } // a damaged part: the island stays as it was
  if (life?.back && JSON.stringify(e.farm?.losses || []) !== JSON.stringify(o.farm?.losses || [])) delete life.back; // the card of the days away may name somebody who is alive again
  for (const b of list(e.tax?.bills)) { const x = list(o.tax?.bills).find((y) => y.week === b.week); if (x && !b.paid && !x.paid) b.due = late(b.due, x.due); }
  return e;
}

/* ---------- keepsakes ---------- */
const more = (a, b) => { const out = { ...a }; for (const k in b || {}) if (typeof b[k] === "number") out[k] = Math.max(num(out[k]), b[k]); return out; };
const early = (a, b) => { const out = { ...a }; for (const k in b || {}) out[k] = out[k] && out[k] < b[k] ? out[k] : b[k]; return out; };
const both = (a, b, key) => { const has = new Set(list(a).map(key)); return list(a).concat(list(b).filter((x) => x && !has.has(key(x)))); };
export function keepsakes(S, o) {
  const e = S.eco, f = o.eco || {}, l = S.life || (o.life ? (S.life = {}) : null), m = o.life || {}; if (!e) return S;
  try {
    const bye = o.next?.life?.farewell?.seen; if (bye) { const x = ((S.next ||= {}).life ||= {}).farewell ||= {}; x.seen = { ...x.seen }; for (const k in bye) x.seen[k] = late(x.seen[k], bye[k]); } // a goodbye (life/farewell.js) is said once, on either device
    if (f.fish) e.fish = more(e.fish, f.fish);
    if (f.diary) { const dead = new Set(list(e.farm?.losses)); e.diary = both(e.diary, list(f.diary).filter((x) => x?.id !== "memorial" && !(/^In memory of (.+?)\./.exec(x?.en) && !dead.has(/^In memory of (.+?)\./.exec(x.en)[1]))), (x) => [x?.id, x?.date, x?.en].join("|")).sort((a, b) => ((a.date || "") < (b.date || "") ? -1 : (a.date || "") > (b.date || "") ? 1 : 0)); }
    if (e.crops && f.crops?.harvested) e.crops.harvested = more(e.crops.harvested, f.crops.harvested);
    if (f.kitchen) { const k = e.kitchen ||= {}; k.cooked = more(k.cooked, f.kitchen.cooked); if (f.kitchen.seen) k.seen = { ...f.kitchen.seen, ...k.seen }; if (f.kitchen.known) k.known = [...new Set(list(k.known).concat(list(f.kitchen.known)))]; }
    if (e.offshore && f.offshore?.records) { const r = e.offshore.records ||= {}; for (const k in f.offshore.records) if (!(num(r[k]?.kg) >= num(f.offshore.records[k]?.kg))) r[k] = f.offshore.records[k]; }
    if (!l) return S;
    if (m.collect?.found) { const c = l.collect ||= {}; c.found = early(c.found, m.collect.found); }
    if (m.events) l.events = Array.isArray(m.events) || typeof m.events !== "object" ? l.events ?? m.events : { ...m.events, ...l.events };
    if (m.social) { const s = l.social ||= {}; s.album = both(s.album, m.social.album, (x) => x?.id).sort((a, b) => num(b.at) - num(a.at)).slice(0, 24); s.stats = more(s.stats, m.social.stats); }
    if (m.quests?.count) { const q = l.quests ||= {}; q.count = more(q.count, m.quests.count); }
    if (m.npc?.people) {
      const n = l.npc ||= {}, P = n.people ||= {}; n.mail = both(n.mail, m.npc.mail, (x) => [x?.from, x?.date].join("|")); n.discounts = more(n.discounts, m.npc.discounts);
      for (const k in m.npc.people) { const a = P[k], b = m.npc.people[k]; if (!a) { P[k] = b; continue; } if (!b) continue;
        const [x, y] = num(a.points) >= num(b.points) ? [a, b] : [b, a]; P[k] = { ...y, ...x, points: num(x.points), met: [a.met, b.met].filter(Boolean).sort()[0] ?? null, talked: late(a.talked, b.talked) || null, gifted: late(a.gifted, b.gifted) || null, likes: [...new Set(list(a.likes).concat(list(b.likes)))], unlocked: [...new Set(list(a.unlocked).concat(list(b.unlocked)))] }; }
    }
  } catch (err) { console.error("keepsakes", err); }
  return S;
}
