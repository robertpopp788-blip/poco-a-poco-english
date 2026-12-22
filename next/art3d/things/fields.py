"""The ten fields and what grows in them. A field stands on a raft of the home island: farm_<key> is what comes with it
(4 m wide, 3.4 m deep, soil at z = 0, it is seen from the south, so tall things stand at the back). A plant stands in a spot
about .9 x .85 m. Stages: crop_seed and crop_sprout for all, crop_<id>_growing, crop_<id>_ready, crop_wilted."""
from math import cos, pi, sin, tau

import numpy as np

from geo import *
from palette import COZY as p
from parts import *
from plants import *
from plants import _crown
from props import *

W, W2, T, L1, L2, LD = p["wood"], p["wood2"], p["trim"], p["leaf"], p["leaf2"], p["leaf_dark"]
SOIL, WET = "#b7826a", "#8a5f57"


def leaves(n, l, w, c, lift=.6, z=0, droop=.35, a0=0):
    g = Geo()
    for i in range(n): a = tau * i / n + a0; g += leaf(l, w, c if i % 2 else light(c, .12), droop=droop).turn(y=-lift).turn(z=a).move(cos(a) * .02, sin(a) * .02, z)
    return g
def dots(n, r, R, z0, z1, c, seed=0, m=8, sq=1):
    g = Geo(); k = np.random.default_rng(seed)
    for i in range(n): a = i * 2.4 + seed; g += ball(r * k.uniform(.9, 1.1), c, m, squash=sq).move(cos(a) * R, sin(a) * R, z0 + (z1 - z0) * ((i * .618) % 1))
    return g
def stake(h=.7): return cyl(.022, h, W, 6)
def small_tree(h, r, lo, mid, hi, seed=0, fruit=None, n=7, fr=.075):
    g = trunk(h, .07, p["bark"], p["bark2"], forks=0, seed=seed)
    c = _crown([(0, 0, h + r * .5, r), (r * .5, 0, h + r * .2, r * .7), (-r * .45, r * .2, h + r * .25, r * .7), (0, -r * .4, h + r * .1, r * .66)], lo, mid, hi, detail=.13, tris=210, smooth=3)
    g += c
    if fruit:
        for i in range(n): a = -pi / 2 + (i - (n - 1) / 2) * .62; z = [.08, .5, -.02][i % 3]; k = (r * 1.1 if z < .3 else r * .9); g += ball(fr, fruit, 8).move(cos(a) * k, sin(a) * k, h + r * z + .06)
    return g
def fish(c, c2, big=1.):
    g = blob([(0, 0, 0, .1), (0, -.1, .0, .085), (0, .11, 0, .07)], c, detail=.05, tris=110).scale(.8, 1.25, .7) + slab([(-.09, .1), (0, 0), (.09, .1), (0, .06)], .02, c2, r=0).move(0, .14, -.01)
    for s in (-1, 1): g += ball(.013, p["ink"], 5).move(s * .055, -.14, .035)
    return g.scale(big)


# ---- every plant: (growing, ready)
def c_tomato(r):
    g = stake(.8) + leaves(5, .24, .15, L1, .5, .15) + leaves(5, .24, .15, L1, .4, .4, a0=.6) + leaves(4, .18, .12, L2, .8, .62)
    return g + (dots(6, .068, .15, .2, .62, "#f0604f", 1) if r else dots(3, .025, .13, .3, .55, "#ffe28a", 1, 6))
def c_lettuce(r):
    k = 1 if r else .68; c = "#a9de78"
    return (leaves(7, .27, .24, c, .35, .02, .2) + leaves(6, .22, .2, light(c, .2), .85, .05, .15, .4) + ball(.1, light(c, .4), 8).move(0, 0, .13)).scale(k)
def c_pumpkin(r):
    g = leaves(6, .32, .26, L1, .45, .04, .5)
    if not r: return g + flower("#ffc05a", .08, h=.2)
    q = Geo()
    for i in range(9): a = tau * i / 9; q += ball(.1, "#ff9d4d", 8, squash=1.15).move(cos(a) * .12, sin(a) * .12, .17)
    return g + q + tube([(0, 0, .26), (.03, 0, .36)], .025, W2, 6)
def c_apple(r): return small_tree(.55, .36, LD, L1, L2, 1, "#ee5a5a" if r else "#ffe3ea", fr=.08 if r else .045)
def c_orange(r): return small_tree(.5, .36, "#4c9a6b", "#6dbd70", L2, 2, "#ff9f3d" if r else "#ffffff", fr=.08 if r else .045)
def c_mango(r): return small_tree(.62, .37, "#3f8f63", "#62b06a", "#9fd07a", 3, "#ffb547" if r else "#cfe08a", 6, .085 if r else .045)
def c_strawberry(r):
    g = leaves(6, .2, .17, L1, .45, .03, .4) + leaves(4, .16, .13, L2, .8, .05, .3, .5)
    if not r: return g + flower("#ffffff", .055, h=.16).move(.05, -.06) + flower("#ffffff", .05, h=.13).move(-.09, -.03)
    for a in (-2.4, -1.57, -.7, .4, 2.6): g += (lathe([(0, -.1), (.05, -.03), (.045, .02), (0, .03)], "#f2495f", 8) + slab(circle(.035, 5), .012, L1, r=0).move(0, 0, .025)).move(cos(a) * .2, sin(a) * .2, .11)
    return g
def c_blueberry(r): return bush(p, 5, .26).move(0, 0, .02) + (dots(11, .042, .25, .14, .38, "#5a72d8", 2) if r else dots(5, .024, .25, .2, .38, "#ffffff", 2, 6))
def c_sunflower_cut(r):
    g = tube([(0, 0, 0), (0, .01, .8 if r else .5)], .024, p["stem"], 6) + leaves(4, .22, .13, L1, .3, .22)
    return g + ((flower("#ffc93c", .19, "#8a5a3c", n=11, h=0) + ball(.07, "#8a5a3c", 9, squash=.45)).turn(x=1.0).move(0, -.05, .82) if r else ball(.055, L2, 7).move(0, 0, .53))
def c_tulip(r):
    g = leaves(4, .24, .08, L1, 1.0, .0, .2)
    for i, (x, y) in enumerate(((0, -.03), (-.13, .08), (.13, .07))): g += tulip(["#ff7f9f", "#ffd166", "#b9a2ee"][i] if r else L2, .34 if r else .22).scale(1.25 if r else .8).move(x, y)
    return g
def c_marigold(r):
    g = leaves(6, .15, .08, LD, .5, .02) + leaves(5, .13, .07, L1, .9, .1)
    for i, (x, y) in enumerate(((0, -.09), (-.13, .05), (.12, .06), (.0, .13))): g += tube([(x * .4, y * .4, 0), (x, y, .24)], .012, p["stem"], 4) + (ball(.075, "#ffa02e", 9, squash=.75).move(x, y, .27) + ball(.045, "#ffc04a", 7, squash=.7).move(x, y, .32) if r else ball(.03, L2, 6).move(x, y, .25))
    return g
def shroom(c, r, h, dotted=False):
    g = lathe([(r * .32, 0), (r * .26, h * .7), (0, h * .72)], "#fff3e2", 8) + lathe([(r * .3, h * .62), (r, h * .66), (r * .92, h * .86), (r * .5, h), (0, h * 1.04)], c, 12, soft=70)
    return g + (dots(4, r * .13, r * .55, h * .93, h * .97, "#fffaf0", 1, 6, .5) if dotted else Geo())
def c_mushroom_button(r):
    k = 1 if r else .55; return join(*(shroom("#f7e3cd", .1 * s, .17 * s).move(x, y) for x, y, s in ((0, 0, 1.15), (.17, .03, .85), (-.16, .02, .9), (.05, -.12, .7)))).scale(k)
def c_mushroom_oyster(r):
    k = 1 if r else .55; return join(*(shroom("#b9b0d6", .14 * s, .13 * s + h).move(x, y) for x, y, s, h in ((0, .04, 1.1, .12), (.14, -.03, .9, .04), (-.14, -.02, .95, .06), (.0, -.12, .75, 0)))).scale(k)
def c_mushroom_golden(r):
    k = 1 if r else .55; return join(*(shroom("#ffbe3f", .085 * s, .3 * s, True).move(x, y) for x, y, s in ((0, .03, 1.15), (.13, -.02, .85), (-.12, .0, .95), (.04, -.12, .65), (-.05, .14, .8)))).scale(k)
def c_tilapia(r): return fish("#9fb8c9", "#7d97ad", 1 if r else .62)
def c_koi(r): return (fish("#fffaf4", "#ff9d7a", 1.1) + ball(.06, "#ff7f5a", 7, squash=.5).move(0, -.03, .06) + ball(.045, "#ff7f5a", 7, squash=.5).move(.02, .11, .045)) if r else fish("#fffaf4", "#ff9d7a", .66)
def c_golden_carp(r): return fish("#ffc13d", "#ff9f2e", 1.15 if r else .7)
def pad(l, w, c): return ball(.5, c, 12, 8).scale(w, .12, l).move(0, 0, l * .46)
def c_nopal(r):
    c = "#6fb98a"; g = pad(.42, .32, c) + pad(.3, .24, light(c, .1)).turn(y=.55).move(.09, 0, .34) + pad(.28, .22, light(c, .15)).turn(y=-.6).move(-.09, 0, .33)
    return (g + (pad(.2, .17, light(c, .3)).turn(y=.2).move(.02, .01, .4) + pad(.17, .15, light(c, .35)).turn(y=.9).move(.24, 0, .5) if r else Geo())).scale(1 if r else .7)
def c_prickly_pear(r):
    g = c_nopal(True).scale(1 if r else .7)
    if r:
        for x, z in ((.0, .6), (.24, .62), (.3, .5), (-.22, .56), (-.3, .45), (.1, .66)): g += lathe([(0, 0), (.04, .03), (.042, .08), (.02, .1), (0, .1)], "#e64b86", 7).move(x, -.02, z - .02)
    return g
def c_agave_heart(r):
    g = agave(p, 2, .42 if r else .28, n=14, c="#7fbfb0"); return g + (ball(.15, "#f2ecd0", 10).move(0, 0, .1) if r else Geo())
def c_corn(r):
    h = .95 if r else .6; g = tube([(0, 0, 0), (0, .02, h)], .026, p["stem"], 6)
    for i in range(6): g += leaf(.36, .085, L1 if i % 2 else L2, droop=.75).turn(y=-.7).turn(z=i * 2.6 + .4).move(0, 0, .12 + i * h * .12)
    if r:
        for s, z in ((1, .48), (-1, .58)): g += (lathe([(.03, 0), (.055, .06), (.045, .2), (0, .25)], "#ffd24a", 8) + leaf(.2, .1, L2).turn(y=-1.3).move(-.01, 0, 0) + leaf(.2, .1, L2).turn(y=-1.3).turn(z=pi).move(.01, 0, 0)).turn(y=s * .3).move(s * .05, -.05, z)
    return g + tube([(0, 0, h), (0, 0, h + .14)], [.012, .004], "#f0d79a", 4) + tube([(0, 0, h), (.08, 0, h + .11)], [.01, .004], "#f0d79a", 4) + tube([(0, 0, h), (-.08, 0, h + .11)], [.01, .004], "#f0d79a", 4)
def c_beans(r):
    g = Geo()
    for a in (.5, 2.6, 4.7): g += tube([(cos(a) * .16, sin(a) * .16, 0), (0, 0, .85)], .016, W, 5)
    for i in range(12 if r else 7): a = i * 1.1; k = .15 * (1 - i / 15); g += leaf(.15, .12, L1 if i % 2 else L2, droop=.4).turn(y=-.3).turn(z=a).move(cos(a) * k, sin(a) * k, .1 + i * .058)
    if r:
        for i in range(6): a = i * 2.1 - 1.4; g += tube([(cos(a) * .17, sin(a) * .17, .3 + i * .06), (cos(a) * .19, sin(a) * .19, .2 + i * .06), (cos(a) * .18, sin(a) * .18, .11 + i * .06)], [.012, .02, .008], "#7ed07a", 5)
    return g
def c_squash(r):
    g = leaves(6, .32, .26, "#7cc07a", .5, .03, .45) + (flower("#ffb52e", .1, h=.22).move(.05, .1) if True else Geo())
    return g + (join(*(lathe([(0, 0), (.055, .04), (.06, .2), (.03, .29), (.025, .33)], "#5fa85a", 9).grad("#4f9550", "#a9d57a", 0, .3).turn(x=1.35, z=a).move(cos(a) * .05, sin(a) * .05 - .06, .06) for a in (.5, -.5))) if r else Geo())
def c_chile(r):
    g = tube([(0, 0, 0), (0, 0, .3)], .022, p["stem"], 6) + leaves(6, .2, .1, L1, .35, .22) + leaves(5, .18, .09, LD, .7, .33, a0=.5)
    if r:
        for i in range(7): a = i * .9 - 2.8; g += lathe([(.024, 0), (.024, -.05), (0, -.16)], "#e8443f", 6).move(cos(a) * .17, sin(a) * .17, .3 + .05 * (i % 2))
    return g + (Geo() if r else dots(4, .022, .14, .3, .4, "#ffffff", 1, 5))
def c_tomatillo(r):
    g = stake(.65) + leaves(5, .22, .14, L2, .5, .14) + leaves(5, .22, .14, L1, .5, .38, a0=.6)
    return g + (dots(7, .06, .17, .18, .5, "#b9dc6a", 3) + dots(7, .03, .17, .14, .46, "#e2d59a", 3, 6) if r else dots(4, .022, .15, .3, .5, "#ffe28a", 3, 5))
def c_cilantro(r):
    g = Geo(); n = 9 if r else 5
    for i in range(n):
        a = i * 2.4; x, y, h = cos(a) * .1, sin(a) * .1, (.3 if r else .18) + .05 * (i % 3); g += tube([(x * .3, y * .3, 0), (x, y, h)], .008, p["stem"], 4) + slab(flower_outline(.075, 5, 3), .012, L2 if i % 2 else L1, r=0).turn(x=.4 * sin(a), y=.4 * cos(a)).move(x, y, h)
    return g
def c_cacao_pod(r):
    g = small_tree(.62, .36, "#3f8f63", "#5fae6a", "#93c977", 4)
    return g + (join(*(lathe([(0, .08), (.05, .04), (.058, -.04), (0, -.13)], c, 8).move(x, y, z) for x, y, z, c in ((-.12, -.12, .48, "#e8823f"), (.13, -.13, .4, "#d95a4a"), (0, -.16, .62, "#f0a03f"), (-.24, -.26, .66, "#d95a4a"), (.26, -.24, .7, "#e8823f")))) if r else dots(4, .022, .09, .3, .55, "#ffd7e0", 1, 5))
def c_coffee_cherry(r): return tube([(0, 0, 0), (0, 0, .5)], .03, p["bark"], 6) + _crown([(0, 0, .42, .24), (0, 0, .64, .18), (.12, -.05, .36, .18), (-.12, -.04, .36, .18)], "#2f7d5a", "#4f9f6a", "#86c47a", detail=.11, tris=170) + (dots(13, .036, .26, .26, .6, "#e23d4b", 1, 7) if r else dots(8, .024, .25, .3, .6, "#ffffff", 1, 5))
def c_vanilla(r):
    g = cyl(.035, .8, W2, 7)
    for i in range(9): a = i * 1.5; g += leaf(.17, .09, L1 if i % 2 else L2, droop=.3).turn(y=-.35).turn(z=a).move(cos(a) * .035, sin(a) * .035, .08 + i * .08)
    g += tube([(cos(t * 9) * .05, sin(t * 9) * .05, .05 + t * .72) for t in np.linspace(0, 1, 14)], .012, L1, 4)
    return g + (join(*(tube([(x, -.07, z), (x * 1.3, -.1, z - .22)], .013, "#6d4a35", 5) for x, z in ((-.09, .5), (-.05, .48), (.08, .62), (.12, .6), (.03, .4)))) + flower("#fff3c0", .07, h=0).turn(x=1.3).move(0, -.08, .72) if r else flower("#fff3c0", .06, h=0).turn(x=1.3).move(0, -.08, .66))


CROPS = {}
for k, f in list(globals().items()):
    if k.startswith("c_"):
        CROPS[k[2:] + "_growing"] = (lambda f: lambda: f(False))(f); CROPS[k[2:] + "_ready"] = (lambda f: lambda: f(True))(f)
CROPS["seed"] = lambda: ball(.16, light(SOIL, .12), 10, squash=.35) + ball(.028, "#ffe2ac", 6, squash=.6).move(.03, -.05, .06) + ball(.026, "#ffe2ac", 6, squash=.6).move(-.05, .02, .055)
CROPS["sprout"] = lambda: tube([(0, 0, 0), (.01, 0, .13)], .015, p["stem"], 5) + leaves(2, .14, .09, L2, .5, .12, a0=.3)
CROPS["fry"] = lambda: join(*(fish("#ffe0a8", "#ffc98a", .32).turn(z=a).move(cos(a * 2) * .13, sin(a * 2) * .1, 0) for a in (.3, 1.6, 2.9)))
CROPS["wilted"] = lambda: tube([(0, 0, 0), (.02, 0, .2), (.12, 0, .27), (.19, 0, .2)], .018, "#b79a78", 5) + leaf(.2, .1, "#c9b083", droop=.9).turn(z=2.6).move(0, 0, .12) + leaf(.18, .09, "#bba277", droop=.9).turn(z=-.8).move(.04, 0, .18)
CROPS["soil"] = lambda: slab(rounded(.8, .72, .2, 4), .1, SOIL, r=.05).grad(dark(SOIL, .1), light(SOIL, .1), 0, .1)
CROPS["wet"] = lambda: slab(rounded(.8, .72, .2, 4), .1, WET, r=.05).grad(dark(WET, .1), light(WET, .08), 0, .1)
CROPS["log"] = lambda: tube([(-.38, 0, .11), (.38, 0, .11)], .13, W2, 10) + join(*(cyl(.11, .012, "#ffdcb0", 10, bevel=0).turn(y=s * pi / 2).move(s * .38, 0, .11) for s in (-1, 1))) + ball(.09, L2, 7, squash=.35).move(-.2, -.02, .23)


# ---- what comes with a field
def tools(x=1.68, y=1.35):
    can = lathe([(.11, 0), (.12, .2), (.09, .22)], p["roof5"], 12, soft=40) + tube([(.1, 0, .05), (.22, 0, .16), (.27, 0, .24)], [.025, .02, .035], p["roof5"], 6) + tube([(-.1, 0, .06), (-.2, 0, .14), (-.08, 0, .26)], .016, p["roof5"], 5)
    return can.move(x, y)
def sign(c, icon): return cyl(.03, .62, W2, 6) + (panel(rounded(.44, .36, .08, 3), .045, light(c, .55), r=.012) + icon.move(0, -.046)).move(0, -.03, .62)
def disc(r, c, n=12, x=0, z=0): return panel(circle(r, n, x, z), .015, c, r=0)
SX, SY = -1.72, -1.42                                       # the little sign, front left
def trellis(w, c=T):
    g = Geo()
    for x in np.linspace(-w / 2, w / 2, 5): g += box(.045, .045, 1.25, c, .01).move(x, 0)
    for z in (.35, .75, 1.15): g += box(w + .1, .035, .04, c, .01).move(0, -.01, z)
    return g
def f_garden():
    g = tools() + sign(p["roof"], disc(.09, "#f0604f") + disc(.04, L1, 6, 0, .09)).move(SX, SY)
    s = cyl(.03, 1.25, W, 6) + tube([(-.38, 0, .92), (.38, 0, .92)], .028, W, 6) + soft_shirt() + ball(.16, STRAWC, 10).move(0, 0, 1.3) + lathe([(.27, 1.36), (.14, 1.42), (.12, 1.55), (0, 1.58)], p["roof2"], 14) + ball(.016, p["ink"], 5).move(-.05, -.15, 1.32) + ball(.016, p["ink"], 5).move(.05, -.15, 1.32)
    return g + s.move(-1.7, 1.3)
STRAWC = "#ffd99a"
def soft_shirt(): return box(.36, .16, .42, p["cloth"], .06).move(0, 0, .62) + box(.8, .13, .15, p["cloth"], .05).move(0, 0, .85)
def f_flowers():
    g = sign(p["roof2"], panel(flower_outline(.12, 5, 4), .015, p["cloth"], r=0) + disc(.04, p["gold"])).move(SX, SY); L = trellis(3.4).move(0, 1.55)
    k = np.random.default_rng(2)
    for i in range(26): x, z = k.uniform(-1.7, 1.7), k.uniform(.25, 1.3); L += ball(k.uniform(.07, .11), L1 if i % 2 else L2, 7).mat("leaf").move(x, 1.53, z)
    for i in range(12): x, z = -1.6 + i * .29, k.uniform(.3, 1.3); L += flower(p["petals"][i % 5], .09, h=0).turn(x=pi / 2).move(x, 1.43, z)
    return g + L
def f_berries():
    g = sign(p["cloth"], disc(.075, "#5a72d8", 12, -.05) + disc(.07, "#f2495f", 12, .07, -.02)).move(SX, SY) + tools(1.7, -1.35)
    b = lathe([(.17, 0), (.22, .16), (.2, .18), (.17, .1), (0, .1)], W, 14, soft=40) + ring(.21, .02, W2, 14, 5).move(0, 0, .17) + tube([(-.2, 0, .16), (-.13, 0, .36), (.13, 0, .36), (.2, 0, .16)], .016, W2, 5, steps=8) + dots(9, .045, .1, .15, .2, "#f2495f", 1, 7)
    for x in (-1.75, 1.75): g += cyl(.05, .85, T, 7).move(x, 1.5) + ball(.06, p["gold"], 7).move(x, 1.5, .88)
    for z in (.4, .75): g += tube([(-1.75, 1.5, z), (1.75, 1.5, z)], .018, T, 5)
    return g + b.move(-1.72, 1.1)
def f_mushrooms():
    g = Geo()
    for x in (-1.85, 1.85):
        for y in (-.35, 1.5): g += cyl(.07, 1.35 if y > 0 else 1.7, W2, 7).move(x, y)
    prof = [(y, z) for y, z in ((-.55, 1.62), (1.7, 1.28))]
    a, b = np.array([-2.0, -.75, 1.72]), np.array([2.0, 1.75, 1.32]); g += sheet([[(x, y, z + .02 * sin(x * 9)) for y, z in ((-.05, 1.66), (.85, 1.5), (1.75, 1.32))] for x in np.linspace(-2, 2, 9)], p["roof2"], two=True)
    for i in range(3): g += shroom([p["roof"], p["roof4"], p["roof"]][i], .22, .42, True).move(-1.2 + i * 1.2, .9 - .1 * i, 1.5)
    return g + sign(p["roof2"], shroom("#f2707f", .1, .16, True).scale(1, .3, 1).move(0, 0, -.08)).move(SX, SY)
def f_pond():
    o = rounded(3.42, 2.8, .7, 6); g = slab(rounded(3.5, 2.9, .75, 6), .1, p["sand"], r=.05) + slab(o, .02, p["water"], r=0).move(0, 0, .095).mat("gloss")
    for i in range(14): a = tau * i / 14; k = 1 + .02 * sin(i * 5); g += rock(p, i, .15 + .05 * sin(i * 2.3)).move(cos(a) * 1.82 * k * (1 if abs(cos(a)) > .6 else 1.02), sin(a) * 1.5 * k, .02)
    return g + reeds(p, 1, 6, .75).move(-1.35, 1.1, .08) + reeds(p, 4, 5, .6).move(1.42, .95, .08) + lily(p, 1, .2).move(1.25, -.9, .12) + lily(p, 3, .17, False).move(-1.3, -.85, .12) + sign(p["roof5"], disc(.07, p["roof4"], 10, .02) + panel([(-.14, .06), (-.14, -.06), (-.04, 0)], .015, p["roof4"], r=0)).move(SX - .05, SY - .05)
def f_agave():
    g = rock(p, 3, .32).move(-1.55, 1.25) + rock(p, 8, .2).move(-1.15, 1.42) + rock(p, 5, .24).move(1.65, -1.25) + cactus(p, 2, 1.35).move(1.62, 1.25)
    return slab(rounded(3.5, 2.9, .4, 5), .03, p["sand"], r=.02) + g + sign(p["roof4"], panel([(-.03, -.1), (.03, -.1), (.1, .06), (.03, 0), (0, .12), (-.03, 0), (-.1, .06)], .015, "#5fae92", r=0)).move(SX, SY)
def f_milpa():
    g = sign(p["gold"], panel(rounded(.1, .22, .05, 4), .015, "#ffc93c", r=0)).move(SX, SY); c = lathe([(.34, 0), (.38, .5), (.3, .54)], W, 14, soft=30)
    for z in (.12, .4): g += ring(.385, .02, W2, 16, 5).move(-1.62, 1.28, z)
    return g + c.move(-1.62, 1.28) + dots(8, .07, .2, .54, .6, "#ffd24a", 1, 7).move(-1.62, 1.28) + tools(1.7, 1.35)
def f_greenhouse():
    g = Geo(); w, d, h, r = 3.6, 2.9, 1.15, .95; c = T
    X = np.linspace(-w / 2, w / 2, 5); prof = [(-d / 2, 0), (-d / 2, h * .82)] + [(-d / 2 * cos(a), h * .82 + r * sin(a)) for a in np.linspace(.35, pi - .35, 5)] + [(d / 2, h * .82), (d / 2, 0)]
    for x in X: g += tube([(x, y, z) for y, z in prof], .035, c, 6, steps=14, caps=False)
    for y, z in prof[1:-1]: g += tube([(-w / 2, y, z), (w / 2, y, z)], .025, c, 5)
    pane = Geo()
    q = [(y * .985, z * .99) for y, z in prof[4:]]; pane += sheet([[(x, y, z) for y, z in q] for x in (-w / 2, w / 2)], "#c9eef0", two=True).mat("gloss")
    for x in (-w / 2, w / 2): pane += sheet([[(x * .995, y, z) for y, z in ((0, h * .6), (0, h * .82 + r * .97))], [(x * .995, d / 2 * .97, z) for z in (h * .6, h * .8)]], "#c9eef0", two=True).mat("gloss")
    return g + pane + slab(rounded(w + .1, d + .1, .1, 2), .06, p["stone"], r=.02) + slab(rounded(w - .15, d - .15, .1, 2), .07, "#a9765f", r=.01)
def f_orchard():
    g = sign(p["roof3"], disc(.085, "#ee5a5a", 12, 0, -.01) + panel([(0, .07), (.08, .1), (.05, .13)], .015, L1, r=0)).move(SX, SY)
    for s in (-1, 1): g += tube([(s * .2 - 1.6, 1.15 + s * .0, 0), (s * .12 - 1.6, 1.42, 1.25)], .032, W, 6)
    for i in range(5): t = (i + .6) / 5.4; g += box(.38 - .15 * t, .05, .04, W, .01).move(-1.6, 1.15 + .27 * t, 1.25 * t)
    return g + crate(p, .5, .3).move(1.62, -1.3) + dots(7, .07, .13, .28, .34, "#ee5a5a", 2, 8).move(1.62, -1.3)
def f_cacao():
    g = sign(p["roof"], panel(circle(.07, 14, ry=.12), .015, "#e8823f", r=0)).move(SX, SY)
    for x in (-1.75, 0, 1.75): g += cyl(.05, 1.75, W2, 7).move(x, 1.5)
    k = np.random.default_rng(3); g += tube([(x, 1.5, 1.7 + .06 * sin(x * 5)) for x in np.linspace(-1.9, 1.9, 12)], .04, LD, 6)
    for i in range(22): x = -1.9 + i * .18; g += leaf(.42, .17, [L1, LD, L2][i % 3], droop=.8).turn(y=-.1).turn(z=-pi / 2 + k.uniform(-.5, .5)).move(x, 1.46, 1.72 + k.uniform(-.05, .08))
    return g + crate(p, .5, .3).move(1.62, -1.3) + dots(6, .075, .13, .28, .33, "#d95a4a", 2, 8).move(1.62, -1.3)


FARMS = {k[2:]: v for k, v in dict(globals()).items() if k.startswith("f_")}
def sprinkler(k):
    c = [p["roof5"], p["gold"]][k > 3]; return cyl(.03, .5, p["metal"], 7) + lathe([(.12, 0), (.13, .05), (.04, .08)], p["metal"], 12) + ball(.07, c, 9).move(0, 0, .52) + tube([(-.17, 0, .55), (.17, 0, .55)], .022, c, 6) + ball(.03, T, 6).move(-.18, 0, .55) + ball(.03, T, 6).move(.18, 0, .55)
FARMS["sprinkler"] = lambda: sprinkler(3)
FARMS["sprinkler7"] = lambda: sprinkler(7)
