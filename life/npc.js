/* Poco a Poco - villagers: what they say and how good friends you are (world/src/LIFE_SPEC.md, area "npc-talk").
   One shared system for every villager on every island. The 3D folk (world/src/life/*.js) register their people and call
   talk() when one is tapped: the text goes in a speech bubble (ctx.say) and the card in the bottom sheet (ctx.card).
   Without a ctx, open(id) shows the same card in a sheet of its own, so a villager works alone too.
   State: S.life.npc = { people: { id: { met, points, talked, gifted, recent, likes, request, done, unlocked } }, mail, discounts }.
   Never makes carrots (LIFE_SPEC rule 6). Friendship only goes up.

   ===================== API (window.POCO_LIFE_NPC) =====================
     register(npc)            -> npc. Call it again any time (it merges). Only id and name are needed:
       { id: "baker_rosa",                         unique, lowercase
         name: "Rosa" | { en, es },                shown as is
         island: "en" | "geo" | "es" | "home" | ..., where they live (the Villagers page)
         personality: "cheerful" | "shy" | "grumpy" | "curious" | "calm"   picks the default lines (cheerful)
         role: { en, es },                         "Baker" (optional)
         birthday: "MM-DD",                        a birthday line, and gifts count double that day
         likes: [item id or cat], loves: [...], dislikes: [...]   gifts: ids ("dish_flan") or cats ("produce", "dish")
         lines: { topic: [line] },                 your own lines, added to the defaults. line: "text" | { en, es }.
                 topics: intro greeting morning afternoon evening night sunny rain wind snow streak words capitals
                         birthday love like neutral dislike ask thanks hearts2 hearts4 hearts6 hearts8 hearts10
                 tokens: {player} {npc} {streak} {words} {capitals} {item}
         requests: [{ item, n }],                  what they may ask you to bring (default: from loves/likes)
         unlocks: [{ hearts, kind, ... }],         kind: "photo" | "recipe" (dish) | "discount" (shop, pct) | "lines"
                                                   (set: "hearts4") | "letter" ({ en, es }). Default: lines at 2 and 8,
                                                   a photo at 4, a letter at 6; a discount at 5 if shop, a recipe at 7 if recipe
         shop: "shop id", recipe: "dish_id", photo: "art/....png", color: "#hex" }
     talk(id, opts?)          -> { id, text, card, topic, hearts }. opts: { timeOfDay, weather } (else the clock and the last
                                 "poco:weather" event). Unknown ids still answer with friendly default lines.
     gift(id, itemId)         -> { ok, reaction: "love"|"like"|"neutral"|"dislike"|"again"|"none", text, hearts }
                                 takes one from ECO().inv; one gift per villager a day
     help(id)                 -> { ok, text, hearts } brings what they asked for (takes it from ECO().inv)
     thank(id, points = 8)    -> hearts. Friendship from elsewhere: a finished learning quest, an event (at most 20)
     request(id)              -> { item, n, en, es } or null: what they are waiting for
     hearts(id)               -> 0..10      points(id) -> 0..100 (10 points a heart)
     met()                    -> [villager ids you have met]   villager(id) -> the registered villager or null
     discount(shopId)         -> best unlocked discount for that shop, 0..1 (the shops engine applies it)
     mail()                   -> letters [{ from, date, en, es, read }]    readMail() marks them read
     page()                   -> the Villagers page      open(id) -> talk and show the card in a sheet (no 3D needed)
     onChange(fn)             -> unsubscribe. fn({ type: "meet"|"talk"|"heart"|"gift"|"help"|"thank"|"unlock"|"letter", id, ... })
     In 3D: import { chat } from "./npc.js" (world/src/life/npc.js): chat(ctx, npcGroup, id) = bubble + card.
     create(env)              -> a separate instance on a plain state object (life/npc_test.js) */
(function (root) {
  "use strict";
  const MAX = 100, PER = 10, TALK = 3, HELP = 8;
  const GIFT = { love: 10, like: 6, neutral: 3, dislike: 0 };
  const GIFTABLE = ["dish", "produce", "basket"];
  const giftOk = (it) => !!it && (GIFTABLE.includes(it.cat) || it.gift === true); // shop goods marked gift: true too
  const ISLANDS = { en: ["English Island", "Isla del inglés"], geo: ["Geography Island", "Isla de geografía"], es: ["Spanish Island", "Isla del español"], home: ["My island", "Mi isla"] };

  /* ---------- default lines, by personality. Mexican Spanish. ---------- */
  const L = (en, es) => ({ en, es });
  const SHARED = {
    intro: [L("Oh, hello! I'm {npc}. You must be {player}. Welcome!", "¡Ay, hola! Soy {npc}. Tú debes ser {player}. ¡Bienvenido!")],
    morning: [L("Good morning! The air smells so fresh today.", "¡Buenos días! Hoy el aire huele bien fresco.")],
    afternoon: [L("Good afternoon! Did you have a nice lunch?", "¡Buenas tardes! ¿Comiste rico?")],
    evening: [L("Good evening. The sky is turning orange.", "Buenas noches. El cielo se está poniendo naranja.")],
    night: [L("You're up late! The stars are out.", "¡Qué desvelado! Ya salieron las estrellas.")],
    sunny: [L("What sunshine! Perfect for a walk.", "¡Qué solecito! Perfecto para pasear.")],
    rain: [L("Rain again! The plants are happy, at least.", "¡Otra vez lluvia! Por lo menos las plantas están felices.")],
    wind: [L("Hold on to your hat, it's windy!", "¡Agárrate el sombrero, hace mucho viento!")],
    snow: [L("Snow! Everything looks like sugar.", "¡Nieve! Todo parece de azúcar.")],
    streak: [L("{streak} days in a row of practice? You're on fire!", "¿{streak} días seguidos practicando? ¡Vas que vuelas!")],
    words: [L("They say you know {words} words now. Amazing!", "Dicen que ya sabes {words} palabras. ¡Increíble!")],
    capitals: [L("You've finished {capitals} capitals games. Teach me one!", "Ya terminaste {capitals} juegos de capitales. ¡Enséñame una!")],
    birthday: [L("It's my birthday today! Thank you for remembering me.", "¡Hoy es mi cumpleaños! Gracias por acordarte de mí.")],
    love: [L("For me? {item}! It's my favorite thing in the world!", "¿Para mí? ¡{item}! ¡Es lo que más me gusta en el mundo!")],
    like: [L("Oh, {item}! How thoughtful. Thank you!", "¡Ay, {item}! Qué detallazo. ¡Gracias!")],
    neutral: [L("A gift? Thank you, {player}.", "¿Un regalo? Gracias, {player}.")],
    dislike: [L("Oh... {item}. Well, it's the thought that counts.", "Ay... {item}. Bueno, lo que cuenta es la intención.")],
    ask: [L("Could you bring me {n} {item}? I'd be so grateful.", "¿Me podrías traer {n} de {item}? Te lo agradecería mucho.")],
    thanks: [L("You brought it! You're a true friend.", "¡Me lo trajiste! Eres un amigo de verdad.")],
    hearts2: [L("I'm always glad when you stop by.", "Siempre me alegra que pases a saludar.")],
    hearts4: [L("Can I tell you a secret? I talk to the clouds sometimes.", "¿Te cuento un secreto? A veces platico con las nubes.")],
    hearts6: [L("I wrote about you in my diary. Good things, of course!", "Escribí de ti en mi diario. ¡Puras cosas buenas, claro!")],
    hearts8: [L("You're one of my best friends on this island.", "Eres de mis mejores amigos en esta isla.")],
    hearts10: [L("Best friends forever. That's a promise!", "Amigos para siempre. ¡Es una promesa!")]
  };
  const PERSONALITY = {
    cheerful: {
      greeting: [L("Hi hi! What a great day to see you!", "¡Hola, hola! ¡Qué buen día para verte!"), L("{player}! You made my day!", "¡{player}! ¡Me alegraste el día!"), L("Hello, friend! Want to hear a joke? Never mind, I forgot it!", "¡Hola, amigo! ¿Te cuento un chiste? ¡Ay, ya se me olvidó!")]
    },
    shy: {
      greeting: [L("Oh! H-hello, {player}.", "¡Ay! H-hola, {player}."), L("I was hoping you'd come by... a little.", "Tenía ganas de que vinieras... poquito."), L("Hi. I like your outfit today.", "Hola. Me gusta tu ropa de hoy.")],
      intro: [L("Um... hi. I'm {npc}. Nice to meet you.", "Ehm... hola. Soy {npc}. Mucho gusto.")]
    },
    grumpy: {
      greeting: [L("Hmph. Oh, it's you. Fine, hello.", "Mmm. Ah, eres tú. Bueno, hola."), L("Don't step on my flowers. ...Hello, {player}.", "No pises mis flores. ...Hola, {player}."), L("Back again? Well. I suppose that's nice.", "¿Otra vez por aquí? Pues. Supongo que está bien.")],
      intro: [L("Hmph. A new face. I'm {npc}. Mind your step.", "Mmm. Una cara nueva. Soy {npc}. Fíjate por dónde caminas.")],
      thanks: [L("You actually brought it. ...Thank you. Don't tell anyone I said that.", "Sí me lo trajiste. ...Gracias. No le digas a nadie que te lo dije.")]
    },
    curious: {
      greeting: [L("{player}! Did you know clouds can weigh as much as elephants?", "¡{player}! ¿Sabías que una nube puede pesar lo mismo que unos elefantes?"), L("Hello! What did you learn today? Tell me everything!", "¡Hola! ¿Qué aprendiste hoy? ¡Cuéntamelo todo!"), L("Hi! I found a funny-shaped shell. Look!", "¡Hola! Encontré una concha con forma chistosa. ¡Mira!")],
      words: [L("{words} words! Which one is your favorite?", "¡{words} palabras! ¿Cuál es tu favorita?")]
    },
    calm: {
      greeting: [L("Hello, {player}. Sit with me a moment.", "Hola, {player}. Siéntate conmigo un ratito."), L("Breathe in... breathe out. Hello, friend.", "Inhala... exhala. Hola, amigo."), L("The sea is quiet today. So am I.", "El mar está tranquilo hoy. Y yo también.")]
    }
  };
  const DEFAULT_UNLOCKS = [{ hearts: 2, kind: "lines", set: "hearts2" }, { hearts: 4, kind: "photo" }, { hearts: 4, kind: "lines", set: "hearts4" },
    { hearts: 6, kind: "letter" }, { hearts: 6, kind: "lines", set: "hearts6" }, { hearts: 8, kind: "lines", set: "hearts8" }, { hearts: 10, kind: "lines", set: "hearts10" }];
  /* The shop keepers (life/shops.js, Opus B2): registered here so the discounts and birthdays work everywhere.
     Folk modules register the same ids again to add their own lines and looks (register merges). */
  const ROSTER = [
    { id: "hazel", name: "Hazel", island: "en", shop: "cafe", personality: "cheerful", birthday: "03-14", color: "#c98a5a", role: L("Baker", "Panadera"),
      loves: ["dish_berry_pie", "dish_honey_bread"], likes: ["strawberry", "blueberry", "honey", "dish"], dislikes: ["chile"],
      lines: { greeting: [L("Fresh from the oven! Well, almost. Hello, {player}!", "¡Recién salido del horno! Bueno, casi. ¡Hola, {player}!"), L("I'm trying a new muffin. Want to be my taster?", "Estoy probando un panquecito nuevo. ¿Quieres ser mi catador?")] } },
    { id: "gus", name: "Gus", island: "en", shop: "hardware", personality: "grumpy", birthday: "07-02", color: "#8a5a3c", role: L("Handyman", "Carpintero"),
      loves: ["dish_corn_tortillas"], likes: ["apple", "corn", "beans"], dislikes: ["bouquet", "dish_bouquet"],
      lines: { greeting: [L("Measure twice, cut once. Hello.", "Mide dos veces, corta una. Hola."), L("If it's broken, I fix it. If it's not, I fix it anyway.", "Si está roto, lo arreglo. Si no, lo arreglo igual.")] } },
    { id: "mabel", name: "Mabel", island: "en", shop: "furniture", personality: "calm", birthday: "10-21", color: "#d9c7a0", role: L("Upholsterer", "Tapicera"),
      loves: ["wool", "fluff"], likes: ["tulip", "dish_herb_tea", "dish_flan"],
      lines: { greeting: [L("Every chair has a story. Sit, and it'll tell you.", "Cada silla tiene una historia. Siéntate y te la cuenta.")] } },
    { id: "pip", name: "Biscuit", island: "en", shop: "petshop", personality: "cheerful", birthday: "05-30", color: "#f0a548", role: L("Pet shop keeper", "Dueño de la tienda de mascotas"),
      loves: ["dish_pumpkin_pie"], likes: ["pumpkin", "freshegg", "milk"],
      lines: { greeting: [L("Woof! I mean, hello! How is your companion today?", "¡Guau! Digo, ¡hola! ¿Cómo está tu compañero hoy?")] } },
    { id: "lupita", name: L("Doña Lupita", "Doña Lupita"), island: "es", shop: "panaderia", personality: "calm", birthday: "12-12", color: "#e0866a", role: L("Baker", "Panadera"),
      loves: ["dish_hot_chocolate", "dish_tamales"], likes: ["corn", "cacao_pod", "vanilla", "dish"], dislikes: ["koi"],
      lines: { greeting: [L("Come in, come in! The conchas are still warm.", "¡Pásale, pásale! Las conchas todavía están calientitas.")] } },
    { id: "rosa", name: "Rosa", island: "es", shop: "floreria", personality: "shy", birthday: "04-23", color: "#ef6f9a", role: L("Florist", "Florista"),
      loves: ["marigold", "dish_bouquet"], likes: ["tulip", "sunflower_cut", "produce"],
      lines: { greeting: [L("These marigolds opened this morning. Aren't they pretty?", "Estos cempasúchiles abrieron hoy en la mañana. ¿Verdad que están bonitos?")] } },
    { id: "valeria", name: "Valeria", island: "es", shop: "boutique", personality: "curious", birthday: "09-08", color: "#9b6fd6", role: L("Dressmaker", "Modista"),
      loves: ["wool"], likes: ["fluff", "tulip", "dish_mango_smoothie"],
      lines: { greeting: [L("Ooh, who made your outfit? Let me see the stitches!", "¡Uy! ¿Quién te hizo esa ropa? ¡Déjame ver las puntadas!")] } },
    { id: "chuy", name: L("Don Memo", "Don Memo"), island: "es", shop: "mercado", personality: "cheerful", birthday: "08-15", color: "#6aa84f", role: L("Market vendor", "Vendedor del mercado"),
      loves: ["dish_elote", "dish_pozole"], likes: ["produce", "chile", "tomatillo"],
      lines: { greeting: [L("Hey there! Fresh fruit, the best on the island!", "¡Güerito! ¡Fruta fresca, la mejor de la isla!")] } },
    { id: "marco", name: "Marco", island: "geo", shop: "souvenirs", personality: "curious", birthday: "06-21", color: "#7fb3d5", role: L("Traveling stork", "Cigüeña viajera"),
      loves: ["dish_cafe_de_olla"], likes: ["coffee_cherry", "mango", "orange"],
      lines: { greeting: [L("I just flew in from the other side of the map! Ask me anything.", "¡Acabo de llegar volando del otro lado del mapa! Pregúntame lo que quieras.")] } },
    { id: "ines", name: "Vera", island: "geo", shop: "maps", personality: "calm", birthday: "11-03", color: "#8d7b68", role: L("Cartographer", "Cartógrafa"),
      loves: ["dish_herb_tea"], likes: ["honey", "blueberry"],
      lines: { greeting: [L("Every map is a promise of a trip. Hello, traveler.", "Cada mapa es la promesa de un viaje. Hola, viajero.")] } }
  ];
  const LETTER = L("Dear {player}, thank you for being such a good friend. Come visit me soon! Love, {npc}", "Querido {player}: gracias por ser tan buen amigo. ¡Ven a verme pronto! Con cariño, {npc}");

  /* ---------- one instance: a registry and a state reached through env ---------- */
  function create(env) {
    const people = new Map(), listeners = new Set();
    let weather = null;
    const today = () => env.today();
    const bi = (en, es) => (env.bi ? env.bi(en, es) : en);
    const state = () => {
      const S = env.S();
      if (!S) return null;
      const life = S.life ||= {};
      const n = life.npc ||= {};
      n.people ||= {}; n.mail ||= []; n.discounts ||= {};
      return n;
    };
    const person = (id) => {
      const n = state();
      if (!n) return null;
      const p = n.people[id] ||= { met: null, points: 0, talked: null, gifted: null, recent: [], likes: [], request: null, done: null, unlocked: [] };
      p.recent ||= []; p.likes ||= []; p.unlocked ||= [];
      return p;
    };
    function fire(ev) { for (const fn of [...listeners]) { try { fn(ev); } catch (err) { console.error("npc", err); } } }
    const catalog = () => ((root.ISLAND_CATALOG || {}).items || []);
    const item = (id) => catalog().find((it) => it.id === id) || null;
    const nameOf = (x) => (!x ? "" : typeof x === "string" ? x : bi(x.en, x.es));
    const raw = (x, lang) => (!x ? "" : typeof x === "string" ? x : x[lang] || x.en);
    function npcOf(id) {
      return people.get(id) || { id, name: String(id).replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase()), personality: "cheerful", fallback: true };
    }
    function register(npc) {
      if (!npc) throw new Error("register: an id is needed");
      if (!npc || typeof npc.id !== "string" || !npc.id) throw new Error("register: an id is needed");
      const old = people.get(npc.id) || {};
      const lines = { ...(old.lines || {}) };
      for (const [k, v] of Object.entries(npc.lines || {})) lines[k] = [...(lines[k] || []), ...v]; // add, never replace
      const merged = { ...old, ...npc, lines };
      people.set(npc.id, merged);
      return merged;
    }

    /* ---------- progress, for lines like "{streak} days in a row" ---------- */
    function progress() {
      if (env.progress) return env.progress();
      const S = env.S() || {}, side = env.side ? env.side() : "en";
      const P = side === "es" ? S.es || {} : S;
      const days = side === "geo" ? (S.geo || {}).days || {} : P.days || {};
      let streak = 0, d = today();
      const back = (k) => { const t = new Date(Date.parse(k + "T00:00:00Z") - 86400000); return t.toISOString().slice(0, 10); };
      if (!days[d]) d = back(d);
      while (days[d] && streak < 3650) { streak++; d = back(d); }
      const words = side === "geo" ? 0 : Object.values(P.items || {}).filter((v) => v && v.box >= 2).length;
      const capitals = ["caps", "capsEu", "capsAf"].reduce((n, k) => n + Object.keys((S[k] || {}).bests || {}).length, 0);
      return { streak, words, capitals };
    }
    function vars(npc, extra) {
      const S = env.S() || {}, pr = progress();
      return { player: (S.settings && S.settings.name) || "friend", npc: raw(npc.name, "en"), npcEs: raw(npc.name, "es"), streak: pr.streak, words: pr.words, capitals: pr.capitals, ...extra };
    }
    const fill = (s, v, lang) => String(s).replace(/\{(\w+)\}/g, (m, k) => {
      if (k === "npc" && lang === "es") return v.npcEs;
      if (k === "item" && v.item) return lang === "es" ? v.item.es : v.item.en;
      if (k === "player" && lang === "es" && v.player === "friend") return "amigo";
      return v[k] !== undefined ? v[k] : m;
    });
    function say(line, v) {
      if (typeof line === "string") return fill(line, v, "en");
      return bi(fill(line.en, v, "en"), fill(line.es || line.en, v, "es"));
    }
    // The lines for a topic: the villager's own if it has any, else its personality's, else the shared ones.
    function pool(npc, topic) {
      const own = (npc.lines || {})[topic] || [], per = (PERSONALITY[npc.personality] || PERSONALITY.cheerful)[topic] || [];
      if (own.length) return own.map((l, i) => ["o" + i, l]);
      if (per.length) return per.map((l, i) => ["p" + i, l]);
      return (SHARED[topic] || []).map((l, i) => ["s" + i, l]);
    }
    // A line not heard recently, so the same thing doesn't come twice in a row.
    function pick(npc, p, topic) {
      const all = pool(npc, topic);
      if (!all.length) return null;
      const fresh = all.filter(([k]) => !p.recent.includes(topic + ":" + k));
      const [k, line] = (fresh.length ? fresh : all)[Math.floor((env.random || Math.random)() * (fresh.length ? fresh.length : all.length))];
      p.recent = [...p.recent.filter((x) => x !== topic + ":" + k), topic + ":" + k].slice(-8);
      return line;
    }
    const hearts = (id) => { const p = person(id); return p ? Math.min(10, Math.floor(p.points / PER)) : 0; };
    function timeOfDay(o) {
      if (o && o.timeOfDay) return o.timeOfDay;
      const h = (env.hour ? env.hour() : new Date().getHours());
      return h >= 5 && h < 12 ? "morning" : h < 18 && h >= 12 ? "afternoon" : h >= 18 && h < 22 ? "evening" : "night";
    }
    const birthday = (npc) => !!npc.birthday && today().slice(5) === npc.birthday;

    /* ---------- friendship points, hearts and what they unlock ---------- */
    function unlocksOf(npc) {
      const list = npc.unlocks ? npc.unlocks.slice() : DEFAULT_UNLOCKS.slice();
      if (!npc.unlocks && npc.shop) list.push({ hearts: 5, kind: "discount", shop: npc.shop, pct: 0.1 });
      if (!npc.unlocks && npc.recipe) list.push({ hearts: 7, kind: "recipe", dish: npc.recipe });
      return list;
    }
    function add(npc, p, n, events) {
      const before = Math.min(10, Math.floor(p.points / PER));
      p.points = Math.min(MAX, p.points + n);
      const after = Math.min(10, Math.floor(p.points / PER));
      if (after > before) {
        events.push({ type: "heart", id: npc.id, hearts: after });
        unlocksOf(npc).forEach((u, i) => {
          const key = u.kind + ":" + (u.set || u.dish || u.shop || "") + ":" + u.hearts + ":" + i;
          if (u.hearts > after || p.unlocked.includes(key)) return;
          p.unlocked.push(key);
          events.push(...unlock(npc, u));
        });
      }
    }
    function unlock(npc, u) {
      const n = state(), ev = { type: "unlock", id: npc.id, kind: u.kind, hearts: u.hearts };
      if (u.kind === "discount" && u.shop) n.discounts[u.shop] = Math.max(n.discounts[u.shop] || 0, Math.min(0.5, u.pct || 0.1));
      if (u.kind === "recipe" && u.dish && env.eco) {
        const e = env.eco(), k = e && (e.kitchen ||= { seen: {}, known: [], cooked: {} });
        if (k) { k.known ||= []; if (!k.known.includes(u.dish)) k.known.push(u.dish); }
        ev.dish = u.dish;
      }
      if (u.kind === "lines") ev.set = u.set;
      if (u.kind === "letter") {
        const v = vars(npc), text = u.en ? u : (npc.letter || LETTER);
        n.mail.push({ from: npc.id, date: today(), en: fill(text.en, v, "en"), es: fill(text.es || text.en, v, "es"), read: false });
        return [ev, { type: "letter", id: npc.id }];
      }
      return [ev];
    }
    function emit(events) { if (events.length && env.save) env.save(); events.forEach(fire); }

    /* ---------- requests: something to bring them ---------- */
    function wants(npc) {
      if (npc.requests && npc.requests.length) return npc.requests;
      return [...(npc.loves || []), ...(npc.likes || [])].filter((id) => giftOk(item(id))).map((id) => ({ item: id, n: item(id).cat === "dish" ? 1 : 2 }));
    }
    function request(id) {
      const npc = npcOf(id), p = person(id);
      if (!p || !p.met) return null;
      const day = today();
      if (!p.request && (!p.done || Date.parse(day) - Date.parse(p.done) >= 2 * 86400000)) {
        const w = wants(npc);
        if (w.length) { const r = w[Math.floor((env.random || Math.random)() * w.length)]; p.request = { item: r.item, n: r.n || 1, made: day }; }
      }
      if (!p.request) return null;
      const it = item(p.request.item) || { en: p.request.item, es: p.request.item };
      return { item: p.request.item, n: p.request.n, en: it.en, es: it.es };
    }
    function help(id) {
      const npc = npcOf(id), p = person(id), r = request(id), e = env.eco && env.eco();
      if (!r || !e || (e.inv[r.item] || 0) < r.n) return { ok: false, text: "", hearts: hearts(id) };
      e.inv[r.item] -= r.n;
      if (!e.inv[r.item]) delete e.inv[r.item];
      p.request = null; p.done = today();
      const events = [{ type: "help", id }];
      add(npc, p, HELP, events);
      const text = say(pick(npc, p, "thanks"), vars(npc));
      emit(events);
      return { ok: true, text, hearts: hearts(id) };
    }

    // Friendship from elsewhere (a finished learning quest, an event). Never carrots.
    function thank(id, n = HELP) {
      const npc = npcOf(id), p = person(id);
      if (!p || !(n > 0)) return hearts(id);
      if (!p.met) p.met = today();
      const events = [{ type: "thank", id, points: Math.min(20, n) }];
      add(npc, p, Math.min(20, n), events);
      emit(events);
      return hearts(id);
    }

    /* ---------- talking ---------- */
    function talk(id, o) {
      const npc = npcOf(id), p = person(id);
      if (!p) return { id, text: say(pick(npc, { recent: [] }, "greeting"), vars(npc)), card: "", topic: "greeting", hearts: 0 };
      const day = today(), events = [];
      let topic;
      if (!p.met) { p.met = day; topic = "intro"; events.push({ type: "meet", id }); }
      const first = p.talked !== day;
      if (first) { p.talked = day; add(npc, p, TALK, events); }
      if (!topic && first && birthday(npc)) topic = "birthday";
      if (!topic) {
        const pr = progress(), w = (o && o.weather) || weather, h = hearts(id);
        const options = ["greeting", "greeting", timeOfDay(o)];
        if (w && pool(npc, w).length) options.push(w);
        if (pr.streak >= 2) options.push("streak");
        if (pr.words >= 10) options.push("words");
        if (pr.capitals >= 1) options.push("capitals");
        for (const u of unlocksOf(npc)) if (u.kind === "lines" && u.hearts <= h && pool(npc, u.set).length) options.push(u.set);
        const last = (p.recent[p.recent.length - 1] || "").split(":")[0];
        const fresh = options.filter((t) => t !== last);
        topic = (fresh.length ? fresh : options)[Math.floor((env.random || Math.random)() * (fresh.length ? fresh.length : options.length))];
      }
      const r = topic === "intro" ? null : request(id);
      const v = vars(npc, r ? { item: item(r.item) || { en: r.item, es: r.item }, n: r.n } : {});
      let text = say(pick(npc, p, topic), v);
      if (r && first && topic !== "birthday") text += " " + say(pick(npc, p, "ask"), v);
      events.push({ type: "talk", id, topic });
      emit(events);
      return { id, text, card: card(id, text), topic, hearts: hearts(id) };
    }

    /* ---------- gifts ---------- */
    function reaction(npc, id) {
      const it = item(id), has = (list) => (list || []).some((x) => x === id || (it && x === it.cat));
      return has(npc.loves) ? "love" : has(npc.dislikes) ? "dislike" : has(npc.likes) ? "like" : "neutral";
    }
    function gift(id, itemId) {
      const npc = npcOf(id), p = person(id), e = env.eco && env.eco(), it = item(itemId);
      if (!p || !e || !it || !(e.inv[itemId] > 0) || !giftOk(it)) return { ok: false, reaction: "none", text: "", hearts: hearts(id) };
      const day = today();
      if (p.gifted === day) return { ok: false, reaction: "again", text: bi("One gift a day is plenty. Thank you!", "Un regalo al día es más que suficiente. ¡Gracias!"), hearts: hearts(id) };
      if (!p.met) p.met = day;
      const how = reaction(npc, itemId);
      e.inv[itemId] -= 1;
      if (!e.inv[itemId]) delete e.inv[itemId];
      p.gifted = day;
      if ((how === "love" || how === "like") && !p.likes.includes(itemId)) p.likes.push(itemId);
      const events = [{ type: "gift", id, item: itemId, reaction: how }];
      add(npc, p, GIFT[how] * (birthday(npc) ? 2 : 1), events);
      const text = say(pick(npc, p, how), vars(npc, { item: it }));
      emit(events);
      return { ok: true, reaction: how, text, hearts: hearts(id) };
    }

    /* ---------- the card (ctx.card, or our own sheet) ---------- */
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    const HEART = (on) => `<svg class="npc-heart${on ? " on" : ""}" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 21C-3 11 6 1 12 8c6-7 15 3 0 13Z"/></svg>`;
    function portrait(npc, big) {
      const name = raw(npc.name, "en"), color = npc.color || "#ffb3c7";
      if (npc.photo && big) return `<img class="npc-photo" src="${esc(npc.photo)}" alt="">`;
      return `<span class="npc-face${big ? " big" : ""}" style="--npc:${esc(color)}" aria-hidden="true">${esc(name.slice(0, 1).toUpperCase())}</span>`;
    }
    function heartRow(id) {
      const h = hearts(id);
      return `<span class="npc-hearts" role="img" aria-label="${esc(bi(`${h} of 10 hearts`, `${h} de 10 corazones`))}">${Array.from({ length: 10 }, (_, i) => HEART(i < h)).join("")}</span>`;
    }
    function giftable() {
      const e = env.eco && env.eco();
      if (!e) return [];
      return catalog().filter((it) => giftOk(it) && e.inv[it.id] > 0);
    }
    function card(id, text) {
      const npc = npcOf(id), p = person(id), r = request(id), e = env.eco && env.eco();
      const canHelp = r && e && (e.inv[r.item] || 0) >= r.n;
      let q = null; // a learning quest from this villager (life/quests.js, Opus R1)
      try { q = root.POCO_LIFE_QUESTS && root.POCO_LIFE_QUESTS.forNpc ? root.POCO_LIFE_QUESTS.forNpc(id) : null; } catch (err) { q = null; }
      const role = npc.role ? `<small>${esc(nameOf(npc.role))}</small>` : "";
      return `<div class="npc-card" data-npc="${esc(id)}">
        <div class="npc-top">${portrait(npc)}<div><b>${esc(nameOf(npc.name))}</b>${role}${heartRow(id)}</div></div>
        ${text ? `<p class="npc-said">${esc(text)}</p>` : ""}
        ${r ? `<p class="npc-want">${esc(bi(`Wants: ${r.n} ${r.en}`, `Quiere: ${r.n} de ${r.es}`))}</p>` : ""}
        <div class="npc-acts">
          ${q && q.state !== "done" ? `<button type="button" class="npc-quest" data-npc-act="quest">${esc(q.state === "started" ? bi("Continue the quest", "Seguir la misión") : bi("A quest for you", "Una misión para ti"))}${q.title ? ": " + esc(nameOf(q.title)) : ""}</button>` : ""}
          <button type="button" data-npc-act="talk">${esc(bi("Talk", "Platicar"))}</button>
          <button type="button" data-npc-act="gifts" ${p && p.gifted === today() ? "disabled" : ""}>${esc(p && p.gifted === today() ? bi("Gift given today", "Ya le diste un regalo hoy") : bi("Give a gift", "Dar un regalo"))}</button>
          ${r ? `<button type="button" data-npc-act="help" ${canHelp ? "" : "disabled"}>${esc(canHelp ? bi(`Give ${r.n} ${r.en}`, `Dar ${r.n} de ${r.es}`) : bi("You don't have it yet", "Todavía no lo tienes"))}</button>` : ""}
          <button type="button" data-npc-act="villagers">${esc(bi("Villagers", "Vecinos"))}</button>
        </div>
        <div class="npc-gifts" hidden></div>
      </div>`;
    }
    function gifts(id) {
      const list = giftable();
      if (!list.length) return `<p>${esc(bi("Nothing to give yet. Cook, harvest or collect something first.", "Todavía no tienes qué regalar. Primero cocina, cosecha o recoge algo."))}</p>`;
      return list.map((it) => `<button type="button" data-npc-act="give" data-item="${esc(it.id)}"><img src="art/items/${esc(it.id)}.png" alt="" onerror="this.style.visibility='hidden'"><span>${esc(nameOf(it))}</span><b>${env.eco().inv[it.id]}</b></button>`).join("");
    }

    /* ---------- the Villagers page ---------- */
    function page() {
      const app = root.POCO_APP, n = state();
      if (!app || !n) return;
      const ids = Object.keys(n.people).filter((id) => n.people[id].met);
      const rows = ids.map((id) => {
        const npc = npcOf(id), p = n.people[id];
        const isl = ISLANDS[npc.island] ? bi(...ISLANDS[npc.island]) : "";
        const bday = npc.birthday ? new Date(Date.UTC(2000, +npc.birthday.slice(0, 2) - 1, +npc.birthday.slice(3))).toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" }) : "";
        const fav = p.likes.map((x) => item(x)).filter(Boolean);
        const photo = p.unlocked.some((k) => k.startsWith("photo:"));
        return `<article class="card npc-row" data-npc="${esc(id)}">
          ${photo ? `<div class="npc-frame">${portrait(npc, true)}</div>` : portrait(npc, true)}
          <div><h3>${esc(nameOf(npc.name))}${npc.role ? ` <small>${esc(nameOf(npc.role))}</small>` : ""}</h3>
            ${heartRow(id)}
            <dl>${isl ? `<dt>${esc(bi("Lives on", "Vive en"))}</dt><dd>${esc(isl)}</dd>` : ""}
              ${bday ? `<dt>${esc(bi("Birthday", "Cumpleaños"))}</dt><dd>${esc(bday)}${birthday(npc) ? ` <b>${esc(bi("Today!", "¡Hoy!"))}</b>` : ""}</dd>` : ""}
              <dt>${esc(bi("Favorite gifts", "Regalos favoritos"))}</dt><dd>${fav.length ? fav.map((it) => esc(nameOf(it))).join(", ") : esc(bi("Give gifts to find out", "Dale regalos para descubrirlo"))}</dd></dl></div>
        </article>`;
      }).join("");
      const mail = n.mail.slice().reverse().map((m) => `<article class="card npc-letter${m.read ? "" : " unread"}"><b>${esc(nameOf(npcOf(m.from).name))}</b> · <time>${esc(m.date)}</time><p>${esc(bi(m.en, m.es))}</p></article>`).join("");
      app.setAct({ island: () => app.island({ home: true }), villager: () => {} });
      app.show(`<main class="shop npc-page">
        <button class="shop-back" data-act="island">‹ ${esc(bi("Back to my island", "Volver a mi isla"))}</button>
        <header class="shop-sign"><h1>${esc(bi("Villagers", "Vecinos"))}</h1><div class="small">${esc(bi(`${ids.length} met`, `Conoces a ${ids.length}`))}</div></header>
        ${rows || `<p class="card center">${esc(bi("Say hello to the people on the islands. Your friends show up here.", "Saluda a la gente de las islas. Aquí aparecen tus amistades."))}</p>`}
        ${mail ? `<h2>${esc(bi("Letters", "Cartas"))}</h2>${mail}` : ""}
      </main>`, "villagers");
      readMail();
    }
    function readMail() { const n = state(); if (n && n.mail.some((m) => !m.read)) { n.mail.forEach((m) => { m.read = true; }); env.save && env.save(); } }

    /* ---------- our own sheet, when there is no 3D ctx.card ---------- */
    let sheet = null;
    function show(html) {
      if (typeof document === "undefined") return;
      if (!sheet) {
        sheet = document.createElement("div");
        sheet.className = "npc-sheet";
        sheet.setAttribute("role", "dialog");
        document.body.append(sheet);
      }
      sheet.innerHTML = `<button type="button" class="npc-close" data-npc-act="close" aria-label="${esc(bi("Close", "Cerrar"))}">×</button>${html}`;
      sheet.hidden = false;
    }
    function open(id, o) { const r = talk(id, o); show(r.card); return r; }
    // One listener for every card, wherever it is shown.
    if (typeof document !== "undefined" && env.listen !== false) document.addEventListener("click", (ev) => {
      const b = ev.target.closest && ev.target.closest("[data-npc-act]");
      if (!b || b.disabled) return;
      const act = b.dataset.npcAct;
      if (act === "close") { if (sheet) sheet.hidden = true; return; }
      const box = b.closest(".npc-card"), id = box && box.dataset.npc;
      if (!id) return;
      const redraw = (text) => { const old = box.querySelector(".npc-said"); box.outerHTML = card(id, text || (old ? old.textContent : "")); };
      if (act === "talk") redraw(talk(id).text);
      else if (act === "gifts") { const g = box.querySelector(".npc-gifts"); g.hidden = !g.hidden; if (!g.hidden) g.innerHTML = gifts(id); }
      else if (act === "give") { const r = gift(id, b.dataset.item); redraw(r.text); }
      else if (act === "help") { const r = help(id); if (r.ok) redraw(r.text); }
      else if (act === "quest") { if (sheet) sheet.hidden = true; box.closest("dialog")?.close(); root.POCO_LIFE_QUESTS?.open?.(id, {}); }
      else if (act === "villagers") { if (sheet) sheet.hidden = true; box.closest("dialog")?.close(); page(); }
    });
    ROSTER.forEach(register);
    // Shopping with a keeper counts a little, once a day (life/shops.js fires poco:shop).
    function shopped(shop) {
      const keeper = root.POCO_LIFE_SHOPS?.view?.(shop)?.keeper?.id || ROSTER.find((r) => r.shop === shop)?.id;
      const p = keeper && person(keeper);
      if (!p || p.shopped === today()) return;
      p.shopped = today();
      if (!p.met) { p.met = today(); }
      const events = [{ type: "shop", id: keeper, shop }];
      add(npcOf(keeper), p, 2, events);
      emit(events);
    }
    if (typeof addEventListener === "function") {
      addEventListener("poco:shop", (ev) => { const d = ev.detail || {}; if (d.type === "buy" && d.shop) shopped(d.shop); });
      addEventListener("poco:weather", (ev) => { const d = ev.detail; weather = typeof d === "string" ? d : d && d.weather || null; });
    }

    return {
      register, talk, gift, help, request, hearts, thank, open, page, card, readMail, shopped,
      points: (id) => { const p = person(id); return p ? p.points : 0; },
      met: () => { const n = state(); return n ? Object.keys(n.people).filter((id) => n.people[id].met) : []; },
      villager: (id) => people.get(id) || null,
      villagers: () => [...people.values()],
      discount: (shop) => { const n = state(); return (n && n.discounts[shop]) || 0; },
      mail: () => { const n = state(); return n ? n.mail : []; },
      setWeather: (w) => { weather = w || null; },
      onChange: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
      create, LINES: { SHARED, PERSONALITY }
    };
  }

  if (typeof module !== "undefined" && module.exports) module.exports = { create };
  else {
    const app = () => root.POCO_APP;
    const N = root.POCO_LIFE_NPC = create({
      S: () => app() && app().S, eco: () => app() && app().S && app().ECO(), today: () => (app() ? app().today() : new Date().toISOString().slice(0, 10)),
      bi: (en, es) => (app() ? app().bi(en, es) : en), side: () => (app() && app().side ? app().side() : "en"), save: () => app() && app().save()
    });
    // A word when friendship grows or something unlocks.
    N.onChange((ev) => {
      const a = app(), v = N.villager(ev.id), who = v ? (typeof v.name === "string" ? v.name : v.name.en) : "";
      if (!a || !who) return;
      const t = (en, es) => a.toast(a.bi(en, es));
      if (ev.type === "heart") t(`${who}: ${ev.hearts} of 10 hearts`, `${who}: ${ev.hearts} de 10 corazones`);
      else if (ev.type === "letter") t(`${who} sent you a letter. Read it in Villagers.`, `${who} te mandó una carta. Léela en Vecinos.`);
      else if (ev.type === "unlock" && ev.kind === "recipe") t(`${who} taught you a recipe`, `${who} te enseñó una receta`);
      else if (ev.type === "unlock" && ev.kind === "discount") t(`${who} gives you a discount now`, `${who} ahora te hace descuento`);
      else if (ev.type === "unlock" && ev.kind === "photo") t(`${who} gave you a photo`, `${who} te regaló una foto`);
    });
  }
})(globalThis);
