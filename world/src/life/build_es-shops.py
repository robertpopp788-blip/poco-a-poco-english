"""blender -b --factory-startup --python world/src/life/build_es-shops.py
A shared cutaway and local, pickable batches. Blender +Y points into the shop.
"""
from pathlib import Path
from math import sin, cos, tau, pi
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from build_items import bpy, OUT, M
from details import bake
from village_es import Barrio

cream, honey, wood, cocoa, ink = "#fff1ce", "#ffbc51", "#bc673d", "#763738", "#331f3c"
teal, blue, pink, poppy, lime = "#119886", "#295292", "#eb4480", "#fa633e", "#9ac949"
leaf, mint, rose, lilac = "#287458", "#78d8b1", "#ff9daa", "#9967b8"
paints = (poppy, teal, lilac, blue)
sides = (-1, 1)


def batch(name, x=0, y=0, z=0, yaw=0):
    # One vertex-colour primitive per interactive object. Leave the origin at its pivot.
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(p.vertices, [], p.faces)
    for color in p.slots:
        mesh.materials.append(M(color))
    mesh.polygons.foreach_set("material_index", p.colors)
    ob = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(ob)
    ob.location = x, y, z
    ob.rotation_euler.z = yaw
    bake(ob, M)
    p.__init__()
    p.place()


p = Barrio().place()
box, ball, disc, lathe, bar = p.block, p.ball, p.oval, p.lathe, p.bar


def diamond(x, y, z, r, c):
    disc(x, y, z, r, r, c, 4, True)


def shell():
    box(0, 0, -.48, 9.56, 7.24, .34, cocoa, .28)
    box(0, 0, -.28, 9.62, 7.3, .12, honey, .28)
    box(0, 0, -.16, 9.5, 7.2, .15, wood, .22)
    for i in range(12):
        for j in range(9):
            x, y = (i-5.5)*.78, (j-4)*.78
            box(x, y, -.04, .771, .771, .04, ["#ffce8f", "#ffdb9d"][(i+j)%2], .025)
            if i and j:
                disc(x-.39, y-.39, .006, .097, .097, "#d88251", 4)
    # Coplanar rings share edges rather than stacking disks after Draco quantization.
    for outer, inner, c in [(1.62,1.56,cocoa), (1.56,1.4,teal), (1.4,1.31,cream), (1.31,.8,blue)]:
        p.band(0, -.64, .016, outer, outer-inner, [c], 48)
    disc(0, -.64, .016, .8, .8, teal, 48)
    for i in range(12):
        a = i*pi/6
        p.place(0, -.64, a)
        disc(1.03, 0, .024, .22, .15, cream, 4)
        disc(1.03, 0, .032, .11, .076, poppy, 4)
        p.leaf(.16, 0, .024, 0, .54, .12, .002, honey)
    p.place()
    batch("tiles")
    box(0, 3.39, 0, 9.46, .32, 4.22, "#ffe0a5", .1)
    for s in sides:
        box(4.57*s, .03, 0, .29, 6.96, .54, wood, .095)
        box(4.57*s, .03, .54, .35, 7, .12, honey, .065)
        box(4.57*s, 2.34, 0, .29, 2.13, 3.94, "#ffbc7d")
        box(4.57*s, 2.33, 3.94, .37, 2.26, .18, cocoa, .06)
        for y, h in [(1.26, 4.15), (-3.32, .83)]:
            box(4.57*s, y, 0, .37, .37, h, cocoa, .045)
            box(4.57*s, y, h-.18, .43, .43, .13, honey, .034)
        x = 2.8*s
        for i, c in enumerate([wood, cream, blue, "#95def4"]):
            p.arch(x, 3.19-.012*i, .58+.08*i, 2.27-i*.18, 1.67-.035*i, c)
        box(x, 3.09, .85, .085, .1, 2.4, cream)
        box(x, 3.09, 2.37, 1.75, .1, .085, cream)
        box(x, 3.09, .62, 2.42, .42, .17, cocoa, .055)
    for z, c in [(.05, wood), (3.87, honey), (4.09, cocoa)]:
        box(0, 3.33, z, 9.58, .49, .18, c, .055)
    for j in range(19):
        x = (j-9)*.465
        z = 3.34 + .0056*(j-9)**2
        c = [teal, pink, blue, poppy, "#f9ac20"][j%5]
        bar((x-.24, 2.74, z-.006*(j-9)), (x+.24, 2.74, z+.006*(j-9)), .021, cocoa)
        p.panel(x, 2.74, z-.43, .41, .43, c)
        for a in [-.135, 0, .135]:
            disc(x+a, 2.74, z-.426, .068, .084, c, 8, True)
        diamond(x, 2.727, z-.23, .11, cream)
    for s in sides:
        bar((1.55*s, 1.52, 3.1), (1.55*s, 2.8, 4.1), .034, cocoa)
        lathe(1.55*s, 1.52, [(2.84,.34),(3.14,.14),(3.24,.08)], [teal, blue], 12)
        ball(1.55*s, 1.52, 2.81, .17, "#ffdf71")
    batch("walls")
    box(0, 1.39, .035, 2.99, .98, .88, teal, .11)
    for i in range(7):
        x = (i-3)*.4
        p.panel(x, .88, .19, .38, .56, cream)
        diamond(x, .874, .47, .18, [blue, poppy][i%2])
        diamond(x, .866, .47, .092, honey)
    for h in [.03,.81,.96]:
        box(0, 1.39, h, 3.18, 1.13, .145, honey if h == .96 else cocoa, .08)
    # Brass bell and a stack of tissue-wrapped parcels.
    lathe(1, 1.4, [(1.1,.23),(1.16,.23),(1.16,.18),(1.29,.13),(1.32,.05)], honey)
    ball(1, 1.4, 1.34, .055, cocoa)
    for i, c in enumerate([pink, cream]):
        box(-1, 1.4, 1.11+i*.13, .62-i*.1, .51, .13, c, .04)
        box(-1, 1.4, 1.108+i*.13, .11, .53, .14, poppy, .02)
    batch("counter")
    # Woven threshold and stone step, pointing back to the street.
    box(0, -3.48, -.29, 2.2, .91, .31, cocoa, .09)
    box(0, -3.48, -.11, 2.32, .92, .15, honey, .09)
    box(0, -3.12, .04, 1.92, 1.18, .04, teal, .08)
    for y in [-3.6, -3.49, -2.67]:
        box(0, y, .08, 1.91, .064, .01, cream)
    for s in sides:
        bar((0,-3.4,.1),(.39*s,-3.06,.1),.056,cream)
    bar((0,-3.36,.1),(0,-2.85,.1),.056,cream)
    batch("threshold")


def hat(z, r, color):
    lathe(0, 0, [(z,r),(z+.07,r),(z+.1,r*.64),(z+.28,r*.54),(z+.33,r*.45)], color, 18)
    lathe(0, 0, [(z+.11,r*.65),(z+.19,r*.61)], pink, 18)
    diamond(.12, -r*.65, z+.16, .087, cream)


def keeper(i, shop):
    fur = ["#c87842", "#fff3dc", "#47405c", "#a48b85"][i]
    apron = paints[i]
    for s in sides:
        ball(.22*s, 0, .19, .2, cocoa)
        ball(.425*s, -.27, 1.04, .19, fur, 1.2)
    lathe(0, 0, [(.25,.42),(.51,.5),(1,.43),(1.35,.27)], apron, 14)
    p.panel(0, -.47, .46, .55, .68, cream)
    ball(0, 0, 1.66, .695, fur, .91, 16, .87)
    for s in sides:
        x = s*.445
        if i == 2:
            lathe(x, 0, [(1.95,.274),(2.45,.02)], fur)
            p.face(rose,(x-.13,-.186,2.05),(x+.13,-.186,2.05),(x,-.088,2.297))
        else:
            h = 2.2 if i == 1 else 1
            ball(x, 0, 2.15, .23, fur, h)
            ball(x, -.124, 2.15, .153, rose if i != 3 else ink, h)
        if i == 3:
            disc(s*.25, -.57, 1.68, .265, .17, ink, 10, True)
        if i == 2:
            disc(s*.25, -.573, 1.69, .188, .18, honey, 12, True)
        ball(.256*s, -.597, 1.7, .069, ink if i != 3 else cocoa, 1.36)
        ball(.239*s, -.655, 1.738, .021, cream)
        disc(.399*s, -.539, 1.54, .094, .044, rose, 8, True)
        disc(s*.087, -.59, 1.5, .142, .109, cream, 10, True)
        bar((0,-.62,1.485),(.066*s,-.62,1.457),.014,ink)
        bar((.066*s,-.62,1.457),(.12*s,-.62,1.49),.014,ink)
    ball(0, -.627, 1.564, .055, cocoa if i == 1 else ink, .75)
    if i == 0:
        lathe(0, 0, [(2.1,.42),(2.36,.46)], cream, 14)
        for x in [-.31,0,.31]:
            ball(x,0,2.445-abs(x)*.24,.265,cream,1,10,1.36)
    if i == 1:
        for j in range(5):
            bloom((j-2)*.18, -.42, 2.15-.018*(j-2)**2, .113, j%3)
    if i == 2:
        for s in sides:
            ball(s*.12,-.47,1.19,.13,pink,.77)
        ball(0,-.53,1.19,.074,honey)
    if i == 3:
        hat(2.124, .813, honey)
    batch(shop+"_keeper", 0, 2.23, .11)


def concha(x, y, z, c):
    ball(x,y,z+.14,.285,"#dd8235",.59,12)
    ball(x,y,z+.199,.276,c,.51,12)
    # Parallel shell cuts, traced over the sugar dome.
    for j in [-1,0,1]:
        points = []
        for k in range(-3,4):
            u,v = j*.112+.007*k*k, k*.057
            points.append((x+u,y+v,z+.346-1.46*(u*u+v*v)))
        for a,b in zip(points,points[1:]):
            bar(a,b,.016,wood,4)


def bakery():
    for s in sides:
        box(s*1.1,0,0,.12,1,2.6,cocoa,.04)
        ball(s*1.1,0,2.65,.114,honey)
    box(0,.47,0,2.28,.16,2.47,wood)
    for i in range(4):
        z = .21+i*.594
        box(0,0,z,2.35,1.07,.1,honey,.05)
        box(0,-.502,z,2.37,.106,.14,cocoa)
        for j in range(3):
            x = (j-1)*.666
            if i%2:
                ball(x,0,z+.28,.255,"#f4a846",.82,10,1.58)
                for k in range(3):
                    u = (k-1)*.159
                    bar((x-.084,u-.04,z+.482-1.2*u*u),(x+.084,u+.04,z+.482-1.2*u*u),.027,cream)
            else:
                concha(x,0,z+.1,[rose,cream,"#a25b3c"][j])
    batch("bread", -3, 1.51, 0, .36)
    box(0,0,0,2.26,1.55,1.44,wood,.125)
    lathe(0,0,[(1.34,1.17),(1.81,1.14),(2.24,.89),(2.54,.49)],poppy,16,.7)
    box(0,.27,2.23,.76,.63,.83,wood,.065)
    box(0,.27,2.93,.91,.76,.14,cocoa,.04)
    for j in range(11):
        a = j*pi/10
        bar((.81*cos(a),-.813,1.26+.81*sin(a)),(1.03*cos(a),-.813,1.26+1.03*sin(a)),.14,cream,6)
    p.arch(0,-.84,.91,1.47,.385,ink)
    box(0,-.85,.795,2.58,.61,.17,cocoa,.045)
    for j in range(5):
        diamond(.4*(j-2),-.783,.427,.176,honey)
    batch("oven", 3, 1.58, 0, -.35)
    for j in range(7):
        x = (j-3)*.17
        lathe(x,0,[(0,.105),(.16,.144),(.37+.245*cos(j*2)**2,.014)],"#ff7a16",6)
        lathe(x,-.103,[(0,.074),(.22+.06*sin(j),.007)],"#ffe473",6)
    batch("ember", 2.684, .714, .974, -.35)
    for s in sides:
        lathe(0,0,[(0,.44),(.61,.68),(.71,.67)],wood,12)
        lathe(0,0,[(.5,.66),(.57,.692),(.69,.68),(.73,.6)],honey,12)
        disc(0,0,.742,.6,.6,cream,12)
        for j in range(3):
            concha(.29*sin(tau*j/3),.29*cos(tau*j/3),.74,[rose,honey,cream][j])
        batch("basket"+str(s+1), 3.19*s,-1.23)
    concha(0,0,0,rose)
    batch("sample")


def bloom(x, y, z, r, kind):
    colors = [("#ff7712", "#ffb30b"), ("#cf204e", "#ff7187"), ("#ffbe13", "#ffdf54")][kind]
    n = (12, 6, 10)[kind]
    for i in range(n):
        a = i*tau/n
        disc(x+.64*r*cos(a), y, z+.64*r*sin(a), r*.42, r*.44, colors[i%2], 6, True)
    disc(x,y-.014,z,r*.66,r*.66,colors[0] if kind!=2 else cocoa,10,True)
    disc(x,y-.018,z,r*.38,r*.38,[honey,rose,wood][kind],7,True)
    if kind == 1:
        bar((x-.31*r,y-.02,z),(x+.12*r,y-.02,z+.13*r),.014,cream)


def stem(x, y, z, r, kind):
    bar((x,y,.6),(x,y,z),.026,leaf,4)
    for s in sides:
        p.leaf(x,y,z-.37,pi if s<0 else 0,.31,.118,.15,lime if s==1 else leaf)
    bloom(x,y-.03,z,r,kind)


def florist():
    for i, (name,x,y,k) in enumerate([("sunflowers",-3,1.79,2),("roses",3,1.77,1),
                                       ("marigolds",-3,-1.14,0),("bouquet",3,-1.14,2)]):
        if i<2:
            box(0,0,0,2.14,1.34,.59,wood,.08)
            box(0,0,.46,2.26,1.4,.16,honey,.08)
        for s in sides:
            p.place(.49*s,.08*s,0,.62 if i<2 else 0)
            lathe(0,0,[(0,.31),(.77,.436)], [teal,blue,teal,mint][i],12)
            lathe(0,0,[(.63,.439),(.71,.457),(.79,.443),(.79,.39)], cream,12)
            disc(0,0,.8,.38,.38,leaf,12)
            for j in range(8):
                p.leaf(0,0,.72,j*pi/4,.62,.16,.31,[leaf,lime][j%2])
            for j in range(6):
                a = j*tau/5
                h = 1.85 if k==2 else 1.54
                stem(.365*cos(a) if j else 0,.31*sin(a) if j else 0,
                     h+(.23 if not j else .28*sin(a)),.228 if k==2 else .204,k)
        batch(name,x,y,0,.32 if x<0 else -.32)
    for i in range(3):
        stem(0,0,1.25,.21,i)
        batch("sniff"+str(i),0,0,0)


def boutique():
    for s in sides:
        box(1.09*s,0,0,.23,.95,.13,cocoa,.05)
        bar((1.09*s,0,.1),(1.09*s,0,2.28),.066,honey)
        ball(1.09*s,0,2.32,.106,cocoa)
    bar((-1.1,0,2.24),(1.1,0,2.24),.062,wood)
    for i, c in enumerate([pink, "#52bad1", lilac, poppy, teal]):
        p.place((i-2)*.415,0,.89)
        bar((0,0,1.96),(0,0,2.27),.033,cocoa)
        lathe(0,0,[(.48,.436),(1.36,.22),(1.69,.307),(1.94,.15)],c,10,.35)
        for z, r in [(.57,.423),(.67,.401),(1.32,.261)]:
            lathe(0,0,[(z,r),(z+.066,r-.012)],cream,10,.38)
        for s in sides:
            bar((.21*s,0,1.78),(.44*s,0,1.54),.119,c)
    batch("dresses",-3,1.48,0,.29)
    box(0,0,.01,2,1.66,.15,cocoa,.13)
    box(0,0,.12,1.97,1.57,2.57,lilac,.12)
    for j in range(10):
        x = (j-4.5)*.18
        lathe(x,-.87,[(.25,.131),(2.6,.118)],[pink,"#cd327b"][j%2],8)
        ball(x,-.87,2.53,.124,rose,1.55)
    box(0,0,2.6,2.2,2.16,.18,honey,.09)
    for x in [-.71,-.35,0,.35,.71]:
        diamond(x,-1.1,2.68,.077,cream)
    batch("fitting",3,1.78,0,-.28)
    for s in sides:
        box(.74*s,0,0,.18,1.07,.12,cocoa,.04)
        bar((s*.74,0,.12),(s*.74,0,1.45),.051,honey)
    for i, c in enumerate([cocoa,honey,cream,"#96d6e7"]):
        p.arch(0,-i*.008,.17+i*.045,1.49-.1*i,1.71-.035*i,c)
    for s in sides:
        for j in range(5):
            ball(.68*s,-.08,.41+j*.33,.052,cream)
    batch("mirror",3,-1.35,0,-.36)
    lathe(0,0,[(0,.47),(.1,.48),(.17,.15),(.71,.16),(.81,.67),(.92,.67)],wood,12)
    bar((0,0,.91),(0,0,1.31),.079,honey)
    hat(1.28,.658,honey)
    batch("millinery",-3,-1.4)
    hat(0,.562,honey)
    batch("tryon")


def mercado():
    for s in sides:
        p.place()
        box(0,0,0,2.16,1.51,.94,wood,.07)
        box(0,0,.77,2.21,1.59,.18,honey,.05)
        for k in sides:
            bar((k*1.055,.12,0),(k*1.055,.12,2.71),.064,cocoa)
        for j in range(9):
            x=(j-4)*.26
            c = cream if j%2 else (pink if s>0 else teal)
            p.face(c,(x-.13,-.62,2.42),(x+.13,-.62,2.42),(x+.13,.73,2.91),(x-.13,.73,2.91))
            p.panel(x,-.62,2.27,.26,.16,c)
            disc(x,-.62,2.27,.129,.116,c,7,True)
        for i in range(3):
            for j in range(5-i):
                for k in range(3-i):
                    x,y,z = (j-2+i*.5)*.406,(k-1+i*.5)*.415,1.12+.31*i
                    ball(x,y,z,.211,[lime, "#ff8911"][s>0],1,8)
                    p.leaf(x,y,z+.19,x,.124,.055,.048,leaf)
        batch("limes" if s<0 else "oranges",s*3,1.66,0,-s*.36)
    for i,c in enumerate([poppy, "#df942a", "#965024", lime]):
        x, y = (i%2-.5)*.975,(i//2-.5)*.94
        lathe(x,y,[(0,.315),(.48,.49),(.61,.47),(.66,.407)],"#e29a51",12)
        lathe(x,y,[(.45,.492),(.51,.504)],cream,12)
        lathe(x,y,[(.65,.414),(.8,.285),(.937,.063)],c,12)
        bar((x,y,.95),(x+.29,y,1.16),.037,cocoa)
    batch("spices",-3.03,-1.42)
    for j in range(3):
        box(0,0,.11+j*.204,1.91,1.45,.171,wood,.055)
    box(0,0,.67,2.01,1.55,.087,honey,.05)
    for i in range(6):
        for j in range(3):
            p.place((i-2.5)*.289,(j-1)*.45,i*.626,.79)
            c = "#cf2038" if (i+j)%3 else leaf
            bar((0,.11,.23),(.04,.18,.334),.029,leaf)
            ball(0,.07,.14,.13,c,1,7,1.54)
            bar((0,.061,.118),(.11,-.214,.02),.067,c)
    batch("chiles",3.09,-1.48,0,-.34)
    for s in sides:
        bar((0,0,0),(0,0,-.66),.02,cocoa)
        for i in range(7):
            a = tau*i/7+pi/2
            c = [teal,pink,honey,poppy,mint,lilac,blue][i]
            x,z = .786*cos(a),-1+.786*sin(a)
            for j in range(6):
                def edge(t):
                    return (.242*cos(a)+.185*cos(t)*sin(a),.185*sin(t),-1+.242*sin(a)-.185*cos(t)*cos(a))
                p.face(c,(x,0,z),edge(j*tau/6),edge((j+1)*tau/6))
            bar((x,0,z),(x+.054,0,z-.18),.027,c,4)
        ball(0,0,-1,.348,honey if s>0 else pink,1,12)
        diamond(0,-.345,-1,.214,cream)
        diamond(0,-.35,-1,.115,teal)
        batch("star"+str(s+1),s*3.22,.23,4.11)


shell()
for i, build in enumerate((bakery, florist, boutique, mercado)):
    keeper(i, ["panaderia","floreria","boutique","mercado"][i])
    build()
glb = OUT / "life" / "es-shops.glb"
glb.parent.mkdir(exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(glb), export_format="GLB", export_apply=True,
                          export_texcoords=False, export_vertex_color="ACTIVE",
                          export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6)
print("BUILT", glb.name, glb.stat().st_size, "bytes")
