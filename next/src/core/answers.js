/* Checking what the learner typed or said. Carried over from v90's app.js unchanged; "es" is the Spanish side. */
import { side } from "./state.js";
import { esc } from "./i18n.js";
const isEs = () => side() === "es";

export const normT = (s) => String(s).toLowerCase().replace(/[’‘]/g, "'").replace(/'/g, "").replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
export function lev(a, b) {
  const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}
export function checkTyped(input, answers, allowTo) {
  const n = normT(input);
  if (!n) return "empty";
  const as = answers.map(normT);
  if (as.includes(n)) return "ok";
  if (allowTo && n.startsWith("to ") && as.includes(n.slice(3))) return "ok";
  if (as.some((a) => a.length >= 5 && lev(n, a) <= 1)) return "close";
  return "no";
}
/* Spanish answers: missing accents, ñ (n) and ¿?¡! are forgiven, but "accent" is returned so the right spelling can be shown.
   answers can carry an article ("la casa"): typing just "casa" counts too. adj: a one-word answer without an article is an
   adjective (vocab keeps nouns with their article), stored masculine, so the feminine counts too (preocupado -> preocupada). */
export const ART = /^(el|la|los|las|un|una|unos|unas) /i;
export const bareEs = (w) => String(w).trim().replace(ART, "");
export const esAnswers = (w, adj) => String(w).split("/").map((x) => x.replace(/\([^)]*\)/g, "").trim()).filter(Boolean)
  .reduce((a, x) => a.concat(x, bareEs(x) !== x ? [bareEs(x)] : [], adj && !ART.test(x) && /^[^\s]{3,}os?$/i.test(x) ? [x.replace(/o(s?)$/i, "a$1")] : []), []);
export const plainEs = (s) => String(s).toLowerCase().replace(/[’‘']/g, "").replace(/[^a-z0-9áéíóúüñ\s]/g, " ").replace(/\s+/g, " ").trim();
export function checkEs(input, answers) {
  const r = checkTyped(deaccent(input), answers.map(deaccent), false);
  return r === "ok" && !answers.some((a) => plainEs(a) === plainEs(input)) ? "accent" : r;
}
// The right spelling to show after "accent": the answer that matched, accents and all.
export const esMatch = (input, answers) => answers.find((a) => normT(deaccent(a)) === normT(deaccent(input))) || answers[0];
export const accentMsg = (input, answers) => `Watch the accent: <b>${esc(esMatch(input, answers))}</b>`;
// Words of a Spanish sentence, without accents (for comparing what was said or typed)
export const wordsEs = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);
export const wordsT = (s) => (isEs() ? wordsEs(s) : wordsOf(s)); // words in the language being learned
export const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); // text to match as-is in a RegExp
// A whole Spanish word or phrase inside a text. \b only knows a-z, so the edges are "not a letter" in any alphabet (\p{L}, u flag).
// The word is the second group: text.replace(re, (m, pre, w) => pre + ...).
export const esWordRe = (src, flags) => new RegExp("(^|[^\\p{L}\\p{N}])(" + src + ")(?![\\p{L}\\p{N}])", (flags || "") + "u");
export const deaccent = (x) => String(x).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

export function wordsOf(s) {
  return String(s).toLowerCase().replace(/[’‘]/g, "'").replace(/can't/g, "cannot").replace(/won't/g, "will not")
    .replace(/n't/g, " not").replace(/'m/g, " am").replace(/'re/g, " are").replace(/'ve/g, " have").replace(/'ll/g, " will").replace(/'d/g, " would")
    .replace(/[^a-z0-9'\s]/g, " ").split(/\s+/).filter(Boolean);
}
export function alignWords(target, heard) {
  const eq = (a, b) => a === b || (a.length >= 5 && b.length >= 5 && lev(a, b) <= 1);
  const m = target.length, n = heard.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++)
    dp[i][j] = eq(target[i - 1], heard[j - 1]) ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  const hit = new Array(m).fill(false);
  let i = m, j = n;
  while (i > 0 && j > 0) {
    if (eq(target[i - 1], heard[j - 1])) { hit[i - 1] = true; i--; j--; }
    else if (dp[i - 1][j] >= dp[i][j - 1]) i--; else j--;
  }
  return hit;
}


export const CLOSE = [["manager", "boss"]];
export const close = (a, b) => CLOSE.some((g) => g.includes(a) && g.includes(b));
/* True if every word of `answer` was heard. */
export function heardAll(answer, txt) {
  const t = wordsT(answer), hit = alignWords(t, wordsT(txt));
  return t.length > 0 && hit.every(Boolean);
}
