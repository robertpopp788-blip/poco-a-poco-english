/* What the crew says when you stop by, word for word from the old game. talk(pet) gives the next line [en, es]; it goes round, it never repeats at once. */
import { ECO, jobs, pets, today, hour } from "./eco.js";

const lines = {
  gardener: [
    ["Hear that little fizz? The soil was thirsty.", "¿Oyes cómo burbujea? La tierra tenía sed."],
    ["I count the sprouts on my way back.", "De regreso cuento los brotes."],
    ["A drink for the roots, a splash for my toes.", "Agüita para las raíces y un chapuzón para mis patas."],
    ["That tiny leaf was curled up yesterday!", "¡Ayer esa hojita estaba enrollada!"]],
  farmhand: [
    ["The hens know the sound of my scoop.", "Las gallinas reconocen el ruido de mi pala."],
    ["One of the eggs is still warm!", "¡Uno de los huevos sigue calientito!"],
    ["A little grain here, a little grain there.", "Un poquito de grano aquí y otro poquito allá."],
    ["I say good morning to every beak.", "A cada piquito le doy los buenos días."]],
  harvester: [
    ["Give it a twist. There it goes!", "Dale una vueltecita. ¡Ya salió!"],
    ["I save the soft ones for the top.", "Los más suavecitos van hasta arriba."],
    ["Can you smell that basket from there?", "¿Te llega el olor de la canasta hasta allá?"],
    ["One more row and it’s back to the crate.", "Una fila más y regreso al cajón."]],
  fisher: [
    ["Shh. See those little rings?", "Silencio. ¿Ves esos circulitos?"],
    ["That one leapt right over my hat!", "¡Ese saltó por encima de mi sombrero!"],
    ["I let the tiny ones swim home.", "A los chiquitos los dejo volver a casa."],
    ["A tug, a wiggle, then I reel it in.", "Un jaloncito, un meneo y recojo el hilo."]],
  cook: [
    ["Ready? Watch this flip!", "¿Todo listo? ¡Mira cómo le doy la vuelta!"],
    ["The first pancake is always a funny shape.", "El primer hot cake siempre sale chueco."],
    ["I can hear the butter singing.", "Oigo cantar a la mantequilla."],
    ["I saved you the crispy edge.", "Te guardé la orillita dorada."]],
  accountant: [
    ["I check the numbers twice before I stamp.", "Reviso las cuentas dos veces antes de sellar."],
    ["My stamp makes the best little thump.", "Me encanta cómo suena mi sello."],
    ["Even a single carrot gets its own line.", "Hasta una zanahoria tiene su propio renglón."],
    ["I keep the receipts in date order.", "Guardo los recibos por fecha."]],
  happy: [
    ["I’ve got a spring in my step today!", "¡Hoy ando de muy buen humor!"],
    ["I like working with this crew.", "Me gusta trabajar con este equipo."],
    ["That carrot hit the spot.", "Esa zanahoria me cayó de maravilla."]],
  hungry: [
    ["My tummy is louder than the waves.", "Mi panza suena más fuerte que las olas."],
    ["Could I have a carrot, please?", "¿Me das una zanahoria, por favor?"],
    ["Time for a snack before I work again.", "Necesito comer algo antes de volver a trabajar."]],
  unpaid: [
    ["We were short on carrots for my pay.", "Nos faltaron zanahorias para mi sueldo."],
    ["I’m off today. Let’s save up for tomorrow.", "Hoy descanso. Vamos a ahorrar para mañana."],
    ["A lesson could help cover our wages.", "Una lección nos ayudaría a pagar los sueldos."]],
  tired: [
    ["Just stretching my paws for a bit.", "Nomás estoy estirando las patitas."],
    ["Whew! That was quite a trip.", "¡Uf! Estuvo largo el recorrido."],
    ["A moment in the shade sounds good.", "Se antoja un ratito a la sombra."]],
  monday: [
    ["Monday already? Better check the mail.", "¿Ya es lunes? Hay que revisar el correo."],
    ["The otter brought the weekly bill.", "La nutria trajo la cuenta de la semana."],
    ["Have you seen that little gold badge?", "¿Viste esa plaquita dorada?"]],
  morning: [["The grass is still damp.", "El pasto sigue húmedo."],["Up before the gulls today!", "¡Hoy me levanté antes que las gaviotas!"]],
  day: [["The sunshine feels good on my back.", "Qué rico se siente el sol en la espalda."],["Those clouds look like little buns.", "Esas nubes parecen panecitos."]],
  evening: [["Let’s count stars after this.", "Al rato contamos estrellas."],["The sea breeze is cooler now.", "Ya refrescó la brisa del mar."]],
  lesson: [
    ["You did a lesson! Teach me something?", "¡Terminaste una lección! ¿Me enseñas algo?"],
    ["I heard you’ve been practicing. Nice work!", "Me contaron que estuviste practicando. ¡Muy bien!"],
    ["You studied, I worked. What a team!", "Tú estudiaste y yo trabajé. ¡Qué equipo!"]]
};
const said = {}; let turn = 0;
export const mood = (id) => {
  const w = jobs.team().workers.find((x) => x.pet === id);
  if (pets.mood(pets.find(ECO(), id), today()).missed) return "hungry";
  return w?.today === "broke" ? "unpaid" : w && (w.off === today() || w.today === "off") ? "tired" : "happy";
};
export function talk(id) {
  const w = jobs.team().workers.find((x) => x.pet === id), m = mood(id), h = hour(), pool = [w?.job || "happy", m];
  if (new Date().getDay() === 1 && w) pool.push("monday");
  if (ECO().day?.earned && ECO().day.date === today()) pool.push("lesson");
  pool.push(h < 11 ? "morning" : h < 18 ? "day" : "evening");
  const t = turn++, key = m !== "happy" ? m : t % 2 ? pool[1 + (Math.floor(t / 2) % (pool.length - 1))] : pool[0];
  said[key] = (said[key] || 0) + 1; return lines[key][(said[key] - 1) % lines[key].length];
}
