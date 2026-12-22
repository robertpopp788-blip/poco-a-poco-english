/* What a thing is good for, in one or two short lines, as [English, Spanish]. Shown before paying, so nobody has to guess. */
import { item, farm, farms } from "./eco.js";
import { days, low, nameOf } from "./words.js";
const GIVES = { freshegg: ["an egg", "un huevo"], fluff: ["soft fluff", "pelusa suave"], wool: ["wool", "lana"], milk: ["milk", "leche"], truffle: ["a truffle", "una trufa"] };
const TOOL = { watering_can_big: ["Waters a whole field with one tap.", "Riega todo un campo con un toque."], shovel: ["Dig up fossils where the ground is marked.", "Desentierra fósiles donde la tierra está marcada."],
  golden_rod: ["A stronger line, and more time to pull.", "Un hilo más fuerte y más tiempo para jalar."], rod: ["Fish from any pier.", "Pesca desde cualquier muelle."], toolbox: ["For the shelf of a handy person.", "Para el estante de alguien mañoso."], paint_can: ["A tin of sunny paint.", "Un bote de pintura alegre."] };
export function about(id) {
  if (id.startsWith("farm_")) {
    const f = farms.find((x) => "farm_" + x.key === id), short = Math.min(...f.crops.map((c) => c.days));
    return [`${f.plots} plots to start, up to ${f.maxPlots}. Grows ${f.crops.map((c) => c.en.toLowerCase()).join(", ")}. The first is ready in ${days(short)[0]}.`, `Empieza con ${f.plots} parcelas y llega a ${f.maxPlots}. Da ${f.crops.map((c) => c.es.toLowerCase()).join(", ")}. Lo primero está listo en ${days(short)[1]}.`];
  }
  if (id.startsWith("sprinkler")) { const n = +id.slice(9); return [`One watering lasts ${n} days in that field.`, `Un riego dura ${n} días en ese campo.`]; }
  if (id === "bunkhouse") return ["More beds, so more companions can work for you.", "Más camas para que más compañeros trabajen contigo."];
  if (id === "tavern") return ["Take the crew out after 5 pm. Morale +25.", "Invita al equipo después de las 5 pm. Ánimo +25."];
  const it = item(id); if (!it) return null;
  if (TOOL[id]) return TOOL[id];
  if (it.meal) return [`Eats ${it.meal} carrots a day, and can walk or work with you.`, `Come ${it.meal} zanahorias al día y puede pasear o trabajar contigo.`];
  if (it.capacity) return [`Every companion can keep ${it.capacity} days of meals.`, `Cada compañero guarda ${it.capacity} días de comida.`];
  if (it.portions) return [`${it.portions} portions. Each farm animal eats one a day.`, `${it.portions} raciones. Cada animal come una al día.`];
  if (it.days) return [`One animal home keeps ${it.days} days of food.`, `Una casita guarda ${it.days} días de comida.`];
  if (it.animal) { const g = GIVES[farm.species[it.needs].product]; return [`${id === "egg" ? "Hatches when you finish a lesson. Then it gives" : "Gives"} ${g[0]} every day it's fed. Lives in the ${low(nameOf(it.needs))[0]}.`, `${id === "egg" ? "Nace cuando terminas una lección. Luego da" : "Da"} ${g[1]} cada día que come. Vive en: ${low(nameOf(it.needs))[1]}.`]; }
  if (farm.species[id]) { const a = farm.species[id]; return [`A home for ${a.max}. The animals are sold separately.`, `Caben ${a.max}. Los animales se venden aparte.`]; }
  if (it.size) return ["More grass, more beach, more room for your things.", "Más pasto, más playa y más lugar para tus cosas."];
  if (it.finish === "wall" || id.startsWith("wall_")) return ["New walls for your cottage.", "Paredes nuevas para tu casita."];
  if (it.finish === "floor" || id.startsWith("floor_")) return ["A new floor for your cottage.", "Piso nuevo para tu casita."];
  if (it.slot) return it.who === "pet" ? ["Your companion wears it.", "Lo usa tu compañero."] : ["You wear it.", "Lo usas tú."];
  if (it.feeds) return [`${days(it.feeds)[0]} of meals for your companion${it.gift ? ", or a gift for a neighbour" : ""}.`, `${days(it.feeds)[1]} de comida para tu compañero${it.gift ? ", o un regalo" : ""}.`];
  if (it.cat === "spice") return ["For the kitchen shelf, or a gift.", "Para la cocina, o de regalo."];
  if (it.cat === "toy") return ["Your companion plays with it.", "Tu compañero juega con él."];
  if (it.cat === "flowers" || it.gift) return ["A gift a neighbour will remember.", "Un regalo que se recuerda."];
  if (it.cat === "produce" || it.cat === "basket") return ["For cooking and for gifts.", "Para cocinar y para regalar."];
  if (it.cat === "home") return it.use ? ["For your cottage. Your companion can use it.", "Para tu casita. Tu compañero puede usarlo."] : ["For your cottage.", "Para tu casita."];
  if (it.r) return it.use && it.use !== "none" ? ["For your island. Your companion can use it.", "Para tu isla. Tu compañero puede usarlo."] : ["For your island.", "Para tu isla."];
  return ["A keepsake for you.", "Un recuerdo para ti."];
}
