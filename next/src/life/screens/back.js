/* Coming back after days away: what grew, what the crew did, who we lost, and the one thing to do now. Told once, kindly. go("back") */
import { app, el, Screen, Head, Pic, Button, L, T, words, Buy } from "../kit.js";
import { ECO, mine, save, crops, jobs } from "../eco.js";
import * as A from "../actions.js";
import * as R from "../round.js";
import { round } from "../index.js";
import { absent } from "../catchup.js";
import { and, days, low, nameOf } from "../words.js";

export default async function (root, params, ctx) {
  await app.needEco();
  if (ctx.signal.aborted) return;
  const b = mine().back; if (!b) return app.go("farm", {}, { replace: true });
  const foot = el("div.li-next.stack"), page = Screen(root, ctx, { title: absent(b) ? ["Welcome back", "Qué bueno que volviste"] : ["News from your island", "Noticias de tu isla"], sub: null, foot, purse: false });
  const got = (list) => el("div.li-got", list.map((x) => el("div", Pic(x.id), x.n > 1 && el("b.num", String(x.n)), el("span", nameOf(x.id)[0]))));
  const crew = {}; for (const c of b.crew) (crew[c.pet] ||= []).push(c);
  const gone = b.companions.map((id) => low(nameOf(id))[0]), names = b.animals.map((a) => a.name);
  const tip = b.tip && tipFor(b.tip);
  page.fill(el("p.lead", b.quiet ? `You were away ${days(b.days)[0]}. The island rested and everyone is fine.` : `You were away ${days(b.days)[0]}. Here is what happened.`),
    b.ready.length > 0 && el("section", Head(["Ready for you", "Listo para ti"]), got(b.ready)),
    b.goods.length > 0 && el("section", Head(["From the animals", "De los animales"]), got(b.goods)),
    b.crew.length > 0 && el("section", Head(["Your crew kept going", "Tu equipo siguió"]), el("ul.li-log", Object.entries(crew).map(([pet, l]) => el("li", Pic(pet), el("span", l.length > 1 ? `${nameOf(pet)[0]} worked ${days(l.length)[0]}. Last: ${last(l)}` : say(l[0])))))),
    (gone.length + names.length + b.plants.length > 0) && el("section", Head(gone.length + names.length ? ["We said goodbye", "Nos despedimos"] : ["Some plants dried up", "Unas plantas se secaron"]),
      gone.length > 0 && el("p", `Your ${and(gone.map((x) => [x, x]))[0]} waited, and then went to sleep for good. There is a memory stone on the island.`), names.length > 0 && el("p", `${and(names.map((x) => [x, x]))[0]} ${names.length > 1 ? "are" : "is"} no longer in the pen. You'll find ${names.length > 1 ? "their names" : "the name"} in the diary.`),
      b.plants.length > 0 && el("p", `${b.plants.map((p) => `${nameOf(p.id)[0]}${p.n > 1 ? ` ×${p.n}` : ""}`).join(", ")} dried up. The ground is good for a new seed.`)),
    tip && el("section", Head(["For the next time you're away", "Para la próxima vez"]), tip));
  function last(l) { const x = l[l.length - 1], t = app.side === "es" ? x.es : x.en; return t.replace(nameOf(x.pet)[app.side === "es" ? 1 : 0] + " ", ""); }
  function say(x) { return app.side === "es" ? x.es : x.en; }
  function tipFor(t) {
    const stop = ECO().carrots < t.price ? { why: [`Need ${t.price - ECO().carrots} more`, ""] } : jobs.locked() ? { why: ["Closed until your taxes are paid", ""] } : null;
    const name = t.id.startsWith("sprinkler") ? [crops.core.farmDef(t.farm).kind === "fish" ? `${t.days}-day feeder` : `${t.days}-day sprinkler`, `Aspersor de ${t.days} días`] : nameOf(t.id);
    const line = el("div.li-offer", Pic(t.id), el("div.t", el("b", L(name)), el("small", t.farm ? `One watering lasts ${days(t.days)[0]}` : t.pen ? `Food for ${days(t.days)[0]}` : `Meals for ${days(t.days)[0]}`)), Buy(null, t.price, stop, () => { const r = t.farm ? A.sprinkler(t.farm, t.days) : A.buy(t.id, t.pen); app.toast(T(r.ok ? r.text : r.why)); if (r.ok) line.remove(); }));
    return line;
  }
  const read = () => { delete mine().back; save(); app.emit("island", { type: "back" }); };
  const g = R.groups(round(), { can: !!ECO().inv.watering_can_big, carrots: ECO().carrots })[0];
  // One thing to do now: the first job on the farm, or today's lesson when nothing needs hands.
  const step = app.nextStep(), learn = step && Button(words(app.t("Start with a lesson", "Empieza con una lección")), () => { read(); app.go(...step.go, { replace: true }); }, { wide: true, kind: g ? "quiet" : "main" });
  foot.append(...[g && Button(words(T(R.groupLine(g))), () => { read(); app.go(g.kind === "tax" ? "taxes" : "farm", {}, { replace: true }); }, { wide: true, kind: "main", icon: Pic(g.art) }), learn].filter(Boolean));
  ctx.onBack?.(() => { read(); });
}
