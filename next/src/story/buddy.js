/* Your companion has something to say: hello when you arrive, that it's hungry, or one of its own lines when you tap it.
   Only a small bubble over its head, never a window. Hungry is v90's rule (pets.js): `through` is the last day that is paid for. */
import app from "../core/app.js";
import world from "../world/index.js";
import { petId } from "../world/actors/folk.js";

const LINES = {
  bunny: [["Hop with me!", "¡Salta conmigo!"], ["My ears heard you coming.", "Mis orejas te oyeron llegar."], ["Which path today? You pick.", "¿Qué camino hoy? Tú eliges."]],
  parrot: [["Say it again! Again!", "¡Dilo otra vez! ¡Otra vez!"], ["I know one word in every language. It's \"snack\".", "Sé una palabra en cada idioma. Es \"botana\"."], ["From up there you look tiny. And brave.", "Desde allá arriba te ves chiquit{o|a}. Y valiente."]],
  ajo: [["My gills are curly today.", "Hoy traigo las branquias bien chinas."], ["I never grow up. It's great.", "Yo nunca crezco. Es buenísimo."], ["Let's go near the water!", "¡Vamos cerca del agua!"]],
  kitten: [["I saved you the sunny spot.", "Te guardé el lugar soleado."], ["That leaf moved first!", "¡Esa hoja se movió primero!"], ["My purr sounds like a tiny boat.", "Mi ronroneo suena como un barquito."]],
  puppy: [["I found our old footprints!", "¡Encontré nuestras huellas!"], ["Race you to the door?", "¿Corremos hasta la puerta?"], ["My tail says hello too!", "¡Mi cola también te saluda!"]],
  fox: [["I can hear the grass growing.", "Oigo crecer el pasto."], ["I know a shortcut through the flowers.", "Conozco un atajo entre las flores."], ["Can you see my tail? I'm hiding!", "¿Ves mi cola? ¡Estoy jugando a las escondidas!"]],
  panda: [["I like my naps in pairs.", "Me gustan las siestas de dos en dos."], ["Let's have a picnic in the shade.", "Hagamos un picnic a la sombra."], ["I tried to hug a whole tree!", "¡Intenté abrazar un árbol entero!"]],
  penguin: [["My best dance is a waddle.", "Mi mejor baile es el balanceo."], ["I brought you a smooth pebble.", "Te traje una piedrita lisa."], ["The waves are clapping for us!", "¡Las olas nos aplauden!"]],
  hamster: [["I keep treasures in my cheeks.", "Guardo tesoros en mis mejillas."], ["I counted my steps. I lost count!", "Conté mis pasos. ¡Perdí la cuenta!"], ["A seed! Just my size.", "¡Una semilla! Justo de mi tamaño."]],
  frog: [["Listen! The pond is singing.", "¡Escucha! El estanque canta."], ["One hop or two?", "¿Un salto o dos?"], ["I practice my songs in the rain.", "Practico mis canciones bajo la lluvia."]],
  duckling: [["Follow my little webbed feet!", "¡Sigue mis patitas de pato!"], ["A puddle is a tiny lake.", "Un charco es un laguito."], ["I quacked and the sea answered.", "Hice cuac y el mar me contestó."]],
  redpanda: [["My tail doubles as a blanket.", "Mi cola también sirve de manta."], ["I can balance on one paw!", "¡Puedo sostenerme en una patita!"], ["Let's climb up to the breeze.", "Subamos para sentir la brisa."]],
  koala: [["I dream in shades of green.", "Sueño en tonos verdes."], ["This branch is my armchair.", "Esta rama es mi sillón."], ["I woke up just for you!", "¡Me desperté solo para verte!"]],
  dragon: [["My hiccups make sparks!", "¡Mi hipo echa chispas!"], ["I'm guarding a treasure. It's a shell.", "Cuido un tesoro. Es una concha."], ["I warmed up the sand for us.", "Calenté la arena para los dos."]],
  unicorn: [["A rainbow tickled my nose!", "¡Un arcoíris me hizo cosquillas en la nariz!"], ["My hooves can tap out a tune.", "Mis cascos tocan una melodía."], ["I caught a sunbeam on my horn.", "Atrapé un rayo de sol con mi cuerno."]],
  cloudsheep: [["Do I look like that cloud?", "¿Me parezco a esa nube?"], ["Count me if you can't sleep.", "Cuéntame si no puedes dormir."], ["The wind just combed my wool!", "¡El viento me peinó la lana!"]],
  starjelly: [["I glow when you're near.", "Brillo cuando estás cerca."], ["I float to the rhythm of the tide.", "Floto al ritmo de la marea."], ["I found my star in the sea.", "Encontré mi estrella en el mar."]],
  mushroom: [["My cap is an umbrella for two.", "Mi sombrero es un paraguas para dos."], ["I grew a little in the rain!", "¡Crecí un poquito con la lluvia!"], ["The moss told me a secret.", "El musgo me contó un secreto."]],
  any: [["Where are we going?", "¿A dónde vamos?"], ["Today smells like a new word.", "Hoy huele a palabra nueva."], ["I like walking with you.", "Me gusta caminar contigo."]]
};
export const lines = (id) => LINES[id] || LINES.any;
/** Has the one who follows you gone without a meal? */
export function hungry() {
  const p = app.S?.eco?.pets?.owned?.find((x) => x.id === (app.S.eco.pets.active)); if (!p?.through) return false;
  return globalThis.POCO_PETS?.mood ? POCO_PETS.mood(p, app.today()).missed > 0 : p.through < app.today();
}
let n = 0, off = () => {}, timer = 0;
export function say() {
  const a = world.actor("pet"); if (!a?.model || document.body.matches(".talking, .camera")) return false;
  const l = lines(petId()), x = hungry() && n++ % 2 === 0 ? ["I'm hungry. Carrots when you can?", "Tengo hambre. ¿Me das zanahorias cuando puedas?"] : l[n++ % l.length];
  a.talking = 1.6; world.say("pet", app.t(...x), { ms: 3600 }); return true;
}
export function start(place) {
  off(); clearTimeout(timer); n = Math.floor(Math.random() * 3) * 2; if (world.flat || place === "sea") return;
  off = world.on("tap", ({ actor }) => { if (actor === "pet" || actor?.id === "pet") say(); });
  timer = setTimeout(() => { if (world.place === place && app.current()?.params?.walk && app.S?.next?.story?.first && !world.engine?.hud.up) say(); }, 9000); // not over the guide's first words
}
