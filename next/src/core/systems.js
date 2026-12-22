/* What opens when, in this order (unlock.js opens at most one a round and two a day).
     earned(S)  the rule for a new player: mostly days played, any side
     when(S)    (rare) only then is it announced as the next thing to come
     used(S)    this save has already used it (v90 had everything open): it must never close
   Not in the table, so never locked: lessons, the Geography games, the island and its villagers' small talk, switching side and sailing,
   friends and chat, settings, taxes (a bill shows when there is one: core rules decide that). */
import { system, daysPlayed } from "./unlock.js";
import { geoDays } from "./state.js";
const days = (n) => (S) => daysPlayed(S) >= n;
const any = (o) => !!o && Object.keys(o).length > 0;
const E = (S) => S.eco || {}, L = (S, k) => (S.life || {})[k] || {};
const allDone = (S) => [S, S.es].some((p) => Object.values(p?.days || {}).some((d) => d.grammar && d.translate && d.speaking)); // a whole day's three lessons
const bests = (p) => ["a1", "a2", "b1", "b2", "c1", "c2"].some((k) => Object.keys(p || {}).some((x) => (x === k || x.startsWith(k + "-")) && any(p[x]?.bests)));

[
  { id: "boards", name: "Word boards", nameEs: "Tableros de palabras", line: "24 words at a time. A first finish pays the most carrots.", lineEs: "24 palabras a la vez. La primera vez es la que más paga.",
    earned: days(1), used: (S) => bests(S) || bests(S.es) },
  { id: "home", name: "My island", nameEs: "Mi isla", line: "A little island of your own, to fill as you like.", lineEs: "Una islita tuya, para llenarla a tu gusto.",
    earned: (S) => allDone(S) || daysPlayed(S) >= 2, used: (S) => any(E(S).placed) || E(S).land?.size > 1 },
  { id: "shop", name: "Shop", nameEs: "Tienda", line: "Your carrots buy things for your island here.", lineEs: "Con tus zanahorias compras cosas para tu isla.",
    earned: days(2), used: (S) => (E(S).total || 0) > (E(S).carrots || 0) },
  { id: "reviews", name: "Warm up", nameEs: "Calentamiento", line: "A minute a day, so what you learned doesn't fade.", lineEs: "Un minuto al día, para que no se te olvide.",
    earned: days(2), used: (S) => Object.values(S.mem?.decks || {}).some((d) => d.checks > 0) },
  { id: "missions", name: "Missions", nameEs: "Misiones", line: "Three small goals a day. They pay carrots too.", lineEs: "Tres metas pequeñas al día. También dan zanahorias.",
    earned: days(3), used: (S) => S.next?.from === "v90" && any(S.mission) },
  { id: "wardrobe", name: "Wardrobe", nameEs: "Guardarropa", line: "Hats and more, for you and your companion.", lineEs: "Sombreros y más, para ti y tu compañero.",
    earned: days(3), used: (S) => any(E(S).wear?.player) || any(E(S).wear?.pet) },
  { id: "trouble", name: "Trouble board", nameEs: "Tablero de difíciles", line: "Flag the ones you mix up and beat them here.", lineEs: "Marca los que confundes y véncelos aquí.",
    when: (S) => any(geoDays(S)), earned: (S) => daysPlayed(S) >= 3 && any(geoDays(S)), used: (S) => Object.values(S.trouble || {}).some((x) => any(x?.ids)) },
  { id: "fishing", name: "Fishing", nameEs: "Pesca", line: "Cast a line from the dock.", lineEs: "Lanza el anzuelo desde el muelle.",
    earned: days(4), used: (S) => any(E(S).fish) || !!E(S).inv?.rod },
  { id: "quests", name: "Favours", nameEs: "Favores", line: "The villagers have a question or two for you.", lineEs: "La gente del pueblo tiene una o dos preguntas para ti.",
    earned: days(4), used: (S) => any(L(S, "quests").count) || any(L(S, "npc").people) },
  { id: "trophies", name: "Medals and trophies", nameEs: "Medallas y trofeos", line: "Everything you've made stick, on one shelf.", lineEs: "Todo lo que ya no se te olvida, en un estante.",
    earned: days(5), used: (S) => Object.values(S.mem?.sides || {}).some((x) => any(x?.ach)) },
  { id: "pets", name: "Companions", nameEs: "Compañeros", line: "Another friend could come along. They like carrots.", lineEs: "Otro amigo podría acompañarte. Les gustan las zanahorias.",
    earned: days(5), used: (S) => (E(S).pets?.owned || []).length > 1 },
  { id: "farm", name: "Farm", nameEs: "Granja", line: "Chickens first. Feed them and collect what they make.", lineEs: "Primero, gallinas. Dales de comer y recoge lo que dan.",
    earned: days(6), used: (S) => any(E(S).farm?.pens) || any(E(S).coop?.chickens) },
  { id: "house", name: "My house", nameEs: "Mi casa", line: "Come in: the furniture moves and the walls change.", lineEs: "Pasa: los muebles se mueven y las paredes cambian.",
    earned: days(6), used: (S) => !!(E(S).wall || E(S).floor) || S.next?.from === "v90" },
  { id: "fields", name: "Fields", nameEs: "Campos", line: "Plant, water, and pick it when it's ready.", lineEs: "Siembra, riega y cosecha cuando esté listo.",
    earned: days(7), used: (S) => any(E(S).crops?.farms) },
  { id: "museum", name: "Beach finds and museum", nameEs: "Hallazgos y museo", line: "Pick up shells and fossils. Alba wants to see them.", lineEs: "Recoge conchas y fósiles. Alba quiere verlos.",
    earned: days(7), used: (S) => any(L(S, "collect").found) },
  { id: "kitchen", name: "Kitchen", nameEs: "Cocina", line: "Cook what your farm and fields give you.", lineEs: "Cocina lo que te dan la granja y los campos.",
    earned: days(8), used: (S) => any(E(S).kitchen?.known) },
  { id: "calendar", name: "Calendar", nameEs: "Calendario", line: "Market days, fiestas and full moons.", lineEs: "Días de mercado, fiestas y lunas llenas.",
    earned: days(8), used: (S) => any(L(S, "events").seen) },
  { id: "nameit", name: "Name it", nameEs: "¿Cómo se dice?", line: "Touch anything on the island to learn its word.", lineEs: "Toca cualquier cosa de la isla y aprende su palabra.",
    earned: days(9), used: (S) => any(L(S, "nameIt").seen) },
  { id: "jobs", name: "Jobs for companions", nameEs: "Trabajos", line: "Your companions can help out, for a wage.", lineEs: "Tus compañeros pueden ayudar, por un sueldo.",
    earned: (S) => daysPlayed(S) >= 10 && (E(S).pets?.owned || []).length > 1, used: (S) => any(E(S).jobs?.workers) || !!E(S).jobs?.house || !!E(S).jobs?.tavern }
].forEach(system);
