# Original low-poly shop items and their transparent inventory icons.
# Run from the repo root: blender -b --factory-startup --python world/src/build_items.py
import bpy
import sys
from math import cos, sin, pi, tau, atan2, hypot, radians
from mathutils import Vector, Matrix
from pathlib import Path

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from details import Paint, bake

OUT = Path(__file__).resolve().parents[1]
ICONS = OUT.parent / "art" / "items"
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
        md = o.modifiers.new("b", "BEVEL"); md.width = bevel; md.segments = 1 if bevel < .027 else seg; md.limit_method = "ANGLE"
        bpy.ops.object.modifier_apply(modifier=md.name)
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
        o.data.set_sharp_from_angle(angle=radians(angle))
    return o

def sphere(loc, sc, mat, seg=12, rings=8, rot=(0, 0, 0)):
    radius = max(sc) if isinstance(sc, (tuple, list)) else sc
    if radius < .088: seg, rings = min(seg, 8), min(rings, 5)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=rings, radius=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.scale = sc if isinstance(sc, (tuple, list)) else (sc, sc, sc)
    return _finish(o, mat, angle=80)

def cyl(loc, r, h, mat, v=16, rot=(0, 0, 0), bevel=0.0, r2=None):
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
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=ms, minor_segments=mn, location=loc, rotation=rot)
    return _finish(bpy.context.active_object, mat, angle=80)


MARI, LEAF, SAGE, INK = "#ffc300", "#55ae73", "#8dd26d", "#56344a"
BERRY, SEA, WATER, ROPE = "#de507d", "#54bfca", "#82ddf3", "#ffe0a0"
HONEY, COCOA, ORANGE = "#edb47b", "#80503d", "#ff8b38"
FACE = (pi / 2, 0, 0)
SIDES = (-1, 1)


def rod(a, b, r, col, r2=None, v=10):
    a, b = Vector(a), Vector(b)
    return cyl((a + b) / 2, r, (b - a).length, col, v=v, r2=r2,
               rot=(b - a).to_track_quat('Z', 'Y').to_euler())


def panel(points, col):
    mesh = bpy.data.meshes.new("panel")
    mesh.from_pydata(points, [], [tuple(range(len(points)))])
    obj = bpy.data.objects.new("panel", mesh)
    bpy.context.collection.objects.link(obj)
    # The world's Lambert materials only draw front faces.
    bpy.context.view_layer.objects.active = obj
    solid = obj.modifiers.new("cloth", "SOLIDIFY")
    solid.thickness = .012
    bpy.ops.object.modifier_apply(modifier=solid.name)
    return _finish(obj, col, smooth=False)


def angles(n):
    return [i * tau / n for i in range(n)]


def flower(x, y, z, r, col=WHITE, middle=MARI, yaw=0):
    for a in angles(5):
        d = r * .58 * sin(a)
        sphere((x + d*cos(yaw), y + d*sin(yaw), z + r * .58 * cos(a)),
               (r * .44, r * .26, r * .44), col, 8, 5, rot=(0, 0, yaw))
    sphere((x + .18*r*sin(yaw), y - .18*r*cos(yaw), z), .38*r, middle, 8, 6)


def ribbon(x, y, z, r, col, knot):
    for s in SIDES:
        loop = sphere((x + .55 * r * s, y, z + .12 * r), (.57 * r, .26 * r, .42 * r),
                      col, rot=(0, -s * .22, 0))
        for v in loop.data.vertices:
            v.co.z *= 1 + .68*s*v.co.x
        box((x + s * .32 * r, y, z - .38 * r), (.32 * r, .24 * r, .95 * r),
            col, rot=(0, -s * .55, 0), bevel=r * .09)
    sphere((x, y - .12 * r, z), (.26 * r, .28 * r, .32 * r), knot)


# Bake the primitives into a single mesh per rigid part. Item and wear
# origins are always at the feet. Only the animated mesh has a local pivot.
class Model:
    def __init__(self, name):
        self.name = name
        self.root = None
        self.before = set(scene.objects)

    def join(self, name, pivot=(0, 0, 0)):
        bpy.context.view_layer.update()
        bpy.ops.object.select_all(action="DESELECT")
        parts = [o for o in scene.objects if o not in self.before]
        for o in parts:
            o.select_set(True)
        bpy.context.view_layer.objects.active = parts[0]
        if len(parts) > 1:
            bpy.ops.object.join()
        obj = bpy.context.active_object
        obj.name = obj.data.name = name
        obj.data.transform(Matrix.Translation(-Vector(pivot)) @ obj.matrix_world)
        obj.matrix_world = Matrix.Translation(pivot)
        return obj

    def moving(self, pivot):
        """Everything after this call forms the one animated child."""
        self.root = self.join(self.name)
        self.before = set(scene.objects)
        self.pivot = pivot

    def finish(self):
        if self.root is None:
            return self.join(self.name)
        child = self.join(self.name.removeprefix("item_") + "_anim", self.pivot)
        child.parent = self.root
        return self.root


# ---------- cozy things ----------
def bench(m):
    for x in (-.61, .61):
        for y in (-.21, .21):
            box((x, y, .21), (.115, .115, .42), BROWN)
        box((x, .24, .65), (.10, .10, .66), BROWN)
        box((x, -.22, .5), (.09, .09, .36), WOOD)
        box((x, 0, .66), (.15, .6, .09), HONEY)
    for i in range(3):
        box((0, .21 * (i-1), .405), (1.57, .195, .085), HONEY)
    for i in range(2):
        box((0, .18, .68 + .21 * i), (1.6, .09, .19), PINK if i else PINK2)
    flower(0, .127, .86, .115)


def picnic(m):
    box((0, 0, .025), (1.49, 1.29, .05), CREAM)
    for i in range(7):
        for j in range(6):
            box(((i - 3)*.205, (j - 2.5)*.205, .051), (.205, .205, .009),
                [WHITE, PINK2, BERRY][i % 2 + j % 2], bevel=0)
    for s in SIDES:
        for j in range(10):
            box((s * .78, j * .13 - .585, .029), (.11, .058, .025), PINK, bevel=.01)
    # Wicker basket with a handle and fruit
    box((-.4, .29, .17), (.48, .36, .23), WOOD, bevel=.06)
    box((-.4, .29, .265), (.51, .39, .06), HONEY)
    torus((-.4, .29, .29), .19, .023, BROWN, FACE)
    for x, y, c in [(-.52, .26, BERRY), (-.36, .35, SAGE), (-.32, .2, MARI)]:
        sphere((x, y, .32), .094, c)
        rod((x, y, .4), (x+.02, y, .45), .013, COCOA)


def lantern(m):
    for z, r, h, c in [(.06, .28, .12, COCOA), (.15, .22, .1, WOOD),
                       (.7, .26, .07, COCOA), (.88, .085, .09, GOLD)]:
        cyl((0, 0, z), r, h, c, bevel=.018)
    cyl((0, 0, .79), .33, .18, HOTPINK, v=8, r2=.09)
    torus((0, 0, 1.02), .126, .024, COCOA, FACE)
    for a in angles(6):
        cyl((cos(a)*.214, sin(a)*.214, .43), .021, .51, BROWN, v=8)
    m.moving((0, 0, .43))
    cyl((0, 0, .43), .206, .49, M("#ffcf66", .47), v=12, bevel=.035)


def banner(m):
    for s in SIDES:
        x = s * .91
        cyl((x, 0, .88), .048, 1.76, WOOD, v=10)
        cyl((x, 0, .08), .099, .16, BROWN, bevel=.02)
        sphere((x, 0, 1.8), .085, GOLD)
    m.moving((0, 0, 1.69))
    for i, c in enumerate([HOTPINK, SEA, MARI, LAV2, CORAL, MINT2]):
        x = (i - 2.5) * .30
        z = 1.54 + .18*x*x
        rod((x-.15, 0, 1.54+.18*(x-.15)**2), (x+.15, 0, 1.54+.18*(x+.15)**2), .014, ROPE)
        box((x, 0, z-.165), (.26, .026, .36), c, bevel=.01)
        for j in (-1, 0, 1):
            sphere((x+.083*j, 0, z-.336), (.047, .014, .05), c, 8, 5)
        for j in (-1, 1):
            for k in (-1, 1):
                box((x+.047*j, 0, z-.17+.056*k), (.055, .031, .055), CREAM,
                    rot=(0, pi/4, 0), bevel=0)


def umbrella(m):
    cyl((0, 0, .93), .041, 1.86, WOOD)
    cyl((0, 0, .055), .20, .11, MINT2, bevel=.035)
    for i, a in enumerate(angles(12)):
        b = a + tau/12
        c = [PINK, WHITE, MINT, WHITE][i % 4]
        panel([(0, 0, 1.87), (.91*cos(a), .91*sin(a), 1.46), (.91*cos(b), .91*sin(b), 1.46)], c)
        mid = (a + b)/2
        sphere((.875*cos(mid), .875*sin(mid), 1.456), (.05, .241, .11), c, rot=(0, 0, mid))
    sphere((0, 0, 1.89), .077, GOLD)


def campfire(m):
    for i, a in enumerate(angles(10)):
        sphere((.594*cos(a), .594*sin(a), .108), (.14, .19, .117+.03*(i%2)),
               STONE if i%2 else ROCK, rot=(0, 0, a))
    for a in angles(6):
        x, y = .44*cos(a), .44*sin(a)
        rod((x, y, .12), (-.18*x, -.18*y, .34), .109, COCOA)
        rod((x, y, .12), (1.025*x, 1.025*y, .115), .083, HONEY)
    m.moving((0, 0, .23))
    for x, y, z, r, c, tilt in [(0, .09, .97, .306, "#ff6634", .14), (-.2, -.06, .78, .16, ORANGE, -.12),
                                 (.19, -.04, .7, .17, ORANGE, .12), (.04, -.18, .73, .2, MARI, -.1)]:
        flame = M(c, .32)
        sphere((x, y, .43), (r, r*.81, r*.85), flame)
        rod((x, y, .45), (x+tilt, y, z), r*.98, flame, .012)
    for x, z in [(-.2, .99), (.27, .88), (.03, 1.14)]:
        sphere((x, 0, z), (.035, .035, .061), M(GOLD, .45), 8, 5)


def hammock(m):
    for s in SIDES:
        rod((s*.85, 0, .05), (s*1.1, 0, 1.17), .072, BROWN)
        box((s*.858, 0, .055), (.18, .79, .11), WOOD)
        sphere((s*1.1, 0, 1.18), .086, GOLD)
    m.moving((0, 0, 1.06))
    for s in SIDES:
        for y in (-.34, 0, .34):
            rod((s*1.08, 0, 1.06), (s*.8, y, .72+.7*y*y), .021, ROPE)
    for i, c in enumerate([SEA, WHITE, MINT, PINK, WHITE, SEA]):
        y = (i-3)*.12
        for j in range(10):
            x = -.8 + .16*j
            panel([(a, b, .32+.625*a*a+.7*b*b)
                   for a, b in [(x,y), (x+.16,y), (x+.16,y+.12), (x,y+.12)]], c)
    sphere((-.56, 0, .605), (.18, .29, .09), PINK2, rot=(0, .55, 0))


def mailbox(m):
    box((0, 0, .427), (.14, .14, .854), WOOD)
    box((0, 0, .8), (.57, .58, .1), BROWN)
    box((0, 0, .975), (.51, .565, .31), HOTPINK)
    cyl((0, 0, 1.107), .255, .565, HOTPINK, rot=FACE, bevel=.018)
    box((0, -.292, 1.013), (.45, .045, .31), PINK)
    cyl((0, -.292, 1.106), .224, .045, PINK, rot=FACE)
    box((0, -.32, 1.146), (.325, .03, .058), INK)
    flower(0, -.327, .984, .09)
    box((.271, 0, 1.27), (.045, .048, .45), GOLD)
    box((.278, -.092, 1.454), (.047, .213, .125), BERRY)
    sphere((.296, 0, 1.065), .055, MARI)


def fountain(m):
    for z, r, h, c in [(.1, 1.02, .2, ROCK), (.21, .97, .14, STONE),
                       (.53, .18, .68, CREAM), (.865, .57, .146, LAV)]:
        cyl((0, 0, z), r, h, c, 28, bevel=.054)
    torus((0, 0, .3), .949, .087, CREAM, ms=32)
    torus((0, 0, .94), .535, .064, CREAM)
    m.moving((0, 0, .28))
    for z, r in [(.294, .903), (.945, .5)]:
        cyl((0, 0, z), r, .075, WATER, v=32)
    for a in angles(7):
        x, y = cos(a), sin(a)
        sphere((.63*x, .63*y, .642), (.045, .044, .367), SEA, rot=(0, -.24, a))
        sphere((.717*x, .717*y, .332), (.12, .1, .065), WHITE)
    for a in angles(5):
        sphere((.11*cos(a), .11*sin(a), 1.116), (.07, .07, .248), WATER, rot=(0, .46, a))
    sphere((0, 0, 1.23), (.102, .102, .35), SEA)
    sphere((0, 0, 1.68), .073, WATER)


# ---------- play ----------
def kite(m):
    cyl((0, 0, .23), .048, .46, WOOD)
    cyl((0, 0, .36), .088, .133, LAV)
    m.moving((0, 0, .38))
    rod((0, 0, .38), (.14, 0, 1.78), .012, ROPE)
    corners = [(0, 0, 2.46), (-.386, 0, 2.05), (.14, 0, 1.47), (.47, 0, 2.05)]
    for i, c in enumerate([PINK, MARI, MINT2, LAV2]):
        panel([(.06, -.083, 2.05), corners[i], corners[(i+1)%4]], c)
        rod(corners[i], corners[(i+1)%4], .014, HONEY)
    tail = [corners[2], (.32, 0, 1.26), (.39, 0, 1.01), (.26, 0, .778)]
    for a, b, c in zip(tail, tail[1:], [BERRY, SEA, MARI]):
        rod(a, b, .013, HONEY)
        ribbon(*b, .103, c, CREAM)


def swing(m):
    for s in SIDES:
        for t in SIDES:
            rod((.73*s, .54*t, .04), (.73*s, 0, 2.18), .071, WOOD)
            sphere((.73*s, .54*t, .062), (.095, .095, .076), MINT2)
        rod((s*.73, -.379, .72), (s*.73, .379, .72), .044, HONEY)
    rod((-.91, 0, 2.135), (.91, 0, 2.135), .092, MINT2)
    for s in SIDES:
        sphere((s*.92, 0, 2.135), .106, GOLD)
    m.moving((0, 0, 2.135))
    for x in (-.414, .414):
        cyl((x, 0, 1.34), .03, 1.61, ROPE, v=8)
        sphere((x, 0, .52), .061, BROWN)
    box((0, 0, .47), (1.023, .49, .112), PINK, bevel=.05)
    box((0, 0, .408), (.936, .44, .052), HOTPINK)


def trampoline(m):
    for a in angles(8):
        cyl((.858*cos(a), .858*sin(a), .21), .058, .42, LAV2)
        sphere((.858*cos(a), .858*sin(a), .053), (.097, .097, .053), SEA)
    cyl((0, 0, .416), .942, .092, "#6964aa", v=32, bevel=.03)
    torus((0, 0, .45), .922, .12, MINT2, ms=32, mn=8)
    torus((0, 0, .462), .597, .018, LAV, ms=32)
    for i, a in enumerate(angles(10)):
        b = a + pi/5
        panel([(0, 0, .468), ((.33 if i%2 else .145)*cos(a), (.33 if i%2 else .145)*sin(a), .468),
               ((.145 if i%2 else .33)*cos(b), (.145 if i%2 else .33)*sin(b), .468)], GOLD)


def slide(m):
    for x in (-.36, .36):
        rod((x, 1.006, 0), (x, .565, 1.397), .056, SEA)
        cyl((x, .48, .656), .053, 1.31, MINT2)
        sphere((x, .565, 1.404), .078, MARI)
    for i in range(5):
        box((0, .93 - .076*i, .212 + .24*i), (.736, .166, .076), HONEY)
    path = [(.704, 1.233), (.363, 1.233), (.166, 1.156), (-.606, .306), (-.806, .156), (-1.105, .156)]
    for (y, z), (yn, zn) in zip(path, path[1:]):
        box((0, (y+yn)/2, (z+zn)/2), (.717, hypot(y-yn, z-zn)+.038, .107), YELLOW,
            rot=(atan2(z-zn, y-yn), 0, 0))
        for x in (-.35, .35):
            rod((x, y, z+.085), (x, yn, zn+.085), .076, HOTPINK)
    for y, z in path:
        for x in (-.35, .35):
            sphere((x, y, z+.085), .077, HOTPINK)
    box((0, -.94, .07), (.6, .2, .14), MINT2)


def easel(m):
    for p in ((-.455, -.154, .02), (.455, -.154, .02), (0, .453, .02)):
        rod(p, (0, 0, 1.542), .046, WOOD)
    box((0, -.15, .566), (1.036, .253, .095), BROWN)
    box((0, -.161, 1.03), (.935, .081, .81), CREAM)
    box((0, -.211, 1.03), (.824, .029, .704), "#a0e2fd")
    sphere((.188, -.239, 1.216), (.101, .017, .101), MARI)
    for x, z, r, c in [(-.158, .862, .244, LEAF), (.158, .82, .239, SAGE)]:
        sphere((x, -.252, z), (r, .022, .155), c)
    box((0, -.277, .752), (.816, .031, .15), SAGE)
    for x, z in [(-.196, 1.235), (-.136, 1.253), (-.085, 1.218)]:
        sphere((x, -.24, z), (.069, .023, .059), WHITE)
    for x in (-.24, -.04, .19):
        flower(x, -.298, .809, .055, PINK if x > 0 else WHITE)


def telescope(m):
    for a in angles(3):
        rod((.541*cos(a), .541*sin(a), .02), (0, 0, 1.003), .051, WOOD)
        sphere((.541*cos(a), .541*sin(a), .052), .064, COCOA)
    sphere((0, 0, 1.046), .143, GOLD)
    m.moving((0, 0, 1.046))
    def at(t):
        return (t*.784, -t*.33, 1.194 + t*.525)
    for a, b, r, c in [(-.601, -.41, .092, INK), (-.442, -.146, .125, LAV2),
                       (-.176, .44, .176, "#7862bc"), (-.211, -.132, .19, GOLD),
                       (.329, .492, .217, GOLD), (.491, .508, .172, INK), (.507, .522, .128, SEA)]:
        rod(at(a), at(b), r, c, v=20)
    sphere(Vector(at(.525)) + Vector((-.032, 0, .047)), .035, WHITE)


def piano(m):
    for x in (-.62, .62):
        for y in (-.225, .22):
            box((x, y, .267), (.142, .15, .534), LAV2)
            box((x, y, .062), (.173, .174, .124), GOLD)
    box((0, .135, .72), (1.455, .433, 1.27), LAV, bevel=.064)
    box((0, .135, 1.355), (1.565, .517, .106), LAV2, bevel=.048)
    box((0, -.186, .582), (1.488, .516, .153), LAV2)
    for i in range(14):
        x = (i-6.5)*.094
        box((x, -.252, .691), (.089, .333, .088), WHITE, bevel=.009)
        if i % 7 not in (2, 6):
            box((x+.047, -.178, .754), (.052, .191, .065), INK, bevel=.01)
    for s in SIDES:
        box((s*.707, -.24, .71), (.104, .396, .185), LAV)
        box((s*.105, -.164, .136), (.091, .278, .072), GOLD)
    for x in (-.24, .24):
        flower(x, -.107, 1.054, .086, PINK)
    flower(0, -.112, 1.091, .132)


def hottub(m):
    for i, a in enumerate(angles(24)):
        box((1.079*cos(a), 1.079*sin(a), .364), (.149, .281, .717),
            WOOD if i % 2 else HONEY, rot=(0, 0, a))
    for z in (.161, .521):
        torus((0, 0, z), 1.147, .035, BROWN, ms=32)
    torus((0, 0, .717), 1.085, .093, CREAM, ms=32)
    cyl((0, 0, .586), 1.033, .142, WATER, v=32)
    box((0, .91, .81), (.653, .24, .302), MINT, bevel=.097)
    m.moving((0, 0, .656))
    for i, a in enumerate(angles(14)):
        r = .051 + .023 * (i%4)
        x, y = .785*cos(a), .785*sin(a)
        sphere((x, y, .68 + .036*(i%3)), r, WHITE if i%2 else "#cff9ff", 10, 6)
        if i % 3 == 0:
            sphere((x*.799, y*.799, .93 + .127*(i%2)), .061, "#baf8ff", 10, 6)


# ---------- garden and farm ----------
def sunflower(m):
    for s in SIDES:
        sphere((s*.112, 0, .088), (.196, .082, .064), SAGE, rot=(0, -s*.31, 0))
    m.moving((0, 0, 0))
    cyl((0, 0, .461), .036, .922, LEAF, v=8)
    for s in SIDES:
        sphere((s*.14, 0, .424+s*.09), (.187, .071, .081), LEAF, rot=(0, -s*.61, 0))
    for i, a in enumerate(angles(12)):
        sphere((.245*sin(a), -.049, .952+.245*cos(a)), (.085, .048, .149),
               GOLD if i % 2 else MARI, 10, 6, rot=(0, a, 0))
    sphere((0, -.074, .952), (.189, .105, .189), COCOA)
    for a in angles(7):
        sphere((.104*sin(a), -.159, .952+.104*cos(a)), .023, HONEY, 8, 5)


def planter(width, depth, col):
    box((0, 0, .132), (width, depth, .247), col, bevel=.062)
    box((0, 0, .248), (width-.108, depth-.108, .074), COCOA)
    for s in SIDES:
        box((0, s*(depth-.068)/2, .252), (width+.04, .092, .102), HONEY)
        box((s*(width-.068)/2, 0, .252), (.092, depth, .102), HONEY)


def flowerbed(m):
    planter(1.223, .54, MINT2)
    for i, c in enumerate([HOTPINK, GOLD, WHITE, LAV2, CORAL]):
        x, z = .231*(i-2), .557+.147*(i%2)
        rod((x, 0, .267), (x, 0, z), .022, LEAF)
        for s in SIDES:
            sphere((x+.062*s, 0, .382), (.096, .046, .051), SAGE, 8, 5, rot=(0, -.55*s, 0))
        flower(x, -.058, z, .154, c, COCOA if i == 1 else MARI)


def carrots(m):
    planter(1.49, 1.16, WOOD)
    patch = [(x, y) for x in (-.464, 0, .464) for y in (-.249, .249)]
    for x, y in patch:
        sphere((x, y, .312), (.185, .17, .142), ORANGE)
        box((x-.046, y-.16, .345), (.112, .025, .022), "#d7682c", bevel=.007)
    m.moving((0, 0, .414))
    for x, y in patch:
        for s in (-1, 0, 1):
            sphere((x+.082*s, y, .555), (.064, .066, .152 if s else .188),
                   SAGE if s else LEAF, 8, 6, rot=(0, s*.57, 0))


def cherry(m):
    cyl((0, 0, .79), .194, 1.58, BROWN, v=10, r2=.11)
    for s in SIDES:
        rod((0, 0, .852), (s*.5, 0, 1.55), .088, BROWN, .056)
        sphere((s*.26, 0, .092), (.292, .21, .117), SAGE)
    m.moving((0, 0, 1.18))
    for x, y, z, r, c in [(0, 0, 2.07, .848, PINK), (-.56, 0, 1.815, .585, PINK2),
                          (.574, 0, 1.794, .623, PINK), (0, -.487, 1.783, .596, PINK),
                          (0, .505, 1.752, .581, PINK), (.156, 0, 2.565, .578, PINK2)]:
        sphere((x, y, z), r, c, 14, 9)
    for p in [(-.632, -.543, 1.955), (.366, -.93, 1.816), (-.159, -.765, 2.354),
              (.612, -.568, 2.012), (.235, -.509, 2.786), (-.362, -.944, 1.675)]:
        flower(*p, .14)


def pond(m):
    sphere((0, 0, .038), (1.32, 1.024, .126), SEA, 26, 8)
    sphere((0, 0, .078), (1.203, .907, .11), WATER, 26, 8)
    for i, a in enumerate(angles(17)):
        sphere((1.212*cos(a), .93*sin(a), .095), (.168, .238, .111+.048*(i%3)),
               [STONE, ROCK, CREAM][i%3], 10, 6, rot=(0, 0, a))
    for x, y in [(-.571, -.228), (-.301, .285), (.656, .115)]:
        cyl((x, y, .195), .242, .052, LEAF, bevel=.021)
        for a in angles(6):
            sphere((x+.078*cos(a), y+.078*sin(a), .265), (.094, .059, .048), PINK2,
                   8, 5, rot=(0, -.497, a))
        sphere((x, y, .294), .061, GOLD)
    for i in range(3):
        x, z = -.91+.132*i, .545+.169*(i%2)
        cyl((x, .51, z/2), .019, z, LEAF, v=8)
        sphere((x, .51, z), (.051, .051, .159), BROWN, 8, 6)


def windmill(m):
    cyl((0, 0, 1.031), .825, 2.062, CREAM, r2=.561, bevel=.046)
    cyl((0, 0, .115), .863, .23, MINT2, bevel=.04)
    cyl((0, 0, 2.406), .825, .798, HOTPINK, r2=.064)
    torus((0, 0, 2.034), .769, .083, PINK2)
    sphere((0, 0, 2.813), .102, GOLD)
    box((0, -.789, .352), (.477, .19, .685), BROWN)
    cyl((0, -.784, .667), .238, .19, BROWN, rot=FACE)
    sphere((.139, -.896, .378), .042, GOLD)
    for s in SIDES:
        x = s*.459
        cyl((x, -.491, 1.033), .159, .164, SEA, rot=FACE)
        torus((x, -.58, 1.033), .144, .031, HONEY, FACE)
    rod((0, -.49, 1.925), (0, -.949, 1.925), .119, COCOA)
    m.moving((0, -.92, 1.925))
    for i, a in enumerate(angles(4)):
        a += pi/4
        for d, w, length, y, c in [(.633, .076, 1.247, -.92, WOOD),
                                     (.842, .303, .789, -.967, MINT2 if i%2 else LAV),
                                     (1.124, .311, .079, -1.001, WHITE)]:
            box((d*sin(a), y, 1.925+d*cos(a)), (w, .065, length), c, rot=(0, a, 0))
    flower(0, -1.024, 1.925, .246)


def coop(m):
    for x in (-.683, .683):
        for y in (-.264, .666):
            box((x, y, .194), (.162, .162, .388), BROWN)
    box((0, .2, .759), (1.614, 1.218, 1.059), YELLOW, bevel=.069)
    box((0, .2, .304), (1.735, 1.341, .164), WOOD)
    for s in SIDES:
        panel([(-.817, .2+.609*s, 1.243), (.817, .2+.609*s, 1.243), (0, .2+.609*s, 1.805)], HONEY)
        box((s*.473, .2, 1.536), (1.18, 1.532, .145), HOTPINK, rot=(0, s*.536, 0), bevel=.061)
        box((s*.753, -.424, .82), (.112, .115, .923), CREAM)
        box((s*.81, .194, .856), (.07, .616, .492), WOOD)
        for j in range(3):
            box((s*.84, .194, .712+j*.144), (.061, .541, .073), COCOA)
    box((-.279, -.424, .677), (.56, .084, .614), COCOA)
    cyl((-.279, -.425, .985), .28, .082, COCOA, rot=FACE)
    box((-.279, -.746, .182), (.57, .827, .069), WOOD, rot=(.43, 0, 0))
    for i in range(4):
        box((-.279, -1.045+.172*i, .09+i*.079), (.576, .051, .043), HONEY, rot=(.43, 0, 0))
    cyl((.393, -.435, .914), .193, .092, WATER, rot=FACE)
    torus((.393, -.488, .914), .191, .043, WHITE, FACE)
    flower(0, -.461, 1.499, .148)


def chicken(m):
    # Unique feather material for the world's white, brown and gold variants.
    feather = "#fff4df"
    for s in SIDES:
        cyl((s*.093, -.014, .109), .029, .183, ORANGE, v=8)
        sphere((s*.093, -.048, .037), (.062, .096, .035), ORANGE)
        sphere((s*.186, .049, .279), (.072, .154, .117), feather, rot=(.23, 0, 0))
        sphere((s*.045, .219, .381), (.069, .078, .164), feather, rot=(-.65, s*.3, 0))
    sphere((0, 0, .287), (.218, .247, .207), feather)
    m.moving((0, -.105, .388))
    sphere((0, -.133, .504), (.181, .182, .18), feather)
    for s in SIDES:
        sphere((s*.117,-.258,.469),(.036,.022,.021),BERRY,8,5)
        sphere((s*.091, -.286, .524), .029, INK)
        sphere((s*.091+.008, -.307, .536), .009, WHITE, 8, 5)
    rod((0, -.296, .485), (0, -.411, .46), .063, MARI, .01, 6)
    sphere((0, -.293, .402), (.038, .034, .054), BERRY)
    for i in (-1, 0, 1):
        sphere((0, -.133+i*.071, .671), (.045, .052, .067 if i else .094), BERRY, 10, 6)


# ---------- farm ----------
def face(y, z, spacing=.127):
    for s in SIDES:
        x = s*spacing
        sphere((x, y, z), (.038, .032, .048), INK)
        sphere((x+.008, y-.026, z+.018), .013, WHITE, 8, 5)
        sphere((1.28*x, y+.024, z-.061), (.046, .018, .023), CORAL)
        for j in (-1,1):
            sphere((1.28*x+j*.014,y+.005,z-.058),.006,WHITE,6,4)


def critter(m, kind, coat, ears):
    piggy, wool, bunny = kind == "pig", kind == "sheep", kind == "rabbit"
    calf, kid = kind == "cow", kind == "goat"
    sphere((0, .055, .391), (.34, .445, .313), coat)
    for s in SIDES:
        for t in SIDES:
            x, y = .183*s, .065+.232*t
            sphere((x, y, .168), (.096, .104, .162), coat)
            sphere((x, y-.031, .064), (.091, .136 if bunny else .097, .064),
                   WHITE if bunny else COCOA if not piggy else HOTPINK)
        if calf:
            sphere((s*.277, .132, .482), (.081, .204, .155), INK, rot=(0, -.39*s, 0))
        if wool:
            for j in range(5):
                a = j*1.15
                sphere((.22*s, .067+.292*cos(a), .405+.173*sin(a)), .165, WHITE)
    if piggy:
        torus((0, .504, .477), .06, .024, HOTPINK, FACE)
    else:
        sphere((0, .47, .466), .132 if bunny else .09, WHITE if not calf else INK)
    if wool or calf or kid:
        torus((0, -.251, .556), .235, .048, BERRY)
        sphere((0, -.49, .425), .086, GOLD)
        cyl((0,-.498,.382),.085,.023,HONEY,10)
        sphere((0,-.565,.421),.021,COCOA)
    if calf:
        for s in SIDES:
            sphere((s*.22,.32,.521),(.08,.117,.086),INK)
    if wool:
        for i in range(4): sphere((0,.35-i*.165,.629),.122,WHITE)
    if piggy:
        for i in range(3):
            sphere((.27,.25-.105*i,.496+.067*(i%2)),.061,ears)
    m.moving((0, -.261, .56))
    sphere((0, -.307, .652), (.345, .289, .289), PEACH if wool else coat)
    for s in SIDES:
        if bunny:
            sphere((s*.151, -.24, 1.066), (.101, .087, .275), coat, rot=(-.18, s*.19, 0))
            sphere((s*.151, -.306, 1.07), (.058, .03, .203), PINK, rot=(-.18, s*.19, 0))
        else:
            sphere((s*.314, -.282, .831 if piggy else .777), (.093, .065, .164), ears,
                   rot=(0, s*(.52 if piggy else 1.33), 0))
        if not bunny:
            sphere((s*.347,-.332,.859 if piggy else .779),(.054,.026,.103),PINK2,
                   rot=(0,s*(.52 if piggy else 1.33),0))
        else:
            for j in [-1,1]:
                rod((s*.081,-.608,.578),(s*.244,-.587,.582+j*.047),.006,COCOA,v=5)
        if calf or kid:
            rod((s*.19, -.264, .823), (s*.244, -.19, 1 if calf else 1.135), .072, HONEY, .019)
        if wool or kid:
            sphere((s*.136, -.401, .863), .124 if wool else .089, WHITE)
    if wool or kid:
        sphere((0, -.418, .899), .137, WHITE)
    if calf:
        sphere((-.128, -.523, .728), (.144, .078, .151), INK)
    if kid:
        rod((0, -.526, .531), (0, -.503, .341), .083, WHITE, .012)
    face(-.573, .69, .144)
    if piggy or calf:
        sphere((0, -.595, .58), (.179, .094, .113), "#ff93aa" if piggy else PINK2)
        for s in SIDES:
            sphere((s*.064, -.683, .59), (.023, .012, .034), BERRY)
    else:
        for s in SIDES:
            sphere((s*.052, -.565, .582), (.074, .062, .061), CREAM)
        sphere((0, -.627, .618), (.04, .021, .026), HOTPINK if bunny else COCOA)


def cow(m): critter(m, "cow", WHITE, INK)
def pig(m): critter(m, "pig", "#ffb7bc", "#ff869f")
def goat(m): critter(m, "goat", HONEY, COCOA)
def rabbit(m): critter(m, "rabbit", "#efe1cf", PINK)
def sheep(m): critter(m, "sheep", WHITE, HONEY)


def duck(m):
    sphere((0, .01, .253), (.277, .336, .222), GLOW)
    sphere((0, .279, .335), (.15, .171, .116), GLOW, rot=(.4, 0, 0))
    for s in SIDES:
        sphere((s*.243, .043, .267), (.08, .195, .12), YELLOW)
        for j in (0,1):
            sphere((s*.302,.038+.087*j,.263),(.029,.079,.046),CREAM,9,6)
        sphere((s*.111, -.053, .048), (.092, .137, .047), ORANGE)
    m.moving((0, -.103, .417))
    sphere((0, -.163, .541), (.262, .239, .238), GLOW)
    face(-.373, .554, .119)
    sphere((0, -.413, .486), (.122, .113, .048), ORANGE)
    for s in SIDES:
        sphere((.038*s, -.136, .764), (.041, .05, .079), GLOW, rot=(-.4, s*.44, 0))


def bee(m):
    sphere((0, .047, .254), (.23, .321, .223), GOLD)
    for y in (.025, .211):
        cyl((0, y, .254), .232 if y < .1 else .201, .087, INK, rot=FACE, bevel=.018)
    sphere((0, -.189, .274), (.237, .214, .211), GOLD)
    face(-.374, .272, .109)
    for s in SIDES:
        rod((s*.09, -.2, .423), (s*.155, -.19, .565), .014, INK)
        sphere((s*.155, -.19, .565), .041, INK)
    m.moving((0, .07, .399))
    for s in SIDES:
        sphere((s*.164,.196,.474),(.143,.078,.047),"#a8e5f3",rot=(0,-s*.49,0))
        sphere((s*.182, .07, .514), (.209, .101, .061), "#d4faff", rot=(0, -s*.64, 0))


def shed(col, trim, w, h, back, barn=False):
    box((0, back, h/2), (2*w, .91, h), col, bevel=.055)
    y = back-.46
    # Plank cladding, ridge cap and roof seams stay on the shed mesh.
    box((0,back,h+w*.57),(.118,1.19,.13),CREAM,bevel=.037)
    for s in SIDES:
        for j in range(4):
            box((s*w*.54,back-.41+.272*j,h+w*.26+.083),(w*1.31,.025,.026),CREAM,
                rot=(0,s*.52,0),bevel=.004)
        for j in range(3):
            box((s*w*(.48+j*.156),y,h*.467),(.019,.035,h*.91),trim,bevel=.003)
        panel([(-w, back+s*.45, h-.04), (w, back+s*.45, h-.04), (0, back+s*.45, h+w*.58)], col)
        box((s*w*.54, back, h+w*.26), (w*1.37, 1.14, .14), trim, rot=(0, s*.52, 0), bevel=.055)
        box((s*(w-.05), y, h/2), (.107, .083, h), CREAM)
        box((s*w, back, h*.52), (.055, .52, .38), SEA)
        for d in (0, .5):
            box((s*w, back, h*.52), (.08, .51, .04), CREAM, rot=(pi*d, 0, 0))
    if barn:
        box((0, y, .485), (1.05, .12, .97), "#b54454")
        for s in SIDES:
            box((s*.52, y-.078, .511), (.09, .081, 1.02), WHITE)
            box((0, y-.082, .48), (1.33, .05, .077), WHITE, rot=(0, s*.72, 0))
        box((0, y-.082, 1), (1.19, .097, .117), WHITE)
        cyl((0, y, 1.365), .17, .084, SEA, rot=FACE)
        torus((0, y-.045, 1.365), .18, .04, WHITE, FACE)
    else:
        box((0, y, h*.26), (.47, .081, h*.52), COCOA)
        cyl((0, y, h*.49), .235, .081, COCOA, rot=FACE)
        flower(0, y-.07, h+.09, .141)


def paddock(col, trim, mud=False):
    shed(col, trim, .61, .84, .39)
    cyl((0, -.24, .046), .881, .09, "#c18368" if mud else SAGE, bevel=.035)
    for s in SIDES:
        for i in range(3):
            y = .013-.396*i
            box((s*.742, y, .291), (.109, .119, .582), HONEY)
            sphere((s*.742, y, .582), .085, trim)
        for z in (.215, .429):
            box((s*.746, -.39, z), (.08, .93, .102), CREAM)
        flower(s*.727, -.873, .28, .147, PINK if not mud else GOLD)


def sheeppen(m): paddock(LAV, LAV2)
def goatpen(m): paddock(YELLOW, SEA)
def pigsty(m): paddock(PEACH, CORAL, True)
def barn(m): shed("#e86161", "#704561", .878, 1.259, .237, True)


def hutch(m):
    shed(MINT, LEAF, .709, .887, .224)
    for s in SIDES:
        x = s*.453
        box((x, -.318, .367), (.269, .119, .521), WOOD)
        for i in range(3):
            box((x+(i-1)*.084, -.389, .367), (.034, .04, .491), CREAM)
        sphere((x, -.527, .149), (.11, .11, .158), ORANGE)
        for i in SIDES:
            sphere((x+i*.044, -.527, .335), (.055, .047, .11), SAGE, rot=(0, i*.48, 0))


def duckhouse(m):
    cyl((0, 0, .057), 1.204, .114, SEA, v=24, bevel=.052)
    cyl((0, 0, .11), 1.124, .052, WATER, v=24)
    shed(WHITE, BLUE, .548, .811, .441)
    for x, y in ((-.623, -.542), (.671, -.314), (.275, -.811)):
        cyl((x, y, .147), .211, .043, SAGE)
        flower(x, y, .231, .124, PINK)


def hive(m):
    for s in SIDES:
        box((s*.32, .15, .295), (.14, .683, .59), WOOD)
    box((0, .15, .442), (1.177, 1.114, .114), BROWN)
    for i in range(5):
        cyl((0, .15, .581+i*.174), .589-.018*i*i, .234, GOLD if i%2 else GLOW, bevel=.083)
    sphere((0, .15, 1.35), .146, GOLD)
    cyl((0, -.414, .722), .133, .14, COCOA, rot=FACE)
    flower(.231, -.32, .987, .137)
    for s in SIDES:
        flower(s*.485, -.435, .226, .181, PINK)
        rod((s*.485, -.435, 0), (s*.485, -.435, .226), .031, LEAF)


def trough(big):
    w, col = (1.02, SEA) if big else (.747, WOOD)
    box((0, 0, .105), (w, .371, .183), BROWN)
    for s in SIDES:
        box((0, s*.188, .184), (w, .056, .23), col)
        box((s*w*.48, 0, .184), (.062, .442, .293), HONEY)
    for i in range(7):
        sphere(((i-3)*w*.117, 0, .23), (.09, .145, .069+(i%2)*.031), GOLD)
    flower(0, -.224, .164, .085)


def feeder(m): trough(False)
def silo(m): trough(True)


def feed(m):
    sphere((0, 0, .273), (.286, .236, .283), ROPE)
    cyl((0, 0, .536), .116, .177, HONEY, r2=.204, bevel=.027)
    torus((0, 0, .486), .146, .033, BERRY)
    flower(0, -.235, .262, .124)


def produce(name):
    if name == "freshegg":
        egg()
    elif name in ("wool", "fluff"):
        for i in range(7):
            a = i*tau/7
            sphere((.148*cos(a), 0, .148*sin(a)), .135, WHITE if name == "wool" else PEACH)
        sphere((0, -.062, 0), .186, CREAM)
        ribbon(0, -.25, .012, .112, LAV if name == "wool" else PINK, BERRY)
    elif name == "truffle":
        for i in range(9):
            sphere((.139*sin(i*2), .144*cos(i*2), .062*sin(i*5)), .151, COCOA if i%2 else BROWN, 8, 6)
        sphere((.064, 0, .259), (.163, .065, .065), LEAF, rot=(0, -.56, 0))
    else:
        honey = name == "honey"
        cyl((0, 0, .232), .222, .464, GOLD if honey else WHITE, bevel=.069)
        cyl((0, 0, .474), .21 if honey else .133, .115, BERRY if honey else SEA, bevel=.018)
        flower(0, -.226, .243, .121, WHITE if honey else WATER)


# ---------- wardrobe (character-local coordinates, before pet scaling) ----------
def sunhat(m):
    cyl((0, .028, 1.376), .548, .071, "#ffd890", 32, bevel=.031)
    cyl((0, .028, 1.479), .357, .246, "#ffdf97", 28, r2=.291, bevel=.054)
    cyl((0, .028, 1.448), .354, .083, HOTPINK, 28, r2=.335, bevel=.012)
    flower(.207, -.261, 1.471, .099)


def crown(m):
    torus((0, .026, 1.365), .333, .031, LEAF, ms=28)
    for i, a in enumerate(angles(14)):
        x, y = .338*sin(a), .026-.338*cos(a)
        flower(x, y, 1.386, .086, [WHITE, PINK, GOLD, LAV][i%4], yaw=a)


def beanie(m):
    cap = sphere((0, .038, 1.343), (.392, .379, .29), LAV, 24, 12)
    for v in cap.data.vertices:
        v.co.z = max(v.co.z, .02)
    torus((0, .038, 1.378), .351, .068, LAV2, ms=28, mn=8)
    sphere((0, .038, 1.696), .107, WHITE)
    flower(.129, -.353, 1.394, .067, PINK2)


def bow(m):
    ribbon(.105, -.246, 1.47, .222, HOTPINK, PINK2)


def spectacles(x, y, z, radius, side, col):
    for s in SIDES:
        torus((s*x, y, z), radius, .014, col, FACE, ms=28)
        outer = (s*(x+radius), y, z)
        bend = (s*side, y+.188, z+.037)
        rod(outer, bend, .013, col)
        rod(bend, (s*side, .018, z+.024), .013, col)
        sphere(outer, .022, GOLD, 8, 6)
    rod((-x+radius, y, z+.009), (x-radius, y, z+.009), .014, col)


def glasses(m):
    spectacles(.12, -.336, 1.03, .094, .329, INK)


def pglasses(m):
    spectacles(.15, -.383, .86, .12, .413, "#8d477c")


def pbow(m):
    ribbon(.18, -.107, 1.285, .157, HOTPINK, MARI)


def ptophat(m):
    # In front of the ear roots so they can both swivel freely.
    cyl((0, -.164, 1.212), .184, .036, INK, 24, bevel=.014)
    cyl((0, -.164, 1.317), .107, .195, INK, 24, r2=.132, bevel=.016)
    cyl((0, -.164, 1.265), .119, .054, HOTPINK, 24, r2=.124)
    flower(.067, -.267, 1.269, .047)


def satchel(y, z, scale, col, flap):
    def p(x, dy, dz):
        return (x*scale, y+dy*scale, z+dz*scale)
    def size(w, d, h):
        return (w*scale, d*scale, h*scale)
    for s in SIDES:
        rod(p(s*.14, -.07, .071), p(s*.147, -.219, .14), .028*scale, flap)
        rod(p(s*.147, -.219, .14), p(s*.184, -.235, -.054), .026*scale, flap)
        rod(p(s*.184, -.235, -.054), p(s*.14, -.07, -.12), .026*scale, flap)
    torus(p(0, 0, .163), .068*scale, .018*scale, flap, FACE)
    box(p(0, 0, 0), size(.414, .231, .377), col, bevel=.091*scale)
    box(p(0, .094, .078), size(.398, .089, .187), flap, bevel=.044*scale)
    box(p(0, .106, -.076), size(.296, .101, .133), CREAM, bevel=.039*scale)
    sphere(p(0, .143, .033), .045*scale, GOLD)


def backpack(m):
    satchel(.3, .585, 1, MINT2, SEA)


def pbag(m):
    satchel(.291, .381, .648, LAV, LAV2)


# ---------- thumbnail-only props ----------
def dress(col):
    cyl((0, 0, .5), .33, .55, col, v=24, r2=.17, bevel=.04)
    torus((0, 0, .27), .31, .04, WHITE)
    for s in SIDES:
        sphere((s*.179, 0, .708), (.103, .124, .099), col)
        sphere((s*.062, -.143, .749), (.08, .045, .054), WHITE)
    torus((0, 0, .551), .225, .023, CREAM)
    ribbon(.104, -.215, .551, .083, WHITE, GOLD)


def scarf(col):
    torus((0, 0, .56), .26, .085, col, ms=28, mn=10)
    sphere((.13, -.26, .4), (.1, .05, .19), col, rot=(0, .25, 0))
    for i, a in enumerate(angles(11)):
        sphere((cos(a+.2)*.33, sin(a+.2)*.33, .56+.037*(-1)**i), .024, WHITE, 8, 5)
    for x, z in ((.12, .46), (.16, .37), (.115, .306)):
        sphere((x, -.302, z), .021, WHITE, 8, 5)


def egg():
    o = sphere((0, 0, .266), (.201, .201, .268), "#ffebcb", 24, 16)
    for v in o.data.vertices:
        v.co.x *= 1 - v.co.z*.159
        v.co.y *= 1 - v.co.z*.159
    for x, y, z, r in [(.029, -.198, .243, .026), (.093, -.166, .305, .018),
                       (.082, -.179, .18, .012), (-.085, -.163, .342, .019)]:
        sphere((x, y, z), r, HONEY, 8, 6)


def fishing_rod():
    rod((-.56, 0, 0), (-.217, 0, .54), .066, COCOA)
    rod((-.217, 0, .54), (.594, 0, 1.815), .046, HONEY, .019)
    for x, z in [(-.516, .071), (-.232, .518), (.278, 1.312), (.571, 1.78)]:
        rod((x, 0, z), (x+.027, 0, z+.042), .057, GOLD)
    cyl((-.159, -.035, .385), .145, .135, SEA, rot=FACE, bevel=.024)
    cyl((-.159, -.112, .385), .096, .035, GOLD, rot=FACE)
    rod((.594, 0, 1.815), (.632, 0, .203), .012, INK)
    sphere((.624, 0, .525), (.119, .119, .156), WHITE)
    sphere((.624, 0, .592), (.121, .121, .119), BERRY)
    torus((.555, 0, .184), .081, .016, INK, FACE)


def land(level):
    radius = .51 + level*.21
    cyl((0, 0, -.21), radius*.8, .32, CLIFF, v=32, r2=radius, bevel=.045)
    cyl((0, 0, -.098), radius+.09, .13, SAND, v=32, bevel=.04)
    cyl((0, 0, -.025), radius, .15, GRASS, v=32, bevel=.045)
    box((0, .1, .29), (.59,.49,.51), CREAM)
    for s in SIDES:
        box((s*.165,.1,.67), (.51,.66,.12), CORAL, (0,s*.71,0))
    box((0,-.161,.22), (.19,.06,.32), SEA)
    for i, (x,y,col) in enumerate([(-.6,.23,PINK), (.62,.32,MINT2), (.99,-.28,LAV), (-1.01,-.28,PINK)]):
        if i >= level: break
        cyl((x, y, .256), .063, .49, BROWN)
        for a, z, r in [(-.134,.531,.224),(.125,.545,.223),(0,.697,.243)]:
            sphere((x+a,y,z),r,col)
    for i in range(5):
        box((0,-radius+.33-i*.14,.063), (.33,.128,.06), WOOD, bevel=.014)
    for s in SIDES:
        for i in range(3):
            flower(s*(.33+.16*i), -.43, .135, .078, [WHITE, CORAL, LAV][i])

# ---------- inventory portraits ----------
# ---------- furniture ----------
ROSE, JAM, TEAL, PINE = "#f27d91", "#b94468", "#48b4aa", "#26726a"


def feet(x, y, h=.29):
    for i in SIDES:
        for j in SIDES:
            cyl((i*x, j*y, h/2), .066, h, BROWN, r2=.087)


def quilt(col, border):
    feet(.72, 1.06)
    box((0, 0, .32), (1.8, 2.55, .26), HONEY, bevel=.09)
    box((0, 1.2, .69), (1.87, .16, 1.28), WOOD, bevel=.076)
    for x in (-.83, .83):
        sphere((x, 1.2, 1.33), .115, GOLD)
    flower(0, 1.095, 1.1, .2)
    box((0, 0, .53), (1.72, 2.33, .34), CREAM, bevel=.14)
    box((0, .76, .74), (1.32, .64, .29), WHITE, bevel=.14, seg=4)
    box((0, -.39, .65), (1.79, 1.77, .37), col, bevel=.17, seg=4)
    box((0, .32, .795), (1.8, .32, .18), border, bevel=.08)
    stitches = Paint()
    for s in SIDES:
        for i in range(11):
            stitches.oval(s*.699,-.992+i*.103,.842,.013,.035,CREAM,6)
        for i in range(10):
            stitches.oval((i-4.5)*.14,-.421+s*.631,.842,.05,.013,CREAM,6)
        for i in range(5):
            x = s*(.082+i*.16)
            stitches.oval(x,.324,.889,.039,.052,WHITE,4)
    stitches.finish(M)
    for i in range(4):
        for j in range(3):
            x, y = (i-1.5)*.39, -.17-j*.39
            box((x, y, .835), (.17, .17, .012), CREAM if (i+j)%2 else border, (0, 0, pi/4), bevel=.005)


def bed(m):
    quilt(ROSE, PINK2)


def skybed(m):
    quilt(BLUE, MINT)


def seat(w, col, trim):
    feet(w-.2, .42)
    box((0, 0, .32), (2*w, 1.23, .37), trim, bevel=.14)
    box((0, .47, .81), (2*w-.06, .39, 1.12), col, bevel=.18, seg=4)
    n = 2 if w > 1 else 1
    for i in range(n):
        x = (2*i+1-n)*(w-.2)/n
        box((x, -.12, .54), (2*(w-.2)/n, .99, .28), col, bevel=.135, seg=4)
        for a in SIDES:
            sphere((x+a*.215, .262, 1.03), .045, trim)
    for i in SIDES:
        box((i*(w-.13), -.06, .64), (.29, 1.17, .61), col, bevel=.14, seg=4)
    if n == 2:
        box((w-.53, .008, .97), (.56, .23, .59), YELLOW, (.22, -.24, .1), bevel=.11)
        flower(w-.53, -.115, .97, .178, WHITE, GOLD)


def sofa(m):
    seat(1.32, MINT2, TEAL)


def armchair(m):
    seat(.81, PINK, BERRY)


def table(m):
    feet(.39, .32, .64)
    box((0, 0, .68), (1.15, .98, .15), HONEY, bevel=.07)
    # A folded linen napkin and a pair of tiny spoons.
    box((-.27,0,.759),(.371,.657,.006),MINT,bevel=.002)
    for s in SIDES:
        box((-.27,.283*s,.765),(.355,.019,.005),CREAM,bevel=0)
        rod((.081,s*.328,.768),(.309,s*.328,.768),.014,GOLD,v=6)
        sphere((.328,s*.328,.769),(.063,.035,.012),GOLD,8,5)
    cyl((.16, 0, .78), .23, .045, CREAM)
    cyl((.16, 0, .89), .12, .19, ROSE, r2=.15)
    cyl((.16, 0, .986), .125, .009, COCOA)
    torus((.3, 0, .89), .072, .023, ROSE, FACE)
    for i in range(2):
        cyl((-.27, -.15+i*.26, .79), .12, .054, WOOD, 10, bevel=.018)
        for a in angles(3):
            sphere((-.27+.054*sin(a), -.15+i*.26+.054*cos(a), .818), .02, COCOA)


def floorlamp(m):
    cyl((0, 0, .07), .38, .14, BROWN, bevel=.04)
    cyl((0, 0, .17), .24, .12, GOLD, bevel=.035)
    cyl((0, 0, .96), .05, 1.63, WOOD)
    sphere((0, 0, 1.48), .136, GOLD)
    rod((.24, 0, 1.68), (.24, 0, 1.17), .013, BROWN)
    sphere((.24, 0, 1.17), .058, CORAL)
    m.moving((0, 0, 1.83))
    cyl((0, 0, 1.88), .49, .62, YELLOW, r2=.285)
    for a in angles(14):
        rod((.489*sin(a),.489*cos(a),1.58),(.28*sin(a),.28*cos(a),2.17),.014,PEACH,v=5)
        sphere((.43*sin(a), .43*cos(a), 1.58), (.106, .106, .08), PEACH)
    torus((0, 0, 2.19), .282, .029, CORAL)


def books(x, y, z, n):
    for i in range(n):
        h = .35+.065*(i*7%3)
        a = x+i*.152
        box((a, y, z+h/2), (.146, .34, h), [TEAL, YELLOW, ROSE, LAV2, BLUE][i%5], bevel=.014)
        box((a, y-.171, z+h-.1), (.118, .016, .024), CREAM, bevel=.005)


def bookshelf(m):
    box((0, .273, 1.12), (1.85, .07, 2.21), BROWN)
    for i in SIDES:
        box((i*.87, 0, 1.1), (.13, .62, 2.2), HONEY)
    for i in range(4):
        z = .13+i*.69
        box((0, 0, z), (1.92, .68, .114), WOOD)
        if i < 3:
            books(-.71, -.087, z+.054, [10, 6, 4][i])
    box((.48, -.026, 1.12), (.56, .47, .43), MINT, bevel=.04)
    box((.48, -.27, 1.16), (.25, .03, .105), WHITE)
    sphere((.44, -.01, 1.8), .235, YELLOW)
    sphere((.44, -.22, 1.79), (.116, .097, .077), ORANGE)
    for i in SIDES:
        sphere((.44+i*.1, -.212, 1.86), .031, INK)


def plantpot(m):
    cyl((0, 0, .31), .265, .6, CORAL, r2=.39, bevel=.03)
    torus((0, 0, .556), .37, .056, PEACH)
    cyl((0, 0, .607), .344, .02, COCOA)
    for i, a in enumerate(angles(10)):
        d = .27 if i%2 else .14
        loc = (d*sin(a), -d*cos(a), .87 if i%2 else 1.1)
        sphere(loc, (.177, .087, .447), [LEAF, SAGE, TEAL][i%3], rot=(.88 if i%2 else .36, 0, a))
    flower(0, -.32, .3, .16)


def desk(m):
    feet(.89, .34, .94)
    box((0, 0, .94), (2.14, 1.03, .14), HONEY, bevel=.065)
    box((-.63, 0, .72), (.64, .9, .31), MINT2)
    sphere((-.63, -.47, .72), .068, GOLD)
    books(-.88, .2, 1.01, 4)
    box((.11, -.12, 1.04), (.65, .45, .055), ROSE, (0, 0, .1))
    box((.11, -.12, 1.07), (.59, .42, .025), CREAM, (0, 0, .1))
    cyl((.78, .18, 1.15), .13, .28, BLUE)
    for i, c in enumerate([GOLD, LEAF, ROSE]):
        rod((.78, .18, 1.15), (.67+i*.11, .18, 1.55-i*.04), .028, c)


def mat(col, edge):
    for i, (r, c) in enumerate([(1.54, edge), (1.43, CREAM), (1.37, col)]):
        cyl((0, 0, .009+i*.01), r, .016, c, 48)
    for a in angles(24):
        sphere((1.23*cos(a), 1.23*sin(a), .038), (.092, .036, .008), CREAM, 8, 4, rot=(0, 0, a+pi/2))
    for a in angles(8):
        sphere((.47*cos(a), .47*sin(a), .04), (.4, .184, .012), CREAM, rot=(0, 0, a))
    cyl((0, 0, .05), .26, .012, GOLD, 24)


def rug(m):
    mat("#ee8692", JAM)


def pondrug(m):
    mat(MINT2, TEAL)


def picture(m):
    box((0, -.071, 0), (1.57, .14, 1.24), WOOD, bevel=.055)
    box((0, -.15, 0), (1.39, .06, 1.06), CREAM)
    box((0, -.182, 0), (1.21, .04, .91), BLUE)
    cyl((.29, -.21, .203), .164, .038, YELLOW, rot=FACE)
    for x, h, c, d in [(-.18, .26, PINE, .22), (.27, .05, LEAF, .25)]:
        panel([(x-.33, -d, -.43), (x+.33, -d, -.43), (x, -d, h)], c)


def portrait_flower(m):
    box((0, -.068, 0), (1.1, .13, 1.26), BROWN, bevel=.05)
    box((0, -.142, 0), (.94, .062, 1.11), YELLOW)
    rod((0, -.19, -.51), (0, -.19, .15), .029, PINE)
    for i in SIDES:
        sphere((i*.122, -.19, -.26), (.166, .048, .072), LEAF, rot=(0, -.56*i, 0))
    flower(0, -.21, .17, .335, ROSE)


def clock(m):
    cyl((0, -.091, 0), .59, .18, TEAL, 32, FACE, .04)
    cyl((0, -.19, 0), .5, .055, CREAM, 32, FACE)
    for a in angles(12):
        sphere((.413*cos(a), -.218, .413*sin(a)), .031, BROWN)
    for x, z in [(.29, .18), (-.19, .14)]:
        rod((0, -.236, 0), (x, -.236, z), .028, INK)
    sphere((0, -.26, 0), .069, CORAL)


def fridge(m):
    box((0, 0, 1.19), (1.4, 1.21, 2.38), TEAL, bevel=.16, seg=4)
    for z, h in [(.815, 1.53), (1.97, .736)]:
        box((0, -.564, z), (1.37, .29, h), MINT2, bevel=.13)
        box((-.46, -.746, z), (.092, .11, .38), CREAM, bevel=.044)
    box((.21, -.727, 1.72), (.4, .04, .5), CREAM, (0, .2, 0))
    flower(.21, -.767, 1.7, .13, ROSE)
    sphere((.17, -.766, 1.949), .064, GOLD)


def stove(m):
    box((0, 0, .57), (1.43, 1.24, 1.14), CREAM, bevel=.08)
    box((0, -.626, .466), (1.19, .09, .64), BROWN, bevel=.04)
    box((0, -.68, .466), (.99, .045, .42), INK)
    box((0, -.715, .77), (1.04, .09, .076), HONEY)
    for i in range(4):
        cyl((-.45+i*.3, -.656, .973), .087, .114, CORAL, rot=FACE)
    for i in SIDES:
        for j in SIDES:
            torus((i*.353, j*.29, 1.15), .205, .037, INK)
    cyl((-.35, .29, 1.34), .27, .34, ROSE, bevel=.04)
    sphere((-.35, .29, 1.52), (.284, .284, .09), JAM)
    sphere((-.35, .29, 1.615), .064, WOOD)


def aquarium(m):
    feet(.69, .3, .52)
    box((0, 0, .98), (1.62, .79, .87), WATER, bevel=.065)
    for z in (.51, 1.44):
        box((0, 0, z), (1.78, .93, .144), PINE, bevel=.06)
    for i in range(11):
        sphere((-.69+i*.137, -.398, .61), (.11, .06, .074), [YELLOW, PEACH, WHITE][i%3])
    for i in SIDES:
        for j in SIDES:
            sphere((i*.62, -.4, .81), (.055, .045, .24), LEAF if j>0 else TEAL, rot=(0, j*.29, 0))
        for j in range(3):
            torus((i*(.39+.043*(-1)**j), -.414, 1.06+.103*j), .034, .009, WHITE, FACE, 10)
    m.moving((0, 0, 1))
    for i in SIDES:
        z = 1+i*.118
        sphere((.22*i, -.417, z), (.173, .082, .125), ORANGE if i>0 else ROSE)
        sphere((.037*i, -.418, z), (.052, .05, .092), GOLD)
        sphere((.293*i, -.49, z+.018), .026, INK)


def beanbag(m):
    sphere((0, .23, .53), (.75, .55, .62), LAV2, 20, 12, (.36, 0, 0))
    sphere((0, -.119, .349), (.83, .67, .37), LAV, 20, 12)
    flower(.49, -.603, .423, .155, WHITE, GOLD, .67)


def dresser(m):
    feet(.74, .33)
    box((0, 0, .872), (1.75, .94, 1.38), WOOD, bevel=.08)
    box((0, 0, 1.58), (1.86, 1.03, .116), HONEY, bevel=.056)
    for i in range(3):
        z = .447+i*.42
        box((0, -.467, z), (1.595, .132, .39), PEACH, bevel=.046)
        for s in SIDES:
            sphere((s*.475, -.566, z), .076, BROWN)


def toybox(m):
    box((0, 0, .349), (1.34, .961, .686), BLUE, bevel=.085)
    box((0, 0, .679), (1.436, 1.018, .138), YELLOW, bevel=.056)
    flower(0, -.49, .342, .211)
    for i in range(3):
        sphere((-.39+i*.38, .04, .766), .218, [ROSE, GOLD, TEAL][i])
    for i in SIDES:
        sphere((.385+i*.135, .04, .942), .09, TEAL)
        sphere((.385+i*.073, -.163, .817), .027, INK)


FINISHES = {"wall_mint": "#9dddc9", "wall_lilac": "#c7b6ed", "wall_sky": "#a1cef3",
            "floor_walnut": "#ac6a53", "floor_birch": "#ffdfa7", "floor_rose": "#e7a093"}


def swatch(name, col):
    if name.startswith("wall"):
        box((0, 0, 0), (1, .09, 1.15), col)
        for x in [-.29, 0, .29]:
            for z in [-.32, .01, .34]:
                flower(x, -.055, z, .111)
    else:
        for i in range(5):
            box((0, 0, .226*i), (1.18, .19, .216), col)


def studio():
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 24
    scene.cycles.max_bounces = 3
    scene.cycles.use_denoising = True
    scene.render.film_transparent = True
    scene.render.resolution_x = scene.render.resolution_y = 128
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGBA'
    scene.render.image_settings.color_depth = '8'
    scene.render.use_stamp = False
    scene.view_settings.view_transform = "Standard"
    scene.world = bpy.data.worlds.new("Skylight")
    scene.world.color = (.655, .635, .68)
    for direction, energy in [((-4, -5, 7), 2.0), ((3, 3, 5), 1.15), ((4, -6, 2), .45)]:
        bpy.ops.object.light_add(type="SUN", location=direction)
        light = bpy.context.object
        light.rotation_euler = Vector(direction).to_track_quat('Z', 'Y').to_euler()
        light.data.energy = energy
        light.data.angle = .68
    bpy.ops.object.camera_add()
    scene.camera = bpy.context.object
    scene.camera.data.type = "ORTHO"


def portrait(objects, path, angle=.48, elevation=.35):
    # Frame the projected silhouette, including children and off-centre wear.
    for o in objects:
        o.hide_render = False
    bpy.context.view_layer.update()
    camera = scene.camera
    camera.rotation_euler = (pi/2 - elevation, 0, angle)
    rot = camera.rotation_euler.to_matrix()
    points = []
    for o in objects:
        if o.type == 'MESH':
            view = rot.transposed().to_4x4() @ o.matrix_world
            points.extend(view @ v.co for v in o.data.vertices)
    x, y, _ = zip(*points)
    camera.location = rot @ Vector(((min(x)+max(x))/2, (min(y)+max(y))/2, 20))
    camera.data.ortho_scale = max(max(x)-min(x), max(y)-min(y)) * 1.14
    scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)
    for o in objects:
        o.hide_render = True


def thumbnails(models):
    ICONS.mkdir(parents=True, exist_ok=True)
    for obj in scene.objects:
        obj.hide_render = True
    studio()
    for name, obj in models.items():
        angle, elevation = {
            "rug": (.4, .96), "pondrug": (.4, .96), "picnic": (.43, .73), "hammock": (.33, .54), "banner": (.29, .24),
            "slide": (1.03, .36), "telescope": (.34, .26), "easel": (.35, .23),
            "pond": (.46, .64), "backpack": (pi-.48, .31), "pbag": (pi-.48, .31),
            "glasses": (.36, .24), "pglasses": (.36, .24), "rod": (-.3, .2),
        }.get(name, (.48, .35))
        portrait([obj, *obj.children], ICONS / (name + ".png"), angle, elevation)

def bake_models():
    # Keep the original Blender materials for rendering the inventory icons.
    originals = {}
    for obj in scene.objects:
        if obj.type != "MESH" or len(obj.data.materials) < 2: continue
        if obj.name.startswith("wear_") or obj.name in ("item_chicken", "chicken_anim",
                "lantern_anim", "campfire_anim", "floorlamp_anim"): continue
        originals[obj] = obj.data
        obj.data = obj.data.copy()
        bake(obj, M)
    return originals


def build():
    models = {}
    items = [bench, picnic, lantern, banner, umbrella, campfire, hammock, mailbox, fountain,
             kite, swing, trampoline, slide, easel, telescope, piano, hottub,
             sunflower, flowerbed, carrots, cherry, pond, windmill, coop, chicken, bed, skybed, sofa,
             armchair, table, floorlamp, bookshelf, plantpot, desk, rug, pondrug, picture, portrait_flower,
             clock, fridge, stove, aquarium, beanbag, dresser, toybox,
             duck, rabbit, sheep, goat, pig, cow, bee, duckhouse, hutch, sheeppen, goatpen, pigsty, barn, hive, feed, feeder, silo]
    wear = [sunhat, crown, beanie, bow, glasses, backpack, pbow, ptophat, pglasses, pbag]
    for func in items + wear:
        name = func.__name__
        model = Model(("wear_" if func in wear else "item_") + name)
        func(model)
        models[name] = model.finish()

    # The bunny has a built-in scarf. Other companions put one on when selected.
    model = Model("wear_scarf")
    scarf("#d63a6e")
    model.finish()
    glb = OUT / "items.glb"
    originals = bake_models()
    bpy.ops.export_scene.gltf(filepath=str(glb), export_format="GLB", export_apply=True, export_yup=True, export_texcoords=False, export_vertex_color="ACTIVE",
                              export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6,
                              export_materials="EXPORT", export_cameras=False, export_lights=False)

    for obj, mesh in originals.items(): obj.data = mesh
    # Recolour icons and unlocks aren't spawned in the world.
    for name, draw in [("egg", egg), ("rod", fishing_rod), ("land2", lambda: land(2)),
                       ("land3", lambda: land(3)), ("land4", lambda: land(4))]:
        model = Model(name)
        draw()
        models[name] = model.finish()
    for name, col in {"dye_mint": "#8fd6bf", "dye_lav": "#b9a7f0", "dye_sun": "#ffd86b", "dye_sky": "#9ab8f4",
                      "scarf_sky": "#5b8def", "scarf_sun": "#ffc94d", "scarf_mint": "#3cc2a8"}.items():
        model = Model(name)
        (dress if name.startswith("dye_") else scarf)(col)
        models[name] = model.finish()
    for name, col in FINISHES.items():
        model = Model(name)
        swatch(name, col)
        models[name] = model.finish()
    for name in ("freshegg", "wool", "fluff", "truffle", "honey", "milk"):
        model = Model(name)
        produce(name)
        models[name] = model.finish()
    thumbnails(models)
    print("BUILT", glb, glb.stat().st_size, "bytes,", len(models), "thumbnails")


if __name__ == "__main__":
    build()
