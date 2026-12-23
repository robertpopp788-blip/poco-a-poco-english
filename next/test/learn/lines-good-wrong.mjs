/* What somebody may well write for each line of every paragraph, and whether it says the same. mistakes_test.mjs reads it.
   "<line> <language she writes>", then "+" says the same, "-" doesn't. Several on one row are parted by " | ".
   tp… are the paragraphs for learning English (both ways, as the two paragraph lessons ask), etp… those for learning Spanish.
   A real answer that was judged wrongly belongs here first. */
export default `
tp0-0 es
+ Me levanto a las seis. | Despierto a las 6. | Me despierto a las 6:00
- Me despierto a las siete. | Me despierto a las | Me despierto a las 16
tp0-1 es
+ Desayuno con mi familia | Tomo el desayuno con mi familia | Yo desayuno con la familia
- Desayuno con mis amigos. | Ceno con mi familia. | Desayuno con mi
tp0-2 es
+ Después tomo el autobús al trabajo. | Luego agarro el camión para ir al trabajo | Entonces me voy en camión al trabajo
- Luego tomo un taxi al trabajo. | Luego tomo el camión a la escuela. | Luego tomo el camión al
tp0-3 es
+ En la noche preparo la cena y miro una película. | Por la noche hago la cena y veo una peli
- Por la noche cocino la cena y veo una | Por la mañana cocino la cena y veo una película. | Por la noche cocino la cena.
tp1-0 es
+ En mi casa hay una cocina pequeña. | Hay una cocina chica en mi casa | Mi casa tiene una cocina pequeña
- Hay una cocina grande en mi casa. | Hay un baño pequeño en mi casa. | Hay una cocina pequeña en mi
tp1-1 es
+ Hay 2 cuartos y 1 baño. | Hay dos recámaras y un baño | Tiene dos habitaciones y un baño
- Hay tres cuartos y un baño. | Hay dos cuartos y dos baños. | Hay dos cuartos y un
tp1-2 es
+ Mi cama está junto a la ventana. | Mi cama está a un lado de la ventana
- Mi cama está al lado de la puerta. | Mi cama está lejos de la ventana. | Mi cama está al lado de la
tp1-3 es
+ El perro duerme en el suelo. | El perro se duerme en el piso
- El gato duerme en el piso. | El perro duerme en la cama. | El perro duerme en el
tp2-0 es
+ Necesito leche, pan y huevos. | Me hace falta pan, leche y huevo | Ocupo pan, leche y huevos
- Necesito pan, leche y queso. | Necesito pan, leche y | Necesito pan y huevos.
tp2-1 es
+ También quiero algo de fruta. | Quiero un poco de fruta también. | Quiero fruta también | También quiero unas frutas
- También quiero un poco de verdura. | También quiero un poco de | También necesito agua.
tp2-2 es
+ Las manzanas están frescas y económicas. | Las manzanas son frescas y baratas | Las manzanas son frescas y no cuestan mucho
- Las manzanas están frescas y caras. | Las manzanas están frescas y | Las naranjas están frescas y baratas.
tp2-3 es
+ Pago con efectivo y me voy a mi casa. | Pago en efectivo y regreso a casa | Pago en cash y voy a casa
- Pago con tarjeta y me voy a casa. | Pago en efectivo y | Pago en efectivo y me voy al trabajo.
tp3-0 es
+ Mi padre es alto y mi madre es bajita. | Mi papá es alto y mi mamá es chaparra | Mi mamá es baja y mi papá es alto
- Mi papá es bajo y mi mamá es alta. | Mi papá es alto y mi mamá es | Mi hermano es alto y mi mamá es baja.
tp3-1 es
+ Mi hermana está joven. | Mi hermana es jóven
- Mi hermano es joven. | Mi hermana es vieja. | Mi hermana es
tp3-2 es
+ Ella tiene el pelo negro y largo. | Tiene cabello largo y negro | Ella tiene pelo largo negro
- Ella tiene el cabello corto y negro. | Ella tiene el cabello largo y | Él tiene el cabello largo y negro.
tp3-3 es
+ Somos una familia contenta. | Nosotros somos una familia feliz
- Somos una familia triste. | Somos una familia | No somos una familia feliz.
tp4-0 es
+ Hoy está frío y está lloviendo. | Hoy hace frío y llueve | Está lloviendo y hace frío hoy
- Hoy hace calor y está lloviendo. | Hoy hace frío y está | Mañana hace frío y está lloviendo. | Hoy hace frío y está nevando.
tp4-1 es
+ La lluvia no me gusta. | No me gusta que llueva | A mí no me gusta la lluvia
- Me gusta la lluvia. | No me gusta la nieve. | No me gusta la
tp4-2 es
+ Me quedo en mi casa y bebo café caliente. | Permanezco en casa y tomo un café caliente
- Me quedo en casa y tomo té caliente. | Me quedo en casa y tomo café frío. | Me quedo en casa y tomo
tp4-3 es
+ Mañana estará soleado. | Mañana va a hacer sol | Mañana hace sol
- Mañana hay lluvia. | Ayer hizo sol. | Mañana hay
tp5-0 es
+ El fin de semana pasado fui con mis amigos a la playa. | El pasado fin de semana fui a la playa con mis amigas
- El fin de semana pasado fui a la playa con mi familia. | El fin de semana pasado fui a la playa con mis | El fin de semana pasado fui al parque con mis amigos.
tp5-1 es
+ Comimos pescado y jugamos bastante. | Comimos pescado y jugamos un montón
- Comimos pollo y jugamos mucho. | Comimos pescado y | Comimos pescado y jugamos poco.
tp5-2 es
+ En la noche estaba muy cansada, por eso me dormí temprano. | En la noche estaba cansadísima, así que me fui a la cama temprano | Por la noche estaba bien cansada y me acosté temprano
- Por la noche estaba muy cansada, así que me acosté tarde. | Por la noche estaba muy cansada, así que | Por la noche estaba muy feliz, así que me acosté temprano.
tp5-3 es
+ Fue un día hermoso. | Fue un lindo día | Era un día precioso
- Fue un día muy feo. | Fue un día muy | Fue una noche muy bonita.
tp6-0 es
+ El mes que viene voy a viajar a Cancún. | El próximo mes viajaré a Cancún | El otro mes voy a ir de viaje a Cancún
- La próxima semana voy a viajar a Cancún. | El próximo mes voy a viajar a | El mes pasado viajé a Cancún.
tp6-1 es
+ Voy a alquilar una habitación de hotel cerca de la playa. | Voy a reservar un cuarto de hotel cerca de la playa | Rentaré un cuarto en un hotel cerca de la playa
- Voy a rentar un cuarto de hotel lejos de la playa. | Voy a rentar un cuarto de hotel cerca de | Voy a rentar un carro cerca de la playa.
tp6-2 es
+ Mi hermana va a venir conmigo. | Mi hermana viene conmigo | Mi hermana irá conmigo
- Mi hermano vendrá conmigo. | Mi hermana vendrá mañana. | Mi hermana no vendrá conmigo.
tp6-3 es
+ Vamos a sacar muchas fotos. | Tomaremos muchas fotografías | Vamos a tomar un montón de fotos
- Vamos a tomar muchas | Vamos a tomar mucha agua. | No vamos a tomar fotos.
tp7-0 es
+ Ayer tenía fiebre y mucha tos. | Ayer tuve calentura y tos fuerte | Ayer tuve fiebre y una tos muy fea
- Hoy tengo fiebre y mucha tos. | Ayer tuve fiebre y mucha | Ayer tuve fiebre y mucha hambre.
tp7-1 es
+ Fui al médico. | Fui a ver al doctor | Fui con la doctora
- Fui con el | Fui con el maestro. | No fui con el doctor.
tp7-2 es
+ Dijo que debería descansar y beber mucha agua. | Me dijo que tengo que reposar y tomar mucha agua | Él dijo que debo descansar y beber bastante agua
- Me dijo que debo trabajar y tomar mucha agua. | Me dijo que debo descansar y tomar mucho café. | Me dijo que debo descansar y tomar
tp7-3 es
+ Debo tomar la medicina 2 veces al día. | Tengo que tomarme el medicamento dos veces por día | Tengo que tomar la medicina dos veces diarias
- Tengo que tomar la medicina tres veces al día. | Tengo que tomar la medicina una vez al día. | Tengo que tomar la medicina
tp8-0 es
+ Mi pueblo es más chico y más tranquilo que la ciudad. | Mi pueblo es más pequeño y callado que la ciudad | Mi pueblo es más pequeño y más silencioso que la ciudad
- La ciudad es más pequeña y más tranquila que mi pueblo. | Mi pueblo es más grande y más tranquilo que la ciudad. | Mi pueblo es más pequeño y más
tp8-1 es
+ La ciudad es más costosa y tiene más gente. | La ciudad es más cara y tiene más personas | La ciudad es más cara y hay más gente
- La ciudad es más barata y tiene más gente. | La ciudad es más cara y tiene más | La ciudad es más cara y tiene menos gente.
tp8-2 es
+ Pero también tiene más empleos. | Pero también hay más trabajo | Pero tiene más trabajos también
- Pero también tiene más | Pero también tiene menos trabajos. | Pero también tiene más casas.
tp8-3 es
+ Para mí el pueblo es más seguro. | Para mí, es más seguro el pueblo | Para mí el pueblo es menos peligroso
- Para mí, el pueblo es más peligroso. | Para mí, el pueblo es más | Para mí, la ciudad es más segura.
tp9-0 es
+ Perdón, ¿dónde está la farmacia? | Disculpa, ¿dónde queda la farmacia? | Con permiso, dónde se encuentra la farmacia
- Disculpe, ¿dónde está el banco? | Disculpe, ¿dónde está la | Disculpe, ¿cuándo abre la farmacia?
tp9-1 es
+ Vaya derecho 2 cuadras y gire a la izquierda en la esquina. | Siga recto dos cuadras y dé vuelta a la izquierda en la esquina | Camine derecho por dos calles y voltee a la izquierda en la esquina
- Siga derecho dos cuadras y dé vuelta a la derecha en la esquina. | Siga derecho tres cuadras y dé vuelta a la izquierda en la esquina. | Siga derecho dos cuadras y dé vuelta a la
tp9-2 es
+ La farmacia está entre la biblioteca y el banco. | La farmacia queda entre el banco y la biblioteca
- El banco está entre la farmacia y la biblioteca. | La farmacia está entre el banco y | La farmacia está entre el banco y la iglesia.
tp9-3 es
+ No queda lejos de aquí. | No está muy lejos de aquí | Está cerca de aquí
- Está lejos de aquí. | No está cerca de aquí. | No está lejos de la escuela.
tp10-0 es
+ He estudiado inglés por 6 meses. | Llevo seis meses estudiando inglés | Tengo seis meses estudiando inglés
- He estudiado inglés durante seis años. | He estudiado inglés durante | He estudiado español durante seis meses.
tp10-1 es
+ Aprendí muchas palabras nuevas, pero aún cometo errores. | He aprendido muchas palabras nuevas, pero todavía me equivoco | He aprendido muchas palabras nuevas pero sigo cometiendo errores
- He aprendido muchas palabras nuevas, pero ya no cometo errores. | He aprendido muchas palabras nuevas, pero todavía cometo | He aprendido muchas canciones nuevas, pero todavía cometo errores.
tp10-2 es
+ Mi objetivo es hablar fluidamente, por eso practico todos los días. | Mi meta es hablar fluido, así que practico cada día | Mi meta es hablar con fluidez, entonces practico diario
- Mi meta es hablar con fluidez, así que practico | Mi meta es escribir con fluidez, así que practico todos los días. | Mi meta es hablar con fluidez, así que practico todas las semanas.
tp10-3 es
+ Me siento orgullosa de mi progreso. | Estoy orgulloso de mis avances | Estoy orgullosa de mi avance
- Estoy orgullosa de mi | Estoy orgullosa de mi familia. | No estoy orgullosa de mi progreso.
tp11-0 es
+ Si ahorro bastante dinero, me iré de viaje el año que viene. | Si junto suficiente dinero, haré un viaje el próximo año | Si ahorro dinero suficiente, voy a viajar el próximo año
- Si gasto suficiente dinero, haré un viaje el próximo año. | Si ahorro suficiente dinero, haré un viaje el próximo mes. | Si ahorro suficiente dinero, haré un
tp11-1 es
+ Si el vuelo es económico, voy a comprar los boletos temprano. | Si el vuelo está barato, compraré los billetes con tiempo | Compraré los boletos temprano si el vuelo es barato
- Si el vuelo es caro, compraré los boletos temprano. | Si el vuelo es barato, compraré los boletos tarde. | Si el vuelo es barato, compraré los
tp11-2 es
+ Yo viajaría más si tuviera más tiempo libre. | Si tuviera más tiempo libre, viajaría más
- Viajaría más si tuviera más dinero. | Viajaría más si tuviera más | Viajaría menos si tuviera más tiempo libre.
tp11-3 es
+ A menos que cambie algo, me voy en julio. | A no ser que algo cambie, voy a ir en julio | Si nada cambia, iré en julio
- A menos que algo cambie, iré en junio. | A menos que algo cambie, iré en | A menos que algo cambie, no iré en julio.
tp12-0 es
+ Cuando era pequeña, vivía en un pueblo chico. | Vivía en un pueblo pequeño cuando era niña | Cuando era niño vivía en un pueblito
- Cuando era niña, vivía en una ciudad grande. | Cuando era niña, vivía en un | Cuando era niña, trabajaba en un pueblo pequeño.
tp12-1 es
+ Todas las tardes mi hermano y yo jugábamos en la calle. | Cada tarde yo jugaba con mi hermano en la calle
- Cada mañana mi hermano y yo jugábamos en la calle. | Cada tarde mi hermana y yo jugábamos en la calle. | Cada tarde mi hermano y yo jugábamos en la
tp12-2 es
+ Mientras mi madre cocinaba, estábamos esperando la cena. | Nosotros esperábamos la cena mientras mi mamá cocinaba | Mientras mi mamá preparaba la comida, esperábamos la cena
- Mientras mi mamá cocinaba, nosotros esperábamos la | Mientras mi papá cocinaba, nosotros esperábamos la cena. | Mientras mi mamá dormía, nosotros esperábamos la cena.
tp12-3 es
+ Ahora echo de menos esos días. | Ahora extraño aquellos días | Hoy extraño esos días
- Ahora extraño esos | Ahora extraño a mi mamá. | Ahora no extraño esos días.
tp13-0 es
+ En mi opinión, la tecnología hace más fácil la vida. | Creo que la tecnología hace la vida más sencilla | En mi opinión la tecnología nos facilita la vida
- En mi opinión, la tecnología hace la vida más difícil. | En mi opinión, la tecnología hace la vida más | En mi opinión, la música hace la vida más fácil.
tp13-1 es
+ Aunque nos puede distraer, uso mi celular para aprender inglés cada día. | Aunque puede distraernos, utilizo mi teléfono para aprender inglés todos los días | Aunque nos distrae, uso el cel para estudiar inglés diario
- Aunque puede distraernos, uso mi teléfono para aprender | Aunque puede distraernos, uso mi teléfono para aprender español todos los días. | Aunque puede distraernos, uso mi computadora para aprender inglés todos los días.
tp13-2 es
+ Por suerte, hay muchas aplicaciones gratuitas. | Afortunadamente hay muchas apps gratis | Por fortuna, existen muchas aplicaciones gratis
- Afortunadamente, hay muchas aplicaciones caras. | Afortunadamente, hay muchas | Desafortunadamente, hay pocas aplicaciones gratis.
tp13-3 es
+ Pienso que lo importante es ser constante y paciente. | Creo que lo más importante es tener paciencia y ser constante | Creo que es importante ser paciente y constante
- Creo que lo importante es ser paciente y | Creo que lo importante es ser rico y constante. | Creo que lo difícil es ser paciente y constante.
tp0-0 en
+ I get up at six. | I wake up at 6 | I wake up at six o'clock
- I wake up at ten. | I wake up at | I go to bed at six.
tp0-1 en
+ I have breakfast with my family. | I eat my breakfast with my family
- I eat dinner with my family. | I have breakfast with my | I have breakfast with my friends.
tp0-2 en
+ After that I take the bus to work. | Later I take a bus to work | Then I go to work by bus
- Then I take a taxi to work. | Then I take the bus to | Then I take the train to work.
tp0-3 en
+ At night I make dinner and watch a movie. | In the evening I cook dinner and see a film
- In the evening I cook dinner and watch a | In the morning I cook dinner and watch a movie. | In the evening I cook dinner and read a book.
tp1-0 en
+ There's a small kitchen in my house. | My house has a small kitchen | In my home there is a little kitchen
- There is a big kitchen in my house. | There is a small kitchen in my | There is a small garden in my house.
tp1-1 en
+ There are 2 bedrooms and a bathroom. | There are two rooms and 1 bathroom | It has two rooms and one bathroom
- There are two rooms and one | There are four rooms and one bathroom. | There are two rooms and one kitchen.
tp1-2 en
+ My bed is beside the window. | My bed is by the window
- My bed is next to the door. | My bed is next to the | My table is next to the window.
tp1-3 en
+ The dog sleeps on the ground. | The dog is sleeping on the floor
- The cat sleeps on the floor. | The dog sleeps on the | The dog sleeps on the bed.
tp2-0 en
+ I need milk, bread and eggs. | I need bread, milk, and some eggs
- I need bread, milk and cheese. | I need bread, milk and | I need bread.
tp2-1 en
+ I also want some fruit. | I want a little fruit too | I also want a bit of fruit
- I also want some | I want some meat, too. | I don't want fruit.
tp2-2 en
+ The apples are fresh and inexpensive. | Apples are fresh and cheap
- The apples are fresh and expensive. | The apples are fresh and | The eggs are fresh and cheap.
tp2-3 en
+ I pay cash and go home. | I pay with cash and I go home | I pay in cash and I return home
- I pay by card and go home. | I pay in cash and go | I pay in cash and go to school.
tp3-0 en
+ My dad is tall and my mom is short. | My mother is short and my father is tall
- My father is short and my mother is tall. | My father is tall and my mother is | My father is tall and my sister is short.
tp3-1 en
+ My sister's young. | My sister is a young woman
- My sister is old. | My brother is young. | My sister is
tp3-2 en
+ She has long, black hair. | She's got long black hair | Her hair is long and black
- She has short black hair. | She has long black | He has long black hair.
tp3-3 en
+ We're a happy family. | We are one happy family
- We are a sad family. | We are a happy | We are not a happy family.
tp4-0 en
+ It's cold today and it's raining. | Today is cold and rainy
- Today it is hot and it is raining. | Today it is cold and it is | Today it is cold and sunny.
tp4-1 en
+ I do not like rain. | I don't like the rain
- I like the rain. | I don't like the | I don't like the snow.
tp4-2 en
+ I stay at home and drink a hot coffee. | I'm staying home and drinking hot coffee
- I stay home and drink hot tea. | I stay home and drink | I stay home and drink cold coffee.
tp4-3 en
+ Tomorrow will be sunny. | It will be sunny tomorrow | Tomorrow there is sun
- Tomorrow it is | Today it is sunny. | Tomorrow it is cloudy.
tp5-0 en
+ I went to the beach with my friends last weekend. | The past weekend I went to the beach with friends
- Last weekend I went to the beach with my | Last weekend I went to the beach with my parents. | Last week I went to the beach with my friends.
tp5-1 en
+ We ate fish and we played a lot | We had fish and played a lot
- We ate meat and played a lot. | We ate fish and played | We ate fish.
tp5-2 en
+ At night I was really tired, so I went to sleep early. | In the evening I was very tired and went to bed early
- In the evening I was very tired, so I went to bed late. | In the evening I was very tired, so I | In the evening I was very hungry, so I went to bed early.
tp5-3 en
+ It was a very beautiful day. | It was a very nice day | It was a lovely day
- It was a terrible day. | It was a beautiful | It was a beautiful house.
tp6-0 en
+ Next month I'm going to travel to Cancun. | Next month I'll travel to Cancún | I am going to go to Cancún next month
- Next year I am going to travel to Cancún. | Next month I am going to travel to | Last month I traveled to Cancún.
tp6-1 en
+ I'm going to rent a hotel room close to the beach. | I will book a hotel room near the beach | I'm gonna rent a room in a hotel near the beach
- I am going to rent a hotel room near the | I am going to rent a hotel room far from the beach. | I am going to rent a car near the beach.
tp6-2 en
+ My sister is going to come with me. | My sister is coming with me | My sister'll come with me
- My brother will come with me. | My sister will not come with me. | My sister will
tp6-3 en
+ We're going to take many photos. | We will take lots of pictures
- We are going to take a lot of | We are going to buy a lot of photos. | We are going to take a lot of medicine.
tp7-0 en
+ Yesterday I had a fever and a lot of coughing. | I had fever and a bad cough yesterday | Yesterday I had a fever and a terrible cough
- Today I have a fever and a bad cough. | Yesterday I had a fever and a bad | Yesterday I had a headache and a bad cough.
tp7-1 en
+ I went to see the doctor. | I went to the doctor's
- I went to the dentist. | I went to the | I didn't go to the doctor.
tp7-2 en
+ He told me that I should rest and drink lots of water. | The doctor said I must rest and drink a lot of water | He told me I have to rest and drink plenty of water
- He said I should work and drink a lot of water. | He said I should rest and drink a lot of | He said I should rest and drink a lot of coffee.
tp7-3 en
+ I must take the medicine two times a day. | I have to take my medicine twice per day | I need to take the medication 2 times a day
- I have to take the medicine three times a day. | I have to take the medicine twice a | I have to take the medicine twice a week.
tp8-0 en
+ My town is smaller and more quiet than the city. | My village is smaller and calmer than the city | My town is smaller and more peaceful than the city
- The city is smaller and quieter than my town. | My town is bigger and quieter than the city. | My town is smaller and quieter than the
tp8-1 en
+ The city's more expensive and it has more people. | The city costs more and has more people
- The city is cheaper and has more people. | The city is more expensive and has more | The city is more expensive and has fewer people.
tp8-2 en
+ But it has more jobs, too. | But there are also more jobs | But it also has more work
- But it also has more | But it also has fewer jobs. | But it also has more cars.
tp8-3 en
+ To me, the town is safer. | For me, the town is more safe | For me the village is safer
- For me, the town is more dangerous. | For me, the town is | For me, the city is safer.
tp9-0 en
+ Excuse me, where's the pharmacy? | Sorry, where is the drugstore?
- Excuse me, where is the library? | Excuse me, where is the | Excuse me, when does the pharmacy open?
tp9-1 en
+ Go straight 2 blocks and turn left on the corner. | Walk straight ahead for two blocks and take a left at the corner | Continue straight for two blocks and turn left at the corner
- Go straight for two blocks and turn right at the corner. | Go straight for five blocks and turn left at the corner. | Go straight for two blocks and turn
tp9-2 en
+ The pharmacy is between the library and the bank. | The drugstore is between the bank and the library
- The bank is between the pharmacy and the library. | The pharmacy is between the bank and the | The pharmacy is between the school and the library.
tp9-3 en
+ It isn't far from here. | It's not far away from here | It's near here
- It is far from here. | It is not near here. | It is not far from the beach.
tp10-0 en
+ I've studied English for 6 months. | I have been studying English for six months
- I have studied English for six years. | I have studied English for | I have studied Spanish for six months.
tp10-1 en
+ I've learned a lot of new words, but I still make mistakes. | I have learned many new words but I still make errors
- I have learned many new words, but I still make | I have learned many new words, but I don't make mistakes anymore. | I have forgotten many new words, but I still make mistakes.
tp10-2 en
+ My goal is to speak with fluency, so I practice every day. | My aim is to talk fluently, so I practice daily | My goal is speaking fluently, that's why I practice every day
- My goal is to speak fluently, so I practice every | My goal is to read fluently, so I practice every day. | My goal is to speak fluently, so I practice every week.
tp10-3 en
+ I'm proud of my progress. | I feel proud of my progress
- I am proud of my | I am proud of my sister. | I am not proud of my progress.
tp11-0 en
+ If I save enough money, I'll go on a trip next year. | I will take a trip next year if I save enough money | If I save enough money I'll travel next year
- If I save enough money, I will take a | If I spend enough money, I will take a trip next year. | If I save enough money, I will take a trip next week.
tp11-1 en
+ If the flight is cheap, I'll buy the tickets early. | I'll buy the tickets early if the flight's cheap | If the flight is inexpensive, I'm going to buy the tickets early
- If the flight is expensive, I will buy the tickets early. | If the flight is cheap, I will buy the tickets late. | If the flight is cheap, I will buy the
tp11-2 en
+ If I had more free time, I would travel more. | I'd travel more if I had more free time
- I would travel more if I had more | I would travel more if I had more money. | I would work more if I had more free time.
tp11-3 en
+ Unless something changes, I'll go in July. | I'm going in July unless something changes | I will go in July if nothing changes
- Unless something changes, I will go in June. | Unless something changes, I will go in | Unless something changes, I won't go in July.
tp12-0 en
+ When I was a kid, I lived in a small town. | I used to live in a little town when I was a girl | When I was little, I lived in a small village
- When I was a child, I used to live in a big city. | When I was a child, I used to live in a | When I was a child, I used to work in a small town.
tp12-1 en
+ Every afternoon my brother and I played in the street. | My brother and I would play on the street every afternoon
- Every morning my brother and I used to play in the street. | Every afternoon my sister and I used to play in the street. | Every afternoon my brother and I used to play in the
tp12-2 en
+ While my mom cooked, we waited for dinner. | We were waiting for dinner while my mother was cooking | While my mum was cooking, we were waiting for supper
- While my mother was cooking, we were waiting for | While my father was cooking, we were waiting for dinner. | While my mother was cooking, we were waiting for the bus.
tp12-3 en
+ I miss those days now. | Now I miss these days
- Now I miss those | Now I remember those days. | Now I don't miss those days.
tp13-0 en
+ I think technology makes life easier. | In my opinion, technology makes life more easy | In my view, technology makes life simpler
- In my opinion, technology makes life harder. | In my opinion, technology makes life | In my opinion, money makes life easier.
tp13-1 en
+ Although it can distract us, I use my cell phone to learn English each day. | Even though it can distract us, I use my phone to study English every day | It can distract us, but I use my phone to learn English every day
- Although it can distract us, I use my phone to learn | Although it can distract us, I use my phone to learn French every day. | Although it can distract us, I use my computer to learn English every day.
tp13-2 en
+ Luckily, there are many free apps. | Fortunately, there are lots of free applications | Thankfully, there are a lot of free apps
- Fortunately, there are many free | Fortunately, there are many expensive apps. | Unfortunately, there are few free apps.
tp13-3 en
+ I believe the important thing is to be patient and constant. | I think that what's important is being patient and consistent | I think the most important thing is to be consistent and patient
- I think the important thing is to be patient and | I think the important thing is to be rich and consistent. | I don't think the important thing is to be patient and consistent.
etp0-0 en
+ I wake up at 6 every day. | Every day I get up at six o'clock | I get up at six each day
- I get up at seven every day. | I get up at six every | I go to bed at six every day.
etp0-1 en
+ I shower and get dressed. | I have a shower and I get dressed | I bathe and put on my clothes
- I take a shower and get | I take a nap and get dressed. | I get dressed.
etp0-2 en
+ I eat breakfast with my sister.
- I have breakfast with my brother. | I have breakfast with my | I have lunch with my sister.
etp0-3 en
+ Later I take the bus to work. | Then I catch the bus to my job
- Then I take a taxi to work. | Then I take the bus | Then I take the bus to school.
etp0-4 en
+ I work at an office downtown. | I work in an office in the center | I work in a downtown office
- I work in an office | I work in a store downtown. | I work in an
etp0-5 en
+ At night I see TV and go to bed at 11. | In the evening I watch television and go to sleep at eleven
- At night I watch TV and go to bed at twelve. | At night I watch TV and go to bed at | At night I read and go to bed at eleven.
etp1-0 en
+ My family is large. | I have a big family
- My family is small. | My family is | My house is big.
etp1-1 en
+ I have 2 brothers and 1 sister. | I've got two brothers and a sister
- I have two brothers and two sisters. | I have three brothers and one sister. | I have two brothers and one
etp1-2 en
+ My mother's a teacher and my father's a doctor. | My dad is a doctor and my mom is a teacher
- My mom is a doctor and my dad is a teacher. | My mom is a teacher and my dad is a | My mom is a teacher and my brother is a doctor.
etp1-3 en
+ My grandpa and grandma live in Puebla. | My grandparents live in Puebla City
- My parents live in Puebla. | My grandparents live in | My grandparents work in Puebla.
etp1-4 en
+ We have a dog called Canelo. | We have a dog whose name is Canelo | We've got a dog, his name is Canelo
- We have a cat named Canelo. | We have a dog named | We don't have a dog named Canelo.
etp1-5 en
+ We eat together on Sundays. | Every Sunday we eat together | On Sundays we have lunch together
- On Saturdays we eat together. | On Sundays we eat | On Sundays we sleep.
etp2-0 en
+ I need tomatoes, avocados and onions. | I need some tomatoes, some onions and some avocados
- I need tomatoes, onions and | I need tomatoes, onions and lemons. | I need tomatoes and onions.
etp2-1 en
+ How much does a kilo of tomatoes cost? | How much are the tomatoes per kilo? | How much is one kilogram of tomatoes?
- How much is a kilo of | How much is a kilo of | How much is a kilo of onions? | How much is a pound of tomatoes?
etp2-2 en
+ that's 30 pesos | It's 30 pesos. | It costs thirty pesos | They're thirty pesos | $30
- It's thirteen pesos. | It's thirty | It's 13 pesos. | It's thirty-five pesos. | It's 300 pesos.
etp2-3 en
+ I want some tortillas too. | I also want tortillas | I would also like some tortillas
- I also want some | I also want some cheese. | I don't want tortillas.
etp2-4 en
+ Do you have any fresh cheese? | Have you got fresh cheese?
- Do you have fresh | Do you have fresh milk? | Do you have old cheese?
etp2-5 en
+ Thanks, see you next week. | Thank you, I'll see you next week
- Thank you, see you next | Thank you, see you tomorrow. | Thank you, see you next month.
etp3-0 en
+ It's really hot today. | Today is very hot | It is very warm today
- Today it's very cold. | Today it's very | Yesterday it was very hot.
etp3-1 en
+ The sky's blue and there aren't any clouds. | The sky is blue without clouds | The sky is blue and there're no clouds
- The sky is blue and there are clouds. | The sky is blue and there are no | The sky is gray and there are no clouds.
etp3-2 en
+ I do not like hot weather. | I don't like heat
- I like the heat. | I don't like the | I don't like the cold.
etp3-3 en
+ I like rain. | I like it when it rains
- I don't like the rain. | I like the | I like the snow.
etp3-4 en
+ It's cold in the mountains in winter. | During the winter it's cold in the mountains
- In summer it's cold in the mountains. | In winter it's cold in the | In winter it's hot in the mountains.
etp3-5 en
+ It will rain tomorrow. | Tomorrow it's gonna rain | Tomorrow it will rain
- Tomorrow it's going to | Tomorrow it's going to snow. | Today it's going to rain.
etp4-0 en
+ My house is little but beautiful. | My home is small but nice | My house is small, but it's pretty
- My house is big but pretty. | My house is small but | My house is small but ugly.
etp4-1 en
+ There are 2 bedrooms and one kitchen. | There are two rooms and a kitchen
- There are two bedrooms and a | There are two bedrooms and a bathroom. | There are three bedrooms and a kitchen.
etp4-2 en
+ The bathroom's beside my bedroom. | The bathroom is next to my bedroom | The bathroom is by my room
- The bathroom is next to my | The kitchen is next to my room. | The bathroom is far from my room.
etp4-3 en
+ There's a large table in the dining room. | In the dining room there is a big table
- There is a big table in the | There is a small table in the dining room. | There is a big table in the kitchen.
etp4-4 en
+ My cat sleeps on the sofa. | My cat is sleeping on the couch
- My cat sleeps on the | My dog sleeps on the couch. | My cat sleeps on the bed.
etp4-5 en
+ I love my home. | I really love my house
- I love my | I hate my house. | I love my dog.
etp5-0 en
+ Good afternoon, a table for 2 please. | Good afternoon, table for two, please
- Good afternoon, a table for | Good afternoon, a table for three, please. | Good morning, a table for two, please.
etp5-1 en
+ Could you bring me the menu, please? | Can you give me the menu, please? | Can I have the menu, please? | Will you bring me the menu please
- Can you bring me the | Can you bring me the check, please? | Can you bring me some water, please?
etp5-2 en
+ I'd like three tacos al pastor. | I want 3 al pastor tacos | Give me three tacos al pastor
- I want two tacos al pastor. | I want three | I want three fish tacos.
etp5-3 en
+ My friend would like a horchata. | My friend wants an horchata
- My friend wants a | My friend wants a coffee. | My friend doesn't want a horchata.
etp5-4 en
+ The food's very good. | The food is very tasty | The food tastes delicious
- The food is | The food is bad. | The food is cold.
etp5-5 en
+ The bill, please. | Can I have the check, please? | Check, please
- The menu, please. | The | The coffee, please.
etp6-0 en
+ Last Saturday I went with my friends to the beach. | I went to the beach with my friends last Saturday
- Last Sunday I went to the beach with my friends. | Last Saturday I went to the beach with my | Last Saturday I went to the movies with my friends.
etp6-1 en
+ We left really early in the morning. | We went out very early in the morning
- We left very late in the morning. | We left very early in the | We arrived very early in the morning.
etp6-2 en
+ We swam in the ocean and ate fish tacos. | We swam in the sea and had fish tacos | We went swimming in the sea and we ate fish tacos
- We swam in the sea and ate | We swam in the pool and ate fish tacos. | We swam in the sea and ate chicken tacos.
etp6-3 en
+ In the afternoon it began to rain. | It started raining in the afternoon
- In the afternoon it started to | In the morning it started to rain. | In the afternoon it stopped raining.
etp6-4 en
+ We returned home at 9 at night. | We came back home at nine p.m. | We got back home at nine in the evening
- We went back home at eight at night. | We went back home at | We went back home at nine in the morning.
etp6-5 en
+ It was an amazing day. | It was an incredible day | It was a wonderful day
- It was a great | It was a bad day. | It was a great party.
etp7-0 en
+ This year we will spend Christmas in Monterrey. | We're going to spend Christmas in Monterrey this year
- This year we are going to spend Christmas in | Last year we spent Christmas in Monterrey. | This year we are going to spend Easter in Monterrey.
etp7-1 en
+ My aunt will make tamales. | My aunt is going to cook tamales | My aunt's going to prepare some tamales
- My aunt is going to make | My uncle is going to make tamales. | My aunt is going to buy tamales.
etp7-2 en
+ We're going to arrive on the 23rd. | We will arrive on the 23 | We'll arrive on the twenty third | We are going to get there on the 23rd
- We are going to arrive on the 13th. | We are going to arrive on the | We are going to arrive on the twenty-fourth. | We are going to leave on the twenty-third.
etp7-3 en
+ On Christmas Eve we'll have dinner at midnight. | We're going to eat dinner at 12 on Christmas Eve | On Christmas Eve we are going to have supper at midnight
- On Christmas Eve we are going to have dinner at | On Christmas Eve we are going to have dinner at nine. | On New Year's Eve we are going to have dinner at midnight.
etp7-4 en
+ The children are going to break a piñata. | The kids will break a pinata
- The kids are going to break a | The kids are going to buy a piñata. | The kids are going to break a window.
etp7-5 en
+ I won't work for a week. | I am not going to work for one week | I'm not working for a week
- I'm going to work for a week. | I'm not going to work for a | I'm not going to work for a month.
etp8-0 en
+ When I was a child, I used to live in a small town. | I lived in a small village when I was a child | When I was a boy I lived in a little town
- When I was a kid, I lived in a small | When I was a kid, I lived in a big city. | When I was a kid, I lived in a small house.
etp8-1 en
+ I walked to school every day. | Every day I used to walk to school | Every day I went to school on foot
- Every day I walked to | Every day I walked to work. | Every day I took the bus to school.
etp8-2 en
+ My grandma made tortillas by hand. | My grandmother used to make handmade tortillas
- My grandmother made tortillas | My mother made tortillas by hand. | My grandmother sold tortillas by hand.
etp8-3 en
+ In the afternoons we used to play football in the street. | We played soccer on the street in the afternoons
- In the afternoons we played soccer in the | In the mornings we played soccer in the street. | In the afternoons we played tennis in the street.
etp8-4 en
+ There wasn't any internet, but we were happy. | We didn't have internet but we were happy
- There was no internet, but we were | There was internet, but we were happy. | There was no internet, but we were sad.
etp8-5 en
+ I miss those days. | I miss these years
- I miss those | I miss my family. | I remember those years.
etp9-0 en
+ Good evening, I have a booking. | Good night, I have a reservation | Good evening, I've got a reservation
- Good evening, I have a | Good evening, I have a problem. | Good evening, I don't have a reservation.
etp9-1 en
+ It's in the name of Smith. | It is under Smith's name | It's under the name of Smith
- It's under the name | It's under the name López. | It's under the
etp9-2 en
+ Does the room have AC? | Does the bedroom have air conditioning? | Is there air conditioning in the room?
- Does the room have | Does the room have a window? | Does the room have hot water?
etp9-3 en
+ At what time is breakfast? | What time is the breakfast? | When is breakfast?
- What time is | What time is dinner? | Where is breakfast?
etp9-4 en
+ Can you call me a cab, please? | Could you order me a taxi, please? | Could you get a taxi for me, please?
- Could you call me a bus, please? | Could you call me a | Could you call me tomorrow, please?
etp9-5 en
+ Thanks a lot for everything. | Many thanks for everything | Thanks so much for everything
- Thank you very much for | Thank you very much for dinner. | Thank you for nothing.
etp10-0 en
+ Good morning, Ms. Carmen. | Good morning, Mrs Carmen
- Good night, Mrs. Carmen. | Good morning, Mrs. | Good morning, Mrs. López.
etp10-1 en
+ Thanks for the dinner yesterday. | Thank you for yesterday's dinner | Thank you for dinner last night
- Thank you for lunch yesterday. | Thank you for dinner | Thank you for the gift yesterday.
etp10-2 en
+ The mole was very good. | The mole was really tasty
- The mole was | The mole was horrible. | The soup was delicious.
etp10-3 en
+ Could you send me the recipe? | Can you give me the recipe? | Can you text me the recipe?
- Can you send me the | Can you send me the photo? | Can you send me the bill?
etp10-4 en
+ I want to cook it for my parents. | I want to prepare it for my mom and dad | I'd like to make it for my parents
- I want to make it for my | I want to make it for my friends. | I want to buy it for my parents.
etp10-5 en
+ I'll see you on Sunday. | See you Sunday
- See you on Monday. | See you on | See you tomorrow.
etp10-6 en
+ Have a good day. | Have a great day | I hope you have a nice day
- Have a nice | Have a nice trip. | Have a nice weekend.
etp11-0 en
+ I've lived in Mexico for 2 years. | I have been living in Mexico for two years
- I have lived in Mexico for two | I have lived in Mexico for two months. | I have lived in Spain for two years.
etp11-1 en
+ I've learned a lot of Spanish. | I have learned much Spanish | I learned a lot of Spanish
- I have learned a lot of | I have learned a lot of English. | I have learned a little Spanish.
etp11-2 en
+ I've never eaten chapulines. | I have never tried chapulines | I haven't ever eaten chapulines
- I have eaten chapulines. | I have never eaten | I have never eaten tacos.
etp11-3 en
+ Have you ever been to Oaxaca? | Have you gone to Oaxaca? | Have you visited Oaxaca?
- Have you been to | Have you been to Puebla? | Have you worked in Oaxaca?
etp11-4 en
+ My friends have helped me very much. | My friends helped me a lot
- My friends have helped me a little. | My friends have | My parents have helped me a lot.
etp11-5 en
+ I haven't learned to dance cumbia yet. | I still have not learned how to dance cumbia
- I have already learned to dance cumbia. | I still haven't learned to dance | I still haven't learned to sing cumbia.
etp11-6 en
+ But I already found my favorite taco stand. | But I've already found my favorite taco place
- But I've already found my favorite | But I haven't found my favorite taco stand. | But I've already found my favorite restaurant.
etp12-0 en
+ Take sunscreen and a hat. | Bring sunblock and a hat
- Bring sunscreen and a | Bring sunscreen and a jacket. | Don't bring a hat.
etp12-1 en
+ Do not drink water from the tap. | Don't drink the tap water | Never drink tap water
- Drink tap water. | Don't drink tap | Don't drink coffee.
etp12-2 en
+ Taste the tlayudas in Oaxaca. | Try tlayudas in Oaxaca
- Try the tlayudas in | Try the tamales in Oaxaca. | Cook the tlayudas in Oaxaca.
etp12-3 en
+ Always ask for the price before getting in a taxi. | Always ask how much it is before you get into a cab
- Always ask the price before you get in a bus. | Always ask the price after you get in a taxi. | Always ask the price before you | Never ask the price before you get in a taxi.
etp12-4 en
+ Do not forget your passport. | Remember your passport | Don't forget the passport
- Don't forget your | Don't forget your keys. | Forget your passport.
etp12-5 en
+ Take care at night. | Be careful in the evening
- Be careful in the morning. | Be careful at | Be careful with the dog.
etp12-6 en
+ And enjoy yourself! | And enjoy! | Have fun!
- And be careful! | And have | And have dinner!
etp13-0 en
+ Hopefully it won't rain tomorrow. | I hope it won't rain tomorrow | I hope that it doesn't rain tomorrow
- I hope it rains tomorrow. | I hope it doesn't rain | I hope it doesn't rain today. | I hope it doesn't
etp13-1 en
+ My mother wants me to call her more often. | My mom wants me to phone her more
- My mom wants me to call her less. | My mom wants me to | My dad wants me to call him more.
etp13-2 en
+ I need your help with the move. | I need you to help me with moving
- I need you to help me with the | I need you to help me with the homework. | I need you to help me.
etp13-3 en
+ It is important for us to arrive on time. | It's important that we get there on time | It's important to arrive on time
- It's important that we arrive | It's important that we arrive late. | It's not important that we arrive on time.
etp13-4 en
+ I'm happy you're here. | I am glad that you are here | It's good that you are here
- I'm glad you're | I'm sad you're here. | I'm glad you're not here.
etp13-5 en
+ Tell him to bring tortillas. | Ask him to bring the tortillas
- Tell him to bring the | Tell him to bring the drinks. | Tell him to eat the tortillas.
etp14-0 en
+ I was 8 when I saw the sea for the first time. | I was eight years old when I first saw the ocean | I was 8 years old the first time I saw the sea
- I was nine years old when I saw the sea for the first time. | I was eighteen when I saw the sea for the first time. | I was eight years old when I saw the
etp14-1 en
+ We were going by car to Mazatlan with my aunt and uncle. | We drove to Mazatlán with my uncle and aunt
- We were driving to Mazatlán with my grandparents. | We were driving to | We were flying to Mazatlán with my aunt and uncle.
etp14-2 en
+ It was very hot and there was banda music on the radio. | It was really hot and banda music was on the radio
- It was very cold and banda music was playing on the radio. | It was very hot and banda music was playing on the | It was very hot and banda music was playing on TV.
etp14-3 en
+ Suddenly, my cousin yelled: Look! | All of a sudden my cousin shouted, Look!
- Suddenly my uncle shouted: Look! | Suddenly my cousin | Suddenly my cousin whispered: Look!
etp14-4 en
+ The ocean was enormous and very blue. | The sea was very big and very blue | The sea was gigantic and really blue
- The sea was small and very blue. | The sea was huge and very | The sea was huge and very green.
etp14-5 en
+ I ran into the water and I didn't want to leave. | I ran to the water and did not want to come out
- I ran to the water and wanted to get out. | I ran to the water and | I ran to the car and didn't want to get out.
etp15-0 en
+ I bought my girlfriend a gift. | I bought a present for my girlfriend
- I bought a gift for my | I sold a gift for my girlfriend. | I bought a gift for my mother.
etp15-1 en
+ I paid 500 pesos for it. | It cost me five hundred pesos | I paid $500 for it
- I paid five thousand pesos for it. | I paid five hundred | I paid fifty pesos for it. | I paid five pesos for it.
etp15-2 en
+ I walked through the market for one hour. | I walked in the market for an hour | I spent an hour walking around the market
- I walked around the market for two hours. | I walked around the market for an | I walked around the park for an hour.
etp15-3 en
+ It is for her birthday. | It's for his birthday | It's a present for her birthday
- It's for her | It's for her wedding. | It's not for her birthday.
etp15-4 en
+ I have to wrap it for Friday. | I must wrap it before Friday | I need to wrap it by Friday
- I have to wrap it by Thursday. | I have to wrap it by | I have to sell it by Friday.
etp15-5 en
+ Thank you for your help! | Thanks for helping me | Thanks for the help
- Thanks for your | Thanks for your gift! | Help me!
etp15-6 en
+ Tomorrow I am going to Puebla to see her. | Tomorrow I leave for Puebla to visit her | I'm leaving for Puebla tomorrow to see her
- Tomorrow I'm leaving for Puebla to | Today I'm leaving for Puebla to see her. | Tomorrow I'm leaving for Oaxaca to see her.
etp16-0 en
+ I'd learn to cook mole if I had more time. | If I had more time, I'd learn how to make mole
- If I had more time, I would learn to cook | If I had more money, I would learn to cook mole. | If I had more time, I would learn to dance.
etp16-1 en
+ I would go to the market every day if I lived in Oaxaca. | If I lived in Oaxaca, I'd go to the market daily
- If I lived in Oaxaca, I would go to the market every | If I lived in Oaxaca, I would go to the beach every day. | If I lived in Puebla, I would go to the market every day.
etp16-2 en
+ If I won the lottery, I would buy a house close to the beach. | I'd buy a home by the beach if I won the lottery
- I would buy a house near the beach if I won the | I would sell a house near the beach if I won the lottery. | I would buy a house near the beach if I lost the lottery.
etp16-3 en
+ What would you do if you did not need to work? | What would you do if you didn't have to work?
- What would you do if you had to work? | What would you do if you didn't have to | What would you eat if you didn't have to work?
etp16-4 en
+ I would travel through all of Mexico by bus. | I'd travel around Mexico by bus | I would travel across the whole of Mexico by bus
- I would travel all over Mexico by plane. | I would travel all over Mexico by | I would travel all over Spain by bus.
etp16-5 en
+ But for now, I will keep on saving. | But for now I'm going to continue saving | But for the moment, I'll keep saving money
- But for now, I'll keep | But for now, I'll stop saving. | But for now, I'll keep spending.
etp17-0 en
+ My mother-in-law said she had made tamales. | My mother in law told me she'd made tamales
- My mother-in-law told me that she had made | My sister-in-law told me that she had made tamales. | My mother-in-law told me that she had bought tamales.
etp17-1 en
+ She asked if I wanted to take some home. | She asked me whether I wanted to bring some home
- She asked me if I wanted to take some | She asked me if I wanted to take a taxi home. | She asked me if I wanted to eat some.
etp17-2 en
+ I told her I had already eaten too much. | I said to her that I'd already had too much to eat
- I told her that I had already eaten too | I told her that I hadn't eaten. | I told her that I had already worked too much.
etp17-3 en
+ She insisted on me taking at least a dozen. | She insisted that I take at least 12 | She insisted I take at least one dozen
- She insisted that I take at least a | She insisted that I take at most a dozen. | She insisted that I take at least two dozen.
etp17-4 en
+ Then she told me to return next Sunday. | Later she told me to come back next Sunday | After that she asked me to come back next Sunday
- Then she told me to come back next Monday. | Then she told me to come back next | Then she told me to come back last Sunday.
etp17-5 en
+ I promised her I'd bring the drinks. | I promised I would take the drinks
- I promised her that I would bring the | I promised her that I would bring the food. | I promised her that I wouldn't bring the drinks.
etp18-0 en
+ Call me when you arrive in Guadalajara. | When you get to Guadalajara, give me a call | When you get to Guadalajara, phone me
- When you get to Guadalajara, | When you leave Guadalajara, call me. | When you get to Guadalajara, don't call me.
etp18-1 en
+ I will wait for you even though it's late. | I'll wait for you, even if it is late
- I'll wait for you even if it's | I'll wait for you even if it's early. | I won't wait for you even if it's late.
etp18-2 en
+ I'll leave the keys for you so that you can enter. | I'm leaving you the keys so you can come in | I will leave you the keys so you can get inside
- I'll leave you the keys so you can | I'll leave you the money so you can get in. | I'll leave you the keys so you can get out.
etp18-3 en
+ Send me a message before you leave the airport. | Message me before leaving the airport | Write me before you leave the airport
- Text me before you leave the | Text me after you leave the airport. | Text me before you leave the hotel.
etp18-4 en
+ When you arrive, we'll go eat birria. | As soon as you get here, we'll go and eat birria | As soon as you arrive, we're going to eat birria
- As soon as you arrive, we'll go eat | As soon as you arrive, we'll go buy birria. | As soon as you leave, we'll go eat birria.
etp18-5 en
+ Unless you are very tired, of course. | Of course, unless you're too tired
- Unless you're too | Unless you're too hungry, of course. | Unless you're too busy, of course.
etp19-0 en
+ If I'd known that you were in the city, I would've invited you to dinner. | I would have invited you to dinner if I had known you were in town
- If I had known you were in town, I would have invited you to | If I had known you were in town, I would have invited you to breakfast. | If I had known you were in town, I wouldn't have invited you to dinner.
etp19-1 en
+ We would've gone together to the football match. | We would have gone to the soccer match together
- We would have gone to the soccer | We would have gone to the movies together. | We wouldn't have gone to the soccer game together.
etp19-2 en
+ I should've checked my messages. | I should have looked at my messages | I should have read my messages
- I should have checked my | I should have checked my keys. | I shouldn't have checked my messages.
etp19-3 en
+ It's a pity that you left so soon. | What a shame that you left so early | Too bad you left so soon
- It's a shame that you left so | It's great that you left so soon. | It's a shame that you arrived so soon.
etp19-4 en
+ Next time, tell me before you come. | The next time, let me know before coming
- Next time, let me know before you | Next time, let me know after you come. | Last time, let me know before you come.
etp19-5 en
+ I would love for you to meet my family. | I'd love it if you met my family | I would love you to meet my family
- I'd love for you to meet my | I'd love for you to meet my boss. | I'd hate for you to meet my family.
etp20-0 en
+ In Mexico City, rent has gone up a lot. | Rents have increased a lot in Mexico City | In Mexico City, rents have risen a lot
- In Mexico City, rents have gone down a lot. | In Mexico City, rents have gone up a | In Mexico City, salaries have gone up a lot.
etp20-1 en
+ Furnished apartments are rented monthly. | Furnished flats are rented by the month | Furnished apartments are rented per month
- Furnished apartments are rented by the week. | Furnished apartments are rented by the | Furnished apartments are sold by the month.
etp20-2 en
+ Usually they ask for a deposit and a guarantor. | They normally ask for a deposit and a guarantor | They generally ask you for a deposit and a guarantor
- They usually ask for a deposit and a | They never ask for a deposit and a guarantor. | They usually ask for a passport and a guarantor.
etp20-3 en
+ They say that Roma is the trendiest neighborhood. | People say Roma is the most fashionable neighborhood | It is said that Roma is the coolest neighborhood
- It's said that Roma is the trendiest | It's said that Roma is the cheapest neighborhood. | It's said that Condesa is the trendiest neighborhood.
etp20-4 en
+ Of course, Spanish is spoken everywhere. | They speak Spanish everywhere, of course | People speak Spanish everywhere, of course
- Spanish is spoken | English is spoken everywhere, of course. | Spanish isn't spoken everywhere, of course.
etp20-5 en
+ You can no longer find anything cheap downtown. | You can't find anything inexpensive in the center anymore | Nothing cheap can be found downtown anymore
- You can't find anything expensive downtown anymore. | You can't find anything cheap | You can find cheap things downtown.
etp20-6 en
+ In the end I found a little apartment in Coyoacan. | Finally, I found a small apartment in Coyoacán | In the end, I found a small flat in Coyoacán
- In the end, I found a small apartment in | In the end, I found a big apartment in Coyoacán. | In the end, I lost a small apartment in Coyoacán.
tp0-0 es
+ Yo me despierto a las seis en punto. | Me paro a las seis
- Me acuesto a las seis. | Desayuno a las seis.
tp0-1 es
+ Como el desayuno con mi familia
- Desayuno sin mi familia.
tp0-2 es
+ Luego me voy al trabajo en autobús | Después voy en bus a trabajar
- Luego tomo el camión del trabajo a
tp0-3 es
+ En las noches cocino la cena y veo una película | Por la noche preparo de cenar y veo una película
- Por la noche ceno.
tp1-0 es
+ Tengo una cocina pequeñita en mi casa
- Hay una casa pequeña en mi cocina.
tp1-2 es
+ Mi cama queda junto a la ventana | Mi cama está al lado de una ventana
- Mi ventana está rota.
tp1-3 es
+ El perro está durmiendo en el piso | El perro duerme sobre el suelo
- El perro come en el piso.
tp2-1 es
+ También quiero fruta | Además quiero un poco de fruta | Quiero algo de fruta, también
- También quiero un poco.
tp2-2 es
+ Las manzanas están frescas y a buen precio | Las manzanas están muy frescas y baratas
- Las manzanas están podridas y baratas.
tp2-3 es
+ Pago en efectivo y me regreso a la casa | Pago en efectivo y vuelvo a casa
- Pago en efectivo.
tp3-2 es
+ Tiene el pelo largo y negro | Su cabello es largo y negro
- Tiene el pelo largo y rubio.
tp4-0 es
+ Hoy hace mucho frío y está lloviendo | Hoy está haciendo frío y llueve
- Hoy hace frío.
tp4-2 es
+ Me quedo en casa y tomo un cafecito caliente | Estoy en casa y bebo café caliente
- Salgo de casa y tomo café caliente.
tp5-1 es
+ Comimos pescado y jugamos muchísimo
- No comimos pescado y jugamos mucho.
tp5-2 es
+ En la noche estaba muy cansado, así que me acosté temprano | Por la noche estaba agotada, por lo que me acosté temprano
- Por la mañana estaba muy cansada, así que me acosté temprano.
tp6-0 es
+ Voy a viajar a Cancún el próximo mes | El mes próximo voy a Cancún
- El próximo mes voy a viajar a Mérida.
tp7-0 es
+ Ayer tuve fiebre y mucha tos | Tuve fiebre ayer y una tos fuerte
- Ayer tuve gripe.
tp7-2 es
+ Me dijo que descansara y tomara mucha agua | Dijo que debía descansar y tomar bastante agua
- Me dijo que no debo descansar y tomar mucha agua.
tp8-1 es
+ En la ciudad todo es más caro y hay más gente | La ciudad cuesta más y tiene más gente
- La ciudad es más cara.
tp9-1 es
+ Siga derecho por dos cuadras y dé vuelta a la izquierda en la esquina | Sigue derecho dos cuadras y da vuelta a la izquierda en la esquina
- Siga derecho dos cuadras.
tp10-1 es
+ He aprendido un montón de palabras nuevas, pero aún hago errores | Ya aprendí muchas palabras nuevas, pero todavía cometo errores
- He aprendido pocas palabras nuevas, pero todavía cometo errores.
tp10-2 es
+ Mi meta es hablar con fluidez y por eso practico todos los días
- Mi meta es hablar con fluidez.
tp11-0 es
+ Si ahorro lo suficiente, voy a hacer un viaje el próximo año | Haré un viaje el próximo año si ahorro suficiente dinero
- Si no ahorro suficiente dinero, haré un viaje el próximo año.
tp12-2 es
+ Mientras mi mamá estaba cocinando, nosotros estábamos esperando la cena
tp13-2 es
+ Afortunadamente, existen muchas aplicaciones gratuitas | Por suerte hay un montón de aplicaciones gratis
- Afortunadamente, no hay aplicaciones gratis.
tp0-1 en
+ I eat breakfast with the family | I'm having breakfast with my family
- I have breakfast without my family.
tp0-2 en
+ Then I catch a bus to work | Afterwards, I get the bus to work
- Then I miss the bus to work.
tp1-3 en
+ The dog sleeps on the floor at my house | The dog is asleep on the floor
- The dog eats on the floor.
tp2-3 en
+ I pay cash and then I go home | I pay in cash and head home
- I pay in cash and leave my home.
tp3-0 en
+ My dad is a tall man and my mom is a short woman | My father is tall while my mother is short
- My father is tall.
tp4-0 en
+ Today it's cold and it rains | It is cold and raining today | Today it's cold and rainy
- Yesterday it was cold and it was raining.
tp4-3 en
+ Tomorrow it will be sunny | Tomorrow it's going to be sunny | There will be sun tomorrow
- Tomorrow it will rain.
tp5-0 en
+ Last weekend my friends and I went to the beach
- Next weekend I will go to the beach with my friends.
tp6-1 en
+ I'm going to rent a room at a hotel near the beach
- I'm going to rent a hotel room.
tp6-3 en
+ We will take many pictures | We're going to take tons of photos
- We are going to take a few photos.
tp7-2 en
+ He said that I need to rest and drink much water | She told me I should rest and drink a lot of water
- He said I should rest.
tp8-2 en
+ But it also has more work opportunities | But there are more jobs too
- But it also has more people.
tp8-3 en
+ In my opinion, the town is safer | I think the town is safer
- For me, the town is bigger.
tp9-1 en
+ Go straight for 2 blocks, then turn left at the corner | Go straight two blocks and make a left at the corner
- Go back two blocks and turn left at the corner.
tp10-2 en
+ My goal is to speak fluently so I practice all days | My goal is to be able to speak fluently, so I practice every day
- My goal is to speak fluently, so I never practice.
tp11-3 en
+ Unless something changes, I'll be going in July | Unless something changes I am going to go in July
- If something changes, I will go in July.
tp12-0 en
+ When I was a little girl, I lived in a small town | As a child, I lived in a small town
- When I was a child, I didn't live in a small town.
tp12-1 en
+ My brother and I used to play in the street every afternoon | Each afternoon my brother and I played on the street
- Every afternoon my brother and I used to fight in the street.
tp13-0 en
+ In my opinion technology makes our lives easier | In my opinion, technology makes living easier
- In my opinion, technology makes life longer.
tp13-1 en
+ Although it can distract us, I use my phone for learning English every day | Although it may distract us, I use my mobile phone to learn English daily
- Although it can distract us, I use my phone to play every day.
etp0-0 en
+ I get up at 6 a.m. every day | I get up every day at six
- I don't get up at six every day.
etp0-3 en
+ After that, I take the bus to go to work | Then I go by bus to work
- Then I walk to work.
etp0-5 en
+ At night I watch TV and I go to bed at 11 pm | At night, I watch the TV and go to bed at eleven o'clock
- In the morning I watch TV and go to bed at eleven.
etp1-1 en
+ I have two brothers and a sister
- I have one brother and two sisters.
etp1-2 en
+ My mum is a teacher and my dad is a physician
- My aunt is a teacher and my dad is a doctor.
etp1-5 en
+ On Sundays we eat all together | On Sunday we eat together
- On Sundays we eat separately.
etp2-0 en
+ I need tomatoes, onions, and avocado | I need tomatos, onions and avocados
- I need tomatoes, garlic and avocados.
etp2-1 en
+ How much is the kilo of tomatoes? | How much for a kilo of tomatoes? | What's the price of a kilo of tomatoes?
- How much is a kilo? | Do you have a kilo of tomatoes?
etp2-2 en
+ It is thirty pesos. | That is 30 pesos | They cost 30 pesos
- It's forty pesos. | It's 30 dollars.
etp3-1 en
+ The sky is blue and there is no cloud | The sky is blue with no clouds
- The sky is not blue and there are no clouds.
etp3-3 en
+ I like the rain a lot | I love the rain
- I like the sun.
etp4-0 en
+ My house is small but cute | My house is small, but beautiful
- My car is small but pretty.
etp4-3 en
+ There is a large table in our dining room
- There are two big tables in the dining room.
etp5-1 en
+ Can you please bring me the menu? | Would you bring me the menu, please?
- Can you bring me the menu tomorrow?
etp5-4 en
+ The food is so good | The food is really delicious | The meal is delicious
- The food is not delicious.
etp6-1 en
+ We left very early that morning
- We left very early at night.
etp6-5 en
+ It was a fantastic day | It was a really great day | It was an awesome day
- It wasn't a great day.
etp7-2 en
+ We are going to arrive on the 23rd of December | We're arriving on the 23rd
etp7-3 en
+ On Christmas Eve, we're going to have dinner at twelve
- On Christmas Eve we are going to have breakfast at midnight.
etp8-1 en
+ I walked to school each day | I used to walk to school every day
- Every day I walked home.
etp8-4 en
+ There was no Internet but we were happy | We had no internet, but we were happy
- There was no internet, and we weren't happy.
etp9-4 en
+ Could you call a taxi for me, please? | Would you call me a taxi please
- Could you be a taxi, please?
etp10-1 en
+ Thanks for dinner yesterday | Thank you for last night's dinner
- Thank you for dinner tomorrow.
etp10-3 en
+ Could you please send me the recipe? | Would you mind sending me the recipe?
- Can I send you the recipe?
etp10-6 en
+ Have a wonderful day | Have a lovely day
- Have a bad day.
etp11-0 en
+ I've been living in Mexico for 2 years | I have been in Mexico for two years
- I have lived in Mexico for twenty years.
etp11-5 en
+ I still haven't learned how to dance cumbia | I have not learned to dance cumbia yet
- I still haven't learned to cook cumbia.
etp12-3 en
+ Always ask the price before getting into a taxi | Always ask for the fare before you get in a taxi | Always ask how much it costs before you get in a taxi
- Always ask the price before you get out of a taxi.
etp13-0 en
+ I hope it will not rain tomorrow | Hopefully it doesn't rain tomorrow
- I hope it doesn't snow tomorrow.
etp13-3 en
+ It's important to be on time | It's important we arrive on time
- It's important that we leave on time.
etp13-5 en
+ Tell him to bring some tortillas
- Tell him to forget the tortillas.
etp14-1 en
+ We were driving to Mazatlan with my uncle and aunt | We were going to Mazatlán by car with my aunt and uncle
- We were driving from Mazatlán with my friends.
etp14-3 en
+ Suddenly my cousin screamed: Look! | Suddenly my cousin shouted: "Look!"
- Suddenly my cousin shouted: Run!
etp15-1 en
+ I paid five hundred pesos | I spent 500 pesos on it
- I paid five hundred dollars for it.
etp15-2 en
+ I walked around the market for 1 hour | I strolled around the market for an hour
- I walked around the market for a minute.
etp15-6 en
+ Tomorrow I'll go to Puebla to see her | Tomorrow I'm going to Puebla to visit her
- Tomorrow I'm going to call her.
etp16-0 en
+ If I had more time I'd learn to make mole
- If I had less time, I would learn to cook mole.
etp16-2 en
+ I would buy a house near the beach if I won the lotto | If I won the lottery, I'd buy myself a house near the beach
- I would buy a car if I won the lottery.
etp16-5 en
+ But for now I'll continue to save | But for now, I'm still saving
- But for now, I won't keep saving.
etp17-1 en
+ She asked me if I'd like to take some home | She asked me if I wanted to take some to my house
- She asked me if I wanted to leave.
etp17-3 en
+ She insisted that I should take at least a dozen | She insisted that I bring at least a dozen
- She insisted that I take a dozen eggs at most.
etp18-2 en
+ I'm going to leave you the keys so you can get in | I'll leave the keys so you can enter
- I'll leave you the keys so you can't get in.
etp18-4 en
+ As soon as you arrive, let's go eat birria | Once you arrive, we'll go eat birria
- Before you arrive, we'll go eat birria.
etp18-5 en
+ Unless you're really tired, of course | Unless you are too tired, obviously | Unless you're too tired, sure
- If you're too tired, of course.
etp19-2 en
+ I should have checked my texts | I should have seen my messages
- I should have deleted my messages.
etp19-3 en
+ It's sad that you left so soon | What a pity you left so early
- It's a shame that you left so late.
etp20-2 en
+ They usually request a deposit and a guarantor | Normally, a deposit and a guarantor are required
- They usually ask for a deposit.
etp20-3 en
+ They say Roma is the hippest neighborhood | It's said that Roma is the most trendy neighborhood
- It's said that Roma is the most dangerous neighborhood.
etp20-5 en
+ You can't find anything cheap in the city center anymore | There's nothing cheap downtown anymore
- You can't find anything downtown anymore.
tp1-1 es
+ En mi casa hay dos cuartos y un baño | Hay dos dormitorios y un baño
- Hay un cuarto y dos baños.
tp2-0 es
+ Me hacen falta pan, leche y huevos
- Vendo pan, leche y huevos.
tp3-0 es
+ Mi mamá es chaparrita y mi papá es alto
- Mi papá es alto y mi mamá también.
tp4-3 es
+ Mañana va a estar soleado | Mañana habrá sol
- Mañana va a llover.
tp5-3 es
+ Fue un día muy lindo | Fue un día bonito
- Fue un día largo.
tp6-3 es
+ Vamos a tomar un montón de fotos | Tomaremos muchas fotos
- Vamos a ver muchas fotos.
tp7-3 es
+ Tengo que tomar el medicamento dos veces al día | Necesito tomar la medicina dos veces al día
- Tengo que comprar la medicina dos veces al día.
tp8-0 es
+ Mi pueblo es más chiquito y más calmado que la ciudad
- Mi pueblo es más ruidoso que la ciudad.
tp10-0 es
+ Estudio inglés desde hace seis meses | He estado estudiando inglés por seis meses
- Voy a estudiar inglés en seis meses.
tp11-2 es
+ Viajaría más si tuviese más tiempo libre
- No viajaría más si tuviera más tiempo libre.
tp12-1 es
+ Cada tarde, mi hermano y yo solíamos jugar en la calle
- Cada tarde mi hermano y yo jugábamos en casa.
tp0-3 en
+ In the evenings I cook dinner and I watch a movie | At night I cook dinner and watch a film
- In the evening I order dinner and watch a movie.
tp1-0 en
+ There is a tiny kitchen in my house | I have a small kitchen in my house
- There is a small kitchen in your house.
tp2-2 en
+ The apples are fresh and they are cheap | The apples are fresh and low-priced
- The apples are old and cheap.
tp5-1 en
+ We ate some fish and we played lots
- We caught fish and played a lot.
tp6-0 en
+ Next month I will be traveling to Cancún | I'm traveling to Cancun next month
- Next month I am going to leave Cancún.
tp7-3 en
+ I've got to take the medicine twice daily | I should take the medicine twice a day
- I don't have to take the medicine twice a day.
tp10-1 en
+ I've learned loads of new words, but I'm still making mistakes
- I have learned many old words, but I still make mistakes.
tp12-3 en
+ Now I miss those times | Now I really miss those days
- Now I hate those days.
etp0-1 en
+ I take a bath and get dressed | I shower, then I get dressed
- I take a shower and get undressed.
etp1-3 en
+ My grandparents are living in Puebla | My grandmother and grandfather live in Puebla
- My grandparents live near Puebla and Oaxaca.
etp2-4 en
+ Is there fresh cheese? | Do you have some fresh cheese? | Do you sell fresh cheese?
- Do you like fresh cheese?
etp3-4 en
+ In winter it is cold in the mountains | It gets cold in the mountains in the winter
- In winter it's cold on the beach.
etp4-1 en
+ It has two bedrooms and a kitchen | There are two bedrooms and there is a kitchen
- There are two kitchens and a bedroom.
etp5-3 en
+ My friend wants an horchata water | My friend wants to have a horchata
- My friend sells horchata.
etp6-3 en
+ In the afternoon, rain started | In the afternoon it started raining
- In the afternoon it started to snow.
etp7-4 en
+ The kids are going to smash a piñata | The kids are gonna break the piñata
- The kids are not going to break a piñata.
etp8-2 en
+ My grandmother used to make tortillas by hand
- My grandmother made tamales by hand.
etp9-1 en
+ It's under Smith | The reservation is under the name Smith
- It isn't under the name Smith.
etp10-4 en
+ I want to make this for my parents | I want to do it for my parents
- I don't want to make it for my parents.
etp11-4 en
+ My friends have helped me so much
- My friends have hurt me a lot.
etp12-2 en
+ You should try the tlayudas in Oaxaca | Try the tlayudas when you're in Oaxaca
- Don't try the tlayudas in Oaxaca.
etp13-1 en
+ My mom wants that I call her more | My mom would like me to call her more
- My mom doesn't want me to call her more.
etp14-4 en
+ The sea was enormous and so blue | The ocean was huge and very blue
- The sea was huge and not very blue.
etp15-0 en
+ I bought a gift for my gf
etp16-4 en
+ I would travel all around Mexico by bus | I would take the bus all over Mexico
- I would travel all over Mexico by car.
etp17-2 en
+ I told her I already ate too much | I told her that I had eaten too much already
- She told me that I had already eaten too much.
etp18-1 en
+ I'll wait for you even if you're late | I am going to wait for you even if it's late
- I'll wait for you unless it's late.
etp18-3 en
+ Text me before leaving the airport | Send me a text before you leave the airport
- Text me before you get to the airport.
etp19-1 en
+ We would have gone to the football game together
- We would have gone to the soccer game separately.
etp20-0 en
+ In Mexico City, the rents went up a lot | Rents in Mexico City have gone up a lot
- In Mexico City, rents have gone up a little.
etp20-4 en
+ Spanish is spoken everywhere, obviously | Of course Spanish is spoken all over
- Spanish is taught everywhere, of course.
etp20-6 en
+ In the end I found a small apartment in Coyoacán, finally | At the end, I found a small apartment in Coyoacán
- In the end, I sold a small apartment in Coyoacán.
`.trim().split("\n").reduce((all, l) => { const m = /^(\S+-\d+) (en|es)$/.exec(l); if (m) all.push({ id: m[1], to: m[2], good: [], wrong: [] }); else all[all.length - 1][l[0] === "+" ? "good" : "wrong"].push(...l.slice(2).split(" | ")); return all; }, []);
