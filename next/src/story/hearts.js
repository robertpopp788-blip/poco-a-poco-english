/* Friendship: hearts, gifts, small requests, letters. S.life.npc is v90's, field by field (life/npc.js), and so are the rules:
     10 points make a heart, 10 hearts at most. The first talk of a day 3, a request brought 8, a gift 10 / 6 / 3 / 0 (loved, liked,
     neutral, disliked), one a day, double on a birthday; favours 10 or 5. Hearts never pay carrots.
     4 hearts: a photo together. 5: that shop is 10% cheaper. 6: a letter.
   Emits "heart" { id, hearts } · "letter" { id } · "perk" { id, kind: "photo" | "discount" } */
import app from "../core/app.js";
import { person } from "./people.js";

export const PER = 10, MAX = 100, POINTS = { talk: 3, help: 8, love: 10, like: 6, neutral: 3, dislike: 0 };
const GIFTABLE = ["dish", "produce", "basket"], TOLD = { 2: "hearts2", 4: "hearts4", 6: "hearts6", 8: "hearts8", 10: "hearts10" };
export const items = () => globalThis.ISLAND_CATALOG?.items || [];
export const item = (id) => items().find((x) => x.id === id) || null;
export const giftable = (it) => !!it && (GIFTABLE.includes(it.cat) || it.gift === true);

export function state() {
  const S = app.S, life = S.life = S.life || {}, n = life.npc = life.npc || {};
  n.people = n.people || {}; n.mail = n.mail || []; n.discounts = n.discounts || {};
  return n;
}
/* What is saved about somebody. Reading never creates it: look() for that. */
export const look = (id) => app.S?.life?.npc?.people?.[id] || null;
export function record(id) {
  const p = state().people[id] ||= { met: null, points: 0, talked: null, gifted: null, recent: [], likes: [], request: null, done: null, unlocked: [] };
  p.recent ||= []; p.likes ||= []; p.unlocked ||= []; p.points ||= 0;
  return p;
}
export const hearts = (id) => Math.min(10, Math.floor((look(id)?.points || 0) / PER));
export const met = (id) => !!look(id)?.met;
export const birthday = (id) => { const p = person(id); return !!p && app.today().slice(5) === p.birthday; };

/* The unlocks in v90's order: the number at the end of a saved key is their place in this list. */
const unlocks = (p) => [[2, "lines"], [4, "photo"], [4, "lines"], [6, "letter"], [6, "lines"], [8, "lines"], [10, "lines"], ...(p.shop ? [[5, "discount"]] : [])];
export function add(id, n) {
  const who = person(id), p = record(id), was = hearts(id);
  p.points = Math.min(MAX, p.points + n);
  const now = hearts(id); if (now <= was || !who) return now;
  app.emit("heart", { id, hearts: now });
  unlocks(who).forEach(([h, kind], i) => {
    const key = `${kind}:${kind === "lines" ? TOLD[h] : kind === "discount" ? who.shop : ""}:${h}:${i}`;
    if (h > now || p.unlocked.includes(key)) return;
    p.unlocked.push(key);
    if (kind === "discount") { const d = state().discounts; d[who.shop] = Math.max(d[who.shop] || 0, .1); }
    if (kind === "letter") { state().mail.push({ from: id, date: app.today(), ...write(id), read: false }); app.emit("letter", { id }); }
    if (kind === "photo" || kind === "discount") app.emit("perk", { id, kind });
  });
  return now;
}
/* What a letter says. voice.js puts the villager's own words here; v90 reads both languages from the save. */
let write = (id) => ({ en: `Dear ${app.S.settings.name || "friend"}, thank you for being such a good friend. Come visit me soon! Love, ${person(id).name}`, es: app.gx(`Querid{o|a} ${app.S.settings.name || "amig{o|a}"}: gracias por ser tan {buen amigo|buena amiga}. ¡Ven a verme pronto! Con cariño, ${person(id).name}`) });
export const letterWriter = (fn) => { const was = write; write = fn; return was; };
export const letters = () => state().mail;
export const unread = () => (app.S?.life?.npc?.mail || []).filter((m) => !m.read).length;

/** Today's first talk makes friends a little. -> true when it was the first */
export function talked(id) {
  const p = record(id), day = app.today(), first = p.talked !== day;
  if (!p.met) p.met = day;
  if (first) { p.talked = day; add(id, POINTS.talk); }
  app.save();
  return first;
}
/** Something from elsewhere made friends: a favour, an event. At most 20 points. */
export function thank(id, n = POINTS.help) {
  if (!(n > 0)) return hearts(id);
  const p = record(id); if (!p.met) p.met = app.today();
  const h = add(id, Math.min(20, n)); app.save(); return h;
}
/** A shop's first sale of the day. */
export function shopped(id) {
  const p = record(id), day = app.today(); if (p.shopped === day) return;
  p.shopped = day; if (!p.met) p.met = day; add(id, 2); app.save();
}
export const discount = (shop) => app.S?.life?.npc?.discounts?.[shop] || 0;

/* ---------- gifts ---------- */
export function taste(id, itemId) {
  const p = person(id) || { loves: [], likes: [], dislikes: [] }, it = item(itemId), has = (l) => l.some((x) => x === itemId || (it && x === it.cat));
  return has(p.loves) ? "love" : has(p.dislikes) ? "dislike" : has(p.likes) ? "like" : "neutral";
}
/** What's in the bag that can be given, what they're known to like first. */
export function gifts(id) {
  const inv = app.S?.eco?.inv || {}, known = look(id)?.likes || [];
  return items().filter((it) => giftable(it) && inv[it.id] > 0).map((it) => ({ ...it, n: inv[it.id], known: known.includes(it.id) })).sort((a, b) => b.known - a.known);
}
const take = (itemId, n) => { const inv = app.eco().inv; inv[itemId] -= n; if (!inv[itemId]) delete inv[itemId]; };
export const canGift = (id) => look(id)?.gifted !== app.today();
/** -> "love" | "like" | "neutral" | "dislike", "again" (one a day) or null (can't be given) */
export function gift(id, itemId) {
  const p = record(id), day = app.today();
  if (!(app.eco().inv[itemId] > 0) || !giftable(item(itemId))) return null;
  if (p.gifted === day) return "again";
  if (!p.met) p.met = day;
  const how = taste(id, itemId);
  take(itemId, 1); p.gifted = day;
  if ((how === "love" || how === "like") && !p.likes.includes(itemId)) p.likes.push(itemId);
  add(id, POINTS[how] * (birthday(id) ? 2 : 1)); app.save();
  return how;
}

/* ---------- requests: something they'd like from the farm, the fields or the kitchen, two days after the last one ---------- */
export function request(id, rnd = Math.random) {
  const who = person(id), p = look(id); if (!p?.met || !who || !items().length) return null;
  const open = ["farm", "fields", "kitchen"].some(app.unlocked);
  if (!p.request && open && (!p.done || Date.parse(app.today()) - Date.parse(p.done) >= 2 * 86400000)) {
    const w = [...who.loves, ...who.likes].filter((x) => giftable(item(x)));
    if (w.length) { const it = w[Math.floor(rnd() * w.length)]; p.request = { item: it, n: item(it).cat === "dish" ? 1 : 2, made: app.today() }; app.save({ quiet: true }); }
  }
  if (!p.request) return null;
  const it = item(p.request.item); if (!it) return null;
  return { item: it, n: p.request.n, have: app.S.eco?.inv?.[it.id] || 0 };
}
export function bring(id) {
  const r = request(id); if (!r || r.have < r.n) return false;
  take(r.item.id, r.n);
  const p = record(id); p.request = null; p.done = app.today();
  add(id, POINTS.help); app.save(); return true;
}
