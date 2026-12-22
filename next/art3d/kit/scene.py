"""A place being built: things, soft baked shade, the engine's named helpers, export.

    s = Scene("en", land)                       # land is optional
    s.add("bld_cafe", geo, 4, 6, turn=.2)       # stands on the ground by itself
    s.asset("tree", geo);  s.put("tree", x, y)  # copies share one mesh in the file
    s.wall(x, y, r)  s.block(x, y, w, d, turn)  # colliders
    s.spot("cafe", x, y, look=(x, y))  s.lamp(x, y, z)  s.shot("hill", x, y, r=6, dist=21, pitch=24)
    s.export("next/models/en.glb")
"""
import json
import time
from math import atan2, cos, pi, sin, tau
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

from geo import Geo, _lin, unit

SHADE = np.array([.60, .47, .66])     # what a fully hidden corner is multiplied by: warm plum, not grey


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def _dirs(n, seed=3):
    """Cosine weighted directions around +z, evenly spread."""
    i = np.arange(n) + .5
    r = np.sqrt(i / n); a = i * 2.399963 + seed
    return np.c_[r * np.cos(a), r * np.sin(a), np.sqrt(1 - r * r)]


class Scene:
    def __init__(self, name, land=None):
        self.name, self.land = name, land
        self.things, self.assets, self.copies, self.empties, self.cols = [], {}, [], [], []; self.origins = {}

    # -- things
    def ground(self, x, y): return self.land.z(x, y) if self.land else 0

    def add(self, name, geo, x=0, y=0, z=None, turn=0, scale=1, ao=1.0, up=0):
        """One of a kind. z=None puts it on the ground (at its own x, y)."""
        base = (self.ground(x, y) if z is None and not name.startswith("ground") else (z or 0)) + up
        g = geo.copy().at(x, y, base, turn, scale)
        if name.startswith("dyn_"): self.origins[name] = (x, y, base, turn)     # a moving part turns around where it was put
        self.things.append([name, g, ao]); return g

    def asset(self, name, geo, ao=1.0): self.assets[name] = (geo, ao); return name

    def put(self, name, x, y, z=None, turn=0, scale=1, up=0, tilt=(0, 0), label=None):
        z = (self.ground(x, y) if z is None else z) + up
        self.copies.append((name, x, y, z, turn, scale, tilt, label))

    # -- helpers the engine reads by name
    def wall(self, x, y, r, tag=""): self.cols.append(("cyl", x, y, r, 0, 0, tag))
    def block(self, x, y, w, d, turn=0, tag=""): self.cols.append(("box", x, y, w, d, turn, tag))
    def spot(self, name, x, y, look=None, z=None):
        a = atan2(look[1] - y, look[0] - x) + pi / 2 if look is not None else 0
        self.empties.append(("spot_" + name, x, y, self.ground(x, y) if z is None else z, a, {}))
    def lamp(self, x, y, z, r=5, color="#ffb060", up=False, tag=""):
        z = z + self.ground(x, y) if up else z
        self.empties.append((f"lamp_{tag}{len(self.empties)}", x, y, z, 0, {"r": float(r), "color": color}))
    def shot(self, name, x, y, r=6, dist=20, pitch=28, yaw=0, lift=0):
        self.empties.append(("shot_" + name, x, y, 0, 0, dict(r=float(r), dist=float(dist), pitch=float(pitch), yaw=float(yaw), lift=float(lift))))

    # -- soft shade
    def bake(self, rays=44, reach=3.2, strength=.85, floor=True):
        t0 = time.time()
        solid = [g for _, g, _ in self.things]
        for n, x, y, z, turn, sc, tilt, _ in self.copies:
            solid.append(self.assets[n][0].copy().turn(x=tilt[0], y=tilt[1]).at(x, y, z, turn, sc))
        world = _tree(solid) if solid else None
        for th in self.things:
            if th[2]: _shade(th[1], world, rays, reach, strength * th[2])
        for n, (g, ao) in self.assets.items():
            if not ao: continue
            lo, hi = g.box(); f = 6
            base = Geo([(-f, -f, 0), (f, -f, 0), (f, f, 0), (-f, f, 0)], [(0, 0, 1)] * 4, [(1, 1, 1)] * 4, [(0, 1, 2), (0, 2, 3)], ["paint"] * 2)
            _shade(g, _tree([g, base] if floor and lo[2] > -.4 else [g]), rays, reach, strength * ao)
        print(f"SHADE {self.name}: {time.time() - t0:.1f}s")
        return self

    # -- out
    def export(self, path, later=None):
        """later=(path2, (name prefixes)) moves small things to a second file the engine streams in after the first picture.
        Colliders, spots and lamps always stay in the first."""
        big = {}
        for name, g, _ in self.things: big[name] = big.get(name, 0) + g.tris
        for c in self.copies: big[c[0] + " x"] = big.get(c[0] + " x", 0) + self.assets[c[0]][0].tris
        print("NOTE " + ", ".join(f"{k} {v}" for k, v in sorted(big.items(), key=lambda q: -q[1])[:26]))
        second = lambda n: bool(later) and n.startswith(tuple(later[1]))
        self._write(path, lambda n: not second(n), True)
        if later: self._write(later[0], second, False)

    def _write(self, path, want, helpers):
        out = bpy.data.collections.new(self.name); bpy.context.scene.collection.children.link(out)
        n = k = 0
        def link(name, data, m=None):
            o = bpy.data.objects.new(name, data); out.objects.link(o)
            if m is not None: o.matrix_world = m
            return o
        for name in [t[0] for t in self.things] + [c[7] or c[0] for c in self.copies]:
            if name.startswith(("lamp_", "spot_", "shot_", "col_")): raise ValueError(f"{name}: the engine would read this model as a marker, call it something else")
        for name, g, _ in self.things:
            if not want(name): continue
            x, y, z, a = self.origins.get(name, (0, 0, 0, 0)); own = g if (x, y, z, a) == (0, 0, 0, 0) else g.copy().move(-x, -y, -z).turn(z=-a)
            link(name, to_mesh(name, own), Matrix.Translation((x, y, z)) @ Matrix.Rotation(a, 4, "Z")); n += g.tris; k += 1
        meshes = {}
        for i, (a, x, y, z, turn, sc, tilt, label) in enumerate(self.copies):
            if not want(a): continue
            if a not in meshes: meshes[a] = to_mesh(a, self.assets[a][0])
            s = (sc, sc, sc) if np.isscalar(sc) else sc
            m = Matrix.Translation((x, y, z)) @ Matrix.Rotation(turn, 4, "Z") @ Matrix.Rotation(tilt[1], 4, "Y") @ Matrix.Rotation(tilt[0], 4, "X") @ Matrix.Diagonal((*s, 1))
            link(label or f"{a}_{i}", meshes[a], m); n += self.assets[a][0].tris; k += 1
        if helpers:
            for i, (kind, x, y, w, d, t, tag) in enumerate(self.cols):
                z = self.ground(x, y)
                if kind == "cyl": link(f"col_cyl_{tag}{i}", _cyl(), Matrix.Translation((x, y, z + .6)) @ Matrix.Diagonal((w, w, 1, 1)))
                else: link(f"col_{tag}{i}", _cube(), Matrix.Translation((x, y, z + .6)) @ Matrix.Rotation(t, 4, "Z") @ Matrix.Diagonal((w / 2, d / 2, 1, 1)))
            for name, x, y, z, a, props in self.empties:
                o = link(name, None, Matrix.Translation((x, y, z)) @ Matrix.Rotation(a, 4, "Z"))
                for key, v in props.items(): o[key] = v
        import pack, slim  # noqa: smaller files, see there
        path = Path(path); path.parent.mkdir(parents=True, exist_ok=True)
        bpy.context.view_layer.update()
        bpy.ops.object.select_all(action="DESELECT")
        for o in out.objects: o.select_set(True)
        bpy.ops.export_scene.gltf(filepath=str(path), export_format="GLB", use_selection=True, export_extras=True, export_texcoords=False,
            export_vertex_color="ACTIVE", export_cameras=False, export_lights=False, export_animations=False, export_yup=True,
            export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=10,
            export_draco_position_quantization=12, export_draco_normal_quantization=7, export_draco_color_quantization=8)
        slim.slim(path)
        print(f"BUILT {path.name}: {n} triangles, {path.stat().st_size / 1024:.0f} KB, {k} objects")
        for o in list(out.objects): bpy.data.objects.remove(o)
        bpy.data.collections.remove(out)


def _tree(gs):
    P, T, k = [], [], 0
    for g in gs: P.append(g.P); T.append(g.T + k); k += len(g.P)
    return BVHTree.FromPolygons(np.vstack(P).tolist(), np.vstack(T).tolist())


def _shade(g, world, rays, reach, strength):
    if not len(g.P): return
    D = _dirs(rays)
    key = np.round(np.c_[g.P * 200, g.N * 8]).astype(int)
    _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True)
    ao = np.ones(len(first))
    cast = world.ray_cast
    lit = g.M[0] if len(g.M) else "paint"
    for q, i in enumerate(first):
        n = g.N[i]; p = g.P[i]
        if n @ n < .5: continue
        a = np.array([1., 0, 0]) if abs(n[0]) < .8 else np.array([0, 1., 0])
        u = np.cross(n, a); u /= np.linalg.norm(u); v = np.cross(n, u)
        W = D[:, :1] * u + D[:, 1:2] * v + D[:, 2:] * n
        o = Vector(p + n * .025); hid = back = 0.
        for d in W:
            w = Vector(d); hit, hn, _, dist = cast(o, w, reach)
            if hit is None: continue
            if hn.dot(w) > .05: back += 1                      # we are inside something
            hid += (1 - dist / reach) ** .8
        ao[q] = -1 if back > rays * .4 else 1 - hid / rays
    bad = ao < 0
    ao[bad] = .55
    ao = np.clip(ao * 1.1, 0, 1)[inv.reshape(-1)]
    ao = 1 - (1 - ao) * strength
    f = ao[:, None] + (1 - ao[:, None]) * SHADE
    from geo import _srgb
    keep = np.ones(len(g.P), bool)
    for t, m in zip(g.T, g.M):
        if m.startswith(("glow", "flat")): keep[t] = False
    g.C = np.where(keep[:, None], _srgb(_lin(g.C) * f), g.C)


# ---------- Blender data ----------
_M = {}
def material(name):
    m = bpy.data.materials.get(name)
    if m is None:
        m = bpy.data.materials.new(name); m.use_nodes = True
        b = m.node_tree.nodes.get("Principled BSDF")
        b.inputs["Base Color"].default_value = (1, 1, 1, 1); b.inputs["Roughness"].default_value = .9
        if name.startswith("glow"):
            b.inputs["Emission Color"].default_value = (1, .8, .5, 1); b.inputs["Emission Strength"].default_value = 0
    return m


def to_mesh(name, g):
    me = bpy.data.meshes.new(name)
    a, b, c = (g.P[g.T[:, k]] for k in range(3))
    ok = np.linalg.norm(np.cross(b - a, c - a), axis=1) > 1e-9
    T, M = g.T[ok], g.M[ok]
    me.from_pydata(g.P.tolist(), [], T.tolist())
    names = list(dict.fromkeys(M))
    for m in names: me.materials.append(material(m))
    me.polygons.foreach_set("material_index", [names.index(m) for m in M])
    at = me.color_attributes.new("Color", "FLOAT_COLOR", "POINT")
    at.data.foreach_set("color", np.c_[_lin(g.C), np.ones(len(g.C))].ravel())
    me.color_attributes.active_color = at
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    me.normals_split_custom_set_from_vertices(unit(g.N).tolist())
    return me


def _cyl():
    me = bpy.data.meshes.get("col_cyl")
    if me: return me
    me = bpy.data.meshes.new("col_cyl"); n = 8
    v = [(cos(tau * i / n), sin(tau * i / n), z) for z in (-.6, .6) for i in range(n)]
    me.from_pydata(v, [], [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n, 2 * n))]); return me


def _cube():
    me = bpy.data.meshes.get("col_box")
    if me: return me
    me = bpy.data.meshes.new("col_box")
    me.from_pydata([(x, y, z * .6) for z in (-1, 1) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [],
                   [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)]); return me
