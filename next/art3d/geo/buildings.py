"""The harbour town of ideas. Each function returns one building, facing the camera, standing on its own floor.
Architecture is drawn with arch.Solid (game axes); cosy things come from the kit (Blender axes)."""
from math import cos, pi, sin, tau

import numpy as np

import parts as K
import props
from arch_parts import balustrade, column, cornice, door, stairs, tiles, window
from geo import Geo, ball, box, circle, cyl, dark, lathe, light, mix, panel, ring, rounded, sheet, slab, tube
from globe import globe
from letters import flat, sign, text
from palette import FIESTA as P
from solid import Solid, arch

CREAM, STONE, GOLD = "#fff1d6", "#f6e0bd", "#ffc53a"
VERD, VERD2 = "#35b39b", "#6fd3ba"
GLOW, NAVY = "#ffeec2", "#22408f"                                     # names: warm light on something dark, lit after sunset


def star(r, q=.42, n=5, x=0, y=0): return [(x + (r if i % 2 == 0 else r * q) * sin(pi * i / n), y + (r if i % 2 == 0 else r * q) * cos(pi * i / n)) for i in range(2 * n)][::-1]


def hall():
    """Presidents' Hall: six columns, a pediment with one gold star, and a green copper dome on a drum of windows."""
    s = Solid("hall")
    s.box(0, 0, -.6, 13.4, .34, 7.5, STONE, b=.05)
    f, h = 3.0, 3.75                                                 # front wall, wall height
    s.box(0, .34, -.85, 12.6, h, 7.1, CREAM, b=0)
    wins = [arch(x - .42, x + .42, .75, 2.1) for x in (-5.35, -3.95, 3.95, 5.35)]
    dr = arch(-.72, .72, 0, 1.75)
    with s.at(0, .34, f):
        s.wall([(-6.3, 0), (6.3, 0), (6.3, h), (-6.3, h)], [*wins, dr], .28, CREAM)
        for o in wins: window(s, o, .28, "#fffaf0", "#fffaf0", STONE, wide=.13)
        door(s, dr, .28, "#1f7f72", "#fffaf0", step=None)
        for x in (-6.05, -4.65, -3.25, 3.25, 4.65, 6.05):
            s.box(x, 0, .05, .34, h - .05, .16, "#fffaf0", b=.03); s.box(x, h - .3, .08, .46, .24, .2, "#fffaf0", b=.03, bottom=True)
        for x in (-5.35, -3.95, 3.95, 5.35): s.box(x, 3.02, .03, .8, .26, .06, light(VERD, .35), b=.02)
    for k in (-1, 1):                                                # sides
        with s.at(k * 6.3, .34, -.85, k * pi / 2):
            for x in (-2.2, 0, 2.2):
                o = arch(x - .4, x + .4, .75, 2.1); s.plate(o, .03, "#ffd98a", kind="glow"); s.band(o, K_grow(o), .07, "#fffaf0", t=.07)
    y = .34 + h
    s.box(0, y, -.72, 13.1, .2, 7.75, "#fffaf0", b=.04, bottom=True); s.box(0, y + .2, -.72, 12.9, .16, 7.5, VERD, b=0); s.box(0, y + .36, -.72, 13.5, .18, 8.1, "#fffaf0", b=.05, bottom=True)
    top = y + .54
    s.box(0, top, -.85, 12.4, .42, 6.9, CREAM, b=.05); s.box(0, top + .42, -.85, 12.65, .1, 7.15, "#fffaf0", b=.03, bottom=True)
    for x in (-6.05, 6.05): s.lathe(x, top + .5, 2.35, [(.16, 0), (.1, .12), (.26, .34), (.3, .46), (.14, .52), (.09, .74), (0, .82)], GOLD, 8, cap=False)
    # portico
    s.box(0, 0, 4.35, 7.1, .34, 2.5, STONE, b=.05); stairs(s, 0, 0, 6.45, 6.2, .34, .86, 2, STONE)
    for i in range(6): column(s, -2.85 + i * 1.14, .34, 5.05, .215, 3.62, "#fffaf0")
    yp = .34 + 3.62
    s.box(0, yp, 4.2, 6.5, .3, 2.35, "#fffaf0", b=.04, bottom=True); s.box(0, yp + .3, 4.2, 6.35, .54, 2.25, "#1f7f72", b=0); s.write("PRESIDENTS’ HALL", 0, yp + .385, 5.34, .38, GLOW, kind="glow"); s.box(0, yp + .84, 4.2, 6.9, .16, 2.75, "#fffaf0", b=.05, bottom=True)
    e, z1 = yp + 1.0, 5.35
    tri = [(-3.3, e), (3.3, e), (0, e + 1.35)]
    s.plate(tri, z1 - .16, light(VERD, .3))
    s.plate(star(.42, x=0, y=e + .52), z1 - .06, GOLD, t=.1)
    s.box(0, e - .02, z1 - .02, 6.75, .13, .3, "#fffaf0", b=.03)
    for k in (-1, 1):
        s.tube([(k * 3.42, e + .06, z1), (0, e + 1.45, z1)], .11, "#fffaf0", 6)
        a, b = (k * 3.62, e - .02, z1 + .16), (0, e + 1.52, z1 + .16)
        q = [a, (a[0], a[1], 1.4), (b[0], b[1], 1.4), b]
        s.face(q if k > 0 else q[::-1], [VERD, VERD, VERD2, VERD2]); s.tube([a, b], .075, VERD2, 6)
        for i in range(1, 5): z = z1 + .16 - i * .8; s.tube([(k * 3.6, e + .01, z), (0, e + 1.54, z)], .03, VERD2, 4, cap=False)
    # drum and dome
    cz, r = -.9, 2.75
    s.lathe(0, top + .42, cz, [(r + .42, 0), (r + .42, .3), (r + .2, .42), (r, .46), (r, 1.62), (r + .24, 1.68), (r + .3, 1.84), (r + .02, 1.9)], CREAM, 32, cap=False)
    y0 = top + .88
    for i in range(16):
        a = tau * i / 16
        with s.at(0, y0, cz, a):
            o = arch(-.25, .25, .12, .66, 5); s.plate(o, r + .03, "#ffd98a", kind="glow"); s.band(o, K_grow(o, .08), r + .06, "#fffaf0", t=.05)
        with s.at(0, y0, cz, a + pi / 16): s.cyl(0, 0, r + .02, .12, 1.18, "#fffaf0", 6, cap=False)
    yd, R, H = top + 2.32, r - .02, 2.55
    prof = [(R * cos(t), H * sin(t)) for t in np.linspace(0, pi / 2 - .2, 10)]
    s.lathe(0, yd, cz, prof, lambda i, j: mix(VERD, VERD2, .12 + .07 * j), 32, cap=False)
    for i in range(16):
        a = tau * i / 16; s.tube([((q + .02) * sin(a), yd + v, cz + (q + .02) * cos(a)) for q, v in prof], .055, light(VERD2, .3), 5, .03, cap=False)
    yl = yd + prof[-1][1]
    s.lathe(0, yl - .06, cz, [(.74, 0), (.74, .16), (.5, .2)], "#fffaf0", 16, cap=False); s.cyl(0, yl + .1, cz, .36, .85, "#ffd98a", 10, kind="glow")
    for i in range(8): a = tau * i / 8; s.cyl(.46 * sin(a), yl + .1, cz + .46 * cos(a), .06, .85, "#fffaf0", 6, cap=False)
    s.lathe(0, yl + .95, cz, [(.62, 0), (.62, .1), (.5, .16), (.42, .4), (.2, .62), (.07, .7), (.05, 1.0), (.11, 1.08), (.11, 1.16), (0, 1.26)], lambda i, j: "#fffaf0" if j < 2 else GOLD, 14, cap=False)
    return s


def K_grow(o, d=.12):
    from arch_parts import grow
    return grow(o, d)


def terrace(poly_w, depth, h, stair_w, run):
    """The stone platform the Hall stands on. Origin: middle of its front edge, at the foot. Goes back to -z."""
    s = Solid("terrace"); a = poly_w / 2
    top = [(-a, 0), (a, 0), (a, -depth), (-a, -depth)]
    s.prism([(x, z) for x, z in top], -.4, h - .16, STONE, mix(STONE, "#e2a08c", .28)); s.prism([(x * 1.012, z * 1.01 + (.12 if z == 0 else 0)) for x, z in top], h - .16, h, light(STONE, .3), "#fffaf0", b=.04)
    n = round(run / .36)
    for k in (-1, 1):                                                # cheeks either side of the stairs
        s.box(k * (stair_w / 2 + .28), -.3, run / 2, .5, h + .36, run + .1, STONE, b=.05); s.box(k * (stair_w / 2 + .28), h + .02, run / 2, .62, .12, run + .22, "#fffaf0", b=.04, bottom=True)
    stairs(s, 0, 0, run, stair_w, h, run, n, STONE)
    return s


def terrace_rail(poly_w, depth, h, stair_w):
    s = Solid("rail"); a = poly_w / 2 - .15; e = stair_w / 2 + .3
    for k in (-1, 1): balustrade(s, [(k * e, -.12), (k * (e + a) / 2, -.12), (k * a, -.12), (k * a, -depth * .5), (k * a, -depth + .2)][::k], h, "#fffaf0", h=.62, gap=.52)
    return s


def bust(kind, metal="#b8744a"):
    """A president on a pedestal: bronze head and shoulders. The hair and hats are only hints; the quiz tells who it is."""
    s = Solid("bust"); lo, hi = dark(metal, .28), light(metal, .22)
    # a broad foot for the plate with the name: PLATE in world/places/geo.js puts today's names on it
    s.box(0, 0, 0, 1.66, .1, .8, STONE, b=.03); s.box(0, .1, 0, 1.56, .62, .66, "#fffaf0", b=.03); s.box(0, .15, .33, 1.46, .5, .03, "#7a4a2a", b=.01); s.box(0, .72, 0, .7, .1, .66, STONE, b=.03, bottom=True); s.box(0, .82, 0, .5, .22, .5, "#fffaf0", b=.03)
    y = 1.04
    s.lathe(0, y, 0, [(.12, 0), (.13, .06), (.3, .2), (.33, .32), (.24, .42), (.1, .46), (.09, .54)], lambda i, j: mix(lo, metal, j / 4), 12, sz=.62, cap=False)
    s.ball(0, y + .7, .02, .19, metal, 12, 8, sy=1.16); s.ball(0, y + .68, .2, .035, hi, 6, 4)
    c = dark(metal, .18)
    if kind == 0:                                                    # powdered curls
        s.ball(0, y + .78, -.04, .205, hi, 10, 6, sy=.95)
        for k in (-1, 1):
            for j in range(2): s.ball(k * .19, y + .72 - j * .12, -.03, .07, hi, 7, 4)
    elif kind == 1:                                                  # stovepipe hat and beard
        s.cyl(0, y + .83, 0, .3, .04, c, 14); s.cyl(0, y + .86, 0, .19, .36, c, 14, .2, b=.02); s.ball(0, y + .56, .1, .11, c, 8, 5, sy=1.1)
    elif kind == 2:                                                  # round glasses and moustache
        s.ball(0, y + .79, -.05, .195, c, 10, 6, sy=.9); s.ball(0, y + .63, .185, .07, c, 8, 4, sy=.4, sz=.5)
        for k in (-1, 1): s.tube([(k * .075 + .055 * cos(a), y + .73 + .055 * sin(a), .2) for a in np.linspace(0, tau, 9)], .012, GOLD, 4)
    elif kind == 3:                                                  # neat side parting
        s.ball(.02, y + .8, -.05, .2, c, 10, 6, sy=.85); s.ball(-.09, y + .87, .06, .09, c, 8, 4, sy=.6)
    elif kind == 4: s.ball(0, y + .77, -.07, .21, c, 10, 6)          # swept back
    else:
        s.ball(0, y + .76, -.06, .2, c, 10, 6); s.ball(0, y + .6, .07, .13, c, 8, 5, sy=.8)
    return s


SIGNALS = [("#e4007c", "#fff6e0", "cross"), ("#ffc300", "#2f63d6", "half"), ("#fff6e0", "#e8452c", "disc"), ("#2f63d6", "#fff6e0", "box"), ("#00a091", "#ffc300", "diag"), ("#e8452c", "#ffc300", "bars"), ("#fff6e0", "#2f63d6", "half")]


def flag(g, x, y, z, w, h, k, yaw=0, wave=.09):
    """A signal flag flying to +x, both sides painted. Made-up patterns, in the way of the harbour alphabet."""
    a, b, kind = SIGNALS[k % len(SIGNALS)]; n, m = 8, 6
    def col(u, v):
        if kind == "cross": return b if abs(u - .5) < .13 or abs(v - .5) < .17 else a
        if kind == "half": return b if u > .5 else a
        if kind == "disc": return b if (u - .5) ** 2 * (w / h) ** 2 + (v - .5) ** 2 < .075 else a
        if kind == "box": return b if abs(u - .5) < .25 and abs(v - .5) < .25 else a
        if kind == "diag": return b if (u > .5) != (v > .5) else a
        return b if int(v * 4) % 2 else a
    f = Geo()
    for i in range(n):
        for j in range(m):
            q = []
            for u, v in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)):
                u, v = u / n, v / m; q.append((w * u, wave * u * sin(u * 5.5 + k) * 1.6, h * v - .06 * w * u))
            c = col((i + .5) / n, (j + .5) / m)
            f += Geo(q, [(0, -1, 0)] * 4, [K_rgb(c)] * 4, [(0, 1, 2), (0, 2, 3)], ["leaf"] * 2)
    f.smooth(); o = f.copy(); o.T = o.T[:, ::-1]; o.N = -o.N
    g += (f + o).turn(z=yaw).move(x, y, z)


def K_rgb(c):
    from geo import rgb
    return rgb(c)


def tower():
    """The flag tower: a white harbour signal station with a gallery, a lit lantern room and a yardarm full of colour."""
    RED = "#f0592c"
    s = Solid("tower"); n = 24
    s.lathe(0, 0, 0, [(2.15, 0), (2.15, .3), (1.98, .42)], P["foot"], n, cap=False)
    s.lathe(0, .4, 0, [(1.86, 0), (1.66, 1.6), (1.44, 3.8), (1.32, 5.5)], lambda i, j: mix("#fbe6dc", "#fffaf2", .4 + j * .3), n, cap=False)
    s.lathe(0, 3.05, 0, [(1.58, 0), (1.62, .04), (1.6, .3), (1.54, .34)], RED, n, cap=False)
    s.lathe(0, 5.6, 0, [(1.33, 0), (1.42, .12), (1.72, .34), (1.86, .4), (1.86, .56), (1.3, .56)], "#fffaf0", n, cap=False)
    for i in range(12):
        a = tau * (i + .5) / 12
        with s.at(0, 5.55, 0, a): s.box(0, 0, 1.45, .16, .38, .34, STONE, b=.02)
    pts = [(1.72 * sin(tau * i / 12), 1.72 * cos(tau * i / 12)) for i in range(13)]
    balustrade(s, pts, 6.16, "#fffaf0", h=.56, gap=.3, posts=False)
    for x, z in pts[:-1]: s.cyl(x, 6.16, z, .09, .66, "#fffaf0", 6, b=.03)
    s.cyl(0, 6.16, 0, .98, .34, "#fffaf0", 16); s.cyl(0, 6.5, 0, .86, .98, "#ffe09a", 12, kind="glow")
    for i in range(12): a = tau * i / 12; s.cyl(.9 * sin(a), 6.5, .9 * cos(a), .045, .98, RED, 5, cap=False)
    s.lathe(0, 7.46, 0, [(1.0, 0), (1.22, .06), (1.2, .14), (.98, .34), (.62, .66), (.26, .86), (.2, .92), (.2, 1.04), (.1, 1.12)], lambda i, j: RED if j > 1 else "#fffaf0", 20, cap=False)
    for k, (yy, a) in enumerate(((4.0, 0), (2.4, 1.25), (4.4, 1.6), (2.4, -1.25), (4.4, -1.6))):
        r = 1.86 - .098 * yy
        with s.at(0, yy + .4, 0, a, pitch=-.09):
            o = arch(-.2, .2, 0, .42, 6); s.plate(o, r + .06, "#ffd98a", kind="glow"); s.band(o, K_grow(o, .09), r + .1, STONE, t=.12)
    with s.at(0, .3, 1.7):
        o = arch(-.55, .55, 0, 1.25); s.box(0, -.3, .1, 1.7, .32, .9, STONE, b=.04); s.prism([(-.78, .32), (.78, .32), (.78, -.4), (-.78, -.4)], 0, 1.98, "#fffaf0", "#fffaf0", b=.05)
        with s.at(0, 0, .33): s.plate(o, .02, "#2f63d6"); s.band(o, K_grow(o, .12), .05, STONE, t=.05); s.box(0, 0, .03, .035, 1.6, .03, dark("#2f63d6", .3), b=0); s.ball(.1, .8, .07, .05, GOLD, 6, 4, kind="gloss")
        s.box(0, 1.98, 0, 1.75, .12, .95, RED, b=.04, bottom=True)
    # mast, yard and halyards
    s.tube([(0, 8.4, 0), (0, 12.6, 0)], .085, "#fffaf0", 8, .05); s.ball(0, 12.7, 0, .13, GOLD, 8, 6, kind="gloss")
    s.tube([(-2.5, 11.0, 0), (2.5, 11.0, 0)], .06, "#fffaf0", 6, cap=True)
    g = s.geo()
    for k in (-1, 1):
        a, b = np.array([k * 2.42, 0, 11.0]), np.array([k * 1.5, 0, 6.8])
        g += tube([a, b], .014, P["ink"], 4)
        for i in range(4): q = a + (b - a) * (.03 + .235 * i); flag(g, q[0], q[1], q[2] - .86, 1.45 - .07 * i, .86, i * 2 + (k > 0) + (3 if k > 0 else 0), yaw=(-.12 if k > 0 else pi + .12))
    flag(g, .05, 0, 11.45, 2.2, 1.3, 0)
    return g + sign("FLAG TOWER", .34, GLOW, NAVY, "#fffaf0", kind="glow").move(0, -2.02, 2.44)


def map_house():
    """The map house: a round terracotta hall whose dome is the Earth itself, in its golden meridian ring."""
    T, T2 = "#f0824f", "#fbb184"
    s = Solid("maps"); r, h, n = 3.7, 3.1, 36
    s.lathe(0, 0, 0, [(r + .42, 0), (r + .42, .26), (r + .1, .32)], STONE, n, cap=False)
    s.lathe(0, .3, 0, [(r, 0), (r, h * .5), (r, h)], lambda i, j: mix(T, T2, .25 + .35 * j), n, cap=False)
    s.lathe(0, .3 + h, 0, [(r, 0), (r + .2, .06), (r + .2, .24), (r + .08, .28), (r + .08, .44), (r + .36, .5), (r + .36, .66), (r - .3, .74), (2.6, .78), (2.45, 1.2), (2.2, 1.24)], lambda i, j: "#fffaf0" if j != 3 else "#2f63d6", n)
    for i in range(12):
        a = tau * i / 12
        with s.at(0, .3, 0, a + tau / 24):
            s.box(0, 0, r + .02, .38, h, .24, "#fffaf0", b=.04); s.box(0, h - .34, r + .06, .52, .2, .34, "#fffaf0", b=.03, bottom=True); s.box(0, 0, r + .06, .5, .22, .34, "#fffaf0", b=.03)
        if i == 0: continue
        with s.at(0, .3, 0, a):
            o = arch(-.42, .42, .7, 1.75, 8); s.plate(o, r + .02, "#ffd98a", kind="glow"); s.band(o, K_grow(o, .11), r + .09, "#fffaf0", t=.09)
            s.box(0, .7, r + .04, .05, 1.45, .05, "#fffaf0", b=0); s.box(0, 1.4, r + .04, .8, .05, .05, "#fffaf0", b=0); s.box(0, .56, r + .08, 1.1, .12, .24, "#fffaf0", b=.03, bottom=True)
    with s.at(0, 0, r - .1):                                         # porch
        s.box(0, 0, .75, 3.1, .3, 1.6, STONE, b=.04); stairs(s, 0, 0, 2.2, 2.5, .3, .66, 2, STONE)
        for k in (-1, 1): column(s, k * 1.12, .3, 1.15, .19, 2.55, "#fffaf0", 10)
        s.box(0, 2.85, .55, 3.0, .3, 1.75, "#fffaf0", b=.05, bottom=True); s.box(0, 3.15, .5, 2.7, .14, 1.5, "#2f63d6", b=.04)
        with s.at(0, .3, .16): o = arch(-.6, .6, 0, 1.45); s.plate(o, 0, "#2f63d6"); s.band(o, K_grow(o, .13), .04, "#fffaf0", t=.1); door_leaves(s, o, "#2f63d6")
    g = s.geo()
    y, R = 5.65, 2.2
    g += sign("MAP HOUSE", .38, GLOW, NAVY, "#fffaf0", kind="glow").move(0, -r - .98, 3.32)
    g += globe(R, spin=1.25, n=30).move(0, 0, y)
    m = ring(R + .28, .085, GOLD, 40, 6).turn(x=pi / 2).turn(y=.41); g += m.move(0, 0, y)
    for k in (-1, 1): a = np.array([sin(.41), 0, cos(.41)]) * k; g += tube([a * (R - .1) + (0, 0, y), a * (R + .55) + (0, 0, y)], .07, GOLD, 8) + ball(.15, GOLD, 10).move(*(a * (R + .6) + (0, 0, y - .15)))
    return g


def door_leaves(s, o, c, z=.02):
    x0, x1 = min(p[0] for p in o), max(p[0] for p in o); w = x1 - x0; y1 = max(p[1] for p in o)
    for k in (-1, 1):
        s.box(k * w / 4, .12, z, w * .34, y1 * .3, .04, light(c, .2), b=.015); s.box(k * w / 4, y1 * .46, z, w * .34, y1 * .28, .04, light(c, .2), b=.015); s.ball(k * .08, y1 * .4, z + .06, .05, GOLD, 6, 4, kind="gloss")
    s.box(0, 0, z, .03, y1 * .9, .03, dark(c, .3), b=0)


def twin(second=False):
    """One of the two look-alike pavilions. They match at a glance; the window, the finial and the doors do not."""
    R, R2, W = "#ff94ba", "#ffc2d4", "#fffaf0"
    s = Solid("twin"); a, h = 1.75, 2.75
    s.box(0, 0, 0, 2 * a + .5, .24, 2 * a + .5, STONE, b=.04); s.box(0, 0, a + .5, 1.9, .13, .8, STONE, b=.03)
    s.box(0, .24, -.1, 2 * a, h, 2 * a - .2, mix(R, R2, .35), b=0)
    o = arch(-.6, .6, 0, 1.4); hw = [(-a, 0), (a, 0), (a, h), (-a, h)]
    with s.at(0, .24, a):
        s.wall(hw, [o], .22, mix(R, R2, .35)); s.band(o, K_grow(o, .14), .05, W, t=.05)
        for k in (-1, 1):
            c = ("#00a091" if (k < 0) != second else "#ffc300"); q = [(x, y) for x, y in arch(-.6, .6, 0, 1.4)]
            half = [(min(x, 0) if k < 0 else max(x, 0), y) for x, y in q]; s.plate(half, -.2, c)
            s.box(k * .3, .14, -.18, .38, .55, .04, light(c, .3), b=.015); s.box(k * .3, .86, -.18, .38, .5, .04, light(c, .3), b=.015); s.ball(k * .08, .8, -.13, .05, W, 6, 4)
        if second: s.plate(star(.26, .5, 4, 0, 2.33), .05, "#ffd98a", t=.05, kind="glow"); s.band(star(.26, .5, 4, 0, 2.33), star(.38, .5, 4, 0, 2.33), .06, W, t=.06)
        else: s.plate([(x, y) for x, y in ring_pts(.2, 0, 2.33)], .05, "#ffd98a", kind="glow"); s.band(ring_pts(.2, 0, 2.33), ring_pts(.31, 0, 2.33), .06, W, t=.06)
    for q in range(1, 4):
        with s.at(0, .24, 0, q * pi / 2):
            o2 = arch(-.38, .38, .75, 1.55); s.plate(o2, a + .02, "#ffd98a", kind="glow"); s.band(o2, K_grow(o2, .1), a + .07, W, t=.07); s.box(0, .75, a + .04, .05, 1.1, .04, W, b=0)
    for x in (-1, 1):
        for z in (-1, 1): s.box(x * (a - .1), .24, z * (a - .1), .42, h, .42, W, b=.04); s.box(x * (a - .1), .24 + h - .3, z * (a - .1), .54, .18, .54, W, b=.03, bottom=True)
    y = .24 + h
    s.box(0, y, 0, 2 * a + .34, .16, 2 * a + .34, W, b=.03, bottom=True); s.box(0, y + .16, 0, 2 * a + .66, .15, 2 * a + .66, W, b=.04, bottom=True)
    g = s.geo()
    # bell roof, square, in soft scales
    b, H = a + .36, 1.95
    def S(k):
        def f(u, v):
            v = min(max(v, 0), 1); q = b * (.1 + .9 * (.78 * sin(v * pi / 2) + .22 * v ** 5)); zz = H * (1 - v)
            x, yy = (2 * u - 1) * q, -q; c, t = cos(k * pi / 2), sin(k * pi / 2); return (x * c - yy * t, x * t + yy * c, zz)
        return f
    for k in range(4): g += K.scales(S(k), 6, lambda i: 3 + (i > 1) + (i > 3), ["#e4007c", "#d1146f", "#f23a92"], seed=k + 4 * second).move(0, 0, y + .3)
    for k in range(4):
        pts = [np.array(S(k)(0, v)) + (0, 0, y + .36) for v in np.linspace(0, 1, 8)]; g += tube(pts, .06, "#ffb3d0", 6)
    g += lathe([(.2, 0), (.24, .08), (.1, .16), (.08, .3)], GOLD, 10).move(0, 0, y + 2.2)
    g += sign("LOOK-ALIKES " + "12"[second], .28, "#7a1450", "#fffaf0", "#e4007c", w=2.7).move(0, -a - .47, y + .3)
    if second: g += panel([(x * .3, z * .3) for x, z in star(1, .45)], .1, GOLD, r=.03, both=True).move(0, .05, y + 2.76)
    else: g += ball(.2, GOLD, 12).move(0, 0, y + 2.46)
    return g


def ring_pts(r, x, y, n=16): return [(x + r * cos(tau * i / n), y + r * sin(tau * i / n)) for i in range(n)]


def house(w, d, h, wall, roof, seed=0, front=False, floors=2, shop=None, dcol=None):
    """A townhouse from the kit: plaster, tiled roof, tall windows. front=True turns the gable to the street."""
    g = K.walls(w, d, h, wall, P["foot"], .3, seed=seed); rise = 1.15 + .1 * (seed % 3); roofs = [roof, light(roof, .18), dark(roof, .1)]
    if front: g += K.gable(d, w, h, rise, wall).turn(z=pi / 2) + K.gable_roof(d, w, rise, roofs, over=.22, ends=.2, rows=4, tile=.62, trim="#fffaf0", seed=seed, z=h).turn(z=pi / 2)
    else: g += K.gable(w, d, h, rise, wall) + K.gable_roof(w, d, rise, roofs, over=.3, ends=.12, rows=5, tile=.62, trim="#fffaf0", seed=seed, z=h)
    y = -d / 2
    dx = -w * .24 if seed % 2 else w * .24
    g += K.door(P, .85, 1.5, dcol or roof, seed % 2 and "arch" or "square").move(dx, y)
    if shop: g += K.window(P, w * .42, .85, "square", bars=(2, 0), seed=seed).move(-dx * .95, y, .62) + K.awning(w * .5, .62, .3, shop, 5).move(-dx * .95, y, 1.82)
    else: g += K.window(P, .62, .95, "arch", seed=seed).move(-dx, y, .72)
    if floors > 1:
        for i, x in enumerate((-w * .24, w * .24)):
            g += K.window(P, .58, .9, "arch" if seed % 2 else "square", box_=(i + seed) % 3 == 0, seed=seed + i, shutters=dcol if seed % 3 == 1 else None).move(x, y, h * .56 + .1)
    if front: g += K.window(P, .42, .42, "round", sill=False).move(0, y, h + .2)
    return g


def stall(colors, goods=(), w=2.3, d=1.35, name=""):
    """A market stall: counter with its name, four posts, one striped barrel roof."""
    g = box(w, d * .62, .72, P["wood"], .05).move(0, -.1).mottle(.08, .4) + box(w + .2, d * .74, .09, light(P["wood"], .45), .03, floor=True).move(0, -.1, .72)
    for x in (-1, 1):
        for y in (-1, 1): g += cyl(.055, 2.05, "#fffaf0", 7).move(x * (w / 2 + .02), y * d / 2)
    g += K.vault(w, d + .1, .42, colors, 7, over=.22, z=2.0)
    if name: g += text(name, .34, "#fffaf0", fit=w - .3).move(0, -.1 - d * .31 - .02, .2)
    for i, q in enumerate(goods): g += q.copy().move(-w * .34 + w * .68 * i / max(1, len(goods) - 1), -.14, .8)
    return g


def globe_small(r=.3, stand=True):
    g = globe(r, n=12, step=25, spin=.4).move(0, 0, r + .18) + ring(r + .06, .02, GOLD, 18, 4).turn(x=pi / 2).turn(y=.41).move(0, 0, r + .18)
    return g + lathe([(.2, 0), (.17, .05), (.04, .09), (.04, .18)], P["wood2"], 10) if stand else g


def scrolls(seed=0):
    R = np.random.default_rng(seed); g = Geo()
    for i in range(5): g += tube([(-.3, 0, 0), (.3, 0, 0)], .06, light(P["wall5"], R.random() * .5), 8).turn(z=R.uniform(-.2, .2)).move(0, (i % 3) * .13 - .13, .06 + .11 * (i // 3))
    return g


def spices():
    g = Geo()
    for i, c in enumerate(("#f27a2c", "#d8342c", "#ffc300", "#7a9b3e")): g += lathe([(.13, 0), (.17, .1), (.17, .12), (.0, .28)], c, 10).move((i % 2) * .38 - .19, (i // 2) * .3 - .15)
    return g


def bolts(seed=0):
    g = Geo()
    for i, c in enumerate(("#e4007c", "#00a091", "#ffc300", "#6a56c8")): g += tube([(-.26, 0, 0), (.26, 0, 0)], .1, c, 10).move(0, (i % 2) * .22 - .11, .1 + .19 * (i // 2))
    return g


def postcards(seed=0):
    """A little stand of picture postcards, and pins on a cushion."""
    g = Geo(); cs = [("#7fc4ef", "#ffc300"), ("#ff9ab8", "#fffaf0"), ("#8fd8b8", "#2f63d6"), ("#ffd98a", "#e4007c"), ("#b9a5ee", "#fffaf0"), ("#ffb48a", "#00a091")]
    if seed: return box(.6, .34, .1, "#6a56c8", .04).move(0, 0) + Geo().__iadd__([ball(.05, ("#ffc300", "#e4007c", "#00a091", "#fffaf0")[i % 4], 7).move(-.2 + .2 * (i % 3), -.07 + .15 * (i // 3), .1).mat("gloss") for i in range(6)])
    for r in range(2):
        g += box(.74, .1, .05 + .2 * r, P["wood2"], .01).move(0, .12 * r)
        for i in range(3):
            a, b = cs[(i * 2 + r * 3) % 6]; x, y, z = -.24 + .24 * i, .12 * r, .05 + .2 * r
            g += (box(.21, .02, .17, "#fffaf0", .004) + box(.17, .01, .13, a, 0).move(0, -.012, .02) + ball(.035, b, 8, squash=1).move(.03, -.012, .1)).turn(x=-.2).move(x, y, z)
    return g


def signpost(arms, h=2.75):
    """City names on painted arms, and how far. arms: (side, colour, city, "3,830 miles")."""
    g = cyl(.085, h, "#fffaf0", 10) + ball(.15, GOLD, 10).move(0, 0, h - .03) + lathe([(.34, 0), (.34, .1), (.2, .2)], STONE, 14)
    for i, (s, c, city, far) in enumerate(arms):
        o = [(-.2, 0), (1.62, 0), (1.9, .22), (1.62, .44), (-.2, .44)]; z = h - .62 - i * .52; o = [(s * x, y) for x, y in o]
        g += panel(o[::s], .09, c, r=.02, both=True).move(0, -.05, z) + text(city, .2, "#fffaf0", fit=1.6).move(s * .74, -.155, z + .205) + text(far, .115, "#fffaf0").move(s * .74, -.155, z + .055)
    return g


def two_lines(a, b, h, w=1.3):
    """A narrow name in two rows, for signs one sees between other things."""
    row = lambda t: sign(t, h, GLOW, NAVY, "#fffaf0", w=w, fit=w - .22, r=.2, kind="glow")
    return row(b) + row(a).move(0, 0, h * 1.68 + .05)


def armillary():
    """The world-tour kiosk: a standing globe inside golden rings, on a stone foot."""
    g = lathe([(.72, 0), (.72, .16), (.5, .22), (.42, .3), (.36, .62), (.5, .72), (.5, .84)], "#fffaf0", 16, soft=30)
    g += ring(.6, .02, "#2f63d6", 20, 4).move(0, 0, .2)
    z = 1.62; g += globe(.5, n=16, step=18, spin=2.0).move(0, 0, z) + tube([(0, 0, .8), (0, 0, 1.14)], .06, GOLD, 8)
    for t in ((0, .41), (pi / 2, .41), (.55, 0)): g += ring(.7, .03, GOLD, 28, 5).turn(x=t[0], y=t[1]).move(0, 0, z)
    return g + two_lines("WORLD", "ATLAS", .22, 1.12).turn(x=-.25).move(0, -.66, .1)


def stage():
    """The quiz stage: a round floor, two stands (their big buttons move, see buzzer), the name up on the wall and a star on top."""
    g = lathe([(1.9, 0), (1.9, .2), (1.84, .26)], P["wood"], 28).mottle(.05, .5) + lathe([(1.93, .06), (1.95, .1), (1.93, .15)], GOLD, 28, close=False)
    UP = 1.0                                                         # high enough to be read over the pavilion, from the dock
    back = [(1.55 * cos(a), 1.75 + UP + 1.05 * sin(a)) for a in np.linspace(0, pi, 15)]; back = [(-1.55, 0), (1.55, 0), *back]
    g += panel(back, .16, P["roof2"], r=.05, both=True).move(0, 1.12, .24) + panel([(x * .88, z * .93 + .05) for x, z in back], .2, light(P["roof2"], .22), r=.03).move(0, 1.12, .24)
    g += panel([(x * .62, z * .62) for x, z in star(1, .5)], .12, GOLD, r=.05).scale(.5).move(0, 1.06, 3.0 + UP)
    g += text("QUIZ SHOW", .5, GLOW, fit=2.4, kind="glow").move(0, .9, 1.9 + UP)
    for k, c in ((-1, "#e4007c"), (1, "#00a091")):
        g += box(.62, .5, .8, c, .06, taper=-.05).move(k * .82, .05, .26) + box(.78, .62, .08, "#fffaf0", .03, floor=True).move(k * .82, .05, 1.06)
        g += lathe([(.24, 0), (.24, .03), (.2, .05)], P["wood2"], 18).move(k * .82, .05, 1.14)
    return g


def buzzer(color):
    """What one hits when one knows it. Origin: on the stand."""
    return lathe([(.19, 0), (.19, .06), (.14, .13), (0, .16)], color, 18, soft=80).mat("gloss")


def balloon():
    """The hot-air balloon that lifts you over the island. Origin: the basket's floor."""
    cs = ["#ff7a1a", "#ffc300", "#e4007c", "#fff6e0"]; n = 24; r = 2.15; zc = 4.9
    prof = [(.52, zc - 2.75), (.8, zc - 2.35), (1.35, zc - 1.6), (1.85, zc - .8), (r, zc + .1), (2.0, zc + .95), (1.5, zc + 1.7), (.8, zc + 2.15), (.25, zc + 2.3), (0, zc + 2.32)]
    g = lathe(prof, cs[0], n, soft=180, close=False)
    a = np.arctan2(g.P[:, 1], g.P[:, 0])
    out = Geo()                                                      # one colour per gore, so points are split
    for t in g.T:
        m = g.P[t].mean(0); k = int(((np.arctan2(m[1], m[0]) % tau) / tau) * 12) % 12
        out += Geo(g.P[t], g.N[t], [K_rgb(cs[k % 4])] * 3, [(0, 1, 2)], ["paint"])
    g = out + ring(.54, .05, P["wood2"], 18, 5).move(0, 0, zc - 2.75)
    g += box(1.05, 1.05, .72, P["wood"], .08, taper=-.06).grad(P["wood2"], light(P["wood"], .2)).mottle(.12, .12) + box(1.26, 1.26, .1, light(P["wood"], .3), .04, floor=True).move(0, 0, .7) + box(1.0, 1.0, .02, P["wood2"], 0).move(0, 0, .805)
    for x in (-1, 1):
        for y in (-1, 1): g += tube([(x * .54, y * .54, .75), (x * .38, y * .38, zc - 2.72)], .02, P["ink"], 4)
    return g + cyl(.12, .22, P["metal"], 8).move(0, 0, 1.75) + text("BALLOON", .26, "#fffaf0", fit=.92).move(0, -.56, .22)


def popcorn():
    """Pop's corn cart."""
    c = P["cloth2"]; g = Geo()
    for x in (-1, 1): g += ring(.3, .045, "#e4007c", 18, 6).turn(y=pi / 2).move(x * .52, .05, .34) + cyl(.07, .1, GOLD, 8).turn(y=pi / 2).move(x * .52 - .05, .05, .34)
    g += box(.92, .72, .5, "#e4007c", .05, floor=True).move(0, 0, .42) + box(1.06, .84, .07, GOLD, .02, floor=True).move(0, 0, .92)
    g += box(.8, .6, .62, "#ffe9a8", .03).move(0, 0, .98).mat("glow")
    for x in (-1, 1):
        for y in (-1, 1): g += box(.07, .07, .66, "#fffaf0", .01).move(x * .4, y * .3, .98)
    R = np.random.default_rng(3)
    g += Geo().__iadd__([ball(.09, light("#ffe7a0", R.random() * .7), 6).move(R.uniform(-.3, .3), R.uniform(-.34, -.22), 1.0 + abs(R.normal(0, .12))) for _ in range(18)])
    g += K.vault(.86, .74, .26, ("#e4007c", c), 6, over=.12, z=1.62)
    return g + text("POPCORN", .24, "#fffaf0", fit=.78).move(0, -.375, .56)


def compass(r=3.5):
    """The compass laid into the plaza: north points at the Hall."""
    s = Solid("compass")
    s.lathe(0, -.12, 0, [(r, 0), (r, .16), (r - .05, .175)], "#fffaf0", 48); s.lathe(0, .0, 0, [(r - .16, .056), (r - .16, .064)], "#f6b48c", 48); s.lathe(0, 0, 0, [(r - .34, .06), (r - .34, .072)], "#ffefd2", 48)
    def point(a, L, w, c1, c2, y):
        with s.at(0, y, 0, a): s.face([(0, 0, 0), (0, 0, L), (w, 0, w)], c1); s.face([(0, 0, 0), (-w, 0, w), (0, 0, L)], c2)
    for i in range(4): point(pi / 4 + i * pi / 2, r * .62, .34, "#f6a36b", "#fbc99a", .078)
    for i in range(4): c = "#e4007c" if i == 2 else "#2f63d6"; point(i * pi / 2, r * .73, .46, c, light(c, .45), .086)
    for t, x, z in (("N", 0, -2.62), ("E", 2.87, .22), ("S", 0, 3.06), ("W", -2.87, .22)):       # all four stand upright for whoever comes from the dock
        for tri in flat(t, .46)[0]: s.face([(x + a, .088, z - b) for a, b in tri], "#e4007c" if t == "N" else NAVY)
    s.lathe(0, 0, 0, [(.3, .086), (.3, .1), (.24, .11)], GOLD, 20)
    return s


def bollard():
    return lathe([(.2, 0), (.17, .08), (.13, .3), (.2, .4), (.2, .48), (.1, .55), (0, .56)], P["ink"], 12, soft=50)


def globe_lamp(h=2.5):
    return props.lamp_post(P, h)


def scallop(s, y, r, tilt=.16, rays=9, a0=.2, col="#ff8d78", tip="#ffd9c4", cream="#fff6e4"):
    """A great scallop shell standing on its hinge: fluted, cream at the hinge and in the grooves, its edge in soft waves."""
    n, m = rays * 4, 5
    def p(i, j, back=0):
        a, t = a0 + (pi - 2 * a0) * i / n, j / m; w = cos(tau * rays * i / n); q = r * t * (1 + (.045 * -w) * t)
        return (q * cos(a) * 1.04, y + q * sin(a), .34 * sin(pi * min(1, t * .9 + .05)) - .075 * w * t - .06 - back + tilt * q * sin(a))
    def c(i, j):
        t = (j + .5) / m; w = .5 - .5 * cos(tau * rays * (i + .5) / n); return mix(mix(cream, col, min(1, t * 1.7)), tip, (.55 * (1 - w)) + (.25 if j == m - 2 else 0))
    for i in range(n):
        for j in range(m):
            q = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)]; q = q[::-1]; q = q if j else [q[0], q[1], q[2]]
            s.face(q, c(i, j)); s.face([(x, yy, z - .12) for x, yy, z in q[::-1]], dark(col, .12))
        a, b = p(i, m), p(i + 1, m); s.face([a, b, (b[0], b[1], b[2] - .12), (a[0], a[1], a[2] - .12)], cream)
    for k in (-1, 1): s.prism([(0, .1), (k * .62, .06), (k * .5, -.16), (0, -.16)], y - .16, y + .16, cream, cream, b=.03)


def ammonite(s, x, y, z, r=.8, yaw=0, turns=2.6):
    """A fossil spiral, standing up: ribbed, amber and brown, like the ones in every fossil hall."""
    N, k = 44, 7; rows, cen = [], []
    with s.at(x, y, z, yaw):
        for i in range(N + 1):
            u = i / N; a = turns * tau * u; q = r * .74 * (.07 + .93 * u ** 1.25); w = .3 * r * (.12 + .88 * u ** 1.15) * (1 + .1 * (i % 2)); c, t = cos(a - .5), sin(a - .5)
            rows.append([(q * c + w * cos(tau * j / k) * c, q * t + w * cos(tau * j / k) * t + r, w * .8 * sin(tau * j / k)) for j in range(k)])
        s.rings([v[::-1] for v in rows], lambda i, j: ("#b9793f", "#e0ac68")[j % 2], cap0="#a86a38", cap1="#8a5230", kind="gloss")


def museum(w=8.2, d=4.6, h=2.75):
    """The museum of the sea: a blue barrel roof that carries a giant fossil fish, a scallop shell over the door,
    and two round aquarium windows that glow at night."""
    SUN, SUN2, W, BONE, BONE2 = "#ffd06e", "#ffe2a0", "#fffaf0", "#fff3d8", "#ecd2a4"
    BLUE = ("#2c63c4", "#3b78d6", "#2857b0")
    s = Solid("museum"); a, e, b = w / 2, d / 2, .32
    s.box(0, 0, 0, w + .7, b, d + .7, STONE, b=.05); stairs(s, 0, 0, e + 1.72, 3.0, b, .8, 2, STONE); s.box(0, 0, e + .55, 3.4, b, .9, STONE, b=.04)
    s.box(0, b, -.12, w, h, d - .24, SUN, b=0)
    dr, wins = arch(-.68, .68, 0, 1.35), [ring_pts(.86, x, 1.5, 24) for x in (-2.62, 2.62)]
    with s.at(0, b, e):
        s.wall([(-a, 0), (a, 0), (a, h), (-a, h)], [dr, *wins], .22, SUN, reveal=W); s.plate(dr, -.2, "#1f4fa8"); s.band(dr, K_grow(dr, .14), .06, W, t=.06)
        with s.at(0, 0, -.2): door_leaves(s, dr, "#1f4fa8")
        for q, x in zip(wins, (-2.62, 2.62)):                         # tanks: lit water, sand, weed, a fish
            s.plate(q, -.2, "#55bfd6", kind="glow"); s.band(q, ring_pts(1.04, x, 1.5, 24), .1, W, t=.1); s.band(ring_pts(1.04, x, 1.5, 24), ring_pts(1.14, x, 1.5, 24), .05, BLUE[1], t=.05)
            low = [(x + .85 * cos(t), 1.5 + .85 * sin(t)) for t in np.linspace(pi * 1.2, pi * 1.8, 9)]; s.plate(low, -.17, "#d9b878", kind="glow")
            for u, v, k, c in (((-.12, .2, 1, "#ff6a3c"), (.32, -.2, -.62, "#e4007c")) if x < 0 else ((.14, .16, -1, "#7a4fd0"), (-.3, -.22, .62, "#ff9a2e"))):
                g = abs(k); f = lambda pts: [(x + u + p * k, 1.5 + v + o * g) for p, o in pts]
                body = f([(.36 * cos(t), .2 * sin(t)) for t in np.linspace(0, tau, 15)[:-1]]); s.plate(body, -.12, c); s.plate(f([(-.28, 0), (-.56, .2), (-.5, 0), (-.56, -.2)]), -.125, c)
                s.plate(f([(-.12, .15), (.14, .17), (-.08, .32)]), -.125, c); s.plate(f([(.23 + .045 * cos(t), .05 + .045 * sin(t)) for t in np.linspace(0, tau, 7)[:-1]]), -.11, "#22183a")
            for u, l in ((-.55, .5), (.52, .62)): s.plate([(x + u - .05, .9), (x + u + .05, .9), (x + u + .02, .9 + l * .5), (x + u + .07, .9 + l), (x + u - .03, .9 + l * .55)], -.15, "#1fa08a")
        for x in (-a + .16, -1.42, 1.42, a - .16): s.box(x, 0, .03, .34, h - .04, .16, W, b=.03)
    for k in (-1, 1):                                                 # the ends: one round window high up
        with s.at(k * a, b, 0, k * pi / 2):
            end = [(-e, 0), (e, 0)] + [(e * cos(t), h + 1.62 * sin(t)) for t in np.linspace(0, pi, 15)]; s.plate(end, .02, SUN)
            q = ring_pts(.5, 0, h + .3); s.plate(q, .05, "#ffd98a", kind="glow"); s.band(q, ring_pts(.66, 0, h + .3), .1, W, t=.08)
    y = b + h
    for z in (e, -e): s.box(0, y - .16, z, w + .34, .26, .34, W, b=.04, bottom=True)
    # barrel roof, standing seams
    R, H, n = e + .26, 1.92, 14
    def arc(t, o=0): return (y + .05 + (H + o) * sin(t), (R + o) * cos(t))
    X = a + .24; seams = 12
    for i in range(seams):
        x0, x1 = -X + 2 * X * i / seams, -X + 2 * X * (i + 1) / seams
        for j in range(n):
            (y0, z0), (y1, z1) = arc(pi * j / n), arc(pi * (j + 1) / n); c = BLUE[(i * 2 + i // 5) % 3]; s.face([(x0, y0, z0), (x1, y0, z0), (x1, y1, z1), (x0, y1, z1)], [light(c, .1 * sin(pi * j / n)), light(c, .1 * sin(pi * j / n)), light(c, .1 * sin(pi * (j + 1) / n)), light(c, .1 * sin(pi * (j + 1) / n))])
    for k in (-1, 1): s.tube([(k * X, *arc(pi * j / n, .02)) for j in range(n + 1)], .1, W, 6)
    # the fossil fish along the ridge: spine, ribs over the roof, upright spines, tail, skull
    top = arc(pi / 2)[0]; xs = np.linspace(-a + .1, a - 1.25, 13); ys = [top + .26 + .14 * sin(pi * i / 12) for i in range(13)]
    s.tube([(-a - .75, top + .62, 0), *zip(xs, ys, [0] * 13), (a - .7, top + .3, 0)], .1, BONE, 7)
    for i, (x, yy) in enumerate(zip(xs, ys)):
        s.ball(x, yy, 0, .2 - .006 * (12 - i), BONE, 8, 5, sx=.62)
        if i > 1: l = .5 + .5 * sin(pi * (i - 1) / 12); s.tube([(x, yy + .1, 0), (x - .16, yy + .1 + l * .55, 0), (x - .42, yy + .1 + l, 0)], .055, BONE2, 4, .022)
        if i in (0, 12): continue
        reach = 1.12 * (.42 + .58 * sin(pi * (i + 1.2) / 14.5))
        for k in (-1, 1):
            pts = []
            for t in np.linspace(0, 1, 6): g = pi / 2 - reach * t; yy2, zz = arc(g, .2 + .1 * sin(pi * t)); pts.append((x - .3 * t * t, yy2, k * zz))
            s.tube(pts, .085, BONE, 5, .035)
    tail = [(-a - .55, top + .5), (-a - 1.0, top + .95), (-a - 1.75, top + 1.7), (-a - 1.5, top + .72), (-a - 1.8, top - .3), (-a - 1.0, top + .3)]
    for k in (1, -1): s.plate([(x * k, yy) for x, yy in tail], .07, BONE, t=.14) if k > 0 else None
    s.face([(x, yy, -.07) for x, yy in tail], BONE)
    for (x1, y1) in ((-a - 1.62, top + 1.5), (-a - 1.5, top + 1.05), (-a - 1.5, top + .35), (-a - 1.66, top - .08)): s.tube([(-a - .75, top + .62, .06), (x1, y1, .09)], .04, BONE2, 4, .02)
    with s.at(a - .2, top + .36, 0):                                  # skull: a blunt wedge, an eye, an open jaw with teeth
        prof = [(-.62, .34, .3, .1), (-.4, .54, .42, .12), (0, .6, .44, .08), (.45, .46, .36, .02), (.9, .27, .24, -.06), (1.2, .1, .12, -.1)]
        rows = [[(x, c + r * (sin(t) if sin(t) > 0 else sin(t) * .55), q * cos(t)) for t in np.linspace(0, tau, 13)[:-1]] for x, r, q, c in prof]; s.rings([v for v in rows], BONE, cap0=BONE2, cap1=BONE)
        for k in (-1, 1):
            with s.at(.02, .24, k * .41, 0 if k > 0 else pi): s.plate(ring_pts(.17, 0, 0, 12), .045, "#4a3550"); s.band(ring_pts(.17, 0, 0, 12), ring_pts(.25, 0, 0, 12), .07, BONE2, t=.07)
            s.tube([(-.42, -.12, k * .34), (.1, -.5, k * .33), (.65, -.52, k * .2), (1.12, -.36, k * .03)], .09, BONE, 6, .05)
            for u, v, q in ((.35, -.12, .3), (.62, -.12, .24), (.88, -.12, .16)): s.lathe(u, v - .2, k * q, [(0, 0), (.055, .22)], W, 5, cap=False)
    # porch: two columns and the great shell
    for k in (-1, 1): column(s, k * 1.2, b, e + .72, .16, 2.1, W, 10)
    s.box(0, b + 2.1, e + .5, 3.0, .56, 1.0, W, b=.05, bottom=True); s.box(0, b + 2.16, e + 1.0, 2.7, .44, .03, NAVY, b=.01); s.write("MUSEUM", 0, b + 2.21, e + 1.03, .34, GLOW, kind="glow")
    with s.at(0, 0, e + .74): scallop(s, b + 2.7, 1.72)
    # the ammonite on its stone, left of the steps
    s.box(-2.75, 0, e + 1.35, 1.35, .46, .8, STONE, b=.07); ammonite(s, -2.75, .4, e + 1.35, .74, .15)
    return s
