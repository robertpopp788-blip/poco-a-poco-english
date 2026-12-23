/* The flags: find each country's flag, type them all on the board, or one flag at a time. Regions mix freely ("eu+as").
   The look-alikes (sets lk1, lk2, lk) are the curated families of flags.js: on the board each family stays side by side. */
import * as D from "./data.js";
import * as G from "./state.js";
import { shuffle } from "../boards/score.js";
import { app, el, esc, asset, seen, iconSvg } from "../boards/deps.js";
import { board } from "../boards/board.js";
import { solo } from "../boards/solo.js";
import { play } from "../boards/play.js";
import { finish, go } from "./report.js";
import { sendMissed } from "./flagit.js";
import { introduce } from "../boards/meet.js";
import { families, family, flagImg, versus } from "./family.js";
import { famOf, near, tell } from "./tells.js";

/* On a tile: the whole flag, never cut or stretched, in the room the name leaves it */
const flagBox = (f, more = "") => `<span class="bd-flag"><span class="fl">${flagImg(f)}</span>${more}</span>`;
const preload = (list) => list.forEach((f) => { new Image().src = asset(D.flagPic(f)); });
const voice = () => ({ match: D.flagHeard, name: (f) => f.name, ask: "Say the country. You can also say “show me”.", on: !!G.FS().voice, set: (on) => { G.FS().voice = on; app.save(); } });
const judge = (v, f) => { const r = D.flagTyped(v, f); return /^(ok|no|empty)$/.test(r) ? { r } : r === "close" ? { r, msg: `Close enough: <b>${esc(f.name)}</b>` } : { r: "wait", msg: esc(r) }; };
export const flagPeek = (f) => ({ img: D.flagPic(f), kicker: D.SETS.find((s) => s.list.includes(f))?.name || "Look-alike", title: f.name, say: f.name, flag: true, more: famOf(f) && family(famOf(f), { me: f }) });
const flagCard = (f) => ({ ...flagPeek(f), more: null, kicker: "", text: esc(tell(f)) });

/* params: { id: "eu", "eu+as", "all", "lk1", mode: "tap" | "type" | "one", hard, only: [codes] } */
export function open(params) {
  const FS = G.FS(), id = params.id === "all" ? D.flagKey(D.SETS) : params.id || FS.group || "eu", g = D.flagGroup(id), mode = params.mode || "tap", hard = !!params.hard && mode !== "one";
  const only = params.only && new Set(params.only), pool = only ? g.list.filter((f) => only.has(f.code)) : g.list, look = !!D.LOOKS[g.key], key = `${g.key}:${mode}${hard ? ":hard" : ""}`, missed = new Set();
  const title = (only ? "Practice: " : "") + (look ? g.name : `Flags: ${g.name}`);
  preload(pool);
  /* What was mixed up with what: the two are shown side by side when the answer is told */
  const mixed = new Map(), real = (v, f) => { const x = D.flagWho(v); if (!x || x === f) return null; mixed.set(f, x); const like = near(f, x); return { html: `<b>${esc(x.name)}</b>${like ? ":" : " looks like this:"} ${flagImg(x).replace('class="', 'class="mini ')}${like ? ` ${esc(tell(x))}` : ""}` }; };
  const pair = (f) => { const x = mixed.get(f); return x && near(f, x) ? versus(f, x) : ""; };
  const queue = shuffle(pool), hello = (q) => (only ? null : introduce(q, flagCard, { kind: "flags" }));
  const note = (f, ok, easy) => { if (!ok) missed.add(f); seen("flags", f.code, easy ? { ok, easy } : { ok }); };
  const last = only ? null : { set: "flags", mode, title: look ? g.name : `Flags: ${g.name}`, pics: g.list.slice(0, 3).map(D.flagPic), params: { id }, bests: FS.bests, key: `${g.key}:${mode}` };
  const done = finish({
    hard: mode === "one" ? null : hard, last,
    game: "flags", key, bests: FS.bests, thing: "flags:" + key, real: !only, again: () => go(params),
    missed: () => [...missed].map((f) => ({ id: f.code, text: f.name, sub: tell(f), say: f.name, img: D.flagPic(f) })), practise: (ids) => go({ ...params, mode: "one", hard: false, only: ids }),
    next: only ? { title: `All ${g.list.length} flags`, go: () => go({ ...params, only: undefined }) } : onward(g, mode, hard), notes: () => [strip([...missed]), sendMissed("flags", [...missed].map((f) => f.code))]
  });
  const common = { id: "flags:" + key, title, total: pool.length, hard, last, items: pool, idOf: (f) => f.code, missed, resume: params.resume, finish: done };
  if (mode === "one") return play({ ...common, view: solo({
    kind: "flag", items: queue, meet: hello(queue), real, slow: (f, ok) => (!ok && pair(f) ? 3500 : 0), gap: 4, wait: [700, 2200], ph: "Type the country", start: "Type it and press Enter.", id: (f) => f.code,
    ask: (f) => ({ label: "Which country is this?", art: flagImg(f) }), answer: (f, ok) => ({ art: flagImg(f), main: esc(f.name), sub: ok ? "" : pair(f), flip: false }), judge, seen: (f, ok) => note(f, ok), voice: voice()
  }) });
  // Families in a new order each time, and shuffled inside, but always together
  const fams = g.fams && !only ? shuffle(g.fams).map((x) => shuffle(x)) : null, cells = fams ? fams.flat() : shuffle(pool), type = mode === "type";
  return play({ ...common, view: board({
    kind: "flags", mode: type ? "type" : "find", hard, cells, queue: type ? cells : queue, meet: hello(type ? cells : queue), real, packs: fams && fams.map((x) => x.length), title, id: (f) => f.code,
    tile: { ratio: 1.42, minW: 44, minH: 48, tall: 0.86, roomy: 118, names: cells.map((f) => f.name), under: 50 }, alt: (f, won) => (won ? f.name : "A flag"), peek: flagPeek,
    front: (f) => flagBox(f),
    open: (f, { named, ok }) => flagBox(f, named ? `<span class="nm">${esc(f.name)}</span>` : `<i class="tk">${iconSvg(ok ? "check" : "eye")}</i>`),
    ask: type ? (f) => ({ label: "Which country?", art: flagImg(f) }) : (f) => ({ label: "Where is", main: esc(f.name) }),
    same: (c, f, isOpen) => (c === f ? true : isOpen && !hard ? false : D.flagTwin(c.name, f.name) ? D.TWIN_MSG : false),
    // A mix-up inside a family says what the pressed one has; on Easy the last try also says what to look for
    named: (c, have, f, tries) => `That's <b>${esc(c.name)}</b>${f && near(c, f) ? `: ${esc(tell(c))}${tries === 2 && !hard ? ` <b>Look for this:</b> ${esc(tell(f))}` : ""}` : "."}`,
    learned: (f) => (tell(f) ? `<b>${esc(f.name)}</b>: ${esc(tell(f))}` : ""),
    more: () => { const fams = look ? g.fams.filter((x) => x.some((f) => pool.includes(f))) : []; return fams.length ? el("section.bd-more", el("h2.title", "What tells them apart"), families(fams)) : null; }, was: (f) => `It was <b>${esc(f.name)}</b>.`, judge, ph: "Type the country", voice: voice(),
    start: type ? "Type it and press Enter." : "Press its flag.", seen: (f, ok) => note(f, ok, !type)
  }) });
}
const strip = (list) => (list.length ? `<span class="bd-flagstrip">${list.slice(0, 8).map((f) => flagImg(f)).join("")}</span>` : null);

/* The same game in the next region; after the last one, or for a mix, something harder with the same flags. */
function onward(g, mode, hard) {
  const b = G.FS().bests, i = D.SETS.findIndex((x) => x.key === g.key), n = i >= 0 && D.SETS[i + 1];
  if (n) return { title: `Next: ${n.name}`, go: () => { G.FS().group = n.key; app.save(); go({ set: "flags", id: n.key, mode, hard }); } };
  if (g.key === "lk1") return { title: "Next: set 2", go: () => { G.FS().look = "lk2"; app.save(); go({ set: "flags", id: "lk2", mode, hard }); } };
  const step = [["tap", false, "Now one flag at a time", "one"], ["one", false, "Now type them all", "type"]].find(([m, , , to]) => m === mode && !b[`${g.key}:${to}${to === "type" && hard ? ":hard" : ""}`]);
  return step ? { title: step[2], go: () => go({ set: "flags", id: g.key, mode: step[3], hard }) } : null;
}
