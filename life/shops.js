/* Village shops (life swarm, world/src/LIFE_SPEC.md): a generic shop engine, the stock of ten shops and their buy sheet.
   Carrots are only ever SPENT here. Goods go into ECO().inv (the bag, the wardrobe, the kitchen, the companion's bowl).

   API for the 3D shops (Astra S1/S2), the 2D pages (Opus E), NPCs (Opus N1) and the rest of the swarm:
     POCO_LIFE_SHOPS.open(shopId)        -> shows the shop sheet (also when closed: the keeper says when it opens). Counts a
                                           visit (once a local day, only while open). Returns the <dialog> or null.
     POCO_LIFE_SHOPS.close()             -> closes the sheet
     POCO_LIFE_SHOPS.list(island?)       -> [{ id, island, en, es, keeper: { id, name, en, es }, open, why, opens, closes, hours }]
                                           island: "en" (English village), "es" (Spanish village), "geo" (Geography village)
     POCO_LIFE_SHOPS.view(shopId)        -> { ...list entry, visits, friend: 0 | 10 | 15 (% off), greeting: { en, es },
                                           stock: [{ id, en, es, cat, price, base, off, special, left: n | null, soldOut, why, owned }] }
     POCO_LIFE_SHOPS.why(shopId, itemId) -> "" or "unknown" | "closed" | "sunday" | "taxes" | "soldout" | "owned" | "carrots"
     POCO_LIFE_SHOPS.buy(shopId, itemId) -> { ok, why, price } (spends carrots, adds the item, saves)
     POCO_LIFE_SHOPS.feed(itemId)        -> days fed: a snack or treat shared with the active companion (0: can't)
     POCO_LIFE_SHOPS.has(itemId)         -> true when the player owns it (tools: "watering_can_big", "golden_rod",
                                           "shovel", "bug_net"; maps: "treasure_map", ...): other areas build the mechanics
     POCO_LIFE_SHOPS.tools()             -> [{ id, en, es, unlocks, owned }] the hardware store's tools
     POCO_LIFE_SHOPS.isOpen(shopId)      -> bool, right now (local time, weekday, taxes)
     POCO_LIFE_SHOPS.onChange(fn)        -> fn({ type: "visit" | "buy" | "feed", shop, item }) ; also window event "poco:shop"
     POCO_LIFE_SHOPS.core                -> the pure engine for tests: (life, eco, date "YYYY-MM-DD", hour 0-23) arguments
   Rules:
   - Opening hours are local time; some shops close on Sundays. All shops close while taxes are late (POCO_JOBS.locked()).
   - Daily specials: two goods from the shop's pool, picked by a seed of the date and the shop, 25% off, three of each.
   - Limited stock: some goods sell a few a day (fresh bread); the count resets at local midnight.
   - Friend discount: after 5 days with a visit, 10% off; after 12 days, 15% off (never below 1 carrot). Villager friendship
     (POCO_LIFE_NPC.discount(shopId), 0..0.5) can unlock more; the better of the two applies.
   - Discounts add up to at most 40% off. Snacks feed the active companion one or two days; dishes are never sold here.
   State: S.life.shops = { visits: { shopId: days }, last: { shopId: date }, day: date, sold: { shopId: { itemId: n } } }. */
(function () {
  const root = typeof window !== "undefined" ? window : globalThis;
  const CAT = () => root.ISLAND_CATALOG;

  /* ---------- new goods (added to ISLAND_CATALOG.items at load; ids are new and noPlace unless they reuse a model) ----------
     feeds: days of meals for the companion. unlocks: the mechanic another area builds for a tool. gift: good to give an NPC.
     decor: a keepsake for the home that the 3D can later make placeable (it needs a model first). */
  const GOODS = [
    // Café (English village): snacks for you and your companion
    ["cafe_cookie", "Oat cookie", "Galleta de avena", "snack", { feeds: 1 }],
    ["cafe_muffin", "Blueberry muffin", "Panquecito de mora azul", "snack", { feeds: 1 }],
    ["cafe_sandwich", "Picnic sandwich", "Sándwich de picnic", "snack", { feeds: 2 }],
    ["cafe_lemonade", "Lemonade", "Limonada", "snack", { feeds: 1 }],
    ["cafe_cocoa", "Mug of cocoa", "Taza de cacao", "snack", { feeds: 1 }],
    ["cafe_pie", "Slice of apple pie", "Rebanada de pay de manzana", "snack", { feeds: 2 }],
    // Hardware store: tools that unlock mechanics other areas build
    ["watering_can_big", "Big watering can", "Regadera grande", "tool", { unlocks: "water_all", max: 1 }],
    ["golden_rod", "Golden fishing rod", "Caña dorada", "tool", { unlocks: "golden_fishing", max: 1, needs: "rod" }],
    ["shovel", "Shovel", "Pala", "tool", { unlocks: "dig", max: 1 }],
    ["bug_net", "Bug net", "Red para insectos", "tool", { unlocks: "bugs", max: 1 }],
    ["toolbox", "Toolbox", "Caja de herramientas", "tool", { unlocks: "fix", max: 1 }],
    ["paint_can", "Can of paint", "Bote de pintura", "tool", { unlocks: "paint", max: 1 }],
    // Furniture store: finishes (no new model needed)
    ["wall_peach", "Peach wallpaper", "Papel tapiz durazno", "home", { finish: "wall", color: "#ffc9a8", noPlace: false }],
    ["wall_cream", "Cream wallpaper", "Papel tapiz crema", "home", { finish: "wall", color: "#fff1cf", noPlace: false }],
    ["wall_rose", "Rose wallpaper", "Papel tapiz rosa", "home", { finish: "wall", color: "#f6b7c8", noPlace: false }],
    ["floor_oak", "Honey oak floor", "Piso de roble miel", "home", { finish: "floor", color: "#d39a5a", noPlace: false }],
    ["floor_slate", "Slate floor", "Piso de pizarra", "home", { finish: "floor", color: "#8b95a6", noPlace: false }],
    // Pet shop: treats, toys, beds
    ["treat_crunchy", "Crunchy treats", "Premios crujientes", "snack", { feeds: 1, pet: true }],
    ["treat_deluxe", "Deluxe treat box", "Caja de premios de lujo", "snack", { feeds: 2, pet: true }],
    ["toy_ball", "Squeaky ball", "Pelota chillona", "toy", { use: "play", max: 3 }],
    ["toy_rope", "Chew rope", "Cuerda para morder", "toy", { use: "play", max: 3 }],
    ["toy_feather", "Feather wand", "Varita de plumas", "toy", { use: "play", max: 2 }],
    ["pet_cushion", "Companion cushion", "Cojín para tu compañero", "toy", { use: "sleep", max: 2, decor: true }],
    ["pet_brush", "Soft brush", "Cepillo suave", "toy", { use: "groom", max: 1 }],
    // Panadería: pan dulce (snacks)
    ["pan_concha", "Concha", "Concha", "snack", { feeds: 1, gift: true }],
    ["pan_oreja", "Puff pastry ear", "Oreja", "snack", { feeds: 1, gift: true }],
    ["pan_bolillo", "Bolillo roll", "Bolillo", "snack", { feeds: 1 }],
    ["pan_polvoron", "Polvorón cookie", "Polvorón", "snack", { feeds: 1, gift: true }],
    ["pan_cuerno", "Sweet croissant", "Cuernito", "snack", { feeds: 1 }],
    ["pan_rosca", "Ring bread", "Rosca de pan", "snack", { feeds: 2, gift: true }],
    // Florería: bouquets to give (ingredients for the kitchen's bouquet and tea are the farm's flowers)
    ["bouquet_roses", "Bunch of roses", "Ramo de rosas", "flowers", { gift: true }],
    ["bouquet_daisies", "Bunch of daisies", "Ramo de margaritas", "flowers", { gift: true }],
    ["bouquet_alcatraz", "Calla lilies", "Alcatraces", "flowers", { gift: true }],
    ["flower_crown_kit", "Flower crown kit", "Kit de corona de flores", "flowers", { gift: true }],
    // Boutique: new colours for the existing dress and companion scarf (the 3D tints them)
    ["dye_rose", "Rose dress", "Vestido rosa", "wear", { slot: "dress", who: "player", color: "#f29bb5", noPlace: undefined }],
    ["dye_coral", "Coral dress", "Vestido coral", "wear", { slot: "dress", who: "player", color: "#ff8f70", noPlace: undefined }],
    ["dye_cream", "Cream dress", "Vestido crema", "wear", { slot: "dress", who: "player", color: "#fff0cf", noPlace: undefined }],
    ["dye_berry", "Berry dress", "Vestido morado", "wear", { slot: "dress", who: "player", color: "#9a4f9e", noPlace: undefined }],
    ["scarf_rose", "Rose scarf", "Bufanda rosa", "pet", { slot: "scarf", who: "pet", color: "#ef7fa1", noPlace: undefined }],
    ["scarf_lilac", "Lilac scarf", "Bufanda lila", "pet", { slot: "scarf", who: "pet", color: "#b49cf0", noPlace: undefined }],
    // Mercado: spices for the kitchen (and gifts)
    ["spice_canela", "Cinnamon sticks", "Canela", "spice", { gift: true }],
    ["spice_oregano", "Dried oregano", "Orégano", "spice", {}],
    ["spice_comino", "Cumin", "Comino", "spice", {}],
    ["spice_piloncillo", "Piloncillo sugar", "Piloncillo", "spice", { gift: true }],
    ["spice_achiote", "Achiote paste", "Achiote", "spice", {}],
    // Souvenir shop (Geography village): keepsakes for decorating
    ["souv_globe", "Desk globe", "Globo terráqueo", "souvenir", { decor: true, max: 2 }],
    ["souv_flags", "String of world flags", "Guirnalda de banderas", "souvenir", { decor: true, max: 3 }],
    ["souv_tower", "Iron tower model", "Maqueta de torre de hierro", "souvenir", { decor: true, max: 1 }],
    ["souv_pyramid", "Step pyramid model", "Maqueta de pirámide", "souvenir", { decor: true, max: 1 }],
    ["souv_bridge", "Red bridge model", "Maqueta de puente rojo", "souvenir", { decor: true, max: 1 }],
    ["souv_clock_tower", "Clock tower model", "Maqueta de torre del reloj", "souvenir", { decor: true, max: 1 }],
    ["souv_postcards", "Postcard set", "Juego de postales", "souvenir", { gift: true }],
    ["souv_snowglobe", "Mountain snow globe", "Esfera de nieve", "souvenir", { decor: true, gift: true, max: 3 }],
    // Map shop
    ["map_world", "World map poster", "Póster del mapa mundi", "map", { decor: true, max: 1 }],
    ["map_treasure", "Treasure map", "Mapa del tesoro", "map", { unlocks: "treasure", max: 1 }],
    ["map_stars", "Star chart", "Mapa de estrellas", "map", { unlocks: "stars", max: 1 }],
    ["map_sea", "Old sea chart", "Carta náutica antigua", "map", { decor: true, max: 1 }],
    ["map_atlas", "Pocket atlas", "Atlas de bolsillo", "map", { max: 1 }]
  ].map(([id, en, es, cat, extra]) => {
    const it = { id, en, es, cat, noPlace: true, life: "shops", ...extra };
    if (it.noPlace === undefined || it.noPlace === false) delete it.noPlace; // finishes and wear use the existing wardrobe/house flows
    if (it.max === undefined && !it.finish && !it.slot) it.max = 99; // consumables
    return it;
  });
  // Each new good also carries its village price: the main shop lists the wear, pet and home tabs by category, and the
  // new dresses, scarves and finishes show up there too (they must keep those categories for the wardrobe and the house).
  function addGoods() {
    const C = CAT();
    if (!C || !C.items) return;
    const have = new Set(C.items.map((it) => it.id));
    for (const g of GOODS) {
      if (g.price === undefined) for (const sh of SHOPS) { const hit = [...sh.stock, ...sh.pool].find(([id]) => id === g.id); if (hit) { g.price = hit[1]; break; } }
      if (!have.has(g.id)) C.items.push(g);
    }
  }
  const item = (id) => (CAT() && CAT().items.find((it) => it.id === id)) || null;

  /* ---------- shops ----------
     stock: [itemId, price, perDay?] (perDay: limited stock, sells out). pool: [itemId, price] daily-special candidates.
     hours: [open, close) local hours. closed: weekdays (0 Sunday). */
  const SHOPS = [
    { id: "cafe", island: "en", en: "Clover Café", es: "Café Trébol", keeper: { id: "hazel", name: "Hazel", en: "the baker hedgehog", es: "la erizo panadera" },
      hours: [7, 21], closed: [],
      hello: [["Fresh from the oven! Something for you and your companion?", "¡Recién salido del horno! ¿Algo para ti y tu compañero?"],
        ["The muffins are still warm today.", "Hoy los panquecitos siguen calientitos."], ["Sit anywhere you like, friend.", "Siéntate donde quieras, amistad."]],
      stock: [["cafe_cookie", 8, 8], ["cafe_muffin", 9, 6], ["cafe_lemonade", 8], ["cafe_sandwich", 16, 4]],
      pool: [["cafe_cocoa", 10], ["cafe_pie", 18], ["cafe_sandwich", 16]] },
    { id: "hardware", island: "en", en: "Bolt & Bucket Hardware", es: "Ferretería Tornillo y Cubeta", keeper: { id: "gus", name: "Gus", en: "the handy beaver", es: "el castor mañoso" },
      hours: [8, 18], closed: [0],
      hello: [["Need a tool? Every tool opens a new job on your island.", "¿Necesitas una herramienta? Cada una abre algo nuevo en tu isla."],
        ["Measure twice, buy once!", "¡Mide dos veces y compra una!"], ["Mind the nails on the floor.", "Cuidado con los clavos del piso."]],
      stock: [["watering_can_big", 180], ["shovel", 150], ["bug_net", 140], ["golden_rod", 420], ["toolbox", 120], ["rod", 150]],
      pool: [["paint_can", 90], ["toolbox", 120], ["bug_net", 140]] },
    { id: "furniture", island: "en", en: "Oak & Thread Furniture", es: "Muebles Roble e Hilo", keeper: { id: "mabel", name: "Mabel", en: "the upholsterer goose", es: "la gansa tapicera" },
      hours: [10, 19], closed: [0],
      hello: [["Try the armchair, it was made for napping.", "Prueba el sillón, está hecho para siestas."],
        ["A new wallpaper changes everything.", "Un papel tapiz nuevo lo cambia todo."], ["Everything here is built to last.", "Todo aquí está hecho para durar."]],
      stock: [["sofa", 210], ["armchair", 125], ["table", 75], ["bookshelf", 155], ["floorlamp", 90], ["dresser", 145], ["beanbag", 95], ["rug", 80],
        ["wall_peach", 65], ["wall_cream", 65], ["floor_oak", 95]],
      pool: [["wall_rose", 65], ["floor_slate", 95], ["desk", 160], ["clock", 85], ["pondrug", 90]] },
    { id: "petshop", island: "en", en: "Paws Corner Pet Shop", es: "Tienda de Mascotas Rincón de Patitas", keeper: { id: "pip", name: "Biscuit", en: "the cheerful corgi", es: "el corgi alegre" },
      hours: [9, 19], closed: [],
      hello: [["Your companion deserves a treat today!", "¡Tu compañero merece un premio hoy!"],
        ["Squeak squeak! Sorry, I was testing the balls.", "¡Cuic, cuic! Perdón, probaba las pelotas."], ["A cozy cushion makes a happy friend.", "Un cojín cómodo hace un amigo feliz."]],
      stock: [["treat_crunchy", 8, 10], ["toy_ball", 30], ["toy_rope", 25], ["pet_cushion", 70], ["bowl", 30], ["bigbowl", 90], ["pbow", 25], ["pglasses", 40]],
      pool: [["treat_deluxe", 18], ["toy_feather", 35], ["pet_brush", 40], ["ptophat", 60], ["pbag", 70]] },
    { id: "panaderia", island: "es", en: "La Concha Dorada Bakery", es: "Panadería La Concha Dorada", keeper: { id: "lupita", name: "Doña Lupita", en: "the baker", es: "la panadera" },
      hours: [6, 15], closed: [],
      hello: [["¡Buenos días! The conchas just came out.", "¡Buenos días! Las conchas acaban de salir."],
        ["Take a tray and the tongs, mija.", "Agarra charola y pinzas, mija."], ["Today's bread smells like cinnamon.", "El pan de hoy huele a canela."]],
      stock: [["pan_concha", 8, 8], ["pan_bolillo", 8, 10], ["pan_oreja", 9, 6], ["pan_polvoron", 8, 6]],
      pool: [["pan_cuerno", 9], ["pan_rosca", 17], ["pan_concha", 8]] },
    { id: "floreria", island: "es", en: "Flor de Mayo Florist", es: "Florería Flor de Mayo", keeper: { id: "rosa", name: "Rosa", en: "the florist", es: "la florista" },
      hours: [9, 19], closed: [1],
      hello: [["Flowers say what words can't.", "Las flores dicen lo que las palabras no."],
        ["The marigolds are bright today.", "Hoy el cempasúchil está brillante."], ["Who are the flowers for?", "¿Para quién son las flores?"]],
      stock: [["bouquet_roses", 30, 5], ["bouquet_daisies", 20, 6], ["tulip", 6], ["marigold", 5], ["sunflower_cut", 5], ["sunflower", 15], ["flowerbed", 25]],
      pool: [["bouquet_alcatraz", 35], ["flower_crown_kit", 28], ["cherry", 120], ["crown", 50]] },
    { id: "boutique", island: "es", en: "Hilos y Listones Boutique", es: "Boutique Hilos y Listones", keeper: { id: "valeria", name: "Valeria", en: "the dressmaker", es: "la modista" },
      hours: [10, 20], closed: [0],
      hello: [["That color looks lovely on you!", "¡Ese color se te ve precioso!"],
        ["The fitting room is right over there.", "El probador está por allá."], ["I sewed the new dresses myself.", "Yo misma cosí los vestidos nuevos."]],
      stock: [["dye_rose", 30], ["dye_coral", 30], ["dye_cream", 30], ["sunhat", 60], ["beanie", 40], ["bow", 30], ["glasses", 45], ["scarf_rose", 22]],
      pool: [["dye_berry", 30], ["scarf_lilac", 22], ["crown", 50], ["backpack", 80], ["dye_mint", 25]] },
    { id: "mercado", island: "es", en: "Mercado del Sol", es: "Mercado del Sol", keeper: { id: "chuy", name: "Don Memo", en: "the market vendor", es: "el marchante" },
      hours: [7, 16], closed: [],
      hello: [["¿Qué le damos? Everything is fresh today.", "¿Qué le damos? Todo está fresco hoy."],
        ["Taste a slice of mango, it's on the house.", "Pruebe una rebanada de mango, es cortesía."], ["Chiles, cilantro, tomatillos: all here.", "Chiles, cilantro, tomatillos: todo aquí."]],
      stock: [["chile", 3, 12], ["cilantro", 3, 12], ["tomato", 3, 12], ["tomatillo", 3, 10], ["corn", 3, 12], ["beans", 3, 10], ["nopal", 4, 8],
        ["spice_canela", 6], ["spice_oregano", 5], ["spice_comino", 5], ["spice_piloncillo", 6]],
      pool: [["vanilla", 12], ["mango", 5], ["cacao_pod", 8], ["spice_achiote", 6], ["prickly_pear", 5]] },
    { id: "souvenirs", island: "geo", en: "Postcards & Pins Souvenirs", es: "Recuerdos Postales y Pines", keeper: { id: "marco", name: "Marco", en: "the traveling stork", es: "la cigüeña viajera" },
      hours: [9, 21], closed: [],
      hello: [["Every souvenir has a trip behind it.", "Cada recuerdo tiene un viaje detrás."],
        ["I flew past that pyramid last spring!", "¡Pasé volando junto a esa pirámide la primavera pasada!"], ["Postcards for your friends?", "¿Postales para tus amistades?"]],
      stock: [["souv_postcards", 12], ["souv_flags", 45], ["souv_globe", 90], ["souv_snowglobe", 40]],
      pool: [["souv_tower", 120], ["souv_pyramid", 120], ["souv_bridge", 120], ["souv_clock_tower", 120]] },
    { id: "maps", island: "geo", en: "Compass Rose Maps", es: "Mapas Rosa de los Vientos", keeper: { id: "ines", name: "Vera", en: "the cartographer owl", es: "la búho cartógrafa" },
      hours: [10, 18], closed: [0],
      hello: [["North is up, adventure is everywhere.", "El norte está arriba; la aventura, en todas partes."],
        ["I drew this chart by candlelight.", "Dibujé este mapa a la luz de una vela."], ["Looking for somewhere in particular?", "¿Buscas algún lugar en especial?"]],
      stock: [["map_world", 80], ["map_atlas", 35], ["map_treasure", 150], ["map_stars", 110]],
      pool: [["map_sea", 95], ["souv_globe", 90], ["map_atlas", 35]] }
  ];
  const shop = (id) => SHOPS.find((s) => s.id === id) || null;
  addGoods();

  /* ---------- dates and seeds ---------- */
  const dnum = (key) => Date.parse(key + "T00:00:00Z") / 86400000;
  const weekday = (key) => new Date(dnum(key) * 86400000).getUTCDay();
  function seed(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(str) { let a = seed(str); return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const SPECIAL_OFF = 0.25, SPECIAL_LEFT = 3, FRIEND = [[12, 15], [5, 10]], MAX_OFF = 40; // % off at most, special and friend together

  /* ---------- the pure engine ---------- */
  function state(life, date) {
    const s = (life.shops ||= { visits: {}, last: {}, day: date, sold: {} });
    s.visits ||= {}; s.last ||= {}; s.sold ||= {};
    if (s.day !== date) { s.day = date; s.sold = {}; } // limited stock and specials restock at local midnight
    return s;
  }
  function specials(id, date) {
    const sh = shop(id);
    if (!sh || !sh.pool || !sh.pool.length) return [];
    const r = rng(date + ":" + id), pool = sh.pool.filter(([iid]) => !sh.stock.some(([sid]) => sid === iid)).slice();
    const fallback = sh.pool.slice(), from = pool.length >= 2 ? pool : fallback, out = [];
    const want = Math.min(2, from.length);
    while (out.length < want) {
      const [iid, price] = from.splice(Math.floor(r() * from.length), 1)[0];
      out.push({ id: iid, base: price });
    }
    return out;
  }
  function hours(id) { const sh = shop(id); return sh ? { opens: sh.hours[0], closes: sh.hours[1], closed: sh.closed.slice() } : null; }
  // "" when open; else why it's closed.
  function closedWhy(eco, id, date, hour, taxesLate) {
    const sh = shop(id);
    if (!sh) return "unknown";
    if (taxesLate) return "taxes";
    if (sh.closed.includes(weekday(date))) return weekday(date) === 0 ? "sunday" : "dayoff";
    if (hour < sh.hours[0] || hour >= sh.hours[1]) return "closed";
    return "";
  }
  const visits = (life, id) => ((life.shops && life.shops.visits) || {})[id] || 0;
  // Villager friendship (Opus N1, life/npc.js) can unlock a bigger discount: the best of the two counts, they don't stack.
  const npcOff = (id) => { try { const d = Number(root.POCO_LIFE_NPC?.discount?.(id)) || 0; return Math.round(Math.max(0, Math.min(0.5, d)) * 100); } catch (err) { return 0; } };
  const friendOff = (life, id) => { const v = visits(life, id); const f = FRIEND.find(([n]) => v >= n); return Math.max(f ? f[1] : 0, npcOff(id)); };
  const owned = (eco, iid) => (eco.inv && eco.inv[iid]) || 0;
  const maxOf = (it) => (it.finish || it.slot) ? (it.max || 1) : (it.max || 1);
  // One line of the shop's stock for today.
  function line(life, eco, id, iid, date, hour, taxesLate) {
    const sh = shop(id), it = item(iid);
    if (!sh || !it) return null;
    const reg = sh.stock.find(([sid]) => sid === iid), sp = specials(id, date).find((x) => x.id === iid);
    if (!reg && !sp) return null;
    const s = state(life, date), sold = ((s.sold[id] || {})[iid]) || 0;
    const base = sp ? sp.base : reg[1], perDay = sp ? SPECIAL_LEFT : reg[2] || null;
    const fo = friendOff(life, id), offPct = Math.min(MAX_OFF, sp ? Math.round(SPECIAL_OFF * 100) + fo : fo);
    const price = Math.max(1, Math.round(base * (1 - offPct / 100)));
    const left = perDay ? Math.max(0, perDay - sold) : null;
    let why = closedWhy(eco, id, date, hour, taxesLate);
    if (!why && left === 0) why = "soldout";
    if (!why && it.needs && !owned(eco, it.needs)) why = "needs";
    if (!why && owned(eco, iid) >= maxOf(it)) why = "owned";
    if (!why && (eco.carrots || 0) < price) why = "carrots";
    return { id: iid, en: it.en, es: it.es, cat: it.cat, price, base, off: offPct, special: !!sp, left, soldOut: left === 0, why, owned: owned(eco, iid),
      feeds: it.feeds || 0, unlocks: it.unlocks || null, gift: !!it.gift, needs: it.needs || null };
  }
  function stock(life, eco, id, date, hour, taxesLate) {
    const sh = shop(id);
    if (!sh) return [];
    const ids = specials(id, date).map((x) => x.id).concat(sh.stock.map(([iid]) => iid)).filter((v, i, a) => a.indexOf(v) === i);
    return ids.map((iid) => line(life, eco, id, iid, date, hour, taxesLate)).filter(Boolean);
  }
  function view(life, eco, id, date, hour, taxesLate) {
    const sh = shop(id);
    if (!sh) return null;
    const why = closedWhy(eco, id, date, hour, taxesLate), hello = sh.hello[seed(date + id) % sh.hello.length];
    return { id: sh.id, island: sh.island, en: sh.en, es: sh.es, keeper: { ...sh.keeper }, opens: sh.hours[0], closes: sh.hours[1], closedDays: sh.closed.slice(),
      open: !why, why, visits: visits(life, id), friend: friendOff(life, id), greeting: { en: hello[0], es: hello[1] },
      stock: stock(life, eco, id, date, hour, taxesLate) };
  }
  // A visit counts once a local day, only while the shop is open.
  function visit(life, eco, id, date, hour, taxesLate) {
    if (!shop(id) || closedWhy(eco, id, date, hour, taxesLate)) return false;
    const s = state(life, date);
    if (s.last[id] === date) return false;
    s.last[id] = date; s.visits[id] = (s.visits[id] || 0) + 1;
    return true;
  }
  function buy(life, eco, id, iid, date, hour, taxesLate) {
    const l = line(life, eco, id, iid, date, hour, taxesLate);
    if (!l) return { ok: false, why: "unknown", price: 0 };
    if (l.why) return { ok: false, why: l.why, price: l.price };
    const s = state(life, date);
    eco.carrots -= l.price;
    eco.inv ||= {};
    eco.inv[iid] = (eco.inv[iid] || 0) + 1;
    (s.sold[id] ||= {})[iid] = ((s.sold[id] || {})[iid] || 0) + 1;
    if (s.last[id] !== date) { s.last[id] = date; s.visits[id] = (s.visits[id] || 0) + 1; } // buying is a visit
    return { ok: true, why: "", price: l.price };
  }
  // Share a snack with the active companion: like the kitchen's dishes, at most a full 7-day bowl.
  const MAX_DAYS = 7;
  function plate(eco, iid, date) {
    const it = item(iid), H = root.POCO_HUNGER, P = eco.pets, pet = P && P.owned && P.owned.find((p) => p.id === P.active);
    if (!it || !it.feeds || !(owned(eco, iid) > 0) || !pet || !H || !root.POCO_PETS) return 0;
    const st = root.POCO_PETS.mood(pet, date);
    if (st.dead) return 0;
    return Math.max(0, Math.min(it.feeds, MAX_DAYS - st.reserve + (st.missed ? 1 : 0)));
  }
  function feed(eco, iid, date) {
    const days = plate(eco, iid, date);
    if (!days) return 0;
    const H = root.POCO_HUNGER, it = item(iid), pet = eco.pets.owned.find((p) => p.id === eco.pets.active), st = root.POCO_PETS.mood(pet, date);
    pet.through = H.add(st.missed ? date : pet.through, days - (st.missed ? 1 : 0));
    if (!--eco.inv[iid]) delete eco.inv[iid];
    if (pet.lastMeal !== date) {
      pet.lastMeal = date;
      eco.diary?.push({ id: pet.id, pet: pet.id, date, en: `We shared a ${it.en.toLowerCase()}. Yum!`, es: `Compartimos ${it.es.toLowerCase()}. ¡Qué rico!` });
    }
    return days;
  }
  const tools = (eco) => GOODS.filter((g) => g.cat === "tool").map((g) => ({ id: g.id, en: g.en, es: g.es, unlocks: g.unlocks, owned: !!owned(eco, g.id) }));
  const core = { SHOPS, GOODS, shop, item, specials, hours, closedWhy, visits, friendOff, line, stock, view, visit, buy, plate, feed, tools, weekday, state, addGoods, SPECIAL_OFF, SPECIAL_LEFT, FRIEND, MAX_OFF };

  /* ---------- app layer ---------- */
  const listeners = [];
  function fire(type, id, iid) {
    const ev = { type, shop: id, item: iid || null };
    for (const fn of listeners) { try { fn(ev); } catch (err) { console.error(err); } }
    try { root.dispatchEvent?.(new CustomEvent("poco:shop", { detail: ev })); } catch (err) { /* no DOM */ }
  }
  const APP = () => root.POCO_APP;
  function live() {
    const app = APP();
    if (!app || !app.S) return null;
    const S = app.S;
    S.life ||= {};
    return { life: S.life, eco: app.ECO(), date: app.today(), hour: new Date().getHours(), late: !!(root.POCO_JOBS && root.POCO_JOBS.locked && root.POCO_JOBS.locked()) };
  }
  const run = (fn) => { const x = live(); return x ? fn(x) : null; };

  /* ---------- the shop sheet ---------- */
  const T = (en, es) => (APP() && APP().bi ? APP().bi(en, es) : en);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const ampm = (h) => (h === 0 ? "12 am" : h < 12 ? h + " am" : h === 12 ? "12 pm" : h - 12 + " pm");
  const DAYS = [["Sundays", "domingos"], ["Mondays", "lunes"]];
  const WHY = {
    closed: (v) => [`Closed now. Open ${ampm(v.opens)} to ${ampm(v.closes)}.`, `Cerrado ahora. Abre de ${ampm(v.opens)} a ${ampm(v.closes)}.`],
    sunday: () => ["Closed on Sundays. Come back tomorrow!", "Cerrado los domingos. ¡Vuelve mañana!"],
    dayoff: (v) => [`Closed on ${v.closedDays.map((d) => (DAYS[d] || DAYS[0])[0]).join(", ")}.`, `Cerrado los ${v.closedDays.map((d) => (DAYS[d] || DAYS[0])[1]).join(", ")}.`],
    taxes: () => ["Closed until your taxes are paid.", "Cerrado hasta que pagues tus impuestos."]
  };
  const BTN = { soldout: ["Sold out", "Agotado"], owned: ["You have it", "Ya lo tienes"], carrots: ["Not enough carrots", "Faltan zanahorias"],
    needs: ["Needs the fishing rod", "Necesitas la caña"], closed: ["Closed", "Cerrado"], sunday: ["Closed", "Cerrado"], dayoff: ["Closed", "Cerrado"], taxes: ["Closed", "Cerrado"] };
  const carrotIcon = () => (APP() && APP().carrot) || "";
  // Art comes later for most new goods: until then a lettered tile in the category's colour stands in.
  const thumb = (id) => { const it = item(id) || {}; return `<span class="lshop-art" data-cat="${esc(it.cat || "")}" data-l="${esc((it.en || id).charAt(0))}"><img src="art/items/${id}.png" alt="" onerror="this.remove()"></span>`; };
  function sheetHTML(v, eco) {
    const sh = shop(v.id), status = v.open ? T(`Open until ${ampm(v.closes)}`, `Abierto hasta las ${ampm(v.closes)}`) : T(...WHY[v.why](v));
    const friend = v.friend ? `<span class="lshop-friend">${T(`Friend of ${sh.keeper.name}: ${v.friend}% off`, `Amistad de ${sh.keeper.name}: ${v.friend}% menos`)}</span>` : "";
    const goods = v.stock.map((g) => {
      const label = g.why ? T(...(BTN[g.why] || BTN.closed)) : T("Buy", "Comprar");
      const tag = g.special ? `<b class="lshop-tag">${T("Today's special", "Especial de hoy")}</b>` : "";
      const left = g.left !== null ? `<small class="lshop-left">${g.left ? T(`${g.left} left today`, `Quedan ${g.left} hoy`) : T("Sold out today", "Agotado hoy")}</small>` : "";
      const what = g.feeds ? T(`Feeds your companion ${g.feeds === 1 ? "1 day" : g.feeds + " days"}`, `Alimenta a tu compañero ${g.feeds === 1 ? "1 día" : g.feeds + " días"}`)
        : g.unlocks ? T("A new thing to do on your island", "Algo nuevo que hacer en tu isla") : g.gift ? T("A nice gift", "Un buen regalo") : "";
      const price = g.price !== g.base ? `<s>${g.base}</s> ${g.price}` : g.price;
      return `<li class="lshop-good${g.special ? " special" : ""}${g.soldOut ? " soldout" : ""}" data-item="${g.id}">${thumb(g.id)}
        <div><span class="lshop-name">${T(esc(g.en), esc(g.es))}</span>${tag}${what ? `<small>${what}</small>` : ""}${left}${g.owned ? `<small>${T(`You have ${g.owned}`, `Tienes ${g.owned}`)}</small>` : ""}</div>
        <button data-shop-buy="${g.id}" ${g.why ? "disabled" : ""}>${label} <span class="lshop-price">${carrotIcon()}${price}</span></button></li>`;
    }).join("");
    const snacks = Object.keys(eco.inv || {}).filter((iid) => eco.inv[iid] > 0 && (item(iid) || {}).feeds && (item(iid) || {}).life === "shops");
    const share = snacks.length && v.open ? `<div class="lshop-share">${snacks.map((iid) => `<button data-shop-feed="${iid}">${T(`Share ${item(iid).en.toLowerCase()} with your companion`, `Compartir ${item(iid).es.toLowerCase()} con tu compañero`)} · ×${eco.inv[iid]}</button>`).join("")}</div>` : "";
    return `<header class="lshop-head"><div><h2>${T(esc(v.en), esc(v.es))}</h2><small class="lshop-hours">${status}</small>${friend}</div>
        <span class="lshop-wallet">${carrotIcon()}<b>${eco.carrots || 0}</b></span></header>
      <p class="lshop-keeper"><b>${esc(sh.keeper.name)}</b> <small>${T(sh.keeper.en, sh.keeper.es)}</small><br>${v.open ? T(esc(v.greeting.en), esc(v.greeting.es)) : v.why === "taxes" ? T("I can't sell anything until the tax collector is paid. Sorry!", "No puedo venderte nada hasta que pagues al cobrador. ¡Perdón!") : T("Sorry, we're closed. See you soon!", "Perdón, está cerrado. ¡Nos vemos pronto!")}</p>
      ${v.open ? `<ul class="lshop-goods">${goods}</ul>${share}` : `<ul class="lshop-goods closed">${goods}</ul>`}`;
  }
  let sheet = null;
  function close() { if (sheet) { if (sheet.open) sheet.close(); sheet.remove(); } sheet = null; } // gone now, not on the close event
  function open(id) {
    if (!shop(id) || typeof document === "undefined") return null;
    const x = live();
    if (!x) return null;
    if (visit(x.life, x.eco, id, x.date, x.hour, x.late)) { APP().save?.(); fire("visit", id); }
    close();
    const d = document.createElement("dialog");
    d.className = "lshop";
    d.setAttribute("aria-label", T(shop(id).en, shop(id).es));
    const draw = () => {
      const y = live();
      d.innerHTML = `<form method="dialog" class="lshop-close"><button aria-label="${T("Close", "Cerrar")}">×</button></form>${sheetHTML(view(y.life, y.eco, id, y.date, y.hour, y.late), y.eco)}`;
    };
    draw();
    d.addEventListener("click", (ev) => {
      const b = ev.target.closest("button[data-shop-buy], button[data-shop-feed]");
      if (!b || b.disabled) return;
      if (b.dataset.shopBuy) {
        const r = API.buy(id, b.dataset.shopBuy);
        if (r.ok) APP().toast?.(T(`You bought ${item(b.dataset.shopBuy).en.toLowerCase()}!`, `¡Compraste ${item(b.dataset.shopBuy).es.toLowerCase()}!`));
      } else {
        const n = API.feed(b.dataset.shopFeed);
        if (n) APP().toast?.(T(`Yum! Fed for ${n === 1 ? "a day" : n + " days"}.`, `¡Qué rico! Comida para ${n === 1 ? "un día" : n + " días"}.`));
        else APP().toast?.(T("Your companion's bowl is already full.", "El tazón de tu compañero ya está lleno."));
      }
      draw();
    });
    d.addEventListener("close", () => { d.remove(); if (sheet === d) sheet = null; });
    document.body.append(d);
    d.showModal();
    sheet = d;
    return d;
  }

  const API = {
    core, open, close,
    list: (island) => run((x) => SHOPS.filter((s) => !island || s.island === island).map((s) => { const v = view(x.life, x.eco, s.id, x.date, x.hour, x.late);
      return { id: v.id, island: v.island, en: v.en, es: v.es, keeper: v.keeper, open: v.open, why: v.why, opens: v.opens, closes: v.closes, hours: hours(s.id) }; })) || [],
    view: (id) => run((x) => view(x.life, x.eco, id, x.date, x.hour, x.late)),
    isOpen: (id) => !!run((x) => !closedWhy(x.eco, id, x.date, x.hour, x.late)),
    why: (id, iid) => run((x) => { const l = line(x.life, x.eco, id, iid, x.date, x.hour, x.late); return l ? l.why : "unknown"; }) ?? "unknown",
    buy(id, iid) {
      const r = run((x) => buy(x.life, x.eco, id, iid, x.date, x.hour, x.late)) || { ok: false, why: "unknown", price: 0 };
      if (r.ok) { APP().save?.(); fire("buy", id, iid); try { root.MISSIONS?.note?.("shop"); } catch (err) { /* missions optional */ } } // MISSION HOOK: bought in a village shop
      return r;
    },
    feed(iid) { const n = run((x) => feed(x.eco, iid, x.date)) || 0; if (n) { APP().save?.(); fire("feed", null, iid); } return n; },
    has: (iid) => !!run((x) => owned(x.eco, iid) > 0),
    tools: () => run((x) => tools(x.eco)) || tools({}),
    visits: (id) => run((x) => visits(x.life, id)) || 0,
    onChange(fn) { listeners.push(fn); return () => { const i = listeners.indexOf(fn); if (i >= 0) listeners.splice(i, 1); }; }
  };
  root.POCO_LIFE_SHOPS = API;
  if (typeof module !== "undefined") module.exports = API;
})();
