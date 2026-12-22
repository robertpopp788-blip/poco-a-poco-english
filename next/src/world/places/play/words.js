/* The words of the Spanish island's games: what Pili shouts, what the bells say, which sweets they want. No screen here. */
const pick = (a) => a[Math.floor(Math.random() * a.length)], shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- penalty kicks ---------- */
export const V = ["arriba", "abajo"], H = ["a la izquierda", "al centro", "a la derecha"];
const EN = [["top", "bottom"], ["left", "middle", "right"]], up = (s) => s[0].toUpperCase() + s.slice(1);
/* What Pili shouts for one of the six places. Each list is for one level and up. */
const CALLS = [
  [(v, h) => `¡${up(V[v])} ${H[h]}!`],
  [(v, h) => `¡${up(H[h])}, por ${V[v]}!`, (v, h) => `¡Tira ${H[h]}, ${V[v]}!`],
  [(v, h) => `Por ${V[v]}, pero no ${H[(h + 1) % 3]} ni ${H[(h + 2) % 3]}.`, (v, h) => (h === 1 ? `¡Al centro! Lalo cuida los postes. Por ${V[v]}.` : `¡Pegada al poste ${h ? "derecho" : "izquierdo"}, por ${V[v]}!`), (v, h) => (v ? `¡Al ras del pasto, ${H[h]}!` : `¡Junto al travesaño, ${H[h]}!`)],
  [(v, h) => `Si yo fuera tú, no tiraría por ${V[1 - v]}. ¡${up(H[h])}!`, (v, h) => `Lalo ya se movió ${H[(h + 1) % 3]}, y ${H[(h + 2) % 3]} tampoco se puede. Por ${V[v]}.`, (v, h) => `Todos esperan que tires por ${V[1 - v]}. Sorpréndelos ${H[h]}.`]
];
export function call(level, r = Math.random) { const v = r() < .5 ? 0 : 1, h = Math.floor(r() * 3), l = CALLS.slice(0, level); return { v, h, say: pick(l[Math.max(0, l.length - 1 - (r() < .3 ? 1 : 0))])(v, h), en: `${EN[0][v]} ${EN[1][h]}` }; }

/* ---------- the bells ---------- */
const HOURS = ["", "una", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce"], at = (h) => ((h + 11) % 12) + 1;
const las = (h) => (h === 1 ? "la una" : "las " + HOURS[h]), is = (h) => (h === 1 ? "Es " : "Son ") + las(h);
/* 7 and 3 quarters is said as a quarter to eight, as in Mexico */
export const clockText = (h, q) => (q === 3 ? `Es cuarto para ${las(at(h + 1))}.` : `${is(h)}${["", " y cuarto", " y media"][q]}.`);
/* One question: { h, q, ring: she rings it, ask, options, right } */
export function hour(level, n, r = Math.random) {
  const most = Math.min(12, 5 + n), h = 1 + Math.floor(r() * most), q = level < 2 || n < 1 ? 0 : level === 2 ? (r() < .5 ? 2 : 0) : Math.floor(r() * 4), ring = n > 1 && r() < .4;
  if (ring) return { h, q, ring, ask: clockText(h, q) };
  const later = level === 4 && n > 2 && r() < .45 ? 1 : 0, H = at(h + later), ask = later ? "¿Qué hora será dentro de una hora?" : "¿Qué hora es?", right = clockText(H, q);
  const near = level < 2 ? [[at(H + 1), 0], [at(H + 11), 0], [at(H + 2), 0]] : [[at(H + 1), q], [at(H + 11), q], [H, q === 2 ? 0 : 2], [H, level > 2 && q !== 1 ? 1 : 0]];
  return { h, q, ring, ask, right, options: shuffle([right, ...[...new Set(near.map((x) => clockText(...x)))].filter((x) => x !== right).slice(0, 3)]) };
}
/* ---------- the piñata ---------- */
export const HEX = { rojo: "#e23c48", amarillo: "#ffc93c", verde: "#45b36b", azul: "#3f8fe0", morado: "#8a5ad0" }, COLORS = Object.keys(HEX);
const KINDS = { paleta: ["las paletas", "lollipops"], caramelo: ["los caramelos", "wrapped sweets"], estrella: ["las estrellas", "stars"] }, HUES = { rojo: "red", amarillo: "yellow", verde: "green", azul: "blue", morado: "purple" };
const many = (c) => ({ rojo: "rojos", amarillo: "amarillos", verde: "verdes", azul: "azules", morado: "morados" })[c]; // los dulces
export const TYPES = Object.keys(KINDS);
/* What they shout: { say, en, is(kind, colour) } */
export function wish(level, r = Math.random) {
  const c = COLORS[Math.floor(r() * 5)], k = TYPES[Math.floor(r() * 3)], [name, en] = KINDS[k], d = COLORS[(COLORS.indexOf(c) + 1 + Math.floor(r() * 4)) % 5], how = [0, Math.floor(r() * 2), 1 + Math.floor(r() * 2), 2 + Math.floor(r() * 3)][level - 1];
  return [
    { say: `¡Los ${many(c)}!`, en: `the ${HUES[c]} ones`, is: (t, x) => x === c },
    { say: `¡${name[0].toUpperCase()}${name.slice(1)}!`, en: `the ${en}`, is: (t) => t === k },
    { say: `¡Los ${many(c)} y los ${many(d)}!`, en: `the ${HUES[c]} and the ${HUES[d]} ones`, is: (t, x) => x === c || x === d },
    { say: `¡Todos menos ${name}!`, en: `everything but the ${en}`, is: (t) => t !== k },
    { say: `Ni los ${many(c)} ni los ${many(d)}: ¡los demás!`, en: `neither the ${HUES[c]} nor the ${HUES[d]} ones: the rest`, is: (t, x) => x !== c && x !== d }
  ][how];
}
