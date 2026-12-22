/* LINES: a short text, translated one sentence at a time. Each sentence carries a few key ideas: a light turns on for each one as she
   writes it, in any order and with other words. Her lines stay on the page and make up her own version.
   item = { title, lines: [{ text, model, lang (of text), to (of the answer) }], count: lines.length,
            live?(k, typed) -> [lit?, …]                 the key ideas so far
            judge(k, typed) -> { ok, close?, html (the model, marked; null: hers is the model, nothing to add), score,
                                 right?: does it say the same? (ok, unless told; into the language she learns "close" isn't right yet)
                                 mine?: her line, marked      say?: [t()] what is different, in words      head?: t(), instead of ours
                                 model? (when several are right: the one she came nearest to), title?: t() over the model
                                 stay?: wait for her, there is something to look at
                                 claim?: { run() -> { ok, why }, accept() }  "My answer should count" }
            back?: into the language she learns, where "close" isn't right yet
            lead?: a line above the first sentence       tools?(textarea) -> what stands under the box, such as the Spanish letters
            help?(k) -> [{ w, m }]                       words that help
            review?: { check(all her lines, as a list too) -> { score, ok, title, share?: "80% of the words" }, ask?: what to say when not every line was right, done(got, score) -> result } she marks herself at the end }
   A line that isn't right says so, kindly: hers and a good one side by side, what is different marked in both and said in words. No flower,
   no streak, and it waits for her. The end never leads her to claim a point: "I got it" is the big button only when every line was right.
   The lines that weren't are left in round.extra.lines, for the end screen. */
import { t } from "../../core/i18n.js";
import { h as H } from "./dom.js";

export default {
  render(_, item, x) {
    const { h } = x, L = item.lines, mine = (item.kept || []).slice();
    const lead = item.lead && !mine.length && h("p.pl-lead", {}, x.words(item.lead));
    let k = mine.length, locked = false, end = null; const said = [], rights = [];
    const isRight = (r) => r.right ?? (r.ok && !(item.back && r.close)), mark = (html, text) => (html == null ? { text } : { html });
    /* Hers and a good one. On a laptop they stand side by side. */
    const compare = (i, r) => h("div.pl-compare", {}, h("div.pl-yours", {}, h("small", {}, x.words(t("You wrote", "Escribiste"))), h("p", { ...mark(r.mine, mine[i]), lang: L[i].to })), modelOf(i, r, r.title || t("A good one", "Una buena forma")));
    const modelOf = (i, r, title) => h("div.pl-model", {}, h("small", {}, x.words(title)), h("p", { ...mark(r.html, r.model || L[i].model), lang: L[i].to }));
    const look = (i) => { said[i] = item.judge(i, mine[i]); rights[i] = isRight(said[i]); return said[i]; };
    const rows = L.map((l) => h("div.pl-ln", {}, h("p.pl-src", { text: l.text, lang: l.lang }), h("p.pl-own", { hidden: true }))), page = h("div.pl-page", {}, h("h2", { text: item.title }), rows);
    const lights = h("div.pl-lights", { "aria-hidden": "true" }), inp = h("textarea.pl-write", { rows: "2", autocomplete: "off", autocapitalize: "sentences", spellcheck: "false", enterkeyhint: "done" }), help = h("div.pl-tipbox"), ask = h("p.pl-ask-l");
    const box = h("div.pl-writebox", {}, lights, inp);
    const light = (on) => { const n = on.length; while (lights.children.length < n) lights.append(h("i")); while (lights.children.length > n) lights.lastChild.remove(); const c = on.filter(Boolean).length; [...lights.children].forEach((e, i) => { const v = i < c; if (v && !e.classList.contains("on")) x.pop(e, 1.7); e.classList.toggle("on", v); }); lights.classList.toggle("all", n > 0 && c === n); };
    let go;
    const open = () => {
      locked = false; end = null; const l = L[k];
      rows.forEach((r, i) => { r.classList.toggle("now", i === k); r.classList.toggle("past", i < k); });
      plainAsk(); page.classList.remove("told"); ask.replaceChildren(x.words(l.to === "es" ? t("Write it in Spanish", "Escríbelo en español") : t("Write it in English", "Escríbelo en inglés")), h("small.pl-n", { text: `${k + 1} / ${L.length}` }));
      inp.value = ""; inp.readOnly = false; inp.lang = l.to; inp.placeholder = l.to === "es" ? "Escribe aquí…" : "Write here…"; box.hidden = false; help.replaceChildren(); light(item.live ? item.live(k, "") : []);
      go = x.main(t("Check", "Revisar"), check, { disabled: true });
      const hs = item.help?.(k) || [];
      x.minor([{ id: "hear", icon: "sound", aria: "Listen", run: () => x.speak(l.hear || (l.lang === x.lang ? l.text : l.model)) }, hs.length && { id: "help", icon: "bulb", label: t("Words that help", "Palabras de ayuda"), run: (b) => { b.remove(); help.replaceChildren(h("div.pl-helpw", {}, hs.map((w) => h("span", {}, h("b", { text: w.w }), " ", w.m)))); x.rise(help.firstChild); } }]);
      if (l.lang !== x.lang) x.minor([hs.length && { id: "help", icon: "bulb", label: t("Words that help", "Palabras de ayuda"), run: (b) => { b.remove(); help.replaceChildren(h("div.pl-helpw", {}, hs.map((w) => h("span", {}, h("b", { text: w.w }), " ", w.m)))); } }]);
      rows[k].scrollIntoView({ block: "nearest" });
      inp.focus({ preventScroll: true });
    };
    const head = (ok, title, notes = []) => { ask.className = "pl-verdict " + (ok ? "yes" : "notyet"); ask.replaceChildren(h("span.pl-ic", { html: x.icon(ok ? "check" : "bulb") }), h("div", {}, x.words(title), notes.map((n) => x.words(n, "p")))); };
    const plainAsk = () => { ask.className = "pl-ask-l"; };
    function check() {
      if (locked || !inp.value.trim()) return; locked = true;
      const v = inp.value.trim(); mine[k] = v; const r = look(k), row = rows[k], own = row.querySelector(".pl-own"), right = rights[k], easy = right && !r.close && !r.stay && !r.say?.length; if (easy) x.hold(); else inp.blur(); inp.readOnly = true;
      box.hidden = true; help.replaceChildren(); x.minor([]); lead?.remove();
      const good = r.model || L[k].model; let story = easy ? v : good; // the text that grows on the page is a right one: hers, or the model
      own.textContent = v; own.lang = L[k].to; own.hidden = !easy; page.classList.add("told");
      const note = !easy ? compare(k, r) : r.html == null ? null : modelOf(k, r, t("Another good way", "Otra buena forma"));
      if (note) { row.append(note); x.rise(note, 120); } if (easy) x.rise(own, 0, 40);
      row.classList.add(right ? "good" : "soft");
      const undo = x.tick(right, { at: easy ? own : ask, id: item.id + "-" + k });
      if (L[k].lang !== x.lang) x.speak(good);
      head(right, r.head || (easy ? t("That works!", "¡Muy bien!") : right ? t("The idea is right. Look closer:", "La idea es correcta. Mira bien:") : r.score < 0.45 ? t("Not this time. Read them side by side.", "Esta vez no. Compáralas.") : t("Almost. Look at the marked words.", "Casi. Mira lo marcado.")), r.say);
      const last = k === L.length - 1; let fast = 0;
      end = () => { if (end === null) return; end = null; clearTimeout(fast); note?.remove(); own.hidden = false; own.textContent = story; k++; x.keep(mine.slice()); last ? review() : open(); };
      go = x.main(last ? (item.review ? t("See it all", "Ver todo") : t("Finish", "Terminar")) : t("Next sentence", "Siguiente"), () => end?.());
      if (!right && r.claim) x.minor([{ id: "claim", label: t("My answer should count", "Mi respuesta es correcta"), run: () => {
        const c = r.claim.run(); x.minor([]); if (!c.ok) return head(false, t("We looked again.", "La revisamos otra vez."), [c.why]);
        r.claim.accept(); rights[k] = true; story = v; row.classList.replace("soft", "good"); undo?.(); head(true, t("You were right!", "¡Tenías razón!"), [c.why]);
      } }]);
      if (!easy) { go.el.focus({ preventScroll: true }); const stage = x.el.parentElement; if (stage) stage.scrollTop = 0; }
      if (row.getBoundingClientRect().bottom > innerHeight - 90) row.scrollIntoView({ block: "nearest", behavior: x.calm() ? "auto" : "smooth" });
      if (easy && !last) fast = setTimeout(() => { if (!x.dead) end?.(); }, 2600); x.off(() => clearTimeout(fast));
    }
    function review() {
      const R = item.review; rows.forEach((r) => r.classList.remove("now", "past")); L.forEach((_, i) => said[i] || look(i));
      const n = rights.filter(Boolean).length, all = n === L.length, res = R && R.check(mine.join(" "), mine);
      x.round.extra.lines = L.flatMap((l, i) => { if (rights[i]) return []; const good = said[i].model || l.model, own = l.lang === x.lang; return [{ text: own ? l.text : good, sub: own ? good : l.text, say: own ? l.text : good }]; });
      if (!R) { x.quietly(item.finish(mine)); return x.next(); }
      rows.forEach((row, i) => { const o = row.querySelector(".pl-own"), r = said[i], ok = rights[i]; row.classList.toggle("good", ok); row.classList.toggle("soft", !ok); o.textContent = mine[i]; o.lang = L[i].to; o.hidden = !ok || !!r.close; if (o.hidden) row.append(compare(i, r)); });
      page.classList.remove("told"); page.classList.add("both"); x.el.classList.add("pl-wide"); page.insertBefore(h("div.pl-lnhead", {}, h("small"), h("small", {}, x.words(t("You wrote", "Escribiste"))), h("small", {}, x.words(t("A good one", "Una buena forma")))), rows[0]); head(all, all ? res.title : t(`${n} of ${L.length} lines say the same`, `${n} de ${L.length} líneas dicen lo mismo`), [all ? t("Yours says it all. Other words are fine.", "La tuya lo dice todo. Otras palabras también valen.") : R.ask || t("Read the marked ones once more. Tomorrow it comes back, so you can get them all.", "Lee otra vez las marcadas. Mañana vuelve, para que te salgan todas.")]);
      ask.append(h("small.pl-n", { text: res.share || `${Math.round(res.score * 100)}% of the key words` }));
      const stage = x.el.parentElement; if (stage) stage.scrollTop = 0; x.el.focus?.();
      const mark = (got) => { const out = R.done(got, res.score); x.quietly({ ...out, noRetry: true }); x.next(); };
      if (all) { x.main(t("I got it", "Lo entendí"), () => mark(true)); x.minor([{ id: "notyet", label: t("Not quite", "Todavía no"), run: () => mark(false) }]); }
      else { x.main(t("Again tomorrow", "Otra vez mañana"), () => mark(false)); x.minor([{ id: "gotit", label: t("I had the meaning", "Entendí la idea"), run: () => mark(true) }]); }
    }
    x.on(inp, "input", () => { x.touched = true; go.enable(!!inp.value.trim()); if (item.live) light(item.live(k, inp.value)); });
    const tools = item.tools?.(inp); if (tools) box.append(tools);
    x.el.append(ask, lead || "", page, box, help);
    mine.forEach((v, i) => { const o = rows[i].querySelector(".pl-own"); o.hidden = false; const r = look(i); o.textContent = rights[i] && !r.close && !r.stay ? v : r.model || L[i].model; });
    k < L.length ? open() : (box.hidden = true, review());
  }
};
export { H };
