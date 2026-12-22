/* My words: everything named or touched on the islands, in the language being learned. A tap says it. */
import app from "../../core/app.js";
import { el, Button, Page, Pick } from "../../ui/index.js";
import { label, word, memId } from "./words.js";
import * as K from "./keep.js";
import * as M from "../memory/index.js";
import { Tag } from "./tags.js";
import "./nameit.css";

export default function (root, params, ctx) {
  const t = app.t, learn = K.learn(), st = K.state(), items = M.mem().items, big = (k) => label(k, learn).big.replace(/^(el|la|los|las) /, "");
  const all = [...new Set([...Object.keys(st.right).filter((x) => x.startsWith(learn + ":")).map((x) => x.slice(3)), ...Object.keys(st.seen)])].filter(word), mine = all.filter(K.named), met = all.filter((k) => !K.named(k));
  let by = "abc"; const list = el("div"), keep = (k) => M.helpings.keepsFor(items[memId(k, learn)]) || 0;
  const rows = (ks, cls = "") => el("ul.nm-list", { class: cls }, ks.map((k) => el("li", el("button", { type: "button", "aria-label": `${label(k, learn).big}, ${label(k, learn).small}. Hear it`, onclick: () => K.say(k) }, Tag(k, learn, { help: true })))));
  const draw = () => list.replaceChildren(rows([...mine].sort(by === "abc" ? (a, b) => big(a).localeCompare(big(b), learn) : (a, b) => keep(a) - keep(b))));
  draw();
  root.append(Page({ title: t("My words", "Mis palabras"), sub: mine.length ? `${mine.length} ${mine.length === 1 ? "thing" : "things"} you can name` : null, back: app.back, wide: true, class: "nm-words", foot: Button(t(mine.length ? "Name more things" : "Name things", "Nombrar cosas"), () => (app.go("nameit", {}, { replace: true })), { wide: true, icon: "tag" }) },
    mine.length ? [mine.length > 8 && Pick([{ id: "abc", title: t("A to Z", "De la A a la Z") }, { id: "weak", title: t("Fading first", "Las que se van") }], by, (v) => { by = v; draw(); }, { label: "Order" }), list] : el("p.lead", t("Touch things on the island and name them. They are kept here.", "Toca cosas de la isla y nómbralas. Aquí se guardan.")),
    met.length ? el("section", el("h2.title", t("Heard, not named yet", "Oídas, sin nombrar")), rows(met.sort((a, b) => big(a).localeCompare(big(b), learn)), "new")) : null));
  return () => K.hush();
}
