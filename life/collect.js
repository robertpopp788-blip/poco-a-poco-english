/* Poco a Poco, life swarm: COLLECTIONS and the MUSEUM (logic only; the 3D net, beachcombing, digging and museum
   building come from world/src/life on the island side, and the 2D pages from their own owner).

   window.POCO_LIFE_COLLECT
     Catalogs:  bugs (30), beach finds (20), fossils (15, dug up in pieces), plus the existing pier fish (POCO_SHOP.fish)
                and deep-sea catches (ISLAND_CATALOG.offshore), which keep living in S.eco.fish.
     Kinds:     "bug", "beach", "fossil", "fish", "deep".
     Finding:   spawnTable(island, time, {season, date}) -> what can show up now; roll(kind, island, time) picks one.
                catch(kind, id) puts it in the collection bag (fossils: one piece at a time; a full set becomes the fossil).
     Museum:    donate(kind, id) gives ONE of each to the museum. The curator, Alba (an original barn owl with round reading
                glasses), answers every donation with a real fun fact. Fish and deep-sea catches are donated
                from what you have caught (the fish album keeps its counts).
     Rewards:   decorations, titles and trophies for milestones and finished collections. No carrots: carrots only come
                from learning (world/src/LIFE_SPEC.md, rule 6). Nothing here is ever sold.
     State:     S.life.collect, created lazily (old saves load as they are):
                { bag: {"bug:monarch": 2}, found: {"bug:monarch": "2026-12-19"}, donated: {"fossil:trex": "2026-12-19"},
                  pieces: {trex: ["skull", "tail"]}, rewards: {"t:first": "2026-12-19"}, title: "junior" }
     Events:    window "poco:life-collect" with detail { type: "catch" | "donate" | "reward", kind, id, ... }.
   Text is bilingual (English · Spanish) on the English side and English only on the Geography and Spanish sides. */
(function () {
  "use strict";
  const KINDS = ["bug", "beach", "fossil", "fish", "deep"];
  const ISLANDS = ["en", "es", "geo", "home"]; // outdoor islands with bugs, beaches and dig spots
  const PHASES = ["dawn", "day", "golden", "dusk", "night"];
  const SEASONS = ["spring", "summer", "autumn", "winter"];
  const RARITY = { common: 12, uncommon: 6, rare: 3, legendary: 1 }; // same odds as the fish shop
  const RARITY_NAME = { common: ["Common", "Común"], uncommon: ["Uncommon", "Poco común"], rare: ["Rare", "Raro"], legendary: ["Legendary", "Legendario"] };

  // Times: D = daylight, N = dusk and night, A = any time, T = the soft light at both ends of the day.
  const TIMES = { D: ["dawn", "day", "golden"], N: ["dusk", "night"], A: PHASES, T: ["dawn", "golden", "dusk"] };
  // Seasons: "all" or any of sp su au wi.
  const SEA = { sp: "spring", su: "summer", au: "autumn", wi: "winter" };
  const seasons = (s) => (s === "all" ? SEASONS.slice() : s.split(" ").map((k) => SEA[k]));
  const where = (o) => Object.fromEntries(Object.entries(o).map(([isl, s]) => [isl, seasons(s)]));

  /* ---------- bugs: [id, en, es, rarity, times, {island: seasons}, factEn, factEs] ---------- */
  const BUGS = [
    ["ladybug", "Ladybug", "Catarina", "common", "D", { en: "sp su au", home: "sp su au", es: "all" },
      "A ladybug can eat about fifty aphids a day, so gardeners are always happy to see one.",
      "Una catarina puede comer unos cincuenta pulgones al día; por eso a los jardineros les encanta verla."],
    ["monarch", "Monarch butterfly", "Mariposa monarca", "rare", "D", { es: "au wi", home: "su au", en: "su" },
      "Every autumn, millions of monarchs fly up to four thousand kilometers to spend the winter in the forests of Michoacán, Mexico.",
      "Cada otoño, millones de monarcas vuelan hasta cuatro mil kilómetros para pasar el invierno en los bosques de Michoacán."],
    ["firefly", "Firefly", "Luciérnaga", "uncommon", "N", { en: "su", home: "su", es: "sp su" },
      "Fireflies make cold light: almost all of their energy becomes light, and hardly any becomes heat.",
      "Las luciérnagas hacen luz fría: casi toda su energía se vuelve luz y casi nada se vuelve calor."],
    ["honeybee", "Honeybee", "Abeja", "common", "D", { en: "sp su au", home: "sp su au", es: "all", geo: "all" },
      "A honeybee makes only about a twelfth of a teaspoon of honey in its whole life.",
      "Una abeja hace apenas una doceava parte de una cucharadita de miel en toda su vida."],
    ["bumblebee", "Bumblebee", "Abejorro", "common", "D", { en: "sp su", home: "sp su" },
      "Bumblebees shiver their flight muscles to warm up, so they can fly on chilly mornings.",
      "Los abejorros hacen temblar sus músculos de vuelo para calentarse y así volar en mañanas frías."],
    ["grasshopper", "Grasshopper", "Chapulín", "common", "D", { es: "su au", home: "su au", geo: "su au", en: "su" },
      "In Oaxaca, people have eaten toasted chapulines with lime and chile for thousands of years.",
      "En Oaxaca se comen chapulines tostados con limón y chile desde hace miles de años."],
    ["cricket", "Cricket", "Grillo", "common", "N", { en: "su au", es: "sp su au", home: "su au", geo: "all" },
      "You can guess the temperature by counting a cricket's chirps: the warmer the night, the faster it sings.",
      "Puedes adivinar la temperatura contando los cantos de un grillo: entre más calor, más rápido canta."],
    ["cicada", "Cicada", "Chicharra", "uncommon", "D", { es: "su", geo: "su", home: "su" },
      "Some cicadas live underground for seventeen years before they come out to sing.",
      "Algunas chicharras viven bajo tierra diecisiete años antes de salir a cantar."],
    ["dragonfly", "Dragonfly", "Libélula", "uncommon", "D", { en: "sp su au", es: "all", home: "sp su au", geo: "sp su au" },
      "Dragonflies catch more than nine out of ten insects they chase, which makes them some of the best hunters on Earth.",
      "Las libélulas atrapan más de nueve de cada diez insectos que persiguen; son de los mejores cazadores del planeta."],
    ["mantis", "Praying mantis", "Campamocha", "uncommon", "D", { es: "su au", home: "su au", geo: "su au" },
      "A praying mantis can turn its head almost all the way around to look over its shoulder.",
      "Una campamocha puede girar la cabeza casi por completo para mirar por encima del hombro."],
    ["june_beetle", "June beetle", "Mayate", "common", "N", { es: "sp su", en: "sp su", home: "sp su" },
      "June beetles fly toward lights at night and often bump into windows with a loud thud.",
      "Los mayates vuelan hacia las luces en la noche y muchas veces chocan con las ventanas."],
    ["dung_beetle", "Dung beetle", "Escarabajo pelotero", "uncommon", "A", { geo: "sp su au", es: "su au" },
      "Some dung beetles use the Milky Way to roll their balls in a straight line at night.",
      "Algunos escarabajos peloteros usan la Vía Láctea para rodar sus bolitas en línea recta de noche."],
    ["hercules_beetle", "Hercules beetle", "Escarabajo hércules", "legendary", "N", { es: "su", geo: "su au" },
      "A Hercules beetle can grow up to seventeen centimeters long, longer than your hand.",
      "Un escarabajo hércules puede medir hasta diecisiete centímetros, más que tu mano."],
    ["stag_beetle", "Stag beetle", "Ciervo volante", "rare", "T", { en: "su", home: "su" },
      "Stag beetle larvae can live inside old, rotting wood for up to seven years.",
      "Las larvas del ciervo volante pueden vivir dentro de madera vieja hasta siete años."],
    ["luna_moth", "Luna moth", "Polilla luna", "rare", "N", { en: "sp su", home: "sp su" },
      "Adult luna moths have no mouth: they live for about a week and never eat at all.",
      "La polilla luna adulta no tiene boca: vive más o menos una semana y nunca come."],
    ["atlas_moth", "Atlas moth", "Polilla atlas", "legendary", "N", { geo: "all" },
      "The tips of an atlas moth's wings look like snake heads, which scares hungry birds away.",
      "Las puntas de las alas de la polilla atlas parecen cabezas de serpiente y asustan a los pájaros."],
    ["swallowtail", "Swallowtail butterfly", "Mariposa cola de golondrina", "uncommon", "D", { en: "sp su", es: "sp su au", home: "sp su" },
      "Young swallowtail caterpillars look like bird droppings, so nobody wants to eat them.",
      "De chiquitas, las orugas de esta mariposa parecen popó de pájaro, así que nadie se las quiere comer."],
    ["blue_morpho", "Blue morpho", "Morfo azul", "rare", "D", { geo: "all", es: "all" },
      "A blue morpho's wings have no blue color in them: tiny scales bend the light, so we see bright blue.",
      "Las alas del morfo azul no tienen pigmento azul: unas escamitas doblan la luz y por eso las vemos azules."],
    ["leafcutter_ant", "Leafcutter ant", "Hormiga arriera", "common", "A", { es: "all", geo: "all" },
      "Leafcutter ants don't eat the leaves they carry: they use them to grow a fungus garden, and they eat the fungus.",
      "Las hormigas arrieras no se comen las hojas: con ellas cultivan un hongo, y se comen el hongo."],
    ["pill_bug", "Pill bug", "Cochinilla", "common", "A", { en: "all", home: "all", es: "all" },
      "Pill bugs aren't insects at all: they are related to crabs and shrimp.",
      "Las cochinillas no son insectos: son parientes de los cangrejos y los camarones."],
    ["walking_stick", "Walking stick", "Insecto palo", "rare", "A", { geo: "su au", es: "su au", home: "su" },
      "A walking stick sways gently like a twig in the wind, so predators don't notice it.",
      "El insecto palo se mece como una ramita con el viento para que nadie lo note."],
    ["water_strider", "Water strider", "Zapatero", "common", "D", { en: "sp su au", es: "sp su au", home: "sp su au", geo: "su" },
      "Water striders walk on water thanks to tiny water-repelling hairs on their legs.",
      "Los zapateros caminan sobre el agua gracias a unos pelitos en las patas que repelen el agua."],
    ["paper_wasp", "Paper wasp", "Avispa papelera", "uncommon", "D", { en: "sp su", es: "sp su au", home: "sp su", geo: "sp su" },
      "Paper wasps chew wood into a paste and use it to build their paper nests.",
      "Las avispas papeleras mastican madera, hacen una pasta y con ella construyen sus nidos de papel."],
    ["centipede", "Centipede", "Ciempiés", "uncommon", "N", { es: "all", geo: "all", home: "all", en: "sp su au" },
      "No centipede has exactly one hundred legs: they always have an odd number of pairs.",
      "Ningún ciempiés tiene exactamente cien patas: siempre tiene un número impar de pares."],
    ["scorpion", "Scorpion", "Alacrán", "rare", "N", { es: "sp su au", geo: "all" },
      "Scorpions glow blue-green under ultraviolet light, and scientists still aren't sure why.",
      "Los alacranes brillan de color verde azulado con luz ultravioleta, y los científicos todavía no saben bien por qué."],
    ["tarantula", "Tarantula", "Tarántula", "rare", "N", { es: "su au", geo: "su au" },
      "A tarantula can flick tiny itchy hairs off its belly to keep enemies away.",
      "Una tarántula puede lanzar pelitos que dan comezón para alejar a sus enemigos."],
    ["orb_weaver", "Orb weaver spider", "Araña tejedora", "common", "A", { en: "su au", home: "sp su au", es: "all", geo: "all" },
      "Many orb weavers eat their old web every night and spin a brand-new one.",
      "Muchas arañas tejedoras se comen su telaraña vieja cada noche y tejen una nueva."],
    ["snow_flea", "Snow flea", "Pulga de nieve", "uncommon", "D", { en: "wi", home: "wi" },
      "Snow fleas are tiny springtails that make their own antifreeze, so they can hop around on snow.",
      "Las pulgas de nieve son colémbolos diminutos que fabrican su propio anticongelante para brincar sobre la nieve."],
    ["winter_moth", "Winter moth", "Polilla de invierno", "uncommon", "N", { en: "au wi", home: "au wi" },
      "Female winter moths have no wings: they climb up tree trunks in the coldest weeks of the year.",
      "Las hembras de la polilla de invierno no tienen alas: suben por los troncos en las semanas más frías del año."],
    ["hissing_cockroach", "Hissing cockroach", "Cucaracha silbadora", "uncommon", "N", { geo: "all" },
      "Madagascar hissing cockroaches hiss by pushing air out of the little holes they breathe through.",
      "Las cucarachas silbadoras de Madagascar silban sacando aire por los agujeritos con los que respiran."]
  ].map(([id, en, es, rarity, t, at, fen, fes]) => ({ kind: "bug", id, en, es, rarity, times: TIMES[t], at: where(at), fact: { en: fen, es: fes } }));

  /* ---------- beach finds: [id, en, es, rarity, times, {island: seasons}, factEn, factEs] ---------- */
  const BEACH = [
    ["scallop", "Scallop shell", "Concha de vieira", "common", "A", { en: "all", home: "all", es: "all" },
      "A scallop has up to two hundred tiny blue eyes along the edge of its shell.",
      "Una vieira tiene hasta doscientos ojitos azules en el borde de la concha."],
    ["sand_dollar", "Sand dollar", "Galleta de mar", "uncommon", "A", { en: "all", es: "all", home: "all" },
      "A living sand dollar is covered in purple fuzz; the white ones on the beach are skeletons.",
      "Una galleta de mar viva está cubierta de pelitos morados; las blancas de la playa son esqueletos."],
    ["conch", "Queen conch", "Caracol rosado", "rare", "A", { geo: "all", home: "all", es: "all" },
      "The ocean you hear in a conch is really the air around you echoing inside the shell.",
      "El mar que oyes en un caracol es en realidad el eco del aire a tu alrededor dentro de la concha."],
    ["cowrie", "Cowrie shell", "Cauri", "uncommon", "A", { geo: "all", home: "all" },
      "For hundreds of years, cowrie shells were used as money in parts of Africa and Asia.",
      "Durante cientos de años, los cauris se usaron como dinero en partes de África y Asia."],
    ["sea_glass", "Sea glass", "Vidrio de mar", "common", "D", { en: "all", home: "all", es: "all", geo: "all" },
      "Waves and sand need twenty to fifty years to turn a broken bottle into smooth sea glass.",
      "Las olas y la arena tardan de veinte a cincuenta años en convertir una botella rota en vidrio de mar."],
    ["driftwood", "Driftwood", "Tronco de playa", "common", "A", { en: "all", home: "all", geo: "all" },
      "Driftwood can float across whole oceans and carry tiny animals to new islands.",
      "Un tronco puede flotar por océanos enteros y llevar animalitos a islas nuevas."],
    ["sea_star", "Sea star", "Estrella de mar", "uncommon", "T", { en: "all", es: "all", home: "all", geo: "all" },
      "A sea star can grow back a lost arm, and it has a simple eye at the tip of each arm.",
      "Una estrella de mar puede regenerar un brazo perdido y tiene un ojo sencillo en la punta de cada brazo."],
    ["moon_snail", "Moon snail shell", "Caracol luna", "common", "A", { en: "all", home: "all" },
      "Moon snails hunt clams by drilling a perfect little hole in their shells.",
      "El caracol luna caza almejas haciéndoles un agujerito perfecto en la concha."],
    ["olive", "Olive shell", "Concha oliva", "common", "A", { es: "all", geo: "all", home: "all" },
      "Olive shells stay so shiny because the snail's soft body covers the shell and polishes it.",
      "Las conchas oliva brillan tanto porque el cuerpo del caracol las cubre y las pule."],
    ["cockle", "Cockle", "Berberecho", "common", "A", { en: "all", home: "all", es: "all" },
      "Cockles can jump by pushing off the sand with their strong foot.",
      "Los berberechos pueden saltar empujando la arena con su pie fuerte."],
    ["clam", "Clam shell", "Concha de almeja", "common", "A", { en: "all", es: "all", geo: "all", home: "all" },
      "Some clams can live for more than five hundred years.",
      "Algunas almejas pueden vivir más de quinientos años."],
    ["abalone", "Abalone shell", "Abulón", "rare", "A", { es: "all", geo: "all" },
      "The rainbow inside an abalone shell is mother-of-pearl, and it is tougher than many ceramics people make.",
      "El arcoíris dentro del abulón es nácar, y es más resistente que muchas cerámicas hechas por personas."],
    ["urchin", "Sea urchin shell", "Caparazón de erizo", "uncommon", "A", { es: "all", geo: "all", home: "all" },
      "Sea urchins walk on hundreds of tiny tube feet that work like suction cups.",
      "Los erizos de mar caminan con cientos de piecitos que funcionan como ventosas."],
    ["crab_molt", "Crab molt", "Muda de cangrejo", "common", "A", { en: "all", es: "all", geo: "all", home: "all" },
      "Crabs grow by climbing out of their old shell, so an empty one may be a crab's outgrown coat.",
      "Los cangrejos crecen saliéndose de su caparazón viejo, así que uno vacío puede ser su abrigo de antes."],
    ["sea_bean", "Sea bean", "Ojo de venado", "uncommon", "A", { es: "au wi", geo: "au wi", home: "au wi", en: "wi" },
      "Sea beans are tropical seeds that can float in the ocean for years and wash up thousands of kilometers away.",
      "El ojo de venado es una semilla tropical que puede flotar años en el mar y llegar a playas a miles de kilómetros."],
    ["nautilus", "Nautilus shell", "Concha de nautilo", "legendary", "N", { geo: "all", home: "all" },
      "A nautilus fills the chambers of its shell with gas to float up and down, like a submarine.",
      "El nautilo llena las cámaras de su concha con gas para subir y bajar, como un submarino."],
    ["bottle", "Message in a bottle", "Mensaje en una botella", "rare", "A", { en: "all", es: "all", geo: "all", home: "all" },
      "The oldest message in a bottle ever found spent about one hundred and thirty-two years at sea.",
      "El mensaje en botella más antiguo que se ha encontrado pasó unos ciento treinta y dos años en el mar."],
    ["coral", "Coral piece", "Pedazo de coral", "uncommon", "A", { geo: "all", es: "all", home: "all" },
      "Coral looks like a rock or a plant, but it is built by tiny animals called polyps.",
      "El coral parece piedra o planta, pero lo construyen unos animalitos llamados pólipos."],
    ["pearl", "Pearl", "Perla", "legendary", "A", { es: "all", geo: "all" },
      "An oyster makes a pearl by coating a tiny bit of grit with layer after layer of mother-of-pearl.",
      "Una ostra hace una perla cubriendo un granito con capa tras capa de nácar."],
    ["purple_snail", "Purple snail", "Caracol púrpura", "rare", "T", { es: "all" },
      "On the coast of Oaxaca, dyers gently take purple dye from these snails and put them back on the rocks alive.",
      "En la costa de Oaxaca, los tintoreros sacan con cuidado el tinte de estos caracoles y los regresan vivos a las rocas."]
  ].map(([id, en, es, rarity, t, at, fen, fes]) => ({ kind: "beach", id, en, es, rarity, times: TIMES[t], at: where(at), fact: { en: fen, es: fes } }));

  /* ---------- fossils: [id, en, es, rarity, pieces, islands, factEn, factEs] (dig spots: any time, any season) ---------- */
  const PIECE = { whole: ["Whole fossil", "Fósil completo"], skull: ["Skull", "Cráneo"], ribs: ["Ribs", "Costillas"], tail: ["Tail", "Cola"],
    legs: ["Legs", "Patas"], tusk: ["Tusk", "Colmillo"], wings: ["Wings", "Alas"], shell: ["Shell", "Caparazón"], flippers: ["Flippers", "Aletas"] };
  const FOSSILS = [
    ["ammonite", "Ammonite", "Amonita", "common", "whole", "en es geo home",
      "Ammonites were relatives of octopuses and squids that lived inside coiled shells.",
      "Las amonitas eran parientes de los pulpos y los calamares que vivían dentro de conchas enrolladas."],
    ["trilobite", "Trilobite", "Trilobite", "common", "whole", "en geo home",
      "Trilobites had some of the first complex eyes on Earth, with lenses made of crystal.",
      "Los trilobites tuvieron de los primeros ojos complejos de la Tierra, con lentes de cristal."],
    ["megalodon_tooth", "Megalodon tooth", "Diente de megalodón", "uncommon", "whole", "es geo home",
      "One megalodon tooth can be bigger than your hand, and the shark was about as long as a bus.",
      "Un diente de megalodón puede ser más grande que tu mano, y el tiburón medía más o menos lo que un camión."],
    ["amber", "Amber with an insect", "Ámbar con insecto", "rare", "whole", "es geo",
      "Chiapas, in Mexico, is famous for amber that holds insects trapped more than twenty million years ago.",
      "Chiapas es famoso por su ámbar, que guarda insectos atrapados hace más de veinte millones de años."],
    ["fern", "Fern fossil", "Helecho fósil", "common", "whole", "en geo home",
      "Ferns grew on Earth long before the first dinosaurs, and many still look almost the same today.",
      "Los helechos existían mucho antes de los primeros dinosaurios, y muchos se ven casi igual hoy."],
    ["petrified_wood", "Petrified wood", "Madera petrificada", "common", "whole", "en es geo home",
      "In petrified wood, minerals slowly replaced the wood, so the tree turned to stone but kept its rings.",
      "En la madera petrificada, los minerales reemplazaron poco a poco la madera: el árbol se volvió piedra pero conservó sus anillos."],
    ["coprolite", "Coprolite", "Coprolito", "uncommon", "whole", "en es geo home",
      "A coprolite is fossilized poop, and it tells scientists what ancient animals ate.",
      "Un coprolito es popó fosilizada, y les cuenta a los científicos qué comían los animales antiguos."],
    ["trex", "T. rex", "T. rex", "legendary", "skull ribs tail legs", "en geo",
      "A T. rex tooth could be as long as a banana, and its bite is the strongest of any land animal we know.",
      "Un diente de T. rex podía medir lo que un plátano, y su mordida es la más fuerte de cualquier animal terrestre que conocemos."],
    ["triceratops", "Triceratops", "Triceratops", "rare", "skull ribs tail", "en geo home",
      "A Triceratops skull could be almost as long as a car, one of the biggest heads of any land animal.",
      "El cráneo de un triceratops podía medir casi lo que un carro; fue de las cabezas más grandes de un animal terrestre."],
    ["mammoth", "Mammoth", "Mamut", "rare", "skull tusk ribs", "es en",
      "Since 2019, bones of more than two hundred mammoths have been found at Santa Lucía, near Mexico City.",
      "Desde 2019 se han encontrado huesos de más de doscientos mamuts en Santa Lucía, cerca de la Ciudad de México."],
    ["sabertooth", "Saber-toothed cat", "Tigre dientes de sable", "rare", "skull ribs", "es geo",
      "Despite its name, the saber-toothed cat was not a close relative of tigers.",
      "A pesar de su nombre, el tigre dientes de sable no era pariente cercano de los tigres."],
    ["glyptodon", "Glyptodon", "Gliptodonte", "uncommon", "shell tail", "es geo",
      "Glyptodons were giant armadillo relatives as big as a small car, with a shell made of more than a thousand bony plates.",
      "Los gliptodontes eran parientes gigantes del armadillo, del tamaño de un carro chico, con un caparazón de más de mil placas de hueso."],
    ["pteranodon", "Pteranodon", "Pteranodonte", "rare", "skull wings ribs", "geo home",
      "Pteranodon was a flying reptile, not a dinosaur, and its wings were wider than a car is long.",
      "El pteranodonte era un reptil volador, no un dinosaurio, y sus alas eran más anchas de lo que mide un carro."],
    ["plesiosaur", "Plesiosaur", "Plesiosaurio", "rare", "skull flippers ribs", "geo home es",
      "Plesiosaurs swam with four big flippers, flying through the water the way sea turtles do.",
      "Los plesiosaurios nadaban con cuatro aletas grandes, como si volaran bajo el agua igual que las tortugas marinas."],
    ["archaeopteryx", "Archaeopteryx", "Arqueoptérix", "legendary", "wings ribs", "en geo",
      "Archaeopteryx had feathers like a bird, but also teeth and a long bony tail like a dinosaur.",
      "El arqueoptérix tenía plumas como un ave, pero también dientes y una cola larga de hueso como un dinosaurio."]
  ].map(([id, en, es, rarity, pieces, isl, fen, fes]) => ({ kind: "fossil", id, en, es, rarity, pieces: pieces.split(" "), times: PHASES,
    at: Object.fromEntries(isl.split(" ").map((i) => [i, SEASONS.slice()])), fact: { en: fen, es: fes } }));

  /* ---------- fish and deep-sea catches: the lists live in shop.js and world/catalog.js; the curator's facts live here ---------- */
  const FISH_FACTS = {
    goby: ["Some gobies share a burrow with a shrimp: the shrimp digs, and the goby keeps watch.", "Algunos gobios comparten su casa con un camarón: el camarón cava y el gobio vigila."],
    sardine: ["Sardines swim in huge schools that can stretch for kilometers.", "Las sardinas nadan en cardúmenes enormes que pueden medir kilómetros."],
    minnow: ["In Mexico, little charales from lakes like Pátzcuaro are fried crispy and eaten as a snack.", "En México, los charales de lagos como el de Pátzcuaro se comen fritos y crujientes como botana."],
    clownfish: ["Every clownfish is born male, and the biggest one in a group can become female.", "Todos los peces payaso nacen machos, y el más grande del grupo puede volverse hembra."],
    puffer: ["A pufferfish gulps water until it is round as a ball and very hard to swallow.", "El pez globo traga agua hasta quedar redondo como una pelota y así es muy difícil de tragar."],
    parrotfish: ["Parrotfish crunch coral and turn it into fine white sand; many tropical beaches are partly made this way.", "El pez loro muerde coral y lo vuelve arena blanca; muchas playas tropicales se formaron en parte así."],
    angel: ["Some angelfish swim in pairs that stay together for years.", "Algunos peces ángel nadan en parejas que se quedan juntas por años."],
    tuna: ["Tuna never stop swimming: they keep moving to push water over their gills.", "Los atunes nunca dejan de nadar: se mueven para que el agua pase por sus branquias."],
    koi: ["Koi can live for decades; one famous koi in Japan was said to be more than two hundred years old.", "Las koi pueden vivir décadas; se dice que una koi famosa de Japón vivió más de doscientos años."],
    moonfish: ["The real moonfish, the opah, is the first fish known to keep its whole body warm, like we do.", "El verdadero pez luna, el opah, es el primer pez conocido que mantiene todo su cuerpo caliente, como nosotros."],
    blue_marlin: ["A blue marlin can change color in a flash, lighting up with stripes when it hunts.", "El marlín azul puede cambiar de color en un instante y mostrar rayas brillantes cuando caza."],
    black_marlin: ["The black marlin is one of the fastest fish in the sea.", "El marlín negro es de los peces más rápidos del mar."],
    striped_marlin: ["Striped marlins gather off Baja California to hunt sardines together.", "Los marlines rayados se juntan frente a Baja California para cazar sardinas."],
    sailfish: ["A sailfish raises its huge sail to herd small fish into a tight ball.", "El pez vela levanta su vela gigante para juntar a los peces chiquitos en una bola."],
    swordfish: ["A swordfish warms its eyes and brain with a special organ, so it can see well in cold, deep water.", "El pez espada calienta sus ojos y su cerebro con un órgano especial para ver bien en el agua fría y profunda."],
    bluefin: ["A bluefin tuna can cross the whole Atlantic Ocean in a couple of months.", "Un atún rojo puede cruzar todo el océano Atlántico en un par de meses."],
    yellowfin: ["Yellowfin tuna often swim alongside dolphins.", "El atún aleta amarilla muchas veces nada junto con delfines."],
    wahoo: ["A wahoo can sprint at about eighty kilometers per hour.", "El peto puede nadar a unos ochenta kilómetros por hora."],
    mahi: ["Mahi-mahi and dorado are two names for the same fish, and mahi-mahi means strong-strong in Hawaiian.", "Lampuga, dorado y mahi-mahi son nombres del mismo pez; mahi-mahi quiere decir fuerte-fuerte en hawaiano."],
    dorado: ["Dorado means golden in Spanish, and out of the water its bright colors fade fast.", "Dorado quiere decir de oro, y fuera del agua sus colores brillantes se apagan muy rápido."]
  };
  const FISH_FALLBACK = [["goby", "Pebble goby", "Gobio piedrita", "common"], ["sardine", "Silver sardine", "Sardina plateada", "common"],
    ["minnow", "Mint minnow", "Charal de menta", "common"], ["clownfish", "Clownfish", "Pez payaso", "uncommon"], ["puffer", "Pufferfish", "Pez globo", "uncommon"],
    ["parrotfish", "Parrotfish", "Pez loro", "uncommon"], ["angel", "Sunset angelfish", "Pez ángel del atardecer", "rare"], ["tuna", "Starry tuna", "Atún estrellado", "rare"],
    ["koi", "Cherry koi", "Koi cereza", "rare"], ["moonfish", "Golden moonfish", "Pez luna dorado", "legendary"]].map(([id, en, es, rarity]) => ({ id, en, es, rarity }));
  const fishFact = (id) => { const f = FISH_FACTS[id]; return f ? { en: f[0], es: f[1] } : { en: "Every fish in the sea has its own story.", es: "Cada pez del mar tiene su propia historia." }; };
  function fishList(kind) {
    const src = kind === "fish" ? (window.POCO_SHOP && window.POCO_SHOP.fish && window.POCO_SHOP.fish.length ? window.POCO_SHOP.fish : FISH_FALLBACK)
      : ((window.ISLAND_CATALOG && window.ISLAND_CATALOG.offshore) || []);
    return src.map((f) => ({ kind, id: f.id, en: f.en, es: f.es, rarity: RARITY[f.rarity] ? f.rarity : "common", fact: fishFact(f.id) }));
  }

  const LISTS = { bug: BUGS, beach: BEACH, fossil: FOSSILS };
  const catalog = (kind) => (LISTS[kind] ? LISTS[kind].slice() : kind === "fish" || kind === "deep" ? fishList(kind) : []);
  const info = (kind, id) => catalog(kind).find((x) => x.id === id) || null;
  const key = (kind, id) => kind + ":" + id;

  /* ---------- app glue: language, state, saving ---------- */
  const app = () => window.POCO_APP || null;
  const today = () => { const a = app(); if (a && a.today) return a.today(); const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const bilingual = () => { const a = app(); const s = a && a.side ? a.side() : "en"; return s === "en"; }; // English side shows both languages
  const two = (en, es) => (bilingual() ? `${en} · ${es}` : en);
  const line = (en, es) => ({ en, es, text: two(en, es) });
  function state() {
    const a = app(), S = a && a.S;
    const root = S || (window.__pocoLifeCollectState = window.__pocoLifeCollectState || {}); // without the app (tests), a private object
    const life = (root.life = root.life || {});
    const st = (life.collect = life.collect || {});
    ["bag", "found", "donated", "pieces", "rewards"].forEach((k) => { if (!st[k] || typeof st[k] !== "object") st[k] = {}; });
    return st;
  }
  const save = () => { const a = app(); if (a && a.save) a.save(); };
  const eco = () => { const a = app(); return (a && a.ECO && a.ECO()) || null; };
  const emit = (detail) => { try { window.dispatchEvent(new CustomEvent("poco:life-collect", { detail })); } catch (e) { /* old browsers */ } };

  /* ---------- time and season ---------- */
  function phaseOf(time) {
    if (time && typeof time === "object") return PHASES.includes(time.phase) ? time.phase : time.isNight ? "night" : "day";
    if (PHASES.includes(time)) return time;
    if (typeof time === "number") return time < 5 ? "night" : time < 7 ? "dawn" : time < 17 ? "day" : time < 19 ? "golden" : time < 20 ? "dusk" : "night";
    const now = window.__isl && window.__isl.timeOfDay ? window.__isl.timeOfDay() : null; // the island clock, when it is running
    return now && now.phase ? phaseOf(now) : phaseOf(new Date().getHours());
  }
  function seasonOf(date) { // northern hemisphere, like the island clock (35° N)
    const m = (date instanceof Date ? date : date ? new Date(date) : new Date()).getMonth();
    return m <= 1 || m === 11 ? "winter" : m <= 4 ? "spring" : m <= 7 ? "summer" : "autumn";
  }

  /* ---------- finding things ---------- */
  const SPAWN_KINDS = { bug: BUGS, beach: BEACH, fossil: FOSSILS };
  function spawnTable(island, time, opts) {
    opts = opts || {};
    const phase = phaseOf(time), season = opts.season && SEASONS.includes(opts.season) ? opts.season : seasonOf(opts.date);
    const out = { island, phase, season };
    for (const [kind, list] of Object.entries(SPAWN_KINDS)) {
      out[kind] = list.filter((x) => x.at[island] && x.at[island].includes(season) && x.times.includes(phase))
        .map((x) => ({ kind, id: x.id, en: x.en, es: x.es, rarity: x.rarity, weight: RARITY[x.rarity], isNew: !state().found[key(kind, x.id)] }));
    }
    return out;
  }
  function roll(kind, island, time, opts) {
    const list = (spawnTable(island, time, opts)[kind] || []), rnd = (opts && opts.random) || Math.random;
    if (!list.length) return null;
    let n = rnd() * list.reduce((a, x) => a + x.weight, 0);
    for (const x of list) if ((n -= x.weight) < 0) return x;
    return list[list.length - 1];
  }

  // catch(kind, id): into the collection bag. Fossils come a piece at a time: catch("fossil", "trex") digs up a piece you
  // don't have yet (or catch("fossil", "trex:skull") a given one); the last piece turns the set into the fossil.
  function catchItem(kind, id) {
    if (kind === "fish" || kind === "deep") return { ok: false, reason: "fishing", text: two("Fish come from fishing and the deep-sea trips.", "Los peces se consiguen pescando y en los viajes a alta mar.") };
    const [fid, wantPiece] = String(id).split(":"), it = info(kind, fid);
    if (!it) return { ok: false, reason: "unknown" };
    const st = state(), k = key(kind, fid), isNew = !st.found[k];
    if (kind === "fossil") {
      const have = (st.pieces[fid] = Array.isArray(st.pieces[fid]) ? st.pieces[fid] : []);
      const missing = it.pieces.filter((p) => !have.includes(p));
      const piece = wantPiece && it.pieces.includes(wantPiece) ? wantPiece : missing[Math.floor(Math.random() * missing.length)] || it.pieces[0];
      const dup = have.includes(piece);
      if (!dup) have.push(piece);
      const done = it.pieces.every((p) => have.includes(p));
      if (done) { st.pieces[fid] = []; st.bag[k] = (st.bag[k] || 0) + 1; if (isNew) st.found[k] = today(); }
      save();
      const pn = PIECE[piece];
      const res = { ok: true, kind, id: fid, item: it, piece, dup, assembled: done, isNew: done && isNew, have: done ? it.pieces.length : have.length, of: it.pieces.length,
        text: done ? (it.pieces.length > 1 ? two(`All the pieces! You put together ${an(it.en)}.`, `¡Todas las piezas! Armaste un fósil de ${it.es}.`) : two(`You dug up ${an(it.en)}!`, `¡Desenterraste: ${it.es}!`))
          : dup ? two(`Another ${it.en} ${pn[0].toLowerCase()}. You already have that piece.`, `Otra pieza de ${it.es} (${pn[1].toLowerCase()}). Ya tienes esa.`)
          : two(`A fossil piece: ${it.en}, ${pn[0].toLowerCase()} (${have.length} of ${it.pieces.length}).`, `Una pieza de fósil: ${it.es}, ${pn[1].toLowerCase()} (${have.length} de ${it.pieces.length}).`) };
      emit({ type: "catch", kind, id: fid, piece, assembled: done, isNew: res.isNew });
      return res;
    }
    st.bag[k] = (st.bag[k] || 0) + 1;
    if (isNew) st.found[k] = today();
    save();
    const res = { ok: true, kind, id: fid, item: it, isNew, count: st.bag[k],
      text: kind === "bug" ? two(`You caught ${an(it.en)}!`, `¡Atrapaste: ${it.es}!`) : two(`You found ${an(it.en)}!`, `¡Encontraste: ${it.es}!`) };
    emit({ type: "catch", kind, id: fid, isNew });
    return res;
  }

  // How many you have in the bag (fish: how many you have caught).
  function count(kind, id) {
    if (kind === "fish" || kind === "deep") { const e = eco(); return (e && e.fish && e.fish[id]) || 0; }
    return state().bag[key(kind, id)] || 0;
  }
  const has = (kind, id) => count(kind, id) > 0;
  const donated = (kind, id) => !!state().donated[key(kind, id)];
  const found = (kind, id) => (kind === "fish" || kind === "deep" ? has(kind, id) : !!state().found[key(kind, id)]);
  const pieces = (id) => { const it = info("fossil", id); return it ? { have: (state().pieces[id] || []).slice(), of: it.pieces.slice(), names: Object.fromEntries(it.pieces.map((p) => [p, { en: PIECE[p][0], es: PIECE[p][1] }])) } : null; };
  function bag() { // what the collection bag holds, for the 2D pages: [{kind, id, en, es, rarity, n, donated}]
    const st = state(), out = [];
    for (const kind of ["bug", "beach", "fossil"]) for (const it of LISTS[kind]) { const n = st.bag[key(kind, it.id)] || 0; if (n) out.push({ kind, id: it.id, en: it.en, es: it.es, rarity: it.rarity, n, donated: donated(kind, it.id) }); }
    for (const it of FOSSILS) { const p = st.pieces[it.id]; if (p && p.length) out.push({ kind: "fossil-piece", id: it.id, en: it.en, es: it.es, rarity: it.rarity, n: p.length, of: it.pieces.length, pieces: p.slice() }); }
    return out;
  }

  /* ---------- the museum and its curator ---------- */
  const CURATOR = { id: "owl_curator", en: "Alba", es: "Alba", role: { en: "Museum curator", es: "Curadora del museo" },
    about: { en: "A barn owl with round reading glasses who looks after the island museum and stays up late to catalog every find.",
      es: "Una lechuza con lentes redondos que cuida el museo de la isla y se desvela para registrar cada hallazgo." } };
  const OPEN = [
    ["Oh, splendid! {A en}!", "¡Ay, qué maravilla! ¡{es}!"],
    ["Let me adjust my glasses... yes, {a en}, and a fine one.", "Déjame acomodarme los lentes... sí, un ejemplar precioso: {es}."],
    ["{A en} for the museum? How very kind of you.", "¿{es} para el museo? Qué amable eres."],
    ["Hmm-hmm! I have wanted {a en} for ages.", "¡Mmm-mmm! Hace años que quería tener esto: {es}."],
    ["Careful, careful... There. The {en} has a home now.", "Con cuidado, con cuidado... Listo. Ahora esto tiene casa: {es}."],
    ["Let me fluff my feathers and find the perfect spot for this {en}.", "Déjame acomodarme las plumas y buscarle el lugar perfecto: {es}."]
  ];
  const an = (en) => (/^[aeiou]/i.test(en) ? "an " : "a ") + en; // "an Atlas moth", "a T. rex"
  const fill = (s, it) => s.replace("{A en}", an(it.en).replace(/^a/, "A")).replace("{a en}", an(it.en)).replace("{en}", it.en).replace("{es}", it.es);
  function curatorSays(kind, id, why) {
    const it = info(kind, id);
    if (why === "hello") return line("Welcome to the museum, dear. Slowly, slowly, we fill every case.", "Bienvenido al museo. Poco a poco llenamos cada vitrina.");
    if (!it) return line("I'm not sure what that is, dear.", "No estoy segura de qué es eso.");
    if (why === "dup") return line(`We already have ${an(it.en)}. Keep that one, it suits you.`, `Ya tenemos ${it.es} en el museo. Quédatelo, te queda muy bien.`);
    if (why === "missing") return kind === "fish" || kind === "deep"
      ? line(`Catch ${an(it.en)} first, and then bring me the news.`, `Primero atrapa: ${it.es}, y luego me cuentas.`)
      : kind === "fossil" && (state().pieces[id] || []).length
        ? line(`Bring me all the pieces of the ${it.en} and we'll put it together.`, `Tráeme todas las piezas de ${it.es} y lo armamos.`)
        : line(`I don't see ${an(it.en)} in your bag yet.`, `Todavía no veo eso en tu bolsa: ${it.es}.`);
    const n = Object.keys(state().donated).length, o = OPEN[(n + id.length) % OPEN.length];
    return line(`${fill(o[0], it)} Did you know? ${it.fact.en}`, `${fill(o[1], it)} ¿Sabías que...? ${it.fact.es}`);
  }
  function donate(kind, id) {
    const it = info(kind, id);
    if (!it) return { ok: false, reason: "unknown", line: curatorSays(kind, id, "unknown") };
    const st = state(), k = key(kind, id);
    if (st.donated[k]) return { ok: false, reason: "dup", line: curatorSays(kind, id, "dup") };
    if (!has(kind, id)) return { ok: false, reason: "missing", line: curatorSays(kind, id, "missing") };
    if (kind !== "fish" && kind !== "deep") { st.bag[k]--; if (st.bag[k] <= 0) delete st.bag[k]; } // fish: the album keeps its counts
    if (!st.found[k]) st.found[k] = today();
    st.donated[k] = today();
    const said = curatorSays(kind, id, "thanks"), rewards = checkRewards();
    save();
    emit({ type: "donate", kind, id, rewards: rewards.map((r) => r.id) });
    return { ok: true, kind, id, item: it, line: said, fact: it.fact, rewards };
  }
  function museum() { // progress per hall, for the museum building and the 2D pages
    return KINDS.map((kind) => {
      const list = catalog(kind);
      return { kind, name: HALL[kind], total: list.length, donated: list.filter((x) => donated(kind, x.id)).length, found: list.filter((x) => found(kind, x.id)).length,
        items: list.map((x) => ({ id: x.id, en: x.en, es: x.es, rarity: x.rarity, donated: donated(kind, x.id), found: found(kind, x.id), have: count(kind, x.id) })) };
    });
  }
  const HALL = { bug: { en: "Bug hall", es: "Sala de insectos" }, beach: { en: "Shore hall", es: "Sala de la playa" }, fossil: { en: "Fossil hall", es: "Sala de fósiles" },
    fish: { en: "Aquarium", es: "Acuario" }, deep: { en: "Deep-sea hall", es: "Sala de alta mar" } };

  /* ---------- rewards: trophies, titles, decorations (never carrots) ---------- */
  const ndon = (kind) => Object.keys(state().donated).filter((k) => !kind || k.startsWith(kind + ":")).length;
  const all = (kind) => { const n = catalog(kind).length; return n > 0 && catalog(kind).every((x) => donated(kind, x.id)); };
  const TITLES = {
    junior: { en: "Junior curator", es: "Curador junior" }, collector: { en: "Collector", es: "Coleccionista" },
    bug_expert: { en: "Bug expert", es: "Experto en insectos" }, beachcomber: { en: "Beachcomber", es: "Buscador de tesoros de playa" },
    paleontologist: { en: "Paleontologist", es: "Paleontólogo" }, angler: { en: "Master angler", es: "Gran pescador" },
    captain: { en: "Deep-sea captain", es: "Capitán de alta mar" }, grand: { en: "Grand curator", es: "Gran curador" }
  };
  const DECOR = {
    bug_case: { en: "Bug display case", es: "Vitrina de insectos" }, shell_lamp: { en: "Seashell lamp", es: "Lámpara de conchas" },
    fossil_bust: { en: "Dinosaur skull bust", es: "Busto de cráneo de dinosaurio" }, fish_tank: { en: "Little aquarium", es: "Acuario chiquito" },
    ship_wheel: { en: "Ship's wheel", es: "Timón de barco" }, museum_bench: { en: "Museum bench", es: "Banca de museo" },
    owl_statue: { en: "Owl statue", es: "Estatua de búho" }
  };
  // [id, en, es, descEn, descEs, done(), progress(), {title, decor}]
  const TROPHIES = [
    ["first", "First donation", "Primera donación", "Give the museum its first piece.", "Dale al museo su primera pieza.", () => ndon() >= 1, () => [Math.min(1, ndon()), 1], { title: "junior" }],
    ["ten", "Ten in the museum", "Diez en el museo", "Donate ten things.", "Dona diez cosas.", () => ndon() >= 10, () => [Math.min(10, ndon()), 10], { decor: "museum_bench" }],
    ["forty", "Forty in the museum", "Cuarenta en el museo", "Donate forty things.", "Dona cuarenta cosas.", () => ndon() >= 40, () => [Math.min(40, ndon()), 40], { title: "collector" }],
    ["bugs", "Every bug", "Todos los insectos", "Fill the bug hall.", "Llena la sala de insectos.", () => all("bug"), () => [ndon("bug"), BUGS.length], { title: "bug_expert", decor: "bug_case" }],
    ["beach", "Every beach find", "Todos los tesoros de playa", "Fill the shore hall.", "Llena la sala de la playa.", () => all("beach"), () => [ndon("beach"), BEACH.length], { title: "beachcomber", decor: "shell_lamp" }],
    ["fossils", "Every fossil", "Todos los fósiles", "Fill the fossil hall.", "Llena la sala de fósiles.", () => all("fossil"), () => [ndon("fossil"), FOSSILS.length], { title: "paleontologist", decor: "fossil_bust" }],
    ["fish", "Every fish", "Todos los peces", "Fill the aquarium.", "Llena el acuario.", () => all("fish"), () => [ndon("fish"), catalog("fish").length], { title: "angler", decor: "fish_tank" }],
    ["deep", "Every deep-sea catch", "Toda la alta mar", "Fill the deep-sea hall.", "Llena la sala de alta mar.", () => all("deep"), () => [ndon("deep"), catalog("deep").length], { title: "captain", decor: "ship_wheel" }],
    ["everything", "The whole museum", "Todo el museo", "Fill every hall.", "Llena todas las salas.", () => KINDS.every(all), () => [KINDS.filter(all).length, KINDS.length], { title: "grand", decor: "owl_statue" }]
  ].map(([id, en, es, den, des, done, prog, give]) => ({ id, en, es, desc: { en: den, es: des }, done, prog, give }));
  function checkRewards() { // newly earned trophies: stamped with the date, their title and decoration unlocked; each only once
    const st = state(), got = [];
    for (const t of TROPHIES) {
      const k = "t:" + t.id;
      if (st.rewards[k] || !t.done()) continue;
      st.rewards[k] = today();
      const r = { id: t.id, en: t.en, es: t.es, text: two(t.en, t.es) };
      if (t.give.title) { st.rewards["title:" + t.give.title] = today(); r.title = Object.assign({ id: t.give.title }, TITLES[t.give.title]); if (!st.title) st.title = t.give.title; }
      if (t.give.decor) { st.rewards["decor:" + t.give.decor] = today(); r.decor = Object.assign({ id: t.give.decor }, DECOR[t.give.decor]); giveDecor(t.give.decor); }
      got.push(r);
      emit({ type: "reward", id: t.id, title: t.give.title || null, decor: t.give.decor || null });
    }
    return got;
  }
  // Decorations are also put in the island bag when the shop catalog knows the item ("life_<id>"), so they can be placed.
  function giveDecor(id) {
    const e = eco(), items = (window.ISLAND_CATALOG && window.ISLAND_CATALOG.items) || [];
    if (e && e.inv && items.some((x) => x.id === "life_" + id)) e.inv["life_" + id] = (e.inv["life_" + id] || 0) + 1;
  }
  const trophies = () => TROPHIES.map((t) => { const st = state(), p = t.prog(); return { id: t.id, en: t.en, es: t.es, desc: t.desc, got: st.rewards["t:" + t.id] || null, prog: p,
    title: t.give.title ? Object.assign({ id: t.give.title }, TITLES[t.give.title]) : null, decor: t.give.decor ? Object.assign({ id: t.give.decor }, DECOR[t.give.decor]) : null }; });
  const titles = () => Object.keys(TITLES).filter((id) => state().rewards["title:" + id]).map((id) => Object.assign({ id }, TITLES[id]));
  const decorations = () => Object.keys(DECOR).map((id) => Object.assign({ id, item: "life_" + id, got: state().rewards["decor:" + id] || null }, DECOR[id]));
  function title(id) { // get or set the title shown under your name
    const st = state();
    if (id === undefined) { const t = st.title && TITLES[st.title]; return t ? Object.assign({ id: st.title, text: two(t.en, t.es) }, t) : null; }
    if (id === null) { delete st.title; save(); return null; }
    if (!st.rewards["title:" + id]) return false;
    st.title = id; save(); return title();
  }

  const name = (kind, id) => { const it = info(kind, id); return it ? two(it.en, it.es) : ""; };
  const rarityName = (r) => two(...(RARITY_NAME[r] || RARITY_NAME.common));

  window.POCO_LIFE_COLLECT = {
    KINDS, ISLANDS, PHASES, SEASONS, RARITY, HALL, CURATOR, TITLES, DECOR,
    catalog, info, name, rarityName, phaseOf, seasonOf,
    spawnTable, roll, catch: catchItem, has, count, found, donated, pieces, bag,
    donate, museum, curatorSays, trophies, titles, title, decorations, checkRewards,
    state, two
  };
})();
