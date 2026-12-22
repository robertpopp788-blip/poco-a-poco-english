/* A board, a map or a run of single questions is one item of a round (learn/player.js): the way out, the garland, the streak, the
   music and the end screen are the round's; what is on the table is ours.

   play({ id, title, total, hard, last, view(table) -> cleanup, finish(sum) -> the end screen's view })
     hard   puts "Hard" next to the count          last   what last.js's remember() wants: the board is one of the last played from its first tile on
     table = { el, count, signal, streak(), ok(tile, clean, id), no(tile, id), end() }
       ok     something is won. clean: on the first try. Anything else counts as done, but not in the score, and its garland piece is small
       no     a wrong try (the same thing is still being asked)          end   everything is won: on to the end screen */
import { sound, t } from "./deps.js";
import { remember } from "./last.js";
import { levelName } from "./level.js";
import { startRound, registerExercise } from "../player.js";

registerExercise("table", { render: (el, item, api) => item.view(table(el, api, item)) });

function table(el, x, { hard, last }) {
  const r = x.round, g = r.garland, N = r.total, at = (n) => Math.floor((n / N) * g.n + 1e-6); let slip = false;
  const num = x.h("span.bd-count.num", { "aria-label": `0 of ${N}` }, `0/${N}`), count = x.h("span.bd-tally", {}, hard ? x.h("span.bd-hard", { text: levelName(true).main }) : null, num), root = el.closest(".pl");
  const show = () => { num.textContent = `${r.done}/${N}`; num.setAttribute("aria-label", `${r.done} of ${N}`); root.style.setProperty("--p", r.done / N); };
  // One garland piece can stand for several tiles: it is a small one if any of them needed help
  const mend = () => { if (!g) return; if (g.one) { if (slip) g.set(r.done, "mended"); slip = false; return; } for (let i = at(r.done); i < at(r.done + 1); i++) { if (slip) g.set(i, "mended"); slip = false; } };
  return {
    el, count, signal: x.ctx.signal, streak: () => r.streak,
    ok(tile, clean, id = "") { x.touched = true; if (last) { remember(last); last = null; } if (!clean) slip = true; mend(); if (clean) x.tick(true, { at: tile, id }); else { r.done++; sound.cue(true, 1); } if (g?.one && r.done === N) g.set(N - 1, clean ? "full" : "mended"); show(); },
    no(tile, id = "") { x.touched = true; x.tick(false, { at: tile, id, count: false }); },
    end() { x.settle({ ok: true, bare: true }); x.next(); }
  };
}

export const play = ({ id, title, total, hard, last, view, finish }) => startRound({
  id, kind: "board", title, retry: false, items: [{ type: "table", id, count: total, noRetry: true, view, hard, last }], onEnd: finish,
  leaveNote: t("What you've won on this one won't be saved.", "Lo que ganaste en este no se guarda.")
});
