"""Small things. Few of them, on purpose. All stand on z = 0 and face -y."""
from math import cos, pi, sin, tau

import numpy as np

from geo import (Geo, arch, ball, box, circle, cyl, dark, join, lathe, light, mix, panel, ring, rounded, sheet, slab, sweep, text, tube)


def lamp_post(p, h=2.3, c=None):
    c = c or p["ink"]
    g = lathe([(.17, 0), (.17, .08), (.09, .16), (.05, .3), (.045, h - .3), (.09, h - .22), (.05, h - .16)], c, 10, soft=40)
    g += lathe([(.09, h - .16), (.17, h - .02), (.17, h + .16)], p["glass"], 8, close=False, soft=30).mat("glow")
    return g + lathe([(.24, h + .15), (.13, h + .27), (.04, h + .33), (.05, h + .38), (0, h + .43)], c, 8, soft=35)


def bench(p, w=1.5, c=None):
    c = c or p["wood"]; g = Geo()
    for i in range(3): g += box(w, .13, .07, light(c, .1 * i), .025, floor=True).move(0, -.16 + i * .16, .42)
    for i in range(2): g += box(w, .06, .14, light(c, .15 * i), .025, floor=True).turn(x=-.15).move(0, .26 + i * .03, .6 + i * .19)
    for s in (-1, 1):
        g += tube([(s * w * .4, -.2, 0), (s * w * .4, -.19, .42)], .04, p["ink"], 6) + tube([(s * w * .4, .2, 0), (s * w * .4, .2, .5), (s * w * .4, .29, .95)], .04, p["ink"], 6)
        g += tube([(s * w * .44, -.22, .43), (s * w * .44, -.2, .66), (s * w * .44, .25, .7)], .035, p["ink"], 6, steps=6)
    return g


def table(p, r=.42, h=.68, c=None, cloth=None):
    g = lathe([(.24, 0), (.2, .05), (.05, .1), (.05, h - .05)], p["ink"], 10, soft=40, close=False) + cyl(r, .06, c or p["trim"], 18).move(0, 0, h - .06)
    if cloth: g += lathe([(r + .03, h - .2), (r + .01, h + .005), (r - .03, h + .02)], cloth, 18, soft=60)
    return g


def stool(p, c=None):
    g = cyl(.2, .08, c or p["cloth"], 12, bevel=.03).move(0, 0, .38)
    for i in range(3): a = tau * i / 3 + .5; g += tube([(cos(a) * .19, sin(a) * .19, 0), (cos(a) * .1, sin(a) * .1, .4)], .025, p["ink"], 5)
    return g


def parasol(p, r=1.05, h=2.25, colors=None, n=8):
    colors = colors or (p["cloth"], p["cloth2"]); g = cyl(.035, h, p["wood"], 6) + cyl(.24, .1, p["foot"], 12)
    for i in range(n):
        a0, a1 = tau * i / n, tau * (i + 1) / n; c = colors[i % len(colors)]; rows = []
        for t in np.linspace(.03, 1, 5):
            z = h + .1 - .55 * t ** 1.7
            rows.append([(r * t * cos(a), r * t * sin(a), z - (.05 if k == 1 and t == 1 else 0) + (.04 * t if k != 1 else 0)) for k, a in enumerate((a0, (a0 + a1) / 2, a1))])
        q = sheet(rows, c); q.T = q.T if q.N[:, 2].mean() > 0 else q.T[:, ::-1]; q.smooth(); g += q
        u = q.copy().move(0, 0, -.02); u.T = u.T[:, ::-1]; u.N = -u.N; u.C *= .8; g += u
        o = [(r * cos(a0 + (a1 - a0) * k / 4), r * sin(a0 + (a1 - a0) * k / 4), h - .45 + (.04 if k in (0, 4) else .0) - (.05 if k == 2 else .02 if k in (1, 3) else 0)) for k in range(5)]
        g += sheet([o, [(x * 1.01, y * 1.01, z - .13 * sin(pi * k / 4) - .02) for k, (x, y, z) in enumerate(o)]], c, two=True)
    return g + ball(.06, p["gold"], 8).move(0, 0, h + .09)


def fence(p, L=2, h=.62, c=None, gap=.3):
    """Picket fence along x."""
    c = c or p["trim"]; g = Geo(); n = max(2, round(L / gap))
    for z in (.2, .42): g += box(L, .045, .07, c, .015, floor=True).move(0, .04, z)
    for i in range(n):
        x = -L / 2 + L * (i + .5) / n
        g += panel([(-.06, 0), (.06, 0), (.06, h - .08), (0, h), (-.06, h - .08)], .045, c, r=.012, both=False).move(x, .02)
    return g


def rail(p, pts, h=.75, c=None, rope=False):
    """Posts and a rail along points [(x, y, z), ...]: docks, bridges, terraces."""
    c = c or p["wood"]; g = Geo(); pts = [np.array(q, float) for q in pts]
    for q in pts: g += cyl(.075, h, c, 8).move(*q) + ball(.095, light(c, .25), 8).move(q[0], q[1], q[2] + h - .04)
    for a, b in zip(pts, pts[1:]):
        m = (a + b) / 2; up = np.array([0, 0, h - .14])
        g += tube([a + up, m + up - (0, 0, .13 if rope else 0), b + up], .032 if rope else .045, p["cloth2"] if rope else light(c, .12), 5, steps=6 if rope else None)
    return g


def planks(p, w, L, c=None, z=0, t=.09, gap=.03, board=.34, seed=0):
    """A deck of boards laid across, running along y from 0 to L, top at z + t."""
    c = c or p["wood"]; R = np.random.default_rng(seed); g = Geo(); n = max(1, round(L / board)); b = L / n
    for i in range(n): g += box(w + R.uniform(-.06, .06), b - gap, t, mix(c, light(c, .35), R.random() * .7), .02, floor=True).move(R.uniform(-.02, .02), b * (i + .5), z)
    return g


def dock(p, w=2.4, L=6, deep=1.2, seed=0):
    """A jetty along -y from y = 0. Its deck is at z = 0 (the top), posts go down `deep`."""
    g = planks(p, w, L, z=-.09, seed=seed).move(0, -L)
    for x in (-w * .36, w * .36): g += box(.14, L, .14, p["wood2"], .02, floor=True).move(x, -L / 2, -.24)
    n = max(2, round(L / 2.2))
    for i in range(n + 1):
        y = -L * i / n + (-.12 if i == 0 else .12 if i == n else 0)
        for s in (-1, 1): g += cyl(.11, deep + .42, p["wood2"], 8).move(s * (w / 2 + .03), y, -deep) + lathe([(.125, 0), (.125, .06), (0, .1)], p["trim"], 8).move(s * (w / 2 + .03), y, .4)
    return g


def bridge(p, w=1.7, L=4, rise=.45, seed=0):
    """A small humped bridge along x. Both ends at z = 0."""
    g = Geo(); n = round(L / .3); R = np.random.default_rng(seed)
    f = lambda x: rise * (1 - (2 * x / L) ** 2)
    for i in range(n):
        x = -L / 2 + L * (i + .5) / n; s = -8 * rise * x / L ** 2
        g += box(L / n - .02, w, .08, mix(p["wood"], light(p["wood"], .4), R.random() * .7), .02, floor=True).turn(y=-np.arctan(s)).move(x, 0, f(x) - .05)
    for s in (-1, 1):
        top = [(x, s * w * .5, f(x) + .55) for x in np.linspace(-L / 2, L / 2, 9)]
        g += tube(top, .05, p["cloth"], 6); g += tube([(x, y, z - .62) for x, y, z in top], .06, p["wood2"], 6)
        for x, y, z in top[::2]: g += tube([(x, y, z - .6), (x, y, z + .06)], .05, p["trim"], 6)
    return g


def signpost(p, arms=((1, "#ff8ea6"), (-1, "#69bfae")), h=1.9):
    g = cyl(.06, h, p["wood2"], 8) + ball(.1, p["gold"], 8).move(0, 0, h - .03)
    for i, (s, c) in enumerate(arms):
        o = [(0, 0), (.85, 0), (1.05, .14), (.85, .28), (0, .28)]; o = [(s * (x - .15), z) for x, z in o]
        g += panel(o, .07, c, r=.02, both=True).move(0, -.03, h - .5 - i * .36)
    return g


def mailbox(p, c=None):
    c = c or p["cloth"]; g = cyl(.05, .75, p["wood2"], 7)
    g += sweep([(-.26, 0), (.26, 0)] + [(.26 * cos(a), .2 + .24 * sin(a)) for a in np.linspace(0, pi, 9)], -.19, .19, c, soft=50).turn(z=0).move(0, 0, .72)
    return (g + box(.04, .05, .24, p["gold"], .01).move(.22, -.05, .95)).turn(z=0)


def notice_board(p, w=1.9, h=1.15):
    g = Geo()
    for s in (-1, 1): g += cyl(.065, 2.05, p["wood2"], 8).move(s * w / 2, 0) + ball(.09, p["gold"], 8).move(s * w / 2, 0, 2.0)
    g += box(w - .04, .09, h, p["wood"], .03, floor=True).move(0, 0, .72) + box(w - .24, .1, h - .2, p["wall5"], .01, floor=True).move(0, -.02, .82)
    R = np.random.default_rng(4)
    for i, c in enumerate((p["trim"], p["cloth"], p["wall4"], p["trim"], p["wall3"])):
        g += box(.36, .02, .3 + .12 * (i % 2), c, .004, floor=True).turn(y=R.uniform(-.1, .1)).move(-.6 + .3 * i, -.08, .95 + .3 * (i % 2)); g += ball(.03, p["accent"], 6).move(-.6 + .3 * i, -.1, 1.28 + .34 * (i % 2))
    L = w / 2 + .22
    g += sweep([(-.36, 0), (-.3, -.04), (0, .2), (.3, -.04), (.36, 0), (0, .3)], -L, L, p["roof"], soft=20).move(0, 0, 1.95)
    return g


def barrel(p, c=None):
    c = c or p["wood"]; g = lathe([(.24, 0), (.31, .2), (.31, .42), (.24, .62), (.2, .6)], c, 12, soft=60)
    for z, r in ((.12, .292), (.48, .294)): g += ring(r, .022, p["metal"], 14, 4).move(0, 0, z)
    return g


def crate(p, w=.6, h=.36, fill=None, seed=0):
    """An open box of round things (fruit, balls of yarn...)."""
    c = p["wood"]; g = Geo(); R = np.random.default_rng(seed)
    for s in (-1, 1): g += box(w, .05, h, c, .015).move(0, s * (w * .36)) + box(.05, w * .7, h, light(c, .1), .015).move(s * (w / 2 - .02), 0)
    g += box(w - .06, w * .68, h * .6, dark(c, .3), .01)
    if fill:
        for i in range(6): g += ball(w * .14, mix(fill, "#ffffff", R.random() * .15), 6, 4).move((i % 3 - 1) * w * .29, (i // 3 - .5) * w * .32, h * .62 + R.uniform(0, .04))
    return g


def planter(p, r=.32, h=.38, c=None, plant=None):
    c = c or p["wall2"]; g = lathe([(r * .72, 0), (r, h - .08), (r * 1.1, h - .08), (r * 1.1, h), (r * .92, h), (r * .9, h - .06)], c, 14, soft=30); g += cyl(r * .9, .02, p["wood2"], 12, bevel=0).move(0, 0, h - .06)
    return g + plant.copy().move(0, 0, h - .06) if plant is not None else g


def well(p, r=.62):
    g = lathe([(r + .06, 0), (r + .02, .5), (r + .12, .52), (r + .12, .64), (r - .08, .64), (r - .1, .2)], p["foot"], 18, soft=30, close=False).mottle(.15, .3)
    g += slab(circle(r - .08, 18), .02, p["water"], r=0).mat("gloss").move(0, 0, .38)
    for s in (-1, 1): g += box(.1, .1, 1.7, p["wood"], .02).move(s * (r + .02), 0)
    return g + tube([(-r, 0, 1.4), (r, 0, 1.4)], .05, p["wood2"], 6)


def bunting(p, a, b, n=9, sag=.35, colors=None):
    """One string of flags between two points. Use at most one in a place."""
    a, b = np.array(a, float), np.array(b, float); colors = colors or [p["cloth"], p["gold"], p["roof3"], p["roof2"]]
    f = lambda t: a + (b - a) * t - (0, 0, sag * 4 * t * (1 - t)); g = tube([f(t) for t in np.linspace(0, 1, 13)], .012, p["cloth2"], 4)
    for i in range(n):
        q0, q1 = f((i + .15) / n), f((i + .85) / n); m = (q0 + q1) / 2 - (0, 0, .24); c = colors[i % len(colors)]
        t = Geo([q0, q1, m], [(0, -1, 0)] * 3, np.tile(mix(c, c, 0), (3, 1)), [(0, 2, 1), (0, 1, 2)], ["paint"] * 2); g += t
    return g


def cloud(p, seed=0, r=1.5):
    from geo import blob
    R = np.random.default_rng(seed); bs = [(i * r * .55 - r, R.uniform(-.2, .2) * r, r * .3, r * R.uniform(.35, .62)) for i in range(5)]
    g = blob(bs, "#ffffff", detail=r * .13, tris=220); g.P[:, 2] = np.maximum(g.P[:, 2], 0); return g.grad("#f1dff0", "#ffffff")
