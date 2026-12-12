/* Poco a Poco - lesson content.
   Everything she practices lives here. To add more, just append to the lists
   below (keep the same shape). Item order = the order they get introduced. */
(function () {
  const LEVELS = { 1: "A1 · Beginner", 2: "A2 · Elementary", 3: "B1 · Intermediate", 4: "B2 · Upper intermediate" };

  /* ---------- VOCABULARY: [english, spanish, example sentence] ---------- */
  const V = {
    1: [
      ["house", "casa", "I live in a small house."],
      ["kitchen", "cocina", "My mom is in the kitchen."],
      ["bedroom", "recámara / cuarto", "My bedroom is blue."],
      ["bathroom", "baño", "Where is the bathroom?"],
      ["family", "familia", "I love my family."],
      ["friend", "amigo / amiga", "She is my best friend."],
      ["mother", "madre", "My mother cooks very well."],
      ["brother", "hermano", "My brother plays soccer."],
      ["breakfast", "desayuno", "I have breakfast at eight."],
      ["lunch", "comida (del mediodía)", "We eat lunch at two."],
      ["dinner", "cena", "Dinner is ready!"],
      ["water", "agua", "I drink a lot of water."],
      ["chicken", "pollo", "I like chicken with rice."],
      ["bread", "pan", "We buy fresh bread."],
      ["cheese", "queso", "I want cheese on my pizza."],
      ["street", "calle", "Our street is very quiet."],
      ["school", "escuela", "My sister goes to school."],
      ["work", "trabajo / trabajar", "I work from Monday to Friday."],
      ["car", "carro / coche", "His car is old."],
      ["bus", "camión / autobús", "I take the bus to work."],
      ["today", "hoy", "Today is a nice day."],
      ["tomorrow", "mañana (el día siguiente)", "See you tomorrow!"],
      ["yesterday", "ayer", "Yesterday I was tired."],
      ["morning", "mañana (parte del día)", "I run in the morning."],
      ["night", "noche", "Good night!"],
      ["big", "grande", "They have a big dog."],
      ["small", "pequeño", "This is a small town."],
      ["happy", "feliz / contento", "I am happy today."],
      ["tired", "cansado", "I am tired after work."],
      ["hungry", "con hambre", "I am hungry. Let's eat!"],
      ["cold", "frío", "It is cold in winter."],
      ["hot", "caliente / caluroso", "The soup is hot."],
      ["open", "abrir / abierto", "The store is open."],
      ["buy", "comprar", "I buy vegetables at the market."],
      ["cook", "cocinar", "Do you like to cook?"],
      ["drink", "beber / tomar", "I drink coffee in the morning."],
      ["sleep", "dormir", "I sleep eight hours."],
      ["know", "saber / conocer", "I know her name."],
      ["want", "querer", "I want some water."],
      ["need", "necesitar", "I need help."]
    ],
    2: [
      ["ticket", "boleto", "I bought two tickets."],
      ["airport", "aeropuerto", "We arrive at the airport at six."],
      ["luggage", "equipaje", "My luggage is very heavy."],
      ["borrow", "pedir prestado", "Can I borrow your pen?"],
      ["lend", "prestar", "Can you lend me some money?"],
      ["wait", "esperar", "Please wait here."],
      ["look for", "buscar", "I am looking for my keys."],
      ["find", "encontrar", "I can't find my phone."],
      ["forget", "olvidar", "Don't forget your jacket."],
      ["remember", "recordar", "I remember his face."],
      ["travel", "viajar", "I want to travel to Japan."],
      ["arrive", "llegar", "The train arrives at nine."],
      ["leave", "salir / irse / dejar", "I leave home at seven."],
      ["sick", "enfermo", "She is sick today."],
      ["headache", "dolor de cabeza", "I have a headache."],
      ["medicine", "medicina / medicamento", "Take this medicine twice a day."],
      ["cheap", "barato", "This shirt is cheap."],
      ["expensive", "caro", "That car is too expensive."],
      ["sale", "oferta / rebaja", "Everything is on sale today."],
      ["receipt", "recibo / ticket de compra", "Keep the receipt."],
      ["boss", "jefe", "My boss is very kind."],
      ["meeting", "reunión", "I have a meeting at ten."],
      ["schedule", "horario", "What is your work schedule?"],
      ["neighbor", "vecino", "My neighbor has two cats."],
      ["weather", "clima", "The weather is nice today."],
      ["rain", "lluvia / llover", "It might rain tonight."],
      ["early", "temprano", "I wake up early."],
      ["late", "tarde (hora)", "Sorry, I'm late!"],
      ["always", "siempre", "She always smiles."],
      ["sometimes", "a veces", "Sometimes I walk to work."],
      ["never", "nunca", "I never drink soda."],
      ["usually", "normalmente / por lo general", "I usually eat at home."],
      ["enjoy", "disfrutar", "I enjoy cooking on Sundays."],
      ["worried", "preocupado", "I'm worried about the test."],
      ["excited", "emocionado", "She is excited about the trip."],
      ["bored", "aburrido (me siento)", "I am bored. There is nothing to do."],
      ["actually", "en realidad (NO 'actualmente')", "Actually, I don't like coffee."],
      ["library", "biblioteca (NO 'librería')", "I study at the library."],
      ["embarrassed", "avergonzado (NO 'embarazada')", "I was embarrassed when I fell."],
      ["take care", "cuidarse", "Take care of yourself!"]
    ],
    3: [
      ["achieve", "lograr", "She worked hard to achieve her goals."],
      ["improve", "mejorar", "I want to improve my English."],
      ["advice", "consejo (no se usa en plural)", "Can you give me some advice?"],
      ["agree", "estar de acuerdo", "I agree with you."],
      ["suggest", "sugerir", "I suggest taking a taxi."],
      ["expect", "esperar (algo) / suponer", "I expect good results."],
      ["support", "apoyar (NO 'soportar')", "My family supports me."],
      ["realize", "darse cuenta", "I realized I was wrong."],
      ["deal with", "lidiar con", "How do you deal with stress?"],
      ["get along", "llevarse bien", "I get along well with my coworkers."],
      ["give up", "rendirse", "Never give up!"],
      ["look forward to", "tener ganas de / esperar con ilusión", "I look forward to seeing you."],
      ["run out of", "quedarse sin", "We ran out of milk."],
      ["figure out", "averiguar / entender", "I can't figure out this problem."],
      ["come up with", "ocurrírsele a uno / idear", "She came up with a great idea."],
      ["available", "disponible", "Is this table available?"],
      ["recommend", "recomendar", "Can you recommend a good restaurant?"],
      ["depend on", "depender de", "It depends on the weather."],
      ["although", "aunque / a pesar de que", "Although it was late, we kept talking."],
      ["however", "sin embargo", "I like it. However, it is too expensive."],
      ["choose", "elegir", "It is hard to choose a gift."],
      ["lonely", "solo (sentirse solo)", "He felt lonely in the new city."],
      ["proud", "orgulloso", "I am proud of you."],
      ["jealous", "celoso / envidioso", "She was jealous of her sister."],
      ["rude", "grosero", "It is rude to interrupt."],
      ["polite", "educado / cortés", "He is always polite."],
      ["awkward", "incómodo (situación)", "There was an awkward silence."],
      ["deadline", "fecha límite", "The deadline is Friday."],
      ["raise", "aumento de sueldo / levantar", "I asked my boss for a raise."],
      ["quit", "renunciar / dejar de", "He quit his job last month."],
      ["hire", "contratar", "They want to hire two new people."],
      ["fire", "despedir (del trabajo)", "The company had to fire ten workers."],
      ["rent", "rentar / alquilar", "We rent a small apartment."],
      ["fair", "justo", "That's not fair!"],
      ["environment", "medio ambiente", "We must protect the environment."],
      ["experience", "experiencia / vivir algo", "She has a lot of experience."],
      ["manage", "lograr hacer algo / manejar (un equipo)", "I managed to finish on time."],
      ["notice", "darse cuenta / notar", "Did you notice his new haircut?"],
      ["mean", "querer decir", "What does this word mean?"],
      ["on purpose", "a propósito / adrede", "I didn't do it on purpose."]
    ]
  };

  /* ---------- GRAMMAR: [sentence with ___, answer(s) separated by |, wrong options] ---------- */
  const G = {
    1: [
      { t: "Verb to be (am / is / are)",
        tip: "Use am / is / are. I am · you, we, they are · he, she, it is. In English we use BE for age and feelings: “I am 20” (not “I have 20”).",
        es: "Usa am / is / are. En inglés la edad y los sentimientos usan BE: “I am 20” (NO “I have 20 years”).",
        items: [
          ["I ___ from Mexico.", "am", ["is", "are"]],
          ["She ___ my sister.", "is", ["am", "are"]],
          ["They ___ at home.", "are", ["is", "am"]],
          ["My brother ___ 25 years old.", "is", ["has", "have"]],
          ["We ___ very tired today.", "are", ["is", "have"]]
        ] },
      { t: "A / an and plurals",
        tip: "Use “a” before consonant sounds (a book) and “an” before vowel sounds (an apple, an hour). Plural: add -s (cats), -es after s, sh, ch, x (boxes). Irregular: man → men, child → children.",
        es: "“a” antes de sonido de consonante, “an” antes de sonido de vocal. Plural: -s o -es. Irregulares: children, men, women, people.",
        items: [
          ["I eat ___ apple every day.", "an", ["a", "the"]],
          ["She has ___ dog.", "a", ["an", "two"]],
          ["I have two ___.", "children", ["childs", "child", "childes"]],
          ["Look at those ___!", "buses", ["bus", "buss", "busses"]],
          ["He is ___ honest man.", "an", ["a", "the"]]
        ] },
      { t: "Present simple (habits)",
        tip: "For he / she / it add -s: “She works.” For I / you / we / they use the base verb: “They work.” Use present simple for habits and routines.",
        es: "Con he / she / it se agrega -s: “She works”. Con I / you / we / they no. Se usa para rutinas y hábitos.",
        items: [
          ["He ___ coffee every morning.", "drinks", ["drink", "drinking"]],
          ["We ___ English on Mondays.", "study", ["studies", "studying"]],
          ["My mom ___ in a hospital.", "works", ["work", "working"]],
          ["I ___ up at seven o'clock.", "get", ["gets", "getting"]],
          ["She ___ TV after dinner.", "watches", ["watch", "watchs"]]
        ] },
      { t: "Do / does: questions and negatives",
        tip: "Use do / does for questions and negatives. After does, the verb has NO -s: “Does she work?” “She doesn't work.”",
        es: "Para preguntas y negativos usa do / does. Después de does el verbo NO lleva -s: “Does she work?”",
        items: [
          ["___ you like pizza?", "Do", ["Does", "Are"]],
          ["He ___ not like coffee.", "does", ["do", "is"]],
          ["___ she live near here?", "Does", ["Do", "Is"]],
          ["They ___ speak French.", "don't|do not", ["doesn't", "aren't"]],
          ["Does he ___ in Mexico City?", "live", ["lives", "living"]]
        ] },
      { t: "There is / there are · this / that",
        tip: "There is + one thing. There are + many things. This / these = near. That / those = far.",
        es: "There is + una cosa; there are + varias. This / these = cerca. That / those = lejos.",
        items: [
          ["There ___ a cat on the sofa.", "is", ["are", "be"]],
          ["There ___ five students in the class.", "are", ["is", "have"]],
          ["___ is my phone. (near, one)", "This", ["These", "Those"]],
          ["Look at ___ birds over there! (far, many)", "those", ["these", "this"]],
          ["___ there a bank near here?", "Is", ["Are", "Do"]]
        ] },
      { t: "Can / can't",
        tip: "Can + base verb (no -s, no “to”): “She can swim.” Questions: “Can you help me?”",
        es: "Can + verbo base (sin -s, sin “to”). Pregunta: “Can you help me?”",
        items: [
          ["She ___ speak three languages.", "can", ["cans", "is"]],
          ["I ___ swim. I'm afraid of water.", "can't|cannot|can not", ["can", "don't"]],
          ["___ you help me, please?", "Can", ["Do", "Are"]],
          ["He can ___ the guitar.", "play", ["plays", "to play"]],
          ["Birds can ___ but fish can't.", "fly", ["flies", "flying"]]
        ] },
      { t: "Possessives and prepositions",
        tip: "my, your, his, her, our, their. Prepositions: in = inside (in Mexico), on = surface (on the table), at = a point (at home, at 6:30).",
        es: "my, your, his, her, our, their. in = dentro; on = sobre una superficie; at = un punto o una hora.",
        items: [
          ["Maria loves ___ job.", "her", ["she", "hers"]],
          ["We live ___ Guadalajara.", "in", ["on", "at"]],
          ["The book is ___ the table.", "on", ["in", "at"]],
          ["I wake up ___ 6:30.", "at", ["in", "on"]],
          ["They love ___ new house.", "their", ["they", "there"]]
        ] }
    ],
    2: [
      { t: "Past simple: regular verbs",
        tip: "Add -ed: walk → walked. If it ends in e, add -d (like → liked). Consonant + y → ied (study → studied).",
        es: "Agrega -ed: walked. Si termina en e solo -d. Consonante + y → ied (studied).",
        items: [
          ["Yesterday I ___ to my friend. (talk)", "talked", ["talk", "talking"]],
          ["She ___ the door and went in. (open)", "opened", ["open", "opens"]],
          ["We ___ English last night. (study)", "studied", ["studyed", "study", "studying"]],
          ["He ___ in Cancun for five years. (live)", "lived", ["live", "lives", "living"]],
          ["They ___ the bus this morning. (miss)", "missed", ["miss", "misses", "missing"]]
        ] },
      { t: "Past simple: irregular verbs",
        tip: "Many common verbs are irregular: go → went, have → had, see → saw, eat → ate, buy → bought, make → made. You just have to memorize them.",
        es: "Muchos verbos comunes son irregulares: went, had, saw, ate, bought, made. Hay que memorizarlos.",
        items: [
          ["Last weekend we ___ to the beach. (go)", "went", ["goed", "gone", "go"]],
          ["I ___ a delicious taco yesterday. (eat)", "ate", ["eated", "eaten", "eat"]],
          ["She ___ a new phone last week. (buy)", "bought", ["buyed", "buy", "brought"]],
          ["He ___ me at the party. (see)", "saw", ["seen", "seed", "see"]],
          ["They ___ a big dinner for us. (make)", "made", ["maked", "make", "makes"]]
        ] },
      { t: "Past simple: did / didn't",
        tip: "Use did for past questions and negatives. After did / didn't use the BASE verb: “Did you go?” “I didn't go” (NOT “didn't went”).",
        es: "Did / didn't + verbo base: “Did you go?”, “I didn't go” (NO “didn't went”).",
        items: [
          ["___ you watch the game last night?", "Did", ["Do", "Were"]],
          ["She didn't ___ to class yesterday.", "go", ["went", "goes", "going"]],
          ["I ___ not see him at the party.", "did", ["do", "was"]],
          ["Did he ___ his homework?", "finish", ["finished", "finishes", "finishing"]],
          ["We ___ buy anything at the store.", "didn't|did not", ["don't", "weren't"]]
        ] },
      { t: "Present continuous (right now)",
        tip: "am / is / are + verb-ing for things happening NOW: “I am studying.” (Spanish: estoy estudiando). Use present simple for habits.",
        es: "am / is / are + verbo-ing para lo que pasa ahora (estoy estudiando). Los hábitos van en presente simple.",
        items: [
          ["Be quiet! The baby ___ sleeping.", "is", ["are", "does"]],
          ["I ___ cooking dinner right now.", "am", ["is", "do"]],
          ["They ___ playing soccer in the park.", "are", ["is", "do"]],
          ["What ___ you doing?", "are", ["do", "is"]],
          ["She is ___ a book at the moment. (read)", "reading", ["reads", "read", "readed"]]
        ] },
      { t: "Future: going to / will",
        tip: "going to = plans: “I'm going to visit my aunt.” will = quick decisions and predictions: “I'll help you!” “It will rain.”",
        es: "going to = planes. will = decisiones del momento y predicciones.",
        items: [
          ["Look at those clouds! It's ___ to rain.", "going", ["will", "go"]],
          ["I'm ___ to start a new job on Monday.", "going", ["go", "will"]],
          ["Wait, I ___ help you with that bag!", "will", ["am", "do"]],
          ["She ___ call you tomorrow, I think.", "will", ["is", "does"]],
          ["They ___ going to buy a house.", "are", ["will", "do"]]
        ] },
      { t: "Comparatives and superlatives",
        tip: "Short adjectives: -er / the -est (tall, taller, the tallest). Long ones: more / the most (more expensive, the most expensive). Irregular: good, better, the best.",
        es: "Cortos: -er / the -est. Largos: more / the most. Irregular: good → better → the best.",
        items: [
          ["My brother is ___ than me. (tall)", "taller", ["more tall", "tallest"]],
          ["This book is ___ than that one. (interesting)", "more interesting", ["interestinger", "most interesting"]],
          ["She is the ___ student in class. (smart)", "smartest", ["smarter", "most smart"]],
          ["Today is ___ than yesterday. (good)", "better", ["gooder", "best"]],
          ["It's the ___ restaurant in town. (expensive)", "most expensive", ["more expensive", "expensivest"]]
        ] },
      { t: "Some / any · much / many",
        tip: "Countable things (apples) → many. Uncountable (water, money) → much. Use some in positive sentences; any in negatives and questions.",
        es: "Contables → many. No contables → much. some en afirmativas; any en negativas y preguntas.",
        items: [
          ["I need ___ water, please.", "some", ["any", "many"]],
          ["We don't have ___ milk.", "any", ["some", "many"]],
          ["How ___ people are there?", "many", ["much", "some"]],
          ["How ___ money do you have?", "much", ["many", "some"]],
          ["Do you have ___ brothers or sisters?", "any", ["some", "much"]]
        ] },
      { t: "Have to / don't have to",
        tip: "have to = it's necessary: “I have to work tomorrow.” (Spanish: tengo que). don't have to = not necessary (different from mustn't, which means “forbidden”).",
        es: "have to = tener que. don't have to = no es necesario (distinto de mustn't = prohibido).",
        items: [
          ["I ___ to wake up early tomorrow.", "have", ["has", "am"]],
          ["She ___ to study for the exam.", "has", ["have", "is"]],
          ["You ___ pay now. You can pay later.", "don't have to|do not have to", ["mustn't", "can't"]],
          ["Do we ___ to bring anything?", "have", ["has", "must"]],
          ["He ___ to work on Saturdays.", "has", ["have", "does"]]
        ] }
    ],
    3: [
      { t: "Present perfect (have / has + participle)",
        tip: "have / has + past participle for life experience or things that started in the past and continue now. for + a period (for 3 years). since + a starting point (since 2020).",
        es: "have / has + participio. Experiencias o cosas que empezaron antes y siguen. for = por (3 años); since = desde (2020).",
        items: [
          ["I ___ been to Canada twice.", "have", ["has", "did"]],
          ["She ___ lived here since 2019.", "has", ["have", "is"]],
          ["Have you ever ___ sushi? (eat)", "eaten", ["ate", "eat"]],
          ["We have known each other ___ ten years.", "for", ["since", "from"]],
          ["He has worked here ___ January.", "since", ["for", "from"]]
        ] },
      { t: "Present perfect vs past simple",
        tip: "Past simple = a finished time (yesterday, in 2019, last week). Present perfect = no specific time, or still true now.",
        es: "Pasado simple = momento terminado y específico (ayer, en 2019). Present perfect = sin momento específico o que aún importa.",
        items: [
          ["I ___ to Paris in 2019.", "went", ["have been", "have gone"]],
          ["I have ___ that movie three times. (see)", "seen", ["saw", "see"]],
          ["Did you ___ him yesterday?", "see", ["saw", "seen"]],
          ["She ___ her keys. She can't get in.", "has lost", ["lost", "loses"]],
          ["We ___ dinner an hour ago.", "had", ["have had", "has"]]
        ] },
      { t: "Conditionals (zero and first)",
        tip: "Zero: If + present, present (facts): “If you heat ice, it melts.” First: If + present, will + verb (real future): “If it rains, I will stay home.” NEVER “if it will rain”.",
        es: "If + presente, will + verbo. NUNCA “if it will rain”.",
        items: [
          ["If it rains tomorrow, we ___ stay home.", "will", ["would", "are"]],
          ["If you ___ hard, you will pass the exam.", "study", ["will study", "studied"]],
          ["If she ___ late, call me.", "is", ["will be", "would be"]],
          ["I'll call you if I ___ time.", "have", ["will have", "had"]],
          ["If you heat ice, it ___.", "melts", ["melt", "melting"]]
        ] },
      { t: "Modals: should, must, might",
        tip: "should = advice. must = strong obligation. might = possibility (maybe). have to = rule from outside. After a modal use the base verb: no -s, no “to”.",
        es: "should = consejo. must = obligación fuerte. might = quizás. Después de un modal: verbo base, sin -s ni “to”.",
        items: [
          ["You look tired. You ___ go to bed early.", "should", ["shouldn't", "mustn't"]],
          ["It ___ rain later. Take an umbrella.", "might", ["is", "does"]],
          ["You ___ drive without a license. It's illegal.", "mustn't|must not|can't", ["don't have to", "should"]],
          ["I ___ work tomorrow. It's a holiday.", "don't have to|do not have to", ["mustn't", "can't"]],
          ["Maybe we ___ go to the beach this weekend.", "might", ["are", "does"]]
        ] },
      { t: "Relative clauses (who, which, that)",
        tip: "who = people. which = things. that = people or things. “The woman who lives next door…” “The phone that I bought…”",
        es: "who = personas. which = cosas. that = ambos.",
        items: [
          ["The woman ___ lives next door is a doctor.", "who|that", ["which", "what"]],
          ["I love the cake ___ you made.", "that|which", ["who", "where"]],
          ["This is the restaurant ___ I told you about.", "that|which", ["who", "what"]],
          ["He's the man ___ stole my bike!", "who|that", ["which", "what"]],
          ["A teacher is a person ___ helps students learn.", "who|that", ["which", "what"]]
        ] },
      { t: "Verb + -ing or to + verb",
        tip: "enjoy, finish, avoid + -ing: “I enjoy reading.” want, need, decide, hope + to + verb: “I want to learn.” After a preposition use -ing: “Thanks for helping.”",
        es: "enjoy / finish / avoid + -ing. want / need / decide + to + verbo. Después de preposición: -ing.",
        items: [
          ["I enjoy ___ to music. (listen)", "listening", ["to listen", "listen"]],
          ["She wants ___ a new car. (buy)", "to buy", ["buying", "buy"]],
          ["We decided ___ the trip. (cancel)", "to cancel", ["canceling", "cancel"]],
          ["Thank you for ___ me. (help)", "helping", ["to help", "help"]],
          ["They finished ___ at 9 p.m. (work)", "working", ["to work", "work"]]
        ] }
    ]
  };

  /* ---------- READING: title, text, glossary (tap-to-translate), questions [q, correct, [wrong, wrong]] ---------- */
  const R = {
    1: [
      { title: "My Day",
        text: "My name is Ana. I live in Guadalajara with my family. Every morning I wake up at 6:30. I eat breakfast with my mom and my brother. Then I take the bus to work. I work in a small store. I finish work at 5:00. In the evening I cook dinner and watch TV. I go to bed at 10:00.",
        gloss: { "wake up": "despertarse", "breakfast": "desayuno", "take the bus": "tomar el camión", "store": "tienda", "finish": "terminar", "evening": "tarde-noche", "go to bed": "acostarse" },
        qs: [["What time does Ana wake up?", "At 6:30", ["At 6:00", "At 7:30"]],
             ["How does Ana go to work?", "By bus", ["By car", "On foot"]],
             ["What does Ana do in the evening?", "She cooks dinner and watches TV", ["She works in a store", "She goes to school"]]] },
      { title: "At the Market",
        text: "Every Saturday, Carlos goes to the market with his grandmother. The market is big and busy. There are many colorful fruits and vegetables. Carlos likes mangoes, but his grandmother likes tomatoes. They buy two kilos of tomatoes, one kilo of mangoes, and some bread. The mangoes are cheap today. Carlos pays and his grandmother carries the bags.",
        gloss: { "busy": "lleno de gente", "colorful": "colorido", "cheap": "barato", "pays": "paga", "carries": "carga", "bags": "bolsas" },
        qs: [["When do they go to the market?", "On Saturdays", ["On Sundays", "Every day"]],
             ["Who likes mangoes?", "Carlos", ["His grandmother", "The seller"]],
             ["How are the mangoes today?", "Cheap", ["Expensive", "Bad"]]] },
      { title: "My Family",
        text: "I have a small family. My father is a taxi driver and my mother is a nurse. I have one sister. Her name is Sofia. She is fifteen years old and she is in high school. We have a dog, too. His name is Max. He is very big and very funny. On Sundays, we eat lunch together at my grandmother's house.",
        gloss: { "taxi driver": "taxista", "nurse": "enfermera", "high school": "preparatoria", "funny": "chistoso", "together": "juntos", "grandmother's": "de la abuela" },
        qs: [["What is the father's job?", "He is a taxi driver", ["He is a nurse", "He is a teacher"]],
             ["How old is Sofia?", "Fifteen", ["Five", "Fifty"]],
             ["Where does the family eat on Sundays?", "At the grandmother's house", ["At a restaurant", "At school"]]] },
      { title: "A Rainy Day",
        text: "Today it is raining. It is cold and grey. Luis does not go to the park. He stays at home. He makes hot chocolate and reads a book. His cat, Luna, sleeps next to him. Later, his friend Pablo calls. They talk about the weekend. They want to see a movie on Saturday. Luis is happy. Rainy days are not so bad!",
        gloss: { "grey": "gris", "stays": "se queda", "hot chocolate": "chocolate caliente", "calls": "llama por teléfono", "weekend": "fin de semana", "movie": "película" },
        qs: [["What is the weather like?", "Rainy and cold", ["Sunny and hot", "Windy and warm"]],
             ["What does Luis drink?", "Hot chocolate", ["Coffee", "Water"]],
             ["What do Luis and Pablo want to do on Saturday?", "See a movie", ["Go to the park", "Read a book"]]] }
    ],
    2: [
      { title: "Lost Luggage",
        text: "Marta arrived at the airport in Chicago at eight in the evening. She was tired after a long flight. She waited at the baggage claim for forty minutes, but her suitcase never came. She went to the information desk and told the employee, “My suitcase is missing.” The employee asked for her ticket and a description of the bag. It was a big blue suitcase with a yellow ribbon. The employee promised to deliver it to her hotel the next day. Marta was worried, but she was also relieved because the airline was helpful.",
        gloss: { "flight": "vuelo", "baggage claim": "recoger equipaje", "suitcase": "maleta", "missing": "perdida", "ribbon": "listón", "deliver": "entregar", "relieved": "aliviada", "helpful": "servicial" },
        qs: [["How long did Marta wait?", "Forty minutes", ["Four hours", "Fourteen minutes"]],
             ["What did the suitcase look like?", "It was big and blue", ["It was small and red", "It was big and green"]],
             ["What will the airline do?", "Deliver the suitcase to her hotel", ["Give her money", "Send her home"]]] },
      { title: "A Bad Day",
        text: "Yesterday was a terrible day for Daniel. He woke up late because his alarm didn't ring. He missed the bus, so he took a taxi. It was expensive! At work, he spilled coffee on his shirt before an important meeting. During lunch, he lost his wallet. Finally, in the evening, his sister called and invited him to dinner. She cooked his favorite meal. Daniel smiled. “Maybe the day wasn't so terrible after all,” he thought.",
        gloss: { "alarm": "despertador", "ring": "sonar", "missed": "perdió (el transporte)", "spilled": "derramó", "wallet": "cartera", "invited": "invitó", "favorite meal": "comida favorita" },
        qs: [["Why did Daniel wake up late?", "His alarm didn't ring", ["He was sick", "He slept on the bus"]],
             ["What happened at work?", "He spilled coffee on his shirt", ["He lost his job", "He missed the meeting"]],
             ["How did the day end?", "Well — his sister cooked dinner for him", ["Badly — he stayed home alone", "He went to the doctor"]]] },
      { title: "Weekend Plans",
        text: "This weekend, Elena is going to visit her aunt in Puebla. She is going to take the bus on Saturday morning. The trip takes about two hours. Her aunt is going to cook mole, Elena's favorite dish. After lunch, they are going to walk around the city center and visit the cathedral. On Sunday, Elena will help her aunt in the garden. She isn't going to stay late because she has to work on Monday.",
        gloss: { "aunt": "tía", "trip": "viaje", "dish": "platillo", "city center": "centro de la ciudad", "cathedral": "catedral", "garden": "jardín", "stay late": "quedarse hasta tarde" },
        qs: [["How is Elena going to travel?", "By bus", ["By plane", "By car"]],
             ["What is her aunt going to cook?", "Mole", ["Tacos", "Soup"]],
             ["Why won't Elena stay late on Sunday?", "She has to work on Monday", ["She doesn't like her aunt", "The bus is expensive"]]] },
      { title: "The New Job",
        text: "Last month, Pedro started a new job at a software company. At first, he was nervous because everything was new: the people, the computers, and the language. His coworkers speak English all day, so he has to practice a lot. On his first day, he didn't understand much. Now, after four weeks, he understands more and he isn't afraid to ask questions. His boss says that his English is getting better every week. Pedro is proud of himself.",
        gloss: { "coworkers": "compañeros de trabajo", "nervous": "nervioso", "afraid": "con miedo", "getting better": "mejorando", "proud": "orgulloso", "software company": "empresa de software" },
        qs: [["Why was Pedro nervous at first?", "Everything was new", ["He didn't like computers", "His boss was angry"]],
             ["What language do his coworkers speak?", "English", ["Spanish", "French"]],
             ["How does Pedro feel now?", "Proud", ["Bored", "Embarrassed"]]] }
    ],
    3: [
      { title: "Working from Home",
        text: "Since the pandemic, millions of people have started working from home. Many say it saves them time because they don't have to commute. They can also spend more time with their families. However, remote work has disadvantages. Some people feel lonely, and others find it difficult to separate work from personal life. Experts suggest creating a daily routine and having a dedicated workspace. They also recommend taking short breaks. If you work from home, you should still talk to colleagues regularly, even if it's only by video call.",
        gloss: { "commute": "trasladarse al trabajo", "remote work": "trabajo remoto", "disadvantages": "desventajas", "lonely": "solo / aislado", "separate": "separar", "experts": "expertos", "dedicated": "exclusivo", "breaks": "descansos", "colleagues": "colegas" },
        qs: [["What is one advantage of working from home?", "You save commuting time", ["You earn more money", "You never have meetings"]],
             ["What problem do some people have?", "They feel lonely", ["They have no internet", "They work too few hours"]],
             ["What do experts recommend?", "A routine and a dedicated workspace", ["Working at night", "Avoiding colleagues"]]] },
      { title: "Learning a Language",
        text: "Many adults believe that learning a language is impossible after a certain age. Research shows this is not true. Adults may not sound like native speakers, but they often learn grammar faster than children because they can use logic. The key is consistency. Studying twenty minutes every day is more effective than studying for three hours once a week. Our brains need repetition and sleep to turn new information into long-term memory. That is why reviewing old material is just as important as learning new things. And do not be afraid of mistakes: they are proof that you are trying.",
        gloss: { "research": "investigación", "native speakers": "hablantes nativos", "logic": "lógica", "consistency": "constancia", "repetition": "repetición", "long-term memory": "memoria a largo plazo", "mistakes": "errores", "proof": "prueba", "brains": "cerebros" },
        qs: [["What does research say about adults?", "They can learn languages successfully", ["They can't learn after a certain age", "They are always faster than children"]],
             ["What is more effective?", "Studying a little every day", ["Studying three hours once a week", "Studying only before exams"]],
             ["Why is reviewing important?", "It helps move information into long-term memory", ["It is easier than new material", "It replaces sleep"]]] },
      { title: "A Difficult Decision",
        text: "Sofia had been working at the same company for eight years when she received a job offer from another city. The salary was higher, and the position was more interesting, but she would have to leave her friends and family. For weeks she couldn't sleep well. She made a list of pros and cons, talked to her parents, and even asked her best friend for advice. In the end, she decided to accept the offer. “If I don't try, I will always wonder what could have happened,” she said. She moves next month, and although she is a little scared, she is also very excited.",
        gloss: { "job offer": "oferta de trabajo", "salary": "sueldo", "position": "puesto", "pros and cons": "pros y contras", "advice": "consejo", "wonder": "preguntarse", "scared": "asustada", "had been working": "llevaba trabajando" },
        qs: [["Why was the decision difficult?", "She would have to leave her loved ones", ["The salary was lower", "The position was boring"]],
             ["What did Sofia do to decide?", "She made a list and asked for advice", ["She flipped a coin", "She asked her boss"]],
             ["How does she feel now?", "Scared but excited", ["Angry", "Completely calm"]]] },
      { title: "Plastic and the Ocean",
        text: "Every year, around eight million tons of plastic end up in the ocean. Animals often mistake plastic bags for food, which can make them sick or even kill them. Scientists have also found tiny pieces of plastic, called microplastics, in fish, salt, and even drinking water. Although governments are creating new laws, individuals can help too. You can bring your own bag to the supermarket, avoid single-use bottles, and recycle whenever possible. Small changes may seem unimportant, but millions of people making them together can make a real difference.",
        gloss: { "tons": "toneladas", "mistake": "confundir", "tiny": "diminutos", "governments": "gobiernos", "laws": "leyes", "single-use": "de un solo uso", "recycle": "reciclar", "make a real difference": "marcar una verdadera diferencia" },
        qs: [["What do animals sometimes think plastic bags are?", "Food", ["Toys", "Homes"]],
             ["What are microplastics?", "Tiny pieces of plastic", ["A type of fish", "A kind of salt"]],
             ["What does the writer suggest?", "Small changes by many people matter", ["Only governments can help", "Plastic is not a problem"]]] }
    ]
  };

  /* ---------- SPEAKING: say = [sentence, pronunciation tip in Spanish]; talk = [prompt, min words, hint in Spanish] ---------- */
  const SP = {
    1: {
      say: [
        ["Hello, my name is Ana."],
        ["Nice to meet you."],
        ["I am from Mexico."],
        ["I live with my family."],
        ["I like to study English.", "No pongas una “e” antes de la s: study, school, Spanish (no “estudy”)."],
        ["She goes to school every day.", "school = sku-l, sin “e” al inicio."],
        ["Where is the bathroom?"],
        ["I would like a glass of water, please."],
        ["What time is it?"],
        ["This is my brother. His name is Luis."],
        ["Can you speak slowly, please?"],
        ["I have two cats and one dog."],
        ["Thank you very much.", "very: la V es con los dientes sobre el labio, no como B."],
        ["I think this chicken is delicious.", "th: saca la lengua entre los dientes (think, this)."],
        ["The weather is very nice today."],
        ["Please sit down and have some coffee."]
      ],
      talk: [
        ["Say three sentences about your family.", 8, "Ej: I have a small family. My mother is... My brother is..."],
        ["Tell me what you eat for breakfast.", 8, "Ej: I usually eat... I drink..."]
      ]
    },
    2: {
      say: [
        ["Yesterday I walked to the market and bought some fruit.", "walked = /wokt/, la -ed suena como T."],
        ["We are going to travel to Canada next summer."],
        ["Excuse me, how much does this shirt cost?"],
        ["I was waiting at the station when the train arrived."],
        ["Could you help me find my luggage, please?"],
        ["She usually wakes up early, but today she slept until ten."],
        ["I think the red one is cheaper than the blue one."],
        ["Do you want to watch a movie or go for a walk?"],
        ["He said he was sorry, but I was still angry."],
        ["The ship is leaving, but the sheep are sleeping.", "ship = i corta, sheep = i larga (iiii)."],
        ["I asked my neighbor to lend me a ladder."],
        ["What did you do last weekend?"],
        ["I'm not very good at cooking, but I'm learning."],
        ["Please call me if you need anything."],
        ["They walked, talked, and laughed all night.", "Las -ed suenan como T: walkt, talkt, laught."],
        ["Could I have the receipt, please?", "receipt = ri-SIT: la “p” es muda."]
      ],
      talk: [
        ["Describe what you did last weekend.", 15, "Usa pasado: I went..., I ate..., I watched..."],
        ["What are you going to do tomorrow?", 12, "Usa going to: I'm going to..."]
      ]
    },
    3: {
      say: [
        ["I've been learning English for about six months, and I can already see the progress."],
        ["If the weather is good, we will have lunch outside."],
        ["Although it was expensive, I decided to buy it.", "although = ol-DHOU, con th suave."],
        ["My boss suggested that I take a few days off."],
        ["I'm looking forward to meeting your family."],
        ["She has lived in three different countries."],
        ["Would you mind opening the window? It's a bit warm in here."],
        ["I wish I had more time to practice speaking."],
        ["The person who called me yesterday left a message."],
        ["Learning a language takes patience, practice, and a lot of mistakes."],
        ["You should try to speak English a little every day."],
        ["I couldn't figure out how to fix the problem."],
        ["Honestly, I think we're making great progress.", "honestly: la “h” es muda → ON-est-li."],
        ["I thought about it all through Thursday.", "th: lengua entre los dientes. ¡Es un reto!"]
      ],
      talk: [
        ["Talk for about 30 seconds: why are you learning English?", 30, "Ej: I'm learning English because... In the future I want to..."],
        ["Give advice to a friend who is always tired.", 20, "Usa should: You should... Maybe you could..."]
      ]
    }
  };

  /* ---------- Build flat, ordered lists with stable ids ---------- */
  const out = { levels: LEVELS, vocab: [], grammar: [], reading: [], speaking: [] };

  // Extra words (words.js) are appended per level; duplicates by English word are dropped.
  const seenEn = new Set();
  [1, 2, 3].forEach((l) => { V[l] = V[l].concat((window.MORE_VOCAB || {})[l] || []).filter((v) => { const k = v[0].toLowerCase(); if (seenEn.has(k)) return false; seenEn.add(k); return true; }); });

  [1, 2, 3].forEach((lvl) => {
    V[lvl].forEach((v, i) => out.vocab.push({ id: `v${lvl}-${i}`, lvl, en: v[0], es: v[1], ex: v[2] }));

    G[lvl].forEach((topic, ti) =>
      topic.items.forEach((it, i) =>
        out.grammar.push({
          id: `g${lvl}-${ti}-${i}`, lvl, topic: topic.t, tip: topic.tip, tipEs: topic.es,
          s: it[0], a: it[1].split("|"), d: it[2], full: it[0].replace("___", it[1].split("|")[0])
        })
      )
    );

    R[lvl].forEach((r, i) => out.reading.push({ id: `r${lvl}-${i}`, lvl, title: r.title, text: r.text, gloss: r.gloss, qs: r.qs }));

    const say = SP[lvl].say.slice(), talk = SP[lvl].talk.slice();
    let n = 0, ti = 0, si = 0;
    while (say.length) {
      const s = say.shift();
      out.speaking.push({ id: `s${lvl}-${si++}`, lvl, kind: "say", text: s[0], tip: s[1] || "" });
      n++;
      if (n % 6 === 0 && talk.length) {
        const t = talk.shift();
        out.speaking.push({ id: `t${lvl}-${ti++}`, lvl, kind: "talk", text: t[0], min: t[1], tip: t[2] || "" });
      }
    }
    talk.forEach((t) => out.speaking.push({ id: `t${lvl}-${ti++}`, lvl, kind: "talk", text: t[0], min: t[1], tip: t[2] || "" }));
  });

  // B2 words (words2.js) come last, so they start on their own once A1-B1 are used up.
  (window.B2_VOCAB || []).filter((v) => { const k = v[0].toLowerCase(); if (seenEn.has(k)) return false; seenEn.add(k); return true; })
    .forEach((v, i) => out.vocab.push({ id: `v4-${i}`, lvl: 4, en: v[0], es: v[1], ex: v[2] }));

  window.CONTENT = out;
})();
