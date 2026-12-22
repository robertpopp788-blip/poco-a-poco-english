/* Cards that teach before anything is asked. They don't count.
   RULE  the idea behind the next questions, once per topic: item = { intro: true, title, text, help, example: { s, a, english? } }
   MEET  a new word: item = { intro: true, word, means, ex?, pic?, own?: recorded } - tap the card (or Space) to see what it means */
import { t } from "../../core/i18n.js";
import { sentence, tipHtml, phrases, heard } from "./bits.js";

export const rule = {
  render(stage, item, x) {
    const { h } = x, S = item.example && sentence(item.example.s, { lang: x.lang });
    const lines = phrases(item.text);
    x.el.append(h("p.pl-ask-l", {}, x.words(t("New idea", "Idea nueva"))), h("div.pl-card.rule", {}, h("h2.pl-rtitle", { text: item.title }), S ? h("div.pl-demo", {}, S.el, item.example.english ? h("p.pl-en", { lang: "en", text: item.example.english }) : null) : null,
      h("ul.pl-rlist", {}, lines.map((l) => h("li", { html: tipHtml({ text: l.trim() }, { title: false }).replace(/^<p>|<\/p>$/g, "") }))), item.help ? h("p.pl-help", { text: item.help, lang: "es" }) : null));
    x.el.querySelectorAll("li").forEach((l, i) => x.rise(l, 500 + i * 220));
    if (S) x.later(() => { S.gap.textContent = item.example.a; S.gap.classList.add("ok"); x.pop(S.gap, 1.25); }, x.calm() ? 0 : 900);
    x.main(t("Let's try", "A probar"), () => x.next());
  }
};
export const meet = {
  render(stage, item, x) {
    const { h } = x; let open = false;
    const back = h("div.pl-means", { hidden: true }, h("p.pl-mean", { text: item.means, lang: x.lang === "es" ? "en" : "es" }), item.ex ? h("p.pl-ex1", { text: item.ex, lang: x.lang }) : null);
    const card = h("button.pl-card.meet", { "aria-label": item.word, onclick: () => flip() }, item.pic ? h("img.pl-pic", { src: item.pic, alt: "" }) : null, h("span.pl-word", { text: item.word, lang: x.lang, "data-len": item.word.length > 12 ? "l" : "s" }), back, h("span.pl-flip", {}, x.words(t("Tap to see it", "Toca para ver"))));
    const flip = () => { if (open) return x.speak(item.word, { word: item.own }); open = true; back.hidden = false; card.querySelector(".pl-flip").remove(); card.classList.add("open"); x.pop(card, 1.03); x.rise(back); x.speak(item.ex ? item.word + ". " + item.ex : item.word); go.label(t("Got it", "La tengo")); };
    x.el.append(h("p.pl-ask-l", {}, x.words(t("A new word", "Palabra nueva"))), card);
    const go = x.main(t("What does it mean?", "¿Qué significa?"), () => (open ? x.next() : flip()));
    x.minor([heard(x, item.word)]); x.later(() => x.speak(item.word, { word: item.own }), 250);
    x.keys = (e) => { if (e.key !== " " || e.target.closest?.(".pl-minor")) return false; open ? x.next() : flip(); return true; };
  }
};
