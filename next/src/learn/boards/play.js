/* A board, a map or a run of single questions is one item of a round (learn/player.js): the way out, the garland, the streak, the
   music and the end screen are the round's; what is on the table is ours.

   play({ id, title, total, hard, last, items, idOf, missed, resume, view(table) -> cleanup, finish(sum) -> the end screen's view })
     hard   puts "Hard" next to the count          last   what last.js's remember() wants: the board is one of the last played from its first tile on
     A board with `last` is kept when it is left half way (half.js). Opened again it asks first: go on, or start over. resume: that was already said.
     items, idOf(item)   what is asked, and the name each is kept by          missed   the game's set of missed items, filled again when it goes on
     table = { el, count, signal, streak(), ok(tile, clean, id), no(tile, id), end(), kept, by, save(state) }
       kept   what was kept of this board, or null (q, won, cells, packs: half.js); by: id -> item          save({ q, won, cells, packs })   after everything that changes them
       ok     something is won. clean: on the first try. Anything else counts as done, but not in the score, and its garland piece is small
       no     a wrong try (the same thing is still being asked)          end   everything is won: on to the end screen */
import { app, el as make, sound, t, Button } from "./deps.js";
import { Dialog } from "../../ui/index.js";
import { remember } from "./last.js";
import * as half from "./half.js";
import { levelName } from "./level.js";
import { startRound, registerExercise } from "../player.js";

registerExercise("table", { render: (el, item, api) => item.view(table(el, api, item)) });

function table(el, x, { hard, last, idOf, name, kept, by, hid }) {
  const r = x.round, g = r.garland, N = r.total, at = (n) => Math.floor((n / N) * g.n + 1e-6); let slip = !!kept?.slip, state = null;
  const last_ = last, num = x.h("span.bd-count.num", { "aria-label": `${r.done} of ${N}` }, `${r.done}/${N}`), count = x.h("span.bd-tally", {}, hard ? x.h("span.bd-hard", { text: levelName(true).main }) : null, num), root = el.closest(".pl");
  const show = () => { num.textContent = `${r.done}/${N}`; num.setAttribute("aria-label", `${r.done} of ${N}`); root.style.setProperty("--p", r.done / N); };
  // One garland piece can stand for several tiles: it is a small one if any of them needed help
  const mend = () => { if (!g) return; if (g.one) { if (slip) g.set(r.done, "mended"); slip = false; return; } for (let i = at(r.done); i < at(r.done + 1); i++) { if (slip) g.set(i, "mended"); slip = false; } };
  const played = kept?.secs || 0, t0 = Date.now(), save = () => { if (state && r.done && !r.ended) half.keep(name, { id: hid, ...half.brief(last_), hard: !!hard, total: N, ...state, best: r.best, marks: g ? g.marks.slice() : [], slip, secs: played + Math.round((Date.now() - t0) / 1000) }, r.side); };
  if (name) { // time on the board counts up to the moment it is left, however it is left
    x.on(globalThis, "pagehide", () => { save(); app.flush(); }, { capture: true }); x.on(document, "visibilitychange", () => { if (document.hidden) { save(); app.flush(); } }, { capture: true });
    x.off(save);
  }
  return {
    kept, by, save: name ? (s) => { state = { ...s, q: s.q.map((e) => (e.seen ? [idOf(e.item), e.tries, 1, 1] : e.bad ? [idOf(e.item), e.tries, 1] : [idOf(e.item), e.tries])), won: s.won.map(([i, ok]) => [idOf(i), ok ? 1 : 0]) }; save(); } : () => {},
    el, count, signal: x.ctx.signal, streak: () => r.streak,
    ok(tile, clean, id = "") { x.touched = true; if (last) { remember(last); last = null; } if (!clean) slip = true; mend(); if (clean) x.tick(true, { at: tile, id }); else { r.done++; sound.cue(true, 1); } if (g?.one && r.done === N) g.set(N - 1, clean ? "full" : "mended"); show(); },
    no(tile, id = "") { x.touched = true; x.tick(false, { at: tile, id, count: false }); },
    end() { x.settle({ ok: true, bare: true }); x.next(); }
  };
}

/* "Go on: 23 of 47" or start over. -> "on" | "new" | null (closed: back to where they came from) */
function offer(h, title, hard) {
  const n = h.won.length, on = Button(t(`Go on: ${n} of ${h.total}`, `Seguir: ${n} de ${h.total}`), () => d.close("on"), { wide: true, icon: "play", id: "go-on" });
  const d = Dialog([make("p", title, hard ? `, ${levelName(true).main.toLowerCase()}` : ""), make("div.acts", on, Button(t("Start over", "Empezar de nuevo"), () => d.close("new"), { kind: "quiet", wide: true, id: "start-over" }))], { title: t("You left this one halfway", "Dejaste este a la mitad") });
  on.focus({ preventScroll: true }); return d.done;
}
export async function play({ id, title, total, hard, last, items, idOf, missed, resume, view, finish }) {
  const mine = half.newId(), by = last && items && idOf ? new Map(items.map((i) => [idOf(i), i])) : null, name = by && by.size === total ? half.halfName(last, hard) : null; let kept = name && half.half(name);
  // What is kept has to be this very board: the same tiles, all of them still there
  if (kept && !(kept.total === total && [...kept.q, ...kept.won].every(([i]) => by.has(i)) && (!kept.cells || (kept.cells.length === total && kept.cells.every((i) => by.has(i)))))) { half.drop(name); kept = null; }
  if (kept && !resume && kept.q.length) { // a finished one that was never looked at just opens
    const here = app.current()?.params, a = await offer(kept, title, hard); if (app.current()?.params !== here) return;
    if (!a) return app.back(); if (a === "new") { half.drop(name); kept = null; }
  }
  if (kept) kept.won.forEach(([i, ok]) => ok || missed?.add(by.get(i))), kept.q.forEach(([i, , , seen]) => seen && missed?.add(by.get(i)));
  return startRound({
    id, kind: "board", title, retry: false, items: [{ type: "table", id, count: total, noRetry: true, view, hard, last, idOf, name, kept, by, hid: kept?.id || mine }], onEnd: (sum) => { if (name) half.drop(name, kept?.id || mine); return finish(sum); },
    restore: kept && { total, done: kept.won.length, right: kept.won.filter((x) => x[1]).length, best: kept.best || 0, secs: kept.secs || 0, marks: kept.marks || [], newCount: 0, missed: [] },
    leaveNote: name ? (r) => (r.done ? t(`${r.done} of ${r.total} done. Your place is kept.`, `Llevas ${r.done} de ${r.total}. Guardamos tu lugar.`) : t("Nothing found yet.", "Todavía nada.")) : t("What you've won on this one won't be saved.", "Lo que ganaste en este no se guarda.")
  });
}
