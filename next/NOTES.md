# Working notes for the remake
Read SPEC.md first. This file: how to run it, how to add things, what each contract looks like now, and requests between areas.

## Run
```
npm install --prefix next      # once per worktree (build.sh does it too)
node next/dev.mjs              # builds, watches, serves; prints the address (http://127.0.0.1:8100/next/, or the next free port)
node next/dev.mjs --slow       # minified, about 1.6 Mbps, for the loading targets
bash next/build.sh js          # one build, prints the size of the first screen (limit 300 KB);  bash next/build.sh = models too
node next/test/run.mjs [name]  # the tests in next/test/*_test.mjs, one at a time
SHOTS=next/shots/j SIZE=390x844 WHO=old node next/test/joined_test.mjs   # the whole game, a picture of every screen on all three sides (WHO=new: a new player)
```
`next/dist/` and `next/sw.js` are the built preview. Only the integrator commits them, on `t3/next` (`git add -f`); they are ignored everywhere else, so leave them out of your commits (`git checkout -- next/dist next/sw.js` after a build).

## Folders
```
next/index.html  sw.js  manifest.json
next/src/main.js            start (area 1)
next/src/core/              area 1     next/src/ui/  screens/       area 2
next/src/learn/player.js round.js lesson.js en/   area 3     learn/boards/ geo/   area 4     learn/es/ memory/   area 5
next/src/world/index.js engine/   area 6     world/places/{en,home,house}.js   area 7     world/places/{geo,es,sea}.js   area 8
next/src/world/actors/  story/   area 9     life/   area 10
next/art3d/<area>/          Blender sources, each with a build.sh that runs from next/ ($BLENDER is set) and writes next/models/*.glb
next/models/  next/fonts/   finished files, committed
```

## The five rules that keep it working
1. **register.js is your front door.** Each area has one, imported at the start. Only names and `() => import("./x.js")` go in it, plus tiny listeners. Everything heavy loads when it's needed. The first screen has 300 KB for all of us.
2. **Use the shared pieces**: `localStorage`, `fetch` and `WebSocket` in any file in the bundle are the guarded ones (core/guard.js): in the preview they use the preview's keys and can't write to the cloud. Don't work around them. In an inline script or a worker they are the real ones: don't use them there.
3. **S has v90's shape.** Read app.js in the root for what a field means. New fields go in `app.S.next.<your area>`. `S.life.<area>`, `S.eco`, `S.mission`, `S.trouble`, `S.mem` keep their v90 meaning exactly.
4. **Paths**: `app.asset("art/a1/apple.jpg")` for a file of the repo root, `app.own("models/en.glb")` for a file of next/. In css: `url(~~/art/x.png)` and `url(~/fonts/x.woff2)`.
5. **Styles**: read `src/ui/README.md` first (the look, the rules, every component; see them in `test/gallery.html`). `import "./shop.css"` in the module that needs them. Tokens only (ui/tokens.css). ui/main.css is the first screen's.

## Old modules
`import "../../../farm-state.js"` runs an old root file; it sets its `window.POCO_FARM` as always. `import core from "../../../memory.js?core"` gives only its `module.exports` (the pure logic its own test uses), without the old page code: use this for memory.js, missions.js, life/events.js, life/npc.js. Old modules find the live game in `window.POCO_APP` (core/app.js makes it: S, save, ECO, today, bi, side, me, look, onSave, toast). If one needs more there, add it from your code: `POCO_APP.lib.x = ...`. Never edit a root file.
A module that needs an old file's value takes it by name (`import U from "../../../util.js?core"`). A file imported only for what it does to the page can land in a chunk that runs after the one that reads it: that happened to util.js, and `addDays` was undefined.

## app (core/app.js), also `window.app` in the console
| | |
|---|---|
| `app.S` `app.P()` `app.save()` `app.flush()` | the save, the open side's progress (`S`, or `S.es`), save soon, save now |
| `app.side` `await app.setSide("geo")` | sets `body[data-side]`, loads that side's content, opens its home (or welcome) |
| `app.me` `app.setMe("boy")` `app.look()` | character; `body[data-me]` |
| `app.isNew` `await app.begin({ name, level })` | no save, or first time on this side; makes it |
| `app.on(event, fn)` `app.emit(event, data)` | on() returns the off function |
| `app.screen(name, { load, full })` `app.go(name, params, { replace })` `app.back()` `app.current()` | see below |
| `await app.content.load("en" \| "es" \| "geo")` `app.content.now()` `app.content.map("us" \| "eu" \| "af")` `app.content.fixes` | the learning content (core/content.js says what's inside) |
| `app.t(en, es)` `app.gx("Bienvenid{o \| a}")` `app.esc()` | text; t gives `{ main, help }` and every ui component takes that |
| `app.eco()` `await app.needEco()` | S.eco, repaired. After needEco() the rule modules are loaded (POCO_FARM, POCO_CROPS, POCO_JOBS, POCO_PETS, ISLAND_CATALOG) and missed days are settled |
| `app.pay(thing, "first" \| "new" \| "again", acc, nNew)` `app.payLesson(...)` `app.payTag(thing, done)` | the only way to earn; v90's rules; emits "carrots". See core/eco.js |
| `app.nextStep()` `app.addStep(order, fn)` | the next best thing to do: 10 the warm-up, 20 today's lesson or game, 30 a new board, 40 another round. Your area offers its own |
| `app.unlocked(id)` `app.unlockNext()` | gradual opening; ids and order in core/systems.js: `boards home shop reviews missions wardrobe trouble fishing quests trophies pets farm house fields museum kitchen calendar nameit jobs`. Anything else is never locked |
| `app.cloud` | accounts, sync, friends, chat, push, live presence: core/cloud.js. `await app.cloud.api()` gives the old POCO_CLOUD (`isl`, `chat`, `push`, `admin`, `protests`), `await app.cloud.live()` the old POCO_RT. In the preview reads work and writes throw an error with `.readOnly`: say it kindly |
| `app.toast(text)` `app.calm()` | a short note, only ever one; with `{ news: true }` for what she didn't just ask for (a trophy, a letter): it waits until no round, talk or sheet is open. Reduced motion |

More to import: `core/progress.js` (record, dueItems, buildQueue, finishLesson, boards and their records, shuffle, optionSet...), `core/answers.js` (checkTyped, checkEs, alignWords...), `core/speech.js` (say, sayWord, listen, voices), `core/dates.js`, `core/state.js`. These are v90's rules word for word: use them, don't write them again.

## Add a screen
In your register.js: `app.screen("shop", { load: () => import("./shop.js") })` (`full: true` covers the world: lessons and boards). The module:
```js
import app from "../core/app.js";
export default function (el, params, ctx) {   // may be async
  el.append(...);
  ctx.on("carrots", redraw);                  // stops when the screen closes; so does anything given ctx.signal
  ctx.onBack(() => sheetIsOpen && (closeIt(), true));   // true = stay
  return () => { /* clean up */ };
}
```
Open it with `app.go("shop", { tab: "hats" })`; params must be plain data. `ctx.redraw()` draws it again. Opening another screen: `{ replace: true }` when the one you leave shouldn't be in the way back. A name can be registered for one side: `"lesson:en"`; `app.go("lesson")` finds it.

**Names, so we can link to each other** (a screen nobody has registered shows "isn't built yet"):
area 2 `welcome home learn me settings account password friends chat overseer` · area 3 `lesson {skill, mode}` (skill grammar, translate, speaking; English also words, sort, paragraph; Spanish also vocab, reading, gender, verbs. mode normal, extra, practice; without one it is extra when today's is done; one left half way today goes on where it was) `round` · area 4 `board {set, id, mode, hard}` (learn/boards/screen.js lists the sets) `boards {id, n}` (the words of a board to look at; without n its shelf on Learn) `geo {game, region?, groups?, group?, set?}` (the atlas: a game with its map, faces or flags, and mixes) · area 5 `lesson:es` `levelcheck {name, start}` `reviews` `warmup` `trouble {cat}` `progress` `nameit {mode: name | find}` `mywords` · area 9 `villagers {id}` `quests` `calendar` `album` · area 10 `shop {id}` `bag` `wardrobe` `pets` `farm` `fields {farm}` `kitchen` `jobs` `taxes` `fishing` `museum` `missions` `trophies` `diary`
**What the everyday screens offer you** (area 2, `src/screens/`; the comments at the top of `more.js` and `shelves.js` are the full contract):
- Tabs of the dock: Today = `go("home")`, Learn, Island = `go("home", { walk: true })`, Me. The dock and the drawn island are there on every screen that isn't `full`.
- `go("home", { place, at, visit })` opens a place and lets her walk. `go("learn", { shelf, open })`. `go("me", { tab })`: you friends account learning sound reminders more. `go("chat", { id, name })`.
- `addNote(order, fn)` a line under Today (hungry animals, taxes, a guest); `first: true` puts it right under Start. `addSystem({ id, icon, hue, title, titleEs, order })` a tile in the island's menu; shop, bag, farm and the other names above are in it already and appear as soon as their screen is registered and `app.unlocked(id)`. `setDot(tab, n)` a number on the dock. `addSettings("learning" | "sound" | "more", (pane) => node)` a block of yours in Me. All from `screens/more.js`, which is tiny.
- `addShelf({...})` from `screens/shelves.js`: what Learn shows and searches. Working shelves for all sides are there; the same `side` + `id` replaces one.
- Board names Learn uses: `board { set: "words", id: "b2" | "a1-4", n, mode: "tap" | "one" | "see", hard }` (`n`: which board of the level, from 1), `{ set: "presidents", id: "13-24", mode: "find" | "order" | "random", hard }`, `{ set: "us" | "eu" | "af", id: "11-20" | "1-50", mode: "map" | "type", hard }`, `{ set: "flags", id: "eu", mode: "one" | "tap" | "type", hard }`, `{ set: "looks", id: "lk1", mode: the same or "see", hard }`.
- `go("levelcheck", { name, start: true })` comes from the first minute: when it ends, `await app.begin({ name, level })` and `app.reset("home")`. Without `start` it comes from Me: change the level of someone who already plays (`skills[k].ptr = firstIdx(...)`, `P().level`). Until that screen exists the button isn't shown.

## Add an exercise
```js
import { registerExercise, startRound } from "../player.js";
registerExercise("pick-flag", { render(stage, item, api) { ...; button.onclick = () => api.answer(code); }, check: (item, value) => ({ ok: value === item.code, answer: item.name }) });
startRound({ id: "flags:eu:one", kind: "board", title: "Flags of Europe", items: [{ type: "pick-flag", code: "fr" }], onAnswer(item, ok, first) {}, onEnd: (r) => ({ reward: app.pay(...), isNew: true, again, next: { title, go } }) });
```
The comment at the top of learn/player.js is the full contract. Area 3 may add to it, not change it. **learn/README.md** lists the games that exist already (pick, build, type, say, talk, lines, sort, dash...), what the api offers, and how a round is resumed.

## Add a place, and things to do there
`next/src/world/places/<place>.js` exports `{ glb, spawn, bounds, colliders, spots, build(ctx) }`. From any area:
`const remove = world.add({ id: "bakery", place: "en", at: "bakeryDoor", radius: 2, label: "Bakery", action: "Go in", run: () => app.go("shop", { id: "bakery" }), priority: 1 })` with `import world from "../world/index.js"`. One action button does the nearest thing. Put your adds in your register.js behind `app.on("world", ({ place }) => ...)` or in the place's build().

The world itself: `next/src/world/README.md` (places, `world.*`, people, light). Worth knowing from outside:
- A screen opened with `full: true` pauses the world by itself. Anything else that hides it: `world.pause("why")` / `world.resume("why")`.
- A sheet or dock over part of it: `world.inset({ bottom: 96 })`, so the picture and the action button move out from under it.
- `world.guide("bakery")` shows the way to a thing (null clears it), `world.walkTo(id)` walks there, `world.refresh()` rebuilds the place after a purchase.
- No 3D on this device: `world.flat` is true, app event `world:flat`, and the same things to do are buttons on a drawn picture.
- `next/draco/` unpacks the models: it must be served, and kept offline with them.

## Add a system that opens later
A row in core/systems.js (ask area 1, or add it and say so below): id, name, when a new player gets it (`earned`), and how to tell an old save has it (`used`). Hide the way in while `!app.unlocked(id)`; `app.on("unlock", ({ system }) => ...)` introduces it.

## Events
`ready` first screen drawn · `idle` the rest may load · `content {side}` · `side {side, was}` · `state S` another save took over · `save S` · `save:failed`, `save:ok` · `before:write` · `cloud:choose` · `screen {name, params, full}` · `offline` something couldn't load · `wake` back to the front · `day {day}` midnight passed · `answer {ok, streak, kind, id}` · `round:end {kind, id, pct, isNew}` · `round:leave {kind, id, done, total}` · `goal {kind}` · `carrots {n, amount, why, thing, total, hatched}` · `unlock {system, name, nameEs, line, lineEs}` · `eco:ready` · `world {place}` · `me` · `toast {text}` · `cloud {...}`

## Tests
`next/test/fake-cloud.mjs` is a fake account server for this machine: open the page with `?cloud=` and its address, and everything that needs an account can be tried, writes too. `next/test/old-save.mjs` is a made-up v90 save with something in every corner. Set `LOUD=1` to see every check.

`next/test/lib.mjs`: `load("src/core/progress.js", { storage, now })` runs a module in node; `browser({ width, height, storage, throttle, slow })` opens real Chrome on its own server and blocks everything that isn't this machine. `skeleton_test.mjs` is an example of both ways of driving it. Screenshots go in next/shots/ (ignored).

## Saving, in one paragraph
Change `app.S`, call `app.save()`. It's written 250 ms later and when the app goes to the back. `save()` is for what she did and moves `savedAt`. What the game notes by itself (today's favours, an event it told, a line that was seen) is `app.save({ quiet: true })`: a phone that is only opened must never look newer than the one she played on. When in doubt it is hers. For `savedAt`: never set it yourself. After `await app.cloud.sync()` or signing in, `app.S` can be another object: don't keep a reference to it or to anything inside it between screens (listen to `state`).

Named payments: `app.pay` and the trophies and goals write `[name, carrots, day, key]` into `S.next.pays` by themselves, so the same board finished on two phones is paid once. Carrots given in another way need `named(name, n)` from core/eco.js if two devices could both give them.

**Two devices, two tabs, no room** (core/cloud.js, merge.js, tabs.js, copies.js; test/devices_test.mjs plays all of it on a fake server):
- The account's row is only replaced if it is still the one this device last saw (`pocoapoco.base`), checked in the same request. If it isn't, `decide()` in merge.js takes it, brings both together or asks (`cloud.choice`, event `cloud:choose`, screen `which`).
- What is learned always merges, field by field. The island (`S.eco`, `S.life`) is one thing and never mixed: if only one side did something there, it wins and gets the other's earned carrots; if both did, the person picks. `projection()` in prints.js says what counts as "did something": **a new thing she can do on the island gets a field there**. A new field in the save that is learning gets a line in `all` of merge.js if "the later one wins" is wrong for it.
- Whatever is replaced is kept first (`keep(why, S)`, "Your other progress", screen `copies`), and only its own account sees it.
- When the phone is full: `save:failed`, then `save:ok`; the game goes on from memory and the account still gets everything.
- Fields under `S.next`: `pays`, `did` (counts what was done on the island), `rev` (rises with each account save; setup_history.sql refuses a lower one), `last` (each device's count), `by` (the remake saved last), `epoch` (started over or loaded a copy on purpose), `isle` (picked an island).

## Offline
next/sw.js is made by the build from core/sw.src.js. It keeps the code of each build with the two fonts, and the drawings, voices, `models/`, `draco/` and `art/` of next/ the first time they're used (also what the first visit loaded before the worker was there). On the dev server it's off; add `?sw` to try it.

## The switch
[SWITCH.md](SWITCH.md) has the plan, the order on the day, rolling back and what to do when somebody's progress looks wrong. `node next/switch.mjs <empty folder>` builds the whole site as it will be; `test/switch_test.mjs` plays v90 → remake → v90 → remake with it. `next/switch/` is what will stand at `/next/`. Not done, and `setup_history.sql` isn't applied.

## What must not get lost
[PARITY.md](PARITY.md) lists everything v90 does, with a number, its area and its state. When you finish something on your list, say its numbers in your report (D2, D5...); the integrator updates the states at the merge. Dropping or changing something needs a line there with the reason.
Boards give English and Spanish apart: `app.t(B.name, B.nameEs)`, `app.t(B.about, B.aboutEs)`. `test/load_test.mjs` measures the first screen (slow link, slow phone) and photographs Today, Learn and Me at 360, 390 and 1280 px.

## Geography, the Spanish island and the sea (area 8)
Art: `bash next/art3d/build.sh geo|es|sea` (Blender; layout in `art3d/<place>/build.py`, buildings on top of the kit in `art3d/arch/`). Look: `TIME=19:00 node next/art3d/view/play.mjs es 1280x800 "js" name`. Test: `node next/test/islands_test.mjs` (`SHOTS=dir` keeps pictures).
- **Spots free for others.** Geography: shops `fold` `zest` `twill` `pop`; people `photo` `waltz` `walk` `knot` (harbour master); `fishing`. Spanish: shops `panaderia` `floreria` `boutique` `mercado`; people and carts `elote` `tamal` `mariachi` `singer` `knitter` `canal` `fountain`; `church`, `fishing`. Everything else already has its thing to do.
- **Sailing.** `moor(ctx, { at, turn, spot })` ties up the Ecocat and adds `<place>:sail`. `sail(app, to)` from anywhere. With reduced motion there is no trip.
- **Rides.** `ride(ctx, { on, seats, seconds, move, view, text, back })` for anything that carries her; one button gets off. `chase()` is the camera, `bikes()` the bicycles. All in `places/trip.js`. Actors `player` and `pet` get a seat.
- **Deep-sea fishing.** `world.open("sea", { fresh: true })` with nothing else: La Reina far out, by day or night. `voyage.captain = "<model>"` puts the captain at the helm.
- **The museum** on Geography is `bld_museum`, its door the spot `museum`. The flag tower stands at the corner of the harbour now, the flagpole nearer the compass.
- **Stones in the paths** (`land.stones`) have no walls any more: they were under the ground. Building `en` and `home` again saves about 40% of theirs.
- **Today's finds** are baked in 30 m pieces and a dig mound is half a ball: 13,000 triangles and about 6 draws fewer.
- **Names on things.** `kit/letters.py`: `text("Bakery", .3)`, `sign("CHAT CAFÉ", .3, ink, board, rim)`; on an arch `Solid`: `s.write(...)`. The letters are part of the model, about 25 triangles each: sharp, no texture, no draw, they fade with their building, and `kind="glow"` lights them after dark. .3 m capitals read from the dock, .2 m from the path. Look at each one from the game's camera: eaves hide what hangs under them, so names stand on the roof's edge or on a frieze.
- **`roof_*`** (engine): what one walks under. It steps aside as a whole and the camera doesn't rise over it. `roof_walk` on the Spanish island.
- **Few draws.** `places/still.js`: `one(object)` turns something that moves into one mesh, `still(ctx, object)` something that stays. `laterCell` in a place's module: larger pieces for the small things that stream in. What is drawn, one by one, with people and events: `LIST=1 node next/art3d/view/draws.mjs "side=es&time=20:00&friends=1&date=2026-12-18" 1280x800 dock`.
- **Outdoor games** are in `places/play/`: lotería, penalty kicks, piñata, bells, quiz show, Presidents' Walk, flags. Each runs in the frame of `rooms/room.js` (`play`), with `play/kit.js` for the rest: `guest` (somebody who plays along), `options` (answers, keys 1 to 9), `score(app, key, n)` (bests in `S.next.places.bests`), `carrot` (one a day per game), `place` (where she stands, and who steps aside). They load at the first tap. `play/words.js` has the words and no page, so node can test it. A game has rounds, gets harder, and tells her best at the end. Test: `node next/test/play_test.mjs` (a bot plays all seven to the end; `ONLY=quiz`, `SHOTS=folder`). All lotería cards on one sheet: `node next/art3d/view/cards.mjs`.
- **No sound effects** (user's wish): only music, spoken words and the right/wrong cue (`sound.game.start`, `cue`, `heat`, `leave`); play_test checks it. The bells are counted by eye: one swing is one stroke.
- **The quiz show** (`play/quiz.js`): one thinks first, hits the buzzer (button, space bar) and only then sees the answers; the points are on the desks. `dyn_buzz1/2` are the buzzers. "A quick quiz" and "Who am I?" in a talk on the island open the stage and the statues (`STAGE` in story/talk.js); `app.talk(null, { game })` still asks in the bar.
- **Nobody in front of the camera**: `world.look({ ..., with: [ids] })`, close by, lets whoever stands before the player, the people in `with` or the point looked at fade out until the camera is given back (`Aside` in engine/veil.js). Talks do it by themselves.
- **No insects** anywhere, also not on the lotería cards.
- **In a game the camera** looks at a point in front of a building, never inside it: whatever stands between the camera and that point fades.
- **The day's answers** (statues, flag, show) are in `S.next.places`, for one day. App event `bell` when she rings the church bells.

## English island, home and what you own (area 7, round 2)
Pages: [art3d/README-places.md](art3d/README-places.md). Tests: `places_test`, `rooms_test`.
- **Tavern and bunkhouse** are places on the home island's side (`places/tavern.js`, `bunks.js`, rooms in `art3d/inn/`): `app.go("home", { place: "tavern" | "bunks" })`. Darts, pool and the jukebox are in `places/rooms/`; the jukebox is the island radio.
- **Shops from the inside** are pictures (`art/shops/<id>.webp`) at the top of the shop's screen. A room to walk through would cost a loading time, the walk to the counter and building the island again on the way out, so more than today's one tap.
- **What you buy looks like its picture.** The pictures in `art/items/` are drawn from the models: after changing anything in `art3d/things` run `node next/art3d/things/pictures.mjs` (it writes `src/life/pictures.js` too). places_test misses a picture for a new model.
- **A farm** is two models: `farm_<key>` lies flat and always stays, `mark_<key>` is the landmark at the back and steps aside when she stands behind it.
- **Step aside or stay** (engine): in `userData`, `low` never steps aside, `stays` on a group means its things go one by one. A chair she sits in stays.
- **The companion** gets its place from `nav.beside(x, z, heading)`. `stepOut(ctx, spot)` in scatter.js: call it after `ctx.block()`, and nobody is left standing inside a new wardrobe.
- **Models are packed** by `art3d/kit/slim.py` at the end of every build: a third smaller also where the server doesn't zip. `engine/load.js` reads both kinds. `python next/art3d/kit/slim.py file.glb` for one that comes from elsewhere.

## Requests between areas
- [x] 8 → 6: two small things in your files: `#aside` in engine.js (now `Aside` in veil.js, the same `with`), and coarse.js leaves small flat pieces alone: far away, half of the A in LOOK-ALIKES 2 was gone.
- 8 → 9: in story/bar.js the camera of a talk goes back until both fit in, on a phone too, and passes `with`. [ ] An ant is mentioned in story/lines/geo.js ("To an ant, it's a continent"): no insects, so other words?
- 7 → 10: `land/seat.js` is on t3/next-art-en with two seats changed: she naps against the pillows, and along the hammock. The rest fits the new furniture as you had it.
- [x] 7 → 6: scenery is drawn whole for the soft shadow map; on a full home island that is 195,000 triangles once in a while, more than the picture itself (115,000).
- [x] 8 → 7: names on the buildings of the English island, with `kit/letters.py` (above).
Write here what you need from someone else: `- [ ] 7 → 6: colliders as circles too`. Tick it when it's done. To reach the others the line must be on `t3/next`: the integrator collects them from your branches, so commit this file on yours.
- [x] 2 → 1: in index.html, before the stylesheet: `<link rel="preload" href="fonts/display.woff2" as="font" type="font/woff2" crossorigin>` and the same for `fonts/text.woff2` (55 KB together); both belong in the service worker's first list. `#toast` in index.html is no longer needed (ui makes its own).
- 2 → 3, 4, 5, 10: the kit is ready on `t3/next-ui` (`git merge t3/next-ui`), README in src/ui/. The names of the first version still work; `Stage` is now the whole full-screen frame, `Pick` is easy/hard, `Page` is the frame of an ordinary screen.
- [x] 6 → 1: keep `draco/` offline like `models/` (`OWN` in core/sw.src.js), or no island opens without a connection.
- [x] 6 → 1: router_test, save_test and skeleton_test count a 404 for `models/en.glb`, `geo.glb` and `es.glb` as an error until areas 7 and 8 deliver them (the grey-box place stands in meanwhile).
- [x] 6 → 7: seven `lamp_*` nodes sit at 0,0,0 in the first `en.glb`: a bright white spot in the square at night.
- [x] 6 → 9: people have 4,000 triangles or fewer (now 3,850, companions 2,800, hats under 1,300).
- [x] 4 → 3: the garland on the round, and `tick` keeps the last piece.
- 3 → 2: Learn's lesson rows: `const { lessons } = await import("../learn/en/index.js")`, then `lessons()` gives each lesson and extra with its name, icon, how many questions, and where to go. A review round is `app.go("lesson", { skill, mode: "practice" })`. The step from `app.nextStep()` can have `resume: true` ("Grammar: 4 to go").
- [x] 3 → 2: Settings, Sound: switches for `S.settings.gameMusic` and `S.settings.answerSounds` (on unless false) and a slider with `volume(0..1)`, all from `learn/player/sound.js`; call `refresh()` after a change.
- 3 → 5: `lesson` plays both languages until you register `lesson:es`. `grammarItem`, `speakingItem`, `lessonEnd` in learn/player/lessons.js work for Spanish; give your own exercises to `startRound` and the garland is tiles.
- [x] 3 → 6: the island radio is `music` in learn/player/sound.js: `music.island(side)` when a place opens, `music.island(null)` when the world closes, `music.stations()`, `next()`, `stop()`. Rounds take over and give it back by themselves. Import it lazily.
- [x] 3 → 1: PARITY C20: an answer she says should count is checked on the phone and counts from then on (S.extra, S.protests); `app.on("protest", row)` has the row if you want to send it to the daily review again.
- 2 → 1: the account screens run on your code; `test/accounts_test.mjs` does it by hand against the fake server (sign in, sign up, new password, friends, chat, sign out). `fake-cloud.mjs` has `c.more` for answers of your own; `cloud_test.mjs` now also allows the two reads behind the number on Me (`rpc/chat_unread`, `gifts?select`).
- [x] 2 → 3, 4: with `t3/next-learn` and `t3/next-boards` together, skeleton_test stops at "a board ends" (also without my branch): its `play()` answers the chips of the first board, not the tiles of the real one. boards_test already plays them, so that step can go.
- 2 → all: what `unlock` opens is announced by itself under Today, until its screen has been opened (`S.next.intro`).
- [x] 4 → 2: a door to the atlas on every shelf of Geography (shown once the `geo` screen is there), and `S.next.bigTiles` under Me, Learning.
- [x] 2 → 1: `missing.js` and `register.js` in screens/ changed: `settings account password friends chat overseer` are registered and drawn by `me.js`. They use your new `app.cloud` (`on user() status readOnly admin reviews seen() api() live() signIn signUp recover setPassword signOut({ force })`, and `e.unsaved`), and stay quiet while it is the stub.
- [x] 2 → 4: please take the board names above, or tell me yours and I change `shelves.js` (or `addShelf` your own). Learn has the picker for every group, mode and easy/hard, so `boards {set}` can simply `go("learn", { shelf })`. A mix of groups isn't offered in Learn: add an item if you keep it.
- [x] 2 → 4: `addStep(20, ...)` for Geography. Until then Today there says "Pick a game".
- [x] 2 → 5: `levelcheck` as above; `addSettings("learning", ...)` for the minutes of quick checks a day (S.mem's `budget`: 3, 5, 10, 15); `reviews` and `trouble` get their buttons in Learn once they are registered.
- [x] 2 → 6: the drawn island (`.scene`, first child of `#world`) hides on your `ready` and comes back on `close` and `fail`. `world.inset({ left, bottom })` is called whenever Today opens, closes or resizes; `body` also has `--clear-l` and `--clear-b`. At the top 66 px are the pills (130 px while walking).
- [x] 2 → 7, 10: visiting a friend is `go("home", { place: "home", visit: <their id> })`; `world.open("home", { visit })` gets the id, `(await app.cloud.api()).isl.visit(id)` the island.
- [x] 2 → 10: from friends come the events `visit { id }`, `friend { id }`, `gift:sent { item }` (the old game counted them for goals, and dishes for the kitchen).
- [x] 4 → 3: put the garland on the round (`garland: g` in round.js's `r`). Boards mark what needed help on it (learn/boards/play.js works without it, only without those marks).
- [x] 4 → 3: in `tick`, after the last answer of a round with up to 12 pieces, `g.set(spot(), "")` empties the last piece that was just won. `if (r.done < total) g.set(spot(), "now")` keeps it.
- [x] 4 → 5: the Trouble boards of the capitals can also be played on the map and typed one by one, as in v90 (E13): `app.go("board", { set: "caps", id: "us", mode: "map" | "type", trouble: true })`. Two buttons next to Practise on "caps:us", "caps:eu", "caps:af"?
- [x] 4 → 2: on the Geography shelves of Learn, one more button in the head of each shelf, "See them all, or mix": `app.go("geo", { game: "pres" })`, `{ game: "caps", region: "us" }`, `{ game: "flags" }`, `{ game: "looks" }`. That is where regions and groups are mixed (E6, E9), the map fills in, and the presidents are learned bit by bit (E5).
- [x] 4 → 2: a switch in Settings, "Bigger tiles on the boards": `S.next.bigTiles = true` (the board scrolls instead of fitting the screen).
- [x] 5 → 2: the Spanish side has four more things to play than the daily three: Words, Stories, El or la? and Verb endings. They open with `go("lesson", { skill: "vocab" | "reading" | "gender" | "verbs" })`, and `learn/es/index.js` has `lessons()` for them in the shape of `learn/en/index.js` (name, icon, n, due, sub, go). Learn shows only the three today, so nothing leads there yet; the same goes for en/index.js's Words, Sort and Both ways.
- [x] 5 → 2: `reviews` is now the page "What you know" and its daily round is called "Warm up" (Calentamiento) everywhere; the button in Learn still says "Quick checks". Home could redraw on the event `memory`: what is due is known a moment after the content is here.
- [x] 5 → 3: when a page is loaded again in the middle of a Spanish lesson, round.js opens only player/lessons.js: on the Spanish side it also needs `await import("./es/lessons.js")` before `resumeRound()` (it knows Words and Stories, and the Spanish exercise types).
- 5 → 3: `learn/es/mic.js` is a microphone with every state said plainly (asking, listening, silence, refused with how to allow it on this device, no microphone, offline, no recogniser) and a self check that never answers for her. `Mic({ hint, talk, lang, onText, onHeard, onSelf })` and `selfCheck({ model, onRate })` work for English too if you want them in say.js and talk.js.
- 5 → 3: the round shows what a sentence means after each answer, right or wrong: give an item `english` (Spanish sentences get theirs from `learn/es/meanings.js`, by item id). `drop(why)` takes a question out of the round when its picture didn't load; nothing is counted. Both are small changes of mine in round.js, garland.js and cards.js.
- [x] 5 → 2, 4: American spelling is still missing in screens/home.js ("Practise more"), screens/more.js (Neighbours, Favours) and "Practise this one" on the boards' end screen (boards_test looks for it).
- 5 → 10: for the trophy room, `learn/memory/index.js` has `trophies()` (have, at, x of n, pay), `overview()`, `sets()`, `medalSvg(level, px)`. The button to `trophies` on "What you know" shows itself once that screen is registered. Events: `medal { deck, level, next }`, `trophies { list, carrots }`.
- 5 → all: new fields are `S.next.mem` (pace per side, a helping half done) and `S.next.es` (best of the two quick games). `S.mem` and `S.trouble` keep v90's shape and rules.
- [x] 5 → 1: seen with t3/next, t3/next-ui, t3/next-learn and t3/next-boards merged together (on t3/next-es-memory): offline_test goes offline once 25 files are saved, but there are 95 now, so the lesson isn't there yet (wait for all of them); cloud_test's "the preview is read only" meets the reads of area 2's news (progress, is_admin, protests); skeleton_test still looks for the first `.opt` choices.
- [x] 7 → 10: `home.js` and `house.js` draw all that stands still (farms, plants, placed things, furniture, animals). Contract at the top of home.js: `draws`, `redraw({ hide })`, `fieldsFor()`, `things()`, `show(friend)`, loose models with `single()` from scatter.js. Skip your own still("fields"), still("placed") and ctx.block("life") where `draws` is true, or everything is there twice. Bunkhouse, tavern, mailbox, shops, fields, things and the kitchen have spots and models; what happens there is yours.
- [x] 7 → 9: spots for villagers on the English island: `stage noticeboard mailbox green pond bench_a bench_b bench_hill bench_pond home1 home2 tree beach_a beach_b`. On the home island `mailbox tree dock light tavern bunkhouse`.
- [x] 7 → 6: scatter.js puts merged meshes into `world.engine.fixed` so they cast shadows with the scenery. A `ctx.scenery(parts)` would be cleaner; area 10 does the same. Done: `ctx.scenery(meshes)`, scatter.js uses it.
- 7 → 1: a new shop item needs a model `item_<id>` in next/art3d/things; `places_test.mjs` says which is missing. How to build and look at these places: next/art3d/README-places.md.
- [x] 8 → 7: `dyn_*` parts placed with `add()` now keep their own middle and turn in the GLB (art3d/kit/scene.py). Rebuild `en` after merging, so carousel and swing turn where they stand.
- [x] 8 → 9: riders use `hold("sit")`, the kick `play("kick")`, the piñata `play("hit")`; the companion's actor is called `pet`. Villagers, mariachi, food carts and the photographer have spots but nobody stands there yet. The electric cart became the bikes.
- [x] 8 → 10: the shops and the fishing spots on my two islands have spots but no thing to do yet; there are no shop interiors or museum rooms for the Spanish and Geography sides.
- [x] 8 → 1: a sound for the app event `bell`: no, there are no sound effects in this game.
- [x] 8 → 6: `root.add(...meshes)` with no meshes logs an error (a place without a model). I avoid it; one guard in `open` would do. `engine.skip()` fails when the place closes halfway.
- 1 → all, at the merge of areas 1 to 8: `app.world` is the world (for the console and tests); `Slider` in the ui kit; `app.emit("protest", row)` goes to the review by itself; the radio comes on with the island (world/register.js). New players and old saves walk through every screen in `test/joined_test.mjs`: add your screens there.
- [x] 1 → 6: no rain, puddles or rainbow yet (H9), so the switch "Weather on the islands" does nothing. `S.settings.weather !== false`. Done, by v90's rule; `world.on("weather")` and app event `weather`.
- [x] 1 → 9, 10: hungry animals, thirsty fields, taxes, visitors: a line under Today each, `addNote` in screens/more.js (B10).
- [ ] 1 → 4, 5: the medal and next check of a set on the cards of Learn (F6). 1 → 5, 10: one page with best scores and progress (F11).
- 9 → all: people, talks, events and friends are explained in src/story/README.md. `?friends=1` on this machine gives two pretend friends.
- [x] 9 → 1: I changed the `?core` loader in build.mjs (life/*.js get their `./util.js`), and two of your tests: save_test allows `life.quests.*` (today's favors are made when the island opens, as in v90), cloud_test ignores the fake server's missing live socket. offline_test needs your newer version: with more files, "more than 25 saved" is true too early.
- [x] 9 → 6: hud.css asks for `var(--f-text, sans-serif)`, which nobody defines, so the action button is Arial. `var(--font)` is the game's font.
- [x] 9 → 8: the flag, statues, signs and the quiz in `places/geo.js` ask by themselves and don't count for memory, carrots or `S.life.geoLearn`. `app.talk(null, { game: "flag" | "signs" | "quiz" | "globe" | "who" | "tour" })` does, with the villager who hosts it.
- [x] 9 → 7, 8: a spot called `guide` would give the guides their own place; today they stand by `green`, `fountain` and `spawn`. Bench seats are in SEATS in world/actors/folk.js: tell me when a bench moves.
- [x] 9 → 10: after a sale call `POCO_LIFE_NPC.shopped(keeperId)`. The day's event goal comes through `app.life.addExtra`. In the museum, `app.talk("owl_curator")` is Alba. The event `perk` (a photo, a discount) is not your `friend`. Crew on the lawn (J10) is yours to place with `ctx.cast(id, { model })`.
- [x] 9 → 2: a friend's mailbox is `app.go("mailbox", { owner, name })`: guestbook and letters (`life_notes`). Blocking uses your list `pocoapoco.chat.blocked.<me>`.
- [x] 9 → 3: with the keyboard, a sentence with a number can't be built by typing it ("My brother is 25 years old."): in `player/build.js` a digit always places tile 1–9. learn_test fails when that sentence comes up.
- [x] 10 → 1: `src/core/packs/rules.js` now only imports `../../life/index.js` (I changed that line). `art/life/*` and `models/reina.glb`, `models/things.glb`, `models/crops.glb` belong in the offline list.
- [x] 10 → 1: two tests race. `offline_test` asks for the saved files too early (passes with 5 s more). `rules_test` "copied once": the first page's 250 ms save timer writes into the second page's storage; 400 ms before `r.close()` cures it.
- [x] 10 → 2: `home` redraws the carrots on "carrots"; spending emits "island". `app.life.WishBar()` is ready for the end card.
- [x] 10 → 3: `app.life.WishBar()` on the end card (what the carrots go to). `app.life.note("lesson" | "board" | "ace" | "best")` counts for goals.
- [x] 10 → 5: `app.learnTrophies = () => service().then((m) => m.trophies());` in learn/memory/register.js fills "Learning" on the trophies page.
- [x] 10 → 6: `world.add` spreads the object, so getters freeze; I put them back on `world.thing(id)`. Keep them and `Land.offer` gets simpler. `.w-act` is at `left: 50%`, so its text wraps at half the screen: add `width: max-content`. `.w-say` uses `--f-text`, which isn't in tokens.css (`--font`). `ctx.scenery(parts)` would help here too.
- [x] 10 → 7: `berth()` in life/world.js puts La Reina beside your dock and sets `engine.boxes`; a spot `reina` in the model would be cleaner.
- [x] 10 → 8: a museum building with a spot `museum` (and `bld_museum`) on the Geography island: it is picked up by itself. It stands there now. Postcards and pins instead of cloth on the stall `twill`.
- [x] 10 → 9: companions at home are the actors `crew:<id>`; they use your models (`world.models`), `play("eat")` and `play("hop")`. `friend { kind }` is yours, `friend { id }` without a kind counts for goals. One race: go from an island to `sea` while its people are still arriving, and one neighbor turns up beside La Reina (folk.js `plan()` should look at `here` again after each await).
- [x] 4 → 2: easy and hard are one switch, with its words and its scores, in `learn/boards/level.js` (light: app and kit only). In `openItem` of learn.js: `levelPick(x.modes[0].go()[1].set, (v) => { hard = v; draw(); })` instead of your `Pick` (it saves, and explains: capitals say "Hints help you out / No hints"); `let hard = isHard()`; per way `bestShown(m, hard)` gives `{ pct, secs, hard, label }` or null, and `label` is a `t()` text ("Best, hard: 92%"; "Best: 70%" for one flag at a time, which has one level) for "Your best"; on the cards `topShown(x.modes)` instead of `itemBest(x)`, with a small "Hard" when `.hard`. A board opened without `hard` follows the switch.
- [x] 4 → 2: `lastBoards(3)` in `learn/boards/last.js`, for Today: the boards played last on this side, newest first: `{ id, title, titleEs, way, wayEs, icon, pics, wide, hard, best, at, go }`. One press: `app.go(...x.go)`. `pics` are urls (flags have `wide: true`: show them whole, `object-fit: contain`). Old saves get their last best scores, a new player gets [].
- [x] 4 → 2: the covers of the flag shelves cut or squeeze square and long flags: give the picture `max-width` and `max-height` and no fixed width (Switzerland, Nepal, Qatar). On the Geography shelves a door to `app.go("geo", { game: "best" })`, every best score.
- [ ] 10 → 2: the way to my own island is `app.life.myIsland()` → `{ icon, title, sub, go: ["home", { walk: true, place: "home" }] }`: always there, for Today and the menu. On Learn, the line "to earn" (`p.ln-grabs`) has no small Spanish help. The dot on Island is now a plain dot (the text is a no-break space): 12 px without a number would be calmer than the badge's size.
- [ ] 10 → 3: trophies won in a round come as a toast from area 10 (`trophies { list, carrots }`: "Trophy: ... +20 carrots"). If the end card shows them itself, tell me and I leave it out.
- [x] 10 → 1: in the table, `jobs` counts as used on a new player's second day and takes that day's place: the old rules write a daily report about the main companion ("slept outside without a bed") without any crew. In core/systems.js use `(E(S).jobs?.reports || []).some((r) => (r?.lines || []).some((l) => l?.job && l.job !== "manager"))` instead of `any(E(S).jobs?.reports)`.
- [ ] 10 → 2, 6: on Today the world behind still shows its action button and speech ("Pay, your taxes", "Hop with me!") behind the guide when she stood near something. They belong to walking only.
- [ ] 10 → 6: `life/land/pier.js` (fishing) and `life/land/cook.js` (cooking) borrow the live place while a full screen lies over it: `world.resume("screen")`, `world.freeze(true)`, `world.look(...)`, and give all three back. Full screens that show the world must do this after the `screen` event, or the world is paused again.
- [ ] 10 → Name it: `nameit_test` is not steady. "found X by touching it" misses a random word (blossom, flowers, tulip, sign, rabbit, cafe) in 11 of 16 runs, on 5732a7b and on 79400f2. Once in those runs three.js also said "Computed radius is NaN". I looked for it: every object, piece and moving thing on all five places has sound positions, so look first at `solid()` in learn/nameit/things.js, the shape made for the light.
- [ ] 4 → 5: best scores of Geography for the progress page, `learn/geo/scores.js` (load the content first): `bestScores()` is one list, best first: `{ gameTitle, title, way, icon, hard, pct, secs, at, label, go }`; `scoreBoard()` has them by game and set, with how many are played and how many are at 100%. The whole table is a page already: `app.go("geo", { game: "best", at: "flags" })`. For words, `bestLabel(pct, hard)` in `learn/boards/level.js` says it the same way.
- [ ] 4 → 3: `tags` of the end view: pass a third part through, `bits.push([x.icon, x.text, x.cls])` in end.js, so "New best on hard!" gets its colour (the boards name the level, so they send the best score as a tag).
- 4 → all: a finished board or map stays on screen to be read, with names and meanings on every tile, until Continue (`#on`) or Enter. A test that plays one has to press it.
- 1 → all, with all ten areas in: `app.memory` { plan, decks } is what goals are chosen by; a getter given to `world.add` stays a getter; after an `await` in anything that runs on the event `world`, look whether `world.place` is still yours.
- People have a rough copy of themselves in their geometry for the soft shadow map (world/actors/model.js, `rough`), so six in a square cost 4,000 triangles there, not 27,000. The fullest view (English, laptop, in the evening, near Christmas) is 176,000 of 180,000.
- [x] 1 → 6: a street lamp between the camera and her is cut away in the middle, but its cap and foot stay in the air (English square on a laptop). A thin thing should go as a whole or stay. Done: engine/veil.js.
- 6 → 1: `stepsNow()` in core/progress.js is new: everything on offer now, not only the first. The flags beside the doors use it on Geography.
- [x] 6 → 8: the arcade's roof: a top-level node called `roof_portales` (tiles only; posts, walls and arches stay in `bld_portales`). It fades while she is under it, and the camera stays low.
- [x] 6 → 2: your rule while Today is open should also cover `.w-name` (the goal's name), `.w-hand` (the first tap) and `.w-far` (the arrow). When `.w-act` is hidden (visibility or display), Enter and Space leave the action alone too.
- [ ] 6 → 9: the first walk: `world.guide("en:grammar", app.t("Grammar Workshop", "..."))` lays the trail and puts the name on the pin (without a name: the thing's own label), `await world.teach()` shows the hand on the ground and resolves true when she has walked, false when she knew. Once per save (`S.next.walked`, set by her first own steps), so calling it every time is fine. It hides during a talk by itself.
- [ ] 6 → 9: the weather is there: `app.on("weather", ({ rain, wet, rainbow }) => ...)`, 0 to 1, when it starts and stops. Good for a greeting.
- [ ] 6 → 7, 8: a new lesson building only needs `today: () => flagged.lesson(...)` (world/today.js) to get its flag.
- [x] 6 → 2 (joined by 1: event `covered` in screens/shell.js, rest_test.mjs): when a page or sheet covers the whole island, `world.pause("your name")`, and `world.resume("your name")` when it goes. Not one frame is drawn then, whatever happens. Behind a half sheet it goes to rest by itself after 8 seconds (one look a second).
- [ ] 6 → 1, 5: a cold start on the Spanish side loads `packs/es.js` (130 KB zipped) beside the island. The boards in it (`es/boards*.js`, about 45 KB) could come when a board is opened: that is a quarter of a second for the island.
- [x] 6 → 1: Chrome loads `icon-192.png` twice at the start (34 KB, before the island's files). A small icon (32 px) for the tab would do.
- 6 → all: `await import("three")` gives only what is listed in `world/three.js` (build.mjs). With a bare one anywhere in the game the whole library came along: 40 KB more for everybody. Something missing? Add it to the list.
- 6 → all: frames, draws and triangles in tests: `world.engine.most()` (every shadow counted), not `stats`.
- The build writes the first screen's code files into index.html (`modulepreload`), so they load beside main.js. In a merge conflict there: take either side and build.
- [x] 1 → 7, 9: the first island is 956 KB with its people, zipped, and about 1.05 MB where models aren't zipped; the target is 900 KB. The village model (324 KB) and the villagers in sight (30 KB each) are what is left to trim.
- Numbers of old players: `app.days()` is the only way to a side's days (Geography's come partly from the dates of old scores: `geoDays` in core/state.js, never `S.geo.days` alone). `app.levelNow("grammar")` -> { level, learned, strong, of }. test/numbers_test.mjs opens one save in v90 and here and compares.
- An island is its side: `app.go("home", { place: "es" })` opens the Spanish side with it. `app.setSide` loads the content first, then changes the side, the look and the place at once; it gives `false` when there is no connection and nothing changes. `app.reset` really forgets the way back, and a page of another side is never reopened by the browser's back or forward.
- Escape on `home` never leaves. What is open over the island (not a dialog) closes itself on the app event `escape`.
- What opens when: one table, core/systems.js, at most one new thing a day (checked after a round and after something on the island). Gate with `app.unlocked(id)`; whatever isn't in the table is never locked. Everybody from the old game has all of it.
- Damaged saves: core/mend.js knows the shape of the whole save. What is wrong is taken out, kept in `S.next.aside` and tried again at every start; unknown fields are left alone. A new field in the save with a fixed shape gets a line there. test/damage_test.mjs breaks every part of a full save in every way. `eco()` puts the island back as it was when a rule fails in the missed days.
- A screen that throws shows screens/failed.js (try again, back), never a blank page.
- [x] 3 → 5: free talk in Spanish still ends at the first pause on phones. `player/talk.js` shows how the English one goes on listening (`es/mic.js`, `talk`).
- [ ] 3 → 2: a review round pays 1 carrot by the rules. The end no longer shows it big; Today shouldn't promise it big either.
- 5 → 6: Name it needs to know what a finger touched on a merged model, so each merged mesh now has `userData.pieces` ({ name, id, start, count, box }, engine/batch.js), and `world.touch(fn)` (world/index.js, engine.js) hands every tap to a screen first: `fn(x, y)` returns true when it took it. While it is set, the action button, the goal and the pin are hidden. `world.touch(null)` gives the taps back.
- 5 → 7, 8: a new thing on an island gets its word in `learn/nameit/words.js` (PARTS by the beginning of the model's name, PLACE for a building of one island). What isn't there has no name and can't be touched. `node test/nameit-look.mjs en 1100x640 shots/nm` photographs every named thing. Two of v90's words moved with the new buildings: the presidents' hall is "capitol", the map house "building".
- 5 → 2: `app.learnMedals()` gives `chip(item id)` for a card of Learn, `line(item id)` for its sheet. Learn has Name it among the smaller things to play, Me has "Your progress" at the top of its list.
- 5 → 10: the trophies tab of the Collection starts with `room()` from the same place (medals by level, every set on its shelf, minutes a day), then your learning trophies. On a laptop the cups stand in two columns (life.css, last line).
- 5 → 1: util.js is now taken by name in core/dates.js and core/i18n.js, and build.mjs lets util.js see the page when it is read with `?core`: it is the POCO_UTIL of every old file and has to know who is playing. `listen({ lang })` in core/speech.js listens in the language asked for.
- New field: `S.next.nameit` { how: tap | type | say }. Everything else Name it saves is v90's (`S.life.nameIt`, `ni:` items in `S.mem`, the word's own board item). Carrots as in v90: a whole round, English side only. It doesn't emit `round:end`, which would count as a board in the goals.
- 9 → all (round 2): a panel over the island uses `world.cover("name", { bottom })` while it is open and `world.cover("name", null)` when it closes; what the screen itself covers stays `world.inset(...)`. Before, `inset({ bottom: 0 })` on closing left the action button under the bar. Changed for it: talk, moves, photo, and area 10's decorate and fishing.
- 9 → 6 (round 2): `spec.before(o)` of a place runs before it is drawn (whose island it is). The first walk (story/first.js) sets the goal with `world.guide(id, name)` and calls `world.teach()` when there is one; the guide says the words, so the hand comes without its label there (it would lie under the bubble).
- 9 → 7, 10 (round 2): on a visit `life/world.js` keeps the friend's land also in the cottage and while another page is open (`prepare`, `friendly`, `fetchIsle`), and gives her own back when she leaves. What belongs to a visit is story/visit.js: sign, the two of them, heart, present, cottage, guestbook. Kitchen and cooking are not for guests.
- 9 → 2 (round 2): `give(api, friend)` in screens/people.js is exported and shows the pictures of what she can spare. Flags: `S.next.story.first` (the first walk is done).
- 2 → all (round 2): while Today is open the island's buttons wait: one rule at the end of screens/shell.css names them (`.w-act`, `.soc-b`). A new button over the island joins that rule. A tap on the island or a walking key puts Today away.
- 2 → all: a mark on the dock is a plain dot (`setDot("island", 1)`); only "me" shows a number, for messages.
- 2 → all: `test/spelling_test.mjs` fails on British spelling in anything a player reads. Distances, weights and lengths go through `ui/units.js`: `far(km)`, `heavy(kg)`, `size(cm)`: miles, pounds and inches first on the Geography and Spanish sides, metric on the English side.
- 2 → 4: Learn, the sheet of a board and Today use your `level.js` and `last.js` as they are. A shelf's item has `level: "words" | "presidents" | "caps" | "flags"`, which is what `levelPick` wants. The sheet emits `learn:hard` when the switch changes under it.
- 2 → 9: while `params.visit` is set, home shows only whose island it is (`name` comes along from Friends) and "Go home". Say it if the visit needs anything else there.
- 2 → 10: "Welcome back" is for three days away or more (`absent()` in life/catchup.js). After a day or two there is only a card when somebody or something was lost, and it is called "News from your island".
- 2 → 5: the level check's result fits above its button on a phone (memory.css, "the result on a phone").
- An item in `SYSTEMS` (screens/more.js) can have `go: [screen, params]` when it isn't a screen of its own: My island is there that way.
- [ ] 2 → 6: the app event `covered` { on, all } says when a page or Today lies over the island, so the world can rest: `all` is true when next to nothing of it is in sight (a page on a phone), then drawing can stop; with `on` alone a slower beat is enough. A lesson or a board covers it too: that is `full` in the event `screen`. `body.covered` hides everything inside `.w-hud` and the hand button (screens/shell.css), whatever is added there later.
- 2 → 1: build.mjs, `finish`: Today's own code is part of the first screen's list now (asked for at once, and in the worker's first files). A cold start went from about 1.5 s to 1.1 to 1.4 s.
- 2 → all: letters and what holds them are sized in rem, so the page follows the text size of the browser (at 22 px nothing may be cut: screens_test.mjs, "big text"). Lines, corners and pictures stay in pixels.
- 2 → all: `add(box, a && b, …)` of the kit, never `box.append(a && b)`: the browser writes "false" on the page.
- 2 → all: "to earn" on Learn is `upForGrabs` in screens/shelves.js, one new-board reward per game and level of difficulty, as v90 counts; numbers_test.mjs compares it with v90 on one save.
- [x] 2 → 1: the words and the look for the screens about her progress: screens/copies.js and settings.js. Everywhere: say what happened, that nothing is lost, and what to do, in that order; only erasing is `danger`. No codes, no "sync", no "localStorage".
- 9 → 7, 8 (round 2): rides for two (L12). `places/trip.js` exports `company`, which `story/along.js` fills in; a ride needs nothing for it: its thing is called `<place>:<kind>`, its `back` spot is `<kind>`, and `seats` has two places (the companion's seat becomes the friend's). A friend's ride runs through the same `run()`, so `run` of a ride must not do anything else before `ride()`. On the wire it is v90's `mv.riding`, plus `s`, the seconds it takes.
- 9 → 7 (round 2): what stands on the home island because of the day (December tree, bunting, balloons) looks for a place outside the round where v90 let her put things (5.2, 6.8, 8.4, 10 by land size) and inside the picture when she arrives. On the smallest land there is no such place, so it steps aside: while she arranges the ground under it is free, and it moves when a thing of hers stands there. No spot in your models is needed.
- 1 → 5, 6: a thing that is lit up in Name it is never taken out of the picture any more, also when she stands behind it: `engine.veil.stays` holds its ids (`light()` in learn/nameit/things.js sets it). That was the random miss in nameit_test, and "What's this?" pointing at nothing. Far away a mesh is drawn from `userData.coarse.index`; pieces are counted in `userData.fine`, so read triangles from there (the NaN).
- 2 → all (round 3): `core/dayrun.js` is "Do all 3 now": `startAll()`, and `following()` for an end screen. A `view.next` with `auto: seconds` goes on by itself (player/end.js) unless something was missed, movement is calm, or she touches anything. Nothing of it is saved.
- 2 → 3, 5 (round 3): what waits in a lesson is said by `inside(skill)` in screens/inside.js on Today and on Learn: what one round asks, never the whole pile. The names of the ways to play on Learn come from learn/boards/ways.js.
- 2 → 3 (round 3): an extra round left half way is step 25 with `again: true` (learn/en/register.js): an offer after the day's three. Only one of the three themselves still says "3 to go".
- 2 → 1 (round 3): core/i18n.js `helpOn` is also true before a side is picked, so "I have an account" and signing in have their Spanish line on the title page.
- 2 → 9, 10 (round 3): the menu "My things" has its groups in screens/home.js (`DAILY`, `GROUPS`); a tile nobody has put anywhere stands under "To do". "Missions" is called Goals there too, as on its page.
- 2 → 10 (round 3): today's goals are one small line at the foot of Today (`aims()` in screens/home.js reads `app.life.goals()`); it steps aside when a goal can be collected. A note with `first: true` stands right under Start, one at a time.
- 2 → 1, 9 (round 3): somebody blocked is on no list of the friends page, their gifts and messages don't count, and "1 blocked" at the foot is the way back. When `api.chat.block` fails the page says "Saved here. Your account gets it when you're online."
- 2 → all (round 3): screens_test opens every page of the three sides with `app.PREVIEW = false` and looks for "false", "null", "undefined" and "NaN". A new page goes into its list.
- 1: cold starts on one shared line of 1.6 Mbps and a CPU at a quarter (`node next/test/cold.mjs`, 22 December): first screen 1.5 to 1.8 s (v90 4.9 to 5.6), island on screen English 7.6 to 7.9 s, Spanish 7.4 to 7.6, Geography 7.0 (v90 12, 12.5 and 11.2); 1.1 MB until then (v90 1.8). What is left on the English side: the village 452 KB, three.js 154, the unpacker 62, her figure 54, the lessons 47.
- 1 → all (22 December, later): tests take their day from `dayNow()` (test/lib.mjs), never from `toISOString()`, which is tomorrow every evening here. `CLOCK="2026-12-31T23:59" node next/test/cloud_test.mjs` plays any test at that time; `node next/test/clocks.mjs` plays the ones about her progress at eleven clocks. opened_test.mjs opens the game on ten days and names whatever saves without her.
- 1 → 6: a model fetched ahead (`world.warm`) was downloaded a second time where the browser keeps no copy (the test server, private windows): fetch.js keeps it for a minute now. The island's files are asked for as soon as the save is read, the engine before the model, and the farm's rules come after the island (`app.soonEco()`; whoever needs them sooner calls `needEco()`). cold.mjs, the same line and phone: English 5.7 to 6.4 s and 790 KB, Geography 6.2 to 6.4 and 880, Spanish 6.9 to 7.7 and 935.
- [x] 1 → 6, art: es.glb (286 KB) and geo.glb (320) against en.glb (226): what isn't in the first picture could move to es-more and geo-more. 90 KB less is half a second, and Spanish would be under 900 KB. Done, 22 December: es.glb 250, geo.glb 282, en.glb 201 (the lists `later=` in art3d/{es,geo,en}/build.py; the bridge rails, trajineras, atrium, atlas, terrace rail, signs, quiz stand and the English word boards stream in). Spanish waits now for its lessons (c/es, 131 KB) more than for anything but the village: 1, 4.
- 4 → all (round 3): easy and hard are remembered for each kind of game: `isHard("flags")`, `setHard(true, "flags")`, `levelPick("flags")` with "words" | "presidents" | "caps" | "flags" (looks, us, eu, af are understood), in `S.next.learn.levels`. Everything starts on Easy, whatever v90 had. `isHard()` without a kind still works: true only when every kind of the side is on Hard. `S.next.learn.hard` is no longer read.
- [x] 4 → 2: in screens/learn.js use the kind: `isHard(x.level)` in `card` and in `openItem` (now `let hard = isHard()`: when only the flags are on Hard, the switch of the sheet says Hard and Play opens an easy board), and `levelPick(shelf's level)` or `isHard/setHard(v, level)` in the head of a shelf.
- [x] 4 → 2: names on Learn as on the boards: groups of capitals are called by their countries, "Albania to Liechtenstein" (`span(capGroup(R, g))` in learn/geo/data.js; places by `c.name`, not `c.st`), presidents with a repeated last name by `shortName(p)` ("J. Q. Adams", "G. H. W. Bush"). "up to +40" where a reward depends on the score. "1 of 4 done" on a game's card doesn't say four of what: "1 of 4 boards played". "Asia 1" and "Asia 2": `inside(g)` gives "Asia 1: Afghanistan, China, India and 22 more".
- [x] 4 → 2: "See them all" on Today and on Learn: keep the icon beside the words at every width.
- [ ] 4 → 5: in learn/memory use `c.name` for a place (Czechia, Ivory Coast, Cape Verde: the same names as the flags), and never ask for the capital of Luxembourg, Monaco, San Marino or Djibouti with that name among the choices: `life/geo-learn.js` asks "Which country has a capital with the same name?" instead (`capQ`).
- 4 → all (round 3): a player's first board of a kind shows three cards first (learn/boards/meet.js), a `dialog.mt`: nothing on the board can be pressed until it is gone. A test that opens a first board presses `#skip-meet`, or sets `S.next.learn.met = { presidents: 1, flags: 1, caps: 1, "words:en": 1, "words:es": 1 }`.
- 4 → all (round 3): what tells a flag from its look-alikes is one line in learn/geo/tells.js: `tell(f)`, `near(a, b)`. What a wrong capital really is: `cityNote(text, c)` in learn/geo/cities.js.
- 9 → 6 (round 3): `engine/hud.js`: one bubble at a time (`hud.up`), and `#place` keeps it off the player and off the one who speaks. `world.say(…, { wait: true })` for words that can wait (friends, a host); your own answers to a tap need nothing. `new Hud(host, { wake })` is new. While the moves drawer is open (`body > .soc`) the action button, the arrow and the goal's name rest.
- 9 → 8 (round 3): people in front of the camera in a talk: yours (`with` in `world.look`), nothing of mine beside it.
- 9 → all (round 3): the drawer for moves, words and friends (story/social.js) is at most half the picture, rows slide sideways on a phone. The four faces are line drawings of her own poses and she does the pose herself; the messages to friends are the same as before (`emo`).
- 10 → 6 (round 3): the end of the pier on every home island now offers "Fish" and the boat "Sail": which of the two depends on where she stands and which way she looks (land/things.js, `toBoat`). life_screens_test checks it.
- 10 → 9 (round 3): `src/life/pic.js`, `src(id)`: the game's own picture of a thing. Friend gifts (screens/people.js) and the bar's list (story/bar.js) use it; no more missing pictures. story/first.js stops when the place is being drawn again (no player yet), which happened right after buying a field.
- 10 → 2 (round 3): the page is called "Goals / Metas" everywhere, so screens/more.js says it too.
- 10 → all (round 3): `S.next.life.goal` is what she saves for when she hasn't picked something herself (her own pick stays in `S.next.life.wish`).
- 6 → 7: darts showed only the ring because the camera stood inside the walls: a thing the camera is in was taken out whole. Now the room that holds both the camera and what it looks at stays. `node next/test/seen_test.mjs shots` looks at the pixels of every room and game; a new one gets a line there.
- 6 → 10, 8: which action wins: the nearest and the one she faces, `priority` 0 to 3 only tips the scales (world/README). Fish at the end of the pier, Sail beside the boat, La Reina when she turns to it. Two things at one spot need a different `look`.
- 6 → 9, all: a panel over the island during which she should see herself: `world.cover(name, { bottom, top, her: true })`. Moves, photo and talks have it or fit in what is left free; words that stand for ever (the guide's) wait meanwhile.

## More boards and pictures for beginners (area 3, round 3)
Boards for English come from `boards.js`, `boards2.js`, `c1.js` (v90's) and then from `src/learn/en/boardwords.js` (ours, with our drawings): `core/boardset.js` puts them after v90's in their level, marked `mine: true`. Every word is one the daily lessons teach at that level, written as the lessons write it, on one board only. **Add a board only at the end of its level**: scores are kept by number (`S.a1.bests["2:tap"]`). A word without a recording in `voice/` goes into `unrecorded` (core/speech.js), so no missing file is asked for.

- Built, 24 words each, every word with its drawing: **A1** 2 Food and drink, 3 People and body, 4 Town and colors · **A2** 2 Trips, health and parties, 3 Work, money and food, 4 Streets and every day · **B1** 2 Screens, work and the world. A meaning on a board is the lesson's, or the one of its senses that the drawing and the sentence show ("turn" is "dar vuelta", not "turno").
- The next ones: **a board is built when all its 24 words have a drawing, not before.** Drawn and on no board yet: A2 secret, quiet, shout, spell, comfortable, dangerous · B1 goal, mistake. Another A2 board needs 18 more words, but the drawable ones are nearly used up (left: price tags of the same kind, feelings, "near" and "far", cough, diet, bake, boil). For B1 good candidates are war, business, technology, solve, protect, point, argument, plan, agree, explain, raise, fire, invest, choose, traditional, modern, delete, post. Words such as "although", "experience" or "allow" are not drawn: a picture that has to be explained is worse than none.
- Drawings: 183 in `art/words`, written by `node art3d/words/draw.mjs` (the first set and the script; `more.mjs` has the second set, `paper.mjs` the shapes and people; never edit the .svg files). `learn/pictures.js` gives a lesson word a picture only when its English **and** its Spanish agree with the drawing's; `wordart.js` is the list and is written by the same script.
- With a picture now: A1 105 of 186 lesson words, A2 103 of 168, B1 41 of 175. Most useful concrete words still without one: A1 bedroom brother father son daughter husband lunch dinner work morning day afternoon evening big small hot old young tall short clean head room open play walk sit stand write listen watch give; A2 cough bake boil diet funny fresh kind excited practice.

## Spanish, memory and Name it (area 5, round 3)
- Spanish content is mended in `src/core/packs/es-patch.js`, laid over the old files when they load. Ids and Spanish board words stay, because the save goes by them. Never edit `es/*.js`.
- `learn/player/spoken.js` is the one judge of what was heard and of Spanish that is written, for both languages; it has no screen in it. `lines.js` with `back: true` is a paragraph into the language she learns.
- Name it on Geography is `learn/nameit/geo.js`; its questions and their rules are `places.js`, the drawn landmarks `sights.js`. Presidents, flags and capitals count for the same items as in the lessons. New field `S.next.nameit.geo` { right: { id: times }, rounds }. It pays nothing, as in v90.
- `world/places/geo.js` (area 8's) gives `ctx.world.pole` { fly(flag), back() }: Name it raises the flag it asks about and puts the flag of the day back.
- A word on the island is linked to a board word only when both mean the same (`sameThing` in words.js). A new link needs its English to agree.
- New field `S.next.mem.missed`: the last 40 missed ids, newest first, for "Missed lately" on the Trouble board. In Spanish that board is called "Lo que me cuesta" everywhere.
- Insects: words for them stay on the word boards; none are shown in the world or in games.
- [ ] 5 → 8: the lotería in `world/places/play/cards.js` line 100 still has a bee card (la abeja). By the rule above it should be another word.
- 10 → 1 (round 4): `src/life/SAVED.md` lists every saved field of the island: who writes it (she, the day, the crew, the app) and what two copies should become. In short: `pets.owned[].through` (meals) only ever moves by a press and can take the later one; `plots[].wet` the later one for the same plant; `jobs.outing.date` is the tavern; `life.shops.day/sold/visits/last` move by looking, so out of the projection.
- 10 → 2 (round 4): what needs care comes as one note with `first: true` at order 0 (id "care"); "back" (order -1) takes its place on a day of coming home. Goals on Today are yours (`aims()`); nothing of mine beside it.
- 10 → 8 (round 4): `rooms/jukebox.js` takes `jukebox(ctx, { title, look })` so the cottage's radio can use it (`look: null` leaves the camera). In `es.js` the boat's name also hangs on the awning's long sides: from the square and on the ride one only sees those.
- 10 → 9 (round 4): `story/carts.js` is what one can order at a food cart; `talk.js` walks through it (`serve`), a beat may have `me: "eat"`, what the player does. In `folk.js` people with `stand` come out like shopkeepers, so a cart in its hours has its vendor; still at most four are drawn.
