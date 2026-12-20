# Island economy, customization and friends: the shared plan

Poco a Poco is a static vanilla-JS PWA. Run `bash world/src/build.sh` to rebuild the Blender
models and bundle three.js, or add `js` to rebuild just the bundle. English, Geography and Spanish
islands each have five games and the Ecocat. Every account has one personal island, one inventory
and one wallet across the three sides. The personal island also has decorating and companion controls.

## 1. Carrots (the only currency)
- Every side pays its own learner into the one wallet: lessons, word boards (English and Spanish) and every
  Geography game. The farm, fishing and friends never pay carrots. memory.js trophies pay on their own (once each).
- New work pays the most, and is never capped:
  - First finish ever of a word board (any mode), or of a Geography game + group + mode (Easy and Hard count
    separately): `30 + round(10 * accuracy)`, so 30 to 40.
  - A lesson round that brings new items: `20 + round(12 * accuracy) + 3 * new items` (new items counted up to 8).
- Anything already finished pays 1 carrot, once a day per thing: a board or game played again, a review or
  practice round, practising the missed ones, a mix of groups or regions (a mix repeats material). The thing is
  side + board/game/lesson skill (`S.eco.day.paid["geo:flags:eu:one"]`), and `day` resets each date. The second
  replay of the same thing that day pays 0. A first finish doesn't use it up: playing it again later that day pays 1.
- A Trouble board (app.js TROUBLE BOARDS, `S.trouble`) is practice: 1 carrot a day per board, whichever way it is
  played (thing `trouble:caps:us`), never first-finish pay or a best score. A board with items counts its 1 in the
  "up for grabs" line.
- No daily cap: replays are 1 a day each and new work runs out with the content.
- End screens say what was paid: "+N carrots for a first finish", "+N carrots for new material",
  "+1 carrot for practising (once a day)" or "Already got today's carrot for this" (bilingual like the rest).
- The wallet shows "N more up for grabs": 40 for every first finish still open on that side, plus 1 for each
  finished board/game whose carrot isn't claimed today (lesson rounds aren't counted: new lessons never run out soon).
  Board and game buttons show the same: "+40", "+1 today", or "✓ today" once claimed.
- Owned companions eat carrots and farm animals eat portions of feed daily. The learning guides are always free and safe.
- The active companion and its accessories travel with the player to all islands, including
  friends' homes. Each learning island has a separate guide on a cushion beside the plaza.
  Tap the bunny on English, the parrot on Geography or Ajo on Spanish to repeat a hint.

## 2. State (`S.eco`, saved with everything else in `S`)
```js
S.eco = {
  carrots: 0, total: 0,                         // wallet, lifetime earned
  day: { date: "YYYY-MM-DD", earned: 0, runs: { "en:wb:a1:1": 2 }, paid: { "en:wb:a1:1": 1 } }, // today: finishes and claimed carrots per thing
  inv: { bench: 2 },                            // owned counts (placed ones included)
  placed: [{ uid: "a1", id: "bench", x: 3.2, z: -1.5, rot: 0 }], // three.js coords on the personal island
  indoor: [{ uid: "quilt", id: "bed", x: -3.25, z: -2.75, rot: 0 }],
  wall: null, floor: null,                      // owned finish IDs, null for the original colour
  wear: { player: { head: null, face: null, back: null, dress: null }, pet: { head: null, face: null, back: null, scarf: null } },
  coop: { eggs: [{ laid: "YYYY-MM-DD", color: "white" }], chickens: [{ color: "brown", born: "YYYY-MM-DD" }] },
  fish: { goby: 3 },                            // pier and offshore counts by species, including releases
  offshore: { date: "YYYY-MM-DD", trips: 1,     // charged at departure, up to two trips per local day
    stars: 3, released: 1, records: { blue_marlin: { kg: 168, date: "YYYY-MM-DD", night: false } } },
  diary: [{ date: "YYYY-MM-DD", id: "swing", en: "...", es: "..." }], // first time the companion uses each item
  pets: { starter: "bunny", active: "kitten", owned: [{id: "bunny", through: "2026-09-24"}, {id: "kitten", through: "2026-09-25"}], stones: 0 },
  farm: { date: "YYYY-MM-DD", pens: {}, next: 0, feed: 0, collected: {}, losses: [] },
  land: { size: 1 },
  code: null                                    // this island's friend code once published
};
```
- `world/src/hunger.js` runs as a plain script before the app. For any animal, call
  `POCO_HUNGER.status(through, today)` with two local YYYY-MM-DD keys. The last paid day
  is inclusive. `reserve` counts future meals, `missed` counts unfed days, `warning`
  is true on day two and `dead` from day three by default. `POCO_HUNGER.add(key, days)` shifts
  calendar dates without daylight-saving drift. The helper never spends carrots.
- `world/pets.js` settles the private roster on load and before transactions. Adoption
  includes today's meal. Bowl upgrades apply to all pets, with food bought separately.
  Use `POCO_PETS.mood(pet, today)` for companions. Free starters stay very hungry from
  day two until fed. They never die, reset their meal date or create a memorial.
  After a loss, `stones` counts memorials awaiting placement on the next home visit.
  Once placed, they can be stored and moved like other outdoor items.
- `build_companions.py` builds the extra rigs and inventory art after the base characters.
  Run `node --test world/src/pets_test.js` and `node world/src/test_pets.mjs` from the
  repository root. The Chrome test writes the lineup and gameplay views in `.private/pets/`.
- Eggs hatch into a chicken on the first day after they were laid on which she finishes a lesson
  (rare colour "gold" 1 in 10, otherwise white or brown). There are at most 6 chickens, and they wander near the coop.
- The catalog is `window.ISLAND_CATALOG` (world/catalog.js). `max` is the owning limit. `noPlace` items are
  not put on the ground: `rod` enables fishing, `egg` goes into the coop, `land2`, `land3` and `land4` expand the lawn in order for 250, 600 and 1200 carrots.

- On first use, `ECO()` grants and places the starter set from the catalog. An empty indoor array
  means the owner put everything away. The `home` category belongs in the house, and `cozy` is outdoors.
  Rugs and wall hangings have separate footprints. Hangings snap to either wall, clear of the door and window.
- `node world/src/test_home.mjs --house` checks the cottage in Chrome and saves views to `.private/island/`.

## 3. Hooks between app.js and the 3D world
- `window.POCO_APP` (app.js) = `{ get S(), save, show, setAct, toast, home, island(opts), esc, bi, onSave: [] }`.
  `save()` calls every function in `POCO_APP.onSave`.
- `island({ home: true })` opens `api.world = "home"` with the owner's `api.eco`, `api.save()`,
  `api.toast(html)`, `api.shop()` and `api.friends()`. The three learning worlds receive `eco: null`.
  The English side uses `api.lang = "bi"` and the bunny. Geography and Spanish use `"en"` with
  the parrot and Ajo respectively. `api.visit` holds a friend's read-only `{ name, eco, heart }`.
  Ecocat departures call `api.sail(to)` with `home`, `en`, `geo` or `es`.
- The world calls `api.save()` after moving or placing things, writing into `api.eco`.
- Every island has the bottom bar (`islandBar` in islandUI.js): carrots, Shop, Decorate and Pets (on the personal island) or
  "My island" (on a learning island, a quick fade then `api.sail("home")`), Friends and Missions. A friend's island shows
  only the heart. missions.js supplies `api.carrots()`, `api.missions()` (the panel), `api.dot()` (a reward is ready),
  `api.hud(el)` (the quick-checks pill under the title) and `api.note(kind)`: the world reports `place`, `fish` and `use`
  (the companion used something). The bar redraws on the window event `poco:saved`, fired after every `save()`.
  Farm and companion warnings stack above the bar. Each opens the corresponding care page.

## 4. 3D models (world/items.glb, built by world/src/build_items.py)
- One top-level node per placeable item: `item_<id>`. Origin at ground centre, front facing -Y in Blender
  (+Z in three.js). Parts that animate are child nodes named `<id>_anim` (sway, spin, bob, flicker, glow).
  For `swing` the seat is `swing_anim`, and it pivots at its top.
- Wear: `wear_<id>` nodes, modelled to sit on the existing characters at these points:
  - Player (girl): built at origin = feet, head centre at Blender (0, 0, 1.08) with radius about 0.34. Face front is -Y.
    `head` items sit on top of the hair, `face` items in front of the eyes at y = -0.33 and z = 1.03,
    `back` items on the back at y = +0.3 and z = 0.6.
  - Pet (bunny): built unscaled at origin = feet, head centre (0, 0, 0.88), head radii (0.42, 0.37, 0.36),
    eyes at y = -0.335 and z = 0.86, ears at x = ±0.17 and z = 1.14. The world scales the bunny root by 1.3, so attach wear under
    the `pet` node, not the scene.
  - Dress and scarf recolours change a material colour, with no model: the dress material colour is `#ff8fb6`
    and the scarf `#d63a6e`. Match by colour or material name `m#ff8fb6` and `m#d63a6e`.
- `ISLAND=home` exports `characters.glb` with both players and three companion rigs, plus
  `home.glb` and `layout_home.json`. Show `land_1` through the current size and only the outermost
  `shore_N`. Each tier has the walkable polygon and cumulative colliders in three.js coordinates.
  The approach connects the stepping stones to the shared dock. Old islet owners get size 4.
  Older decorations that no longer fit remain in inventory.
- Chickens: `item_chicken` (with `chicken_anim` head bob), plus three colour variants made by the world
  recolouring the body material.
- The pier and the fisher's daily work use POCO_SHOP.fish. Only La Reina uses ISLAND_CATALOG.offshore.
  A working fisher captains the boat. Each departure spends 25 carrots and counts toward the daily limit,
  including trips where the line breaks. Offshore catches never award carrots or trigger mission payouts.
  The trip takes the day/night state at departure from api.timeOfDay(). Swordfish only bite at night.
- Album shows personal records and the heaviest trophy. Releasing a marlin or sailfish earns three stars,
  other releases earn one. Three stars unlock the gold pennant. Keeping a fish adds one to three portions
  to inv.sea_meal. Feed these from Album to the active companion, up to seven days ahead.

- `build_house.py` builds the cutaway room and its matching `layout_house.json`. The personal
  island loads `house.glb` on first entry. The player and companion rigs move between the two scenes.

## 5. Friends (Supabase; accounts already exist in cloud.js, with RLS everywhere)
- `islands(user_id pk, code text unique, name text, eco jsonb, updated timestamptz)`. The owner writes, any
  signed-in user reads. `eco` is a public copy with placed, wear, coop, land and total. The public
  copy stores indoor, wall and floor in `land.house` to fit the existing database constraint.
  Inventory, wallet and diary text stay private.
- `friends(user_id, friend_id, created)`, mutual, made by RPC `add_friend(code)` (security definer). The
  owner reads their own rows.
- `gifts(id, from_id, to_id, kind 'heart'|'item', item text null, note text, created, opened bool)`. Insert only
  as yourself to a friend, read where you are sender or receiver, and update `opened` only as the receiver.
  Item gifts move one item from your inventory to theirs. At most one heart per friend per day.
- cloud.js exposes `POCO_CLOUD.isl = { publish(eco, name), mine(), byCode(code), addFriend(code), friends(), visit(userId), send(toId, kind, item, note), inbox(), open(id) }`.
- friends.js renders the Friends page: your code to share, add a friend by code, the list with Visit,
  send a heart, and gifts waiting. It publishes your island (debounced) through `POCO_APP.onSave`.
- Visits show the friend’s personal island, decorations, wear and chickens. Visitors can walk around,
  leave a heart and sail home. They cannot decorate, shop, fish or write diary entries.

## 6. Friends in real time (realtime.js, world/src/multiplayer.js, setup_realtime.sql)
- realtime.js speaks Supabase Realtime's WebSocket (Phoenix channels, vsn 1.0.0) by hand and exposes
  `window.POCO_RT`. It connects only while signed in and visible, and disconnects when the app is hidden.
- Every account has one PRIVATE channel, `user:<id>`. Only its owner writes to it: presence
  `{ w, o, in, p, pk, wear }` (world, island owner, inside the house, character, companion, worn
  item IDs) and broadcasts `mv` (steps), `emo` (wave, heart, laugh, wow), `say` (a preset phrase index)
  and, on the owner's own island, `decor` (placed, indoor, wall, floor, coop). Only the owner's friends
  read it (setup_realtime.sql). Nothing else is sent: no progress, no carrots, no free text.
- A room is `home|<owner>|0` on a personal island, `home|<owner>|1` in its house, or `en`, `geo`, `es`.
  You see a friend when their presence and their latest step name your room. People who share an
  island owner but are not friends with each other do not see each other.
- multiplayer.js draws friends' characters and companions, interpolates their steps about 220 ms
  behind, fades them in and out, puts name tags and bubbles over them, follows a friend when you tap
  them, and adds the wave-and-chat button and the online chip (on `.isle-tools`, or by the zoom buttons).
- The Friends page lists who is online now and where, with Join (`POCO_APP.sail(to)` or a visit).
- `MP_DEPS=<folder with ws and puppeteer-core> node world/src/test_multiplayer.mjs` runs two friends in
  two browsers against world/src/mock_realtime.mjs.
