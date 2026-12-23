import{c as ea}from"./chunk-JYW5KHK2.js";import{b as oa,c as fe,d as na,e as sa,f as ra,k as ye}from"./chunk-GJMBP5AE.js";import{e as ge,h as aa,i as ta}from"./chunk-CHG36X7A.js";import{b as Ee}from"./chunk-WBVSWOOP.js";import{j as Y}from"./chunk-HKCBOJVH.js";import{Q as q,R as z,j as Ye,n as Fe,p as Ke,s as _e,t as Je,v as V,w as Xe,x as Ze,y as Qe,z as pe}from"./chunk-4A5ZBTE6.js";import{b as $e,c as We,e as Be,h as Ge,i as Pe,k as Ae,l as Ve,m as he}from"./chunk-TY2NNEDQ.js";import{c as v,d as L}from"./chunk-SWK3KAX7.js";import{J as De,W as U,b as He,ba as Ue,d as M,s as I,u as $,w as de}from"./chunk-ZXTP6MKP.js";var F={exports:{}};(function(e,t,a,s){(function(r){"use strict";let i={en:"a an the of to in on at by for from with and or but so if as is are was were be been being am do does did have has had it its this that these those there here i me my mine you your yours he him his she her hers we us our they them their what which who whom then very really just also too not no yes will would can could shall should may might must one up out about into over than when while all some any".split(" "),es:"el la los las lo un una unos unas de del al a en y e o u pero que con por para se me te le les nos os mi mis tu tus su sus es son era eran fue ser estar esta este esto estos estas eso esa ese esas esos ahi aqui yo tu el ella ellos ellas usted ustedes nosotros vosotros muy tambien ya no si cuando donde hay ha he han has".split(" ")},o={en:"zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty".split(" "),es:"cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte".split(" ")},n={en:[["movie","film"],["mom","mother","mum"],["dad","father"],["kid","child","kids","children"],["car","auto"],["cell","mobile","phone","cellphone"],["store","shop"],["bus","coach"],["eat","have"],["begin","start"],["finish","end"],["happy","glad"],["big","large"],["small","little"],["afraid","scared"],["then","later","after","afterwards","next"],["evening","night"],["watch","see"],["talk","speak","chat"],["fall","autumn"],["apartment","flat"],["quick","fast"],["sick","ill"]],es:[["camion","autobus","bus"],["luego","despues","entonces"],["trabajo","chamba","empleo"],["mirar","ver"],["carro","coche","auto"],["celular","movil","telefono"],["platicar","hablar","charlar"],["pelicula","peli"],["mama","madre"],["papa","padre"],["nino","chico","hijo"],["nina","chica","hija"],["tienda","negocio"],["empezar","comenzar","iniciar"],["terminar","acabar"],["contento","feliz"],["grande","enorme"],["pequeno","chico","chiquito"],["rapido","veloz"],["enfermo","malo"],["departamento","apartamento","piso"],["computadora","ordenador"],["jugo","zumo"],["boleto","billete"],["manejar","conducir"],["lentes","gafas","anteojos"]]},c=[[/\bcan't\b/g,"can not"],[/\bwon't\b/g,"will not"],[/n't\b/g," not"],[/'re\b/g," are"],[/'m\b/g," am"],[/'ll\b/g," will"],[/'ve\b/g," have"],[/'d\b/g," would"],[/'s\b/g,""]],d=k=>String(k||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[’‘`]/g,"'");function m(k,g){let y=[];return String(k||"").replace(/[\p{L}\p{N}’']+/gu,w=>{let S=d(w);g==="en"&&c.forEach(([N,x])=>S=S.replace(N,x));let R=S.split(/[\s']+/).filter(Boolean);return(R.length?R:[""]).forEach((N,x)=>{/^\d+$/.test(N)&&o[g][+N]&&(N=o[g][+N]),y.push({w:N,raw:x?"":w})}),w}),y}function f(k,g){if(k===g)return!0;let y=Math.min(k.length,g.length);if(y<3)return!1;let w=0;for(;w<y&&k[w]===g[w];)w++;return w>=(y>=5?Math.max(4,y-2):y)}let b=(k,g,y)=>f(k,g)||n[y].some(w=>w.some(S=>f(k,S))&&w.some(S=>f(g,S)));function u(k,g,y){y=y==="es"?"es":"en";let w=m(k,y).map(E=>E.w),S=i[y],R=m(g,y).map(E=>({w:E.raw,plain:E.w,key:!S.includes(E.w)&&E.w.length>1})),N=R.filter(E=>E.key);N.forEach(E=>E.hit=w.some(D=>b(E.plain,D,y)));let x={},T=N.filter(E=>!x[E.plain]&&(x[E.plain]=1)),H=T.length?T.filter(E=>E.hit).length/T.length:1,Me=w.length?H>=.75?"ok":H>=.45?"close":"no":"empty";return{score:H,verdict:Me,parts:R.filter(E=>E.w).map(E=>({w:E.w,key:E.key,hit:!!E.hit})),missed:T.filter(E=>!E.hit).map(E=>E.w)}}let h={check:u,words:m,same:b};typeof F=="object"&&F.exports?F.exports=h:r.POCO_TRANSLATE=h})(this)}).call(void 0,void 0,void 0,F.exports,void 0);var re=F.exports;var ie=e=>e.trim().split(`
`).map(t=>t.trim()).filter(Boolean),W=e=>new Set(e.split(" ")),ia=e=>ie(e).map(t=>{let[a,s=""]=t.split(/\s*=>\s*/);return[new RegExp(`(?<=^| )(?:${a})(?= |$)`),s.trim()]}),ua={en:{},es:{}},le=(e,t,a,s=1)=>t.split(" ").forEach((r,i)=>r.split("=").forEach(o=>ua[e][o]=a+i*s));le("en","zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen",0);le("en","twenty thirty forty=fourty fifty sixty seventy eighty ninety",20,10);le("es","cero un=uno=una dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte veintiuno=veintiun=veintiuna veintidos veintitres veinticuatro veinticinco veintiseis veintisiete veintiocho veintinueve",0);le("es","treinta cuarenta cincuenta sesenta setenta ochenta noventa",30,10);le("es","cien=ciento doscientos=doscientas trescientos=trescientas cuatrocientos=cuatrocientas quinientos=quinientas seiscientos=seiscientas setecientos=setecientas ochocientos=ochocientas novecientos=novecientas",100,100);var la={first:1,second:2,third:3,fourth:4,fifth:5,sixth:6,seventh:7,eighth:8,ninth:9,tenth:10,eleventh:11,twelfth:12,thirteenth:13,fourteenth:14,fifteenth:15,sixteenth:16,seventeenth:17,eighteenth:18,nineteenth:19,twentieth:20,thirtieth:30};function ma(e,t,a){let s=ua[a],r=/^(\d+)(st|nd|rd|th|o|a)?$/.exec(e[t]),i=t,o=0,n=null,c=1e9;if(r)return o=+r[1],i++,/^(mil|thousand)$/.test(e[i]||"")&&(o*=1e3,i++),{n:o,to:i};for(;i<e.length;i++){let d=e[i],m=s[d];if(d==="hundred"&&a==="en"&&(n??1)<10&&(n!==null||e[i-1]==="a")){n=(n??1)*100,c=100;continue}if(d===(a==="en"?"thousand":"mil")&&c!==1e3&&(a==="es"||n!==null)){o+=(n??1)*1e3,n=null,c=1e3;continue}if(m!==void 0&&(n===null||n%100===0&&n>=100&&m<100||n%10===0&&n%100>=20&&m<10&&m>0)){n=(n||0)+m,c=m;continue}if(a==="en"&&la[d]<10&&n!==null&&n%10===0&&n%100>=20)return{n:o+n+la[d],to:i+1};let f=s[e[i+1]];if(!(n!==null&&f!==void 0&&(a==="es"?d==="y"&&n%10===0&&n%100>=30&&f>0&&f<10:d==="and"&&c===100)))break}return i>t&&(n!==null||c===1e3)?{n:o+(n||0),to:i}:null}var Ua="(monday|tuesday|wednesday|thursday|friday|saturday|sunday)s?",ca="(bus|coach|taxi|cab|train|plane|subway|boat)",Wa="(?:the|a|an|my|your|his|her|our|puebla|mexico|oaxaca|cancun|mazatlan|guadalajara|monterrey|coyoacan|school|bed|sleep|church)",da={en:ia(`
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
  (?:going to|gonna)(?: go(?= eat| buy| see| and))?(?! ${Wa}(?: |$)) =>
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
  (?:can|could|would|will) you(?: please)? (?:call|order|get|find|request|ask for|book)(?: for)?(?: me)? (?:a|an|#1) ${ca} => CALLRIDE $1
  (?:take|took|taking|catch|caught|ride|rode|get|got) (?:a |the |my |an |#1 )?${ca} => GO $1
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
  (?:before|by|for|on) (?:this |next )?${Ua} => $1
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
`),es:ia(`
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
`)},ha={en:ie(`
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
`),es:ie(`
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
`)},pa={en:ie(`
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
`),es:ie(`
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
`)},ce={en:W("a an the of to in on at by for from with and or so as is are was were be been being am do does did have has had having got it its this that these those there i me my mine you your yours he him his she her hers we us our they them their theirs what which who whom then's will would can could shall may might up into onto about around through across along over than any some all whole anything something anybody just really ahead s re ve ll d m let one times myself yourself himself herself day's because since during toward towards away inside other another thing things"),es:W("el la los las lo un una unos unas de del al a en y e o u con por para se me te le les nos os mi mis tu tus su sus es son era eran fue fueron ser estar esta estan estaba estabamos este esto estos estas eso esa ese yo el ella ellos ellas usted ustedes nosotros nosotras que ha he han has hay habia hubo haya tiene tengo tener tuve tenia tenemos tuviera hace hacia hago estara sera estoy eres durante llevo llevaba si ahi alla existen existe algo queda encuentra siento siente vez veces mismo muy hacia nuestra nuestro va propio propia porque sea haber estado puede pueden puedo")},Se={en:W("then very also already yet still please ever even but too quite actually anymore MUST EVERY WHEN"),es:W("luego despues entonces muy tambien ya todavia aun pero DEBO CADA")},ga={en:W("the a an my your our their and or but of because if than very too at from with by for"),es:W("el la los las un una unos unas mi y e o u pero de del con al a en que para por muy porque si tan")};var ba=e=>he(e).replace(/[^a-z0-9ñ]/g,"").replace(/ñ/g,"n"),B=e=>e.replace(/(?<=[^s])s$/,""),Ne=Object.fromEntries(["en","es"].map(e=>[e,pa[e].map(t=>t.split(" ").map(a=>a.split("=")))])),Ba=Object.fromEntries(["en","es"].map(e=>[e,ha[e].map(t=>t.split(" ").map(a=>a.endsWith("*")?[a.slice(0,-1),!0]:[a,!1]))]));function Oe(e,t,a){let s=n=>/^[A-Z#]/.test(n)?n:ba(n),r=s(e),i=s(t),o=(n,c)=>n.findIndex(d=>d.some(m=>m===c||B(m)===B(c)||m+"es"===c));return!r||!i||r===i?!1:r[0]==="#"&&i[0]==="#"?!0:Ne[a].some(n=>{let c=o(n,r),d=o(n,i);return c>=0&&d>=0&&c!==d})&&!Ne[a].some(n=>{let c=o(n,r);return c>=0&&c===o(n,i)})}var Ga=(e,t,a)=>Ne[a].some(s=>s.some(r=>r.includes(e)&&r.includes(t))),ue=(e,t)=>{let a=ue[t]||(ue[t]=new Map),s=a.get(e);return s||(s=new Set,Ba[t].forEach((r,i)=>{r.some(([o,n])=>n?e.startsWith(o):e===o)&&s.add(i)}),a.size>4e3&&a.clear(),a.set(e,s)),s},xe=(e,t)=>/^[A-Z#]/.test(e)?e:t==="en"?[1,2].reduce(a=>a.replace(/(?<=.{3})(ing|ed|er|est|es|s|e|ly|y|ies)$/,""),e):e.replace(/(?<=.{3})(ariamos|eriamos|iriamos|abamos|iamos|aremos|eremos|iremos|aron|ieron|iera|ieras|ara|aras|ando|iendo|aria|eria|iria|are|ere|ire|ado|ada|ido|ida|ados|adas|idos|idas|amos|emos|imos|aba|aban|ian|ia|io|ar|er|ir|an|en|as|es|os|a|e|i|o|s)$/,""),we=e=>String(e).split(/([\p{L}\p{N}’'‘]+)/u),Pa=[[/^(ca|could|would|should|must|do|does|did|is|are|was|were|has|have|had|wo|ai|need)n'?t$/,(e,t)=>({wo:"will",ca:"can"}[t]||t)+" not"],[/'(s|ll|d|ve|re|m)$|s'$/,(e,t)=>({ll:" will",d:" would",ve:" have",re:" are",m:" am"})[t]||(e==="s'"?"s":"")]];function fa(e,t){let a=[],s=we(e);for(let i=1;i<s.length;i+=2){let o=(i-1)/2,n=s[i-1]||"",c=he(s[i]).replace(/ñ/g,"n").replace(/[’‘]/g,"'");if(/^\d+$/.test(c)&&/\d$/.test(s[i-2]||"")&&a.length){if(n===":"||n==="."){+c&&a.length&&a.push({w:"#"+ +c,i:[o]});continue}if(n===","&&c.length===3){a[a.length-1].w+=c,a[a.length-1].i.push(o);continue}}c!=="o'clock"&&(t==="en"&&Pa.forEach(([d,m])=>c=c.replace(d,m)),c.split(/[^a-z0-9#]+/).filter(Boolean).forEach(d=>a.push({w:d,i:[o]})),/\$\s*$/.test(n)&&a.push({w:"pesos",i:[o]}))}let r=[];for(let i=0;i<a.length;){let o=a[i].w[0]==="#"?null:ma(a.map(n=>n.w),i,t);o?(r.push({w:"#"+o.n,i:[...new Set(a.slice(i,o.to).flatMap(n=>n.i))]}),i=o.to):r.push(a[i++])}a=r;for(let[i,o]of da[t])for(let n=0;n<4;n++){let c=a.map(h=>h.w).join(" "),d=i.exec(c);if(!d||d[0]&&o===d[0])break;let m=c.slice(0,d.index).split(" ").length-1,f=a.slice(m,m+d[0].trim().split(" ").length),b=[...new Set(f.flatMap(h=>h.i))],u=o.replace(/\$(\d)/g,(h,k)=>d[k]||"").split(/\s+/).filter(Boolean).map(h=>({w:h,i:f.find(k=>k.w===h)?.i||b}));if(u.map(h=>h.w).join(" ")===f.map(h=>h.w).join(" "))break;a.splice(m,f.length,...u)}return a}function Va(e,t,a,s){let r=ba(a),i=" "+ya(t)+" ",o=s==="es"?"en":"es",n=c=>String(c).replace(/\([^)]*\)/g,"").split(/[/,;]/).map(d=>ya(d).replace(/^(to|a|an|the|el|la|los|las|un|una) /,"").trim()).filter(Boolean);for(let c of e)if(n(c[s]).some(d=>d===r||B(d)===B(r))){let d=n(c[o]).find(m=>i.includes(" "+m+" ")||i.includes(" "+m+"s "));if(d)return d}return""}var ya=e=>he(String(e)).replace(/[^a-zñ0-9]+/g," ").trim();function ka({vocab:e,text:t,model:a,typed:s,to:r}){let i=re.check(s,a,r);if(i.verdict==="empty")return{kind:"empty",score:0,wrong:[],gone:[],no:!1,why:"",model:[],mine:[]};let o=fa(a,r),n=fa(s,r),c=we(a).filter((l,p)=>p%2),d=we(s).filter((l,p)=>p%2),m=l=>ce[r].has(l.w)||l.w==="#1"||l.w==="not"||l.w==="no"||l.w.length<2,f=(l,p)=>p.slice(Math.min(...l.i),Math.max(...l.i)+1).join(" "),b=(l,p)=>/[A-Z#]/.test(l+p)||ce[r].has(l)||ce[r].has(p)||l[0]!==p[0]&&l.length>5&&$e(l,p)<=2?!1:ye(e,l,p,r==="es").ok,u=(l,p)=>{if(l=l.w,p=p.w,l===p)return!0;if(Oe(l,p,r))return!1;if(Ga(l,p,r))return!0;let O=ue(l,r),j=ue(p,r);for(let P of O)if(j.has(P))return!0;return/^[A-Z#]/.test(l)||/^[A-Z#]/.test(p)?!1:B(l)===B(p)||xe(l,r).length>2&&xe(l,r)===xe(p,r)||l.length>=5&&p.length>=5&&l[0]===p[0]&&$e(l,p)<=(l.length>=9?2:1)&&!(O.size&&j.size)||b(l,p)},h=o.map((l,p)=>({...l,at:p/o.length,k:p})).filter(l=>!m(l)),k=n.map((l,p)=>({...l,at:p/n.length,k:p})).filter(l=>!m(l)),g=[],y=new Set;h.forEach(l=>{y.has(l.w)||(y.add(l.w),n.some(p=>u(l,p))||g.push(l))});let w=k.filter(l=>!o.some(p=>u(p,l))),S=l=>Se[r].has(l.w),R=g.filter(l=>!S(l)),N=g.filter(S),x=[],T=[],H=(l,p,O)=>{w.splice(w.indexOf(p),1),x.push({want:f(l,c),got:f(p,d),from:Va(e,t,/^[A-Z#]/.test(l.w)?f(l,c):l.w,r),sure:O,at:l.at,p:l,o:p})};R.filter(l=>{let p=w.find(O=>Oe(l.w,O.w,r));return p&&H(l,p,!0),!p}).forEach(l=>{let p=w.filter(O=>!S(O)).sort((O,j)=>Math.abs(O.at-l.at)-Math.abs(j.at-l.at))[0];p&&Math.abs(p.at-l.at)<.4?H(l,p,!1):T.push(l)}),w.filter(l=>l.w[0]==="#"||/^(before|after|antes|near|far|cerca|lejos|like|love|hate|gusta|odio|less|fewer|few|bad|stop|last|next|yesterday|today|tomorrow|ayer|hoy|PROXIMO|pasado|pasada|menos|mal|poco|pocos|pocas|sin)$/.test(l.w)).forEach(l=>{w.splice(w.indexOf(l),1),x.push({want:"",got:f(l,d),from:"",sure:!0,at:l.at,p:null,o:l})}),x.sort((l,p)=>l.at-p.at);let E=l=>l.some(p=>/^(not|no|neither|nor|nunca|jamas|nadie|nada|tampoco|ni|sin|ningun|ninguna|ninguno)$/.test(p.w)),D=l=>l.filter(p=>r==="es"?p.w==="no":/^(not|no|neither|nor)$/.test(p.w)).length,Le=E(o)!==E(n)||D(o)>0&&D(n)>0&&D(o)!==D(n),ke=x.length||T.length?"":Ya(o,n,r)?"end":Ka(o,n,h,u,r)?"order":_a(o,n,u)?"count":Xa(t,a,s,r)?"who":Ja(a,s,r)?"when":"",qe=y.size,qa=qe?1-(R.length+(ke?.5:0))/qe:1,ze=!x.length&&!T.length&&!Le&&!ke,me=l=>new Set(l.flatMap(p=>p?p.i:[])),za=me([...x.map(l=>l.p),...T,...N]),Ca=me(x.map(l=>l.o)),Ha=me(h),Da=me(k),Ce=(l,p,O)=>we(l).map((j,P)=>P%2?[j,O.has((P-1)/2)?"miss":p.has((P-1)/2)?"key":null]:[j,null]).filter(j=>j[0]);return{kind:ze?N.length?"nearly":"right":qa<.45?"far":"word",score:i.score,wrong:x.map(({p:l,o:p,...O})=>O),gone:[...T,...ze?N:[]].map(l=>f(l,c)),no:Le,why:ke,model:Ce(a,Ha,za),mine:Ce(s,Da,Ca)}}var Ya=(e,t,a)=>{let s=t[t.length-1]?.w;return ga[a].has(s)&&e[e.length-1]?.w!==s},Fa={en:/^(in|than|between|if|unless|WHEN|before|after|BESIDE)$/,es:/^(en|que|entre|si|AMENOS|cuando|mientras|antes|JUNTO)$/};function Ka(e,t,a,s,r){let i=(d,m)=>d.findIndex(f=>s(m,f)),o=a.filter((d,m)=>a.findIndex(f=>f.w===d.w)===m),n=[];if(o.forEach((d,m)=>o.slice(m+1).forEach(f=>{if(Oe(d.w,f.w,r)){let b=i(t,d),u=i(t,f);b>=0&&u>=0&&b!==u&&n.push([d,f,b<u])}})),n.some(([d,m,f],b)=>n.slice(b+1).some(([u,h,k])=>new Set([d,m,u,h]).size===4&&f!==k)))return!0;let c=(d,m,f)=>d.slice(m+1).filter(b=>!ce[r].has(b.w)&&b.w!=="#1"&&b.w!=="not"&&b.w!=="no"&&!Se[r].has(b.w)).slice(0,f);return e.some((d,m)=>{if(!Fa[r].test(d.w)||d.w==="que"&&!e.slice(0,m).some(u=>/^(mas|menos)$/.test(u.w)))return!1;let f=e.flatMap((u,h)=>u.w===d.w?c(e,h,3):[]),b=t.map((u,h)=>u.w===d.w&&(d.w!=="que"||t.slice(0,h).some(k=>/^(mas|menos)$/.test(k.w)))?c(t,h,1)[0]:null).filter(Boolean);return b.length>0&&f.length>0&&b.every(u=>!f.some(h=>s(h,u))&&e.some(h=>s(h,u)))})}function _a(e,t,a){let s=o=>o.slice(1).map((n,c)=>[n,o[c].w==="a"||o[c].w==="an"?"#1":o[c].w]).filter(([n,c])=>c[0]==="#"&&n.w[0]!=="#"),r=s(e),i=s(t);return r.some(([o,n])=>{let c=i.find(([d])=>a(o,d));return c&&c[1]!==n})}var wa={en:/\b(will|won't|going to(?! (?:the|my|a)\b)|gonna)\b|\w['’]ll\b/i,es:/(^|\s)(voy|vas|va|vamos|van) a \S+[aei]r/i},va={en:/\b(was|were|had|did|didn['’]t|yesterday|last|have|has|told|said|went|bought|paid|\w{2,}ed)\b|\w['’]ve\b/i,es:/(^|\s)(he|ha|hemos|han|fui|fue|tuve|era|estaba|dijo|ayer|pasado|comimos)(?=\s|$)/i},Ja=(e,t,a)=>wa[a].test(t)&&!wa[a].test(e)&&va[a].test(e)&&!va[a].test(t)&&!/\b(if|si|has|have)\b/i.test(a==="en"?e.replace(/^\w+ (have|has) \w+(ed|en)\b/i,""):e);function Xa(e,t,a,s){let r=(o,n)=>n.test(" "+o.toLowerCase().replace(/[^\p{L}]+/gu," ")+" "),i=(o,n)=>r(t,o)&&!r(a,o)&&r(a,n)&&!r(t,n);return s==="es"?i(/ ella /,/ él /)||i(/ él /,/ ella /)||i(/ (mi|mis) /,/ (tu|tus) /)||i(/ (tu|tus) /,/ (mi|mis) /):r(t,/^ i /)&&r(a,/^ (he|she|they|we|you) /)?!0:r(e,/ (ella|él) /)&&(i(/ (she|her) /,/ (he|his|him) /)||i(/ (he|his|him) /,/ (she|her) /))||i(/ (can|could|will|would) you /,/ (can|could|may|shall) i (?!have|see|get)/)||i(/ my /,/ your /)||i(/ your /,/ my /)}var A=e=>String(e).toLowerCase(),$a=(e,t)=>A(e).replace(/[^\p{L}\p{N}]+/gu," ").trim()===A(t).replace(/[^\p{L}\p{N}]+/gu," ").trim(),Za=(e,t)=>($.S.protests||[]).some(a=>a.id===e&&a.ok&&$a(a.a,t)),Ea=(e,{found:t=!1}={})=>e.map(([a,s])=>s==="miss"?`<span class="key miss">${L(a)}</span>`:s==="key"&&t?`<span class="key">${L(a)}</span>`:L(a)).join("");function Aa({id:e,k:t,line:a,typed:s,accept:r}){let{text:i,model:o,to:n}=a,c=e+"-"+t,d=z.now().vocab,m=ka({vocab:d,text:i,model:o,typed:s,to:n}),f=Za(c,s);if(m.kind==="right"||f)return{ok:!0,right:!0,kind:"right",claimed:f,score:m.score,html:$a(s,o)?null:L(o)};let b=m.wrong.slice(0,2).map(g=>g.want?g.from?v(`You wrote “${A(g.got)}”, but “${g.from}” is “${A(g.want)}”.`,`Escribiste “${A(g.got)}”, pero “${g.from}” es “${A(g.want)}”.`):v(`You wrote “${A(g.got)}”. It says “${A(g.want)}”.`,`Escribiste “${A(g.got)}”. Dice “${A(g.want)}”.`):v(`The sentence doesn't say “${A(g.got)}”.`,`La oración no dice “${A(g.got)}”.`));if(m.gone.length&&b.length<2){let g=m.gone.slice(0,3).map(y=>`“${A(y)}”`).join(", ");b.push(v(`Missing: ${g}.`,`Falta: ${g}.`))}m.no&&b.unshift(m.model.some(([g])=>/^(no|not|never|nunca|don['’]t|doesn['’]t|didn['’]t|can['’]t|isn['’]t)$/i.test(g))?v("The sentence says no, and yours doesn't.","La oración dice que no, y la tuya no."):v("Yours says no, and the sentence doesn't.","La tuya dice que no, y la oración no."));let u={end:v("Your sentence stops half way.","Tu oración se queda a la mitad."),order:v("The words are right, but they changed places, so it says something else.","Las palabras están bien, pero cambiaron de lugar y dice otra cosa."),count:v("Look at how many there are.","Fíjate en cuántos son."),who:v("Look at who it is about.","Fíjate de quién habla."),when:v("Look at when it happens.","Fíjate en cuándo pasa.")};m.why&&b.push(u[m.why]);let h={score:m.score,kind:m.kind,html:Ea(m.model),mine:Ea(m.mine)};if(m.kind==="nearly")return{...h,ok:!0,right:!0,stay:!0,head:v("Right, only shorter.","Bien, solo más corta."),say:b};let k={run(){let g=m.wrong.find(R=>R.sure),y=ye(d,o,s,n==="es"),w=m.gone.length>0||!!m.why,S=!m.no&&!g&&!w&&y.ok;return He("protest",{kind:"sentence",item:c,to_es:n==="es",prompt:i,expected:o,answer:s,auto_ok:S}),{ok:S,why:m.no?"One of them says no, and the other doesn't.":g?g.want?`“${A(g.got)}” and “${A(g.want)}” are two different things.`:`The sentence doesn't say “${A(g.got)}”.`:m.gone.length?`Something is still missing: ${m.gone.map(R=>`“${A(R)}”`).join(", ")}.`:m.why?u[m.why].main:y.why}},accept(){($.S.protests=$.S.protests||[]).push({id:c,a:s,d:M(),ok:1}),U(),r?.()}};return{...h,ok:!1,right:!1,head:m.kind==="far"?v("Not this time. Read them side by side.","Esta vez no. Compáralas."):m.gone.length===1&&!m.wrong.length?v("Almost. One word is missing.","Casi. Falta una palabra."):m.wrong.length===1&&!m.gone.length?v("Almost. One word is different.","Casi. Una palabra es distinta."):v("Almost. Look at the marked words.","Casi. Mira lo marcado."),say:m.kind==="far"?[]:b,claim:k}}var Qa=2,Re=()=>{let e=$.S?.next?.fresh;return e&&e.d===M()?{...e,n:e.n||0,s:e.s||{}}:{d:M(),n:0,s:{}}},Sa=(e,t)=>t==="extra"||t==="normal"&&!I.includes(e)&&!!Re().s?.[e],Te=()=>Re().n>=Qa,et=(e,t="normal")=>!Sa(e,t)||!Te();function xa(e,t){let a=V(e,t);if(et(e,t))return a;let s=a.filter(r=>!r.isNew);return s.length?s:V(e,"practice")}function Na(e,t,a){let s=Re(),r=Sa(e,t);return s.s={...s.s,...I.includes(e)?{}:{[e]:1}},r&&a&&s.n++,($.S.next=$.S.next||{}).fresh=s,U(),s.n}var ve=()=>!!$.S?.settings?.es,C=()=>de()==="es",Ra={vocab:["words","palabras"],grammar:["questions","preguntas"],speaking:["phrases","frases"],translate:["paragraphs","párrafos"]},je=Math.floor(Math.random()*4),G=e=>C()||ve()?ge(e):"",at=e=>{let t=e.s.replace(/\s*\([^)]*\)\s*$/,""),a=t.indexOf("___"),s=[e.a[0],...Ke(e.d).slice(0,2)],r=s.map(i=>({text:t.replace("___",i),w:i,at:a}));return{options:r,right:r[0].text}},Ta=e=>({title:e.topic,text:e.tip,help:!C()&&ve()&&e.tipEs||""});function be(e,t){let a=e.it,s=C()?"es":"en",r=t||ra(e,$.S.items[a.id],Ee),i=fe(a),o={id:a.id,ref:a,isNew:e.isNew,practice:e.practice,full:i,tip:Ta(a)};if(r==="spot"||r==="pick"&&t!=="pick"&&!e.retry&&je++%2)return{...o,type:"spot",...at(a)};if(r==="pick")return{...o,type:"pick",s:a.s,options:[a.a[0],...a.d],right:a.a[0]};if(r==="build"){let n=na(a,s),c=!t&&G(a);return{...o,type:"build",...c&&je++%2?{from:c,means:""}:{},tiles:n.bank,trap:n.trap,s:a.s,hint:oa(a),check:d=>sa(a,d,s)}}return r==="say"?{...o,type:"say",text:i,gap:{s:a.s,accept:a.a},tip:null,instead:()=>be(e,"build")}:{...o,type:"type",s:a.s,answers:a.a,show:a.a[0],check:n=>s==="es"?Ge(n,a.a):We(n,a.a,!1),note:(n,c)=>c==="accent"?`Watch the accent: ${Pe(n,a.a)}`:void 0}}function tt(e,t){let a={it:e.ref,isNew:e.isNew,practice:e.practice,retry:e.retry},s=($.S.items[e.ref.id]?.box||0)>=2&&!e.retry;return be(a,t==="pick"||t==="verb"?"spot":t==="spot"?"pick":t==="build"?s?"type":"spot":"build")}function ot(e,t){let a=new Set,s=[];for(let r of e){let i=r.ref;if(r.isNew&&!a.has(i.topic)){a.add(i.topic);let o=z.now().grammar.filter(n=>n.topic===i.topic);if(!o.some(n=>$.S.items[n.id])){let n=o.find(c=>!t.has(c.id))||o[o.length-1];s.push({type:"rule",id:"rule:"+i.id,intro:!0,title:i.topic,text:i.tip,help:Ta(i).help,example:{s:n.s,a:n.a[0]}})}}s.push(r)}return s}function nt(e,t){let a=[...new Set([...t,...e.slice().reverse()])].slice(0,6);return a.length<4?null:{type:"dash",id:"dash",key:de()+":grammar",cards:a.map(s=>({id:s.id,s:s.s,options:[s.a[0],s.d[0]],right:s.a[0]}))}}var Oa=e=>e.tip&&(C()||ve())?`<p>${L(e.tip)}</p>`:null;function Ie(e,t){let a=e.it,s=$.S.items[a.id],r=s?s.box:0,i={id:a.id,ref:a,isNew:e.isNew,practice:e.practice,text:a.text};if(a.kind==="talk")return{...i,type:"talk",min:a.min,tip:C()||ve()?a.tip:"",noRetry:!0};if(t){let c=G(a);return{...i,type:"say",stage:t!=="say-0"&&t!=="say-meaning"&&c?2:t==="say-0"?1:0,need:r>=3?.85:.7,tip:Oa(a),means:"",...t!=="say-0"&&t!=="say-meaning"&&c?{from:c}:{before:c}}}let o=e.retry||!Ee||r<=1?0:r<=3?1:2,n=o&&G(a);return{...i,type:"say",stage:o,need:r>=3?.85:.7,tip:Oa(a),means:"",...n&&je++%2?{from:n}:{before:G(a)}}}var st=e=>{let t={};return e.parts.forEach(a=>{if(a.key){let s=a.w.toLowerCase();t[s]=t[s]||a.hit}}),Object.values(t)};function rt(e){let t=C(),a=e.toLowerCase(),s=o=>t?o.es:o.en,r=o=>t?o.en:o.es,i=t?o=>{let n=Be(o.es.split("/")[0]);return n.length>1&&a.includes(n.toLowerCase())&&Ve(Ae(n),"i").test(e)}:o=>a.includes(o.en.toLowerCase())&&new RegExp("\\b"+Ae(o.en)+"(s|es|ed|d|ing)?\\b","i").test(e);return z.now().vocab.filter(i).sort((o,n)=>s(n).length-s(o).length).slice(0,10).map(o=>({w:s(o),m:r(o).replace(/\s*\([^)]*\)/g,"")}))}function it(e,t){let a=e.it,s=C(),r=s?"en":"es",i=a.s.map(o=>({text:String(o[1]).split(" | ")[0].trim(),model:o[0],lang:s?"es":"en",to:r}));return{id:a.id,ref:a,isNew:e.isNew,practice:e.practice,type:"lines",title:a.title,lines:i,count:i.length,noRetry:!0,live:(o,n)=>st(re.check(n,i[o].model,r)),help:o=>rt(i[o].text).slice(0,5),judge:(o,n)=>Aa({id:a.id,k:o,line:i[o],typed:n}),review:{check:o=>{let n=re.check(o,a.model,r);return{score:n.score,title:n.verdict==="ok"?v("A great translation!","¡Muy buena traducción!"):n.verdict==="close"?v("Close! Compare them.","¡Casi! Compáralas."):v("Compare them","Compáralas")}},done:(o,n)=>(t(o?Math.max(n,.8):Math.min(n,.5)),{ok:o})}}}var lt={grammar:e=>be(e),speaking:e=>Ie(e)},ja=e=>new Map(z.now()[e].map(t=>[t.id,t])),ct={grammar:e=>({text:fe(e),sub:G(e),say:fe(e)}),speaking:e=>({text:e.text,sub:G(e),say:e.text}),translate:e=>({text:e.title,sub:v("comes back tomorrow").main})},ut=e=>{let t=e.filter(a=>a.kind!=="talk"&&ge(a)).map(a=>({id:a.id,word:a.text,right:ge(a)}));return t.length<4?null:{type:"dash",id:"dash",key:de()+":speaking",style:"pairs",cards:t}},Ia=e=>{let t=$.S.items[e.id];return t?Math.max(1,Math.round((new Date(t.due+"T12:00")-new Date(M()+"T12:00"))/864e5)):1};function mt(e,t,a){let s=$.S.items,r=[...new Set(e)].filter(m=>m&&s[m.id]&&!t.has(m.id)&&!a.has(m.id));if(!r.length)return null;let i=r.map(Ia),o=Math.min(...i),n=Math.max(...i),c=r.length,d=o===n?[o===1?"tomorrow":`in ${o} days`,o===1?"mañana":`en ${o} días`]:[`in ${o} to ${n} days`,`en ${o} a ${n} días`];return{n:c,text:v(`remembered. ${c===1?"It comes":"They come"} back ${d[0]}.`,`${c===1?"recordada. Vuelve":"recordadas. Vuelven"} ${d[1]}.`)}}function dt(e,t,a){let s=()=>{let i=new Map;return e().forEach(o=>{let n=t(o),c=i.get(n)||{n:0,of:0};c.of++,($.S.items[o.id]?.box||0)>=1&&c.n++,i.set(n,c)}),i},r=s();return()=>[...s()].filter(([i,o])=>o.n>r.get(i).n).sort((i,o)=>o[1].n-r.get(o[0]).n-(i[1].n-r.get(i[0]).n)||o[1].n/o[1].of-i[1].n/i[1].of).slice(0,2).map(([i,o])=>({name:i,sub:a(o),from:r.get(i).n,to:o.n,of:o.of}))}var Ma=()=>{let e=ea();return e?{id:"next",icon:e,title:v(`Next: ${q[e][0]}`,`Sigue: ${q[e][1]}`),auto:5,go:()=>Y.go("lesson",{skill:e,mode:"normal"},{replace:!0})}:null};function ht(e){let{skill:t,mode:a,sum:s}=e,r=e.acc??s.acc,i=I.filter(pe).length,o=Ye(t,r,a,s.newCount),n=I.includes(t),c=n?Ze(t,{mode:a,correct:e.correct??s.right,total:e.total??s.total,newCount:s.newCount,acc:r}):{trend:a==="normal"?Xe(t,r):null,load:De().skills[t].load,goal:!1};U();let d=Ra[t],m=c.load,f=[];c.trend==="up"?f.push(v(`Level up! Next time: ${m} new ${d[0]}.`,`¡Subes! La próxima: ${m} ${d[1]} nuevas.`)):c.trend==="down"?f.push(v(`Next time a little easier: ${m} new, more review.`,`La próxima, más fácil: ${m} nuevas y más repaso.`)):c.trend==="same"&&t!=="translate"&&r>=.85&&f.push(v(`One more round like this and you get ${m+1} new ones.`,`Otra ronda así y te tocan ${m+1} nuevas.`));let b=ja(t),u=Ue(),h=Y.nextStep(),k=h?.again,g=(s.items||[]).filter(w=>w.ref),y={pct:Math.round(r*100),reward:o,kept:t==="translate"?null:mt(g.map(w=>w.ref),new Set(s.missedIds),new Set(g.filter(w=>w.isNew).map(w=>w.ref.id))),notes:f,grew:e.grew?.()||[],isNew:s.newCount>0,score:e.score,missed:t==="translate"&&s.extra.lines?.length?s.extra.lines:[...new Set(s.missedIds)].map(w=>b.get(w)).filter(Boolean).map(e.miss||ct[t]),day:n?I.map(w=>({icon:w,name:q[w][0],done:pe(w),now:w===t&&a==="normal"&&I.filter(pe).length>i})):null,next:n&&a==="normal"&&Ma()||(h&&!k?{id:"next",icon:h.icon,title:v(`Next: ${h.title}`,`Sigue: ${h.titleEs||h.title}`),go:()=>Y.go(h.go[0],h.go[1],{replace:!0})}:null),again:{id:"again",title:v("One more round","Otra ronda"),go:()=>e.again?e.again():La(t,{mode:"extra"})}};return Na(t,a,s.newCount),Te()&&a!=="practice"&&!c.goal&&(y.grew=[],y.notes.push(v("Enough new things for today. A rest helps it stick.","Ya fue bastante nuevo por hoy. Descansar ayuda.")),y.next||(y.next={id:"enough",title:v("Enough for today","Basta por hoy"),go:()=>Y.back()},y.home={title:v("Review once more","Un repaso más"),go:y.again.go},y.again=null)),c.goal&&(y.goal=!0,y.title=v("Today's three are done!","¡Las tres de hoy, listas!"),y.line=v(`${u} ${u===1?"day":"days"} in a row.`,`${u} ${u===1?"día":"días"} de racha.`)),y}function La(e,{mode:t="normal",restore:a=null}={}){let s=z.now(),r,i=null;if(a){let u=ja(e);if(r=a.items.map(h=>({it:u.get(h.id),isNew:h.isNew,practice:h.practice,retry:h.retry})),r.some(h=>!h.it))return null}else r=xa(e,t);let o=e==="translate"?u=>it(u,h=>i=h):lt[e],n=r.map(o),c=new Set(r.map(u=>u.it.id)),d=[...c].map(u=>r.find(h=>h.it.id===u).it);e==="grammar"&&!a&&(n=ot(n,c)),!n.length&&t==="normal"&&Qe(e);let m=new Set(d.map(u=>u.topic)),f=u=>s.levels[u.lvl].split(" · ")[1]||s.levels[u.lvl],b=dt(()=>e==="grammar"?s.grammar.filter(u=>m.has(u.topic)):s[e].filter(u=>d.some(h=>h.lvl===u.lvl)),e==="grammar"?u=>u.topic:u=>`${q[e][0]}, ${f(u)}`,u=>`${u.n} of ${u.of} ${Ra[e][0]}`);return aa({id:"lesson:"+e,kind:"lesson",title:v(q[e][0],q[e][1]),items:n,restore:a,resume:{skill:e,mode:t},again:e==="grammar"?u=>be({it:u.ref,practice:u.practice,retry:!0}):e==="speaking"?u=>Ie({it:u.ref,practice:u.practice,retry:!0}):void 0,vary:{grammar:tt,speaking:(u,h)=>u.type==="say"?Ie({it:u.ref,isNew:u.isNew,practice:u.practice,retry:u.retry},h):null}[e],onAnswer:(u,h,k,g)=>k&&_e(e,u.ref,h,!!u.practice,g.hard),finale:e==="grammar"?u=>nt(d,u.missed.map(h=>h.ref)):e==="speaking"?()=>ut(d):void 0,onEnd(u){if(!u.total)return{pct:100,score:"",title:v("All caught up!","¡Vas al día!"),line:v("Nothing to review right now.","Nada que repasar por ahora."),next:Ma()};let h=e==="translate",k=h?i??u.acc:null,g=ht({skill:e,mode:t,sum:u,grew:b,acc:k??void 0,...h?{correct:k>=.8?1:0,total:1}:{}});if(h&&(g.pct=Math.round(100*u.right/u.total)),h&&t==="normal"){let y=Ia(d[0]);g.notes.push(y>1?v(`This paragraph comes back in ${y} days.`,`Este párrafo vuelve en ${y} días.`):v("This paragraph comes back tomorrow.","Este párrafo vuelve mañana."))}return u.extra.dash&&(g.tags=[{icon:"checks",text:`Quick finish ${u.extra.dash.n}/${u.extra.dash.of}${u.extra.dash.best?", your best":""}`}]),(u.right===u.total||h)&&(g.line=g.goal?g.line:null),g}})}ta("lesson",(e,t)=>La(e.skill,{mode:e.mode,restore:t}));var ao=e=>{let t=V(e,"normal");return{n:t.length,isNew:t.filter(a=>a.isNew).length,due:Math.min(Je(e).length,Fe[e])}};export{ga as a,Aa as b,et as c,xa as d,Na as e,be as f,tt as g,Ie as h,rt as i,it as j,ut as k,Ia as l,Ma as m,ht as n,La as o,ao as p};
