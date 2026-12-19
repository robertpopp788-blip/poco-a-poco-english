/* Unit tests for the Translate lesson's checker (translate.js).
   Run: node translate_test.js   (exits 1 on any failure) */
"use strict";
const T = require("./translate.js");
global.window = global;
require("./paras.js");
require("./es/paras.js");

let fails = 0, passes = 0;
const ok = (cond, msg) => { if (cond) passes++; else { fails++; console.log("  FAIL " + msg); } };
const section = (t) => console.log("\n" + t);

section("Words: accents, capitals, punctuation, contractions, digits");
{
  const w = (s, l) => T.words(s, l).map((x) => x.w).join(" ");
  ok(w("¡Mañana, José está aquí!", "es") === "manana jose esta aqui", "accents and punctuation go");
  ok(w("I don't know. She's here.", "en") === "i do not know she here", "contractions open up");
  ok(w("at 6", "en") === "at six" && w("a las 6", "es") === "a las seis", "digits become number words");
  ok(T.words("Hola, ¿qué tal?", "es").map((x) => x.raw).join("|") === "Hola|qué|tal", "each word keeps its spelling");
}

section("Same word, another ending");
{
  ok(T.same("house", "houses", "en") && T.same("casa", "casas", "es"), "plural");
  ok(T.same("comer", "comemos", "es") && T.same("trabajo", "trabajamos", "es"), "verb endings");
  ok(!T.same("cat", "car", "en") && !T.same("carta", "carro", "es"), "different words stay different");
  ok(T.same("peliculas", "pelicula", "es") && T.same("despues", "luego", "es"), "synonyms with endings");
  ok(!T.same("nino", "pequeno", "es"), "two groups sharing a word (chico) don't join up");
  ok(T.same("camion", "autobus", "es") && T.same("movie", "film", "en"), "synonyms");
}

section("Checking a translation");
{
  const model = "Me despierto a las seis. Desayuno con mi familia.";
  const full = T.check("Me despierto a las 6 y desayuno con mi familia", model, "es");
  ok(full.score === 1 && full.verdict === "ok" && !full.missed.length, "all key words, any order, digits ok");
  const acc = T.check("me despierto a las seis desayuno con mi familia", model.replace("Desayuno", "Desayúno"), "es");
  ok(acc.score === 1, "accents don't matter");
  const part = T.check("Me levanto a las seis y desayuno con mi familia", model, "es");
  ok(part.score === 0.75 && part.verdict === "ok" && part.missed.join() === "despierto", "one key word of four missed: still ok, and it's named");
  const half = T.check("Desayuno con mi familia", model, "es");
  ok(half.verdict === "close" && half.missed.join() === "despierto,seis", "half the key words: close");
  const bad = T.check("Tengo un perro", model, "es");
  ok(bad.verdict === "no" && bad.score === 0, "nothing matching: no");
  ok(T.check("   ", model, "es").verdict === "empty", "empty answer");
  const en = T.check("In the evening I cook dinner and I watch a film", "In the evening I cook dinner and watch a movie.", "en");
  ok(en.verdict === "ok", "English: synonyms and extra small words are fine");
  const mix = T.check("watch a movie dinner cook evening", "In the evening I cook dinner and watch a movie.", "en");
  ok(mix.score === 1, "word order doesn't matter (meaning overlap only)");
  const marks = T.check("x", "The cat, the dog.", "en").parts;
  ok(marks.length === 4 && marks.filter((p) => p.key).map((p) => p.w).join() === "cat,dog", "marks line up with the model's words, small words aren't key");
}

section("Every paragraph: its own model scores 100%, and has key words");
{
  const pack = (list, es) => list.map((p) => ({ title: p.title, model: p.s.map((x) => x[0]).join(" "), lang: es ? "en" : "es" }));
  const all = pack(window.PARAS, false).concat(pack(window.ES_PARAS, true));
  ok(all.length >= 30, `${all.length} paragraphs`);
  all.forEach((p) => {
    const r = T.check(p.model, p.model, p.lang);
    ok(r.score === 1, `${p.title}: model against itself = ${r.score}`);
    ok(r.parts.filter((x) => x.key).length >= 5, `${p.title}: has key words`);
    const lower = T.check(p.model.toLowerCase().replace(/[.,!?¿¡;:]/g, ""), p.model, p.lang);
    ok(lower.score === 1, `${p.title}: lower case, no punctuation`);
  });
}

console.log(`\n${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
