/* Checking Spanish answers. The rules are v90's, moved here as they were (app.js "text matching" and the Word House):
   a missing accent, ñ or ¿¡ is forgiven but named ("accent"), one slip in a word of 5+ letters is "close",
   the article is optional, and every accepted variant in the content counts. Pure functions, no page. */
export const normT = (s) => String(s).toLowerCase().replace(/[’‘]/g, "'").replace(/'/g, "").replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
export const deaccent = (x) => String(x).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
export const escRe = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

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

/** English answers (and the base of the Spanish check): "ok", "close", "no" or "empty". */
export function checkTyped(input, answers, allowTo) {
  const n = normT(input);
  if (!n) return "empty";
  const as = answers.map(normT);
  if (as.includes(n)) return "ok";
  if (allowTo && n.startsWith("to ") && as.includes(n.slice(3))) return "ok";
  if (as.some((a) => a.length >= 5 && lev(n, a) <= 1)) return "close";
  return "no";
}

export const ART = /^(el|la|los|las|un|una|unos|unas) /i;
export const bareEs = (w) => String(w).trim().replace(ART, "");
export const plainEs = (s) => String(s).toLowerCase().replace(/[’‘']/g, "").replace(/[^a-z0-9áéíóúüñ\s]/g, " ").replace(/\s+/g, " ").trim();
const choices = (w) => String(w).split("/").map((x) => x.replace(/\([^)]*\)/g, "").trim()).filter(Boolean);

/** "la casa" also takes "casa". adj: a one-word answer without an article is an adjective kept in the masculine, so the feminine counts too. */
export const esAnswers = (w, adj) => choices(w).reduce((a, x) => a.concat(x, bareEs(x) !== x ? [bareEs(x)] : [],
  adj && !ART.test(x) && /^[^\s]{3,}os?$/i.test(x) ? [x.replace(/o(s?)$/i, "a$1")] : []), []);

/** A vocabulary word's Spanish answers, with the ones its English note gives: "bedroom (also: el cuarto)", "friend (male; female: la amiga)". */
export function esWordAnswers(it) {
  const notes = [].concat(...(String(it.en).match(/\(([^)]*)\)/g) || []).map((n) => n.slice(1, -1).split(";")))
    .map((p) => (p.trim().match(/^(?:also|female):\s*(.+)$/i) || [])[1]).filter(Boolean);
  return esAnswers(it.es, true).concat(...notes.map((x) => esAnswers(x.replace(/,/g, "/"))));
}
/** Its English answers: each " / " choice without notes, with or without "to". */
export const enAnswers = (en) => choices(en).reduce((a, x) => a.concat(x, /^to /i.test(x) ? [x.slice(3)] : []), []);

/** "ok" | "accent" (right, but an accent or ñ is missing) | "close" | "no" | "empty" */
export function checkEs(input, answers) {
  const r = checkTyped(deaccent(input), answers.map(deaccent), false);
  return r === "ok" && !answers.some((a) => plainEs(a) === plainEs(input)) ? "accent" : r;
}
/** The answer that matched, accents and all. */
export const esMatch = (input, answers) => answers.find((a) => normT(deaccent(a)) === normT(deaccent(input))) || answers[0];
/** The letters to point at after "accent": [[letter, isTheOneMissed], ...] of the right spelling. */
export function accentMarks(input, answers) {
  const right = esMatch(input, answers), typed = [...plainEs(input).replace(/\s/g, "")];
  let i = 0;
  return [...right].map((c) => (/[\p{L}\p{N}]/u.test(c) ? [c, c.toLowerCase() !== typed[i++]] : [c, false]));
}

/* Boards: the article of a noun, and a note when the wrong one was typed. "el agua" is feminine and still takes el. */
const EL_FEM = /^(agua|águila|alma|arma|acta|hambre|hacha|aula|área|ala|hada|ancla|arpa|asma|ave|habla)( |$)/;
export const boardArticle = (w) => ({ m: "el", f: EL_FEM.test(w.en) ? "el" : "la", mp: "los", fp: "las", mf: "el/la" })[w.g] || "";
export const isElFem = (word) => EL_FEM.test(bareEs(word).toLowerCase());
export function articleNote(input, w) {
  const a = (String(input).trim().toLowerCase().match(ART) || [])[1], want = boardArticle(w);
  if (!a || !want || want === "el/la") return "";
  return ({ un: "el", una: "la", unos: "los", unas: "las" }[a] || a) === want ? "" : `${want} ${w.en}`;
}
/** A word on a Spanish board (en holds the Spanish word there): [verdict, the answers it was checked against]. */
export function checkBoardEs(input, w) {
  const answers = esAnswers(w.en, w.pos === "adj"), typed = ART.test(w.en) ? input : bareEs(input);
  return [checkEs(typed, answers), answers, typed];
}

/* Speech: words without accents, and which words of the sentence were heard. */
export const wordsEs = (s) => deaccent(s).replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);
export function alignWords(target, heard) {
  const eq = (a, b) => a === b || (a.length >= 5 && b.length >= 5 && lev(a, b) <= 1);
  const m = target.length, n = heard.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) dp[i][j] = eq(target[i - 1], heard[j - 1]) ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  const hit = new Array(m).fill(false);
  let i = m, j = n;
  while (i > 0 && j > 0) {
    if (eq(target[i - 1], heard[j - 1])) { hit[i - 1] = true; i--; j--; }
    else if (dp[i - 1][j] >= dp[i][j - 1]) i--; else j--;
  }
  return hit;
}
/** True if every word of the answer is in what was heard. */
export function heardAll(answer, txt) {
  const t = wordsEs(answer);
  return t.length > 0 && alignWords(t, wordsEs(txt)).every(Boolean);
}
/** A spoken sentence against its text: { score 0..1, words: [[word as written, heard?], ...] } */
export function scoreSpoken(text, txt) {
  const target = wordsEs(text), hit = alignWords(target, wordsEs(txt));
  let off = 0;
  const words = String(text).split(/\s+/).filter(Boolean).map((w) => {
    const n = wordsEs(w).length, ok = Array.from({ length: n }, (_, k) => hit[off + k]).every(Boolean);
    off += n;
    return [w, ok];
  });
  return { score: target.length ? hit.filter(Boolean).length / target.length : 0, words };
}

/** Finds a whole Spanish word or phrase: \b only knows a-z, so the edges are "not a letter" in any alphabet. The word is group 2. */
export const esWordRe = (src, flags) => new RegExp("(^|[^\\p{L}\\p{N}])(" + src + ")(?![\\p{L}\\p{N}])", (flags || "") + "u");
