/* Named so far, on Geography Island: the presidents, flags, capitals, landmarks and places she has named there. A tap says it. */
import app from "../../core/app.js";
import { el, Button, Page, Pill } from "../../ui/index.js";
import * as M from "../memory/index.js";
import { drawing, SIGHTS } from "./sights.js";
import { PLACES } from "./places.js";
import { kept, speak } from "./geo.js";
import "./nameit.css";

const GROUP = [["pres", "Presidents"], ["flag", "Flags"], ["cap", "Capitals"], ["sight", "Landmarks"], ["place", "On the island"]];
export default async function (root) {
  await app.content.load("geo"); const items = M.catalog("geo").items, by = {};
  for (const id of Object.keys(kept().right)) {
    const it = items[id], s = id.startsWith("s:") && SIGHTS.find((x) => x.id === id.slice(2)), p = id.startsWith("p:") && PLACES[id.slice(2)];
    const row = it ? [it.kind, it.answer, it.kind === "flag" ? "" : it.kind === "cap" ? it.prompt : it.prompt, it.img] : s ? ["sight", s.name, s.where, null, s] : p ? ["place", p[0], ""] : null; if (row) (by[row[0]] ||= []).push(row);
  }
  const n = Object.values(by).flat().length;
  root.append(Page({ title: "My list", sub: n ? `${n} named so far` : null, back: app.back, wide: true, class: "nm-words", foot: Button(n ? "Name more" : "Name some", () => app.go("nameit", {}, { replace: true }), { wide: true, icon: "tag" }) },
    n ? GROUP.filter(([k]) => by[k]).map(([k, title]) => el("section", el("div.nm-named-h", el("h2.title", title), Pill(null, String(by[k].length))), el("ul.nm-named", by[k].sort((a, b) => a[1].localeCompare(b[1])).map(([, name, small, img, s]) => el("li", el("button.press", { type: "button", "aria-label": `${name}. Hear it`, onclick: () => speak(name) }, s ? el("span.nm-mini", { html: drawing(s) }) : img && el("img.nm-mini", { src: img, alt: "", class: k, loading: "lazy" }), el("span", el("b", name), small && el("small", small))))))))
      : el("p.lead", "Name statues, flags, capitals and landmarks on the island. They are kept here.")));
  return () => globalThis.speechSynthesis?.cancel?.();
}
