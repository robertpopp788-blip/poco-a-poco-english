/* English words: learning new ones, sorting the ones she already knows, and paragraphs in both directions. The rules and the saved
   fields are the ones these lessons had before v70 (S.items, S.skills.vocab, S.sorted, S.para, S.extra), so old progress counts.
     startWords({ mode })    a round of words       startSort()    the deck       startParagraph()    sentence by sentence */
import "../player/types.js";
import "./meanings.js";
import { startRound, registerRound, player, roundsToday } from "../player.js";
import { state, save } from "../../core/state.js";
import { today, addDays } from "../../core/dates.js";
import { emit } from "../../core/bus.js";
import content from "../../core/content.js";
import { t, esc } from "../../core/i18n.js";
import { checkTyped, wordsOf, wordsEs, alignWords, normT, escRe, deaccent } from "../../core/answers.js";
import { record, pick, shuffle, INTERVALS } from "../../core/progress.js";
import { canListen, canSpeak } from "../../core/speech.js";
import { pictureOf } from "../pictures.js";
import { useFixes, extraAnswers, protestWord, rememberAnswer, fixedSentence } from "../player/check.js";
import { lessonEnd } from "../player/lessons.js";
import { judgeLine } from "../player/line.js";
import { take, mayBeNew, played } from "../player/enough.js";
import { h, words } from "../player/dom.js";

const S = () => state.S, C = () => content.now();
const plain = (x) => String(x).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const esList = (it) => it.es.split("/").map((x) => x.replace(/\([^)]*\)/g, "").trim()).filter(Boolean);
const allowTo = (it) => !/^to /.test(it.en);
const toEn = (it) => (v) => checkTyped(v, [it.en].concat(extraAnswers(S(), it, "en")), allowTo(it));
const toEs = (it) => (v) => checkTyped(plain(v), esList(it).map(plain).concat(extraAnswers(S(), it, "es")), false);
const clozeOf = (it) => { const re = new RegExp("\\b" + escRe(it.en) + "\\b", "i"); return re.test(it.ex) ? it.ex.replace(re, "___") : null; };
/* The recordings belong to the word boards; a lesson word that is also on a board borrows them. (The drawings go by meaning: pictures.js.) */
const onBoard = (en) => (C().boards ? Object.values(C().boards).some((B) => (B.all || [B]).some((b) => (b.list || []).some((w) => w.en.toLowerCase() === en.toLowerCase()))) : false); // these have a recording

/* "My answer should count": checked by the rules, and remembered. */
const log = (row) => emit("protest", row); // core sends it to the daily review
function protestButton(judge, accept) {
  const box = h("div.pl-protest"), b = h("button.press.btn.small", { onclick: (e) => { e.stopPropagation(); const r = judge(); box.replaceChildren(h("p", { text: r.ok ? "You were right! " + r.why : r.why })); if (r.ok) accept(r); } }, words(t("My answer should count", "Mi respuesta es correcta")));
  box.append(b); return box;
}

/* ---------- a round of words ---------- */
/* Words still being learned are always written, in either direction. Strong ones are said, heard or put back into their sentence. */
function wordMode(q, s) {
  if (q.mode) return q.mode;
  if (q.check || q.noMic) return "toEn";
  if (q.retry || !s || s.box <= 4) return q.dir || pick(["toEn", "toEs"]);
  const strong = [canListen && "say", canSpeak && "dictate", clozeOf(q.it) && "cloze"].filter(Boolean);
  return strong.length ? pick(strong) : "toEn";
}
/* What the answer on the stage doesn't say yet: other right words, and the word at work in a sentence. */
function detailOf(it, mode) {
  const other = mode === "toEs" ? esList(it).slice(1) : [], both = mode === "dictate" || mode === "cloze";
  return (both ? `<b>${esc(it.en)}</b> · <span lang="es">${esc(it.es)}</span><br>` : other.length ? `Also <b lang="es">${esc(other.join(", "))}</b><br>` : "") + (it.ex ? esc(it.ex).replace(new RegExp("\\b" + escRe(esc(it.en)), "i"), "<b>$&</b>") : "");
}
function wordItem(q) {
  const it = q.it, s = S().items[it.id], mode = wordMode(q, s), learning = q.isNew || q.retry || (s ? s.box : 0) <= 4;
  const base = { id: it.id, ref: it, dir: mode === "toEs" || mode === "toEn" ? mode : undefined, isNew: q.isNew, practice: q.practice, uncounted: q.check, checkUp: q.check,
    type: "type", dontKnow: learning, detail: detailOf(it, mode), pic: pictureOf(it.en, it.es) };
  const protest = (es) => (x, typed) => protestButton(() => { const r = protestWord(C().vocab, it, typed, es); log({ kind: "word", item: it.id, to_es: es, prompt: es ? it.en : it.es, expected: es ? it.es : it.en, answer: typed, auto_ok: r.ok }); return r; }, () => { rememberAnswer(S(), it, typed, es, today()); x.round.overturn(); });
  if (mode === "say") return { ...base, type: "say", label: t("Say it in English", "Dila en inglés"), text: it.en, ask: { prompt: it.es, start: it.en[0] }, instead: () => wordItem({ ...q, noMic: true }) };
  if (mode === "dictate") return { ...base, listen: it.en, word: onBoard(it.en), answers: [it.en], check: (v) => checkTyped(v, [it.en], allowTo(it)), noAuto: true, slots: true };
  if (mode === "pick") { const wrong = shuffle(C().vocab.filter((v) => v.lvl === it.lvl && v.id !== it.id && !esList(v).some((e) => esList(it).includes(e)))).slice(0, 3).map((v) => v.en); return { ...base, type: "pick", label: t("Which word is it?", "¿Cuál palabra es?"), prompt: it.es, options: [it.en, ...wrong], right: it.en, full: it.en }; }
  if (mode === "cloze") return { ...base, s: clozeOf(it), sub: it.es, answers: [it.en], check: toEn(it), show: it.en, protest: protest(false) };
  if (mode === "toEs") return { ...base, label: t("Write it in Spanish", "Escríbela en español"), prompt: it.en, hear: it.en, word: onBoard(it.en), answers: esList(it), show: esList(it)[0] || it.es, check: toEs(it), lang: "es", say: it.en, protest: protest(true) };
  return { ...base, label: q.check ? t("From memory", "De memoria") : t("Write it in English", "Escríbela en inglés"), prompt: it.es, answers: [it.en], check: toEn(it), slots: true, start: it.en[0], say: it.en, protest: protest(false) };
}
/** The same word asked another way: back in its sentence, by ear, or picked out of four. */
function wordOther(x, look) {
  const it = x.ref, n = wordOther.n = (wordOther.n || 0) + 1, can = [clozeOf(it) && look !== "gap" && "cloze", canSpeak && look !== "dictate" && "dictate", look !== "pick" && "pick"].filter(Boolean);
  return look === "write" || look === "gap" || look === "dictate" ? wordItem({ it, isNew: x.isNew, practice: x.practice, retry: x.retry, check: x.checkUp, mode: can[n % can.length] }) : wordItem({ it, isNew: x.isNew, practice: x.practice, retry: x.retry, check: x.checkUp, mode: "toEn" });
}
/* New words are met first, and asked a couple of cards later. */
function deal(queue) {
  const out = [], old = queue.filter((q) => !q.isNew).map(wordItem), fresh = queue.filter((q) => q.isNew);
  const meet = (q) => ({ type: "meet", id: "meet:" + q.it.id, intro: true, word: q.it.en, means: q.it.es, ex: q.it.ex, pic: pictureOf(q.it.en, q.it.es), own: onBoard(q.it.en) });
  fresh.forEach((q, i) => { out.push(meet(q)); if (old.length) out.push(old.shift()); if (i > 0) out.push(wordItem(fresh[i - 1])); });
  if (fresh.length) out.push(...old.splice(0, 1), wordItem(fresh[fresh.length - 1]));
  out.push(...old);
  /* Every other round of the day warms up with pairs: known words, and the new ones once they've been met. */
  if (roundsToday() % 2) {
    const at = out.findLastIndex((x) => x.type === "meet") + 1, met = [...new Map(queue.filter((q) => (q.isNew ? out.slice(0, at).some((x) => x.id === "meet:" + q.it.id) : true)).map((q) => [q.it.id, q.it])).values()], cards = met.sort((a, b) => !!S().items[a.id] - !!S().items[b.id]).slice(0, 5).map((it) => ({ id: it.id, word: it.en, right: it.es.split("/")[0].trim() }));
    if (cards.length >= 4) out.splice(at, 0, { type: "dash", id: "pairs", intro: true, opener: true, key: "en:words", style: "pairs", cards });
  }
  return out;
}
export function startWords({ mode = "normal", restore = null } = {}) {
  useFixes(content.fixes);
  let items, queue;
  if (restore) { const by = new Map(C().vocab.map((v) => [v.id, v])); queue = restore.items.map((s) => ({ it: by.get(s.id), isNew: s.isNew, practice: s.practice, retry: s.retry, check: s.uncounted })); if (queue.some((q) => !q.it)) return null; items = queue.map(wordItem); }
  else { queue = take("vocab", mode); items = deal(queue); }
  const refs = queue.map((q) => q.it), lv = (it) => C().levels[it.lvl], known = (l) => C().vocab.filter((v) => lv(v) === l && (S().items[v.id]?.box || 0) >= 1).length;
  const levels = [...new Set(refs.map(lv))], was = new Map(levels.map((l) => [l, known(l)]));
  return startRound({
    id: "lesson:words", kind: "words", title: t("Words", "Palabras"), items, restore, resume: { mode },
    again: (x) => wordItem({ it: x.ref, dir: x.dir, practice: x.practice, retry: true }), vary: wordOther,
    onAnswer(x, ok, first, res) {
      if (!first) return;
      record("vocab", x.ref, ok, !!x.practice, res.hard);
      // A new word right at once is asked again in a minute. Right twice, it jumps a box.
      if (x.isNew && ok) queueCheck(x.ref);
    },
    finale: (r) => { if (roundsToday() % 2) return null; // these rounds had their pairs at the start
       const list = [...new Set([...r.missed.map((m) => m.ref), ...refs.slice().reverse()])].slice(0, 6), all = [...new Set(refs)]; return all.length < 4 ? null : { type: "dash", id: "dash", key: "en:words", style: "fuse", cards: list.map((it) => ({ id: it.id, word: it.en, options: [it.es, pick(all.filter((o) => o !== it && o.es !== it.es)).es], right: it.es })) }; },
    onEnd(sum) {
      if (!sum.total) return { pct: 100, score: "", title: t("All caught up!", "¡Vas al día!"), line: t("No words to review right now.", "No hay palabras que repasar.") };
      const v = lessonEnd({ skill: "vocab", mode, sum, miss: (it) => ({ text: it.en, sub: it.es, say: it.en }), again: () => startWords({ mode: "extra" }),
        grew: () => levels.map((l) => ({ name: l, sub: `${known(l)} words known`, from: was.get(l), to: known(l), of: C().vocab.filter((x) => lv(x) === l).length })).filter((g) => g.to > g.from).slice(0, 2) });
      if (sum.extra.dash) v.tags = [{ icon: "checks", text: `Quick finish ${sum.extra.dash.n}/${sum.extra.dash.of}` }];
      return v;
    }
  });
}
const queueCheck = (it) => { const r = player.live; if (r && !r.ended) r.add([wordItem({ it, check: true })], Math.min(3, r.queue.length)); };
registerRound("words", (p, saved) => startWords({ mode: p.mode, restore: saved }));

/* ---------- the deck: which words does she already know? ---------- */
const SORT_N = 12;
const sortedMap = () => (S().sorted = S().sorted || {});
export const unsorted = () => { const s = sortedMap(); return C().vocab.filter((it) => !S().items[it.id] && !s[it.id]); };
export function startSort() {
  useFixes(content.fixes);
  const batch = unsorted().slice(0, SORT_N), total = C().vocab.length;
  const cards = batch.map((it) => { const es = Math.random() < 0.5; return { id: it.id, ref: it, to: es ? "es" : "en", word: es ? it.en : it.es, answer: es ? it.es : it.en, hear: it.en, hearFirst: es, check: es ? toEs(it) : toEn(it), exact: (v) => normT(v) && (es ? esList(it) : [it.en]).some((a) => a.toLowerCase() === v.trim().toLowerCase()) }; });
  const place = (c, known) => {
    const it = c.ref;
    // Known words come back first in 10 to 35 days, so hundreds of them don't return on the same day.
    if (known) S().items[it.id] = { box: 4, due: addDays(today(), 10 + Math.floor(Math.random() * 26)), seen: 1, right: 1, wrong: 0, last: today(), kn: 1 };
    else { sortedMap()[it.id] = 1; const sk = S().skills.vocab; sk.ptr = Math.min(sk.ptr, it.i); }
    save();
  };
  const protest = (x, c, typed, accept) => protestButton(() => { const es = c.to === "es", r = protestWord(C().vocab, c.ref, typed, es); log({ kind: "word", item: c.id, to_es: es, prompt: c.word, expected: c.answer, answer: typed, auto_ok: r.ok }); return r; }, () => { rememberAnswer(S(), c.ref, typed, c.to === "es", today()); setTimeout(accept, 700); });
  return startRound({ id: "lesson:sort", kind: "sort", title: t("Sort your words", "Ordena tus palabras"), leaveNote: t("The words you sorted stay sorted.", "Las que ya ordenaste se quedan ordenadas."),
    items: batch.length ? [{ type: "sort", id: "sort", cards, count: cards.length, place, protest, noRetry: true }] : [],
    onEnd(sum) {
      const left = unsorted().length, k = sum.extra.known || 0, l = sum.extra.learn || 0;
      return { pct: 100, score: String(k || l), scoreSub: k ? (k === 1 ? "word you know" : "words you know") : l === 1 ? "word to learn" : "words to learn", title: left ? t("All sorted!", "¡Ordenadas!") : t("Every word is sorted!", "¡Todas ordenadas!"), line: l && !k ? t("A few at a time.", "Poco a poco.") : l ? t(`${l} new ${l === 1 ? "word" : "words"} to learn, a few at a time.`, `${l} por aprender, poco a poco.`) : t("You knew them all.", "Las sabías todas."),
        grew: [{ name: "Words sorted", sub: `${total - left} of ${total}`, from: total - left - k - l, to: total - left, of: total }], again: left ? { title: t(`${Math.min(SORT_N, left)} more`, `${Math.min(SORT_N, left)} más`), go: () => startSort() } : null, next: { icon: "learn", title: t("Learn new words", "Aprender nuevas"), go: () => startWords() } };
    } });
}

/* ---------- a paragraph in both directions, sentence by sentence (S.para) ---------- */
let pack = null;
function paras() {
  if (pack) return pack;
  const V = C().vocab, low = V.map((v) => v.en.toLowerCase());
  const inside = (text) => { const l = text.toLowerCase(); return V.filter((v, i) => l.includes(low[i]) && new RegExp("\\b" + escRe(v.en) + "(s|es|ed|d|ing)?\\b", "i").test(text)); };
  return (pack = C().paras.map((p, i) => { const s = p.s.map((x) => ({ es: x[0], en: x[1], keys: inside(x[1]) })); return { ...p, id: "p" + i, s, words: [...new Set(s.flatMap((x) => x.keys.map((v) => v.id)))] }; }));
}
const cover = (p) => (p.words.length ? p.words.filter((id) => S().items[id]).length / p.words.length : 1);
export function nextPara() {
  const day = today(), st = (S().para = S().para || {}), all = paras();
  const due = all.filter((p) => st[p.id] && st[p.id].due <= day).sort((a, b) => (st[a.id].due < st[b.id].due ? -1 : 1));
  if (due[0]) return { p: due[0], isNew: false };
  let max = S().level || 1;
  for (let L = 1; L < 3; L++) if (all.filter((p) => p.lvl <= L).every((p) => st[p.id])) max = Math.max(max, L + 1);
  const fresh = all.filter((p) => !st[p.id] && p.lvl <= max).sort((a, b) => cover(b) - cover(a) || a.lvl - b.lvl);
  if (fresh[0] && mayBeNew("paragraph")) return { p: fresh[0], isNew: true };
  const any = all.slice().sort((a, b) => (st[a.id] ? st[a.id].due : "") < (st[b.id] ? st[b.id].due : "") ? -1 : 1);
  return any[0] ? { p: any[0], isNew: false, practice: true } : null;
}
export function startParagraph() {
  useFixes(content.fixes);
  const nx = nextPara(); if (!nx) return null;
  const p = nx.p, flip = Math.random() < 0.5, lines = p.s.map((x, i) => { const es = (i % 2 === 1) !== flip; return { text: es ? x.en : x.es, model: es ? x.es : x.en, lang: es ? "en" : "es", to: es ? "es" : "en", es, keys: x.keys }; });
  const split = (l) => (l.es ? wordsEs : wordsOf), scores = [];
  /* The share of the words decides when it comes back, as always. What she is told goes by the meaning (line.js); into English the small words are looked at too. */
  const judge = (k, v) => {
    const l = lines[k], cut = split(l), target = cut(l.model), fixed = fixedSentence(p.id + "-" + k, v, cut), hit = fixed ? target.map(() => true) : alignWords(target, cut(v)), score = hit.filter(Boolean).length / target.length;
    const r = fixed ? { ok: true, right: true, html: null } : judgeLine({ id: p.id, k, line: l, typed: v, accept: () => { scores[k] = 1; } }); let off = 0;
    if (r.right && (r.claimed || (l.es && r.kind === "right"))) return { ...r, score: 1 }; // the same said with other words, in her own language
    if (!r.right || l.es || score >= 0.85) return { ...r, score };
    const html = l.model.split(/\s+/).map((w) => { const n = cut(w).length, ok = Array.from({ length: n }, (_, i) => hit[off + i]).every(Boolean); off += n; return ok ? esc(w) : `<span class="key miss">${esc(w)}</span>`; }).join(" ");
    return { ...r, score, stay: true, html, mine: null, title: t("One good way", "Una buena forma"), head: t("The idea is right. Look at the small words.", "La idea es correcta. Mira las palabras chicas.") };
  };
  return startRound({ id: "lesson:paragraph", kind: "paragraph", title: p.title,
    items: [{ type: "lines", id: p.id, title: p.title, lines, count: lines.length, noRetry: true, help: (k) => lines[k].keys.map((v) => (lines[k].es ? { w: v.es.split("/")[0].trim(), m: "" } : { w: v.en, m: "" })),
      live: (k, v) => { const cut = split(lines[k]); return alignWords(cut(lines[k].model), cut(v)); },
      judge(k, v) { const r = judge(k, v); scores[k] = r.score; return r; },
      finish: () => ({ ok: true }) }],
    onEnd(sum) {
      const avg = scores.reduce((a, b) => a + b, 0) / Math.max(1, scores.length), all = (S().para = S().para || {}), st = all[p.id] || (all[p.id] = { box: 0, due: today(), seen: 0 });
      st.seen++; st.last = today(); st.best = Math.max(st.best || 0, avg);
      if (!nx.practice) {
        if (avg >= 0.8) { st.box = Math.min(INTERVALS.length - 1, st.box + 1); st.due = addDays(today(), INTERVALS[st.box]); }
        else if (avg < 0.55) { st.box = Math.max(0, st.box - 2); st.due = addDays(today(), 1); }
        else st.due = addDays(today(), 1);
      }
      played("paragraph", "normal", nx.isNew ? 1 : 0);
      return { pct: Math.round(avg * 100), score: Math.round(avg * 100) + "%", line: avg >= 0.8 ? null : t("This paragraph comes back tomorrow.", "Este párrafo vuelve mañana."), missed: sum.extra.lines || [], notes: avg >= 0.8 && !nx.practice ? [st.box < 2 ? t("This paragraph comes back tomorrow.", "Este párrafo vuelve mañana.") : t(`This paragraph comes back in ${INTERVALS[st.box]} days.`, `Este párrafo vuelve en ${INTERVALS[st.box]} días.`)] : [], again: { title: t("Another paragraph", "Otro párrafo"), go: () => startParagraph() } };
    } });
}
export { deaccent };
