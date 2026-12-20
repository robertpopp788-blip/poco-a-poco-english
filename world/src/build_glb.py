"""Shared palette, screen-scale primitives and Draco settings for the island builders."""
import bpy
from math import radians

def lin(c):
    c = c / 255.0
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

MATS = {}
def M(hexc, emit=0.0):
    key = hexc + ("e" if emit else "")
    if key in MATS: return MATS[key]
    h = hexc.lstrip("#")
    rgb = [lin(int(h[i:i + 2], 16)) for i in (0, 2, 4)]
    m = bpy.data.materials.new("m" + key)
    m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = 0.85
    if emit:
        b.inputs["Emission Color"].default_value = (*rgb, 1)
        b.inputs["Emission Strength"].default_value = emit
    MATS[key] = m
    return m

# palette (matches art/cozy/island.jpg)
GRASS, GRASS2, SAND, CLIFF, CLIFF2 = "#a6dc8c", "#8fd17c", "#f6dcb4", "#f0caa0", "#e2b88e"
CREAM, PINK, PINK2, HOTPINK, BROWN, WOOD = "#fbf0dc", "#f59bc3", "#f7b3d1", "#ec6fa3", "#a8714c", "#d89a68"
MINT, MINT2, LAV, LAV2, BLUE, YELLOW, GLOW = "#a8e3cf", "#8fd6bf", "#c4b3f2", "#a996ea", "#9ab8f4", "#ffe9a3", "#ffd86b"
PEACH, WHITE, STONE, ROCK, GOLD, CORAL = "#ffd6b5", "#fffaf3", "#d9d0e4", "#c9b6e4", "#ffc94d", "#ff9e8a"

# ---------- shape helpers ----------
def _finish(o, mat, smooth=True, bevel=0.0, seg=2, angle=40):
    o.data.materials.append(M(mat) if isinstance(mat, str) else mat)
    if bevel:
        bpy.context.view_layer.objects.active = o
        md = o.modifiers.new("b", "BEVEL"); md.width = bevel; md.segments = 1 if bevel < .075 else seg; md.limit_method = "ANGLE"
        bpy.ops.object.modifier_apply(modifier=md.name)
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
        o.data.set_sharp_from_angle(angle=radians(angle))
    return o

def sphere(loc, sc, mat, seg=12, rings=8, rot=(0, 0, 0)):
    radius = max(sc) if isinstance(sc, (tuple, list)) else sc
    # Small decorations occupy just a few pixels at play distance.
    sides, rows = (6,4) if radius < .09 else (8,4) if radius < .19 else (10,6) if radius < .36 else (12,8)
    seg, rings = min(seg, sides), min(rings, rows)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=rings, radius=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.scale = sc if isinstance(sc, (tuple, list)) else (sc, sc, sc)
    return _finish(o, mat, angle=80)

def sides(r):
    return 8 if r < .12 else 12 if r < .36 else 16 if r < .9 else 24 if r < 3.1 else 96

def cyl(loc, r, h, mat, v=16, rot=(0, 0, 0), bevel=0.0, r2=None):
    v = min(v, sides(max(r, r2 or 0)))
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=h, location=loc, rotation=rot)
    else:
        bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=r2, depth=h, location=loc, rotation=rot)
    return _finish(bpy.context.active_object, mat, bevel=bevel)

def box(loc, size, mat, rot=(0, 0, 0), bevel=0.025, seg=2):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    return _finish(o, mat, bevel=bevel, seg=seg)

def torus(loc, R, r, mat, rot=(0, 0, 0), ms=20, mn=6):
    ms, mn = min(ms, sides(R)), min(mn, 4 if r < .06 else 6)
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=ms, minor_segments=mn, location=loc, rotation=rot)
    return _finish(bpy.context.active_object, mat, angle=80)


def stitch(mesh):
    # Paint batches emit a fresh vertex at every corner, even around the
    # same curved surface. Share positions, retaining each face and colour
    # (including two-sided signs). Never weld articulated parts together.
    attr = mesh.color_attributes.active_color
    if not attr or len(mesh.vertices) != len(mesh.loops): return
    points = {}
    indices = [points.setdefault(tuple(v.co), len(points)) for v in mesh.vertices]
    if len(points) == len(indices): return
    vertices = list(points)
    seen = set()
    faces, slots, colors = [], [], []
    for f in mesh.polygons:
        face = list(dict.fromkeys(indices[i] for i in f.vertices))
        if len(face) < 3: continue
        key = frozenset(face)
        if key in seen:
            # Back-to-back panels need distinct indices or Blender discards one.
            start = len(vertices)
            vertices.extend(vertices[i] for i in face)
            face = tuple(range(start, len(vertices)))
        seen.add(key)
        faces.append(face)
        slots.append(f.material_index)
        c = attr.data[f.loop_start if attr.domain == "CORNER" else f.vertices[0]].color
        colors.extend(tuple(c)*len(face))
    data = bpy.data.meshes.new("paint")
    data.from_pydata(vertices, [], faces)
    for mat in mesh.materials: data.materials.append(mat)
    data.polygons.foreach_set("material_index", slots)
    attr = data.color_attributes.new(name="Color", type="FLOAT_COLOR", domain="CORNER")
    attr.data.foreach_set("color", colors)
    data.shade_smooth()
    data.set_sharp_from_angle(angle=radians(65))
    mesh.user_remap(data)


def export_glb(path, extras=False, selection=False):
    # Keep sub-centimetre inlays distinct even on the widest village paths.
    objects = bpy.context.selected_objects if selection else bpy.context.scene.objects
    for mesh in {o.data for o in objects if o.type == "MESH"}: stitch(mesh)
    large = any(max(o.dimensions) > 10 for o in objects)
    bpy.ops.export_scene.gltf(filepath=str(path), export_format="GLB", export_apply=True,
        use_selection=selection, export_extras=extras, export_texcoords=False,
        export_vertex_color="ACTIVE", export_cameras=False, export_lights=False,
        export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=10,
        export_draco_position_quantization=14 if large else 12, export_draco_normal_quantization=8,
        export_draco_color_quantization=8)
