"""Pieces both islands share: windows, doors, roofs, columns, stairs, plants, street furniture and the terrain."""
from math import atan2, cos, hypot, pi, sin, sqrt, tau
import random

import bpy
from mathutils import Vector
from mathutils.geometry import delaunay_2d_cdt

from solid import Solid, arch, circle, dark, empty, light, mix, rgb, turn_area

GLOW, GLASS = "#ffd98a", "#35566b"
IRON, WOOD, OAK, BARK = "#2f3b52", "#b87a4a", "#8a5637", "#7d5341"
CLAY, CLAY2, CLAY3 = "#d8673e", "#c65532", "#e58455"


# ---------- openings ----------
def span(o): return min(p[0] for p in o), max(p[0] for p in o), min(p[1] for p in o), max(p[1] for p in o)

def grow(o, d):
    """A door or window outline made wider and taller (it keeps its feet)."""
    x0, x1, y0, y1 = span(o)
    mx, sx, sy = (x0 + x1) / 2, (x1 - x0 + 2 * d) / (x1 - x0), (y1 - y0 + d) / (y1 - y0)
    return [(mx + (x - mx) * sx, y0 + (y - y0) * sy) for x, y in o]

def window(s, o, t=.26, frame="#fffaf0", surround=None, sill=None, bars=(1, 2), glow=GLOW, wide=.1, shutters=None):
    """Glass, bars, surround and sill for an opening already cut with s.wall(holes=[o])."""
    x0, x1, y0, y1 = span(o)
    s.plate(o, -t + .01, glow, kind="glow")
    w, mx = x1 - x0, (x0 + x1) / 2
    for i in range(1, bars[0] + 1): s.box(x0 + w * i / (bars[0] + 1), y0, -t + .04, .055, y1 - y0 - .02, .05, frame, b=0)
    for i in range(1, bars[1] + 1): s.box(mx, y0 + (y1 - y0) * i / (bars[1] + 1) - .027, -t + .04, w, .055, .05, frame, b=0)
    if surround: s.band(o, grow(o, wide), .045, surround, t=.05)
    if sill: s.box(mx, y0 - .1, .07, w + .3, .1, .24, sill, b=.025)
    if shutters:
        for k in (-1, 1):
            cx = mx + k * (w * .75 + .05); s.box(cx, y0, .05, w * .46, y1 - y0, .07, shutters, b=.015)
            for i in range(4): s.box(cx, y0 + .1 + (y1 - y0 - .3) * i / 3, .09, w * .34, .1, .03, dark(shutters, .18), b=0)

def door(s, o, t=.3, leaf="#2f6f8f", surround="#fffaf0", wide=.14, knob="#ffcf5a", double=True, panes=False, step=None):
    x0, x1, y0, y1 = span(o)
    s.plate(o, -t + .01, leaf)
    w, h, mx = x1 - x0, y1 - y0, (x0 + x1) / 2
    if surround: s.band(o, grow(o, wide), .06, surround, t=.07)
    for k, hw in ([(-1, w / 4), (1, w / 4)] if double else [(0, w / 2)]):
        cx = mx + k * w / 4
        s.box(cx, y0 + .1, -t + .03, hw * 1.5, h * .3, .045, light(leaf, .14), b=.02)
        if panes: s.plate([(cx - hw * .7, y0 + h * .46), (cx + hw * .7, y0 + h * .46), (cx + hw * .7, y0 + h * .74), (cx - hw * .7, y0 + h * .74)], -t + .03, GLOW, kind="glow")
        else: s.box(cx, y0 + h * .44, -t + .03, hw * 1.5, h * .3, .045, light(leaf, .14), b=.02)
        s.ball(mx + (k * .08 if k else w * .32), y0 + h * .4, -t + .1, .05, knob, 6, 4, kind="gloss")
    if double: s.box(mx, y0, -t + .03, .035, h * .86, .04, dark(leaf, .3), b=0)
    if step: s.box(mx, y0 - .02, .22, w + .5, .1, .6, step, b=.03)


# ---------- roofs ----------
def tiles(s, a, b, c, d, cols=(CLAY, CLAY2, CLAY3), w=.3, lift=.07, eave=True):
    """Barrel tiles on the slope from eave a-b (left to right seen from outside) up to ridge d-c."""
    A, B, C, D = (Vector(p) for p in (a, b, c, d))
    n = max(2, round((B - A).length / w))
    up = (B - A).cross(D - A).normalized()
    s.face([a, b, c, d], cols[1])
    for i in range(n):
        u0, u1 = i / n, (i + 1) / n
        p, q, r, t = A.lerp(B, u0), A.lerp(B, u1), D.lerp(C, u0), D.lerp(C, u1)
        col = cols[(i * 7 + i // 3) % len(cols)]
        e = [p, p.lerp(q, .24) + up * lift, p.lerp(q, .64) + up * lift, p.lerp(q, .88)]
        f = [r, r.lerp(t, .24) + up * lift, r.lerp(t, .64) + up * lift, r.lerp(t, .88)]
        for k in range(3): s.face([tuple(e[k]), tuple(e[k + 1]), tuple(f[k + 1]), tuple(f[k])], [col, col, dark(col, .1), dark(col, .1)])
        if eave: s.face([tuple(v) for v in e], dark(col, .25))

def gable(s, w, d, h, y=0, over=.35, cols=(CLAY, CLAY2, CLAY3), wall="#fff", cap=None, tw=.3):
    """Ridge along x. Walls are w by d and end at height y."""
    a, e = w / 2 + over * .7, d / 2 + over
    drop = h / (d / 2) * over
    tiles(s, (-a, y - drop, e), (a, y - drop, e), (a, y + h, 0), (-a, y + h, 0), cols, tw)
    tiles(s, (a, y - drop, -e), (-a, y - drop, -e), (-a, y + h, 0), (a, y + h, 0), cols, tw)
    for k in (-1, 1):
        x = k * w / 2
        tri = [(x, y, d / 2), (x, y, -d / 2), (x, y + h * .985, 0)]
        s.face(tri if k > 0 else tri[::-1], wall)
        s.tube([(k * a, y - drop, e), (k * a, y + h, 0), (k * a, y - drop, -e)], .075, cap or cols[2], 5)
        for j in (-1, 1):
            s.both([(k * a, y - drop - .03, j * e), (k * a, y + h - .03, 0), (x, y + h - .03, 0), (x, y - drop - .03, j * e)], dark(cols[0], .3))
    s.tube([(-a, y + h + .03, 0), (a, y + h + .03, 0)], .11, cap or cols[2], 6)

def hip(s, w, d, h, y=0, over=.35, cols=(CLAY, CLAY2, CLAY3), ridge=None, cap=None, tw=.3):
    a, e = w / 2 + over, d / 2 + over
    r = max(0, w / 2 - d / 2) if ridge is None else ridge
    y0 = y - .06
    tiles(s, (-a, y0, e), (a, y0, e), (r, y + h, 0), (-r, y + h, 0), cols, tw)
    tiles(s, (a, y0, -e), (-a, y0, -e), (-r, y + h, 0), (r, y + h, 0), cols, tw)
    tiles(s, (a, y0, e), (a, y0, -e), (r, y + h, 0), (r, y + h, 0), cols, tw)
    tiles(s, (-a, y0, -e), (-a, y0, e), (-r, y + h, 0), (-r, y + h, 0), cols, tw)
    for k in (-1, 1):
        for j in (-1, 1): s.tube([(k * a, y0 + .03, j * e), (k * r, y + h + .03, 0)], .08, cap or cols[2], 5)
    if r > 0: s.tube([(-r, y + h + .03, 0), (r, y + h + .03, 0)], .1, cap or cols[2], 6)
    s.face([(-a, y0, -e), (a, y0, -e), (a, y0, e), (-a, y0, e)], dark(cols[0], .35))

def cornice(s, w, d, y, col, steps=((.1, .1), (.2, .12)), x=0, z=0):
    for out, h in steps:
        s.box(x, y, z, w + 2 * out, h, d + 2 * out, col, b=.03, bottom=True); y += h
    return y


# ---------- stone ----------
def column(s, x, y, z, r, h, col="#fff6e6", n=12, gold=None):
    s.box(x, y, z, r * 3, r * .7, r * 3, col, b=.03)
    s.lathe(x, y, z, [(r * 1.35, r * .7), (r * 1.35, r), (r * 1.02, r * 1.3), (r, h * .3), (r * .86, h - r * 1.9), (r * 1.05, h - r * 1.8), (r * 1.05, h - r * 1.5), (r * .9, h - r * 1.4), (r * 1.4, h - r * .8)], col, n, cap=False)
    s.box(x, y + h - r * .8, z, r * 3.1, r * .8, r * 3.1, gold or col, b=.03, bottom=True)

def stairs(s, x, y, z, w, rise, run, n, col="#f4e8d2", top=None):
    """Climbs toward -z, first riser at z. Each tread is a full block, so the engine reads real steps."""
    for i in range(n):
        d = run * (n - i) / n
        s.box(x, y + rise * i / n, z - run + d / 2, w, rise / n, d, col, b=.025, top=top or light(col, .25))

def balustrade(s, pts, y, col="#fff6e6", h=.72, gap=.36, posts=True):
    for (x0, z0), (x1, z1) in zip(pts, pts[1:]):
        l, a = hypot(x1 - x0, z1 - z0), atan2(-(z1 - z0), x1 - x0)
        with s.at(x0, y, z0, a):
            s.box(l / 2, 0, 0, l, .1, .24, col, b=.02); s.box(l / 2, h - .1, 0, l, .1, .26, col, b=.03, bottom=True)
            n = max(1, round(l / gap))
            for i in range(n): s.lathe(l * (i + .5) / n, .1, 0, [(.05, 0), (.09, .16), (.045, .36), (.07, h - .2)], col, 6, cap=False)
            if posts:
                for x in (0, l): s.box(x, 0, 0, .34, h + .08, .34, col, b=.04)


# ---------- plants ----------
def blob(s, x, y, z, r, col, seed=0, sy=.8, n=9, m=6, bump=.12, top=None):
    """One soft clump of leaves, brighter where the sun reaches."""
    rnd = random.Random(seed)
    ph = [rnd.uniform(0, tau) for _ in range(3)]
    lo, hi = dark(col, .28), top or light(mix(col, "#ffe27a", .3), .06)
    rows = []
    for j in range(m + 1):
        t = -pi / 2 + pi * j / m
        row = []
        for i in range(n):
            a = tau * (i + .5 * (j % 2)) / n
            q = r * (1 + bump * sin(3 * a + ph[0] + 2 * t) + bump * .8 * sin(5 * t + ph[1]) * cos(2 * a + ph[2]))
            row.append((x + q * cos(t) * sin(a), y + q * sy * sin(t), z + q * cos(t) * cos(a)))
        rows.append([(x, y + r * sy * sin(t), z)] * n if j in (0, m) else row)
    def shade(p): return mix(lo, hi, max(0, min(1, .5 + .55 * (p[1] - y) / (r * sy) + .12 * (p[2] - z) / r - .1 * (p[0] - x) / r)))
    for j in range(m):
        for i in range(n):
            k = (i + 1) % n
            p = [rows[j][i], rows[j][k], rows[j + 1][k], rows[j + 1][i]]
            if j == 0: p = [p[0], p[2], p[3]]
            elif j == m - 1: p = p[:3]
            s.face(p, [shade(q) for q in p], "leaf")

def trunk(s, pts, r, r1, col=BARK, n=7): s.tube(pts, r, col, n, r1, cap=False)

def laurel(s, x, y, z, h=3.3, r=1.35, seed=0, col="#3f8f55"):
    """The clipped Indian laurel of Mexican plazas: whitewashed foot, straight trunk, a tight drum of leaves."""
    s.cyl(x, y - .1, z, .19, .95, "#fdf6ea", 8); trunk(s, [(x, y + .8, z), (x, y + h - r * .7, z)], .17, .14)
    lo, hi = dark(col, .25), light(mix(col, "#ffe27a", .25), .05)
    n, rows, y0 = 12, [], y + h - r * .75
    for q, u in [(.0, 0), (.6, .0), (.96, .16), (1.03, .5), (.96, .86), (.6, 1.12), (0, 1.2)]:
        rows.append([(x + r * q * (1 + .05 * sin(5 * tau * i / n + seed + u * 4)) * sin(tau * i / n), y0 + r * u, z + r * q * (1 + .05 * sin(5 * tau * i / n + seed + u * 4)) * cos(tau * i / n)) for i in range(n)])
    rows[0], rows[-1] = [rows[0][0]] * n, [rows[-1][0]] * n
    s.rings(rows, lambda i, j: mix(lo, hi, min(1, j / 5)), kind="leaf")

def palm(s, x, y, z, h=5, lean=.4, yaw=0, r=1.9, seed=0, col="#3d9a5f"):
    """Royal palm: a pale, slightly swollen trunk, a green crownshaft, arching fronds with drooping leaflets."""
    dx, dz = lean * sin(yaw), lean * cos(yaw)
    pts = [(x + dx * t * t, y - .1 + (h + .1) * t, z + dz * t * t) for t in (0, .25, .5, .75, 1)]
    s.tube(pts, .21, "#cdb79c", 8, .14, cap=False); s.cyl(x, y - .1, z, .3, .22, "#b9a187", 8, r2=.22)
    tx, ty, tz = pts[-1]
    s.cyl(tx, ty - .1, tz, .15, .62, "#7fb45f", 7, r2=.1)
    rnd = random.Random(seed)
    n = 9
    for i in range(n):
        a = tau * i / n + rnd.uniform(-.14, .14) + seed; up = .55 if i % 2 else .1; q = r * rnd.uniform(.92, 1.08)
        spine = [(q * t, .5 + up * 1.5 * sin(pi * t * .62) - (1.15 - up * .5) * t ** 2.3) for t in (0, .22, .45, .68, .88, 1)]
        wid = [.05, .36, .46, .4, .22, .02]
        ca, sa = sin(a), cos(a)
        def P(d, e, side, drop): return (tx + ca * d + sa * side, ty + e - drop, tz + sa * d - ca * side)
        c0, c1 = dark(col, .12) if i % 2 else rgb(col), light(mix(col, "#d8e36a", .45), .04)
        for k in range(5):
            (d0, e0), (d1, e1) = spine[k], spine[k + 1]
            for sd in (-1, 1):
                p = [P(d0, e0, 0, 0), P(d1, e1, 0, 0), P(d1 + .04, e1, sd * wid[k + 1], wid[k + 1] * .55), P(d0 + .04, e0, sd * wid[k], wid[k] * .55)]
                s.both(p, [mix(c0, c1, (k + v) / 6) for v in (0, 1, 1, 0)], "leaf")

def pine(s, x, y, z, h=5, r=1.1, seed=0, col="#2f7f5e"):
    """Slim cypress, a quiet dark accent that frames pale buildings."""
    s.cyl(x, y - .1, z, .13, .6, BARK, 6)
    n = 9; prof = [(.0, .3), (.72, .55), (1, 1.25), (.93, h * .42), (.66, h * .68), (.34, h * .87), (0, h)]
    rows = [[(x + r * .62 * q * (1 + .09 * sin(4 * tau * i / n + j * 1.7 + seed)) * sin(tau * (i + .5 * (j % 2)) / n), y + u, z + r * .62 * q * (1 + .09 * cos(3 * tau * i / n + j + seed)) * cos(tau * (i + .5 * (j % 2)) / n)) for i in range(n)] for j, (q, u) in enumerate(prof)]
    rows[0] = [rows[0][0]] * n; rows[-1] = [rows[-1][0]] * n
    s.rings(rows, lambda i, j: mix(dark(col, .22), light(mix(col, "#c9e07a", .3), .04), j / 6), kind="leaf")

def ahuejote(s, x, y, z, h=5.6, seed=0, col="#8fb95a"):
    """Bonpland willow, the narrow upright tree whose roots hold the chinampa banks together."""
    trunk(s, [(x, y - .3, z), (x + .05, y + h * .5, z)], .16, .09)
    rnd = random.Random(seed)
    for k, (u, r) in enumerate([(.26, .42), (.42, .56), (.58, .58), (.74, .5), (.9, .32)]):
        blob(s, x + rnd.uniform(-.12, .12), y + h * u, z + rnd.uniform(-.12, .12), r * h / 5.1, col, seed * 9 + k, sy=1.75, n=7, m=5, bump=.14)

def bigtree(s, x, y, z, h=4.6, r=1.7, seed=0, col="#a273d6", top=None, bark=BARK, petals=None):
    """A wide shade tree with a forked trunk. In purple it is a jacaranda, in green a spreading fig."""
    rnd = random.Random(seed + 40)
    fork = (x, y + h * .36, z)
    trunk(s, [(x + .05, y - .15, z), (x, y + h * .2, z), fork], .27, .2, bark, 8)
    for k in range(5):
        a = tau * k / 5 + seed; d = r * .92; q = r * rnd.uniform(.6, .74); yy = y + h * rnd.uniform(.66, .78)
        px, pz = x + d * sin(a), z + d * cos(a)
        trunk(s, [fork, (x + d * .45 * sin(a), y + h * .52, z + d * .45 * cos(a)), (px, yy - q * .2, pz)], .13, .06, bark, 5)
        blob(s, px, yy, pz, q, col, seed * 7 + k, sy=.68, n=9, m=5, top=top)
    blob(s, x, y + h * .93, z, r * .82, col, seed * 7 + 9, sy=.62, n=10, m=5, top=top)
    if petals:
        for k in range(26):
            a, d = rnd.uniform(0, tau), r * 1.7 * sqrt(rnd.random()); px, pz = x + d * sin(a), z + d * cos(a); q = rnd.uniform(.05, .1)
            s.face([(px - q, y + .045, pz), (px, y + .045, pz + q), (px + q, y + .045, pz), (px, y + .045, pz - q)], petals)

def bush(s, x, y, z, r=.6, col="#4f9f5c", seed=0, flowers=None):
    for k, (dx, dz, q) in enumerate([(0, 0, 1), (.75, .1, .7), (-.7, .15, .74)]): blob(s, x + dx * r, y + r * .42 * q, z + dz * r, r * q, col, seed + k, sy=.72, n=8, m=5)
    if flowers:
        rnd = random.Random(seed)
        for _ in range(12):
            a, e = rnd.uniform(0, tau), rnd.uniform(.2, 1.1)
            s.ball(x + r * 1.26 * cos(e) * sin(a), y + r * .45 + r * .72 * sin(e), z + r * 1.02 * cos(e) * cos(a), .075, flowers, 5, 3, kind="leaf")

def bougainvillea(s, pts, r=.42, seed=0, cols=("#e0218a", "#f0479f", "#c4187a")):
    """Magenta masses spilling along points, with a few green leaves showing through."""
    rnd = random.Random(seed)
    for k, (x, y, z) in enumerate(pts):
        c = cols[k % len(cols)]
        blob(s, x, y, z, r * rnd.uniform(.8, 1.2), c, seed * 5 + k, sy=.8, n=7, m=5, bump=.2, top=light(c, .3))
        if k % 3 == 1: blob(s, x + rnd.uniform(-.3, .3), y - r * .5, z + .05, r * .5, "#5a9b52", seed + k, n=6, m=4)

def bed(s, poly, y, soil="#8a5a48", rim="#f4e8d2", flowers=("#ffb21e", "#ff8a1f"), gap=.42, size=.17, seed=0, green="#5fa957"):
    """A planted bed with a low stone rim and neat rows of flowers."""
    if rim: s.prism(poly, y - .3, y + .16, rim, rim, b=.03)
    cx, cz = sum(p[0] for p in poly) / len(poly), sum(p[1] for p in poly) / len(poly)
    inner = [(cx + (x - cx) * .86, cz + (z - cz) * .86) for x, z in poly]
    s.flat(inner, y + .175, soil)
    rnd = random.Random(seed); xs, zs = [p[0] for p in inner], [p[1] for p in inner]
    z, row = min(zs) + gap / 2, 0
    while z < max(zs):
        x = min(xs) + gap / 2 + (gap / 2 if row % 2 else 0)
        while x < max(xs):
            if inside((x, z), inner):
                px, pz, q = x + rnd.uniform(-.05, .05), z + rnd.uniform(-.05, .05), size * rnd.uniform(.85, 1.15)
                s.lathe(px, y + .17, pz, [(q * .9, 0), (q * .5, q * .9)], green, 5, kind="leaf", cap=False)
                c = flowers[(row + int(x * 3)) % len(flowers)]
                s.lathe(px, y + .17 + q * .7, pz, [(q * .35, 0), (q, q * .4), (q * .75, q * .85), (0, q)], lambda i, j, c=c: light(c, .12 * j), 7, kind="leaf", cap=False)
            x += gap
        z += gap * .87; row += 1


# ---------- street ----------
def bench(s, x, y, z, yaw=0, col="#fffaf0", seat=WOOD, w=1.5):
    with s.at(x, y, z, yaw):
        for k in (-1, 1):
            s.tube([(k * w * .42, 0, .22), (k * w * .42, .42, .2), (k * w * .42, .42, -.18), (k * w * .42, .9, -.28)], .04, col, 5)
            s.tube([(k * w * .42, 0, -.24), (k * w * .42, .42, -.18)], .04, col, 5)
        for i in range(3): s.box(0, .41, .16 - i * .17, w, .05, .14, seat, b=.015, bottom=True)
        for i in range(2):
            with s.at(0, .56 + i * .19, -.23 - i * .035, pitch=-.16): s.box(0, 0, 0, w, .13, .045, seat, b=.015, bottom=True)

def lamp(s, x, y, z, h=2.5, col=IRON, arms=1):
    s.lathe(x, y - .05, z, [(.2, 0), (.2, .12), (.1, .24), (.055, .5), (.045, h - .1), (.09, h - .05), (.09, h)], col, 8)
    heads = [(0, h)] if arms == 1 else [(-.38, h - .15), (.38, h - .15)]
    if arms > 1: s.tube([(x - .38, y + h - .15, z), (x - .3, y + h - .3, z), (x, y + h - .2, z), (x + .3, y + h - .3, z), (x + .38, y + h - .15, z)], .03, col, 5)
    for dx, yy in heads:
        s.lathe(x + dx, y + yy, z, [(.08, 0), (.17, .3)], "#ffdf9a", 6, kind="glow", cap=False)
        s.lathe(x + dx, y + yy + .3, z, [(.22, 0), (.06, .16), (0, .24)], col, 6, cap=False)
    return (x, y + h + .1, z)

def pot(s, x, y, z, r=.3, col=CLAY, plant="#4f9f5c", flower=None, seed=0):
    s.lathe(x, y, z, [(r * .62, 0), (r * .98, r * 1.05), (r * 1.1, r * 1.05), (r * 1.1, r * 1.3)], col, 9, cap=False)
    s.cyl(x, y, z, r, r * 1.12, "#6b4638", 9)
    if plant: blob(s, x, y + r * 1.75, z, r * 1.15, plant, seed, n=7, m=5)
    if flower:
        rnd = random.Random(seed)
        for _ in range(7):
            a = rnd.uniform(0, tau); s.ball(x + r * .85 * sin(a), y + r * rnd.uniform(1.8, 2.5), z + r * .85 * cos(a), r * .28, flower, 5, 3, kind="leaf")

def mooring(s, x, y, z, r=.13, h=1.1, col=BARK):
    s.cyl(x, y - h, z, r, h + .55, col, 8, b=.04); s.cyl(x, y + .32, z, r + .025, .1, "#f3ead9", 8, cap=False)

def pier(s, x, z0, z1, y=.72, w=2.4, col=WOOD):
    n = round((z1 - z0) / .36)
    for i in range(n):
        c = (rgb(col), light(col, .1), dark(col, .08))[(i * 5) % 3]
        s.box(x, y - .1, z0 + (z1 - z0) * (i + .5) / n, w, .1, (z1 - z0) / n - .045, c, b=.015)
    for k in (-1, 1): s.box(x + k * w * .36, y - .3, (z0 + z1) / 2, .16, .2, z1 - z0, dark(col, .3), b=0)


# ---------- text, only where v90 already had it ----------
def text(s, string, size, col, depth=.02, kind=None):
    cu = bpy.data.curves.new("t", "FONT"); cu.body = string; cu.size = size; cu.align_x = "CENTER"; cu.align_y = "CENTER"; cu.resolution_u = 2
    o = bpy.data.objects.new("t", cu); bpy.context.collection.objects.link(o)
    bpy.context.view_layer.update()
    me = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    for p in me.polygons:
        q = [me.vertices[i].co for i in p.vertices]
        q = [(v.x, v.y, depth) for v in q]
        s.face(q if turn_area([v[:2] for v in q]) > 0 else q[::-1], col, kind)
    bpy.data.objects.remove(o); bpy.data.curves.remove(cu)


# ---------- terrain ----------
def smooth_loop(pts, step=.8, closed=True):
    """Catmull-Rom through the points, resampled to even steps."""
    n, out = len(pts), []
    def g(k): return pts[k % n] if closed else pts[max(0, min(n - 1, k))]
    for i in range(n if closed else n - 1):
        p0, p1, p2, p3 = g(i - 1), g(i), g(i + 1), g(i + 2)
        m = max(1, round(hypot(p2[0] - p1[0], p2[1] - p1[1]) / step))
        for j in range(m):
            t = j / m
            out.append(tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3) for a, b, c, d in zip(p0, p1, p2, p3)))
    if not closed: out.append(tuple(pts[-1]))
    return out

def seg(p, a, b):
    dx, dz = b[0] - a[0], b[1] - a[1]; l = dx * dx + dz * dz or 1e-9
    t = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / l))
    return hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz)

def inside(p, poly):
    r = False
    for i, (a, b) in enumerate(poly):
        c, d = poly[i - 1]
        if (b > p[1]) != (d > p[1]) and p[0] < (c - a) * (p[1] - b) / (d - b) + a: r = not r
    return r

def signed(p, poly):
    d = min(seg(p, poly[i - 1], poly[i]) for i in range(len(poly)))
    return d if inside(p, poly) else -d

def offset(poly, d):
    """Move a loop inward by d (outward when negative)."""
    k = 1 if turn_area(poly) > 0 else -1
    out, n = [], len(poly)
    for i in range(n):
        (ax, az), (cx, cz) = poly[i - 1], poly[(i + 1) % n]; l = hypot(cx - ax, cz - az) or 1
        out.append((poly[i][0] - k * (cz - az) / l * d, poly[i][1] + k * (cx - ax) / l * d))
    return out

def ribbon(pts, w, step=.7):
    """Outline of a street: a smooth centre line with width w (one number, or one per point's share of the way)."""
    c = smooth_loop(pts, step, closed=False)
    L, R = [], []
    for i, p in enumerate(c):
        a, b = c[max(0, i - 1)], c[min(len(c) - 1, i + 1)]; l = hypot(b[0] - a[0], b[1] - a[1]) or 1
        q = w(i / (len(c) - 1)) if callable(w) else w
        nx, nz = -(b[1] - a[1]) / l * q / 2, (b[0] - a[0]) / l * q / 2
        L.append((p[0] + nx, p[1] + nz)); R.append((p[0] - nx, p[1] - nz))
    return L + R[::-1]

def terrain(name, regions, height, colour, extent, grid=1.15):
    """One watertight ground mesh. regions = [(id, outline)], later ones win. Region edges stay crisp.
    height(point, id) and colour(point, y, id) paint it."""
    pts, edges = [], []
    for _, poly in regions:
        n = len(pts); pts += poly; edges += [(n + i, n + (i + 1) % len(poly)) for i in range(len(poly))]
    lines = [(poly[i - 1], poly[i]) for _, poly in regions for i in range(len(poly))]
    x0, z0, x1, z1 = extent; rnd = random.Random(5)
    z, k = z0, 0
    while z < z1:
        x = x0 + (grid / 2 if k % 2 else 0)
        while x < x1:
            p = (x + rnd.uniform(-.2, .2), z + rnd.uniform(-.2, .2))
            if all(abs(a[0] - p[0]) > 2 or abs(a[1] - p[1]) > 2 or seg(p, a, b) > .42 for a, b in lines): pts.append(p)
            x += grid
        z += grid; k += 1
    vs, _, fs, *_ = delaunay_2d_cdt([Vector(p) for p in pts], edges, [], 0, 1e-4)
    s = Solid(name)
    for f in fs:
        p = [(vs[i].x, vs[i].y) for i in f]; c = (sum(q[0] for q in p) / 3, sum(q[1] for q in p) / 3)
        k = None
        for rid, poly in regions:
            if inside(c, poly): k = rid
        if k is None: continue
        if turn_area(p) > 0: p = p[::-1]
        ys = [height(q, k) for q in p]
        s.face([(q[0], y, q[1]) for q, y in zip(p, ys)], [colour(q, y, k) for q, y in zip(p, ys)])
    return s

def noise(x, z): return .5 + .25 * sin(x * .43 + 1.3 * sin(z * .31)) + .25 * sin(z * .52 + 1.7 * sin(x * .23) + 2)
