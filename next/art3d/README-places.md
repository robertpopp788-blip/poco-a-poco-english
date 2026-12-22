# English island, home island, cottage
Build: `bash next/art3d/build.sh en home house things` (`ONLY="3 4"` before it passes words on, e.g. only home sizes 3 and 4; `ONLY=crops ... things`).
| Folder | Makes | What |
|---|---|---|
| `kit/` | the shared kit, its README explains it | land, plants, houses, export |
| `en/` | `en.glb`, `en-more.glb` (streams in later) | the English island |
| `home/` | `home-1..4.glb` | one per land size. `v90.json` = where v90's lawn, trees and colliders were; the build prints how far the old lawn lies inside the new shore |
| `house/` | `house.glb` | the room. `dyn_wall` and `dyn_floor` are white: the game tints them |
| `things/` | `things.glb` `room.glb` `crops.glb` | everything that can be placed (`item_<catalog id>`), animals, furniture, farms and plants |

The code that uses them: `next/src/world/places/{en,home,house}.js`, pure rules in `plan.js`. A new shop item needs an `item_<id>` here: `places_test.mjs` says which are missing.
Look at a made-up save: `node next/test/places/shot.mjs out.png "place=home&size=4&farms=10&things=all&crew=1&stage=ready&time=12:00" 1280x800 ""` (also `place=house&wall=wall_mint&floor=floor_walnut`).
