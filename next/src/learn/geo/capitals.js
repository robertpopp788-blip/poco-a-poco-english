/* Capitals of the US states, Europe and Africa: typed one at a time ("type"), or found on the map ("map").
   Groups are A to Z and mix freely. Easy gives hints after a miss, and names the state on the map. */
import * as D from "./data.js";
import * as G from "./state.js";
import { shuffle } from "../boards/score.js";
import { app, esc, seen } from "../boards/deps.js";
import { solo } from "../boards/solo.js";
import { play } from "../boards/play.js";
import { finish, go } from "./report.js";
import { outline } from "./mapview.js";
import { mapGame } from "./mapgame.js";
import { flagit, sendMissed } from "./flagit.js";
import { introduce } from "../boards/meet.js";
import { capHeard, cityNote } from "./cities.js";
import "./map.css";

/* params: { id: "us" | "eu" | "af", groups: [1, 2], mode: "type" | "map", hard, only: [states], trouble } */
export async function open(params) {
  const R = D.REGIONS[params.id] || D.REGIONS.us, cs = G.CS(R), hard = !!params.hard, map = params.mode === "map", sel = G.capSel(R, params.groups), key = G.trKey(R);
  const wanted = params.trouble ? G.trIds(key) : params.only, only = wanted && new Set(wanted), list = only ? R.list.filter((c) => only.has(c.st)) : sel.list, missed = new Set(), counted = new Set();
  if (!list.length) return app.back();
  const loading = app.content.map(R.k), best = (map ? G.mapKey(sel) : sel.key) + (hard ? ":hard" : ""), name = params.trouble ? "Trouble board" : only ? "Practice" : sel.all ? "" : sel.name;
  const title = `${R.title}${map ? " on the map" : ", capitals"}${name ? `: ${name}` : ""}`, groups = params.groups || sel.gs;
  const note = (c, ok) => {
    if (!ok) missed.add(c); G.setWon(R, c.st, ok); seen("caps" + R.k, c.st, map ? { ok, easy: true } : { ok });
    if (params.trouble && !counted.has(c)) { counted.add(c); G.trSeen(key, c.st, ok); }
  };
  const last = only ? null : { set: "caps", mode: map ? "map" : "type", title: sel.all ? { us: "US capitals", eu: "Capitals of Europe", af: "Capitals of Africa" }[R.k] : sel.gs.map((g) => D.span(D.capGroup(R, g))).join(" + "), params: { id: R.k, groups }, bests: cs.bests, key: best.replace(":hard", "") };
  const done = finish({
    hard, last,
    game: "caps" + R.k, key: best, bests: cs.bests, thing: params.trouble ? "trouble:" + key : `caps${R.k}:${best}`, real: !only, again: () => go(params),
    missed: () => [...missed].map((c) => ({ id: c.st, text: c.cap, sub: c.name, say: `${c.cap}, ${c.name}` })), practise: (ids) => go({ set: "caps", id: R.k, groups, mode: "type", hard, only: ids }),
    notes: () => [params.trouble ? ready(R) : sendMissed(key, [...missed].map((c) => c.st))], view: map && { map: R },
    next: params.trouble ? { title: "See the Trouble board", go: () => go({ cat: key }, "trouble") } : only ? { title: sel.name, go: () => go({ set: "caps", id: R.k, groups, mode: params.mode, hard }) }
      : map ? { title: "Next: type them", go: () => go({ set: "caps", id: R.k, groups, mode: "type", hard }) } : { title: "Next: on the map", go: () => go({ set: "caps", id: R.k, groups, mode: "map", hard }) }
  });
  const common = { id: `caps${R.k}:${best}`, title, total: list.length, hard, last, items: list, idOf: (c) => c.st, missed, resume: params.resume, finish: done };
  const shape = (c, on) => (R.map() ? outline(R.map(), c.st, on ? "on" : "") : ""), queue = shuffle(list);
  const meet = only ? null : introduce(queue, (c) => ({ art: shape(c), kicker: c.name, title: c.cap, say: `${c.cap}, ${c.name}` }), { kind: "caps" });
  if (map) { await loading; return play({ ...common, view: mapGame({ R, map: R.map(), list: queue.filter((c) => R.map().c[c.st]), hard, seen: note, meet, tools: (c) => flagit(key, c.st, c.name) }) }); }
  let ready_ = !!R.map(); loading.then(() => { ready_ = true; }).catch(() => {});
  if (!ready_) await Promise.race([loading.catch(() => {}), new Promise((r) => setTimeout(r, 900))]);
  return play({ ...common, view: solo({
    kind: "cap", items: queue, meet, gap: 3, wait: [800, 2400], ph: "Type the capital", start: "Type it and press Enter.", id: (c) => R.mem + c.st,
    ask: (c) => ({ label: "What's the capital of", art: shape(c), main: esc(c.name) }), tools: (c) => flagit(key, c.st, c.name),
    judge: (v, c) => { const r = D.capTyped(v, c); return { r, msg: r === "close" ? `Close enough! It's spelled <b>${esc(c.cap)}</b>.` : "" }; },
    hint: (c, n) => (hard ? null : [`It starts with “${c.cap.slice(0, n)}”.`]), seen: note,
    answer: (c) => ({ art: shape(c, true), main: esc(c.cap), sub: esc(c.name), flip: false }),
    real: (v, c) => { const x = cityNote(v, c); return x && { html: esc(x.text), free: x.free }; },
    voice: { match: (v, c) => capHeard(v, c, R), name: (c) => c.cap, ask: "Say the capital. You can also say “show me”.", on: !!app.S.next?.learn?.capVoice, set: (on) => { const n = (app.S.next = app.S.next || {}); (n.learn = n.learn || {}).capVoice = on; app.save(); } }
  }) });
}
function ready(R) { const key = G.trKey(R), n = G.trIds(key).filter((id) => G.trRun(key, id) >= G.GRAD).length; return n ? `${n === 1 ? "One is" : `${n} are`} ready to graduate: right ${G.GRAD} times in a row.` : `Get one right ${G.GRAD} times in a row and it can graduate.`; }
