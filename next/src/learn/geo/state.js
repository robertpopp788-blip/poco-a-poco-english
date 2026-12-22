/* Geography progress, in the same shape v90 uses: S.pres, S.flags, S.caps / capsEu / capsAf, S.geo.days, S.trouble.
   Only S.next.* is new (S.next.won: which capitals are coloured in on the maps). No DOM. */
import { today, addDays, INTERVALS } from "../boards/score.js";
import * as D from "./data.js";

let app = { S: null, save() {} };
export const bind = (a) => { app = a; D.ready(); };
const S = () => app.S;
const save = () => app.save();

export const PS = () => { const p = (S().pres = S().pres || { items: {} }); p.items = p.items || {}; p.best = p.best || {}; return p; };
export const FS = () => { const fs = (S().flags = S().flags || {}); fs.bests = fs.bests || {}; if (fs.best) { fs.bests["eu:one"] = fs.bests["eu:one"] || fs.best; delete fs.best; } return fs; };
export const CS = (R) => {
  const x = (S()[R.store] = S()[R.store] || {}); x.bests = x.bests || {};
  if (R.k === "eu" && !x.g2) { Object.keys(x.bests).forEach((k) => { if (!/^(map:?)?(1-45)?(:hard)?$/.test(k)) delete x.bests[k]; }); delete x.groups; x.g2 = 1; } // v58: Europe went from 5 groups to 2
  return x;
};

// The picked groups of a capitals region: { gs, all, key: "1-50" or "1-10+21-30", name, list }
export function capSel(R, groups) {
  const cs = CS(R), on = (groups || cs.groups || []).filter((g) => g >= 1 && g <= R.groups), gs = (on.length ? on : D.capAll(R)).slice().sort((a, b) => a - b), all = gs.length === R.groups;
  return { gs, all, key: all ? `1-${R.list.length}` : gs.map((g) => D.capRange(R, g)).join("+"), name: all ? `All ${R.list.length}` : `Group${gs.length > 1 ? "s" : ""} ${gs.join(" + ")}`, list: [].concat(...gs.map((g) => D.capGroup(R, g))) };
}
export function toggleGroup(R, g) {
  const cs = CS(R), gs = capSel(R).gs, next = gs.includes(g) ? gs.filter((x) => x !== g) : gs.concat(g);
  if (!next.length) return false;
  if (next.length === R.groups) delete cs.groups; else cs.groups = next.sort((a, b) => a - b);
  save(); return true;
}
export function setGroups(R, gs) { const cs = CS(R); if (!gs || !gs.length || gs.length === R.groups) delete cs.groups; else cs.groups = gs; save(); }
export const mapKey = (sel) => (sel.all ? "map" : "map:" + sel.key);
export function toggleRegion(k) {
  const on = D.flagParts(FS().group).map((g) => g.key), next = D.SETS.filter((g) => on.includes(g.key) !== (g.key === k));
  if (!next.length) return false; // at least one always stays on
  FS().group = D.flagKey(next); save(); return true;
}
export const lookNow = () => D.LOOKS[FS().look] || D.LOOKS.lk1;

/* Spaced repetition of the presidents (typing practice), box by box as in v90. */
export function presRecord(p, ok, practice) {
  const st = PS().items, s = st[p.id] || (st[p.id] = { box: 0, due: today(), seen: 0, right: 0, wrong: 0 });
  s.seen++; s.last = today();
  if (ok) { s.right++; if (!practice) { s.box = Math.min(INTERVALS.length - 1, s.box + 1); s.due = addDays(today(), INTERVALS[s.box]); } }
  else { s.wrong++; s.box = Math.max(0, s.box - 2); s.due = addDays(today(), 1); }
  save();
}
// On a board an answer only moves a president up when it was due.
export const presBoardRecord = (p, ok) => { const st = PS().items[p.id]; presRecord(p, ok, !(st && st.due <= today()) && ok); };
export const PRES_NEW = 3, PRES_CAP = 8;
export const presDue = () => { const t = today(), st = PS().items; return D.PRES.filter((p) => st[p.id] && st[p.id].due <= t).sort((a, b) => (st[a.id].due < st[b.id].due ? -1 : 1)); };
export const presFresh = () => D.PRES.filter((p) => !PS().items[p.id]);
// Everything goes in order until all are started and each has been right a couple of times; then rounds shuffle and mix.
export const presOrdered = () => { const it = PS().items; return !D.PRES.every((p) => it[p.id] && it[p.id].box >= 2); };
export function presPractice(shuffle) {
  const due = presDue(), st = PS().items, arrange = (a) => (presOrdered() ? a.slice().sort((x, y) => x.n - y.n) : shuffle(a));
  let q = arrange(due.slice(0, PRES_CAP)).map((p) => ({ p }));
  if (!q.length) q = arrange(D.PRES.filter((p) => st[p.id]).sort((a, b) => (st[a.id].due < st[b.id].due ? -1 : 1)).slice(0, PRES_CAP)).map((p) => ({ p, practice: true })); // nothing due: the ones coming up soonest
  const fresh = due.length > PRES_CAP + 2 ? [] : presFresh().slice(0, PRES_NEW);
  return q.concat(fresh.map((p) => ({ p, isNew: true })));
}

/* Every game, group and mode that pays for a first finish: "game:key" -> done before. Mixes of groups or regions are not
   on the list: a mix repeats material, so it counts as practice. Same list as v90. */
export function things() {
  const out = new Map(), hs = ["", ":hard"], pb = PS().best, fb = FS().bests;
  D.RANGES.map(([a, b]) => a + "-" + b).concat(["1-" + D.PRES.length, "type", "rand"]).forEach((k) => hs.forEach((h) => out.set("pres:" + k + h, !!pb[k + h])));
  D.SETS.map((g) => g.key).concat(["af", "as", D.flagKey(D.SETS)], Object.keys(D.LOOKS)).filter((g, i, a) => a.indexOf(g) === i)
    .forEach((g) => ["one", "tap", "tap:hard", "type", "type:hard"].forEach((m) => out.set(`flags:${g}:${m}`, !!fb[g + ":" + m])));
  Object.values(D.REGIONS).forEach((R) => {
    const cb = (S()[R.store] || {}).bests || {}, N = R.list.length;
    D.capAll(R).map((g) => D.capRange(R, g)).concat(R.groups > 1 ? [`1-${N}`] : []).forEach((r) => hs.forEach((h) => {
      out.set(`caps${R.k}:${r}${h}`, !!cb[r + h]);
      const mk = (r === `1-${N}` ? "map" : "map:" + r) + h; out.set(`caps${R.k}:${mk}`, !!cb[mk]);
    }));
  });
  return out;
}
// How many first finishes are done in each game: { pres: [done, all], capsus, capseu, capsaf, flags, looks }
export function counts() {
  const n = { pres: [0, 0], capsus: [0, 0], capseu: [0, 0], capsaf: [0, 0], flags: [0, 0], looks: [0, 0] };
  things().forEach((done, k) => { const [g, x] = k.split(":"), key = g === "flags" && D.LOOKS[x] ? "looks" : g; n[key][1]++; if (done) n[key][0]++; });
  return n;
}
// Days with a finished round. Older rounds are recovered from the dates saved with them.
export function geoDays() {
  const s = S(), d = Object.assign({}, (s.geo || {}).days), add = (k) => { if (k) d[k] = d[k] || 1; };
  Object.values((s.pres || {}).items || {}).forEach((x) => add(x.last));
  [(s.pres || {}).best, (s.flags || {}).bests, (s.caps || {}).bests, (s.capsEu || {}).bests, (s.capsAf || {}).bests].forEach((b) => Object.values(b || {}).forEach((x) => add(x.at)));
  return d;
}
export function geoRound() { const g = (S().geo = S().geo || {}); g.days = g.days || {}; g.days[today()] = (g.days[today()] || 0) + 1; save(); }

/* Trouble board: items picked by hand (S.trouble["caps:us"] = { ids, run }). The board's own page is area 5's. */
export const GRAD = 3;
export const trKey = (R) => "caps:" + R.k;
export const trIds = (key) => ((((S() && S().trouble) || {})[key] || {}).ids || []).slice();
export const trHas = (key, id) => trIds(key).includes(id);
export const trRun = (key, id) => ((((S() && S().trouble) || {})[key] || {}).run || {})[id] || 0;
const trRec = (key) => { const t = (S().trouble = S().trouble || {}), x = (t[key] = t[key] || {}); x.ids = x.ids || []; x.run = x.run || {}; return x; };
export function trAdd(key, ids) { const x = trRec(key), add = ids.filter((id, i) => !x.ids.includes(id) && ids.indexOf(id) === i); add.forEach((id) => { x.ids.push(id); x.run[id] = 0; }); save(); return add.length; }
export function trRemove(key, ids) { const x = trRec(key), had = x.ids.length; x.ids = x.ids.filter((id) => !ids.includes(id)); ids.forEach((id) => delete x.run[id]); const left = x.ids.length; if (!left) delete S().trouble[key]; save(); return had - left; }
export function trSeen(key, id, ok) { if (!trHas(key, id)) return 0; const x = trRec(key); x.run[id] = ok ? (x.run[id] || 0) + 1 : 0; save(); return x.run[id]; }

/* Which capitals you've won: 2 = right on the first try, 1 = found with help. Colours the maps outside a round. An older
   save starts from what its quick-check memory already knows (S.mem.items["cu:Alabama"].n > 0: right last time). */
export function won(R) {
  const w = ((S().next || {}).won || {})[R.k] || {}, mem = ((S().mem || {}).items) || {}, out = {};
  R.list.forEach((c) => { const m = mem[R.mem + c.st]; out[c.st] = w[c.st] || (m && m.n > 0 ? 2 : m ? 1 : 0); });
  return out;
}
export function setWon(R, st, ok) { const n = (S().next = S().next || {}), w = (n.won = n.won || {}), r = (w[R.k] = w[R.k] || {}); r[st] = Math.max(r[st] || 0, ok ? 2 : 1); }
