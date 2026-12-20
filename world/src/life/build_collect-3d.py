"""Tiny field specimens and the Nautilus Museum. Run Blender -b -P on this file."""
import sys
from math import cos, sin, pi, tau
from pathlib import Path
import bpy

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from build_items import Model, box, cyl, sphere, rod, torus, bake_models, FACE, SIDES, OUT

ink, sea, jade, mint = "#30304e", "#1d5268", "#188586", "#66d6be"
ivory, cream, gold, clay = "#fff6dd", "#ffdf9e", "#ffb32b", "#ba573d"
rose, leaf, lime, blue = "#f36572", "#478254", "#a7db61", "#72d8ea"
bone, wood, white = "#ffe7ba", "#835043", "#ffffff"


def puff(x, y, z, w, d, h, paint, angle=0):
    sphere((x, y, z), (w, d, h), paint, 8, 5, (0, angle, 0))


def museum():
    # Copper cupola and a scalloped fanlight above the double doors.
    m = Model("museum")
    box((0, 0, 1.07), (4.1, 2.7, 2.14), "#efa069", bevel=.16)
    for z, w, d, h, c in [(.16, 4.26, 2.83, .32, clay), (.37, 4.3, 2.9, .12, cream),
                          (2.09, 4.32, 3.12, .26, sea), (2.25, 4.48, 3.24, .12, gold),
                          (2.39, 4.43, 3.19, .21, jade), (2.55, 4.03, 2.8, .16, sea)]:
        box((0, 0, z), (w, d, h), c, bevel=.065)
    for side in SIDES:
        x = side * 1.39
        for y, r, c in [(-1.352, .392, ivory), (-1.38, .325, sea), (-1.395, .25, blue)]:
            cyl((x, y, 1.23), r, .042, c, rot=FACE)
        box((x, -1.44, 1.23), (.045, .05, .54), ivory)
        box((x, -1.44, 1.23), (.54, .05, .045), ivory)
        box((x, -1.43, .804), (.93, .29, .14), cream)
        for j in range(-2, 3):
            puff(x+j*.16, -1.47, .87, .113, .105, .094, leaf)
            puff(x+j*.16, -1.54, .93, .083, .06, .076, [gold, rose][j % 2])
        for x in [.85*side, 1.91*side]:
            cyl((x, -1.465, 1.11), .112, 1.87, ivory, 10, r2=.09)
            for z in [.28, 1.88]:
                box((x, -1.465, z), (.3, .3, .19), cream)
        box((side*.329, -1.395, .935), (.65, .16, 1.61), sea)
        box((side*.329, -1.49, 1.05), (.49, .04, 1.21), jade)
        puff(side*.118, -1.549, .867, .059, .06, .059, gold)
    for i in range(3):
        box((0, -1.69+i*.13, .036+i*.066), (2.12-i*.14, .48, .072), ivory if i != 1 else cream)
    cyl((0, -1.563, 1.905), .75, .19, gold, 24, FACE)
    cyl((0, -1.667, 1.905), .664, .065, sea, 24, FACE)
    for j in range(-3, 4):
        a = j*.31
        puff(.226*sin(a), -1.731, 1.704+.226*cos(a), .105, .065, .324, ivory if j % 2 else cream, a)
    puff(0, -1.78, 1.686, .154, .082, .08, gold)
    cyl((0, 0, 2.73), 1.28, .35, ivory, 24)
    sphere((0, 0, 2.845), (1.36, 1.36, .951), jade, 24, 12)
    torus((0, 0, 2.889), 1.345, .067, mint, ms=24)
    for i in range(12):
        a = i*tau/12
        for j in range(5):
            def rib(k):
                r = 1.36*cos(k*pi/10)
                return (r*cos(a), r*sin(a), 2.845+.951*sin(k*pi/10))
            rod(rib(j), rib(j+1), .036, mint, v=5)
    cyl((0, 0, 3.87), .24, .25, sea, 12, r2=.15)
    sphere((0, 0, 4.058), .148, gold)
    m.finish()

    m = Model("curator")
    # Copper spectacles, little tufts, a green velvet bow and brass buttons.
    for s in SIDES:
        puff(s*.152, -.085, .076, .13, .16, .078, gold)
        puff(s*.326, .012, .42, .119, .211, .254, wood, -.21*s)
    sphere((0, 0, .44), (.383, .318, .408), "#b76945")
    puff(0, -.157, .425, .279, .2, .305, cream)
    for z in [.295, .4]:
        puff(0, -.36, z, .036, .026, .036, gold)
    sphere((0, 0, .893), (.512, .396, .406), wood, 16, 10)
    for s in SIDES:
        x = s*.199
        rod((s*.305, 0, 1.082), (s*.435, 0, 1.379), .135, wood, .012)
        puff(x, -.273, .898, .25, .132, .241, ivory)
        puff(x, -.397, .9, .096, .03, .12, ink)
        puff(x-.023, -.429, .944, .03, .012, .031, white)
        torus((x, -.415, .9), .183, .019, gold, FACE, ms=16, mn=5)
        puff(s*.314, -.368, .765, .061, .019, .032, rose)
        puff(s*.091, -.375, .552, .096, .052, .081, jade, .38*s)
    puff(0, -.44, .549, .046, .044, .05, sea)
    rod((0, -.383, .843), (0, -.498, .707), .079, gold, .008, 5)
    m.finish()


def hall():
    m = Model("gallery")
    box((0, -1, -.128), (7.5, 12, .25), "#efc18c", bevel=.01)
    for i in range(-3, 4):
        for j in range(3):
            box((i*1.05, -3.14-j*1.05, .003), (1.03, 1.03, .006),
                "#e0a06f" if (i+j) % 2 else "#efb780", bevel=0)
    box((0, -1.51, .006), (7.5, 1.83, .012), jade, bevel=0)
    for s in SIDES:
        box((0, -1.51+s*.765, .015), (7.5, .044, .009), cream, bevel=0)
        box((s*3.56, 3.7, 1.97), (.37, .37, 4.1), cream)
        box((s*3.56, 3.7, .374), (.39, .44, .75), sea)
    for i in range(-4, 5):
        box((i*.825, -1.51, .02), (.233, .233, .01), mint, (0, 0, pi/4), 0)
    box((0, 4.04, 3.86), (7.5, .35, 7.74), sea)
    for x in [-2.72, -1.36, 0, 1.36, 2.72]:
        for y, w, c in [(3.786, .588, jade), (3.71, .489, cream), (3.646, .392, blue)]:
            box((x, y, 4.45), (w*2, .08, 1.22), c)
            cyl((x, y, 5.05), w, .08, c, 16, FACE)
        box((x, 3.58, 4.69), (.057, .06, 1.542), ivory)
        box((x, 3.58, 4.84), (.84, .06, .052), ivory)
        box((x, 3.53, 4.84), (.24, .05, .24), gold, (0, pi/4, 0))
    for z in [.28, 3.64]:
        box((0, 3.786, z), (7.5, .298, .143), gold)
    box((0, 1.737, .304), (6.55, 2.67, .608), wood, bevel=.11)
    box((0, 1.737, .612), (6.68, 2.8, .148), cream, bevel=.07)
    box((0, 1.737, .153), (6.59, 2.72, .073), gold)
    for j in range(-3, 4):
        box((j*.91, .384, .388), (.157, .049, .157), gold, (0, pi/4, 0))
    m.finish()
    for name, bg, edge, foliage in [("tank", "#2185ac", mint, "#52e2c4"), ("garden", "#437f60", lime, "#83cf5e")]:
        m = Model(name)
        box((0, 3.18, 1.944), (6.54, .13, 2.54), bg)
        box((0, 1.737, .709), (6.5, 2.64, .05), edge)
        for s in SIDES:
            box((s*3.236, 1.737, 1.96), (.079, 2.65, 2.57), edge)
            box((s*3.236, .45, 1.96), (.11, .11, 2.57), cream)
        for y in [.45, 3.056]:
            box((0, y, 3.209), (6.57, .12, .144), cream)
        for j in range(-5, 6):
            for side in SIDES:
                puff(j*.57+side*.118, 2.87, .953, .134, .091, .29+.175*cos(j*8+side), foliage, .37*side)
            puff(j*.57, 2.63, .78, .24, .19, .136, sea if j % 2 else cream)
            if name == "tank":
                for i in range(3):
                    torus((j*.55+.13*sin(i+j), 3, 1.46+.44*i+.22*sin(j)), .053, .012, blue, FACE, 8, 4)
            else:
                puff(j*.57, 2.74, 1.16, .1, .075, .105, rose if j % 2 else gold)
        m.finish()
    m = Model("shelves")
    for i in range(3):
        box((0, 1.31+i*.78, .745+i*.669), (6.24, .84, .118), ivory)
        box((0, 1.73+i*.78, 1.05+i*.669), (6.25, .121, .661), jade)
    m.finish()


def field():
    m = Model("bloom")
    for s in SIDES:
        puff(.096*s, 0, .091, .16, .071, .058, leaf, -.38*s)
    cyl((0, 0, .161), .023, .31, leaf, 5)
    for j in range(7):
        a = j*tau/7
        puff(.134*cos(a), .134*sin(a), .298, .09, .086, .054, ivory if j % 2 else cream)
    puff(0, 0, .331, .115, .115, .074, gold)
    m.finish()

    m = Model("stone")
    puff(0, 0, .094, .368, .294, .23, "#ac95ab")
    puff(-.234, -.214, .062, .168, .139, .11, "#ddc5c6")
    m.finish()

    m = Model("split")
    puff(0, 0, .023, .506, .452, .049, "#ebbb70")
    for j in range(5):
        a = j*tau/5+.24
        v = (.209*cos(a+.25), .209*sin(a+.25), .075)
        rod((0, 0, .08), v, .047, wood, .036, 5)
        rod(v, (.39*cos(a), .39*sin(a), .066), .036, wood, .006, 5)
        puff(.42*cos(a+.66), .39*sin(a+.66), .066, .058, .056, .042, clay)
    m.finish()

    m = Model("pit")
    puff(0, 0, .047, .51, .458, .081, "#ca9257")
    puff(0, 0, .095, .401, .37, .053, "#5c3937")
    torus((0, 0, .098), .421, .058, "#db9b5e", ms=11, mn=5)
    m.finish()

    m = Model("glint")
    for a in [0, pi/2, pi, 3*pi/2]:
        rod((0, 0, 0), (.132*cos(a), 0, .16*sin(a)), .043, ivory if a else cream, 0, 4)
    m.finish()

    # Tools have the origin at the grip. Local +Z points down the shaft.
    for tool in ["scoop", "spade"]:
        m = Model(tool)
        cyl((0, 0, .478), .037, 1.12, cream, 8)
        cyl((0, 0, .059), .046, .309, clay, 8)
        if tool == "scoop":
            torus((0, 0, 1.398), .411, .036, rose, FACE)
            tip = (0, .46, 1.398)
            for j in range(10):
                a = j*tau/10
                rod((.41*cos(a), 0, 1.398+.41*sin(a)), tip, .012, ivory, v=4)
            torus((0, .195, 1.398), .24, .016, ivory, FACE, 10, 4)
        else:
            torus((0, 0, 0), .116, .029, clay, FACE)
            box((0, 0, 1.096), (.394, .067, .35), sea, bevel=.032)
            puff(0, 0, 1.209, .196, .039, .26, blue)
            box((0, -.041, 1.054), (.046, .04, .299), mint)
        m.finish()


def animals():
    # Pale surfaces take per-instance colour. The wing hinge is local Y.
    for style in ["fly", "dart", "beetle", "hopper", "fuzz", "spider", "ant", "stick", "scorpion", "centipede"]:
        m = Model(style)
        if style in ["spider", "ant", "scorpion", "stick", "centipede"]:
            n = 8 if style == "centipede" else 4 if style == "spider" else 3
            for i in range(n):
                y = -.095+i*(.36 if n == 8 else .23)/(n-1)
                r = .03 if style == "stick" else .064 if n == 8 or i != n-1 else .116
                puff(0, y, .088, r, r*1.16, r, white)
                for s in SIDES:
                    end = s*(.15 if n == 8 else .217)
                    rod((0, y, .09), (end, y+y*.58, .008), .016, white, v=4)
            if style == "scorpion":
                for j in range(6):
                    puff(0, .139+.124*sin(j*.55), .226-.124*cos(j*.55), .056, .067, .062, white)
                for s in SIDES:
                    puff(s*.157, -.192, .086, .06, .086, .055, white)
        elif style == "beetle":
            puff(0, .024, .083, .139, .175, .109, white)
            for s in SIDES:
                for j in range(2):
                    puff(s*.073, -.023+.107*j, .167, .026, .026, .019, ink)
            rod((0, -.084, .166), (0, .131, .179), .012, ink, v=4)
        elif style == "fuzz":
            puff(0, .032, .081, .105, .165, .109, white)
            for y in [-.031, .069]:
                torus((0, y, .081), .093, .019, ink, FACE, 9, 4)
            for s in SIDES:
                puff(s*.124, .024, .184, .113, .071, .036, ivory, -.36*s)
        elif style == "hopper":
            puff(0, .027, .101, .065, .18, .076, white)
            for s in SIDES:
                rod((s*.053, -.06, .069), (s*.116, .08, .198), .037, white, v=5)
                rod((s*.116, .08, .198), (s*.175, .229, .014), .017, wood, v=4)
        else:
            puff(0, .084 if style == "dart" else 0, .079, .039, .268 if style == "dart" else .161, .043, ink)
        puff(0, -.121, .092, .078, .074, .075, ink if style != "hopper" else white)
        for s in SIDES:
            rod((s*.03, -.147, .125), (s*.106, -.219, .211), .012, ink, v=4)
            puff(s*.044, -.174, .132, .018, .017, .019, ivory)
            if style in ["beetle", "hopper", "fuzz"]:
                for j in range(3):
                    rod((s*.05, j*.081-.069, .075), (s*.171, j*.114-.087, .003), .014, ink, v=4)
        m.finish()
    for style in ["wing", "blade"]:
        m = Model(style)
        if style == "wing":
            for y, w, d in [(-.073, .153, .137), (.096, .111, .091)]:
                x = w*.93
                puff(x, y, 0, w*1.08, d*1.08, .022, ink)
                puff(x, y, 0, w*.93, d*.88, .031, white)
                puff(x*1.34, y, .03, .042, .04, .012, ink)
                puff(x*1.34, y, .043, .02, .019, .007, cream)
        else:
            for y in [-.073, .055]:
                puff(.169, y, 0, .183, .057, .022, white)
                puff(.289, y, .021, .036, .029, .008, ink)
        m.finish()
    for style in ["fish", "roundfish", "billfish", "stripe"]:
        m = Model(style)
        tall = style == "roundfish"
        puff(0, 0, 0, .292, .099, .231 if tall else .151, white)
        puff(-.266, 0, 0, .1, .047, .149, cream, -.1)
        puff(-.047, .012, .19 if tall else .124, .112, .027, .068, gold)
        puff(.031, -.079, -.015, .074, .036, .06, cream, -.41)
        puff(.179, -.071, .045, .043, .019, .041, ink)
        puff(.191, -.091, .057, .013, .01, .013, white)
        if style == "billfish":
            rod((.181, 0, .017), (.562, 0, .073), .051, ivory, .003, 6)
            rod((-.115, 0, .092), (-.186, 0, .284), .075, sea, .003, 6)
        if style == "stripe":
            for x in [-.153, -.063, .064]:
                puff(x, -.069, .045, .022, .032, .089, ivory, -.27)
        m.finish()


def shore():
    m = Model("claw")
    puff(0, 0, .081, .162, .118, .077, white)
    for s in SIDES:
        for j in range(3):
            rod((s*.063, j*.069-.066, .092), (s*.228, .125*j-.126, .034), .018, white, v=5)
        puff(s*.171, .151, .106, .074, .092, .046, white)
        puff(s*.172, .196, .148, .022, .043, .014, cream)
    m.finish()
    m = Model("pearl")
    sphere((0, 0, .155), .157, white, 10, 7)
    puff(-.055, -.11, .245, .037, .026, .039, ivory)
    m.finish()
    m = Model("bottle")
    cyl((0, 0, .175), .127, .333, white, 10, bevel=.028)
    cyl((0, 0, .368), .126, .085, white, 10, r2=.059)
    cyl((0, 0, .425), .063, .106, white, 10)
    cyl((0, 0, .5), .054, .06, wood, 8)
    box((0, -.122, .177), (.153, .029, .117), cream)
    m.finish()
    m = Model("branch")
    for j in range(4):
        rod((-.214+j*.091, 0, .09), (-.267+j*.15, .19*(-1)**j, .139), .047, white, .029, 6)
    rod((-.268, 0, .089), (.247, 0, .118), .082, white, .064, 7)
    m.finish()
    m = Model("fan")
    for j in range(-4, 5):
        a = j*.241
        rod((0, -.153, .056), (.322*sin(a), -.153+.321*cos(a), .097),
            .022, white if j % 2 == 0 else cream, .059, 7)
        puff(.322*sin(a), -.153+.321*cos(a), .097, .061, .061, .056, white)
    m.finish()
    m = Model("spiral")
    for j in range(20):
        a, r = j*.48, .191-j*.0087
        puff(r*cos(a), r*sin(a), .073+j*.006, .093-j*.002, .093-j*.002, .085-j*.002, white if j % 3 else cream)
    m.finish()
    m = Model("star")
    for j in range(5):
        a = j*tau/5
        rod((0, 0, .061), (.289*cos(a), .289*sin(a), .052), .093, white, .021, 6)
        puff(.136*cos(a), .136*sin(a), .116, .022, .022, .019, ivory)
    m.finish()
    m = Model("gem")
    cyl((0, 0, .074), .145, .14, white, 6, r2=.203)
    cyl((0, 0, .208), .203, .13, white, 6, r2=.095)
    puff(-.07, -.076, .269, .039, .036, .019, ivory)
    m.finish()


def fossils():
    # Shared rib cage and legs, with skulls and wings for the assembled mounts.
    for style in ["mammoth", "cat", "rex", "beak"]:
        m = Model(style+"_skull")
        puff(.767, 0, 1.01, .322, .222, .257, bone)
        puff(.859, -.184, 1.066, .07, .046, .079, wood)
        if style == "beak":
            rod((.903, 0, 1.01), (1.629, 0, .92), .134, ivory, .008, 6)
            rod((.739, 0, 1.151), (.311, 0, 1.541), .122, ivory, .008, 6)
        elif style == "mammoth":
            for s in SIDES:
                rod((.972, s*.112, .91), (1.192, s*.164, .648), .077, ivory, .059, 6)
                rod((1.192, s*.164, .648), (1.551, s*.22, .887), .059, ivory, .002, 6)
        else:
            puff(1.046, 0, .98, .26, .167, .12, bone)
            for j in range(4):
                x = .974+j*.083
                length = .425 if style == "cat" and j == 1 else .154
                rod((x, -.084, .927), (x, -.084, .927-length), .038, ivory, .002, 5)
        m.finish()
    m = Model("fossil_wings")
    for s in SIDES:
        for j in range(5):
            rod((.11, 0, .826), (-.744+j*.219, s*(1.07+j*.101), 1.494-j*.062), .031, ivory, .014, 5)
    m.finish()
    for style in ["long", "horn", "fin"]:
        m = Model(style+"_skull")
        x, z = (1.12, 1.79) if style == "long" else (1.01, 1.03)
        rod((.41, 0, .962), (x, 0, z), .056, bone, v=6)
        for i in range(5):
            f = i/5
            puff(.41+f*(x-.41), 0, .962+f*(z-.962), .083, .083, .105, ivory)
        puff(x, 0, z, .269, .169, .195, bone)
        puff(x+.172, 0, z-.053, .212, .139, .092, ivory)
        puff(x+.035, -.149, z+.032, .063, .032, .068, wood)
        for i in range(3):
            rod((x+.153+.065*i, -.062, z-.091), (x+.153+.065*i, -.062, z-.183), .032, ivory, .001, 5)
        if style == "horn":
            puff(x-.17, 0, z+.06, .119, .291, .311, bone, -.34)
            for s in SIDES:
                rod((x+.079, s*.087, z+.134), (x+.303, s*.12, z+.413), .069, ivory, .002, 6)
        m.finish()
    m = Model("long_ribs")
    for i in range(-3, 4):
        x = i*.142
        puff(x, 0, .923+.085*cos(i*.5), .119, .079, .08, bone)
        for s in SIDES:
            mid = (x, s*(.188+.082*cos(i*.82)), .762)
            rod((x, 0, .978), mid, .032, ivory, v=5)
            rod(mid, (x, s*.08, .529-.063*cos(i*.7)), .034, ivory, .021, 5)
    m.finish()
    for style in ["long", "fin"]:
        m = Model(style+"_legs")
        for s in SIDES:
            for j in SIDES:
                a = s*.378
                if style == "fin":
                    for k in range(-1, 2):
                        rod((a, j*.142, .676), (a-.249+k*.099, j*.52, .357), .041, bone, .014, 5)
                else:
                    knee = (a+.099, j*.205, .367)
                    rod((a, j*.149, .831), knee, .068, bone, v=6)
                    rod(knee, (a, j*.221, .068), .055, ivory, v=6)
                    puff(a+.048, j*.215, .057, .114, .058, .059, bone)
        m.finish()
    m = Model("long_tail")
    for i in range(10):
        puff(-.523-i*.101, 0, .91-i*.064+.004*i*i, .091, .078-i*.005, .085-i*.005, bone)
    m.finish()


museum()
hall()
field()
animals()
shore()
fossils()
bake_models()
glb = OUT / "life" / "collect-3d.glb"
glb.parent.mkdir(exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(glb), export_format="GLB", export_apply=True,
                          export_yup=True, export_texcoords=False, export_vertex_color="ACTIVE",
                          export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6,
                          export_materials="EXPORT", export_cameras=False, export_lights=False)
print("BUILT", glb.name, glb.stat().st_size, "bytes")
