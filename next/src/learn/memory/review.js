/* The warm-up: one helping of what is due (about a dozen, two minutes), and an ending that shows what is hers now.
     startReview()   -> the round, or null when nothing is due */
import app from "../../core/app.js";
import { startRound } from "../player.js";
import { h } from "../player/dom.js";
import * as M from "./index.js";
import { recallItem } from "./recall.js";

const { helpings: H, trouble: T, rules: C } = M;
const total = (a, l) => a.slice(l).reduce((x, y) => x + y, 0);

export function startReview() {
  const day = app.today(), qs = M.helping(); if (!qs.length) return null;
  const decks = M.catalog().decks, before = H.tiers(M.mem(), decks), sets = [], t0 = Date.now(), slips = [];
  const items = qs.map((q) => recallItem(q.id, { choice: H.asChoice(M.mem(), q, day), land(ok, ms, easy) { const r = M.reviewed(q, { ok, ms, easy }); if (r.set) sets.push(r.set); if (!ok) slips.push(q.id); return r; } }));
  return startRound({
    id: "review", kind: "check", title: app.t("Warm up", "Calentamiento"), items,
    onEnd(sum) {
      const got = M.reviewDone(Math.round((Date.now() - t0) / 1000), sum.total), now = H.tiers(M.mem(), decks), all = total(now, 1), p = M.today(), more = p.helpings[0], step = nextUp();
      // The highest shelf that grew comes first: "for good", then a month, then a week.
      const NAME = [null, app.t("Learned", "Aprendido"), app.t("Keeps a week or more", "Dura una semana o más"), app.t("Keeps a month or more", "Dura un mes o más"), app.t("Yours for good", "Tuyo para siempre")];
      const grew = [4, 3, 2].filter((l) => total(now, l) > total(before, l)).slice(0, 2).map((l) => ({ name: NAME[l].main, sub: `${total(now, l)} of ${all}, up ${total(now, l) - total(before, l)}`, from: total(before, l), to: total(now, l), of: all }));
      const fresh = slips.filter((id) => !T.isTrouble(app.S, id));
      const missed = slips.map((id) => { const it = M.catalog().items[id]; return { text: it.answer, sub: it.prompt || (it.kind === "flag" ? "flag" : ""), say: it.kind === "word" ? it.answer : null }; });
      return {
        title: sum.pct === 100 ? app.t("Still all there!", "¡Todo sigue ahí!") : app.t("Warmed up!", "¡Ya calentaste!"),
        line: slips.length ? app.t(`${sum.right} stayed with you. ${slips.length === 1 ? "The other one comes" : `The other ${slips.length} come`} back soon.`, `${sum.right} siguen contigo. ${slips.length === 1 ? "La otra vuelve" : "Las otras vuelven"} pronto.`) : grew.length ? null : app.t("Each one keeps longer now.", "Cada una dura más ahora."),
        grew, missed, missedRun: fresh.length ? { id: "trouble", icon: "trouble", title: app.t(fresh.length > 1 ? "Put them on the Trouble board" : slips.length > 1 ? `Put ${M.catalog().items[fresh[0]].answer} on the Trouble board` : "Put it on the Trouble board", "Al tablero de problemas"), go: () => { fresh.forEach((id) => { const [k, n] = T.boardOf(id); T.add(app.S, k, [n]); }); app.save(); document.querySelector('[data-id="trouble"]')?.replaceWith(h("p.pl-note", { role: "status", text: "On your Trouble board." })); } } : null,
        notes: sets.map((s) => setNote(s)).concat(got.length ? [h("span", {}, h("b", { text: got.length === 1 ? got[0].name.main || got[0].name : got.length + " new trophies" }), `: +${got.reduce((a, x) => a + x.pay, 0)} carrots`)] : []),
        next: step ? { icon: step.icon, title: app.t(`Next: ${step.title}`, step.titleEs ? `Sigue: ${step.titleEs}` : ""), go: () => app.go(step.go[0], step.go[1], { replace: true }) } : more ? moreBtn(more, p) : null,
        again: step && more ? moreBtn(more, p) : null
      };
    }
  });
  function moreBtn(n, p) { const mins = H.minutes(n * (p.secs / p.helpings[0])); return { id: "more", title: app.t(`${n} more, ${mins ? `about ${mins} min` : "under a minute"}`, `${n} más, ${mins ? `unos ${mins} min` : "menos de un minuto"}`), go: () => startReview() }; }
}
/** What comes after the warm-up: the first step that isn't another warm-up. */
export function nextUp() { M.mute(true); try { return app.nextStep(); } finally { M.mute(false); } }
function setNote(s) {
  const lvl = (M.mem().decks[s.deck.key] || {}).medal || 0, d = C.diff(app.today(), s.next), [en, es] = H.span(d);
  const say = app.t(`${s.medalUp ? `Up to ${M.LEVEL[s.medalUp]}. ` : s.wobble ? "One slipped, so it comes back sooner. " : ""}${d <= 1 ? "Back tomorrow" : `Back in ${en}`}`, app.side === "en" ? `${s.medalUp ? `Sube a ${M.LEVEL_ES[s.medalUp]}. ` : s.wobble ? "Una se te fue, así que vuelve antes. " : ""}${d <= 1 ? "Vuelve mañana" : `Vuelve en ${es}`}` : "");
  return h("span.mm-note", {}, h("span", { html: M.medalSvg(lvl, 34) }), h("span", {}, h("b", { text: s.deck.name }), h("br"), say.main ?? say, say.help ? h("span.help", { lang: "es", text: say.help }) : null));
}
