"""The ground: one coast line, a few hills, beaches and paths become three soft meshes (grass, path, sand).

    land = Land([(-20, 4), ...], lawn=.8)          # coast at sea level (z = 0), any direction, smoothed for you
    land.hill(0, 14, 8, 2.4, top=3)                # centre, radius, height, flat radius on top
    land.beach(10, -14, 8, 4)                      # around here the sand is this wide (elsewhere `sand`)
    land.path([(0, -12), (1, -4), (0, 4)], 2.4)    # a smooth path, 2.4 m wide.  Junctions round themselves
    land.plaza(0, 0, 5)
    land.flat(8, 6, 4)                             # level the ground under a building
    land.water(5, 5, 3)                            # a pond, dug in
    z = land.z(x, y)                               # where things stand
    for name, geo in land.build(palette): scene.add(name, geo)
The lawn is a cushion a few centimetres thick, so every path is set into it with a rounded edge.
"""
from math import cos, pi, sin, tau

import numpy as np
from mathutils import Vector
from mathutils.geometry import delaunay_2d_cdt

from geo import Geo, _lin, _srgb, circle, mix, noise, rgb, slab, spline, unit

TURF = .085


def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def seg_dist(p, a, b):
    """Distance from points p (n, 2) to segments a -> b (m, 2). Returns (n, m) distances and positions along."""
    d = b - a
    L = (d * d).sum(1)
    t = np.clip(((p[:, None] - a) * d).sum(2) / np.maximum(L, 1e-9), 0, 1)
    q = a + t[..., None] * d
    return np.sqrt(((p[:, None] - q) ** 2).sum(2)), t


def closed(pts, step=.8):
    """A smooth closed curve through pts, evenly stepped."""
    p = np.array(pts, float); n = len(p); out = []
    for i in range(n):
        a, b, c, d = p[i - 1], p[i], p[(i + 1) % n], p[(i + 2) % n]
        k = max(2, int(np.hypot(*(c - b)) / step))
        for t in np.arange(k) / k:
            out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(out)


def smin(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h - k * h * (1 - h)


class Land:
    def __init__(self, coast, lawn=.8, sand=1.1, floor=-.75, seed=1, skirt=2.6, blend=.9):
        self.coast = closed(coast)
        self.lawn, self.sand, self.floor, self.seed, self.skirt = lawn, sand, floor, seed, skirt
        self.blend = blend                                       # how softly paths melt together
        self.hills, self.beaches, self.paths, self.plazas, self.flats, self.ponds, self.rings = [], [], [], [], [], [], []

    # -- describing
    def hill(self, x, y, r, h, top=0, ry=None): self.hills.append((x, y, r, h, top, ry or r)); return self
    def beach(self, x, y, r, width): self.beaches.append((x, y, r, width)); return self
    def path(self, pts, w=2.2, step=.7):
        p = np.array(pts, float); L = np.hypot(*np.diff(p, axis=0).T).sum()
        self.paths.append((spline(p, max(2, int(L / step))), w / 2)); return self
    def plaza(self, x, y, r, ry=None): self.plazas.append((x, y, r, ry or r)); return self
    def flat(self, x, y, r, h=None, soft=2.5): self.flats.append((x, y, r, h, soft)); return self
    def water(self, x, y, r, ry=None, depth=.5): self.ponds.append((x, y, r, ry or r, depth)); return self
    def detail(self, x, y, r): self.rings.append((x, y, r)); return self

    # -- measuring
    def shore(self, p):
        """Metres in from the coast (negative in the sea)."""
        p = np.asarray(p, float).reshape(-1, 2); a = self.coast; b = np.roll(a, -1, 0)
        out = np.empty(len(p))
        for i in range(0, len(p), 20000):
            q = p[i:i + 20000]
            d, _ = seg_dist(q, a, b)
            up = (a[:, 1] > q[:, 1:2]) != (b[:, 1] > q[:, 1:2])
            dy = np.where(abs(b[:, 1] - a[:, 1]) < 1e-9, 1e-9, b[:, 1] - a[:, 1])
            x = (b[:, 0] - a[:, 0]) * (q[:, 1:2] - a[:, 1]) / dy + a[:, 0]
            inside = ((q[:, 0:1] < x) & up).sum(1) % 2 == 1
            out[i:i + 20000] = d.min(1) * np.where(inside, 1, -1)
        return out

    def sandy(self, p):
        w = np.full(len(p), float(self.sand)) + .25 * noise(p / 3.1, self.seed)
        for x, y, r, width in self.beaches:
            f = np.exp(-(((p[:, 0] - x) ** 2 + (p[:, 1] - y) ** 2) / r ** 2))
            w += (width - self.sand) * f
        return w

    def trail(self, p):
        """Signed distance to the paths: negative on a path."""
        out = np.full(len(p), 99.)
        for pts, w in self.paths:
            for i in range(0, len(p), 40000):
                d, _ = seg_dist(p[i:i + 40000], pts[:-1], pts[1:])
                out[i:i + 40000] = smin(out[i:i + 40000], d.min(1) - w, self.blend)
        for x, y, r, ry in self.plazas:
            k = np.hypot((p[:, 0] - x) / r, (p[:, 1] - y) / ry)
            out = smin(out, (k - 1) * min(r, ry), self.blend)
        return out + .05 * noise(p / 1.6, self.seed + 5)

    def height(self, p):
        """Bare ground, without the thickness of the turf."""
        p = np.asarray(p, float).reshape(-1, 2)
        d, w = self.shore(p), self.sandy(p)
        z = np.where(d < 0, np.maximum(self.floor, d * .34), 0)
        up = np.clip(d / (w + .7), 0, 1)
        z = z + np.where(d > 0, (self.lawn) * (up * .55 + .45 * up * up * (3 - 2 * up)), 0)
        inland = smoothstep(.3, 3.2, d - w)
        def rise(q, inl):
            t = np.zeros(len(q))
            for x, y, r, h, top, ry in self.hills:
                k = np.hypot((q[:, 0] - x) / r, (q[:, 1] - y) / ry)
                t = np.maximum(t, h * (1 - smoothstep(top / r, 1, k)))
            return t * inl
        z = z + rise(p, inland)
        z = z + inland * .05 * noise(p / 5, self.seed + 2)
        for x, y, r, h, soft in self.flats:
            if h is None:
                c = np.array([[x, y]]); dc, wc = self.shore(c), self.sandy(c)
                h = self.lawn * min(1, dc[0] / (wc[0] + .7)) + rise(c, smoothstep(.3, 3.2, dc - wc))[0]
            k = (1 - smoothstep(r, r + soft, np.hypot(p[:, 0] - x, p[:, 1] - y))) * smoothstep(0, .8, d)      # never the seabed
            z = z * (1 - k) + h * k
        for x, y, r, ry, depth in self.ponds:
            k = np.hypot((p[:, 0] - x) / r, (p[:, 1] - y) / ry)
            z = z - depth * (1 - smoothstep(.72, 1.06, k))
        return z

    def turf(self, p):
        """Signed distance to the edge of the lawn: positive on grass."""
        s = smin(self.shore(p) - self.sandy(p), self.trail(p), .8)
        for x, y, r, ry, _ in self.ponds:
            s = np.minimum(s, (np.hypot((p[:, 0] - x) / r, (p[:, 1] - y) / ry) - 1) * min(r, ry))
        return s

    def z(self, x, y):
        p = np.array([[x, y]], float)
        return float(self.height(p)[0] + (TURF if self.turf(p)[0] > .1 else 0))

    def zs(self, p):
        p = np.asarray(p, float).reshape(-1, 2)
        return self.height(p) + np.where(self.turf(p) > .1, TURF, 0)

    # -- meshing
    def _contours(self, F, X, Y, level, step, mask=None):
        """Marching squares, then even steps along each line."""
        V = F - level
        nx, ny = V.shape
        segs = {}
        def pt(i, j, k, l):
            a, b = V[i, j], V[k, l]; t = a / (a - b)
            return (i + (k - i) * t, j + (l - j) * t)
        s = V > 0
        busy = np.argwhere((s[:-1, :-1] != s[1:, :-1]) | (s[:-1, :-1] != s[:-1, 1:]) | (s[:-1, :-1] != s[1:, 1:]))
        if mask is not None: busy = busy[mask[busy[:, 0], busy[:, 1]]]
        links = {}
        for i, j in busy:
            c = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]
            hit = []
            for q in range(4):
                a, b = c[q], c[(q + 1) % 4]
                if s[a] != s[b]:
                    key = (a, b) if a < b else (b, a)
                    segs[key] = pt(*key[0], *key[1]); hit.append(key)
            for q in range(0, len(hit) - 1, 2):
                links.setdefault(hit[q], []).append(hit[q + 1]); links.setdefault(hit[q + 1], []).append(hit[q])
        lines, seen = [], set()
        for k0 in sorted(links, key=lambda k: len(links[k])):
            if k0 in seen: continue
            line, k = [k0], k0; seen.add(k0)
            while True:
                nxt = [n for n in links[k] if n not in seen]
                if not nxt: break
                k = nxt[0]; seen.add(k); line.append(k)
            loop = len(line) > 2 and k0 in links[k]
            q = np.array([segs[k] for k in line])
            q = np.c_[X[0] + q[:, 0] * (X[1] - X[0]), Y[0] + q[:, 1] * (Y[1] - Y[0])]
            if loop: q = np.vstack([q, q[:1]])
            L = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]
            if L[-1] < 1.2: continue
            n = max(6 if loop else 1, int(L[-1] / step))
            u = np.linspace(0, L[-1], n + 1)
            q = np.c_[np.interp(u, L, q[:, 0]), np.interp(u, L, q[:, 1])]
            if loop:
                q = q[:-1]
                q = (np.roll(q, 1, 0) + 2 * q + np.roll(q, -1, 0)) / 4
            lines.append((q, loop))
        return lines

    def more(self, grid, shape, X, Y, edge):
        """For a Land with something extra in it (a canal): more lines the mesh must follow, from self._contours."""
        return []

    def build(self, pal, fine=1.25, edge=.45):
        """-> [('ground_grass', Geo), ('ground_path', Geo), ('ground_sand', Geo)]"""
        lo, hi = self.coast.min(0) - self.skirt - .6, self.coast.max(0) + self.skirt + .6
        g = .2
        X, Y = np.arange(lo[0], hi[0], g), np.arange(lo[1], hi[1], g)
        grid = np.stack(np.meshgrid(X, Y, indexing="ij"), -1).reshape(-1, 2)
        shape = (len(X), len(Y))
        sh = self.shore(grid); S = sh.reshape(shape); B = (sh - self.sandy(grid)).reshape(shape)
        T = self.trail(grid).reshape(shape); G = self.turf(grid).reshape(shape)
        lines = []
        lines += self._contours(S, X, Y, -self.skirt, 1.6)
        lines += self._contours(S, X, Y, -.9, 1.1)
        lines += self._contours(S, X, Y, .12, .8)
        rims = [q for q, loop in self._contours(G, X, Y, 0, edge) if loop and len(q) * edge > 6]
        lines += [(q, True) for q in rims]
        lines += self._contours(G, X, Y, .17, edge)
        lines += self._contours(T, X, Y, 0, edge, (B < 0) & (S > -1.5))        # where a path runs out over the sand
        lines += self.more(grid, shape, X, Y, edge)
        for x, y, r, ry, _ in self.ponds:                                      # an even waterline
            for k in (.76, .85, .94):
                n = max(10, int(tau * max(r, ry) * k / .4)); lines.append((np.array([(x + r * k * cos(tau * i / n), y + ry * k * sin(tau * i / n)) for i in range(n)]), True))
        pts, edges = [], []
        for q, loop in lines:
            k, n = len(pts), len(q)
            pts += [tuple(v) for v in q]
            edges += [(k + i, k + (i + 1) % n) for i in range(n if loop else n - 1)]
        base = np.array(pts)
        # fill: a loose hexagon grid, tighter near the coast and round anything that stands on the ground
        fill = []
        for j, y in enumerate(np.arange(lo[1], hi[1], fine * .866)):
            for x in np.arange(lo[0] + (j % 2) * fine / 2, hi[0], fine): fill.append((x, y))
        for x, y, r in self.rings:
            for k in (r * .5, r + .12, r + .55, r + 1.1):
                n = max(6, int(tau * k / .75))
                fill += [(x + k * cos(tau * i / n), y + k * sin(tau * i / n)) for i in range(n)]
        fill = np.array(fill); d = self.shore(fill); fill = fill[d > -self.skirt + .5]
        e = self.turf(fill); fill = fill[(e < -.28) | (e > .45)]           # none on the rim, or the edge gets teeth
        keep, cells = [], {}
        for v in base: cells.setdefault((int(v[0] // .5), int(v[1] // .5)), []).append(v)
        for v in fill[::-1]:
            c = (int(v[0] // .5), int(v[1] // .5))
            near = [w for i in (-1, 0, 1) for j in (-1, 0, 1) for w in cells.get((c[0] + i, c[1] + j), ())]
            if any((v[0] - w[0]) ** 2 + (v[1] - w[1]) ** 2 < .3 ** 2 for w in near): continue
            keep.append(tuple(v)); cells.setdefault(c, []).append(v)
        allp = [Vector(p) for p in pts + keep]
        V, _, F, *_ = delaunay_2d_cdt(allp, edges, [], 0, 1e-4)
        P2 = np.array([tuple(v) for v in V]); F = np.array([f for f in F if len(f) == 3])
        a, b, c = (P2[F[:, k]] for k in range(3))
        cr = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (c[:, 0] - a[:, 0])
        F[cr < 0] = F[cr < 0][:, ::-1]; F = F[abs(cr) > 1e-5]
        mid = P2[F].mean(1)
        s, tr = self.shore(mid), self.trail(mid)
        ok = s > -self.skirt - .05
        lawn = np.zeros(len(mid), bool)                                        # by the drawn outline, not the exact one
        for q in rims:
            a, b = q, np.roll(q, -1, 0); dy = np.where(abs(b[:, 1] - a[:, 1]) < 1e-9, 1e-9, b[:, 1] - a[:, 1])
            up = (a[:, 1] > mid[:, 1:2]) != (b[:, 1] > mid[:, 1:2])
            lawn ^= ((mid[:, 0:1] < (b[:, 0] - a[:, 0]) * (mid[:, 1:2] - a[:, 1]) / dy + a[:, 0]) & up).sum(1) % 2 == 1
        near = np.ones(len(mid), bool)                                         # only a beach or a pond's edge is sand
        for x, y, r, ry, _ in self.ponds: near &= np.hypot((mid[:, 0] - x) / r, (mid[:, 1] - y) / ry) > 1.25
        inland = near & (s - self.sandy(mid) > .5)
        kind = np.where(lawn, 0, np.where((tr < 0) | inland, 1, 2)); kind[~ok] = 9
        Z = self.height(P2); turf = self.turf(P2)
        out = []
        # grass, with its rolled edge
        T0 = F[kind == 0]; used = np.unique(T0); m = np.full(len(P2), -1); m[used] = np.arange(len(used))
        p = P2[used]; lift = np.where(turf[used] > .1, TURF, .02)
        g0 = Geo(np.c_[p, Z[used] + lift], np.zeros((len(p), 3)), np.zeros((len(p), 3)), m[T0], ["paint"] * len(T0))
        cnt = {}
        for t in m[T0]:
            for i in range(3): cnt[t[i], t[(i + 1) % 3]] = 1
        rim = [(i, j) for i, j in cnt if (j, i) not in cnt]
        g0.smooth()
        for i, j in rim:                                             # lean the rim outward so the edge looks round
            e = g0.P[j, :2] - g0.P[i, :2]; o = np.array([e[1], -e[0], 0]); o /= max(np.linalg.norm(o), 1e-9)
            g0.N[i] += o * .55; g0.N[j] += o * .55
        g0.N = unit(g0.N)
        g0.C = self._grass(g0.P, turf[used], pal)
        k = len(g0.P); low = {}
        SP, SN, ST = [], [], []
        for i, j in rim:
            for v in (i, j):
                if v not in low:
                    low[v] = k + len(SP); q = g0.P[v].copy(); q[2] -= .1; SP.append(q); SN.append(g0.N[v] * (1, 1, .2))
            ST += [(i, low[i], low[j]), (i, low[j], j)]
        if SP:
            s1 = Geo(np.vstack([g0.P, SP]), np.vstack([g0.N, unit(np.array(SN))]),
                     np.vstack([g0.C, np.tile(rgb(pal["turf_side"]), (len(SP), 1))]), np.vstack([g0.T, ST]), ["paint"] * (len(g0.T) + len(ST)))
            g0 = s1
        out.append(("ground_grass", g0))
        for kd, name in ((1, "ground_path"), (2, "ground_sand")):
            T1 = F[kind == kd]
            if not len(T1): continue
            used = np.unique(T1); m = np.full(len(P2), -1); m[used] = np.arange(len(used)); p = P2[used]
            q = Geo(np.c_[p, Z[used]], np.zeros((len(p), 3)), np.zeros((len(p), 3)), m[T1], ["paint"] * len(T1)).smooth()
            q.C = self._path(q.P, pal) if kd == 1 else self._sand(q.P, pal)
            out.append((name, q))
        return out

    def _blend(self, a, b, t): 
        x, y = _lin(rgb(a)), _lin(rgb(b)); return _srgb(x + (y - x) * np.clip(t, 0, 1)[:, None])

    def _grass(self, P, turf, pal):
        n = noise(P[:, :2] / 6.5, self.seed + 9) * .5 + noise(P[:, :2] / 2.6, self.seed + 4) * .22 + .5
        c = self._blend(pal["grass"], pal["grass2"], n)
        h = np.clip((P[:, 2] - self.lawn) / 2.6, 0, 1) * .55
        c = np.array([mix(a, pal["grass_top"], t) for a, t in zip(c, h)])
        rim = np.clip(1 - turf / .5, 0, 1) * .4
        return np.array([mix(a, pal["grass_top"], t) for a, t in zip(c, rim)])

    def _path(self, P, pal):
        return self._blend(pal["path"], pal["path2"], noise(P[:, :2] / 2.2, self.seed + 3) * .5 + .5)

    def _sand(self, P, pal):
        d = self.shore(P[:, :2])
        c = self._blend(pal["sand_wet"], pal["sand"], smoothstep(-.1, 1.0, d))
        under = self._blend(pal["sand_deep"], pal["sand_wet"], smoothstep(-2.2, -.1, d))
        return np.where((d < -.1)[:, None], under, c)

    # -- dressing
    def points(self, n, where, gap=1.0, seed=0, avoid=(), box=None, tries=40):
        """Scatter: up to n spots with where(p) > 0 (an array function), at least `gap` apart, clear of avoid [(x, y, r)]."""
        R = np.random.default_rng(seed + self.seed); lo, hi = (self.coast.min(0), self.coast.max(0)) if box is None else (np.array(box[0]), np.array(box[1]))
        p = lo + R.random((n * tries, 2)) * (hi - lo)
        p = p[where(p) > 0]
        out = []
        for q in p:
            if any((q[0] - x) ** 2 + (q[1] - y) ** 2 < r * r for x, y, r in avoid): continue
            if any((q[0] - a) ** 2 + (q[1] - b) ** 2 < gap * gap for a, b in out): continue
            out.append((q[0], q[1]))
            if len(out) >= n: break
        return out

    def stones(self, pal, n=120, gap=1.15, seed=0, size=(.2, .42)):
        """Flat stones set into the paths."""
        R = np.random.default_rng(seed + 77); out = Geo()
        for x, y in self.points(n, lambda p: -self.trail(p) - .3, gap, seed + 3, tries=60):
            r = R.uniform(*size); k = R.integers(6, 9); a0 = R.random() * tau
            o = [(r * R.uniform(.82, 1.1) * cos(a0 + tau * i / k), r * R.uniform(.7, .95) * sin(a0 + tau * i / k)) for i in range(k)]
            s = slab(o, .035, mix(pal["stone"], pal["stone2"], R.random()), r=.032, soft=80, sunk=True)
            z = float(self.height(np.array([[x, y]]))[0])
            out += s.move(x, y, z - .012)
        return out
