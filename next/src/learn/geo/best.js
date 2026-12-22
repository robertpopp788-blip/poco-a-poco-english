/* Best scores: every game of Geography, every way to play it, easy and hard side by side. Press a score to beat it.
   go("geo", { game: "best", at: "flags" })   at: the game to start at */
import { app, el, Chip, Icon, Page } from "../boards/deps.js";
import { levelName } from "../boards/level.js";
import { mmss } from "../boards/score.js";
import { scoreBoard } from "./scores.js";
import "./best.css";

export function best(root, params) {
  const games = scoreBoard(), sum = (k) => games.reduce((n, g) => n + g[k], 0);
  const day = (at) => (at ? new Date(at + "T12:00").toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" }) : "");
  const cell = (g, s, w, hard) => {
    const b = hard ? w.hard : w.easy, level = w.levels ? levelName(hard).main : "Best", said = `${s.title}, ${w.title}${w.levels ? ", " + level.toLowerCase() : ""}: `;
    return el("button.bs-cell", { type: "button", class: !b ? "none" : b.pct === 100 ? "full" : b.pct >= 85 ? "high" : "", "aria-label": said + (b ? `${b.pct}%, ${mmss(b.secs)}. Play it again` : "not played yet. Play it"), title: b ? `${mmss(b.secs)}, ${day(b.at)}` : "Not played yet", "data-key": `${g.id}|${s.id}|${w.mode}|${hard ? "hard" : "easy"}`, onclick: () => app.go(...w.go(hard)) },
      el("small", level), b ? el("b.num", b.pct === 100 && Icon("star"), `${b.pct}%`) : el("b.num", "–"));
  };
  const game = (g) => el("section.bs-game", { id: "best-" + g.id, "data-hue": g.hue, style: { "--ways": g.sets[0].ways.length } },
    el("header.bs-head", el("span.badge", { "data-hue": g.hue }, Icon(g.icon)), el("h2.title", g.title), el("span.dim", `${g.done} of ${g.all} played${g.full ? `, ${g.full} at 100%` : ""}`)),
    el("div.bs-cols", { "aria-hidden": "true" }, el("span"), g.sets[0].ways.map((w) => el("span", w.title))),
    g.sets.map((s) => el("div.bs-set", el("div.bs-name", el("b", s.title), el("small", s.mix ? `Your mix, ${s.sub}` : s.sub)), s.ways.map((w) => el("div.bs-way", el("span", w.title), el("div.bs-two", cell(g, s, w, false), w.levels && cell(g, s, w, true)))))));
  const page = Page({ title: "Best scores", sub: `${sum("done")} of ${sum("all")} played, ${sum("full")} at 100%. Press one to beat it.`, back: () => app.back(), wide: true, class: "atlas bests" },
    el("div.at-chips", games.map((g) => Chip(g.title, { icon: g.icon, onTap: () => page.querySelector("#best-" + g.id).scrollIntoView({ block: "start", behavior: app.calm() ? "auto" : "smooth" }) }))), games.map(game));
  root.append(page);
  if (params.at) page.querySelector("#best-" + params.at)?.scrollIntoView({ block: "start" });
}
