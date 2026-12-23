/* Photo mode: the camera is hers. Drag to look around, pinch or scroll to come closer, pick a pose and a look, press the button.
   Every photo goes into the album (album.js) and can be saved on the device. The looks are v90's, different on each island. */
import app from "../core/app.js";
import world from "../world/index.js";
import { el, Icon, IconButton, Button, Sheet, words } from "../ui/index.js";
import data from "../../../world/src/life/data/socialPhoto.json";
import { layer } from "../core/layers.js";
import * as A from "./album.js";
import * as M from "./moves.js";

const { FILTERS, LOOKS, PLACE } = data, POSES = ["wave", "cheer", "dance", "bow", "laugh", "point", "spin", "sit", "sleep"], t = app.t;
const css = (f) => FILTERS[f][2].map(([k, v]) => `${k}(${k === "hue-rotate" ? v + "deg" : v})`).join(" ") || "none";
export const placeName = (p = world.place) => t(...(PLACE[p] || PLACE.home));
let open = null;
export const active = () => !!open;

export function photo() {
  const e = world.engine; if (open || !e?.live) return;
  const here = world.place, looks = ["natural", ...(LOOKS[here] || LOOKS.home), "mono"], p = world.actor("player"); let look = "natural", frame = false, busy = false;
  const cam = { yaw: e.rig.heading * 180 / Math.PI, pitch: 11, dist: 5.2 }, min = 2.6, max = 15;
  const aim = (ms = 90) => { const pet = world.actor("pet"), [x, z] = p.at, near = pet && Math.hypot(pet.at[0] - x, pet.at[1] - z) < 2.4, at = near ? [x * .7 + pet.at[0] * .3, z * .7 + pet.at[1] * .3] : [x, z]; world.look({ at, dist: cam.dist, pitch: cam.pitch, yaw: cam.yaw, lift: .1 + cam.dist * .012, with: ["pet", ...(app.friendsHere?.() || []).map((f) => f.actor?.id)], ms: app.calm() ? 1 : ms }); };
  const turn = () => { const a = cam.yaw * Math.PI / 180, [x, z] = p.at; p.face([x + Math.sin(a) * 4, z + Math.cos(a) * 4]); const pet = world.actor("pet"); if (pet) { const [u, w] = pet.at; pet.follow(null); // beside her, not in front
      const s = [x + Math.cos(a) * 1.05, z - Math.sin(a) * 1.05], q = e.nav.free(...s, .25) ? s : [x - Math.cos(a) * 1.05, z + Math.sin(a) * 1.05]; if (Math.hypot(u - q[0], w - q[1]) > .3) pet.walkTo(q, { face: [q[0] + Math.sin(a) * 4, q[1] + Math.cos(a) * 4] }); else pet.face([u + Math.sin(a) * 4, w + Math.cos(a) * 4]); } };
  const chip = (id, label, on, run) => el("button.press.cam-c", { type: "button", "aria-pressed": String(on), "data-k": id, onclick: run }, words(label));

  const view = el("div.cam-view", { "aria-hidden": "true" }), flash = el("div.cam-flash");
  const poses = el("div.cam-row", { role: "group", "aria-label": "Poses" }, POSES.map((k) => { const m = M.MOVES.find((x) => x[0] === k); return chip(k, t(m[1], m[2]), false, () => { turn(); M.play(k); }); }));
  const filters = el("div.cam-row", { role: "group", "aria-label": "Looks" }, looks.map((k) => chip(k, t(...FILTERS[k]), k === look, () => { look = k; press(filters, k); e.canvas.style.filter = css(k); })));
  const press = (row, k) => [...row.children].forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.k === k)));
  const frameB = el("button.press.cam-c.cam-side", { type: "button", "aria-pressed": "false", onclick: () => { frame = !frame; frameB.setAttribute("aria-pressed", String(frame)); view.classList.toggle("framed", frame); } }, words(t("Frame", "Marco")));
  const shutter = el("button.press.cam-shot", { type: "button", "aria-label": "Take the photo", onclick: snap }, Icon("camera"));
  const albumB = el("button.press.cam-c.cam-side", { type: "button", onclick: () => { close(); app.go("album"); } }, words(t("Album", "Álbum")));
  const panel = el("div.cam-panel", poses, filters, el("div.cam-go", frameB, shutter, albumB));
  const box = el("section.cam", { role: "dialog", "aria-label": "Photo mode", tabindex: "-1" }, view, flash, IconButton("close", "Close photo mode", () => close(), { kind: "night", class: "cam-x" }), panel);
  const fit = () => { const r = panel.getBoundingClientRect(); view.style.marginBottom = innerWidth >= 900 && innerWidth > innerHeight ? innerHeight - r.top + 14 + "px" : ""; world.cover("photo", { bottom: innerHeight - r.top, left: 0 }); };

  /* drag, pinch, wheel, arrow keys */
  const fingers = new Map(); let gap = 0;
  view.style.pointerEvents = "auto";
  view.addEventListener("pointerdown", (x) => { view.setPointerCapture(x.pointerId); fingers.set(x.pointerId, [x.clientX, x.clientY]); gap = 0; });
  view.addEventListener("pointermove", (x) => {
    const was = fingers.get(x.pointerId); if (!was) return; fingers.set(x.pointerId, [x.clientX, x.clientY]);
    if (fingers.size > 1) { const [a, b] = [...fingers.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) zoom(gap / d); gap = d; return; }
    cam.yaw -= (x.clientX - was[0]) * .38; tilt((x.clientY - was[1]) * .2);
  });
  const up = (x) => { fingers.delete(x.pointerId); gap = 0; }; view.addEventListener("pointerup", up); view.addEventListener("pointercancel", up);
  const tilt = (d) => { cam.pitch = Math.max(2, Math.min(62, cam.pitch + d)); aim(); }, zoom = (k) => { cam.dist = Math.max(min, Math.min(max, cam.dist * k)); aim(); };
  view.addEventListener("wheel", (x) => { x.preventDefault(); zoom(Math.exp(x.deltaY * .0012)); }, { passive: false });
  const keys = (x) => {
    const k = x.key; if (document.querySelector("dialog[open]")) return;
    if (k === "Escape") close(); else if (k === "ArrowLeft") { cam.yaw -= 7; aim(); } else if (k === "ArrowRight") { cam.yaw += 7; aim(); } else if (k === "ArrowUp") tilt(4); else if (k === "ArrowDown") tilt(-4); else if (k === "+" || k === "=") zoom(.88); else if (k === "-") zoom(1.14);
    else return void (x.key === "Tab" || x.target.closest?.("button") ? 0 : x.stopPropagation());
    x.preventDefault(); x.stopPropagation();
  };

  /* what the view shows is what the photo shows */
  async function snap() {
    if (busy) return; busy = true;
    const r = view.getBoundingClientRect(), c = e.canvas.getBoundingClientRect(), url = world.photo();
    if (!app.calm()) flash.animate([{ opacity: .9 }, { opacity: 0 }], { duration: 320 });
    const img = new Image(); img.src = url; await img.decode();
    const k = img.width / c.width, cv = develop(img, [(r.left - c.left) * k, (r.top - c.top) * k, r.width * k, r.height * k], look, frame && `${placeName().main || placeName()} · ${new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" })}`);
    const names = friends(), pic = await A.add(cv, { place: here, filter: look, names }); busy = false; result(pic, cv);
  }
  const friends = () => app.friendsHere?.().map((f) => f.name) || [];
  function result(pic, cv) {
    const d = Sheet(el("div.cam-done", el("img", { src: cv.toDataURL("image/jpeg", .9), alt: "Your photo" })), { title: t("In your album!", "¡En tu álbum!"), width: 560,
      foot: el("div.cam-foot", Button(t("Another one", "Otra más"), () => d.close(), { icon: "camera", wide: true }), Button(t("Save on this device", "Guardar en este equipo"), () => A.keep(pic.id), { kind: "soft", icon: "down", wide: true })) });
  }
  function close() {
    if (!open) return; open = null; off.forEach((f) => f()); e.canvas.style.filter = ""; M.rest(p); M.rest(world.actor("pet")); world.actor("pet")?.follow("player", { gap: 1.25 });
    world.look(null); world.freeze(false); world.cover("photo", null); box.remove(); document.body.classList.remove("camera"); app.emit("view", {}); app.emit("photo", { open: false });
  }
  open = { close };
  addEventListener("keydown", keys, true); addEventListener("resize", fit);
  const off = [() => removeEventListener("keydown", keys, true), () => removeEventListener("resize", fit), world.on("close", close), app.on("screen", close), layer(close)]; // Back closes the camera first
  document.body.classList.add("camera"); document.body.append(box); world.freeze(true); world.hush(); app.emit("photo", { open: true });
  turn(); fit(); aim(600); box.focus({ preventScroll: true });
}

/* The picture itself: the part in the view, the look, and a paper frame in the island's colours. */
export function develop(img, [x, y, w, h], look, text) {
  const cv = document.createElement("canvas"), W = cv.width = Math.min(1600, Math.round(w)), H = cv.height = Math.round(h * W / w), c = cv.getContext("2d");
  c.imageSmoothingQuality = "high"; c.filter = css(look); c.drawImage(img, x, y, w, h, 0, 0, W, H);
  if (look !== "natural" && c.filter === undefined) tint(c, W, H, look); // Safari draws without canvas filters
  if (!text) return cv;
  const s = getComputedStyle(document.documentElement), v = (n) => s.getPropertyValue(n).trim(), pad = Math.round(W * .045), foot = Math.round(W * .13), out = document.createElement("canvas"), o = out.getContext("2d");
  out.width = W + pad * 2; out.height = H + pad + foot; o.fillStyle = v("--paper") || "#fffaf3"; o.fillRect(0, 0, out.width, out.height); o.drawImage(cv, pad, pad);
  o.fillStyle = v("--ink") || "#56344a"; o.textAlign = "center"; o.textBaseline = "middle"; o.font = `900 ${Math.round(foot * .42)}px ${v("--font-big") || "sans-serif"}`; o.fillText(text, out.width / 2, H + pad + foot * .52, W); return out;
}
/* The same looks by hand: each is a chain of colour matrices. */
function tint(c, w, h, look) {
  const d = c.getImageData(0, 0, w, h), px = d.data;
  for (const [f, a] of FILTERS[look][2]) {
    const m = matrix(f, a); for (let i = 0; i < px.length; i += 4) { const r = px[i], g = px[i + 1], b = px[i + 2]; for (let k = 0; k < 3; k++) px[i + k] = m[k][0] * r + m[k][1] * g + m[k][2] * b + m[k][3] * 255; }
  }
  c.putImageData(d, 0, 0);
}
function matrix(f, a) {
  const L = [.2126, .7152, .0722], mix = (rows, k) => rows.map((r, i) => [...r.map((v, j) => v * k + (i === j ? 1 - k : 0)), 0]);
  if (f === "grayscale") return mix([L, L, L], a);
  if (f === "sepia") return mix([[.393, .769, .189], [.349, .686, .168], [.272, .534, .131]], a);
  if (f === "saturate") return mix([L, L, L], 1 - a);
  if (f === "brightness") return [[a, 0, 0, 0], [0, a, 0, 0], [0, 0, a, 0]];
  if (f === "contrast") return [[a, 0, 0, .5 - .5 * a], [0, a, 0, .5 - .5 * a], [0, 0, a, .5 - .5 * a]];
  const r = a * Math.PI / 180, C = Math.cos(r), S = Math.sin(r);
  return [[.213 + C * .787 - S * .213, .715 - C * .715 - S * .715, .072 - C * .072 + S * .928, 0], [.213 - C * .213 + S * .143, .715 + C * .285 + S * .14, .072 - C * .072 - S * .283, 0], [.213 - C * .213 - S * .787, .715 - C * .715 + S * .715, .072 + C * .928 + S * .072, 0]];
}
