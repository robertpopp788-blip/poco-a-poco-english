# Spanish side ("es"): shared plan for every agent

A third side of Poco a Poco: an English speaker learning **Mexican Spanish**. It has the same games as the
English side, but reversed. The target language is Spanish, and help, tips and explanations are in English.
Side key `"es"`, label "Spanish · Español". It is stored per phone in `localStorage pocoapoco.side`, like `en` and `geo`.

## Files (who owns what)
- es/vocab.js, es/boards.js: content agent V
- es/grammar.js, es/speaking.js: content agent G
- es/reading.js, es/paras.js: content agent R
- app.js, styles.css, index.html, sw.js, es/content.js (the builder): engine agent E
- world/src/*, world/*.glb, world/world3d.js: the island agent (Astra)
Content agents never touch app.js. The engine agent loads the es/*.js files and must work with whatever subset exists.

## Content shapes (all files are plain scripts that set a window global; no modules)
Levels 1-4 = A1, A2, B1, B2. Spanish is Mexican (carro, celular, computadora, jugo, ustedes not vosotros).
Always include the right accents and ñ. Nouns in vocab carry their article: "la casa", "el agua".

- `window.ES_VOCAB = {1:[...],2:[...],3:[...],4:[...]}`. Each entry is `[spanish, english, spanishExample, englishExampleTranslation]`.
  Example: `["la casa", "house", "Vivo en una casa pequeña.", "I live in a small house."]`.
  Base it on the English side's word list (data.js V, words.js MORE_VOCAB, words3.js, words2.js B2_VOCAB), reversed and
  rewritten so the Spanish is natural. Drop English-only words that make no sense to learn in Spanish.
- `window.ES_BOARDS = { a1:[...], a2:[...], b1:[...], b2:[...], c1:[...] }`, mirroring boards.js and c1.js. It uses the SAME english
  words in the SAME order so the existing pictures art/<level>/<english>.jpg still match. Each entry is
  `[english, spanish, spanishSentenceWith___]`, where the blank takes the Spanish word exactly as written (without the article,
  unless the sentence needs it). Also `window.ES_BOARDS_MORE`, mirroring boards2.js the same way.
- `window.ES_GRAMMAR = {1:[topic...],...}`. Each topic is `{ t: "Ser vs estar", tip: "English explanation, short and friendly", items: [[spanishSentenceWith___, "answer|alt", ["wrong","wrong"]], ...] }`.
  About 8-10 topics per level, with 8-12 items each. Cover Mexican-Spanish essentials: gender and articles, ser/estar,
  present regular and irregular, gustar, reflexives, ir a + inf, preterite, imperfect, preterite vs imperfect,
  por/para, object pronouns, commands, present subjunctive (B1-B2), conditional, future, se impersonal and so on.
- `window.ES_READING = {1:[...],...}`. Each entry is `{ title, text (Spanish), gloss: {spanishPhrase: "english"}, qs: [[question, correct, [wrong, wrong]]] }`.
  Questions are in English for levels 1-2 and in Spanish for 3-4. About 8 stories per level. Mexican settings and everyday life.
- `window.ES_SPEAKING = {1:{say:[[spanishSentence, "pronunciation tip in English (optional)"]], talk:[[promptInSpanish, minWords, "hint in English"]]},...}`.
  About 25 say and 6 talk per level. Tips cover rolled r and rr, soft d, ll/y, silent h, j and g sounds, vowel purity, stress on accents.
- `window.ES_PARAS = [ { lvl, title, g: "grammar focus (English)", s: [[english, spanish], ...] } ]`. The learner translates English into Spanish
  (the reverse of paras.js). Write about 20 paragraphs across levels 1-4.

## Engine (agent E)
- es/content.js builds `window.ES_CONTENT = {levels, vocab, grammar, reading, speaking}` with the SAME item shapes that
  app.js uses for `CONTENT`. All ids are prefixed with `e` (`ev1-0`, `eg1-0-0`, `er1-0`, `es1-0`, `et1-0`) so they never collide in `S.items`.
  - vocab item: `{id, lvl, en, es, ex, exEn}`. On this side the prompt is English and the answer is Spanish.
- Other side-specific progress (days done, load, streak, boards bests, paragraphs, settings that differ) lives under `S.es`.
  The English side's data is never changed by the Spanish side.
- Speech: TTS and recognition use `es-MX` (falling back to any `es-*` voice) on this side. Answer checking forgives missing accents and
  ñ but shows the correct spelling ("Watch the accent: está").
- The look is its own `body.esp` theme: Mexican, bright, warm (talavera blue #1B4F9C, terracotta #D9653B, marigold #FFC300,
  jade #0F9D76, cream), using the Fredoka font. No emojis.
- 3D island: `island()` passes `world: "es"` and `player` (see below). Sailing from any island offers the other two.

## Characters
The player character belongs to the PERSON (phone), not the island. `localStorage pocoapoco.me` = "girl" | "boy".
The default comes from the first side ever chosen on that phone: en gives girl, geo or es gives boy. It can be changed in settings.
Only the companion changes per island: bunny (en), parrot (geo), and a new original axolotl "Ajo" (es).
`island()` passes `player: "girl"|"boy"` to `start()`.
