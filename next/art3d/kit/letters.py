"""Names on things. The letters are part of the model: a few flat triangles each, in the game's own display font. So a name is sharp from
any distance, costs no picture and no extra draw, fades with its building, and shows after dark when it is made of `glow`.

    from letters import text, sign, wide
    g = text("Panadería", .36, "#fffaf0")                      # capitals .36 m high, standing, facing -y, centred on x, feet at z = 0
    g += sign("CHAT CAFÉ", .3, "#fffaf0", "#7a3b50").move(0, -2.1, 2.6)      # a painted board with the name on it
    text("ELOTES", .2, fit=1.1)                                # never wider than fit: it becomes smaller

    With arch's Solid:  s.write("BIBLIOTECA", x, y, z, .3, "#1f55b5")       in the wall's own frame, facing +z
How large: capitals of .3 m and more are read from the dock (30 m away), .2 m from the path in front (15 m). Under .12 m nobody reads it.
Dark on light or light on dark, never colour on colour. In a dark square use kind="glow" with a light colour."""
import json
from math import cos, pi, sin
from pathlib import Path

import numpy as np
from mathutils import Vector
from mathutils.geometry import tessellate_polygon

from geo import Geo, light, panel, rgb

FONT = json.loads((Path(__file__).resolve().parent / "letters.json").read_text(encoding="utf8"))
GAP = .035


def wide(t, h=1.0): return (sum(FONT[c][0] + GAP for c in t) - GAP) * h


def flat(t, h=.3, fit=None):
    """The triangles of a line of writing in its own plane: [(x, y) x 3, ...], centred on x, standing on y = 0. -> (triangles, height used)"""
    w = wide(t, h)
    if fit and w > fit: h *= fit / w; w = fit
    out, x = [], -w / 2
    for c in t:
        adv, loops = FONT[c]
        if loops:
            # a hole belongs to the shape around it: letters like i, é and % have more than one
            area = lambda p: sum(p[i - 1][0] * q[1] - q[0] * p[i - 1][1] for i, q in enumerate(p)); big = max(loops, key=lambda p: abs(area(p))); s = np.sign(area(big))
            shapes = [[p] for p in loops if np.sign(area(p)) == s]
            for p in loops:
                if np.sign(area(p)) != s: next((q for q in shapes if _in(p[0], q[0])), shapes[0]).append(p)
            for q in shapes:
                pts = [v for p in q for v in p]
                for tri in tessellate_polygon([[Vector((a, b, 0)) for a, b in p] for p in q]):
                    a, b, d = (pts[i] for i in tri); k = (b[0] - a[0]) * (d[1] - a[1]) - (d[0] - a[0]) * (b[1] - a[1])
                    if abs(k) > 1e-6: out.append([(x + p[0] * h, p[1] * h) for p in ((a, b, d) if k > 0 else (a, d, b))])
        x += (adv + GAP) * h
    return out, h


def _in(p, poly):
    r = False
    for i, (a, b) in enumerate(poly):
        c, d = poly[i - 1]
        if (b > p[1]) != (d > p[1]) and p[0] < (c - a) * (p[1] - b) / (d - b) + a: r = not r
    return r


def text(t, h=.3, c="#fffaf0", fit=None, kind="paint", bow=0):
    """bow: how far the middle of the line rises, for a name over an arch."""
    tri, h = flat(t, h, fit); P = np.array(tri, float).reshape(-1, 2); half = max(abs(P[:, 0]).max(), 1e-6)
    if bow: P[:, 1] += bow * (1 - (P[:, 0] / half) ** 2)
    n = len(P); key, inv = np.unique(np.round(P, 5), axis=0, return_inverse=True); m = len(key)
    return Geo(np.c_[key[:, 0], np.zeros(m), key[:, 1]], np.tile([0., -1, 0], (m, 1)), np.tile(rgb(c), (m, 1)), inv.reshape(-1, 3), np.array([kind] * (n // 3), object))


def sign(t, h=.3, c="#fffaf0", board="#2b2350", rim=None, w=None, fit=None, pad=.34, d=.06, r=.35, kind="paint"):
    """A board with rounded ends (r of its height; 0 = square) and the name on it. Its back is at y = 0, its foot at z = 0."""
    if fit and wide(t, h) > fit: h *= fit / wide(t, h)
    W, H = (w or wide(t, h) + 2 * pad * h + .1) / 2, h * (1 + 2 * pad)
    def shape(o):
        q = max(.001, r * H + o); a, b, n = W + o, H + o, 4 if r else 1
        return [(sx * (a - q) + q * cos(t0 + pi / 2 * i / n), zz + q * sin(t0 + pi / 2 * i / n)) for sx, zz, t0 in ((1, b - q, 0), (-1, b - q, pi / 2), (-1, -o + q, pi), (1, -o + q, 1.5 * pi)) for i in range(n + 1)]
    g = Geo()
    if rim: g += panel(shape(.045), d * .7, rim, r=.012)
    g += panel(shape(0), d, board, r=.012); return g + text(t, h, c, kind=kind).move(0, -d - .012, pad * h)
