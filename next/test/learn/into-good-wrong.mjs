/* What somebody may well write for the lines of es/paras.js, put into Spanish: "+" is right, "-" isn't yet. into_test.mjs reads it.
   "<paragraph>-<line>", then the answers, parted by " | ". LATER was laid aside unseen until the rules were done (first try: 44 of 45 good
   ones and 45 of 45 wrong ones judged rightly). A real answer that was judged wrongly belongs here first.
   Still judged too strictly: another way round the whole thought (me faltan jitomates, el cielo está azul y sin nubes, le van a pegar a la piñata),
   and a looser tense (me dijo que hizo tamales). */
const read = (s) => { let id = ""; return s.trim().split("\n").flatMap((l) => (/^\d+-\d+$/.test(l) ? ((id = l), []) : l.slice(2).split(" | ").map((typed) => ({ id, good: l[0] === "+", typed })))); };
export const FIRST = read(`
0-0
+ Cada día me levanto a las seis.
- Me levanto a las siete todos los días. | Me levanta a las seis todos los días. | Me levanto a las seis todos los | Me levanto todos los días.
0-1
+ Yo me baño y me visto | Me doy un baño y me visto.
- Me baño y | Se baña y se viste.
0-2
+ Tomo el desayuno con mi hermana.
- Desayuno con mi hermano.
0-3
+ Entonces tomo el camión al trabajo. | Después agarro el camión al trabajo. | Tomo el autobús al trabajo.
- Luego tomo el taxi al trabajo. | Luego tomo el camión al
0-4
+ Yo trabajo en una oficina en el centro
- Trabajó en una oficina en el centro. | Trabajo en una oficina. | Trabajo en una escuela en el centro.
0-5
+ Por la noche veo televisión y me acuesto a las once.
- En la noche veo la tele y me acuesto a las diez. | En la noche veo la tele.
1-0
+ Tengo una familia grande.
- Mi familia está grande. | Mi familia es pequeña.
1-1
+ Tengo 2 hermanos y 1 hermana | Tengo una hermana y dos hermanos.
- Tengo tres hermanos y una hermana. | Tengo dos hermanas y un hermano. | Tengo dos hermanos.
1-2
+ Mi madre es maestra y mi padre es doctor. | Mi papá es médico y mi mamá es maestra. | Mi mama es maestra y mi papa es doctor
- Mi mamá está maestra y mi papá está doctor. | Mi mamá es maestra y mi papá es
1-3
+ Mis abuelitos viven en Puebla.
- Mis abuelos vive en Puebla. | Mis padres viven en Puebla. | Mis abuelos viven en
1-4
+ Nosotros tenemos un perro que se llama Canelo
- Tenemos un gato que se llama Canelo. | Tengo un perro que se llama Canelo.
1-5
+ Comemos juntos los domingos.
- Los sábados comemos juntos. | Los domingos comen juntos.
2-0
+ Necesito cebollas, tomates y aguacates.
- Necesito jitomates y cebollas. | Necesitas jitomates, cebollas y aguacates.
2-1
+ cuanto cuesta 1 kilo de jitomate
- ¿Cuánto cuesta un kilo de cebollas? | ¿Cuánto cuesta un kilo?
2-2
+ Cuesta $30
- Son cuarenta pesos. | Son treinta. | Son 13 pesos.
2-3
+ Quiero unas tortillas también. | Yo también quiero tortillas. | También quiero algunas tortillas
- También quiero unas
2-4
+ ¿Tienes queso fresco? | ¿Usted tiene queso fresco?
- ¿Tengo queso fresco? | ¿Tiene queso? | ¿Tiene pan fresco?
2-5
+ Gracias, nos vemos la semana que viene. | Gracias, hasta la próxima semana.
- Gracias, nos vemos la semana pasada. | Gracias, nos vemos la próxima
3-0
+ Hace mucho calor hoy. | Hoy está haciendo mucho calor.
- Hoy hace mucho frío. | Ayer hizo mucho calor. | Hoy es mucho calor.
3-1
+ No hay nubes y el cielo está azul.
- El cielo está azul y hay nubes. | El cielo está gris y no hay nubes. | El cielo está azul y no hay
3-2
+ A mí no me gusta el calor.
- Me gusta el calor. | No me gusta el frío. | No te gusta el calor.
3-3
+ A mí me gusta la lluvia.
- No me gusta la lluvia. | Le gusta la lluvia. | Me gusta la
3-4
+ Hace frío en las montañas en invierno. | En el invierno hace frío en las montañas.
- En verano hace frío en las montañas. | En invierno hace calor en las montañas.
3-5
+ Va a llover mañana. | Mañana lloverá.
- Mañana no va a llover.
4-0
+ Mi casa es chiquita pero bonita. | Mi casa es pequeña pero linda.
- Mi casa es grande pero bonita. | Mi casa está pequeña pero bonita. | Mi casa es pequeña pero fea.
4-1
+ Hay 2 recámaras y 1 cocina. | Hay dos habitaciones y una cocina. | Hay una cocina y dos recámaras.
- Hay tres recámaras y una cocina. | Hay dos recámaras y un baño. | Hay dos recámaras y una
4-2
+ El baño está a un lado de mi cuarto.
- El baño es al lado de mi cuarto. | La cocina está al lado de mi cuarto.
4-3
+ En el comedor hay una mesa grande. | Hay una gran mesa en el comedor.
- Hay una mesa chica en el comedor. | Hay una mesa grande en la cocina. | Hay una mesa grande.
4-4
+ Mi gato se duerme en el sillón.
- Mi perro duerme en el sillón. | Mi gato duermo en el sillón. | Mi gato duerme debajo del sillón.
4-5
+ Yo amo mi casa. | Me encanta mi hogar.
- Odio mi casa.
5-0
+ Buenas tardes, mesa para dos, por favor. | Buenas tardes, una mesa para 2 por favor
- Buenos días, una mesa para dos, por favor. | Buenas tardes, una mesa para tres, por favor.
5-1
+ ¿Me traes el menú, por favor? | ¿Puede traerme el menú, por favor? | ¿Me podría traer la carta, por favor?
- ¿Me trae la cuenta, por favor? | ¿Le trae el menú, por favor? | ¿Me puede traer, por favor?
5-2
+ Quisiera tres tacos al pastor. | Quiero 3 tacos al pastor, por favor.
- Quiere tres tacos al pastor. | Quiero tres tacos.
5-3
+ Mi amiga quiere 1 horchata.
- Mi amigo quiero una horchata. | Mi amigo quiere una cerveza. | Yo quiero una horchata.
5-4
+ La comida está muy buena. | La comida está sabrosa.
- La comida está fría. | Las comidas están deliciosas.
5-5
+ La cuenta por favor | Por favor, la cuenta.
- El menú, por favor.
6-0
+ El sábado pasado yo fui a la playa con mis amigos
- El próximo sábado voy a la playa con mis amigos. | El sábado pasado fue a la playa con mis amigos. | El sábado pasado fui a la playa. | El domingo pasado fui a la playa con mis amigos.
6-1
+ Nos fuimos muy temprano en la mañana. | Salimos temprano por la mañana.
- Salimos muy tarde en la mañana. | Salieron muy temprano en la mañana. | Salimos muy
6-2
+ Comimos tacos de pescado y nadamos en el mar.
- Nadamos en el mar y comemos tacos de pescado. | Nadamos en el mar.
6-3
+ Empezó a llover en la tarde.
- En la mañana empezó a llover.
6-4
+ Regresamos a la casa a las 9 de la noche. | A las nueve de la noche regresamos a casa.
- Regresamos a casa a las diez de la noche. | Regresaron a casa a las nueve de la noche. | Regresamos a casa.
6-5
+ Fue un día maravilloso. | Fue un muy buen día.
- Fue un día malo. | Fue un gran
7-0
+ Vamos a pasar la Navidad en Monterrey este año.
- Este año pasamos la Navidad en Puebla.
7-1
+ Mi tía hará tamales. | Mi tía va a cocinar tamales.
- Mi tío va a hacer tamales. | Mi tía va a comer tamales.
7-2
+ Llegaremos el 23. | Vamos a llegar el día veintitrés.
- Vamos a llegar el veinticuatro. | Va a llegar el veintitrés.
7-3
+ Vamos a cenar a medianoche en Nochebuena. | En Nochebuena vamos a cenar a las 12.
- En Nochebuena vamos a cenar a las once. | En Nochebuena vamos a cenar.
7-4
+ Los niños romperán una piñata.
- Los niños rompieron una piñata. | Los niños van a comprar una piñata. | El niño va a romper una piñata.
7-5
+ Yo no voy a trabajar por una semana.
- Voy a trabajar durante una semana. | No voy a trabajar durante un mes. | No voy a trabajar por una
8-0
+ De niño vivía en un pueblo pequeño. | Cuando yo era niña vivía en un pueblito. | Vivía en un pueblo pequeño cuando era niño.
- Cuando era niño, vivía en una ciudad grande. | Cuando soy niño, vivo en un pueblo pequeño. | Cuando era niño, vivía en un pueblo grande.
8-1
+ Caminaba a la escuela todos los días. | Cada día caminaba a la escuela.
- Todos los días caminaba al trabajo. | Todos los días camina a la escuela. | Todos los días caminaba a la
8-2
+ Mi abuelita hacía tortillas a mano.
- Mi abuelo hacía tortillas a mano. | Mi abuela hace tortillas a mano. | Mi abuela hacía tortillas.
8-3
+ Jugábamos futbol en la calle por las tardes. | En la tarde jugábamos fútbol en la calle.
- En las tardes jugaban futbol en la calle. | En las tardes jugábamos futbol en la playa. | En las tardes jugamos futbol en la calle.
8-4
+ No teníamos internet, pero éramos felices.
- Había internet, pero éramos felices. | No había internet, pero estábamos tristes. | No había internet.
8-5
+ Yo extraño esos años. | Echo de menos esos años.
- Extraño ese año. | Extrañas esos años.
9-0
+ Buenas noches, yo tengo una reservación.
- Buenos días, tengo una reservación. | Buenas noches, tiene una reservación. | Buenas noches, tengo una
9-1
+ Está bajo el nombre Smith. | La reservación está a nombre de Smith.
- Es a nombre de Smith. | Está a nombre de.
9-2
+ ¿Tiene aire acondicionado el cuarto? | ¿Hay aire acondicionado en la habitación?
- ¿La habitación tiene internet? | ¿Las habitaciones tiene aire acondicionado? | ¿La habitación tiene aire?
9-3
+ ¿A qué hora sirven el desayuno?
- ¿A qué hora está el desayuno? | ¿A qué hora es la cena? | ¿A qué hora es?
9-4
- ¿Me podría pedir un camión, por favor? | ¿Te puedo pedir un taxi, por favor? | ¿Me podría pedir un, por favor?
9-5
+ Gracias por todo.
- Muchas gracias por nada. | Muchas gracias por.
10-0
+ Buen día, señora Carmen. | Buenos días, doña Carmen.
- Buenas noches, señora Carmen. | Buenos días, señor Carmen.
10-1
+ Gracias por la cena ayer. | Gracias por la cena de anoche.
- Gracias por el desayuno de ayer. | Gracias por la cena de hoy.
10-2
+ El mole estaba buenísimo.
- El mole está delicioso. | El mole era delicioso. | El mole estaba horrible.
10-3
+ ¿Me puedes mandar la receta? | ¿Puede enviarme la receta? | ¿Me mandas la receta?
- ¿Te puedo mandar la receta? | ¿Me puede mandar la cuenta?
10-4
+ Lo quiero hacer para mis papás. | Quiero cocinarlo para mis padres.
- Quiero hacerlo para mis hijos. | Quiero hacerlo.
10-5
+ Hasta el domingo. | Te veo el domingo.
- Nos vemos el lunes. | Nos vimos el domingo.
10-6
+ Que tengas un buen día.
- Que tenga una buena noche. | Que tenga un mal día. | Que tengo un buen día.
11-0
+ He vivido en México por dos años. | Vivo en México desde hace 2 años.
- Llevo tres años viviendo en México. | Viví dos años en México. | Llevo dos años viviendo en
11-1
+ Yo he aprendido mucho español.
- Voy a aprender mucho español. | Ha aprendido mucho español. | He aprendido mucho inglés.
11-2
+ Nunca he comido los chapulines. | No he comido chapulines nunca.
- He comido chapulines. | Nunca ha comido chapulines. | Nunca como chapulines.
11-3
+ ¿Usted ha ido a Oaxaca? | ¿Alguna vez has ido a Oaxaca?
- ¿He ido a Oaxaca? | ¿Vas a ir a Oaxaca? | ¿Has ido a?
11-4
+ Mis amigas me han ayudado mucho. | Mis amigos me ayudaron mucho.
- Mis amigos me ha ayudado mucho. | He ayudado mucho a mis amigos. | Mis amigos me han ayudado poco.
11-5
+ Todavía no aprendo a bailar la cumbia. | No he aprendido a bailar cumbia todavía.
- Ya aprendí a bailar cumbia. | Todavía no he aprendido a cantar cumbia. | Todavía no he aprendido a bailar.
11-6
+ Pero ya encontré mi taquería favorita. | Pero ya encontré mi puesto favorito de tacos.
- Pero ya encontró mi puesto de tacos favorito. | Pero todavía no encuentro mi puesto de tacos favorito.
12-0
+ Trae un sombrero y bloqueador. | Lleve bloqueador y un sombrero. | Lleva bloqueador solar y sombrero.
- Lleva bloqueador y un paraguas. | Lleva bloqueador y un
12-1
+ No tome agua de la llave. | No tomes el agua de la llave.
- Toma agua de la llave. | No tomes agua.
12-2
+ En Oaxaca, prueba las tlayudas.
- Probé las tlayudas en Oaxaca.
12-3
- Siempre pregunta el precio después de subirte al taxi. | Siempre pregunta el precio.
12-4
+ No olvide su pasaporte. | No te olvides de tu pasaporte. | Que no se te olvide tu pasaporte.
- Olvida tu pasaporte. | No olvido tu pasaporte. | No olvides mi pasaporte.
12-5
+ Tenga cuidado en la noche.
- Tengo cuidado en la noche. | Ten cuidado en la mañana. | No tengas cuidado en la noche.
12-6
+ ¡Y que te diviertas!
- ¡Y descansa!
13-0
+ Espero que mañana no llueva.
- Espero que llueva mañana. | Espero que no llueve mañana. | Ojalá que no llueva hoy.
13-1
+ Mi madre quiere que la llame más. | Mi mamá quiere que le llame más seguido.
- Quiero que mi mamá me llame más. | Mi mamá quiere que le hablo más. | Mi mamá quiere que le hable menos.
13-2
+ Yo necesito que me ayudes con la mudanza. | Necesito tu ayuda con la mudanza.
- Necesitas que te ayude con la mudanza. | Necesito que me ayudas con la mudanza. | Necesito que me ayudes.
13-3
+ Es importante llegar a tiempo. | Es importante que nosotros lleguemos a tiempo.
- Está importante que lleguemos a tiempo. | Es importante que llegamos a tiempo. | Es importante que lleguemos tarde.
13-4
+ Me da mucho gusto que estés aquí. | Me alegro de que estés aquí. | Qué bueno que estás aquí.
- Me alegra que seas aquí. | Me alegra que esté aquí mi papá. | Me alegra que no estés aquí.
13-5
+ Dígale que traiga las tortillas. | Dile a él que traiga las tortillas.
- Dile que trae las tortillas. | Dile que traiga el pan.
14-0
+ Tenía 8 años cuando vi el mar por primera vez.
- Tengo ocho años cuando vi el mar por primera vez. | Era ocho años cuando vi el mar por primera vez. | Tenía ocho años cuando vi el mar.
14-1
+ Íbamos en coche a Mazatlán con mis tíos. | Íbamos a Mazatlán en carro con mi tía y mi tío.
- Vamos en carro a Mazatlán con mis tíos. | Íbamos en carro a Mazatlán con mis abuelos.
14-2
+ Hacía mucho calor y sonaba música de banda en la radio.
- Hacía mucho frío y en el radio sonaba música de banda. | Hace mucho calor y en el radio suena música de banda. | Hacía mucho calor y en el radio sonaba.
14-3
+ De repente mi prima gritó: ¡mira! | De pronto, mi prima gritó: ¡Mira!
- De repente mi tío gritó: ¡Mira! | De repente mi primo grita: ¡Mira! | De repente mi primo gritó.
14-4
+ El mar era inmenso y muy azul.
- El mar estaba enorme y muy verde. | El mar era pequeño y muy azul. | El mar es enorme y muy azul.
14-5
+ Yo corrí al agua y no quería salir.
- Corrí al agua y quería salir. | Corrí al agua y no quería
15-0
+ Le compré un regalo a mi novia.
- Mi novia me compró un regalo. | Compré un regalo para mi novio. | Compraré un regalo para mi novia.
15-1
+ Me costó quinientos pesos. | Pagué $500 por él.
- Pagué cincuenta pesos por él. | Pagó quinientos pesos por él. | Pagué quinientos.
15-2
+ Estuve caminando por el mercado durante una hora.
- Caminé por el mercado durante dos horas. | Caminé por la playa durante una hora. | Caminé por el mercado.
15-3
+ Es por su cumpleaños.
- Está para su cumpleaños. | Es para su
15-4
+ Lo tengo que envolver para el viernes. | Debo envolverlo antes del viernes.
- Tengo que envolverlo para el jueves. | Tengo que envolverlo.
15-5
+ ¡Gracias por su ayuda! | ¡Muchas gracias por tu ayuda! | Gracias por ayudarme
15-6
+ Mañana voy a Puebla para verla. | Me voy a Puebla mañana para verla. | Mañana salgo a Puebla a verla.
- Mañana salgo de Puebla para verla. | Mañana salgo para Puebla para verme. | Mañana salgo para Puebla.
16-0
+ Aprendería a cocinar mole si tuviera más tiempo. | Si yo tuviera más tiempo, aprendería a hacer mole.
- Si tengo más tiempo, aprendo a cocinar mole. | Si tuviera más dinero, aprendería a cocinar mole. | Si tuviera más tiempo, aprendería a
16-1
+ Iría al mercado todos los días si viviera en Oaxaca. | Si viviera en Oaxaca, iría al mercado diario.
- Si viviera en Oaxaca, iría al mercado. | Si vivo en Oaxaca, voy al mercado todos los días. | Si fuera al mercado, viviría en Oaxaca todos los días.
16-2
+ Si ganara la lotería, compraría una casa cerca de la playa. | Compraría una casa cerca del mar si ganara la lotería.
- Compraría una casa lejos de la playa si ganara la lotería. | Compraré una casa cerca de la playa cuando gane la lotería.
16-3
+ ¿Qué haría usted si no tuviera que trabajar?
- ¿Qué harías si tuvieras que trabajar? | ¿Qué haría yo si no tuviera que trabajar? | ¿Qué harías si no tuvieras que?
16-4
+ Viajaría en camión por todo México.
- Viajaría por todo México en avión. | Viajé por todo México en autobús. | Viajaría por todo México.
16-5
+ Pero por ahora voy a seguir ahorrando. | Pero por ahora seguiré ahorrando.
- Pero por ahora voy a seguir gastando. | Pero por ahora voy a dejar de ahorrar. | Pero por ahora voy a seguir
17-0
+ Mi suegra me dijo que ella había hecho tamales. | Mi suegra me contó que había hecho tamales.
- Le dije a mi suegra que había hecho tamales. | Mi suegro me dijo que había hecho tamales. | Mi suegra me dijo que va a hacer tamales. | Mi suegra me dijo que había hecho
17-1
+ Ella me preguntó si quería llevarme unos a casa. | Me preguntó si me quería llevar unos a la casa.
- Le pregunté si quería llevarse unos a casa. | Me preguntó si quería comer unos en casa. | Me preguntó si quería llevarme.
17-2
+ Yo le dije que ya había comido demasiado. | Le dije que ya había comido mucho.
- Me dijo que ya había comido demasiado. | Le dije que ya había comido.
17-3
+ Ella insistió en que me llevara por lo menos 12. | Insistió en que me llevara mínimo una docena.
- Insistí en que me llevara por lo menos una docena. | Insistió en que me llevara como máximo una docena. | Insistió en que me llevara por lo menos.
17-4
+ Me dijo que regresara el próximo domingo.
- Luego le dije que regresara el próximo domingo. | Luego me dijo que regresó el domingo pasado.
17-5
+ Yo le prometí que iba a llevar las bebidas. | Le prometí llevar los refrescos.
- Me prometió que llevaría las bebidas. | Le prometí que llevaría la comida.
18-0
+ Llámame cuando llegues a Guadalajara. | Cuando llegue a Guadalajara, llámeme. | Márcame cuando llegues a Guadalajara.
- Cuando llegues a Guadalajara, llámalo. | Cuando llego a Guadalajara, llámame. | Cuando salgas de Guadalajara, llámame. | Cuando llegues a Guadalajara.
18-1
+ Te esperaré aunque sea tarde. | Voy a esperarte aunque sea tarde.
- Me esperas aunque sea tarde. | Te espero aunque sea temprano. | Te espero aunque.
18-2
+ Voy a dejarte las llaves para que puedas entrar. | Te dejaré las llaves para que entres.
- Me dejas las llaves para que pueda entrar. | Te dejo las llaves para que puedas salir. | Te dejo las llaves para que
18-3
+ Mándame un mensaje antes de salir del aeropuerto.
- Mándame un mensaje después de salir del aeropuerto. | Mándame un mensaje antes de que salga del hotel. | Mándale un mensaje antes de salir del aeropuerto.
18-4
+ Vamos a comer birria en cuanto llegues. | Cuando llegues, vamos a ir a comer birria.
- En cuanto llegue yo, vamos a comer birria. | En cuanto llegues, fuimos a comer birria. | En cuanto llegues, vamos a comer.
18-5
+ Claro, a menos que estés muy cansada.
- A menos que estoy muy cansado, claro. | A menos que seas muy cansado, claro. | A menos que no estés cansado, claro.
19-0
+ Te habría invitado a cenar si hubiera sabido que estabas en la ciudad.
- Si hubieras sabido que estaba en la ciudad, me habrías invitado a cenar. | Si sé que estás en la ciudad, te invito a cenar. | Si hubiera sabido que estabas en la ciudad.
19-1
+ Habríamos ido al partido de fútbol juntos. | Nosotros hubiéramos ido juntos al partido de futbol.
- Habrían ido juntos al partido de futbol. | Vamos a ir juntos al partido de futbol. | Habríamos ido juntos al cine.
19-2
+ Debería haber checado mis mensajes.
- Debo revisar mis mensajes. | Debí haber revisado tus mensajes. | Debiste haber revisado mis mensajes.
19-3
+ Es una pena que te hayas ido tan pronto. | Qué lástima que te fueras tan pronto.
- Qué lástima que me haya ido tan pronto. | Qué bueno que te hayas ido tan pronto. | Qué lástima que te hayas ido.
19-4
+ Avísame antes de venir la próxima vez. | Para la próxima, avísame antes de venir.
- La próxima vez, avísame después de venir. | La última vez, avísame antes de venir. | La próxima vez, avísame antes de.
19-5
+ Me gustaría que conocieras a mi familia. | Me encantaría que usted conociera a mi familia.
- Me encanta que conoces a mi familia. | Me encantaría que conocieras a.
20-0
+ Las rentas han subido mucho en la Ciudad de México. | En la Ciudad de México las rentas subieron mucho.
- En la Ciudad de México, las rentas han bajado mucho. | En la Ciudad de México, las rentas ha subido mucho.
20-1
+ Los departamentos amueblados se rentan al mes. | Se rentan departamentos amueblados por mes.
- Los departamentos amueblados se venden por mes. | Los departamentos amueblados se rentan por semana. | Los departamentos se rentan por mes.
20-2
+ Normalmente piden un aval y un depósito.
- Nunca piden un depósito y un aval. | Normalmente pido un depósito y un aval. | Normalmente piden un depósito.
20-3
+ Dicen que la Roma es la colonia más de moda.
- Se dice que la Roma es la colonia menos de moda. | Se dice que la Roma está la colonia más de moda. | Se dice que la Roma es la colonia más.
20-4
+ El español se habla en todos lados, claro. | Por supuesto, el español se habla en todas partes.
- Se habla inglés en todos lados, claro. | No se habla español en todos lados, claro. | Se habla español en, claro.
20-5
+ Ya no encuentras nada barato en el centro. | En el centro ya no se encuentra nada barato.
- Ya no se encuentra nada caro en el centro. | Ya no se encuentra nada en el centro.
20-6
+ Finalmente encontré un departamento pequeño en Coyoacán. | Al final encontré un depa chico en Coyoacán. | Por fin encontré un departamento pequeño en Coyoacán.
- Al final, encontró un departamento pequeño en Coyoacán. | Al final, encontré un departamento grande en Coyoacán. | Al final, encontré un departamento pequeño.
0-1
+ Me baño y luego me visto.
- Me baño y me viste.
0-2
+ Yo desayuno junto con mi hermana.
- Desayuno mi hermana.
0-4
+ Trabajo en una oficina del centro.
1-4
+ Tenemos una perra que se llama Canelo.
- Tenemos un perro que me llama Canelo.
1-5
+ Los domingos comemos todos juntos.
2-5
+ Gracias, te veo la próxima semana.
3-4
+ Hace frío en la montaña en invierno.
4-2
+ El baño queda junto a mi cuarto.
4-3
+ Hay una mesa muy grande en el comedor.
6-1
+ Salimos muy temprano de la mañana.
6-5
+ Fue un excelente día.
7-1
+ Mi tía va a hacer unos tamales.
8-1
+ Todos los días me iba caminando a la escuela.
9-4
+ ¿Me puede conseguir un taxi, por favor?
10-3
+ ¿Me podrías pasar la receta, por favor?
10-5
+ Nos vemos este domingo.
11-0
+ Ya llevo dos años viviendo en México.
12-3
+ Pregunta siempre el precio antes de subir a un taxi.
13-4
+ Estoy contento de que estés aquí.
14-2
+ Hacía muchísimo calor y en la radio tocaban música de banda.
15-2
+ Anduve por el mercado una hora.
18-0
+ Llámame en cuanto llegues a Guadalajara.
18-3
+ Avísame antes de salir del aeropuerto.
20-6
+ Al final encontré un departamentito en Coyoacán.
0-0
+ Todos los días me paro a las seis.
2-1
+ ¿Qué precio tiene el kilo de jitomate?
3-3
+ La lluvia me gusta.
4-0
+ Mi casa es pequeña, pero es bonita.
4-5
+ Mi casa me encanta.
5-5
+ La cuenta, porfa.
6-2
+ Nadamos en el mar y comimos unos tacos de pescado.
6-4
+ Regresamos a la casa a las 9 pm.
- Regresamos a casa a las nueve de la mañana.
9-0
+ Buenas noches, tengo reservación.
11-1
+ He aprendido muchísimo español.
12-5
+ Cuídate en la noche.
13-0
+ Ojalá y no llueva mañana.
14-4
+ El mar era enorme y azulísimo.
15-4
+ Necesito envolverlo para el viernes.
16-3
+ ¿Qué harías si no necesitaras trabajar?
18-5
+ A menos de que estés muy cansado, claro.
0-5
- En la noche me acuesto y veo la tele a las once.
1-3
- Mis abuelos viven a Puebla.
4-1
- Hay dos cocinas y una recámara.
5-3
- Mi amigo quería una horchata.
10-4
- Quiero que lo hagan mis papás.
12-1
- No tomes agua de la botella.
13-5
- Dile que traigas las tortillas.
14-0
- Tenía ocho años cuando vi el mar por última vez.
16-2
- Compraría una casa cerca de la playa si ganaría la lotería.
17-3
- Insistió en que se llevara por lo menos una docena.
18-1
- Te espero aunque es tarde.
18-4
- En cuanto llegues, vas a comer birria.
19-0
- Si hubieras sabido que estabas en la ciudad, te habría invitado a cenar.
20-5
- Ya no se encuentra nada barato.
2-3
- También quiero unos tortillas.
3-0
- Hoy está mucho calor.
4-4
- Mi gato duerme en la sillón.
5-4
- La comida estaba deliciosa.
6-0
- El sábado pasado fui a la playa con sus amigos.
6-3
- En la tarde terminó de llover.
8-0
- Cuando fui niño, viví en un pueblo pequeño.
9-3
- ¿A qué hora es la desayuno?
10-1
- Gracias para la cena de ayer.
11-2
- Nunca he comiendo chapulines.
11-5
- Todavía he aprendido a bailar cumbia.
12-0
- Lleva bloqueador o un sombrero.
13-3
- Es importante que llegan a tiempo.
14-5
- Corrí al agua y no podía salir.
15-1
- Pagué quinientos dólares por él.
19-3
- Qué lástima que te hayas quedado tan pronto.
20-2
- Normalmente piden un depósito o un aval.
`);
export const LATER = read(`
0-0
+ Me levanto a las 6 todos los días | Yo me levanto todos los días a las 6:00
0-2
- Desayunas con mi hermana.
0-5
+ Veo la tele en la noche y me acuesto a las 11.
- En la noche veo la tele y me acuesto a las
1-2
- Mi mamá es doctora y mi papá es maestro.
1-4
+ Tenemos un perro llamado Canelo.
1-5
+ Cada domingo comemos juntos.
2-0
+ Yo necesito jitomates, aguacates y cebollas
2-1
+ ¿Cuánto cuesta un kilo de tomates? | ¿Cuánto es el kilo de jitomate?
2-2
+ Son 30 pesos.
2-3
- También quiere unas tortillas.
2-4
+ ¿Hay queso fresco?
2-5
+ Muchas gracias, nos vemos la próxima semana.
- Gracias, nos vemos mañana.
3-4
- En invierno está frío en las
3-5
- Mañana va a nevar. | Hoy va a llover.
4-2
+ El baño está junto a mi habitación.
- El baño está lejos de mi cuarto.
4-5
- Me encanta tu casa.
5-2
- Quiero cuatro tacos al pastor.
5-4
- La comida está.
6-0
+ Fui a la playa con mis amigos el sábado pasado.
6-2
- Nadamos en el mar y comimos tacos de pollo.
6-3
+ Por la tarde comenzó a llover.
- En la tarde empezó a nevar. | En la tarde empieza a llover.
6-5
- Es un gran día.
7-0
+ Este año pasaremos Navidad en Monterrey.
- Este año van a pasar la Navidad en Monterrey. | Este año vamos a pasar la Navidad.
7-1
- Mi tía hizo tamales.
7-2
- Llegamos el veintidós.
7-3
- En Nochebuena vamos a desayunar a medianoche.
7-5
+ No trabajaré por una semana.
8-2
+ Mi abuela hacía las tortillas a mano.
9-2
+ ¿El cuarto tiene clima?
9-3
+ ¿Cuándo es el desayuno?
9-4
+ ¿Podría pedirme un taxi, por favor? | ¿Me puedes llamar un taxi, por favor?
10-2
+ El mole estuvo muy rico.
10-3
- ¿Me puede mandar la?
10-4
- Quiere hacerlo para mis papás.
10-6
+ Ten un bonito día.
11-0
+ Llevo 2 años en México.
11-1
+ Ya aprendí mucho español.
12-0
- Llevo bloqueador y un sombrero.
12-1
- No tomo agua de la llave.
12-2
+ Pruebe las tlayudas en Oaxaca.
- Prueba los tacos en Oaxaca.
12-3
+ Siempre pregunta el precio antes de tomar un taxi. | Antes de subirte al taxi, siempre pregunta el precio.
- Nunca preguntes el precio antes de subirte al taxi.
12-5
+ Ten cuidado de noche.
12-6
+ ¡Diviértete!
- ¡Y me divierto!
13-0
+ Ojalá mañana no llueva.
13-5
- Dime que traiga las tortillas.
14-0
+ Cuando vi el mar por primera vez, tenía ocho años.
- Tenía ocho años cuando vio el mar por primera vez.
14-1
- Íbamos en camión a Mazatlán con mis tíos.
14-4
+ El mar era muy azul y enorme.
14-5
+ Corrí al agua y no me quería salir.
- Corrió al agua y no quería salir.
15-2
+ Caminé una hora por el mercado.
15-3
- Es para mi cumpleaños.
15-4
- Tienes que envolverlo para el viernes.
15-5
- ¡Gracias por mi ayuda! | ¡Gracias por tu!
15-6
- Ayer salí para Puebla para verla.
16-2
- Compraría una casa cerca de la playa.
16-3
+ ¿Tú qué harías si no tuvieras que trabajar?
16-4
+ Yo viajaría por todo México en autobús.
17-2
- Le dije que no había comido demasiado.
17-4
+ Luego me dijo que volviera el domingo que viene.
- Luego me dijo que regresara el próximo sábado.
17-5
- Le prometí que llegaría las bebidas.
18-3
+ Antes de salir del aeropuerto, escríbeme.
18-5
+ A no ser que estés muy cansado, claro. | A menos que estés muy cansado, por supuesto.
19-0
+ Si hubiera sabido que andabas en la ciudad, te habría invitado a cenar.
19-2
+ Tenía que haber revisado mis mensajes.
19-5
- Me encantaría conocer a tu familia.
20-0
- En la Ciudad de México, las rentas van a subir mucho.
20-2
+ Generalmente piden un depósito y un aval.
20-4
+ Claro, se habla español en todas partes.
20-5
- Ya se encuentra algo barato en el centro.
20-6
- Al final, encontré una casa pequeña en Coyoacán.
`);
