"""Painted solids for big architecture, on top of the shared kit.

Everything is written in game coordinates: x east, y up, z south (toward the camera), metres, so numbers match
plan.json and the engine. Faces are collected in plain lists, shaded with ray-cast ambient occlusion that is baked
into the vertex colours, and only then become Blender meshes. No bpy.ops, so a whole island builds in seconds.
"""
from contextlib import contextmanager
from math import cos, hypot, pi, sin, sqrt, tau
import os
import random

import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.geometry import tessellate_polygon


def rgb(c):
    if not isinstance(c, str): return c
    c = c.lstrip("#")
    return tuple(int(c[i:i + 2], 16) / 255 for i in (0, 2, 4))

def mix(a, b, t):
    a, b = rgb(a), rgb(b)
    return tuple(x + (y - x) * t for x, y in zip(a, b))

def dark(c, t=.15): return mix(c, "#3a2350", t)
def light(c, t=.15): return mix(c, "#fffaf0", t)

def lin(c): return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c)

def arch(x0, x1, y0, y1, n=8, rise=None):
    """Outline of a door or window: straight sides up to y1, then an arch. rise=None is a half circle, 0 is flat."""
    r = (x1 - x0) / 2
    rise = r if rise is None else rise
    if rise <= 0: return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
    mid = (x0 + x1) / 2
    return [(x0, y0), (x1, y0)] + [(mid + r * cos(pi * i / n), y1 + rise * sin(pi * i / n)) for i in range(n + 1)]

def circle(cx, cy, r, n=16, a=0): return [(cx + r * cos(a + tau * i / n), cy + r * sin(a + tau * i / n)) for i in range(n)]

def turn_area(p): return sum(p[i - 1][0] * q[1] - q[0] * p[i - 1][1] for i, q in enumerate(p))


class Solid:
    def __init__(self, name):
        self.name = name
        self.faces = []            # (points, colours, kind)
        self.m = np.eye(4)
        self.kind = "matte"

    # ---------- placing ----------
    @contextmanager
    def at(self, x=0, y=0, z=0, yaw=0, s=1, pitch=0, roll=0):
        keep = self.m
        sx = s if isinstance(s, (tuple, list)) else (s, s, s)
        c, k = cos(yaw), sin(yaw)
        ry = np.array([[c, 0, k, x], [0, 1, 0, y], [-k, 0, c, z], [0, 0, 0, 1.]])
        c, k = cos(pitch), sin(pitch)
        rx = np.array([[1, 0, 0, 0], [0, c, -k, 0], [0, k, c, 0], [0, 0, 0, 1.]])
        c, k = cos(roll), sin(roll)
        rz = np.array([[c, -k, 0, 0], [k, c, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1.]])
        self.m = keep @ ry @ rx @ rz @ np.diag([*sx, 1.])
        yield self
        self.m = keep

    @contextmanager
    def of(self, kind):
        keep, self.kind = self.kind, kind
        yield self
        self.kind = keep

    def world(self, p):
        q = self.m @ np.array([*p, 1.])
        return (q[0], q[1], q[2])

    # ---------- faces ----------
    def face(self, pts, col, kind=None):
        """Counter-clockwise seen from outside. col is one colour or a list with one per point."""
        cols = [rgb(c) for c in col] if isinstance(col, list) else [rgb(col)] * len(pts)
        pts = [self.world(p) for p in pts]
        if np.linalg.det(self.m[:3, :3]) < 0: pts, cols = pts[::-1], cols[::-1]
        self.faces.append((pts, cols, kind or self.kind))

    def both(self, pts, col, kind=None):
        self.face(pts, col, kind)
        self.face(pts[::-1], col[::-1] if isinstance(col, list) else col, kind)

    def rings(self, rows, col, closed=True, cap0=None, cap1=None, kind=None):
        """Skin a stack of point rows (each counter-clockwise from above). col: a colour or col(i, j) per patch."""
        n = len(rows[0])
        for j in range(len(rows) - 1):
            a, b = rows[j], rows[j + 1]
            for i in range(n if closed else n - 1):
                k = (i + 1) % n
                c = col(i, j) if callable(col) else col
                p = [a[i], a[k], b[k], b[i]]
                if a[i] == a[k]: p = [a[i], b[k], b[i]]
                elif b[i] == b[k]: p = [a[i], a[k], b[i]]
                self.face(p, c, kind)
        if cap0: self.face(rows[0][::-1], cap0, kind)
        if cap1: self.face(rows[-1], cap1, kind)

    # ---------- solids ----------
    def box(self, x, y, z, w, h, d, col, b=.04, top=None, bottom=False, kind=None):
        """Centred on x, z and standing on y. b softens the upper edges and corners so they catch the light."""
        a, e = w / 2, d / 2
        b = min(b, a * .8, e * .8, h * .45)
        col = rgb(col); top = rgb(top) if top else col
        def sq(o, yy): return [(x - a + o, yy, z + e - o), (x + a - o, yy, z + e - o), (x + a - o, yy, z - e + o), (x - a + o, yy, z - e + o)]
        if b <= .001:
            self.rings([sq(0, y), sq(0, y + h)], col, cap1=top, cap0=col if bottom else None, kind=kind)
            return
        def octo(yy): return [(x - a + b, yy, z + e), (x + a - b, yy, z + e), (x + a, yy, z + e - b), (x + a, yy, z - e + b),
                              (x + a - b, yy, z - e), (x - a + b, yy, z - e), (x - a, yy, z - e + b), (x - a, yy, z + e - b)]
        def cap(o, yy, up, c):
            """The bevelled lid: four edge strips, four corners and the flat."""
            q = sq(b, yy)
            fs = [[o[0], o[1], q[1], q[0]], [o[1], o[2], q[1]], [o[2], o[3], q[2], q[1]], [o[3], o[4], q[2]],
                  [o[4], o[5], q[3], q[2]], [o[5], o[6], q[3]], [o[6], o[7], q[0], q[3]], [o[7], o[0], q[0]], q]
            for f in fs: self.face(f if up else f[::-1], c, kind)
        lo, hi = octo(y + (b if bottom else 0)), octo(y + h - b)
        self.rings([lo, hi], col, kind=kind)
        cap(hi, y + h, True, top)
        if bottom: cap(lo, y, False, col)

    def lathe(self, x, y, z, prof, col, n=16, a0=0, a1=tau, cap=True, sx=1, sz=1, kind=None):
        """prof = [(radius, height), ...] from the bottom up. col may be col(i, j). a = 0 faces +z."""
        full = abs(a1 - a0 - tau) < 1e-6
        m = n if full else n + 1
        rows = [[(x + sx * r * sin(a0 + (a1 - a0) * i / n), y + h, z + sz * r * cos(a0 + (a1 - a0) * i / n)) for i in range(m)] for r, h in prof]
        rows = [[row[0]] * m if prof[j][0] < 1e-4 else row for j, row in enumerate(rows)]
        c = col(0, len(prof) - 2) if callable(col) else col
        self.rings(rows, col, closed=full, cap1=c if cap and full and prof[-1][0] > .01 else None, kind=kind)

    def cyl(self, x, y, z, r, h, col, n=12, r2=None, b=0, cap=True, kind=None):
        r2 = r if r2 is None else r2
        prof = [(r, 0), (r2, h)] if not b else [(r, 0), (r2, h - b), (max(r2 - b, 0), h)]
        self.lathe(x, y, z, prof, col, n, cap=cap, kind=kind)

    def ball(self, x, y, z, r, col, n=12, m=7, sx=1, sy=1, sz=1, a=-pi / 2, kind=None):
        prof = [(r * cos(t), r * sy * sin(t)) for t in [a + (pi / 2 - a) * j / m for j in range(m + 1)]]
        self.lathe(x, y, z, prof, col, n, sx=sx, sz=sz, cap=False, kind=kind)

    def tube(self, pts, r, col, n=6, r1=None, cap=True, kind=None):
        """A round bar along points, tapering from r to r1."""
        P = [np.array(p, float) for p in pts]
        r1 = r if r1 is None else r1
        rows, up = [], None
        for i, p in enumerate(P):
            t = P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]
            t = t / (np.linalg.norm(t) or 1)
            if up is None: up = np.array([0, 0, 1.]) if abs(t[1]) > .9 else np.array([0, 1., 0])
            u = np.cross(t, up); u = u / (np.linalg.norm(u) or 1); v = np.cross(u, t); up = v
            q = r + (r1 - r) * i / max(1, len(P) - 1)
            rows.append([tuple(p + q * (cos(tau * k / n) * u - sin(tau * k / n) * v)) for k in range(n)])
        self.rings(rows, col, cap0=col if cap else None, cap1=col if cap else None, kind=kind)

    def prism(self, poly, y0, y1, top, side, b=0, kind=None):
        """poly = [(x, z)] with any winding. Vertical sides and a flat top, softened by b."""
        if turn_area(poly) > 0: poly = poly[::-1]
        n = len(poly)
        rows = [[(x, y0, z) for x, z in poly], [(x, y1 - b, z) for x, z in poly]]
        if b:
            inner = []
            for i in range(n):
                (ax, az), (bx, bz), (cx, cz) = poly[i - 1], poly[i], poly[(i + 1) % n]
                l1, l2 = hypot(bx - ax, bz - az) or 1, hypot(cx - bx, cz - bz) or 1
                n1, n2 = ((bz - az) / l1, -(bx - ax) / l1), ((cz - bz) / l2, -(cx - bx) / l2)
                k = b / max(.35, 1 + n1[0] * n2[0] + n1[1] * n2[1])
                inner.append((bx + (n1[0] + n2[0]) * k, y1, bz + (n1[1] + n2[1]) * k))
            rows.append(inner)
        self.rings(rows, side, kind=kind)
        self.flat([(p[0], p[2]) for p in rows[-1]], y1, top, kind=kind)

    def flat(self, poly, y, col, holes=(), kind=None):
        """A horizontal polygon with holes, facing up."""
        loops = [[Vector((x, z, 0)) for x, z in p] for p in (poly, *holes)]
        pts = [v for l in loops for v in l]
        for t in tessellate_polygon(loops):
            a, b, c = (pts[i] for i in t)
            if (b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y) > 0: b, c = c, b
            self.face([(p.x, y, p.y) for p in (a, b, c)], col, kind)

    def plate(self, outline, z, col, t=0, holes=(), kind=None):
        """An upright shape in the xy plane at depth z, facing +z, with a rim of thickness t behind it."""
        loops = [[Vector((x, y, 0)) for x, y in p] for p in (outline, *holes)]
        pts = [v for l in loops for v in l]
        for tri in tessellate_polygon(loops):
            a, b, c = (pts[i] for i in tri)
            if (b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y) < 0: b, c = c, b
            self.face([(p.x, p.y, z) for p in (a, b, c)], col, kind)
        if t:
            o = outline if turn_area(outline) > 0 else outline[::-1]
            for i in range(len(o)):
                (x0, y0), (x1, y1) = o[i - 1], o[i]
                self.face([(x0, y0, z - t), (x1, y1, z - t), (x1, y1, z), (x0, y0, z)], col, kind)

    def wall(self, outline, holes=(), t=.3, col="#fff", reveal=None, kind=None):
        """A facade at z=0 facing +z. Openings get real depth t."""
        self.plate(outline, 0, col, holes=holes, kind=kind)
        for hole in holes:
            h = hole if turn_area(hole) > 0 else hole[::-1]
            for i in range(len(h)):
                (x0, y0), (x1, y1) = h[i - 1], h[i]
                self.face([(x1, y1, -t), (x0, y0, -t), (x0, y0, 0), (x1, y1, 0)][::-1], reveal or col, kind)

    def band(self, inner, outer, z, col, t=0, kind=None):
        """The frame between two outlines with the same number of points: a surround around a door or window."""
        if turn_area(inner) < 0: inner, outer = inner[::-1], outer[::-1]
        n = len(inner)
        for i in range(n):
            k = (i + 1) % n
            self.face([(*inner[k], z), (*inner[i], z), (*outer[i], z), (*outer[k], z)], col, kind)
            if t: self.face([(*outer[k], z), (*outer[i], z), (*outer[i], z - t), (*outer[k], z - t)], col, kind)

    def triangles(self):
        V, C, K = [], [], []
        for pts, cols, kind in self.faces:
            for i in range(1, len(pts) - 1):
                V.append((pts[0], pts[i], pts[i + 1])); C.append((cols[0], cols[i], cols[i + 1])); K.append(kind)
        return V, C, K


def bake(solids, reach=2.6, rays=22, strength=.62, shade="#4b2f6b", extra=()):
    """Ray-cast ambient occlusion into every vertex colour, tinted violet so shade never looks like dirt."""
    verts, polys, data = [], [], {}
    for s in (*solids, *extra):
        data[s.name] = s.triangles()
        for t in data[s.name][0]:
            n = len(verts); verts.extend(t); polys.append((n, n + 1, n + 2))
    tree = BVHTree.FromPolygons([Vector(v) for v in verts], polys, all_triangles=True)
    dirs = []
    for i in range(rays):      # a fixed, cosine-weighted spread around the normal
        u = (i + .5) / rays; a = i * 2.399963
        dirs.append((sqrt(u) * cos(a), sqrt(u) * sin(a), sqrt(1 - u)))
    tint = np.array(rgb(shade))
    out = {}
    for s in solids:
        V, C, K = data[s.name]
        cache, cols = {}, []
        for tri, tc, kind in zip(V, C, K):
            a, b, c = (np.array(p) for p in tri)
            n = np.cross(b - a, c - a); l = np.linalg.norm(n)
            if l < 1e-10: cols.append(tc); continue
            n = n / l
            mid = (a + b + c) / 3
            row = []
            for p, col in zip((a, b, c), tc):
                key = (round(p[0], 3), round(p[1], 3), round(p[2], 3), round(n[0], 1), round(n[1], 1), round(n[2], 1))
                occ = cache.get(key)
                if occ is None:
                    up = np.array([0, 1., 0]) if abs(n[1]) < .9 else np.array([1., 0, 0])
                    u = np.cross(up, n); u /= np.linalg.norm(u); v = np.cross(n, u)
                    o = Vector(p + n * .03 + (mid - p) * min(.12, .06 / (np.linalg.norm(mid - p) + 1e-6)))
                    hit = 0
                    for x, y, z in dirs:
                        h = tree.ray_cast(o, Vector(u * x + v * y + n * z), reach)
                        if h[0] is not None: hit += 1 - .75 * h[3] / reach
                    occ = cache[key] = hit / rays
                k = strength * occ * (.55 if kind in ("glow", "leaf") else 1)
                c0 = np.array(col)
                row.append(tuple(c0 * (1 - k) + c0 * tint * 1.25 * k))
            cols.append(tuple(row))
        out[s.name] = cols
    return data, out


def material(kind):
    m = bpy.data.materials.get(kind) or bpy.data.materials.new(kind)
    m.use_nodes = True
    return m

def bpoint(p): return (p[0], -p[2], p[1])   # game (x, y, z) to Blender (x, -z, y)

def to_blender(solids, smooth=38, **kw):
    data, shaded = bake(solids, **kw)
    objs = []
    for s in solids:
        V, C, K = data[s.name]
        index, co, tris, cols, slots, kinds, seen = {}, [], [], [], [], [], set()
        for tri, tc, kind in zip(V, shaded[s.name], K):
            ids = []
            for p in tri:
                q = (round(p[0], 4), round(p[1], 4), round(p[2], 4), kind)
                if q not in index: index[q] = len(co); co.append(bpoint(q))
                ids.append(index[q])
            if len(set(ids)) < 3: continue
            key = frozenset(ids)
            if key in seen:          # the back of a two-sided sheet needs its own corners
                n = len(co); co.extend(co[i] for i in ids); ids = [n, n + 1, n + 2]
            seen.add(key)
            if kind not in kinds: kinds.append(kind)
            tris.append(ids); cols.extend(tc); slots.append(kinds.index(kind))
        me = bpy.data.meshes.new(s.name)
        me.from_pydata(co, [], tris)
        for k in kinds: me.materials.append(material(k))
        me.polygons.foreach_set("material_index", slots)
        attr = me.color_attributes.new(name="Color", type="FLOAT_COLOR", domain="CORNER")
        attr.data.foreach_set("color", np.array([(*lin(c), 1.) for c in cols], dtype=np.float32).ravel())
        me.color_attributes.active_color = attr
        me.shade_smooth(); me.set_sharp_from_angle(angle=smooth * pi / 180)
        o = bpy.data.objects.new(s.name, me); bpy.context.collection.objects.link(o)
        objs.append(o)
    return objs

def empty(name, p, yaw=0, **props):
    """An empty at a game point. yaw 0 faces +z, like a facade."""
    o = bpy.data.objects.new(name, None); bpy.context.collection.objects.link(o)
    o.location = bpoint(p); o.rotation_euler = (0, 0, yaw)
    for k, v in props.items(): o[k] = v
    return o

def reset(): bpy.ops.wm.read_factory_settings(use_empty=True)

def export(path):
    meshes = [o for o in bpy.data.objects if o.type == "MESH"]
    big = any(max(o.dimensions) > 14 for o in meshes)
    bpy.ops.export_scene.gltf(filepath=str(path), export_format="GLB", export_apply=True, export_extras=True,
        export_texcoords=False, export_vertex_color="ACTIVE", export_cameras=False, export_lights=False,
        export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=10,
        export_draco_position_quantization=14 if big else 12, export_draco_normal_quantization=8, export_draco_color_quantization=8)
    n = sum(len(o.data.polygons) for o in meshes)
    print(f"BUILT {os.path.basename(str(path))} {n} triangles, {os.path.getsize(path) / 1024:.0f} KB")
