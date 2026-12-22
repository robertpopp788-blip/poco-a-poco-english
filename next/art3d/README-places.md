# English island, home island, cottage
Build: `bash next/art3d/build.sh en home house things` (`ONLY="3 4"` before it passes words on, e.g. only home sizes 3 and 4; `ONLY=crops ... things`).
| Folder | Makes | What |
|---|---|---|
| `kit/` | the shared kit, its README explains it | land, plants, houses, export |
| `en/` | `en.glb`, `en-more.glb` (streams in later) | the English island |
| `home/` | `home-1..4.glb` | one per land size. `v90.json` = where v90's lawn, trees and colliders were; the build prints how far the old lawn lies inside the new shore |
| `house/` | `house.glb` | the room. `dyn_wall` and `dyn_floor` are white: the game tints them |
| `things/` | `things.glb` `room.glb` `crops.glb` | everything that can be placed (`item_<catalog id>`), animals, furniture, farms and plants. `fields.py`: a farm is `farm_<key>` (flat, plants grow on it) and `mark_<key>` (its landmark) |
| `things/pictures.mjs` | `next/art/items/*.webp`, `src/life/pictures.js` | the shop pictures, drawn from these models in the game's own light. Run it after changing a model |
| `inn/` | `tavern.glb` `bunks.glb` | the two crew houses from the inside |
| `shops/` | `next/art/shops/<id>.webp` | the ten village shops from the inside, one picture each: `bash next/art3d/build.sh shops`, then `node next/art3d/shops/shoot.mjs` |
| `party/` | `party.glb` | what stands around on event days |
| `kit/slim.py` | all `.glb` | runs after every build: packs the model, a third smaller even where the server doesn't zip |

The code that uses them: `next/src/world/places/{en,home,house}.js`, pure rules in `plan.js`. A new shop item needs an `item_<id>` here: `places_test.mjs` says which are missing.
Look at a made-up save: `node next/test/places/shot.mjs out.png "place=home&size=4&farms=10&things=all&crew=1&stage=ready&time=12:00" 1280x800 ""` (also `place=house&wall=wall_mint&floor=floor_walnut`).
Names on buildings: `kit/letters.py`; look at them from the game's camera, a phone too. `ball()` sits on its bottom, `ring()` is centred, `orb()` in fields.py is a centred ball.
Tests: `places_test.mjs` (every item has a model and a picture, sizes, spots that can be reached), `rooms_test.mjs` (tavern, bunkhouse, shop pictures), `nav_test.mjs`. Sizes: `node next/test/places/size.mjs`.
