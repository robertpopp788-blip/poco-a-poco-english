"""Things that grow. Every function returns a Geo standing on z = 0. Give each a few seeds, then reuse them with Scene.asset/put."""
from math import cos, pi, sin, tau

import numpy as np

from geo import Geo, ball, blob, box, circle, cyl, dark, flower_outline, join, lathe, leaf, light, mix, ring, sheet, slab, tube, unit


def _crown(balls, lo, mid, hi, detail=.13, tris=560, mat="leaf", k=.42, smooth=3):
    """A crown of soft lobes. The creases between lobes stay visible and catch the baked shade."""
    g = blob(balls, detail=detail, tris=tris, smooth=smooth)
    z = g.P[:, 2]; a, b = z.min(), z.max()
    g.grad(lo, mid, a, a + (b - a) * .5)
    up = np.clip((z - a) / (b - a), 0, 1) * .55 + np.clip(g.N[:, 2], 0, 1) * .45
    top = g.copy().paint(hi).C
    t = np.clip((up - .5) / .5, 0, 1)[:, None]
    g.C = g.C * (1 - t) + top * t
    B = np.array([q[:4] for q in balls]); d = np.sqrt(((g.P[:, None] - B[None, :, :3]) ** 2).sum(2)) - B[None, :, 3]
    lobe = np.argmin(d, 1); own = np.random.default_rng(len(balls)).uniform(-.09, .12, len(balls))[lobe]    # each lobe a shade of its own
    inner = np.sort(d, 1); crease = np.clip((inner[:, 1] - inner[:, 0]) / .16, 0, 1) if len(balls) > 1 else 1
    g.shade(lambda P, N: (1 + own) * (.84 + .16 * crease))
    return g.puffy(k=k).mat(mat)


def trunk(h, r, c, c2, lean=0, forks=2, seed=0):
    R = np.random.default_rng(seed)
    g = tube([(0, 0, -.1), (lean * .2, 0, h * .3), (lean * .7, 0, h * .7), (lean, 0, h)], [r * 1.7, r * 1.02, r * .85, r * .7], c, 8, steps=6, caps=False)
    for i in range(forks):
        a = i * tau / max(forks, 1) + R.random() * 1.2
        g += tube([(lean * .55, 0, h * .55), (lean * .7 + cos(a) * h * .16, sin(a) * h * .16, h * .85), (lean + cos(a) * h * .32, sin(a) * h * .32, h * 1.12)],
                  [r * .62, r * .5, r * .34], c, 6, steps=4, caps=False)
    return g.grad(c2, c, 0, h * .8)


def tree(p, seed=0, h=3.4, w=1.3, kind="leaf", tris=700, lobes=6):
    """A round garden tree. kind: leaf | bloom (blossom) | gold."""
    R = np.random.default_rng(seed)
    lo, mid, hi = {"leaf": (p["leaf_dark"], p["leaf"], p["leaf2"]), "bloom": (p["bloom_dark"], p["bloom"], p["bloom2"]),
                   "gold": (mix(p["gold"], p["wood"], .55), mix(p["gold"], "#ffb0a0", .3), light(p["gold"], .55))}[kind]
    th = h * .42
    balls = [(0, 0, h * .68, w * .74), (R.uniform(-.1, .1) * w, R.uniform(-.1, .1) * w, h * .9, w * .5)]
    n = lobes; a0 = R.random() * tau
    for i in range(n):
        a = a0 + i * tau / n + R.uniform(-.2, .2); r = w * R.uniform(.4, .52)
        balls.append((cos(a) * w * .74, sin(a) * w * .74, h * R.uniform(.5, .64), r))
    for i in range(4):
        a = a0 + .6 + i * tau / 4 + R.uniform(-.2, .2); balls.append((cos(a) * w * .52, sin(a) * w * .52, h * R.uniform(.76, .86), w * R.uniform(.36, .46)))
    g = trunk(th * 1.15, w * .13, p["bark"], p["bark2"], R.uniform(-.12, .12), 3, seed)
    return g + _crown(balls, lo, mid, hi, tris=tris)


def pine(p, seed=0, h=4.2, w=1.15, tiers=4):
    """A soft fir: skirts that overlap, with a scalloped hem."""
    R = np.random.default_rng(seed)
    g = tube([(0, 0, -.1), (0, 0, h * .4)], [w * .15, w * .1], p["bark"], 7, caps=False)
    for i in range(tiers):
        t = i / tiers; r = w * (1 - t * .68); z0 = h * (.2 + .2 * i * (1 - .05 * i)); z1 = min(h, z0 + h * .42)
        n = 14; rows = []
        for u, rr, zz in ((0, r * .55, z0 + .1), (.12, r, z0), (.3, r * .86, z0 + (z1 - z0) * .22), (.62, r * .46, z0 + (z1 - z0) * .6), (1, .02, z1)):
            row = []
            for j in range(n + 1):
                a = tau * (j % n) / n + i * .4; k = 1 + (.09 if j % 2 else -.05) * (u < .35)
                row.append((rr * k * cos(a), rr * k * sin(a), zz - (.07 if j % 2 and .1 < u < .3 else 0)))
            rows.append(row)
        s = sheet(rows); s.smooth()
        s.grad(mix(p["pine"], p["leaf_dark"], .5), mix(p["pine"], p["pine2"], .35 + .5 * t), z0, z0 + (z1 - z0) * .75)
        g += s.mat("leaf")
    return g


def cypress(p, seed=0, h=4, w=.55):
    g = tube([(0, 0, -.1), (0, 0, .5)], [w * .3, w * .22], p["bark"], 7, caps=False)
    R = np.random.default_rng(seed)
    balls = [(R.uniform(-.05, .05), R.uniform(-.05, .05), h * t, w * s) for t, s in ((.2, .8), (.36, 1), (.54, .92), (.7, .72), (.84, .48), (.94, .26))]
    return g + _crown(balls, p["leaf_dark"], mix(p["leaf_dark"], p["leaf"], .6), p["leaf"], detail=.12, tris=300, k=.3)


def palm(p, seed=0, h=4.2, fronds=9, lean=.7, c=None):
    R = np.random.default_rng(seed)
    pts = [(0, 0, -.15), (lean * .1, 0, h * .3), (lean * .45, 0, h * .7), (lean, 0, h)]
    g = tube(pts, [.27, .18, .15, .14], p["bark"], 8, steps=9, caps=False).grad(p["bark2"], light(p["bark"], .3), 0, h)
    for i in range(7):                                     # rings on the trunk
        t = (i + 1) / 8; x = lean * t * t
        g += ring(.17 - .03 * t, .025, dark(p["bark"], .15), 8, 4).move(x, 0, h * t)
    a0 = R.random() * tau; lo, hi = p["leaf_dark"], c or p["leaf2"]
    for i in range(fronds):
        a = a0 + tau * i / fronds + R.uniform(-.12, .12); L = R.uniform(1.75, 2.15); up = .75 if i % 3 == 0 else R.uniform(.3, .5)
        rows, n = [], 7
        for j in range(n + 1):
            t = j / n; x = L * t * (1 - .12 * t); z = L * (up * t - (up + .55) * t * t)
            ww = .34 * sin(pi * min(1, .12 + t * .86)) ** .7 * (1.06 if j % 2 else .84)
            rows.append([(x, -ww, z - ww * .55), (x, 0, z), (x, ww, z - ww * .55)])
        f = sheet(rows, two=True); f.C = f.copy().grad(lo, hi, 0, L * .8, axis=0).C
        g += f.mat("leaf").turn(z=a).move(lean, 0, h)
    for i in range(3):
        a = a0 + i * 2.1; g += ball(.12, p["bark2"], 7).move(lean + cos(a) * .14, sin(a) * .14, h - .3)
    return g


def bush(p, seed=0, r=.6, kind="leaf", flowers=0, tris=230):
    R = np.random.default_rng(seed); n = 4; a0 = R.random() * tau
    balls = [(0, 0, r * .55, r * .72)] + [(cos(a0 + i * tau / n) * r * .5, sin(a0 + i * tau / n) * r * .42, r * R.uniform(.34, .5), r * R.uniform(.44, .56)) for i in range(n)]
    lo, mid, hi = (p["leaf_dark"], p["leaf"], p["leaf2"]) if kind == "leaf" else (p["bloom_dark"], p["bloom"], p["bloom2"])
    g = _crown(balls, lo, mid, hi, detail=r * .15, tris=tris, k=.35)
    g.P[:, 2] = np.maximum(g.P[:, 2], -.05)
    if flowers: g += sprinkle(g, flowers, p["petals"][:3], seed, .1)
    return g


def hedge(p, L=2, h=.55, w=.45, seed=0):
    """A clipped, soft hedge along x."""
    R = np.random.default_rng(seed); n = max(2, int(L / .42))
    balls = [(-L / 2 + w * .5 + (L - w) * i / (n - 1), R.uniform(-.03, .03), h * .5, w * .62) for i in range(n)]
    g = blob([(x, y, z * 1.1, r) for x, y, z, r in balls], detail=.12, tris=int(70 * n), smooth=8)
    g.P[:, 2] = np.clip(g.P[:, 2], -.04, None)
    return g.grad(p["leaf_dark"], p["leaf2"], 0, h * 1.05).mat("leaf")


def flower(c, r=.09, center="#ffd166", n=5, h=.28, stem="#6db36b"):
    """One flower on a stem. About 30 triangles."""
    g = Geo()
    if h: g += tube([(0, 0, 0), (.02, 0, h)], .014, stem, 3, caps=False)
    k = n * 2; P = [(0, 0, h + .012)]; T = []
    for i in range(k):
        rr = r if i % 2 == 0 else r * .5
        P.append((rr * cos(tau * i / k), rr * sin(tau * i / k), h + (.03 if i % 2 == 0 else .004)))
    T = [(0, i + 1, (i + 1) % k + 1) for i in range(k)]
    f = Geo(P, [(0, 0, 1)] * len(P), np.tile(mix(c, "#ffffff", .15), (len(P), 1)), T, ["paint"] * len(T)); f.C[0] = mix(c, "#ffffff", .5)
    g += f
    return g + lathe([(r * .3, h + .005), (r * .26, h + .035), (0, h + .045)], center, 6, soft=180, close=False)


def tulip(c, h=.34, stem="#6db36b"):
    g = tube([(0, 0, 0), (.015, 0, h)], .016, stem, 3, caps=False)
    g += lathe([(0, h - .02), (.085, h + .03), (.095, h + .1), (.05, h + .19)], c, 6, soft=180, close=False).grad(dark(c, .15), light(c, .25))
    return g + leaf(.24, .07, stem, .3, .9, 3).turn(y=-.8, z=1).mat("leaf")


def patch(p, seed=0, r=.55, n=9, kind="daisy", colors=None):
    """A small clump of flowers: one mesh to scatter."""
    R = np.random.default_rng(seed); cs = colors or p["petals"]; g = Geo(); spots = []
    for i in range(200):
        a, d = R.random() * tau, r * R.random() ** .6
        q = (cos(a) * d, sin(a) * d)
        if all((q[0] - x) ** 2 + (q[1] - y) ** 2 > (r * .42) ** 2 for x, y in spots): spots.append(q)
        if len(spots) >= n: break
    for i, (x, y) in enumerate(spots):
        c = cs[i % len(cs)]; h = R.uniform(.13, .26)
        f = flower(c, R.uniform(.125, .165), p["gold"] if c != p["gold"] else p["wood"], h=h, stem=p["stem"]) if kind == "daisy" else tulip(c, h + .1, p["stem"])
        g += f.turn(z=R.random() * tau).turn(x=R.uniform(-.2, .2), y=R.uniform(-.2, .2)).move(x, y)
    for i in range(max(3, n // 2)):
        a, d = R.random() * tau, r * R.random()
        g += tuft(p, seed + i, .14, 3).move(cos(a) * d, sin(a) * d)
    return g


def tuft(p, seed=0, h=.2, n=4, c=None):
    """A few blades of grass, lit like the lawn they stand in. Add with ao=0."""
    R = np.random.default_rng(seed); P, C, T = [], [], []
    a0 = R.random() * tau; lo, hi = mix(p["grass2"], p["leaf"], .35), light(c or p["grass_top"], .1)
    for i in range(n):
        a = a0 + i * tau / n + R.uniform(-.3, .3); w = h * .2; L = h * R.uniform(.75, 1.15); o = h * R.uniform(.3, .6)
        k = len(P); x, y = -sin(a) * w, cos(a) * w
        P += [(-x, -y, -.02), (x, y, -.02), (cos(a) * o * .5 + x * .7, sin(a) * o * .5 + y * .7, L * .6), (cos(a) * o, sin(a) * o, L), (cos(a) * o * .5 - x * .7, sin(a) * o * .5 - y * .7, L * .6)]
        C += [lo, lo, mix(lo, hi, .6), hi, mix(lo, hi, .6)]
        for t in ((0, 1, 2), (0, 2, 4), (4, 2, 3)): T += [(k + t[0], k + t[1], k + t[2]), (k + t[0], k + t[2], k + t[1])]
    return Geo(P, [(0, 0, 1)] * len(P), C, T, ["leaf"] * len(T))


def sprinkle(g, n, colors, seed=0, r=.1, up=-.2, centers="#ffd98a"):
    """Small blossoms sitting on the surface of g."""
    R = np.random.default_rng(seed); a, b, c = (g.P[g.T[:, k]] for k in range(3))
    f = np.cross(b - a, c - a); ar = np.linalg.norm(f, axis=1); fn = unit(f); ar = ar * (fn[:, 2] > up); out = Geo(); done = []
    for i in R.choice(len(ar), size=min(n * 8, len(ar) * 4), p=ar / ar.sum()):
        q = (a[i] + b[i] + c[i]) / 3; m = fn[i]
        if any(((q - d) ** 2).sum() < (r * 2.6) ** 2 for d in done): continue
        done.append(q)
        fl = flower(colors[len(done) % len(colors)], r * R.uniform(.85, 1.15), centers, h=0)
        t = np.arccos(np.clip(m[2], -1, 1)); z = np.arctan2(m[1], m[0])
        out += fl.turn(z=R.random() * 6).turn(y=t).turn(z=z).move(*(q + m * .015))
        if len(done) >= n: break
    return out


def reeds(p, seed=0, n=7, h=.8):
    R = np.random.default_rng(seed); g = Geo()
    for i in range(n):
        a, d, hh = R.random() * tau, R.random() * .3, h * R.uniform(.65, 1.1); x, y = cos(a) * d, sin(a) * d
        g += tube([(x, y, -.3), (x + cos(a) * .06, y + sin(a) * .06, hh)], [.016, .01], p["leaf"], 3, caps=False).mat("leaf")
        if i % 2 == 0: g += cyl(.035, .2, p["wood"], 6).move(x + cos(a) * .06, y + sin(a) * .06, hh - .08)
    return g


def lily(p, seed=0, r=.3, bloom=True):
    R = np.random.default_rng(seed); a0 = R.random() * tau
    o = [(0, 0)] + [(r * cos(a0 + .25 + (tau - .5) * i / 12), r * sin(a0 + .25 + (tau - .5) * i / 12)) for i in range(13)]
    g = slab(o, .025, p["leaf"], r=.01).mat("leaf")
    if bloom:
        for i in range(6): g += leaf(.15, .09, p["bloom2"], .4, 1.1, 2).turn(y=-.5, z=i * tau / 6).move(0, 0, .03)
        g += ball(.035, p["gold"], 6).move(0, 0, .04)
    return g


def rock(p, seed=0, r=.5, tall=.75):
    """A soft boulder."""
    R = np.random.default_rng(seed)
    balls = [(R.uniform(-.35, .35) * r, R.uniform(-.3, .3) * r, r * tall * R.uniform(.25, .5), r * R.uniform(.5, .72)) for _ in range(4)]
    g = blob(balls, detail=r * .17, tris=130, smooth=3)
    f = np.round(g.N * 2.2) / 2.2                            # broad flat faces
    g.N = unit(g.N * .45 + unit(f + 1e-6) * .55)
    return g.grad(p["rock2"], light(p["rock"], .25), 0, r * tall * 1.3)


def agave(p, seed=0, r=.7, n=16, c=None):
    g = Geo(); R = np.random.default_rng(seed); c = c or mix(p["pine"], p["rock"], .35)
    for i in range(n):
        t = i / n; f = leaf(r * (1.05 - .3 * t), .2, c, .5, .55, 4); f.C = f.copy().grad(dark(c, .3), light(c, .3), 0, r, axis=0).C
        g += f.turn(y=-.25 - 1.0 * t).turn(z=i * 2.4 + R.uniform(-.1, .1))
    return g.mat("leaf")


def cactus(p, seed=0, h=1.5, c=None):
    c = c or p["leaf_dark"]; g = Geo()
    def arm(pts, r):
        pts = np.array(pts, float); t = tube(pts, r, c, 10, steps=7); return t.grad(dark(c, .15), light(c, .3), 0, h)
    g += arm([(0, 0, -.1), (0, 0, h * .5), (0, 0, h)], [.17, .19, .15])
    g += arm([(.1, 0, h * .4), (.42, 0, h * .43), (.46, 0, h * .8)], [.1, .11, .09]); g += arm([(-.1, 0, h * .3), (-.36, 0, h * .32), (-.4, 0, h * .6)], [.09, .1, .08])
    return g.mat("leaf") + flower(p["bloom"], .12, p["gold"], h=0).move(0, 0, h + .07)
