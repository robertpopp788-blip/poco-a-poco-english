"""The crew's two rooms, seen from the inside: tavern.glb (Moonrise Tavern: bar, jukebox, darts, pool) and bunks.glb (the bunkhouse).
Both are doll's houses like the cottage: a wall to the north and one to the west, floor at 0, the door in the west wall.
  bash next/art3d/build.sh inn        ONLY="tavern" builds one
Numbers the games use are in world/places/tavern.js: BOARD and TABLE there are DART and POOL here."""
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

M = HERE.parent.parent / "models"; WANT = [a for a in sys.argv[sys.argv.index("--") + 1:]] if "--" in sys.argv else []
W, W2, T, GOLD, STRAW = p["wood"], p["wood2"], p["trim"], p["gold"], "#f2cf83"
MOON = "#fff3cf"


def star(r, n=5): return [((r if i % 2 == 0 else r * .45) * sin(tau * i / (2 * n)), (r if i % 2 == 0 else r * .45) * cos(tau * i / (2 * n))) for i in range(2 * n)][::-1]
def crescent(r):
    a = [(r * cos(t), r * sin(t)) for t in np.linspace(.62, tau - .62, 22)]
    b = [(r * .42 + r * .78 * cos(t), r * .78 * sin(t)) for t in np.linspace(tau - .92, .92, 16)]
    return a + b
def plaque(o, d, c, r=.01): return panel(o, d, c, r=r)


def room(s, w, d, h, wall, wall2, wood, floor, door_y, door_c):
    """Floor boards, two walls with panelling below, posts, the door. Middle of the floor at 0, 0."""
    R = np.random.default_rng(6); X, Y = w / 2, d / 2
    s.add("plinth", slab(rounded(w + .9, d + .9, .5, 6), .5, light(wood, .45), r=.12), .1, -.1, z=-.53)
    g = Geo(); n = round(d / .5); bw = d / n
    for r in range(n):
        x = -X - R.uniform(0, 1.6); y = -Y + bw * (r + .5)
        while x < X:
            L = R.uniform(1.8, 2.8); a, b = max(x, -X), min(x + L, X)
            if b - a > .05: g += box(b - a - .014, bw - .014, .04, mix(floor, dark(floor, .25), R.random() * .55), .01, floor=True).move((a + b) / 2, y)
            x += L
    s.add("dyn_boards", g, 0, 0, z=-.03)
    def side(L, gap=None):
        q = box(L, .16, h, wall, 0, floor=True).move(0, .08).grad(dark(wall2, .06), wall, 0, h * .8); k = round(L / .5); u = L / k
        for i in range(k):
            x = -L / 2 + u * (i + .5)
            if gap and abs(x - gap[0]) < gap[1]: continue
            q += box(u - .012, .07, .96, mix(wood, light(wood, .1), i % 2), .02).move(x, -.035, .08)
        for a, b in (((-L / 2, gap[0] - gap[1]), (gap[0] + gap[1], L / 2)) if gap else ((-L / 2, L / 2),)):
            q += box(b - a, .15, .09, light(wood, .22), .03).move((a + b) / 2, -.06, 1.04) + box(b - a, .11, .12, dark(wood, .2), .03).move((a + b) / 2, -.055)
        return q
    s.add("walls", join(side(w).move(0, Y), side(d, (door_y, .66)).turn(z=pi / 2).move(-X, 0)), z=0)
    beam = dark(wood, .12)
    s.add("beams", join(box(w + .4, .3, .2, beam, .05).move(-.08, Y + .07, h - .04), box(.3, d + .3, .2, beam, .05).move(-X - .07, -.05, h - .04), *(box(.26, .26, h + .06, beam, .05).move(x, y) for x, y in ((-X - .06, Y + .06), (X + .06, Y + .06), (-X - .06, -Y - .06)))), z=0)
    s.add("bld_door", door(p, 1.0, 1.7, door_c, steps=0).turn(z=pi / 2), -X, door_y, z=0)
    s.add("mat", slab(rounded(.8, 1.15, .12, 4), .02, door_c, r=.01) + slab(rounded(.62, .97, .1, 4), .026, light(door_c, .45), r=.005), -X + .62, door_y, z=.012)
    s.spot("door", -X + .95, door_y, look=(-X - 1, door_y), z=0); s.spot("start", .5, -.5, look=(.5, 3), z=0)  # in the middle: a phone then shows all there is to do
    for x, y, a, b in ((0, Y + .16, w + .6, .3), (-X - .16, 0, .3, d + .6), (X + .16, 0, .3, d + .6), (0, -Y - .16, w + .6, .3)): s.block(x, y, a, b)


def night_window(s, x, y, z, turn, r=.62, frame=W):
    """A round window. Its picture is an object of its own: the game tints it with the hour, and hangs the moon."""
    v = plaque(circle(r, 28), .03, "#ffffff", r=0).grad("#fdf3dc", "#a9def5", -r, r)
    v += slab([(r * 1.0 * cos(t), r * 1.0 * sin(t)) for t in np.linspace(pi * 1.12, pi * 1.88, 14)] + [(r * .5, -r * .26), (0, -r * .36), (-r * .5, -r * .22)], .004, "#8fd0d8", r=0).turn(x=pi / 2).move(0, -.035)
    s.add("dyn_view", v.turn(z=turn).mat("flat"), x, y, z=z)
    m = slab(circle(.12, 16), .004, "#fff6d6", r=0) + join(*(slab(circle(.017, 6), .004, "#ffffff", r=0).move(a, b) for a, b in ((-.44, .02), (-.3, .3), (-.02, .4), (-.16, .1))))
    k = Geo(); k += m.turn(x=pi / 2).move(.2, -.05, .18)
    s.add("dyn_moon", k.turn(z=turn).mat("flat"), x, y, z=z)
    f = ring(r + .03, .075, frame, 30, 8).turn(x=pi / 2) + box(.06, .07, 2 * r, frame, .015).move(0, -.03, -r) + box(2 * r, .07, .06, frame, .015).move(0, -.03, -.03)
    f += box(1.0, .22, .07, frame, .03).move(0, -.13, -r - .14)
    s.add("window", f.turn(z=turn), x, y, z=z)


# ------------------------------------------------------------------ Moonrise Tavern
DART = (3.35, 1.72, .5)          # x and height of the board's middle, its radius; it hangs on the north wall
POOL = (2.35, -1.35, 2.5, 1.25, .8)  # the table's middle, the cloth's length and width, its height
TEAL, WOOD = "#4f9c95", "#b97a52"


def bottle(c, h=.34, r=.062): return lathe([(r * .9, 0), (r, .02), (r, h * .56), (r * .36, h * .74), (r * .36, h * .94)], c, 9, soft=50).mat("gloss") + cyl(r * .42, .04, GOLD, 7, bevel=0).move(0, 0, h * .92)
def mug(c=T): return lathe([(.07, 0), (.08, .02), (.075, .15), (.06, .15), (.055, .04)], c, 10, soft=40) + ring(.045, .014, c, 8, 4).turn(x=pi / 2).move(.1, 0, .08)


def bar():
    L = 4.0; g = box(L, .62, .94, WOOD, .05).grad(dark(WOOD, .2), WOOD, 0, .9)
    for i in range(7): x = -L / 2 + L / 7 * (i + .5); g += box(L / 7 - .08, .04, .62, light(WOOD, .2), .03).move(x, -.32, .16) + plaque(circle(.1, 14, 0, .47), .02, light(WOOD, .42)).move(x, -.335)
    top = [(x, y) for x, y in rounded(L + .3, .86, .16, 4)]
    g += slab(top, .1, dark(WOOD, .16), r=.03).move(0, -.04, .94).mat("gloss") + tube([(-L / 2 + .1, -.5, .22), (L / 2 - .1, -.5, .22)], .032, GOLD, 7)
    for x in (-L / 2 + .3, 0, L / 2 - .3): g += tube([(x, -.32, .22), (x, -.5, .22)], .022, GOLD, 5)
    # a tap with three handles, mugs, a bowl of oranges
    t = lathe([(.1, 0), (.08, .04), (.06, .1), (.06, .34)], GOLD, 10) + box(.56, .12, .12, GOLD, .05).move(0, 0, .32)
    for i, c in enumerate((p["roof"], p["roof3"], p["roof2"])): t += tube([((i - 1) * .18, -.05, .34), ((i - 1) * .18, -.13, .33), ((i - 1) * .18, -.14, .26)], .016, GOLD, 5) + cyl(.028, .17, c, 7).move((i - 1) * .18, 0, .42)
    g += t.mat("gloss").move(1.0, .02, 1.04)
    g += mug(p["roof3"]).move(-.35, -.08, 1.04) + mug(p["roof3"]).turn(z=2.4).move(-.62, .06, 1.04) + mug(T).turn(z=.8).move(1.55, -.1, 1.04)
    b = lathe([(.09, 0), (.2, .1), (.23, .16), (.2, .15), (.08, .04)], p["roof2"], 14, soft=50)
    for i in range(5): b += ball(.075, "#ffab4a", 8, 6).move(cos(i * 1.6) * .09 * (i > 0), sin(i * 1.6) * .09 * (i > 0), .15 + .06 * (i == 0))
    return g + b.move(-1.4, .0, 1.04)


def shelves():
    L = 3.6; g = box(L + .2, .06, 1.62, dark(WOOD, .22), .03).move(0, -.03, 1.12); R = np.random.default_rng(3)
    cs = ["#6fc1ae", "#f08aa0", "#f5b455", "#8e9be6", "#a6d27a", "#e58a5c", "#c79be0"]
    for k, z in enumerate((1.18, 1.72, 2.24)):
        g += box(L + .2, .3, .06, light(WOOD, .12), .02).move(0, -.17, z)
        x = -L / 2 + .12; i = k * 3
        while x < L / 2 - .06:
            if k == 1 and abs(x) < .5: x = .52; continue
            if k < 2 or i % 3: g += bottle(cs[i % 7], R.uniform(.27, .37), R.uniform(.05, .068)).move(x, -.18, z + .06)
            else: g += mug(T).turn(z=pi / 2 * 0).move(x, -.18, z + .06)
            x += .2 + R.uniform(0, .06); i += 1
    for x in (-L / 2 - .1, L / 2 + .1): g += box(.1, .32, 1.72, light(WOOD, .12), .03).move(x, -.17, 1.08)
    # the moon the place is called after
    g += plaque(circle(.3, 26, 0, 1.98), .16, dark(p["roof2"], .35), r=.02) + ring(.31, .03, GOLD, 26, 6).turn(x=pi / 2).move(0, -.15, 1.98)
    return g + slab(crescent(.19), .03, MOON, r=.008).turn(x=pi / 2).turn(y=-.5).move(0, -.16, 1.98).mat("glow") + slab(star(.05), .02, MOON, r=0).turn(x=pi / 2).move(.13, -.17, 2.05).mat("glow")


def thatch(L):
    """A straw edge over the bar, as on the roof outside."""
    g = Geo(); R = np.random.default_rng(8); n = int(L / .16)
    for r in range(3):
        for i in range(n + 1):
            x = -L / 2 + i * L / n + (.08 if r % 2 else 0); h = .34 + R.uniform(-.04, .05)
            g += slab([(-.095, 0), (.095, 0), (.07, -h * .8), (0, -h), (-.07, -h * .8)][::-1], .03, mix(STRAW, W, .1 + .1 * r + R.random() * .22), r=0).turn(x=pi / 2 - .75).move(x, -.62 + r * .2, .12 + r * .17)
    return g + box(L + .1, .1, .1, W2, .03).move(0, -.5, .02) + box(L + .1, .1, .1, W2, .03).move(0, 0, .42)


def bar_stool(c):
    g = cyl(.21, .1, c, 14, bevel=.04).move(0, 0, .64) + ring(.17, .018, GOLD, 14, 5).move(0, 0, .26)
    for i in range(4): a = tau * i / 4 + pi / 4; g += tube([(cos(a) * .22, sin(a) * .22, 0), (cos(a) * .13, sin(a) * .13, .66)], .026, W2, 6)
    return g


def jukebox():
    c, c2 = "#e5647f", "#ffd98a"; g = panel(arch(1.12, 1.78, 18), .56, dark(p["roof2"], .3), r=.06)
    g += panel(arch(1.0, 1.68, 18), .6, c, r=.05)
    # bows of light round the front
    for k, (r, col) in enumerate(((.435, c2), (.36, "#8fe3d3"))):
        q = [(-r, -.6, .72 - .0)] + [(-r * cos(pi * t), -.62, 1.17 + r * sin(pi * t)) for t in np.linspace(0, 1, 13)] + [(r, -.6, .72)]
        g += tube(q, .036, col, 7).mat("glow")
    g += panel(arch(.56, .72, 14), .02, "#3b2a5c", r=0).move(0, -.6, .74)
    # the record behind the glass, the arm, the keys, a grille with a star
    g += slab(circle(.2, 22), .02, "#2b2350", r=.004).turn(x=pi / 2 - .32).move(0, -.63, 1.08).mat("gloss") + slab(circle(.075, 14), .026, GOLD, r=0).turn(x=pi / 2 - .32).move(0, -.632, 1.08)
    g += box(.8, .2, .09, GOLD, .03).move(0, -.62, .6)
    for i in range(8): g += box(.066, .1, .05, (T, p["roof3"])[i % 2], .012).move(-.3 + i * .086, -.66, .67)
    g += plaque(rounded(.74, .42, .1, 5, 0, .33), .03, dark(c, .35), r=.01).move(0, -.6)
    for i in range(7): g += box(.03, .03, .36, GOLD, .008).move(-.27 + i * .09, -.63, .15)
    g += plaque([(x, z + .33) for x, z in star(.15)], .05, c2, r=.01).move(0, -.62)
    for s in (-1, 1): g += box(.12, .5, .12, W2, .03).move(s * .42, -.28, -.02)
    return g


def dartboard():
    R = DART[2]; g = plaque(rounded(1.5, 1.5, .12, 4), .07, dark(WOOD, .25), r=.02) + plaque(rounded(1.34, 1.34, .1, 4), .085, "#e9c79b", r=.01)
    for k, (r, c) in enumerate(((R, "#d8506b"), (R * 54 / 69, "#fff2dc"), (R * 40 / 69, "#d8506b"), (R * 27 / 69, "#fff2dc"), (R * 14 / 69, GOLD))): g += plaque(circle(r, 34), .1 + k * .012, c, r=.004)
    g += ring(R + .02, .028, W2, 34, 6).turn(x=pi / 2).move(0, -.11)
    for i in range(12): a = tau * (i + .5) / 12; g += tube([(cos(a) * R * .25, -.15, sin(a) * R * .25), (cos(a) * R, -.15, sin(a) * R)], .004, "#7d5562", 3, caps=False)
    for sx in (-1, 1): # two little doors, open
        g += panel(rounded(.74, 1.5, .1, 4), .05, WOOD, r=.02).turn(z=sx * -.42).move(sx * 1.1, -.17) + slab(star(.15), .02, GOLD, r=0).turn(x=pi / 2).turn(z=sx * -.42).move(sx * 1.1, -.235)
    return g


def dart(c):
    g = tube([(0, 0, 0), (0, -.07, 0)], .006, "#cfd3e2", 5) + tube([(0, -.06, 0), (0, -.19, 0)], .016, GOLD, 6) + tube([(0, -.19, 0), (0, -.31, 0)], .008, W2, 5)
    for a in (0, pi / 2): g += box(.11, .1, .008, c, .003).move(0, -.3, -.004).turn(y=a)
    return g


def pool():
    _, _, L, D, h = POOL; g = Geo(); wood = "#a9623f"; r = .2
    for x in (-1, 1):
        for y in (-1, 1): g += lathe([(.1, 0), (.12, .04), (.075, .12), (.1, .5), (.13, h - .2)], wood, 10, soft=50).move(x * (L / 2 - .05), y * (D / 2 - .02))
    g += box(L + .3, D + .3, .24, wood, .06).move(0, 0, h - .3).grad(dark(wood, .2), wood, h - .3, h - .05)
    g += slab(rounded(L + .02, D + .02, .02, 2), .04, "#46a08c", r=0).move(0, 0, h - .04)
    o = .17
    for s in (-1, 1): # rails and the cushions under them
        g += box(L + 2 * o, o, .1, wood, .035).move(0, s * (D / 2 + o / 2), h - .03).mat("gloss") + box(o, D, .1, wood, .035).move(s * (L / 2 + o / 2), 0, h - .03).mat("gloss")
        g += box(L - .3, .05, .05, "#2f8070", .015).move(0, s * (D / 2 - .012), h) + box(.05, D - .3, .05, "#2f8070", .015).move(s * (L / 2 - .012), 0, h)
        for i in (0, 1, 2, 4, 5, 6): g += ball(.013, MOON, 5, 3).move((i - 3) * L / 8, s * (D / 2 + o / 2), h + .07)
    for x in (-1, 0, 1):
        for y in (-1, 1): g += slab(circle(.092, 18), .012, "#2b2136", r=0).move(x * (L / 2 - .0), y * (D / 2 + (.03 if x == 0 else 0)), h + .0605) + ring(.092, .016, GOLD, 18, 5).move(x * (L / 2), y * (D / 2 + (.03 if x == 0 else 0)), h + .068)
    return g


if not WANT or "tavern" in WANT:
    scene.reset(); s = scene.Scene("tavern"); X, Y = 5.0, 3.8
    room(s, 10, 7.6, 3.4, "#79b8ae", TEAL, WOOD, "#d9a679", -2.3, p["accent"])
    BX = -2.45
    s.add("bar", bar(), BX, 2.05); s.block(BX, 2.05, 4.35, .86); s.block(BX, 3.62, 4.2, .4)
    s.add("shelves", shelves(), BX, Y); s.add("thatch", thatch(4.2), BX, Y - .02, z=2.86)
    for i, (dx, c) in enumerate(((-1.55, p["roof"]), (1.55, p["roof2"]), (.78, GOLD))): s.add(f"stool{i}", bar_stool(c), BX + dx, 1.12); s.wall(BX + dx, 1.12, .2)
    s.add("jukebox", jukebox(), 1.05, Y - .03); s.block(1.05, 3.45, 1.15, .75); s.lamp(1.05, 2.5, 1.5, r=3.6, color="#ff9fb4")
    s.add("dartboard", dartboard(), DART[0], Y, z=DART[1]); s.add("dyn_dart", dart(p["roof3"]), DART[0], 3.0, z=-2, ao=0)
    s.add("oche", box(1.3, .07, .012, MOON, .003), DART[0], 1.35, z=.008, ao=0)
    s.add("dyn_pool", pool(), POOL[0], POOL[1]); s.block(POOL[0], POOL[1], POOL[2] + .3, POOL[3] + .3)
    q = Geo() # cues in a rack by the east end of the wall
    q += box(.5, .06, .1, W2, .02).move(0, -.03, .55) + box(.5, .06, .1, W2, .02).move(0, -.03, 1.35)
    for i in range(3): q += tube([(-.15 + i * .15, -.09, .1), (-.15 + i * .15, -.09, 1.5)], [.018, .009], light(W, .3), 6) + tube([(-.15 + i * .15, -.09, .1), (-.15 + i * .15, -.09, .55)], .02, (p["roof"], p["roof3"], p["ink"])[i], 6)
    # the round table in the corner, stools, a plant, the window
    TX, TY = -2.6, -1.35
    s.add("dyn_rug", slab(circle(1.75, 40), .018, "#c85f77", r=.008) + slab(circle(1.55, 40), .022, "#f7dcc0", r=.004) + slab(circle(1.42, 40), .026, "#c85f77", r=.004), TX, TY, z=.012)
    s.add("dyn_table", table(p, .62, .7, W) + mug(p["roof3"]).move(-.2, .1, .7) + mug(T).turn(z=2).move(.24, -.12, .7) + mug(p["roof"]).turn(z=4).move(.05, .3, .7), TX, TY); s.wall(TX, TY, .62)
    SEATS = [(TX - 1.02, TY + .3), (TX + .2, TY + 1.05), (TX + 1.05, TY - .1), (TX - .45, TY - 1.0)]
    for i, (x, y) in enumerate(SEATS): s.add(f"seat{i}", stool(p, (p["roof"], GOLD, p["roof3"], p["roof2"])[i]), x, y); s.wall(x, y, .2); s.spot(f"seat_{i}", x, y, look=(TX, TY), z=0)
    s.add("palm", planter(p, .3, .42, p["roof2"]) + join(*(leaf(.75 + .1 * (i % 2), .3, (p["leaf"], p["leaf2"], p["leaf_dark"])[i % 3], droop=.5).turn(x=.75 + .15 * (i % 3)).turn(z=i * tau / 9).move(0, 0, .4) for i in range(9))), -4.45, .95); s.wall(-4.45, .95, .32)
    s.add("barrels", barrel(p, WOOD) + barrel(p, light(WOOD, .1)).move(.02, -.68) , 4.55, 3.05); s.block(4.55, 2.7, .7, 1.3)
    night_window(s, -X, -.45 + .9, 1.95, pi / 2, .6)
    for x in (.2, 2.05): s.add(f"sconce{x}", lamp_wall(p, GOLD), x, Y, z=2.6)
    s.add("sconce_w", lamp_wall(p, GOLD).turn(z=pi / 2), -X, -1.35, z=2.5)
    s.lamp(DART[0] - .6, 2.4, 2.6, r=4.6, color="#ffd9a0"); s.lamp(BX, 2.6, 2.4, r=5, color="#ffcf94"); s.lamp(TX, TY, 2.6, r=4.5, color="#ffc987"); s.lamp(POOL[0], POOL[1], 2.7, r=4.8, color="#ffe0ae")
    s.spot("bar", BX - .35, 1.12, look=(BX - .35, 3), z=0); s.spot("keeper", BX - .35, 2.92, look=(BX - .35, 0), z=0); s.spot("jukebox", 1.05, 2.45, look=(1.05, 4), z=0)
    s.spot("darts", DART[0], 1.12, look=(DART[0], 4), z=0); s.spot("pool", POOL[0] - .6, POOL[1] - 1.2, look=(POOL[0] - .6, POOL[1]), z=0); s.spot("middle", .1, .2, look=(.1, 3), z=0)
    s.bake(rays=56, reach=2.4, strength=.8).export(M / "tavern.glb")


# ------------------------------------------------------------------ the bunkhouse
QUILTS = ["#ef8799", "#83aee2", "#f7b45f", "#9a8fe0", "#69bfae", "#f59ac0"]
LOW, HIGH, BED = .46, 1.62, (2.2, 1.06)   # the two mattress heights, a bed's length and depth; bunks.js knows them


def bunk(k):
    L, D = BED; c = light(W, .12); g = Geo()
    for x in (-1, 1):
        for y in (-1, 1): g += box(.13, .13, HIGH + .62, c, .03).move(x * (L / 2), y * (D / 2)) + ball(.09, QUILTS[2 * k], 9).move(x * L / 2, y * D / 2, HIGH + .66)
    for j, z in enumerate((LOW, HIGH)):
        q = QUILTS[2 * k + j]
        g += box(L, D, .16, W, .04).move(0, 0, z - .34) + box(L - .1, D - .08, .2, "#fff3e0", .08).move(0, 0, z - .2)
        g += box(.36, D - .3, .17, "#ffffff", .08).turn(y=.18).move(-L / 2 + .3, 0, z)                                   # the pillow lies west
        for y in (-1, 1): g += box(L, .06, .1, c, .025).move(0, y * D / 2, z - .02 if y < 0 else z + .2)
        for x in (-1, 1): g += box(.06, D, .42, light(c, .1), .03).move(x * L / 2, 0, z - .12)
        g += box(.26, D - .02, .1, light(q, .35), .04).move(L / 2 - .27, 0, z + .0)                                       # a folded blanket
        g += plaque(rounded(.46, .2, .09, 5), .03, light(q, .15), r=.01).move(-L / 2 + .52, -D / 2 - .025, z - .23) + plaque([(x_, z_) for x_, z_ in star(.06)], .045, MOON, r=0).move(-L / 2 + .52, -D / 2 - .025, z - .23)
    x = L / 2 - .32 # the ladder
    for d in (-.17, .17): g += box(.05, .06, HIGH + .28, W2, .015).turn(x=-.1).move(x + d, -D / 2 - .23)
    for i in range(5): g += box(.34, .05, .05, W2, .015).move(x, -D / 2 - .2 + .035 * i, .28 + i * .29)
    return g


def quilt(c):
    """Over somebody asleep: a soft hill with stitched squares. Its top edge is folded back, white."""
    n, m = 13, 9; rows = []
    for i in range(n):
        t = i / (n - 1); row = []
        for j in range(m):
            u = j / (m - 1) * 2 - 1; hump = (1 - abs(u) ** 2.6); z = .03 + .33 * hump * (.86 + .14 * cos(t * 5)) * (1 - .25 * t)
            row.append((-.38 + 1.36 * t, u * .53, z if abs(u) < .99 else -.1))
        rows.append(row)
    g = sheet(rows, c, two=True).grad(dark(c, .1), light(c, .16), -.05, .34)
    e = sheet([[(x_ + d, y_, z_ + .02) for x_, y_, z_ in rows[0]] for d in (-.03, .2)], light(c, .72), two=True)
    return g + e


if not WANT or "bunks" in WANT:
    scene.reset(); s = scene.Scene("bunks"); X, Y = 4.6, 3.1; wall = "#f3b7a6"
    room(s, 9.2, 6.2, 3.3, "#ffdcc0", wall, light(W, .1), "#e6b98d", -1.75, p["roof3"])
    for k, x in enumerate((-2.95, 0.05, 3.05)):
        s.add(f"dyn_bunk{k + 1}", bunk(k), x, Y - .72); s.spot(f"bed_{k + 1}", x - .3, Y - 1.95, look=(x - .3, Y), z=0)
        for j, z in enumerate((LOW, HIGH)): s.add(f"dyn_quilt{2 * k + j + 1}", quilt(QUILTS[2 * k + j]), x, Y - .72, z=z)
    # camp mats for whoever has no bed yet
    for i in range(3): s.add(f"dyn_mat{i + 1}", slab(rounded(.72, 1.65, .16, 5), .06, ["#a8c98a", "#c9a6d9", "#e9b36a"][i], r=.025) + box(.5, .3, .13, "#ffffff", .06).move(0, .6, .05), 1.55 + i * 1.1, -1.75, z=.012)
    s.add("dyn_rug", slab(rounded(3.2, 1.7, .8, 8), .018, "#69bfae", r=.008) + slab(rounded(2.9, 1.4, .68, 8), .022, "#fff0da", r=.004) + slab(rounded(2.66, 1.18, .58, 8), .026, "#8fd3c4", r=.004), -1.0, -.35, z=.012)
    # a row of pegs with work hats, a chest, a lamp, a plant
    q = box(2.0, .06, .14, W2, .02)
    for i, c in enumerate(("#ffd99a", p["roof3"], p["roof"], "#ffffff")):
        x = -.72 + i * .48; q += tube([(x, -.02, .05), (x, -.13, .04), (x, -.15, .1)], .018, GOLD, 5)
        if i < 3: q += (lathe([(0, 0), (.25, -.02), (.26, .0), (.12, .03), (.11, .13), (0, .17)], c, 14) + ring(.125, .018, p["accent"] if i == 0 else T, 14, 5).move(0, 0, .035)).turn(x=pi / 2 - .15).move(x, -.1, -.08)
    s.add("pegs", q.turn(z=pi / 2), -X, .85, z=1.85)
    s.add("dyn_chest", box(1.15, .62, .44, W, .05) + vault(1.12, .6, .2, (light(W, .12),), stripes=1, over=.02, z=.44, hem=0) + box(.16, .06, .16, GOLD, .02).move(0, -.33, .36) + join(*(box(.08, .66, .5, W2, .02).move(x, 0, .0) for x in (-.42, .42))), -3.75, -2.62); s.block(-3.75, -2.62, 1.2, .7)
    s.add("plant", planter(p, .26, .36, p["roof"]) + join(*(leaf(.6, .24, (p["leaf"], p["leaf2"])[i % 2], droop=.45).turn(x=.7 + .15 * (i % 3)).turn(z=i * tau / 8).move(0, 0, .34) for i in range(8))), -4.2, 1.15 - .0) if 0 else None
    for x, y, a, b in ((-2.95, Y - .72, 2.4, 1.3), (.05, Y - .72, 2.4, 1.3), (3.05, Y - .72, 2.4, 1.3)): pass # bunks.js blocks the ones that stand there
    night_window(s, 0.05, Y, 2.35, 0, .5) if 0 else night_window(s, -X, -.35 + .0, 1.95, pi / 2, .5)
    s.add("sconce", lamp_wall(p, GOLD), -1.45, Y, z=2.55); s.add("sconce2", lamp_wall(p, GOLD), 1.55, Y, z=2.55)
    s.lamp(-1.45, 2.3, 2.4, r=5, color="#ffcf94"); s.lamp(1.55, 2.3, 2.4, r=5, color="#ffcf94"); s.lamp(0, -1.4, 2.8, r=6, color="#ffe0b8")
    s.spot("middle", 0, -.9, look=(0, 3), z=0)
    s.bake(rays=56, reach=2.4, strength=.8).export(M / "bunks.glb")
