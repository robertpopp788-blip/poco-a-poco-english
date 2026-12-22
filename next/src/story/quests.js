/* Favours: three to five a day on each side, one to three questions each, from what she is learning: shaky things first, then recent
   ones, then the first sets. S.life.quests is v90's, field by field (life/quests.js), and so are the rules: a favour with a right answer
   pays one carrot, once a day; friendship 10 for all right, 5 otherwise; about one in three brings something small for the island.
     today() -> [{ id, npc, kind, state: "new" | "started" | "done", n, right, gift }]     forNpc(id)     open(): how many are waiting
     ask(q) -> the question now    answer(q, value, "tap" | "type") -> verdict    Emits "quests" */
import app from "../core/app.js";
import "../../../life/util.js";
import { helpers, person } from "./people.js";
import * as H from "./hearts.js";
import * as M from "../learn/memory/index.js";

const { hash, shuffle, rng } = globalThis.POCO_LIFE_U;
export const MIN = 3, MAX = 5, QMAX = 3, GIFTS = ["sunflower", "flowerbed", "lantern", "bench"], ODDS = .3;
const shown = {};

export function state() {
  const life = app.S.life = app.S.life || {}, q = life.quests = life.quests || { v: 1, day: null, sides: {}, count: {} };
  q.sides = q.sides || {}; q.count = q.count || {}; return q;
}
export const ready = () => !!app.S && app.unlocked("quests") && M.ready() && !!M.catalog();

/* Today's favours are made once and saved, so the same ones wait however often the island opens. */
function day() {
  if (!ready()) return null;
  const q = state(), d = app.today(), side = app.side;
  if (q.day !== d) { q.day = d; q.sides = {}; }
  let x = q.sides[side];
  if (!x) { x = q.sides[side] = { list: make(side, d) }; if (x.list.length) app.save(); }
  rebind(x, side);
  return x;
}
/* A favour nobody has started moves to somebody who lives here (v90 made it for someone who doesn't ask any more). */
function rebind(x, side) {
  const r = helpers(side).map((p) => p.id), fresh = (q) => !q.res.length && !q.done;
  for (const q of x.list) if (fresh(q) && !r.includes(q.npc)) q.npc = r.find((id) => !x.list.some((o) => o.npc === id)) || r[0];
}
function pool(rnd) {
  const c = M.catalog(), mem = M.mem(), known = (id) => !!c.items[id], weak = [], hot = [];
  c.decks.forEach((deck) => M.rules.deckView(mem, deck, app.today()).weak.forEach((w) => { if (mem.items[w.id]) weak.push(w); else if (deck.hot?.(w.id)) hot.push(w.id); }));
  weak.sort((a, b) => a.r - b.r);
  const recent = Object.keys(mem.items).filter(known).sort((a, b) => (mem.items[a].t < mem.items[b].t ? 1 : -1)), first = Object.values(c.byGame).flatMap((d) => d[0]?.items || []);
  const out = new Set();
  [shuffle(weak.slice(0, 24).map((w) => w.id).concat(hot), rnd), shuffle(recent.slice(0, 40), rnd), shuffle(first, rnd)].forEach((tier) => tier.forEach((id) => { if (known(id) && c.items[id].answer) out.add(id); }));
  return [...out];
}
export function make(side, d) {
  const c = M.catalog(), rnd = rng(hash(`quests:${side}:${d}`)), ids = pool(rnd), used = new Set(), r = helpers(side).map((p) => p.id), list = [];
  const n = MIN + Math.floor(rnd() * (MAX - MIN + 1)), start = Math.floor(rnd() * r.length);
  for (let i = 0; i < n; i++) {
    const free = ids.filter((id) => !used.has(id)), last = list.at(-1)?.kind, head = free.slice(0, 12).find((id) => c.items[id].kind !== last) || free[0];
    if (!head) break;
    const { kind } = c.items[head], want = 1 + Math.floor(rnd() * QMAX), qs = [];
    for (const id of free) if (qs.length < want && c.items[id].kind === kind) { used.add(id); qs.push(id); }
    list.push({ id: "q" + i, npc: r[(start + i) % r.length], kind, qs, res: [], done: false, story: Math.floor(rnd() * 4), gift: rnd() < ODDS ? GIFTS[Math.floor(rnd() * GIFTS.length)] : null });
  }
  return list;
}

const stateOf = (q) => (q.done ? "done" : q.res.length ? "started" : "new"), tell = () => app.emit("quests", {});
const view = (q) => ({ id: q.id, npc: q.npc, kind: q.kind, n: q.qs.length, at: q.res.length, state: stateOf(q), right: q.res.filter(Boolean).length, gift: q.got || null, q });
export const today = () => (day()?.list || []).map(view);
export const open = () => today().filter((x) => x.state !== "done").length;
export const forNpc = (id) => { const l = today().filter((x) => x.npc === id); return l.find((x) => x.state !== "done") || l[0] || null; };
export const helped = (side = app.side) => app.S?.life?.quests?.count?.[side] || 0;

/** The question it is at: { id, kind, prompt, img, options, first } */
export function ask(q) {
  const i = q.res.length, id = q.qs[i], it = M.catalog().items[id];
  if (!it) { q.res.push(0); return i + 1 < q.qs.length ? ask(q) : null; } // a word that is no longer in the lessons
  shown[q.id] = Date.now();
  return { id, kind: q.kind, prompt: it.prompt, img: it.img, options: M.choicesFor(id, rng(hash(app.today() + app.side + q.id + ":" + i))), i, n: q.qs.length, story: q.story || 0 };
}
/** -> { r: "ok" | "close" | "accent" | "no", right, answer, last, reward? }, or { r: "empty" | "retry", msg } for another try */
export function answer(q, v, how = "tap") {
  if (!q || q.done) return null;
  const id = q.qs[q.res.length], it = M.catalog().items[id], r = how === "tap" ? (String(v) === String(it.answer) ? "ok" : "no") : it.check(String(v ?? ""));
  if (r === "empty") return { r };
  const right = r === "ok" || r === "close" || r === "accent";
  if (!right && r !== "no") return { r: "retry", msg: r }; // "Which Congo?" isn't a miss
  q.res.push(right ? 1 : 0);
  const ms = shown[q.id] ? Date.now() - shown[q.id] : 0;
  M.rules.seen(M.mem(), id, { ok: right, ms: ms > 0 && ms < 60000 ? ms : 0, easy: how === "tap", day: app.today() });
  const out = { r, id, right, answer: it.answer, trouble: !right && M.trouble.boardOf(id) ? { on: M.trouble.isTrouble(app.S, id) } : null, last: q.res.length >= q.qs.length };
  if (out.last) out.reward = finish(q);
  app.save(); tell();
  return out;
}
function finish(q) {
  q.done = true;
  const st = state(), n = q.qs.length, right = q.res.filter(Boolean).length, out = { right, n, carrots: 0, points: right === n ? 10 : 5, gift: null };
  st.count[app.side] = (st.count[app.side] || 0) + 1;
  if (right) out.carrots = app.pay("quest:" + q.id, "again", right / n).amount;
  if (person(q.npc)) H.thank(q.npc, out.points);
  if (q.gift && right) { const e = app.eco(), it = H.item(q.gift); if (it && (e.inv[it.id] || 0) < (it.max || 1)) { e.inv[it.id] = (e.inv[it.id] || 0) + 1; q.got = it.id; out.gift = it; } }
  app.emit("quest:done", { side: app.side, id: q.id, right, n });
  return out;
}
