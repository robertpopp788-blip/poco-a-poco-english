/* Does her sentence say the same? Other words, another order and a slip of the pen are fine; a word that means something else is not.
   Pure functions, no page.
     sameIdea({ vocab, text, model, typed, to: "es" | "en" })  ->
        { kind: "right" | "nearly" | "word" | "far" | "empty",
              right    nothing of the meaning is missing
              nearly   right, but a word was left out          (says which)
              word     one or two words are missing or say something else: not right
              far      most of it is something else
          score   the share of the key words (translate.js), as before
          wrong   [{ want, got, from?, sure }]    she wrote `got` where it says `want` (from: how the sentence to translate says it);
                                                  sure: they can't mean the same (taxi, bus)
          gone    [word]     not there at all
          no      true: one of the two says no and the other doesn't
          model, mine    both sentences as [[piece of text, null | "key" | "miss"]], ready to be marked } */
import TR from "../../../../translate.js?core";
import { deaccent } from "../../core/answers.js";
import { protestSentence } from "./check.js";

/* Things of the same kind that are never the same thing. "=" joins words that are. */
const KINDS = {
  en: ["bus=coach taxi=cab car=auto train plane=airplane bike=bicycle subway=metro boat=ship truck motorcycle", "one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty hundred thousand",
    "monday tuesday wednesday thursday friday saturday sunday", "january february march april may june july august september october november december", "spring summer autumn=fall winter", "breakfast lunch dinner=supper", "morning afternoon=evening=night=tonight", "yesterday today=tonight tomorrow", "day week month year hour minute",
    "mother=mom=mum father=dad brother sister son daughter uncle aunt cousin grandmother=grandma grandfather=grandpa husband wife friend neighbor boss teacher doctor", "red blue green yellow black white brown pink orange purple gray=grey",
    "water coffee tea milk juice beer wine soda", "bread egg=eggs cheese meat chicken fish rice beans fruit vegetables soup cake sugar salt apple=apples", "dog cat bird horse cow", "house=home apartment=flat school hospital store=shop market church park office bank beach restaurant hotel airport library pharmacy station", "kitchen bathroom bedroom garden=yard", "table chair bed window door floor wall roof",
    "big=large small=little", "hot=warm cold=cool", "tall short", "long short", "new old", "young old", "good=great bad", "happy=glad sad", "early late", "before after", "open=opened close=closed", "near=close far", "left right", "always never sometimes usually often", "more less=fewer", "cheap expensive", "first second third last", "rain=raining=rainy snow=snowing sun=sunny wind=windy", "buy=bought sell=sold", "arrive=arrived leave=left", "win=won lose=lost"],
  es: ["camion=autobus=bus taxi carro=coche=auto tren avion bicicleta=bici metro barco=lancha camioneta moto=motocicleta", "uno=una dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte treinta cuarenta cincuenta cien=ciento mil",
    "lunes martes miercoles jueves viernes sabado domingo", "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre", "primavera verano otono invierno", "desayuno=desayunar almuerzo=almorzar=comida cena=cenar", "manana tarde=noche", "ayer hoy manana", "dia semana mes ano hora minuto",
    "madre=mama padre=papa hermano hermana hijo hija tio tia primo=prima abuela abuelo esposo=marido esposa=mujer amigo=amiga vecino=vecina jefe=jefa maestro=maestra=profesor=profesora doctor=doctora=medico", "rojo=roja azul verde amarillo=amarilla negro=negra blanco=blanca cafe rosa naranja=anaranjado morado gris",
    "agua cafe te leche jugo cerveza vino refresco", "pan huevo queso carne pollo pescado arroz frijol fruta verdura sopa pastel azucar sal manzana", "perro gato pajaro caballo vaca", "casa=hogar departamento=apartamento escuela hospital tienda mercado iglesia parque oficina banco playa restaurante hotel aeropuerto biblioteca farmacia estacion", "cocina bano recamara=cuarto=habitacion jardin=patio", "mesa silla cama ventana puerta piso=suelo pared techo",
    "grande pequeno=pequena=chico=chica", "caliente=calor frio=fria=fresco", "alto=alta bajo=baja", "largo=larga corto=corta", "nuevo=nueva viejo=vieja", "joven viejo=vieja", "bueno=buena=bien malo=mala=mal", "feliz=contento=contenta triste", "temprano tarde", "antes despues", "cerca lejos", "izquierda derecha", "siempre nunca", "mas menos", "barato=barata caro=cara", "primero=primera segundo=segunda tercero=tercera ultimo=ultima", "lluvia=lloviendo=llueve nieve=nevando sol=soleado viento", "comprar=compre vender=vendi", "ganar=gane perder=perdi"]
};
/* Ways of saying one thing in a sentence, by how the words begin: "agarro el camión", "tomo el camión". */
const ALIKE = {
  en: [/^(take|took|taking|catch|caught|get|got|ride|rode)$/, /^(cook|mak|made|prepar)/, /^(start|begin|began|begun)/, /^(finish|end)/, /^(watch|see|saw|look)/, /^(beside|next)$/, /^(rent|book|reserv)/, /^(pic|photo|foto)/, /^(return|back|came)/, /^(also|too)$/, /^(lot|much|many|lots)$/, /^(rest|relax)/, /^(tell|told|said|say|says|tells)$/],
  es: [/^(tom|agarr|cog|cojo)/, /^(ve|veo|ves|ven|vemos|ver|vi|vio|vimos|vieron|mir.*)$/, /^(cocin|prepar|hag|hac|hic|hiz)/, /^(lado|junto)$/, /^(lluv|llov|lluev)/, /^(bonit|lind|hermos|bell)/, /^(regres|volv|vuelv)/, /^(empez|empiez|empec|comenz|comienz|comenc|inici)/, /^(termin|acab)/, /^(rent|alquil)/, /^(foto|fotografia)s?$/, /^(platic|habl|charl|convers)/, /^(mucho|mucha|muchos|muchas|bastante|monton)$/, /^(despues|luego|entonces)$/, /^(cansad|agotad)/, /^(cabello|pelo)$/, /^(acost|dorm|duerm)/, /^(necesit|ocup|requier)/, /^(cuarto|recamara|habitacion)s?$/, /^(debo|deberia|tengo)$/, /^(descans|repos)/, /^(tambien|ademas)$/]
};
const kinds = { en: KINDS.en.map((k) => k.split(" ").map((g) => g.split("="))), es: KINDS.es.map((k) => k.split(" ").map((g) => g.split("="))) };
const plain = (w) => deaccent(w).replace(/[^a-z0-9ñ]/g, "").replace(/ñ/g, "n"), one = (w) => w.replace(/(?<=[^s])s$/, "");
/** Can these two never mean the same? Only what is certain: two of a kind. */
export function apart(a, b, lang) {
  const x = plain(a), y = plain(b), at = (k, w) => k.findIndex((g) => g.some((m) => m === w || one(m) === one(w) || m + "es" === w)); if (!x || !y || x === y) return false;
  return kinds[lang].some((k) => { const i = at(k, x), j = at(k, y); return i >= 0 && j >= 0 && i !== j; }) && !kinds[lang].some((k) => { const i = at(k, x); return i >= 0 && i === at(k, y); });
}
const alike = (a, b, lang) => ALIKE[lang].some((g) => g.test(plain(a)) && g.test(plain(b))) || kinds[lang].some((k) => { const i = k.findIndex((g) => g.includes(plain(a))); return i >= 0 && k[i].includes(plain(b)); });
const NO = { en: /\b(no|not|never|nobody|nothing|cannot|neither|nor|without)\b|n['’]t\b/i, es: /(^|[^\p{L}])(no|nunca|jamás|jamas|nadie|nada|tampoco|ni|sin|ningún|ningun|ninguna)(?=[^\p{L}]|$)/iu };
const pieces = (text) => String(text).split(/([\p{L}\p{N}’']+)/u); // every other one is a word

/** The word of the lessons behind `want`, as the sentence to translate says it: camión -> bus */
function fromOf(vocab, text, want, to) {
  const w = plain(want), low = " " + plain2(text) + " ", src = to === "es" ? "en" : "es", list = (s) => String(s).replace(/\([^)]*\)/g, "").split(/[/,;]/).map((x) => plain2(x).replace(/^(to|a|an|the|el|la|los|las|un|una) /, "").trim()).filter(Boolean);
  for (const v of vocab) if (list(v[to]).some((x) => x === w || one(x) === one(w))) { const s = list(v[src]).find((x) => low.includes(" " + x + " ") || low.includes(" " + x + "s ")); if (s) return s; }
  return "";
}
const plain2 = (s) => deaccent(String(s)).replace(/[^a-zñ0-9]+/g, " ").trim();

export function sameIdea({ vocab, text, model, typed, to }) {
  const there = TR.check(typed, model, to), hers = TR.check(model, typed, to); if (there.verdict === "empty") return { kind: "empty", score: 0, wrong: [], gone: [], no: false, model: [], mine: [] };
  const known = (w, other) => protestSentence(vocab, w, other, to === "es").ok; // the dictionary, a slip of the pen, singular and plural
  const has = (parts, w) => parts.some((p) => plain(p.w) === plain(w) || one(plain(p.w)) === one(plain(w)) || alike(p.w, w, to));
  /* "hermano" looks like "hermana" and isn't: a word of the same kind in its place is always wrong. */
  const twin = (w, mine, others) => mine.some((o) => apart(w, o.w, to) && !has(others, o.w)) && !has(mine, w);
  const left = (parts, mine, other) => parts.map((p, i) => ({ ...p, at: i / parts.length })).filter((p) => p.key && (twin(p.w, mine, parts) || (!p.hit && !has(mine, p.w) && !known(p.w, other))));
  const lost = left(there.parts, hers.parts, typed), odd = left(hers.parts, there.parts, model), wrong = [], gone = [], seen = new Set();
  /* First the ones that are certainly each other's place (bus, taxi), then by where they stand. */
  const take = (p, o, sure) => { odd.splice(odd.indexOf(o), 1); wrong.push({ want: p.w, got: o.w, from: fromOf(vocab, text, p.w, to), sure, at: p.at }); };
  let rest = lost.filter((p) => { const k = plain(p.w); return !seen.has(k) && seen.add(k); });
  rest = rest.filter((p) => { const o = odd.find((o) => apart(p.w, o.w, to)); if (o) take(p, o, true); return !o; });
  rest.forEach((p) => { const o = odd.slice().sort((a, b) => Math.abs(a.at - p.at) - Math.abs(b.at - p.at))[0]; o && Math.abs(o.at - p.at) < 0.4 ? take(p, o, false) : gone.push(p.w); });
  wrong.sort((a, b) => a.at - b.at);
  const no = NO[to].test(model) !== NO[to].test(typed), n = new Set(there.parts.filter((p) => p.key).map((p) => plain(p.w))).size, share = n ? 1 - (wrong.length + gone.length) / n : 1;
  const mark = (s, parts, bad) => { let j = 0; return pieces(s).map((x, i) => { if (!(i % 2)) return [x, null]; const p = parts[j++] || {}; return [x, bad.has(plain(x)) ? "miss" : p.key ? "key" : null]; }).filter((x) => x[0]); };
  return { kind: !wrong.length && !gone.length && !no ? "right" : share < 0.45 ? "far" : !wrong.length && !no && share >= 0.75 ? "nearly" : "word", score: there.score, wrong, gone, no,
    model: mark(model, there.parts, new Set([...wrong.map((w) => plain(w.want)), ...gone.map(plain)])), mine: mark(typed, hers.parts, new Set(wrong.map((w) => plain(w.got)))) };
}
