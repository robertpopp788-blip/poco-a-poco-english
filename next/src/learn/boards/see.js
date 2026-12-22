/* The "boards" screen: the words of a board, to look at and hear before playing: { id: "b1", n: 2, hard }. A card says itself when it is
   pressed. Without n it opens the shelf of boards on the Learn screen. */
import { app, el, t, asset, say, sayWord, Button, Page, Icon } from "./deps.js";
import { byId, ref, artOf, blank } from "./words.js";
import { theme } from "../../screens/shelves.js";
import "./see.css";

export default async function (root, params, ctx) {
  if (!params.n) return app.go("learn", { shelf: params.id }, { replace: true });
  await app.content.load(app.side); if (ctx.signal.aborted) return;
  const B = byId(params.id, params.n), es = app.side === "es", lang = es ? "es" : "en", art = (w) => (es && w.pos === "noun" && artOf(w) ? artOf(w) + " " : "");
  const hear = (w, b) => { const x = art(w) + w.en, ex = w.ex ? w.ex.replace("___", w.en) : ""; if (w.pic) sayWord(w.en, ex); else say(ex ? `${x}. ${ex}` : x); b.classList.add("heard"); };
  const card = (w) => { const b = el("button.see", { type: "button", onclick: () => hear(w, b) }, w.pic && el("img", { src: asset(w.pic), alt: "", loading: "lazy" }), el("span.w", el("b", { lang }, art(w) + w.en), el("span.m", { lang: es ? "en" : "es" }, w.es), w.ex && el("small", { lang, html: blank(w, true) })), el("i", { "aria-hidden": "true" }, Icon("sound"))); return b; };
  root.append(Page({ title: `${B.key.toUpperCase()} ${theme(B, app.side)[0]}`, sub: t("Tap one to hear it.", "Toca una para oírla."), back: () => app.back(), wide: true,
    foot: Button(t("Play the board", "Jugar el tablero"), () => app.go("board", { ...ref(B), mode: "tap", hard: !!params.hard }, { replace: true }), { wide: true, icon: "play", id: "play" }) }, el("div.see-grid", { class: B.list.some((w) => w.pic) ? "pics" : "" }, B.list.map(card))));
}
