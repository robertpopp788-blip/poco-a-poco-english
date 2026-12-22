/* The English island: a cosy bay with an old blossom tree on the hill. Modelled in next/art3d/en (build.py has every position).

   Spots, for any area (`at: "cafe"`); doors stand on the path before the building:
     learning   cafe (speaking) · grammar · translate · boards (words)
     shops      hardware · furniture · petshop
     homes      home1 · home2
     the green  start · green · stage (band, stalls, events) · noticeboard · mailbox · bench_a · bench_b · bench_pond · bench_hill · pond
     rides      carousel · bikes · zipline -> zip_end · swing · tree
     the shore  dock (where Ecocat lands) · boat · pier (fishing) · beach_a · beach_b · find_1..6 (beach finds) · dig_1, dig_2 (fossils)
   Buildings you can tap: bld_cafe bld_grammar bld_translate bld_boards bld_shops bld_home1 bld_home2, landmark_tree.
   Moving parts, kept apart: dyn_carousel (turn it around y), dyn_swing (its origin is the seat's foot: tilt it around y = SWING_TOP). */
export const glb = "models/en.glb", later = ["models/en-more.glb"];
export const mood = "cozy";
export const spawn = { at: "start" };
export const view = { dist: 17, pitch: 32, yaw: 0 };
export const SWING_TOP = 4;
export const rides = { zipline: { from: [-21.17, 5.5, -5.9], to: [-19.32, 2.4, 9.58] } };    // [x, height over the ground, z]

const LEARN = [
  ["cafe", "speaking", "chat", ["Chat Café", "Café de charla"], ["Speak", "Hablar"], () => ["lesson", { skill: "speaking" }]],
  ["grammar", "grammar", "grammar", ["Grammar Workshop", "Taller de gramática"], ["Build", "Construir"], () => ["lesson", { skill: "grammar" }]],
  ["translate", "translate", "translate", ["Story House", "Casa de los cuentos"], ["Translate", "Traducir"], () => ["lesson", { skill: "translate" }]],
  ["boards", "boards", "words", ["Word Market", "Mercado de palabras"], ["Play", "Jugar"], () => ["boards", { set: "en" }]],
];

export function build(ctx) {
  const say = ([main, help]) => ctx.app.t ? ctx.app.t(main, help) : { main, help };
  for (const [at, id, icon, name, verb, to] of LEARN)
    ctx.add({ id: "en:" + id, at, icon, radius: 2.2, hit: "bld_" + at, priority: 2, label: () => say(name), action: () => say(verb), run: () => ctx.app.go(...to()) });
}
