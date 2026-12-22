/* What somebody says: picks a line, fills it in, and puts the languages the right way round.
   English island: English, with Spanish help when she has help on. Spanish island: Spanish, with English help. Geography: English. */
import app from "../core/app.js";
import { parse, fill, band } from "./script.js";
import { person, phase } from "./people.js";
import * as H from "./hearts.js";

const books = {}, wait = {};
const FILES = { en: () => import("./lines/en.js"), es: () => import("./lines/es.js"), geo: () => import("./lines/geo.js") };
let common = null, favors = null;
export function load(side = app.side) {
  return (wait[side] ||= Promise.all([FILES[side](), import("./lines/common.js")]).then(([a, c]) => {
    common ||= parse(c.default); favors ||= parse(c.FAVORS); books[side] = parse(a.default);
  }).catch((e) => { delete wait[side]; throw e; }));
}
export const ready = (side = app.side) => !!books[side];
const sideOf = (id) => person(id)?.side || "geo"; // Alba's lines are in the English-only book
const book = (id) => books[sideOf(id)]?.[id] || { chats: [], topics: {} };

const lower = (s) => s.charAt(0).toLowerCase() + s.slice(1), big = (s) => s.replace(/^([¡¿"]*)(\p{Ll})/u, (m, a, b) => a + b.toUpperCase());
function vars(id, more, spanish) {
  const S = app.S || {}, name = S.settings?.name, out = { player: name || (spanish ? "amig{o|a}" : "friend"), npc: person(id)?.name || "" };
  for (const [k, v] of Object.entries(more || {})) out[k] = v && typeof v === "object" ? lower((spanish ? v.es : v.en) || v.en || "") : v;
  return out;
}
/* A pair of texts, [main, help], as this island shows them. */
export function dress([a, b], side, id, more) {
  const es = side === "es", main = big(fill(a, vars(id, more, es), es)), help = side === "geo" || !b || (side === "en" && !app.helpOn()) ? "" : big(fill(b, vars(id, more, !es), !es));
  return { main, help, toString: () => main };
}
/* What the player answers, or anything written once in English and Spanish: turned round on the Spanish island. */
export const both = (en, es, id, more) => { const s = id ? person(id)?.side || app.side : app.side; return dress(s === "es" ? [es || en, en] : [en, es], s, id, more); };

function pool(id, topic) {
  const own = book(id).topics[topic]; if (own) return own.map((x, i) => ["o" + i, x]);
  const temper = person(id)?.temper, mood = common?.[temper]?.topics[topic] || [], flip = sideOf(id) === "es";
  const all = mood.length && !OPEN.includes(temper) ? [] : common?.all.topics[topic] || []; // the shy, the grumpy and the calm only say it their way
  return [...mood.map((x, i) => ["p" + i, x]), ...all.map((x, i) => ["s" + i, x])].map(([k, x]) => [k, flip ? [x[1] || x[0], x[0]] : x]);
}
const OPEN = ["cheerful", "curious"];
/* The last few things they said, and which conversations she had with them: the six of them come round before one is told again. */
const heard = (id, key) => {
  const p = H.record(id), all = [...p.recent.filter((x) => x !== key), key], small = all.filter((x) => !x.startsWith("chat:")).slice(-8);
  p.recent = all.filter((x) => x.startsWith("chat:") || small.includes(x));
};
/** A line on a topic they haven't just said. -> { main, help } or null */
export function line(id, topic, more, rnd = Math.random) {
  const all = pool(id, topic); if (!all.length) return null;
  const said = H.look(id)?.recent || [], fresh = all.filter(([k]) => !said.includes(`${topic}:${k}`)), from = fresh.length ? fresh : all;
  const [k, x] = from[Math.floor(rnd() * from.length)];
  if (all.length > 1) heard(id, `${topic}:${k}`);
  return dress(x, sideOf(id), id, more);
}
/** The small conversation for today: at her level first, then the ones she hasn't had. Geography: any. */
export function chat(id, skip = []) {
  const p = person(id), said = H.look(id)?.recent || [], lv = p.side === "es" ? band(app.S.es?.level || 1) : p.side === "en" ? band(app.S.level || 1) : 0;
  const list = book(id).chats.filter((c) => !skip.includes(c.key)).map((c) => ({ c, at: said.indexOf("chat:" + c.key), far: lv ? Math.abs(c.lv - lv) + (c.lv > lv + 1 ? 5 : 0) : 0 }));
  if (!list.length) return null;
  list.sort((a, b) => a.at - b.at || a.far - b.far);
  const { c } = list[0], say = (x) => dress(x, sideOf(id), id);
  heard(id, "chat:" + c.key);
  return { key: c.key, say: say(c.say), picks: c.picks.map((q) => ({ say: say(q.say), back: say(q.back) })) };
}
const told = () => { const n = app.S.next; return ((n.story ||= {}).told ||= {}); };
/** Something they only tell a friend, once: at 2, 4, 6, 8 and 10 hearts. */
export function secret(id) {
  const h = H.hearts(id), known = told()[id] || 0, n = [2, 4, 6, 8, 10].find((x) => x > known && x <= h); if (!n) return null;
  const l = line(id, "h" + n); if (!l) return null;
  told()[id] = n; return { ...l, hearts: n };
}
/** A hello, or something about the day. */
export function small(id, { hour = 12, rnd = Math.random } = {}) {
  const P = app.P() || app.S, words = app.side === "geo" ? 0 : Object.values(P.items || {}).filter((v) => v?.box >= 2).length, streak = app.streak();
  const topics = ["greet", "greet", phase(hour), ...(streak >= 2 ? ["streak"] : []), ...(words >= 10 ? ["words"] : [])];
  return line(id, topics[Math.floor(rnd() * topics.length)], { streak, words }, rnd);
}
/** Why they need to know something (lines/common.js). */
export function reason(side, kind, n, prompt) {
  const l = favors?.[side === "geo" ? "geo" : side]?.topics[kind] || [], x = l[n % (l.length || 1)];
  return x ? dress(x.map((s) => s.replace("{p}", prompt)), side, null) : null;
}
/* Letters are saved with both languages, as v90 shows them. */
const words = (id) => {
  const l = book(id).topics.letter?.[0] || null; if (!l) return null;
  const es = sideOf(id) === "es", [a, b] = l, en = es ? b : a, sp = es ? a : b || a;
  return { en: fill(en, vars(id, null, false)), es: fill(sp, vars(id, null, true), true) };
};
const plain = H.letterWriter((id) => words(id) || plain(id));
/** A saved letter as this side reads it. */
export const letter = (m) => { const es = person(m.from)?.side === "es"; return es ? { main: m.es || m.en, help: m.en } : { main: m.en, help: app.helpOn() && m.es !== m.en ? m.es || "" : "" }; };
