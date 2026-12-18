# Builds the 3D island for the English home (world/island.glb) and world/src/layout.json.
# Run: blender --background --factory-startup --python world/src/build_island.py
# Everything is made from simple shapes here, no outside models. Blender is Z-up; the glTF file is Y-up
# (three.js x = Blender x, three.js z = -Blender y). Fronts of buildings face Blender -Y before rotation.
import bpy, bmesh, math, random, json, os

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, ".."))
random.seed(7)
GEO = os.environ.get("ISLAND") == "geo"  # the Geography island (violet Fiesta look) instead of the English one

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# ---------- materials ----------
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
def _finish(o, mat, smooth=True, bevel=0.0, seg=3, angle=40):
    o.data.materials.append(M(mat) if isinstance(mat, str) else mat)
    if bevel:
        bpy.context.view_layer.objects.active = o
        md = o.modifiers.new("b", "BEVEL"); md.width = bevel; md.segments = seg; md.limit_method = "ANGLE"
        bpy.ops.object.modifier_apply(modifier=md.name)
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
        try: o.data.set_sharp_from_angle(angle=math.radians(angle))
        except Exception: pass
    return o

def sphere(loc, sc, mat, seg=20, rings=12, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=rings, radius=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.scale = sc if isinstance(sc, (tuple, list)) else (sc, sc, sc)
    return _finish(o, mat, angle=80)

def cyl(loc, r, h, mat, v=24, rot=(0, 0, 0), bevel=0.0, r2=None):
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=h, location=loc, rotation=rot)
    else:
        bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=r2, depth=h, location=loc, rotation=rot)
    return _finish(bpy.context.active_object, mat, bevel=bevel)

def box(loc, size, mat, rot=(0, 0, 0), bevel=0.06, seg=3):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    return _finish(o, mat, bevel=bevel, seg=seg)

def torus(loc, R, r, mat, rot=(0, 0, 0), ms=24, mn=10):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=ms, minor_segments=mn, location=loc, rotation=rot)
    return _finish(bpy.context.active_object, mat, angle=80)

def gable(loc, w, d, h, mat):
    """Triangular roof prism, ridge along X."""
    bm = bmesh.new()
    pts = [(-w / 2, -d / 2, 0), (w / 2, -d / 2, 0), (w / 2, d / 2, 0), (-w / 2, d / 2, 0), (-w / 2, 0, h), (w / 2, 0, h)]
    v = [bm.verts.new(p) for p in pts]
    for f in ((0, 1, 5, 4), (2, 3, 4, 5), (0, 4, 3), (1, 2, 5), (0, 3, 2, 1)): bm.faces.new([v[i] for i in f])
    me = bpy.data.meshes.new("g"); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new("g", me); bpy.context.collection.objects.link(o); o.location = loc
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    return _finish(o, mat, bevel=0.08, seg=3)

def join(objs, name):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    o = bpy.context.active_object; o.name = name; o.data.name = name
    return o

class Group:
    """Collects the parts of one thing, then joins them, placed and turned."""
    def __init__(self): self.parts = []; self.n0 = set(bpy.data.objects.keys())
    def done(self, name, loc=(0, 0, 0), rz=0.0):
        objs = [o for o in bpy.data.objects if o.name not in self.n0 and o.type == "MESH"]
        o = join(objs, name)
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)  # origin back to (0,0,0)
        o.rotation_euler = (0, 0, rz); o.location = loc
        return o

def empty(name, loc):
    e = bpy.data.objects.new(name, None); bpy.context.collection.objects.link(e); e.location = loc
    return e

def wobble(o, amp=(0.035, 0.025), freq=(3, 7)):
    for v in o.data.vertices:
        a = math.atan2(v.co.y, v.co.x)
        f = 1 + amp[0] * math.sin(freq[0] * a) + amp[1] * math.sin(freq[1] * a + 1.3)
        v.co.x *= f; v.co.y *= f

if GEO:  # Fiesta colours: marigold, teal, pink, cobalt, a warmer grass
    GRASS, GRASS2, SAND = "#b9dc7e", "#9fcf6a", "#f8dcae"
    PINK, PINK2, MINT, MINT2, LAV, LAV2, BLUE, CORAL = "#ff6fae", "#ff9cc8", "#3cc2a8", "#2aa892", "#a98bf0", "#8b6ae6", "#5b7cff", "#ff8a4c"
VIOLET, COBALT, TEAL, MARI = "#7c4dff", "#2b59ff", "#00a091", "#ffc300"

# ---------- the island ----------
R_ISLAND = 13.0
g = Group()
top = cyl((0, 0, -0.25), R_ISLAND, 0.5, GRASS, v=96, bevel=0.22); wobble(top)
c1 = cyl((0, 0, -1.6), R_ISLAND - 0.25, 2.4, CLIFF, v=96, r2=R_ISLAND - 1.6); wobble(c1)
c2 = cyl((0, 0, -3.6), R_ISLAND - 1.7, 1.8, CLIFF2, v=64, r2=R_ISLAND - 4.5); wobble(c2, (0.05, 0.03), (4, 9))
island = g.done("island")

# buildings: key -> position (Blender XY); they face the plaza in the middle
BLD = {"vocab": (-6.2, 3.6), "grammar": (0.0, 7.6), "reading": (6.4, 3.8), "speaking": (-6.6, -3.9), "boards": (6.6, -4.0)}
FRONT = {"vocab": 2.2, "grammar": 1.5, "reading": 1.7, "speaking": 1.5, "boards": 1.3}  # local distance from center to the door
if GEO:
    BLD = {"pres": (-6.2, 3.6), "capus": (0.0, 7.6), "capeu": (6.4, 3.8), "flags": (-6.6, -3.9), "looks": (6.6, -4.0)}
    FRONT = {"pres": 1.75, "capus": 1.7, "capeu": 1.45, "flags": 1.65, "looks": 1.3}
def facing(p): return math.atan2(-p[0], p[1])  # rotation that turns local -Y toward the middle
def door_at(k, extra=1.0):
    p = BLD[k]; a = facing(p); d = FRONT[k] + extra
    return (p[0] + math.sin(a) * d, p[1] - math.cos(a) * d)

def door(y, w=0.9, h=1.35, col=HOTPINK, frame=BROWN, z0=0.0):
    box((0, y, z0 + h / 2), (w + 0.2, 0.12, h), frame, bevel=0.04)
    cyl((0, y, z0 + h), (w + 0.2) / 2, 0.12, frame, rot=(math.pi / 2, 0, 0), v=24)
    box((0, y - 0.04, z0 + h / 2 - 0.02), (w, 0.12, h - 0.04), col, bevel=0.03)
    cyl((0, y - 0.04, z0 + h - 0.02), w / 2, 0.12, col, rot=(math.pi / 2, 0, 0), v=24)
    sphere((w * 0.3, y - 0.12, z0 + h * 0.5), 0.06, GOLD)

def round_window(x, y, z, r=0.36, rz=0.0):
    torus((x, y, z), r, 0.07, BROWN, rot=(math.pi / 2, 0, rz))
    cyl((x, y + 0.02, z), r, 0.06, M(GLOW, 0.6), rot=(math.pi / 2, 0, rz), v=24)
    box((x, y - 0.02, z), (0.05, 0.05, r * 2), BROWN, rot=(0, 0, rz), bevel=0.01)
    box((x, y - 0.02, z), (r * 2, 0.05, 0.05), BROWN, rot=(0, 0, rz), bevel=0.01)

def flowerbox(x, y, z, w=0.8):
    box((x, y, z), (w, 0.26, 0.2), PINK, bevel=0.05)
    for i in range(4):
        sphere((x - w / 2 + 0.12 + i * (w - 0.24) / 3, y, z + 0.16), 0.09, [PINK2, LAV, WHITE, CORAL][i % 4])

def steps(y, w=1.3):
    box((0, y - 0.25, 0.08), (w, 0.5, 0.16), STONE, bevel=0.05)
    box((0, y - 0.6, 0.04), (w + 0.2, 0.4, 0.08), STONE, bevel=0.04)

def sign(y, z, col, w=1.1):
    box((0, y, z), (w, 0.1, 0.36), WHITE, bevel=0.05)
    box((0, y - 0.05, z), (w - 0.14, 0.04, 0.24), col, bevel=0.02)

def scallops(r, z, n, col, s=0.42):
    for i in range(n):
        a = 2 * math.pi * i / n
        sphere((math.cos(a) * r, math.sin(a) * r, z), (s, s, s * 0.55), col, seg=14, rings=8)

# 1. Vocabulary: the Word House, a round cottage like the picture
def b_vocab():
    g = Group()
    cyl((0, 0, 1.2), 2.2, 2.4, CREAM, v=40, bevel=0.15)
    cyl((0, 0, 3.0), 2.75, 1.8, PINK, v=40, r2=0.5, bevel=0.1)
    scallops(2.55, 2.25, 18, PINK2)
    scallops(1.75, 3.0, 13, PINK, 0.36)
    sphere((0, 0, 3.95), (0.55, 0.55, 0.4), PINK2)
    box((1.0, 0.6, 3.6), (0.5, 0.5, 1.0), CREAM, bevel=0.06); box((1.0, 0.6, 4.15), (0.66, 0.66, 0.2), HOTPINK, bevel=0.06)
    door(-2.2)
    sphere((0, -2.32, 0.9), (0.13, 0.05, 0.11), PINK2)  # heart-ish
    for s in (-1, 1):
        round_window(s * 1.25, -1.82, 1.35, rz=-s * 0.6)
        g2 = flowerbox(s * 1.3, -1.95, 0.85, 0.75)
    steps(-2.3)
    return g.done("bld_vocab", (*BLD["vocab"], 0), facing(BLD["vocab"]))

# 2. Grammar: the Workshop, mint with a lavender roof and a gear
def b_grammar():
    g = Group()
    box((0, 0, 1.2), (3.4, 2.8, 2.4), MINT, bevel=0.14)
    gable((0, 0, 2.35), 4.0, 3.4, 1.6, LAV)
    box((0, -1.42, 2.9), (0.9, 0.1, 0.9), MINT2, bevel=0.06)
    torus((0, -1.5, 2.9), 0.3, 0.09, GOLD, rot=(math.pi / 2, 0, 0), mn=8)
    for i in range(8):
        a = i * math.pi / 4
        box((math.cos(a) * 0.42, -1.5, 2.9 + math.sin(a) * 0.42), (0.14, 0.12, 0.14), GOLD, rot=(0, -a, 0), bevel=0.03)
    door(-1.45, col="#7c6ae6")
    for s in (-1, 1):
        box((s * 1.1, -1.42, 1.4), (0.75, 0.1, 0.75), BROWN, bevel=0.04)
        box((s * 1.1, -1.46, 1.4), (0.6, 0.1, 0.6), M(GLOW, 0.6), bevel=0.02)
        flowerbox(s * 1.1, -1.55, 0.9, 0.8)
    box((-1.2, 0.5, 3.0), (0.4, 0.4, 1.2), CREAM, bevel=0.05)
    steps(-1.5)
    return g.done("bld_grammar", (*BLD["grammar"], 0), facing(BLD["grammar"]))

# 3. Reading: the Book Tower, peach with a blue cone and books outside
def b_reading():
    g = Group()
    cyl((0, 0, 2.1), 1.7, 4.2, PEACH, v=36, bevel=0.14)
    torus((0, 0, 4.25), 1.75, 0.16, BLUE, ms=36)
    cyl((0, 0, 5.4), 2.1, 2.4, BLUE, v=36, r2=0.08, bevel=0.06)
    sphere((0, 0, 6.65), 0.22, GOLD)
    door(-1.68, col="#5f86e8")
    round_window(0, -1.6, 2.7, 0.3)
    round_window(0, -1.5, 3.6, 0.24)
    for s in (-1, 1): round_window(s * 1.05, -1.25, 2.0, 0.26, rz=-s * 0.7)
    cols = [PINK, BLUE, GOLD, MINT, LAV, CORAL]
    for i in range(5):
        box((1.9 + 0.05 * (i % 2), -1.0, 0.1 + i * 0.18), (0.75 - i * 0.06, 0.55, 0.16), cols[i], rot=(0, 0, 0.2 * (i % 3 - 1)), bevel=0.03)
    box((-1.95, -0.9, 0.42), (0.18, 0.6, 0.84), PINK, bevel=0.03, rot=(0, 0.25, 0))
    box((-2.2, -0.9, 0.38), (0.18, 0.55, 0.76), GOLD, bevel=0.03)
    steps(-1.7, 1.2)
    return g.done("bld_reading", (*BLD["reading"], 0), facing(BLD["reading"]))

# 4. Speaking: the Chat Cafe, butter yellow with a striped awning and a speech bubble
def b_speaking():
    g = Group()
    box((0, 0, 1.15), (3.4, 2.8, 2.3), YELLOW, bevel=0.14)
    box((0, 0, 2.45), (3.7, 3.1, 0.32), CORAL, bevel=0.1)
    for i in range(7):
        x = -1.5 + i * 0.5
        box((x, -1.85, 2.0), (0.5, 0.95, 0.06), PINK if i % 2 == 0 else WHITE, rot=(-0.45, 0, 0), bevel=0.02, seg=2)
        sphere((x, -2.3, 1.78), (0.25, 0.1, 0.12), PINK if i % 2 == 0 else WHITE)
    door(-1.45, col=CORAL)
    box((-1.15, -1.42, 1.15), (0.85, 0.1, 0.95), BROWN, bevel=0.04)
    box((-1.15, -1.46, 1.15), (0.7, 0.1, 0.8), M(GLOW, 0.6), bevel=0.02)
    box((1.15, -1.42, 1.15), (0.85, 0.1, 0.95), BROWN, bevel=0.04)
    box((1.15, -1.46, 1.15), (0.7, 0.1, 0.8), M(GLOW, 0.6), bevel=0.02)
    sphere((0, 0, 3.4), (0.85, 0.5, 0.62), WHITE)  # speech bubble on the roof
    cyl((-0.42, -0.1, 2.82), 0.2, 0.36, WHITE, v=12, r2=0.0, rot=(0, 0.55, 0))
    for i in range(3):
        for yy in (-0.46, 0.46): sphere((-0.36 + i * 0.36, yy, 3.42), 0.09, HOTPINK)
    for s in (-1, 1):  # little table + chairs
        x = s * 2.4
        cyl((x, -1.9, 0.4), 0.06, 0.8, BROWN, v=8)
        cyl((x, -1.9, 0.82), 0.45, 0.08, WHITE, v=20, bevel=0.03)
        cyl((x, -1.9, 1.75), 0.03, 1.8, BROWN, v=6)
        cyl((x, -1.9, 2.45), 0.75, 0.4, PINK if s < 0 else MINT, v=12, r2=0.05)
    steps(-1.5)
    return g.done("bld_speaking", (*BLD["speaking"], 0), facing(BLD["speaking"]))

# 5. Word boards: a Market stall with a big board of coloured squares
def b_boards():
    g = Group()
    box((0, 0, 0.55), (2.8, 1.2, 1.1), WOOD, bevel=0.08)
    box((0, -0.05, 1.12), (3.0, 1.4, 0.12), "#e9b07e", bevel=0.04)
    for x in (-1.35, 1.35):
        for y in (-0.6, 0.6): cyl((x, y, 1.5), 0.08, 3.0, BROWN, v=10)
    for i in range(8):
        x = -1.4 + i * 0.4
        box((x, -0.15, 3.05), (0.4, 1.9, 0.08), PINK if i % 2 == 0 else WHITE, rot=(0.25, 0, 0), bevel=0.02, seg=2)
        sphere((x, -1.05, 2.82), (0.2, 0.08, 0.12), PINK if i % 2 == 0 else WHITE)
    box((0, 0.62, 2.0), (2.4, 0.1, 1.5), WHITE, bevel=0.06)  # the word board
    cols = [PINK, BLUE, GOLD, MINT, LAV, CORAL, PINK2, MINT2]
    for r_ in range(3):
        for c in range(4):
            box((-0.84 + c * 0.56, 0.56, 1.55 + r_ * 0.45), (0.46, 0.06, 0.36), cols[(r_ * 4 + c) % 8], bevel=0.03)
    for i, col in enumerate([CORAL, GOLD, MINT2, PINK]):  # crates of fruit
        x = -1.0 + i * 0.66
        box((x, -0.25, 1.3), (0.56, 0.5, 0.26), "#c98a5c", bevel=0.03)
        for j in range(3): sphere((x - 0.15 + j * 0.15, -0.25, 1.48), 0.1, col)
    return g.done("bld_boards", (*BLD["boards"], 0), facing(BLD["boards"]))

# ---------- Geography island buildings (same five spots) ----------
def flag(x, y, z, cols, h=1.2, w=0.6):
    cyl((x, y, z + h / 2), 0.035, h, WHITE, v=8)
    sphere((x, y, z + h + 0.03), 0.06, GOLD)
    for i, c in enumerate(cols):
        box((x + w / 2 + 0.03, y, z + h - 0.06 - i * (0.36 / len(cols)) ), (w, 0.04, 0.36 / len(cols)), c, bevel=0.0)

def g_pres():  # Presidents' Hall: white, columns, cobalt roof, a flag
    g = Group()
    box((0, 0.2, 1.2), (4.0, 2.6, 2.4), WHITE, bevel=0.12)
    box((0, -1.25, 0.12), (3.2, 0.9, 0.24), STONE, bevel=0.05)
    for i in range(6):
        cyl((-1.5 + i * 0.6, -1.4, 1.25), 0.15, 2.1, CREAM, v=14)
    box((0, -1.3, 2.4), (3.6, 0.9, 0.2), CREAM, bevel=0.05)
    gable((0, -1.3, 2.5), 3.4, 0.95, 0.7, COBALT)
    box((0, 0.2, 2.5), (4.2, 2.8, 0.26), COBALT, bevel=0.08)
    door(-1.12, col=COBALT, frame=CREAM)
    for s in (-1, 1):
        box((s * 1.4, -1.12, 1.4), (0.6, 0.1, 0.8), CREAM, bevel=0.03); box((s * 1.4, -1.16, 1.4), (0.46, 0.1, 0.66), M(GLOW, 0.6), bevel=0.02)
    flag(0.0, 0.4, 2.6, ["#e0245e", WHITE, "#e0245e", WHITE], 1.6, 0.8)
    box((0.42, 0.37, 4.0), (0.32, 0.05, 0.2), COBALT, bevel=0.0)
    return g.done("bld_pres", (*BLD["pres"], 0), facing(BLD["pres"]))

def g_capus():  # the Capitol: cream with a big white dome
    g = Group()
    box((0, 0, 0.9), (4.2, 2.4, 1.8), CREAM, bevel=0.12)
    box((0, -1.1, 0.12), (2.0, 0.9, 0.24), STONE, bevel=0.05)
    for i in range(4): cyl((-0.75 + i * 0.5, -1.25, 0.95), 0.13, 1.6, WHITE, v=12)
    gable((0, -1.15, 1.75), 2.3, 0.7, 0.5, WHITE)
    cyl((0, 0, 2.2), 1.05, 0.8, WHITE, v=32, bevel=0.05)
    sphere((0, 0, 2.6), (1.1, 1.1, 1.0), WHITE, seg=28, rings=14)
    cyl((0, 0, 3.75), 0.2, 0.5, WHITE, v=12); sphere((0, 0, 4.1), 0.2, GOLD)
    door(-1.22, w=0.7, h=1.1, col=VIOLET, frame=WHITE)
    for s in (-1, 1):
        for xx in (1.3, 1.8):
            box((s * xx, -1.22, 1.0), (0.32, 0.1, 0.6), M(GLOW, 0.6), bevel=0.02)
    return g.done("bld_capus", (*BLD["capus"], 0), facing(BLD["capus"]))

def g_capeu():  # a little castle: lavender walls, two round towers with pink cones
    g = Group()
    box((0, 0, 1.1), (3.0, 2.2, 2.2), LAV, bevel=0.1)
    for i in range(6): box((-1.25 + i * 0.5, -1.1, 2.35), (0.3, 0.3, 0.3), LAV, bevel=0.04)
    for s in (-1, 1):
        cyl((s * 1.65, -0.6, 1.6), 0.75, 3.2, LAV2, v=24, bevel=0.06)
        cyl((s * 1.65, -0.6, 3.75), 0.95, 1.4, PINK, v=24, r2=0.05, bevel=0.04)
        flag(s * 1.65, -0.6, 4.35, [MARI], 0.6, 0.4)
        round_window(s * 1.65, -1.33, 2.2, 0.22)
    door(-1.12, col=BROWN, frame=STONE)
    return g.done("bld_capeu", (*BLD["capeu"], 0), facing(BLD["capeu"]))

def g_flags():  # the Flag Tower: teal tower with papel picado bunting and flags all around
    g = Group()
    cyl((0, 0, 2.0), 1.6, 4.0, TEAL, v=32, bevel=0.12)
    cyl((0, 0, 4.2), 1.9, 0.4, MARI, v=32, bevel=0.08)
    cyl((0, 0, 5.0), 1.5, 1.3, PINK, v=32, r2=0.1, bevel=0.05)
    cols = [["#e0245e", WHITE], [COBALT, MARI], ["#16a34a", WHITE, "#e0245e"], [MARI, "#e0245e"], [WHITE, COBALT], ["#16a34a", MARI]]
    for i in range(6):
        a = i * 2 * math.pi / 6 + 0.5
        flag(math.cos(a) * 1.95, math.sin(a) * 1.95, 4.35, cols[i], 0.9, 0.5)
    pp = [PINK, MARI, TEAL, COBALT, ORANGE if 'ORANGE' in globals() else CORAL, VIOLET]
    for i in range(14):  # bunting
        a = i * 2 * math.pi / 14
        box((math.cos(a) * 1.66, math.sin(a) * 1.66, 3.45), (0.32, 0.05, 0.36), pp[i % 6], rot=(0, 0, a + math.pi / 2), bevel=0.0)
    door(-1.6, col=MARI, frame=WHITE)
    round_window(0, -1.55, 2.6, 0.3)
    return g.done("bld_flags", (*BLD["flags"], 0), facing(BLD["flags"]))

def g_looks():  # Look-alike flags: a kiosk with two nearly matching flags
    g = Group()
    box((0, 0, 0.55), (2.6, 1.2, 1.1), VIOLET, bevel=0.08)
    box((0, -0.05, 1.12), (2.8, 1.4, 0.12), "#9b78ff", bevel=0.04)
    for x in (-1.25, 1.25):
        for y in (-0.55, 0.55): cyl((x, y, 1.6), 0.07, 2.2, WHITE, v=10)
    for i in range(7):
        x = -1.2 + i * 0.4
        box((x, -0.1, 2.75), (0.4, 1.6, 0.08), MARI if i % 2 == 0 else WHITE, rot=(0.25, 0, 0), bevel=0.02, seg=2)
    flag(-0.6, 0.3, 1.2, ["#e0245e", WHITE, "#e0245e"], 1.4, 0.7)
    flag(0.5, 0.3, 1.2, ["#c8102e", WHITE, "#c8102e"], 1.4, 0.7)
    return g.done("bld_looks", (*BLD["looks"], 0), facing(BLD["looks"]))

if GEO:
    bld = [g_pres(), g_capus(), g_capeu(), g_flags(), g_looks()]
else:
    bld = [b_vocab(), b_grammar(), b_reading(), b_speaking(), b_boards()]
for k in BLD:
    d = door_at(k); empty("door_" + k, (d[0], d[1], 0))

# ---------- paths: a sandy plaza and winding sandy paths with stepping stones ----------
segs = []
g = Group()
cyl((0, 0, 0.02), 2.8, 0.08, SAND, v=40); top_plaza = None
for k in BLD:
    d = door_at(k, 0.3); L = math.hypot(*d); n = int(L / 0.45)
    ux, uy = d[0] / L, d[1] / L; px, py = -uy, ux
    prev = (0, 0)
    for i in range(n + 1):
        t = i / n; w = math.sin(t * math.pi * 1.5) * 0.5 * (1 - t)
        x, y = d[0] * t + px * w, d[1] * t + py * w
        cyl((x, y, 0.02), 0.72, 0.08, SAND, v=18)
        if i % 3 == 1 and t > 0.3: cyl((x + px * 0.1, y + py * 0.1, 0.07), 0.24, 0.06, STONE, v=14, bevel=0.02)
        segs.append((prev, (x, y))); prev = (x, y)
prev = (0, 0)  # a path down to the dock
for i in range(1, 22):
    t = i / 21; x, y = 2.0 * t + math.sin(t * 3.0) * 0.6 * (1 - t), -11.0 * t
    cyl((x, y, 0.02), 0.7, 0.08, SAND, v=18); segs.append((prev, (x, y))); prev = (x, y)
for a in range(5):
    t = a * 2 * math.pi / 5 + 0.3
    cyl((math.cos(t) * 1.6, math.sin(t) * 1.6, 0.07), 0.3, 0.06, STONE, v=14, bevel=0.02)
paths = g.done("paths")

def d_seg(p, a, b):
    ax, ay = a; bx, by = b; dx, dy = bx - ax, by - ay; L2 = dx * dx + dy * dy or 1e-9
    t = max(0, min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / L2))
    return math.hypot(p[0] - ax - t * dx, p[1] - ay - t * dy)

DOCK = ((2.0, -11.2), (2.0, -16.2))
def free(p, m=0.0):
    if math.hypot(*p) > R_ISLAND - 1.0 - m: return False
    if math.hypot(*p) < 3.2 + m: return False
    for k, b in BLD.items():
        if math.hypot(p[0] - b[0], p[1] - b[1]) < 3.0 + m: return False
    for a, b in segs:
        if d_seg(p, a, b) < 0.95 + m: return False
    if d_seg(p, DOCK[0], DOCK[1]) < 1.6 + m: return False
    return True

# ---------- trees, bushes, flowers, rocks ----------
colliders = []
def tree(p, col, s=1.0):
    g = Group()
    cyl((0, 0, 0.9 * s), 0.22 * s, 1.8 * s, BROWN, v=10, r2=0.14 * s)
    blobs = [(0, 0, 2.3, 1.0), (0.6, 0.2, 2.0, 0.7), (-0.6, -0.1, 2.05, 0.72), (0.1, 0.55, 2.1, 0.7), (0.0, -0.55, 2.0, 0.7), (0.15, 0.1, 2.9, 0.72)]
    for x, y, z, r in blobs: sphere((x * s, y * s, z * s), r * s, col, seg=16, rings=10)
    for i in range(5):
        a = random.uniform(0, 6.28); zz = random.uniform(1.9, 2.8)
        sphere((math.cos(a) * 0.95 * s, math.sin(a) * 0.95 * s, zz * s), (0.16 * s, 0.16 * s, 0.07 * s), WHITE, seg=10, rings=6,
               rot=(math.pi / 2, 0, a + math.pi / 2))
    colliders.append((p[0], p[1], 0.55 * s))
    return g.done("tree", (p[0], p[1], 0), random.uniform(0, 6.28))

TREES = [(-10.3, 4.6, PINK), (-3.2, 10.2, MINT), (3.4, 10.4, PINK), (10.2, 6.4, MINT), (10.6, 0.6, PINK), (-10.6, -0.4, MINT),
         (-9.6, -7.6, PINK), (9.2, -8.6, MINT), (-4.6, -10.4, MINT), (-2.8, 5.0, PINK), (3.0, 4.9, MINT), (-3.6, -6.4, PINK), (4.4, -7.2, PINK)]
def palm(p, s=1.0):
    g = Group()
    for i in range(6):  # a gently bent trunk
        cyl((0.07 * i * i * s * 0.1, 0, (0.25 + i * 0.5) * s), (0.2 - i * 0.015) * s, 0.55 * s, "#c9935f", v=10, r2=(0.18 - i * 0.015) * s, bevel=0.02)
    tx = 0.07 * 25 * s * 0.1
    for i in range(7):
        a = i * 2 * math.pi / 7
        sphere((tx + math.cos(a) * 0.9 * s, math.sin(a) * 0.9 * s, 3.05 * s), (1.0 * s, 0.32 * s, 0.09 * s), "#3fae5a", seg=12, rings=6, rot=(0, 0.35, a))
    for i in range(3): sphere((tx + 0.12 * math.cos(i * 2.1), 0.12 * math.sin(i * 2.1), 2.95 * s), 0.13 * s, "#8a5a2b")
    colliders.append((p[0], p[1], 0.45 * s))
    return g.done("tree", (p[0], p[1], 0), random.uniform(0, 6.28))
def cactus(p, s=1.0):
    g = Group()
    cyl((0, 0, 0.75 * s), 0.28 * s, 1.5 * s, "#4fb26a", v=12, bevel=0.1)
    sphere((0, 0, 1.5 * s), 0.28 * s, "#4fb26a")
    for sd in (-1, 1):
        cyl((sd * 0.45 * s, 0, 0.95 * s), 0.16 * s, 0.6 * s, "#4fb26a", v=10, bevel=0.06)
        cyl((sd * 0.3 * s, 0, 0.7 * s), 0.14 * s, 0.4 * s, "#4fb26a", v=10, rot=(0, math.pi / 2, 0))
        sphere((sd * 0.45 * s, 0, 1.25 * s), 0.16 * s, "#4fb26a")
    sphere((0, 0, 1.8 * s), 0.12 * s, PINK)
    colliders.append((p[0], p[1], 0.45 * s))
    return g.done("tree", (p[0], p[1], 0), random.uniform(0, 6.28))
if GEO:
    trees = [(palm if i % 3 else cactus)((x, y), random.uniform(0.85, 1.1)) for i, (x, y, c) in enumerate(TREES)]
else:
    trees = [tree((x, y), c, random.uniform(0.85, 1.1)) for x, y, c in TREES]

g = Group()
placed = 0
for i in range(900):
    p = (random.uniform(-12, 12), random.uniform(-12, 12))
    rr = math.hypot(*p)
    if rr < R_ISLAND - 2.6 or not free(p): continue
    if any(math.hypot(p[0] - t[0], p[1] - t[1]) < 1.3 for t in TREES): continue
    s = random.uniform(0.35, 0.6); col = random.choice([GRASS2, MINT2, "#9ad48a"])
    for j in range(3):
        sphere((p[0] + (j - 1) * s * 0.8, p[1] + random.uniform(-0.2, 0.2), s * 0.55), (s, s, s * 0.8), col, seg=12, rings=8)
    placed += 1
    if placed > 26: break
bushes = g.done("bushes")

g = Group()
FL = [PINK2, WHITE, LAV, CORAL, "#ffb3d1"]
nf = 0
for i in range(3000):
    p = (random.uniform(-12, 12), random.uniform(-12, 12))
    if not free(p, -0.4): continue
    c = random.choice(FL); s = random.uniform(0.11, 0.16)
    for k in range(5):
        a = k * 2 * math.pi / 5
        sphere((p[0] + math.cos(a) * s, p[1] + math.sin(a) * s, 0.12), (s * 0.8, s * 0.8, s * 0.4), c, seg=8, rings=5)
    sphere((p[0], p[1], 0.15), s * 0.55, GOLD, seg=8, rings=5)
    nf += 1
    if nf > 70: break
flowers = g.done("flowers")

g = Group()
ng = 0
for i in range(3000):
    p = (random.uniform(-12, 12), random.uniform(-12, 12))
    if not free(p, -0.5): continue
    for k in range(3):
        box((p[0] + (k - 1) * 0.09, p[1], 0.12), (0.06, 0.06, 0.24 + 0.08 * (k == 1)), GRASS2, rot=(0, (k - 1) * 0.35, 0), bevel=0.02, seg=2)
    ng += 1
    if ng > 60: break
tufts = g.done("tufts")

g = Group()
for (x, y, s) in [(11.4, -4.6, 0.8), (12.0, -3.6, 0.55), (-11.6, 2.4, 0.7), (-12.2, 3.4, 0.45), (0.4, -12.4, 0.6), (4.0, -12.3, 0.7), (-7.0, 10.6, 0.6)]:
    sphere((x, y, -0.15), (s * 1.2, s, s * 0.8), ROCK, seg=14, rings=10)
rocks = g.done("rocks")

# ---------- dock ----------
g = Group()
for i in range(9):
    y = -11.0 - i * 0.6
    box((2.0, y, -0.05), (1.8, 0.52, 0.14), WOOD, bevel=0.04)
for y in (-11.2, -13.6, -16.0):
    for x in (1.05, 2.95):
        cyl((x, y, -0.3), 0.14, 1.6, BROWN, v=10)
        sphere((x, y, 0.5), 0.15, BROWN)
dock = g.done("dock")

# ---------- far islands and clouds ----------
def far_island(p, s, name):
    g = Group()
    o = cyl((0, 0, -0.2), 3.0, 0.5, GRASS, v=40, bevel=0.15); wobble(o)
    o = cyl((0, 0, -1.2), 2.9, 1.6, CLIFF, v=40, r2=1.8); wobble(o)
    for x, y, c in [(-1.0, 0.4, PINK), (0.9, -0.2, MINT), (0.1, 1.2, PINK)]:
        for xx, yy, zz, r in [(0, 0, 1.6, 0.85), (0.5, 0.2, 1.4, 0.6), (-0.5, -0.1, 1.45, 0.6)]:
            sphere((x + xx, y + yy, zz), r, c, seg=12, rings=8)
        cyl((x, y, 0.6), 0.16, 1.2, BROWN, v=8)
    o = g.done(name, (p[0], p[1], 0), 0); o.scale = (s, s, s); return o
far_island((-24, 14), 1.3, "far1"); far_island((26, 20), 1.0, "far2"); far_island((30, -6), 0.8, "far3")

def cloud(name, p, s):
    g = Group()
    for x, y, z, r in [(0, 0, 0, 1.4), (1.3, 0, -0.3, 1.0), (-1.3, 0, -0.35, 1.0), (0.6, 0.3, 0.5, 1.0), (-0.5, -0.2, 0.4, 0.9)]:
        sphere((x, y, z), (r, r * 0.8, r * 0.85), WHITE, seg=14, rings=9)
    o = g.done(name, p, 0); o.scale = (s, s, s); return o
cloud("cloud1", (-16, 22, 11), 1.6); cloud("cloud2", (14, 30, 14), 2.0); cloud("cloud3", (22, 8, 9), 1.2); cloud("cloud4", (-26, -4, 10), 1.4)

# ---------- the bunny (companion), like art/cozy/bunny.png ----------
BUN, BELLY, BUN2, EYE, SCARF = "#fde3cf", "#fff1e4", "#f6a5bb", "#3b2420", "#d63a6e"
def bunny():
    g = Group()
    # body (pear shaped) with a lighter tummy, feet with pink pads, a fluffy tail
    sphere((0, 0, 0.3), (0.27, 0.25, 0.3), BUN)
    sphere((0, -0.17, 0.27), (0.17, 0.1, 0.19), BELLY)
    for s in (-1, 1):
        sphere((s * 0.12, -0.07, 0.05), (0.11, 0.14, 0.07), BUN)
        sphere((s * 0.12, -0.2, 0.06), (0.04, 0.015, 0.03), BUN2)
    sphere((0, 0.25, 0.22), 0.09, WHITE)
    sphere((-0.26, -0.08, 0.36), (0.075, 0.075, 0.13), BUN, rot=(0, -0.35, 0))  # left arm down
    # the big round head
    sphere((0, 0, 0.88), (0.42, 0.37, 0.36), BUN, seg=28, rings=16)
    for s in (-1, 1):
        sphere((s * 0.15, -0.335, 0.86), (0.072, 0.03, 0.085), EYE)              # big shiny eyes
        sphere((s * 0.15 + 0.025, -0.36, 0.895), (0.026, 0.01, 0.026), WHITE)
        sphere((s * 0.15 - 0.022, -0.36, 0.83), (0.012, 0.006, 0.012), WHITE)
        sphere((s * 0.235, -0.27, 0.75), (0.068, 0.025, 0.042), BUN2)                 # pink cheeks
    sphere((0, -0.355, 0.8), (0.036, 0.02, 0.026), HOTPINK)                       # nose
    for i, x in enumerate((-0.033, -0.012, 0.012, 0.033)):                         # little "w" mouth
        sphere((x, -0.352, 0.762), (0.013, 0.006, 0.0045), EYE, seg=8, rings=5, rot=(0, (0.75 if i % 2 else -0.75), 0))
    # raspberry scarf with white polka dots and a hanging end
    torus((0, 0, 0.56), 0.26, 0.085, SCARF, ms=28, mn=10)
    sphere((0.13, -0.26, 0.4), (0.1, 0.05, 0.19), SCARF, rot=(0, 0.25, 0))
    for i in range(11):
        a = i * 2 * math.pi / 11 + 0.2
        sphere((math.cos(a) * 0.33, math.sin(a) * 0.33, 0.56 + 0.04 * ((i % 2) * 2 - 1)), 0.024, WHITE, seg=8, rings=5)
    for (x, z) in ((0.12, 0.46), (0.16, 0.37), (0.11, 0.3)):
        sphere((x, -0.305, z), 0.02, WHITE, seg=8, rings=5)
    body = g.done("pet_body")
    ears = []
    for s, nm in ((-1, "pet_earL"), (1, "pet_earR")):
        g = Group()
        sphere((0, 0, 0.23), (0.11, 0.07, 0.26), BUN)
        sphere((0, -0.05, 0.23), (0.068, 0.03, 0.19), BUN2)
        ears.append(g.done(nm, (s * 0.17, 0.0, 1.14), 0)); ears[-1].rotation_euler = (0, s * 0.15, 0)
    g = Group()  # right arm, waving (pivot at the shoulder)
    sphere((0.07, 0, 0.1), (0.075, 0.075, 0.14), BUN, rot=(0, 0.6, 0))
    sphere((0.13, -0.068, 0.17), (0.035, 0.01, 0.03), BUN2)
    arm = g.done("pet_arm", (0.25, -0.05, 0.47), 0)
    root = empty("pet", (1.2, -4.0, 0)); root.scale = (1.3, 1.3, 1.3)
    for o in [body, arm] + ears: o.parent = root
    return root

# ---------- the parrot (Geography companion), like art/parrot.png ----------
def parrot():
    GR, YE, OR, TE, BL = "#1fa34a", "#ffc300", "#ff7a1a", "#00837d", "#2b59ff"
    g = Group()
    sphere((0, 0, 0.42), (0.28, 0.26, 0.36), GR)
    sphere((0, -0.17, 0.52), (0.22, 0.1, 0.1), YE)
    sphere((0, -0.15, 0.3), (0.21, 0.11, 0.17), TE)
    for k in range(5):
        a = k * 2 * math.pi / 5
        sphere((math.cos(a) * 0.035, -0.255, 0.3 + math.sin(a) * 0.035), (0.03, 0.01, 0.03), WHITE, seg=8, rings=5)
    sphere((0, 0, 0.95), (0.31, 0.3, 0.3), GR, seg=24, rings=14)
    for sd in (-1, 1):
        sphere((sd * 0.14, -0.24, 1.0), (0.1, 0.04, 0.11), WHITE)
        sphere((sd * 0.14, -0.275, 1.0), (0.05, 0.02, 0.055), "#2a0a2e")
        sphere((sd * 0.155, -0.29, 1.02), (0.015, 0.006, 0.015), WHITE, seg=8, rings=5)
        sphere((sd * 0.1, -0.06, 0.03), (0.06, 0.1, 0.04), OR)
    sphere((0, -0.31, 0.88), (0.11, 0.14, 0.1), YE, rot=(0.5, 0, 0))
    sphere((0, -0.27, 0.8), (0.08, 0.07, 0.05), OR)
    sphere((0, 0.32, 0.2), (0.1, 0.28, 0.06), BL, rot=(0.9, 0, 0))
    body = g.done("pet_body")
    wings = []
    for sd, nm in ((-1, "pet_earL"), (1, "pet_earR")):
        g = Group()
        sphere((sd * 0.05, 0.02, -0.16), (0.08, 0.2, 0.26), TE)
        sphere((sd * 0.06, 0.08, -0.32), (0.06, 0.12, 0.12), BL)
        wings.append(g.done(nm, (sd * 0.27, 0.0, 0.66), 0))
    g = Group()
    for i, a in enumerate((-0.5, 0.0, 0.5)):
        sphere((math.sin(a) * 0.08, 0.06, 0.14), (0.06, 0.06, 0.18), OR, rot=(-0.5, a, 0))
    crest = g.done("pet_arm", (0, 0.02, 1.2), 0)
    root = empty("pet", (1.2, -4.0, 0)); root.scale = (1.3, 1.3, 1.3)
    for o in [body, crest] + wings: o.parent = root
    return root
parrot() if GEO else bunny()

# ---------- the Ecocat: a white sailing catamaran with a blue canopy (both islands) ----------
BOAT_AT = (5.2, -14.4)
def boat():
    g = Group()
    NAVY, RED, WIN = "#1f4fa8", "#e0453a", "#2a3350"
    for sd in (-1, 1):
        sphere((sd * 1.35, 0, -0.78), (0.48, 3.3, 0.5), WHITE, seg=24, rings=12)
        box((sd * 1.35, 0, -0.5), (0.7, 5.0, 0.3), WHITE, bevel=0.12)
        box((sd * 1.66, 0, -0.55), (0.04, 4.6, 0.05), NAVY, bevel=0.0)
    box((0, 0.3, -0.25), (3.4, 4.4, 0.24), WHITE, bevel=0.08)           # deck
    box((0, 0.9, 0.2), (2.4, 2.2, 0.7), WHITE, bevel=0.12)              # cabin
    for sd in (-1, 1):
        box((sd * 1.21, 0.9, 0.25), (0.04, 1.8, 0.24), WIN, bevel=0.0)
    box((0, -0.21, 0.25), (1.9, 0.04, 0.24), WIN, bevel=0.0)
    for x in (-0.55, 0.55): box((x, -1.3, -0.07), (0.9, 1.1, 0.14), RED, bevel=0.05)  # red sun pads
    for x in (-1.1, 1.1):
        for y in (0.1, 1.8): cyl((x, y, 0.95), 0.035, 1.5, WHITE, v=8)
    box((0, 0.95, 1.72), (2.5, 2.0, 0.08), NAVY, bevel=0.03)            # blue canopy
    box((0, -0.06, 1.88), (2.5, 0.06, 0.4), NAVY, bevel=0.02)           # its sign
    bpy.ops.object.text_add(location=(0, -0.1, 1.88), rotation=(math.pi / 2, 0, 0))
    t = bpy.context.active_object; t.data.body = "ECO CAT"; t.data.size = 0.3; t.data.extrude = 0.015
    t.data.align_x = "CENTER"; t.data.align_y = "CENTER"
    bpy.ops.object.convert(target="MESH"); t.data.materials.clear(); t.data.materials.append(M(WHITE))
    cyl((0, -0.4, 3.4), 0.07, 6.6, WHITE, v=10)                         # mast
    cyl((0, 0.7, 1.15), 0.12, 2.2, NAVY, v=10, rot=(math.pi / 2, 0, 0)) # furled main sail
    bm = bmesh.new()                                                     # the jib sail
    v = [bm.verts.new(q) for q in ((0, -0.45, 6.5), (0, -3.4, 0.0), (0, -0.45, 0.5))]
    bm.faces.new(v); me = bpy.data.meshes.new("jib"); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new("jib", me); bpy.context.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o
    md = o.modifiers.new("s", "SOLIDIFY"); md.thickness = 0.04; bpy.ops.object.modifier_apply(modifier=md.name)
    o.data.materials.append(M(WHITE)); o.rotation_euler = (0, 0, 0.0); o.location = (0.12, 0, 0)
    L = math.hypot(2.95, 6.5); a = math.atan2(2.95, 6.5)
    cyl((0.12, -0.45 - 2.95 / 2, 0.0 + 6.5 / 2), 0.05, L, NAVY, v=8, rot=(-a, 0, 0))   # blue edge
    return g.done("boat", (*BOAT_AT, 0), 0)
boat()

# ---------- the player: a little chibi girl (English) or boy (Geography) ----------
SKIN, HAIR, DRESS, SHOE = "#f5cfb0", "#4a2c2a", "#ff8fb6", "#7a4a8f"
def player():
    g = Group()
    sphere((0, 0, 1.08), (0.34, 0.32, 0.33), SKIN)
    sphere((0, 0.07, 1.14), (0.37, 0.35, 0.36), HAIR)
    sphere((0, -0.16, 1.33), (0.3, 0.16, 0.12), HAIR)
    for s in (-1, 1):
        sphere((s * 0.36, 0.05, 1.2), 0.13, HAIR)
        sphere((s * 0.33, 0.02, 1.2), 0.06, HOTPINK)
        sphere((s * 0.12, -0.31, 1.03), (0.045, 0.02, 0.06), EYE)
        sphere((s * 0.11, -0.325, 1.055), (0.014, 0.008, 0.014), WHITE)
        sphere((s * 0.2, -0.27, 0.95), (0.055, 0.02, 0.035), BUN2)
        sphere((s * 0.27, -0.02, 0.6), (0.07, 0.07, 0.15), SKIN, rot=(0, s * 0.4, 0))
        cyl((s * 0.1, 0, 0.17), 0.065, 0.3, SKIN, v=10)
        sphere((s * 0.1, -0.04, 0.04), (0.08, 0.12, 0.06), SHOE)
    cyl((0, 0, 0.5), 0.33, 0.55, DRESS, v=24, r2=0.17, bevel=0.04)
    sphere((0, 0, 0.77), (0.18, 0.16, 0.08), DRESS)
    torus((0, 0, 0.27), 0.31, 0.04, WHITE, ms=24, mn=6)
    return g.done("player_body")
def boy():
    g = Group()
    sphere((0, 0, 1.08), (0.34, 0.32, 0.33), SKIN)
    sphere((0, 0.06, 1.17), (0.36, 0.34, 0.3), HAIR)
    sphere((0, -0.17, 1.3), (0.28, 0.14, 0.1), HAIR)
    for sd in (-1, 1):
        sphere((sd * 0.12, -0.31, 1.03), (0.045, 0.02, 0.06), EYE)
        sphere((sd * 0.11, -0.325, 1.055), (0.014, 0.008, 0.014), WHITE)
        sphere((sd * 0.34, 0.0, 1.05), (0.06, 0.05, 0.08), SKIN)
        sphere((sd * 0.28, -0.02, 0.6), (0.07, 0.07, 0.15), SKIN, rot=(0, sd * 0.4, 0))
        cyl((sd * 0.11, 0, 0.17), 0.07, 0.3, SKIN, v=10)
        sphere((sd * 0.11, -0.04, 0.04), (0.09, 0.13, 0.07), WHITE)
    cyl((0, 0, 0.6), 0.3, 0.45, TEAL, v=24, r2=0.22, bevel=0.05)
    sphere((0, 0, 0.82), (0.2, 0.17, 0.07), TEAL)
    cyl((0, 0, 0.33), 0.29, 0.18, "#2b3a8f", v=24, bevel=0.04)
    sphere((0, -0.28, 0.62), (0.07, 0.02, 0.07), MARI)
    return g.done("player_body")
pr = boy() if GEO else player(); root = empty("player", (0, -2.6, 0)); pr.parent = root

# ---------- marker above the suggested building ----------
g = Group()
cyl((0, 0, 0), 0.32, 0.5, GOLD, v=4, r2=0.0, rot=(math.pi, 0, 0))
cyl((0, 0, 0.42), 0.32, 0.34, GOLD, v=4, r2=0.0)
mk = g.done("marker", (0, 0, -20))

# ---------- unlockable meadow (English only) ----------
if not GEO:
    ISLET = (19.0, 4.0)
    BRIDGE = ((10.8, 4.0), (14.8, 4.0))  # overlap both walkable circles
    g = Group()
    wobble(cyl((0, 0, -0.25), 5.0, 0.5, GRASS, v=64, bevel=0.22), (0.02, 0.015))
    wobble(cyl((0, 0, -1.3), 3.5, 1.9, CLIFF, v=48, r2=4.85))
    wobble(cyl((0, 0, -2.7), 2.1, 1.0, CLIFF2, v=48, r2=3.6))
    for i in range(19):
        a = 2 * math.pi * i / 19
        if abs(a - math.pi) < 0.35: continue
        r = random.uniform(3.1, 4.35)
        x, y = r * math.cos(a), r * math.sin(a)
        for k in range(5):
            b = k * 2 * math.pi / 5
            sphere((x + 0.13 * math.cos(b), y + 0.13 * math.sin(b), 0.08),
                   (0.11, 0.11, 0.06), FL[i % len(FL)], seg=8, rings=5)
        sphere((x, y, 0.12), 0.08, GOLD, seg=8, rings=5)
    meadow = g.done("exp_islet", (*ISLET, 0))
    for x, y, s in [(-1.6, 2.9, 0.88), (3.0, 1.3, 1.05)]:
        o = tree((ISLET[0] + x, ISLET[1] + y), PINK, s)
        o.parent = meadow
        o.location = (x, y, 0)

    g = Group()
    span = BRIDGE[1][0] - BRIDGE[0][0]
    for i in range(11):
        box(((i + 0.5) * span / 11, 0, -0.045), (span / 11 - 0.014, 1.9, 0.15),
            WOOD if i % 2 else "#e8ae79", bevel=0.035)
    for y in (-0.88, 0.88):
        box((span / 2, y, -0.19), (span, 0.16, 0.2), BROWN)
        box((span / 2, y, 0.47), (span, 0.095, 0.1), WOOD, bevel=0.03)
        for x in (0.14, span / 2, span - 0.14):
            cyl((x, y, -0.27), 0.11, 1.8, BROWN, v=12)
            cyl((x, y, 0.57), 0.125, 0.09, CREAM, v=12)
            sphere((x, y, 0.68), 0.135, PINK, seg=12, rings=8)
    bridge = g.done("exp_bridge", (*BRIDGE[0], 0))
    for o in (meadow, bridge):
        o.hide_render = True
        o["visible"] = False  # glTF extras for loaders without node visibility support

# ---------- export ----------
bpy.ops.object.select_all(action="SELECT")
glb = os.path.join(OUT, "geo.glb" if GEO else "island.glb")
bpy.ops.export_scene.gltf(filepath=glb, export_format="GLB", export_apply=True, export_yup=True,
                          export_draco_mesh_compression_enable=(os.environ.get("NODRACO") != "1"), export_draco_mesh_compression_level=6,
                          export_materials="EXPORT", export_cameras=False, export_lights=False, export_extras=not GEO)
if not GEO:
    # Blender doesn't export hide_render to glTF. Add the optional visibility
    # extension to the JSON chunk, keeping the compressed mesh data intact.
    import struct
    with open(glb, "rb") as f:
        header = f.read(12)
        length, kind = struct.unpack("<I4s", f.read(8))
        doc = json.loads(f.read(length))
        binary = f.read()
    doc.setdefault("extensionsUsed", []).append("KHR_node_visibility")
    for node in doc["nodes"]:
        if node.get("name") in ("exp_islet", "exp_bridge"):
            node.setdefault("extensions", {})["KHR_node_visibility"] = {"visible": False}
    data = json.dumps(doc, separators=(",", ":")).encode()
    data += b" " * (-len(data) % 4)
    with open(glb, "wb") as f:
        f.write(header[:8] + struct.pack("<II4s", 20 + len(data) + len(binary), len(data), kind))
        f.write(data + binary)
def three(p): return [round(p[0], 2), round(-p[1], 2)]
layout = {
    "radius": R_ISLAND - 1.3,
    "buildings": {k: {"pos": three(BLD[k]), "door": three(door_at(k)), "r": 2.4 if k != "reading" else 2.1} for k in BLD},
    "trees": [[round(x, 2), round(-y, 2), round(r, 2)] for x, y, r in colliders],
    "dock": [three(DOCK[0]), three(DOCK[1])],
    "boat": three(BOAT_AT),
}
if not GEO:
    layout["islet"] = {"x": ISLET[0], "z": -ISLET[1], "r": 4.5, "bridge": [three(p) for p in BRIDGE]}
with open(os.path.join(HERE, "layout_geo.json" if GEO else "layout.json"), "w") as f: json.dump(layout, f, indent=1)
tris = sum(len(o.data.polygons) for o in bpy.data.objects if o.type == "MESH")
print("BUILT", glb, os.path.getsize(glb), "bytes, faces", tris, "flowers", nf, "bushes", placed)
