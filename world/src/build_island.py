# Builds the requested island and layout. The home build also exports the shared players and companions.
# Run: blender --background --factory-startup --python world/src/build_island.py
# Everything is made from simple shapes here, no outside models. Blender is Z-up; the glTF file is Y-up
# (three.js x = Blender x, three.js z = -Blender y). Fronts of buildings face Blender -Y before rotation.
import bpy, bmesh, math, random, json, os

HERE = os.path.dirname(os.path.abspath(__file__))
import sys
sys.dont_write_bytecode = True
sys.path.insert(0, HERE)
from details import Paint, bake
OUT = os.path.normpath(os.path.join(HERE, ".."))
random.seed(7)
SIDE = os.environ.get("ISLAND", "en")
HOME = SIDE == "home"
if SIDE not in ("en", "geo", "es", "home"):
    raise ValueError("ISLAND must be en, geo, es or home")
EN, GEO, ES = SIDE == "en", SIDE == "geo", SIDE == "es"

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
def _finish(o, mat, smooth=True, bevel=0.0, seg=2, angle=40):
    o.data.materials.append(M(mat) if isinstance(mat, str) else mat)
    if bevel:
        bpy.context.view_layer.objects.active = o
        md = o.modifiers.new("b", "BEVEL"); md.width = bevel; md.segments = 1 if bevel<=.031 else seg; md.limit_method = "ANGLE"
        bpy.ops.object.modifier_apply(modifier=md.name)
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
        try: o.data.set_sharp_from_angle(angle=math.radians(angle))
        except Exception: pass
    return o

def sphere(loc, sc, mat, seg=16, rings=10, rot=(0, 0, 0)):
    radius = max(sc) if isinstance(sc, (tuple,list)) else sc
    if radius < .18: seg, rings = min(seg, 9), min(rings, 6)
    elif radius < .3: seg, rings = min(seg, 12), min(rings, 8)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=rings, radius=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.scale = sc if isinstance(sc, (tuple, list)) else (sc, sc, sc)
    return _finish(o, mat, angle=80)

def cyl(loc, r, h, mat, v=24, rot=(0, 0, 0), bevel=0.0, r2=None):
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=h, location=loc, rotation=rot)
    else:
        bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=r2, depth=h, location=loc, rotation=rot)
    return _finish(bpy.context.active_object, mat, bevel=bevel)

def box(loc, size, mat, rot=(0, 0, 0), bevel=0.06, seg=2):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    return _finish(o, mat, bevel=bevel, seg=seg)

def torus(loc, R, r, mat, rot=(0, 0, 0), ms=24, mn=6):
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

def cord(points, radius, color):
    curve = bpy.data.curves.new("cord", "CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = radius
    curve.bevel_resolution = 1
    curve.use_fill_caps = True
    line = curve.splines.new("POLY")
    line.points.add(len(points) - 1)
    for pt, xyz in zip(line.points, points): pt.co = (*xyz, 1)
    o = bpy.data.objects.new("cord", curve)
    bpy.context.collection.objects.link(o)
    bpy.ops.object.select_all(action="DESELECT")
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.convert(target="MESH")
    return _finish(o, color)

def wobble(o, amp=(0.035, 0.025), freq=(3, 7)):
    for v in o.data.vertices:
        a = math.atan2(v.co.y, v.co.x)
        f = 1 + amp[0] * math.sin(freq[0] * a) + amp[1] * math.sin(freq[1] * a + 1.3)
        v.co.x *= f; v.co.y *= f

if GEO:  # Fiesta colours: marigold, teal, pink, cobalt, a warmer grass
    GRASS, GRASS2, SAND = "#b9dc7e", "#9fcf6a", "#f8dcae"
    PINK, PINK2, MINT, MINT2, LAV, LAV2, BLUE, CORAL = "#ff6fae", "#ff9cc8", "#3cc2a8", "#2aa892", "#a98bf0", "#8b6ae6", "#5b7cff", "#ff8a4c"
VIOLET, COBALT, TEAL, MARI = "#7c4dff", "#2b59ff", "#00a091", "#ffc300"
TALAVERA, CLAY, JADE, FUCHSIA = "#1b4f9c", "#d9653b", "#0f9d76", "#ed3681"
if ES:
    GRASS, GRASS2, SAND, STONE = "#a5d87e", "#75bc73", "#ffdfad", "#fff0d3"
    PINK, MINT, MINT2 = "#c093f4", "#9b72de", "#46b587"

# ---------- the island ----------
import importlib, types
village = importlib.import_module("village_" + SIDE) if not HOME and os.path.isfile(os.path.join(HERE, "village_" + SIDE + ".py")) else None
R_ISLAND = village.RADIUS if village else 13.0
if not HOME and not village:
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
if village:
    assert village.BUILDINGS.keys() == BLD.keys()
    BLD = village.BUILDINGS
def facing(p): return math.atan2(-p[0], p[1])  # rotation that turns local -Y toward the middle
def door_at(k, extra=1.0):
    p = BLD[k]; a = facing(p); d = FRONT[k] + extra
    return (p[0] + math.sin(a) * d, p[1] - math.cos(a) * d)

def door(y, w=0.9, h=1.35, col=HOTPINK, frame=BROWN, z0=0.0):
    trim = Paint()
    trim.door(y, w, h, z0, frame)
    trim.finish(M)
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
    trim = Paint()
    trim.garden(x,y-.14,z+.09)
    trim.finish(M)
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
    roof = Paint()
    roof.pavilion(0,0,2.1,2.75,.5,1.8,[PINK,"#f989b0",PINK2],40,5)
    roof.finish(M)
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
    trim = Paint()
    trim.workshop()
    trim.finish(M)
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
    trim = Paint()
    trim.pavilion(0,0,4.2,2.1,.08,2.4,[BLUE,"#6994de","#87adeb"],36,6)
    trim.finish(M)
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
        # For two on the terrace, glazed cups on saucers.
        for side in (-1,1):
            u = x+.222*side
            cyl((u,-1.9,.881),.133,.023,MINT,10)
            cyl((u,-1.9,.953),.073,.13,CREAM,10,r2=.091)
            cyl((u,-1.9,1.02),.072,.01,BROWN,10)
            torus((u+.09,-1.9,.96),.04,.016,CREAM,(math.pi/2,0,0),8,4)
        flowerbox(s*1.15,-1.54,.573)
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
    for i in range(9):
        box((.31*(i-4),-.61,.56),(.294,.046,.89),[WOOD,"#efb67d"][i%2],bevel=.015)
    for x in (-1.31,1.31):
        torus((x,-.72,1.97),.125,.037,BROWN,(math.pi/2,0,0),12,5)
        cyl((x,-.72,1.72),.153,.32,GLOW,8,bevel=.03)
        for z in (1.55,1.89): cyl((x,-.72,z),.17,.067,HOTPINK,8)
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
    for i in range(6):
        for z in (.33,2.23): cyl((-1.5+i*.6,-1.4,z),.2,.105,GOLD,10)
    box((0,-1.755,2.4),(3.5,.068,.084),COBALT,bevel=.02)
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
    trim = Paint()
    trim.capitol()
    trim.finish(M)
    return g.done("bld_capus", (*BLD["capus"], 0), facing(BLD["capus"]))

def capital_globe():
    # Tilt the desk globe towards the plaza camera. Each strip follows a
    # coastline in (latitude, west, east) rows and joins the roof mesh.
    from math import sin, cos, radians, ceil
    z, y, r = 3.56, .04, 1.22
    yaw, tilt = radians(52), radians(24)
    def point(lon, lat, radius):
        a, b = radians(lon - 16), radians(lat)
        u, v, w = radius*cos(b)*sin(a), -radius*cos(b)*cos(a), radius*sin(b)
        v, w = v*cos(tilt)+w*sin(tilt), w*cos(tilt)-v*sin(tilt)
        return (u*cos(yaw)-v*sin(yaw), y+u*sin(yaw)+v*cos(yaw), z+w)

    sphere((0,y,z), r, "#187de0", 24, 14)
    land = Paint()
    def strip(color, rows):
        for (a,l,h),(b,m,k) in zip(rows,rows[1:]):
            n = ceil(max(h-l,k-m)/13)
            for i in range(n):
                land.face(color, *(point(left+(right-left)*t/n,lat,r+.035)
                    for lat,left,right,t in [(a,l,h,i),(a,l,h,i+1),(b,m,k,i+1),(b,m,k,i)]))
    lime, jade = "#ade54d", "#55d58a"
    strip(lime, [(-35,18,23),(-24,14,34),(-10,13,40),(1,9,43),(6,9,49),
                 (10,-14,52),(14,-17,41),(24,-15,35),(34,-6,32),(37,0,12)])
    strip(lime, [(-25,44,46),(-14,47,51)])
    strip(jade, [(36,-9,0),(43,-9,8),(47,-5,24),(52,2,31),(57,9,30),
                 (62,5,31),(70,16,30)])
    strip(jade, [(37,21,25),(44,12,28),(48,8,31)])
    strip(lime, [(50,-6,1),(58,-6,-3)])
    strip(lime, [(8,77,80),(21,68,89),(31,55,110),(39,30,124),(49,24,140),
                 (60,27,152),(67,35,164),(73,65,116)])
    strip(jade, [(13,45,50),(24,39,59),(34,34,58)])
    strip(jade, [(-54,-72,-67),(-38,-74,-57),(-24,-71,-44),(-9,-79,-36),
                 (2,-80,-50),(10,-75,-63)])
    strip(lime, [(10,-88,-82),(19,-106,-90),(32,-117,-81),(46,-125,-67),
                 (58,-134,-60),(66,-158,-78),(71,-146,-114)])
    strip(jade, [(60,-47,-40),(72,-57,-22),(81,-62,-26)])
    strip(lime, [(-38,130,148),(-26,113,154),(-17,123,146),(-12,133,141)])
    land.finish(M)
    torus((0,y,z), r+.14, .054, MARI, (math.pi/2,0,yaw), ms=32, mn=4)
    for lat in (-90,90):
        cord([point(16,lat,r),point(16,lat,r+.23)],.048,GOLD)
        sphere(point(16,lat,r+.23),.088,GOLD)
    # Two map pins, Paris and Nairobi.
    for lon,lat in [(2,49),(37,-1)]:
        cord([point(lon,lat,r),point(lon,lat,r+.16)],.038,WHITE)
        sphere(point(lon,lat,r+.19),.113,"#ff395d")

def g_capeu():  # World Capitals, on the original castle foundations
    g = Group()
    box((0, 0, 1.1), (3.0, 2.2, 2.2), LAV, bevel=0.1)
    box((0,0,2.17),(3.1,2.32,.18),CREAM,bevel=.05)
    cyl((0,0,2.32),.91,.22,TEAL,20,r2=.66)
    torus((0,0,2.37),.77,.06,GOLD,ms=20,mn=4)
    capital_globe()
    for s in (-1, 1):
        x = s*1.65
        # The trim hides the cylinder edges, so leave those edges unbevelled.
        cyl((x,-.6,1.1),.75,2.2,LAV2,16)
        cyl((x,-.6,2.16),.82,.18,CREAM,16)
        cyl((x,-.6,2.45),.9,.46,PINK,20,r2=.19)
        roof = Paint()
        roof.pavilion(x,-.6,2.22,.9,.19,.46,[PINK,PINK2,"#e75ba8"],20,2)
        roof.finish(M)
        for z in (.24,2.04): cyl((x,-.6,z),.78,.09,GOLD,16)
        flag(x,-.6,2.66,[TEAL,WHITE,MARI] if s<0 else [MARI,WHITE,COBALT],.82,.55)
        round_window(x,-1.33,1.22,.29)
    door(-1.12, col=TEAL, frame=CREAM)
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
    roof = Paint()
    roof.pavilion(0,0,4.35,1.5,.1,1.3,[PINK,"#e74890",PINK2],32)
    roof.finish(M)
    for z in (.21,3.84): torus((0,0,z),1.61,.063,GOLD,ms=32)
    for s in [-1,1]: round_window(s*1.59,0,2.63,.29,s*math.pi/2)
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
    for i in range(7):
        x = (i-3)*.4
        sphere((x,-.87,2.534),(.204,.087,.117),MARI if not i%2 else WHITE)
        box((x,-.638,.57),(.223,.037,.223),MARI if i%2 else PINK,(0,math.pi/4,0),.017)
    for h in (.165,.969): box((0,-.638,h),(2.49,.078,.08),WHITE,bevel=.018)
    return g.done("bld_looks", (*BLD["looks"], 0), facing(BLD["looks"]))

# ---------- Spanish island: the pueblo around the kiosco ----------
def tiles(y, z, color, count=9):
    for i in range(count):
        x = (i - (count - 1)/2) * 0.37
        box((x, y, z), (0.34, 0.05, 0.34), WHITE, bevel=0.018)
        box((x, y-0.03, z), (0.19, 0.04, 0.19), color, (0, math.pi/4, 0), bevel=0.01)

def stucco(key, wall, trim, h):
    d = FRONT[key]
    paint = Paint()
    paint.talavera(d)
    paint.finish(M)
    box((0, 0, h/2), (3.6, 2*d, h), wall, bevel=0.13)
    box((0, 0, 0.22), (3.68, 2*d+0.08, 0.44), trim)
    box((0, 0, h), (3.9, 2*d+0.3, 0.22), WHITE)
    door(-d-0.07, col=trim, frame=WHITE)
    steps(-d)
    for s in (-1, 1):
        x = s * 1.15
        for yy, r, c in [(-d, 0.38, WHITE), (-d-0.05, 0.28, M(GLOW, 0.6))]:
            box((x, yy, 1.12), (2*r, 0.13, 0.72), c, bevel=0.025)
            cyl((x, yy, 1.48), r, 0.13, c, rot=(math.pi/2, 0, 0))
        box((x, -d-0.13, 1.24), (0.06, 0.06, 1.0), trim, bevel=0.01)
        box((x, -d-0.16, 0.72), (0.9, 0.36, 0.25), CLAY)
        for i in range(4):
            sphere((x-0.3+i*0.2, -d-0.19, 0.91), 0.14, [MARI, FUCHSIA][i%2], 10, 6)
        round_window(1.79*s, 0, 1.37, 0.45, s*math.pi/2)

def pueblo(key):
    g = Group()
    if key == "vocab":  # La Casa de Palabras, a tiled house with clay barrel tiles
        stucco(key, "#74c9ed", TALAVERA, 2.55)
        tiles(-2.23, 2.2, TALAVERA)
        gable((0, 0, 2.6), 4.1, 4.85, 1.08, CLAY)
        for s in (-1, 1):
            for i in range(-7, 8):
                cyl((i*0.28, s*1.21, 3.14), 0.115, 2.66, "#ed8450", 10, (s*1.15, 0, 0))
        cyl((0, 0, 3.71), 0.16, 4.3, CLAY, 12, (0, math.pi/2, 0))
        for x, c, letter in [(-0.48, MARI, "A"), (0.48, JADE, "B")]:
            box((x, 0, 4.06), (0.95, 0.84, 0.98), c, bevel=0.12)
            bpy.ops.object.text_add(location=(x, -0.43, 4.06), rotation=(math.pi/2, 0, 0))
            t = bpy.context.object
            t.data.body = letter
            t.data.align_x = t.data.align_y = "CENTER"
            t.data.size = 0.9
            t.data.extrude = 0.02
            bpy.ops.object.convert(target="MESH")
            _finish(t, WHITE, smooth=False)
    elif key == "grammar":  # El Taller, a stepped parapet and the workshop gear
        stucco(key, MARI, CLAY, 2.5)
        for i in range(3):
            box((0, 0, 2.66+0.33*i), (3.82-0.8*i, 3.2-i, 0.36), CLAY if i == 0 else MARI)
        cyl((0, -1.51, 3.05), 0.97, 0.44, WHITE, rot=(math.pi/2, 0, 0), bevel=0.06)
        torus((0, -1.75, 3.05), 0.46, 0.17, TALAVERA, rot=(math.pi/2, 0, 0))
        for i in range(8):
            a = i*math.pi/4
            box((0.64*math.sin(a), -1.75, 3.05+0.64*math.cos(a)), (0.24, 0.21, 0.28), TALAVERA, (0, a, 0))
        box((1.22, 0.8, 3.4), (0.6, 0.6, 1.6), CLAY)
        box((1.22, 0.8, 4.21), (0.73, 0.73, 0.19), WHITE)
    elif key == "reading":  # La Biblioteca, three giant books above the library
        stucco(key, "#ff9c74", TALAVERA, 2.6)
        tiles(-1.74, 2.19, JADE)
        for i, c in enumerate((TALAVERA, JADE, "#cf3656")):
            w, z, a = 3.92-i*0.28, 2.96+i*0.57, (i-1)*0.2
            box((0, 0, z), (w-0.16, 2.84, 0.42), CREAM, (0, 0, a))
            for s in (-1, 1):
                box((0, 0, z+s*0.21), (w, 3, 0.14), c, (0, 0, a))
            box((-w/2*math.cos(a)+0.1, -w/2*math.sin(a), z), (0.27, 3, 0.54), c, (0, 0, a), bevel=0.11)
        box((0.43, -1.42, 3.36), (0.34, 0.07, 0.94), MARI, rot=(0, 0, 0.2))
    elif key == "speaking":  # La Cafetería, a café de olla cup on the roof
        stucco(key, "#ffb6a5", JADE, 2.44)
        for i in range(9):
            x, color = (i-4)*0.43, JADE if i%2 == 0 else WHITE
            box((x, -1.96, 2.18), (0.43, 1.1, 0.1), color, (0.34, 0, 0), bevel=0.02)
            sphere((x, -2.46, 1.98), (0.22, 0.11, 0.15), color)
        cyl((0, 0, 2.62), 1.42, 0.16, JADE, bevel=0.06)
        cyl((0, 0, 3.24), 0.68, 1.14, CLAY, r2=0.96, bevel=0.12)
        torus((0, 0, 3.8), 0.91, 0.08, WHITE)
        cyl((0, 0, 3.82), 0.87, 0.03, "#643628")
        torus((0.09, 0.06, 3.84), 0.49, 0.019, "#da9c67")
        torus((-0.01, 0.11, 3.84), 0.28, 0.021, "#da9c67")
        torus((-0.91, 0, 3.3), 0.4, 0.13, CLAY, rot=(math.pi/2, 0, 0))
        for i in range(12):
            a = i*math.pi/6
            sphere((0.84*math.sin(a), 0.84*math.cos(a), 3.31), 0.12, MARI if i%2 else WHITE, 10, 6)
    else:  # El Mercado, fruit crates and a striped canopy
        box((0, 0, 0.54), (3.56, 2.24, 1.08), JADE)
        tiles(-1.13, 0.55, FUCHSIA)
        box((0, 0, 1.13), (3.77, 2.43, 0.16), WOOD)
        for s in (-1, 1):
            for y in (-0.97, 0.97): cyl((s*1.65, y, 1.88), 0.09, 2.26, BROWN, 10)
            for i in range(9):
                x, color = (i-4)*0.48, (FUCHSIA, WHITE, MARI, WHITE)[i%4]
                box((x, s*0.8, 3.02), (0.48, 1.83, 0.13), color, (-s*0.48, 0, 0), bevel=0.03)
                sphere((x, s*1.59, 2.56), (0.24, 0.1, 0.18), color, 12, 8)
        for i, c in enumerate(("#f14b3c", MARI, "#a5d940", "#ad59b3")):
            x = (i-1.5)*0.77
            box((x, -0.54, 1.29), (0.75, 1, 0.28), CLAY)
            for j in range(6):
                sphere((x-0.15+0.3*(j%2), -0.83+0.3*(j//2), 1.53), 0.18, c, 10, 6)
    return g.done("bld_"+key, (*BLD[key], 0), facing(BLD[key]))

if not HOME:
    if ES:
        bld = [pueblo(k) for k in BLD]
    elif GEO:
        bld = [g_pres(), g_capus(), g_capeu(), g_flags(), g_looks()]
    else:
        bld = [b_vocab(), b_grammar(), b_reading(), b_speaking(), b_boards()]
    for k in BLD:
        d = door_at(k); empty("door_" + k, (d[0], d[1], 0))

if not HOME and not village:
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
    stone = Paint()
    stone.trail(segs, SIDE)
    stone.finish(M)
    paths = g.done("paths")

def d_seg(p, a, b):
    ax, ay = a; bx, by = b; dx, dy = bx - ax, by - ay; L2 = dx * dx + dy * dy or 1e-9
    t = max(0, min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / L2))
    return math.hypot(p[0] - ax - t * dx, p[1] - ay - t * dy)

dock_shift = 13.0 - R_ISLAND
DOCK = ((2.0, -11.2 + dock_shift), (2.0, -16.2 + dock_shift))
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
    for x, y, z, r in blobs: sphere((x * s, y * s, z * s), r * s, col, seg=13, rings=8)
    paint = Paint()
    for i in range(7):
        a = math.tau*i/7
        paint.meadow(.42*s*math.cos(a),.42*s*math.sin(a),.25*s, CREAM if i%2 else None)
        paint.bar((.19*s*math.cos(a),.19*s*math.sin(a),.66*s),
                  (.51*s*math.cos(a),.51*s*math.sin(a),1.62*s),.078*s,BROWN)
    # Petals face out and slightly upward around the crown.
    for j in range(8):
        a = j*math.pi/4
        x,y,z,r = blobs[1+j%4] if j<4 else blobs[5]
        if j<4: a = math.atan2(y,x)
        def spot(u, v, depth):
            d = depth*r*.8-v*.6
            return ((x+d*math.cos(a)-u*math.sin(a))*s,(y+d*math.sin(a)+u*math.cos(a))*s,
                    (z+depth*r*.6+v*.8)*s)
        for k in range(5):
            t = math.tau*k/5
            paint.face(CREAM,*(spot(.129*math.cos(t)+.092*math.cos(b),
                                    .129*math.sin(t)+.092*math.sin(b),1.008)
                                for b in [i*math.pi/3 for i in range(6)]))
        paint.face(GOLD,*(spot(.084*math.cos(i*math.pi/4),.084*math.sin(i*math.pi/4),1.034) for i in range(8)))
    paint.finish(M)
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
    paint = Paint()
    for j in range(8):
        a = math.pi*j/4
        paint.leaf(0,0,.01,a,s*.94,s*.147,(.321+.15*(j%2))*s,[MINT2,"#48aa64"][j%2])
        if j%2:
            paint.meadow(.48*s*math.cos(a),.48*s*math.sin(a),s*.2,[CORAL,GOLD,PINK,WHITE][j//2])
    paint.finish(M)
    tx = 0.07 * 25 * s * 0.1
    for i in range(7):
        a = i * 2 * math.pi / 7
        sphere((tx + math.cos(a) * 0.9 * s, math.sin(a) * 0.9 * s, 3.05 * s), (1.0 * s, 0.32 * s, 0.09 * s), ["#35a867","#58bc60","#42af6e"][i%3], seg=12, rings=6, rot=(0, 0.35, a))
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
    for i in range(6):
        a = i*math.pi/3
        sphere((.144*s*math.cos(a),.144*s*math.sin(a),1.774*s),.102*s,PINK,8,5)
        for j in range(3):
            sphere((.274*s*math.cos(a),.274*s*math.sin(a),(.36+.446*j+.15*(i%2))*s),.038*s,YELLOW,6,4)
    sphere((0, 0, 1.8 * s), 0.12 * s, GOLD)
    colliders.append((p[0], p[1], 0.45 * s))
    return g.done("tree", (p[0], p[1], 0), random.uniform(0, 6.28))
def papel(a, b):
    # Each cut-paper panel has three open diamonds and a scalloped hem.
    dx, dy = b[0]-a[0], b[1]-a[1]
    length = math.hypot(dx, dy)
    n = round(length/0.82)
    def point(t, z=0):
        return (a[0]+t*dx, a[1]+t*dy, 3.74-3.2*t*(1-t)+z)
    cord([point(i/20) for i in range(21)], 0.022, BROWN)
    for i in range(n):
        verts, faces = [], []
        for j in range(3):
            # Outer and inner rings, going clockwise from the top.
            for u, z in [(0, 0), (1, 0), (1, -0.24), (1, -0.47), (0, -0.55), (-1, -0.47), (-1, -0.24), (-1, 0),
                         (0, -0.11), (0.32, -0.17), (0.63, -0.24), (0.32, -0.31), (0, -0.37), (-0.32, -0.31), (-0.63, -0.24), (-0.32, -0.17)]:
                verts.append(point((i+0.5+(j-1+u/2)*0.28)/n, z))
            for k in range(8):
                p, q = 16*j+k, 16*j+(k+1)%8
                faces.append((p, q, q+8, p+8))
        mesh = bpy.data.meshes.new("paper")
        mesh.from_pydata(verts, [], faces)
        panel = bpy.data.objects.new("paper", mesh)
        bpy.context.collection.objects.link(panel)
        _finish(panel, [FUCHSIA, MARI, JADE, TALAVERA, CLAY][i%5], smooth=False)
        bpy.context.view_layer.objects.active = panel
        mod = panel.modifiers.new("paper", "SOLIDIFY")
        mod.thickness = 0.015
        bpy.ops.object.modifier_apply(modifier=mod.name)

def plaza():
    g = Group()
    for i in range(24):
        a = i*math.pi/12
        box((2.37*math.sin(a), 2.37*math.cos(a), 0.071), (0.32, 0.32, 0.05),
            TALAVERA if i%2 else WHITE, (0, 0, math.pi/4-a), bevel=0.02)
    for z, r, c in [(0.14, 1.49, CLAY), (0.3, 1.37, WHITE), (0.4, 1.32, TALAVERA)]:
        cyl((0, 0, z), r, 0.18, c, 8, bevel=0.04)
    for i in range(8):
        a = math.pi*(i+0.5)/4
        x, y = 1.14*math.sin(a), 1.14*math.cos(a)
        cyl((x, y, 1.35), 0.075, 1.8, JADE, 10)
        for z in (0.66, 2.06): cyl((x, y, z), 0.13, 0.36, MARI, 8, bevel=0.04)
        sphere((x, y, 1.88), 0.125, WHITE, 10, 6)
    cyl((0, 0, 2.22), 1.6, 0.22, WHITE, 8, bevel=0.045)
    cyl((0, 0, 2.64), 1.71, 0.74, TALAVERA, 8, r2=0.36)
    for i in range(8):
        a = (i+0.5)*math.pi/4
        cord([(r*math.sin(a), r*math.cos(a), z) for r,z in [(0.33, 3.04), (1.7, 2.28)]], 0.04, JADE)
    cyl((0, 0, 3.11), 0.34, 0.26, JADE, 8)
    sphere((0, 0, 3.33), 0.2, MARI)
    # Glazed decorative diamonds on all eight facets.
    paint = Paint()
    for i in range(8):
        a = (i+.5)*math.pi/4
        def tile(u, t, lift=0):
            d = (1.71-1.35*t)*math.cos(math.pi/8)+.016+lift
            return (d*math.cos(a)-u*math.sin(a),d*math.sin(a)+u*math.cos(a),2.27+.74*t)
        for w,c in [(.225,WHITE),(.124,MARI)]:
            paint.face(c,*(tile(u,t,.012 if c==MARI else 0)
                           for u,t in [(0,.42-w), (w,.42), (0,.42+w), (-w,.42)]))
        for j in [-1,0,1]:
            x,y,_ = tile(j*.36,.04)
            sphere((x,y,2.22),.079,[MARI,JADE,FUCHSIA][j],8,5)
    paint.finish(M)
    g.done("kiosco")
    colliders.append((0, 0, 1.49))

    g = Group()  # open belfry with a hanging brass bell
    box((0, 0, 1.86), (1.9, 1.9, 3.72), CREAM, bevel=0.1)
    for z in (0.26, 3.55, 5.33):
        box((0, 0, z), (2.18, 2.18, 0.28), CLAY)
        box((0, 0, z+0.19), (2.32, 2.32, 0.12), WHITE)
    round_window(0, -0.97, 2.55)
    for x in (-0.75, 0.75):
        for y in (-0.75, 0.75):
            box((x, y, 4.5), (0.39, 0.39, 1.52), CREAM)
            sphere((x, y, 5.68), 0.16, MARI)
    cyl((0, 0, 4.96), 0.07, 0.65, BROWN)
    cyl((0, 0, 4.55), 0.46, 0.67, MARI, r2=0.22, bevel=0.09)
    torus((0, 0, 4.23), 0.43, 0.08, GOLD)
    sphere((0, 0, 4.12), 0.13, CLAY)
    sphere((0, 0, 5.55), (0.98, 0.98, 1.13), TALAVERA)
    for i in range(12):
        a = i*math.pi/6
        cord([(math.cos(a)*.99*math.cos(j*.19), math.sin(a)*.99*math.cos(j*.19),
               5.55+1.14*math.sin(j*.19)) for j in range(9)],.027,JADE if i%2 else WHITE)
    tiles(-.966,1.71,TALAVERA,5)
    sphere((0, 0, 6.73), 0.21, MARI)
    g.done("campanario", (-4, 8.6, 0), 0.24)
    colliders.append((-4, 8.6, 1.18))

    g = Group()
    for s in (-1, 1):
        points = [(s*1.9, 5.6), (s*4.45, 1.42), (s*4.45, -1.42), (s*2.84, -5.05)]
        for x, y in points:
            cyl((x, y, 1.88), 0.048, 3.76, WOOD, 8)
            sphere((x, y, 3.8), 0.11, MARI, 10, 6)
        for a, b in zip(points, points[1:]): papel(a, b)
    g.done("papel_picado")

def plant(kind, x, y, scale):
    g = Group()
    if kind == "agave":
        for row in range(2):
            for j in range(8):
                a = j*math.pi/4+row*0.39
                r = 0.39-row*0.2
                cyl((r*math.cos(a), r*math.sin(a), 0.32+row*0.18), 0.195, 1.17,
                    ["#168986", "#47b498"][row], 6, (0, 0.98-row*0.56, a), r2=0.01)
    elif kind == "nopal":
        for px, z, a in [(0, 0.54, 0), (-0.45, 1.04, -0.67), (0.38, 1.18, 0.51), (0.53, 1.91, -0.14)]:
            sphere((px, 0, z), (0.32, 0.16, 0.53), JADE, 14, 8, (0, a, 0))
            for u, v in [(-0.12, 0.11), (0.08, 0.16), (0, -0.12)]:
                sphere((px+u, -0.14, z+v), 0.028, "#c3df6b", 6, 4)
        for px, z in [(-0.8, 1.47), (-0.58, 1.58), (0.42, 2.48), (0.65, 2.42)]:
            sphere((px, 0, z), (0.11, 0.1, 0.14), FUCHSIA, 10, 6)
    else:  # jacaranda, spreading branches and clusters of violet blossoms
        cyl((0, 0, 1.11), 0.23, 2.22, BROWN, 10, r2=0.13)
        for i in range(6):
            a = i*math.pi/3
            u, v = math.cos(a), math.sin(a)
            cyl((0.45*u, 0.45*v, 1.79), 0.12, 1.52, BROWN, 8, (0, 0.72, a), r2=0.06)
            sphere((0.88*u, 0.88*v, 2.46+i%2*0.29), (0.86, 0.87, 0.68), ["#a06be1", "#b780e9"][i%2], 14, 8)
            sphere((1.39*u, 1.39*v, 2.75+i%2*0.27), 0.36, "#ca9afa", 10, 6)
            sphere((1.14*u, 1.14*v, 0.055), (0.18, 0.12, 0.06), PINK, 8, 5)
        sphere((0, 0, 3.04), (1.3, 1.17, 0.97), "#c28ef6", 16, 10)
    obj = g.done(kind, (x, y, 0), random.uniform(-0.48, 0.48))
    obj.scale = (scale,)*3
    colliders.append((x, y, 0.57*scale))

if not HOME and not village:
    if ES:
        plaza()
        for i, (x, y, _) in enumerate(TREES):
            if i == 1: continue  # room for the bell tower
            kind = "jacaranda" if i in (0, 2, 3, 5, 7, 8) else "nopal" if i in (4, 6, 10, 11) else "agave"
            plant(kind, x, y, random.uniform(0.85, 1.06))
        for x, y in [(-8, -7.7), (7.8, 8.1), (-7.6, 8.2), (-1.7, -9.8), (8.8, -0.4)]:
            plant("agave", x, y, 0.85)
    elif GEO:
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
            sphere((p[0] + (j - 1) * s * 0.8, p[1] + random.uniform(-0.2, 0.2), s * 0.55), (s, s, s * 0.8), col, seg=10, rings=6)
        placed += 1
        if placed > 26: break
    # Small wildflower banks grow around the plaza. Keep them below knee height.
    bank = Paint()
    for x,y in [(-2.37,2.21),(2.45,2.16),(-1.13,-3.81),(2.37,-3.77)]:
        for j in range(6):
            a = j*math.pi/3
            bank.meadow(x+.387*math.cos(a),y+.316*math.sin(a),.244 if j%2 else .182,
                        [PINK,GOLD,WHITE][j//2] if j%2 else None)
        if EN:
            for u,h in [(-.17,.287),(.132,.408)]:
                cyl((x+u,y,h*.442),.065,h*.91,CREAM,8)
                sphere((x+u,y,h),(.193,.193,.117),HOTPINK if u<0 else CORAL,10,6)
                for k in range(4):
                    sphere((x+u+.105*math.sin(k*1.57),y+.105*math.cos(k*1.57),h+.086),.03,WHITE,7,4)
        elif GEO:
            for u in [-.14,.16]:
                sphere((x+u,y,.122),(.268,.228,.245),ROCK,9,6)
    bank.finish(M)
    bushes = g.done("bushes")

    g = Group()
    FL = [MARI, WHITE, FUCHSIA, CLAY, MARI] if ES else [PINK2, WHITE, LAV, CORAL, "#ffb3d1"]
    petals = Paint()
    nf = 0
    for i in range(3000):
        p = (random.uniform(-12, 12), random.uniform(-12, 12))
        if not free(p, -0.4): continue
        c = random.choice(FL); s = random.uniform(0.11, 0.16)
        petals.meadow(*p, s*1.67, c)
        if nf%3==0: petals.meadow(p[0]+.31,p[1]-.14,s*.98,WHITE)
        nf += 1
        if nf > 70: break
    petals.finish(M)
    flowers = g.done("flowers")

    g = Group()
    blades = Paint()
    ng = 0
    for i in range(3000):
        p = (random.uniform(-12, 12), random.uniform(-12, 12))
        if not free(p, -0.5): continue
        blades.meadow(*p,.18+.05*math.sin(ng))
        blades.meadow(p[0]-.31,p[1]-.22,.113)
        ng += 1
        if ng > 60: break
    blades.finish(M)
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
paint = Paint()
paint.wharf(-11,.026)
# The buoy and carved direction board fit on the two mooring posts.
for a in range(24):
    u, v = math.tau*a/24, math.tau*(a+1)/24
    paint.bar((2.95+.27*math.cos(u),-11.432,.395+.27*math.sin(u)),
              (2.95+.27*math.cos(v),-11.432,.395+.27*math.sin(v)),.071,
              "#ee504a" if a%6<3 else WHITE,6)
box((1.05,-11.4,.46),(.857,.091,.344),BROWN,bevel=.041)
box((1.05,-11.454,.46),(.759,.036,.264),[MINT2,COBALT,TALAVERA][1 if GEO else 2 if ES else 0],bevel=.022)
box((1.05,-11.486,.46),(.43,.024,.047),WHITE,bevel=.009)
for s in [-1,1]: box((1.21,-11.486,.46+.049*s),(.176,.024,.042),WHITE,(0,.622*s,0),.008)
paint.finish(M)
dock = g.done("dock")
dock.location.y += dock_shift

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
    for s in [-1,1]:
        for i in range(3):
            sphere((s*(.228+.02*i),-.304+.014*i,.766),.009,WHITE,7,4)
    for i in range(4):
        sphere((.098+i*.036,-.292,.237+i*.008),(.013,.017,.041),WHITE,7,4)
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
    for s in [-1,1]:
        sphere((s*.086,.306,.214),(.062,.245,.052),TE,rot=(.82,0,-s*.26))
        for i in range(3):
            sphere((s*(.19+i*.035),-.223+i*.04,.858),(.021,.014,.034),YE,8,5)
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

# Ajo, the axolotl. Each fan of three gills pivots at the cheek.
def axolotl():
    rose, petal, berry, ink = "#ffabc6", "#ffd6da", "#ed3f77", "#401d47"
    g = Group()
    sphere((0, 0.04, 0.35), (0.28, 0.26, 0.37), rose)
    sphere((0, -0.155, 0.32), (0.205, 0.095, 0.25), petal)
    sphere((0, 0.43, 0.24), (0.16, 0.43, 0.16), rose, rot=(0.12, 0, 0))
    sphere((0, 0.64, 0.38), (0.065, 0.41, 0.17), "#ff779e", rot=(0.46, 0, 0))
    sphere((0, 0, 0.88), (0.523, 0.42, 0.414), rose, 32, 20)
    for s in (-1, 1):
        sphere((s*0.16, -0.08, 0.091), (0.134, 0.165, 0.095), rose)
        sphere((s*0.212, -0.383, 0.9), (0.073, 0.033, 0.088), ink, rot=(0, 0, s*0.27))
        sphere((s*0.205-0.013, -0.412, 0.932), 0.024, WHITE, 12, 8)
        sphere((s*0.205+0.019, -0.412, 0.878), 0.011, WHITE, 10, 6)
        sphere((s*0.292, -0.333, 0.802), (0.079, 0.023, 0.046), "#fa648d", rot=(0, 0, s*0.55))
        sphere((s*0.051, -0.415, 0.915), 0.012, "#ae4966", 10, 6)
        sphere((s*0.072, -0.342, 1.112), (0.028, 0.021, 0.028), petal)
    for i in range(5):
        sphere((0,.34+i*.109,.437+.048*i),.041-.004*i,petal,9,6)
    for s in (-1,1):
        for i in range(3):
            sphere((s*(.263+.026*i),-.369+.022*i,.805+.018*(i%2)),.011,petal,7,4)
    sphere((0, -0.295, 1.167), 0.043, petal)
    cord([(i*0.012, -0.411+0.000036*i*i, 0.786+0.00052*i*i) for i in range(-10, 11)], 0.015, ink)
    for s in (-1, 1): sphere((s*0.12, -0.407, 0.838), 0.015, ink, 10, 6)
    sphere((-0.28, -0.079, 0.345), (0.085, 0.085, 0.163), rose, rot=(0, 0.68, 0))
    body = g.done("pet_body")
    root = empty("pet", (1.2, -4, 0))
    root.scale = (1.05,)*3
    body.parent = root
    for s, name in [(-1, "pet_earL"), (1, "pet_earR")]:
        g = Group()
        for a in (-0.58, 0.18, 0.94):
            u, v = s*math.cos(a), math.sin(a)
            sphere((u*0.246, 0, v*0.246), (0.302, 0.077, 0.087), berry, 16, 10, (0, -s*a, 0))
            for side in (-1, 1):
                for j in range(3):
                    d = 0.24+0.091*j
                    sphere((d*u-s*side*v*0.076, 0, d*v+s*side*u*0.076),
                           (0.105, 0.049, 0.044), "#ff668d", 10, 6, (0, -s*(a+side*0.87), 0))
        g.done(name, (s*0.39, 0.055, 0.9)).parent = root
    g = Group()
    sphere((0.116, 0, 0.05), (0.175, 0.087, 0.084), rose, rot=(0, -0.48, 0))
    for i in (-1, 0, 1):
        sphere((0.25-i*0.023, 0, 0.12+i*0.048), (0.061, 0.049, 0.035), rose, 12, 6, (0, -0.5-i*0.5, 0))
    g.done("pet_arm", (0.206, -0.11, 0.35)).parent = root
    return root


# ---------- the Ecocat: a white sailing catamaran with a blue canopy (all islands) ----------
BOAT_AT = (5.2, -14.4 + dock_shift)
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
    for s in (-1,1):
        for y in (.35,.9,1.45):
            box((s*1.241,y,.25),(.035,.063,.27),WHITE,bevel=.01)
        torus((s*1.23,.8,.201),.266,.077,RED,(0,math.pi/2,0),24,6)
        for j in range(4):
            a = j*math.pi/2
            sphere((s*1.23,.8+.266*math.cos(a),.201+.266*math.sin(a)),.086,WHITE)
        for i in range(4):
            box((s*(.19+i*.29),.95,1.765),(.125,1.93,.011),"#437dcc",bevel=0)
    flags = Paint()
    for i in range(6):
        y = -.37+i*.386
        z = 6.19-(y+.45)*3.05/2.45
        points = [(0,y,z),(0,y+.313,z-.39),(0,y-.124,z-.493)]
        for face in [points,points[::-1]]: flags.face([RED,GOLD,NAVY,WHITE,MINT,RED][i],*face)
    flags.finish(M)
    cord([(0,-.45,6.19),(0,2.,3.14),(0,1.95,1.7)],.019,NAVY)
    return g.done("boat", (*BOAT_AT, 0), 0)
boat()

# ---------- marker above the suggested building ----------
g = Group()
cyl((0, 0, 0), 0.32, 0.5, GOLD, v=4, r2=0.0, rot=(math.pi, 0, 0))
cyl((0, 0, 0.42), 0.32, 0.34, GOLD, v=4, r2=0.0)
mk = g.done("marker", (0, 0, -20))

# ---------- personal island ----------
def cottage():
    g = Group()
    # Buttercream walls, berry shingles, a mint door and a daisy in the gable.
    berry, tile, trim = "#c74c68", "#ff8186", "#875047"
    box((0, 0, 1.03), (3.35, 2.65, 2.1), "#ffe7ad", bevel=.22)
    box((0, 0, .15), (3.44, 2.73, .3), PEACH, bevel=.12)
    gable((0, 0, 1.93), 2.64, 3.34, 1.37, CREAM).rotation_euler.z = math.pi/2
    for side in (-1, 1):
        a = side*math.atan(.8)
        box((side*.97, 0, 2.59), (2.64, 3.36, .23), berry, (0, a, 0), .1)
        for j in range(4):
            for i in range(7):
                x = 1.72 - j*.49
                box((side*x, (i-3)*.47, 3.55-x*.8), (.79, .49, .19),
                    [tile, "#fa7081", "#ff998a"][(i*3+j*2+i//3)%3], (0, a-.065*side, 0), .09)
        box((side*.99, -1.7, 2.63), (2.61, .17, .18), WHITE, (0, a, 0), .08)
        round_window(side*1.06, -1.34, 1.19, .34)
        flowerbox(side*1.06, -1.47, .65)
        for i in range(4):
            x = side*(1.85+i*.32)
            box((x, -1.02, .34), (.22, .12, .74-.05*(i%2)), CREAM)
        box((side*2.28, -.95, .41), (1.4, .12, .14), WOOD)
        for i in range(3):
            sphere((side*(1.8+.42*i), -1.27, .17), (.35, .32, .33), "#65bc88", 12, 8)
            sphere((side*(1.8+.42*i), -1.48, .41), .12, [PINK, GOLD, WHITE][i], 10, 6)
    cyl((0, 0, 3.47), .15, 3.55, berry, rot=(math.pi/2, 0, 0), bevel=.05)
    box((1.04, .69, 3.17), (.49, .54, 1.18), CREAM)
    box((1.04, .69, 3.78), (.64, .69, .2), berry)
    box((1.04, .69, 3.87), (.38, .4, .04), trim)
    door(-1.355, .91, 1.28, "#54cabe", trim)
    steps(-1.4)
    round_window(0, -1.49, 1.24, .17)
    for j in range(7):
        a = j*math.tau/7
        sphere((.23*math.cos(a), -1.36, 2.43+.23*math.sin(a)), (.14, .085, .14), WHITE, 12, 8)
    sphere((0, -1.42, 2.43), (.17, .11, .17), GOLD)
    for s in (-1,1):
        for j in range(6):
            x = s*(.36+.228*j)
            z = 3.25-.8*abs(x)
            sphere((x,-1.754,z),(.169,.068,.094),["#439e78","#78c878"][j%2],9,6,(0,s*.3,0))
            if j%2: sphere((x,-1.817,z+.04),.089,[GOLD,berry,WHITE][j%3])
        round_window(1.69*s,.17,1.25,.37,s*math.pi/2)
    for j in range(3):
        box((.96+.146*(j%2),.417,3.21+.176*j),(.207,.026,.119),"#efb183",bevel=.012)
    box((-1.97,-1.53,.47),(.108,.11,.91),WOOD)
    box((-1.97,-1.55,.995),(.465,.493,.356),berry,bevel=.115)
    box((-1.97,-1.804,.995),(.376,.027,.223),CREAM,bevel=.023)
    box((-1.97,-1.823,1.038),(.24,.027,.041),trim,bevel=.01)
    box((-1.71,-1.55,1.142),(.04,.052,.448),trim,bevel=.012)
    box((-1.71,-1.648,1.333),(.056,.231,.146),GOLD,bevel=.02)
    return g.done("cottage", (0, 3.5, 0))

def ribbon_mesh(name, rings, colors):
    # Adjacent strips share their exact shoreline, including the dock inlet.
    n = len(rings[0])
    mesh = bpy.data.meshes.new(name)
    faces = []
    for j in range(len(rings)-1):
        for i in range(n):
            a, b = j*n+i, j*n+(i+1)%n
            faces.append((a, a+n, b+n, b))
    mesh.from_pydata([p for ring in rings for p in ring], [], faces)
    for color in colors: mesh.materials.append(M(color))
    for f in mesh.polygons: f.material_index = f.index//n
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj

def build_home():
    lawn, leaf = "#a6df87", "#64bd78"
    tiers, inner = [], None
    cottage()
    for name in ("far1", "far2", "far3", "cloud1", "cloud2", "cloud3", "cloud4"):
        bpy.data.objects[name].location.x *= 1.45
    # Extend the shared dock over the shallows to meet even the smallest lawn.
    g = Group()
    for i in range(9):
        box((2, -5.6-i*.6, -.025), (1.82, .57, .16), "#edb577" if i%2 else WOOD, bevel=.04)
    for x in (1.07, 2.93):
        for y in (-5.7, -8.4):
            cyl((x, y, -.27), .13, 1.67, BROWN, v=12)
            cyl((x, y, .47), .135, .085, CREAM, v=12)
            sphere((x, y, .61), .15, CORAL, 12, 8)
        for y in (-5.7, -8.4):
            cord([(x, y-.34*j, .42-.22*math.sin(j*math.pi/8)) for j in range(9)], .035, CREAM)
    paint = Paint()
    paint.wharf(-5.6,.063)
    paint.finish(M)
    g.done("boardwalk")
    trail = []
    g = Group()
    for i in range(11):
        t = i/10
        x, z = 2*t*t*(3-2*t)+.15*(-1)**i, -1.12+t*6.32
        sphere((x, -z, -.026), (.41, .287, .079), CREAM if i%3 else SAND, 10, 6, (0, 0, .27*(-1)**i))
        trail.append([round(x, 2), round(z, 2), .43])
    paint = Paint()
    path = [(x,-y) for x,y,_ in trail]
    paint.trail(zip(path,path[1:]), "home")
    paint.finish(M)
    g.done("paths")
    colliders.extend([(0, 3.5, 1.7), (-1.2, 3, .88), (1.2, 3, .88), (-2.26, 2.32, .64), (2.26, 2.32, .64)])
    orchards = [
        [(-3.55, 3, PINK, 1.08), (3.44, 3.32, MINT2, .92), (-5.17, -.88, "#72c990", .78)],
        [(-6.46, -4.68, MINT2, .78), (8.48, -.85, PINK, .88), (2.44, 7.68, LAV, 1.09)],
        [(-10.03, 5.3, LAV, 1), (8.6, 6.45, "#72c990", 1.1), (7.95, -7.06, None, .93), (-2.37, 10.36, PINK, .95)],
        [(-12.92, -3.29, None, 1.08), (-8.43, 10.3, PINK, 1.12), (6.23, 11.62, MINT2, 1.18), (12.91, 3.22, LAV, .96), (-7.1, -10.81, PINK, .88)]
    ]
    def on_path(x, y):
        return (abs(x-2) < 1.2 and y < -4.9) or any(math.hypot(x-a, y+b) < .59 for a,b,_ in trail)

    for level, radius in enumerate([7, 9.5, 12, 14.5], 1):
        parent = empty("land_"+str(level), (0, 0, 0))
        if level > 1: parent["visible"] = False
        angles = [i*math.tau/96 for i in range(96)]
        def point(a, offset=0, height=0):
            d = radius+.32*math.sin(3*a+.3)+.23*math.sin(7*a+1.3)+.13*math.cos(5*a)
            # The sheltered inlet leaves water under the Ecocat and fishing line.
            inlet = max(0, math.cos(a+1.27))**9
            d -= max(0, radius-9)*.88*inlet
            return ((d+offset)*math.cos(a), (d+offset)*math.sin(a), height)
        outer = [point(a) for a in angles]
        if inner:
            ground = ribbon_mesh("lawn", [inner, outer], [lawn])
        else:
            mesh = bpy.data.meshes.new("lawn")
            mesh.from_pydata(outer, [], [tuple(range(len(outer)))])
            mesh.materials.append(M(lawn))
            ground = bpy.data.objects.new("lawn", mesh)
            bpy.context.collection.objects.link(ground)
        ground.name = "lawn_"+str(level)
        ground.parent = parent
        inner = outer
        beach = [outer]
        for width, height in [(.11, -.05), (.22, -.23), (.34, -.28), (.83, -.48), (1.02, -.85), (1.22, -.858), (1.88, -.88)]:
            beach.append([point(a, width*(1+.23*math.cos(5*a+.2)), height) for a in angles])
        shore = ribbon_mesh("shore_"+str(level), beach, [lawn, leaf, CLIFF, SAND, CLIFF, "#e0ffff", "#a8e9ed"])
        shore.parent = parent
        for x,y,c,s in orchards[level-1]:
            obj = tree((x,y), c, s) if c else palm((x,y), s)
            obj.parent = parent
        g = Group()
        for x,y,c,s in orchards[level-1]:
            # Tiny fruit and two-tone foliage at the foot of each tree.
            if c:
                for j in range(6):
                    a = math.tau*j/6+.15
                    z = 2.75 if j%2 else 2.31
                    sphere((x+.91*s*math.cos(a), y+.91*s*math.sin(a), z*s),
                           .134*s, GOLD if c!=PINK else WHITE, 10, 6)
            for j in range(4):
                a = math.tau*j/4+.42
                bx,by = x+.39*s*math.cos(a), y+.39*s*math.sin(a)
                sphere((bx,by,.16*s),(.39*s,.39*s,.35*s), ["#68bc78","#8cd766"][j%2], 10, 6)
                sphere((bx,by,.5*s),.093*s, [WHITE,CORAL,GOLD,PINK][j], 8, 5)
        petals = Paint()
        for j in range(13+level*4):
            a = (j+random.random()*.55)*math.tau/(13+level*4)
            x,y,_ = point(a, -random.uniform(.46, 1.5))
            if abs(x-2)<1.65 and y < -2: continue
            if level==1 and j%2: x *= .67; y *= .67
            for k in range(random.choice([1,2,3])):
                xx, yy = x+.32*k, y+.17*(k%2)
                color = random.choice([WHITE, "#ff92ae", GOLD, LAV, WHITE])
                if on_path(xx, yy): continue
                petals.meadow(xx,yy,.183,color)
        for j in range(46):
            a = random.random()*math.tau
            x,y,_ = point(a, -random.uniform(.35, 2.3 if level>1 else 6.4))
            if on_path(x, y): continue
            petals.meadow(x,y,.14)
        petals.finish(M)
        g.done("flowers_"+str(level)).parent = parent
        g = Group()
        for j in range(19):
            a = (j+.3)*math.tau/19
            x,y,_ = point(a, .62)
            if abs(x-2)<1.4 and y<0: continue
            if j%4 == 0:
                for ray in range(5):
                    b = a+ray*math.tau/5
                    sphere((x+.13*math.cos(b),y+.13*math.sin(b),-.355),
                           (.2,.079,.06), "#ff8867", 9, 6, (0,0,b))
                sphere((x,y,-.324),.077, PEACH, 8, 6)
                continue
            for k in range(3):
                s = random.uniform(.085, .245)
                sphere((x+.28*k, y+.21*(k%2), -.39), (s, s*.8, s*.76), [CREAM, PEACH, ROCK][k], 9, 6)
        # Bright little ripples just beyond the sand.
        for j in range(40):
            a = (j+.37)*math.tau/40
            x,y,_ = point(a, 1.5+.28*math.sin(j*2.7))
            sphere((x,y,-.85), (.26+.18*math.cos(j),.06,.024), "#dcfffc", 10, 5, (0,0,a+math.pi/2))
        g.done("pebbles_"+str(level)).parent = shore
        tiers.append({"radius": radius, "bounds": [[round(x,3),round(-y,3)] for x,y,_ in outer],
                      "colliders": [[round(x,2),round(-y,2),round(r,2)] for x,y,r in colliders]})
    g = Group()
    ripples = Paint()
    for j in range(105):
        x,y = random.uniform(-25,25),random.uniform(-25,25)
        if math.hypot(x,y)<8.6: continue
        for k in range(2):
            ripples.oval(x+k*.49,y+.21*k,-.887,.49-.2*k,.059,"#b8e6ff" if j%3 else "#d6f6ff")
    ripples.finish(M)
    g.done("ripples")
    return {"tiers": tiers, "trail": trail, "approach": [2, 5.6]}

if HOME:
    home_layout = build_home()
elif village:
    for name in ("far1", "far2", "far3", "cloud1", "cloud2", "cloud3", "cloud4"):
        loc = scene.objects[name].location
        loc.xy *= R_ISLAND / 13
    extra_layout = village.build(types.SimpleNamespace(**globals())) or {}

# ---------- export ----------
def export_model(glb, extras=False):
    bpy.ops.export_scene.gltf(filepath=glb, export_format="GLB", export_apply=True, export_yup=True, export_texcoords=False, export_vertex_color="ACTIVE",
                          export_draco_mesh_compression_enable=(os.environ.get("NODRACO") != "1"), export_draco_mesh_compression_level=6,
                          export_materials="EXPORT", export_cameras=False, export_lights=False, export_extras=extras)

glb = os.path.join(OUT, "island.glb" if EN else SIDE + ".glb")
def patch_nodes(glb, characters=False):
    # Blender doesn't export hide_render to glTF. Add the optional visibility
    # extension to the JSON chunk, keeping the compressed mesh data intact.
    import struct
    with open(glb, "rb") as f:
        header = f.read(12)
        length, kind = struct.unpack("<I4s", f.read(8))
        doc = json.loads(f.read(length))
        binary = f.read()
    if not characters: doc.setdefault("extensionsUsed", []).append("KHR_node_visibility")
    for node in doc["nodes"]:
        name = node.get("name", "")
        if characters and name.startswith("pet_"):
            # Blender requires globally unique names. glTF allows local pivots to repeat.
            node["name"] = name.split(".")[0]
        if name in ("land_2", "land_3", "land_4"):
            node.setdefault("extensions", {})["KHR_node_visibility"] = {"visible": False}
    data = json.dumps(doc, separators=(",", ":")).encode()
    data += b" " * (-len(data) % 4)
    with open(glb, "wb") as f:
        f.write(header[:8] + struct.pack("<II4s", 20 + len(data) + len(binary), len(data), kind))
        f.write(data + binary)

# Bake the paint into the island meshes. glTF splits every material slot
# into a separate draw. Keep each building's bounds, pivot and picking intact.
# Keep glowing windows in their own material.
for obj in scene.objects: bake(obj, M)
export_model(glb, HOME)
if HOME: patch_nodes(glb)
def three(p): return [round(p[0], 2), round(-p[1], 2)]
layout = home_layout if HOME else {
    "radius": R_ISLAND - 1.3,
    "buildings": {k: {"pos": three(BLD[k]), "door": three(door_at(k)), "r": 2.4 if k != "reading" else 2.1} for k in BLD},
    "trees": [[round(x, 2), round(-y, 2), round(r, 2)] for x, y, r in colliders],
}
if village:
    layout.update(coast=R_ISLAND)
    layout.update(extra_layout)
layout.update(dock=[three(p) for p in DOCK], boat=three(BOAT_AT))
layout_path = os.path.join(OUT if ES or HOME else HERE, "layout.json" if EN else "layout_" + SIDE + ".json")
with open(layout_path, "w", newline="\n") as f: json.dump(layout, f, indent=1)
tris = sum(len(o.data.polygons) for o in bpy.data.objects if o.type == "MESH")
print("BUILT", glb, os.path.getsize(glb), "bytes, faces", tris)

# ---------- shared players, each pivoting at the feet ----------
SKIN, HAIR, DRESS, SHOE = "#f5cfb0", "#4a2c2a", "#ff8fb6", "#7a4a8f"
def face():
    sphere((0, 0, 1.08), (0.34, 0.32, 0.33), SKIN)
    cord([(i*0.01, -0.292 - 0.0001*i*i, 0.939 + 0.0007*i*i) for i in range(-6, 7)], 0.009, EYE)
    for s in (-1, 1):
        sphere((s * 0.12, -0.31, 1.03), (0.045, 0.02, 0.06), EYE)
        sphere((s * 0.11, -0.325, 1.055), (0.014, 0.008, 0.014), WHITE)
        sphere((s * 0.194, -0.246, 0.955), (0.052, 0.018, 0.03), "#f79893", rot=(0, 0, s*0.55))

        for i in range(3):
            sphere((s*(.16+.025*i),-.271+.015*i,.962+.012*(i%2)),.008,WHITE,7,4)
        sphere((s*.116,-.297,1.14),(.054,.012,.013),HAIR,10,5,rot=(0,.12*s,0))

def girl():
    g = Group()
    face()
    sphere((0, 0.07, 1.14), (0.37, 0.35, 0.36), HAIR)
    sphere((0, -0.16, 1.33), (0.3, 0.16, 0.12), HAIR)
    for s in (-1, 1):
        sphere((s * 0.36, 0.05, 1.2), 0.13, HAIR)
        sphere((s * 0.33, -0.058, 1.2), 0.06, HOTPINK)
        sphere((s * 0.26, -0.12, 1.19), (0.085, 0.13, 0.18), HAIR, rot=(0, -s * 0.45, 0))
        sphere((s * 0.28, -0.05, 0.59), (0.07, 0.07, 0.165), SKIN, rot=(-0.2, -s * 0.48, 0))
        sphere((s * 0.21, -0.02, 0.696), (0.095, 0.11, 0.097), DRESS)
        sphere((s * 0.064, -0.17, 0.715), (0.072, 0.038, 0.065), WHITE)
        cyl((s * 0.1, 0, 0.17), 0.065, 0.3, SKIN, v=10)
        sphere((s * 0.1, -0.04, 0.04), (0.08, 0.12, 0.06), SHOE)
    cyl((0, 0, 0.5), 0.33, 0.55, DRESS, v=24, r2=0.17, bevel=0.04)
    sphere((0, 0, 0.77), (0.18, 0.16, 0.08), DRESS)
    torus((0, 0, 0.27), 0.31, 0.04, WHITE, ms=24, mn=6)
    for i in range(14):
        a = math.tau*i/14
        sphere((.298*math.cos(a),.298*math.sin(a),.361),.021,WHITE,8,5)
    for s in (-1,1):
        for i in range(5):
            a = math.tau*i/5
            sphere((s*.356+.053*math.cos(a),-.078,1.2+.053*math.sin(a)),.031,WHITE,8,5)
        sphere((s*.068,.238,.553),(.078,.039,.048),HOTPINK,rot=(0,-s*.4,0))
        cyl((s*.1,0,.113),.071,.043,WHITE,v=10)
    return g.done("player_girl_body")

def boy():
    g = Group()
    face()
    sphere((0, 0.06, 1.17), (0.36, 0.34, 0.3), HAIR)
    sphere((-0.08, -0.18, 1.31), (0.23, 0.15, 0.113), HAIR, rot=(0, -0.34, 0))
    sphere((0.18, -0.14, 1.28), (0.16, 0.14, 0.1), HAIR, rot=(0, 0.65, 0))
    for sd in (-1, 1):
        sphere((sd * 0.34, 0.0, 1.05), (0.06, 0.05, 0.08), SKIN)
        sphere((sd * 0.295, -0.045, 0.58), (0.07, 0.07, 0.155), SKIN, rot=(-0.2, -sd * 0.42, 0))
        sphere((sd * 0.246, -0.02, 0.685), (0.095, 0.11, 0.11), TEAL)
        cyl((sd * 0.11, 0, 0.17), 0.07, 0.3, SKIN, v=10)
        sphere((sd * 0.11, -0.04, 0.04), (0.09, 0.13, 0.07), WHITE)
    cyl((0, 0, 0.6), 0.3, 0.45, TEAL, v=24, r2=0.22, bevel=0.05)
    sphere((0, 0, 0.82), (0.2, 0.17, 0.07), TEAL)
    cyl((0, 0, 0.33), 0.29, 0.18, "#2b3a8f", v=24, bevel=0.04)
    sphere((0, -0.266, 0.59), (0.059, 0.025, 0.059), MARI)
    for i in range(8):
        a = i*math.pi/4
        sphere((0.091*math.sin(a), -0.262+0.016*math.cos(a), 0.59+0.091*math.cos(a)),
               (0.012, 0.02, 0.022), MARI, 10, 6, (0, a, 0))
    for s in (-1,1):
        sphere((.105*s,-.169,.767),(.114,.044,.052),WHITE,rot=(0,-s*.43,0))
        sphere((.11*s,-.131,.086),(.053,.018,.013),TEAL,8,5)
    torus((0,0,.456),.288,.016,MARI,mn=5)
    return g.done("player_boy_body")

if HOME:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    MATS.clear()
    for build in (girl, boy):
        body = build()
        body.parent = empty("player_" + build.__name__, (0, 0, 0))
    for name, build in [("bunny", bunny), ("parrot", parrot), ("ajo", axolotl)]:
        root = build()
        root.name = "pet_" + name
        root.location = (0, 0, 0)
    # Each animated part keeps its own pivot. Only the dress, shirt and
    # scarf need distinct colours after export for wardrobe recolouring.
    for obj in bpy.context.scene.objects: bake(obj, M, {"m"+DRESS, "m"+TEAL, "m"+SCARF})
    glb = os.path.join(OUT, "characters.glb")
    export_model(glb)
    patch_nodes(glb, characters=True)
    print("BUILT", glb, os.path.getsize(glb), "bytes")
