/* Local days as "YYYY-MM-DD" (the save's own format). gx() is in i18n.js. */
import U from "../../../util.js?core"; // by name: a file imported only for its side effect can land in a chunk that runs too late
const pad = (n) => String(n).padStart(2, "0");
export const dayKey = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
export const today = () => dayKey(new Date());
export const addDays = (k, n) => U.addD(k, n);
export const daysBetween = (a, b) => U.diff(a, b);
export const monday = (k) => U.monday(k);
export { pad };
