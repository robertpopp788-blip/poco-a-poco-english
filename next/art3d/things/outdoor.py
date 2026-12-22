"""Everything you can put on your island. Each stands on z = 0, faces -y and keeps inside v90's footprint (radius r in the catalog)."""
from math import cos, pi, sin, tau

import numpy as np

from geo import *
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
    g = cyl(.04, .9, W, 7) + lathe([(.16, 0), (.12, .1), (.05, .14)], p["stone2"], 10); o = [(0, -.42), (.3, .08), (0, .42), (-.3, .08)]
    k = panel(o, .03, p["cloth"], r=.01, both=True) + panel([(0, -.42), (.3, .08), (0, .08)], .035, p["gold"], r=0, both=True) + panel([(0, .08), (0, .42), (-.3, .08)], .035, p["roof3"], r=0, both=True)
    g += k.turn(y=.25).move(.05, 0, 1.75) + tube([(0, 0, .85), (.06, 0, 1.2), (.0, 0, 1.4)], .01, p["cloth2"], 4)
    tail = [(-.05, 0, 1.34), (-.25, .02, 1.2), (-.15, .04, 1.02), (-.36, .05, .86)]; g += tube(tail, .012, p["ink"], 4)
    for i, q in enumerate(tail[1:]): g += box(.14, .02, .07, p["petals"][i], .01).turn(y=.4).move(*q)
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
    g = tube([(0, 0, 0), (.02, .01, .6), (0, -.04, 1.12)], .032, p["stem"], 6) + leaf(.34, .16, p["leaf"]).turn(z=.3).move(.02, 0, .42) + leaf(.3, .15, p["leaf"]).turn(z=2.8).move(0, 0, .62)
    return g + (flower("#ffc93c", .25, "#8a5a3c", n=11, h=0) + ball(.1, "#8a5a3c", 10, squash=.45)).turn(x=1.05).move(0, -.08, 1.16)
def t_flowerbed():
    g = box(1.16, .62, .24, W, .05) + box(1.02, .48, .05, "#a9765f", .02).move(0, 0, .22); R = np.random.default_rng(2)
    for i in range(12): x, y = -.42 + .28 * (i % 4), -.15 + .15 * (i // 4); c = p["petals"][[0, 2, 1, 3][(i + i // 4) % 4]]; g += (tulip(c, .3) if (i // 4) == 1 else flower(c, .1, h=.24)).move(x + R.normal(0, .02), y, .25)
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


# ---- the small animals (feet at 0, facing -y)
def beast(c, body, head, legs, eye=.02, ears=None, detail=.05):
    g = blob(body + head, c, detail=detail, tris=260, smooth=3).grad(dark(c, .08), light(c, .25), 0, body[0][2] + body[0][3])
    x, y, z, r = head[0]
    for s in (-1, 1): g += ball(eye, p["ink"], 6).move(x + s * r * .55, y - r * .82, z + r * .15)
    for lx, ly, h, lr, lc in legs: g += cyl(lr, h, lc, 7, bevel=.01).move(lx, ly)
    return g


def a_chicken():
    g = beast("#fff6e8", [(0, .02, .2, .15), (0, .12, .22, .11), (0, .2, .3, .06)], [(0, -.12, .36, .085)], [(s * .05, 0, .1, .012, p["gold"]) for s in (-1, 1)])
    return g + lathe([(.03, 0), (0, .08)], p["gold"], 6).turn(x=pi / 2).move(0, -.19, .35) + ball(.035, p["accent"], 6).move(0, -.11, .45) + ball(.03, p["accent"], 6).move(0, -.07, .44) + ball(.022, p["accent"], 6).move(0, -.19, .3)
def a_duck(): return beast("#ffe08a", [(0, .03, .14, .13), (0, .14, .17, .07)], [(0, -.1, .3, .085)], [(s * .05, 0, .06, .015, p["roof4"]) for s in (-1, 1)]) + box(.08, .09, .025, p["roof4"], .01).move(0, -.2, .27)
def a_rabbit():
    g = beast("#e9d3c4", [(0, .04, .13, .13), (0, .16, .15, .05)], [(0, -.1, .24, .09)], [(s * .06, -.06, .05, .025, "#fff6ee") for s in (-1, 1)])
    for s in (-1, 1): g += tube([(s * .035, -.08, .3), (s * .05, -.06, .4), (s * .06, -.05, .47)], [.03, .034, .015], "#e9d3c4", 6) + ball(.012, p["accent"], 5).move(0, -.19, .23)
    return g + ball(.045, "#ffffff", 7).move(0, .19, .16)
def a_sheep():
    wool = [(0, .05, .34, .2), (.1, -.08, .36, .14), (-.1, -.08, .36, .14), (.1, .17, .36, .14), (-.1, .17, .36, .14), (0, .05, .46, .14)]
    g = blob(wool, "#fffaf0", detail=.06, tris=320, smooth=2).grad("#eadfe6", "#ffffff", .2, .5)
    g += blob([(0, -.27, .44, .09), (0, -.34, .4, .07)], "#8a6f7c", detail=.035, tris=120) + ball(.09, "#fffaf0", 8).move(0, -.24, .54)
    for s in (-1, 1): g += ball(.016, "#ffffff", 5).move(s * .05, -.35, .46) + ball(.035, "#8a6f7c", 6, squash=.6).move(s * .11, -.26, .47)
    for x in (-.09, .09):
        for y in (-.07, .17): g += cyl(.028, .2, "#8a6f7c", 6).move(x, y)
    return g
def a_goat():
    g = beast("#f3e2d0", [(0, .04, .34, .15), (0, .18, .35, .13), (0, -.08, .38, .12)], [(0, -.26, .52, .09), (0, -.34, .48, .06)], [(x, y, .22, .028, "#c9a58c") for x in (-.08, .08) for y in (-.06, .2)])
    for s in (-1, 1): g += tube([(s * .04, -.23, .59), (s * .06, -.17, .68), (s * .05, -.1, .7)], [.022, .016, .006], "#b99a86", 5) + ball(.035, "#c9a58c", 6, squash=.5).move(s * .11, -.24, .53)
    return g + lathe([(.02, 0), (0, -.09)], "#fffaf0", 5).move(0, -.36, .43)
def a_pig():
    c = "#ffb6bd"; g = beast(c, [(0, .05, .26, .18), (0, .17, .26, .16), (0, -.08, .27, .16)], [(0, -.24, .33, .12)], [(x, y, .13, .035, dark(c, .12)) for x in (-.09, .09) for y in (-.08, .18)])
    g += cyl(.05, .05, dark(c, .1), 10).turn(x=pi / 2).move(0, -.33, .31)
    for s in (-1, 1): g += leaf(.1, .08, dark(c, .1)).turn(z=pi / 2 + s * .8 + pi).move(s * .07, -.24, .43)
    return g + ring(.03, .012, dark(c, .1), 8, 5).move(0, .35, .32)
def a_cow():
    g = beast("#fff8f0", [(0, .1, .46, .22), (0, .3, .47, .2), (0, -.1, .48, .19)], [(0, -.36, .66, .14), (0, -.46, .59, .1)], [(x, y, .28, .045, "#e6d3cf") for x in (-.12, .12) for y in (-.08, .32)], eye=.024)
    g += blob([(0, -.5, .56, .085)], "#ffc2c4", detail=.04, tris=90)
    for q in ((.17, .2, .52, .1), (-.18, -.02, .5, .09), (-.12, .36, .55, .09)): g += ball(q[3], "#9a7a86", 9, squash=.8).move(*q[:3])
    for s in (-1, 1): g += lathe([(.03, 0), (0, .1)], "#ffe2ac", 6).move(s * .08, -.34, .78) + ball(.05, "#9a7a86", 6, squash=.5).move(s * .17, -.34, .69)
    return g


# ---- keepsakes
def t_memorial(): return lathe([(.3, 0), (.32, .06), (.26, .1)], p["stone2"], 12) + panel(arch(.4, .52, 9), .13, p["stone"], r=.03, both=True).move(0, .02, .05) + panel(heart(.18), .02, p["cloth"], r=0).move(0, -.075, .34) + patch(p, 3, .2, 6).move(.0, -.17, .04)
def t_life_shell_lamp():
    g = lathe([(.24, 0), (.26, .06), (.12, .14), (.06, .2), (.05, .42)], p["stone"], 14, soft=40)
    for i in range(7): a = (i - 3) * .36; g += (lathe([(.02, 0), (.075, .3), (.06, .42), (0, .46)], "#ffc9b8", 6).mat("glow")).turn(y=a).move(0, 0, .42)
    return g + ball(.07, p["gold"], 8).move(0, -.04, .44)
def t_life_fossil_bust():
    c = "#f3e3c6"; g = box(.62, .5, .34, W, .05) + box(.5, .02, .14, p["gold"], .01).move(0, -.255, .1)
    g += blob([(0, .1, .62, .2), (0, -.05, .6, .16), (0, -.2, .54, .12), (0, -.32, .5, .08)], c, detail=.05, tris=300)
    for s in (-1, 1): g += ball(.05, p["ink"], 7).move(s * .13, -.1, .68) + lathe([(.035, 0), (0, .16)], c, 7).turn(x=-.4).move(s * .1, .1, .78)
    for i in range(5): g += lathe([(.018, 0), (0, -.06)], T, 5).move(-.08 + .04 * i, -.33 + .02 * abs(i - 2), .46)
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
    g = box(1.5, .5, .12, p["roof2"], .05).move(0, 0, .4)
    for x in (-.6, .6): g += box(.12, .44, .4, p["gold"], .03).move(x, 0)
    return g + box(1.3, .06, .02, light(p["roof2"], .3), .01).move(0, 0, .52)
def t_life_owl_statue():
    c = p["stone"]; g = box(.5, .5, .2, p["stone2"], .04) + blob([(0, 0, .48, .23), (0, 0, .34, .2), (0, 0, .76, .2)], c, detail=.055, tris=360).grad(p["stone2"], c, .2, .7)
    for s in (-1, 1): g += cyl(.085, .03, T, 10).turn(x=pi / 2).move(s * .085, -.17, .8) + ball(.04, p["ink"], 7).move(s * .085, -.2, .8) + lathe([(.05, 0), (0, .12)], c, 6).turn(y=s * .3).move(s * .12, 0, .9) + ball(.12, p["stone2"], 8, squash=1.5).scale(.5, 1, 1).move(s * .22, .02, .5)
    return g + lathe([(.03, 0), (0, .07)], p["gold"], 6).turn(x=pi / 2 + .5).move(0, -.19, .75)


THINGS = {k[2:]: v for k, v in dict(globals()).items() if k.startswith("t_")}
ANIMALS = {k[2:]: v for k, v in dict(globals()).items() if k.startswith("a_")}
