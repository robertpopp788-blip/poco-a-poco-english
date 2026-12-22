"""The contact sheet: every kit piece on one lawn, in three palettes. Run: bash next/art3d/build.sh kit"""
import sys
from pathlib import Path
sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from math import pi
import scene, geo
from palette import COZY, FIESTA, TALAVERA
from land import Land
from plants import *
from parts import *
from props import *

for name, p in (("cozy", COZY), ("fiesta", FIESTA), ("talavera", TALAVERA)):
    scene.reset(); scene._M.clear()
    land = Land([(-15, -8), (0, -9.5), (15, -8), (17, 0), (15, 9), (0, 11), (-15, 9), (-17, 0)], lawn=.8).beach(0, -9, 7, 2.6).hill(-9.5, 6, 4.5, 1.3, 1.5)
    land.path([(0, -8.5), (.5, -4), (0, 0)], 2.4).path([(-12, -1), (-5, -.6), (0, 0), (6, .4), (13, -.5)], 2).plaza(0, 0, 2.4).water(10, -4.2, 1.9, 1.4)
    s = scene.Scene(name, land)
    items = [(tree(p, 1), -13, 3), (tree(p, 2, kind="bloom"), -9.5, 6), (tree(p, 3, kind="gold"), -6, 5), (pine(p, 1), -3, 7), (cypress(p, 1), -1, 6.6), (palm(p, 1), 12.5, 5.5),
             (bush(p, 1), -13, -3), (bush(p, 2, flowers=7), -11.6, -3), (bush(p, 3, kind="bloom"), -10.2, -3), (hedge(p, 2), -8, -3), (patch(p, 1), -6.3, -3), (patch(p, 2, kind="tulip"), -5, -3.2),
             (rock(p, 1), -3.8, -3), (agave(p, 1), -13, -5), (cactus(p, 1), -11.6, -5), (reeds(p, 1), 11.6, -3.6), (lamp_post(p), 2.9, -2.8), (bench(p), 5, -2.6), (table(p, cloth=p["cloth"]), 7, 2.2), (stool(p), 7.8, 2), (parasol(p), 9.6, 2.4),
             (fence(p), -9.6, -5), (signpost(p), 3, 2.4), (mailbox(p), 4.6, -4.6), (notice_board(p), -3, 2.6), (barrel(p), 6.1, -4.6), (crate(p, fill=p["accent"]), 7.2, -4.6), (well(p), -5.6, 2), (planter(p, plant=bush(p, 4, .3)), 5.4, 2.4)]
    for i, (g, x, y) in enumerate(items):
        s.add(f"k{i}", g, x, y); land.detail(x, y, .4)
    # a sample house
    h = walls(3.4, 2.6, 2.1, p["wall"], p["foot"]) + gable(3.4, 2.6, 2.1, 1.5, p["wall"]) + gable_roof(3.4, 2.6, 1.5, [p["roof"], light(p["roof"], .15)], z=2.1)
    h += door(p).move(-.5, -1.3) + window(p, box_=True).move(.8, -1.3, .75) + awning(1.6, colors=(p["cloth"], p["cloth2"])).move(-.5, -1.3, 2.05) + chimney(p).move(.9, .6, 2.7)
    s.add("house", h, 5.6, 6); land.detail(5.6, 6, 2)
    t = round_wall(1.1, 3, p["wall3"], p["foot"]) + cone_roof(1.1, 1.8, [p["roof2"], light(p["roof2"], .15)], z=3) + window(p, .55, .8).move(0, -1.08, 1.5)
    s.add("tower", t, 9.4, 6.4); land.detail(9.4, 6.4, 1.2)
    s.add("lily", lily(p), 9.6, -4.2, z=.62)
    s.add("pond", slab(circle(1.95, 24, ry=1.45), .02, p["water"], r=0).mat("gloss"), 10, -4.2, z=.6, ao=.5)
    for n, g in land.build(p): s.add(n, g)
    s.add("stones", land.stones(p, 60), z=0)
    s.add("ground_dock", dock(p, 2.2, 5), 0, -9.2, z=.75)
    s.bake().export(HERE / f"out/kit_{name}.glb")
