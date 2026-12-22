"""The character kit: smooth shapes, faces that follow the head, one shared skeleton, baked soft shading.

Everything is authored in Blender axes: x = the character's left, -y = forward, z = up, feet at the origin.
A character is one mesh with one material: vertex colours, 4 bone weights a vertex, and a UV that says which
"zone" a vertex belongs to (u = zone/16) and how light it is (v = shade), so a garment can be dyed in the game.
"""
import bpy
import json
import math
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

TAU = math.tau
# The one skeleton. Every bone points straight up, so its rest rotation is the identity in the game, and a pose
# made for one character fits every other. Ears double as pigtails, tail as a braid, and so on.
BONES = {
    "hips": None, "chest": "hips", "head": "chest",
    "armL": "chest", "foreL": "armL", "armR": "chest", "foreR": "armR",
    "legL": "hips", "legR": "hips", "tail": "hips", "earL": "head", "earR": "head",
    "eyes": "head", "happy": "head", "mouth": "head", "open": "head", "browL": "head", "browR": "head",
}
NAMES = list(BONES)
ZONES = {"skin": 0, "dress": 1, "scarf": 2, "hair": 3, "face": 4, "hat": 5}


def lin(c):
    c /= 255
    return c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4


def rgb(h):
    h = h.lstrip("#")
    return np.array([lin(int(h[i:i + 2], 16)) for i in (0, 2, 4)])


def mix(a, b, t):
    """Between two hex colours, in sRGB."""
    a, b = a.lstrip("#"), b.lstrip("#")
    v = [round(int(a[i:i+2], 16) * (1 - t) + int(b[i:i+2], 16) * t) for i in (0, 2, 4)]
    return "#%02x%02x%02x" % tuple(v)


def rot(rx=0, ry=0, rz=0):
    return np.array(Matrix.Rotation(rz, 3, "Z") @ Matrix.Rotation(ry, 3, "Y") @ Matrix.Rotation(rx, 3, "X"))


def spline(pts, n):
    """n+1 points on a Catmull-Rom curve through pts (any dimension)."""
    p = np.array(pts, float)
    if len(p) == 2:
        return np.array([p[0] + (p[1] - p[0]) * i / n for i in range(n + 1)])
    q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    out = []
    for i in range(n + 1):
        u = i / n * (len(p) - 1)
        k = min(int(u), len(p) - 2)
        t = u - k
        a, b, c, d = q[k:k + 4]
        out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(out)


class Ball:
    """A rounded box / egg. n = 2 is an ellipsoid, 3 is a soft pebble. taper(z in -1..1) scales x and y."""
    def __init__(self, c, r, n=2.0, taper=None, tilt=0.0):
        self.c, self.r, self.n, self.taper, self.tilt = np.array(c, float), np.array(r, float), n, taper, tilt

    def mesh(self, seg, rings):
        v = [[0, 0, 1]]
        for j in range(1, rings):
            a = math.pi * j / rings
            for i in range(seg):
                b = TAU * i / seg
                v.append([math.sin(a) * math.sin(b), -math.sin(a) * math.cos(b), math.cos(a)])
        v.append([0, 0, -1])
        v = np.array(v)
        k = (np.abs(v) ** self.n).sum(1) ** (-1 / self.n)
        v = v * k[:, None]
        if self.taper:
            t = np.array([self.taper(z) for z in v[:, 2]])
            v[:, 0] *= t
            v[:, 1] *= t
        v = v * self.r
        f = [(0, 1 + i, 1 + (i + 1) % seg) for i in range(seg)]
        for j in range(rings - 2):
            a, b = 1 + j * seg, 1 + (j + 1) * seg
            f += [(a + i, b + i, b + (i + 1) % seg, a + (i + 1) % seg) for i in range(seg)]
        last, a = len(v) - 1, 1 + (rings - 2) * seg
        f += [(a + i, last, a + (i + 1) % seg) for i in range(seg)]
        return v @ rot(self.tilt).T + self.c, f

    def front(self, x, z):
        """y of the front surface above (x, z), or None beside it."""
        zn = (z - self.c[2]) / self.r[2]
        if abs(zn) >= 1:
            return None
        t = self.taper(zn) if self.taper else 1
        xn = (x - self.c[0]) / self.r[0] / t
        s = 1 - abs(xn) ** self.n - abs(zn) ** self.n
        return None if s <= 0 else self.c[1] - self.r[1] * t * s ** (1 / self.n)


class Toon:
    def __init__(self, name, joints):
        self.name, self.J = name, {k: np.array(v, float) for k, v in joints.items()}
        self.V, self.N, self.F, self.C, self.Z, self.W, self.A = [], [], [], [], [], [], []
        self.n = 0
        self.surfaces, self.log = [], []

    # ---------- adding a part ----------
    def add(self, v, f, col, bone, zone="skin", ao=1.0, flat=False, weights=None, alpha=None):
        v = np.array(v, float)
        f = [tuple(p) for p in f]
        if flat:                                   # hard edges: every face gets its own corners
            nv, nf = [], []
            for p in f:
                nf.append(tuple(range(len(nv), len(nv) + len(p))))
                nv.extend(v[i] for i in p)
            if callable(col):
                cols = [col(q) for q in nv]
                col = lambda q, it=iter(cols): next(it)
            v, f = np.array(nv), nf
        n = np.zeros_like(v)
        key = {}
        idx = [i for i in range(len(v))] if flat else [key.setdefault(tuple(np.round(p, 5)), i) for i, p in enumerate(v)]
        for p in f:
            q = v[list(p)]
            c = np.zeros(3)
            for i in range(1, len(q) - 1):
                c += np.cross(q[i] - q[0], q[i + 1] - q[0])
            for i in p:
                n[idx[i]] += c
        n = n[idx]
        n /= np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None]
        self.V.append(v); self.N.append(n)
        self.F += [tuple(i + self.n for i in p) for p in f]
        self.C.append(np.array([rgb(col(p)) if callable(col) else rgb(col) for p in v]))
        self.Z.append(np.full(len(v), ZONES[zone]))
        self.A.append(np.full(len(v), ao))
        if weights:
            w = [weights(p) for p in v]
        else:
            w = [{bone: 1.0}] * len(v)
        self.W += w
        self.n += len(v)
        self.log.append((sum(len(p) - 2 for p in f), bone, zone, tuple(np.round(v.mean(0), 2))))

    # ---------- shapes ----------
    def ball(self, c, r, col, bone, n=2.0, seg=16, rings=10, taper=None, r3=(0, 0, 0), front=False, **k):
        r = (r, r, r) if isinstance(r, (int, float)) else r
        b = Ball(c, r, n, taper)
        m = sorted(r)[1]                       # small things need few corners
        hs, hr = next((q for lim, q in ((.022, (6, 4)), (.036, (7, 5)), (.06, (9, 6)), (.1, (11, 7)), (.17, (14, 9)), (.24, (16, 10))) if m < lim), (99, 99))
        v, f = b.mesh(min(seg, hs), min(rings, hr))
        if any(r3):
            v = (v - b.c) @ rot(*r3).T + b.c
        if front:
            self.surfaces.append(b)
        self.add(v, f, col, bone, **k)
        return b

    def lathe(self, prof, col, bone, c=(0, 0), sx=1, sy=1, seg=20, steps=0, bands=None, wave=None, r3=None, pivot=None, **k):
        """A turned shape from (radius, z) points, bottom to top. bands = [(z up to which, colour)...] for crisp stripes."""
        p = spline(prof, steps) if steps else np.array(prof, float)
        p[:, 0] = np.maximum(p[:, 0], 0)
        cuts = []
        if bands:
            out = [p[0]]
            zs = [z for z, _ in bands[:-1]]
            for a, b in zip(p[:-1], p[1:]):
                for z in sorted(zs, reverse=b[1] < a[1]):
                    if min(a[1], b[1]) < z < max(a[1], b[1]):
                        out.append(a + (b - a) * ((z - a[1]) / (b[1] - a[1])))
                out.append(b)
            p = np.array(out)
        ring = lambda q: [[c[0] + math.sin(TAU * i / seg) * q[0] * sx * (1 + (wave(TAU * i / seg, q[1]) if wave else 0)),
                           c[1] - math.cos(TAU * i / seg) * q[0] * sy * (1 + (wave(TAU * i / seg, q[1]) if wave else 0)), q[1]] for i in range(seg)]
        v, f, cv, was = [], [], [], None
        for a, b in zip(p[:-1], p[1:]):
            zm = (a[1] + b[1]) / 2
            cc = next((x for z, x in bands if zm < z), bands[-1][1]) if bands else col
            if cc != was:                      # a new colour starts on its own ring of points
                v += ring(a); cv += [cc] * seg; was = cc
            s = len(v) - seg
            v += ring(b)
            cv += [cc] * seg
            f += [(s + i, s + (i + 1) % seg, s + seg + (i + 1) % seg, s + seg + i) for i in range(seg)]
        v = np.array(v)
        if r3:
            o = np.array(pivot if pivot is not None else (c[0], c[1], prof[0][1]))
            v = (v - o) @ rot(*r3).T + o
        if bands:
            it = iter(cv)
            self.add(v, f, lambda q: next(it), bone, **k)
        else:
            self.add(v, f, col, bone, **k)

    def tube(self, path, rad, col, bone, seg=10, steps=10, bands=None, flat_y=1.0, caps=(True, True), weights=None, **k):
        """A rounded limb along a curve. rad = one radius or a list along it. bands = [(t, colour)...]."""
        big = max(rad) if not isinstance(rad, (int, float)) else rad
        seg = min(seg, 5 if big < .016 else 6 if big < .035 else 8 if big < .06 else 9 if big < .085 else 99)
        p = spline(path, steps)
        r = np.full(steps + 1, float(rad)) if isinstance(rad, (int, float)) else spline([[x] for x in rad], steps)[:, 0]
        rows = []
        cap = 1 if big < .016 else 2 if big < .06 else 3
        d0, d1 = p[0] - p[1], p[-1] - p[-2]
        d0, d1 = d0 / np.linalg.norm(d0), d1 / np.linalg.norm(d1)
        if caps[0]:
            for j in range(cap):
                a = math.pi / 2 * j / cap
                rows.append((p[0] + d0 * r[0] * math.cos(a), r[0] * math.sin(a), 0.0))
        rows += [(p[i], r[i], i / steps) for i in range(steps + 1)]
        if caps[1]:
            for j in range(cap - 1, -1, -1):
                a = math.pi / 2 * j / cap
                rows.append((p[-1] + d1 * r[-1] * math.cos(a), r[-1] * math.sin(a), 1.0))
        P = np.array([q[0] for q in rows])
        T = np.gradient(P, axis=0)
        T /= np.maximum(np.linalg.norm(T, axis=1), 1e-9)[:, None]
        ref = np.array([0, 1., 0]) if abs(T[len(T) // 2][1]) < .8 else np.array([1., 0, 0])
        rings, ts = [], []
        x = np.cross(ref, T[0]); x /= np.linalg.norm(x)
        for (c, rr, t), tn in zip(rows, T):
            x = x - tn * x.dot(tn); x /= max(np.linalg.norm(x), 1e-9)
            y = np.cross(tn, x)
            rings.append([c + rr * (math.cos(TAU * i / seg) * x + flat_y * math.sin(TAU * i / seg) * y) for i in range(seg)])
            ts.append(t)
        v, f, cv, was = [], [], [], None
        for a in range(len(rings) - 1):
            tm = (ts[a] + ts[a + 1]) / 2
            cc = next((x for z, x in bands if tm < z), bands[-1][1]) if bands else col
            if cc != was:
                v += rings[a]; cv += [cc] * seg; was = cc
            s = len(v) - seg
            v += rings[a + 1]
            cv += [cc] * seg
            f += [(s + i, s + (i + 1) % seg, s + seg + (i + 1) % seg, s + seg + i) for i in range(seg)]
        if bands:
            it = iter(cv)
            self.add(v, f, lambda q: next(it), bone, weights=weights, **k)
        else:
            self.add(v, f, col, bone, weights=weights, **k)

    def torus(self, c, R, r, col, bone, r3=(0, 0, 0), seg=20, ring=7, sx=1, sy=1, arc=TAU, start=0, **k):
        v, f = [], []
        n = seg if arc >= TAU - 1e-6 else seg + 1
        for i in range(n):
            a = start + arc * i / seg
            for j in range(ring):
                b = TAU * j / ring
                v.append([(R + r * math.cos(b)) * math.sin(a) * sx, -(R + r * math.cos(b)) * math.cos(a) * sy, r * math.sin(b)])
        for i in range(seg):
            for j in range(ring):
                a, b = i * ring, ((i + 1) % n) * ring
                f.append((a + j, b + j, b + (j + 1) % ring, a + (j + 1) % ring))
        self.add(np.array(v) @ rot(*r3).T + np.array(c), f, col, bone, **k)

    def box(self, c, s, col, bone, r3=(0, 0, 0), bevel=.2, **k):
        """A soft-cornered box: the pebble shape with a high power reads as a rounded block."""
        self.ball(c, [x / 2 for x in s], col, bone, n=2 + 1.4 / bevel, seg=16, rings=10, r3=r3, **k)

    def plate(self, pts, col, bone, c=(0, 0, 0), thick=.02, r3=(0, 0, 0), back=None, **k):
        """A flat cut-out: 2D points (x, z), counter-clockwise seen from the front, given a thickness."""
        n = len(pts)
        R, o = rot(*r3), np.array(c, float)
        mid = np.mean(np.array(pts, float), axis=0)
        for y, cc, flip in ((-thick / 2, col, False), (thick / 2, back or col, True)):
            v = [[mid[0], y, mid[1]]] + [[x, y, z] for x, z in pts]
            f = [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)]
            self.add(np.array(v) @ R.T + o, [t[::-1] for t in f] if flip else f, cc, bone, flat=True, **k)
        v = [[x, y, z] for y in (-thick / 2, thick / 2) for x, z in pts]
        f = [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)]
        self.add(np.array(v) @ R.T + o, f, back or col, bone, flat=True, **k)

    # ---------- the face: drawn on whatever surfaces were marked front=True ----------
    def skin_y(self, x, z):
        ys = [y for y in (b.front(x, z) for b in self.surfaces) if y is not None]
        return min(ys) if ys else None

    def lens(self, cx, cz, rx, rz, col, bone, h=.012, tilt=0.0, seg=16, power=2.0, lift=.002, zone="face", shape=None):
        """A drop of paint on the face: an oval that follows the skin and swells by h in the middle."""
        big = max(rx, rz)
        seg = 24 if big > .1 else min(seg, 7 if rx < .02 else 10 if rx < .035 else 14)
        v, rows = [], ((0, .3, .55, .78, .94, 1.0) if big > .1 else (0, .6, 1.0) if h < .01 else (0, .45, .8, 1.0))
        if big > .1:
            lift += .007
        ct, st = math.cos(tilt), math.sin(tilt)
        at = lambda x, z: next((y for y in (self.skin_y(x * q + cx * (1 - q), z * q + cz * (1 - q)) for q in (1, .9, .75, .5, 0)) if y is not None), -.3)
        for r in rows:
            for i in range(seg if r else 1):
                a = TAU * i / seg
                m = (abs(math.cos(a)) ** power + abs(math.sin(a)) ** power) ** (-1 / power) * (shape(a) if shape else 1)
                x, z = r * rx * math.sin(a) * m, r * rz * math.cos(a) * m
                x, z = cx + x * ct + z * st, cz - x * st + z * ct
                v.append([x, at(x, z) - lift - h * math.sqrt(max(0, 1 - r * r)) + (.006 + (.006 if big > .1 else 0) if r == 1 else 0), z])
        f = [(0, 1 + (i + 1) % seg, 1 + i) for i in range(seg)]
        for j in range(len(rows) - 2):
            a, b = 1 + j * seg, 1 + (j + 1) * seg
            f += [(a + i, a + (i + 1) % seg, b + (i + 1) % seg, b + i) for i in range(seg)]
        self.add(v, f, col, bone, zone=zone, ao=0)

    def stroke(self, pts, r, col, bone, steps=10, lift=.002, ends=.6, seg=6, zone="face"):
        """A drawn line on the face through (x, z) points."""
        q = spline(pts, 9)
        path = [[x, (self.skin_y(x, z) or -.3) - lift, z] for x, z in q]
        rad = [r * (ends + (1 - ends) * math.sin(math.pi * i / 6)) for i in range(7)]
        steps = min(steps, 7)
        self.tube(path, rad, col, bone, seg=seg, steps=steps, zone=zone, ao=0)

    # ---------- finishing ----------
    def bake_light(self, V, N, F, A):
        """Soft shade in the creases and near the ground, so shapes read without real shadows."""
        plane = len(V)
        V2 = [Vector(p) for p in V] + [Vector(p) for p in ((-9, -9, -.004), (9, -9, -.004), (9, 9, -.004), (-9, 9, -.004))]
        tree = BVHTree.FromPolygons(V2, F + [(plane, plane + 1, plane + 2, plane + 3)])
        self.tree = tree
        dirs, n = [], 40
        for i in range(n):
            z = 1 - (i + .5) / n
            a = i * 2.399963
            s = math.sqrt(1 - z * z)
            dirs.append((s * math.cos(a), s * math.sin(a), z))
        shade, self.buried = np.ones(len(V)), np.zeros(len(V), bool)
        own = [max(w, key=w.get) for w in self.W]
        face_bone = [own[p[0]] for p in F] + ["ground"]
        for i, (p, nn) in enumerate(zip(V, N)):
            if A[i] == 0:
                continue
            nv = Vector(nn)
            t = nv.orthogonal().normalized()
            b = nv.cross(t)
            o = Vector(p) + nv * .006
            hit = wsum = 0
            deep = True
            for x, y, z in dirs:
                d = t * x + b * y + nv * z
                h = tree.ray_cast(o, d, .5)
                w = z
                wsum += w
                if h[0] is None or face_bone[h[2]] != own[i]:
                    deep = False
                if h[0] is not None:
                    hit += w * (1 - h[3] / .5) ** .7
            self.buried[i] = deep
            shade[i] = 1 - .62 * A[i] * hit / wsum
        return shade

    def lighten(self, obj, N, Z, budget):
        """Fewer triangles, spent where they show: the face keeps nearly all of its own, big calm shapes give theirs up."""
        mesh = obj.data
        a = mesh.attributes.new("flow", "FLOAT_VECTOR", "POINT")
        a.data.foreach_set("vector", N.ravel())
        g = obj.vertex_groups.new(name="give")
        face = Z == ZONES["face"]
        g.add([int(i) for i in np.nonzero(~face)[0]], 1.0, "REPLACE")
        g.add([int(i) for i in np.nonzero(face)[0]], .35, "REPLACE")
        bpy.context.view_layer.objects.active = obj
        for _ in range(3):
            m = obj.modifiers.new("fewer", "DECIMATE")
            m.ratio, m.vertex_group, m.vertex_group_factor = budget / self.tris * .995, "give", 1.0
            m.use_collapse_triangulate = True
            bpy.ops.object.modifier_move_to_index(modifier="fewer", index=0)
            bpy.ops.object.modifier_apply(modifier="fewer")
            self.tris = sum(len(p.vertices) - 2 for p in mesh.polygons)
            if self.tris <= budget * 1.03:
                break
        n = np.zeros(len(mesh.vertices) * 3)
        mesh.attributes["flow"].data.foreach_get("vector", n)
        n = n.reshape(-1, 3)
        n /= np.maximum(np.linalg.norm(n, axis=1), 1e-9)[:, None]
        mesh.attributes.remove(mesh.attributes["flow"])
        obj.vertex_groups.remove(obj.vertex_groups["give"])
        mesh.normals_split_custom_set_from_vertices(n.tolist())

    def build(self, budget=None):
        V, N, C = np.vstack(self.V), np.vstack(self.N), np.vstack(self.C)
        k, drop = getattr(self, "scale", 1), getattr(self, "drop", 0)
        V[:, 2] -= drop
        V *= k
        self.J = {b: (j - [0, 0, drop]) * k for b, j in self.J.items()}
        self.sock = {b: [v[0] * k, v[1] * k, (v[2] - drop) * k] + [x * k for x in v[3:]] for b, v in getattr(self, "sock", {}).items()}
        Z, A = np.concatenate(self.Z), np.concatenate(self.A)
        shade = self.bake_light(V, N, self.F, A)
        # Skin under hair, posts inside posts: nobody will ever see them.
        def hidden(p):
            if not all(self.buried[i] for i in p):
                return False
            c, n = V[list(p)].mean(0), N[list(p)].mean(0)
            return self.tree.ray_cast(Vector(c + n * .004), Vector(n), .5)[0] is not None
        F = [p for p in self.F if not hidden(p)]
        used = sorted({i for p in F for i in p})
        new = {o: i for i, o in enumerate(used)}
        self.F = [tuple(new[i] for i in p) for p in F]
        self.W = [self.W[i] for i in used]
        V, N, C, Z, A, shade = (x[used] for x in (V, N, C, Z, A, shade))
        # The dark side leans to plum, never to grey.
        tint = np.array([.50, .30, .46])
        s = shade[:, None]
        col = C * (tint + (1 - tint) * np.clip((s - .38) / .62, 0, 1))
        mesh = bpy.data.meshes.new(self.name)
        mesh.from_pydata(V.tolist(), [], self.F)
        mesh.validate(clean_customdata=False)
        ca = mesh.color_attributes.new(name="Color", type="FLOAT_COLOR", domain="POINT")
        ca.data.foreach_set("color", np.hstack([col, np.ones((len(col), 1))]).ravel())
        uv = mesh.uv_layers.new(name="UVMap")
        li = np.zeros(len(mesh.loops), int)
        mesh.loops.foreach_get("vertex_index", li)
        uv.data.foreach_set("uv", np.stack([(Z[li] + .5) / 16, 1 - shade[li]], 1).ravel())
        for p in mesh.polygons:
            p.use_smooth = True
        mesh.normals_split_custom_set_from_vertices(N.tolist())
        mat = bpy.data.materials.get("actor") or bpy.data.materials.new("actor")
        mesh.materials.append(mat)
        obj = bpy.data.objects.new(self.name, mesh)
        bpy.context.scene.collection.objects.link(obj)
        groups = {b: obj.vertex_groups.new(name=b) for b in NAMES}
        by = {}
        for i, w in enumerate(self.W):
            for b, x in w.items():
                if x > .001:
                    by.setdefault((b, round(x, 3)), []).append(i)
        for (b, x), ids in by.items():
            groups[b].add(ids, x, "REPLACE")
        arm = bpy.data.armatures.new(self.name + "_rig")
        rig = bpy.data.objects.new(self.name + "_rig", arm)
        bpy.context.scene.collection.objects.link(rig)
        bpy.context.view_layer.objects.active = rig
        bpy.ops.object.mode_set(mode="EDIT")
        for b, parent in BONES.items():
            e = arm.edit_bones.new(b)
            e.head = self.J[b]
            e.tail = self.J[b] + np.array([0, 0, .1])
            e.roll = 0
            if parent:
                e.parent = arm.edit_bones[parent]
        bpy.ops.object.mode_set(mode="OBJECT")
        obj.parent = rig
        obj.modifiers.new("rig", "ARMATURE").object = rig
        self.tris = sum(len(p) - 2 for p in self.F)
        if budget and self.tris > budget:
            self.lighten(obj, N, Z, budget)
        if self.tris > 9500:
            import collections
            print("BUILT-NOTE heavy", self.name, " ".join("%s:%s:%d" % (b, z, n) for n, b, z, c in sorted(self.log, reverse=True)[:9]))
        self.height = float(V[:, 2].max())
        self.size = [float(np.abs(V[:, 0]).max()), float(np.abs(V[:, 1]).max())]
        return rig, obj


def export(path):
    bpy.ops.export_scene.gltf(
        filepath=str(path), export_format="GLB", export_yup=True, export_apply=False, export_animations=False,
        export_skins=True, export_all_influences=False, export_def_bones=False, export_rest_position_armature=True,
        export_texcoords=True, export_normals=True, export_vertex_color="ACTIVE", export_all_vertex_colors=False,
        export_materials="EXPORT", export_cameras=False, export_lights=False, export_extras=False,
        export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=10,
        export_draco_position_quantization=12, export_draco_normal_quantization=8, export_draco_texcoord_quantization=8,
        export_draco_color_quantization=8, export_draco_generic_quantization=10)
    import sys
    from pathlib import Path
    sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "kit"))
    import slim
    slim.slim(path)
