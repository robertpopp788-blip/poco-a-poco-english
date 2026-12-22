/* A made-up person who learned some sets over the last weeks and has been away for a week: storage for browser({ storage }).
     await learned("es", { sets: 9, away: 7 })   played through the memory service itself, on the days it happened */
import { load } from "./lib.mjs";
const D = 86400000;
export async function learned(side, { sets = 9, away = 7, trouble = 5 } = {}) {
  const now = Date.now(), at = (n) => new Date(now - n * D).toISOString();
  const { mods: [{ default: app }, M], storage, setNow, close } = await load(["src/core/app.js", "src/learn/memory/index.js"], { now: at(away + sets * 2), globals: { document: { baseURI: "http://localhost/next/", addEventListener() {}, body: { dataset: {}, classList: { add() {}, remove() {}, contains: () => false, toggle() {} } }, documentElement: {}, querySelector: () => null }, addEventListener() {}, location: { href: "http://localhost/next/", hash: "", search: "", pathname: "/next/", origin: "http://localhost" }, getComputedStyle: () => ({ getPropertyValue: () => "" }), matchMedia: () => ({ matches: true }) } });
  await app.setSide(side, { to: "" }); if (app.isNew || !app.S) await app.begin({ level: 1 }); await app.content.load(side);
  const c = M.catalog(side), raw = (d, id) => (side === "geo" && d.game !== "pres" ? id.replace(/^\w+:/, "") : side === "geo" ? id : id.split(":").slice(3).join(":"));
  const list = side === "geo" ? [...c.byGame.pres.slice(0, 2), ...c.byGame.flags.slice(0, 4), ...c.byGame.capsus.slice(0, 3)] : c.decks;
  list.slice(0, sets).forEach((d, i) => {
    setNow(at(away + (sets - i) * 2)); M.begin();
    d.items.forEach((id, k) => M.seen(d.game === "words" ? d.board : d.game, raw(d, id), { ok: k !== 3, ms: 4200 }));
    M.done(d.game === "words" ? d.board : d.game, d.game === "pres" ? `${d.a}-${d.b}` : d.game === "flags" ? d.key.split(":")[2] : side === "geo" ? "" : "", { pct: 95, secs: 80 });
  });
  const T = M.trouble, key = T.BOARDS[side][0], some = M.itemsOf(key).slice(2, 2 + trouble).map((m) => T.boardOf(m)[1]);
  T.add(app.S, key, some); some.slice(0, 2).forEach((id, i) => { for (let n = 0; n <= 2 - i; n++) T.seen(app.S, key, id, true); });
  app.save(); app.flush(); close();
  return storage.dump();
}
if (/es-memory-save/.test(process.argv[1])) { const s = await learned(process.argv[2]); console.log(Object.entries(s).map(([k, v]) => k + " " + String(v).length)); const m = JSON.parse(Object.entries(s).find(([k]) => /v1$/.test(k))[1]).mem; console.log(Object.keys(m.decks).length, Object.keys(m.items).length); }
