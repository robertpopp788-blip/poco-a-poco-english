# Island economy, customization and friends: the shared plan

Poco a Poco is a static vanilla-JS PWA (no build step for the app itself). The English side belongs to a Mexican
Spanish speaker learning English, with a "Cozy" pastel look and an original bunny mascot. English text in the
app is shown with Spanish next to it, like "Shop · Tienda". There are no emojis anywhere in the app UI. The 3D
islands are three.js (world/src/world.js, bundled to world/world3d.js by `bash world/src/build.sh js`), and the
models are built in Blender from code (world/src/build_island.py). The Geography side is someone else's and gets
**none** of this, except that it keeps working exactly as now.

## 1. Carrots (the only currency)
- Carrots are earned **only** by finishing English lessons (vocab, grammar, reading, speaking blocks in
  `finishBlock()` in app.js, and word boards in `wbEnd()`). Never from Geography, the farm, fishing or friends.
- Payout per finished block: `base 8 + round(6 * accuracy)`, where accuracy is `r.correct / r.total`.
  - The first finished "normal" block of each skill today pays double.
  - Extra rounds the same day pay 50%, then 25%, then 0.
  - Word boards pay `10 + round(10 * pct)` only the FIRST time each board is ever finished; replays pay 0.
  - Review rounds (mode "practice": only old material) pay 0. Nothing already completed earns carrots.
  - Daily cap: 150 carrots. Show "+N carrots · +N zanahorias" on the end screen and a running total.
- Nothing is ever lost or taken away. No timers that punish missed days.

## 2. State (`S.eco`, saved with everything else in `S`)
```js
S.eco = {
  carrots: 0, total: 0,                         // wallet, lifetime earned
  day: { date: "YYYY-MM-DD", earned: 0, runs: { vocab: 0, grammar: 0, reading: 0, speaking: 0, boards: 0 } },
  inv: { bench: 2 },                            // owned counts (placed ones included)
  placed: [{ uid: "a1", id: "bench", x: 3.2, z: -1.5, rot: 0 }], // three.js coords on the English island
  wear: { player: { head: null, face: null, back: null, dress: null }, pet: { head: null, face: null, back: null, scarf: null } },
  coop: { eggs: [{ laid: "YYYY-MM-DD", color: "white" }], chickens: [{ color: "brown", born: "YYYY-MM-DD" }] },
  fish: { goby: 3 },                            // caught fish, by species (a collection, no money)
  diary: [{ date: "YYYY-MM-DD", id: "swing", en: "...", es: "..." }], // first time the bunny uses each item
  land: { islet: false },
  code: null                                    // this island's friend code once published
};
```
- Eggs hatch into a chicken on the first day after they were laid on which she finishes a lesson
  (rare colour "gold" 1 in 10, otherwise white or brown). There are at most 6 chickens, and they wander near the coop.
- The catalog is `window.ISLAND_CATALOG` (world/catalog.js). `max` is the owning limit. `noPlace` items are
  not put on the ground: `rod` enables fishing, `egg` goes into the coop, `islet` unlocks land.

## 3. Hooks between app.js and the 3D world
- `window.POCO_APP` (app.js) = `{ get S(), save, show, setAct, toast, home, island(opts), esc, bi, onSave: [] }`.
  `save()` calls every function in `POCO_APP.onSave`.
- `island(opts)` passes to `start(el, api)`. On top of the existing api: `api.eco` (= `S.eco` or a friend's
  copy), `api.save()`, `api.toast(html)`, `api.shop()` (opens the shop page),
  `api.friends()` (opens the friends page), and `api.visit` (null, or `{ name, eco }` for a read-only friend
  visit, together with `api.home()` to sail back home).
- The world calls `api.save()` after moving or placing things, writing into `api.eco`.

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
- `exp_islet` and `exp_bridge` (in island.glb, hidden until `land.islet`) add a small round islet east of the island,
  reached by a bridge. `layout.json` gets `"islet": { "x", "z", "r", "bridge": [[x, z], [x, z]] }`.
- Chickens: `item_chicken` (with `chicken_anim` head bob), plus three colour variants made by the world
  recolouring the body material.
- Fish for the collection: none in 3D, they're just names and pictures in a list page.

## 5. Friends (Supabase; accounts already exist in cloud.js, with RLS everywhere)
- `islands(user_id pk, code text unique, name text, eco jsonb, updated timestamptz)`. The owner writes, any
  signed-in user reads. `eco` is a public copy: placed, wear, coop, land and total, **not** carrots or diary text.
- `friends(user_id, friend_id, created)`, mutual, made by RPC `add_friend(code)` (security definer). The
  owner reads their own rows.
- `gifts(id, from_id, to_id, kind 'heart'|'item', item text null, note text, created, opened bool)`. Insert only
  as yourself to a friend, read where you are sender or receiver, and update `opened` only as the receiver.
  Item gifts move one item from your inventory to theirs. At most one heart per friend per day.
- cloud.js exposes `POCO_CLOUD.isl = { publish(eco, name), mine(), byCode(code), addFriend(code), friends(), visit(userId), send(toId, kind, item, note), inbox(), open(id) }`.
- friends.js renders the Friends page: your code to share, add a friend by code, the list with Visit,
  send a heart, and gifts waiting. It publishes your island (debounced) through `POCO_APP.onSave`.
- Visiting: you sail on the Ecocat to the friend's island, which is the same English island model showing their placed
  items, outfit, chickens and islet. You can walk around and leave a heart, but you can't open buildings or move things.
- SQL goes in `setup_friends.sql`, idempotent, applied by hand in the Supabase SQL editor.
