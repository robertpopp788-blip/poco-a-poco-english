"""A big island: the kit's Land and Scene, addressed in game coordinates (x east, z south), plus canals and terraces.

    w = Island("geo", FIESTA, coast)                  # coast = [(x, z), ...]
    w.land.path(...)                                   # the kit's Land, still in Blender axes; w.path/plaza take game ones
    w.put("bld_x", solid_or_geo, x, z, yaw=.3, y=None) # y None = on the ground
    w.many("palm", geo, [(x, z, turn, scale), ...])    # copies share one mesh in the file
    w.circle(x, z, r)  w.box(x, z, w, d, yaw)          # colliders, also written to layout.json
"""
import json
import os
import sys
from math import cos, pi, sin
from pathlib import Path

HERE = Path(__file__).resolve().parent
for q in (HERE.parent / "kit", HERE): sys.path.insert(0, str(q))
sys.dont_write_bytecode = True

import numpy as np
import scene
from geo import Geo, noise, spline
from land import Land, TURF, seg_dist, smoothstep
from solid import Solid

ROOT = HERE.parent.parent


class Shore(Land):
    """Land with a canal: a channel cut to `bed` along a line, with upright banks (put quay walls over the edge)."""
    canals = ()
    def canal(self, pts, w, bed=-.6):
        p = np.array(pts, float); L = np.hypot(*np.diff(p, axis=0).T).sum()
        self.canals = (*self.canals, (spline(p, int(L / .8)), w / 2, bed)); return self
    def wet(self, p):
        out = np.full(len(p), 99.)
        for c, w, _ in self.canals:
            for i in range(0, len(p), 20000):
                out[i:i + 20000] = np.minimum(out[i:i + 20000], seg_dist(p[i:i + 20000], c[:-1], c[1:])[0].min(1) - w)
        return out
    def height(self, p):
        p = np.asarray(p, float).reshape(-1, 2); z = super().height(p)
        if self.canals:
            k = np.clip((.15 - self.wet(p)) / .3, 0, 1)
            z = z * (1 - k) + np.minimum(z, self.canals[0][2]) * k
        return z
    def trail(self, p): return np.maximum(super().trail(p), .25 - self.wet(p)) if self.canals else super().trail(p)
    def _sand(self, P, pal):
        """Under water the canal's bed is as deep a colour as the sea's."""
        c = super()._sand(P, pal)
        if self.canals:
            from land import _lin, _srgb, rgb
            k = np.clip(-self.wet(P[:, :2]) * 1.4, 0, 1)[:, None]; c = _srgb(_lin(c) * (1 - k) + _lin(rgb(pal["sand_deep"])) * k)
        return c
    def more(self, grid, shape, X, Y, edge):
        if not self.canals: return []
        w = self.wet(grid).reshape(shape); return self._contours(w, X, Y, -.16, .8) + self._contours(w, X, Y, .16, .8)
    def turf(self, p):
        s = super().turf(p)
        return np.minimum(s, self.wet(np.asarray(p, float).reshape(-1, 2)) - .2) if self.canals else s


class Island:
    def __init__(self, name, pal, coast, **k):
        scene.reset(); scene._M.clear()
        self.name, self.pal = name, pal
        self.land = Shore([(x, -z) for x, z in coast], **k)
        self.s = scene.Scene(name, self.land)
        self.layout = {"colliders": [], "spots": {}, "coast": [], "paths": [], "shots": []}
        self.levels = []

    # -- ground
    def path(self, pts, w=2.2):
        self.land.path([(x, -z) for x, z in pts], w); self.layout["paths"].append({"w": w, "pts": [[round(a, 2) for a in p] for p in pts]}); return self
    def plaza(self, x, z, r, rz=None): self.land.plaza(x, -z, r, rz); return self
    def y(self, x, z):
        """Ground height, terraces included."""
        for poly, h in self.levels:
            if _inside((x, z), poly): return h
        return self.land.z(x, -z)
    def level(self, poly, h): self.levels.insert(0, (poly, h))

    # -- things
    def put(self, name, g, x=0, z=0, yaw=0, y=None, scale=1, ao=1.0, clear=0):
        if isinstance(g, Solid): g = g.geo()
        if clear: self.land.detail(x, -z, clear)
        return self.s.add(name, g, x, -z, self.y(x, z) if y is None else y, yaw, scale, ao)
    def raw(self, name, g, ao=1.0):
        """Already in place, in world coordinates."""
        if isinstance(g, Solid): g = g.geo()
        self.s.things.append([name, g, ao])
    def many(self, name, g, places, ao=1.0, up=0):
        if isinstance(g, Solid): g = g.geo()
        self.s.asset(name, g, ao)
        for q in places:
            x, z, turn, sc = (*q, 0, 1)[:4] if len(q) < 4 else q[:4]
            self.s.put(name, x, -z, self.y(x, z) + up, turn, sc)

    # -- what the engine needs to know
    def circle(self, x, z, r): self.layout["colliders"].append([round(x, 2), round(z, 2), round(r, 2)])
    def box(self, x, z, w, d, yaw=0, ox=0, oz=0):
        """ox, oz: offset inside the turned frame, so a building's parts can be fenced one by one."""
        x, z = x + ox * cos(yaw) + oz * sin(yaw), z - ox * sin(yaw) + oz * cos(yaw)
        self.layout["colliders"].append({"box": [round(v, 2) for v in (x, z, w, d)], "turn": round(yaw, 3)})
    def line(self, pts, r=.15): self.layout["colliders"].append({"line": [[round(a, 2) for a in p] for p in pts], "r": r})
    def spot(self, name, x, z, look=None): self.layout["spots"][name] = {"at": [round(x, 2), round(z, 2)], **({"look": [round(v, 2) for v in look]} if look else {})}
    def door(self, name, x, z, yaw, d, side=0):
        """A spot in front of a building's own door: d metres out from its middle, `side` along the facade."""
        ax, az = x + side * cos(yaw) + d * sin(yaw), z - side * sin(yaw) + d * cos(yaw)
        self.spot(name, ax, az, (ax - sin(yaw) * 2, az - cos(yaw) * 2))
    def shot(self, x, z, r, **k): self.layout["shots"].append({"at": [x, z], "r": r, **k})
    def lamp(self, x, y, z, r=5, color="#ffb060"): self.s.lamp(x, -z, y, r, color)

    def finish(self, fine=1.25, edge=.62, strength=.8, stones=None, rays=36, later=()):
        """later: name starts that go to <name>-more.glb, which streams in after the first picture."""
        for n, g in self.land.build(self.pal, fine, edge): self.s.add(n, g)
        if stones: self.s.add("ground_stones", stones, z=0)
        self.s.bake(rays=rays, strength=strength)
        self.layout["coast"] = [[round(float(x), 2), round(float(-y), 2)] for x, y in self.land.coast[::2]]
        s, late = self.s, lambda n: n.startswith(tuple(later)) if later else False
        things, copies = s.things, s.copies
        s.things, s.copies = [t for t in things if not late(t[0])], [c for c in copies if not late(c[0])]
        s.export(ROOT / f"models/{self.name}.glb")
        if later:
            s.things, s.copies, s.empties, s.cols = [t for t in things if late(t[0])], [c for c in copies if late(c[0])], [], []
            s.export(ROOT / f"models/{self.name}-more.glb")
        out = ROOT / f"src/world/places/layout/{self.name}.json"; out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(json.dumps(self.layout, separators=(",", ":")) + "\n", encoding="utf8")


def _inside(p, poly):
    r = False
    for i, (a, b) in enumerate(poly):
        c, d = poly[i - 1]
        if (b > p[1]) != (d > p[1]) and p[0] < (c - a) * (p[1] - b) / (d - b) + a: r = not r
    return r
