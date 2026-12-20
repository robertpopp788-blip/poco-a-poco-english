"""Cutaway cottage. Reuse the item builder's palette, primitives and baked mesh origins."""
import json
import sys
from pathlib import Path

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_glb import export_glb
from build_items import (bpy, OUT, M, Model, box, sphere, cyl, torus, rod, flower,
                         CREAM, WHITE, ROSE, HONEY, BROWN, GOLD, WOOD, TEAL,
                         LEAF, PINE, SAGE, YELLOW, SIDES, pi, sin)

from details import Paint, bake

X, Y, H = 5, 4.5, 4.45
WINDOW, DOOR = -.85, 2.25
paper, trim = "#ffcfad", "#ffe8ba"

floor = Model("boards")
grain = Paint()
for row in range(15):
    a = -X
    for b in [-3.9+row%3*.85, -1.1+row%3*.85, 1.7+row%3*.85, X]:
        c = ["#edaa70", "#f2b980", "#f6c28a", "#ecb179"][(row*3+int(b*3))%4]
        box(((a+b)/2, -Y+.3+.6*row, -.066), (b-a-.009, .594, .13), c, bevel=.018)
        # Narrow tapered grain marks, stained with the same floor finish.
        y = -Y+.3+.6*row
        x = (a+b)/2+.16*sin(row+b)
        grain.oval(x,y+.143,.003,(b-a)*.29,.014,"#d69462",6)
        if (row+int(b*3))%3==0:
            grain.oval(x,y-.081,.003,.148,.057,"#cf8a5e")
            grain.oval(x,y-.081,.006,.085,.031,c)
        for offset in [-.142,.142]:
            grain.oval(a+.084,y+offset,.005,.023,.023,"#b97753",6)
        a = b
grain.finish(M)
floor.finish()

shell = Model("woodwork")
box((-.07, .07, -.335), (10.42, 9.42, .47), BROWN, bevel=.14)
box((-.07, .07, -.205), (10.52, 9.52, .19), WOOD, bevel=.08)
box((-.07, .07, -.13), (10.34, 9.34, .14), BROWN, bevel=.05)
# Marquetry around the exposed edges of the cutaway.
inlay = Paint()
for s in SIDES:
    for j in range(18):
        u = (j-8.5)*.48
        inlay.oval(s*4.79,u,.009,.068,.111,CREAM,4)
        inlay.oval(u,s*4.29,.009,.111,.068,CREAM,4)
    for q in [.087,.331]:
        inlay.bar((-X+q,s*(Y-q),.001),(X-q,s*(Y-q),.001),.018,WOOD,4)
        inlay.bar((s*(X-q),-Y+q,.001),(s*(X-q),Y-q,.001),.018,WOOD,4)
inlay.finish(M)
# Assemble both walls in local horizontal coordinates, progressing around the corner.
for left, half in [(False, X), (True, Y)]:
    def point(u, d, z):
        return (-X+d, -u, z) if left else (u, Y-d, z)

    def strip(z, w, depth, height, col, d=0, u=0, bevel=.023):
        box(point(u, d, z), (w, depth, height), col, (0, 0, pi/2 if left else 0), bevel)

    strip(H/2, 2*half+.11, .2, H, paper, -.105)
    strip(.47, 2*half, .115, .94, trim, .025)
    for i in range(int(2*half)*2):
        strip(.49, .038, .054, .85, CREAM, .087, -half+i*.5)
    for z, h, d, c in [(.105, .2, .225, WOOD), (.951, .112, .236, HONEY),
                        (1.04, .073, .175, CREAM), (H-.16, .19, .2, trim), (H, .16, .37, WOOD)]:
        strip(z, half*2+.27, d, h, c, -.016)
    for s in SIDES:
        strip(H/2, .198, .3, H+.12, WOOD, -.045, s*half)
    for j in range(int(half*2)):
        u = -half+.5+j
        if left and abs(u-DOOR)<1.1: continue
        for s in SIDES:
            sphere(point(u+s*.119,.117,.513),(.129,.026,.071),SAGE,8,5,
                   (0,-s*.51,pi/2 if left else 0))
        sphere(point(u,.136,.599),.071,ROSE,8,5)
    strip(3.793,2*half,.061,.083,CREAM,.044)
    # Small scattered blossoms and contrasting leaves on the wallpaper.
    for j in range(4):
        for i in range(int(half*2)):
            u = -half+.39+i+.32*(j%2)
            z = 1.48+j*.74
            if abs(u-(DOOR if left else WINDOW)) < (1.06 if left else 2): continue
            for side in SIDES:
                sphere(point(u+.063*side, .01, z), (.067, .021, .033), WHITE, 8, 5,
                       (0, -.64*side, pi/2 if left else 0))
            sphere(point(u, .018, z+.094), .046, WHITE, 8, 5)
    # Suspended string of little glowing globes.
    last = None
    for j in range(33):
        u = -half+.14+(half*2-.28)*j/32
        z = 4.25-.39*abs(sin(j*pi/16))
        p = point(u, .226, z)
        if last: rod(last, p, .016, BROWN, v=6)
        if j%2:
            rod(p, point(u, .226, z-.078), .026, WOOD)
            sphere(point(u, .226, z-.134), .089, M("#fff2ad", 1.4), 10, 6)
        last = p
shell.finish()

window = Model("window")
def frame(x, d, z, w, depth, h, c):
    box((WINDOW+x, Y-d, z), (w, depth, h), c, bevel=.028)

frame(0, .07, 2.45, 3.43, .19, 2.34, HONEY)
frame(0, .175, 2.45, 3.21, .055, 2.11, M("#89ddff", .6))
for x, z in [(-.83, 2.95), (.65, 2.42)]:
    for i in [-1, 0, 1]:
        sphere((WINDOW+x+i*.211, Y-.21, z), (.237, .023, .191-.073*abs(i)), M(WHITE, .4))
for i in range(10):
    sphere((WINDOW-1.35+i*.3, Y-.204, 1.59), (.249, .038, .33+.165*sin(i*2)), [SAGE, LEAF][i%2])
for x in [-1.56, 0, 1.56]:
    frame(x, .258, 2.45, .11, .12, 2.17, CREAM)
for z in [1.43, 2.45, 3.47]:
    frame(0, .267, z, 3.22, .13, .093, CREAM)
frame(0, .263, 1.313, 3.74, .62, .156, HONEY)
rod((WINDOW-1.99, Y-.342, 3.65), (WINDOW+1.99, Y-.342, 3.65), .049, BROWN)
for s in SIDES:
    sphere((WINDOW+s*2, Y-.342, 3.65), .111, GOLD)
    for j in range(4):
        x, y = WINDOW+s*(1.135+j*.189), Y-.365-j%2*.07
        rod((x, y, 3.646), (WINDOW+s*(1.49+j*.094), y, 2.027), .168, [ROSE, "#ffacaa"][j%2], .092)
        rod((WINDOW+s*(1.49+j*.094), y, 2.047), (x+s*.112, y, 1.421), .092, [ROSE, "#ffacaa"][j%2], .148)
    sphere((WINDOW+s*1.625, Y-.406, 2.033), (.274, .175, .118), GOLD)
    flower(WINDOW+s*1.625, Y-.57, 2.033, .144)
for i in range(10):
    sphere((WINDOW-1.35+.3*i, Y-.36, 3.487), (.211, .112, .18), ROSE)
x, y = WINDOW+.91, Y-.392
cyl((x, y, 1.541), .128, .3, TEAL, r2=.176)
for j in [-1, 0, 1]:
    rod((x, y, 1.66), (x+.18*j, y, 1.993-.08*abs(j)), .02, PINE)
    flower(x+.18*j, y, 1.993-.08*abs(j), .116, YELLOW if j else WHITE)
# A sunny view between the curtains, a little stack of field guides and a candle.
sphere((WINDOW+.59,Y-.225,3.02),(.238,.033,.236),M("#ffdc65",.46),16,9)
for i in range(8):
    a = i*pi/4
    sphere((WINDOW+.59+.307*sin(a),Y-.228,3.02+.306*sin(a+pi/2)),.033,CREAM,7,4)
for i in range(3):
    x, z = WINDOW-.82+.04*(i%2), 1.436+i*.115
    frame(x-WINDOW,.431,z,.611,.324,.108,[PINE,ROSE,TEAL][i])
    frame(x-WINDOW,.597,z,.538,.015,.064,CREAM)
cyl((WINDOW-.41,Y-.424,1.575),.084,.366,CREAM,10)
sphere((WINDOW-.41,Y-.424,1.822),(.046,.044,.091),M("#ffcf7c",.8),8,6)
for j in range(10):
    sphere((WINDOW-1.35+.3*j,Y-.475,3.454),.038,CREAM,8,5)
window.finish()

door = Model("outside")
for w, h, d, c in [(2.06, 3.27, .26, BROWN), (1.89, 3.18, .31, HONEY), (1.65, 3.03, .345, TEAL)]:
    box((-X+.06, -DOOR, h/2), (d, w, h), c, bevel=.093)
for j in range(5):
    box((-X+.235, -DOOR+(j-2)*.317, 1.465), (.061, .309, 2.92), "#64c7b4")
for z in [.43, 1.647]:
    box((-X+.29, -DOOR, z), (.091, 1.55, .129), TEAL)
sphere((-X+.34, -DOOR-.584, 1.23), .121, GOLD)
cyl((-X+.28, -DOOR, 2.29), .426, .088, M("#abebff", .56), 32, (0, pi/2, 0))
torus((-X+.351, -DOOR, 2.29), .405, .065, CREAM, (0, pi/2, 0), 32)
for h in [True, False]:
    box((-X+.362, -DOOR, 2.29), (.074, .81 if h else .078, .078 if h else .81), CREAM)
box((-X+.381, -DOOR, .042), (.891, 2.124, .131), WOOD, bevel=.059)
for s in SIDES:
    for z in [.43,1.647]:
        sphere((-X+.344,-DOOR+s*.67,z),.042,GOLD,8,5)
    for i in range(3):
        sphere((-X+.322,-DOOR+s*.694,.737+i*.262),(.027,.056,.098),CREAM,8,5)
door.finish()

# An open storybook carried only while the companion reads at the shelf.
book = Model("storybook")
for s in SIDES:
    rot = (0, -.32*s, 0)
    box((s*.146, 0, 0), (.322, .398, .046), PINE, rot, .013)
    box((s*.146, 0, .032), (.293, .369, .045), CREAM, rot, .01)
    for j in range(3):
        box((s*.138, -.078+j*.083, .057), (.189, .019, .008), HONEY, rot, .003)
book.finish()

# The game repaints these surfaces independently of fixed trim.
for obj in bpy.context.scene.objects:
    bake(obj, M, {"m"+paper})
    if obj.name == "boards":
        # Store the grain relative to the lightest plank. One material can
        # now be stained by house.paint without tinting the walls or trim.
        base = M("#f6c28a")
        rgb = base.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value
        for c in obj.data.color_attributes.active_color.data:
            c.color = [v/b for v,b in zip(c.color, rgb)]
        obj.data.materials[-1] = base
glb = OUT / "house.glb"
export_glb(glb)
layout = dict(rect=[-X, -Y, X, Y], door=[-X+1.35, DOOR], colliders=[[-X, DOOR, .73]],
              window=[WINDOW, -Y, 2.08], wallpaper=paper)
(OUT / "layout_house.json").write_text(json.dumps(layout, indent=2)+"\n", newline="\n")
print("BUILT", glb, glb.stat().st_size, "bytes")
