"""Name it: where every prop of the three villages stands, and what it is.

The village GLBs merge their props into a few vertex-coloured chunks, so a tap on
a tree only says "chunk_00". This replays village_en/es/geo.py in plain Python,
with Blender stubbed out, and records each prop the moment it is drawn:
kind, x, z (layout coordinates: z = -y) and radius. No geometry is built.

    python world/src/life/build_name_it.py   (writes world/src/life/name-it-spots.json)
"""
import json, os, sys, types
from math import atan2, cos, hypot, sin

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.dirname(HERE)
sys.path.insert(0, SRC)

# ---------- Blender stubs: details.py and village_es.py import bpy and mathutils ----------
class Anything:
    def __getattr__(self, name): return Anything()
    def __call__(self, *a, **k): return Anything()
    def __iter__(self): return iter(())
sys.modules["bpy"] = Anything()
mathutils = types.ModuleType("mathutils")
mathutils.Vector = lambda v: v
sys.modules["mathutils"] = mathutils

import details  # noqa: E402
for name in ("face", "finish", "bar"):
    setattr(details.Paint, name, lambda self, *a, **k: None)

FRONT = {"en": {"vocab": 2.2, "grammar": 1.5, "reading": 1.7, "speaking": 1.5, "boards": 1.3},
         "geo": {"pres": 1.75, "capus": 1.7, "capeu": 1.45, "flags": 1.65, "looks": 1.3}}
FRONT["es"] = FRONT["en"]


def d_seg(p, a, b):
    ax, ay = a; bx, by = b; dx, dy = bx-ax, by-ay; L2 = dx*dx+dy*dy or 1e-9
    t = max(0, min(1, ((p[0]-ax)*dx+(p[1]-ay)*dy)/L2))
    return hypot(p[0]-ax-t*dx, p[1]-ay-t*dy)


class Rec:
    """Records props. depth keeps only the outermost call (a house draws boxes, a tree draws puffs)."""
    def __init__(self):
        self.out, self.depth, self.kind = [], 0, None

    def add(self, kind, x, y, r):
        self.out.append([kind, round(x, 2), round(-y, 2), round(r, 2)])

    def wrap(self, owner, name, describe):
        orig = getattr(owner, name)
        rec = self
        def wrapped(*a, **k):
            outer = rec.depth == 0
            rec.depth += 1
            try:
                return orig(*a, **k)
            finally:
                rec.depth -= 1
                if outer:
                    got = describe(*a, **k)
                    if got: rec.add(*got)
        setattr(owner, name, wrapped)


class Colliders(list):
    """ctx.colliders: inline props (benches, ponds, hills) are only known by their collider."""
    def __init__(self, rec):
        super().__init__(); self.rec = rec; self.loose = []
    def append(self, c):
        super().append(c)
        if self.rec.depth == 0: self.loose.append(c)


def ctx_for(side, village):
    dock_shift = 13.0 - village.RADIUS
    bld = village.BUILDINGS
    def facing(p): return atan2(-p[0], p[1])
    def door_at(k, extra=1.0):
        p = bld[k]; a = facing(p); d = FRONT[side][k] + extra
        return (p[0] + sin(a)*d, p[1] - cos(a)*d)
    class Group:
        def done(self, *a, **k): return self
    return types.SimpleNamespace(Group=Group, M=lambda *a, **k: None, colliders=None, door_at=door_at,
                                 d_seg=d_seg, facing=facing, GRASS="#9dda78", SAND="#f8dcae",
                                 DOCK=((2.0, -11.2+dock_shift), (2.0, -16.2+dock_shift)))


def by_radius(table, x, y, r):
    for lo, hi, kind in table:
        if lo <= r <= hi: return kind
    return None


def merge(rec, loose, table):
    out = rec.out
    for x, y, r in loose:
        kind = by_radius(table, x, y, r)
        if not kind: continue
        if any(abs(o[1]-x) < .4 and abs(o[2]+y) < .4 for o in out): continue
        out.append([kind, round(x, 2), round(-y, 2), round(r, 2)])
    return out


def run_en():
    import village_en as v
    rec = Rec()
    rec.wrap(v, "tree", lambda p, x, y, s, kind: ("blossom" if kind == 1 else "tree", x, y, .6*s))
    rec.wrap(v, "house", lambda p, x, y, i, shop=False, tower=False: ("tower" if tower else "shop" if shop else "house", x, y, 1.93))
    rec.wrap(v, "lantern", lambda p, x, y: ("lamp", x, y, .3))
    rec.wrap(v, "sign", lambda p, x, y, s: ("signpost", x, y, .4))
    rec.wrap(v, "bunting", lambda p, x, y, w: ("bunting", x, y, w))
    rec.wrap(v, "puff", lambda p, x, y, z, r, c, *a, **k:
             ("rock", x, y, r) if c in ("#cdafaf", "#e4c6a9") else ("bush", x, y, r) if c == v.LEAF and r > .4 else None)
    ctx = ctx_for("en", v)
    ctx.colliders = Colliders(rec)
    v.build(ctx)
    return merge(rec, ctx.colliders.loose, [(.11, .125, "umbrella"), (.13, .135, "bunting"), (.8, .9, "bench"),
                                            (1.3, 1.4, "lighthouse"), (1.5, 1.6, "pond"), (2.9, 4.2, "hill")])


def run_es():
    import village_es as v
    v.Barrio.lettering = lambda self, *a, **k: None
    rec = Rec()
    sign = {"Panadería": "bakery", "Cantina": "cantina"}
    rec.wrap(v, "casa", lambda p, x, y, a, i, obstacles, material, name=None: (sign.get(name, "house"), x, y, 2.18))
    rec.wrap(v, "tianguis", lambda p, x, y, a, i, obstacles: ("stall", x, y, 1.45))
    rec.wrap(v, "fountain", lambda p, x, y, obstacles, r=1.5: ("fountain", x, y, r))
    rec.wrap(v, "wayfinder", lambda p, x, y, *a: ("signpost", x, y, .4))
    rec.wrap(v, "kiosco", lambda p: ("bandstand", 0, 0, 1.66))
    rec.wrap(v, "cathedral", lambda p, obstacles: ("church", 0, 13.65, 3.2))
    rec.wrap(v, "jacaranda", lambda p, x, y, s, obstacles, green=False: ("tree", x, y, .6*s))
    rec.wrap(v, "palmera", lambda p, x, y, s, obstacles: ("palm", x, y, .55*s))
    rec.wrap(v, "cerro", lambda p, x, y, r, h, obstacles: ("hill", x, y, r))
    rec.wrap(v, "agave", lambda p, x, y, z, s: ("agave", *p.point(x, y, 0)[:2], .5))
    def papel(p, a, b): return ("bunting", (a[0]+b[0])/2, (a[1]+b[1])/2, hypot(b[0]-a[0], b[1]-a[1])/2)
    rec.wrap(v, "bunting", papel)
    ctx = ctx_for("es", v)
    ctx.colliders = Colliders(rec)
    v.build(ctx)
    # The canal's banks are its colliders, drawn inside canal().
    out = merge(rec, ctx.colliders.loose, [(.23, .25, "umbrella"), (.8, .85, "bench")])
    return out + [["canal", round(x, 2), round(-y, 2), 1.97] for x, y, r in ctx.colliders if abs(r-1.97) < .01]


def run_geo():
    import village_geo as v
    B, rec = v.Block, Rec()
    pos = lambda self, r: (self.x, self.y, r*self.scale)
    trees = {"pine": "pine", "palm": "palm", "cherry": "blossom"}
    rec.wrap(B, "facade", lambda self, *a, **k: ("house", *pos(self, 1.9)))
    rec.wrap(B, "stall", lambda self, *a, **k: ("stall", *pos(self, 1.35)))
    rec.wrap(B, "canopy", lambda self, color, kind: (trees.get(kind, "tree"), *pos(self, .55)))
    rec.wrap(B, "fountain", lambda self: ("fountain", *pos(self, 2)))
    rec.wrap(B, "seat", lambda self: ("bench", *pos(self, .85)))
    rec.wrap(B, "lamp", lambda self: ("lamp", *pos(self, .3)))
    rec.wrap(B, "sign", lambda self, *a: ("signpost", *pos(self, .4)))
    rec.wrap(B, "banner", lambda self, *a, **k: ("flag", *pos(self, .4)))
    rec.wrap(B, "clock", lambda self: ("clock", *pos(self, 1.4)))
    rec.wrap(B, "tower", lambda self: ("tower", *pos(self, 2.3)))
    rec.wrap(B, "lighthouse", lambda self: ("lighthouse", *pos(self, 1.55)))
    rec.wrap(B, "skiff", lambda self, col: ("rowboat", *pos(self, 1.2)))
    rec.wrap(B, "bunting", lambda self, w: ("bunting", *pos(self, w/2)))
    rec.wrap(B, "flowerbed", lambda self: ("flowers", *pos(self, .8)))
    rec.wrap(B, "puff", lambda self, x, y, z, w, d, h, color, n=7:
             ("duck", *pos(self, .45)) if color in (v.MILK, v.SUN) else ("bush", *pos(self, .5)))
    rec.wrap(B, "pot", lambda self, x, y, z, r, *a, **k: ("hill", *pos(self, r)))
    ctx = ctx_for("geo", v)
    ctx.colliders = Colliders(rec)
    v.build(ctx)
    extra = [["pool", -12.6, -16.2, 1.6], ["monument", -12.6, -20.3, 1.03], ["lake", -11.86, .45, 3]]
    return rec.out + extra


if __name__ == "__main__":
    def unique(rows):  # one hill drawn as five pots, a duck as two puffs
        out = []
        for row in rows:
            if not any(o[0] == row[0] and hypot(o[1]-row[1], o[2]-row[2]) < .3 for o in out): out.append(row)
        return out
    data = {"en": unique(run_en()), "es": unique(run_es()), "geo": unique(run_geo())}
    kinds = sorted({k for side in data.values() for k, *_ in side})
    # Compact: one list of kinds, then [kind index, x, z, r] per prop.
    pack = {"kinds": kinds, **{s: [[kinds.index(k), x, z, r] for k, x, z, r in rows] for s, rows in data.items()}}
    path = os.path.join(HERE, "name-it-spots.json")
    with open(path, "w", encoding="utf-8") as f:
        json.dump(pack, f, separators=(",", ":"))
    for s, rows in data.items():
        counts = {}
        for k, *_ in rows: counts[k] = counts.get(k, 0) + 1
        print(s, len(rows), dict(sorted(counts.items())))
    print("BUILT", path, os.path.getsize(path), "bytes")
