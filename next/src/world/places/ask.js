/* One small question in a sheet. Resolves with true, false, or null when she closed it first. One tap answers; a miss costs nothing. */
import { el, Button, Sheet } from "../../ui/index.js";
import "./trip.css";
export function ask(app, q, { title, next = app.t("Done", "Listo"), praise = "That's it", miss = (right) => "It's " + right } = {}) {
  return new Promise((done) => {
    let ok = null, sheet; const pic = (src, c = "") => el("img.riddle-pic", { src: app.asset(src), alt: "", class: c });
    const all = el("div.riddle-all"), end = el("div", { "aria-live": "polite" });
    const answer = (o, b) => {
      if (ok !== null) return; ok = o === q.right;
      for (const x of all.children) { x.dataset.is = x.dataset.o === q.right ? "right" : x === b ? "wrong" : "other"; x.setAttribute("aria-disabled", "true"); }
      const a = q.after, go = Button(next, () => sheet.close(ok));
      end.replaceChildren(el("div.riddle-end", a.pic && pic(a.pic), el("div", el("b", ok ? praise : miss(q.right)), ok && a.head !== praise && el("div", a.head), a.text && el("div", a.text)),
        a.table && el("table", a.table.map((r) => el("tr", r.map((c) => el("td", c))))), go));
      go.focus({ preventScroll: true }); go.scrollIntoView({ block: "nearest" });
    };
    all.append(...q.options.map((o) => { const b = Button(o, () => answer(o, b), { kind: "soft", "data-o": o }); return b; }));
    sheet = Sheet(el("div.riddle", q.flag && pic(q.flag, "flag"), el("p.riddle-clue", q.clue, q.help && el("small", q.help)), all, end), { title });
    sheet.done.then(() => done(ok));
  });
}
/* What was done today, kept in the save: { walk: {...}, flag: "Kenya" }. Tomorrow it starts empty; the best quiz score stays. */
export function today(app) {
  const S = app.S, day = app.today(); if (!S) return { day };
  const n = (S.next = S.next || {}); if (n.places?.day !== day) n.places = { best: n.places?.best || 0, day };
  return n.places;
}
