/* The word boards, A1 to C2, on both language sides. A word: { en: the word being learned, es: what it means, ex, pic, pos, g }.
   (On the Spanish side `en` holds the Spanish word, so the same game works for both.)
     "tap"  the meaning comes up, you press the word and it turns into its drawing       "one"  one word at a time, typed */
import * as pr from "../../core/progress.js";
import { app, t, esc, asset, words, say, sayWord, seen } from "./deps.js";
import { shuffle } from "./score.js";
import { checkTyped, checkEs, esAnswers, bareEs, ART, esMatch } from "./text.js";
import { board } from "./board.js";
import { solo } from "./solo.js";
import { play } from "./play.js";
import { finish, go } from "./report.js";
import { boardName, boardPics } from "./last.js";
import { introduce } from "./meet.js";

const isEs = () => app.side === "es";
export const blank = (w, full) => esc(w.ex).replace("___", full ? `<b>${esc(w.en)}</b>` : '<span class="gap"></span>');
const speak = (w, art) => (w.pic ? sayWord(w.en) : say(art && art !== "el/la" ? `${art} ${w.en}` : w.en));
export const wordPeek = (w) => ({ img: w.pic, title: (artOf(w) ? artOf(w) + " " : "") + w.en, sub: w.es, text: w.ex ? blank(w, true) : "", say: w.en, sentence: w.ex.replace("___", w.en), word: !!w.pic, lang: isEs() ? "es" : "en" });

/* Spanish nouns: the article, and a note when another one was typed. */
const EL = /^(agua|águila|alma|arma|acta|hambre|hacha|aula|área|ala|hada|ancla|arpa|asma|ave|habla)( |$)/; // feminine, but "el agua", "el acta de nacimiento"
const POS = { noun: "noun", verb: "verb", adj: "adjective", adv: "adverb", phrase: "phrase" };
export const artOf = (w) => ({ m: "el", f: EL.test(w.en) ? "el" : "la", mp: "los", fp: "las", mf: "el/la" })[w.g] || "";
export const posLabel = (w) => (POS[w.pos] || "") + (w.pos === "noun" && artOf(w) ? ` (${artOf(w)})` : "");
export function artNote(input, w) {
  const a = (String(input).trim().toLowerCase().match(ART) || [])[1], want = artOf(w);
  if (!a || !want || want === "el/la") return "";
  return ({ un: "el", una: "la", unos: "los", unas: "las" }[a] || a) === want ? "" : ` It's <b>${want} ${esc(w.en)}</b>.`;
}
export function judge(v, w, es) { // a saying can start with an article of its own
  const ans = es ? esAnswers(w.en, w.pos === "adj") : null, typed = es && !ART.test(w.en) ? bareEs(v) : v, r = es ? checkEs(typed, ans) : checkTyped(v, [w.en], true);
  if (r === "empty" || r === "no") return { r };
  const m = r === "accent" ? `Watch the accent: <b>${esc(esMatch(typed, ans))}</b>.` : r === "close" ? words("Close enough! Check the spelling.", "¡Casi! Revisa la ortografía.") : "", note = es ? artNote(v, w) : "";
  return { r, msg: m || note ? (m || words("Right!", "¡Bien!")) + note : "" };
}

export const byId = (id, n) => { const all = pr.allBoards(); return all.find((B) => (isEs() ? pr.boardId(B) === id : B.key === id && (B.n || 1) === (n || 1))) || (/-\d+$/.test(id || "") && all.find((B) => B.key === id.replace(/-\d+$/, "") && (B.n || 1) === +id.match(/\d+$/)[0])) || (id && all.find((B) => B.key === id)) || pr.boardNow(); };
export const ref = (B) => ({ set: "words", id: isEs() ? pr.boardId(B) : B.key, n: B.n || 1 });
/* "B1 Work", "A1 First words": the level and what the board is about */
export const titleOf = (B) => boardName(B).title;
/* The board after this one: the next in its level, then the first of the next level. */
function after(B) {
  const L = pr.boards(), all = L[B.key].all || [L[B.key]], i = all.indexOf(B); if (i >= 0 && all[i + 1]) return all[i + 1];
  const ks = Object.keys(L); return L[ks[ks.indexOf(B.key) + 1]] || null;
}
export function pick(B) { const A = pr.boards()[B.key], P = app.P(); P.wbLevel = B.key; if (A.all) (P.wbNum = P.wbNum || {})[B.key] = A.all.indexOf(B) + 1; app.save(); }

export function open(params) {
  if (params.mode === "see") return app.go("boards", { id: params.id, n: params.n || 1, hard: params.hard }, { replace: true });
  const B = byId(params.id, params.n), es = isEs(), mode = params.mode === "one" ? "one" : "tap", hard = !!params.hard, only = params.only && new Set(params.only), asked = only ? B.list.filter((w) => only.has(w.en)) : B.list, missed = new Set(), nb = after(B);
  const name = titleOf(B), pics = {}, mean = (w) => (es || app.helpOn() ? w.es : ""); // Spanish under an English word is help, and follows its setting
  if (!B.plain) B.list.forEach((w) => { if (w.pic) (pics[w.pic] = new Image()).src = asset(w.pic); });
  const last = only ? null : { set: "words", mode, ...boardName(B), pics: boardPics(B), params: ref(B), bests: pr.boardRecord(B).bests, key: pr.boardKey(B, false, mode) };
  const note = (w, ok, easy) => { if (!ok) missed.add(w); seen(B, w.en, easy ? { ok, easy } : { ok }); };
  const done = finish({
    hard, last, game: B, key: pr.boardKey(B, hard, mode), bests: pr.boardRecord(B).bests, thing: pr.boardThing(B), first: () => !fresh.done, real: !only, again: () => go(params),
    missed: () => [...missed].map((w) => ({ id: w.en, text: w.en, sub: w.es, say: w.ex ? `${w.en}. ${w.ex.replace("___", w.en)}` : w.en, img: w.pic })), practise: (ids) => go({ ...params, only: ids }),
    next: only ? { title: t("The whole board", "Todo el tablero"), go: () => go({ ...params, only: undefined }) } : nb && { title: t(`Next: ${titleOf(nb)}`, "Siguiente tablero"), go: () => { pick(nb); go({ ...ref(nb), mode, hard }); } }
  });
  // A word typed that is really another one: what it means, which is what they mixed up
  const real = (v, w) => { const x = [...B.list, ...pr.allBoards().flatMap((b) => b.list)].find((y) => y.en !== w.en && y.es !== w.es && judge(v, y, es).r === "ok"); return x ? { html: words(`“${x.en}” is ${x.es}.`, `“${x.en}” es ${x.es}.`) } : null; };
  const fresh = { done: pr.boardDone(B) }, common = { id: pr.boardThing(B), title: name, total: asked.length, hard, last, items: asked, idOf: (w) => w.en, missed, resume: params.resume, finish: done };
  const queue = shuffle(asked), meet = only ? null : introduce(queue, wordPeek, { kind: "words" });
  if (mode === "one") return play({ ...common, view: solo({
    kind: "word", items: queue, meet, real, gap: 3, wait: [1150, 2600], id: (w) => w.en, caps: "off", lang: es ? "es" : "en", ph: es ? "Type it in Spanish" : "Type it in English",
    start: words("Type it and press Enter.", "Escríbelo y presiona Enter."),
    ask: (w) => ({ label: es ? "In Spanish?" : words("In English?", "¿En inglés?"), main: esc(w.es), sub: es ? (w.pos ? `<span class="chip">${esc(posLabel(w))}</span>` : "") : hard ? "" : blank(w) }),
    judge: (v, w) => judge(v, w, es), hint: (w, k) => (hard ? null : [`It starts with “${w.en.slice(0, k)}”.`, `Empieza con “${w.en.slice(0, k)}”.`]),
    seen: (w, ok) => note(w, ok), say: (w) => speak(w, es && w.pos === "noun" ? artOf(w) : ""),
    answer: (w) => ({ art: w.pic ? `<img src="${asset(w.pic)}" alt="">` : "", main: (es && w.pos === "noun" && artOf(w) ? `<small>${artOf(w)}</small> ` : "") + esc(w.en), sub: hard || es ? esc(w.es) : blank(w, true) })
  }) });
  return play({ ...common, view: board({
    kind: "words", mode: "find", hard, cells: shuffle(B.list), queue, meet, title: name, id: (w) => w.en,
    tile: { ratio: 1.25, minW: 78, minH: 50, tall: B.plain ? 1.05 : 1.2, roomy: 132, texts: B.list.map((w) => w.en), pairs: B.list.map((w) => [w.en, mean(w)]), pic: B.list.some((w) => w.pic) }, alt: (w) => w.en, peek: wordPeek,
    front: (w) => `<span class="bd-word" lang="${es ? "es" : "en"}">${esc(w.en)}</span>`,
    open: (w) => { const cap = `<b lang="${es ? "es" : "en"}">${esc(w.en)}</b>${mean(w) ? `<small lang="${es ? "en" : "es"}">${esc(w.es)}</small>` : ""}`; return w.pic ? `<span class="bd-pic"><img src="${asset(w.pic)}" alt="" draggable="false"><span class="cap">${cap}</span></span>` : `<span class="bd-plain">${cap}</span>`; },
    ask: (w) => ({ label: es ? "Which word is" : words("Which word is", "¿Cuál es?"), main: esc(w.es), sub: hard || !w.ex ? "" : blank(w) }),
    same: (c, w) => c === w, named: (w) => `<b>${esc(w.en)}</b>: ${esc(w.es)}.`, keys: { type: "letters", of: (w) => w.en.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/^(el|la|los|las) /, "") },
    seen: (w, ok) => note(w, ok, true), say: (w) => speak(w)
  }) });
}
