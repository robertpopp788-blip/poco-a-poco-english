"""Original pocket-sized island companions. Run from the repo root with Blender."""
import sys
from pathlib import Path
from math import sin, cos, pi, tau

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_items import (Vector, M, bpy, scene, OUT, ICONS, Model, bake_models, sphere as ball, cyl, torus, rod,
                         flower, panel, portrait, studio, SIDES, WHITE, CREAM, GOLD, ORANGE)

INK, BLUSH, MILK, COCOA = "#352137", "#ff8299", "#fff4d7", "#713c39"
MINT, TEAL, ROSE, LILAC = "#89ebd3", "#20a895", "#ff74a4", "#ac88ff"
# fur, paws, inner ears or trim
coats = {
    "kitten": ("#ffa451", MILK, BLUSH), "puppy": ("#ffcf86", COCOA, "#ab5736"),
    "fox": ("#ff7532", "#582f38", "#582f38"), "panda": (WHITE, "#392d43", "#392d43"),
    "penguin": ("#384771", ORANGE, "#7095e4"), "hamster": ("#f4b65e", "#ffa897", BLUSH),
    "frog": ("#8cdb69", "#61bc61", "#4aaf64"), "duckling": ("#ffdf47", ORANGE, "#ffbb28"),
    "redpanda": ("#d84c32", "#582f38", MILK), "koala": ("#9eaad0", "#7985b0", "#ffb9bf"),
    "dragon": ("#4bd2b3", TEAL, "#ffb446"), "unicorn": ("#fff3ff", LILAC, ROSE),
    "cloudsheep": ("#f2c2a1", "#945868", WHITE), "starjelly": ("#aa91ff", "#776bea", "#80f5ed"),
    "mushroom": (MILK, "#9d614c", "#ec4056")
}


def star(x, y, z, size, color=GOLD):
    panel([(x - sin(i*pi/5)*r, y, z + cos(i*pi/5)*r)
           for i in range(10) for r in [size * (.52 if i % 2 else 1)]], color)


def tuft(x, y, z, w, h, tilt, col):
    o = ball((x, y, z), (w, w*.71, h), col, 16, 10, (0, tilt, 0))
    for v in o.data.vertices:
        v.co.x *= 1 - v.co.z*.65
        v.co.y *= 1 - v.co.z*.55


def root_node(name):
    root = bpy.data.objects.new(name, None)
    scene.collection.objects.link(root)
    return root


def part(model, root, pivot=(0, 0, 0)):
    # Model.join bakes all transforms after joining, leaving only the local pivot.
    obj = model.join(model.name, pivot)
    obj["pivot"] = model.name
    obj.parent = root


def sweep(path, radius, colors, steps=24):
    # Parallel rings along the curve give tails a continuous outline and clean bands.
    verts, faces = [], []
    for i in range(steps+1):
        u = i/steps
        point = Vector(path(u))
        along = (Vector(path(u+.001))-Vector(path(u-.001))).normalized()
        across = along.cross(Vector((0,1,0))).normalized()
        up = along.cross(across)
        for j in range(12):
            a = j*tau/12
            verts.append(point + radius(u)*(across*cos(a)+up*sin(a)))
            if i:
                p, q = (i-1)*12+j, (i-1)*12+(j+1)%12
                faces.append((p, q, q+12, p+12))
    faces.extend([tuple(reversed(range(12))), tuple(range(steps*12,steps*12+12))])
    mesh = bpy.data.meshes.new("curl")
    mesh.from_pydata(verts, [], faces)
    obj = bpy.data.objects.new("curl", mesh)
    scene.collection.objects.link(obj)
    for color in colors: mesh.materials.append(M(color))
    for i, poly in enumerate(mesh.polygons):
        poly.use_smooth = True
        poly.material_index = min(len(colors)-1, i*len(colors)//(steps*12))


def face(k, fur, trim):
    ball((0, 0, .88), (.44, .37, .36), fur, 28, 18)
    for s in SIDES:
        x = s*.155
        if k == "hamster":
            ball((s*.181, -.216, .745), (.23, .128, .144), MILK, 24, 14)
        if k in ("fox", "redpanda"):
            ball((s*.21, -.211, .744), (.22, .113, .131), MILK, 18, 10, (0, -.35*s, .39*s))
        if k == "redpanda":
            ball((s*.178, -.299, .856), (.098, .062, .134), COCOA, rot=(0, -.43*s, .4*s))
            ball((s*.186, -.292, 1.002), (.088, .049, .043), MILK, rot=(0, .28*s, .41*s))
        if k == "panda":
            ball((x, -.314, .862), (.128, .065, .148), trim, 18, 12, (0, -.5*s, .32*s))
        if k == "penguin":
            ball((s*.127, -.249, .855), (.206, .131, .25), WHITE, 18, 12, (0, -.3*s, .26*s))
        if k == "puppy" and s < 0:
            ball((-.187, -.261, .918), (.153, .112, .189), trim, 20, 12, (0, .36, -.42))
        if k == "frog":
            ball((s*.257, -.107, 1.169), (.158, .161, .153), fur, 18, 12)
            ball((s*.257, -.214, 1.175), (.109, .067, .11), MILK)
        if k == "kitten":
            for i in range(2):
                ball((s*.329, -.252, .786-i*.052), (.108, .012, .012), COCOA, rot=(0, s*(i-.5)*.32, s*.2))
        if k in ("duckling", "penguin"):
            ball((s*.067, -.04, 1.237), (.046, .057, .114), fur, rot=(0, .53*s, 0))
        if k in ("fox", "dragon", "duckling"):
            ball((s*.146, -.316, .997), (.042, .022, .018), MILK, rot=(0, .32*s, 0))
        # Eyes follow the curved face, with a dark iris and two catchlights.
        z, y = .863, -.348
        if k in ("penguin", "panda", "redpanda") or (k == "puppy" and s < 0):
            y = -.381
        if k == "frog":
            x, y, z = s*.25, -.279, 1.171
        if k in ("panda", "redpanda"):
            ball((x, y+.006, z), (.075, .035, .087), "#996179", 16, 10)
        ball((x, y, z), (.067, .04, .081), INK, 18, 12)
        ball((x-.019, y-.035, z+.032), .0215, WHITE)
        ball((x+.021, y-.035, z-.024), .009, WHITE, 8, 6)
        cy = -.31 if k in ("fox", "redpanda", "hamster", "penguin", "puppy", "panda") else -.283
        ball((s*.255, -.322 if k == "hamster" else cy, .765 if k != "frog" else .91), (.065, .024, .037), BLUSH, rot=(0, 0, s*.49))
    if k in ("penguin", "duckling"):
        ball((0, -.375, .767), (.116, .098, .045), "#ef7320")
        ball((0, -.389, .8), (.125 if k == "duckling" else .104, .112, .056), ORANGE)
    elif k == "koala":
        ball((0, -.369, .805), (.081, .063, .099), INK)
        ball((-.022, -.424, .85), (.023, .011, .012), "#9c7788")
    elif k in ("dragon", "unicorn"):
        ball((0, -.332, .745), (.189, .111, .108), MILK if k == "dragon" else "#ffc5de", 24, 12)
        for s in SIDES:
            ball((s*.057, -.437, .771), (.014, .011, .02), COCOA)
    elif k in ("starjelly", "mushroom", "frog"):
        for i in range(-5, 6):
            ball((i*(.023 if k == "frog" else .011), -.370+.00052*i*i,
                  (.855 if k == "frog" else .788)+.001*i*i), (.018, .011, .012), INK, 8, 6)
    else:
        for s in SIDES:
            ball((s*.048, -.351, .771), (.078, .041, .065), MILK)
        ball((0, -.395, .798), (.044, .027, .031), "#f46485" if k in ("kitten", "hamster", "cloudsheep") else INK)
        if k == "puppy":
            ball((0, -.377, .719), (.037, .018, .046), ROSE)
    if k == "kitten":
        for i in (-1, 0, 1):
            ball((i*.085, -.267, 1.097), (.029, .033, .093), "#d86c2d", rot=(-.64, i*.14, 0))
    if k == "dragon":
        for s in SIDES:
            tuft(s*.209, 0, 1.23, .08, .221, s*.32, GOLD)
        for i in range(4):
            ball((0, .04+i*.092, 1.22-i*i*.013), (.057, .098, .104), trim)
    if k == "unicorn":
        for i, c in enumerate((ROSE, LILAC, MINT)):
            ball((-.113-i*.064, -.208+i*.05, 1.152-i*.024), (.081, .134, .16), c, rot=(0, .76, 0))
            ball((-.23-i*.047, .237, .923-i*.141), (.161, .12, .227), c)
        for i in range(4):
            cyl((0, -.135, 1.238+i*.077), .089-i*.021, .096, GOLD if i%2 else "#ffe792", r2=.066-i*.021, bevel=.013)
    if k == "cloudsheep":
        for i in range(12):
            a = tau*i/12
            ball((.39*sin(a), .042, .89+.333*cos(a)), .153, WHITE)
        for i in range(-2, 3):
            ball((i*.137, -.204, 1.157-.024*i*i), .132, WHITE)
    if k == "starjelly":
        for i in range(12):
            a = tau*i/12
            ball((.349*sin(a), .277*cos(a), .668), (.119, .107, .091), trim)
        ball((0, .012, 1.09), (.415, .351, .233), "#8975ee", 24, 14)
        star(0, -.346, 1.134, .115)
        for s in SIDES:
            star(s*.222, -.292, 1.085, .049, WHITE)
    if k == "mushroom":
        ball((0, .016, 1.094), (.563, .469, .113), "#ffd29d", 28, 12)
        cap = ball((0, .017, 1.203), (.567, .482, .331), trim, 32, 18)
        for v in cap.data.vertices:
            if v.co.z < 0: v.co.z *= .43
        for a in [i*tau/7 for i in range(7)]:
            ball((.458*sin(a), .017-.393*cos(a), 1.354), (.095, .063, .09), MILK, rot=(.71, 0, a))
        ball((0, .013, 1.521), (.118, .123, .025), MILK)


def ear(k, s, fur, trim):
    if k in ("kitten", "fox", "redpanda", "unicorn"):
        h = .202 if k == "fox" else .159
        tuft(s*.279, 0, 1.156, .136, h+.044, s*.39, trim if k in ("fox", "redpanda") else fur)
        tuft(s*.284, -.052, 1.16, .092, h, s*.39, fur if k == "redpanda" else BLUSH)
    elif k == "puppy":
        ball((s*.389, -.025, .947), (.147, .138, .268), trim, 18, 12, (0, -s*.33, 0))
    elif k in ("panda", "hamster", "koala"):
        r = .188 if k == "koala" else .144
        ball((s*.33, .02, 1.115), (r, .109, r), trim if k == "panda" else fur, 20, 12)
        if k != "panda":
            ball((s*.33, -.054, 1.115), (r*.68, .054, r*.68), trim)
        if k == "koala":
            for i in range(6):
                a = pi*i/5
                ball((s*(.337+.144*sin(a)), -.005, 1.11+.126*cos(a)), .066, fur)
    elif k == "cloudsheep":
        torus((s*.398, -.154, 1.013), .107, .047, "#efb260", rot=(pi/2, 0, 0))
        ball((s*.408, -.167, 1.018), .059, "#ffd98e")
        ball((s*.486, -.061, .866), (.123, .084, .071), fur)
    elif k == "dragon":
        for j in range(3):
            tuft(s*(.402+j*.017), .036, 1.013-.079*j, .074, .167, s*(.79+.41*j), trim if j == 1 else TEAL)
    elif k in ("frog", "mushroom"):
        for i in range(2):
            tuft(s*(.412+.043*i), .038, .82-.11*i, .075, .138, s*(.87+.81*i), "#6bb83d" if i else "#9cd74a")
    else:
        for j in range(3):
            ball((s*(.313+.047*j), .039, .48-.083*j), (.085, .12, .166),
                 trim if k == "starjelly" or j == 2 else fur, rot=(0, -s*.78, 0))


def accents(k, trim):
    # Each design stays on the body, clear of the ear, arm and hat pivots.
    for s in SIDES:
        cheek = -.322 if k=="hamster" else -.31 if k in ("fox","redpanda","penguin","puppy","panda") else -.283
        for j in (-1,1):
            ball((s*.255+.017*j,cheek-.023,.913 if k=="frog" else .768),.008,WHITE,6,4)
        if k in ("dragon","unicorn"):
            star(s*.296,-.309,.818,.036,GOLD if k=="dragon" else WHITE)
        elif k in ("fox","redpanda","kitten","hamster"):
            for j in (-1,1):
                rod((s*.107,-.352,.756),(s*.237,-.339,.754+j*.038),.005,COCOA,v=5)
        elif k in ("penguin","duckling"):
            # Short overlapping chest feathers, with a scalloped edge.
            for j in range(3):
                ball((s*(.039+j*.047),-.268+j*.012,.39-.018*j),(.033,.017,.062),
                     WHITE if k=="penguin" else "#ffe590",9,6,(0,-s*.42,0))
        elif k in ("puppy","panda","koala","cloudsheep"):
            for j in (-1,0,1):
                ball((s*.143+.05*j,-.237+.012*abs(j),.078),(.019,.017,.022),MILK,7,4)
        elif k=="frog":
            for j in range(3):
                ball((s*(.108+.076*j),-.262+.041*j,1.134+.016*j),.033,trim,9,6)
        elif k=="mushroom":
            for j in range(4):
                a = s*(.228+j*.426)
                ball((.529*sin(a),.016-.447*cos(a),1.237),.039,MILK)
        elif k=="starjelly":
            for j in range(3):
                star(s*(.078+j*.101),-.291+.021*j,.59-.019*j,.037,WHITE if j==1 else GOLD)
    if k in ("puppy","panda","hamster","fox","kitten","redpanda"):
        # A tiny enamel tag on a stitched collar.
        color = {"fox":TEAL,"redpanda":TEAL,"kitten":LILAC,"hamster":MINT}.get(k,ROSE)
        torus((0,0,.508),.238,.036,color,ms=20,mn=5)
        ball((0,-.268,.467),(.064,.023,.073),GOLD)
        star(0,-.295,.467,.046,WHITE)
    if k in ("dragon","unicorn"):
        for i in range(3):
            star(0,-.283,.21+.087*i,.04,[GOLD,ROSE,MINT][i])


def companion(k, fur, paw, trim):
    root = root_node("pet_"+k)
    root.scale = (1.23,)*3
    model = Model("pet_body")
    face(k, fur, trim)
    accents(k, trim)
    if k == "starjelly":
        for i in range(-2, 3):
            sweep(lambda t: (i*.133+.039*sin(i+6*t), .02, .622-.53*t+.035*abs(i)),
                  lambda t: .063*(1-t**11)**.5, [paw, paw, MINT])
    else:
        base = WHITE if k == "cloudsheep" else paw if k in ("panda", "redpanda") else fur
        ball((0, 0, .319), (.287, .252, .309), base, 20, 12)
        ball((0, -.157, .302), (.193, .116, .217), MILK, 24, 14)
        for s in SIDES:
            ball((s*.143, -.094, .077), (.123, .158, .081), paw)
        if k in ("kitten", "puppy", "fox", "redpanda", "dragon", "unicorn"):
            r = .083 if k in ("kitten","puppy") else .138
            bands = {"redpanda": [COCOA, fur]*3, "unicorn": [ROSE, LILAC, MINT],
                     "dragon": [fur, fur, TEAL]}.get(k, [fur, fur, MILK])
            sweep(lambda t: (-.122-.438*sin(t*2.16), .164+t*.311, .19+.735*t*t),
                  lambda t: r*(.65+.49*sin(pi*t))*(1-t**12)**.5, bands)
        if k == "frog":
            for s in SIDES:
                for i in range(3):
                    ball((s*(.087+i*.059), -.219, .059), .04, "#b0ed72")
    if k in ("penguin","duckling","starjelly"):
        ball((-.136, -.225, .391), (.081, .087, .113), fur)
    else:
        ball((-.274, -.07, .369), (.092, .092, .152), paw if k in ("panda","redpanda") else fur, rot=(0,.45,0))
    if k in ("mushroom","frog","cloudsheep","koala"):
        flower(-.092, -.274, .374, .081, ROSE if k == "cloudsheep" else WHITE)
    part(model, root)
    for s, node in [(-1,"pet_earL"), (1,"pet_earR")]:
        model = Model(node)
        ear(k, s, fur, trim)
        z = .518 if k in ("penguin","duckling","starjelly") else .835 if k in ("frog","mushroom") else 1.078
        part(model, root, (s*.307, 0, z))
    model = Model("pet_arm")
    arm = paw if k in ("panda","redpanda") else fur
    if k in ("penguin","duckling","starjelly"):
        ball((.136, -.226, .4), (.081, .087, .112), arm)
        part(model, root, (.13, -.19, .367))
    else:
        ball((.315, -.086, .456), (.087, .094, .161), arm, rot=(0,.68,0))
        ball((.365, -.167, .527), (.039, .021, .042), BLUSH)
        part(model, root, (.231, -.086, .362))
    return root


def bowl(color):
    cyl((0, 0, .116), .398, .232, color, 32, r2=.33, bevel=.043)
    torus((0, 0, .222), .318, .036, WHITE)
    flower(0, -.378, .118, .078)
    for i in range(-1, 2):
        rod((i*.077, -.158, .239), (i*.182, .093, .362), .028, ORANGE, .091)
        for j in range(2):
            tuft(i*.182+.045*j, .134, .457, .045, .107, .89*j, TEAL)


def build():
    models = {k: companion(k, *colors) for k, colors in coats.items()}
    model = Model("item_memorial")
    ball((0, 0, .062), (.348, .231, .08), "#99cba0")
    ball((0, 0, .219), (.244, .128, .261), "#baafd0", 20, 12)
    for s in SIDES:
        ball((s*.042, -.127, .282), (.055, .022, .091), WHITE, rot=(0, .658*s, 0))
        flower(s*.191, -.119, .141, .071, ROSE)
    models["memorial"] = model.finish()
    glb = OUT / "companions.glb"
    originals = bake_models()
    bpy.ops.export_scene.gltf(filepath=str(glb), export_format="GLB", export_apply=True, export_extras=True,
                              export_texcoords=False, export_vertex_color="ACTIVE",
                              export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6)
    for obj, mesh in originals.items(): obj.data = mesh
    for name, color in [("bowl", TEAL), ("bigbowl", LILAC)]:
        model = Model(name)
        bowl(color)
        models[name] = model.finish()
    bpy.ops.import_scene.gltf(filepath=str(OUT / "characters.glb"))
    for k in ("bunny", "parrot", "ajo"):
        models[k] = scene.objects["pet_"+k]
    for obj in scene.objects: obj.hide_render = True
    studio()
    for k, obj in models.items():
        portrait([obj, *obj.children_recursive], ICONS / (k + ".png"), .26, .31 if "bowl" in k else .105)
    print("BUILT", glb, glb.stat().st_size, "bytes")


build()
