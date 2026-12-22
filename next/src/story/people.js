/* Everybody who lives on the islands. The ids are the ones saved in S.life.npc.people since v90: never change one.
     [id, model (art3d/actors), name, what they do (en, es), temper, birthday, loves, likes, dislikes, where they are, more]
   Where: "morning 5-12 / afternoon 12-18 / evening 18-22 / night 22-5", spot names of the place; a part of the day left out or "-"
   means at home. "a|b" = one or the other, day by day. "~" in front: sits there (a bench). */
const E = (side, rows) => rows.map(([id, model, name, en, es, temper, birthday, loves, likes, dislikes, where, more]) => {
  const w = where.split("/").map((x) => x.trim()), day = {};
  ["morning", "afternoon", "evening", "night"].forEach((k, i) => { if (w[i] && w[i] !== "-") day[k] = w[i].split("|").map((s) => (s[0] === "~" ? { spot: s.slice(1), sit: true } : { spot: s })); });
  const list = (s) => (s ? s.split(" ") : []);
  return { id, model, name, side, role: { en, es }, temper, birthday, loves: list(loves), likes: list(likes), dislikes: list(dislikes), day, ...more };
});

export const PEOPLE = [
  ...E("en", [
    ["guide_bunny", "guide_bunny", "Clover", "Guide", "Guía", "curious", "03-20", "strawberry", "dish_herb_tea tulip", "chile", "guide/guide/guide/guide", { guide: true }],
    ["en-bun", "bun", "Bun", "Baker", "Panadera", "cheerful", "02-11", "dish_berry_jam", "honey orange milk", "nopal", "shore_b/green/-/-"],
    ["en-dash", "dash", "Dash", "Mail carrier", "Cartero", "cheerful", "04-02", "dish_fruit_cup", "apple dish_hot_chocolate", "", "mailbox/home1|home2/mailbox/-"],
    ["en-pip", "pip", "Pip", "Tag champion", "Campeón de las traes", "cheerful", "06-14", "dish_berry_pie", "strawberry mango", "dish_nopal_salad", "swing/green/-/-"],
    ["en-dot", "dot", "Dot", "Captain of recess", "Capitana del recreo", "curious", "06-30", "dish_mango_smoothie", "orange dish_flan", "", "tree/swing/-/-"],
    ["en-skiff", "skiff", "Skiff", "Fisherman", "Pescador", "calm", "08-19", "golden_carp", "tilapia koi dish_mushroom_soup", "", "shore_a/~bench_pond/-/shore_a"],
    ["en-pearl", "pearl", "Pearl", "Teacher", "Maestra", "calm", "10-05", "dish_herb_tea", "apple tulip dish_honey_bread", "", "-/~bench_a/~bench_a/-"],
    ["en-oak", "oak", "Oak", "Boat builder", "Constructor de barcos", "calm", "11-22", "dish_pumpkin_pie", "honey corn", "", "~bench_a/~bench_b/~bench_b/-"],
    ["en-lyric", "lyric", "Lyric", "Guitarist", "Guitarrista", "cheerful", "05-09", "dish_bouquet", "blueberry dish_hot_chocolate", "", "-/stage/stage/-"],
    ["en-fern", "fern", "Fern", "Gardener", "Jardinera", "shy", "03-31", "sunflower_cut", "marigold tulip tomato", "", "home2/pond/-/-"],
    ["en-kite", "kite", "Kite", "Kite flyer", "Volador de papalotes", "curious", "09-17", "blueberry", "strawberry fluff", "", "beach_a/bench_hill/-/-"],
    ["en-wick", "wick", "Wick", "Lamp keeper", "Farolero", "grumpy", "12-28", "dish_mushroom_soup", "dish_herb_tea wool", "", "-/-/shore_b/shore_b"],
    ["en-dab", "dab", "Dab", "Painter", "Pintor", "curious", "07-23", "marigold", "orange sunflower_cut dish_fruit_cup", "", "beach_b/pond/bench_hill/-"],
    ["hazel", "hazel", "Hazel", "Café owner", "Dueña del café", "cheerful", "03-14", "dish_berry_pie dish_honey_bread", "strawberry blueberry honey dish", "chile", "shop_cafe/shop_cafe/shop_cafe/-", { shop: "cafe" }],
    ["gus", "gus", "Gus", "Handyman", "Carpintero", "grumpy", "07-02", "dish_corn_tortillas", "apple corn beans", "bouquet dish_bouquet", "hardware/hardware/-/-", { shop: "hardware" }],
    ["mabel", "mabel", "Mabel", "Upholsterer", "Tapicera", "calm", "10-21", "wool fluff", "tulip dish_herb_tea dish_flan", "", "furniture/furniture/-/-", { shop: "furniture" }],
    ["pip", "biscuit", "Biscuit", "Pet shop keeper", "Dueño de la tienda de mascotas", "cheerful", "05-30", "dish_pumpkin_pie", "pumpkin freshegg milk", "", "petshop/petshop/petshop/-", { shop: "petshop" }]
  ]),
  ...E("es", [
    ["guide_ajo", "guide_ajo", "Lirio", "Guide", "Guía", "cheerful", "02-02", "dish_elote", "corn tilapia", "", "guide/guide/guide/guide", { guide: true }],
    ["es_guitar", "nico", "Nico", "Vihuela player", "Vihuelista", "cheerful", "11-22", "dish_pozole", "dish_elote orange", "", "-/mariachi/mariachi/-"],
    ["es_trumpet", "ines", "Inés", "Trumpeter", "Trompetista", "cheerful", "01-21", "dish_salsa", "honey dish_tamales", "", "bells/mariachi/mariachi/-"],
    ["es_violin", "tono", "Toño", "Violinist", "Violinista", "shy", "09-30", "dish_flan", "mango dish_hot_chocolate", "", "-/canal/mariachi/-"],
    ["es_keeper", "lalo", "Lalo", "Goalkeeper", "Portero", "cheerful", "06-11", "dish_tamales", "orange dish_fruit_cup", "", "futbol/futbol/futbol/-"],
    ["es_striker", "pili", "Pili", "Striker", "Delantera", "curious", "07-07", "dish_elote", "mango dish_mango_smoothie", "", "-/futbol/futbol/-"],
    ["es_knitter", "licha", "Doña Licha", "Knitter", "Tejedora", "calm", "10-15", "wool", "dish_cafe_de_olla marigold", "", "~knitter/~knitter/-/-"],
    ["es_singer", "cata", "Doña Cata", "Singer", "Cantante", "curious", "05-10", "dish_hot_chocolate", "tulip vanilla dish_flan", "", "~singer/-/~singer/-"],
    ["es_elote", "beto", "Beto", "Corn vendor", "Elotero", "cheerful", "08-29", "corn", "chile milk", "", "-/elote/elote/-", { stand: true }],
    ["es_tamal", "luz", "Luz", "Tamal vendor", "Tamalera", "calm", "02-01", "dish_cafe_de_olla", "corn chile", "", "tamal/tamal/-/-", { stand: true }],
    ["es_caller", "chema", "Chema", "Lotería caller", "Gritón de la lotería", "cheerful", "12-19", "beans", "nopal dish_guacamole", "", "-/loteria/loteria/-", { stand: true }],
    ["es_player", "sol", "Sol", "Lotería player", "Jugadora de lotería", "curious", "06-21", "sunflower_cut", "beans prickly_pear", "", "-/loteria/loteria/-", { stand: true }],
    ["es_boatman", "chuy", "Chuy", "Boatman", "Trajinero", "calm", "04-26", "marigold", "dish_elote koi", "", "trajinera/trajinera/trajinera/-", { stand: true }],
    ["lupita", "lupita", "Doña Lupita", "Baker", "Panadera", "calm", "12-12", "dish_hot_chocolate dish_tamales", "corn cacao_pod vanilla dish", "koi", "panaderia/panaderia/panaderia/-", { shop: "panaderia" }],
    ["rosa", "rosa", "Rosa", "Florist", "Florista", "shy", "04-23", "marigold dish_bouquet", "tulip sunflower_cut produce", "", "floreria/floreria/-/-", { shop: "floreria" }],
    ["valeria", "valeria", "Valeria", "Dressmaker", "Modista", "curious", "09-08", "wool", "fluff tulip dish_mango_smoothie", "", "boutique/boutique/-/-", { shop: "boutique" }],
    ["chuy", "memo", "Don Memo", "Market vendor", "Vendedor del mercado", "cheerful", "08-15", "dish_elote dish_pozole", "produce chile tomatillo", "", "mercado/mercado/-/-", { shop: "mercado" }]
  ]),
  ...E("geo", [
    ["guide_parrot", "guide_parrot", "Atlas", "Guide", "", "curious", "05-22", "mango", "dish_fruit_cup corn", "", "guide/guide/guide/guide", { guide: true }],
    ["geo_snap", "click", "Click", "Photographer", "", "curious", "08-19", "dish_fruit_cup", "apple blueberry", "", "photo/balloon/photo/-"],
    ["geo_map", "fold", "Fold", "Map collector", "", "calm", "03-05", "dish_herb_tea", "orange honey", "", "fold/world/-/-"],
    ["geo_chef", "pop", "Pop", "Corn cook", "", "cheerful", "10-16", "corn", "dish_elote chile milk", "", "-/pop/pop/-"],
    ["geo_music", "waltz", "Waltz", "Accordionist", "", "cheerful", "05-06", "dish_berry_pie", "dish_hot_chocolate strawberry", "", "-/waltz/waltz/-"],
    ["geo_loom", "twill", "Twill", "Cloth trader", "", "calm", "02-24", "wool", "fluff marigold", "", "twill/twill/-/-"],
    ["geo_spice", "zest", "Zest", "Spice trader", "", "curious", "11-08", "vanilla", "chile coffee_cherry cilantro", "", "zest/zest/zest/-"],
    ["geo_master", "knot", "Knot", "Harbor master", "", "grumpy", "07-19", "dish_mushroom_soup", "tilapia dish_corn_tortillas", "", "flagpole/knot/knot/-"],
    ["geo_keeper", "flint", "Flint", "Lamp keeper", "", "calm", "12-03", "dish_cafe_de_olla", "honey dish_honey_bread", "", "-/-/shore/shore"],
    ["marco", "marco", "Marco", "Traveling stork", "", "curious", "06-21", "dish_cafe_de_olla", "coffee_cherry mango orange", "", "quiz/quiz/-/-", { shop: "souvenirs" }],
    ["ines", "vera", "Vera", "Cartographer", "", "calm", "11-03", "dish_herb_tea", "honey blueberry", "", "maps/maps/maps/-", { shop: "maps" }]
  ]),
  // Alba keeps the museum; she speaks the language of whoever visits, so she has no island of her own.
  { id: "owl_curator", model: "alba", name: "Alba", side: "", role: { en: "Museum keeper", es: "Encargada del museo" }, temper: "calm", birthday: "01-06", loves: ["dish_hot_chocolate"], likes: ["honey", "dish_herb_tea"], dislikes: [], day: {}, museum: true }
];
const by = new Map(PEOPLE.map((p) => [p.id, p]));
export const person = (id) => by.get(id) || null;
export const ofSide = (side) => PEOPLE.filter((p) => p.side === side);
export const guideOf = (side) => PEOPLE.find((p) => p.guide && p.side === side) || null;
/* Who asks favours: not the guides, the shops, the stands. */
export const helpers = (side) => ofSide(side).filter((p) => !p.guide && !p.shop && !p.stand);
export const phase = (h) => (h >= 5 && h < 12 ? "morning" : h >= 12 && h < 18 ? "afternoon" : h >= 18 && h < 22 ? "evening" : "night");
export const PORTRAIT = (id) => `art/people/${by.get(id)?.model || id}.webp`;
