/* The album: her last 24 photos. One opens big; save it on the device, or let it go. */
import app from "../../core/app.js";
import { el, Page, Button, IconButton, Sheet, ask, words } from "../../ui/index.js";
import * as A from "../album.js";
import world from "../../world/index.js";
import data from "../../../../world/src/life/data/socialPhoto.json";
import "../story.css";
const t = app.t, when = (p, o = { month: "short", day: "numeric" }) => new Date(p.at).toLocaleDateString("en-US", o), place = (p) => data.PLACE[p.place]?.[0] || "", also = (p) => (p.with?.length ? ` with ${p.with.join(", ")}` : "");
export default function (root, params, ctx) {
  const shoot = async () => { await app.go("home", { walk: true }); for (let i = 0; i < 40 && !world.engine?.live; i++) await new Promise((r) => setTimeout(r, 200)); (await import("../photo.js")).photo(); };
  const take = world.flat ? null : Button(t("Take a photo", "Tomar una foto"), shoot, { icon: "camera", wide: true });
  const draw = () => { const l = A.list(); root.replaceChildren(Page({ title: t("Album", "Álbum"), sub: l.length ? t(`${l.length} of ${A.MAX} photos`, `${l.length} de ${A.MAX} fotos`) : null, back: app.back, class: "story", foot: take },
    l.length ? el("div.alb", l.map((p, i) => el("button", { type: "button", style: { rotate: `${[-1.6, 1.1, -.6, 1.8][i % 4]}deg` }, onclick: () => one(p), "aria-label": `Photo, ${place(p)}${also(p)}, ${when(p)}` }, el("img", { src: p.thumb, alt: "" }), el("span", when(p))))) : el("p.lead", words(t("No photos yet. The islands are pretty at sunset.", "Aún no hay fotos. Las islas se ven lindas al atardecer."))),
    l.length === A.MAX ? el("p.dim", words(t("The album is full: a new photo takes the place of the oldest one. Save the ones you love.", "El álbum está lleno: cada foto nueva reemplaza a la más vieja. Guarda las que más te gusten."))) : "")); };
  async function one(p) {
    const img = el("img", { src: p.thumb, alt: "Photo" }); let url = "";
    const d = Sheet(el("div.cam-done", img), { title: place(p) || t("Photo", "Foto"), sub: when(p, { weekday: "long", month: "long", day: "numeric" }) + also(p), width: 640, foot: el("div.cam-foot",
      Button(t("Save on this device", "Guardar en este equipo"), () => A.keep(p.id), { icon: "down", wide: true }), Button(t("Delete", "Borrar"), async () => { if (await ask(t("Delete this photo?", "¿Borrar esta foto?"), { yes: t("Delete", "Borrar"), no: t("Keep it", "Conservarla"), danger: true })) { await A.remove(p.id); d.close(); draw(); } }, { kind: "quiet", icon: "trash", wide: true })) });
    d.done.then(() => url && URL.revokeObjectURL(url)); const b = await A.file(p.id); if (b) img.src = url = URL.createObjectURL(b);
  }
  draw(); ctx.on("state", draw);
}
