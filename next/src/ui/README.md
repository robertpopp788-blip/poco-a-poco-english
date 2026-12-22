# The interface kit
See everything in all three themes: `node next/dev.mjs --nobuild`, then `/next/test/gallery.html` (`?side=geo` for one, `?night=1` for the night islands).

## The idea
Every screen is a **market stall set up on the island**: paper hanging from an ornament (the *eave*), the island behind it. The bones are the same on the three sides; the palette, the eave and the cut of the corners change:

| side | paper | main action | eave | corners |
|---|---|---|---|---|
| English, Cozy | blush | berry | striped awning | round |
| Geography, Fiesta | violet (dark!) | marigold | papel picado | cut |
| Spanish, Talavera | blue glaze | cobalt | tiles | scooped |

Because Geography is dark, **never write a colour**: a white box or dark text that looks right on one side is wrong on another.

## Rules
1. **One main action a screen.** One `Button` of kind `main`. Everything else is `soft` or `quiet`.
2. **Depth means "press me".** A thing you can press stands on an edge (`.press`) and sinks when pressed. Anything flat can't be pressed. No other shadows; panels float once, on `--float`.
3. **Few boxes.** Text and lists sit straight on the paper. `Card` is only for things that belong together, flat and tinted. Never a card in a card, never a stack of cards.
4. **Big type does the work.** Headings, numbers and the word being learned use `--font-big` at `--t4` or larger. Sentences to read, place names and anything with unusual letters use `--font` (the display font has Spanish accents, not č, ș or ł).
5. **One language on a button.** Give every component `app.t("Play", "Jugar")`: the Spanish becomes the small second line, and only when she has help on. Leave the help out where it isn't needed. Never "Play · Jugar".
6. **Things move because something happened.** Use `--fast` (a press), `--beat` (a change of state), `--slow` (something arrives). Nothing loops.
7. Text 15 px or more, tap targets 44 px or more. Keyboard focus is already drawn; don't remove it.

## Tokens (tokens.css)
- **Surfaces**: `--paper` the panel, `--paper-2` a flat area or a track on it, `--line`. Text on both: `--ink`, `--ink-2` (secondary).
- **Pressables**: `--main`, `--soft`, `--pop` (picked, current), each with `--on-…` for its text and `--…-edge` for its side.
- **Right and wrong**: `--good`, `--bad`, with `--good-soft`, `--bad-soft` and their `--on-…`. Always with an icon or a word too.
- **Telling things apart**: `data-hue="1".."6"` on an element gives it `--hue`, `--on-hue`, `--hue-edge`.
- **On the world**: `--night`, `--on-night`, `--on-night-2`, the dark slab of the dock, the pills and the notes.
- **Type** `--t1` 15, `--t2` 17, `--t3` 20, `--t4` 26, `--t5` 32-44, `--t6` 44-72, `--t7` 68-128. **Space** `--s1` 4 to `--s8` 72, `--gutter`. **Corners** `--r1 --r2 --r3` always together with `corner-shape: var(--corner)`, `--round`.
- Classes for text: `.display` (`.big`, `.huge`), `.title`, `.lead`, `.small`, `.dim`, `.help`, `.num`.
- `test/contrast_test.mjs` checks every text and background pair the tokens promise (4.5:1).

## Components (index.js)
Names and arguments are explained above each function. They return DOM elements; text is a string or `app.t(...)`.

`el` `add` `words` · `Button` `IconButton` `Choice` `Word` · `Chip` `Reward` `Card` `Badge` `Meter` `Steps` `Ring` · `Pick` (easy or hard) `Tabs` (with panels) · `Row` `List` · `Field` `Toggle` · `Panel` `Page` `Stage` `StageTop` · `Sheet` `Dialog` `ask` `Toast` · `ActionButton` `Talk` `Pill` · `Icon` `addIcons`

Also `figures.js`: `Figure("girl", { mood: "happy" })` (girl, boy), `companion.js`: `Companion({ mood: "happy" })`, whoever walks with her, the same creature as in the world, and `scene.js`: `Scene(side, { grow, night })`, the drawn island.

### An ordinary screen (shop, bag, farm)
```js
export default function (root, params, ctx) {
  root.append(Page({ title: app.t("Bag", "Bolsa"), back: app.back, end: Reward(app.eco().carrots, { plus: false }) }, List([...])));
}
```
On a phone the page rises to just under the top of the island; on a laptop it stands beside the dock, 480 wide, or as `wide: true` across the screen (lay that one out in columns).

### A lesson or a board
Register the screen with `full: true` and put one `Stage` in it. `stage.body` is a column: use `margin: auto 0` or a grid to set your question in it. On a laptop the content is 1120 px at most; use the width (question on the left, answers on the right; more columns on a board).
```js
const steps = Steps(0, 10), s = Stage({ top: StageTop(leave, steps, Chip("3", { icon: "fire", tone: "pop" })) }, question, answers);
choice.mark("right"); steps.set(1); s.say("good", el("p.title", "That's it"), Button("Next", next));
```

### In the world
The interface covers part of the world. `body` has `--clear-l` and `--clear-b` (lengths): put the action button and the talk bar inside them, and move the camera's middle by half of them. `app.emit("view")` says they changed.

## Your own styles
`import "./shop.css"` next to your screen. Tokens only. The kit is in a css layer, so your rules win without `!important`. Prefix your classes with your area.

## The icons
24 grid, 2.3 line, a soft fill under it (`class="d"`). Add an area's own with `addIcons({ kite: '<path .../>' })`.

## The fonts
Londrina Solid Black (as "Poco Display") and Gabarito (as "Poco Text"), both under the Open Font Licence, cut to Latin letters by `next/fonts/build.py`: 20 and 35 KB.
