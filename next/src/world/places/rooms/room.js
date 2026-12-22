/* What the tavern and the bunkhouse share: the window with the hour in it, the way out, names above things, and the frame round a game. */
import { Color } from "three";
import app from "../../../core/app.js";
import { el, Button, words } from "../../../ui/index.js";
import "./rooms.css";

const HOURS = { night: "#4b5596", golden: "#ffc9a0", day: "#ffffff" };
export function windowView(ctx) {
  const view = ctx.node("dyn_view"), moon = ctx.node("dyn_moon");
  const look = () => {
    const l = ctx.light(), c = l.darkness > 0.6 ? HOURS.night : l.warmth > 0.4 ? HOURS.golden : HOURS.day;
    view?.traverse((m) => { if (!m.isMesh) return; if (!m.userData.own) { m.material = m.material.clone(); m.userData.own = true; } m.material.color = new Color(c); });
    if (moon) moon.visible = l.darkness > 0.6; ctx.dirty();
  };
  look(); ctx.on("time", look);
}
export const outside = (ctx, spot) => ctx.add({ id: ctx.place + ":door", at: "door", radius: 1.3, hit: "bld_door", icon: "door", priority: 1, label: () => app.t("Outside", "Afuera"), action: () => app.t("Go out", "Salir"),
  run: () => app.go("home", { place: "home", at: spot }, { replace: true }) });

/* Names above things: add(node, [x, y, z]) keeps the node over that point of the room. */
export function tags(ctx) {
  const box = document.body.appendChild(el("div.room-tags")), all = new Set(); ctx.onClose(() => box.remove());
  const place = () => {
    const e = ctx.world.engine; if (!e?.rig) return;
    for (const t of all) { const [x, y, front] = e.project(...t.at); t.node.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, -100%)`; t.node.hidden = !front; }
  };
  ctx.frame(place);
  return { add(node, at) { all.add({ node, at }); box.append(node); place(); }, clear() { all.clear(); box.replaceChildren(); } };
}
export const calm = () => !!app.calm?.() || matchMedia("(prefers-reduced-motion: reduce)").matches;

/* A game: she steps aside, the camera leans in, one card on top, the buttons below. Leaving is always one tap (or Escape).
   play(ctx, { title, view(tall) -> camera, draw(ui), frame(dt), stop, stay: true = she stays in the picture }) -> ui { pad (what one touches), title, say, score, look (the camera again), buttons, key(e) -> used, end } */
let playing = null;
export function play(ctx, { title, view, draw, frame, stop, stay }) {
  if (playing) return null;
  const { world } = ctx, who = [...(world.engine?.actors.values() || [])].filter((a) => (a.id === "player" && !stay) || a.id === "pet");
  const head = el("p.room-say", { role: "status" }), score = el("p.room-score"), foot = el("div.room-acts"), pad = el("div.room-pad");
  const name = el("h2.display", words(title)), box = el("div.room-game", { role: "group", "aria-label": title.main ?? title }, pad, el("header", name, head, score), foot);
  const look = () => world.look({ ms: 700, ...view(innerHeight > innerWidth) }), offs = []; let over = false;
  const done = Button(app.t("Done", "Listo"), () => ui.end(), { kind: "soft" });
  const ui = {
    pad, box, foot, look, title(x) { name.replaceChildren(...[words(x)].flat()); }, key: null, get over() { return over; },
    say(x) { head.replaceChildren(...[words(x)].flat()); }, score(x) { score.textContent = x; }, buttons(...l) { foot.replaceChildren(...l.filter(Boolean), done); },
    end() {
      if (over) return; over = true; playing = null; offs.forEach((f) => f?.()); stop?.(); box.remove(); document.body.classList.remove("on-trip");
      removeEventListener("keydown", keys, true); removeEventListener("resize", look); who.forEach((a) => !a.gone && a.set({ hidden: false }).sync());
      world.freeze(false); if (world.place === ctx.place) world.look(null);
    }
  };
  const keys = (e) => { if (e.key === "Escape") ui.end(); else if (!ui.key?.(e)) return; e.preventDefault(); e.stopPropagation(); };
  playing = ui; ctx.onClose(() => ui.end()); offs.push(app.on("screen", () => ui.end()));
  world.engine?.hud.hush(); world.freeze(true); who.forEach((a) => a.set({ hidden: true }).sync()); document.body.append(box); document.body.classList.add("on-trip");
  addEventListener("keydown", keys, true); addEventListener("resize", look); look(); ui.buttons(); draw(ui);
  offs.push(ctx.frame((dt) => { if (!over) frame(dt); })); world.engine?.wake();
  return ui;
}
