/* The frame around a round: the way out, the garland, the count, the streak and the cues. Used by the board, the one-at-a-time
   round and the map. It knows nothing about what is being asked. */
import { app, el, Stage, Dialog, music, buzz, calm, Icon } from "./deps.js";
import { garland } from "../player/garland.js";
import { runner } from "./score.js";
import { anim, burst, pop, shake } from "./fx.js";

/* shell(host, ctx, { total, chip, noun, cls }) -> { stage, body, foot, run, dirty, ok(tile, clean), no(tile), progress(n), leave(), over() } */
export function shell(host, ctx, { total, chip, cls = "" }) {
  const g = garland(app.side, total), count = el("span.bd-count.num", { ariaLive: "off" }), strip = el("div.bd-strip", g.el), run = runner();
  const s = Stage({ onClose: () => leave(), meter: strip, chip: count, class: "bd " + cls });
  const streak = el("span.bd-streak", { ariaLive: "polite", hidden: true });
  const me = { stage: s, body: s.body, foot: s.foot, run, dirty: false, done: false, streak };
  let leaving = false;
  const leave = async () => {
    if (me.done || !me.dirty) { leaving = true; app.back(); return; }
    if (document.querySelector("dialog.ask[open]")) return;
    if (await Dialog({ title: "Leave this one?", text: "Your progress on it won't be saved.", yes: "Leave", no: "Keep playing", danger: true })) { leaving = true; app.back(); }
  };
  ctx.onBack(() => { if (leaving || me.done || !me.dirty) return false; leave(); return true; });
  if (chip) s.setAttribute("aria-label", chip);
  host.append(s);
  music.start(app.side);
  const showRun = () => { const n = run.n; streak.hidden = n < 2; if (n >= 2) { streak.replaceChildren(Icon("fire"), el("b", String(n)), el("span", "in a row")); streak.classList.toggle("hot", n >= 5); pop(streak, n % 5 ? 1.12 : 1.3); } };
  let filled = 0;
  Object.assign(me, {
    leave,
    // n answered of total. The garland's pieces each stand for a share of the board.
    progress(n) { count.textContent = `${n}/${total}`; count.setAttribute("aria-label", `${n} of ${total}`); const k = Math.floor((n / total) * g.n + 1e-6); for (; filled < k; filled++) g.set(filled, me.slips > 0 ? "mended" : "full"), (me.slips = Math.max(0, (me.slips || 0) - 1)); },
    ok(tile, clean) {
      me.dirty = true; const n = clean ? run.hit() : 0; showRun(); buzz(14); music.cue(true, Math.max(1, n));
      if (!clean) me.slips = (me.slips || 0) + 1;
      if (n && n % 10 === 0) { burst(tile, { n: 26, far: 170 }); burst(streak, { n: 12, far: 80 }); }
    },
    no(tile) { me.dirty = true; run.miss(); showRun(); shake(tile); buzz([30, 50, 30]); music.cue(false, 0); },
    // Everything answered: nothing more to lose by leaving
    over(pct) { me.done = true; g.marks.forEach((m, i) => { if (!m) g.set(i, "full"); }); music.finish(pct); },
    close() { music.stop(); }
  });
  me.progress(0);
  return me;
}
export { anim, calm };
