"""Shapes. A Geo is points + normals + colours + triangles held in numpy, so building is fast and the edges are soft
without spending triangles: every box, slab and roof has a one-step chamfer whose normals roll from face to face.

Axes are Blender's: x = east, y = north, z = up. Fronts face -y (the camera looks north). 1 unit = 1 metre.
Every primitive stands on z = 0, centred on x and y, unless its docstring says otherwise. All methods return the Geo,
so calls chain:  box(2, 1, .4, "#fff").turn(z=.3).move(1, 0, .2)
"""
import math
from math import cos, pi, sin, tau

import bpy
import numpy as np
from mathutils import Vector
from mathutils.geometry import delaunay_2d_cdt, tessellate_polygon


# ---------- colour ----------
def rgb(c):
    """'#rrggbb' or a triple -> sRGB floats."""
    if isinstance(c, str):
        c = c.lstrip("#")
        return np.array([int(c[i:i + 2], 16) / 255 for i in (0, 2, 4)])
    return np.asarray(c, float)


def _lin(c):
    c = np.clip(c, 0, 1)
    return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)


def _srgb(c):
    c = np.clip(c, 0, 1)
    return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)


def mix(a, b, t):
    """Between two colours, in linear light, so blends stay clean instead of going grey."""
    return tuple(_srgb(_lin(rgb(a)) * (1 - t) + _lin(rgb(b)) * t))


def light(c, t=.2): return mix(c, "#fffaf0", t)
def dark(c, t=.2): return mix(c, "#5a3b63", t)   # shade leans to plum, never to black


# ---------- the mesh ----------
class Geo:
    def __init__(self, P=(), N=(), C=(), T=(), M=()):
        self.P = np.asarray(P, float).reshape(-1, 3)
        self.N = np.asarray(N, float).reshape(-1, 3)
        self.C = np.asarray(C, float).reshape(-1, 3)
        self.T = np.asarray(T, int).reshape(-1, 3)
        self.M = np.asarray(M, object).reshape(-1)       # material name of each triangle

    # -- joining
    def __iadd__(self, o):
        if isinstance(o, (list, tuple)):
            for g in o: self.__iadd__(g)
            return self
        k = len(self.P)
        self.P = np.vstack([self.P, o.P]); self.N = np.vstack([self.N, o.N]); self.C = np.vstack([self.C, o.C])
        self.T = np.vstack([self.T, o.T + k]); self.M = np.concatenate([self.M, o.M])
        return self

    def __add__(self, o): return self.copy().__iadd__(o)
    def copy(self): return Geo(self.P.copy(), self.N.copy(), self.C.copy(), self.T.copy(), self.M.copy())

    # -- placing
    def move(self, x=0, y=0, z=0):
        self.P = self.P + (x, y, z)
        return self

    def turn(self, x=0, y=0, z=0):
        """Radians, about the origin: x first, then y, then z."""
        for a, (i, j) in ((x, (1, 2)), (y, (2, 0)), (z, (0, 1))):
            if not a: continue
            c, s = cos(a), sin(a)
            for V in (self.P, self.N):
                u, v = V[:, i].copy(), V[:, j].copy()
                V[:, i], V[:, j] = u * c - v * s, u * s + v * c
        return self

    def scale(self, x=1, y=None, z=None):
        s = np.array([x, x if y is None else y, x if z is None else z], float)
        self.P = self.P * s
        self.N = unit(self.N / s)
        if s.prod() < 0: self.T = self.T[:, ::-1]
        return self

    def at(self, x, y, z=0, turn=0, scale=1): return self.scale(scale).turn(z=turn).move(x, y, z)

    # -- shaping
    def warp(self, fn):
        """Move points with fn(P) -> P, then rebuild soft normals from the bent surface."""
        a = self.face_normals()
        before = self.P
        self.P = np.asarray(fn(before.copy()), float)
        b = self.face_normals()
        # Turn each point's normal by what its faces turned: chamfers stay soft and flats stay flat.
        d = np.zeros_like(self.N)
        for k in range(3): np.add.at(d, self.T[:, k], b - a)
        w = np.zeros(len(self.P))
        for k in range(3): np.add.at(w, self.T[:, k], 1)
        self.N = unit(self.N + d / np.maximum(w, 1)[:, None])
        return self

    def face_normals(self):
        a, b, c = (self.P[self.T[:, k]] for k in range(3))
        return unit(np.cross(b - a, c - a))

    def smooth(self, angle=180):
        """Fresh normals, area weighted, over points in the same place."""
        a, b, c = (self.P[self.T[:, k]] for k in range(3))
        f = np.cross(b - a, c - a)
        fu = unit(f)
        key = np.round(self.P, 4)
        _, inv = np.unique(key, axis=0, return_inverse=True)
        inv = inv.reshape(-1)
        if angle >= 180:
            acc = np.zeros((inv.max() + 1, 3))
            for k in range(3): np.add.at(acc, inv[self.T[:, k]], f)
            self.N = unit(acc[inv])
            return self
        by = {}
        for i, t in enumerate(self.T):
            for v in t: by.setdefault(inv[v], []).append(i)
        lim = cos(math.radians(angle))
        P, N, C, T, seen = [], [], [], [], {}
        for i, t in enumerate(self.T):
            row = []
            for v in t:
                near = [j for j in by[inv[v]] if fu[j] @ fu[i] >= lim]
                n = unit(f[near].sum(0)[None])[0]
                k = (inv[v], tuple(np.round(n, 3)), tuple(np.round(self.C[v], 4)))
                if k not in seen:
                    seen[k] = len(P); P.append(self.P[v]); N.append(n); C.append(self.C[v])
                row.append(seen[k])
            T.append(row)
        self.P, self.N, self.C, self.T = np.array(P), np.array(N), np.array(C), np.array(T)
        return self

    def puffy(self, cx=0, cy=0, cz=None, k=.75):
        """Foliage: lean the normals away from a middle point, so a clump of balls is lit as one soft cloud."""
        cz = (self.P[:, 2].min() + self.P[:, 2].max()) / 2 if cz is None else cz
        self.N = unit(self.N * (1 - k) + unit(self.P - (cx, cy, cz)) * k)
        return self

    # -- painting
    def paint(self, c):
        self.C = np.tile(rgb(c), (len(self.P), 1))
        return self

    def grad(self, lo, hi, a=None, b=None, axis=2, ease=1.0):
        """Blend from lo to hi along an axis, between a and b (default: the whole shape)."""
        v = self.P[:, axis]
        a = v.min() if a is None else a
        b = v.max() if b is None else b
        t = np.clip((v - a) / max(b - a, 1e-6), 0, 1) ** ease
        x, y = _lin(rgb(lo)), _lin(rgb(hi))
        self.C = _srgb(x + (y - x) * t[:, None])
        return self

    def shade(self, fn):
        """Multiply colours by fn(P, N) -> one number per point."""
        self.C = _srgb(_lin(self.C) * np.asarray(fn(self.P, self.N)).reshape(-1, 1))
        return self

    def mottle(self, amount=.06, size=1.0, seed=0):
        """Soft hand-painted patches."""
        n = noise(self.P / size, seed)
        self.C = _srgb(_lin(self.C) * (1 + amount * n)[:, None])
        return self

    def mat(self, name):
        self.M = np.full(len(self.T), name, object)
        return self

    # -- asking
    @property
    def tris(self): return len(self.T)
    def box(self): return self.P.min(0), self.P.max(0)


def unit(v):
    l = np.linalg.norm(v, axis=-1, keepdims=True)
    return v / np.maximum(l, 1e-9)


def noise(P, seed=0):
    """Smooth value noise in [-1, 1], for paint and gentle wobble."""
    P = np.asarray(P, float).reshape(-1, np.asarray(P).shape[-1])
    if P.shape[1] == 2: P = np.c_[P, np.zeros(len(P))]
    i = np.floor(P).astype(int); f = P - i
    f = f * f * (3 - 2 * f)
    def h(q):
        v = (q[:, 0] * 374761393 + q[:, 1] * 668265263 + q[:, 2] * 2147483647 + seed * 144269) & 0x7fffffff
        v = ((v ^ (v >> 13)) * 1274126177) & 0x7fffffff
        return (v ^ (v >> 16)) / 0x7fffffff * 2 - 1
    out = np.zeros(len(P))
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                w = (f[:, 0] if dx else 1 - f[:, 0]) * (f[:, 1] if dy else 1 - f[:, 1]) * (f[:, 2] if dz else 1 - f[:, 2])
                out += w * h(i + (dx, dy, dz))
    return out


def join(*gs):
    out = Geo()
    for g in gs: out += g
    return out


def _make(P, N, T, c, mat="paint"):
    g = Geo(P, N, np.zeros((len(P), 3)), T, np.full(len(T), mat, object))
    return g.paint(c)


# ---------- solids ----------
def box(w, d, h, c="#ffffff", r=.05, top=None, taper=0, floor=False):
    """A soft box. `r` is the chamfer, `taper` pulls the top in (metres per side), `top` = another colour for the top edge
    of a vertical blend. The underside is left out unless floor=True."""
    r = min(r, w * .45, d * .45, h * .45)
    P, N, T = [], [], []
    ids = {}
    for sx in (-1, 1):
        for sy in (-1, 1):
            for sz in (0, 1):
                k = 1 if sz else 0
                X, Y = w / 2 - taper * k, d / 2 - taper * k
                z = h if sz else 0
                iz = z - r if sz else z + r
                for ax, p, n in ((0, (sx * X, sy * (Y - r), iz), (sx, 0, 0)), (1, (sx * (X - r), sy * Y, iz), (0, sy, 0)),
                                 (2, (sx * (X - r), sy * (Y - r), z), (0, 0, 1 if sz else -1))):
                    ids[sx, sy, sz, ax] = len(P); P.append(p); N.append(n)

    def quad(a, b, c_, d_):
        T.extend([(a, b, c_), (a, c_, d_)])
    I = lambda sx, sy, sz, ax: ids[sx, sy, sz, ax]
    for s in (-1, 1):
        a = [I(s, -1, 0, 0), I(s, 1, 0, 0), I(s, 1, 1, 0), I(s, -1, 1, 0)]
        quad(*(a if s > 0 else a[::-1]))
        a = [I(-1, s, 0, 1), I(1, s, 0, 1), I(1, s, 1, 1), I(-1, s, 1, 1)]
        quad(*(a if s < 0 else a[::-1]))
        for sz in (0, 1):
            if not sz and not floor: continue
            a = [I(s, -1, sz, 0), I(s, 1, sz, 0), I(s, 1, sz, 2), I(s, -1, sz, 2)]     # long edges, x side
            quad(*(a if (s > 0) == bool(sz) else a[::-1]))
            a = [I(-1, s, sz, 1), I(1, s, sz, 1), I(1, s, sz, 2), I(-1, s, sz, 2)]     # y side
            quad(*(a if (s < 0) == bool(sz) else a[::-1]))
        for t in (-1, 1):
            a = [I(s, t, 0, 0), I(s, t, 0, 1), I(s, t, 1, 1), I(s, t, 1, 0)]            # upright edges
            quad(*(a if s * t > 0 else a[::-1]))
            for sz in (0, 1):
                if not sz and not floor: continue
                a = [I(s, t, sz, 0), I(s, t, sz, 1), I(s, t, sz, 2)]
                T.append(tuple(a if (s * t > 0) == bool(sz) else a[::-1]))
    a = [I(-1, -1, 1, 2), I(1, -1, 1, 2), I(1, 1, 1, 2), I(-1, 1, 1, 2)]
    quad(*a)
    if floor: quad(*[I(-1, -1, 0, 2), I(-1, 1, 0, 2), I(1, 1, 0, 2), I(1, -1, 0, 2)])
    g = _make(P, N, T, c)
    if not floor:  # the walls run down to the ground, no lip
        g.P[(g.P[:, 2] < r + 1e-6), 2] = 0
    return g.grad(c, top) if top is not None else g


def _area(p):
    p = np.asarray(p)
    x, y = p[:, 0], p[:, 1]
    return (x * np.roll(y, -1) - np.roll(x, -1) * y).sum() / 2


def _inset(p, r):
    """Move a counter-clockwise outline inwards by r."""
    p = np.asarray(p, float)
    a, b = np.roll(p, 1, 0), np.roll(p, -1, 0)
    e1, e2 = unit(p - a), unit(b - p)
    n1, n2 = np.c_[-e1[:, 1], e1[:, 0]], np.c_[-e2[:, 1], e2[:, 0]]
    m = unit(n1 + n2)
    k = np.maximum((m * n1).sum(1), .35)
    return p + m * (r / k)[:, None]


def slab(outline, h, c="#ffffff", r=.05, soft=35, bottom=False, side=None, sunk=False):
    """Any flat outline [(x, y), ...] pulled up to height h, with a soft top edge. Corners sharper than `soft` degrees stay crisp.
    `side` = another colour for the walls. `sunk` = it lies in the ground: no walls, only the soft edge and the top."""
    p = np.asarray(outline, float)
    if _area(p) < 0: p = p[::-1]
    n = len(p)
    r = min(r, h * .9)
    q = _inset(p, r) if r else p
    e = unit(np.roll(p, -1, 0) - p)
    en = np.c_[e[:, 1], -e[:, 0]]                                   # outward normal of edge i -> i+1
    P, N, T, side_ids = [], [], [], []
    lim = cos(math.radians(soft))
    for i in range(n):
        a, b = en[i - 1], en[i]
        if a @ b > lim:
            m = unit((a + b)[None])[0]; na = nb = m
        else: na, nb = a, b
        k = len(P)
        for m in ((na,) if na is nb else (na, nb)):
            P += [(*p[i], 0), (*p[i], h - r)]; N += [(*m, 0)] * 2
        side_ids.append((k, k if na is nb else k + 2))
    top = len(P)
    for i in range(n): P.append((*q[i], h)); N.append((0, 0, 1))
    for i in range(n):
        j = (i + 1) % n
        a, b = side_ids[i][1], side_ids[j][0]
        if not sunk: T += [(a, b, b + 1), (a, b + 1, a + 1)]
        if r: T += [(a + 1, b + 1, top + j), (a + 1, top + j, top + i)]
        if side_ids[i][0] != side_ids[i][1]: T.append((side_ids[i][0] + 1, side_ids[i][1] + 1, top + i))
    tri = tessellate_polygon([[Vector((*v, 0)) for v in q]])
    for t in tri:
        a, b, d = (q[i] for i in t)
        up = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]) > 0
        T.append(tuple(top + i for i in (t if up else t[::-1])))
    if bottom:
        k = len(P)
        for i in range(n): P.append((*p[i], 0)); N.append((0, 0, -1))
        for t in tri:
            a, b, d = (q[i] for i in t)
            up = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]) > 0
            T.append(tuple(k + i for i in (t[::-1] if up else t)))
    g = _make(P, N, T, c)
    if side is not None: g.C[:top] = rgb(side)
    return g


def panel(outline, d, c="#ffffff", r=.04, both=False, **k):
    """An outline drawn in the wall plane [(x, z), ...], standing up, `d` thick, its face toward -y at y = -d."""
    g = slab(outline, d, c, r, bottom=both, **k).turn(x=pi / 2)
    return g


def lathe(rings, c="#ffffff", n=16, soft=50, squash=1, close=True):
    """Turned shapes: rings [(radius, z), ...] from bottom to top. A radius of 0 makes a point."""
    R = [(float(r), float(z)) for r, z in rings]
    seg = []
    for (r0, z0), (r1, z1) in zip(R, R[1:]):
        v = np.array([z1 - z0, -(r1 - r0)]); seg.append(v / max(np.linalg.norm(v), 1e-9))
    lim = cos(math.radians(soft))
    P, N, T, rows = [], [], [], []
    for i in range(len(R)):
        a = seg[i - 1] if i else seg[0]
        b = seg[i] if i < len(seg) else seg[-1]
        ns = [unit((a + b)[None])[0]] if a @ b > lim else [a, b]
        row = []
        for m in ns:
            k = len(P)
            for j in range(n):
                t = tau * j / n
                P.append((R[i][0] * cos(t), R[i][0] * sin(t) * squash, R[i][1])); N.append((m[0] * cos(t), m[0] * sin(t), m[1]))
            row.append(k)
        rows.append(row)
    for i in range(len(R) - 1):
        a, b = rows[i][-1], rows[i + 1][0]
        for j in range(n):
            k = (j + 1) % n
            if R[i][0] > 1e-6: T.append((a + j, a + k, b + k))
            if R[i + 1][0] > 1e-6: T.append((a + j, b + k, b + j))
    if close and R[-1][0] > 1e-6:
        k = len(P)
        for j in range(n):
            t = tau * j / n
            P.append((R[-1][0] * cos(t), R[-1][0] * sin(t) * squash, R[-1][1])); N.append((0, 0, 1))
        T += [(k, k + j, k + j + 1) for j in range(1, n - 1)]
    return _make(P, N, T, c)


def cyl(r, h, c="#ffffff", n=16, r2=None, bevel=.04):
    r2 = r if r2 is None else r2
    b = min(bevel, h * .4, min(r, r2) * .6)
    return lathe([(r, 0), (r2 + (r - r2) * b / h, h - b), (r2 - b * .8, h)], c, n, soft=60 if b else 1)


def ball(r=1, c="#ffffff", n=12, rings=None, squash=1):
    rings = rings or max(4, n // 2)
    pts = [(r * sin(pi * i / rings), r * squash * (1 - cos(pi * i / rings))) for i in range(rings + 1)]
    pts[0], pts[-1] = (0, pts[0][1]), (0, pts[-1][1])
    return lathe(pts, c, n, soft=180)


def ring(R, r, c="#ffffff", n=20, m=8, arc=tau):
    """A torus lying flat at z = 0 (its middle). arc < tau leaves it open."""
    P, N, T = [], [], []
    full = arc >= tau - 1e-6
    cols = n if full else n + 1
    for i in range(cols):
        a = arc * i / n
        for j in range(m):
            b = tau * j / m
            P.append(((R + r * cos(b)) * cos(a), (R + r * cos(b)) * sin(a), r * sin(b)))
            N.append((cos(b) * cos(a), cos(b) * sin(a), sin(b)))
    for i in range(n):
        k = (i + 1) % cols
        for j in range(m):
            l = (j + 1) % m
            T += [(i * m + j, k * m + j, k * m + l), (i * m + j, k * m + l, i * m + l)]
    return _make(P, N, T, c)


def spline(pts, n):
    """n + 1 points on a smooth curve through pts (any number of dimensions)."""
    p = np.array(pts, float)
    if len(p) == 2: return np.array([p[0] + (p[1] - p[0]) * i / n for i in range(n + 1)])
    q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    out = []
    for i in range(n + 1):
        u = i / n * (len(p) - 1); k = min(int(u), len(p) - 2); t = u - k
        a, b, c, d = q[k:k + 4]
        out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(out)


def tube(pts, r, c="#ffffff", n=8, steps=None, caps=True):
    """A round bar along points. r is a number or one radius per point. `steps` smooths the points into a curve first."""
    pts = np.asarray(pts, float)
    rr = np.full(len(pts), r, float) if np.isscalar(r) else np.asarray(r, float)
    if steps:
        q = spline(np.c_[pts, rr], steps); pts, rr = q[:, :3], np.maximum(q[:, 3], .001)
    t = np.gradient(pts, axis=0); t = unit(t)
    ref = np.array([0, 0, 1.]) if abs(t[0][2]) < .9 else np.array([1., 0, 0])
    u = unit(np.cross(t[0], ref)[None])[0]
    P, N, T = [], [], []
    for i in range(len(pts)):
        u = unit((u - t[i] * (u @ t[i]))[None])[0]; v = np.cross(t[i], u)
        for j in range(n):
            a = tau * j / n; m = u * cos(a) + v * sin(a)
            P.append(pts[i] + m * rr[i]); N.append(m)
    for i in range(len(pts) - 1):
        for j in range(n):
            k = (j + 1) % n
            T += [(i * n + j, i * n + k, (i + 1) * n + k), (i * n + j, (i + 1) * n + k, (i + 1) * n + j)]
    if caps:
        for i, s in ((0, -1), (len(pts) - 1, 1)):
            k = len(P); P.append(pts[i] + t[i] * s * rr[i] * .55); N.append(t[i] * s)
            for j in range(n):
                a, b = i * n + j, i * n + (j + 1) % n
                T.append((k, b, a) if s < 0 else (k, a, b))
    return _make(P, N, T, c)


def sweep(profile, x0, x1, c="#ffffff", soft=35, ends=True):
    """A profile [(y, z), ...] (counter-clockwise seen from +x) pulled along x: roofs, vaults, gutters, steps."""
    p = np.asarray(profile, float)
    g = slab(p, x1 - x0, c, r=0, soft=soft, bottom=ends)
    # slab's (x, y, z) -> (y, z, x)
    for V in (g.P, g.N): V[:] = V[:, [2, 0, 1]]
    if not ends: g.T = g.T[:len(g.T)]
    return g.move(x0)


def sheet(grid, c="#ffffff", soft=True, two=False):
    """A surface through a grid of points [[(x, y, z), ...], ...]: cloth, awnings, sails."""
    G = np.asarray(grid, float); a, b = G.shape[:2]
    T = []
    for i in range(a - 1):
        for j in range(b - 1):
            k = i * b + j
            T += [(k, k + 1, k + b + 1), (k, k + b + 1, k + b)]
    g = _make(G.reshape(-1, 3), np.zeros((a * b, 3)), T, c)
    g.smooth()
    if two:
        o = g.copy(); o.T = o.T[:, ::-1]; o.N = -o.N; g += o
    return g


# ---------- outlines ----------
def circle(r, n=24, x=0, y=0, ry=None):
    return [(x + r * cos(tau * i / n), y + (ry or r) * sin(tau * i / n)) for i in range(n)]


def rounded(w, h, r=.1, n=3, x=0, y=0):
    """A rectangle with round corners, centred."""
    r = min(r, w / 2, h / 2); out = []
    for cx, cy, a in ((1, -1, -pi / 2), (1, 1, 0), (-1, 1, pi / 2), (-1, -1, pi)):
        out += [(x + cx * (w / 2 - r) + r * cos(a + pi / 2 * i / n), y + cy * (h / 2 - r) + r * sin(a + pi / 2 * i / n)) for i in range(n + 1)]
    return out


def arch(w, h, n=8, rise=None):
    """A doorway outline standing on z = 0: straight sides and a round top."""
    rise = w / 2 if rise is None else rise
    return [(-w / 2, 0), (w / 2, 0)] + [(w / 2 * cos(pi * i / n), h - rise + rise * sin(pi * i / n)) for i in range(n + 1)]


def flower_outline(r, petals=5, n=5, depth=.32):
    k = petals * n
    return [((r * (1 - depth * (.5 + .5 * cos(petals * tau * i / k + pi)))) * cos(tau * i / k),
             (r * (1 - depth * (.5 + .5 * cos(petals * tau * i / k + pi)))) * sin(tau * i / k)) for i in range(k)]


def text(s, size=.5, depth=.05, c="#ffffff", font=None):
    """Letters standing up, facing -y, centred on x, resting on z = 0."""
    cu = bpy.data.curves.new("t", "FONT"); cu.body = s; cu.size = size; cu.align_x = "CENTER"; cu.resolution_u = 2
    if font: cu.font = bpy.data.fonts.load(font, check_existing=True)
    o = bpy.data.objects.new("t", cu); bpy.context.collection.objects.link(o)
    me = o.to_mesh(); me.calc_loop_triangles()
    P = np.array([v.co for v in me.vertices]).reshape(-1, 3)
    T = np.array([t.vertices for t in me.loop_triangles]).reshape(-1, 3)
    o.to_mesh_clear(); bpy.data.objects.remove(o); bpy.data.curves.remove(cu)
    P, inv = np.unique(np.round(P, 4), axis=0, return_inverse=True); T = inv.reshape(-1)[T]
    a = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])[:, 2]
    T[a < 0] = T[a < 0][:, ::-1]
    front = _make(np.c_[P[:, :2], np.full(len(P), depth)], np.tile((0, 0, 1.), (len(P), 1)), T, c)
    seen = {}
    for t in T:
        for i in range(3): seen[t[i], t[(i + 1) % 3]] = 1
    sp, sn, st = [], [], []
    for (i, j) in seen:
        if (j, i) in seen: continue
        e = P[j] - P[i]; m = unit(np.array([[e[1], -e[0], 0]]))[0]; k = len(sp)
        sp += [(*P[i][:2], 0), (*P[j][:2], 0), (*P[j][:2], depth), (*P[i][:2], depth)]; sn += [m] * 4
        st += [(k, k + 1, k + 2), (k, k + 2, k + 3)]
    if sp: front += _make(sp, sn, st, dark(c, .25))
    return front.turn(x=pi / 2)


# ---------- soft clumps ----------
def blob(balls, c="#ffffff", detail=.16, tris=500, smooth=6, squash=None):
    """Melt balls [(x, y, z, r), ...] into one soft lump: tree crowns, bushes, clouds, rocks. `detail` = voxel size in metres."""
    import bmesh
    bm = bmesh.new()
    for b in balls:
        x, y, z, r = b[:4]
        k = bmesh.ops.create_icosphere(bm, subdivisions=2, radius=r)["verts"]
        for v in k:
            if squash: v.co.z *= squash
            v.co += Vector((x, y, z))
    me = bpy.data.meshes.new("blob"); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new("blob", me); bpy.context.collection.objects.link(o)
    m = o.modifiers.new("r", "REMESH"); m.mode = "VOXEL"; m.voxel_size = detail
    m = o.modifiers.new("s", "SMOOTH"); m.iterations = smooth; m.factor = .5
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles()
    n = len(e.loop_triangles); o.to_mesh_clear()
    if n > tris:
        m = o.modifiers.new("d", "DECIMATE"); m.ratio = tris / n
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles()
    P = np.array([v.co for v in e.vertices]); T = np.array([t.vertices for t in e.loop_triangles])
    o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh_clear()
    bpy.data.objects.remove(o); bpy.data.meshes.remove(me)
    return _make(P, np.zeros_like(P), T, c).smooth()


def leaf(l, w, c="#6fbf73", fold=.25, droop=.3, n=4):
    """One leaf or petal from the origin along +x, two-sided."""
    rows = []
    for i in range(n + 1):
        t = i / n; ww = w / 2 * sin(pi * min(1, t * .9 + .1)) ** .8 if i < n else .002
        z = l * droop * (t - t * t * 1.9)
        rows.append([(l * t, -ww, z + ww * fold), (l * t, 0, z), (l * t, ww, z + ww * fold)])
    return sheet(rows, c, two=True)


def cut(g, axis, values):
    """Slice triangles along planes, so long walls get points where shading should change (feet, corners)."""
    for v in values:
        d = g.P[:, axis] - v
        d[abs(d) < 1e-5] = 0
        T, M = [], []
        P, N, C = list(g.P), list(g.N), list(g.C)
        memo = {}
        def mid(a, b):
            k = (a, b) if a < b else (b, a)
            if k not in memo:
                t = d[k[0]] / (d[k[0]] - d[k[1]])
                memo[k] = len(P)
                for L, n in ((P, 0), (N, 1), (C, 0)): 
                    x = np.asarray(L[k[0]]) * (1 - t) + np.asarray(L[k[1]]) * t
                    L.append(unit(x[None])[0] if n else x)
            return memo[k]
        for t, m in zip(g.T, g.M):
            s = np.sign(d[t])
            if s.min() >= 0 or s.max() <= 0: T.append(tuple(t)); M.append(m); continue
            z = np.where(s == 0)[0]
            if len(z):
                a, b, c = np.roll(t, -z[0]); k = mid(b, c)
                new = [(a, b, k), (a, k, c)]
            else:
                lone = [i for i in range(3) if (s == s[i]).sum() == 1][0]
                a, b, c = np.roll(t, -lone); p, q = mid(a, b), mid(a, c)
                new = [(a, p, q), (p, b, c), (p, c, q)]
            T += new; M += [m] * len(new)
        g.P, g.N, g.C = np.array(P), np.array(N), np.array(C)
        g.T, g.M = np.array(T), np.array(M, object)
    return g
