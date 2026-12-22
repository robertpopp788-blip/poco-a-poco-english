/* Fishing, at the pier (go("fishing")) and far out on La Reina (go("sea")). games/line.js is the game; this draws it and gives it
   one finger, the mouse or the space bar. The whole picture is the button. What bites was decided by the old odds before the cast. */
import { app, el, W as Two, Pic, Buy, Button, Carrots, Icon, T, L, put, words, bigFish, src, collect } from "../kit.js";
import { Stage, StageTop } from "../../ui/index.js";
import { ECO, FISH, offshore } from "../eco.js";
import * as A from "../actions.js";
import { createLine, roll, deepRoll } from "../games/line.js";
import { low, nameOf } from "../words.js";
import { heavy } from "../../ui/units.js";

const ROD = [1.15, 2.6, -4.5]; // the tip of La Reina's left rod, on her own model
const NS = "http://www.w3.org/2000/svg", S = (tag, at = {}, html = "") => { const n = document.createElementNS(NS, tag); for (const k in at) n.setAttribute(k, at[k]); n.innerHTML = html; return n; };
const tr = (o) => (app.side === "es" ? app.gx(o.es) : o.en);
const RARE = { common: ["Common", "Común"], uncommon: ["Uncommon", "Poco común"], rare: ["Rare", "Raro"], legendary: ["Legendary", "Legendario"] };
const SAY = {
  ready: [["Hold to swing the rod", "Mantén para lanzar"], ["Let go over a shadow", "Suelta sobre una sombra"]], swing: [["Let go over a shadow", "Suelta sobre una sombra"], ["", ""]], fly: [["", ""], ["", ""]],
  wait: [["Wait for the float to go under", "Espera a que se hunda"], ["Little dips don't count", "Los saltitos no cuentan"]], early: [["Too soon. Wait a moment", "Muy pronto. Espera un poquito"], ["", ""]],
  bite: [["Now! Pull!", "¡Ya! ¡Jala!"], ["", ""]], reel: [["Hold to reel in", "Mantén para recoger"], ["", ""]], run: [["It's running. Let go!", "¡Está jalando! ¡Suelta!"], ["", ""]], tight: [["Easy, let go a little", "Despacio, suelta un poco"], ["", ""]],
  trolling: [["Lines in the water", "Líneas al agua"], ["Hold when something bites", "Mantén cuando algo pique"]]
};

export default async function (root, params, ctx) {
  await app.needEco();
  if (ctx.signal.aborted) return;
  const deep = ctx.name === "sea", e = ECO(), night = deep ? A.seaNight() : new Date().getHours() >= 19 || new Date().getHours() < 6;
  const say = el("p.li-hint", { "aria-live": "polite" }), pad = el("div.li-water", { tabindex: "0", role: "application", "aria-label": deep ? "La Reina" : "The pier", class: night ? "night" : "" });
  const right = el("span.li-count");
  const stage = Stage({ top: StageTop(() => app.back(), el("b.li-spot", deep ? "La Reina" : L(["The pier", "El muelle"])), right), class: "li li-fish" }, pad);
  root.append(stage);
  let real = null; // at the pier in 3D (land/pier.js): then nothing at all is drawn here
  let out = null; // far out in 3D: { tip() } once the real sea is behind the screen
  const pal = e.pets?.active, caught = () => Object.values(ECO().fish || {}).reduce((a, b) => a + b, 0);
  let g = null, prize = null, tension = 0;

  /* ---------- the picture ---------- */
  const svg = S("svg", { "aria-hidden": "true" }); pad.append(svg, say);
  let W = 400, H = 600; const Y = 0.42; // the water line
  const at = (id) => svg.querySelector("#" + id);
  function scene() {
    if (real) return svg.replaceChildren();
    const r = pad.getBoundingClientRect(); H = 600; W = Math.max(280, (r.width / Math.max(1, r.height)) * H); svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    const y = H * Y, deck = Math.min(150, W * 0.3);
    svg.innerHTML = `<g class="drawn"><rect class="sky" width="${W}" height="${y + 6}"/>${night ? `<circle class="moon" cx="${W * 0.8}" cy="70" r="30"/><g class="stars">${[[0.12, 50], [0.3, 96], [0.46, 40], [0.62, 104], [0.92, 130], [0.7, 30]].map(([x, z]) => `<circle cx="${W * x}" cy="${z}" r="2.6"/>`).join("")}</g>` : `<circle class="sun" cx="${W * 0.8}" cy="76" r="34"/><path class="cloud" d="M${W * 0.34} 92a18 18 0 0 1 34-9 22 22 0 0 1 40 8 14 14 0 0 1 2 28h-72a14 14 0 0 1-4-27z"/>`}
      <path class="far" d="M${W * 0.45} ${y}q${W * 0.14}-46 ${W * 0.3}-22t${W * 0.3} 22z"/>
      <rect class="sea" y="${y}" width="${W}" height="${H - y}"/><rect class="deepsea" y="${y + (H - y) * 0.55}" width="${W}" height="${(H - y) * 0.45}"/>
      <path id="wave" class="wave" d="${wave(y)}"/></g><g id="shades"></g>
      ${out ? "" : deep ? boat(y) : `<rect class="post" x="${deck * 0.22}" y="${y - 20}" width="16" height="170"/><rect class="post" x="${deck * 0.78}" y="${y - 20}" width="16" height="140"/><path class="deck" d="M0 ${y - 40}h${deck}a8 8 0 0 1 8 8v8a8 8 0 0 1-8 8H0z"/>${pal ? `<image href="${src(pal)}" x="${deck * 0.08}" y="${y - 40 - 84}" width="88" height="88"/>` : ""}`}
      <path id="rod" class="rod"/><path id="string" class="string"/><g id="hooked"></g><g id="float"><circle class="white" r="10"/><path class="red" d="M-10 0a10 10 0 0 1 20 0z"/><path class="string" d="M0-10v-8"/></g><g id="rings"></g>`;
    if (!deep) at("shades").innerHTML = (g?.shadows || []).map((s, i) => `<path class="shade" transform="translate(${xOf(s.x)} ${y + 66 + i * 58}) scale(${s.size * 0.62})" d="M-46 0c14-22 48-24 70-4l20-14c4 10 4 26 0 36l-20-14c-22 20-56 18-70-4z"/>`).join("");
  }
  const wave = (y) => { let d = `M0 ${y}`; for (let x = 0; x < W; x += 40) d += `q10-7 20 0t20 0`; return d + `v10H0z`; };
  const boat = (y) => { const w = Math.min(230, W * 0.56); return `<g id="boat" transform="translate(${w * 0.02} ${y - 6})"><path class="hull" d="M-30-34h${w}q-10 46-50 56H-30z"/><path class="stripe" d="M-30-34h${w}l-3 11H-30z"/><rect class="cabin" x="6" y="-96" width="${w * 0.36}" height="62" rx="12"/><rect class="glass" x="${w * 0.16}" y="-84" width="${w * 0.17}" height="28" rx="8"/><rect class="roof" x="-4" y="-106" width="${w * 0.44}" height="14" rx="7"/>${(ECO().offshore?.stars || 0) >= 3 ? `<path class="gold" d="M${w * 0.2}-106v-38l34 12-34 12"/>` : ""}${A.captain() ? `<image href="${src(A.captain())}" x="${w * 0.46}" y="-104" width="74" height="74"/>` : ""}</g>`; };
  const tip = () => { const y = H * Y; return out ? out.tip() : deep ? [Math.min(230, W * 0.56) - 6, y - 112] : [Math.min(150, W * 0.3) + 46, y - 118]; };
  const base = () => { const y = H * Y; return deep ? [Math.min(230, W * 0.56) - 74, y - 40] : [Math.min(150, W * 0.3) - 12, y - 52]; };
  const xOf = (c) => { const from = tip()[0] + 14; return from + c * (W - 40 - from); };

  function paint() {
    if (real) { real.draw(g, tension, frame); if (g) { pulls(); hint(); } return; }
    if (!g) return;
    if (out) return paintOut();
    const y = H * Y, [tx0, ty0] = tip(), [bx, by] = base(), calm = app.calm(), pull = g.phase === "play" ? tension : g.phase === "bite" ? 0.35 : 0, back = g.phase === "swing" ? 46 + 18 * g.swing : 0;
    const tx = tx0 - back + pull * 14, ty = ty0 - back * 0.3 + pull * 52, bob = calm ? 0 : Math.sin(performance.now() / 620) * 2.5;
    at("rod").setAttribute("d", `M${bx} ${by}Q${(bx + tx) / 2 - 6} ${ty + 6} ${tx} ${ty}`);
    let fx = xOf(deep ? 0.55 : g.cast), fy = y + 2 + bob, show = true;
    if (g.phase === "ready") { fx = tx + 4; fy = ty + 46; } else if (g.phase === "swing") { fx = tx + 2; fy = ty + 40; }
    else if (g.phase === "fly") { const u = Math.min(1, g.t / 0.55), x0 = tip()[0], xx = xOf(g.cast); fx = x0 + (xx - x0) * u; fy = ty0 + (y - ty0) * u - Math.sin(u * Math.PI) * 60; }
    else if (g.phase === "wait") fy += g.dip * 9; else if (g.phase === "bite") fy = y + 30 + (calm ? 0 : Math.sin(g.t * 26) * 5); else if (g.phase === "play") { fx = xOf(deep ? 0.75 : g.cast) + (xOf(0.02) - xOf(deep ? 0.75 : g.cast)) * g.progress + (g.running && !calm ? Math.sin(g.t * 9) * 16 : 0); fy = y + 60 - g.progress * 34 + (g.running ? 24 : 0); show = false; } else show = !["land", "away"].includes(g.phase);
    at("float").setAttribute("transform", `translate(${fx} ${fy})`); at("float").style.display = show ? "" : "none";
    at("string").setAttribute("d", ["land", "away"].includes(g.phase) ? "" : `M${tx} ${ty}Q${(tx + fx) / 2} ${Math.min(y, (ty + fy) / 2 + (g.phase === "play" && g.held ? 0 : 36))} ${fx} ${fy - (show ? 18 : 0)}`);
    const h = at("hooked"); h.style.display = g.phase === "play" ? "" : "none"; if (g.phase === "play") h.setAttribute("transform", `translate(${fx} ${fy}) scale(${deep ? 1.7 : 1}) rotate(${g.running ? 12 : -14})`);
    at("rings").innerHTML = g.phase === "bite" ? `<ellipse class="ring" cx="${fx}" cy="${y + 4}" rx="${20 + (g.t * 40) % 30}" ry="6"/>` : g.phase === "swing" ? `<ellipse class="ring aim" cx="${xOf(g.swing)}" cy="${y + 8}" rx="26" ry="8"/>` : "";
    pulls(); hint();
  }
  function pulls() { if (g.phase !== "play") return; tension += (g.tension - tension) * 0.4; bar.style.setProperty("--t", g.tension); bar.style.setProperty("--p", g.progress); bar.classList.toggle("hot", g.tension > 0.76 || g.running); }
  /* The pier itself, as soon as it stands behind this screen: at once when she walked up to it, else between two casts. */
  async function pier() {
    const late = setTimeout(() => stage.classList.remove("soon"), app.calm() ? 0 : 1600); stage.classList.add("soon");
    try {
      const { open } = await import("../land/pier.js"), p = await open(ctx.signal); if (!p || ctx.signal.aborted) return;
      while (g && !["ready", "land", "away"].includes(g.phase) && !ctx.signal.aborted) await new Promise((r) => setTimeout(r, 200)); // never in the middle of a catch
      if (ctx.signal.aborted) return; real = p; stage.classList.add("out"); svg.replaceChildren(); if (prize) p.fresh(bigFish(prize.id));
    } catch (e) { console.info("the drawn pier", e); } finally { clearTimeout(late); stage.classList.remove("soon"); }
  }
  /* Out on the real sea the boat has her own rods: only the line and the fish are drawn, from the tip to far behind her. */
  function paintOut() {
    const [tx, ty] = tip(), wide = W > H, from = [W * (wide ? 0.2 : 0.36), H * (wide ? 0.86 : 0.8)], to = [tx - 6, Math.min(H * 0.8, ty + H * 0.2)], calm = app.calm(), play = g.phase === "play";
    const u = play ? g.progress : 0, sway = play && g.running && !calm ? Math.sin(g.t * 9) * 16 : 0, bob = calm ? 0 : Math.sin(performance.now() / 620) * 2.5;
    const fx = from[0] + (to[0] - from[0]) * u + sway, fy = from[1] + (to[1] - from[1]) * u + bob, gone = ["land", "away"].includes(g.phase), slack = play && g.held ? 0 : 30;
    at("rod").setAttribute("d", ""); at("float").style.display = g.phase === "wait" ? "" : "none"; at("float").setAttribute("transform", `translate(${fx} ${fy})`);
    at("string").setAttribute("d", gone ? "" : `M${tx} ${ty}Q${(tx + fx) / 2} ${(ty + fy) / 2 + slack} ${fx} ${fy - 8}`);
    const h = at("hooked"); h.style.display = play ? "" : "none"; if (play) h.setAttribute("transform", `translate(${fx} ${fy}) scale(${1.35 + 0.35 * (1 - u)}) rotate(${g.running ? 12 : -14})`);
    at("rings").innerHTML = g.phase === "bite" ? `<ellipse class="ring" cx="${fx}" cy="${fy}" rx="${22 + (g.t * 40) % 34}" ry="${7 + (g.t * 12) % 10}"/>` : "";
    pulls();
    hint();
  }
  /* La Reina on the open sea is a place of its own (world/places/sea.js). It lies behind this screen; leaving goes back to where we were. */
  async function sailOut() {
    const { default: world } = await import("../../world/index.js"); if (world.flat || !world.place || ctx.signal.aborted) return;
    const { voyage } = await import("../../world/places/voyage.js"), from = world.place, w = world.engine?.player?.walker, back = { fresh: true, at: w && [w.x, w.z], turn: w?.heading };
    ctx.signal.addEventListener("abort", () => { voyage.captain = null; world.look(null); world.cover("fishing", null); if (world.place === "sea") world.open(from, back).catch(() => {}); });
    Object.assign(voyage, { to: null, end: null, captain: A.captain() });
    try { await world.open("sea", { fresh: true }); } catch (e) { return; } // the drawn sea stays
    if (ctx.signal.aborted || world.flat || world.place !== "sea") return;
    world.resume("screen"); world.cover("fishing", { left: 0, bottom: 0 });
    const { Vector3 } = await import("three"), E = world.engine, boat = E.scene.getObjectByName("bld_reina"), v = new Vector3(), flag = E.scene.getObjectByName("dyn_pennant"); if (!boat) return;
    if (flag && (ECO().offshore?.stars || 0) >= 3) { const c = flag.geometry.attributes.color?.clone(); if (c) { for (let i = 0; i < c.count; i++) if (c.getX(i) > c.getY(i) * 2) c.setXYZ(i, 1, 0.56, 0.05); flag.geometry = flag.geometry.clone(); flag.geometry.setAttribute("color", c); } }
    out = { tip() { boat.localToWorld(v.set(...ROD)); const [px, py] = E.project(v.x, v.y, v.z), r = pad.getBoundingClientRect(); return [(px - r.left) / r.width * W, (py - r.top) / r.height * H]; } };
    stage.classList.add("out"); const inner = g && at("hooked")?.innerHTML; scene(); if (inner) at("hooked").innerHTML = inner; else for (const i of ["rod", "string", "float"]) at(i)?.remove();
  }
  /* How tight the line is, and how close the fish is. */
  const bar = el("div.li-line", { hidden: true, role: "img", "aria-label": "The line" }, el("span", "Line"), el("i.t"), el("span", deep ? "Fish" : "Catch"), el("i.p")); pad.append(bar);
  let was = "";
  function hint() {
    let k = g.phase; if (k === "play") k = g.running ? "run" : g.tension > 0.76 ? "tight" : "reel"; if (k === "wait" && deep) k = "trolling"; if (k === "wait" && g.early && g.t < 1.2) k = "early";
    if (k === was) return; was = k; const s = SAY[k]; put(say, s && s[0][0] ? [el("b", L(s[0])), el("small", app.side === "en" ? s[0][1] : L(s[1]))] : null); say.dataset.k = k; bar.hidden = g.phase !== "play";
  }

  /* ---------- a turn ---------- */
  function start() {
    const list = FISH.map((f) => ({ ...f }));
    prize = deep ? deepRoll(offshore, night) : roll(list); g = createLine({ deep, rarity: prize.rarity, golden: !!ECO().inv.golden_rod });
    pad.querySelector(".li-card")?.remove(); pad.classList.remove("over"); was = ""; tension = 0;
    put(right, deep ? null : [Icon("fish"), el("span.num", String(caught()))]);
    real?.fresh(bigFish(prize.id));
    g.on = (p) => { if (p === "land") { real?.land(); setTimeout(landed, app.calm() ? 0 : real ? 1300 : 250); } if (p === "away") setTimeout(lost, 250); };
    scene(); if (!real) at("hooked").innerHTML = `<path class="shade dark" d="M-46 0c14-22 48-24 70-4l20-14c4 10 4 26 0 36l-20-14c-22 20-56 18-70-4z" transform="scale(-1 1)"/>`;
    paint(); pad.focus({ preventScroll: true, focusVisible: false });
  }
  const card = (...kids) => { pad.classList.add("over"); pad.querySelector(".li-card")?.remove(); const c = el("section.li-card", kids.flat().filter(Boolean)); pad.append(c); bar.hidden = true; put(say); c.querySelector(".btn")?.focus({ preventScroll: true, focusVisible: false }); return c; };
  function lost() {
    if (ctx.signal.aborted) return;
    if (deep) return card(el("h1.display", L(g.tension >= 1 ? ["The line snapped", "Se rompió el hilo"] : ["It got away", "Se escapó"])), el("p", words(T(["Reel while it rests, and let go when it runs.", "Recoge cuando descansa y suelta cuando jala."]))), Button(T(["Back to port", "Volver al puerto"]), dock, { wide: true, kind: "main" }));
    card(el("h1.display", L(["It swam off", "Se fue nadando"])), el("p", words(T(["Pull as soon as the float goes under.", "Jala en cuanto se hunda el flotador."]))), Button(T(["Cast again", "Lanzar otra vez"]), start, { wide: true, kind: "main" }), Button(T(["Done", "Listo"]), () => app.back(), { wide: true, kind: "quiet" }));
  }
  function landed() {
    if (ctx.signal.aborted) return;
    if (deep) return aboard();
    const r = A.landFish(prize.id), it = collect.info("fish", prize.id), give = !collect.donated("fish", prize.id) && app.unlocked("museum");
    put(right, Icon("fish"), el("span.num", String(caught())));
    const c = card(r.first && el("span.chip.pop", L(["New!", "¡Nuevo!"])), el("img.fish", { src: bigFish(prize.id), alt: "" }), el("h1.display", tr(prize)), el("p.dim", r.first ? Two(`${RARE[prize.rarity][0]}. Your first one.`, `${RARE[prize.rarity][1]}. El primero que pescas.`) : Two(`${RARE[prize.rarity][0]}. You have caught ${r.n}.`, `${RARE[prize.rarity][1]}. Ya pescaste ${r.n}.`)), r.first && el("p", tr(it.fact)),
      Button(T(["Cast again", "Lanzar otra vez"]), start, { wide: true, kind: "main" }),
      give && Button(T(["Give it to the museum", "Darlo al museo"]), (ev) => { const d = collect.donate("fish", prize.id); if (d.ok) { ev.currentTarget.replaceWith(el("p.li-yes", Icon("check"), Two("It's in the aquarium now", "Ya está en el acuario"))); app.emit("island", { type: "donate", kind: "fish", id: prize.id }); d.rewards.forEach((x) => app.toast(tr(x), { icon: "trophy" })); } }, { wide: true, kind: "soft" }),
      Button(T(["Done", "Listo"]), () => app.back(), { wide: true, kind: "quiet" }));
    c.classList.add(prize.rarity);
  }

  /* ---------- La Reina ---------- */
  const dock = () => app.back();
  function port() {
    scene(); at("rod").remove(); at("string").remove(); at("float").remove(); g = null;
    const cap = A.captain(), stop = A.seaBlocked(), left = A.tripsLeft(), stars = ECO().offshore?.stars || 0;
    put(right, stars > 0 && [Icon("star"), el("span.num", String(stars))]);
    card(el("h1.display", "La Reina"), cap ? el("p", Two(`Captain ${nameOf(cap)[0]} is ready. ${night ? "A night trip." : "A day trip."}`, `Capitanea: ${low(nameOf(cap))[1]}. ${night ? "Viaje de noche." : "Viaje de día."}`)) : el("p", Two("The captain is your fisher. Give a companion the fisher's job and a meal, and the boat goes out.", "Dale a un compañero el puesto de pesca y una comida, y el barco sale.")),
      cap && el("p.small.dim", Two(`${left} of ${A.TRIPS} trips left today. One big fish each trip.`, `Quedan ${left} de ${A.TRIPS} viajes hoy. Un pez grande en cada uno.`)),
      stop?.need === "captain" ? Button(T(["To the crew", "A mi equipo"]), () => app.go("jobs"), { wide: true, kind: "main" }) : stop?.need === "tomorrow" ? el("p.li-why.wide", el("span", L(stop.why))) : Buy(["Go out to sea", "Salir al mar"], A.FARE, stop, sail, { wide: true, kind: "main" }),
      Button(T(["Records", "Récords"]), () => app.go("trophies"), { wide: true, kind: "soft" }), Button(T(["Not now", "Ahora no"]), dock, { wide: true, kind: "quiet" }));
  }
  function sail() { const r = A.board(); if (!r.ok) return port(); start(); }
  function aboard() {
    const r = A.landDeep(prize), f = prize.fish, pen = 3 - (ECO().offshore.stars || 0), done = (x) => { app.toast(T(x.text), { icon: "check" }); if (x.pennant) app.toast("The gold pennant flies on La Reina", { icon: "star" }); port(); };
    const c = card(r.best && el("span.chip.pop", r.first ? L(["New!", "¡Nuevo!"]) : L(["Your biggest", "Tu récord"])), el("img.fish", { src: bigFish(f.id), alt: "" }), el("h1.display", tr(f)), el("p.lead.num", heavy(prize.kg)),
      el("p", pen > 0 ? Two(`Let it go for stars: ${pen} more for the gold pennant. Or keep it to eat.`, `Libéralo y gana estrellas: ${pen} más para el banderín dorado. O guárdalo para comer.`) : Two("Let it go, or keep it to eat.", "Libéralo o guárdalo para comer.")),
      Button(T(["Let it go", "Liberarlo"]), () => done(A.letGoFish(prize)), { wide: true, kind: "main", end: el("span.li-price", Icon("star"), `+${prize.stars}`) }),
      Button(T(["Keep it", "Guardarlo"]), () => done(A.keepFish(prize)), { wide: true, kind: "soft", end: el("span.small", `${prize.meals} ${prize.meals === 1 ? "meal" : "meals"}`) }),
      Button(T(["Save a photo", "Guardar foto"]), () => photo(f), { wide: true, kind: "quiet", icon: "camera" }));
    c.classList.add("sea");
  }
  async function photo(f) {
    const cv = document.createElement("canvas"), x = cv.getContext("2d"), i = new Image(); cv.width = 1080; cv.height = 1080; i.src = bigFish(f.id); await i.decode();
    const css = getComputedStyle(pad), c = (n) => css.getPropertyValue(n).trim(); x.fillStyle = c("--sky-2"); x.fillRect(0, 0, 1080, 1080); x.fillStyle = c("--sea-1"); x.fillRect(0, 560, 1080, 520); x.drawImage(i, 110, 260, 860, 860 * (i.height / i.width)); x.fillStyle = c("--night"); x.fillRect(0, 880, 1080, 200);
    x.fillStyle = c("--on-night"); x.textAlign = "center"; x.font = `800 62px ${css.fontFamily}`; x.fillText(`${tr(f)}, ${heavy(prize.kg)}`, 540, 972); x.font = `600 38px ${css.fontFamily}`; x.fillText(`La Reina, ${app.today()}`, 540, 1034);
    el("a", { href: cv.toDataURL("image/png"), download: `la-reina-${f.id}.png` }).click();
  }

  /* ---------- hands ---------- */
  const free = (ev) => g && !pad.classList.contains("over") && !ev.target.closest?.("button");
  pad.addEventListener("pointerdown", (ev) => { if (!free(ev)) return; ev.preventDefault(); pad.setPointerCapture(ev.pointerId); g.press(); });
  for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) pad.addEventListener(n, () => g?.release());
  addEventListener("keydown", (ev) => { if ((ev.key !== " " && ev.key !== "Enter") || !free(ev)) return; ev.preventDefault(); if (!ev.repeat) g.press(); }, { signal: ctx.signal });
  addEventListener("keyup", (ev) => { if (ev.key === " " || ev.key === "Enter") g?.release(); }, { signal: ctx.signal });
  addEventListener("blur", () => g?.release(), { signal: ctx.signal });
  let prev = performance.now(), frame = 0, raf = requestAnimationFrame(function tick(t) { frame = Math.min(0.1, (t - prev) / 1000); prev = t; if (!document.hidden && (g || real)) { g?.step(frame); paint(); } raf = requestAnimationFrame(tick); });
  ctx.signal.addEventListener("abort", () => cancelAnimationFrame(raf));
  addEventListener("resize", () => { const k = g && !real && at("hooked")?.innerHTML; scene(); if (k) at("hooked").innerHTML = k; }, { signal: ctx.signal });
  Object.defineProperty(root, "line", { get: () => g }); // the browser test plays it

  if (deep) { port(); sailOut(); }
  else if (!e.inv.rod) { pier(); scene(); ["rod", "string", "float"].forEach((i) => at(i).remove()); card(Pic("rod"), el("h1.display", L(["You need a rod", "Necesitas una caña"])), el("p", Two("One rod fishes from every pier, for ever.", "Una sola caña sirve en todos los muelles, para siempre.")), Button(T(["See it in the shop", "Verla en la tienda"]), () => app.go("shop", { item: "rod" }, { replace: true }), { wide: true, kind: "main", end: Carrots(150) }), Button(T(["Not now", "Ahora no"]), () => app.back(), { wide: true, kind: "quiet" })); }
  else { start(); pier(); }
}
