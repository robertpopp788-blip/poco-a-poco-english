/* Is her Spanish right? For a line she puts INTO Spanish. She is learning it, so the forms count: another person, another tense, ser for estar
   or a wrong article is not right yet. What is free: everyday Mexican words for the same thing, digits, the order of time and place, yo and the
   other subjects, tú or usted where English only says "you". Pure functions, no page. player/idea.js does the same job for people who write
   their own language and is far kinder to forms; numbers and what a sentence can't end on come from its word list.
     judge({ en, ways: [every accepted version], typed, more?: [others, never shown], isWord? }) -> {
        right      count it
        verdict    "ok" | "accent" | "slip" | "short" (a small word left out) | "you" (tú for usted) | "close" | "no" | "empty"
        score, model (the version she came nearest to), words: [[word, "ok" | "accent" | "slip" | "miss"]], mine: [[word, ok]]
        diffs      [{ want, got }]   another word (got) or a missing one (got: null)
        extra      [her words that don't belong]
        accents    [the words whose accent she left out]
        end        it stops half way      mixed: tú and usted in one sentence      you: "tú" | "usted", what she used when the line has the other } */
import { deaccent, lev } from "../../core/answers.js";
import { DANGLE } from "../player/samewords.js";
import { tokens, rawWords, line, sound } from "../player/spoken.js";

const rules = (s) => s.trim().split("\n").map((l) => { const [a, r, on] = l.trim().split(/\s*(?:=>|\?\?)\s*/); return [new RegExp(`(?<=^| )(?:${a})(?= |$)`, "g"), r || "", on && new RegExp(on, "i")]; });
const DAYS = "lunes|martes|miercoles|jueves|viernes|sabado|domingo", INF = "\\w+(?:ar|er|ir)", CL = "me|te|se|lo|la|le|nos|los|las|les";
/* One thing said in several ways: whole words without accents, in this order. CAPITALS stand for an idea; "?? x" only when the English says x. */
const WAYS = rules(`
  del => de el
  al => a el
  (?:en|por) las? (noche|tarde|manana)s? => EN $1
  temprano (?:de|a) la manana => temprano EN manana
  (?:de|durante la) noche(?!s) => EN noche ?? at night
  a (?:la )?medianoche|a las doce(?: de la noche)? => MEDIANOCHE ?? midnight
  todos los dias|cada dia|a diario|diario|diariamente => DIARIO
  (?:todos )?los (lunes|martes|miercoles|jueves|viernes|sabado|domingo)s?|cada (${DAYS}) => CADA $1$2
  la (?:proxima|otra) semana|la semana (?:que viene|que entra|proxima|entrante) => PROXIMA semana
  el (?:proximo|otro) (${DAYS})|el (${DAYS}) (?:que viene|que entra|proximo|siguiente) => PROXIMO $1$2
  (?:para )?la (?:proxima|otra|siguiente)(?: vez)?|la vez que viene => PROXIMA vez ?? next time
  (?:el|uno?|cada) kilo de (jitomate|tomate|cebolla)s? => ELKILO de $1
  cuanto (?:cuesta|vale|es)|a (?:cuanto|como) (?:esta|sale)|(?:cual es el|que) precio(?: tiene| de)? => CUANTO ?? how much
  (?:son|cuestan?|valen?|es)(?= \\w+(?: y \\w+)? pesos) => SON
  (?:a el|a un) lado de|junto a => JUNTO
  un poco de|un poquito de => ?? some
  me ducho|me doy un (?:bano|duchazo|regaderazo) => me bano
  tomo (?:el|mi) desayuno => desayuno
  (?:la )?(?:tele|television|tv) => TELE
  que se llama|llamad[oa]|de nombre => LLAMADO
  muchas gracias|muchisimas gracias|mil gracias => MUCHAS gracias
  nos vemos|te veo|hasta => NOSVEMOS ?? see you
  a mi(?= (?:no )?me ) =>
  (dile|digale) a el(?= que) => $1
  en el (invierno|verano|otono) => en $1
  la navidad => navidad
  el dia(?= veinti) => el
  (?:chiquit|pequenit|chic)([oa]s?) => pequen$1
  pueblit(o) => pueblo pequen$1
  un excelente dia|un dia (?:super |muy )?(?:agradable|lindo|chido)|un gran dia|un dia (?:increible|buenisimo|maravilloso|genial|fantastico|padrisimo|estupendo|excelente)|un muy buen dia|un dia muy (?:bueno|bonito|padre) => GRANDIA ?? great day
  gran (\\w+) => $1 grande
  (?:muy |bien )?(?:deliciosa|sabrosa|rica)|muy buena|(?:riqu|buen|sabros)isima => RICA ?? delicious
  (?:muy |bien )?(?:delicioso|sabroso|rico)|muy bueno|(?:riqu|buen|sabros)isimo => RICO ?? delicious
  quisiera|me da|me das|deme|dame => quiero ?? ^i want
  (?:me )?gustaria => me encantaria ?? love
  nos fuimos => salimos ?? left
  me voy|salgo => SALGO ?? leaving
  a la casa => a casa
  me paro => me levanto ?? get up
  porfa(?:vor)?|porfis => por favor
  (?<=a las \\w+ )(?:p m|pm) => de la noche ?? at night
  ojala y => ojala
  a menos de que => AMENOS
  necesito(?= ${INF}| \\w+[aei]r \\+) => debo ?? have to
  no necesitaras(?= ${INF}) => no tuvieras que ?? have to
  azulisim([oa]) => muy azul
  todos juntos => juntos
  junto con => con
  oficina de el centro => oficina en el centro
  en (?:la montana|las montanas) => en las montanas
  este (lunes|martes|miercoles|jueves|viernes|sabado|domingo) => el $1 ?? on (monday|sunday|friday)
  me iba caminando|me iba a pie => iba caminando
  a (?:un|el) taxi => a el taxi ?? get in a taxi
  subir \\+te => subir
  estoy (?:muy )?(?:contento|contenta|feliz) de que => ALEGRA ?? glad
  en cuanto => cuando ?? ^when
  departamentito => departamento pequeno
  casita => casa pequena
  muchisimo calor => mucho calor
  muchisimo frio => mucho frio
  no me queria salir => no queria salir ?? get out
  queda => esta ?? next to|near|far|between
  cansadisim([oa]) => muy cansad$1
  esta lloviendo => llueve ?? raining
  (?:las bebidas|los refrescos) => las bebidas
  esta haciendo => hace ?? it's
  se duerme => duerme ?? sleeps
  buen dia => buenos dias ?? good morning
  cena(?: de)? (?:ayer|anoche) => cena de ayer
  me (?:puede|podria) traer => me trae ?? (can|could) you
  me (?:puedes|podrias) traer => me traes ?? (can|could) you
  me (?:puede|podria) (?:mandar|enviar|pasar) => me manda ?? (can|could) you
  me (?:puedes|podrias) (?:mandar|enviar|pasar) => me mandas ?? (can|could) you
  me (?:puede|podria) (?:pedir|llamar|conseguir) => me pide ?? (can|could) you
  me (?:puedes|podrias) (?:pedir|llamar|conseguir) => me pides ?? (can|could) you
  alguna vez => ?? have you
  mas (?:seguido|a menudo)|con mas frecuencia => mas ?? more
  (?:que )?no se te olvide (?:el|tu)|no te olvides de (?:el|tu)|no olvides el => no olvides tu ?? forget
  (?:que )?no se le olvide (?:el|su)|no se olvide de (?:el|su)|no olvide el => no olvide su ?? forget
  (?:antes de|para) el (?:proximo )?viernes => para el viernes ?? by friday
  SALGO (?:a|para)|voy (?:a|para)(?! \\w+[aei]r ) => SALGO a ?? leaving for
  a ver(?= \\+la) => para ver ?? to see her
  de el (?:mar|oceano) => de la playa ?? the beach
  demasiado|mucho|de mas => DEMASIADO ?? too much
  iba a (\\w+[aei]r) => $1ia ?? that i would
  (?:el )?espanol se habla|se habla (?:el )?espanol => se habla espanol
  a ir a(?= ${INF}) => a
  nos vamos a(?= ${INF}) => vamos a
  tengo que(?= ${INF}) => debo
  (?:por|a) lo menos|a el menos|cuando menos|como minimo|minimo => ALMENOS ?? at least
  una docena|doce => DOCENA ?? dozen
  (?:en|por) (?:todos (?:los )?lados|todas (?:las )?partes|todos los lugares|dondequiera) => ENTODOS
  por supuesto|claro(?: que si)?|desde luego|obviamente|obvio => CLARO ?? of course
  por lo (?:general|regular|comun)|generalmente|usualmente|normalmente|regularmente|casi siempre => NORMALMENTE ?? usually
  en cuanto|tan pronto como|apenas|cuando => ENCUANTO ?? as soon as
  de repente|de pronto|repentinamente|subitamente => DEREPENTE
  a el final|finalmente|por fin|a el fin => ALFINAL ?? in the end
  a menos que|a no ser que|salvo que => AMENOS
  por (?:ahora|lo pronto|el momento|lo mientras)|de momento => PORAHORA
  (?:que|es una) (?:lastima|pena) que => LASTIMA
  me alegra(?: mucho)? que|me alegro (?:mucho )?(?:de )?que|me da (?:mucho )?gusto que|que (?:bueno|gusto|bien) que => ALEGRA ?? glad
  ojala(?: que)?|espero que => ESPERO ?? hope
  (?:se dice|dicen) que => DICEN ?? said that
  (?:unas|algunas)(?= tortillas) => UNAS
  (?:un|el) autobus => el autobus ?? the bus
  (?:mandame|enviame)(?: un)? (?:mensaje|mensajito|texto|whats)|escribeme|mensajeame => ESCRIBEME
  (?:mandeme|envieme)(?: un)? (?:mensaje|mensajito|texto)|escribame => ESCRIBAME
  hablame|marcame|llamame(?: por telefono)? => llamame ?? call me
  hableme|marqueme|llameme => llameme ?? call me
  l[ea] (?:llame|hable|marque) => LLAME ?? call her
  el cuarto|la (?:recamara|habitacion) => la recamara
  el menu|la carta => la carta
  aire acondicionado|clima => CLIMA ?? conditioning
  (?:(?:un|el) )?(?:bloqueador|protector|filtro)(?: solar)?|(?:la )?crema (?:solar|protectora) => BLOQUEADOR
  con mis tios|con mi tia y mi tio|con mi tio y mi tia => con mis tios
  (?:en (?:carro|coche|auto)|manejando) => ENCARRO
  a pie|caminando => APIE
  (?:durante|por) (una?|\\w+) (hora|semana|ano|mes|dia)(s?) => $1 $2$3
  (?:ciudad de mexico|cdmx) => CDMX
  la CDMX => CDMX
  a el mes => por mes
  adentro de => en
  tal vez => quizas
`);
/* One word, other word. The forms agree: person for person, tense for tense. */
const SAME = {}; const same = (s) => s.trim().split("\n").forEach((l) => { const [to, ...ws] = l.trim().split(" "); ws.forEach((w) => (SAME[w] = to)); });
same(`
  mama madre mami
  papa padre papi
  papas padres
  abuela abuelita
  abuelos abuelitos
  doctor medico
  doctora medica
  maestra profesora profe
  maestro profesor
  camion autobus bus
  carro coche auto
  celular telefono
  recamara cuarto habitacion dormitorio alcoba
  recamaras cuartos habitaciones dormitorios
  sillon sofa
  jitomate tomate
  jitomates tomates
  bonito lindo hermoso bello
  bonita linda hermosa bella
  enorme inmenso inmensa gigante gigantesco grandisimo
  luego despues entonces
  pelo cabello
  gente personas
  esos aquellos
  esas aquellas
  derecho recto
  trabajos empleos
  fiebre calentura
  camine anduve
  sonaba tocaban
  perro perrito
  gato gatito
  feliz contento
  felices contentos
  increible maravilloso
  todavia aun
  reservacion reserva
  bebidas refrescos
  depa departamento apartamento
  departamento apartamento depa
  departamentos apartamentos depas
  senora sra dona
  hogar casa
  hacer preparar cocinar elaborar
  hago preparo cocino
  hacia preparaba cocinaba
  hecho preparado cocinado
  hare preparare cocinare
  regresar volver
  regreso vuelvo
  regresamos volvimos
  regresara volviera
  regresare volvere
  dijo conto comento
  pasar enviar mandar
  llevar traer
  llevaria traeria
  sabia supe
  gusto alegria
  subir subirme
  muchisimo mucho
  solo solamente
  vieja mujer
`); delete SAME.casa; SAME.hogar = "casa"; SAME.depa = SAME.apartamento = "departamento"; delete SAME.departamento; SAME.depas = SAME.apartamentos = "departamentos"; delete SAME.departamentos; SAME.autobus = SAME.bus = "camion"; delete SAME.vieja; delete SAME.mujer;
/* The same verb in other clothes: the ending stays hers. */
const STEMS = [[/^empez(?=.)/, "comenz"], [/^empiez(?=.)/, "comienz"], [/^empec/, "comenc"], [/^envi(?=[oaeé])/, "mand"], [/^agarr(?=.)/, "tom"], [/^alquil(?=.)/, "rent"], [/^chec(?=[oa])/, "revis"], [/^andab/, "estab"]];
const FUTURE = { har: "hacer", dir: "decir", tendr: "tener", vendr: "venir", saldr: "salir", podr: "poder", querr: "querer", pondr: "poner", sabr: "saber", habr: "haber" }, AUX = { e: "voy", as: "vas", a: "va", emos: "vamos", an: "van" };
const BEFORE = "voy|vas|va|vamos|van|quiero|quieres|quiere|queria|quisiera|puedo|puedes|puede|podrias?|debo|debes|debe|debemos|tuvieras que|tuviera que|estuve|estoy|esta|sigo|sigue|necesito|llevo|iba";

/** The sentence as ideas (bare: word by word, nothing joined): [{ w, i: [index of the word], raw, stop: a comma or full stop follows }] */
function read(text, en, bare = false) {
  const R = rawWords(text); let L = R.flatMap((r, i) => { const ts = tokens(r), out = ts.map((t) => ({ w: t.w, i: [i], raw: t.raw, digit: t.digit, stop: false })); if (/^[¿¡]?\$\d/.test(r)) out.push({ w: "pesos", i: [i], raw: "pesos" }); if (out.length && /[,.;:!?]$/.test(r)) out[out.length - 1].stop = true; return out; });
  const fix = (re, to) => { if (bare) return; for (let guard = 0, from = 0; guard < 12; guard++) {
    const s = L.map((x) => x.w).join(" "); re.lastIndex = from; const m = re.exec(s); if (!m) return; const at = m.index ? s.slice(0, m.index).trim().split(" ").length : 0, n = m[0].trim().split(" ").length, was = L.slice(at, at + n), all = [...new Set(was.flatMap((x) => x.i))];
    const out = (typeof to === "function" ? to(m) : to.replace(/\$(\d)/g, (_, k) => m[k] || "")).split(" ").filter(Boolean).map((w) => { const o = was.find((x) => x.w === w); return o ? { ...o, stop: false } : { w, i: all, raw: null }; });
    if (out.length) out[out.length - 1].stop = was[n - 1].stop; L.splice(at, n, ...out); from = m.index + out.map((x) => x.w).join(" ").length; if (from > s.length) return; } };
  fix(/(?<=^| )veinte y (uno|un|dos|tres|cuatro|cinco|seis|siete|ocho|nueve)(?= |$)/g, "veinti$1");
  if (/\bwill\b|'ll\b|going to/i.test(en)) fix(/(?<=^| )(?:(har|dir|tendr|vendr|saldr|podr|querr|pondr|sabr|habr)|(\w+[aei]r))(e|as|a|emos|an)(?= |$)/g, (m) => (/^(para|cara|quiera|entonces)$/.test(m[0]) ? m[0] : `${AUX[m[3]]} a ${m[2] || FUTURE[m[1]]}`));
  /* "hacerlo", "llevarme": the little words stand by themselves ("+lo"). */
  fix(new RegExp(`(?<=^| )(?!duerme)(\\w+(?:[aei]r|[aei]ndo))((?:${CL})+)(?= |$)`, "g"), (m) => m[1] + " " + m[2].match(new RegExp(CL, "g")).map((x) => "+" + x).join(" "));
  /* The first verb takes them: "quiero hacerlo", "lo quiero hacer". */
  const front = () => fix(new RegExp(`(?<=^| )(${BEFORE}) (a )?(\\w+(?:[aei]r|[aei]ndo)) ((?:\\+(?:${CL}) ?)+)(?= |$)`, "g"), (m) => `${m[4].replace(/\+/g, "").trim()} ${m[1]} ${m[2] || ""}${m[3]}`);
  front(); for (const [re, to, on] of WAYS) if (!on || on.test(en)) fix(re, to);
  front();
  L.forEach((x) => (x.w = x.w.replace("+", "")));
  L.forEach((x) => { if (SAME[x.w]) x.w = SAME[x.w]; else for (const [re, to] of STEMS) if (re.test(x.w)) { x.w = x.w.replace(re, to); break; } });
  return L;
}

/* ---------- tú and usted ---------- */
const TU = {}, pair = (s, to = TU) => s.split(" ").forEach((p) => { const [a, b] = p.split("="); to[a] = b.split("/"); });
pair("tienes=tiene puedes=puede podrias=podria traes=trae mandas=manda has=ha fuiste=fue harias=haria tuvieras=tuviera llegues=llegue puedas=pueda estes=este ayudes=ayude hayas=haya salgas=salga conocieras=conociera vengas=venga tengas=tenga tomes=tome bebas=beba olvides=olvide estabas=estaba entres=entre llegas=llega sales=sale vienes=viene seas=sea quieres=quiere eres=es ten=tenga diviertete=diviertase diviertas=divierta dile=digale llamame=llameme avisame=aviseme ESCRIBEME=ESCRIBAME tu=su tus=sus te=lo/la/le/se ti=usted conozcas=conozca pides=pide fueras=fuera hubieras=hubiera andas=anda");
const ORDER = {}; pair("lleva=lleve trae=traiga prueba=pruebe pregunta=pregunte ve=vaya ten=tenga", ORDER);
/** The same line for the other "you", or null. */
function otherYou(M, en) {
  const order = /^(bring|try|always ask|don't|be |(and )?have (a|fun)|tell|text|call)/i.test(en), you = order || /\byou(r|'re)?\b/i.test(en); if (!you) return null;
  const T = order ? { ...TU, ...ORDER } : TU, toUsted = M.some((x) => T[x.w]);
  const back = {}; if (!toUsted) for (const [a, b] of Object.entries(T)) if (!/^(te|ti)$/.test(a)) b.forEach((x) => (back[x] ||= []).push(a));
  const V = M.map((x) => { const o = (toUsted ? T : back)[x.w]; return o ? { ...x, w: o[0], alts: o, you: true } : x; }); V.hers = toUsted ? "usted" : "tú"; return V.some((x) => x.you) ? V : null;
}

/* ---------- the subjects she may add ---------- */
const WHO = { yo: "i", tu: "you", usted: "you", ella: "she", el: "he", nosotros: "we", nosotras: "we", ellos: "they", ellas: "they", ustedes: "you" };
function subjects(T, M, en) {
  const said = (en.toLowerCase().match(/[a-z]+/g) || []).filter((w) => /^(i|you|she|he|we|they)$/.test(w)); let at = 0;
  return T.filter((x, k) => { const who = WHO[x.w]; if (!who || (x.w === "el" && !/é/i.test(x.raw || "")) || (x.w === "tu" && !/ú/i.test(x.raw || "") && !/^(que|no|ya|has|puedes|harias|me|te)$/.test(T[k + 1]?.w)) || /^(por|para|a|de|con)$/.test(T[k - 1]?.w) || M.some((y) => y.w === x.w && !y.free)) return true; const i = said.indexOf(who, at); if (i < 0) return true; at = i; return false; });
}

/* ---------- time and place may stand elsewhere in their part of the sentence ---------- */
const DET = "(?:el |la |los |las |mis? |tus? |sus? |todo |una? |este |esta )*", NOT = `(?!${INF}(?: |$))`;
const MOVES = [
  /(?<=^| )(?:si|cuando|ENCUANTO|AMENOS|aunque|antes de) .+/g, // a whole part of its own, up to its comma
  new RegExp(`(?<=^| )(?:en|por|con|desde|para|a) ${DET}${NOT}[A-Za-z]+(?: de (?:el |la )?[a-z]+)?(?= |$)`, "g"), new RegExp(`(?<=^| )(?:en|por|con|desde|para|a) ${DET}${NOT}[A-Za-z]+(?= |$)`, "g"),
  /(?<=^| )(?:DIARIO|MEDIANOCHE|CADA \w+|EN \w+|PROXIM[AO] \w+|ENTODOS|CLARO|PORAHORA|ENCARRO|APIE|ALFINAL|NORMALMENTE|DEREPENTE|hoy|manana|ayer|siempre|tambien|juntos|juntas|todavia|nunca|ya|por favor|este ano|el \w+ pasado|el (?:lunes|martes|miercoles|jueves|viernes|sabado|domingo)|una (?:hora|semana)|\w+ anos?|por primera vez|hace mucho)(?= |$)/g
];
const BIND = /^(el|la|los|las|un|una|mis?|tus?|sus?|me|te|se|lo|le|nos|de|a|en|EN|con|por|para|he|ha|has|han|hemos|voy|vas|va|vamos|van|habia|habria|muy|mas|no)$/;
const eq = (a, b) => a.w === b.w || (a.alts || []).includes(b.w) || (ONE.test(a.w) && ONE.test(b.w) && !!(a.digit || b.digit)), ONE = /^un[oa]?$/;
function pieces(M) {
  const s = M.map((x) => x.w).join(" "), at = (i) => (i ? s.slice(0, i).trim().split(" ").length : 0), out = [];
  MOVES.forEach((re, r) => { for (const m of s.matchAll(re)) { const a = at(m.index); let n = m[0].split(" ").length; if (!r) { for (let k = a; k < a + n; k++) if (M[k].stop) { n = k - a + 1; break; } } if (n < M.length) out.push([a, n]); } });
  return out.sort((x, y) => y[1] - x[1]);
}
const partOf = (M) => { let p = 0; return M.map((x, k) => { if (k && (/^(y|pero|que|si|cuando|ENCUANTO|aunque|AMENOS|antes)$/.test(x.w) || M[k - 1].stop)) p++; return p; }); };
/* "tomates, cebollas y aguacates": what "y" joins may change places. Not what happens one after the other (me baño y me visto), and only when
   the rest is exactly the same. */
function turned(M, T) {
  const y = M.findIndex((x) => x.w === "y"); if (y < 1 || T.length !== M.length || /^(me|se)$/.test(M[y + 1]?.w) || (M[y + 1]?.w === "no" && M[y + 2]?.w !== "hay")) return null;
  const comma = M.slice(0, y).map((x, k) => (x.stop ? k + 1 : 0)).filter(Boolean).pop() || 0;
  for (let i = 0; i < y; i++) for (let j = y + 2; j <= M.length; j++) { const A = M.slice(i, y), B = M.slice(y + 1, j), pre = M.slice(0, i), post = M.slice(j), sets = [[B, [M[y]], A]];
    if (comma && i < comma) { const a = M.slice(i, comma), b = M.slice(comma, y); sets.length = 0; for (const o of [[b, a, B], [a, B, b], [b, B, a], [B, a, b], [B, b, a]]) sets.push([o[0], o[1], [M[y]], o[2]]); }
    for (const o of sets) { const V = [...pre, ...o.flat(), ...post]; if (V.length === T.length && V.every((x, k) => eq(x, T[k]))) return { pairs: V.map((x, k) => ({ want: x, got: T[k], ok: true })), extra: [] }; } }
  return null;
}
/* -> pairs of the best way to lay hers over the model */
function lay(M, T) {
  const pairs = (m, t) => line(m, t, eq), plain = pairs(M, T); if (plain.pairs.every((p) => p.ok) && !plain.extra.length) return plain; const list = turned(M, T); if (list) return list;
  const part = partOf(M), gone = new Set(), used = new Set(), moved = [];
  for (const [a, n] of pieces(M)) {
    if (M.slice(a, a + n).some((x) => gone.has(x))) continue;
    for (let k = 0; k + n <= T.length; k++) if (!T.slice(k, k + n).some((x) => used.has(x)) && M.slice(a, a + n).every((x, j) => eq(x, T[k + j]))) { for (let j = 0; j < n; j++) { gone.add(M[a + j]); used.add(T[k + j]); } moved.push([a, n, k]); break; }
  }
  if (!moved.length) return plain;
  const keep = new Set(moved), core = () => pairs(M.filter((x) => !gone.has(x)), T.filter((x) => !used.has(x))); let r = core();
  // Only within its own part, and never between two words that belong together
  const place = new Map(r.pairs.filter((p) => p.ok).map((p) => [p.got, M.indexOf(p.want)])); moved.forEach(([a, n, k]) => { for (let j = 0; j < n; j++) place.set(T[k + j], a + j); });
  for (const m of moved) { const [a, n, k] = m, whole = /^(si|cuando|ENCUANTO|AMENOS|aunque|antes)$/.test(M[a].w), before = k ? place.get(T[k - 1]) : -1, after = k + n < T.length ? place.get(T[k + n]) : M.length; if (before === a - 1 && after === a + n) continue;
    const near = [before, after].filter((i) => i >= 0 && i < M.length).some((i) => part[i] === part[a]), edge = (!k || k + n === T.length) && (a === 0 || a + n === M.length), split = k && BIND.test(T[k - 1].w) && before !== a - 1;
    if (split || !(near || whole || edge)) keep.delete(m); }
  if (keep.size < moved.length) { gone.clear(); used.clear(); for (const [a, n, k] of keep) for (let j = 0; j < n; j++) { gone.add(M[a + j]); used.add(T[k + j]); } r = core(); }
  for (const [a, n, k] of keep) for (let j = 0; j < n; j++) r.pairs.push({ want: M[a + j], got: T[k + j], ok: true });
  const bad = (x) => x.pairs.filter((p) => !p.ok).length + x.extra.length; return bad(r) < bad(plain) ? r : plain;
}

/* ---------- a slip of the pen ---------- */
const REAL = "llev/lleg pas/pag cant/cont cas/cos busc/busc".split(" ").map((p) => p.split("/")), thin = (w) => w.replace(/([a-km-qs-z])\1/g, "$1");
const swap = (a, b) => a.length === b.length && lev(a, b) === 2 && [...a].some((_, i) => a[i] !== b[i] && a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
/** One slip in a longer word, never where the ending tells who and when, never when it is a word of its own. */
export function slip(want, got, isWord) {
  if (want.length < 5 || !got || /[A-Z]/.test(want + got) || isWord?.(got) || REAL.some(([a, b]) => (want.startsWith(a) && got.startsWith(b)) || (want.startsWith(b) && got.startsWith(a)))) return false;
  if (thin(got) === thin(want)) return true; if (sound(got[0]) !== sound(want[0])) return false;
  return want.slice(-4) === got.slice(-4) ? lev(want, got) <= 1 || sound(want) === sound(got) : sound(want) === sound(got) || (swap(want, got) && want.slice(-2) === got.slice(-2));
}
/* An accent she forgot is only an accent. One she put at the end where there is none makes another word: trabajo, trabajó. */
const marks = (s) => String(s || "").toLowerCase().replace(/[^\p{L}]/gu, ""), offAccent = (want, got) => marks(want) !== marks(got) && deaccent(marks(want)) === deaccent(marks(got)), other = (want, got) => offAccent(want, got) && /[éóáí]$/.test(marks(got)) && !/[éóáí]$/.test(marks(want)) && marks(got).length > 3;

/* The accents she left out, also in a piece that is said another way: "todos los dias". -> the words as they should be */
const forgotten = (hers, models) => { const F = new Map(); models.flatMap(rawWords).map(marks).forEach((w) => { const k = deaccent(w); F.set(k, (F.get(k) || new Set()).add(w)); }); return hers.map(marks).flatMap((w) => { const f = F.get(deaccent(w)); return f && !f.has(w) ? [[...f][0]] : []; }); };

/* What to say about a wrong one. Laid out word by word it is often plainer: "todos los" lacks "días", it isn't something else than "todos los días". */
function wordByWord(best, typed, E) {
  const M = read(best.model, E, true), T = subjects(read(typed, E, true), M, E), r = line(M, T, eq), miss = r.pairs.filter((p) => !p.ok), size = (ms, ex) => new Set(ms.flatMap((p) => p.want.i)).size + new Set([...ms.flatMap((p) => p.got?.i || []), ...ex.flatMap((x) => x.i)]).size;
  if (best.M.hers || !(miss.length + r.extra.length) || size(miss, r.extra) >= size([...best.miss, ...best.small], best.extra)) return null;
  return { M, T, r, miss, small: [], extra: r.extra, res: new Map(r.pairs.map((p) => [p.want, p.ok ? "ok" : "miss"])) };
}

const SMALL = /^(muy|luego|tambien|ya|todavia|pero|MUCHAS|UNAS|CLARO|entonces|PORAHORA)$/, MORE = /^(pues|MUCHAS|entonces|luego|mismo|bueno|oye|ya|muy|unos|unas)$/;
export function judge({ en, ways, typed, more = [], isWord }) {
  const E = String(en).replace(/[’‘]/g, "'"), T0 = read(typed, E), none = (m) => ({ right: false, verdict: "empty", score: 0, model: m, words: rawWords(m).map((w) => [w, "miss"]), mine: [], diffs: [], extra: [], end: false });
  if (!T0.length) return none(ways[0]);
  let best = null;
  const plain = (s) => tokens(s).map((x) => x.w).join(" ");
  for (const model of [...ways, ...more]) { const A = read(model, E).map((x) => (WHO[x.w] && /^(yo|tu|usted)$/.test(x.w) && /[úo]|usted/i.test(x.raw || "") ? { ...x, free: x.w !== "tu" || /ú/i.test(x.raw) } : x)), both = [A.filter((x) => !x.free)], you = otherYou(both[0], E); if (you) both.push(you);
    both.forEach((M) => {
      const T = subjects(T0, M, E), r = lay(M, T), n = M.length, small = [], miss = [], res = new Map();
      const favor = r.pairs.filter((p) => !p.got && /^(por|favor)$/.test(p.want.w)).length === 2 && /please/i.test(E);
      for (const p of r.pairs) {
        let s = "ok";
        if (!p.ok) s = p.got && !p.want.you && slip(p.want.w, p.got.w, isWord) ? "slip" : !p.got && (SMALL.test(p.want.w) || (favor && /^(por|favor)$/.test(p.want.w)) || (p.want.w === "y" && M.indexOf(p.want) === 0) || (p.want.w === "mucho" && /calor|frio/.test(M[M.indexOf(p.want) + 1]?.w))) ? "small" : "miss";
        else if (p.got && p.want.raw && p.got.raw && !p.want.digit && !p.got.digit && !p.want.you) { if (other(p.want.raw, p.got.raw)) s = "miss"; else if (offAccent(p.want.raw, p.got.raw)) s = "accent"; }
        res.set(p.want, s); if (s === "small") small.push(p); if (s === "miss") miss.push(p);
      }
      const extra = r.extra.filter((x, k, all) => !(MORE.test(x.w) && !(x.w === "unos" && /as$/.test(T[T.indexOf(x) + 1]?.w)) && !(x.w === "unas" && /os$/.test(T[T.indexOf(x) + 1]?.w))) && !(/^(por|favor)$/.test(x.w) && all.filter((y) => /^(por|favor)$/.test(y.w)).length === 2)), slips = [...res.values()].filter((s) => s === "slip").length;
      /* tú here and usted there is neither */
      const mixed = M.some((x) => x.you) && r.pairs.some((p) => !p.want.you && p.got && TU[p.got.w] && !/^(tu|te|tus)$/.test(p.got.w));
      const score = Math.max(0, n - miss.length - small.length * 0.5 - slips * 0.25 - extra.length * 0.5) / n, bad = miss.length + extra.length + (mixed ? 1 : 0) + (small.length > 2 || (small.length && T.length < 2) ? 1 : 0);
      const rank = score - (bad ? 1 : 0) - (M.hers ? 0.001 : 0) + (plain(model) === plain(typed) ? 0.0005 : 0); // of two that fit, the one she wrote
      if (!best || rank > best.rank + 1e-9) best = { rank, score, M, T, r, small, miss, extra, bad, slips, res, model, you: M.hers, mixed };
    }); }
  if (best.bad) best = { ...best, ...(wordByWord(best, typed, E) || {}) };
  const { M, small, miss, extra, bad, slips, res, model, you, r } = best, W = rawWords(model), hers = rawWords(typed), forgot = bad ? [] : forgotten(hers, [model, ...ways]), say = (x, R) => x.i.map((k) => (k ? R[k] : R[k].toLowerCase())).join(" ").replace(/^[^\p{L}\p{N}$]+|[^\p{L}\p{N}]+$/gu, "");
  const state = W.map(() => "ok"), put = (x, s) => x.i.forEach((k) => (state[k] = s)); for (const k of ["accent", "slip", "small", "miss"]) for (const [x, s] of res) if (s === k) put(x, s === "small" ? "miss" : s);
  W.forEach((w, k) => { if (state[k] === "ok" && forgot.includes(marks(w))) state[k] = "accent"; });
  if (you && !bad) M.forEach((x) => x.you && r.pairs.some((p) => p.want === x && p.ok) && put(x, "accent"));
  const off = new Set([...extra, ...r.pairs.filter((p) => p.got && ["miss", "slip"].includes(res.get(p.want))).map((p) => p.got)].flatMap((x) => x.i)), accents = forgot.length > 0 || [...res.values()].includes("accent"), seen = new Set();
  const diffs = [...miss, ...small].sort((a, b) => M.indexOf(a.want) - M.indexOf(b.want)).map((p) => ({ want: say(p.want, W), got: p.got ? say(p.got, hers) : null, small: small.includes(p) })).filter((d) => !seen.has(d.want + d.got) && seen.add(d.want + d.got) && d.want !== d.got);
  const right = !bad, tail = miss.length > 0 && miss.every((p) => !p.got) && !extra.length, last = best.T[best.T.length - 1]?.w;
  return { right, verdict: right ? (small.length ? "short" : slips ? "slip" : you ? "you" : accents ? "accent" : "ok") : best.score >= 0.7 ? "close" : "no", score: best.score, model, words: W.map((w, k) => [w, state[k]]), mine: hers.map((w, k) => [w, !off.has(k)]), diffs, extra: extra.map((x) => ({ raw: say(x, hers) })), end: tail && (DANGLE.es.has(last) || miss.some((p) => M.indexOf(p.want) === M.length - 1)), mixed: best.mixed, accents: forgot, you: bad ? undefined : best.you };
}
