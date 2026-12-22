# Rounds: how a lesson, a board or a quest is played
`player.js` is what you import, `round.js` is the screen. The idea: a strip of land wakes up while she works. Each question is a bud on the garland; a right answer opens it, a miss leaves it closed until the question comes back a few questions later. The sun climbs with every answer and grows rays with the streak, and so does the band. At the end the garland closes into a wreath around the score.

## Use a game that exists (`player/types.js`)
| type | what the hand does | item |
|---|---|---|
| `pick` | taps a word, it flies into the gap (1 to 9) | `{ s: "She ___ tea.", options, right, full?, tip? }` or `{ prompt, options, right }` |
| `choice` | the same, the short way | `{ prompt, options, answer, label? }` |
| `build` | puts tiles on the line, one may be a trap (type the words, Space, Backspace) | `{ full, tiles, trap?, s?, hint?, check(words) -> bool, tip? }` |
| `type` | writes into the gap or letter boxes; lands by itself when exactly right | `{ s \| prompt \| listen, answers, show?, check(text) -> "ok" \| "close" \| "accent" \| "no" \| "empty", slots?, start?, sub?, pic?, tip?, dontKnow? }` |
| `say` | says it, the words fill with colour (Space) | `{ text, stage: 0 hear first \| 1 read \| 2 from memory, need, tip?, gap?, ask?, judge? }` |
| `talk` | talks until the ring closes | `{ text, min, tip? }` |
| `lines` | writes a text sentence by sentence, a light for each key idea | `{ title, lines: [{ text, model, lang, to }], count, live?, judge, help?, review? }` |
| `sort` | a deck: known to the right, to learn to the left | `{ cards, count, place }` |
| `rule`, `meet` | a card that teaches; not a question (`intro: true`) | `{ title, text, help?, example? }`, `{ word, means, ex?, pic? }` |
| `dash` | six quick this-or-that with a fuse; scores nothing | `{ intro: true, key, cards: [{ s \| word, options: [a, b], right }] }` |

`tip` is `{ title, text, help }`: a Hint button before, at most two sentences after a miss.

## Make a game
`registerExercise("name", { render(stage, item, api), check(item, value) })`. Besides `answer`, `item`, `first`, `say`, `ctx` the api has:
- **To finish**: `answer(value)` (uses check), or `settle({ ok, at, title, body, why, say, words, hard, wait, bare, noRetry })`: `at` is where the petals fly, `body` and `why` go on the sheet (strings are html: escape them with `api.esc`), `words` are elements that light up while `say` is spoken. Nothing on the sheet is needed.
- **What it means**: an item with `english` shows that line on the answer's sheet, right or wrong, and the round leaves time to read it. Spanish items get it from `es/meanings.js`.
- **Many answers in one item**: give the item `count: n` and call `tick(ok, { at, id, count, mark, quiet })` for each; end with `quietly({ ok: true })` and `next()`.
- **Buttons**: `main(label, run, { disabled })` -> `{ enable, label, hide }` is the big one, `minor([{ label, icon, aria, run }])` the small ones above it.
- **Keys**: `api.keys = (event, typing) => true if used`. Enter presses the big button by itself.
- **Movement**: `fly(el, target)`, `glide(els, change)`, `pop`, `wobble`, `rise`, `burst`. They do nothing with reduced motion. `later(fn, ms)`, `on(el, event, fn)`, `off(fn)` stop when the question is over.
- `api.touched = true` once she did something (then leaving asks first). `keep(data)` comes back as `item.kept` when the round is resumed. `swap(item)` asks in another way. `drop(why)` takes a question out that can't be asked (its picture didn't load): nothing is counted, `why` is said in a toast. `hold()` before you take away the field she wrote in keeps a phone's keyboard open. `api.S`, `api.lang`, `api.round` (`done`, `right`, `streak`, `total`, `garland`, `extra`).

## Leaving and coming back
With `resume: { plain data }` the round is kept in `S.next.round[side]` for today, and `registerRound(kind, (params, saved) => startRound({ same options, items: saved.items.map(...), restore: saved }))` opens it again (items are matched by `id`). `app.nextStep()` offers it first.

## The end
`onEnd(sum)` returns what to show; every part is listed at the top of `player/end.js`: `reward`, `next`, `again`, `grew` (bars that grow), `missed` (what to remember, with sound), `day`, `notes`, `best`, `score`.

## A whole lesson
`player/lessons.js`, for both languages: `startLesson("grammar" | "translate" | "speaking", { mode })`, and its parts `grammarItem(q)`, `speakingItem(q)`, `translateItem(q, done)`, `lessonEnd(...)`. English extras: `en/index.js` (`lessons()` lists them with their numbers for the Learn screen).

## Sound (`player/sound.js`)
`game` is the beat and the cues: rounds do it themselves; something that isn't a round calls `game.start(side)`, `game.cue(ok, streak)`, `game.leave()`. `music` is the island radio. `volume(v)` and `refresh()` for the settings. Nothing else in the game makes a sound.
