/* Coming back after days away: first what is good, then in one kind sentence who isn't there any more, then one thing to do.
   Told once. The rules are v90's; this only says what they did. go("back") */
import { app, el, Screen, Head, Pic, Carrots, Button, Icon, T, words } from "../kit.js";
import { ECO, mine, save } from "../eco.js";
import * as R from "../round.js";
import { round } from "../index.js";
import { absent } from "../catchup.js";
import { waiting } from "../farewell.js";
import { and, days, low, nameOf } from "../words.js";

export default async function (root, params, ctx) {
  await app.needEco();
  if (ctx.signal.aborted) return;
  if (waiting().length) return app.go("farewell", {}, { replace: true }); // goodbyes come first
  const b = mine().back; if (!b) return app.go("farm", {}, { replace: true });
  const foot = el("div.li-next.stack"), page = Screen(root, ctx, { title: absent(b) ? ["Welcome back", "Qué bueno que volviste"] : ["News from your island", "Noticias de tu isla"], sub: null, foot, purse: false });
  const gone = b.animals.length + b.companions.length > 0; // then the good news is short, so that this is in sight without scrolling
  const say = (pair, cls = "") => el("p", { class: cls }, words(T(pair))), pal = ECO().pets?.active;
  page.fill(
    el("div.li-hello", { class: gone ? "low" : "" }, pal && Pic(pal), say(hello(), "lead")),
    good().length > 0 && el("section", Head(["Ready for you", "Listo para ti"]), el("div.li-got", { class: gone ? "low" : "" }, good().slice(0, 6).map((id) => el("div", { "aria-label": nameOf(id)[0] }, Pic(id), !gone && el("span", nameOf(id)[0]))))),
    lost() ? el("div.li-lost", Icon("heart"), el("div", lost().map((x) => say(x)), b.tip && el("p.small.dim", words(T(next(b.tip)))))) : b.tip && say(next(b.tip)), // said goodbye to already: only what would help
    b.crew.length > 0 && say(crew()));

  /* Ripe plants and what the animals made, together: it is all collected with one press. */
  function good() { return [...new Set(b.ready.concat(b.goods).map((x) => x.id))]; }
  function hello() {
    const who = pal ? low(nameOf(pal)) : null, [en, es] = days(b.days);
    if (!absent(b)) return ["A little has changed since you were here.", "Algo cambió desde que estuviste aquí."];
    if (b.quiet) return [`${en} away, and everyone is fine. The island had a good rest.`, `${es} fuera, y todos están bien. La isla descansó.`];
    if (gone || b.mourned || b.plants.length) return [`It's so good to see you after ${en}!`, `¡Qué gusto verte después de ${es}!`]; // never "well looked after" when it wasn't
    return who ? [`It's so good to see you! Your ${who[0]} kept an eye on the island for ${en}.`, `¡Qué gusto verte! Tu isla estuvo bien cuidada ${es}.`] : [`It's so good to see you after ${en}!`, `¡Qué gusto verte después de ${es}!`];
  }
  function crew() {
    const who = [...new Set(b.crew.map((c) => c.pet))].map((id) => low(nameOf(id)));
    return [`Your ${and(who)[0]} worked while you were away.`, `Mientras no estabas, tu equipo trabajó: ${and(who)[1]}.`];
  }
  /* Everybody who couldn't wait, by name: the companions, then the animals. One short sentence, then the plants and the stone. */
  function lost() {
    const plants = b.plants.length > 0, pets = b.companions.map((id) => low(nameOf(id))), beasts = b.animals.map((a) => [a.name, a.name]);
    if (!gone) return plants ? [["Some plants dried up while they waited. The ground is ready for new seeds.", "Algunas plantas se secaron. La tierra ya está lista para otras semillas."]] : null;
    const who = and([...pets.map(([en, es], i) => [i ? en : `your ${en}`, i ? es : `tu ${es}`]), ...beasts]), one = pets.length + beasts.length === 1, up = (x) => x.charAt(0).toUpperCase() + x.slice(1);
    return [[`${up(who[0])} went too long without food, and ${one ? "is" : "are"} gone.`, `${up(who[1])} ${one ? "pasó" : "pasaron"} demasiado tiempo sin comer y ya no ${one ? "está" : "están"}.`],
      ...(pets.length || plants ? [[[pets.length && "A small stone on the island remembers your walks.", plants && "Some plants dried up too."].filter(Boolean).join(" "), [pets.length && "Una piedrita en la isla recuerda sus paseos.", plants && "También se secaron algunas plantas."].filter(Boolean).join(" ")]] : [])];
  }
  /* What would help the next time, said once and not sold here. */
  function next(t) {
    const [en, es] = days(t.days), name = t.id.startsWith("sprinkler") ? ["A sprinkler", "Un aspersor"] : ["A food bowl", "Un plato"];
    return t.farm ? [`${name[0]} keeps the plants watered for ${en}.`, `${name[1]} riega solo ${es}.`] : [`${name[0]} from the shop keeps food for ${en}.`, `${name[1]}: guarda comida para ${es}.`];
  }

  const read = () => { delete mine().back; save(); app.emit("island", { type: "back" }); };
  const leave = (...to) => () => { read(); app.go(...to); };
  // One thing to do now: the first job on the farm, or today's lesson when nothing needs hands.
  const g = R.groups(round(), { can: !!ECO().inv.watering_can_big, carrots: ECO().carrots }).find((j) => j.kind !== "tax"), step = app.nextStep();
  foot.append(g ? Button(T(R.groupLine(g)), () => { app.life.promised = g.kind; leave("farm", {}, { replace: true })(); }, { wide: true, kind: "main", icon: Pic(g.art), end: g.cost ? Carrots(g.cost) : null })
    : step ? Button(T(["Start with a lesson", "Empieza con una lección"]), leave(...step.go, { replace: true }), { wide: true, kind: "main", icon: "learn" }) : Button(T(["To my island", "A mi isla"]), leave("home", { walk: true, place: "home" }, { replace: true }), { wide: true, kind: "main", icon: "island" }));
  ctx.onBack?.(() => { read(); });
}
