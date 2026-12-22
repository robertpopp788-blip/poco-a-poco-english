"""Libraries: single models, side by side in one file, each a node with its id. The game places copies.
things.glb   what stands outside: item_<id>, animal_<kind>
room.glb     furniture: item_<id>
crops.glb    the fields: farm_<key> (what lies on a raft), mark_<key> (its landmark at the back), crop_<id>_growing | _ready, crop_seed, crop_sprout, crop_wilted, crop_soil, crop_wet ..."""
import sys
sys.dont_write_bytecode = True
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE.parent / "kit"), str(HERE)]
import scene

M = HERE.parent.parent / "models"
which = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []; which = which or ["things", "room", "crops"]


def library(name, sets, ao=1.0):
    scene.reset(); s = scene.Scene(name)
    for prefix, models in sets:
        for k, f in models.items():
            s.asset(f"{prefix}_{k}", f(), ao=ao); s.put(f"{prefix}_{k}", 0, 0, z=0, label=f"{prefix}_{k}")
    keep, s.copies = s.copies, []            # the shade of each on its own, not of a heap
    s.bake(); s.copies = keep; s.export(M / f"{name}.glb")


if "things" in which:
    from outdoor import ANIMALS, THINGS
    library("things", [("item", THINGS), ("animal", ANIMALS)])
if "room" in which:
    from indoor import FURNITURE
    library("room", [("item", FURNITURE)])
if "crops" in which:
    from fields import CROPS, FARMS, MARKS
    library("crops", [("farm", FARMS), ("mark", MARKS), ("crop", CROPS)])
