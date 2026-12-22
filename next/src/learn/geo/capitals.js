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
  const done = finish({
    game: "caps" + R.k, key: best, bests: cs.bests, thing: params.trouble ? "trouble:" + key : `caps${R.k}:${best}`, real: !only, again: () => go(params),
    missed: () => [...missed].map((c) => ({ id: c.st, text: c.cap, sub: c.st, say: `${c.cap}, ${c.st}` })), practise: (ids) => go({ set: "caps", id: R.k, groups, mode: "type", hard, only: ids }),
    notes: () => [params.trouble ? ready(R) : sendMissed(key, [...missed].map((c) => c.st))], view: map && { map: R },
    next: params.trouble ? { title: "See the Trouble board", go: () => go({ cat: key }, "trouble") } : only ? { title: sel.name, go: () => go({ set: "caps", id: R.k, groups, mode: params.mode, hard }) }
      : map ? { title: "Next: type them", go: () => go({ set: "caps", id: R.k, groups, mode: "type", hard }) } : { title: "Next: on the map", go: () => go({ set: "caps", id: R.k, groups, mode: "map", hard }) }
  });
  const common = { id: `caps${R.k}:${best}`, title, total: list.length, finish: done };
  if (map) { await loading; return play({ ...common, view: mapGame({ R, map: R.map(), list, hard, seen: note, tools: (c) => flagit(key, c.st, c.st) }) }); }
  let ready_ = !!R.map(); loading.then(() => { ready_ = true; }).catch(() => {});
  if (!ready_) await Promise.race([loading.catch(() => {}), new Promise((r) => setTimeout(r, 900))]);
  const shape = (c, on) => (R.map() ? outline(R.map(), c.st, on ? "on" : "") : "");
  return play({ ...common, view: solo({
    kind: "cap", items: shuffle(list), gap: 3, wait: [1100, 2400], ph: "Type the capital", start: "Type it and press Enter.", id: (c) => R.mem + c.st,
    ask: (c) => ({ label: hard ? "Hard: no hints" : "What's the capital of", art: shape(c), main: esc(c.st) }), tools: (c) => flagit(key, c.st, c.st),
    judge: (v, c) => { const r = D.capTyped(v, c); return { r, msg: r === "close" ? `Close enough! It's spelled <b>${esc(c.cap)}</b>.` : "" }; },
    hint: (c, n) => (hard ? "" : ` It starts with “${esc(c.cap.slice(0, n))}”.`), seen: note,
    answer: (c) => ({ art: shape(c, true), main: esc(c.cap), sub: esc(c.st), flip: false })
  }) });
}
function ready(R) { const key = G.trKey(R), n = G.trIds(key).filter((id) => G.trRun(key, id) >= G.GRAD).length; return n ? `${n === 1 ? "One is" : `${n} are`} ready to graduate: right ${G.GRAD} times in a row.` : `Get one right ${G.GRAD} times in a row and it can graduate.`; }
