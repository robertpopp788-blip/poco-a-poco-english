/* Personal island shop, paid for with carrots earned on the learning sides.
   Shared by app.js (shop, wardrobe, inventory) and world/world3d.js (placing, animations).
   Fields: id, en, es, cat, price, r = footprint radius (island units), use = what the companion does with it,
   anim = its own idle animation, max = how many she can own. The 3D model for item X is the node "item_X"
   in world/items.glb; wear items are "wear_X". See world/src/ISLAND_SPEC.md. */
window.ISLAND_CATALOG = {
  starter: [
    { uid: "quilt", id: "bed", x: -3.25, z: -2.75, rot: 0 },
    { uid: "light", id: "floorlamp", x: -4.25, z: -.75, rot: 0 },
    { uid: "tea", id: "table", x: 1.75, z: -.5, rot: 0 },
    { uid: "mat", id: "rug", x: 0, z: .25, rot: 0 }
  ],
  cats: [
    { id: "cozy", en: "Cozy things", es: "Cosas acogedoras" },
    { id: "home", en: "Furniture", es: "Muebles" },
    { id: "fun", en: "Fun", es: "Diversión" },
    { id: "garden", en: "Garden", es: "Jardín" },
    { id: "farm", en: "Farm", es: "Granja" },
    { id: "wear", en: "Clothes", es: "Ropa" },
    { id: "pet", en: "For your companion", es: "Para tu compañero" },
    { id: "land", en: "Bigger island", es: "Isla más grande" }
  ],
  items: [
    // cozy things
    { id: "bench", en: "Bench", es: "Banca", cat: "cozy", price: 40, r: 0.9, use: "sit", anim: "none", max: 4 },
    { id: "picnic", en: "Picnic blanket", es: "Mantel de picnic", cat: "cozy", price: 60, r: 0.9, use: "sit", anim: "none", max: 3 },
    { id: "lantern", en: "Lantern", es: "Farol", cat: "cozy", price: 35, r: 0.4, use: "look", anim: "glow", max: 8 },
    { id: "banner", en: "Papel picado banner", es: "Banderitas de papel picado", cat: "cozy", price: 50, r: 1.0, use: "dance", anim: "sway", max: 4 },
    { id: "umbrella", en: "Beach umbrella", es: "Sombrilla", cat: "cozy", price: 70, r: 0.9, use: "sit", anim: "none", max: 3 },
    { id: "campfire", en: "Campfire", es: "Fogata", cat: "cozy", price: 120, r: 0.8, use: "sit", anim: "flicker", max: 2 },
    { id: "hammock", en: "Hammock", es: "Hamaca", cat: "cozy", price: 150, r: 1.2, use: "sleep", anim: "sway", max: 2 },
    { id: "mailbox", en: "Mailbox", es: "Buzón", cat: "cozy", price: 80, r: 0.4, use: "look", anim: "none", max: 1 },
    { id: "fountain", en: "Fountain", es: "Fuente", cat: "cozy", price: 300, r: 1.1, use: "splash", anim: "bob", max: 1 },
    // Furniture. Rugs share the floor with solid items. Hangings have their own wall space.
    { id: "bed", en: "Berry quilt bed", es: "Cama de fresas", cat: "home", price: 170, r: 1.32, use: "sleep", anim: "none", max: 2 },
    { id: "skybed", en: "Cloud bed", es: "Cama de nubes", cat: "home", price: 190, r: 1.32, use: "sleep", anim: "none", max: 2 },
    { id: "sofa", en: "Mint sofa", es: "Sofá de menta", cat: "home", price: 210, r: 1.32, use: "sit", seat: .67, anim: "none", max: 2 },
    { id: "armchair", en: "Rose armchair", es: "Sillón rosa", cat: "home", price: 125, r: .85, use: "sit", seat: .67, anim: "none", max: 4 },
    { id: "table", en: "Tea table", es: "Mesita de té", cat: "home", price: 75, r: .68, anim: "none", max: 3 },
    { id: "bookshelf", en: "Story shelf", es: "Librero de cuentos", cat: "home", price: 155, r: .97, use: "read", anim: "none", max: 3 },
    { id: "plantpot", en: "Potted fern", es: "Helecho en maceta", cat: "home", price: 45, r: .57, anim: "none", max: 6 },
    { id: "floorlamp", en: "Honey lamp", es: "Lámpara de miel", cat: "home", price: 90, r: .5, anim: "glow", max: 4 },
    { id: "desk", en: "Drawing desk", es: "Escritorio de dibujo", cat: "home", price: 160, r: 1.12, anim: "none", max: 2 },
    { id: "rug", en: "Daisy rug", es: "Tapete de margarita", cat: "home", price: 80, r: 1.55, rug: true, anim: "none", max: 3 },
    { id: "pondrug", en: "Water lily rug", es: "Tapete de nenúfar", cat: "home", price: 90, r: 1.55, rug: true, anim: "none", max: 3 },
    { id: "picture", en: "Mountain print", es: "Cuadro de montañas", cat: "home", price: 55, r: .8, hang: true, anim: "none", max: 3 },
    { id: "portrait_flower", en: "Flower print", es: "Cuadro de flor", cat: "home", price: 40, r: .6, hang: true, anim: "none", max: 3 },
    { id: "clock", en: "Wall clock", es: "Reloj de pared", cat: "home", price: 85, r: .61, hang: true, anim: "none", max: 2 },
    { id: "fridge", en: "Mint fridge", es: "Refrigerador de menta", cat: "home", price: 240, r: .88, anim: "none", max: 1 },
    { id: "stove", en: "Little stove", es: "Estufita", cat: "home", price: 205, r: .88, anim: "none", max: 1 },
    { id: "aquarium", en: "Aquarium", es: "Pecera", cat: "home", price: 300, r: .94, anim: "bob", max: 2 },
    { id: "beanbag", en: "Lavender bean bag", es: "Puf de lavanda", cat: "home", price: 95, r: .86, use: "sit", seat: .69, anim: "none", max: 3 },
    { id: "dresser", en: "Peach dresser", es: "Cómoda de durazno", cat: "home", price: 145, r: .99, anim: "none", max: 2 },
    { id: "toybox", en: "Toy box", es: "Baúl de juguetes", cat: "home", price: 65, r: .81, anim: "none", max: 3 },
    { id: "wall_mint", en: "Mint wallpaper", es: "Papel tapiz de menta", cat: "home", price: 65, finish: "wall", color: "#9dddc9" },
    { id: "wall_lilac", en: "Lilac wallpaper", es: "Papel tapiz lila", cat: "home", price: 65, finish: "wall", color: "#c7b6ed" },
    { id: "wall_sky", en: "Sky wallpaper", es: "Papel tapiz celeste", cat: "home", price: 65, finish: "wall", color: "#a1cef3" },
    { id: "floor_walnut", en: "Walnut floor", es: "Piso de nogal", cat: "home", price: 95, finish: "floor", color: "#ac6a53" },
    { id: "floor_birch", en: "Birch floor", es: "Piso de abedul", cat: "home", price: 95, finish: "floor", color: "#ffdfa7" },
    { id: "floor_rose", en: "Rosewood floor", es: "Piso rosado", cat: "home", price: 95, finish: "floor", color: "#e7a093" },
    // fun
    { id: "kite", en: "Kite", es: "Papalote", cat: "fun", price: 90, r: 0.5, use: "play", anim: "sway", max: 2 },
    { id: "swing", en: "Swing", es: "Columpio", cat: "fun", price: 180, r: 1.0, use: "swing", anim: "none", max: 2 },
    { id: "trampoline", en: "Trampoline", es: "Trampolín", cat: "fun", price: 200, r: 1.1, use: "bounce", anim: "none", max: 1 },
    { id: "slide", en: "Slide", es: "Resbaladilla", cat: "fun", price: 220, r: 1.2, use: "slide", anim: "none", max: 1 },
    { id: "easel", en: "Painting easel", es: "Caballete", cat: "fun", price: 150, r: 0.6, use: "paint", anim: "none", max: 1 },
    { id: "telescope", en: "Telescope", es: "Telescopio", cat: "fun", price: 260, r: 0.6, use: "look", anim: "spin", max: 1 },
    { id: "piano", en: "Little piano", es: "Pianito", cat: "fun", price: 400, r: 1.0, use: "dance", anim: "none", max: 1 },
    { id: "rod", en: "Fishing rod", es: "Caña de pescar", cat: "fun", price: 150, r: 0, use: "fish", anim: "none", max: 1, noPlace: true },
    { id: "hottub", en: "Hot tub", es: "Jacuzzi", cat: "fun", price: 600, r: 1.3, use: "splash", anim: "bob", max: 1 },
    // garden
    { id: "sunflower", en: "Sunflower", es: "Girasol", cat: "garden", price: 15, r: 0.35, use: "look", anim: "sway", max: 20 },
    { id: "flowerbed", en: "Flower bed", es: "Jardinera", cat: "garden", price: 25, r: 0.7, use: "look", anim: "none", max: 10 },
    { id: "carrots", en: "Carrot patch", es: "Huerto de zanahorias", cat: "garden", price: 80, r: 1.0, use: "eat", anim: "sway", max: 3 },
    { id: "cherry", en: "Blossom tree", es: "Cerezo", cat: "garden", price: 120, r: 0.8, use: "look", anim: "sway", max: 6 },
    { id: "pond", en: "Little pond", es: "Estanque", cat: "garden", price: 250, r: 1.4, use: "splash", anim: "none", max: 1 },
    { id: "windmill", en: "Windmill", es: "Molino", cat: "garden", price: 350, r: 1.0, use: "look", anim: "spin", max: 1 },
    // farm
    { id: "coop", en: "Chicken coop", es: "Gallinero", cat: "farm", price: 300, r: 1.3, use: "look", anim: "none", max: 1 },
    { id: "egg", en: "Egg to hatch", es: "Huevo para empollar", cat: "farm", price: 40, r: 0, use: "none", anim: "none", max: 6, noPlace: true, needs: "coop" },
    // clothes for her character
    { id: "sunhat", en: "Sun hat", es: "Sombrero de sol", cat: "wear", price: 60, slot: "head", who: "player" },
    { id: "crown", en: "Flower crown", es: "Corona de flores", cat: "wear", price: 50, slot: "head", who: "player" },
    { id: "beanie", en: "Beanie", es: "Gorrito", cat: "wear", price: 40, slot: "head", who: "player" },
    { id: "bow", en: "Big bow", es: "Moño grande", cat: "wear", price: 30, slot: "head", who: "player" },
    { id: "glasses", en: "Round glasses", es: "Lentes redondos", cat: "wear", price: 45, slot: "face", who: "player" },
    { id: "backpack", en: "Backpack", es: "Mochila", cat: "wear", price: 80, slot: "back", who: "player" },
    { id: "dye_mint", en: "Mint dress", es: "Vestido menta", cat: "wear", price: 25, slot: "dress", who: "player", color: "#8fd6bf" },
    { id: "dye_lav", en: "Lavender dress", es: "Vestido lavanda", cat: "wear", price: 25, slot: "dress", who: "player", color: "#b9a7f0" },
    { id: "dye_sun", en: "Sunny dress", es: "Vestido amarillo", cat: "wear", price: 25, slot: "dress", who: "player", color: "#ffd86b" },
    { id: "dye_sky", en: "Sky dress", es: "Vestido celeste", cat: "wear", price: 25, slot: "dress", who: "player", color: "#9ab8f4" },
    // for all companions
    { id: "pbow", en: "Companion bow", es: "Moñito", cat: "pet", price: 25, slot: "head", who: "pet" },
    { id: "ptophat", en: "Tiny top hat", es: "Sombrerito", cat: "pet", price: 60, slot: "head", who: "pet" },
    { id: "pglasses", en: "Companion glasses", es: "Lentecitos", cat: "pet", price: 40, slot: "face", who: "pet" },
    { id: "pbag", en: "Companion backpack", es: "Mochilita", cat: "pet", price: 70, slot: "back", who: "pet" },
    { id: "scarf_sky", en: "Blue scarf", es: "Bufanda azul", cat: "pet", price: 20, slot: "scarf", who: "pet", color: "#5b8def" },
    { id: "scarf_sun", en: "Yellow scarf", es: "Bufanda amarilla", cat: "pet", price: 20, slot: "scarf", who: "pet", color: "#ffc94d" },
    { id: "scarf_mint", en: "Mint scarf", es: "Bufanda menta", cat: "pet", price: 20, slot: "scarf", who: "pet", color: "#3cc2a8" },
    // bigger island
    { id: "land2", en: "Bigger island 2", es: "Isla más grande 2", cat: "land", size: 2, price: 250, max: 1, noPlace: true },
    { id: "land3", en: "Bigger island 3", es: "Isla más grande 3", cat: "land", size: 3, price: 600, max: 1, noPlace: true },
    { id: "land4", en: "Bigger island 4", es: "Isla más grande 4", cat: "land", size: 4, price: 1200, max: 1, noPlace: true }
  ]
};
