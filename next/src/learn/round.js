/* The "round" screen: first simple version (area 3). */
import app from "../core/app.js";
import { player, exercise, registerExercise } from "./player.js";
import { el, Button, Meter, Stage, StageTop, Chip, Choice, ask } from "../ui/index.js";
import { shuffle } from "../core/progress.js";

registerExercise("choice", { // { prompt, options: [text], answer: text, label? }
  render(stage, item, api) {
    const opts = item.options.map((o, i) => Choice(o, (b) => { const r = api.answer(o); if (!r) return; opts.forEach((x, k) => x.mark(item.options[k] === item.answer ? "right" : x === b ? "wrong" : "off")); }, { n: i + 1, class: "opt" }));
    stage.append(el("p.lead.dim", item.label || ""), el("h2.display", item.prompt), el("div.rows", opts));
  },
  check: (item, value) => ({ ok: value === item.answer, answer: item.answer })
});

export default function (root, params, ctx) {
  const R = player.round; if (!R) { app.go("home", {}, { replace: true }); return; }
  const queue = R.items.map((item) => ({ item, first: true })), total = queue.length, t0 = Date.now(), missed = [];
  let done = 0, right = 0, streak = 0, best = 0, clean = null, over = false;
  const bar = Meter(0, total, R.title), run = Chip("0", { icon: "fire" }), S = Stage({ top: StageTop(() => app.back(), bar, run) }), { body, foot } = S;
  root.append(S);
  ctx.onBack(() => { if (over || !done) return false; ask(app.t("Leave this round?", "¿Salir de esta ronda?"), { yes: "Leave", no: "Stay" }).then((yes) => { if (yes) { over = true; app.back(); } }); return true; });
  const next = () => {
    clean?.(); clean = null; S.say("");
    const q = queue.shift(); if (!q) return end();
    const x = exercise(q.item.type), stage = el("div", { style: "margin:auto 0;display:grid;gap:20px" }); let answered = false; body.replaceChildren(stage);
    const api = { item: q.item, first: q.first, ctx, answer(value) {
      if (answered) return null; answered = true;
      const r = x.check(q.item, value);
      if (q.first) { done++; if (r.ok) right++; else { missed.push(q.item); queue.push({ item: q.item, first: false }); } }
      streak = r.ok ? streak + 1 : 0; best = Math.max(best, streak); bar.set(done); run.lastChild.textContent = String(streak);
      R.onAnswer?.(q.item, r.ok, q.first); app.emit("answer", { ok: r.ok, streak, kind: R.kind, id: q.item.id });
      const go = Button(app.t("Continue", "Seguir"), next, { wide: true }); S.say(r.ok ? "good" : "bad", el("p.title", r.ok ? "Right!" : "It was: " + (r.answer || "")), r.note || "", go); go.focus({ preventScroll: true });
      return r;
    } };
    clean = x.render(stage, q.item, api) || null;
  };
  const end = () => {
    over = true; const pct = total ? Math.round((right / total) * 100) : 100, secs = Math.round((Date.now() - t0) / 1000);
    const o = R.onEnd?.({ right, total, pct, missed, best, secs }) || {};
    app.emit("round:end", { kind: R.kind, id: R.id, pct, isNew: !!o.isNew });
    body.replaceChildren(el("div", { style: "margin:auto;text-align:center;display:grid;gap:12px" }, el("p.lead", o.title || R.title), el("h1.display.huge", pct + "%"), el("p", `${right} of ${total} right the first time`), o.reward && o.reward.amount ? el("h3", `+${o.reward.amount} carrots`) : null, (o.lines || []).map((x) => el("p", x))));
    foot.className = "stage-foot"; foot.replaceChildren(el("div.rows", o.next ? Button(o.next.title, o.next.go, { wide: true }) : null, o.again ? Button(app.t("Play again", "Otra vez"), o.again, { wide: true, kind: "soft" }) : null, Button(app.t("Home", "Inicio"), () => app.go("home", {}, { replace: true }), { wide: true, kind: "soft" })));
  };
  next();
  return () => clean?.();
}
export { shuffle };
