/* What the Learn screen shows: shelves of things to play. Pure data, no DOM, so the search and the tests use it too.
   A shelf: { side, id, order, short, title, titleEs, icon, hue, about, items() }
     all: what go("geo", all) opens: that game's page with everything on it, where groups are mixed (Geography)   door: [title, line, pictures] of the way in
   An item: { id, title, titleEs?, sub?, pics?: [url], text?: "13–24", icon?, done, best, pay, find: "words to search", hard: true if it has
              an easy and a hard way, modes: [{ id, title, titleEs, icon, best, bestHard, pay, go: (hard) => [screen, params] }] }
     level: the name of the game in learn/boards/level.js, which keeps the one switch for easy and hard and says what it means      same: true if a mode is the same in both
     best = { pct, secs, at } or null;   an item's pay = what app.payTag gives, a mode's pay = (hard) => the same
   Replace or add one from any area (in what your register.js loads):  addShelf({ side: "geo", id: "rivers", ... })   the same id replaces it.
   The names used below for the boards:
     board { set: "words", id: "a1" | "a1-4", n, mode: "tap" | "one" | "see", hard }          n = which board of the level (from 1)
     board { set: "presidents", id: "13-24", mode: "find" | "order" | "random", hard }
     board { set: "us" | "eu" | "af", id: "1-50" | "11-20", mode: "map" | "type", hard }      capitals
     board { set: "flags", id: "eu", mode: "one" | "tap" | "type", hard }      board { set: "looks", id: "lk1", mode: ... | "see", hard } */
import app from "../core/app.js";
import { allBoards, boards, boardId, boardKey, boardThing, boardDone } from "../core/progress.js";
import { canListen } from "../core/speech.js";
import { way } from "../learn/boards/ways.js";

const extra = [];
export function addShelf(o) { const i = extra.findIndex((x) => x.id === o.id && x.side === o.side); if (i >= 0) extra[i] = o; else extra.push(o); app.emit("shelves"); }
export function shelves(side = app.side) {
  const own = extra.filter((x) => x.side === side), base = (side === "geo" ? geo() : words(side)).filter((x) => !own.some((o) => o.id === x.id));
  return base.concat(own).sort((a, b) => a.order - b.order);
}
const top = (...xs) => xs.filter(Boolean).sort((a, b) => b.pct - a.pct || (a.secs || 0) - (b.secs || 0))[0] || null;
/* thing: the name this way of playing is paid under. The easy and the hard way are paid apart, except on the word boards. */
const orSay = (s) => (canListen ? s : s.replace(" or say", "")); // no promise of a microphone where the browser has none
const mode = (set, id, bests, key, go, thing, done) => ({ id, ...way(set, id), best: bests[key] || null, bestHard: bests[key + ":hard"] || null, go, pay: (hard) => (thing.startsWith("wb:") ? app.payTag(thing, !!done) : app.payTag(thing + (hard ? ":hard" : ""), !!bests[key + (hard ? ":hard" : "")])) });
/* The best anywhere in an item. */
export const itemBest = (it) => top(...it.modes.flatMap((m) => [m.best, m.bestHard]));
/* How an item stands the easy or the hard way: { best, open: carrots for a first finish still to be had, or 0 } */
export const standing = (it, hard) => ({ best: top(...it.modes.map((m) => (hard && !m.same ? m.bestHard : m.best))), open: Math.max(0, ...it.modes.map((m) => { const p = m.pay?.(hard); return p?.isNew ? p.n : 0; })) });

/* A board's name where its shelf isn't in sight: "Presidents 1–12", "A1 Food and drink" */
export const fullTitle = (s, it) => (s.short ? `${s.short} ${it.title}` : /^(Set|Both|All|Random|\d)/.test(it.title) ? `${s.title} ${it.title.replace(/^[A-Z]/, (c) => c.toLowerCase())}` : it.title);

/* ---------- words ---------- */
const NAME = { a1: ["Beginner", "Principiante"], a2: ["Elementary", "Básico"], b1: ["Intermediate", "Intermedio"], b2: ["Upper intermediate", "Intermedio alto"], c1: ["Advanced", "Avanzado"], c2: ["Mastery", "Maestría"] };
/* What a board is about, in English and in Spanish. */
export function theme(B) {
  const two = [B.about, B.aboutEs].filter(Boolean), n = B.n || 1;
  if (!B.theme && !B.n) return ["First words", "Primeras palabras"];
  if (two.length < 2) return [two[0] || `Board ${n}`, ""];
  return /drawings/i.test(two[0]) ? ["First words", "Primeras palabras"] : two;
}
function words(side) {
  return Object.values(boards()).map((A, i) => {
    const all = A.all || [A], k = A.key;
    return { side, id: k, order: 10 + i, short: k.toUpperCase(), title: (NAME[k] || [k])[0], titleEs: (NAME[k] || ["", ""])[1], icon: "boards", hue: (i % 6) + 1, items: () => all.map((B) => word(B, side)) };
  });
}
function word(B, side) {
  const id = boardId(B), bests = ((app.P() || {})[id] || {}).bests || {}, [title, titleEs] = theme(B), n = B.n || 1, done = boardDone(B);
  const go = (m) => (hard) => ["board", { set: "words", id, n, mode: m, hard: !!hard }], key = (m) => boardKey(B, false, m);
  const pics = B.plain || !B.list[0]?.pic ? [] : (B.pics || (B.fan || []).map((x) => `art/${B.key}/${x}.jpg`)).slice(0, 3).map(app.asset);
  return {
    id: boardThing(B), title, titleEs, sub: `${B.list.length} words`, text: String(n), pics, done, pay: app.payTag(boardThing(B), done), hard: true, level: "words",
    find: [B.key, title, titleEs, ...B.list.flatMap((w) => [w.en, w.es])].join(" "), peek: B.list.map((w) => w.en),
    modes: [mode("words", "tap", bests, key("tap"), go("tap"), boardThing(B), done), mode("words", "one", bests, key("one"), go("one"), boardThing(B), done), { id: "see", title: "See the words first", titleEs: "Ver las palabras", icon: "eye", see: true, go: go("see") }]
  };
}
/* Carrots up for grabs on this side, as v90 counted them: every first finish still open (in Geography each game, group and level apart), and
   today's one for what was done before, the Trouble boards with something on them too. test/numbers_test.mjs compares it with v90. */
const troubles = () => (app.side === "geo" ? Object.entries(app.S?.trouble || {}).reduce((n, [k, x]) => n + (x?.ids?.length && !k.startsWith("words") ? app.payTag("trouble:" + k, true).n : 0), 0) : 0);
export const upForGrabs = (list = shelves()) => troubles() + list.reduce((n, s) => n + s.items().reduce((m, it) => m + (s.side === "geo" ? it.modes.reduce((a, x) => a + (x.pay ? x.pay(false).n + (x.same ? 0 : x.pay(true).n) : 0), 0) : it.pay.n), 0), 0);
export const boardCount = () => { const a = allBoards(); return { done: a.filter(boardDone).length, all: a.length }; };

/* ---------- Geography ---------- */
function geo() {
  const G = app.content.get("geo"), S = app.S || {}; if (!G) return [];
  const pb = S.pres?.best || {}, fb = S.flags?.bests || {}, range = ([a, b]) => `${a}\u2060–\u2060${b}`; // it never breaks in two
  const item = (thing, o) => { const done = !!itemBest(o); return { hard: true, level: /^flags/.test(thing) ? "flags" : "presidents", ...o, id: thing, done, pay: app.payTag(thing, done) }; };
  const pres = (id, m) => (hard) => ["board", { set: "presidents", id, mode: m, hard: !!hard }], full = `1-${G.PRES.length}`;
  // The other ways of the same board, for its sheet: they count under their own cards (all of them), or only for a best score (a range pays for finding)
  const more = (id) => [["order", "type"], ["random", "rand"]].map(([m, k]) => { const x = mode("presidents", m, pb, k + (id === full ? "" : ":" + id), pres(id, m), "pres:" + k); return id === full ? x : { ...x, pay: null }; });
  const pic = (p) => app.asset(G.presPic(p));
  const presidents = { side: "geo", id: "presidents", order: 10, all: { game: "pres" }, door: [`See all ${G.PRES.length}`, "Every face and number. Learn them bit by bit, or mix.", [1, 16, 44].map((n) => pic(G.PRES.find((p) => p.n === n)))], title: "Presidents", icon: "president", hue: 2, about: `All ${G.PRES.length} of them, in order`, items: () => [
    ...G.PB_RANGES.map(([a, b]) => { const k = `${a}-${b}`, list = G.PRES.filter((p) => p.n >= a && p.n <= b); return item("pres:" + k, { title: range([a, b]), sub: `${short(list[0], G.PRES)} to ${short(list.at(-1), G.PRES)}`, pics: list.slice(0, 3).map(pic), find: list.map((p) => p.name).join(" "), modes: [mode("presidents", "find", pb, k, pres(k, "find"), "pres:" + k)], more: more(k) }); }),
    item("pres:" + full, { title: "All of them", sub: `One board, ${G.PRES.length} presidents`, icon: "boards", find: "full board", modes: [mode("presidents", "find", pb, full, pres(full, "find"), "pres:" + full)], more: more(full) }),
    item("pres:type", { title: "All in order", sub: orSay("Type or say every name"), icon: "order", find: "type order say", modes: [mode("presidents", "order", pb, "type", pres(full, "order"), "pres:type")] }),
    item("pres:rand", { title: "Random numbers", sub: "A number comes, you name him", icon: "shuffle", find: "random number type say", modes: [mode("presidents", "random", pb, "rand", pres(full, "random"), "pres:rand")] })
  ] };
  const caps = ["us", "eu", "af"].map((r, i) => {
    const R = G.CAPREG[r], bests = S[R.store || { us: "caps", eu: "capsEu", af: "capsAf" }[r]]?.bests || {}, N = R.list.length, z = G.capSize(R);
    const one = (id, list, title, sub, icon) => { const all = id === `1-${N}`, go = (m) => (hard) => ["board", { set: r, id, mode: m, hard: !!hard }];
      return item(`caps${r}:${id}`, { title, sub, icon, level: "caps", find: list.map((c) => `${named(c)} ${c.st} ${c.cap}`).join(" "), peek: all ? null : list.map(named), modes: [mode("caps", "map", bests, all ? "map" : "map:" + id, go("map"), `caps${r}:${all ? "map" : "map:" + id}`), mode("caps", "type", bests, id, go("type"), `caps${r}:${id}`)] }); };
    return { side: "geo", id: r, order: 20 + i, all: { game: "caps", region: r }, door: ["See the whole map", `All ${N} capitals. Mix any groups you like.`, []], title: { us: "US states", eu: "Europe", af: "Africa" }[r], icon: "pin", hue: [3, 4, 5][i], about: `${N} capitals`, items: () => [
      ...Array.from({ length: R.groups }, (_, g) => { const a = g * z + 1, b = Math.min((g + 1) * z, N), list = R.list.slice(a - 1, b); return one(`${a}-${b}`, list, `${named(list[0])} to ${named(list.at(-1))}`, `${list.length} capitals`); }),
      one(`1-${N}`, R.list, "All of them", `${N} capitals`, "map")] };
  });
  const flagModes = (k, set, more = []) => { const go = (m) => (hard) => ["board", { set, id: k, mode: m, hard: !!hard }]; return [mode("flags", "tap", fb, k + ":tap", go("tap"), `flags:${k}:tap`), { ...mode("flags", "one", fb, k + ":one", go("one"), `flags:${k}:one`), bestHard: null, same: true, pay: () => app.payTag(`flags:${k}:one`, !!fb[k + ":one"]) }, mode("flags", "type", fb, k + ":type", go("type"), `flags:${k}:type`), ...more]; };
  const flag = (f) => app.asset(G.flagPic(f));
  const many = (keys, key, name) => ({ key, name, list: G.FLAG_SETS.filter((g) => !keys || keys.includes(g.key)).flatMap((g) => g.list) });
  const groups = [...G.FLAG_SETS, many(["af1", "af2"], "af", "All of Africa"), many(["as1", "as2"], "as", "All of Asia"), many(null, G.FLAG_SETS.map((g) => g.key).join("+").replace("af1+af2", "af").replace("as1+as2", "as"), "All of them")];
  const flags = { side: "geo", id: "flags", order: 30, all: { game: "flags" }, door: ["See every flag", "Look around the world. Mix any regions you like.", ["mx", "br", "jp"].map((c) => G.FLAG_SETS.flatMap((g) => g.list).find((f) => f.code === c)).filter(Boolean).map(flag), true], title: "Flags", icon: "flag", hue: 6, about: "The whole world", items: () => groups.map((g) => item("flags:" + g.key, { title: g.name, sub: `${g.list.length} flags`, pics: g.list.slice(0, 3).map(flag), wide: true, find: g.list.map((f) => f.name).join(" "), modes: flagModes(g.key, "flags") })) };
  const looks = { side: "geo", id: "looks", order: 40, all: { game: "looks" }, door: ["See them side by side", "What tells them apart, one family at a time.", G.LOOKS.lk1.list.slice(0, 3).map(flag), true], title: "Look-alikes", icon: "twins", hue: 1, about: "Flags that are easy to mix up", items: () => ["lk1", "lk2", "lk"].filter((k) => G.LOOKS[k]).map((k, i) => item("flags:" + k, { title: ["Set 1", "Set 2", "Both sets"][i], sub: `${G.LOOKS[k].list.length} flags`, pics: G.LOOKS[k].list.slice(0, 3).map(flag), wide: true, find: G.LOOKS[k].list.map((f) => f.name).join(" "), modes: flagModes(k, "looks", [{ id: "see", title: "See them side by side", titleEs: "", icon: "eye", see: true, go: () => ["board", { set: "looks", id: k, mode: "see" }] }]) })) };
  return [presidents, ...caps, flags, looks];
}
/* As the boards say it: "Czechia", "Ivory Coast"; "J. Q. Adams" where two presidents share a last name. */
const named = (c) => c.name || c.st;
const short = (p, all) => { const s = last(p.name); return all.some((x) => x.name !== p.name && last(x.name) === s) ? `${p.name.replace(/\./g, "").split(/\s+/).slice(0, -1).map((w) => w[0] + ".").join(" ")} ${s}` : s; };
const last = (n) => n.replace(/^.* Van /, "Van ").split(" ").slice(/ Van /.test(n) ? 0 : -1).join(" ");

/* ---------- finding something ---------- */
export const plain = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
/* Every item whose title or contents has all the words typed, titles first: [{ shelf, item, hit }]. hit: the word inside it that matched. */
export function search(text, list = shelves()) {
  const q = plain(text).split(/\s+/).filter(Boolean); if (!q.length) return [];
  const out = [];
  for (const shelf of list) for (const item of shelf.items()) {
    const head = plain([shelf.short, shelf.title, shelf.titleEs, item.title, item.titleEs].join(" ")), body = plain(item.find || ""), all = head + " " + body;
    if (!q.every((w) => all.includes(w))) continue;
    const inHead = q.every((w) => head.includes(w)), words = (item.peek || []).filter((w) => q.some((x) => plain(w).startsWith(x)));
    out.push({ shelf, item, hit: inHead ? "" : words.slice(0, 3).join(", "), score: (inHead ? 0 : 2) + (words.length || body.split(" ").some((w) => w.startsWith(q[0])) ? 0 : 1) });
  }
  return out.sort((a, b) => a.score - b.score).slice(0, 40);
}
