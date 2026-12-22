/* Arranging the island: a thing walks along in front of you until you put it down. go("decorate") lets you pick up what is out,
   go("decorate", { id }) carries one from the bag, go("decorate", { id, uid }) moves the one with that uid. Nothing can get lost: Back puts it where it was. */
import { app, el, Button, Icon, Pic, T, L, put, words } from "../kit.js";
import { IconButton } from "../../ui/index.js";
import world from "../../world/index.js";
import { openPlace } from "../../screens/shell.js";
import * as P from "../place.js";
import { here } from "../world.js";
import { low, nameOf } from "../words.js";

export default async function (root, params, ctx) {
  await app.needEco();
  if (ctx.signal.aborted) return;
  const { id, uid } = params, place = id && P.inside(id) ? "house" : params.place || (world.place === "house" ? "house" : "home");
  root.classList.add("hud", "li-arr");
  const bar = el("div.li-arrbar", { role: "group", "aria-label": "Arrange" }), top = el("header.li-arrtop", IconButton("back", "Back", () => app.back(), { kind: "night" }), el("p.li-say", { "aria-live": "polite" }));
  root.append(top, bar);
  const say = (pair) => top.lastChild.replaceChildren(...[].concat(words(T(pair))));
  const inset = () => { const b = bar.offsetHeight; if (!ctx.signal.aborted) world.cover("arrange", { left: 0, bottom: Math.round(innerHeight - (bar.getBoundingClientRect().top || innerHeight)) || b }); };
  ctx.signal.addEventListener("abort", () => world.cover("arrange", null));
  let held = null, down = false; ctx.signal.addEventListener("abort", () => { if (held && !down) held.back(); });
  if (world.place !== place) { say(["One moment", "Un momento"]); openPlace(place, {}); }
  while (!ctx.signal.aborted && !(here()?.place === place && (here().plots || here().sets.size > 1 || world.flat))) await new Promise((r) => setTimeout(r, 120));
  if (ctx.signal.aborted) return;
  if (!id || world.flat) {
    const any = here().out().length;
    say(any ? ["Walk up to something to move it", "Acércate a algo para moverlo"] : ["Nothing is out yet", "Todavía no hay nada afuera"]);
    put(bar, Button(T(["From my bag", "De mi bolsa"]), () => app.go("bag"), { kind: "soft", icon: "bag" }), Button(T(["Done", "Listo"]), () => app.back(), { kind: "main" }));
    return inset();
  }
  held = await here().carry(id, uid); if (!held || ctx.signal.aborted) return held?.back();
  const n = low(nameOf(id)), drop = Button(T(["Put it here", "Ponerlo aquí"]), () => {
    const s = held.spot; if (!s?.ok) return;
    const at = { x: s.x, z: s.z, rot: s.rot }, r = uid ? P.move(id, uid, at) : P.put(id, at);
    if (!r.ok) return app.toast(T(r.why)); down = true; held.stop();
    if (!uid && P.spare(id) > 0) return app.go("decorate", { id }, { replace: true });
    app.back(); app.toast(T(uid ? ["Moved", "Listo"] : r.text), { icon: "check" });
  }, { kind: "main" });
  const turn = held.canTurn && Button(T(["Turn", "Girar"]), () => held.turn(), { kind: "soft" });
  const away = uid && Button(T(["Put away", "Guardar"]), () => { down = true; held.stop(); const r = P.away(id, uid); app.toast(T(r.text || r.why), { icon: "bag" }); app.back(); }, { kind: "soft" });
  put(bar, away, turn, drop); inset();
  held.onSpot((ok) => { drop.disabled = !ok; say(ok ? [`Walk to choose a spot for the ${n[0]}`, `Camina y elige un lugar: ${n[1]}`] : ["No room here", "Aquí no cabe"]); });
}
