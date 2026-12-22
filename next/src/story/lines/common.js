/* What anybody can say, by temper (people.js: temper). How to read it: ../script.js. English | Mexican Spanish: the Spanish island
   swaps the two and Geography shows the English only. A topic a temper doesn't have comes from @all. */
export default `
@all
greet: {player}! Good to see you. | ¡{player}! Qué gusto verte.
greet: Oh, you're back! | ¡Ay, ya volviste!
greet: Hello again, friend. | Hola otra vez, amig{o|a}.
morning: Good morning! The air is so fresh. | ¡Buenos días! Qué fresco está el aire.
afternoon: Good afternoon! Have you eaten? | ¡Buenas tardes! ¿Ya comiste?
evening: Good evening. Look at that sky. | Buenas noches. Mira qué cielo.
night: You're up late! So are the stars. | ¡Qué desvelad{o|a}! Las estrellas también.
streak: {streak} days in a row? You're on fire! | ¿{streak} días seguidos? ¡Vas que vuelas!
words: They say you know {words} words now. Save some for the rest of us! | Dicen que ya sabes {words} palabras. ¡Déjanos algunas!
birthday: It's my birthday! I hoped you'd come. | ¡Es mi cumpleaños! Tenía ganas de que vinieras.
love: {item}! How did you know? It's my favorite! | ¡{item}! ¿Cómo supiste? ¡Es lo que más me gusta!
like: Oh, {item}! That's so kind. Thank you! | ¡Ay, {item}! Qué detallazo. ¡Gracias!
neutral: For me? Thank you, {player}. | ¿Para mí? Gracias, {player}.
dislike: Oh... {item}. It's the thought that counts. | Ah... {item}. Lo que cuenta es la intención.
again: One gift a day is plenty. Save the next one for tomorrow! | Un regalo al día es más que suficiente. ¡Guarda el otro para mañana!
ask: Could you bring me this? | ¿Me podrías traer esto?
soon: No hurry. I'll be here. | Sin prisa. Aquí voy a estar.
thanks: You brought it! You're a true friend. | ¡Me lo trajiste! Eres {un amigo|una amiga} de verdad.
favor: Could you help me with something? | ¿Me ayudas con algo?
favordone: Thanks again for your help today! | ¡Gracias otra vez por tu ayuda de hoy!
allright: You helped me so much. Thank you! | Me ayudaste muchísimo. ¡Gracias!
someright: Thank you, that helps a lot! | ¡Gracias, eso me ayuda mucho!
noneright: Thanks for trying. Now we both know it! | Gracias por intentarlo. ¡Ahora ya lo sabemos los dos!
yes: Yes, that's it! | ¡Sí, eso es!
yes: Perfect, just what I needed. | Perfecto, justo lo que necesitaba.
yes: Of course! I knew you'd know. | ¡Claro! Sabía que tú sabrías.
no: Hmm, I think it's this one: {answer}. | Mmm, creo que es esta: {answer}.
no: Almost! It's {answer}. | ¡Casi! Es {answer}.
h4: Can I tell you a secret? I practice what I'm going to say before you arrive. | ¿Te cuento un secreto? Ensayo lo que te voy a decir antes de que llegues.
h8: You're one of my favorite people on this island. | Eres de mis personas favoritas en esta isla.
photo: Here, a photo of us. You keep it. | Toma, una foto de nosotros. Quédatela.
bye: See you soon! | ¡Nos vemos pronto!

@shy
greet: Oh! H-hello, {player}. | ¡Ay! H-hola, {player}.
greet: I was hoping you'd come by. A little. A lot. | Tenía ganas de que vinieras. Poquito. Mucho.
love: {item}? For me? ...I'm not crying. You are. | ¿{item}? ¿Para mí? ...No estoy llorando. Tú estás llorando.
ask: Um... could you bring me this? Only if you want. | Este... ¿me podrías traer esto? Solo si quieres.
favor: Um, could I ask you something? | Este... ¿te puedo preguntar algo?
bye: Bye... Come back? | Adiós... ¿Vuelves?

@grumpy
greet: Hmph. It's you. Fine. Good. | Mmm. Eres tú. Bueno. Qué bueno.
greet: You again. I made room. | Otra vez tú. Ya te hice lugar.
love: {item}. Hmph. It's... perfect. Don't look at me. | {item}. Mmm. Está... perfecto. No me mires.
neutral: Fine. I'll find a place for it. | Bueno. Ya le encontraré lugar.
dislike: {item}. No. But you walked all this way, so thank you. | {item}. No. Pero caminaste hasta acá, así que gracias.
ask: I need this. Not urgent. A bit urgent. | Necesito esto. No urge. Urge un poco.
thanks: You actually brought it. ...Thank you. Don't tell anyone I said that. | Sí me lo trajiste. ...Gracias. No le digas a nadie que te lo dije.
favor: You know things. Help me with this. | Tú sabes cosas. Ayúdame con esto.
allright: Every one right. Hmph. Show-off. ...Thank you. | Todas bien. Mmm. Presumid{o|a}. ...Gracias.
bye: Go on, then. Watch the step. | Ándale pues. Cuidado con el escalón.

@curious
greet: {player}! What did you learn today? Tell me everything! | ¡{player}! ¿Qué aprendiste hoy? ¡Cuéntamelo todo!
greet: Quick question: do fish get thirsty? Hello, by the way. | Pregunta rápida: ¿a los peces les da sed? Hola, por cierto.
love: {item}! I have so many questions about it! Thank you! | ¡{item}! ¡Tengo mil preguntas! ¡Gracias!
favor: I've got a question and you've got the answer. I can tell! | Yo tengo una pregunta y tú tienes la respuesta. ¡Se te nota!
bye: Come back with news! | ¡Vuelve con noticias!

@calm
greet: Hello, {player}. Stay a moment. | Hola, {player}. Quédate un ratito.
greet: There you are. The day was missing something. | Ahí estás. Al día le faltaba algo.
love: {item}. You remembered. That's the real gift. | {item}. Te acordaste. Ese es el verdadero regalo.
ask: When you have a moment, could you bring me this? | Cuando tengas un momento, ¿me traes esto?
bye: Go slowly, my friend. | Ve despacio, amig{o|a}.
`;

/* Why somebody wants to know a word, a capital, a president or a flag. {p} is what is asked about. English | Spanish */
export const FAVORS = `
@en
word: I'm painting a sign for my door. | Estoy pintando un letrero para mi puerta.
word: My pen pal writes to me in English. | Mi amigo por carta me escribe en inglés.
word: A visitor is coming and I want to surprise them. | Viene una visita y la quiero sorprender.
word: It's on the tip of my tongue! | ¡Lo tengo en la punta de la lengua!
@es
word: Estoy escribiendo el menú para la fiesta. | I'm writing the menu for the party.
word: Mi primo de fuera me preguntó una palabra. | My cousin from abroad asked me about a word.
word: Hago etiquetas para todo lo que hay en mi casa. | I'm making labels for everything in my house.
word: Es para un verso, ¡y no me sale! | It's for a verse, and I can't get it!
@geo
cap: My cousin moved to {p}.
cap: I'm sending a postcard to {p}.
cap: I'm sailing to {p} next week.
pres: Settle a bet for me, please.
pres: It's for my crossword.
pres: My grandpa asked me, and I went blank.
flag: A boat just came in with this flag.
flag: I found this flag in a bottle on the beach.
flag: It's on a stamp I got today.
`;
