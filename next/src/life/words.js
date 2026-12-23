/* Words shared by the island life screens, always as [English, Spanish]. */
import { item, farms, pets } from "./eco.js";
import { dnum, diff, addD } from "./rules/dates.js";

const DAYS = [["Sunday", "domingo"], ["Monday", "lunes"], ["Tuesday", "martes"], ["Wednesday", "miércoles"], ["Thursday", "jueves"], ["Friday", "viernes"], ["Saturday", "sábado"]];
const MONTHS = [["Jan", "ene"], ["Feb", "feb"], ["Mar", "mar"], ["Apr", "abr"], ["May", "may"], ["Jun", "jun"], ["Jul", "jul"], ["Aug", "ago"], ["Sep", "sep"], ["Oct", "oct"], ["Nov", "nov"], ["Dec", "dic"]];
export const weekday = (key) => DAYS[(dnum(key) + 4) % 7];
/* A day the way people say it: today, tomorrow, Thursday, Jan 4. */
export function dayName(key, today) {
  if (!/^\d{4}-\d\d-\d\d/.test(key)) return ["some time ago", "hace tiempo"]; // a date that couldn't be read
  const n = diff(today, key);
  if (n === 0) return ["today", "hoy"];
  if (n === 1) return ["tomorrow", "mañana"];
  if (n === -1) return ["yesterday", "ayer"];
  if (n > 1 && n < 7) return [weekday(key)[0], "el " + weekday(key)[1]];
  const [, m, d] = key.split("-");
  return [`${MONTHS[m - 1][0]} ${+d}`, `${+d} de ${MONTHS[m - 1][1]}`];
}
/* Every number a player reads: 4,673. */
export const num = (n) => Number(n || 0).toLocaleString("en");
export const days = (n) => [`${n} ${n === 1 ? "day" : "days"}`, `${n} ${n === 1 ? "día" : "días"}`];
export const nameOf = (id) => { const it = item(id) || pets.types.get(id); return it ? [it.en, it.es] : [id, id]; };
export const petName = nameOf;
export const low = ([en, es]) => [en.charAt(0).toLowerCase() + en.slice(1), es.charAt(0).toLowerCase() + es.slice(1)];
export const farmName = (key) => { const f = farms.find((x) => x.key === key); return f ? [f.en, f.es] : [key, key]; };
/* "3 tomatoes": the catalog has singular names, so counts read "Tomato ×3". */
export const times = (id, n) => { const [en, es] = nameOf(id); return n === 1 ? [en, es] : [`${en} ×${n}`, `${es} ×${n}`]; };
export const hourName = (h) => (h % 12 || 12) + (h < 12 ? " am" : " pm");
const hora = (h) => `${h === 1 || h === 13 ? "a la" : "a las"} ${hourName(h)}`;
/* When a closed village shop opens again. s: a shop from the rules (view or list), now: { date, hour } */
export function opensAt(s, { date, hour }) {
  if (s.why === "taxes") return ["Closed until your taxes are paid", "Cerrado hasta que pagues tus impuestos"];
  const shut = s.hours?.closed || s.closedDays || [], off = (d) => shut.includes((dnum(d) + 4) % 7), at = [hourName(s.opens), hora(s.opens)];
  if (!off(date) && hour < s.opens) return [`Opens at ${at[0]}`, `Abre ${at[1]}`];
  for (let i = 1; i < 8; i++) { const d = addD(date, i); if (!off(d)) return i === 1 ? [`Opens tomorrow at ${at[0]}`, `Abre mañana ${at[1]}`] : [`Opens on ${weekday(d)[0]} at ${at[0]}`, `Abre el ${weekday(d)[1]} ${at[1]}`]; }
  return ["Closed today", "Cerrado hoy"];
}
export const openTill = (s) => [`Open until ${hourName(s.closes)}`, `Abierto hasta ${hora(s.closes).slice(2)}`];
/* "a, b and c" */
export const and = (list) => {
  const join = (w, i) => { const l = list.map((x) => x[i]); return l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + ` ${w} ` + l[l.length - 1]; };
  return [join("and", 0), join("y", 1)];
};
