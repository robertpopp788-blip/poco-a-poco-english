/* Decorating: the whole room or the garden from above, a row of everything she owns, and one piece in the hand after another. Tap one in the
   row or one that stands there, drag it (or tap a green dot), turn it, put it down, take the next. go("decorate"), go("decorate", { place: "house" }),
   go("decorate", { id }) straight from the shop or the bag, with { uid } one that stands there. Nothing can get lost: leaving puts it back.
   Drag beside it to look around, two fingers or the wheel to come closer; arrows move it, R turns it, Enter puts it down. */
import { app, el, Button, Icon, Pic, T, L, put, words } from "../kit.js";
import { IconButton } from "../../ui/index.js";
import world from "../../world/index.js";
import { cover, openPlace } from "../../screens/shell.js";
import { ECO, farm, item } from "../eco.js";
import * as P from "../place.js";
import { here } from "../world.js";
import { low, nameOf } from "../words.js";

export default async function (root, params, ctx) {
  await app.needEco();
  if (ctx.signal.aborted) return;
  cover(); // she comes from a full screen: the buttons stand just above the dock again
  const { id, uid } = params, place = id ? (P.inside(id) ? "house" : "home") : params.place || (world.place === "house" ? "house" : "home"), house = place === "house"; // a bench goes outside, wherever she is now
  const gone = () => ctx.signal.aborted, off = (f) => ctx.signal.addEventListener("abort", f);
  root.classList.add("hud", "li-arr");
  const pad = el("div.li-pan", { tabindex: "0", role: "application", "aria-label": house ? "Your cottage" : "Your island" }), tray = el("div.li-tray", { role: "group", "aria-label": "Decorate" });
  const top = el("header.li-arrtop", IconButton("back", "Back", () => back(), { kind: "night" }), el("p.li-say", { "aria-live": "polite" }));
  root.append(pad, top, tray);
  const say = (pair) => top.lastChild.replaceChildren(...[].concat(words(T(pair))));
  const room = () => { const b = tray.getBoundingClientRect(), i = { left: world.engine?.rig?.inset?.left || 0, bottom: Math.round(innerHeight - (b.top || innerHeight)) }; if (!gone()) world.cover("arrange", { left: i.left, bottom: i.bottom }); return { ...i, top: Math.round(top.getBoundingClientRect().bottom) }; };
  off(() => world.cover("arrange", null));
  const stay = () => app.go("home", { walk: true, place }, { replace: true }), leave = () => (params.id ? stay() : app.back()); // done: she stands in it; back: where she came from
  let a = null, piece = null, busy = false;
  const back = () => (piece && !uid && !params.id ? rest() : leave());

  /* ---------- everything she owns that isn't out yet, the newest first ---------- */
  const stock = () => { const e = ECO(); return Object.keys(e.inv).reverse().filter((x) => item(x) && ((P.canPlace(x) && P.inside(x) === house && P.spare(x) > 0) || (house && P.FINISH(x) && e.inv[x] > 0))); };
  function row() {
    const l = stock(), e = ECO();
    return el("div.li-own", { role: "list" }, l.map((x) => { const k = P.FINISH(x), on = k && e[k] === x, n = k ? 0 : P.spare(x); return el("button.li-ownit", { type: "button", role: "listitem", "data-id": x, "aria-label": nameOf(x)[0] + (n > 1 ? `, ${n}` : ""), "aria-pressed": k ? String(on) : null, class: on ? "on" : "", onclick: () => (k ? finish(x) : take(x)) }, Pic(x), el("span", L(nameOf(x))), n > 1 && el("b.num", String(n)), on && Icon("check")); }),
      el("button.li-ownit.more", { type: "button", onclick: () => app.go("shop", { cat: house ? "home" : "cozy" }) }, Icon("shop"), el("span", L(["More", "Más"]))));
  }
  function rest(line) {
    const had = piece; piece = null; if (had) had.drop(); a?.look && a.close(null); if (had) { here()?.redraw(); here()?.placed(); }
    const l = stock(), any = (house ? ECO().indoor : ECO().placed)?.length;
    say(line || (l.length ? ["Tap a piece to place it", "Toca una pieza para ponerla"] : any ? ["Everything is out. Tap a piece to move it", "Todo está puesto. Toca algo para moverlo"] : ["Nothing to place yet", "Todavía no hay nada que poner"]));
    put(tray, row(), el("div.li-arrbar", Button(T(house ? ["Outside", "Afuera"] : ["Cottage", "Casita"]), () => app.go("decorate", { place: house ? "home" : "house" }, { replace: true }), { kind: "soft", icon: house ? "island" : "home" }), Button(T(["Done", "Listo"]), stay, { kind: "main" })));
  }
  function finish(x) { const r = P.finish(x); rest(r.text); tray.querySelector(`[data-id="${x}"]`)?.focus({ preventScroll: true, focusVisible: false }); }

  /* ---------- one piece in the hand ---------- */
  async function take(x, u) {
    if (busy) return; busy = true; piece = await a.hold(x, u); busy = false; if (gone() || !piece) return piece?.drop();
    const drop = Button(T(["Put it here", "Ponerlo aquí"]), down, { kind: "main", class: "li-down" }); drop.id = "li-down";
    const away = u ? Button(T(["Put away", "Guardar"]), () => { const r = P.away(x, u); rest(r.text || r.why); }, { kind: "soft" }) : !params.id && Button(T(["Not now", "Ahora no"]), () => rest(), { kind: "soft" });
    put(tray, el("div.li-arrbar", away, piece.canTurn && Button(T(["Turn", "Girar"]), () => piece.turn(), { kind: "soft" }), drop));
    piece.on((ok) => { drop.disabled = !ok; say(ok ? (item(x).hang ? ["Drag it along the wall", "Muévelo por la pared"] : ["Drag it, or tap a green dot", "Arrástralo o toca un punto verde"]) : ["It doesn't fit there", "Ahí no cabe"]); });
    pad.focus({ preventScroll: true, focusVisible: false });
  }
  async function down() {
    if (busy || !piece?.ok) return; const { id: x, uid: u, spot } = piece, r = u ? P.move(x, u, spot) : P.put(x, spot); if (!r.ok) return app.toast(T(r.why));
    busy = true; const had = piece, l = here(); l.held = null; await l.redraw(); had.drop(); piece = null; busy = false; if (gone()) return; l.placed(); l.aside();
    if (!app.calm()) l.models?.drops([spot.x, (house ? 0 : l.ctx.height(spot.x, spot.z) || 0) + (item(x).hang && house ? 1.6 : 0.3), spot.z], "#ffe08a", 10);
    const n = low(nameOf(x)); if (params.id === x && !u && !shown) return admire(x, r.uid);
    rest(house ? [`Your ${n[0]} looks lovely there`, `Qué bien se ve ahí: ${n[1]}`] : [`Your ${n[0]} stands there now`, `Ya está en su lugar: ${n[1]}`]);
  }
  /* What was just bought is looked at from close by: that is where buying ends. Then the rest of the room, or a walk. */
  let shown = false;
  function admire(x, u) {
    shown = true; a.end(); a = null; pad.hidden = true; here().admire(u); const n = low(nameOf(x)), empty = ECO().farm?.pens?.[x]?.animals.length === 0;
    say(house ? [`Your ${n[0]}, in the cottage`, `En tu casita: ${n[1]}`] : [`Your ${n[0]}, on your island`, `En tu isla: ${n[1]}`]);
    put(tray, el("div.li-arrbar", empty ? Button(T(["Later", "Luego"]), stay, { kind: "soft" }) : Button(T(["Place more", "Poner más"]), () => app.go("decorate", { place }, { replace: true }), { kind: "soft" }),
      empty ? Button(T(["Choose an animal", "Elegir un animal"]), () => app.go("shop", { item: farm.species[x].animal }, { replace: true }), { kind: "main", icon: "paw" }) : Button(T(["Lovely", "Qué bonito"]), stay, { kind: "main", icon: "check" }))); room();
    tray.querySelector(".btn.main").focus({ preventScroll: true, focusVisible: false });
  }

  /* ---------- without 3D: it finds its own spot ---------- */
  if (world.flat) {
    if (id && !uid) { const r = P.put(id); app.toast(T(r.ok ? r.text : r.why), { icon: r.ok ? "check" : "info" }); return app.go("home", { walk: true, place }, { replace: true }); }
    take = (x) => { const r = P.put(x); app.toast(T(r.ok ? r.text : r.why), { icon: r.ok ? "check" : "info" }); rest(); }; return rest();
  }
  if (world.place !== place) { say(house ? ["Into your cottage", "A tu casita"] : ["Out to your island", "A tu isla"]); openPlace(place, world.place === "house" ? { at: "cottage" } : {}); }
  while (!gone() && !world.flat && !(here()?.place === place && here().host && here().models && world.engine?.live && (here().plots || here().sets.size > 1))) await new Promise((r) => setTimeout(r, 100));
  if (gone()) return; if (world.flat) return leave();
  const { arrange } = await import("../land/arrange.js"); if (gone()) return;
  world.freeze(true); world.hush(); a = await arrange(here());
  off(() => { a?.end(); here()?.redraw(); here()?.placed(); here()?.aside(); world.look(null); world.freeze(false); });
  if (gone()) return;
  const start = id && (uid ? P.listOf(id).some((p) => p.uid === uid) : P.spare(id) > 0);
  if (start) put(tray, el("div.li-arrbar", Button(T(["Put it here", "Ponerlo aquí"]), () => {}, { kind: "main", disabled: true }))); else rest();
  a.frame(room()); if (start) await take(id, uid);
  addEventListener("resize", () => a && !gone() && a.frame(room(), true), { signal: ctx.signal });

  /* ---------- fingers, the mouse and the keys ---------- */
  const on = new Map(); let grab = null, moved = false, gap = 0;
  const far = () => { const [p, q] = [...on.values()]; return Math.hypot(p[0] - q[0], p[1] - q[1]); };
  pad.addEventListener("pointerdown", (e) => { pad.setPointerCapture(e.pointerId); on.set(e.pointerId, [e.clientX, e.clientY, e.clientX, e.clientY]); if (on.size === 1) { moved = false; grab = piece?.under(e.clientX, e.clientY) || null; } else { moved = true; grab = null; gap = far(); } });
  pad.addEventListener("pointermove", (e) => {
    const p = on.get(e.pointerId); if (!p || !a) return; const was = [p[0], p[1]]; p[0] = e.clientX; p[1] = e.clientY;
    if (on.size > 1) { const d = far(); if (gap) a.zoom(gap / d); gap = d; return; }
    if (!moved && Math.hypot(p[0] - p[2], p[1] - p[3]) < 8) return; moved = true;
    if (grab && piece) piece.to(p[0], p[1], grab); else a.pan(was, [p[0], p[1]]);
  });
  const up = (e) => { const p = on.get(e.pointerId); on.delete(e.pointerId); if (!p || on.size || !a || busy || e.type === "pointercancel") return; if (moved) return; if (piece) { if (!piece.under(p[0], p[1], 0.6)) piece.to(p[0], p[1]); return; } const t = a.at(p[0], p[1]); if (t) take(t.id, t.uid); };
  pad.addEventListener("pointerup", up); pad.addEventListener("pointercancel", up);
  pad.addEventListener("wheel", (e) => { e.preventDefault(); a?.zoom(Math.exp(e.deltaY * 0.0012)); }, { passive: false });
  addEventListener("keydown", (e) => {
    if (!piece || e.target.closest?.("dialog, .btn") && /^(Enter| )$/.test(e.key)) return; const d = { ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0], ArrowUp: [0, -0.25], ArrowDown: [0, 0.25] }[e.key];
    if (d) piece.by(...d); else if (e.key === "r" || e.key === "R") piece.canTurn && piece.turn(); else if (e.key === "Enter") down(); else if (e.key === "Escape") back(); else return; e.preventDefault(); e.stopPropagation();
  }, { signal: ctx.signal, capture: true });
}
