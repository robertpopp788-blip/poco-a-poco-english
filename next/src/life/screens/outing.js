/* A round for the whole crew: from the Crew screen, and at the tavern's bar. done() after they went out. */
import { app, el, Pic, Buy, Button, Icon, Sheet, T, L, W, put } from "../kit.js";
import { jobs } from "../eco.js";
import * as A from "../actions.js";

export function outing(done) {
  const n = jobs.housing().crew, box = el("div.li-more"), s = Sheet(box, { title: "What are you having?", sub: `${n} ${n === 1 ? "glass" : "glasses"}. Everyone's morale goes up 25.`, width: 460 });
  box.append(...jobs.drinks.map((d) => el("div.li-offer", { style: { gridTemplateColumns: "1fr auto" } }, el("div.t", el("b", L([d.en, d.es])), el("small", W(`${d.price} each`, `${d.price} cada uno`))), Buy(null, d.price * n, jobs.outingWhy(d.id) === "carrots" ? { why: ["Not enough carrots", "No alcanzan las zanahorias"] } : null, () => {
    const r = A.outing(d.id); if (!r.ok) return app.toast(T(r.why));
    put(box, el("div.li-bits.big", r.card.crew.map((p) => el("span", Pic(p)))), el("p.lead", app.side === "es" ? r.card.toast.es : r.card.toast.en), ...r.card.lines.map((l) => el("p", app.side === "es" ? l.es : l.en)), el("p.li-yes", Icon("check"), "Everyone's morale +25"), Button(T(["Good night", "Buenas noches"]), () => s.close(), { wide: true, kind: "main" })); done?.();
  }))));
}
