"""The buildings of the home island: the cottage, the crew's bunkhouse, the tavern, the field rafts and the little light."""
from math import cos, pi, sin, tau

import numpy as np

import letters
from geo import *
from palette import COZY as p
from parts import *
from plants import *
from plants import _crown
from props import *

STRAW = "#ffd58a"


def cottage(tier=1):
    """Home. A round-shouldered cottage with a rose climbing over the door. Every bigger lawn adds something to it."""
    w, d, h = 3.3, 2.7, 1.95; roofs = [p["roof"], light(p["roof"], .2)]
    g = walls(w, d, h, p["wall"], p["foot"], seed=2) + gable(w, d, h, 1.95, p["wall"], over=.45, sag=.2)
    g += gable_roof(w, d, 1.95, roofs, over=.45, ends=.34, rows=7, tile=.5, sag=.2, z=h)
    for x in (-w / 2 + .04, w / 2 - .04): g += box(.14, .1, h, p["wood"], .03).move(x, -d / 2 - .02)
    # a pointed porch over a round door
    q = (gable(.9, 1.5, 1.72, .72, p["wall2"], over=.22, sag=.06) + gable_roof(.9, 1.5, .72, [p["roof2"], light(p["roof2"], .2)], over=.22, ends=.2, rows=4, tile=.4, sag=.06, z=1.72)).turn(z=pi / 2)
    g += q.move(0, -d / 2 - .2)
    for s in (-1, 1): g += cyl(.07, 1.75, p["trim"], 8).move(s * .68, -d / 2 - .55)
    g += box(1.7, .95, .12, p["stone"], .05).move(0, -d / 2 - .45) + door(p, .92, 1.5, p["roof3"], steps=0).move(0, -d / 2, .1)
    g += lamp_wall(p).move(.62, -d / 2, 1.42)
    for s in (-1, 1): g += window(p, .66, .78, "arch", box_=True, seed=3 + s).move(s * 1.14, -d / 2, .82)
    g += chimney(p, 1.1, .46).move(-.85, .35, h + 1.15)
    # the rose: a stem up one post, over the porch, blossoms all along
    stem = [(-.78, -d / 2 - .62, .1), (-.72, -d / 2 - .66, 1.0), (-.8, -d / 2 - .6, 1.75), (-.4, -d / 2 - .72, 2.25), (.05, -d / 2 - .78, 2.62)]
    g += tube(stem, .035, p["leaf_dark"], 5, steps=10)
    R = np.random.default_rng(4)
    for q in spline(stem, 15)[2:]:
        g += ball(R.uniform(.1, .15), [p["leaf"], p["leaf2"]][int(R.integers(2))], 7).mat("leaf").move(*(q + R.normal(0, .06, 3)))
        if R.random() < .75: g += flower(p["petals"][int(R.integers(2)) * 2], .1, h=0).turn(x=pi / 2).move(*(q + (R.normal(0, .08), -.13, R.normal(0, .06))))
    if tier > 1:                                                   # a dormer
        q = box(.95, 1.1, .8, p["wall"], .04).move(0, 0, h + .15)
        q += (gable(1.1, .95, h + .95, .5, p["wall"], over=.18, sag=.04) + gable_roof(1.1, .95, .5, roofs, over=.18, ends=.14, rows=3, tile=.36, sag=.04, z=h + .95)).turn(z=pi / 2)
        g += (q + window(p, .52, .55, "round", sill=False).move(0, -.55, h + .32)).move(1.0, -.5)
    if tier > 3:                                                   # a weather cock: a little carrot
        g += tube([(1.35, 0, h + 1.9), (1.35, 0, h + 2.95)], .03, p["ink"], 5) + box(.7, .03, .03, p["ink"], .01).move(1.35, 0, h + 2.55)
        g += (lathe([(0, 0), (.1, .22), (.12, .42), (0, .5)], "#ff9f5a", 10) + lathe([(.02, .48), (.07, .6), (0, .74)], p["leaf"], 6)).turn(y=pi / 2).move(1.0, 0, h + 3.0)
    return g


def bunkhouse():
    """A long log house on stilts, three round windows, a bunk moon over the door."""
    w, d, h = 4.4, 2.9, 1.9; roofs = [p["roof5"], light(p["roof5"], .2)]; g = Geo()
    for i in range(7): g += sweep([(cos(a) * .15, sin(a) * .15 + .16 + i * .27) for a in np.linspace(-pi / 2, pi / 2, 6)], -w / 2 - .12, w / 2 + .12, mix(p["wood"], p["wall5"], .25 + .1 * (i % 2)), soft=60).move(0, -d / 2 + .06)
    g += box(w, d, h, mix(p["wood"], p["wall5"], .3), .04) + gable(w, d, h, 1.5, p["wall5"]) + gable_roof(w, d, 1.5, roofs, z=h, rows=5, tile=.6)
    g += door(p, .9, 1.5, p["roof2"], steps=1).move(0, -d / 2 - .07) + chimney(p, .9, .38).move(1.3, .4, h + .8)
    for x in (-1.45, 1.45): g += window(p, .72, .72, "round", sill=False).move(x, -d / 2 - .07, .72)
    moon = [(cos(a) * .34, sin(a) * .34) for a in np.linspace(.6, tau - .6, 14)] + [(.12 + cos(a) * .24, sin(a) * .24) for a in np.linspace(tau - .95, .95, 12)]
    return g + letters.sign("BUNKHOUSE", .36, "#fffaf0", "#27599c", p["gold"]).move(0, -d / 2 - .42, h - .3) + panel(circle(.4, 20), .06, p["roof5"], r=.02).move(0, -d / 2 - .44, h + .72) + panel(moon, .05, p["gold"], r=.01).scale(.86).move(-.04, -d / 2 - .5, h + .72)


def tavern():
    """A round tavern under a big straw hat, with a lantern and a mug."""
    r, h = 1.95, 2.0; g = round_wall(r, h, p["wall2"], p["foot"], n=30)
    def S(u, v): a = tau * u; rr = .25 + 2.5 * v ** .9; return rr * cos(a), rr * sin(a), h - .22 + 2.3 * (1 - v) ** 1.25
    g += scales(S, 6, lambda i: max(8, int(20 * (.3 + .7 * (i + 1) / 6))), [STRAW, mix(STRAW, p["wood"], .3)], round_=.45, seed=5)
    g += lathe([(2.72, h - .3), (1.8, h - .02)], dark(STRAW, .35), 28, close=False) + ball(.3, p["gold"], 10).move(0, 0, h + 2.12)
    g += door(p, 1.0, 1.55, p["accent"], steps=1).move(0, -r + .02)
    for a in (-.78, .78): g += window(p, .8, .8, "round", sill=False).move(0, -r + .02, .75).turn(z=a)
    mug = lathe([(.17, -.2), (.2, -.18), (.2, .14), (.16, .14), (.15, -.1)], p["roof3"], 12, soft=40) + ring(.1, .03, p["roof3"], 10, 5).turn(x=pi / 2).move(.24, 0, -.02) + ball(.17, p["trim"], 10, squash=.5).move(0, 0, .15)
    g += tube([(.95, -r + .25, 1.86), (1.3, -r - .5, 1.95)], .035, p["ink"], 5) + tube([(1.28, -r - .45, 1.95), (1.28, -r - .45, 1.72)], .012, p["ink"], 4) + mug.move(1.28, -r - .45, 1.5)
    return g + letters.sign("TAVERN", .38, "#fffaf0", "#7a3b50", p["gold"]).move(0, -2.78, h - .42) + barrel(p).move(-1.5, -r - .15) + barrel(p, p["roof3"]).scale(.8).move(-2.15, -r + .25)


def deck(w, L, seed=0, deep=1.3):
    """A plain deck, w wide (x), L deep (y), its top at z = 0, on posts."""
    g = planks(p, w, L, z=-.09, seed=seed).move(0, -L / 2)
    for s in (-1, 1): g += box(w, .12, .14, p["wood2"], .02, floor=True).move(0, s * (L / 2 - .3), -.24)
    for x in (-1, 1):
        for y in (-1, 1): g += cyl(.12, deep, p["wood2"], 8).move(x * (w / 2 - .12), y * (L / 2 - .15), -deep)
    return g


def raft(seed=0, w=4.1, d=3.5):
    """A floating field (a chinampa): a woven edge, a grass rim and dark soil. Top of the soil at z = 0."""
    R = np.random.default_rng(seed); soil = "#a9765f"
    o = rounded(w, d, .5, 5); q = rounded(w - .5, d - .5, .34, 5)
    g = slab(o, .55, p["grass"], r=.12, soft=70).move(0, 0, -.52).grad(p["turf_side"], p["grass_top"], -.4, .05)
    g += slab(q, .06, soil, r=.04).move(0, 0, -.02)
    n = 18; pts = [(x * 1.015, y * 1.015) for x, y in rounded(w, d, .5, 6)]
    line = np.array(pts + pts[:1]); L = np.r_[0, np.cumsum(np.hypot(*np.diff(line, axis=0).T))]
    for i in range(n):
        x, y = np.interp(i * L[-1] / n, L, line[:, 0]), np.interp(i * L[-1] / n, L, line[:, 1])
        g += cyl(.06, .75 + R.uniform(0, .12), mix(p["wood"], p["wood2"], R.random()), 5, bevel=0).move(x, y, -.75)
    for z in (-.36, -.1): g += tube([(x * 1.02, y * 1.02, z) for x, y in pts] + [(pts[0][0] * 1.02, pts[0][1] * 1.02, z)], .045, mix(p["wood"], STRAW, .4), 4, steps=24, caps=False)
    return g


def lighthouse():
    """The home light on the far cape: comes with the biggest island."""
    prof = [(1.0, 0), (.95, .3), (.72, 2.9), (.7, 3.0)]; g = lathe(prof, p["trim"], 22, soft=50, close=False).grad(p["wall2"], p["trim"], 0, 2)
    for z in (.75, 1.85):
        a, b = (np.interp(q, [r[1] for r in prof], [r[0] for r in prof]) for q in (z, z + .5)); g += lathe([(a + .012, z), (b + .012, z + .5)], p["roof"], 22, soft=60, close=False)
    g += lathe([(.7, 2.95), (.95, 3.02), (.95, 3.12), (.5, 3.14)], p["foot"], 22, soft=30) + cyl(.48, .72, p["glass"], 14, bevel=.02).mat("glow").move(0, 0, 3.12)
    for i in range(6): a = tau * i / 6; g += cyl(.03, .72, p["trim"], 5, bevel=0).move(cos(a) * .5, sin(a) * .5, 3.12)
    return g + cone_roof(.55, .8, [p["roof"], light(p["roof"], .2)], over=.2, rows=3, n=10, tip=ball(.1, p["gold"], 8), z=3.84) + door(p, .62, 1.2, p["roof5"], steps=1).move(0, -.93) + window(p, .34, .4, "round", sill=False).move(0, -.8, 1.95)


def arch_gate():
    """A rose arch where the trail meets the lawn."""
    g = Geo(); R = np.random.default_rng(6)
    for y in (-.22, .22): g += tube([(-.95, y, 0), (-.95, y, 1.5), (-.6, y, 2.15), (0, y, 2.4), (.6, y, 2.15), (.95, y, 1.5), (.95, y, 0)], .05, p["trim"], 6, steps=18)
    for z in (.5, 1.0, 1.5):
        for x in (-.95, .95): g += box(.05, .44, .05, p["trim"], .01).move(x, 0, z)
    for q in spline([(-.95, 0, .9), (-.95, 0, 1.6), (-.6, 0, 2.2), (0, 0, 2.45), (.6, 0, 2.2), (.95, 0, 1.6), (.95, 0, .9)], 24):
        g += ball(R.uniform(.15, .22), [p["leaf"], p["leaf2"]][int(R.integers(2))], 7).mat("leaf").move(*(q + R.normal(0, .05, 3)))
        for s in (-1, 1):
            if R.random() < .5: g += flower(p["petals"][int(R.choice([0, 2, 4]))], .11, h=0).turn(x=s * pi / 2).move(q[0] + R.normal(0, .08), -s * .24, q[2] + R.normal(0, .08))
    return g
