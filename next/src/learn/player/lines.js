/* LINES: a short text, translated one sentence at a time. Each sentence carries a few key ideas: a light turns on for each one as she
   writes it, in any order and with other words. Her lines stay on the page and make up her own version.
   item = { title, lines: [{ text, model, lang (of text), to (of the answer) }], count: lines.length,
            live?(k, typed) -> [lit?, …]                 the key ideas so far
            judge(k, typed) -> { ok, close?, html (the model, marked), model? (when several are right: the one she came nearest to), score, missed: [words], title?,
                                 stay?: wait for her, there is something to look at }   html null: hers is the model, nothing to add
            back?: into the language she learns, where "close" isn't right yet
            lead?: a line above the first sentence       tools?(textarea) -> what stands under the box, such as the Spanish letters
            help?(k) -> [{ w, m }]                       words that help
            review?: { check(all her lines, as a list too) -> { score, ok, title, share?: "80% of the words" }, ask?: the question, done(got, score) -> result } she marks herself at the end } */
import { t } from "../../core/i18n.js";
import { h as H } from "./dom.js";

export default {
  render(_, item, x) {
    const { h } = x, L = item.lines, mine = (item.kept || []).slice();
    const lead = item.lead && !mine.length && h("p.pl-lead", {}, x.words(item.lead));
    let k = mine.length, locked = false, end = null;
    const rows = L.map((l) => h("div.pl-ln", {}, h("p.pl-src", { text: l.text, lang: l.lang }), h("p.pl-own", { hidden: true }))), page = h("div.pl-page", {}, h("h2", { text: item.title }), rows);
    const lights = h("div.pl-lights", { "aria-hidden": "true" }), inp = h("textarea.pl-write", { rows: "2", autocomplete: "off", autocapitalize: "sentences", spellcheck: "false", enterkeyhint: "done" }), help = h("div.pl-tipbox"), ask = h("p.pl-ask-l");
    const box = h("div.pl-writebox", {}, lights, inp);
    const light = (on) => { const n = on.length; while (lights.children.length < n) lights.append(h("i")); while (lights.children.length > n) lights.lastChild.remove(); const c = on.filter(Boolean).length; [...lights.children].forEach((e, i) => { const v = i < c; if (v && !e.classList.contains("on")) x.pop(e, 1.7); e.classList.toggle("on", v); }); lights.classList.toggle("all", n > 0 && c === n); };
    let go;
    const open = () => {
      locked = false; end = null; const l = L[k];
      rows.forEach((r, i) => { r.classList.toggle("now", i === k); r.classList.toggle("past", i < k); });
      ask.replaceChildren(x.words(l.to === "es" ? t("Write it in Spanish", "Escríbelo en español") : t("Write it in English", "Escríbelo en inglés")), h("small.pl-n", { text: `${k + 1} / ${L.length}` }));
      inp.value = ""; inp.readOnly = false; inp.lang = l.to; inp.placeholder = l.to === "es" ? "Escribe aquí…" : "Write here…"; box.hidden = false; help.replaceChildren(); light(item.live ? item.live(k, "") : []);
      go = x.main(t("Check", "Revisar"), check, { disabled: true });
      const hs = item.help?.(k) || [];
      x.minor([{ id: "hear", icon: "sound", aria: "Listen", run: () => x.speak(l.hear || (l.lang === x.lang ? l.text : l.model)) }, hs.length && { id: "help", icon: "bulb", label: t("Words that help", "Palabras de ayuda"), run: (b) => { b.remove(); help.replaceChildren(h("div.pl-helpw", {}, hs.map((w) => h("span", {}, h("b", { text: w.w }), " ", w.m)))); x.rise(help.firstChild); } }]);
      if (l.lang !== x.lang) x.minor([hs.length && { id: "help", icon: "bulb", label: t("Words that help", "Palabras de ayuda"), run: (b) => { b.remove(); help.replaceChildren(h("div.pl-helpw", {}, hs.map((w) => h("span", {}, h("b", { text: w.w }), " ", w.m)))); } }]);
      rows[k].scrollIntoView({ block: "nearest" });
      inp.focus({ preventScroll: true });
    };
    async function check() {
      if (locked || !inp.value.trim()) return; locked = true;
      const v = inp.value.trim(), r = item.judge(k, v), row = rows[k], own = row.querySelector(".pl-own"); mine[k] = v; if (r.ok && !r.close) x.hold(); else inp.blur(); inp.readOnly = true;
      box.hidden = true; help.replaceChildren(); x.minor([]);
      own.hidden = false; own.textContent = v; own.lang = L[k].to; x.rise(own, 0, 40);
      const good = r.model || L[k].model, story = r.ok && !r.close && !r.stay ? v : good; // the text that grows on the page is a right one: hers, or the model
      row.classList.add(r.ok && !(item.back && r.close) ? "good" : "soft"); lead?.remove();
      x.tick(r.ok, { at: own, id: item.id + "-" + k });
      if (L[k].lang !== x.lang) x.speak(good);
      const note = r.html == null ? h("i", { hidden: true }) : h("div.pl-model", {}, h("small", {}, x.words(r.title || (r.ok ? r.close ? t("One good way:", "Una buena forma:") : t("One good way:", "Una buena forma:") : t("Here is one way:", "Así se puede decir:")))), h("p", { html: r.html, lang: L[k].to }), r.extra || null);
      row.append(note); x.rise(note, 120); row.scrollIntoView({ block: "nearest", behavior: x.calm() ? "auto" : "smooth" });
      ask.replaceChildren(x.words(r.ok ? r.close ? t("Compare them", "Compáralas") : t("That works!", "¡Muy bien!") : t("Here is a good one", "Así queda bien")));
      const last = k === L.length - 1; let fast = 0;
      end = () => { if (end === null) return; end = null; clearTimeout(fast); note.remove(); own.textContent = story; r.onNext?.(); k++; x.keep(mine.slice()); last ? review() : open(); };
      go = x.main(last ? (item.review ? t("See it all", "Ver todo") : t("Finish", "Terminar")) : t("Next sentence", "Siguiente"), () => end?.());
      if (!r.ok || r.close) go.el.focus({ preventScroll: true });
      if (r.ok && !r.close && !last && !r.extra && !r.stay) fast = setTimeout(async () => { if (!x.dead) end?.(); }, 2600); x.off(() => clearTimeout(fast));
    }
    function review() {
      const R = item.review; rows.forEach((r) => r.classList.remove("now", "past"));
      if (!R) { x.quietly(item.finish(mine)); return x.next(); }
      const res = R.check(mine.join(" "), mine), pct = Math.round(res.score * 100);
      rows.forEach((r, i) => { r.querySelector(".pl-own").textContent = mine[i]; r.append(h("p.pl-was", { html: item.judge(i, mine[i]).html, lang: L[i].to })); });
      page.classList.add("both"); ask.replaceChildren(x.words(res.title), h("small.pl-n", { text: res.share || `${pct}% of the key words` }));
      x.el.append(h("p.pl-eline", {}, x.words(R.ask || t("Other words can be right too. You decide: did you get the meaning?", "Otras palabras también valen. Tú decides: ¿entendiste la idea?"))));
      page.scrollIntoView({ block: "start" }); const stage = x.el.parentElement; if (stage) stage.scrollTop = 0;
      const mark = (got) => { const out = R.done(got, res.score); x.quietly({ ...out, noRetry: true }); x.next(); };
      x.main(t("I got it", "Lo entendí"), () => mark(true)); x.minor([{ id: "notyet", label: t("Not quite", "Todavía no"), run: () => mark(false) }]);
    }
    x.on(inp, "input", () => { x.touched = true; go.enable(!!inp.value.trim()); if (item.live) light(item.live(k, inp.value)); });
    const tools = item.tools?.(inp); if (tools) box.append(tools);
    x.el.append(ask, lead || "", page, box, help);
    mine.forEach((v, i) => { const o = rows[i].querySelector(".pl-own"); o.hidden = false; const r = item.judge(i, v); o.textContent = r.ok && !r.close && !r.stay ? v : r.model || L[i].model; });
    k < L.length ? open() : (box.hidden = true, review());
  }
};
export { H };
