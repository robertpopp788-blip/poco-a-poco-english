/* Checking Spanish answers. The rules are core/answers.js (v90's); this adds what the Spanish lessons and boards need on top:
   a missing accent, ñ or ¿¡ is forgiven but named ("accent"), one slip in a word of 5+ letters is "close",
   the article is optional, and every accepted variant in the content counts. Pure functions, no page. */
import { normT, deaccent, escRe, esWordRe, ART, bareEs, plainEs, esAnswers, checkTyped, checkEs, esMatch, wordsEs, alignWords } from "../../core/answers.js";
export { normT, deaccent, escRe, esWordRe, ART, bareEs, plainEs, esAnswers, checkTyped, checkEs, esMatch, wordsEs, alignWords };
const choices = (w) => String(w).split("/").map((x) => x.replace(/\([^)]*\)/g, "").trim()).filter(Boolean);

/** A vocabulary word's Spanish answers, with the ones its English note gives: "bedroom (also: el cuarto)", "friend (male; female: la amiga)". */
export function esWordAnswers(it) {
  const notes = [].concat(...(String(it.en).match(/\(([^)]*)\)/g) || []).map((n) => n.slice(1, -1).split(";")))
    .map((p) => (p.trim().match(/^(?:also|female):\s*(.+)$/i) || [])[1]).filter(Boolean);
  return esAnswers(it.es, true).concat(...notes.map((x) => esAnswers(x.replace(/,/g, "/"))));
}
/** Its English answers: each " / " choice without notes, with or without "to". */
export const enAnswers = (en) => choices(en).reduce((a, x) => a.concat(x, /^to /i.test(x) ? [x.slice(3)] : []), []);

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
