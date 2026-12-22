/* Goals: what pays extra carrots today and this week. Done ones are taken with one tap; Go leads to where it happens. go("missions") */
import { app, el, Screen, Head, Carrots, Button, Icon, T, L, Meter, burst, carrotPic, words } from "../kit.js";
import { goals, claim } from "../goals.js";
import { dayName } from "../words.js";
import { today } from "../eco.js";

export default async function (root, params, ctx) {
  await app.needEco();
  if (ctx.signal.aborted) return;
  const page = Screen(root, ctx, { title: ["Goals", "Metas"] });
  const row = (g) => {
    const take = g.done && !g.claimed;
    return el("div.li-goal", { "data-id": g.which + g.id, class: g.done ? "done" : "" }, el("span.i", Icon(g.claimed ? "check" : g.icon)), el("div", el("b", words(T(g.name))), g.hint && !g.done && el("small", words(T(g.hint))), !g.done && g.goal > 1 && Meter(g.n, g.goal, L(g.name))),
      el("div.e", g.claimed ? el("span.small.dim", words(T([`+${g.pay} taken`, "Ya es tuyo"]))) : take ? Button(T(["Take", "Tomar"]), (e) => { const b = e.currentTarget, n = claim(g.which, g.id); if (n) burst(b, carrotPic(), `+${n}`); setTimeout(draw, 60); }, { kind: "pop", small: true, end: Carrots(g.pay) }) : [Carrots(g.pay), g.goal > 1 ? el("span.small.dim.num", `${g.n} of ${g.goal}`) : g.go && app.hasScreen(g.go) ? Button("Go", () => app.go(g.go), { kind: "quiet", small: true }) : null]));
  };
  function draw() {
    const g = goals(), all = g.day.concat(g.week).filter((x) => x.done && !x.claimed);
    page.fill(all.length > 1 && Button(T(["Take them all", "Tomar todas"]), (e) => { const b = e.currentTarget; let n = 0; for (const x of all) n += claim(x.which, x.id) || 0; burst(b, carrotPic(), `+${n}`); setTimeout(draw, 60); }, { kind: "main", wide: true, end: Carrots(all.reduce((a, x) => a + x.pay, 0)) }),
      el("section", Head(["Today", "Hoy"], el("span.small.dim", words(T(["until midnight", "hasta la medianoche"])))), el("div.li-more", g.day.map(row)), !g.day.length && el("p.dim", words(T(["New goals tomorrow", "Mañana hay metas nuevas"])))),
      el("section", Head(["This week", "Esta semana"], el("span.small.dim", words(T([`until ${dayName(g.weekEnds, today())[0]}`, `hasta ${dayName(g.weekEnds, today())[1]}`])))), el("div.li-more", g.week.map(row))));
  }
  draw(); ctx.on("goal", draw); ctx.on("day", draw); ctx.on("state", draw);
}
