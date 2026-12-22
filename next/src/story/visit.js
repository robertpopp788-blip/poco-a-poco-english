/* A visit to a friend: go("home", { place: "home", visit: id, name }). Their island and cottage are drawn by the places (life/world.js knows whose);
   this makes it a visit: a sign with their name where you arrive, the two of them coming to say hello (unless they're really here: live.js),
   a heart to leave, a present, their cottage to go into and their things to use there, and a note for the guestbook. */
import app from "../core/app.js";
import world from "../world/index.js";
import { el, Button, Icon, words } from "../ui/index.js";
import { friendly } from "../life/world.js";
import { meet, wait, strolling } from "./first.js";
import { blocked } from "./notes.js";

const t = app.t; let me = null, sent = new Map(); // friend -> the day she left a heart
const oops = (e) => app.toast(e?.readOnly ? t("Not in the preview: nothing is sent from here.", "En la vista previa no se manda nada.") : t("Couldn't connect. Try again.", "No se pudo conectar. Inténtalo de nuevo."));
export const visiting = () => { const p = app.current()?.params; return app.current()?.name === "home" && p?.visit ? { id: p.visit, name: String(p.name || "").slice(0, 40) } : null; };

export function stop() { me?.end(); }
export async function start(place) {
  const was = me?.id; stop(); if (place !== "home" && place !== "house") return;
  const v = visiting(); if (!v) return;
  const run = me = { id: v.id, off: [], end() { if (me === run) me = null; run.over = true; run.off.forEach((f) => f()); run.host?.remove(); run.pet?.remove(); } };
  const { names } = await import("./notes.js"); v.name ||= (await names().catch(() => null))?.get?.(v.id) || ""; if (run.over) return;
  const who = v.name || t("Your friend", "Tu amistad").main, first = who.split(" ")[0], add = (o) => run.off.push(world.add({ place, ...o }));
  run.off.push(world.on("close", run.end), app.on("screen", ({ name, params }) => { if (name === "home" && params?.visit !== v.id) run.end(); else see(); }), app.on("talk", () => see()), app.on("photo", () => see()));
  const done = () => sent.get(v.id) === app.today();

  /* the heart, always in reach; one a day */
  const heart = async () => {
    if (done()) return; const b = run.heart; b.disabled = true;
    try {
      const ok = await (await app.cloud.api()).isl.send(v.id, "heart"); sent.set(v.id, app.today());
      app.toast(ok ? t("Heart sent", "Corazón enviado") : t("One heart a day. Tomorrow again!", "Un corazón al día. ¡Mañana otro!"), { icon: "heart" });
      if (ok) { world.actor("player")?.play?.("wave"); const a = there(); if (a) { a.face("player"); a.play("cheer"); world.engine?.live && import("./social.js").then((s) => s.face(a.id, "heart")); } }
    } catch (e) { b.disabled = false; return oops(e); }
    look(); setTimeout(() => run.heart.remove(), 2600);
  };
  run.heart = el("button.press.visit-b", { type: "button", onclick: heart }); if (!done() && !blocked(v.id)) document.body.append(run.heart); run.off.push(() => run.heart.remove());
  const look = () => { run.heart.replaceChildren(Icon(done() ? "check" : "heart"), el("span", words(done() ? t("Heart sent", "Corazón enviado") : t("Send a heart", "Mandar un corazón")))); run.heart.disabled = done(); };
  const see = () => { run.heart.hidden = !strolling() || blocked(v.id); }; look(); see(); run.off.push(every(see));

  if (place === "home") {
    add({ id: "visit:cottage", at: "cottage", radius: 1.7, hit: "bld_cottage", icon: "home", priority: 2, label: () => t(`${first}'s cottage`, `La casita de ${first}`), action: () => t("Go in", "Entrar"), run: () => world.open("house", { visit: v.id }) });
    sign(run, who).catch((e) => console.warn("sign", e));
  } else add({ id: "visit:book", at: "window", radius: 1.5, icon: "pencil", priority: 1, label: () => t("Guestbook", "Libro de visitas"), action: () => t("Leave a note", "Deja un recado"), run: () => app.go("mailbox", { owner: v.id, name: v.name }) });
  if (world.flat || !world.engine?.live) return;

  /* the two of them */
  const live = () => app.friendsHere?.().find((f) => f.id === v.id), there = () => live()?.actor || (run.host?.gone ? null : run.host), e = world.engine, spot = e.spots[place === "home" ? "cottage" : "middle"]?.at || e.player.at;
  for (let i = 0; i < 12 && !run.over && !friendly()?.eco; i++) await wait(250);
  await wait(500); if (run.over || live() || blocked(v.id)) return;
  const wear = friendly()?.eco?.wear || {}, at = e.nav.nearest(spot[0] + 1.3, spot[1] + .8, spot) || spot;
  run.host = e.addActor("host", { make: () => world.models.make("player", { look: { p: wear.p, pk: wear.pk, wear } }), at, face: "player", name: first }); run.host.home = "player";
  run.pet = e.addActor("hostpet", { model: wear.pk || "bunny", wear: wear.pet, at: e.nav.nearest(at[0] + .9, at[1] + .4, at) || at, solid: false, walk: 4.1, run: 7.6 }); run.pet.follow("host", { gap: 1.2 });
  add({ id: "visit:host", at: "host", radius: 1.8, icon: "gift", priority: .5, label: first, action: () => t("Give a present", "Dar un regalo"), when: () => !!run.host?.model && !run.host.gone, run: async () => { try { const [api, P] = [await app.cloud.api(), await import("../screens/people.js")]; await app.needEco(); P.give(api, { user_id: v.id, name: v.name }); } catch (x) { oops(x); } } });
  run.off.push(every(() => { if (live() || blocked(v.id)) { run.host?.remove(); run.pet?.remove(); } }));
  while (!run.over && !(strolling() && run.host.model)) await wait(200);
  if (run.over || run.host.gone) return; await meet(run.host); if (run.over || run.host.gone) return;
  if (!app.calm()) run.host.play("wave");
  world.say("host", place === "house" ? t("Sit down, try things! It's all for you too.", "Siéntate, prueba las cosas. También son para ti.") : was === v.id ? t("Out in the sun again!", "¡Otra vez al sol!") : t("Welcome! Have a look around, and come into the cottage.", app.gx("¡Bienvenid{o|a}! Date una vuelta y pasa a la casita.")), { ms: 6500, name: first, wait: true });
}
const every = (fn) => { const i = setInterval(fn, 900); return () => clearInterval(i); };

/* A wooden sign with whose island it is, beside the way up from where she arrives. */
async function sign(run, who) {
  const e = world.engine, c = e?.ctx; if (!c) return; const T = await import("three"); if (run.over || e.ctx !== c) return;
  const s = e.spots.start?.at || e.player.at, at = [[2, -1.4], [-2, -1.4], [2.4, .2], [-2.4, .2], [1.6, -2.6], [-1.6, -2.6]].map(([x, z]) => [s[0] + x, s[1] + z]).find((p) => e.nav.free(...p, .5)); if (!at) return;
  const W = 512, H = 200, cv = document.createElement("canvas"), g = cv.getContext("2d"); cv.width = W; cv.height = H; await document.fonts?.ready;
  g.fillStyle = "#c98f55"; g.fillRect(0, 0, W, H); g.fillStyle = "#dba66c"; g.fillRect(0, 0, W, 96); g.fillStyle = "#b57c44"; g.fillRect(0, 96, W, 6);
  const fam = getComputedStyle(document.body).getPropertyValue("--font-big") || "sans-serif", put = (text, y, size) => { do g.font = `900 ${size}px ${fam}`; while (g.measureText(text).width > W - 44 && (size -= 3) > 18); g.fillText(text, W / 2, y); };
  g.fillStyle = "#4a230c"; g.textAlign = "center"; g.textBaseline = "middle"; put(app.side === "es" ? "La isla de" : who + (/s$/i.test(who) ? "’" : "’s"), 56, 100); put(app.side === "es" ? who : "island", 146, 94);
  const map = new T.CanvasTexture(cv); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
  const board = new T.Group(), box = (w, h, d, x, y, z, m) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); board.add(b); return b; }, wood = c.material({ kind: "matte", color: "#9a6537" });
  box(.11, 1.35, .11, -.62, .62, 0, wood); box(.11, 1.35, .11, .62, .62, 0, wood); box(1.7, .7, .07, 0, 1.02, .05, wood);
  const face = new T.Mesh(new T.PlaneGeometry(1.62, .63), c.material({ kind: "matte", color: "#ffffff", map })); face.position.set(0, 1.02, .09); board.add(face);
  board.position.set(at[0], c.height(...at) || 0, at[1]); board.scale.setScalar(1.35); board.rotation.y = at[0] > s[0] ? -.22 : .22; c.root.add(c.paint(board)); c.block("visit:sign", [[at[0], at[1], .55]]); c.dirty();
  run.off.push(() => { board.removeFromParent(); map.dispose(); if (e.ctx === c) { c.block("visit:sign", null); c.dirty(); } });
}
