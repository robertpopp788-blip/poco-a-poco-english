/* The small questions you meet while walking: who is this statue, whose flag flies today, what is closest, a lotería riddle.
   No drawing and no saving here. Everybody gets the same ones all day; tomorrow there are others.
   A question: { clue, help?, flag?, options: [...], right: "one of them", after: { head, text?, pic?, table? } }.  `geo` is content.get("geo"). */

/* The same row of numbers for the same words */
export function dice(seed) {
  let h = 2166136261; for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h = (h + 0x9e3779b9) | 0; let x = Math.imul(h ^ (h >>> 16), 2246822507); x = Math.imul(x ^ (x >>> 13), 3266489909); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
}
export const mixed = (list, r) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ordinal = (n) => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
const portrait = (name) => "pics/" + name.toLowerCase().normalize("NFD").replace(/[^a-z ]/g, "").trim().replace(/ +/g, "-") + ".jpg";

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
/* ---------- flags ---------- */
const same = [["Chad", "Romania"], ["Indonesia", "Monaco"]], twins = (a, b) => same.some((p) => p.includes(a) && p.includes(b));
export function flag(geo, seed) {
  const r = dice("flag" + seed), all = Object.values(geo.flagSets).flatMap((s) => s.list.map((f) => [f, s])), [f, set] = all[Math.floor(r() * all.length)];
  const others = mixed(set.list.filter((x) => x[0] !== f[0] && !twins(x[1], f[1])), r).slice(0, 3).map((x) => x[1]);
  return { flag: `flags/${f[0]}.png`, clue: "Whose flag is this?", right: f[1], options: mixed([f[1], ...others], r), after: { head: f[1], text: set.name.replace(/ \d$/, "") } };
}
/* ---------- capitals ---------- */
export function capital(geo, seed) {
  const r = dice("cap" + seed), R = mixed(Object.values(geo.CAPREG), r)[0], c = R.list[Math.floor(r() * R.list.length)], others = mixed(R.list.filter((x) => x.cap !== c.cap), r).slice(0, 3).map((x) => x.cap);
  return { clue: `What is the capital of ${c.st}?`, right: c.cap, options: mixed([c.cap, ...others], r), after: { head: c.cap, text: `The capital of ${c.st}` } };
}
/* ---------- real distances ---------- */
export const CITIES = {
  Washington: [38.9, -77.04], Ottawa: [45.42, -75.7], "Mexico City": [19.43, -99.13], Havana: [23.13, -82.38], "Bogotá": [4.71, -74.07], Lima: [-12.05, -77.04], "Brasília": [-15.79, -47.88], Santiago: [-33.45, -70.67],
  "Buenos Aires": [-34.6, -58.38], "Reykjavík": [64.15, -21.94], London: [51.51, -0.13], Paris: [48.86, 2.35], Madrid: [40.42, -3.7], Rome: [41.9, 12.5], Athens: [37.98, 23.73], Stockholm: [59.33, 18.07], Cairo: [30.04, 31.24],
  Dakar: [14.72, -17.47], Nairobi: [-1.29, 36.82], Luanda: [-8.84, 13.23], Rabat: [34.02, -6.84], "New Delhi": [28.61, 77.21], Bangkok: [13.76, 100.5], Beijing: [39.9, 116.4], Tokyo: [35.68, 139.69], Seoul: [37.57, 126.98],
  Jakarta: [-6.2, 106.8], Canberra: [-35.28, 149.13], Wellington: [-41.29, 174.78], Ankara: [39.93, 32.86]
};
export function km(a, b) {
  const q = Math.PI / 180, [p, l] = CITIES[a].map((x) => x * q), [s, m] = CITIES[b].map((x) => x * q), h = Math.sin((s - p) / 2) ** 2 + Math.cos(p) * Math.cos(s) * Math.sin((m - l) / 2) ** 2;
  return Math.round(2 * 6371 * Math.asin(Math.sqrt(h)) / 10) * 10;
}
export function distance(seed) { // the closest one is clearly the closest
  const r = dice("km" + seed), names = Object.keys(CITIES);
  for (;;) {
    const [from, ...four] = mixed(names, r).slice(0, 5), by = four.map((c) => [c, km(from, c)]).sort((a, b) => a[1] - b[1]);
    if (by[0][1] > by[1][1] * 0.8 || by[1][1] - by[0][1] < 700) continue;
    return { clue: `Which one is closest to ${from}?`, right: by[0][0], options: mixed(four, r), after: { head: by[0][0], text: `From ${from}, as the crow flies`, table: by.map(([c, n]) => [c, n.toLocaleString("en") + " km"]) } };
  }
}
/* Five for the stage: a bit of everything, never the same kind twice in a row */
export function show(geo, seed) {
  const r = dice("show" + seed), n = geo.presidents.length, kinds = mixed(["flag", "capital", "president", "distance"], r);
  return [0, 1, 2, 3, 4].map((i) => { const s = seed + "." + i, k = kinds[i % 4]; return k === "flag" ? flag(geo, s) : k === "capital" ? capital(geo, s) : k === "distance" ? distance(s) : president(geo, Math.floor(r() * n), s); });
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
