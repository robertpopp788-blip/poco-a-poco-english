# The modelling kit

Everything on every island is built from Python, headless Blender, with these files. One look, three palettes.

```bash
bash next/art3d/build.sh kit        # the contact sheet (kit/out/kit_*.glb)
bash next/art3d/build.sh geo        # runs next/art3d/geo/build.py
node next/art3d/kit/shot.mjs out.png "glb=next/models/geo.glb&x=0&z=5&dist=17&pitch=35" 1280x800     # look at it (add &night or &dusk)
```
![Cozy](sheet-cozy.jpg) ![Fiesta](sheet-fiesta.jpg) ![Talavera](sheet-talavera.jpg)

## A build script
```python
import sys; sys.dont_write_bytecode = True
from pathlib import Path; HERE = Path(__file__).resolve().parent; sys.path.insert(0, str(HERE.parent / "kit"))
import scene
from geo import *; from palette import FIESTA as p; from land import Land; from plants import *; from parts import *; from props import *
scene.reset()
land = Land(coast_points, lawn=.8).beach(0, -14, 8, 4).hill(0, 12, 8, 2.4, top=3).path([(0, -12), (0, 4)], 2.4).plaza(0, 0, 5)
s = scene.Scene("geo", land)
s.add("bld_hall", hall(), 0, 14); land.detail(0, 14, 4); s.block(0, 14, 9, 6)      # detail() gives the lawn points for soft contact shade
s.asset("palm", palm(p, 1)); s.put("palm", 6, 3, turn=1.2, scale=1.1); s.wall(6, 3, .35)
for name, g in land.build(p): s.add(name, g)                                       # ground_grass, ground_path, ground_sand
s.add("stones", land.stones(p, 120), z=0)
s.spot("hall", 0, 8.5, look=(0, 14)); s.lamp(2, 6, 2.2, up=True)
s.bake().export(HERE.parent.parent / "models/geo.glb")
```

## Files
| File | What |
|---|---|
| `geo.py` | `Geo`: points, normals, colours, triangles. Shapes: `box slab panel lathe cyl ball ring tube sweep sheet blob leaf text`, outlines: `circle rounded arch flower_outline`, colour: `mix light dark`, methods: `move turn scale at warp grad mottle shade puffy mat` |
| `land.py` | `Land`: coast, beaches, hills, paths, plazas, ponds, level pads. `land.z(x, y)`, `land.points(...)` scatters, `land.stones(...)` |
| `plants.py` | `tree pine cypress palm bush hedge patch flower tulip tuft reeds lily rock agave cactus sprinkle` |
| `parts.py` | `walls round_wall gable roof: gable_roof cone_roof dome vault scales`, openings: `window door awning flowerbox shutters`, `chimney lamp_wall signboard steps ramp` |
| `props.py` | `lamp_post bench table stool parasol fence rail planks dock bridge signpost mailbox notice_board barrel crate planter well bunting cloud` |
| `scene.py` | `Scene`: `add` (one of a kind), `asset` + `put` (copies share one mesh), colliders `wall` `block`, `spot`, `lamp`, `shot`, `bake`, `export` |
| `palette.py` | `COZY`, `FIESTA`, `TALAVERA`: same keys, so every piece works everywhere |

## House rules
- Blender axes while building: x east, **y north, fronts face -y**, z up. In the game that is x, -z, y. Metres. Sea level z = 0.
- Soft edges come from normals, not triangles. `box()` has 44 triangles and looks round. Don't add bevel modifiers.
- Shade is baked into the vertex colours (`s.bake()`), leaning to plum, never to grey or black. Long plain walls need points for it: `cut(g, axis, values)`.
- Paint big soft gradients: `.grad(foot, top)`. Two or three hues per building.
- Material names decide the look in the engine (see `next/src/world/README.md`): `paint`, `leaf`, `glow`, `gloss`, `flat`. Set with `.mat("glow")`.
- Compose first: one tall landmark to the north, low things to the south (the camera looks north from the south), open lawn in the middle.
