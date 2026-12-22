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
def orb(r, c, x=0, y=0, z=0, sx=1, sy=1, sz=1, n=12, m=None): return ball(r, c, n, m or max(4, n * 2 // 3)).move(0, 0, -r).scale(sx, sy, sz).move(x, y, z)
def on(f, spots, crown):
    """Fruit f on the outside of a crown of balls, never beside it. spots = (turn, tilt up) in radians, on the ball that reaches furthest."""
    g = Geo()
    for a, b in spots:
        d = np.array([cos(a) * cos(b), sin(a) * cos(b), sin(b)]); best = max((float(np.dot(c[:3], d)) + c[3] * .93 for c in np.array(crown) - [0, 0, crown[0][2], 0]))
        g += f().move(*(d * best + [0, 0, crown[0][2]]))
    return g
FRONT = [(-2.75, .05), (-2.2, .5), (-1.95, -.25), (-1.35, .2), (-.95, .65), (-.75, -.2), (-.25, .25), (.6, .1), (2.4, .2)]
def small_tree(h, r, lo, mid, hi, seed=0, fruit=None, n=9, fr=.075, shape=None):
    C = [(0, 0, h + r * .55, r), (r * .55, -.02, h + r * .3, r * .72), (-r * .55, .04, h + r * .32, r * .72), (0, -r * .45, h + r * .22, r * .68), (.02, .1, h + r * 1.0, r * .7)]
    g = lathe([(.085, 0), (.055, .12), (.05, h + .1)], p["bark"], 9, soft=60)
    for i, (x, y, z, q) in enumerate(C): g += orb(q, [mid, light(mid, .06), dark(mid, .05), light(mid, .1), hi][i], x, y, z, n=11, m=7).grad(lo, hi, h - r * .3, h + r * 1.6)
    return g + (on(fruit if callable(fruit) else (lambda: orb(fr, fruit, n=8, m=5) + orb(fr * .3, L1, 0, 0, fr, n=5, m=4)), FRONT[:n], C) if fruit else Geo())


# ---- every plant: (growing, ready)
def star5(r): return slab([((r if i % 2 == 0 else r * .35) * cos(pi * i / 5), (r if i % 2 == 0 else r * .35) * sin(pi * i / 5)) for i in range(10)], .012, L1, r=0)
def c_tomato(r):
    g = stake(.72) + leaves(6, .28, .17, L1, .4, .08) + leaves(5, .25, .16, L2, .5, .34, a0=.6) + leaves(4, .2, .14, L1, .8, .58)
    if not r: return g + join(*(flower("#ffe28a", .05, h=0).turn(x=1).move(x, y, z) for x, y, z in ((-.12, -.12, .42), (.13, -.1, .55), (.02, -.15, .28))))
    for x, y, z, q in ((-.15, -.12, .24, .105), (.15, -.12, .33, .1), (0, -.14, .5, .09), (.17, .1, .5, .08), (-.17, .1, .47, .08)): g += orb(q, "#ee4b3e", x, y, z, 1, 1, .9, 11) + star5(q * .75).move(x, y, z + q * .84)
    return g
def c_lettuce(r):
    k = 1.05 if r else .62; g = orb(.16, "#d6f59a", 0, 0, .17, 1, 1, .95, 12)
    for n_, R, z, q, c, lean in ((7, .19, .1, .15, "#6fbf62", .75), (5, .12, .17, .13, "#9bd96f", .4)):
        for i in range(n_): a = tau * i / n_ + n_; g += orb(q, light(c, .1 * (i % 2)), 0, 0, 0, .34, 1, 1.05, 9).turn(y=lean).turn(z=a).move(cos(a) * R, sin(a) * R, z)
    return g.scale(k)
def c_strawberry(r):
    g = leaves(7, .27, .2, L1, .35, .03, .4) + leaves(5, .2, .16, L2, .75, .06, .3, .5)
    if not r: return g + join(*(flower("#ffffff", .065, h=.17).move(x, y) for x, y in ((.06, -.08), (-.1, -.04), (.02, .1))))
    for a, z in ((-2.5, .1), (-1.6, .11), (-.7, .1), (.5, .13), (2.4, .13), (-1.2, .24)):
        q = .19 if z < .2 else .07; g += (lathe([(0, -.125), (.055, -.06), (.075, .0), (.05, .035), (0, .04)], "#ec3f50", 9, soft=70) + star5(.075).move(0, 0, .032) + join(*(orb(.008, "#ffe28a", .066 * cos(t), .066 * sin(t), -.02 - .03 * (i % 2), n=4, m=3) for i, t in enumerate(np.linspace(-2.6, -.5, 4))))).turn(x=-.35).move(cos(a) * q, sin(a) * q, z + .04)
    return g
def c_blueberry(r):
    C = [(0, 0, .22, .2), (.16, .02, .17, .15), (-.16, .03, .17, .15), (0, -.13, .15, .14), (.02, .06, .36, .14)]; g = join(*(orb(q, [L1, L2][i % 2], x, y, z, n=11, m=7) for i, (x, y, z, q) in enumerate(C))).grad(LD, L2, 0, .5) + leaves(6, .2, .12, L1, .3, .04)
    if not r: return g + on(lambda: orb(.03, "#ffffff", n=6), FRONT[:7], C)
    return g + on(lambda: orb(.052, "#4b63d6", n=8) + orb(.05, "#6d83ea", .045, -.035, -.03, n=8) + orb(.045, "#3d52bd", -.04, -.03, -.035, n=8), FRONT[:8], C)
def c_sunflower_cut(r):
    g = tube([(0, 0, 0), (0, .01, .62 if r else .45)], .028, p["stem"], 6) + leaves(4, .27, .17, L1, .35, .18) + leaves(2, .2, .13, L2, .4, .38, a0=.8)
    if not r: return g + orb(.085, L2, 0, 0, .5, 1, 1, 1.1, 9) + leaves(5, .12, .06, L1, 1.0, .46)
    h = join(*(orb(.095, "#ffc93c" if i % 2 else "#ffb02e", .165, 0, 0, 1.15, .6, .32, 7, 4).turn(z=tau * i / 11) for i in range(11))) + orb(.13, "#8a5a44", 0, 0, .025, 1, 1, .45, 12)
    return g + h.turn(x=1.05).move(0, -.03, .68)
def pad_(w, l, c, x, z, a, y=0): return (orb(.5, c, 0, 0, l * .46, w, .2, l, 11, 8).grad(dark(c, .12), light(c, .12), 0, l) + join(*(orb(.013, "#fff6dc", dx * w, -.092, l * dz, n=4, m=3) for dx, dz in ((-.18, .35), (.16, .42), (0, .62), (-.12, .8), (.2, .7))))).turn(y=a).move(x, y, z)
def c_nopal(r):
    c = "#57ab76"; g = pad_(.36, .46, c, 0, -.02, 0)
    if not r: return g + pad_(.24, .28, light(c, .12), .1, .36, .5, .02)
    return g + pad_(.3, .36, light(c, .08), -.12, .34, -.55, .01) + pad_(.3, .36, light(c, .08), .13, .34, .5, -.01) + pad_(.2, .22, light(c, .2), .02, .4, 0, .03) + orb(.05, "#ff8fae", .3, 0, .68, n=7) + orb(.05, "#ffd45c", -.31, 0, .68, n=7)
def c_prickly_pear(r):
    c = "#4f9f86"; g = pad_(.36, .44, c, 0, -.02, 0) + pad_(.3, .34, light(c, .08), -.13, .32, -.6, .01) + pad_(.3, .34, light(c, .08), .13, .32, .55, -.01)
    for x, z, a in ((-.37, .58, -.8), (-.24, .64, -.35), (.22, .63, .3), (.36, .57, .75), (0, .42, 0)): g += (orb(.06, "#e0386f", 0, 0, .06, .85, .85, 1.25, 8) + cyl(.028, .02, "#ffb347", 7, bevel=0).move(0, 0, .13) if r else orb(.032, "#ff9fb9", 0, 0, .03, n=6)).turn(y=a).move(x, -.01, z)
    return g
def c_agave_heart(r):
    g = Geo(); s = 1 if r else .66
    for k, (n_, l, w, tilt) in enumerate(((9, .44, .13, .5), (7, .4, .12, .9))):
        for i in range(n_): a = tau * i / n_ + k * .4; g += lathe([(w * .36, 0), (w * .5, l * .3), (0, l)], ["#5b9fa8", "#7cc0bd"][k], 6, soft=60).scale(1, .42, 1).turn(x=pi / 2 - tilt).turn(z=a).move(0, 0, .05)
    if r: g += orb(.17, "#e9efb4", 0, 0, .19, 1, 1, 1.05, 12) + join(*(orb(.034, "#a9cf86", cos(i * 2.4) * .165 * cos(e), sin(i * 2.4) * .165 * cos(e), .19 + .17 * sin(e), n=5, m=4) for i, e in enumerate(np.linspace(.05, 1.35, 15))))
    return g.scale(s)
def c_squash(r):
    g = leaves(6, .34, .27, L1, .4, .03, .45) + flower("#ffb52e", .1, h=.24).move(.16, .14)
    if not r: return g
    for i in range(10): a = tau * i / 10; g += orb(.115, "#3f9058" if i % 2 else "#a6d86f", cos(a) * .115, sin(a) * .115, .15, 1, 1, 1.12, 9)
    return g + tube([(0, 0, .24), (.03, 0, .35)], .026, W2, 6)
def c_cilantro(r):
    g = Geo(); k = 1 if r else .65
    for i in range(12 if r else 7): a = i * 2.4; d = .05 + .035 * i ** .5; x, y, h = cos(a) * d * 1.5, sin(a) * d * 1.5, .3 - .012 * i; g += tube([(x * .25, y * .25, 0), (x, y, h)], .012, p["stem"], 4, caps=False) + join(*(orb(.052, [L1, L2, LD][i % 3], x + .045 * cos(b), y + .045 * sin(b), h + .03, 1, 1, .6, 6, 4) for b in (a, a + 2.1, a + 4.2)))
    return g.scale(k) + leaves(5, .15, .1, L1, .3, .02)
def c_cacao_pod(r):
    def pod(c): return lambda: orb(.075, c, 0, 0, -.05, .85, .85, 1.55, 9) + cyl(.012, .06, W2, 5).move(0, 0, .05)
    g = small_tree(.52, .3, "#2f7d5a", "#4a9c62", "#86c97a", 4)
    if not r: return g + dots(5, .028, .06, .2, .45, "#ffd7e0", 1, 6)
    for x, y, z, c in ((-.12, -.1, .3, "#e8823f"), (.12, -.1, .24, "#d95a4a"), (-.25, -.2, .55, "#d95a4a"), (.02, -.33, .52, "#f0a03f"), (.27, -.16, .53, "#e8823f")): g += pod(c)().move(x, y, z)
    return g
def c_coffee_cherry(r):
    C = [(0, 0, .42, .24), (.13, -.03, .34, .17), (-.13, -.02, .34, .17), (0, -.12, .32, .16), (0, .02, .66, .17)]; g = tube([(0, 0, 0), (0, 0, .4)], .035, p["bark"], 7) + join(*(orb(q, "#3f9465", x, y, z, n=11, m=7) for x, y, z, q in C)).grad("#2a6f51", "#6dbb78", .2, .8)
    return g + on((lambda: orb(.045, "#dc2f43", n=7) + orb(.042, "#ee5a5a", .05, -.02, .02, n=7) + orb(.04, "#dc2f43", -.02, -.02, -.055, n=7)) if r else (lambda: orb(.032, "#ffffff", n=6)), FRONT, C)
def fish(c, c2, big=1.):
    """Seen from above: a round fish with a two-lobed tail, fins, and eyes on its cheeks."""
    g = orb(.1, c, 0, 0, .03, .78, 1.45, .7, 12).grad(dark(c, .1), light(c, .15), -.03, .09)
    for s in (-1, 1): g += orb(.055, c2, s * .035, .185, .03, .5, 1.25, .28, 8).turn(z=0) + orb(.045, c2, s * .085, -.01, .015, 1.1, .6, .25, 7) + orb(.017, p["ink"], s * .05, -.093, .06, 1, 1, 1, 7) + orb(.006, "#ffffff", s * .053, -.103, .072, n=4, m=3)
    return (g + orb(.05, c2, 0, .02, .085, .35, 1.3, .7, 7) + orb(.022, "#ffb0b0", 0, -.142, .03, 1.2, .5, .6, 6)).scale(big)
def c_koi(r): return fish("#fffaf4", "#ff7f5a", 1.15 if r else .75) + (join(orb(.05, "#ff7f5a", .02, -.07, .078, 1, 1, .5, 8), orb(.045, "#ff7f5a", -.025, .06, .076, 1, 1.2, .5, 8)) if r else Geo())
def c_tilapia(r): return fish("#6fb3dd", "#4f8fc4", 1.05 if r else .68)
def c_golden_carp(r): return fish("#ffc13d", "#ff8f2e", 1.2 if r else .75)
def c_pumpkin(r):
    g = leaves(6, .32, .26, L1, .45, .04, .5)
    if not r: return g + flower("#ffc05a", .08, h=.2)
    q = Geo()
    for i in range(9): a = tau * i / 9; q += ball(.1, "#ff9d4d", 8, squash=1.15).move(cos(a) * .12, sin(a) * .12, .17)
    return g + q + tube([(0, 0, .26), (.03, 0, .36)], .025, W2, 6)
def c_apple(r): return small_tree(.55, .36, LD, L1, L2, 1, "#ee5a5a" if r else "#ffe3ea", fr=.08 if r else .045)
def c_orange(r): return small_tree(.5, .36, "#4c9a6b", "#6dbd70", L2, 2, "#ff9f3d" if r else "#ffffff", fr=.08 if r else .045)
def c_mango(r): return small_tree(.62, .37, "#3f8f63", "#62b06a", "#9fd07a", 3, "#ffb547" if r else "#cfe08a", 6, .085 if r else .045)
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
def pad(l, w, c): return ball(.5, c, 12, 8).scale(w, .12, l).move(0, 0, l * .46)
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
def c_chile(r):
    g = tube([(0, 0, 0), (0, 0, .3)], .022, p["stem"], 6) + leaves(6, .2, .1, L1, .35, .22) + leaves(5, .18, .09, LD, .7, .33, a0=.5)
    if r:
        for i in range(7): a = i * .9 - 2.8; g += lathe([(.024, 0), (.024, -.05), (0, -.16)], "#e8443f", 6).move(cos(a) * .17, sin(a) * .17, .3 + .05 * (i % 2))
    return g + (Geo() if r else dots(4, .022, .14, .3, .4, "#ffffff", 1, 5))
def c_tomatillo(r):
    g = stake(.65) + leaves(5, .22, .14, L2, .5, .14) + leaves(5, .22, .14, L1, .5, .38, a0=.6)
    return g + (dots(7, .06, .17, .18, .5, "#b9dc6a", 3) + dots(7, .03, .17, .14, .46, "#e2d59a", 3, 6) if r else dots(4, .022, .15, .3, .5, "#ffe28a", 3, 5))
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
def bed(c):
    """A raised bed: a frame of planks, three raked rows."""
    g = slab(rounded(.78, .7, .06, 1), .08, dark(c, .12), r=0)
    for s in (-1, 1): g += box(.84, .055, .115, W, .012).move(0, s * .36) + box(.055, .7, .105, light(W, .1), .012).move(s * .4, 0)
    for y in (-.21, 0, .21): g += ball(.5, light(c, .1), 8, 4, squash=.5).scale(.7, .17, .2).move(0, y, .055)
    return g
CROPS["soil"] = lambda: bed(SOIL)
CROPS["wet"] = lambda: bed(WET)
CROPS["log"] = lambda: tube([(-.38, 0, .11), (.38, 0, .11)], .13, W2, 10) + join(*(cyl(.11, .012, "#ffdcb0", 10, bevel=0).turn(y=s * pi / 2).move(s * .38, 0, .11) for s in (-1, 1))) + ball(.09, L2, 7, squash=.35).move(-.2, -.02, .23)


# ---- what comes with a field: a low painted edge, a landmark at the back that says what grows here, and its crates. It looks finished before anything is planted.
SX, SY = -1.86, -1.55                                       # the little sign, front left
BY = 1.5                                                    # the middle of the landmark
def tools(x=1.68, y=1.35):
    can = lathe([(.11, 0), (.12, .2), (.09, .22)], p["roof5"], 12, soft=40) + tube([(.1, 0, .05), (.22, 0, .16), (.27, 0, .24)], [.025, .02, .035], p["roof5"], 6) + tube([(-.1, 0, .06), (-.2, 0, .14), (-.08, 0, .26)], .016, p["roof5"], 5)
    return can.move(x, y)
def sign(c, icon): return cyl(.03, .62, W2, 6) + (panel(rounded(.44, .36, .08, 3), .045, light(c, .55), r=.012) + icon.move(0, -.046)).move(0, -.03, .62)
def disc(r, c, n=12, x=0, z=0): return panel(circle(r, n, x, z), .015, c, r=0)
def posy(x, y, cs, n=5, r=.075, z=.02):
    """A low cushion of flowers for a corner."""
    g = ball(.17, L1, 8, 5, squash=.7).mat("leaf").move(x, y, z - .02)
    for i in range(n): a = i * 2.4; d = .13 * (i / n) ** .5; g += (ball(r, cs[i % len(cs)], 7, 4, squash=.5) + ball(r * .45, p["gold"], 5, 3).move(0, 0, r * .5)).turn(x=.7).move(x + cos(a) * d, y + sin(a) * d - .04, z + .15 - d * .3)
    return g
def edge(c, c2, cs=None):
    g = box(3.5, .09, .17, c, .03).move(0, -1.6, .0)
    for s in (-1, 1): g += box(.09, 2.9, .13, T, .025).move(s * 1.92, 0, .0) + cyl(.075, .32, c, 8, bevel=.015).move(s * 1.83, -1.57) + ball(.095, c2, 9, 6).move(s * 1.83, -1.57, .29) + cyl(.065, .3, c, 8, bevel=.015).move(s * 1.88, 1.42) + ball(.085, c2, 9, 6).move(s * 1.88, 1.42, .27)
    if cs: g += posy(1.6, -1.42, cs) + posy(1.9, .1, cs, 4)
    return g
def stall(c, goods, w=2.7):
    """A market stall: a counter full of the harvest under a striped awning."""
    g = box(w, .5, .5, c, .04).grad(dark(c, .15), c, 0, .45).move(0, BY) + box(w + .14, .64, .07, T, .025).move(0, BY, .5)
    for i in range(5): g += box(w / 5 - .1, .03, .28, light(c, .3), .02).move(-w / 2 + w / 5 * (i + .5), BY - .26, .12)
    for s in (-1, 1): g += cyl(.04, 1.0, W, 7).move(s * (w / 2 - .06), BY - .2, .5) + cyl(.04, 1.2, W, 7).move(s * (w / 2 - .06), BY + .24, .5)
    g += awning(w + .3, .95, .3, (c, T), stripes=9, hem=.17).move(0, BY + .36, 1.74)
    for i, q in enumerate(goods): g += q.move(-w / 2 + w / len(goods) * (i + .5), BY - .08, .57)
    return g
def tray(f, w=.46):
    return box(w, .36, .13, W2, .02) + box(w - .06, .3, .02, W, 0).move(0, 0, .125) + join(*(f().move(x, y, .13) for x, y in ((-.13, -.07), (.02, .07), (.13, -.06), (-.1, .1), (.13, .1))))
def ripe(id, k=.5): return lambda: CROPS[id + "_ready"]().scale(k)
def fruit(c, r=.075, top=None): return lambda: ball(r, c, 9, 6) + (ball(r * .35, top, 5, 3).move(0, 0, r * 1.8) if top else Geo())
def hut(w, d, h, wall, roof, rise=.55, over=.18, door_c=None, rows=3, win=True, tile=.42):
    """A small house at the back of a raft, its door to the beds."""
    g = box(w + .1, d + .1, .1, p["stone"], .03) + box(w, d, h, wall, .05).grad(dark(wall, .12), light(wall, .12), 0, h) + (gable(w - .02, d, h, rise, wall, over=over) if False else Geo())
    g += door(p, .5, .82, door_c or p["door"] if "door" in p else door_c, steps=0).move(0, -d / 2, .06)
    if win:
        for s in (-1, 1): g += window(p, .36, .36, style="square", sill=False).move(s * w * .32, -d / 2, .42)
    return g + gable_roof(w, d, rise, roof, over=over, ends=.12, rows=rows, tile=tile, trim=T).move(0, 0, h)
def lantern(c, h=1.15): return cyl(.035, h, W2, 6) + cyl(.09, .03, c, 8).move(0, 0, h) + cyl(.06, .15, p["glass"], 7, bevel=0).mat("glow").move(0, 0, h + .03) + lathe([(.14, 0), (.1, .05), (0, .13)], c, 8, soft=30).move(0, 0, h + .18)


def f_garden():
    g = edge("#e5564f", L1, ["#ffd45c", "#ffffff"]) + tools(1.72, .95) + sign(p["roof"], disc(.09, "#f0604f") + disc(.04, L1, 6, 0, .09)).move(SX, SY)
    s = cyl(.03, 1.05, W, 6) + tube([(-.32, 0, .8), (.32, 0, .8)], .026, W, 6) + soft_shirt().scale(.84) + ball(.15, STRAWC, 10).move(0, 0, 1.0) + lathe([(.27, 1.2), (.14, 1.25), (.12, 1.37), (0, 1.4)], p["roof2"], 14) + ball(.016, p["ink"], 5).move(-.05, -.14, 1.14) + ball(.016, p["ink"], 5).move(.05, -.14, 1.14)
    return g + stall("#e5564f", [tray(fruit("#f0604f", .08, L1)), tray(fruit("#8fd07a", .085)), tray(fruit("#ff9a3d", .09, LD)), tray(fruit("#f0604f", .08, L1)), tray(fruit("#a6dc7c", .085))], 2.55).move(-.22, .12) + s.move(1.62, 1.5)
STRAWC = "#ffd99a"
def soft_shirt(): return box(.36, .16, .42, p["cloth"], .06).move(0, 0, .62) + box(.8, .13, .15, p["cloth"], .05).move(0, 0, .85)
PINKS = ["#ff8fae", "#ffd45c", "#ffffff", "#c9a6f0", "#ff9d6a"]
def f_flowers():
    """The big arch of flowers, and pots of them on both sides."""
    g = edge("#b79be8", "#ff8fae", PINKS[:3]) + sign(p["roof2"], panel(flower_outline(.12, 5, 4), .015, "#ff8fae", r=0) + disc(.04, p["gold"])).move(SX, SY); k = np.random.default_rng(4)
    A = [(1.25 * cos(t), BY, .35 + 1.3 * sin(t)) for t in np.linspace(0, pi, 21)]; path = [(1.25, BY, 0)] + A + [(-1.25, BY, 0)]
    g += tube(path, .055, T, 6, steps=30) + _crown([(x, y, z, .19 + .03 * (i % 3)) for i, (x, y, z) in enumerate(A)] + [(s * 1.27, BY, .2, .2) for s in (-1, 1)], LD, L1, L2, detail=.13, tris=620, smooth=2)
    for i in range(34):
        t = pi * (i + .5) / 34; r = 1.27 + (.17 if i % 3 == 0 else -.13 if i % 3 == 1 else .02); c = PINKS[(i * 2) % 5]; q = .095 + .02 * (i % 2)
        g += bloom_(c, q).turn(x=pi / 2 - .15).move(r * cos(t), BY - (.25 if i % 3 == 2 else .2), .35 + (r + .05) * sin(t))
    # a bench of flower pots under it
    g += box(1.75, .4, .4, "#c9b3f0", .04).grad("#a98be0", "#d3c0f5", 0, .4).move(0, BY) + box(1.9, .5, .06, T, .025).move(0, BY, .4)
    for i, c in enumerate(["#ffb02e", "#ff8fae", "#fff3f6", "#ffcf4a", "#c58af0"]): g += (lathe([(.075, 0), (.1, .15), (.085, .15)], [p["roof3"], T][i % 2], 9, soft=30) + ball(.12, L1, 7, 5, squash=.7).mat("leaf").move(0, 0, .12) + join(*(bloom_(c, .07).turn(x=.8).move(.075 * cos(a), .06 * sin(a) - .03, .28 + .03 * (j % 2)) for j, a in enumerate((0, 1.6, 3.1, 4.7))))).move(-.7 + .35 * i, BY - .03, .46)
    for s in (-1, 1): g += posy(s * 1.62, BY + .02, PINKS[1:], 7, .085)
    return g
def bloom_(c, r):
    """Five round petals and a golden middle, looking up."""
    return join(*(ball(r * .56, c if i % 2 else light(c, .15), 6, 2, squash=.55).move(cos(tau * i / 5) * r * .62, sin(tau * i / 5) * r * .62) for i in range(5))) + ball(r * .4, p["gold"], 5, 3, squash=.7).move(0, 0, r * .28)
def f_berries():
    g = edge("#d9417f", "#5a72d8", ["#ffffff", "#ffb9d0"]) + sign(p["cloth"], disc(.075, "#5a72d8", 12, -.05) + disc(.07, "#f2495f", 12, .07, -.02)).move(SX, SY) + tools(1.72, .95)
    def straw(): return lathe([(0, 0), (.055, .07), (.05, .11), (0, .125)], "#f2495f", 7, soft=60) + ball(.03, L1, 5, 3, squash=.5).move(0, 0, .11)
    b = lathe([(.15, 0), (.2, .15), (.18, .17), (.15, .1), (0, .1)], W, 12, soft=40) + tube([(-.18, 0, .15), (-.12, 0, .36), (.12, 0, .36), (.18, 0, .15)], .016, W2, 5, steps=8) + dots(8, .045, .1, .15, .2, "#f2495f", 1, 6)
    return g + stall("#d9417f", [tray(straw), tray(fruit("#5a72d8", .062)), tray(straw), tray(fruit("#5a72d8", .062)), tray(straw)]).move(0, .12) + b.move(-1.72, 1.12)
def f_mushrooms():
    """A toadstool to live in, between two dark bushes."""
    g = edge("#c4643f", LD, ["#ffffff", "#ffd9a0"]) + sign(p["roof2"], shroom("#f2707f", .1, .16, True).scale(1, .3, 1).move(0, 0, -.08)).move(SX, SY)
    h = lathe([(.46, 0), (.4, .4), (.36, .8)], "#fff0dc", 16, soft=70) + door(p, .4, .66, W2, steps=0).move(0, -.43, 0) + cyl(.065, .03, p["glass"], 9, bevel=0).mat("glow").turn(x=pi / 2).move(.24, -.35, .52)
    h += lathe([(.3, .72), (.98, .66), (1.06, .74), (.98, .95), (.66, 1.24), (.28, 1.4), (0, 1.43)], "#ea4d4d", 24, soft=70) + lathe([(.36, .725), (.97, .655)], "#ffe3cf", 24, soft=60)
    for a, z in ((0, 1.41), (-.5, 1.2), (-1.6, 1.13), (-2.6, 1.2), (-1.05, .98), (-2.1, .97), (-.15, .95), (-3.0, .95), (.9, 1.2), (2.2, 1.2)): r = np.interp(z, [.74, .95, 1.24, 1.4, 1.43], [1.06, .98, .66, .28, 0]); g_ = ball(.12 if z > 1 else .09, "#fff6ec", 8, 4, squash=.4); h += g_.turn(x=(1 - min(1, (1.45 - z) * 1.6)) * 0 + .9 * min(1, (1.45 - z) * 2.4)).turn(z=a + pi / 2).move(cos(a) * r * .97, sin(a) * r * .97, z - .015)
    g += h.move(0, BY + .02) + bush(p, 3, .5).move(-1.45, BY + .1) + bush(p, 6, .46).move(1.48, BY + .1)
    for x, r, c in ((-.78, .1, "#ffb45c"), (-.98, .07, "#ffb45c"), (.82, .09, "#ea4d4d"), (1.0, .065, "#ea4d4d")): g += shroom(c, r, r * 2.4, True).move(x, BY - .34)
    return g
def f_pond():
    """A red bridge over the far end, two lanterns, stones all round."""
    o = rounded(3.42, 2.8, .7, 6); g = slab(rounded(3.5, 2.9, .75, 6), .1, p["sand"], r=.05) + slab(o, .02, p["water"], r=0).move(0, 0, .095).mat("gloss")
    for i in range(16): a = tau * i / 16; k = 1 + .02 * sin(i * 5); g += rock(p, i, .15 + .05 * sin(i * 2.3)).move(cos(a) * 1.82 * k * (1 if abs(cos(a)) > .6 else 1.02), sin(a) * 1.5 * k, .02) if not .3 < sin(a) < .99 or abs(cos(a)) > .8 else Geo()
    R = "#e2503f"; f = lambda x: .12 + .42 * (1 - (x / 1.45) ** 2)
    X = np.linspace(-1.45, 1.45, 12)
    for a, b in zip(X[:-1], X[1:]): m = (a + b) / 2; g += box(.25, .74, .06, light(W, .12) if int(m * 9) % 2 else W, .015).turn(y=-atan2_(f(b) - f(a), b - a)).move(m, BY - .1, f(m))
    for y in (-.47, .27):
        g += tube([(x, BY + y, f(x) + .4) for x in X], .032, R, 6, steps=14) + tube([(x, BY + y, f(x) + .2) for x in X], .02, R, 5, steps=14)
        for x in np.linspace(-1.35, 1.35, 6): g += cyl(.032, .5, R, 6).move(x, BY + y, f(x) - .02) + ball(.05, p["gold"], 7, 5).move(x, BY + y, f(x) + .46)
    for s in (-1, 1): g += lantern("#2f8f9a").move(s * 1.82, .95)
    return g + reeds(p, 1, 6, .7).move(-1.5, .55, .08) + reeds(p, 4, 5, .6).move(1.5, .35, .08) + lily(p, 1, .2).move(1.25, -.95, .12) + lily(p, 3, .17).move(-1.35, -.35, .12) + sign(p["roof5"], disc(.07, p["roof4"], 10, .02) + panel([(-.14, .06), (-.14, -.06), (-.04, 0)], .015, p["roof4"], r=0)).move(SX, SY)
def atan2_(a, b): return float(np.arctan2(a, b))
def f_agave():
    """An adobe house with a teal edge, a tall cactus on each side."""
    A = "#e58a56"; g = slab(rounded(3.5, 2.9, .4, 5), .03, p["sand"], r=.02) + edge("#f0953f", "#2f8f9a")
    h = box(1.9, .78, .95, A, .1).grad(dark(A, .14), light(A, .14), 0, .95) + box(2.06, .94, .17, "#2f8f9a", .05).move(0, 0, .9) + box(.8, .7, .16, "#f3a273", .05).move(.1, 0, 1.05) + door(p, .46, .72, W2, steps=0).move(0, -.39)
    for s in (-1, 1): h += window(p, .34, .34, style="square", frame="#2f8f9a", sill=False).move(s * .64, -.39, .36)
    for i in range(5): h += cyl(.03, .12, W2, 6).turn(x=pi / 2).move(-.72 + i * .36, -.42, .84)
    g += h.move(0, BY) + cactus(p, 2, 1.45).move(-1.5, BY - .02) + cactus(p, 5, 1.15).move(1.5, BY) + rock(p, 3, .22).move(-1.78, .75) + rock(p, 8, .16).move(-1.6, .98) + rock(p, 5, .2).move(1.75, .85)
    pot = lathe([(.1, 0), (.15, .14), (.11, .25), (.13, .28), (.1, .27)], "#2f8f9a", 10, soft=50)
    return g + pot.move(.42, BY - .56) + ball(.1, "#ff7f9f", 7, 5).move(.42, BY - .56, .25) + sign(p["roof4"], panel([(-.03, -.1), (.03, -.1), (.1, .06), (.03, 0), (0, .12), (-.03, 0), (-.1, .06)], .015, "#5fae92", r=0)).move(SX, SY)
def f_milpa():
    """The granary: two round towers with thatched hats, corn over the door."""
    C, Y = "#f2c394", "#f2b83c"; g = edge("#f2b83c", "#d9653f", ["#ffcf4a", "#ff9d6a"]) + sign(p["gold"], panel(rounded(.1, .22, .05, 4), .015, "#ffc93c", r=0)).move(SX, SY)
    h = box(1.7, .7, .85, C, .06).grad(dark(C, .12), light(C, .12), 0, .8) + box(1.8, .84, .16, light(C, .1), .06).move(0, 0, .8) + door(p, .46, .7, W2, steps=0).move(0, -.35)
    for s in (-1, 1):
        h += window(p, .3, .32, style="square", sill=False).move(s * .48, -.35, .34) + cyl(.4, .98, "#d9653f", 14, bevel=.03).grad("#b94f30", "#e47a52", 0, .9).move(s * 1.05, 0)
        for j, (r, z) in enumerate(((.6, .92), (.44, 1.14), (.26, 1.36))): h += lathe([(r * .7, z + .03), (r, z), (r * .97, z + .05), (r * .42 if j < 2 else 0, z + .34)], [Y, light(Y, .15), Y][j], 14, soft=30).move(s * 1.05, 0)
        h += ball(.06, "#d9653f", 7).move(s * 1.05, 0, 1.68)
    def cob(k=1): return ball(.06 * k, "#ffd24a", 7, 6).scale(1, 1, 2.2) + join(*(leaf(.2 * k, .07 * k, L2, droop=.3).turn(y=-1.0).turn(z=a) for a in (0, 2.1, 4.2)))
    for x in (-.14, 0, .14): h += cob(.9).turn(x=pi).move(x, -.45, 1.04)
    c = lathe([(.24, 0), (.29, .3), (.25, .32), (.2, .2), (0, .2)], W, 12, soft=30) + join(*(cob(.9).turn(x=.5 * cos(a), y=.5 * sin(a)).move(cos(a) * .1, sin(a) * .1, .2) for a in (0, 1.3, 2.6, 3.9, 5.1)))
    return g + h.move(0, BY + .02) + c.move(1.68, .98)
def f_greenhouse():
    """A glass house across the back, with its door open to the beds."""
    G, B = "#2f9f86", "#cfeeea"; g = edge("#7fcfbb", G, ["#ffffff", "#ffb9d0"]) + sign(p["roof3"], panel(rounded(.1, .16, .05, 4), .015, "#7dc56e", r=0) + disc(.03, "#e5533d", 7, 0, .1)).move(SX, SY)
    w, d, h, r = 2.9, .8, .85, .55; h_ = Geo()
    h_ += box(w + .08, d + .08, .2, p["stone"], .04)
    n = 6; X = np.linspace(-w / 2, w / 2, n + 1)
    for i in range(n):
        a, b = X[i] + .02, X[i + 1] - .02; c = B if i % 2 else "#a8dfe6"
        if i not in (2, 3): h_ += box(b - a, .04, h - .2, c, .01).mat("gloss").move((a + b) / 2, -d / 2, .2)
        h_ += box(b - a, .04, h - .2, c, .01).mat("gloss").move((a + b) / 2, d / 2, .2)
        for s in (-1, 1): h_ += sheet([[(x, s * d / 2, h) for x in (a, b)], [(x, 0, h + r) for x in (a, b)]], c, two=True).mat("gloss")
    for s in (-1, 1): h_ += sheet([[(s * w / 2, y, z) for y, z in q] for q in (((-d / 2, .2), (d / 2, .2)), ((-d / 2, h), (d / 2, h)), ((0, h + r), (0, h + r)))], B, two=True).mat("gloss")
    for x in X: h_ += tube([(x, -d / 2 - .01, 0), (x, -d / 2 - .01, h), (x, 0, h + r + .02), (x, d / 2 + .01, h), (x, d / 2 + .01, 0)], .026, T, 5, steps=1, caps=False) if False else join(*(tube([q0, q1], .028, T, 5, caps=False) for q0, q1 in zip([(x, -d / 2, 0), (x, -d / 2, h), (x, 0, h + r)], [(x, -d / 2, h), (x, 0, h + r), (x, d / 2, h)])))
    h_ += tube([(-w / 2 - .06, 0, h + r + .02), (w / 2 + .06, 0, h + r + .02)], .05, G, 6) + tube([(-w / 2, -d / 2, h), (w / 2, -d / 2, h)], .035, T, 5) + door(p, .62, h - .06, G, steps=0, glass=True).move(0, -d / 2 - .02, .02)
    for x in (-1.15, -.72, .72, 1.15): h_ += lathe([(.07, 0), (.09, .12)], p["roof3"], 8).move(x, -d / 2 - .16, 0) + ball(.13, L1 if x > 0 else L2, 7, 5).mat("leaf").move(x, -d / 2 - .16, .1) + ball(.04, "#e5533d", 6).move(x + .05, -d / 2 - .27, .2)
    return g + h_.move(0, BY + .02) + tools(1.72, .95)
def f_orchard():
    """A little barn with a green roof, a ladder, and apples in crates."""
    g = edge("#3f9f5f", "#f5b93c", ["#ffffff", "#ffd3dc"]) + sign(p["roof3"], disc(.085, "#ee5a5a", 12, 0, -.01) + panel([(0, .07), (.08, .1), (.05, .13)], .015, L1, r=0)).move(SX, SY)
    h = hut(1.75, .8, .8, "#ffe2b8", ["#3f9f5f", "#4faf6c", "#368a53"], .55, door_c="#a9693f") + (ball(.12, "#ee5a5a", 10, 7) + leaf(.12, .07, L2).move(0, 0, .22)).move(0, -.55, .98)
    lad = join(*(tube([(s * .17, -.2, 0), (s * .11, .12, 1.15)], .028, W, 6) for s in (-1, 1)), *(box(.32 - .11 * t, .04, .035, W, .01).move(0, -.2 + .32 * t, 1.15 * t) for t in (.14, .32, .5, .68, .86)))
    cr = crate(p, .5, .28); g += lad.move(-1.3, BY - .2)
    for x, y, c in ((1.42, BY + .1, "#ee5a5a"), (1.55, BY - .42, "#ff9f3d")): g += cr.copy().move(x, y) + dots(8, .075, .14, .25, .3, c, 2, 7).move(x, y)
    return g + h.move(0, BY + .06)
def f_cacao():
    """The drying house: a dark roof with a chimney, beans in the sun in front of it."""
    g = edge("#6d4138", "#f3a58c", ["#fff3c0", "#ffffff"]) + sign(p["roof"], panel(circle(.07, 14, ry=.12), .015, "#e8823f", r=0)).move(SX, SY)
    h = hut(1.85, .8, .8, "#e59a7c", ["#6d4138", "#7d4d42", "#5f3730"], .55, door_c="#6d4138") + cyl(.11, .5, "#6d4138", 9, bevel=.02).move(.55, .1, 1.2) + cyl(.15, .12, "#e2734f", 9, bevel=.03).move(.55, .1, 1.66) + awning(.95, .36, .14, ("#6d4138", T), stripes=5, hem=.1).move(0, -.4, .98)
    pod = lambda c: ball(.07, c, 8, 6).scale(1, 1, 1.7)
    g += h.move(-.1, BY + .06) + crate(p, .5, .28).move(1.5, BY) + join(*(pod(["#e8823f", "#d95a4a", "#f2b83c"][i % 3]).turn(x=1.2, z=i).move(1.5 + .13 * cos(i * 2.4), BY + .1 * sin(i * 2.4), .3) for i in range(6)))
    pole = cyl(.035, 1.25, W2, 6) + join(*(leaf(.2, .1, L1 if i % 2 else L2, droop=.4).turn(y=-.35).turn(z=i * 1.5).move(0, 0, .15 + i * .12) for i in range(9))) + flower("#fff3c0", .08, h=0).turn(x=1.2).move(0, -.08, 1.0)
    return g + pole.copy().scale(.85).move(-1.66, BY - .3) + pole.move(-1.42, BY + .05)


def part(k, back):
    """A field in two: farm_<key> lies flat, mark_<key> is the landmark. Only that one steps aside when it hides somebody."""
    g = dict(globals())["f_" + k](); q = g.P[g.T]; m = (q[..., 1].mean(1) > .84) & (q[..., 2].max(1) > .14); t = g.T[m if back else ~m]; u, i = np.unique(t, return_inverse=True)
    return Geo(g.P[u], g.N[u], g.C[u], i.reshape(-1, 3), g.M[m if back else ~m])
FARMS = {k[2:]: (lambda k: lambda: part(k, False))(k[2:]) for k in dict(globals()) if k.startswith("f_")}
MARKS = {k: (lambda k: lambda: part(k, True))(k) for k in FARMS}
def sprinkler(k):
    c = [p["roof5"], p["gold"]][k > 3]; return cyl(.03, .5, p["metal"], 7) + lathe([(.12, 0), (.13, .05), (.04, .08)], p["metal"], 12) + ball(.07, c, 9).move(0, 0, .52) + tube([(-.17, 0, .55), (.17, 0, .55)], .022, c, 6) + ball(.03, T, 6).move(-.18, 0, .55) + ball(.03, T, 6).move(.18, 0, .55)
FARMS["sprinkler"] = lambda: sprinkler(3)
FARMS["sprinkler7"] = lambda: sprinkler(7)
