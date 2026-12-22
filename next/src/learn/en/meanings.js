/* What the sentences of Grammar and Speaking mean, in Spanish: shown under an answer when Spanish help is on, and asked in the
   games that go by meaning. The ids are the ones of data.js; a new sentence without a line here simply shows none (learn_rules_test
   says which is missing). */
import { player } from "../player.js";

const G = {
  "g1-0": ["Soy de México.", "Ella es mi hermana.", "Ellos están en casa.", "Mi hermano tiene 25 años.", "Hoy estamos muy cansados."],
  "g1-1": ["Como una manzana todos los días.", "Ella tiene un perro.", "Tengo dos hijos.", "¡Mira esos autobuses!", "Es un hombre honesto."],
  "g1-2": ["Él toma café todas las mañanas.", "Estudiamos inglés los lunes.", "Mi mamá trabaja en un hospital.", "Me levanto a las siete.", "Ella ve la tele después de cenar."],
  "g1-3": ["¿Te gusta la pizza?", "A él no le gusta el café.", "¿Ella vive cerca de aquí?", "Ellos no hablan francés.", "¿Él vive en la Ciudad de México?"],
  "g1-4": ["Hay un gato en el sofá.", "Hay cinco estudiantes en la clase.", "Este es mi teléfono.", "¡Mira esos pájaros de allá!", "¿Hay un banco cerca de aquí?"],
  "g1-5": ["Ella habla tres idiomas.", "No sé nadar. Me da miedo el agua.", "¿Me puedes ayudar, por favor?", "Él sabe tocar la guitarra.", "Los pájaros pueden volar, pero los peces no."],
  "g1-6": ["María ama su trabajo.", "Vivimos en Guadalajara.", "El libro está sobre la mesa.", "Me despierto a las 6:30.", "A ellos les encanta su casa nueva."],
  "g2-0": ["Ayer hablé con un amigo.", "Ella abrió la puerta y entró.", "Anoche estudiamos inglés.", "Él vivió cinco años en Cancún.", "Ellos perdieron el camión esta mañana."],
  "g2-1": ["El fin de semana pasado fuimos a la playa.", "Ayer me comí un taco delicioso.", "Ella compró un teléfono nuevo la semana pasada.", "Él me vio en la fiesta.", "Nos hicieron una gran cena."],
  "g2-2": ["¿Viste el partido anoche?", "Ella no fue a clase ayer.", "No lo vi en la fiesta.", "¿Él terminó su tarea?", "No compramos nada en la tienda."],
  "g2-3": ["¡Silencio! El bebé está durmiendo.", "Ahora mismo estoy haciendo la cena.", "Están jugando futbol en el parque.", "¿Qué estás haciendo?", "En este momento está leyendo un libro."],
  "g2-4": ["¡Mira esas nubes! Va a llover.", "Voy a empezar un trabajo nuevo el lunes.", "¡Espera, te ayudo con esa bolsa!", "Creo que ella te va a llamar mañana.", "Ellos van a comprar una casa."],
  "g2-5": ["Mi hermano es más alto que yo.", "Este libro es más interesante que ese.", "Ella es la más lista de la clase.", "Hoy está mejor que ayer.", "Es el restaurante más caro de la ciudad."],
  "g2-6": ["Necesito un poco de agua, por favor.", "No tenemos leche.", "¿Cuántas personas hay?", "¿Cuánto dinero tienes?", "¿Tienes hermanos?"],
  "g2-7": ["Mañana tengo que despertarme temprano.", "Ella tiene que estudiar para el examen.", "No tienes que pagar ahora. Puedes pagar después.", "¿Tenemos que llevar algo?", "Él tiene que trabajar los sábados."],
  "g3-0": ["He ido dos veces a Canadá.", "Ella vive aquí desde 2019.", "¿Alguna vez has comido sushi?", "Nos conocemos desde hace diez años.", "Él trabaja aquí desde enero."],
  "g3-1": ["Fui a París en 2019.", "He visto esa película tres veces.", "¿Lo viste ayer?", "Ella perdió sus llaves. No puede entrar.", "Cenamos hace una hora."],
  "g3-2": ["Si mañana llueve, nos quedaremos en casa.", "Si estudias mucho, vas a pasar el examen.", "Si ella llega tarde, llámame.", "Te llamo si tengo tiempo.", "Si calientas hielo, se derrite."],
  "g3-3": ["Te ves con sueño. Deberías acostarte temprano.", "Puede que llueva más tarde. Lleva un paraguas.", "No debes manejar sin licencia. Es ilegal.", "Mañana no tengo que trabajar. Es día festivo.", "Quizá vayamos a la playa este fin de semana."],
  "g3-4": ["La mujer que vive al lado es doctora.", "Me encanta el pastel que hiciste.", "Este es el restaurante del que te hablé.", "¡Él es el que me robó la bici!", "Un maestro es alguien que ayuda a los estudiantes a aprender."],
  "g3-5": ["Me gusta mucho escuchar música.", "Ella quiere comprar un coche nuevo.", "Decidimos cancelar el viaje.", "Gracias por ayudarme.", "Terminaron de trabajar a las 9 de la noche."]
};
const S = {
  s1: ["Hola, me llamo Ana.", "Mucho gusto.", "Soy de México.", "Vivo con mi familia.", "Me gusta estudiar inglés.", "Ella va a la escuela todos los días.", "¿Dónde está el baño?", "Quisiera un vaso de agua, por favor.", "¿Qué hora es?", "Este es mi hermano. Se llama Luis.", "¿Puedes hablar despacio, por favor?", "Tengo dos gatos y un perro.", "Muchas gracias.", "Creo que este pollo está delicioso.", "Hoy hace muy buen tiempo.", "Siéntate, por favor, y toma un café."],
  s2: ["Ayer fui caminando al mercado y compré fruta.", "Vamos a viajar a Canadá el próximo verano.", "Disculpe, ¿cuánto cuesta esta camisa?", "Yo estaba esperando en la estación cuando llegó el tren.", "¿Me podría ayudar a encontrar mi equipaje, por favor?", "Ella casi siempre se despierta temprano, pero hoy durmió hasta las diez.", "Creo que el rojo es más barato que el azul.", "¿Quieres ver una película o salir a caminar?", "Él pidió perdón, pero yo seguía con coraje.", "El barco ya se va, pero las ovejas están durmiendo.", "Le pedí a mi vecino que me prestara una escalera.", "¿Qué hiciste el fin de semana pasado?", "No se me da muy bien cocinar, pero estoy aprendiendo.", "Llámame si necesitas algo, por favor.", "Caminaron, platicaron y se rieron toda la noche.", "¿Me da el recibo, por favor?"],
  s3: ["Llevo unos seis meses aprendiendo inglés y ya veo el avance.", "Si hace buen tiempo, vamos a comer afuera.", "Aunque era caro, decidí comprarlo.", "Mi jefe me sugirió tomarme unos días libres.", "Tengo muchas ganas de conocer a tu familia.", "Ella ha vivido en tres países distintos.", "¿Te importaría abrir la ventana? Hace un poco de calor aquí.", "Ojalá tuviera más tiempo para practicar hablando.", "La persona que me llamó ayer dejó un mensaje.", "Aprender un idioma requiere paciencia, práctica y muchos errores.", "Deberías intentar hablar un poco de inglés todos los días.", "No pude averiguar cómo resolver el problema.", "La verdad, creo que vamos muy bien.", "Lo estuve pensando todo el jueves."]
};
export const MEANS = {};
for (const pack of [G, S]) for (const [k, list] of Object.entries(pack)) list.forEach((v, i) => (MEANS[`${k}-${i}`] = v));
player.means.en = MEANS;
