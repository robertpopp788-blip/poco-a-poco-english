/* Translate lessons: the answer checker. */
(function (root) {
  "use strict";
  const STOP = {
    en: "a an the of to in on at by for from with and or but so if as is are was were be been being am do does did have has had it its this that these those there here i me my mine you your yours he him his she her hers we us our they them their what which who whom then very really just also too not no yes will would can could shall should may might must one up out about into over than when while all some any".split(" "),
    es: "el la los las lo un una unos unas de del al a en y e o u pero que con por para se me te le les nos os mi mis tu tus su sus es son era eran fue ser estar esta este esto estos estas eso esa ese esas esos ahi aqui yo tu el ella ellos ellas usted ustedes nosotros vosotros muy tambien ya no si cuando donde hay ha he han has".split(" ")
  };
  const NUM = {
    en: "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty".split(" "),
    es: "cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte".split(" ")
  };

  const SYN = {
    en: [["movie", "film"], ["mom", "mother", "mum"], ["dad", "father"], ["kid", "child", "kids", "children"], ["car", "auto"], ["cell", "mobile", "phone", "cellphone"], ["store", "shop"], ["bus", "coach"], ["eat", "have"], ["begin", "start"], ["finish", "end"], ["happy", "glad"], ["big", "large"], ["small", "little"], ["afraid", "scared"], ["then", "later", "after", "afterwards", "next"], ["evening", "night"], ["watch", "see"], ["talk", "speak", "chat"], ["fall", "autumn"], ["apartment", "flat"], ["quick", "fast"], ["sick", "ill"]],
    es: [["camion", "autobus", "bus"], ["luego", "despues", "entonces"], ["trabajo", "chamba", "empleo"], ["mirar", "ver"], ["carro", "coche", "auto"], ["celular", "movil", "telefono"], ["platicar", "hablar", "charlar"], ["pelicula", "peli"], ["mama", "madre"], ["papa", "padre"], ["nino", "chico", "hijo"], ["nina", "chica", "hija"], ["tienda", "negocio"], ["empezar", "comenzar", "iniciar"], ["terminar", "acabar"], ["contento", "feliz"], ["grande", "enorme"], ["pequeno", "chico", "chiquito"], ["rapido", "veloz"], ["enfermo", "malo"], ["departamento", "apartamento", "piso"], ["computadora", "ordenador"], ["jugo", "zumo"], ["boleto", "billete"], ["manejar", "conducir"], ["lentes", "gafas", "anteojos"]]
  };

  const CONTRA = [[/\bcan't\b/g, "can not"], [/\bwon't\b/g, "will not"], [/n't\b/g, " not"], [/'re\b/g, " are"], [/'m\b/g, " am"], [/'ll\b/g, " will"], [/'ve\b/g, " have"], [/'d\b/g, " would"], [/'s\b/g, ""]];
  const plain = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[’‘`]/g, "'");

  function words(text, lang) {
    const out = [];
    String(text || "").replace(/[\p{L}\p{N}’']+/gu, (raw) => {
      let p = plain(raw);
      if (lang === "en") CONTRA.forEach(([re, to]) => (p = p.replace(re, to)));
      const ws = p.split(/[\s']+/).filter(Boolean);
      (ws.length ? ws : [""]).forEach((w, i) => {
        if (/^\d+$/.test(w) && NUM[lang][+w]) w = NUM[lang][+w];
        out.push({ w, raw: i ? "" : raw });
      });
      return raw;
    });
    return out;
  }

  function stemEq(a, b) {
    if (a === b) return true;
    const n = Math.min(a.length, b.length);
    if (n < 3) return false;
    let k = 0;
    while (k < n && a[k] === b[k]) k++;
    return k >= (n >= 5 ? Math.max(4, n - 2) : n);
  }

  const same = (a, b, lang) => stemEq(a, b) || SYN[lang].some((g) => g.some((m) => stemEq(a, m)) && g.some((m) => stemEq(b, m)));
  function check(answer, model, lang) {
    lang = lang === "es" ? "es" : "en";
    const mine = words(answer, lang).map((x) => x.w), stop = STOP[lang];
    const parts = words(model, lang).map((x) => ({ w: x.raw, plain: x.w, key: !stop.includes(x.w) && x.w.length > 1 }));
    const keys = parts.filter((p) => p.key);
    keys.forEach((p) => (p.hit = mine.some((m) => same(p.plain, m, lang))));

    const seen = {}, uniq = keys.filter((p) => !seen[p.plain] && (seen[p.plain] = 1));
    const score = uniq.length ? uniq.filter((p) => p.hit).length / uniq.length : 1;
    const verdict = !mine.length ? "empty" : score >= 0.75 ? "ok" : score >= 0.45 ? "close" : "no";
    return { score, verdict, parts: parts.filter((p) => p.w).map((p) => ({ w: p.w, key: p.key, hit: !!p.hit })), missed: uniq.filter((p) => !p.hit).map((p) => p.w) };
  }
  const api = { check, words, same };
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.POCO_TRANSLATE = api;
})(this);
