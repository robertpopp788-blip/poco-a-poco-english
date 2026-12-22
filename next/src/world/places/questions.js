/* The small questions you meet while walking: who is this statue, a lotería riddle.
   No drawing and no saving here. Everybody gets the same ones all day; tomorrow there are others.
   A question: { clue, help?, options: [...], right: "one of them", after: { head, text?, pic?, table? } }.  `geo` is content.get("geo"). */

/* The same row of numbers for the same words */
export function dice(seed) {
  let h = 2166136261; for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h = (h + 0x9e3779b9) | 0; let x = Math.imul(h ^ (h >>> 16), 2246822507); x = Math.imul(x ^ (x >>> 13), 3266489909); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
}
export const mixed = (list, r) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const ordinal = (n) => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
export const portrait = (name) => "pics/" + name.toLowerCase().normalize("NFD").replace(/[^a-z ]/g, "").trim().replace(/ +/g, "-") + ".jpg";

/* ---------- presidents: six statues a day, one from each stretch of history ---------- */
export function statues(geo, day) {
  const r = dice("walk" + day), list = geo.presidents, n = list.length, out = [], names = new Set();
  for (let i = 0; i < 6; i++) { let k; do k = Math.floor((i + r()) * n / 6); while (names.has(list[k][0])); names.add(list[k][0]); out.push(k); }
  return mixed(out, r);
}
export function president(geo, k, seed) {
  const list = geo.presidents, [name, years, , clue] = list[k], r = dice("pres" + seed + k), near = [];
  for (let d = 1; near.length < 6; d++) for (const j of [k - d, k + d]) if (list[j] && list[j][0] !== name && !near.includes(list[j][0])) near.push(list[j][0]);
  return { clue, right: name, options: mixed([name, ...mixed(near, r).slice(0, 3)], r), after: { head: name, text: `${ordinal(k + 1)} president, ${years}`, pic: portrait(name) } };
}
/* The name is on the stone, so the question is about the one who stands there. */
export function about(geo, k, seed) {
  const list = geo.presidents, [name, years, , clue] = list[k], r = dice("about" + seed + k), near = [];
  for (let d = 1; near.length < 6; d++) for (const j of [k - d, k + d]) if (list[j] && list[j][0] !== name && !near.includes(list[j][3])) near.push(list[j][3]);
  return { clue: `I'm ${name}. Which one is about me?`, right: clue, options: mixed([clue, ...mixed(near, r).slice(0, 3)], r), after: { head: name, text: `${ordinal(k + 1)} president, ${years}`, pic: portrait(name) } };
}
/* ---------- lotería: a riddle, and the card it means ---------- */
export const CARDS = [
  ["El sol", "Salgo de día y doy calor.", "I come out by day and give warmth."], ["La luna", "Salgo de noche y a veces soy redonda.", "I come out at night and sometimes I'm round."],
  ["El nopal", "Tengo espinas y crezco en el desierto.", "I have spines and grow in the desert."], ["La campana", "Sueno en lo alto de la torre.", "I ring high up in the tower."],
  ["El gallo", "Canto muy temprano y despierto a todos.", "I sing very early and wake everybody up."], ["El paraguas", "Me abres cuando llueve.", "You open me when it rains."],
  ["La escalera", "Subes por mí, un paso a la vez.", "You climb me, one step at a time."], ["La sandía", "Soy verde por fuera y roja por dentro.", "I'm green outside and red inside."],
  ["La rana", "Salto, nado y canto en el canal.", "I jump, swim and sing in the canal."], ["La rosa", "Soy una flor. Huelo bien, pero tengo espinas.", "I'm a flower. I smell good, but I have thorns."],
  ["El corazón", "Vivo en tu pecho y nunca dejo de latir.", "I live in your chest and never stop beating."], ["La estrella", "Brillo de noche, muy lejos de aquí.", "I shine at night, very far from here."],
  ["La guitarra", "Tengo cuerdas y toco con el mariachi.", "I have strings and play with the mariachi."], ["El sombrero", "Me pones en tu cabeza cuando hace sol.", "You put me on your head when it's sunny."],
  ["El árbol", "Doy sombra y soy la casa de los pájaros.", "I give shade and I'm the birds' home."]
];
const alike = [["El sol", "La luna", "La estrella"], ["El nopal", "La rosa"]]; // one riddle could mean either
export function riddle(day, i) {
  const [name, clue, help] = mixed(CARDS, dice("carta" + day))[i % CARDS.length], r = dice("tabla" + day + i), bad = alike.filter((g) => g.includes(name)).flat();
  return { clue, help, right: name, options: mixed([name, ...mixed(CARDS.filter((c) => c[0] !== name && !bad.includes(c[0])), r).slice(0, 3).map((c) => c[0])], r), after: { head: name } };
}
