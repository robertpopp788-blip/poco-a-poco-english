"""The Talavera pueblo. The church takes its tiled brick front from the churches round Puebla, the arcade from Tlacotalpan,
the workshop from the potters' bottle kilns, the boats from the canals of Xochimilco. All drawn from scratch."""
from math import cos, pi, sin, tau

import numpy as np

import parts as K
from arch_parts import balustrade, column, door, gable, grow, stairs, tiles, window
from geo import Geo, ball, box, circle, cyl, dark, lathe, light, mix, panel, ring, rounded, sheet, slab, tube
from letters import sign as board, text
from palette import TALAVERA as P
from solid import Solid, arch, circle as ring_pts

OCHRE, OCHRE2, WHITE, CLAY, BLUE, SKY, SUN = "#f0b03a", "#f8cc6e", "#fffaf0", "#d9714b", "#1f55b5", "#7fb0e8", "#ffc93c"
STONE, PINK, GREEN, IRON = "#f3dcb8", "#e8408f", "#2f8f6e", "#22386e"
GLOW, DEEP = "#fff0c8", "#1b3f8a"                                     # names: warm light on blue enamel, lit after sunset


def name(s, t, x, y, z, h, c=DEEP, ink=GLOW, rim=SUN, w=None, fit=None):
    """A name in blue enamel on a wall, in the wall's own frame."""
    from letters import wide
    if fit and wide(t, h) > fit: h *= fit / wide(t, h)
    W, H = w or wide(t, h) + .3, h * 1.56
    s.box(x, y, z + .02, W + .1, H + .1, .04, rim, b=.015); s.box(x, y + .05, z + .05, W, H, .06, c, b=.015, kind="gloss"); s.write(t, x, y + .05 + .28 * h, z + .085, h, ink, kind="glow")


# ---------- tiles ----------
def tile(s, x, y, z, w, kind=0, a=WHITE, b=BLUE, c=SUN):
    """One Talavera tile on a facade: a flower, a diamond or quarter circles."""
    h = w / 2 * .97
    s.face([(x - h, y - h, z), (x + h, y - h, z), (x + h, y + h, z), (x - h, y + h, z)], a, "gloss")
    if kind == 0:
        q = h * .86; s.face([(x, y - q, z + .008), (x + q, y, z + .008), (x, y + q, z + .008), (x - q, y, z + .008)], b, "gloss")
        q = h * .4; s.face([(x, y - q, z + .014), (x + q, y, z + .014), (x, y + q, z + .014), (x - q, y, z + .014)], c, "gloss")
    elif kind == 1:
        for i in range(4):
            t = i * pi / 2 + pi / 4; u = (cos(t), sin(t)); v = (-u[1], u[0]); m = h * .62
            s.face([(x, y, z + .01), (x + u[0] * m - v[0] * m * .42, y + u[1] * m - v[1] * m * .42, z + .01), (x + u[0] * m * 1.7, y + u[1] * m * 1.7, z + .01), (x + u[0] * m + v[0] * m * .42, y + u[1] * m + v[1] * m * .42, z + .01)], b, "gloss")
        s.face([(x + h * .26 * cos(tau * i / 6), y + h * .26 * sin(tau * i / 6), z + .016) for i in range(6)], c, "gloss")
    else:
        for i in range(4):
            cx, cy = x + (h if i in (0, 3) else -h), y + (h if i < 2 else -h); t0 = pi + i * pi / 2
            s.face([(cx, cy, z + .01)] + [(cx + h * .8 * cos(t0 + pi / 2 * j / 4), cy + h * .8 * sin(t0 + pi / 2 * j / 4), z + .01) for j in range(5)], b, "gloss")


def tiled(s, x0, x1, y0, y1, z, w=.4, holes=(), pick=lambda i, j: (i + j) % 2, a=WHITE, b=BLUE, c=SUN):
    """A field of tiles, leaving out the ones that meet an opening (x0, x1, y0, y1)."""
    n, m = max(1, round((x1 - x0) / w)), max(1, round((y1 - y0) / w)); u, v = (x1 - x0) / n, (y1 - y0) / m
    for i in range(n):
        for j in range(m):
            x, y = x0 + u * (i + .5), y0 + v * (j + .5)
            if any(x + u / 2 > h[0] and x - u / 2 < h[1] and y + v / 2 > h[2] and y - v / 2 < h[3] for h in holes): continue
            with s.at(x, y, 0, s=(1, v / u, 1)): tile(s, 0, 0, z, u, pick(i, j), a, b, c)


def notched(w, h, arches, n=9):
    """A wall outline with archways cut up from the ground: arches = [(centre, half width, springing height)]."""
    o = [(w / 2, 0), (w / 2, h), (-w / 2, h), (-w / 2, 0)]
    for c, r, y in arches: o += [(c - r, 0)] + [(c - r * cos(pi * i / n), y + r * sin(pi * i / n)) for i in range(n + 1)] + [(c + r, 0)]
    return o


def twisted(s, x, y, z, r, h, a=BLUE, b=WHITE, n=10, m=9):
    """A little column wound with two colours of tile."""
    s.box(x, y, z, r * 3, r * 1.2, r * 3, WHITE, b=.02)
    s.lathe(x, y + r * 1.2, z, [(r, (h - r * 2.6) * j / m) for j in range(m + 1)], lambda i, j: a if (i + j) % 5 < 2 else b, n, cap=False, kind="gloss")
    s.lathe(x, y + h - r * 1.6, z, [(r, 0), (r * 1.5, r * .5), (r * 1.5, r * .8)], SUN, n, cap=False); s.box(x, y + h - r * .8, z, r * 3.2, r * .8, r * 3.2, WHITE, b=.02, bottom=True)


def tiled_dome(s, x, y, z, r, h, n=32, m=10, cols=(SUN, BLUE, WHITE), cut=.12):
    prof = [(r * cos(t), h * sin(t)) for t in np.linspace(0, pi / 2 - cut, m + 1)]
    def col(i, j):
        k = (min(i % 8, 8 - i % 8) + j) % 5
        return cols[1] if k < 2 else (cols[2] if k == 2 else cols[0])
    s.lathe(x, y, z, prof, col, n, cap=False, kind="gloss")
    for i in range(8): a = tau * i / 8; s.tube([(x + (q + .015) * sin(a), y + v, z + (q + .015) * cos(a)) for q, v in prof], .055, WHITE, 5, .03, cap=False)
    return y + prof[-1][1]


def cross(s, x, y, z, k=1): s.box(x, y, z, .07 * k, .75 * k, .07 * k, IRON, b=.01); s.box(x, y + .44 * k, z, .42 * k, .07 * k, .07 * k, IRON, b=.01, bottom=True)


# ---------- the church ----------
def church():
    """San Poco: a painted front of brick and tile, a wavy gable, and a dome in yellow and blue zigzags."""
    s = Solid("church"); W, D, H, f = 6.4, 9.6, 5.0, 4.8
    s.box(0, 0, -.2, W, H, D - .4, OCHRE, b=0); s.box(0, 0, -.2, W + .24, .5, D - .2, CLAY, b=.05)
    s.box(0, H, -.2, W + .3, .18, D - .3, WHITE, b=.04, bottom=True)
    for k in (-1, 1):
        for i in range(8): s.lathe(k * (W / 2 - .05), H + .18, 3.6 - i * 1.12, [(.3, 0), (.3, .25), (.2, .48), (0, .6)], OCHRE2, 8, sx=.6, cap=False)      # merlons
        for z in (2.4, -.2, -2.8): s.box(k * (W / 2 + .2), 0, z - 1.3, .5, 3.9, .6, OCHRE2, b=.06)
        with s.at(k * W / 2, 0, -.2, k * pi / 2):
            for x in (-2.4, 0.2, 2.8): o = arch(x - .32, x + .32, 2.5, 3.4); s.plate(o, .04, "#ffd98a", kind="glow"); s.band(o, grow(o, .14), .09, WHITE, t=.1)
    # the front
    half = [(3.7, 0), (3.7, 5.0), (3.62, 5.3), (3.35, 5.42), (3.05, 5.46), (2.9, 5.75), (2.62, 6.1), (2.2, 6.28), (1.82, 6.32), (1.72, 6.62), (1.5, 6.98), (1.12, 7.2), (.72, 7.28), (.6, 7.5), (.34, 7.72), (0, 7.8)]
    top = half + [(-x, y) for x, y in half[-2::-1]]
    dr, ow = arch(-.78, .78, 0, 1.75), arch(-.55, .55, 3.75, 4.35)
    with s.at(0, 0, f + .1):
        s.wall(top, [dr, ow], .34, OCHRE)
        s.plate([(x, y) for x, y in top], -.42, OCHRE, t=.02)
        for (x0, y0), (x1, y1) in zip(top[1:-1], top[2:-1]):                # returns behind the wave
            s.face([(x0, y0, 0), (x0, y0, -.5), (x1, y1, -.5), (x1, y1, 0)][::-1], OCHRE2)
        s.tube([(x, y + .02, -.02) for x, y in top[1:-1]], .1, WHITE, 6)
        s.box(0, 0, .02, 7.6, .46, .34, CLAY, b=.04)
        s.plate(dr, -.33, "#8a4a2c"); door_planks(s, .78, 2.5, -.32)
        s.band(dr, grow(dr, .24), .07, WHITE, t=.08)
        for i in range(9): t = pi * (i + .5) / 9; tile_at(s, cos(t) * .9, 1.75 + sin(t) * .9, .1, .2, BLUE if i % 2 else SUN, t)
        # tile fields either side, brick between
        for k in (-1, 1):
            a, b = sorted((k * 1.72, k * 2.56)); tiled(s, a, b, .62, 2.96, .03, .42, pick=lambda i, j: (i + j) % 2)
            a, b = sorted((k * 1.72, k * 2.56)); tiled(s, a, b, 3.62, 4.88, .03, .42, pick=lambda i, j: 2, b=CLAY, a=SUN)
            for x in (1.42, 2.9): twisted(s, k * x, .46, .3, .13, 2.62)
            for x in (1.42, 2.9): twisted(s, k * x, 3.5, .24, .1, 1.5, CLAY, SUN)
            s.box(k * 3.42, .46, .06, .4, 4.6, .16, WHITE, b=.04)
            s.lathe(k * 3.42, 5.32, .02, [(.2, 0), (.12, .1), (.26, .32), (.22, .5), (.08, .58), (.06, .8), (0, .9)], lambda i, j: BLUE if j in (2, 3) else WHITE, 8, cap=False, kind="gloss")
        s.box(0, 3.1, .1, 7.3, .14, .62, WHITE, b=.04, bottom=True); s.box(0, 3.24, .08, 7.1, .16, .5, BLUE, b=0); s.box(0, 3.4, .1, 7.4, .12, .66, WHITE, b=.04, bottom=True)
        s.box(0, 5.02, .06, 7.0, .13, .5, WHITE, b=.04, bottom=True); name(s, "LA IGLESIA", 0, 3.04, .42, .34)
        window(s, ow, .34, WHITE, WHITE, None, bars=(1, 1), wide=.16)
        tiled(s, -.92, .92, 5.3, 6.1, .03, .4, pick=lambda i, j: 1)
        q = ring_pts(0, 6.62, .27, 14); s.plate(q, .05, "#ffd98a", kind="glow"); s.band(q, ring_pts(0, 6.62, .42, 14), .08, WHITE, t=.08)
        cross(s, 0, 7.8, -.2, 1.1)
    s.box(0, 0, f + .75, 3.2, .16, 1.0, STONE, b=.04)
    # crossing and dome
    z, y = -1.6, H + .18
    s.lathe(0, y, z, [(2.55, 0), (2.55, .16), (2.3, .22), (2.3, 1.2), (2.52, 1.28), (2.52, 1.42), (2.2, 1.46)], lambda i, j: OCHRE if j == 2 else WHITE, 8, a0=pi / 8, a1=pi / 8 + tau, cap=True)
    for i in range(8):
        with s.at(0, y, z, tau * i / 8): o = arch(-.24, .24, .4, .82, 6); r = 2.3 * cos(pi / 8); s.plate(o, r + .03, "#ffd98a", kind="glow"); s.band(o, grow(o, .1), r + .06, WHITE, t=.06)
    yl = tiled_dome(s, 0, y + 1.44, z, 2.2, 2.2)
    s.lathe(0, yl - .04, z, [(.42, 0), (.42, .1), (.3, .14)], WHITE, 12, cap=False); s.cyl(0, yl + .1, z, .24, .5, "#ffd98a", 8, kind="glow")
    for i in range(6): a = tau * i / 6; s.cyl(.3 * sin(a), yl + .1, z + .3 * cos(a), .045, .5, WHITE, 5, cap=False)
    s.lathe(0, yl + .6, z, [(.42, 0), (.42, .08), (.32, .3), (.1, .46), (.06, .5)], lambda i, j: BLUE if j else WHITE, 12, kind="gloss"); cross(s, 0, yl + 1.06, z, .8)
    return s


def tile_at(s, x, y, z, w, c, t):
    u, v = (cos(t), sin(t)), (-sin(t), cos(t)); a = w * .5
    s.face([(x + a * (i * u[0] + j * v[0]), y + a * (i * u[1] + j * v[1]), z) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))], c, "gloss")


def door_planks(s, r, h, z, c="#a35a34"):
    for i in range(6): x = -r + 2 * r * (i + .5) / 6; s.box(x, .05, z, 2 * r / 6 - .03, h * .68, .05, c, b=.01)
    for y in (.4, .95, 1.5):
        for i in range(6): s.ball(-r + 2 * r * (i + .5) / 6, y, z + .06, .04, IRON, 5, 3)


def tower():
    """The bell tower: a plain foot, two open stages, a tiled cap."""
    s = Solid("tower"); a, h = 1.4, 5.3
    s.box(0, 0, 0, 2 * a + .3, .5, 2 * a + .3, CLAY, b=.05); s.box(0, 0, 0, 2 * a, h, 2 * a, OCHRE, b=0)
    for x in (-1, 1):
        for z in (-1, 1): s.box(x * (a - .08), .5, z * (a - .08), .4, h - .5, .4, WHITE, b=.04)
    for q in range(4):
        with s.at(0, 0, 0, q * pi / 2):
            o = arch(-.22, .22, 3.1, 3.7, 6); s.plate(o, a + .03, "#ffd98a", kind="glow"); s.band(o, grow(o, .12), a + .07, WHITE, t=.08)
            tiled(s, -.84, .84, 1.0, 2.68, a + .02, .42, pick=lambda i, j: 1 if (i + j) % 2 else 0)
            if q == 0: name(s, "LAS CAMPANAS", 0, 4.52, a + .02, .3, fit=2.2)
    s.box(0, h, 0, 2 * a + .5, .18, 2 * a + .5, WHITE, b=.05, bottom=True); s.box(0, h + .18, 0, 2 * a + .24, .16, 2 * a + .24, BLUE, b=0)
    y = h + .34; b, k = 1.24, 2.0
    s.box(0, y, 0, 2 * b + .3, .1, 2 * b + .3, WHITE, b=.03)
    for q in range(4):
        with s.at(0, y + .1, 0, q * pi / 2):
            with s.at(0, 0, b): s.wall(notched(2 * b, k, [(0, .56, .95)], 8), (), .3, OCHRE2); arch_side(s, .56, .95, .34, WHITE)
            with s.at(0, 0, b - .34): s.face([(-b, 0, 0), (-b, k, 0), (-.56, k, 0), (-.56, 0, 0)], OCHRE); s.face([(.56, 0, 0), (.56, k, 0), (b, k, 0), (b, 0, 0)], OCHRE)
            for x in (-1, 1): twisted(s, x * (b - .16), 0, b + .08, .1, k - .05, BLUE, SUN)
    s.box(0, y + k + .1, 0, 2 * b + .55, .16, 2 * b + .55, WHITE, b=.04, bottom=True); y += k + .26
    s.lathe(0, y, 0, [(1.1, 0), (1.1, .12), (.86, .16), (.86, 1.1), (1.06, 1.16), (1.06, 1.3), (.84, 1.32)], lambda i, j: OCHRE2 if j == 2 else WHITE, 8, a0=pi / 8, a1=pi / 8 + tau)
    for i in range(8):
        with s.at(0, y, 0, tau * i / 8): o = arch(-.17, .17, .22, .7, 5); r = .86 * cos(pi / 8); s.plate(o, r + .02, "#6b4a55" if i % 2 else "#ffd98a", kind=None if i % 2 else "glow"); s.band(o, grow(o, .07), r + .04, WHITE, t=.04)
    yl = tiled_dome(s, 0, y + 1.3, 0, .9, 1.05, 24, 7); cross(s, 0, yl - .02, 0, .9)
    return s


def arch_side(s, r, y, t, c, n=8):
    """The inside faces of an archway cut with notched()."""
    p = [(-r, 0)] + [(-r * cos(pi * i / n), y + r * sin(pi * i / n)) for i in range(n + 1)] + [(r, 0)]
    for (x0, y0), (x1, y1) in zip(p, p[1:]): s.face([(x0, y0, 0), (x1, y1, 0), (x1, y1, -t), (x0, y0, -t)], c)


def bell():
    g = lathe([(.42, 0), (.4, .06), (.3, .2), (.25, .42), (.2, .52), (.0, .58)], "#d9a03a", 14, soft=60).mat("gloss")
    return g + ball(.08, "#8a5a2c", 8).move(0, 0, -.1) + box(1.1, .1, .1, P["wood2"], .02, floor=True).move(0, 0, .56)


# ---------- round the plaza ----------
def casa():
    """The house of tiles: two storeys of blue and white, white stone, one long balcony."""
    s = Solid("casa"); w, d, h = 5.6, 4.6, 5.3; a, f = w / 2, d / 2
    s.box(0, 0, -.15, w, h, d - .3, "#dfeaf6", b=0); s.box(0, 0, 0, w + .14, .42, d + .1, STONE, b=.04)
    dr = arch(-.62, .62, 0, 1.4); win = [arch(x - .36, x + .36, .8, 1.75, rise=.14) for x in (-1.85, 1.85)]; up = [arch(x - .36, x + .36, 2.85, 4.1, rise=.16) for x in (-1.85, 0, 1.85)]
    with s.at(0, 0, f):
        s.wall([(-a, 0), (a, 0), (a, h), (-a, h)], [dr, *win, *up], .3, "#eef4fb")
        holes = [(min(p[0] for p in o) - .2, max(p[0] for p in o) + .2, min(p[1] for p in o) - .14, max(p[1] for p in o) + .14) for o in (dr, *win, *up)]
        tiled(s, -a + .32, a - .32, .5, 2.5, .012, .36, holes); tiled(s, -a + .32, a - .32, 2.86, h - .1, .012, .36, holes)
        door(s, dr, .3, "#1f55b5", WHITE, wide=.2)
        for o in win: window(s, o, .3, WHITE, WHITE, STONE, bars=(1, 2), wide=.15)
        for o in up: window(s, o, .3, WHITE, WHITE, None, bars=(1, 2), wide=.15)
        for x in (-a + .13, a - .13): s.box(x, .4, .03, .34, h - .4, .14, WHITE, b=.03)
        s.box(0, 2.5, .3, w - .3, .16, .84, WHITE, b=.04, bottom=True); name(s, "LA CASA DE LOS CUENTOS", 0, 4.66, .05, .32, fit=4.4)
        for x in (-2.3, -1.1, 1.1, 2.3): s.box(x, 2.24, .2, .16, .28, .5, WHITE, b=.03, bottom=True)
        for y in (2.7, 3.3): s.tube([(-a + .24, y, .02), (-a + .24, y, .66), (a - .24, y, .66), (a - .24, y, .02)], .03, IRON, 5)
        for i in range(21): x = -a + .24 + (w - .48) * i / 20; s.cyl(x, 2.68, .66, .018, .64, IRON, 4, cap=False)
    for k in (-1, 1):
        with s.at(k * a, 0, 0, k * pi / 2):
            for x in (-1.1, 1.1):
                for y0, y1 in ((.8, 1.75), (3.0, 4.0)): o = arch(x - .34, x + .34, y0, y1, rise=.14); s.plate(o, .03, "#ffd98a", kind="glow"); s.band(o, grow(o, .13), .07, WHITE, t=.07)
    s.box(0, h, 0, w + .3, .18, d + .3, WHITE, b=.05, bottom=True); y = h + .18
    n = 5
    for i in range(n):                                               # a scalloped parapet
        x = -a + .1 + (w - .2) * (i + .5) / n; r = (w - .2) / n / 2; o = [(x - r, 0), (x + r, 0)] + [(x + r * cos(pi * j / 8), .16 + r * .75 * sin(pi * j / 8)) for j in range(9)]
        with s.at(0, y, f): s.plate(o, 0, "#eef4fb", t=.24); s.plate(o[::-1], -.24, "#eef4fb"); tile(s, x, .26, .015, .36, 1); s.tube([(px, py, -.12) for px, py in o[2:]], .06, WHITE, 5)
    for k in (-1, 1): s.box(k * (a - .1), y, -.1, .2, .42, d - .2, "#eef4fb", b=.04)
    for x in (-a + .1, a - .1): s.lathe(x, y, f - .1, [(.17, 0), (.17, .1), (.08, .16), (.22, .42), (.2, .6), (.06, .72), (.1, .84), (0, .92)], lambda i, j: BLUE if j in (2, 4) else WHITE, 10, cap=False, kind="gloss")
    return s


BAYS = dict(cafe=("#ef6fa0", "#c23f77"), pan=("#ffc65a", "#c4562f"), flor=("#4fb6a6", "#e8408f"), ropa=("#9a8be0", "#3b57b8"))
def portales(kinds, w=3.1):
    """The arcade: one house after another, each in its own colour, and in front of their doors a covered walk.
    Returns (houses, walk): the walk is a thing of its own, so its arches and roof step aside for whoever stands under them."""
    houses, walk = Solid("portales"), Solid("walk"); s = houses; W = w * len(kinds); g = Geo()
    y0 = .16; h, zb = 3.35, .5                                         # wall height, back wall's face
    for n, kd in enumerate(kinds):
        c, c2 = BAYS[kd]; x = -W / 2 + w * (n + .5)
        s.box(x, y0, -1.24, w, 2.92, 3.05, c, b=0)
        with s.at(x, y0, zb):
            dr = arch(-.5, .5, 0, 1.75, rise=.12) if kd != "cafe" else arch(-.55, .55, 0, 1.5)
            wn = [arch(k * 1.02 - .3, k * 1.02 + .3, .72, 1.75, rise=.1) for k in (-1, 1)]
            s.wall([(-w / 2, 0), (w / 2, 0), (w / 2, h - .06), (-w / 2, h - .06)], [dr, *wn], .22, c)
            door(s, dr, .22, c2, WHITE, wide=.1, panes=True)
            for o in wn: window(s, o, .22, WHITE, WHITE, WHITE, bars=(1, 1), wide=.09)
            name(s, NAMES[kd], 0, 2.36, .01, .26, fit=1.9)               # again over the door, for whoever stands under the arches
        s = walk
        with s.at(x, y0, 2.3):                                       # its two arches
            r = w / 4 - .17; arches = [(-w / 4, r, 1.55), (w / 4, r, 1.55)]
            s.plate(notched(w, 2.86, arches), 0, c); s.plate(notched(w, 2.86, arches)[::-1], -.3, mix(c, "#7a3b50", .2))
            for cx, _, _ in arches:
                with s.at(cx, 0, 0): arch_side(s, r, 1.55, .3, light(c, .35)); q = [(r * cos(pi * i / 10), 1.55 + r * sin(pi * i / 10)) for i in range(11)]; s.band_open(q, [(px * 1.2, 1.55 + (py - 1.55) * 1.2) for px, py in q], .035, WHITE, t=.035)
        for k in range(3):
            cx = x - w / 2 + w / 2 * k
            if k == 2 and n < len(kinds) - 1: continue
            s.box(cx, y0, 2.15, .5, .34, .46, WHITE, b=.04); s.cyl(cx, y0 + .3, 2.15, .15, 1.12, WHITE, 10, .135, cap=False); s.box(cx, y0 + 1.4, 2.15, .44, .18, .42, WHITE, b=.04, bottom=True)
        s = houses
    s = walk; s.box(0, y0 + 2.86, 2.15, W + .1, .14, .5, WHITE, b=.04, bottom=True)
    # one roof over the walk, a low one behind
    zr, yr, ze, ye = -.2, 4.25, 2.72, y0 + 2.98
    tiles(s, (-W / 2 - .2, ye, ze), (W / 2 + .2, ye, ze), (W / 2 + .2, yr, zr), (-W / 2 - .2, yr, zr), w=.3)
    s = houses; s.box(0, y0 + 2.9, .1, W, .1, .9, "#e8c79a", b=0)      # what one sees of the houses without it: the top of the wall, the attic's face
    s.face([(-W / 2, y0 + 2.9, zr), (W / 2, y0 + 2.9, zr), (W / 2, yr, zr), (-W / 2, yr, zr)], "#f6dfc0")
    tiles(s, (W / 2 + .2, ye + .1, -3.1), (-W / 2 - .2, ye + .1, -3.1), (-W / 2 - .2, yr, zr), (W / 2 + .2, yr, zr), w=.36)
    s.tube([(-W / 2 - .2, yr + .02, zr), (W / 2 + .2, yr + .02, zr)], .1, "#e58455", 6)
    for k, kd in ((-1, kinds[0]), (1, kinds[-1])):
        x = k * W / 2; s = houses; q = [(x, y0 + 2.9, zr), (x, y0 + 3.1, -2.8), (x, yr - .06, zr)]; s.face(q if k > 0 else q[::-1], BAYS[kd][0])
        s = walk; q = [(x, y0 + 2.9, 2.2), (x, y0 + 2.9, zr), (x, yr - .06, zr)]; s.face(q if k > 0 else q[::-1], BAYS[kd][0])
        q = [(x, y0, 2.3), (x, y0, 2.0), (x, y0 + 2.9, 2.0), (x, y0 + 2.9, 2.3)]; s.face(q if k > 0 else q[::-1], BAYS[kd][0])
        s.tube([(k * (W / 2 + .2), ye, ze), (k * (W / 2 + .2), yr, zr), (k * (W / 2 + .2), ye + .1, -3.1)], .08, "#e58455", 5)
    g += walk.geo()
    for n, kd in enumerate(kinds): g += sign(kd).scale(.8).move(-W / 2 + w * (n + .5), -2.34, y0 + 2.08) + board(NAMES[kd], .28, GLOW, DEEP, SUN, w=2.3, fit=2.0, kind="glow").move(-W / 2 + w * (n + .5), -2.42, y0 + 2.42)
    return houses, g


NAMES = dict(cafe="CAFÉ", pan="PANADERÍA", flor="FLORERÍA", ropa="BOUTIQUE")


def sign(kd):
    """A round enamel sign with a picture: cup, loaf, flower, dress."""
    g = cyl(.36, .07, WHITE, 20, bevel=.02).turn(x=pi / 2) + ring(.35, .035, BAYS[kd][1], 20, 5).turn(x=pi / 2).move(0, -.06); c = BAYS[kd][1]; z = -.09
    if kd == "cafe": g += panel([(-.15, .08), (-.12, -.12), (.08, -.12), (.11, .08)], .03, c, r=.01).move(0, z + .02) + ring(.07, .02, c, 10, 4).turn(x=pi / 2).move(.13, z, 0)
    elif kd == "pan": g += panel(circle(.2, 16, 0, 0, .13), .06, "#e09a4a", r=.03).move(0, z + .02) + join_(box(.03, .03, .14, "#fff0cf", .01, floor=True).turn(y=.4).move(-.08 + i * .08, z - .05, -.07) for i in range(3))
    elif kd == "flor": g += join_(panel(circle(.075, 10, .11 * cos(tau * i / 6), .11 * sin(tau * i / 6)), .03, c, r=.01).move(0, z + .02) for i in range(6)) + panel(circle(.065, 10), .045, SUN, r=.01).move(0, z + .02)
    else: g += panel([(-.07, .2), (.07, .2), (.05, .06), (.2, -.2), (-.2, -.2), (-.05, .06)], .03, c, r=.01).move(0, z + .02)
    return g


def join_(it):
    g = Geo()
    for x in it: g += x
    return g


def portal_floor(W):
    s = Solid("floor"); s.box(0, -.5, 1.55, W + .3, .66, 2.5, "#e9a37c", b=.03, top="#e79a72"); s.box(0, -.5, 2.8, W + .3, .66, .16, WHITE, b=.03)
    return s


def workshop():
    """The potter's workshop: a low clay-red house, open door, shelves of plates."""
    s = Solid("taller"); w, d, h = 5.6, 4.0, 2.75; R = "#e07a4e"
    s.box(0, 0, -.15, w, h, d - .3, R, b=0); s.box(0, 0, 0, w + .12, .4, d + .1, "#2c5fb8", b=.04)
    dr, wn = arch(-1.95, -.45, 0, 1.35), arch(.75, 2.05, .8, 1.75, rise=.14)
    with s.at(0, 0, d / 2):
        s.wall([(-w / 2, 0), (w / 2, 0), (w / 2, h), (-w / 2, h)], [dr, wn], .3, R)
        door(s, dr, .3, "#1f55b5", WHITE, wide=.16); window(s, wn, .3, WHITE, WHITE, WHITE, bars=(2, 1), wide=.13)
        for i, (x, y) in enumerate(((.7, 2.32), (1.4, 2.42), (2.1, 2.32))): plate(s, x, y - .02, .05, .24, i)
    for k in (-1, 1):
        with s.at(k * w / 2, 0, 0, k * pi / 2): o = arch(-.4, .4, .9, 1.7, rise=.14); s.plate(o, .03, "#ffd98a", kind="glow"); s.band(o, grow(o, .13), .07, WHITE, t=.07)
    with s.at(0, h, 0): gable(s, w, d, 1.25, 0, .4, wall=R)
    name(s, "EL TALLER", -1.2, h - .3, d / 2 + .52, .34)                # on the edge of the roof, where one can see it
    return s


def plate(s, x, y, z, r, k=0):
    """A painted dish hung on a wall."""
    a = [(WHITE, BLUE, SUN), (SUN, BLUE, WHITE), (WHITE, CLAY, BLUE)][k % 3]
    s.plate(ring_pts(x, y, r, 14), z, a[0], t=.05, kind="gloss"); s.band(ring_pts(x, y, r * .72, 14), ring_pts(x, y, r * .9, 14), z + .008, a[1], kind="gloss")
    for i in range(5): t = tau * i / 5 + .3; s.plate(ring_pts(x + r * .34 * cos(t), y + r * .34 * sin(t), r * .17, 7), z + .01, a[1], kind="gloss")
    s.plate(ring_pts(x, y, r * .14, 8), z + .014, a[2], kind="gloss")


def kiln():
    """The bottle kiln, with its little firing arch."""
    s = Solid("kiln"); prof = [(1.5, 0), (1.52, .7), (1.45, 1.5), (1.18, 2.4), (.82, 3.3), (.6, 4.2), (.52, 5.0), (.6, 5.1), (.62, 5.35), (.46, 5.4)]
    s.lathe(0, 0, 0, prof, lambda i, j: (WHITE if j in (6, 7) else mix("#c65f3e", "#eb9a6c", ((i * 7 + j * 5) % 6) / 9 + .05 * j)), 20)
    for y, r in ((.75, 1.55), (2.4, 1.21)): s.lathe(0, y, 0, [(r, 0), (r + .05, .04), (r + .05, .16), (r, .2)], "#a94c33", 20, cap=False)
    with s.at(0, 0, 1.42): o = arch(-.4, .4, 0, .6); s.plate(o, .16, "#5b3140"); s.plate([(x * .7, y * .72) for x, y in o], .17, "#ffb14a", kind="glow"); s.band(o, grow(o, .18), .2, WHITE, t=.24)
    return s


def patio(w=3.4, h=1.5):
    """A stretch of patio wall with an arched gate and round shoulders. Origin: middle."""
    s = Solid("patio"); c = "#f7e3c6"
    s.box(0, 0, 0, w, h, .32, c, b=.05); s.box(0, h - .02, 0, w + .1, .12, .46, CLAY, b=.04, bottom=True); s.box(0, 0, 0, w + .02, .32, .36, BLUE, b=.02)
    return s


def market():
    """The market hall: iron and glass under a green barrel, a clock in the middle, three open arches."""
    s = Solid("market"); w, d = 7.4, 5.4; f = d / 2; G, G2, B = "#2f8f6e", "#7cc9a8", "#f0c08a"
    r, y = 3.1, 2.55
    s.box(0, 0, -.2, w, y, d - .4, B, b=0); s.box(0, 0, 0, w + .1, .4, d + .1, CLAY, b=.04)
    ar = [(-2.25, .8, 1.15), (0, .95, 1.15), (2.25, .8, 1.15)]
    with s.at(0, 0, f):
        s.plate(notched(w, y, ar), .0, B)
        for cx, q, h in ar:
            with s.at(cx, 0, 0):
                arch_side(s, q, h, .5, light(B, .3)); p = [(q * cos(pi * i / 10), h + q * sin(pi * i / 10)) for i in range(11)]; s.band_open(p, [(a * 1.17, h + (b - h) * 1.17) for a, b in p], .04, WHITE, t=.04)
                s.plate(arch(-q, q, 0, h), -.5, "#ffd98a", kind="glow")
                s.box(0, 0, -.42, 2 * q, .62, .1, G, b=.02)
                for i in range(6): s.ball((i - 2.5) * q * .3, .68, -.36, .13, ("#e5533d", "#f0a020", "#7fb23f", "#d95fae", "#ffd45c", "#8a4fbf")[i], 7, 4)
        for x in (-w / 2 + .2, -1.16, 1.16, w / 2 - .2): s.box(x, 0, .06, .36, y, .24, WHITE, b=.04)
        s.box(0, y - .06, .04, w + .3, .2, .5, WHITE, b=.04, bottom=True)
        name(s, "MERCADO DE PALABRAS", 0, 2.34, .3, .32)
        # the great fan light
        fan = [(r * cos(pi * i / 20), y + .14 + r * .82 * sin(pi * i / 20)) for i in range(21)]
        s.plate(fan, -.1, "#ffe6ad", kind="glow"); s.tube([(a, b, 0) for a, b in fan], .15, G, 7); s.tube([(a * .62, y + .14 + (b - y - .14) * .62, -.02) for a, b in fan], .06, G, 5)
        for i in range(1, 10): t = pi * i / 10; s.tube([(r * .3 * cos(t), y + .14 + r * .25 * sin(t), -.03), (r * cos(t), y + .14 + r * .82 * sin(t), -.03)], .045, G, 4, cap=False)
        c = (0, y + .98); s.plate(ring_pts(*c, .62, 24), .1, WHITE, t=.16); s.band(ring_pts(*c, .6, 24), ring_pts(*c, .76, 24), .16, SUN, t=.2)
        for i in range(12): t = tau * i / 12; s.plate(ring_pts(c[0] + .48 * cos(t), c[1] + .48 * sin(t), .035, 6), .115, IRON)
        s.box(0, c[1] - .02, .12, .05, .4, .02, IRON, b=0)
        with s.at(0, c[1], .13, roll=-2.0): s.box(0, 0, 0, .05, .28, .02, IRON, b=0)
        s.ball(0, c[1], .14, .05, SUN, 6, 4)
        for x in (-w / 2 + .2, w / 2 - .2): s.lathe(x, y + .14, .04, [(.2, 0), (.1, .1), (.22, .32), (.18, .5), (.05, .6), (0, .8)], G, 9, cap=False)
    for k in (-1, 1):
        with s.at(k * w / 2, 0, 0, k * pi / 2):
            for x in (-1.3, 0, 1.3): o = arch(x - .4, x + .4, .75, 1.55); s.plate(o, .03, "#ffd98a", kind="glow"); s.band(o, grow(o, .12), .06, WHITE, t=.06)
    g = s.geo()
    n = 9; m = 12                                                    # the barrel in broad stripes
    for i in range(n):
        y0, y1 = -f + .02 + (d - .1) * i / n, -f + .02 + (d - .1) * (i + 1) / n; c = G if i % 2 == 0 else G2
        P2 = [[((r + .12) * cos(pi * j / m), yy, y + .14 + (r * .82 + .12) * sin(pi * j / m)) for yy in (y0, y1)] for j in range(m + 1)]
        g += sheet(P2, c)
        if i == n - 1: g += panel([(a * .985, y + .14 + (b - y - .14) * .985) for a, b in fan], .05, B, r=0, both=True).move(0, f - .02)
    return g


def fountain():
    """The plaza's fountain: an eight-sided tiled basin and a blue and white bowl."""
    s = Solid("fountain"); r = 1.75; a = r * cos(pi / 8)
    s.lathe(0, -.05, 0, [(r + .5, 0), (r + .5, .14), (r + .44, .17)], STONE, 8, a0=pi / 8, a1=pi / 8 + tau)
    s.lathe(0, .1, 0, [(r, 0), (r, .56), (r + .14, .58), (r + .14, .72), (r - .2, .74), (r - .22, .4)], WHITE, 8, a0=pi / 8, a1=pi / 8 + tau, cap=False)
    s.lathe(0, .52, 0, [(r - .2, 0), (r - .2, .01)], "#6fc9dc", 8, a0=pi / 8, a1=pi / 8 + tau, kind="gloss")
    e = r * sin(pi / 8)
    for i in range(8):
        with s.at(0, 0, 0, tau * i / 8): tiled(s, -e + .03, e - .03, .13, .66, a + .012, .42, pick=lambda k, j, i=i: (k + i) % 2)
    s.lathe(0, .3, 0, [(.42, 0), (.3, .2), (.2, .34), (.17, .7), (.3, .84), (.24, .92), (.5, 1.0), (.92, 1.22), (.98, 1.32), (.88, 1.33), (.3, 1.2)], lambda i, j: (BLUE if (i // 2) % 2 else WHITE) if j in (6, 7) else (SUN if j in (3, 4) else WHITE), 24, cap=False, kind="gloss")
    s.lathe(0, 1.56, 0, [(.86, 0), (.86, .01)], "#8fdcec", 20, kind="gloss")
    s.lathe(0, 1.5, 0, [(.16, 0), (.12, .3), (.26, .5), (.24, .62), (.1, .7), (.07, .86), (.13, .95), (0, 1.06)], lambda i, j: BLUE if j in (2, 3) else SUN if j > 4 else WHITE, 12, cap=False, kind="gloss")
    return s


def iron_bench(w=1.7):
    """The white iron bench of every Mexican plaza."""
    c = "#ffffff"; g = Geo()
    for i in range(4): g += box(w, .09, .05, c, .015, floor=True).move(0, -.16 + i * .115, .42)
    n = 7
    for i in range(n): x = -w / 2 + .1 + (w - .2) * i / (n - 1); g += tube([(x, .22, .46), (x, .28, .68), (x, .3, .88)], .018, c, 4)
    g += tube([(-w / 2 + .02, .24, .5), (-w / 2 + .1, .3, .86), (0, .31, .98), (w / 2 - .1, .3, .86), (w / 2 - .02, .24, .5)], .035, c, 6, steps=14)
    for x in (-1, 1): g += tube([(x * (w / 2 - .06), -.2, 0), (x * (w / 2 - .1), -.1, .24), (x * (w / 2 - .04), -.18, .44), (x * (w / 2 - .02), -.2, .64), (x * (w / 2 - .02), .24, .66)], .03, c, 6, steps=10) + tube([(x * (w / 2 - .06), .26, 0), (x * (w / 2 - .08), .2, .44)], .03, c, 6)
    return g


def bridge(L=7.6, w=3.0, rise=1.0, base=0.0):
    """The stone bridge over the canal, along z (toward the camera). Origin: middle, at bank height. Returns (deck, sides)."""
    f = lambda t: rise * (1 - (2 * t - 1) ** 2); n = 16; d = Solid("deck"); s = Solid("sides"); a = w / 2
    for i in range(n):
        t0, t1 = i / n, (i + 1) / n; z0, z1 = L / 2 - L * t0, L / 2 - L * t1; c = (STONE, light(STONE, .35), mix(STONE, "#e3a98a", .25))[i % 3]
        d.face([(-a, f(t0), z0), (a, f(t0), z0), (a, f(t1), z1), (-a, f(t1), z1)], c)
    m = 16; r = L * .33
    for k in (-1, 1):
        o = [(L / 2, -1.3), (L / 2, .0)] + [(L / 2 - L * i / m, f(i / m) + .5) for i in range(m + 1)] + [(-L / 2, -1.3)] + [(-r * cos(pi * i / 12), -1.0 + 1.5 * sin(pi * i / 12)) for i in range(13)]
        with s.at(k * a, 0, 0, k * pi / 2):
            s.plate(o, .22, WHITE); s.plate(o[::-1], -.02, WHITE)
            top = [(L / 2 - L * i / m, f(i / m) + .5) for i in range(m + 1)]
            for (x0, y0), (x1, y1) in zip(top, top[1:]): s.face([(x1, y1, .26), (x0, y0, .26), (x0, y0, -.06), (x1, y1, -.06)], CLAY)
            s.tube([(x, y + .01, .1) for x, y in top], .13, CLAY, 6)
            for i in range(13):
                t = pi * (i + .5) / 13; tile_at(s, -(r + .17) * cos(t), -1.0 + (1.5 + .17) * sin(t), .235, .3, BLUE if i % 2 else SUN, t)
            for (p0, q0), (p1, q1) in zip([(-r * cos(pi * i / 12), -1.0 + 1.5 * sin(pi * i / 12)) for i in range(12)], [(-r * cos(pi * i / 12), -1.0 + 1.5 * sin(pi * i / 12)) for i in range(1, 13)]):
                s.face([(p0, q0, -w), (p0, q0, .22), (p1, q1, .22), (p1, q1, -w)][::-1], STONE) if k > 0 else None
        for e in (-1, 1): s.box(k * (a + .1), -.6, e * (L / 2 + .05), .5, 1.4, .5, WHITE, b=.05); s.box(k * (a + .1), .8, e * (L / 2 + .05), .62, .12, .62, CLAY, b=.04, bottom=True); s.ball(k * (a + .1), 1.05, e * (L / 2 + .05), .2, BLUE, 10, 7, kind="gloss")
    return d, s


def trajinera(c="#e8408f", c2="#ffc93c", name=""):
    """A canal boat: flat hull, bench and table, a flowered arch at the bow. Bow +z, waterline at y = 0."""
    s = Solid("trajinera"); L, w = 5.4, 1.7
    side = [(-L / 2, .42), (-L / 2 + .7, .02), (-L / 2 + 1.0, -.16), (L / 2 - 1.0, -.16), (L / 2 - .7, .02), (L / 2, .42), (L / 2, .52), (L / 2 - .8, .36), (-L / 2 + .8, .36), (-L / 2, .52)]
    for k in (-1, 1):
        with s.at(k * w / 2, 0, 0, k * pi / 2): s.plate([(k * -x, y) for x, y in side][::1 if k < 0 else -1], .06, "#2f7fc0", t=.12)
        s.tube([(k * w / 2, y + .02, z) for z, y in ((-L / 2, .52), (-L / 2 + .8, .36), (L / 2 - .8, .36), (L / 2, .52))], .06, c2, 6)
    for (z0, y0), (z1, y1) in zip(side[:5], side[1:6]): s.both([(-w / 2, y0, z0), (w / 2, y0, z0), (w / 2, y1, z1), (-w / 2, y1, z1)], "#2f7fc0")
    s.box(0, .06, 0, w - .1, .1, L - 1.4, P["wood"], b=.01)
    for k in (-1, 1): s.box(0, .1, k * (L / 2 - .45), w - .06, .3, .8, c2, b=.03)
    for k in (-1, 1): s.box(k * .56, .14, -.15, .34, .34, 2.6, c, b=.04)
    s.box(0, .14, -.15, .34, .5, 2.3, "#fff6e0", b=.03)
    for x in (-.76, .76):
        for z in (-1.75, 1.55): s.cyl(x, .3, z, .05, 1.62, c, 7, cap=False)
    g = s.geo()
    g += K.vault(3.6, 1.62, .42, (c, "#fff6e0"), 7, over=.12, z=1.9).turn(z=pi / 2).move(0, .1)
    if name:
        for k in (-1, 1): g += board(name, .26, "#fffaf0", "#1b3f8a", c2).move(0, 0, 1.62).turn(z=-pi / 2 if k < 0 else pi / 2).move(k * .9, .1)      # her name, along the roof
    # the painted arch: a crown of flowers
    o = [(1.02 * cos(pi * i / 12), 1.0 + 1.52 * sin(pi * i / 12)) for i in range(13)]; q = [(.68 * cos(pi * i / 12), 1.0 + .98 * sin(pi * i / 12)) for i in range(13)]
    g += panel(o + q[::-1], .1, c2, r=.03, both=True).move(0, -1.72, .32)
    R = np.random.default_rng(3); cs = [c, "#ffffff", "#ff7a3c", "#8a4fbf", "#ffd45c"]
    for i in range(15):
        t = pi * (i + .5) / 15; x, z = .86 * cos(t), 1.32 + 1.26 * sin(t); g += ball(.12 + .035 * R.random(), cs[i % 5], 7, squash=.6).turn(x=pi / 2).move(x, -1.84, z).mat("leaf")
        if i % 2: g += ball(.09, "#5a9b52", 6, squash=.5).turn(x=pi / 2).move(x * 1.12, -1.83, 1.32 + 1.4 * sin(t)).mat("leaf")
    return g


def elote():
    """Beto's corn cart."""
    g = Geo()
    for x in (-1, 1): g += ring(.28, .045, BLUE, 16, 6).turn(y=pi / 2).move(x * .55, 0, .32)
    g += box(1.0, .7, .5, "#ffc93c", .05, floor=True).move(0, 0, .4) + box(1.1, .8, .07, WHITE, .02, floor=True).move(0, 0, .9) + lathe([(.24, 0), (.26, .3), (.2, .32)], P["metal"], 14).move(-.22, 0, .97)
    for i in range(4): g += tube([(.1 + i * .11, -.1, .98), (.1 + i * .11, .02, 1.24)], .045, "#ffd84f", 7)
    for x in (-1, 1): g += cyl(.03, 1.2, WHITE, 6).move(x * .48, .2, .95)
    g += text("ELOTES", .3, "#b0261a", fit=.86).move(0, -.37, .5)
    return g + K.vault(1.0, .9, .2, ("#e5533d", "#fff8ec"), 6, over=.12, z=2.08)


def table_stand():
    """Luz's tamales: a cloth-covered table and a steamer."""
    g = box(1.5, .72, .74, "#e8408f", .05).move(0, 0) + box(1.6, .82, .06, "#fff8ec", .02, floor=True).move(0, 0, .74)
    g += lathe([(.28, 0), (.28, .4), (.3, .42), (.3, .47), (.1, .54), (.05, .6), (0, .62)], "#b9c3d6", 16).move(-.35, 0, .8).mat("gloss")
    g += text("TAMALES", .34, "#fff8ec", fit=1.3).move(0, -.38, .22)
    for i in range(6): g += box(.2, .1, .08, "#f2dc9a", .03).turn(z=.2).move(.25 + (i % 3) * .2, -.08 + (i // 3) * .16, .8 + 0)
    return g


def pinata():
    """A seven-pointed star, ready to swing. Origin: where the rope is tied."""
    g = tube([(0, 0, 0), (0, 0, -1.0)], .018, P["wood2"], 4) + ball(.3, "#e8408f", 12).move(0, 0, -1.62); cs = ["#ffc93c", "#2f7fc0", "#ff7a3c", "#45b39d", "#e5533d", "#8a4fbf"]
    for i in range(6): a = tau * i / 6 + .3; g += lathe([(.17, 0), (.1, .22), (.0, .5)], cs[i], 9).turn(y=pi / 2 - a).move(.24 * cos(a), 0, -1.32 + .24 * sin(a))
    return g


def goal(w=2.4, h=1.35):
    c = "#ffffff"; g = tube([(-w / 2, 0, 0), (-w / 2, 0, h), (w / 2, 0, h), (w / 2, 0, 0)], .05, c, 7); d = .8
    for x in (-1, 1): g += tube([(x * w / 2, 0, h), (x * w / 2, d * .5, h * .9), (x * w / 2, d, 0)], .025, c, 5, steps=8)
    g += tube([(-w / 2, d, .02), (w / 2, d, .02)], .025, c, 5)
    for i in range(1, 8): x = -w / 2 + w * i / 8; g += tube([(x, 0, h), (x, d * .5, h * .9), (x, d, 0)], .01, "#e6edf5", 3, steps=5, caps=False)
    g += board("LA CANCHA", .24, "#fffaf0", "#2f8f6e", "#fffaf0", w=1.7).move(0, 0, h + .04)
    for t in (.25, .5, .75): z = h * .95 * (1 - t); y = d * (t ** .6); g += tube([(-w / 2, y, z), (w / 2, y, z)], .01, "#e6edf5", 3, caps=False)
    return g


def loteria():
    """The lotería table: a round cloth, four boards of plain coloured squares, beans."""
    g = lathe([(.86, 0), (.8, .3), (.78, .66), (.76, .7)], "#1f55b5", 20, soft=60) + cyl(.78, .03, "#fff8ec", 20, bevel=.01).move(0, 0, .69); cs = ["#e5533d", "#ffc93c", "#45b39d", "#e8408f", "#2f7fc0", "#ff9a4a"]
    for k in range(4):
        b = box(.36, .36, .015, WHITE, .004)
        for i in range(9): b += box(.095, .095, .012, cs[(i * 5 + k * 2) % 6], .002).move((i % 3 - 1) * .11, (i // 3 - 1) * .11, .015)
        a = tau * k / 4 + .5; g += b.turn(z=a).move(.44 * cos(a), .44 * sin(a), .72)
    for k in (-1, 1): g += cyl(.04, 2.5, WHITE, 7).move(k * .95, .75) + ball(.08, SUN, 7).move(k * .95, .75, 2.48)      # the banner behind the table
    return g + board("LOTERÍA", .36, GLOW, "#c21f6b", SUN, w=1.9, r=.15, kind="glow").move(0, .76, 1.8)
