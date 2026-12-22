/* What the progress page shows, counted from the save. No page here: the test reads it too.
   v90's stats(), geoStats() and memory.js trophy()/statsCard() are where the numbers come from. */
import app from "../../core/app.js";
import { SKILLS } from "../../core/progress.js";
import * as M from "../memory/index.js";

export const isGeo = () => app.side === "geo";
/** Fourteen days up to today: { date, all, some } */
export const fortnight = () => Array.from({ length: 14 }, (_, i) => { const date = app.addDays(app.today(), i - 13), d = app.days()[date], n = isGeo() ? 0 : SKILLS.filter((k) => d?.[k]).length; return { date, all: isGeo() ? !!d : n >= SKILLS.length, some: !!d && (isGeo() || n > 0), n }; });
/** How much was learned by the end of each day: things in the sets that were learned, each counted once. From the first of them, at least two weeks, at most twelve. */
export function growth() {
  const c = M.catalog(), rec = M.mem().decks, today = app.today(), won = c.decks.filter((d) => rec[d.key]?.learned).sort((a, b) => (rec[a.key].learned < rec[b.key].learned ? -1 : 1)); if (!won.length) return null;
  const span = Math.max(13, Math.min(83, M.rules.diff(rec[won[0].key].learned, today))), have = new Set(), out = []; let i = 0;
  for (let k = span; k >= 0; k--) { const date = app.addDays(today, -k); while (i < won.length && rec[won[i].key].learned <= date) won[i++].items.forEach((x) => have.add(x)); out.push({ date, n: have.size, sets: i }); }
  return out;
}
/** Each lesson: seen, strong (kept a fortnight or more: box 4), the last scores. */
export const skills = () => { const C = app.content.now(), it = app.S.items || {}; return SKILLS.map((k) => { const list = C[k] || [], h = app.P().skills?.[k]?.hist || [], r = h.slice(-5); const lv = list[Math.min(app.P().skills?.[k]?.ptr || 0, list.length - 1)]?.lvl; return { k, level: lv === undefined ? "" : String(C.levels?.[lv] || "").split(" · ")[0], of: list.length, seen: list.filter((x) => it[x.id]).length, strong: list.filter((x) => it[x.id]?.box >= 4).length, hist: h, recent: r.length ? Math.round((100 * r.reduce((a, b) => a + b, 0)) / r.length) : null }; }); };
/** What goes wrong most: [{ k, text, wrong }] or, in Geography, the presidents [{ p, wrong }]. */
export function weak(n = 6) {
  if (isGeo()) { const st = app.S.pres?.items || {}; return app.content.get("geo").PRES.filter((p) => st[p.id]?.wrong > 0).sort((a, b) => st[b.id].wrong - st[a.id].wrong).slice(0, n).map((p) => ({ p, wrong: st[p.id].wrong })); }
  const C = app.content.now(), it = app.S.items || {}, out = [];
  for (const k of SKILLS) for (const x of C[k] || []) { const s = it[x.id]; if (s?.wrong > 0) out.push({ k, text: k === "grammar" ? x.full : k === "translate" ? x.title : x.text, wrong: s.wrong, seen: s.seen || 1 }); }
  return out.sort((a, b) => b.wrong / b.seen - a.wrong / a.seen || b.wrong - a.wrong).slice(0, n);
}
/** The best scores, shelf by shelf: [{ shelf, done, of, full, rows: [{ item, ways: [{ title, icon, pct, secs, hard }] }] }] */
export const scores = (shelves) => shelves.map((shelf) => { const items = shelf.items(), rows = items.map((item) => ({ item, ways: item.modes.flatMap((m) => [m.best && { title: m.title, icon: m.icon, ...m.best, hard: false }, m.bestHard && { title: m.title, icon: m.icon, ...m.bestHard, hard: true }]).filter(Boolean) })).filter((r) => r.ways.length); return { shelf, done: rows.length, of: items.length, full: rows.filter((r) => r.ways.some((w) => w.pct === 100)).length, rows }; });
