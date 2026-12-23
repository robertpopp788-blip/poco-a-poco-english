# Island life (area 10)

What learning earns: carrots, shops, bag, decorating, farm, fields, kitchen, crew, taxes, fishing, finds, museum, goals, trophies. How it should feel is in `DESIGN.md`.

| Where | What |
|---|---|
| `register.js` | loaded at the start: names the screens, the systems on the Island tab, the 3D part. Nothing else |
| `rules/` | v90's rule files as modules (farm, crops, jobs, kitchen, hunger, shops, collect, missions, catalog). Same numbers, same save. Don't tune here |
| `eco.js`, `actions.js`, `place.js` | the only way to change the save: `plant, water, pick, feed, meal, buy, cook, hire, payTax, landFish, put, move, away …` each gives `{ ok, text, got, cost, why }` and emits `island` |
| `round.js` | the ordered list of what needs hands today. The world's button, Farm and Today all read it. A job with `care` is one that ends in a loss or a closed shop; `care(list)` says them all in one line for Today |
| `SAVED.md` | every saved field of the island, who writes it, and how two copies combine |
| `catchup.js`, `screens/back.js` | the card after days away |
| `farewell.js`, `screens/farewell.js`, `land/farewell.js` | the goodbye for who was lost: who waits for it, the ten seconds and the drawn one, the 3D one (`land/grief.js`: bowed heads, closed eyes; its pictures `art/life/bye`, by test/actors/grief.mjs). It opens over Today before the card, once on all devices; nothing skips it and it always ends by itself |
| `early.js`, `forecast.js` | what Today says about the island before the rules are there: worked out ahead, kept on this device |
| `goals.js`, `wish.js` | goals, the thing you save for (`wish.js`: it stays until she buys it or picks another; `choices()` is what she can pick). What opens when is in core/systems.js |
| `world.js`, `land/` | the islands: `things.js` what the button offers, `crew.js` companions at home, `sites.js` and `models.js` finds, `rooms.js` the cottage's TV, radio and washstand (on a free wall, out of the way of her own things), `../enjoy.js` using what you put out, the TV's shows and the drawing desk |
| `games/`, `screens/fishing.js`, `screens/stove.js` | the line and the stove: rules without a screen, then the picture |
| `screens/` | farm · shop (and the ten village shops) · bag · decorate · kitchen · crew (jobs, taxes) · collection (museum, trophies, diary) · goals |

Fishing and cooking in 3D: `land/pier.js` (she stands on the real pier with the rod; `open(signal)` gives `draw, fresh, land, end`) and `land/cook.js` (a table in the cottage; `warm()` loads it early). `games/line.js` and `games/stove.js` decide, these only draw. Without 3D, or while it is still loading, the drawn picture plays the same game. `land/seat.js` is sitting down, `land/soil.js` says where the ground is grass (finds only lie there).

Decorating: `screens/decorate.js` has the row, the buttons and the fingers, `land/arrange.js` the 3D side (the whole room in the picture, green dots where a piece fits, the piece in the hand). Saving goes through `place.js`. `pic.js`: `src(id)` is the game's own picture of a thing, for any screen.

`excuse.js`: a day on which the farm couldn't be loaded or shown (`S.next.life.faults`, written by `register.js`) doesn't count as unfed: nobody dies of a fault of ours. `guest.js`: a friend's published island without its damaged entries. `land/extras.js`: the air mail (`postcards.js`) and the birthday cake.

**For others**
- `app.life.myIsland()` the lasting way to her island: `{ icon, title, sub, go }`.
- `app.life.WishBar()` a bar for the end of a lesson, `app.life.headline()` the one line for Today, `app.life.addExtra(fn)` an extra goal (event days), `app.life.note(kind)` something counted for goals (`lesson board ace best visit friend …`).
- Events: `island { type, … }` after every change; `goal { type: "done" | "claim" }`.
- `app.learnTrophies = () => list or promise` (area 5) fills "Learning" on the trophies page.
- Spots the button looks for: `fishing|pier|dock`, `kitchen`, `tavern`, `bunkhouse`, `mailbox`, `museum`, a shop's own id or `shop_<id>`. On the Geography island the two shops are the stalls `fold` and `twill`.
- Actors at home: `pet` walks with you, the others are `crew:<id>`.

**Tests** `node test/run.mjs life` · `life_rules_test` runs v90's own test files on these rules · `life_logic_test` · `life_games_test` · `life_screens_test` every screen, three sides, 360 wide · `life_world_test` walks to every door and presses the button (`--shots`) · `life_play_test.mjs` plays the line and the stove with the mouse · `life-land.mjs`, `life-shots.mjs` pictures.
