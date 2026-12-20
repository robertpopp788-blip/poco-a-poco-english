"""Museum prize models and inventory portraits. Run in headless Blender."""
import sys
from pathlib import Path
from math import cos, sin, pi, tau
import bpy

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from build_items import Model, box, cyl, sphere, rod, torus, bake_models, thumbnails, FACE, SIDES, OUT

brass, cream, milk, peach = "#ffa826", "#ffdf97", "#fff4d9", "#ff976e"
ink, sea, green, mint = "#362842", "#205569", "#15837f", "#6fd7bf"
wood, red, sky, bronze = "#884935", "#e45c42", "#69d5f9", "#b76636"


def puff(x, y, z, w, d, h, col, angle=0):
    sphere((x, y, z), (w, d, h), col, 10, 6, (0, angle, 0))


def plinth(r, h):
    cyl((0, 0, .056), r, .112, sea, 12, bevel=.024)
    cyl((0, 0, .115), r*.92, .052, brass, 12)
    cyl((0, 0, h/2+.04), r*.78, h-.08, green, 12, r2=r*.68)
    cyl((0, 0, h), r*.91, .085, cream, 12, bevel=.021)
    box((0, -r*.72, h*.55), (r*.9, .055, .117), brass)


def bug_case(m):
    box((0, 0, .089), (1.12, .51, .178), sea, bevel=.048)
    box((0, .084, .724), (1.05, .181, 1.15), wood, bevel=.065)
    box((0, -.017, .735), (.935, .07, 1.02), cream)
    box((0, -.066, .736), (.84, .05, .924), sea)
    for s in SIDES:
        for t in SIDES:
            puff(s*.483, -.015, .734+t*.511, .035, .034, .035, brass)
        rod((0, -.157, .843), (s*.094, -.157, .993), .014, milk, v=5)
    m.moving((0, -.148, .737))
    for s in SIDES:
        for z, w, color in [(.853, .176, peach), (.613, .132, brass)]:
            puff(s*w, -.15, z, w, .053, w*1.11, ink, s*.45)
            puff(s*w, -.177, z, w*.84, .051, w*.91, color, s*.45)
            puff(s*w*1.27, -.228, z+.029, .042, .015, .043, milk)
    puff(0, -.227, .737, .051, .045, .179, ink)


def shell_lamp(m):
    plinth(.323, .26)
    cyl((0, 0, .466), .067, .41, brass, 10)
    puff(0, 0, .61, .215, .129, .117, green)
    m.moving((0, 0, .62))
    for j in range(-4, 5):
        a = j*.269
        puff(.263*sin(a), 0, .689+.263*cos(a), .095, .123, .287,
             peach if j % 2 else cream, a)
    puff(0, -.147, .727, .149, .13, .148, milk)


def fossil_bust(m):
    plinth(.401, .52)
    cyl((0, 0, .702), .048, .42, brass, 8)
    m.moving((0, 0, .864))
    puff(0, .131, 1.126, .398, .336, .32, cream)
    puff(0, -.092, 1.044, .317, .361, .201, milk)
    puff(0, -.136, .809, .271, .299, .061, cream)
    for s in SIDES:
        puff(s*.264, -.139, 1.188, .103, .072, .132, ink, -.27*s)
        puff(s*.094, -.422, 1.092, .047, .034, .047, wood)
        rod((s*.202, .066, 1.32), (s*.308, -.251, 1.596), .092, milk, .009, 8)
        for j in range(3):
            x, y = s*(.06+j*.075), -.379+j*j*.035
            rod((x, y, .97), (x, y, .84), .046, milk, .01, 6)


def fish_tank(m):
    box((0, 0, .159), (1.28, .614, .318), sea, bevel=.062)
    box((0, 0, .32), (1.324, .652, .083), brass)
    box((0, .153, .726), (1.213, .215, .75), "#27a5ca")
    box((0, 0, 1.13), (1.31, .64, .109), green, bevel=.041)
    for s in SIDES:
        box((s*.578, -.091, .712), (.067, .374, .766), mint)
        for j in range(3):
            puff(s*(.452-j*.081), -.012, .438, .062, .062, .179-j*.033, mint, s*(j-1)*.47)
        for j in range(2):
            torus((s*(.302+j*.092), -.002, .852+.12*j), .048-j*.014, .009, milk, FACE, 10, 4)
    m.moving((0, -.121, .702))
    puff(0, -.121, .704, .251, .112, .149, red)
    puff(-.239, -.121, .704, .097, .036, .137, brass)
    for x in [-.107, .027]:
        puff(x, -.214, .71, .034, .031, .119, milk)
    puff(.148, -.212, .742, .036, .017, .037, ink)


def ship_wheel(m):
    plinth(.401, .321)
    box((0, .103, .688), (.177, .147, .729), wood)
    m.moving((0, -.105, .961))
    torus((0, -.105, .961), .443, .061, wood, FACE, 24, 8)
    torus((0, -.156, .961), .446, .019, brass, FACE, 24, 5)
    for i in range(8):
        x, z = sin(i*tau/8), cos(i*tau/8)
        rod((0, -.105, .961), (.591*x, -.105, .961+.591*z), .039, bronze, v=8)
        puff(.596*x, -.105, .961+.596*z, .061, .062, .063, brass)
    cyl((0, -.121, .961), .14, .185, sea, 12, FACE)
    cyl((0, -.22, .961), .084, .067, brass, 8, FACE)


def museum_bench(m):
    for s in SIDES:
        for y in [-.222, .222]:
            box((s*.7, y, .203), (.13, .137, .406), sea)
        box((s*.736, .277, .721), (.102, .119, .773), wood)
        puff(s*.736, .277, 1.13, .088, .086, .089, brass)
        box((s*.755, -.154, .569), (.094, .094, .287), sea)
        box((s*.755, 0, .73), (.131, .676, .086), brass)
    box((0, 0, .417), (1.688, .68, .109), wood)
    for j in range(3):
        box((0, .265, .639+j*.166), (1.487, .109, .153), green if j != 1 else mint)
    box((0, .179, .837), (.211, .07, .211), brass, (0, pi/4, 0))
    m.moving((0, -.049, .462))
    box((0, -.049, .506), (1.388, .518, .131), peach, bevel=.062)
    for x in [-.48, -.24, 0, .24, .48]:
        puff(x, -.306, .508, .044, .009, .012, cream)


def owl_statue(m):
    plinth(.491, .387)
    puff(0, 0, .759, .34, .276, .374, bronze)
    puff(0, -.164, .727, .245, .143, .257, brass)
    for s in SIDES:
        puff(s*.31, 0, .742, .106, .15, .237, wood, -.25*s)
        puff(s*.142, -.17, .476, .106, .122, .062, brass)
        puff(s*.087, -.295, .89, .102, .051, .071, green, .41*s)
    m.moving((0, 0, .947))
    puff(0, 0, 1.202, .448, .344, .341, bronze)
    for s in SIDES:
        rod((s*.26, .03, 1.363), (s*.378, .03, 1.63), .128, wood, .012, 7)
        x = s*.17
        puff(x, -.215, 1.203, .215, .118, .218, cream)
        puff(x, -.316, 1.203, .085, .042, .096, ink)
        puff(x-.023, -.357, 1.241, .026, .014, .026, milk)
        torus((x, -.339, 1.203), .156, .021, brass, FACE, 16, 5)
    rod((0, -.336, 1.156), (0, -.464, 1.036), .068, brass, .006, 6)


models = {}
for draw in [bug_case, shell_lamp, fossil_bust, fish_tank, ship_wheel, museum_bench, owl_statue]:
    name = "life_" + draw.__name__
    model = Model("item_" + name)
    draw(model)
    models[name] = model.finish()
glb = OUT / "life" / "collect-decor.glb"
glb.parent.mkdir(exist_ok=True)
originals = bake_models()
bpy.ops.export_scene.gltf(filepath=str(glb), export_format="GLB", export_apply=True,
                          export_yup=True, export_texcoords=False, export_vertex_color="ACTIVE",
                          export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6,
                          export_materials="EXPORT", export_cameras=False, export_lights=False)
for obj, mesh in originals.items():
    obj.data = mesh
thumbnails(models)
print("BUILT", glb.name, glb.stat().st_size, "bytes and", len(models), "portraits")
