# Rounds: how a lesson, a board or a quest is played
`player.js` is what you import, `round.js` is the screen. The idea: a strip of land wakes up while she works. Each question is a bud on the garland; a right answer opens it, a miss leaves it closed until the question comes back a few questions later. The sun climbs with every answer and grows rays with the streak, and so does the band. At the end the garland closes into a wreath around the score.

## Use a game that exists (`player/types.js`)
| type | what the hand does | item |
|---|---|---|
| `pick` | taps a word, it flies into the gap (1 to 9) | `{ s: "She ___ tea.", options, right, full?, tip? }` or `{ prompt, options, right }` |
| `choice` | the same, the short way | `{ prompt, options, answer, label? }` |
| `spot` | which whole sentence is right (1 to 3) | `{ options: [{ text, w, at }], right: text, tip? }` |
| `build` | puts tiles on the line, one may be a trap (type the words, Space, Backspace) | `{ full, tiles, trap?, s?, hint?, check(words) -> bool, tip? }` |
| `type` | writes into the gap or letter boxes; lands by itself when exactly right | `{ s \| prompt \| listen, answers, show?, check(text) -> "ok" \| "close" \| "accent" \| "no" \| "empty", slots?, start?, sub?, pic?, tip?, dontKnow? }` |
| `say` | says it, the words fill with colour (Space) | `{ text, stage: 0 hear first \| 1 read \| 2 from memory, need, tip?, gap?, ask?, judge?, from? }` (`from`: what it means; she says it from that; `build` takes it too) |
| `talk` | talks until the ring closes; a pause doesn't end it, only "I'm done" does | `{ text, min, tip? }` |
| `lines` | writes a text sentence by sentence, a light for each key idea; a line that isn't right says so and waits | `{ title, lines: [{ text, model, lang, to }], count, live?, judge, help?, review? }` (what `judge` gives: top of `player/lines.js`; `judgeLine` in `player/line.js` makes it) |
| `sort` | a deck: known to the right, to learn to the left | `{ cards, count, place }` |
| `rule`, `meet` | a card that teaches; not a question (`intro: true`) | `{ title, text, help?, example? }`, `{ word, means, ex?, pic? }` |
| `dash` | the finish; scores nothing. `fuse`, `truth` (right or changed?) and `pairs` take turns over the day's rounds | `{ intro: true, key, style?, opener? (a warm-up), cards: [{ id, s \| word, options: [a, b], right, means? }] }` |

`tip` is `{ title, text, help }`: a Hint button before, at most two sentences after a miss.

## Make a game
`registerExercise("name", { render(stage, item, api), check(item, value) })`. Besides `answer`, `item`, `first`, `say`, `ctx` the api has:
- **To finish**: `answer(value)` (uses check), or `settle({ ok, at, title, body, why, say, words, hard, wait, bare, noRetry })`: `at` is where the petals fly, `body` and `why` go on the sheet (strings are html: escape them with `api.esc`), `words` are elements that light up while `say` is spoken. Nothing on the sheet is needed.
- **What it means**: an item with `english` shows that line on the answer's sheet, right or wrong, and the round leaves time to read it. Items without it are looked up by id in `player.means[side]` (a table or a function: `en/meanings.js`, `es/meanings.js`); on the English side only with the Spanish help on. `means: ""` keeps it off the sheet when the question already said it.
- **Many answers in one item**: give the item `count: n` and call `tick(ok, { at, id, count, mark, quiet })` for each; end with `quietly({ ok: true })` and `next()`. For a miss `tick` returns a function that takes it back (her answer was right after all).
- **Buttons**: `main(label, run, { disabled })` -> `{ enable, label, hide }` is the big one, `minor([{ label, icon, aria, run }])` the small ones above it.
- **Keys**: `api.keys = (event, typing) => true if used`. Enter presses the big button by itself.
- **Movement**: `fly(el, target)`, `glide(els, change)`, `pop`, `wobble`, `rise`, `burst`. They do nothing with reduced motion. `later(fn, ms)`, `on(el, event, fn)`, `off(fn)` stop when the question is over.
- `api.touched = true` once she did something (then leaving asks first). `keep(data)` comes back as `item.kept` when the round is resumed. `swap(item)` asks in another way. `drop(why)` takes a question out that can't be asked (its picture didn't load): nothing is counted, `why` is said in a toast. `hold()` before you take away the field she wrote in keeps a phone's keyboard open. `api.S`, `api.lang`, `api.round` (`done`, `right`, `streak`, `total`, `garland`, `extra`).

## Mistakes are for learning
- **A wrong answer is never called a good one.** Say what is different, show hers beside a good one, wait for her. The big button never claims a point she didn't make.
- **Speaking** (`player/spoken.js`, one way for both languages): `compareSpoken` finds exactly the words that weren't heard. They stay marked, are named ("I didn't hear “name”."), can be tapped to hear, and she can say it again before going on. A pass with a word missing is still a pass.
- **Translating** (`player/idea.js`, `sameIdea`): `right`, `nearly` (only a small extra like “very” is left out), `word` (a word is missing or means something else, or the sentence stops half way), `far`, `empty`. Digits and words are the same number. Things of one kind (taxi, bus) are never the same, and "My answer should count" can't make them so. The words are in `player/samewords.js`: `WAYS` (several words for one idea), `SAME` (synonyms), `KINDS` (never the same). A real answer that was judged wrongly goes into `next/test/learn/lines-good-wrong.mjs` first.
- **Never three alike.** `vary(item, look)` of the round gives the same item asked another way when two questions in a row already looked like that (`lookOf` in `player.js`). What is asked, and when, stays v90's.
- **A day can be full** (`player/enough.js`): the day's lessons and two extra rounds bring new things, then extra rounds are review and the end says "Enough for today". Use `take(skill, mode)` instead of `buildQueue`, and `played(...)` at the end.
- **Pictures** (`pictures.js`): `pictureOf(en, es)` gives one only when both languages agree. Drawings: `art3d/words/draw.mjs`.

## Leaving and coming back
With `resume: { plain data }` the round is kept in `S.next.round[side]` for today, and `registerRound(kind, (params, saved) => startRound({ same options, items: saved.items.map(...), restore: saved }))` opens it again (items are matched by `id`). `app.nextStep()` offers it first.

## A day of rounds
Every round that ends is counted in `S.next.rounds = { d, n }` (`roundsToday()`). The sky (morning, noon, gold, sunset, night), the land, the finish and the titles of the end go by it, so ten rounds in a row aren't ten times the same. Looking at them: `node next/test/learn/ten.mjs <folder> en 390 844 10` plays ten and keeps a picture of everything.

## The end
First what she missed, with its meaning and a Practice button; then what the round gave. One carrot is a small tag, never the headline; `kept` says what stays longer in her memory.
`onEnd(sum)` returns what to show; every part is listed at the top of `player/end.js`: `reward`, `next`, `again`, `grew` (bars that grow), `missed` (what to remember, with sound), `day`, `notes`, `best`, `score`.

## A whole lesson
`player/lessons.js`, for both languages: `startLesson("grammar" | "translate" | "speaking", { mode })`, and its parts `grammarItem(q)`, `speakingItem(q)`, `translateItem(q, done)`, `lessonEnd(...)`. English extras: `en/index.js` (`lessons()` lists them with their numbers for the Learn screen).

## Sound (`player/sound.js`)
`game` is the beat and the cues: rounds do it themselves; something that isn't a round calls `game.start(side)`, `game.cue(ok, streak)`, `game.leave()`. `music` is the island radio. `volume(v)` and `refresh()` for the settings. Nothing else in the game makes a sound.
