/* What says the same in a sentence, for idea.js: numbers, ways of saying one thing, and things of a kind that are never the same.
   Made for the words of the paragraphs (Translate); the test for it is next/test/learn/lines-good-wrong.mjs. All words here are plain:
   small letters, no accents (ñ is n), no apostrophes.
     WAYS   [pattern of whole words, what it becomes]   in this order; NAMES IN CAPITALS stand for an idea, "" says nothing of its own
     SAME   one idea per row; "trabaj*" is every word that begins so
     KINDS  one kind per row: two of a kind are two different things; "=" joins words that aren't
     SMALL  words that say nothing of their own
     SOFT   words a good translation may leave out: she is told, and it still counts
     DANGLE no sentence ends on these */

const row = (s) => s.trim().split("\n").map((x) => x.trim()).filter(Boolean), set = (s) => new Set(s.split(" "));
const ways = (s) => row(s).map((l) => { const [a, b = ""] = l.split(/\s*=>\s*/); return [new RegExp(`(?<=^| )(?:${a})(?= |$)`), b.trim()]; });

/* ---------- numbers: "30", "thirty", "treinta" are one word, "#30" ---------- */
const NUM = { en: {}, es: {} }, put = (l, s, from, step = 1) => s.split(" ").forEach((w, i) => w.split("=").forEach((x) => (NUM[l][x] = from + i * step)));
put("en", "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen", 0); put("en", "twenty thirty forty=fourty fifty sixty seventy eighty ninety", 20, 10);
put("es", "cero un=uno=una dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte veintiuno=veintiun=veintiuna veintidos veintitres veinticuatro veinticinco veintiseis veintisiete veintiocho veintinueve", 0);
put("es", "treinta cuarenta cincuenta sesenta setenta ochenta noventa", 30, 10); put("es", "cien=ciento doscientos=doscientas trescientos=trescientas cuatrocientos=cuatrocientas quinientos=quinientas seiscientos=seiscientas setecientos=setecientas ochocientos=ochocientas novecientos=novecientas", 100, 100);
const NTH = { first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10, eleventh: 11, twelfth: 12, thirteenth: 13, fourteenth: 14, fifteenth: 15, sixteenth: 16, seventeenth: 17, eighteenth: 18, nineteenth: 19, twentieth: 20, thirtieth: 30 };
/** The number that begins at words[i]: { n, to } (to: the index after it), or null. */
export function numberAt(words, i, lang) {
  const N = NUM[lang], d = /^(\d+)(st|nd|rd|th|o|a)?$/.exec(words[i]); let k = i, sum = 0, part = null, last = 1e9;
  if (d) { sum = +d[1]; k++; if (/^(mil|thousand)$/.test(words[k] || "")) { sum *= 1000; k++; } return { n: sum, to: k }; }
  for (; k < words.length; k++) {
    const w = words[k], v = N[w];
    if (w === "hundred" && lang === "en" && (part ?? 1) < 10 && (part !== null || words[k - 1] === "a")) { part = (part ?? 1) * 100; last = 100; continue; }
    if (w === (lang === "en" ? "thousand" : "mil") && last !== 1000 && (lang === "es" || part !== null)) { sum += (part ?? 1) * 1000; part = null; last = 1000; continue; }
    if (v !== undefined && (part === null || (part % 100 === 0 && part >= 100 && v < 100) || (part % 10 === 0 && part % 100 >= 20 && v < 10 && v > 0))) { part = (part || 0) + v; last = v; continue; }
    if (lang === "en" && NTH[w] < 10 && part !== null && part % 10 === 0 && part % 100 >= 20) return { n: sum + part + NTH[w], to: k + 1 };
    const more = N[words[k + 1]]; // "treinta y cinco", "a hundred and five"
    if (part !== null && more !== undefined && (lang === "es" ? w === "y" && part % 10 === 0 && part % 100 >= 30 && more > 0 && more < 10 : w === "and" && last === 100)) continue;
    break;
  }
  return k > i && (part !== null || last === 1000) ? { n: sum + (part || 0), to: k } : null;
}

/* ---------- ways of saying it ---------- */
const DAY = "(monday|tuesday|wednesday|thursday|friday|saturday|sunday)s?", RIDE = "(bus|coach|taxi|cab|train|plane|subway|boat)", NOUNS = "(?:the|a|an|my|your|his|her|our|puebla|mexico|oaxaca|cancun|mazatlan|guadalajara|monterrey|coyoacan|school|bed|sleep|church)";
export const WAYS = { en: ways(`
  p m => at night
  (#\\d+) (a m|am) => $1 in the morning
  can not|cannot => not
  no longer => not
  if nothing => unless something
  nothing => not anything
  nobody|no one => not anybody
  never => not ever
  without => not
  not (?:(?:a|the|very|too|so|really|that) )?far(?: away)? => near
  not forget|remember to => REMEMBER
  less dangerous => safe
  half a dozen => #6
  (?:a |#1 )?dozen => #12
  #2 #12 => #24
  twice => #2 times
  a couple of => #2
  o clock|oclock =>
  (#\\d+) years? old|(#\\d+) years? of age => $1 $2
  thank(?:s| you)(?: (?:very much|so much|a lot|lots))?|many thanks => THANKS
  how much|what is the price(?: of)?|what price => HOWMUCH
  too much|too many => TOOMUCH
  too(?=$| please) => also
  (?:bad|terrible|strong|heavy|awful|nasty|horrible|a lot of|lots of) cough(?:ing|s)? => COUGH
  a lot of|lots of|plenty of|a bunch of|tons of|a ton of|loads of|a lot|lots|very much|so much|many|much => LOT
  a (?:little|bit)(?: bit)? of => some
  as a (?:little |small |young )?(?:kid|child|boy|girl)|(?:i was|when i was)( a)? (?:little|young|small|kid|child|boy|girl|(?:little|small|young) (?:kid|child|boy|girl)) => when i was CHILD
  used to =>
  (?:going to|gonna)(?: go(?= eat| buy| see| and))?(?! ${NOUNS}(?: |$)) =>
  go(?= eat| buy| see| and eat)(?: and)? =>
  (?:go|went|goes|going|gone|take|took|taking|make) (?:on )?(?:a|#1) trip|(?:go|went|going) traveling => TRAVEL
  been to => GO to
  (?:wake|woke|waking|get|got|getting) up => WAKE
  (?:go|went|going|goes) to (?:bed|sleep)|(?:fall|fell) asleep => TOBED
  (?:take|took|taking|have|had) (?:a|my) (?:shower|bath)|shower(?:ed)?|bathed? => SHOWER
  (?:get|got|getting) dressed|(?:put|putting) on (?:my|the)? ?clothes|dress(?:ed)? (?:myself)? => DRESS
  (?:eat|ate|eating|eaten|have|had|having|take) (?:my |our |the |a )?(breakfast|lunch|dinner|supper) => $1
  (?:have|had|having) (?:some )?(fish|tacos|chicken|birria|#\\d+ tacos) => eat $1
  (?:by|in (?:the|a)) car|driving|drove|drive => DRIVE
  on foot => WALK
  (?:can|could|would|will) you(?: please)? (?:call|order|get|find|request|ask for|book)(?: for)?(?: me)? (?:a|an|#1) ${RIDE} => CALLRIDE $1
  (?:take|took|taking|catch|caught|ride|rode|get|got) (?:a |the |my |an |#1 )?${RIDE} => GO $1
  dining room => DINING
  living room => LIVING
  mother in law => MOTHERINLAW
  father in law => FATHERINLAW
  sister in law => SISTERINLAW
  (?:grandma|grandmother) and (?:my )?(?:grandpa|grandfather)|(?:grandpa|grandfather) and (?:my )?(?:grandma|grandmother) => grandparents
  (?:mom|mother|mum) and (?:my )?(?:dad|father)|(?:dad|father) and (?:my )?(?:mom|mother|mum) => parents
  next to|beside|right by => BESIDE
  by (?:the |my )?(window|door|room|bedroom|wall|beach|sea|ocean) => BY $1
  daily => every day
  monthly|by the month|(?:per|each|every|a) month => PER month
  weekly|by the week|(?:per|each|every) week => PER week
  (times|#1 time|once) (?:a|per|every|each) (day|week|month|hour) => $1 PER $2
  each => every
  every single => every
  every (monday|tuesday|wednesday|thursday|friday|saturday|sunday|morning|afternoon|evening|night)s? => EVERY $1
  the day of =>
  last night => yesterday
  (?:the )?past => last
  after that|afterwards|later on|later|and then => then
  in the end|finally|eventually|at last => FINALLY
  in my (?:opinion|view)|i think|i believe|i feel like|it seems to me => THINK
  even though|even if|although|though => ALTHOUGH
  for the moment|at the moment|right now|for now => FORNOW
  as soon as|once you|the moment => WHEN
  ^(?:at what time|what time|when (?=is|does|do)) => WHATTIME
  when|while => WHEN
  whether => if
  (?:in|under|on) the name(?: of)? => NAME
  under (\\w+) name => NAME $1
  under (?!the |my |name )(\\w+)$ => under NAME $1
  low priced|low cost|a good price => cheap
  gf => girlfriend
  a c|ac|air con|air conditioner => air conditioning
  television|tv => TV
  (?:phone|ring) (me|her|him|us|them|you) => call $1
  give me a (?:call|ring) => call me
  (?:cell|mobile) phone|cellphone|smartphone|mobile|cell => phone
  (?:text|message|email) me the => send me the
  text me|message me|write (?:to )?me|(?:send|drop|shoot) me (?:a |an |#1 )?(?:text message|text|message|sms) => MESSAGE me
  (?:can|could|may) i (?:have|see|get) => BRING me
  would( also| really)? like(?: to)? => want $1
  ^(?:please )?(?:give|bring|get) me(?= #) => want
  when it (?:is raining|rains) => rain
  (?:go|went|going|gone|come|came|coming|get|got|gotten|getting|head|headed) back => RETURN
  (?:take|make|took) (?:a|the) (left|right)|(?:turn|go) (?:to the )?(left|right) => TURN $1 $2
  (?:go|walk|continue|keep going|keep|head)(?: on)? straight(?: ahead| on)? => STRAIGHT
  excuse me|pardon me|pardon|i am sorry|sorry => EXCUSE
  all of a sudden => suddenly
  how to => to
  for the first time|the first time|first time => first
  (?:before|by|for|on) (?:this |next )?${DAY} => $1
  getting there|(?:get|got) (?:here|there)|(?:get|got) to|arriv(?:e|es|ed|ing) (?:in|at|to|here|there)|arriv(?:e|es|ed|ing)|reach(?:ed)? => ARRIVE
  (?:get|got|getting) (?:into|inside|in|on)|(?:come|go) inside|(?:come|go) in(?=$| when| if)|enter(?:ed|ing)? => ENTER
  (?:get|getting|got|come|came|coming|go|going|went) (?:back )?out => OUT
  leav(?:e|ing) for|depart(?:ing)? for => go to
  at least => ATLEAST
  at most => ATMOST
  what a (?:shame|pity)|(?:shame|pity)|too bad => SHAME
  (?:let me know|warn me|notify me|give me notice) => tell me
  is said|they say|people say => SAY
  city center|city centre|(?:in )?the (?:center|centre)|in the downtown => downtown
  i hope|hopefully|let us hope => HOPE
  more often => more
  (?:on|in) time|punctual(?:ly)? => ONTIME
  (?:good|great|nice)(?: that)?(?= you (?:are|re)) => GLAD
  take care|(?:be )?careful|watch out => CAREFUL
  enjoy(?: yourself| yourselves| it)?|have (?:lots of |some |a lot of )?fun|have a (?:good|great|nice) time => FUN
  (?:head|heading)(?= home| to ) => go
  (?:it is |it )?(?:so |very |really )?sad(?: that)?(?= you) => SHAME
  be ONTIME => ARRIVE ONTIME
  (?:have|has|had) been in => live in
  there(?: is)? not anything => not find anything
  of course|obviously|naturally|clearly|sure => COURSE
  by hand|handmade|hand made => HAND
  sun (?:cream|block|screen|lotion)|sunblock|suncream => sunscreen
  miss (?:those|these) (?:years|days|times) => miss THOSETIMES
  what (would|will|do|did) you do => WHATDO $1
  need to|needs to|have to|has to|had to|got to|must|should|ought to => MUST
  all over(?=$)|all over the place|in (?:every|all) (?:place|places|parts) => everywhere
  playing(?= on the radio) =>
  gone up|went up|go up|going up|increased?|risen|rose|rise => RISE
  gone down|went down|go down|decreased?|fallen|dropped => DROP
  in (?:the )?(?:town|city)(?=$|,| i would) => INTOWN
  cost (?:me|us) => pay
  at #12(?: at night)? => midnight
`), es: ways(`
  (?:un|#1) poc(?:o|a|os|as|quito) de|algo de|poquit[oa] de =>
  (?:un|#1) (?:monton|chorro)(?: de)? => MUCHO
  no (?:son|es|estan|esta) car[oa]s?|no cuestan? mucho|(?:a|de|con) buen precio => barato
  no (?:esta|queda|es)(?: muy| tan)? lejos => cerca
  no (?:esta|queda|es)(?: muy| tan)? cerca => lejos
  menos peligros[oa]s? => mas seguro
  no (?:se )?(?:te )?olvid\\w+ => RECUERDA
  a (?:#1 |un )?lado de|al lado de|junto (?:a|al|de)|pegad[oa] (?:a|al) => JUNTO
  a (?:#1 |un )?lado del|al lado del => JUNTO
  (?:en|con|de) (?:efectivo|cash)|cash|en metalico => efectivo
  (?:me )?(?:ir\\w*|voy|va|vamos|van|fui|fuimos|fue) de viaje|(?:hac\\w+|har\\w+|hic\\w+) (?:un|#1) viaje => VIAJAR
  (?:me )?(?:fui|voy|va|iba|vamos|fue|ir) a (?:la cama|dormir|acostar\\w*) => ACOSTAR
  me dormi|me acost\\w+|me duermo|me acuesto => ACOSTAR
  (?:me )?(?:voy|vas|va|vamos|van) a(?= \\w+(?:ar|er|ir)(?:me|te|se|nos|lo|la|le|los|las)?(?: |$)) =>
  (veces|#1 vez|vez) (?:al dia|por dia|diarias?|cada dia|todos los dias) => $1 PORDIA
  (veces|#1 vez|vez) (?:a la|por|cada) semana => $1 PORSEMANA
  todos los dias|cada dia|a diario|diariamente|diario|dia a dia => DIARIO
  (?:tod[oa]s las|cada|en las|por las) (tarde|manana|noche)s? => CADA $1
  tod[oa]s l[oa]s (\\w+?)s => cada $1
  (?:el |la )?(mes|semana|ano) (?:que viene|que entra|siguiente|entrante) => PROXIMO $1
  otr[oa] (mes|semana|ano) => PROXIMO $1
  proxim[oa]|siguiente => PROXIMO
  (?:tom\\w+|com\\w+|hag\\w+) (?:el|mi) desayuno => desayuno
  (?:me )?hac(?:e|en) falta => necesito
  (?:ech\\w+) de menos => extrano
  (?:comet\\w+|hag\\w+|hac\\w+|teng\\w+) (?:\\w+ )?err?ores|me equivoco|equivocandome => ERROR
  (?:much[oa]|fuerte|mala) tos|tos (?:muy )?(?:fuerte|fea|mala|horrible)|MUCHO tos|tos => TOS
  lo suficiente => suficiente dinero
  si nada => AMENOS algo
  pueblit[oa] => pueblo pequeno
  a menos que|a no ser que|salvo que|excepto si => AMENOS
  facilita|simplifica => hace mas facil
  por suerte|por fortuna|afortunadamente|gracias a dios => SUERTE
  en mi opinion|(?:yo )?creo que|(?:yo )?pienso que|me parece que|opino que => CREO
  ^para mi(?= el | la | es | ese | esa ) => CREO
  con permiso|disculp\\w+|perdon\\w*|permiso => DISCULPE
  (?:siga|vaya|camine|continue|ve|sigue|camina|vayase|sigase)(?: todo)? (?:derecho|recto) => RECTO
  todo derecho|derecho|recto => RECTO
  (?:de|da|gire|voltee|doble|tuerza|vire|gira|dobla|voltea|vuelta)(?: la)?(?: vuelta)? (?:a|hacia) (?:la )?(?:mano )?(izquierda|derecha) => GIRE $1
  (?:cuando era|de) (?:muy )?(?:nin[oa]|pequen[oa]|chic[oa]|chiquit[oa]|joven) => cuando NINEZ
  (?:me )?(?:deb\\w+|teng\\w+ que|tien\\w+ que|ten\\w+ que|hay que|necesit\\w+(?= \\w+(?:ar|er|ir) )) => DEBO
  con (?:tiempo|anticipacion) => temprano
  (?:celular|cel|movil|telefono celular) => telefono
  (?:tom\\w+|agarr\\w+|coj\\w+|cog\\w+) (?:el |un |mi |#1 )?(camion|autobus|bus|taxi|tren|metro|avion) => IR $1
  asi que|por eso|por lo tanto =>
  tener paciencia => paciente
  echar de menos => extranar
`) };

/* ---------- one idea, other words ---------- */
export const SAME = { en: row(`
  GO go goes going went gone travel* visit* TRAVEL come comes came coming
  GO go goes went return* RETURN
  TRAVEL travel* trip
  see sees saw seen seeing watch* look* visit*
  meet meets met know*
  check* look* read reads reading review* see seen saw
  check bill tab
  eat eats ate eaten eating lunch
  eat eaten ate tried try tries taste*
  drink* have having
  get* receive*
  take takes took taking taken bring brings brought bringing carry
  BRING bring brings give gives gave pass hand send get show
  give send pass share
  cook* mak* made prepar* do
  start* begin* began begun
  finish* end*
  stop* quit*
  rent* book* reserv*
  photo* picture* pic pics image*
  sleep* slept asleep TOBED
  stay* remain*
  home house
  town village
  room* bedroom*
  apartment* flat flats
  floor ground
  couch sofa
  store shop
  pharmacy drugstore chemist*
  job jobs work works
  work* labor*
  small little tiny smaller littler
  big large huge enormous gigantic giant immense bigger larger great
  short petite shorter
  quiet* calm* peaceful* tranquil* silent*
  cheap* inexpensive affordable economic*
  expensive cost* pricey
  pay pays paid paying cost costs spend spent
  price HOWMUCH cost costs fare
  safe safer secure
  easy easier simple simpler
  hard harder difficult
  beautiful pretty nice lovely gorgeous cute
  delicious good tasty yummy great rich
  great good amazing incredible wonderful fantastic awesome excellent nice fine
  happy glad content GLAD cheerful pleased
  tired exhausted sleepy
  sunny sun
  rain*
  hot warm heat
  BY BESIDE
  BY near close
  near close nearby
  every EVERY all
  EVERY
  sea ocean
  street* road*
  soccer football
  game* match*
  gift* present*
  taxi cab
  bus coach
  dad father daddy
  mom mother mum mommy mama
  kid* child children boy* girl*
  grandma grandmother granny
  grandpa grandfather
  doctor* physician
  teacher* professor*
  dinner supper
  dinner meal
  medicine* medication* pill* medicament*
  mistake* error*
  goal* aim* objective* target* purpose
  speak* talk* spoke spoken
  tell* told say says said ask* SAY
  shout* yell* scream* cried
  fluent* fluency
  practic* practis*
  learn* stud*
  patien*
  consistent constant consistently constantly persistent
  fortunately luckily thankfully
  app apps application*
  phone telephone
  want*
  like* love enjoy
  love adore*
  early soon
  usually normally generally typically often commonly general
  trendi* trendy fashion* cool* hip hippest popular
  neighborhood* neighbourhood* area district
  everywhere anywhere
  find* found
  last past previous
  next coming following
  leave leaves left leaving OUT exit
  run runs ran running
  buy* bought purchase*
  sell* sold
  win* won
  save* saving*
  keep* continue* still
  still yet
  also as
  think thinks thought THINK believe*
  FINALLY end
  reservation* booking*
  wait*
  rest* relax*
  mrs ms miss madam lady
  recipe*
  REMEMBER remember*
  name* called NAME
  drinks drink beverage* soda sodas
  hope HOPE
  help*
  move* moving
  ALTHOUGH but
  WHEN if
  WHATTIME WHEN
  unless
  suddenly
  stand place stall spot
  insist*
  midnight #12
  invite*
  kilo* kg
  peso*
  WALK walk* stroll*
  life lives living
  lottery lotto
  message* text texts
  ask* request* require*
  DRIVE
  let
  swim* swam swum
  break* broke broken smash* hit
  call*
  promise*
  live*
  hat cap
`), es: row(`
  IR ir ire ira iremos iria iba ibamos voy va vamos van vaya fui fuimos VIAJAR viaj* regres* volv* vuelv*
  venir viene vendra ira ir va acompan*
  VIAJAR viaj* conocer
  despiert* despert* levant* paro par* WAKE
  tom* agarr* coj* cog*
  tom* beb*
  tom* sac*
  ver veo ves ve vemos vi vio vimos mir* vea
  cocin* prepar* hago hace hacer hacia hizo hice haciendo
  comida cena cenar
  JUNTO junto pegad*
  lluvi* llov* lluev*
  sol solead*
  bonit* lind* hermos* bell* precios* bonitisim*
  regres* volv* vuelv*
  empez* empiez* empiec* comenz* comienz* comenc* inici*
  termin* acab*
  rent* alquil* reserv*
  foto fotos fotografia*
  platic* habl* charl* convers*
  MUCHO much* bastante* muchisim*
  suficiente* bastante*
  despues luego entonces posteriormente
  cansad* agotad*
  cabello pelo
  acost* dorm* duerm* durm* ACOSTAR
  necesit* ocup* requier*
  cuarto* recamara* habitacion* dormitorio*
  descans* repos*
  tambien ademas
  barat* economic* accesible*
  car* costos* cuest* cost*
  cafe cafecito
  trabaj* labor* emple* chamb* jale
  gente persona*
  pequen* chic* chiquit*
  pueblo pueblit*
  tranquil* callad* silencios* calmad* quiet*
  segur*
  farmacia* botica*
  piso suelo
  papa padre papi
  mama madre mami
  ninez
  doctor* medic*
  medicin* medicamento* pastilla*
  dijo dije dice dicen decir comento
  quedo quedar* permane* estoy
  baj* chaparr* bajit*
  contento contenta feliz felices alegr*
  fiebre calentura
  camion autobus bus
  carro coche auto
  cuadra* calle* bloque*
  aplicacion* app apps
  telefono telefon* celular
  gratis gratuit*
  uso usar utiliz* us* emple*
  aprend* estudi*
  facil* sencill* simple*
  dificil*
  objetivo* meta* proposito*
  fluid*
  practic*
  orgullos*
  progres* avance* avanz* mejora*
  dinero
  ahorr* junt*
  boleto* billete* pasaje*
  vuelo*
  todavia aun sig* continu* seguim*
  extran*
  paciente* paciencia
  constante* constancia perseverante*
  distra*
  cada todo todos toda todas
  ahora hoy
  esos esas aquellos aquellas
  esper*
  vida
  palabra*
  verdura* vegetal*
  manzana*
  huev* blanquillo*
  compr*
  vendr* viene
  cambi*
  estan esta
  efectivo
  pasado pasada ultimo ultima
  peli pelicula* film*
  cocina
  viv*
  jug* jueg*
  hermos*
`) };

/* ---------- two of a kind are two things ---------- */
export const KINDS = { en: row(`
  bus=coach taxi=cab car=auto train plane=airplane bike=bicycle subway=metro boat=ship truck motorcycle
  monday tuesday wednesday thursday friday saturday sunday
  january february march april may june july august september october november december
  spring summer autumn=fall winter
  breakfast lunch dinner=supper
  morning afternoon=evening=night=tonight=midnight
  yesterday today=tonight tomorrow
  day week weekend month year hour minute
  mother=mom=mum father=dad brother sister son daughter uncle aunt cousin grandmother=grandma grandfather=grandpa husband wife friend neighbor boss teacher doctor grandparents parents MOTHERINLAW FATHERINLAW SISTERINLAW girlfriend boyfriend
  red blue green yellow black white brown pink orange purple gray=grey
  water coffee tea milk juice beer wine soda
  bread egg=eggs cheese meat chicken fish rice beans fruit vegetables soup cake sugar salt apple=apples tomato onion lemon avocado
  dog cat bird horse cow
  house=home apartment=flat school hospital store=shop market church park office bank beach restaurant hotel airport library pharmacy=drugstore station pool movies
  kitchen bathroom bedroom=room garden=yard DINING LIVING
  table chair bed window door floor=ground wall roof
  big=large=huge=enormous=bigger=larger small=little=smaller=tiny
  hot=warm=heat cold=cool
  tall=taller short=shorter
  long=longer short=shorter
  new old=older
  young=younger old=older
  good=great=nice=delicious=beautiful=wonderful=amazing bad=terrible=horrible=awful=ugly
  happy=glad=GLAD sad SHAME
  love=like hate
  early=soon late
  before after
  open=opened close=closed
  near=close far
  left right STRAIGHT
  always sometimes usually=often=normally
  more less=fewer=few
  cheap=inexpensive=cheaper expensive free
  easy=easier=simple=simpler hard=harder=difficult
  safe=safer dangerous
  first second third last next
  rain=raining=rainy snow=snowing=snowy sun=sunny wind=windy cloudy
  buy=bought sell=sold steal=stole make=made
  ARRIVE leave=left=leaving
  ENTER OUT
  win=won lose=lost find=found
  save=saving spend=spent=spending
  english spanish french german italian
  phone computer
  kilo=kilogram pound gram liter
  town=village city
  keep=continue stop
  RISE DROP
  ATLEAST ATMOST
  christmas easter
`), es: row(`
  camion=autobus=bus taxi carro=coche=auto tren avion bicicleta=bici metro barco=lancha camioneta moto=motocicleta
  lunes martes miercoles jueves viernes sabado domingo
  enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre
  primavera verano otono invierno
  desayuno=desayunar almuerzo=almorzar=comida cena=cenar=ceno
  manana tarde=noche
  ayer hoy manana
  dia semana mes ano hora minuto
  madre=mama padre=papa hermano hermana hijo hija tio tia primo=prima abuela abuelo esposo=marido esposa=mujer amigo=amiga vecino=vecina jefe=jefa maestro=maestra=profesor=profesora doctor=doctora=medico
  rojo=roja azul verde amarillo=amarilla negro=negra blanco=blanca cafe rosa naranja=anaranjado morado gris
  agua cafe te leche jugo cerveza vino refresco
  pan huevo queso carne pollo pescado arroz frijol fruta verdura sopa pastel azucar sal manzana naranja
  perro gato pajaro caballo vaca
  casa=hogar departamento=apartamento escuela hospital tienda mercado iglesia parque oficina banco playa restaurante hotel aeropuerto biblioteca farmacia estacion
  cocina bano recamara=cuarto=habitacion jardin=patio
  mesa silla cama ventana puerta piso=suelo pared techo
  grande=enorme pequeno=pequena=chico=chica
  caliente=calor frio=fria=fresco
  alto=alta bajo=baja=bajita=chaparra
  largo=larga corto=corta
  nuevo=nueva viejo=vieja
  joven viejo=vieja
  bueno=buena=bien malo=mala=mal
  bonito=bonita=lindo=hermoso=precioso feo=fea
  feliz=contento=contenta triste
  temprano tarde
  antes despues
  cerca lejos
  izquierda derecha RECTO
  siempre nunca
  mas menos
  barato=barata=economico caro=cara gratis
  facil dificil
  seguro=segura peligroso=peligrosa
  primero=primera segundo=segunda tercero=tercera ultimo=ultima
  PROXIMO pasado=pasada
  lluvia=lloviendo=llueve nieve=nevando sol=soleado viento
  comprar=compre vender=vendi
  ganar=gane perder=perdi
  ahorro=ahorrar gasto=gastar
  ingles espanol frances aleman italiano
  telefono computadora
  kilo libra litro
  pueblo ciudad
  descansar=reposar trabajar
  hablar escribir leer
`) };

export const SMALL = { en: set("a an the of to in on at by for from with and or so as is are was were be been being am do does did have has had having got it its this that these those there i me my mine you your yours he him his she her hers we us our they them their theirs what which who whom then's will would can could shall may might up into onto about around through across along over than any some all whole anything something anybody just really ahead s re ve ll d m let one times myself yourself himself herself day's because since during toward towards away inside other another thing things"),
  es: set("el la los las lo un una unos unas de del al a en y e o u con por para se me te le les nos os mi mis tu tus su sus es son era eran fue fueron ser estar esta estan estaba estabamos este esto estos estas eso esa ese yo el ella ellos ellas usted ustedes nosotros nosotras que ha he han has hay habia hubo haya tiene tengo tener tuve tenia tenemos tuviera hace hacia hago estara sera estoy eres durante llevo llevaba si ahi alla existen existe algo queda encuentra siento siente vez veces mismo muy hacia nuestra nuestro va propio propia porque sea haber estado puede pueden puedo") };
export const SOFT = { en: set("then very also already yet still please ever even but too quite actually anymore MUST EVERY WHEN"), es: set("luego despues entonces muy tambien ya todavia aun pero DEBO CADA") };
export const DANGLE = { en: set("the a an my your our their and or but of because if than very too at from with by for"), es: set("el la los las un una unos unas mi y e o u pero de del con al a en que para por muy porque si tan") };
