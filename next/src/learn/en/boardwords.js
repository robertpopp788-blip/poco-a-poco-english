/* More word boards for beginners, 24 words each, made from words the lessons of the same level teach and with our own drawings
   (art/words, drawn by art3d/words/draw.mjs). They come after the boards of boards.js and boards2.js in their level.
     level: [{ t: "theme · tema", pics: three words whose drawings stand on the card, w: [[english, spanish, sentence with ___, drawing if it isn't called like the word]] }]
   Loaded with the English pack. Add new boards at the end of a level only: a board's number is how its best scores are kept. */
import { unrecorded } from "../../core/speech.js";

export const MORE = {
  a1: [
    { t: "Food and drink · Comida y bebida", pics: ["chicken", "coffee", "cake"], w: [
      ["chicken", "pollo", "I had a leg of ___ with my rice."],
      ["cheese", "queso", "I want extra ___ on my pizza."],
      ["rice", "arroz", "We eat white ___ with everything."],
      ["beans", "frijoles", "I love black ___ with tortillas."],
      ["egg", "huevo", "I fry an ___ for breakfast."],
      ["coffee", "café", "I need a hot cup of ___ to wake up."],
      ["tea", "té", "She drinks green ___ with lemon."],
      ["juice", "jugo", "Orange ___ is my favorite."],
      ["fruit", "fruta", "An apple is a ___."],
      ["banana", "plátano", "The monkey is eating a ___."],
      ["vegetables", "verduras", "Carrots and onions are ___."],
      ["meat", "carne", "She doesn't eat ___, only vegetables."],
      ["fish", "pescado / pez", "The ___ lives in the water."],
      ["soup", "sopa", "I eat hot ___ with a spoon."],
      ["cake", "pastel", "There is a birthday ___ with ten candles."],
      ["restaurant", "restaurante", "Let's have dinner at a ___ tonight."],
      ["table", "mesa", "Put the plates on the ___."],
      ["market", "mercado", "I buy fresh fruit at the ___ on Sundays."],
      ["store", "tienda", "The ___ closes at nine."],
      ["salt", "sal", "This soup needs a little ___."],
      ["sugar", "azúcar", "No ___ in my coffee. I don't like it sweet."],
      ["drink", "beber / tomar", "I ___ a lot of water every day."],
      ["breakfast", "desayuno", "I have ___ at eight in the morning."],
      ["hungry", "con hambre", "I am ___. Let's eat!"]
    ] },
    { t: "People and body · Personas y cuerpo", pics: ["family", "hand", "dance"], w: [
      ["family", "familia", "There are five people in my ___."],
      ["mother", "madre", "My ___ and my father are at home."],
      ["baby", "bebé", "The ___ is six months old."],
      ["boy", "niño", "The ___ plays soccer with his sister."],
      ["girl", "niña", "That ___ is my little cousin. Her name is Ana."],
      ["man", "hombre", "That ___ is my father."],
      ["woman", "mujer", "That ___ is my aunt."],
      ["friend", "amigo / amiga", "She is my best ___."],
      ["hand", "mano", "She has a ring on her ___."],
      ["foot", "pie", "This shoe is too small for my ___."],
      ["eye", "ojo", "Close one ___ and look."],
      ["mouth", "boca", "Open your ___ and say “ah”."],
      ["face", "cara", "Wash your ___ in the morning."],
      ["arm", "brazo", "Your hand is at the end of your ___."],
      ["leg", "pierna", "He broke his ___ and he can't walk."],
      ["heart", "corazón", "I love you with all my ___."],
      ["hair", "cabello / pelo", "She has long, black ___."],
      ["clothes", "ropa", "I wash my ___ on Sundays."],
      ["shirt", "camisa / playera", "He wears a white ___ to work."],
      ["dress", "vestido", "She wears a long ___ to the party."],
      ["pants", "pantalones", "These ___ are too long for my legs."],
      ["sad", "triste", "She is ___ because her cat is sick."],
      ["sing", "cantar", "I ___ songs in the shower."],
      ["dance", "bailar", "They ___ to the music all night."]
    ] },
    { t: "Town and colors · La ciudad y los colores", pics: ["bus", "tree", "cat"], w: [
      ["street", "calle", "Look both ways before you cross the ___."],
      ["school", "escuela", "The children learn to read at ___."],
      ["bus", "camión / autobús", "I wait for the ___ at the stop."],
      ["hospital", "hospital", "The doctor works at the ___."],
      ["park", "parque", "We walk the dog in the ___."],
      ["city", "ciudad", "I live in a big ___ with many tall buildings."],
      ["church", "iglesia", "They go to ___ on Sundays."],
      ["mountain", "montaña", "There is snow on top of the ___."],
      ["tree", "árbol", "There is a bird in that ___."],
      ["cat", "gato", "My ___ drinks milk and sleeps all day."],
      ["moon", "luna", "You can see the ___ at night."],
      ["bathroom", "baño", "Excuse me, where is the ___?"],
      ["door", "puerta", "Please close the ___ when you go out."],
      ["phone", "teléfono / celular", "Call me. My ___ is on."],
      ["pen", "pluma / bolígrafo", "I need a ___ to write my name."],
      ["bag", "bolsa / mochila", "My books are in my ___."],
      ["money", "dinero", "I don't have ___ to buy a car."],
      ["read", "leer", "I ___ a book before bed."],
      ["red", "rojo", "Tomatoes are ___."],
      ["blue", "azul", "The sky is ___ today."],
      ["green", "verde", "The grass is ___."],
      ["yellow", "amarillo", "Bananas are ___."],
      ["black", "negro", "At night the sky is ___."],
      ["white", "blanco", "Milk is ___."]
    ] }
  ],
  a2: [
    { t: "Trips, health and parties · Viajes, salud y fiestas", pics: ["passport", "doctor", "gift"], w: [
      ["ticket", "boleto", "I bought a ___ for the concert."],
      ["flight", "vuelo", "My ___ leaves from gate nine."],
      ["passport", "pasaporte", "You need a ___ to visit another country."],
      ["map", "mapa", "We were lost, so we looked at the ___."],
      ["hotel", "hotel", "We slept in a ___ near the beach."],
      ["drive", "manejar / conducir", "I don't take the bus. I ___ my car to work."],
      ["weather", "clima", "The ___ is nice today: sunny and warm."],
      ["credit card", "tarjeta de crédito", "Can I pay with a ___?", "card"],
      ["bank", "banco", "I keep my money in the ___."],
      ["email", "correo electrónico", "I sent you an ___ this morning."],
      ["library", "biblioteca", "You can borrow books from the ___."],
      ["doctor", "doctor / médico", "If you feel sick, see a ___."],
      ["medicine", "medicina / medicamento", "Take this ___ twice a day."],
      ["fever", "fiebre", "She is very hot. She has a ___."],
      ["headache", "dolor de cabeza", "The music is so loud that I have a ___."],
      ["cut", "cortar", "Be careful when you ___ the onion."],
      ["break", "romper", "Be careful with that glass, or you will ___ it."],
      ["fix", "arreglar", "My phone doesn't work. Can you ___ it?"],
      ["party", "fiesta", "There was music and dancing at the ___."],
      ["gift", "regalo", "I bought a ___ for her birthday."],
      ["wedding", "boda", "They got married. It was a beautiful ___."],
      ["cry", "llorar", "Sad movies make me ___."],
      ["smile", "sonreír / sonrisa", "Look at the camera and ___!"],
      ["win", "ganar", "Our team played well, but we didn't ___."]
    ] }
  ]
};
globalThis.NEXT_BOARDS = MORE;
Object.values(MORE).flat().forEach((B) => B.w.forEach(([en]) => unrecorded.add(en))); // nobody has read these aloud for voice/: the phone's voice says them
