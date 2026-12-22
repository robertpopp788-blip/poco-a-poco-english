/* Checking typed answers. Ported from v90 (app.js), rule for rule. No DOM, no state. */
export const deaccent = (x) => String(x).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
export const normT = (s) => String(s).toLowerCase().replace(/[’‘]/g, "'").replace(/'/g, "").replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
export const flat = (s) => normT(s).replace(/ /g, "");
export const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function lev(a, b) {
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}

// "empty", "ok", "close" (one typo in an answer of five letters or more) or "no"
export function checkTyped(input, answers, allowTo) {
  const n = normT(input);
  if (!n) return "empty";
  const as = answers.map(normT);
  if (as.includes(n)) return "ok";
  if (allowTo && n.startsWith("to ") && as.includes(n.slice(3))) return "ok";
  if (as.some((a) => a.length >= 5 && lev(n, a) <= 1)) return "close";
  return "no";
}

/* Spanish: missing accents, ñ (n) and ¿?¡! are forgiven, but "accent" is returned so the right spelling can be shown.
   Answers can carry an article ("la casa"): typing just "casa" counts too. adj: the feminine of an adjective counts. */
export const ART = /^(el|la|los|las|un|una|unos|unas) /i;
export const bareEs = (w) => String(w).trim().replace(ART, "");
export const esAnswers = (w, adj) => String(w).split("/").map((x) => x.replace(/\([^)]*\)/g, "").trim()).filter(Boolean)
  .reduce((a, x) => a.concat(x, bareEs(x) !== x ? [bareEs(x)] : [], adj && !ART.test(x) && /^[^\s]{3,}os?$/i.test(x) ? [x.replace(/o(s?)$/i, "a$1")] : []), []);
const plainEs = (s) => String(s).toLowerCase().replace(/[’‘']/g, "").replace(/[^a-z0-9áéíóúüñ\s]/g, " ").replace(/\s+/g, " ").trim();
export function checkEs(input, answers) {
  const r = checkTyped(deaccent(input), answers.map(deaccent), false);
  return r === "ok" && !answers.some((a) => plainEs(a) === plainEs(input)) ? "accent" : r;
}
export const esMatch = (input, answers) => answers.find((a) => normT(deaccent(a)) === normT(deaccent(input))) || answers[0];
