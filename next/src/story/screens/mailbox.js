/* The mailbox on the home island: letters from friends and neighbors, and the guestbook. On a friend's island: sign the guestbook, or
   leave a letter only they can read.   mailbox { owner?, name? } */
import app from "../../core/app.js";
import { el, Page, List, Tabs, Button, Sheet, IconButton, ask, addIcons, words } from "../../ui/index.js";
import { person } from "../people.js";
import * as H from "../hearts.js";
import * as V from "../voice.js";
import * as N from "../notes.js";
import { face } from "../bar.js";
import "../story.css";
addIcons({ trash: '<path class="d" d="M6 8h12l-1 13H7z"/><path d="M4 7h16M9.5 7V4h5v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/>' });
const t = app.t, day = (at) => new Date(at).toLocaleDateString("en-US", { month: "short", day: "numeric" });

export default async function (root, params, ctx) {
  const me = N.me(), owner = params.owner && params.owner !== me ? params.owner : null, sides = ["en", "es", "geo"]; await Promise.all(sides.map((s) => V.load(s).catch(() => {})));
  let who = new Map(); const nameOf = (id) => (id === me ? t("You", "Tú") : who.get(id) || t("A friend", "Una amistad")), wrong = (e) => app.toast(e?.readOnly ? t("The preview can't write to your account.", "La vista previa no puede escribir en tu cuenta.") : t("That didn't work. Try again in a while.", "No funcionó. Intenta más tarde."));
  const got = me ? N.names().then((m) => { who = m; }).catch(() => {}) : Promise.resolve();
  const away = (n, li) => IconButton("trash", "Delete", async () => { if (!await ask(t("Delete this?", "¿Borrar esto?"), { yes: t("Delete", "Borrar"), danger: true })) return; try { await N.remove(n.id); li().remove(); } catch (e) { wrong(e); } }, { kind: "bare" });
  const entry = (n) => { const li = el("li.note", el("div", el("p", n.body), el("small", `${n.mine ? "You" : words2(nameOf(n.author))}, ${day(n.at)}`)), (n.mine || !owner) && away(n, () => li)); return li; };
  const words2 = (x) => x.main || x;
  /* What is there, or why it isn't. */
  function fill(box, kind, none) {
    box.replaceChildren(el("p.dim", words(t("One moment…", "Un momento…"))));
    got.then(() => N.list(owner || me, kind)).then((l) => { box.replaceChildren(l.length ? el("ul.notes", l.map(entry)) : el("p.dim", words(none))); if (kind === "mail" && !owner && l.some((n) => !n.read)) N.markRead().catch(() => {}); })
      .catch(() => box.replaceChildren(el("p.dim", words(t("The mail isn't here yet. Try again when you're online.", "El correo aún no llega. Intenta cuando tengas conexión.")))));
  }
  function pen(kind, box, none) {
    const max = kind === "mail" ? N.MAIL : N.GUEST, inp = el("textarea.input", { maxlength: String(max), rows: kind === "mail" ? "4" : "2", "aria-label": kind === "mail" ? "Your letter" : "Your line", placeholder: kind === "mail" ? "Dear friend…" : "I was here!" });
    return el("form.pen", { onsubmit: async (e) => { e.preventDefault(); if (!N.tidy(inp.value, max)) return inp.focus(); try { await N.write(owner, kind, inp.value); inp.value = ""; app.toast(kind === "mail" ? t("Your letter is in the mailbox.", "Tu carta está en el buzón.") : t("Signed!", "¡Firmado!"), { icon: "letter" }); fill(box, kind, none); } catch (x) { wrong(x); } } }, inp, Button(kind === "mail" ? t("Send the letter", "Enviar la carta") : t("Sign the book", "Firmar el libro"), null, { type: "submit", icon: "send" }));
  }
  const open = (m) => { const l = V.letter(m); if (!m.read) { m.read = true; app.save(); } Sheet(el("div.letter", face(m.from), el("p", l.main), l.help && el("p.dim", { lang: app.side === "es" ? "en" : "es" }, l.help)), { title: person(m.from)?.name, width: 520 }).done.then(() => draw()); };
  const book = (p) => { const box = el("div"), none = owner ? t("Nobody has signed yet. Be the first!", "Nadie ha firmado. ¡Sé la primera persona!") : t("Friends who visit can sign here.", "Las amistades que te visiten pueden firmar aquí."); p.append(...[owner && pen("guest", box, none), box].filter(Boolean)); fill(box, "guest", none); };
  const mail = (p) => {
    if (owner) { const box = el("div"), none = t("Only the two of you can read these.", "Solo ustedes dos pueden leerlas."); p.append(pen("mail", box, none), box); return fill(box, "mail", none); }
    const near = H.letters().filter((m) => person(m.from)).slice().reverse(), box = el("div");
    p.append(...[near.length && List(near.map((m) => ({ icon: "letter", hue: m.read ? 5 : 2, title: person(m.from).name, sub: m.read ? "" : t("Not read yet", "Sin leer"), end: m.date ? day(m.date + "T12:00") : "", onTap: () => open(m) }))), !near.length && !me && el("p.lead", words(t("No letters yet. Good friends write.", "Aún no hay cartas. Las buenas amistades escriben."))), box].filter(Boolean));
    if (me) fill(box, "mail", t("No letters from friends yet.", "Aún no hay cartas de tus amistades."));
  };
  const tabs = [{ id: "mail", title: owner ? t("A letter", "Una carta") : t("Letters", "Cartas"), draw: mail }, { id: "book", title: t("Guestbook", "Libro de visitas"), draw: book }];
  if (owner) tabs.reverse();
  const draw = () => root.replaceChildren(Page({ title: owner ? t(`${params.name || "Your friend"}'s mailbox`, `El buzón de ${params.name || "tu amistad"}`) : t("Mailbox", "Buzón"), back: app.back, class: "story" }, me || owner ? Tabs(tabs) : (() => { const d = el("div"); mail(d); return d; })()));
  draw(); ctx.on?.("state", draw);
}
