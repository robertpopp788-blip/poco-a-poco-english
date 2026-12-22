# Island life (area 10)

What learning earns: carrots, shops, bag, decorating, farm, fields, kitchen, crew, taxes, fishing, finds, museum, goals, trophies. How it should feel is in `DESIGN.md`.

| Where | What |
|---|---|
| `register.js` | loaded at the start: names the screens, the systems on the Island tab, the 3D part. Nothing else |
| `rules/` | v90's rule files as modules (farm, crops, jobs, kitchen, hunger, shops, collect, missions, catalog). Same numbers, same save. Don't tune here |
| `eco.js`, `actions.js`, `place.js` | the only way to change the save: `plant, water, pick, feed, meal, buy, cook, hire, payTax, landFish, put, move, away …` each gives `{ ok, text, got, cost, why }` and emits `island` |
| `round.js` | the ordered list of what needs hands today. The world's button, Farm and Today all read it |
| `catchup.js`, `screens/back.js` | the card after days away |
| `goals.js`, `wish.js` | missions, the thing you save for. What opens when is in core/systems.js |
| `world.js`, `land/` | the islands: `things.js` what the button offers, `crew.js` companions at home, `sites.js` and `models.js` finds, `../enjoy.js` using what you put out |
| `games/`, `screens/fishing.js`, `screens/stove.js` | the line and the stove: rules without a screen, then the picture |
| `screens/` | farm · shop (and the ten village shops) · bag · decorate · kitchen · crew (jobs, taxes) · collection (museum, trophies, diary) · goals |

**For others**
- `app.life.WishBar()` a bar for the end of a lesson, `app.life.headline()` the one line for Today, `app.life.addExtra(fn)` an extra goal (event days), `app.life.note(kind)` something counted for goals (`lesson board ace best visit friend …`).
- Events: `island { type, … }` after every change; `goal { type: "done" | "claim" }`.
- `app.learnTrophies = () => list or promise` (area 5) fills "Learning" on the trophies page.
- Spots the button looks for: `fishing|pier|dock`, `kitchen`, `tavern`, `bunkhouse`, `mailbox`, `museum`, a shop's own id or `shop_<id>`. On the Geography island the two shops are the stalls `fold` and `twill`.
- Actors at home: `pet` walks with you, the others are `crew:<id>`.

**Tests** `node test/run.mjs life` · `life_rules_test` runs v90's own test files on these rules · `life_logic_test` · `life_games_test` · `life_screens_test` every screen, three sides, 360 wide · `life_world_test` walks to every door and presses the button (`--shots`) · `life-play.mjs` plays the line and the stove with the mouse · `life-land.mjs`, `life-shots.mjs` pictures.
