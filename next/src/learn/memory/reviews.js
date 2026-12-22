/* The "reviews" screen: what stays with you, today's warm-up, and every set with its medal. The warm-up itself is the "warmup" screen. */
import app from "../../core/app.js";
import { el, Page, Button, Pick, List, Icon, Chip } from "../../ui/index.js";
import * as M from "./index.js";
import "./memory.css";

const { helpings: H, trouble: T } = M;

export default async function (root, params, ctx) {
  await app.content.load(app.side);
  const o = M.overview(), p = M.today(), t = app.t; if (!o) return;
  const one = o.learnedItems === 1, thing = app.side === "geo" ? (one ? "thing you know" : "things you know") : t(one ? "word stays with you" : "words stay with you", one ? "palabra se queda contigo" : "palabras se quedan contigo");
  const left = el("div.mm-col", o.learnedItems ? [el("p.mm-big", el("b.display.huge.num", String(o.learnedItems)), el("span.lead", thing)), wall(o.known), shelf(o.known)]
    : el("div.mm-none", wall([0, 0, 0, 0, 0]), el("p.lead", t(app.side === "geo" ? "Everything you learn becomes a tile here." : "Every word you learn becomes a tile here.", "Cada palabra que aprendes se vuelve un azulejo aquí.")), el("p.dim", t("Get 90% on a set and it joins your warm-ups.", "Saca 90% en un set y entra a tus calentamientos."))),
    warmUp(p), p.streak > 1 || o.bestStreak > 1 ? el("p.mm-rest", Icon("fire"), el("b", p.streak > 1 ? t(`Kept up ${p.streak} days in a row`, `${p.streak} días seguidos al día`) : t(`Your best: ${o.bestStreak} days kept up`, `Tu récord: ${o.bestStreak} días al día`)), p.streak > 1 && o.bestStreak > p.streak && el("span", `Best: ${o.bestStreak}`)) : null,
    p.hold ? el("p.dim", t("There is plenty to keep warm. New sets can wait a few days.", "Hay bastante que repasar. Los sets nuevos pueden esperar unos días.")) : null,
    o.learnedItems ? minutesPick(() => ctx.redraw()) : null);
  const n = T.BOARDS[app.side].reduce((a, k) => a + T.ids(app.S, k).length, 0), won = Object.keys(M.sideRec().ach || {}).length;
  const right = el("div.mm-col", List([
    p.suggest && (p.light || !p.n) ? { icon: "cards", hue: 3, title: t("Learn something new", "Aprende algo nuevo"), sub: p.suggest.name, onTap: () => app.go(...p.suggest.go) } : null,
    { icon: "growth", hue: 4, title: t("Your progress", "Tu progreso"), sub: "Days, best scores, how it grew", onTap: () => app.go("progress") },
    { icon: "trouble", hue: 2, title: t("Trouble board", "Tablero de problemas"), sub: n ? `${n} to practice` : "The ones that keep slipping", onTap: () => app.go("trouble", {}) },
    { icon: "medal", hue: 1, title: t("Trophies", "Trofeos"), sub: `${won} of ${M.defs().length}`, onTap: () => app.go("trophies", {}) }
  ].filter((x) => x && (x.icon !== "medal" || app.hasScreen("trophies")))), el("h2.title", t("Your sets", "Tus sets")), el("div", o.fams.map(family)));
  root.append(Page({ title: t("What you know", "Lo que sabes"), back: () => app.back(), wide: true, class: "mm-page" }, el("div.mm-cols", left, right)));
}

/** The minutes a day for warm-ups, here and in Me. */
export const minutesPick = (then) => el("div.mm-budget", el("p.lead", app.t("Warm-up time a day", "Calentamiento al día")), Pick([3, 5, 10, 15].map((n) => ({ id: n, title: `${n} min` })), M.sideRec().budget, (n) => { M.setBudget(n); then?.(); }, { label: "Minutes a day" }));

/* Known things as tiles, the ones that keep longest first, and an empty row to grow into. */
function wall(known) {
  const n = known[1] + known[2] + known[3] + known[4], per = n > 900 ? 48 : n > 400 ? 36 : n > 120 ? 26 : 16, rows = Math.max(3, Math.ceil(n / per) + (n % per ? 0 : 1)), s = 10, g = 1.6, d = ["", "", "", "", "", ""];
  let i = 0;
  const cell = (l) => {
    const x = (i % per) * s + g / 2, y = Math.floor(i / per) * s + g / 2, w = s - g; i++;
    d[l] += `M${x.toFixed(1)} ${y.toFixed(1)}h${w}v${w}h-${w}z`;
    if (l === 4) d[5] += `M${(x + w / 2).toFixed(1)} ${(y + 1.6).toFixed(1)}l2.6 2.6-2.6 2.6-2.6-2.6z`;
  };
  [4, 3, 2, 1].forEach((l) => { for (let k = 0; k < known[l]; k++) cell(l); });
  while (i < rows * per) cell(0);
  return el("div.mm-wall", { role: "img", "aria-label": `${n} known, ${known[4]} for good`, html: `<svg viewBox="0 0 ${per * s} ${rows * s}">${d.map((x, l) => `<path data-l="${l}" d="${x}"/>`).join("")}</svg>` });
}
const shelf = (k) => el("div.mm-shelf", [[4, app.t("for good", "para siempre")], [3, app.t("a month", "un mes")], [2, app.t("a week", "una semana")], [1, app.t("a few days", "unos días")]].map(([l, x]) => el("div", el("span.mm-tile", { "data-l": String(l) }), el("b.num", String(k[l])), el("small", x))));

function warmUp(p) {
  const n = p.helpings[0], t = app.t;
  if (!n) {
    if (!p.next) return null;
    const [en, es] = H.span(Math.max(1, M.rules.diff(app.today(), p.next.next)));
    return el("p.mm-rest", Icon("check"), el("span", el("b", t("All caught up", "Vas al día")), el("span", t(`Next warm-up in ${en}`, `Siguiente calentamiento en ${es}`))));
  }
  const more = p.n - n;
  return el("div.mm-warm", Button(t("Warm up", "Calentar"), () => app.go("warmup"), { icon: "play", wide: true }),
    el("p.small.dim", t(`${n} answers, ${p.mins ? `about ${p.mins} min` : "under a minute"}${more ? `. ${more} more if you feel like it` : ""}`, `${n} respuestas, ${p.mins ? `unos ${p.mins} min` : "menos de un minuto"}`)));
}
function family(f) {
  const got = f.sets.filter((s) => s.learned), begun = f.sets.some((s) => s.tried || s.learned);
  const chips = () => el("div.mm-sets", f.sets.map((s) => el("button.press.mm-set", { type: "button", "aria-label": `${s.deck.name}, ${M.LEVEL[s.medal]}${s.due ? ", due today" : ""}`, onclick: () => app.go(...s.deck.go) },
    el("span", { html: M.medalSvg(s.medal, 34) }), el("b", s.deck.short), el("small", s.due ? "today" : s.learned ? H.span(Math.max(1, s.inDays || 1))[0] : s.tried ? "started" : "new"))));
  const d = el("details.mm-fam", { open: begun }, el("summary", el("span.t", f.name), Chip(`${got.length} of ${f.sets.length}`, { tone: got.length === f.sets.length ? "good" : "" })));
  const fill = () => { if (d.open && d.children.length === 1) d.append(chips()); };
  d.addEventListener("toggle", fill); fill();
  return d;
}
