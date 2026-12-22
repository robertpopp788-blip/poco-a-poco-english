"""Everything you can put on your island. Each stands on z = 0, faces -y and keeps inside v90's footprint (radius r in the catalog)."""
from math import cos, pi, sin, tau

import numpy as np

from geo import *
from fields import L1, L2, bloom_, orb
from palette import COZY as p
from parts import *
from plants import *
from props import *

W, W2, T = p["wood"], p["wood2"], p["trim"]
STRAW = "#ffd58a"


def heart(s=.2):
    a = np.linspace(0, tau, 20, endpoint=False)
    return [(s * .062 * 16 * sin(t) ** 3, s * .062 * (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t))) for t in a][::-1]


def bloomy(n, R, r, seed=0, z=0, up=False):
    """n flower heads scattered in a disc."""
    g = Geo(); rng = np.random.default_rng(seed)
    for i in range(n):
        a, k = i * 2.4, R * ((i + .5) / n) ** .5
        g += flower(p["petals"][int(rng.integers(5))], r * rng.uniform(.85, 1.15), h=0).move(cos(a) * k, sin(a) * k, z + rng.uniform(0, .03))
    return g


def pen(w, d, c=T, gate=.8, h=.62, sides="nesw"):
    """A picket pen, open at the gate in front."""
    g = Geo()
    if "n" in sides: g += fence(p, w, h, c).move(0, d / 2)
    for k, s in (("w", -1), ("e", 1)):
        if k in sides: g += fence(p, d, h, c).turn(z=pi / 2).move(s * w / 2, 0)
    if "s" in sides:
        L = (w - gate) / 2
        for s in (-1, 1): g += fence(p, L, h, c).move(s * (gate / 2 + L / 2), -d / 2)
    return g


def hut(w, d, h, rise, wall, roof, over=.2, ends=.18, rows=4, tile=.42, side=False):
    g = walls(w, d, h, wall, p["foot"], foot_h=.16, r=.06) + gable(w, d, h, rise, wall, over=over, sag=.05) + gable_roof(w, d, rise, [roof, light(roof, .2)], over=over, ends=ends, rows=rows, tile=tile, sag=.05, z=h)
    return g.turn(z=pi / 2) if side else g


def straw(r=.4, seed=0):
    return lathe([(r, 0), (r * .8, .1), (r * .35, .15), (0, .16)], STRAW, 12, soft=60).grad(dark(STRAW, .15), light(STRAW, .2), 0, .15)


def trough(w=.6, c=W, fill=STRAW):
    return box(w, .24, .18, c, .03, floor=True).move(0, 0, .04) + box(w - .1, .15, .04, fill, .015).move(0, 0, .2)


# ---- cosy
def t_bench(): return bench(p, c=light(W, .15))
def t_picnic():
    g = Geo(); c1, c2 = p["cloth"], p["cloth2"]; s = 1.44 / 6
    for i in range(6):
        for j in range(6): g += box(s, s, .025, c1 if (i + j) % 2 else (c2 if i % 2 else mix(c1, c2, .5)), 0, floor=True).move((i - 2.5) * s, (j - 2.5) * s)
    b = lathe([(.2, 0), (.25, .2), (.23, .22), (.2, .2)], W, 14, squash=.72) + ring(.25, .025, W2, 14, 5).scale(1, .72, 1).move(0, 0, .2) + tube([(-.24, 0, .2), (-.16, 0, .42), (.16, 0, .42), (.24, 0, .2)], .025, W2, 6, steps=8) + slab(circle(.21, 14, ry=.15), .03, c2, r=.01).move(0, 0, .2)
    g += b.move(-.35, .35, .02)
    for x, y, c in ((.32, .2, p["roof3"]), (-.1, -.38, p["roof2"])): g += lathe([(.05, 0), (.15, .03), (.14, .035), (0, .02)], c, 14).move(x, y, .025)
    g += ball(.055, "#e8536b", 8).move(.3, .2, .09) + ball(.05, "#f7b13c", 8).move(.38, .16, .085) + (lathe([(0, .06), (.12, .05), (.12, 0), (0, 0)], "#f0c27a", 12)).move(-.1, -.38, .04)
    return g + lathe([(.05, 0), (.06, .16), (.025, .22), (.025, .28)], "#ffb36b", 10).move(.5, -.25, .02)
def t_lantern():
    g = box(.3, .3, .1, p["stone2"], .04) + cyl(.045, 1.0, p["ink"], 8).move(0, 0, .08) + tube([(0, 0, 1.05), (0, 0, 1.3), (.1, 0, 1.4), (.24, 0, 1.34)], .025, p["ink"], 6)
    return g + (box(.2, .2, .26, p["glass"], .04).mat("glow") + lathe([(.2, .26), (.1, .36), (0, .4)], p["roof"], 10, soft=20) + box(.24, .24, .03, p["ink"], .01)).move(.24, 0, .92)
def t_banner():
    g = Geo()
    for x in (-.92, .92): g += cyl(.05, 1.75, T, 8).move(x, 0) + ball(.09, p["gold"], 8).move(x, 0, 1.78) + lathe([(.17, 0), (.15, .1), (.06, .14)], p["stone2"], 10).move(x, 0)
    f = lambda x: 1.62 - .22 * (1 - (x / .92) ** 2); g += tube([(x, 0, f(x)) for x in np.linspace(-.92, .92, 9)], .012, p["ink"], 4)
    for i in range(5):
        x = -.72 + i * .36; c = [p["cloth"], p["gold"], p["roof3"], p["roof2"], p["roof4"]][i]
        o = [(-.15, 0), (-.15, -.3)] + [(-.15 + .05 * k, -.3 - (.05 if k % 2 else 0)) for k in range(1, 6)] + [(.15, -.3), (.15, 0)]
        g += panel(o, .012, c, r=0, both=True).move(x, 0, f(x) - .01) + panel(flower_outline(.07, 5, 3), .018, light(c, .6), r=0, both=True).move(x, 0, f(x) - .15)
    return g
def t_umbrella():
    return parasol(p, 1.0, 2.05) + box(.62, 1.5, .05, light(p["cloth"], .4), .02).turn(z=.25).move(.42, -.2) + box(.5, .28, .1, T, .04).turn(z=.25).move(.27, .4, .04)
def t_campfire():
    g = Geo()
    for i in range(8): a = tau * i / 8; g += rock(p, i, .15).move(cos(a) * .44, sin(a) * .44, .02)
    for i in range(4): a = tau * i / 4 + .3; g += tube([(cos(a) * .32, sin(a) * .32, .05), (cos(a) * -.05, sin(a) * -.05, .32)], .06, W2, 7)
    fl = lathe([(.0, 0), (.2, .06), (.23, .18), (.14, .4), (0, .66)], "#ffb04f", 9, soft=70, close=False) + lathe([(0, .02), (.12, .1), (.12, .2), (0, .42)], "#ffe28a", 8, close=False).move(.02, -.13)
    g += fl.mat("glow").move(0, 0, .1)
    for a in (2.6, -.4): g += (tube([(-.36, 0, .13), (.36, 0, .13)], .13, W, 9) + cyl(.1, .01, "#ffdcb0", 9, bevel=0).turn(y=pi / 2).move(.36, 0, .13)).turn(z=a + pi / 2).move(cos(a) * .68, sin(a) * .68)
    return g
def t_hammock():
    g = Geo()
    for s in (-1, 1): g += tube([(s * 1.12, 0, 0), (s * 1.02, 0, 1.4)], [.09, .07], W, 9) + ball(.09, p["gold"], 8).move(s * 1.02, 0, 1.44) + tube([(s * 1.03, 0, 1.24), (s * .78, 0, .92)], .018, p["cloth2"], 5)
    grid = []; n = 14
    for i in range(n + 1):
        t = i / n; x = -.8 + 1.6 * t; w = .13 + .29 * sin(pi * t) ** .7; z = .92 - .42 * sin(pi * t)
        grid.append([(x, w * k, z + .16 * k * k * sin(pi * t)) for k in (-1, -.5, 0, .5, 1)])
    for i in range(n): g += sheet([grid[i], grid[i + 1]], [p["cloth"], p["cloth2"], p["roof3"], p["cloth2"]][i % 4], two=True)
    return g + box(.32, .42, .1, light(p["roof2"], .3), .05).turn(y=.45).move(-.5, 0, .67)
def t_mailbox(): return mailbox(p)
def t_fountain():
    g = lathe([(1.02, 0), (1.05, .08), (1.0, .34), (1.05, .42), (.9, .42), (.86, .2), (0, .16)], p["stone"], 26, soft=30).grad(p["stone2"], p["stone"], 0, .3)
    g += cyl(.88, .02, p["water"], 24, bevel=0).move(0, 0, .31).mat("gloss") + lathe([(.24, .2), (.14, .4), (.12, .72), (.42, .9), (.46, .98), (.36, .98), (0, .93)], p["stone"], 18, soft=40) + cyl(.37, .02, p["water"], 18, bevel=0).move(0, 0, .95).mat("gloss")
    g += lathe([(.1, .95), (.07, 1.15), (.15, 1.24), (.06, 1.3), (0, 1.42)], p["stone"], 12, soft=50)
    for i in range(6): a = tau * i / 6; g += tube([(cos(a) * .4, sin(a) * .4, .97), (cos(a) * .56, sin(a) * .56, .86), (cos(a) * .64, sin(a) * .64, .33)], [.02, .028, .035], light(p["water"], .55), 5, steps=5, caps=False).mat("gloss")
    return g + lily(p, 1, .17).move(.6, -.35, .34)


# ---- fun
def t_kite():
    g = cyl(.035, .95, W, 8) + lathe([(.16, 0), (.12, .1), (.05, .14)], p["stone2"], 10) + orb(.05, p["gold"], 0, 0, .96, n=8); a, b, c, d, m = (0, -.52), (.36, .1), (0, .44), (-.36, .1), (0, .1); k = Geo()
    for q, col in (((a, b, m), p["gold"]), ((m, b, c), p["cloth"]), ((d, m, c), p["roof3"]), ((a, m, d), p["roof2"])): k += panel(list(q), .03, col, r=0, both=True)
    k += tube([(0, -.03, -.5), (0, -.03, .42)], .012, W, 4) + tube([(-.34, -.03, .1), (.34, -.03, .1)], .012, W, 4)
    tail = [(0, 0, 1.38), (.1, 0, 1.24), (.0, 0, 1.12), (.12, 0, .99), (.05, 0, .86)]
    g += k.turn(y=.0, x=-.12).move(0, 0, 1.88) + tube([(0, 0, .95), (-.14, -.02, 1.4), (0, -.02, 1.95)], .008, p["cloth2"], 4) + tube(tail, .01, p["ink"], 4)
    for i, q in enumerate(tail[1:]):
        for e in (-1, 1): g += lathe([(.012, 0), (.045, .075), (0, .085)], p["petals"][i], 6).turn(y=e * pi / 2).move(*q)
    return g
def t_swing():
    g = Geo()
    for s in (-1, 1):
        for y in (-.42, .42): g += tube([(s * .82, y, 0), (s * .66, 0, 1.75)], .06, p["roof3"], 8)
        g += tube([(s * .77, -.26, .66), (s * .77, .26, .66)], .04, p["roof3"], 6)
    g += tube([(-.84, 0, 1.76), (.84, 0, 1.76)], .07, T, 8)
    for x in (-.24, .24): g += tube([(x, 0, .5), (x, 0, 1.74)], .018, p["cloth2"], 5)
    return g + box(.62, .28, .06, W, .02).move(0, 0, .46)
def t_trampoline():
    g = ring(.92, .07, p["roof5"], 26, 7).move(0, 0, .5) + cyl(.84, .03, "#5b4a76", 24, bevel=0).move(0, 0, .47) + slab(flower_outline(.42, 6, 5), .01, p["cloth"], r=0).move(0, 0, .5)
    for i in range(16): a = tau * (i + .5) / 16; g += box(.1, .12, .07, [p["cloth"], p["gold"]][i % 2], .02).turn(z=a).move(cos(a) * .92, sin(a) * .92, .51)
    for i in range(6): a = tau * i / 6; g += cyl(.045, .48, p["metal"], 7).move(cos(a) * .88, sin(a) * .88)
    return g
def t_slide():
    g = Geo(); pts = spline([(0, .42, 1.3), (0, .1, 1.24), (0, -.35, .72), (0, -.75, .26), (0, -1.08, .2)], 12); c = p["gold"]
    for i in range(12):
        a, b = pts[i], pts[i + 1]; row = lambda q: [(-.27, q[1], q[2] + .16), (-.23, q[1], q[2]), (.23, q[1], q[2]), (.27, q[1], q[2] + .16)]
        g += sheet([row(a), row(b)], c, two=True)
    for s in (-1, 1): g += tube([(s * .27, q[1], q[2] + .17) for q in pts[::2]], .035, p["cloth"], 6) + tube([(s * .27, .98, 0), (s * .26, .55, 1.75)], .045, p["roof3"], 7) + tube([(s * .26, .4, 1.3), (s * .26, .42, 1.76)], .035, p["roof3"], 6)
    for i in range(5): g += box(.5, .1, .04, T, .015).move(0, .92 - .09 * i, .22 + .24 * i)
    return g + box(.56, .34, .06, W, .02).move(0, .52, 1.26) + tube([(-.26, -.42 + .0, 0), (-.24, -.4, .64)], .035, p["roof3"], 6) + tube([(.26, -.42, 0), (.24, -.4, .64)], .035, p["roof3"], 6)
def t_easel():
    g = Geo()
    for a, b in (((-.34, -.18, 0), (-.06, .02, 1.3)), ((.34, -.18, 0), (.06, .02, 1.3)), ((0, .42, 0), (0, .04, 1.25))): g += tube([a, b], .03, W, 6)
    g += (box(.72, .05, .56, T, .015) + panel(rounded(.62, .22, .02, 2, 0, .39), .01, "#bfe6f2", r=0).move(0, -.026) + panel(rounded(.62, .2, .02, 2, 0, .16), .012, p["grass2"], r=0).move(0, -.026) + panel(circle(.07, 12, .16, .4), .014, p["gold"], r=0).move(0, -.027)).turn(x=-.13).move(0, -.12, .56)
    return g + box(.66, .1, .04, W2, .01).move(0, -.13, .52) + lathe([(.06, 0), (.07, .14), (.055, .14), (.05, .02)], p["roof5"], 8).move(.42, -.25)
def t_telescope():
    g = Geo()
    for i in range(3): a = tau * i / 3 + pi / 6; g += tube([(cos(a) * .4, sin(a) * .4, 0), (0, 0, .84)], .032, W, 6)
    q = tube([(0, .4, 0), (0, -.1, 0)], .085, p["ink"], 12) + tube([(0, -.08, 0), (0, -.52, 0)], .115, p["roof5"], 14) + ring(.115, .02, p["gold"], 14, 5).turn(x=pi / 2).move(0, -.5) + ring(.09, .02, p["gold"], 12, 5).turn(x=pi / 2).move(0, .38) + cyl(.1, .01, p["pane"], 12, bevel=0).turn(x=pi / 2).move(0, -.515).mat("gloss")
    return g + ball(.08, p["gold"], 8).move(0, 0, .86) + q.turn(x=-.5).move(0, 0, 1.0)
def t_piano():
    c = p["roof2"]; g = box(1.4, .5, 1.05, c, .06).move(0, .2) + box(1.46, .58, .07, light(c, .3), .025).move(0, .2, 1.04) + box(1.36, .34, .1, c, .03).move(0, -.15, .55) + box(1.26, .26, .03, "#fffaf2", .01).move(0, -.17, .65)
    for i in range(17):
        if i % 7 not in (2, 6): g += box(.035, .15, .03, p["ink"], .008).move(-.56 + i * .07, -.11, .672)
    for s in (-1, 1): g += box(.09, .1, .56, c, .02).move(s * .6, -.24)
    g += box(.44, .03, .28, light(c, .75), .01).turn(x=-.2).move(0, -.02, .76) + slab(heart(.13), .02, p["cloth"], r=0).turn(x=pi / 2).move(-.45, -.06, .36 + .5)
    return g + stool(p, p["cloth"]).scale(.92).move(0, -.62)
def t_hottub():
    g = lathe([(1.12, 0), (1.18, .1), (1.18, .62), (1.12, .68), (.98, .68), (.96, .4), (0, .4)], W, 26, soft=30)
    for i in range(13): a = tau * i / 13; g += box(.02, .025, .56, W2, 0).turn(z=a).move(cos(a) * 1.185, sin(a) * 1.185, .06)
    for z in (.16, .52): g += ring(1.19, .028, p["metal"], 28, 5).move(0, 0, z)
    g += cyl(1.0, .02, p["water"], 24, bevel=0).move(0, 0, .57).mat("gloss")
    for i, (x, y, r) in enumerate(((.3, .2, .09), (-.35, .35, .07), (.1, -.4, .08), (-.4, -.2, .06), (.5, -.15, .06), (.0, .05, .05))): g += ball(r, "#ffffff", 8, squash=.5).move(x, y, .59)
    g += box(.66, .3, .26, W2, .04).move(0, -1.14)
    return g + (lathe([(.1, .03), (.13, .12), (0, .22)], p["gold"], 10) + ball(.075, p["gold"], 8).move(0, -.08, .23) + lathe([(.03, 0), (0, .06)], p["roof4"], 6).turn(x=pi / 2).move(0, -.14, .22)).move(-.55, .15, .56)


# ---- garden
def t_sunflower():
    g = tube([(0, 0, 0), (.03, 0, .5), (0, 0, 1.0)], .035, L1, 7) + join(*(leaf(.34, .2, L2, droop=.5).turn(y=-.5).turn(z=a).move(0, 0, z) for a, z in ((0, .3), (pi, .48)))) + leaves_(5, .2, .14)
    h = join(*(orb(.11, "#ffc93c" if i % 2 else "#ffb52e", cos(tau * i / 12) * .22, sin(tau * i / 12) * .22, 0, 1.3, .62, .35, 8, 5).turn(z=0) if False else orb(.12, "#ffc93c" if i % 2 else "#ffb02e", .21, 0, 0, 1.15, .55, .32, 8, 5).turn(z=tau * i / 12) for i in range(12))) + orb(.17, "#8a5a44", 0, 0, .03, 1, 1, .45, 14)
    h += join(*(orb(.016, "#ffe2ac", cos(i * 2.4) * .035 * i ** .5, sin(i * 2.4) * .035 * i ** .5, .1 - .0035 * i, n=5, m=4) for i in range(1, 10)))
    return g + h.turn(x=1.15).move(0, -.03, 1.08)
def leaves_(n, l, w): return join(*(leaf(l, w, L1 if i % 2 else L2, droop=.5).turn(y=-.35).turn(z=tau * i / n) for i in range(n)))
def t_flowerbed():
    g = box(1.2, .6, .26, "#69bfae", .05).grad("#4f9f92", "#7fd0be", 0, .26) + box(1.28, .68, .07, W, .025).move(0, 0, .22) + box(1.08, .48, .04, "#a9765f", .01).move(0, 0, .265); cs = ["#ff8fae", "#ffc93c", "#b79be8", "#ffffff", "#ff9d6a"]
    for i in range(9): x, y = -.46 + .115 * i, (.12 if i % 2 else -.12); h = .34 if i % 2 else .22; g += tube([(x, y, .28), (x, y, .28 + h)], .014, L1, 5) + bloom_(cs[(i * 3) % 5], .125).turn(x=.95).move(x, y - .02, .3 + h) + orb(.09, L2 if i % 2 else L1, x, y, .33, 1, 1, .8, 7)
    return g
def t_carrots():
    g = slab(rounded(1.5, 1.3, .2, 4), .1, "#a9765f", r=.05)
    for j in range(3):
        g += sweep([(-.17, .06), (-.1, .16), (.1, .16), (.17, .06)], -.66, .66, "#b7826a").move(0, -.42 + .42 * j)
        for i in range(4):
            x, y = -.48 + .32 * i, -.42 + .42 * j; g += lathe([(.075, 0), (.06, .07), (0, .09)], "#ff9f5a", 8).move(x, y, .15)
            for k in range(3): g += leaf(.22, .07, p["leaf2"], droop=.1).turn(y=-1.05).turn(z=tau * k / 3 + i).move(x, y, .2)
    return g
def t_cherry(): return tree(p, 3, 2.9, 1.1, "bloom")
def t_pond():
    g = slab(circle(1.18, 28, ry=1.02), .05, p["sand"], r=.03) + slab(circle(1.0, 26, ry=.84), .02, p["water"], r=0).move(0, 0, .045).mat("gloss")
    for i in range(9): a = tau * i / 9 + .2 * sin(i * 3); g += rock(p, i, .17 + .06 * sin(i * 2)).move(cos(a) * 1.14, sin(a) * .98, .02)
    return g + lily(p, 1, .22).move(.3, .2, .07) + lily(p, 2, .17, False).move(-.35, -.2, .07) + reeds(p, 1, 5, .7).move(-.72, .55, .03)
def t_windmill():
    g = lathe([(.62, 0), (.6, .2), (.4, 1.9), (.4, 1.95)], p["wall"], 18, soft=50, close=False).grad(mix(p["wall"], "#e2a9b0", .25), p["wall"], 0, 1.2) + lathe([(.68, 0), (.68, .2), (.6, .26)], p["foot"], 18) + cone_roof(.42, .62, [p["roof"], light(p["roof"], .2)], over=.16, rows=3, n=9, z=1.92, tip=ball(.07, p["gold"], 8))
    g += door(p, .5, .95, p["roof5"], steps=0, glass=False).move(0, -.55) + window(p, .3, .34, "round", sill=False).move(0, -.45, 1.2) + tube([(0, -.3, 1.78), (0, -.62, 1.74)], .05, W2, 7) + ball(.09, p["gold"], 8).move(0, -.64, 1.74)
    for i in range(4):
        s = tube([(0, 0, 0), (0, 0, 1.0)], .025, W2, 5) + panel(rounded(.26, .74, .05, 2, .15, .58), .02, p["cloth2"], r=.005, both=True)
        for z in (.32, .56, .8): s += box(.26, .03, .02, W, 0).move(.15, 0, z)
        g += s.turn(y=tau * i / 4 + .4).move(0, -.6, 1.74)
    return g


# ---- animals' homes. The animals themselves are small and still: they stand where they like it.
def t_coop():
    h = hut(1.05, .85, .8, .5, p["wall5"], p["roof"]).move(0, 0, .3) + box(1.15, .95, .08, W, .02).move(0, 0, .24)
    for x in (-.45, .45):
        for y in (-.34, .34): h += cyl(.05, .3, W2, 7).move(x, y)
    h += panel(arch(.34, .44, 8), .05, p["ink"], r=.01).move(-.12, -.43, .36) + ramp(.32, .62, .36, W).move(-.12, -.72) + panel(slab_o(.24, .2), .04, p["glass"], r=.01).mat("glow").move(.34, -.43, .66)
    return h.move(-.1, .42) + pen(2.3, 2.1, gate=.7) + straw(.3).move(.72, .3) + trough(.5).move(.62, -.55)
def t_duckhouse():
    g = hut(.95, .8, .62, .45, p["wall4"], p["roof5"]).move(-.35, .55) + panel(arch(.38, .42, 8), .05, p["ink"], r=.01).move(-.35, .14, .02)
    g += slab(circle(.98, 26, .1, -.35, ry=.66), .05, p["sand"], r=.03) + slab(circle(.82, 24, .1, -.35, ry=.52), .02, p["water"], r=0).move(0, 0, .045).mat("gloss") + lily(p, 1, .17).move(.55, -.5, .07) + reeds(p, 2, 5, .6).move(.75, .25)
    return g + rock(p, 2, .17).move(-.75, -.75) + rock(p, 5, .14).move(.95, -.75)
def t_hutch():
    g = hut(1.1, .7, .55, .36, W, p["roof3"]).move(0, .3, .26)
    for x in (-.48, .48):
        for y in (.02, .58): g += cyl(.05, .28, W2, 7).move(x, y)
    g += box(.5, .02, .4, p["ink"], .01).move(.22, -.06, .36) + panel(arch(.26, .34, 8), .04, p["ink"], r=.01).move(-.3, -.05, .34) + ramp(.24, .4, .3, W).move(-.3, -.26)
    for i in range(6): g += box(.018, .02, .4, T, 0).move(.0 + .09 * i, -.075, .36)
    return g + pen(1.7, .95, gate=.6, h=.42, sides="esw").move(0, -.42) + ((lathe([(0, 0), (.05, .16), (0, .24)], "#ff9f5a", 7)).turn(x=1.4)).move(.45, -.5, .06)
def t_sheeppen(): return pen(2.05, 2.05, gate=.7) + hut(1.15, .75, .85, .45, p["wall"], p["roof2"]).move(-.32, .55) + panel(arch(.55, .66, 8), .05, p["ink"], r=.01).move(-.32, .16, .02) + straw(.36).move(.6, .5)
def t_goatpen():
    g = pen(2.05, 2.05, c=W, gate=.7) + hut(.95, .8, .8, .45, p["wall2"], p["roof4"]).move(.4, .52) + panel(arch(.5, .62, 8), .05, p["ink"], r=.01).move(.4, .11, .02)
    return g + rock(p, 3, .34).move(-.55, .35) + rock(p, 7, .22).move(-.3, .7) + trough(.5).move(-.55, -.5)
def t_pigsty():
    g = pen(2.05, 2.05, c=p["stone2"], gate=.7, h=.5) + hut(1.05, .75, .72, .42, p["wall2"], p["roof"]).move(-.35, .55) + panel(arch(.55, .56, 8), .05, p["ink"], r=.01).move(-.35, .16, .02)
    return g + slab(circle(.44, 16, ry=.32), .03, "#a9765f", r=.02).move(.42, -.05) + slab(circle(.3, 14, ry=.2), .01, "#c08c74", r=0).move(.42, -.05, .03).mat("gloss") + trough(.5, p["metal"], "#ffb46b").move(-.55, -.5)
def t_barn():
    g = hut(1.5, 1.55, 1.15, .82, "#e2707f", p["roof2"], side=True, over=.18, rows=5).move(0, .22)
    f = -.54
    for x in (-.29, .29): g += box(.55, .06, .95, "#c9566b", .02).move(x, f, .02)
    for x in (-.29, .29): g += box(.55, .075, .06, T, .01).move(x, f, .1) + box(.55, .075, .06, T, .01).move(x, f, .86) + tube([(x - .24, f - .035, .14), (x + .24, f - .035, .88)], .028, T, 5)
    g += panel(circle(.17, 14, 0, 1.36), .05, T, r=.01).move(0, f + .02) + panel(circle(.12, 12, 0, 1.36), .07, p["glass"], r=0).mat("glow").move(0, f + .02)
    for x in (-.77, .77): g += box(.07, .07, 1.15, T, .01).move(x, f + .03)
    return g + straw(.32).move(.85, -.75) + trough(.55, p["metal"]).move(-.75, -.85)


def slab_o(w, h): return rounded(w, h, .05, 2, 0, h / 2)


# ---- the small animals (feet at 0, facing -y): big heads, short legs, a friendly look
def face(y, z, w, e=.026, cheek="#ff9fae", cw=1.75, cz=-.045, cy=.03):
    """Two shining eyes and a blush."""
    g = Geo()
    for s in (-1, 1): g += orb(e, p["ink"], s * w, y, z, .85, .6, 1.2, 9, 6) + orb(e * .36, "#ffffff", s * w - e * .25, y - e * .56, z + e * .5, n=5, m=4) + orb(e * 1.25, cheek, s * w * cw, y + cy, z + cz, 1.1, .5, .7, 8, 5)
    return g
def feet(c, pts, r=.04): return join(*(orb(r, c, x, y - r * .3, r * .62, 1, 1.35, .62, 8, 5) for x, y in pts))
def legs4(c, hoof, x, y0, y1, h, r): return join(*(cyl(r, h, c, 9, bevel=.01).move(s * x, y) + cyl(r * 1.1, h * .34, hoof, 9, bevel=.012).move(s * x, y) for s in (-1, 1) for y in (y0, y1)))
def a_chicken():
    C, R = "#fff6e8", "#f0607a"; g = orb(.17, C, 0, .05, .2, 1, 1.12, .95, 14).grad(dark(C, .12), C, .05, .25) + orb(.125, C, 0, -.08, .36, n=14) + orb(.12, C, 0, -.02, .28, n=10)
    for i, (y, z) in enumerate(((-.12, .485), (-.075, .5), (-.03, .48))): g += orb(.034, R, 0, y, z, .7, 1, 1.15, 8, 6)
    for s in (-1, 1): g += orb(.11, "#ffe9cf", s * .15, .07, .21, .35, 1.05, .72, 10).turn(x=0) + orb(.07, C, s * .045, .22, .31, .55, .8, 1.3, 8)
    g += orb(.075, C, 0, .235, .34, .5, .8, 1.35, 8) + lathe([(.038, 0), (0, .075)], p["gold"], 8).turn(x=pi / 2).move(0, -.19, .35) + orb(.024, R, 0, -.195, .305, .8, .7, 1.2, 7)
    return g + face(-.187, .385, .055, .021, cz=-.035) + feet("#f7a63c", ((-.06, -.02), (.06, -.02)), .042) + join(*(cyl(.013, .08, "#f7a63c", 6).move(s * .06, -.0) for s in (-1, 1)))
def a_duck():
    C, O = "#ffd95c", "#f58c3a"; g = orb(.17, C, 0, .05, .17, 1, 1.15, .88, 14).grad(dark(C, .12), light(C, .15), .02, .28) + orb(.13, light(C, .1), 0, -.07, .34, n=14)
    for s in (-1, 1): g += orb(.1, dark(C, .07), s * .155, .06, .19, .34, 1.15, .7, 10)
    g += orb(.06, C, 0, .235, .235, .9, 1, .6, 8).turn(x=0) + orb(.055, O, 0, -.205, .325, 1.25, .95, .42, 10) + orb(.03, C, .02, -.07, .475, .5, .6, 1.3, 6)
    return g + face(-.18, .375, .058, .022, cz=-.045) + feet(O, ((-.06, -.03), (.06, -.03)), .046)
def a_rabbit():
    C = "#eadccf"; g = orb(.14, C, 0, .08, .15, 1, 1.12, .95, 14).grad(dark(C, .1), C, .02, .2) + orb(.14, C, 0, -.06, .3, 1, .95, .92, 14)
    for s in (-1, 1): g += orb(.05, C, s * .06, -.03, .5, .72, .5, 2.4, 9) + orb(.036, "#ff9fae", s * .062, -.053, .5, .62, .3, 2.5, 8) + orb(.05, "#fff8f0", s * .035, -.175, .265, 1, .6, .75, 8)
    return g + orb(.06, "#ffffff", 0, .24, .17, n=9) + orb(.018, "#f0708c", 0, -.21, .29, 1.2, .7, .8, 6) + face(-.178, .325, .062, .023) + feet("#fff6ee", ((-.065, -.0), (.065, -.0), (-.1, .13), (.1, .13)), .05)
def a_sheep():
    F = "#e9c9a6"; k = [(0, .08, .33, .2)] + [(cos(a) * .15, .08 + sin(a) * .19, .32 + .06 * (i % 2), .115) for i, a in enumerate(np.linspace(0, tau, 9)[:-1])] + [(0, .02, .47, .12), (.08, .16, .46, .11), (-.08, .16, .46, .11)]
    g = blob(k, "#fffaf2", detail=.045, tris=460, smooth=2).grad("#e6dbe2", "#ffffff", .18, .5) + orb(.15, F, 0, -.17, .43, 1, .9, .95, 14)
    for x, z, r in ((0, .585, .075), (-.085, .56, .065), (.085, .56, .065), (-.045, .525, .055), (.05, .525, .055)): g += orb(r, "#fffaf2", x, -.2 + (.03 if abs(x) > .06 else 0), z, n=9)
    for s in (-1, 1): g += orb(.055, dark(F, .08), s * .17, -.15, .45, 1.2, .5, .65, 8)
    return g + orb(.024, "#7b5b63", 0, -.31, .405, 1.2, .6, .75, 7) + face(-.297, .45, .065, .024) + legs4(dark(F, .1), "#7b5b63", .1, -.02, .2, .2, .042)
def a_goat():
    C = "#c69a72"; g = orb(.18, C, 0, .09, .32, .95, 1.25, .92, 14).grad(dark(C, .14), C, .16, .4) + orb(.15, C, 0, -.17, .5, .95, .9, 1, 14) + orb(.085, "#fff4e6", 0, -.265, .455, 1, .7, .8, 10)
    for s in (-1, 1): g += tube([(s * .06, -.13, .62), (s * .085, -.09, .73), (s * .1, -.01, .79)], [.032, .024, .008], "#fff0d6", 8, steps=5) + orb(.06, C, s * .185, -.14, .53, 1.25, .45, .6, 8) + orb(.04, "#ffb7b0", s * .185, -.158, .525, 1.2, .4, .55, 7)
    for x, z in ((0, .655), (-.05, .635), (.05, .635)): g += orb(.05, "#fff4e6", x, -.17, z, n=8)
    return g + orb(.022, "#7b5b63", 0, -.33, .485, 1.2, .6, .75, 7) + lathe([(.03, 0), (0, -.1)], "#fff4e6", 7).move(0, -.27, .4) + orb(.05, "#fff4e6", 0, .33, .4, .8, 1, 1.2, 8) + face(-.29, .545, .068, .024) + legs4(C, "#6b4a3c", .1, -.03, .2, .22, .042)
def a_pig():
    C, D = "#ffafbb", "#f47f95"; g = orb(.2, C, 0, .1, .25, 1, 1.2, .9, 14).grad(dark(C, .12), light(C, .15), .1, .4) + orb(.165, C, 0, -.17, .35, 1.02, .9, .95, 14) + orb(.065, D, 0, -.32, .325, 1.1, .5, .8, 10)
    for s in (-1, 1): g += orb(.012, "#b3485f", s * .025, -.354, .328, .8, .5, 1.3, 5) + orb(.06, D, s * .105, -.15, .505, .85, .5, 1.15, 8).turn(x=0)
    return g + ring(.032, .013, D, 10, 5).turn(x=.5).move(0, .355, .3) + face(-.297, .39, .078, .024) + legs4(C, D, .105, -.03, .22, .12, .05)
def a_cow():
    C, B = "#fffaf4", "#5f4b58"; g = orb(.25, C, 0, .16, .42, .98, 1.3, .92, 16).grad(dark(C, .1), C, .2, .55) + orb(.2, C, 0, -.24, .62, 1, .88, .95, 16)
    for x, y, z, r in ((.17, .22, .5, .115), (-.19, .06, .46, .1), (-.1, .36, .53, .12), (.06, .02, .6, .08)): g += orb(r, B, x, y, z, 1, 1.1, 1, 9)
    g += orb(.112, B, -.1, -.31, .69, .95, .85, 1.05, 10) + orb(.125, "#ffb5bd", 0, -.385, .535, 1.12, .6, .75, 12)
    for s in (-1, 1): g += orb(.016, "#c9687c", s * .045, -.458, .555, .8, .5, 1.2, 6) + tube([(s * .09, -.22, .78), (s * .14, -.22, .86), (s * .125, -.22, .93)], [.034, .026, .008], "#ffe2ac", 8, steps=5) + orb(.07, B, s * .235, -.2, .7, 1.25, .5, .7, 8)
    g += tube([(0, .47, .5), (0, .54, .38), (.01, .55, .26)], .014, C, 5) + orb(.035, B, .01, .55, .24, .8, .8, 1.4, 7)
    bell = lathe([(.05, 0), (.035, .06), (0, .075)], p["gold"], 9, soft=40).move(0, -.355, .36)
    return g + bell + face(-.415, .665, .085, .028, cw=1.8, cz=-.06, cy=.06) + legs4(C, B, .13, -.02, .32, .26, .056)


# ---- keepsakes
def pedestal(h=.3): return lathe([(.27, 0), (.28, .07), (.2, .1)], "#2f5f63", 16, soft=30) + lathe([(.19, .1), (.17, h - .07), (.22, h - .04), (.22, h), (0, h)], "#f0dcb4", 16, soft=30) + box(.18, .02, .07, p["gold"], .008).move(0, -.185, .13)
def t_memorial():
    g = slab(circle(.5, 18, ry=.34), .06, p["leaf"], r=.03) + panel(arch(.5, .56, 9), .16, "#b9b2d6", r=.045, both=True).move(0, .06, .04) + panel(heart(.2), .05, "#fff6ee", r=.01, both=True).move(0, -.08, .3)
    for s in (-1, 1):
        for i in range(4): a = i * 1.7 + s; g += bloom_(["#ff8fae", "#ffffff", "#ffd45c"][i % 3], .07).turn(x=.7).move(s * .32 + cos(a) * .08, -.12 + sin(a) * .07, .13)
        g += orb(.13, L1, s * .32, -.1, .06, 1, .8, .7, 8)
    return g
def t_life_shell_lamp():
    g = pedestal(.28) + cyl(.07, .1, p["gold"], 10).move(0, 0, .28)
    for i in range(9): a = (i - 4) * .29; g += orb(.24, "#ffb59f" if i % 2 else "#ffe0cf", 0, 0, .25, .3, .34, 1, 9).mat("glow").turn(y=a).move(0, .04, .36)
    return g + orb(.075, "#fffaf4", 0, -.09, .46, n=10).mat("gloss") + orb(.09, "#ffb59f", 0, .02, .38, 1.7, 1, .55, 10)
def t_life_fossil_bust():
    C = "#f7ead0"; g = pedestal(.3) + orb(.21, C, 0, .05, .56, 1, 1, .92, 16) + orb(.14, C, 0, -.17, .48, .95, 1.15, .75, 12) + orb(.1, dark(C, .1), 0, -.13, .395, 1, 1.2, .4, 10)
    for s in (-1, 1): g += orb(.062, p["ink"], s * .115, -.115, .59, .9, .6, 1.1, 10) + orb(.016, p["ink"], s * .04, -.325, .5, .8, .5, 1.2, 6) + tube([(s * .11, .06, .73), (s * .15, .05, .85), (s * .13, .0, .94)], [.045, .03, .008], C, 8, steps=5) + orb(.05, "#ffc7b8", s * .16, -.13, .5, .8, .5, .7, 7)
    for i in range(5): x = -.08 + .04 * i; g += lathe([(.018, 0), (0, -.045)], "#ffffff", 5).move(x, -.3 + 3 * x * x, .425)
    return g
def t_life_fish_tank():
    g = box(1.0, .5, .42, W, .05) + box(1.0, .5, .05, W2, .02).move(0, 0, .42) + box(.9, .42, .5, "#a7e3ea", .04).move(0, 0, .47).mat("gloss") + box(.96, .48, .06, W2, .02).move(0, 0, .95)
    return g + fishes()
def fishes():
    g = Geo()
    for x, z, c in ((-.22, .68, p["roof4"]), (.18, .8, p["cloth"]), (.2, .6, p["gold"])): g += panel([(-.07, 0), (-.02, .045), (.05, .02), (.1, .05), (.1, -.05), (.05, -.02), (-.02, -.045)][::-1], .012, c, r=0).move(x, -.215, z)
    for x in (-.33, .05, .34): g += panel([(-.02, 0), (.03, 0), (.05, .14), (.01, .24), (-.03, .12)], .01, p["leaf"], r=0).move(x, -.214, .5)
    return g
def t_life_ship_wheel():
    g = box(.6, .3, .1, W2, .03) + box(.12, .12, .62, W, .03).move(0, .06)
    q = ring(.36, .045, W, 20, 6).turn(x=pi / 2) + cyl(.09, .1, p["gold"], 10).turn(x=pi / 2).move(0, .05)
    for i in range(8): a = tau * i / 8; q += tube([(0, 0, 0), (cos(a) * .5, 0, sin(a) * .5)], [.025, .03], W2, 5)
    return g + q.move(0, -.06, .82)
def t_life_museum_bench():
    T2 = "#2f7f86"; g = box(1.5, .52, .09, W, .03).move(0, 0, .36) + box(1.38, .46, .09, "#e8825f", .035).move(0, -.01, .44)
    for s in (-1, 1): g += box(.1, .1, .84, T2, .03).move(s * .7, .22) + box(.1, .1, .6, T2, .03).move(s * .7, -.22) + box(.12, .56, .07, W, .025).move(s * .7, 0, .6) + orb(.06, p["gold"], s * .7, .22, .88, n=9)
    for z in (.56, .72): g += box(1.34, .05, .12, T2, .02).move(0, .23, z)
    return g + panel([(0, -.1), (.1, 0), (0, .1), (-.1, 0)], .03, p["gold"], r=.006, both=True).move(0, .2, .7)
def t_life_owl_statue():
    C, D = "#a5714f", "#7d5240"; g = pedestal(.3) + orb(.22, C, 0, 0, .52, .95, .85, 1.12, 14).grad(D, C, .3, .6) + orb(.21, C, 0, -.01, .8, 1.05, .9, .9, 16) + orb(.15, "#f2d3a4", 0, -.085, .5, .9, .75, 1.05, 12)
    for s in (-1, 1):
        g += orb(.1, "#fff0cf", s * .09, -.145, .82, 1, .5, 1, 12) + orb(.056, p["gold"], s * .088, -.185, .82, 1, .4, 1, 10) + orb(.038, p["ink"], s * .086, -.2, .82, 1, .5, 1, 8) + orb(.012, "#ffffff", s * .086 - .014, -.217, .835, n=5, m=4)
        g += lathe([(.055, 0), (0, .13)], D, 7).turn(y=s * .35).move(s * .12, 0, .93) + orb(.15, D, s * .2, .02, .54, .38, .8, 1.15, 10) + orb(.04, p["gold"], s * .07, -.15, .325, 1, 1.2, .6, 7)
    return g + lathe([(.035, 0), (0, .08)], p["gold"], 7).turn(x=pi / 2 + .6).move(0, -.19, .775) + join(*(orb(.045, "#69bfae", s * .05, -.185, .67, 1, .5, .7, 7) for s in (-1, 1)))


THINGS = {k[2:]: v for k, v in dict(globals()).items() if k.startswith("t_")}
ANIMALS = {k[2:]: v for k, v in dict(globals()).items() if k.startswith("a_")}
