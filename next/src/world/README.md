# World engine

One canvas, one place at a time. `world/index.js` is a tiny shell with no three.js in it, so any screen may import it.
The engine itself (`world/engine/`) loads the first time a place opens.

Try it: `node next/test/world/serve.mjs` and open `http://127.0.0.1:8123/next/test/world/?place=en&stats` (rebuilds when you save).
`place=` en, geo, es, home, house, sea, test · `time=21:30` · `stats` · `nav` paints where you can't walk red · `goal=cafe` · `side=es`.
Screenshots: `node next/test/world/shot.mjs out.png "place=en&time=12:00" 390x844 "js to run first"` (repeat the four for more), saved in `next/shots/`.
Check your place: `node next/test/world/roam.mjs geo` walks to 60 random points and reports walks that don't arrive, the most draws and triangles, and how close to the edge she gets.
`node next/test/world/load.mjs geo -v` times the island alone on a slow phone with a slow connection, cold and warm. `node next/test/world/start.mjs geo -p` does the same with the whole game, with a list of what took the time.
While a place's GLB doesn't exist, the grey-box island `places/test.js` stands in for it. That file is also the shortest full example.

1 unit = 1 metre. Y is up. **The camera looks north (toward -Z), from the south**, so fronts face **+Z** (Blender: fronts face -Y).
The player is about 1.25 m tall. Doors 1.5 m, houses 3 to 5 m, landmarks up to 9 m. Paths at least 2 m wide.

---

## A place

`next/src/world/places/<name>.js`, one of en, geo, es, home, house, sea (a new one needs a line in `world/index.js`):

```js
export const glb = "models/en.glb";       // a path in next/, or a function: (app) => "models/home-2.glb"
export const later = ["models/en-details.glb"];  // optional (or a function), streamed in after the first picture
export const laterCell = 30;              // optional: how large a piece of the map is one draw there (15 m; larger = fewer draws, for small things)
export const keep = (name, app) => true;  // optional, asked for every top-level node: false = as if it were not in the file
                                          // (ground, col_, spot_, lamp_ too), before the walking map and the merging
export const mood = "cozy";               // cozy (en, home) | fiesta (geo) | talavera (es) | sea | indoor
export const spawn = { at: [0, 8], face: [0, 0] };        // [x, z]; or a spot name: "dock"
export const bounds = [[-20, 10], [0, 14], ...];          // walkable outline, [x, z]. Optional, see "Where you can walk"
export const colliders = [
  [3, -4, 1.1],                                           // round: x, z, radius (tree, well, lamp post)
  { box: [0, -9, 5, 3.4], turn: 0.3 },                    // x, z, width, depth, turn in radians (like rotation.y)
  { line: [[-4, 2], [4, 2]], r: 0.15 },                   // fence, hedge, wall
];
export const spots = {
  cafe: { at: [-6, 2], look: [-8, 1] },                   // where you stand, what you face
};
export const view = { dist: 15.5, pitch: 27, yaw: 0 };    // optional camera defaults (these are what you get without it)
export const shots = [                                    // optional: the camera eases to this framing near here
  { at: [0, -14], r: 6, dist: 21, pitch: 24, yaw: 0, lift: 2 },
];
export function build(ctx) { ... }                        // optional: people, moving parts, things to do. May be async
```

Everything except `build` can also come **from the GLB**, which is easier to keep right. Name your Blender objects:

| Name | Meaning |
|---|---|
| `ground*` | Ground you can stand on: lawns, sand, paths, bridges, steps, docks. The engine reads its height, so hills, terraces and steps just work (up to 45°). It gets shadows and casts none |
| `col_*` | Collider, never drawn. A cube becomes a box with its turn, a cylinder or sphere a circle. Name cylinders `col_cyl_*` |
| `spot_<name>` | Empty: a spot. Its Blender -Y direction is what you face |
| `lamp_*` | Empty: a warm light that comes on at night. Custom prop `r` = reach in metres (5), `color` = "#ffb060" |
| `shot_*` | Empty: a camera shot, custom props `r`, `dist`, `pitch`, `yaw`, `lift` |
| `dyn_*` | Kept as its own object, so code can move or hide it: `ctx.node("dyn_boat")` |
| `ground_dock*`, `*bridge*`, `*pier*`, `*deck*` | Ground that stands over water: walkable like the rest, but the sea draws no beach around it |
| `roof_*` | A roof she can stand under, without its posts: it fades as soon as she is under it, and the camera doesn't climb over it |
| `far*` | Distant scenery (other islands): no shadow, drawn in the haze |
| anything else | Scenery. The engine merges all of it into a few big draws. Keep good names on buildings (`bld_cafe`): tapping works through `ctx.box("bld_cafe")` |

Custom props need "export custom properties" (`export_extras=True`).

### Where you can walk
Walkable = there is `ground*` under you, above the water, not steeper than 45° and inside `bounds` (if given), minus `colliders`
and `col_*`. Leave a 0.35 m margin only where you want one: the engine keeps the player's body out of walls itself.
Give every solid prop a collider. Small flowers and grass need none.
Path finding uses the same map, so if a gap is narrower than 0.75 m nobody walks through it. Check with `?nav` in the test page.

### Materials: the material name decides how it is drawn
The engine replaces every GLB material with its own paint, so Blender only supplies **base colour, vertex colours (COLOR_0,
multiplied with the base colour) and optionally a base colour texture**. Roughness, metal and Blender lights are ignored.

| Material name starts with | Look |
|---|---|
| (anything) | Matte painted surface, soft light |
| `leaf` | Foliage: softer, lit from behind |
| `glow` | Window panes, lamps, lanterns: normal by day, warm light at night. Its colour is the colour it glows |
| `gloss` | Glazed tile, metal, wet wood: a soft highlight |
| `flat` | No light at all: signs with writing, screens |

All untextured materials end up in one draw together, whatever their colours. A textured or see-through material is its
own draw, so share one atlas per place. Vertex colours are the best tool we have: paint gradients (darker at the foot of a
wall, lighter at the tip of a leaf). Smooth shading on round things; the engine keeps your normals.
Colours: use the real sRGB colour you want at midday. The engine adds the light, the coloured shadows and the evening.

### Budgets
A whole place: 120,000 triangles and 600 KB as Draco GLB (the engine and decoder take 260 KB of the 900 KB for a first island). In view the engine aims for 60 draws and 180,000 triangles with shadows.
Merging is automatic, so spend triangles, not objects. Don't model the sea, sky, sun, moon or stars: the engine has them.
Sea level is **y = 0**. Beaches should dip below the water (to about -0.6) so the shore line and foam look right; the lawn
sits at 0.4 to 1.2.

### `ctx`, what `build(ctx)` gets
```js
ctx.root                    // Group for your own objects. Whatever is in here is disposed with the place
ctx.node("dyn_boat")        // a dyn_* object from the GLB;  ctx.box("bld_cafe") -> THREE.Box3 of any named object
ctx.paint(object)           // give a mesh or model the engine's materials (do this for everything you add), returns it
ctx.material({ kind: "matte", color: "#fff", map })       // one paint material, shared when the settings are the same
ctx.load("models/boat.glb")        // Promise<Group>, painted, cached
ctx.instances(object, [{ at: [x, y, z], turn, scale, color }])   // many copies in one draw
ctx.lamp([x, y, z], { r: 5, color: "#ffb060" })           // -> { set(on), remove() }
ctx.cast(id, {...})         // a person or animal, see Actors
ctx.add({...})              // a thing to do, removed when the place closes
ctx.block(id, shapes)       // colliders that change (furniture, a placed table). ctx.block(id, null) removes them
ctx.height(x, z), ctx.free(x, z, r = 0.35)                // ground height; is there room to stand
ctx.spot("cafe")            // { at: [x, z], look }
ctx.shot({ at, r, dist, pitch, yaw, lift })               // a framing near a place that is only known now
ctx.scenery(meshes)         // Promise<{ show(), remove() }>: your meshes melted into the scenery (few draws, shadows, fades out of the way)
ctx.frame((dt, t) => {})    // every drawn frame. Use it only for things that move because something happened. A clock that runs without moving anything calls ctx.world.engine.wake(), or the island goes to rest
ctx.light()                 // { hour, darkness 0..1, warmth 0..1, phase, isNight }
ctx.on(event, fn), ctx.onClose(fn), ctx.app, ctx.place
```

## Things the player can do: one button

```js
const remove = world.add({
  id: "cafe", place: "en",
  at: "cafe",              // a spot name, [x, z], or an actor id
  radius: 2,               // how near counts
  label: "Chat Café",      // the name of the thing (string, t() result, or a function)
  action: "Speak",         // the verb on the button (same)
  icon: "chat",            // optional icon name from ui
  hit: "bld_cafe",         // optional: tapping this object walks here (an actor needs none)
  priority: 0,             // the nearest and the one she faces wins; 0 to 3 only tips the scales (a third of a metre each) or decides at the very same spot. Below 0: when there is nothing else. 9 and up: always
  look: "reina",           // optional: what she turns to there (else the look of the spot). It is also how two things at one spot are told apart
  when: () => true,        // optional: hide it for now
  today: () => true,       // optional: something waits here today. A small flag with a lantern stands beside the door (world/today.js)
  run() { app.go("lesson", ...) },
});
```
Works before the place, or the engine, has loaded. The engine picks the best one near the player, shows **one** marker and **one**
button (Enter, Space or E on a keyboard, whatever was clicked before; the button shows it on a laptop). Tapping the thing only walks there. Nothing opens by itself.

## world
```js
await world.open("en", { at: "dock" })      // spot name, [x, z] or nothing for `spawn`. Resolves when the island is on screen
await world.refresh()        // build the open place again after something was bought: runs glb/keep/build again, she stays where she is
world.close(); world.pause("why"); world.resume("why")      // paused while any reason is left
world.walkTo("cafe" | [x, z], { run })      // -> Promise<true when arrived>
world.guide("cafe" | null, "Chat Café")     // the goal: a quiet trail on the ground, a pin with its name (else the thing's label), an arrow at the edge when off screen
world.teach({ at })                         // a hand shows a tap on the ground (on the trail, if there is a goal) until she walks. Only ever once: -> false if she knows it
world.follow("friend-1" | null)             // the player keeps up with someone until the next tap or key
world.actor("player"); world.say("bun", "Hello!", { ms, help })   // -> hide(). One bubble at a time, never over the player: new words take the place of the old ones,
                                            // { wait: true } lets them finish first, ms: Infinity steps back meanwhile and returns
world.look({ at, dist, pitch, yaw, ms, with, clear } | null) // clear: scenery over their faces goes too. borrow the camera (a talk, a reveal); null gives it back. Whoever stands in front of her or of the people in
                                                             // `with: [ids]`, or between the two of them, fades out until then. with: ["*"] keeps everybody; her: false = not even she
                                                             // may stand before the spot (the jukebox). engine.crowd([x, z], spots, ids): how many would be in the way of a camera there
world.inset({ bottom: 240 })                // pixels covered by your screen: the picture and the button move out from under it
world.cover("talk", { bottom: 300 } | null) // the same for a panel that comes and goes: null gives back what the screen under it wants now
world.cover("moves", { bottom, top, her: true }) // and she is what one looks at: the camera comes close and stands her in the middle of what is left free; button, arrow and hand wait
world.photo()                               // data URL
world.weather()                             // { rain, wet, rainbow } 0..1; with an object it holds that, with null it lets go
world.landing("es")                         // coming by boat: at the dock. Otherwise open() puts her where she stood in that place
world.freeze(true)                          // no walking, no action button (a talk, decorating)
world.state()                               // { place, ready, player: [x, z], moving, action, time, stats, weather, today: [ids] }
world.on("ready" | "close" | "arrive" | "action" | "time" | "tap" | "weather" | "fail", fn) -> off
```
`fail` comes with a reason when 3D can't run: show the 2D backdrop.

## Actors (area 9)
The engine walks people around (path finding, turning, slopes, soft bumping). A **model** only has to look alive:
```js
world.models.define("player", async (opts) => ({
  object,                                   // Object3D, feet at y = 0, facing +Z
  height: 1.25, radius: 0.3,
  update(dt, m) {},                         // m = { speed (m/s), run 0..1, turn (rad/s), talking, t, reduce }
  play(name, opts) {},                      // optional: wave, cheer, sit...
  dispose() {},
}));
const bun = ctx.cast("bun", { model: "bun", at: "cafe", face: [0, 0], name: "Bun", solid: true, ...opts });
bun.walkTo([x, z] | spot, { run }) ; bun.follow("player", { gap: 1.4 }) ; bun.face([x, z] | "player") ; bun.stop()
bun.say("Hi!") ; bun.play("wave") ; bun.set({ hidden }) ; bun.remove()
bun.object, bun.at /* [x, z] */, bun.heading, bun.moving
```
Without a model the engine shows a simple peg figure. The player is the actor `player`, created with `opts.me`.

## How the light works
Every surface, the sea, the sky and the haze read the same few colours from `engine/moods.js`: sky top, horizon, sun, shade, bounce, shallow and
deep water, for noon, golden hour and night. Colour grading happens inside the materials, so there is no post-processing pass.
Shadows are two maps: scenery (only when the light or something in it changes, then a few things in every frame, out of sight, until the new one is whole) and people (small, only when somebody or the view moves).
`stats` counts everything a frame draws, shadows too (`shade`: how much of it they are). `world.engine.most()` gives the most a frame can take where she stands, with every shadow due at once: that is what the tests hold to 60 draws and 180,000 triangles.

**Rest.** Something moves, or a finger, a key or the wheel: every frame. After 2.5 seconds of nothing: 30 a second. After 8 (30 in the rain) the sea and the breathing slow down and stop, and one look a second is left. Covered (`world.pause`): none.
Anything that moves wakes it by itself: people, boats, the camera, `world.*` calls. `engine.wake()` for the rest, `engine.nudge()` for one single look.

**Opening never hangs.** Every file is asked for three times, each time given up after 10 silent seconds; an unpacker that doesn't answer is replaced; the maps are worked out in a worker (`engine/field.js`), or here if it is lost.
When nothing arrives and nothing gets done for 25 seconds, the drawn picture says "The island didn't load" with a button to try again (`world/index.js`, test/stall_test.mjs). The first drawing waits until the graphics card has every program, the shadows' too: before, that froze the page for up to 50 seconds on a busy machine.
Everybody costs their triangles twice (once for the shadow): people of 4,000 triangles or less keep a busy square within budget.
Lamps close together share their light instead of adding up, but a `lamp_*` left at the origin still shines there.
**What stands in front of her** goes away as a whole or not at all (`engine/veil.js`): a house, a tree, a lamp post fades out when it covers enough of her, with
what hangs on it, and comes back behind her. Its shadow stays. A thing is a top-level node of the GLB, so keep a lamp's cap, post and foot in one node.
`object.userData.stays = true` on something of your own keeps it there. While the camera is borrowed (a talk, a ride) it is about what the camera looks at.
The room she and the camera are both in never goes, nor does the thing the button is about (`hit`), also while she is busy with it. `test/seen_test.mjs` looks at the pixels.
**A roof she can stand under** (an arcade, a porch): make it a top-level node called `roof_*`, without the posts. It fades as soon as she is under it, and the
camera doesn't climb to look over it.
**Far away** (17 m) scenery is drawn with fewer triangles, worked out in a worker once the island is up (`engine/coarse.js`): an eighth less in the widest view.
**Weather** (`engine/weather.js`): v90's rule, from the clock alone, so it is the same for everybody. A shower of 4 minutes every other hour or so, wet paths and
puddles for 9, a rainbow by day as it clears. Not in the house, not at sea, not with `S.settings.weather === false`; no falling drops with reduced motion.
Puddles only stand on level ground that isn't green and isn't a `ground_dock*`, `*bridge*` or `*deck*`. To look at it: `app.world.weather({ rain: 1, wet: 1 })`, `({ wet: 1, rainbow: 1 })`, `(null)`.
Moods can be tuned per place with `export const mood = { base: "cozy", noon: { horizon: "#ffe" } }`.
