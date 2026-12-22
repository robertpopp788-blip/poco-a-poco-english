/* The "geo" screen: a game of Geography laid out to look at, and every way to play it beside it. What you know is coloured in.
     { game: "pres" }   { game: "caps", region: "us" | "eu" | "af", groups: [1, 2] }   { game: "flags", group: "eu+as" }   { game: "looks", set: "lk1" }   { game: "best" } every best score
   Ranges, groups and regions switch on and off here, so any mix can be played. What was picked is remembered where v90 keeps it. */
import * as D from "./data.js";
import * as G from "./state.js";
import { app, el, esc, asset, Button, Chip, Icon, Page, Pick, Reward } from "../boards/deps.js";
import { peek } from "../boards/peek.js";
import { MapView } from "./mapview.js";
import { flagit } from "./flagit.js";
import { bestLabel, isHard, levelName, levelPick, oneLevel } from "../boards/level.js";
import { way as wayOf } from "../boards/ways.js";
import { presPeek } from "./presidents.js";
import { flagPeek } from "./flags.js";
import { families, flagImg } from "./family.js";
import "../boards/boards.css";
import "./map.css";
import "./atlas.css";

const FACES = { us: "US states", eu: "Europe", af: "Africa" };
const learnt = (memId) => ((app.S.mem || {}).items || {})[memId]?.n > 0;
const box = () => { const n = (app.S.next = app.S.next || {}); return (n.learn = n.learn || {}); };

export default async function (root, params, ctx) {
  await app.content.load("geo"); if (ctx.signal.aborted) return;
  G.bind(app);
  if (params.game === "best") return (await import("./best.js")).best(root, params);
  const game = { pres: pres, caps, flags, looks }[params.game] || pres, things = G.things();
  let view = null, hard = isHard(params.game === "looks" ? "flags" : params.game || "pres");
  const memory = await import("../memory/index.js").catch(() => null); if (ctx.signal.aborted) return;
  /* What the memory says about the sets on show: the medal, and when it is asked again. */
  const medals = (game, key) => {
    let ds = []; try { ds = memory.setsFor(game, key).map((d) => memory.sets(game).find((s) => s.deck === d)).filter((s) => s?.learned); } catch (e) { return null; }
    return ds.length ? el("div.at-medals", ds.slice(0, 5).map((s) => el("span", { title: s.deck.name }, el("i", { html: memory.medalSvg(s.medal, 34) }), el("span", el("b", memory.LEVEL[s.medal]), el("small", `${ds.length > 1 ? s.deck.short + ", " : ""}${s.due ? "check due" : s.inDays <= 1 ? "check tomorrow" : `check in ${s.inDays} days`}`))))) : null;
  };

  /* One way to play: its first finish pays, then its best score shows. */
  const way = (set, mode, { bests, key, thing, main, go }) => {
    const { title, icon } = wayOf(set, mode);
    const b = bests[key], flat = oneLevel(go.set, go.mode), best = b && { ...b, label: bestLabel(b.pct, flat ? null : hard).main }, pay = things.has(thing) && !best && app.payTag(thing, false);
    return Button(title, () => app.go("board", go), { wide: true, kind: main ? "main" : "soft", icon, id: main ? "play" : undefined, "data-way": key, end: pay ? el("span.at-pay", pay.isNew && el("small", "up to"), Reward(pay.n)) : best ? el("span.at-best", { "aria-label": best.label, title: best.label }, !flat && el("small", levelName(hard).main), best.pct === 100 && Icon("star"), `${best.pct}%`) : null });
  };
  const level = (game) => levelPick(game, (v) => { hard = v; draw(); });
  const sfx = () => (hard ? ":hard" : "");
  const trouble = (key) => { const n = G.trIds(key).length; return Button(n ? `Trouble board: ${n}` : "Trouble board", () => app.go("trouble", { cat: key }), { kind: "quiet", icon: "trouble", small: true }); };
  const scores = (at) => Button("All best scores", () => app.go("geo", { game: "best", at }), { kind: "quiet", icon: "star", small: true, id: "scores" });
  const foot = (...x) => el("div.at-foot", ...x);

  const see = el("div.at-see"), side = el("div.at-do"), page = Page({ title: " ", back: () => app.back(), wide: true, class: "atlas" }, el("div.at-cols", see, side)), head = page.querySelector("h1");
  root.append(page);
  const has = (n, all, what) => el("p.at-has", el("b.num", String(n)), ` of ${all} ${what}`);
  /* Draws the game again; the picture only when what is shown changed. */
  let shown = "";
  function draw() { const g = game(); head.textContent = g.title; page.dataset.game = g.kind; side.replaceChildren(...g.side.filter(Boolean)); if (shown !== g.shows) { shown = g.shows; g.see(see); } }

  /* ---------- the presidents ---------- */
  function pres() {
    const all = `1-${D.PRES.length}`, ids = D.RANGES.map(([a, b]) => `${a}-${b}`).concat(all), at = ids.includes(box().pres) ? box().pres : ids.find((r) => !G.PS().best[r]) || all, [a, b] = at.split("-").map(Number);
    const list = D.PRES.filter((p) => p.n >= a && p.n <= b), full = at === all, bests = G.PS().best, k = (m) => (full ? m : m + ":" + at) + sfx(), go = (mode) => ({ set: "presidents", id: at, mode, hard }), due = G.presDue().length;
    return { kind: "pres", title: "Presidents", shows: at, side: [
      el("div.at-chips", ids.map((r) => Chip(r === all ? "All" : r.replace("-", "–"), { on: r === at, onTap: () => { box().pres = r; app.save(); draw(); } }))),
      has(list.filter((p) => learnt(p.id)).length, list.length, "you know"), medals("pres", at),
      level("presidents"),
      el("div.at-ways", way("presidents", "find", { bests, key: at + sfx(), thing: "pres:" + at + sfx(), main: true, go: go("find") }),
        way("presidents", "order", { bests, key: k("type"), thing: "pres:" + k("type"), go: go("order") }), way("presidents", "random", { bests, key: k("rand"), thing: "pres:" + k("rand"), go: go("random") }),
        Button("Learn them bit by bit", () => app.go("board", { set: "presidents", mode: "practice" }), { wide: true, kind: "soft", icon: "cards", "data-way": "practice", end: due ? el("span.at-best", `${due} due`) : null })), foot(trouble("pres"), scores("presidents"))
    ], see: (to) => to.replaceChildren(el("div.at-faces", list.map((p) => { const know = learnt(p.id); return el("button.at-face", { type: "button", class: know ? "know" : "", onclick: () => peek({ ...presPeek(p), tool: flagit("pres", p.id, p.name) }) }, el("img", { src: asset(D.presPic(p)), alt: "", loading: "lazy" }), el("b.num", String(p.n)), el("span", D.shortName(p), know && el("i", { role: "img", "aria-label": "you know this one" }, Icon("check")))); }))) };
  }

  /* ---------- capitals ---------- */
  function caps() {
    const R = D.REGIONS[params.region] || D.REGIONS.us, cs = G.CS(R), sel = G.capSel(R), key = G.trKey(R), won = G.won(R), n = sel.list.filter((c) => won[c.st]).length;
    const go = (mode) => ({ set: "caps", id: R.k, groups: sel.gs, mode, hard }), mk = G.mapKey(sel) + sfx(), tk = sel.key + sfx();
    return { kind: "caps", title: "Capitals", shows: R.k + (box().capList ? "l" : "m") + sel.key, side: [
      Pick(Object.keys(FACES).map((k) => ({ id: k, title: FACES[k] })), R.k, (k) => app.go("geo", { game: "caps", region: k }, { replace: true }), { label: "Which capitals" }),
      el("div.at-chips", el("small", "Groups, A to Z. Tap to mix."), D.capAll(R).map((g) => Chip(D.span(D.capGroup(R, g)), { on: sel.gs.includes(g), "data-group": g, onTap: () => { if (!sel.all && sel.gs.length === 1 && sel.gs[0] === g) G.setGroups(R, null); else if (sel.all) G.setGroups(R, [g]); else G.toggleGroup(R, g); draw(); } }))),
      has(n, sel.list.length, "on your map"), medals("caps" + R.k, sel.key), level("caps"),
      el("div.at-ways", way("caps", "map", { bests: cs.bests, key: mk, thing: `caps${R.k}:${mk}`, main: true, go: go("map") }), way("caps", "type", { bests: cs.bests, key: tk, thing: `caps${R.k}:${tk}`, go: go("type") })), foot(trouble(key), scores(R.k))
    ], see: (to) => (box().capList ? capList(to, R, sel, key) : capMap(to, R, sel, key)) };
  }
  const swap = (label, icon, v) => Button(label, () => { box().capList = v; app.save(); draw(); }, { kind: "soft", small: true, icon, class: "at-swap" });
  async function capMap(to, R, sel, key) {
    const line = el("p.at-line", { role: "status" }, "Press a place to see its capital."), host = el("div.mp.at-map", { role: "group", "aria-label": `Map of ${R.where}` }), foot = el("div.at-under", line, swap("List", "order", true));
    to.replaceChildren(host, foot);
    try { await app.content.map(R.k); } catch (e) { line.textContent = "The map needs a connection the first time."; return; }
    if (!host.isConnected) return;
    view?.destroy();
    const by = Object.fromEntries(R.list.map((c) => [c.st, c]));
    view = new MapView(host, { map: R.map(), active: sel.all ? null : sel.list.map((c) => c.st), state: G.won(R), label: (id) => by[id]?.cap || id, onPick: (id) => {
      const c = by[id]; if (!c) return;
      line.innerHTML = `<span><b>${esc(c.cap)}</b>${c.cap === c.st ? "" : `, ${esc(c.name)}`}</span>`; line.append(flagit(key, c.st, c.name));
    } });
    host.view = view;
  }
  function capList(to, R, sel, key) { // see them all, and pick the ones that give trouble
    view?.destroy(); view = null; const won = G.won(R);
    to.replaceChildren(el("div.at-under.top", el("p.at-line", "Mark the ones that keep slipping."), swap("Map", "map", false)), el("div.at-list", sel.list.map((c) => el("div.at-cap", { class: won[c.st] ? "know" : "" }, el("span", el("b", c.cap), el("small", c.name)), flagit(key, c.st, c.name)))));
  }

  /* ---------- flags ---------- */
  const ways = (g) => { const b = G.FS().bests, h = sfx(), w = (m, main, hh = h) => way("flags", m, { bests: b, key: `${g.key}:${m}${hh}`, thing: `flags:${g.key}:${m}${hh}`, main, go: { set: "flags", id: g.key, mode: m, hard: !!hh } });
    return el("div.at-ways", w("tap", true), w("one", false, ""), w("type")); };
  const flagTile = (f) => el("button.at-flag", { type: "button", class: learnt("f:" + f.code) ? "know" : "", onclick: () => peek({ ...flagPeek(f), tool: flagit("flags", f.code, f.name) }) }, el("span", { html: flagImg(f).replace("<img", '<img loading="lazy"') }), el("b", f.name));
  function flags() {
    const parts = D.flagParts(G.FS().group), g = D.flagGroup(D.flagKey(parts)), on = parts.map((p) => p.key), all = parts.length === D.SETS.length;
    return { kind: "flags", title: "Flags", shows: g.key, side: [
      el("div.at-chips", el("small", "Regions. Tap to mix."), D.SETS.map((s) => Chip(s.name, { on: on.includes(s.key), "data-set": s.key, onTap: () => { if (all) { G.FS().group = s.key; app.save(); } else G.toggleRegion(s.key); draw(); } })), Chip("The whole world", { on: all, "data-set": "all", onTap: () => { G.FS().group = all ? D.SETS[0].key : D.flagKey(D.SETS); app.save(); draw(); } })),
      !all && parts.some((p) => /\d$/.test(p.key)) && el("p.at-note", "Asia and Africa have too many flags for one board, so each one is two boards. ", parts.filter((p) => /\d$/.test(p.key)).map((p) => el("span", D.inside(p)))),
      has(g.list.filter((f) => learnt("f:" + f.code)).length, g.list.length, "you know"), medals("flags", g.key), level("flags"), ways(g), foot(trouble("flags"), scores("flags"))
    ], see: (to) => to.replaceChildren(...parts.map((p) => el("section", parts.length > 1 && el("h2.title", p.name), el("div.at-flags", p.list.map(flagTile))))) };
  }
  /* The look-alikes, each family side by side */
  function looks() {
    const g = G.lookNow();
    return { kind: "looks", title: "Look-alikes", shows: g.key, side: [
      Pick([{ id: "lk1", title: "Set 1" }, { id: "lk2", title: "Set 2" }, { id: "lk", title: "Both" }], g.key, (k) => { G.FS().look = k; app.save(); draw(); }, { label: "Which set" }),
      has(g.list.filter((f) => learnt("f:" + f.code)).length, g.list.length, "you can tell apart"), medals("looks", g.key), level("flags"), ways(g), foot(scores("looks"))
    ], see: (to) => to.replaceChildren(el("h2.title", "What tells them apart"), families(g.fams, { know: (f) => learnt("f:" + f.code), onTap: (f) => peek({ ...flagPeek(f), tool: flagit("flags", f.code, f.name) }) })) };
  }

  // Coming from a link that names what to show
  if (params.game === "caps" && params.groups) G.setGroups(D.REGIONS[params.region] || D.REGIONS.us, params.groups);
  if (params.game === "flags" && params.group) { G.FS().group = params.group === "all" ? D.flagKey(D.SETS) : params.group; app.save(); }
  if (params.game === "looks" && D.LOOKS[params.set]) { G.FS().look = params.set; app.save(); }
  draw();
  return () => view?.destroy();
}
