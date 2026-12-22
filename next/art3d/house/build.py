"""Inside the cottage: one room, open to the south and east like a doll's house. v90 rules it: floor x -5..5, z -4.5..4.5,
the door in the west wall at z = 2.25, the window in the north wall at x = -.85, pictures hang with their middle at 2.55 m."""
import sys
sys.dont_write_bytecode = True
from math import cos, pi, sin, tau
from pathlib import Path
import numpy as np
HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE.parent / "kit")]
import scene
from geo import *
from palette import COZY as p
from parts import *
from plants import *
from props import *

scene.reset(); s = scene.Scene("house"); M = HERE.parent.parent / "models"
H, W, T = 3.7, p["wood"], p["trim"]
R = np.random.default_rng(4)

# the base: a soft slab the room sits on. Not "ground": without any, the engine lets her walk at 0, inside house.js bounds
s.add("plinth", slab(rounded(10.9, 9.9, .5, 6), .5, "#e9cdbb", r=.12), .12, -.12 + 0, z=-.53)
# floor boards, nearly white: the game multiplies them with the floor's colour
g = Geo(); y = -4.5
for r in range(18):
    x = -5.0 - R.uniform(0, 1.6)
    while x < 5:
        L = R.uniform(1.7, 2.6); a, b = max(x, -5), min(x + L, 5)
        if b - a > .05: g += box(b - a - .012, .488, .04, mix("#ffffff", "#d9cfd2", R.random() * .75), .01, floor=True).move((a + b) / 2, y + .25)
        x += L
    y += .5
s.add("dyn_floor", g, 0, 0, z=-.03)

# walls, nearly white too, with a small pattern; the panelling below stays cream
def paper(L, seed):
    q = box(L, .16, H, "#fdf9f7", 0, floor=True).move(0, .08); k = 0
    for j in range(5):
        for i in range(int(L / .72)):
            x = -L / 2 + .42 + i * .72 + (.36 if j % 2 else 0); z = 1.28 + j * .5
            if x > L / 2 - .2: continue
            q += slab(flower_outline(.075, 5, 3), .004, "#ffffff", r=0).turn(x=pi / 2).move(x, -.001, z) + slab(circle(.022, 6), .006, "#efdfe2", r=0).turn(x=pi / 2).move(x, -.001, z)
    return q
WX, WZ = -.85, 2.0                                      # the window's middle
back = paper(10, 1)
s.add("dyn_wall", join(back.copy().move(0, 4.5), paper(9.0, 2).turn(z=pi / 2).move(-5.0, 0)), z=0)
def panel_line(L, gap=None):
    q = Geo(); n = round(L / .6); w = L / n
    for i in range(n):
        x = -L / 2 + w * (i + .5)
        if gap and abs(x - gap[0]) < gap[1]: continue
        q += box(w - .02, .05, .86, "#fff3e4", .015).move(x, -.025, .1) + box(w - .2, .06, .58, "#fffaf2", .02).move(x, -.03, .24)
    for a, b in (((-L / 2, gap[0] - gap[1]), (gap[0] + gap[1], L / 2)) if gap else ((-L / 2, L / 2),)):
        q += box(b - a, .1, .1, T, .03).move((a + b) / 2, -.05, .96) + box(b - a, .1, .13, T, .03).move((a + b) / 2, -.05)
    return q
s.add("panelling", join(panel_line(10).move(0, 4.5), panel_line(9.0, (-2.25, .66)).turn(z=pi / 2).move(-5.0, 0)), z=0)
s.add("rail", join(box(10.3, .26, .14, W, .04).move(-.1, 4.56, H - .02), box(.26, 9.3, .14, W, .04).move(-5.06, -.05, H - .02), box(.24, .24, H + .06, light(W, .1), .05).move(-5.06, 4.56), box(.2, .24, H + .06, light(W, .1), .05).move(5.06, 4.56), box(.24, .2, H + .06, light(W, .1), .05).move(-5.06, -4.56)), z=0)

# the window: sky, a hill, curtains
# behind the glass: sky, hills, a cloud, a moon. Own object, because the game tints it with the hour of the day
view = box(1.9, .03, 1.5, "#ffffff", 0).move(0, .0, -.75).grad("#fdf3dc", "#a9def5", -.6, .7)
view += slab([(-.95, -.75), (.95, -.75), (.95, -.2), (.6, -.12), (.2, -.26), (-.2, -.42), (-.95, -.5)], .004, "#a8d98c", r=0).turn(x=pi / 2).move(0, -.02) + slab([(-.95, -.75), (.7, -.75), (.3, -.6), (-.2, -.34), (-.6, -.28), (-.95, -.36)], .004, "#86c777", r=0).turn(x=pi / 2).move(0, -.03)
view += join(*(slab(circle(r, 12), .004, "#ffffff", r=0).turn(x=pi / 2).move(x, -.02 - i * .002, z) for i, (x, z, r) in enumerate([(-.5, .3, .12), (-.36, .36, .15), (-.2, .3, .11)])))
s.add("dyn_view", view.mat("flat"), WX, 4.46, z=WZ)
s.add("dyn_moon", (slab(circle(.13, 16), .004, "#fff6d6", r=0) + join(*(slab(circle(.018, 6), .004, "#ffffff", r=0).move(x, y) for x, y in [(-.6, .1), (-.3, .5), (.05, .32), (.75, .05), (-.75, .52), (.2, .02)])) + Geo()).turn(x=pi / 2).move(.5, 0, .4).mat("flat"), WX, 4.42, z=WZ)
q = Geo()
for x in (-.95, 0, .95): q += box(.09 if x else .06, .12, 1.58, T, .02).move(x, -.05, -.79)
for z in (-.79, 0, .73): q += box(1.98, .12 if z else .1, .08, T, .02).move(0, -.05, z)
q += box(2.3, .34, .08, T, .03).move(0, -.15, -.86)
rod = tube([(-1.42, -.2, 1.0), (1.42, -.2, 1.0)], .03, W, 7) + ball(.06, p["gold"], 8).move(-1.44, -.2, 1.0) + ball(.06, p["gold"], 8).move(1.44, -.2, 1.0)
def curtain(side):
    rows = []
    for t in np.linspace(0, 1, 7):
        z = .98 - 1.86 * t; pull = .5 * sin(pi * min(1, t * 1.25)) ** 1.5 if t < .8 else .18; w = .62 - .34 * pull * 1.6 + .08 * t
        rows.append([(side * (1.36 - w * u), -.2 - .05 * sin(u * 15) - .02, z) for u in np.linspace(0, 1, 13)])
    c = sheet(rows, p["cloth"], two=True).grad(dark(p["cloth"], .08), light(p["cloth"], .3), -.8, 1)
    return c + tube([(side * 1.38, -.17, .02), (side * 1.06, -.32, -.04)], .035, p["gold"], 6)
q += rod + curtain(-1) + curtain(1) + box(2.7, .06, .22, light(p["cloth"], .45), .03).move(0, -.24, .86)
s.add("window", q, WX, 4.5, z=WZ)
s.add("sill_plant", planter(p, .13, .17, p["roof3"]) + join(*(flower(p["petals"][i], .08, h=.2).turn(x=.3).turn(z=i * 2.4).move(cos(i * 2.4) * .04, sin(i * 2.4) * .04, .15) for i in range(5))), WX + .62, 4.32, z=WZ - .79)

# the door out, a mat, a coat peg
s.add("bld_door", door(p, 1.0, 1.7, p["roof3"], steps=0).turn(z=pi / 2), -5.0, -2.25, z=.0)
s.add("mat", slab(rounded(.8, 1.15, .12, 4), .02, p["gold"], r=.01) + slab(rounded(.62, .97, .1, 4), .026, light(p["gold"], .45), r=.005), -4.42, -2.25, z=.012)
peg = box(.05, .8, .12, W, .02) + join(*(tube([(0, y, .05), (.12, y, .04), (.13, y, .1)], .018, p["gold"], 5) for y in (-.25, 0, .25))) + lathe([(.0, 0), (.27, -.02), (.28, .0), (.13, .03), (.12, .14), (0, .18)], "#ffd99a", 14).turn(y=pi / 2 - .2).move(.09, .25, -.02) + ring(.13, .02, p["cloth"], 12, 5).turn(y=pi / 2 - .2).move(.13, .25, -.02)
s.add("pegs", peg, -4.97, -3.5, z=1.75)

# a beam with a lamp over the middle, small and high
s.lamp(0, 0, 3.1, r=8.5, color="#ffd9a0"); s.lamp(WX, 3.7, 2.0, r=4.5, color="#ffe2b0")
s.spot("door", -4.1, -2.25, look=(-6, -2.25), z=0); s.spot("start", -2.9, -1.7, look=(0, .6), z=0); s.spot("window", WX, 3.5, look=(WX, 5), z=0); s.spot("middle", 0, 0, look=(0, -4), z=0)
s.block(0, 4.66, 10.6, .3); s.block(-5.16, 0, .3, 9.6); s.block(5.16, 0, .3, 9.6); s.block(0, -4.66, 10.6, .3)
s.bake(rays=56, reach=2.4, strength=.8).export(M / "house.glb")
