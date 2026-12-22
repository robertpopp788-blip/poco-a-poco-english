/* A made-up person who has played one side for ten weeks: old-save.mjs with days, sets learned one after another, medals of every level and
   best scores.   storage for browser({ storage }):  await progressSave("en") */
import { load } from "./lib.mjs";
import { oldSave, day } from "./old-save.mjs";
export async function progressSave(side, { sets = 12, today = new Date().toISOString().slice(0, 10) } = {}) {
  const S = oldSave(today), d = (n) => day(today, n);
  const { mods: [{ default: app }, M, P, St], storage, close } = await load(["src/core/app.js", "src/learn/memory/index.js", "src/core/progress.js", "src/core/state.js"], { storage: { "pocoapoco.v1": S, "pocoapoco.side": side }, globals: { document: { baseURI: "http://localhost/next/", addEventListener() {}, body: { dataset: {} }, documentElement: {}, querySelector: () => null }, addEventListener() {}, location: { href: "http://localhost/next/", hash: "", search: "", pathname: "/next/", origin: "http://localhost" }, getComputedStyle: () => ({ getPropertyValue: () => "" }), matchMedia: () => ({ matches: true }) } });
  St.load(); await app.content.load(side); const c = M.catalog(side), mem = M.mem(), days = app.days();
  for (let i = 1; i < 60; i++) if (i % 9 && i % 7 !== 3) days[d(-i)] = side === "geo" ? 2 : i % 4 ? { grammar: { c: 5, n: 6 }, translate: { c: 1, n: 1 }, speaking: { c: 4, n: 5 } } : { grammar: { c: 5, n: 6 } };
  days[d(-1)] ||= side === "geo" ? 1 : { grammar: { c: 5, n: 6 } };
  const list = side === "geo" ? [...c.byGame.pres.slice(0, 3), ...c.byGame.capsus.slice(0, 3), ...c.byGame.flags.slice(0, 5), c.byGame.looks[0]] : c.decks;
  list.slice(0, sets).forEach((x, i) => {
    const age = 68 - i * 6 + (i % 3) * 2 + (i === 0 ? 40 : 0), medal = age > 100 ? 4 : age > 40 ? 3 : age > 12 ? 2 : 1;
    if (age > 0) mem.decks[x.key] = { side, tried: d(-age - 1), learned: d(-age), medal, wob: i === 5 ? 1 : 0, passes: medal, checks: medal, last: d(-Math.min(age, 5)), next: i === 3 || i === 7 ? d(0) : d(2 + i * 3) }; else mem.decks[x.key] = { side, tried: d(-1) };
    x.items.forEach((id, k) => { mem.items[id] = { s: [0, 5, 14, 45, 130][medal] - (k % 4), t: d(-Math.min(age, 4)), l: k % 5 ? 0 : 1, n: 3 }; });
    if (x.board) { const r = P.boardRecord(x.board); r.bests[P.boardKey(x.board, false, "tap")] = { pct: 90 + ((i * 7) % 11), secs: 70 + i * 9, at: d(-age) }; if (i % 2) r.bests[P.boardKey(x.board, true, "one")] = { pct: 78 + i, secs: 120, at: d(-3) }; }
  });
  if (side === "geo") { const s = (pct, secs) => ({ pct, secs, at: d(-3) }); Object.assign(app.S.pres.best, { "13-24": s(94, 130), "25-36": s(91, 150) }); Object.assign(app.S.flags.bests, { "af1:tap": s(97, 80), "af2:tap": s(92, 90), "as1:tap": s(100, 77) }); Object.assign(app.S.pres.items, Object.fromEntries([3, 9, 13, 21, 30].map((n, i) => ["pr" + n, { box: 1, due: d(1), seen: 5, right: 2, wrong: 5 - (i % 4), last: d(-1) }]))); }
  app.save(); app.flush(); close(); const out = storage.dump(); return { "pocoapoco.v1": out["pocoapoco.next.v1"] || out["pocoapoco.v1"], "pocoapoco.side": side };
}
