/* Local days as "YYYY-MM-DD" (the save's own format). gx() is in i18n.js. */
import "../../../util.js";
const U = globalThis.POCO_UTIL, pad = (n) => String(n).padStart(2, "0");
export const dayKey = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
export const today = () => dayKey(new Date());
export const addDays = (k, n) => U.addD(k, n);
export const daysBetween = (a, b) => U.diff(a, b);
export const monday = (k) => U.monday(k);
export { pad };
