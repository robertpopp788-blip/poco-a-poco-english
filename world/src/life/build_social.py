# Props for life with friends (world/src/life/social.js): a pop-up bench for sitting together, a beach ball,
# a flying disc, the guestbook stand for home islands, a firework launcher and a letter.
# Original low-poly models in the shop items' style (shape helpers from build_items.py).
# Run from the repo root:
#   blender -b --factory-startup --python-exit-code 1 --python world/src/life/build_social.py
import sys
from math import pi, tau, atan2, cos, sin
from pathlib import Path

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import bpy  # noqa: E402
from build_items import (M, Model, box, sphere, cyl, torus, rod, flower, scene,  # noqa: E402
                         HONEY, BROWN, WOOD, PINK, PINK2, HOTPINK, WHITE, CREAM, LAV, MINT, SEA, MARI, BERRY, GOLD, COCOA, BLUE, YELLOW)
from details import bake  # noqa: E402

OUT = Path(__file__).resolve().parents[2] / "life" / "social.glb"


def bench():
    """Front faces -Y in Blender (+Z in the game). Seat top at 0.43 m."""
    for x in (-.66, .66):
        for y in (-.17, .17):
            box((x, y, .2), (.1, .1, .4), BROWN)
        box((x, 0, .26), (.08, .42, .06), WOOD)
    for i in range(3):
        box((0, .14 * (i - 1), .41), (1.5, .13, .06), HONEY)
    for x in (-.6, .6):
        box((x, .2, .66), (.08, .07, .5), BROWN)
    box((0, .21, .74), (1.42, .06, .2), PINK)
    box((0, .21, .56), (1.42, .06, .1), PINK2)
    # A heart on top of the backrest, for friends.
    for s in (-1, 1):
        sphere((s * .055, .21, .9), .075, HOTPINK)
    cyl((0, .21, .84), .1, .1, HOTPINK, v=12, r2=.012, rot=(pi, 0, 0))


def ball():
    """A beach ball, origin at its centre."""
    r = .17
    bpy.ops.mesh.primitive_uv_sphere_add(segments=18, ring_count=10, radius=r)
    o = bpy.context.active_object
    cols = [BERRY, WHITE, MARI, WHITE, SEA, WHITE]
    for c in cols:
        o.data.materials.append(M(c))
    for p in o.data.polygons:
        c = p.center
        p.material_index = int(((atan2(c.y, c.x) + pi) / tau) * 6) % 6
        p.use_smooth = True
    sphere((0, 0, r * .97), .035, WHITE)
    sphere((0, 0, -r * .97), .035, WHITE)


def disc():
    """A flying disc, origin at its centre."""
    cyl((0, 0, 0), .2, .035, SEA, v=24, r2=.17)
    torus((0, 0, -.012), .19, .018, BLUE, ms=24, mn=6)
    torus((0, 0, .019), .09, .008, WHITE, ms=18, mn=4)


def book():
    """The guestbook stand: a post, a slanted top and an open book with a pen. Front faces -Y."""
    cyl((0, 0, .03), .26, .06, WOOD, v=14, bevel=.02)
    cyl((0, 0, .45), .055, .8, BROWN, v=10)
    box((0, 0, .9), (.56, .4, .05), HONEY, rot=(-.42, 0, 0))
    tilt = (-.42, 0, 0)
    for s in (-1, 1):
        box((s * .12, -.01, .94), (.23, .3, .022), WHITE, rot=(tilt[0], s * -.07, 0), bevel=.008)
        for k in range(3):
            box((s * .12, -.06 + k * .055, .955 + k * .023), (.15, .012, .004), LAV, rot=tilt, bevel=0)
    box((0, -.01, .925), (.5, .32, .02), PINK, rot=tilt, bevel=.008)
    rod((0, .07, .97), (0, .09, .83), .008, HOTPINK)
    rod((.27, -.08, .95), (.4, .05, 1.06), .012, GOLD)
    sphere((.42, .07, 1.1), (.035, .035, .07), CREAM, rot=(0, .6, .5))
    flower(-.2, -.13, .06, .07, PINK2, MARI)
    flower(.18, -.15, .06, .06, WHITE, MARI)


def rocket():
    """A small firework launcher: a crate with three tubes."""
    box((0, 0, .1), (.34, .3, .2), WOOD)
    box((0, -.155, .1), (.3, .01, .05), BROWN, bevel=0)
    for (x, y), c in zip([(-.08, -.04), (.08, -.04), (0, .08)], [LAV, PINK, MINT]):
        cyl((x, y, .28), .055, .2, c, v=12)
        cyl((x, y, .39), .06, .025, WHITE, v=12)
        rod((x, y, .4), (x + .02, y, .47), .006, COCOA)


def letter():
    """A letter with a heart seal, flat, origin at its centre."""
    box((0, 0, 0), (.3, .2, .02), WHITE, bevel=.006)
    bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=.17, depth=.006, location=(0, .02, .012), rotation=(0, 0, -pi / 2))
    o = bpy.context.active_object
    o.scale = (1, 1.3, 1)
    o.data.materials.append(M(PINK2))
    for s in (-1, 1):
        sphere((s * .016, -.03, .02), .022, HOTPINK)


def build():
    names = []
    for name, draw in [("social_bench", bench), ("social_ball", ball), ("social_disc", disc), ("social_book", book),
                       ("social_rocket", rocket), ("social_letter", letter)]:
        model = Model(name)
        draw()
        model.finish()
        names.append(name)
    for obj in list(scene.objects):
        if obj.type == "MESH" and len(obj.data.materials) > 1:
            bake(obj, M)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=str(OUT), export_format="GLB", export_apply=True, export_yup=True, export_texcoords=False,
                              export_vertex_color="ACTIVE", export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6,
                              export_materials="EXPORT", export_cameras=False, export_lights=False)
    print("BUILT", OUT, OUT.stat().st_size, "bytes,", ", ".join(names))


if __name__ == "__main__":
    build()
