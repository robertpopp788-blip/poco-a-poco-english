"""The Atlas Quay crew. Blender 5.3, from the repository root:
blender -b --factory-startup --python-exit-code 1 --python world/src/life/build_geo-folk.py
"""
import bpy
import sys
from math import cos, sin, tau, pi
from pathlib import Path

src = Path(__file__).resolve().parents[1]
sys.dont_write_bytecode = True
sys.path.insert(0, str(src))
from village_geo import Block, MILK, LEMON, SUN, MANGO, BERRY, SEA, MINT, BLUE, SIDES, LILAC

bpy.ops.wm.read_factory_settings(use_empty=True)
out = src.parent / "life" / "geo-folk.glb"
out.parent.mkdir(exist_ok=True)
INK, NAVY, RED, PINK, BRASS = "#37263b", "#283f68", "#db423b", "#ff9889", "#d5812b"
WHITE, MIST, COCOA, GINGER, AQUA = "#fff9ec", "#b3cee3", "#924d3b", "#eb7841", "#6ad7ef"
material = bpy.data.materials.new("Quay enamel")
material.use_nodes = True
material.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = .83


class Toy(Block):
    """One vertex-painted mesh per rigid part, including the tiny details."""
    def save(self, name):
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(self.vertices, [], self.faces)
        mesh.materials.append(material)
        attr = mesh.color_attributes.new(name="Color", type="BYTE_COLOR", domain="POINT")
        palette = [tuple(int(c[i:i+2], 16)/255 for i in (1,3,5)) + (1,) for c in self.slots]
        attr.data.foreach_set("color_srgb", [v for f,k in zip(self.faces,self.colors)
                                            for _ in f for v in palette[k]])
        bpy.context.collection.objects.link(bpy.data.objects.new(name, mesh))

    def rings(self, layers, color):
        super().rings(layers, color)
        self.face(color, *reversed(layers[0]))

    def orb(self, x,y,z, w,d,h, color, n=8, rows=4):
        self.rings([[(x+w*cos(t)*cos(a*tau/n), y+d*cos(t)*sin(a*tau/n), z+h*sin(t))
                     for a in range(n)] for j in range(rows+1)
                    for t in [(j/rows-.5)*2.87]], color)

    def dot(self,x,y,z,r,c,h=1):
        self.oval(x,y,z,r,r*h,c,10,True)

    def ear(self,x,shade):
        # Cat and fennec ears, with a folded rim.
        s = 1 if x > 0 else -1
        a,b,c,d = (x-.16,-.17,1.35),(x+.16,-.17,1.35),(x+s*.11,-.1,1.73),(x,.12,1.34)
        for face in [(a,b,c),(a,c,d),(d,c,b),(a,d,b)]:
            self.face(shade,*face)
        self.face(PINK,(x-.085,-.181,1.39),(x+.085,-.181,1.39),(x+s*.08,-.132,1.62))

    def hat(self,kind):
        if kind == "snap":
            self.pot(0,0,1.41,.55,.05,SUN,n=16)
            self.pot(0,0,1.46,.36,.19,LEMON,.73,12)
            self.pot(0,0,1.46,.37,.06,SEA,.94,12)
        elif kind == "chef":
            self.pot(0,0,1.41,.31,.23,WHITE,.87,12)
            for i in [-1,0,1]:
                self.orb(.19*i,0,1.66-.033*abs(i),.18,.28,.16,WHITE)
            self.pot(0,0,1.47,.305,.045,RED,1,12)
        elif kind == "master":
            self.orb(0,-.26,1.41,.37,.26,.036,NAVY)
            self.pot(0,0,1.41,.34,.13,NAVY,1.08,12)
            self.pot(0,0,1.51,.36,.13,WHITE,1.13,12)
            self.dot(0,-.39,1.53,.077,SUN)
            self.diamond(0,-.391,1.53,.052,SEA)
        elif kind in ("music","map"):
            c = BERRY if kind == "music" else SEA
            self.orb(-.08,0,1.47,.38,.35,.144,c,12)
            self.pot(-.125,0,1.58,.042,.085,c)
            self.dot(.08,-.34,1.49,.06,SUN)
        elif kind == "spice":
            self.orb(.04,0,1.45,.39,.365,.16,SEA)
            self.pot(0,0,1.36,.407,.087,MINT,.96,12)
            self.orb(.21,-.29,1.485,.11,.12,.11,SUN)
        elif kind == "loom":
            self.orb(0,0,1.45,.4,.36,.16,BLUE)
            for i in range(-2,3):
                self.diamond(i*.109,-.361+.033*abs(i),1.461,.049,SUN if i%2 else WHITE)
        else:
            self.pot(0,0,1.39,.38,.08,SUN,.98,12)
            self.orb(-.04,0,1.49,.335,.3,.14,MANGO)

    def friend(self,kind,fur,coat,scarf):
        for s in SIDES:
            self.orb(s*.16,-.058,.114,.136,.194,.114,NAVY)
            self.pot(s*.16,0,.14,.096,.17,coat)
        self.orb(0,0,.536,.352,.294,.399,coat,12,5)
        self.pot(0,0,.29,.33,.323,coat,.945,12)
        self.pot(0,0,.306,.34,.063,scarf,.96,12)
        for s in SIDES:
            if kind == "master" and s == 1:
                # The hauling arm pivots at the shoulder as the flags move.
                arm = Toy()
                arm.bar((0,0,0),(.075,-.262,-.17),.102,coat,7)
                arm.orb(.09,-.3,-.19,.106,.117,.107,fur)
                arm.save("haul")
                continue
            self.bar((.28*s,-.02,.689),(.345*s,-.216,.54),.102,coat,7)
            self.orb(.349*s,-.24,.54,.106,.117,.107,fur)
        for i in range(2):
            self.dot(0,-.319,.468+.122*i,.029,WHITE)
        self.pot(0,0,.76,.345,.11,scarf,.97,12)
        self.box(-.18,-.29,.56,.122,.076,.245,scarf)
        self.orb(0,0,1.134,.479,.412,.419,fur,16,6)
        for s in SIDES:
            if kind == "loom":
                self.orb(.224*s,.022,1.63,.122,.117,.348,fur)
                self.orb(.224*s,-.077,1.685,.058,.037,.232,PINK)
            elif kind in ("spice","keeper"):
                self.ear(s*.303,fur)
            elif kind not in ("master","snap"):
                self.orb(s*.35,0,1.368,.134,.105,.142,fur)
                self.dot(s*.35,-.108,1.387,.076,PINK)
            if kind in ("snap","map"):
                self.orb(s*.153,-.32,1.145,.197,.106,.227,WHITE if kind=="snap" else NAVY)
            eye = -.431 if kind in ("snap","map") else -.395
            self.orb(.17*s,eye,1.165,.047,.034,.062,INK)
            self.dot(.17*s-.01,eye-.034,1.191,.016,WHITE)
            self.orb(.276*s,eye+.051,1.064,.068,.026,.035,PINK)
            if kind == "master":
                self.bar((s*.085,-.45,1.032),(s*.11,-.47,.90),.031,WHITE)
            if kind in ("master","keeper","music"):
                for i in range(2):
                    self.bar((s*.146,-.407,1.004+i*.049),(s*.33,-.34,.973+i*.077),.009,INK)
        if kind == "snap":
            self.orb(0,-.409,1.047,.096,.092,.062,MANGO)
        else:
            self.orb(0,-.364,1.041,.169,.091,.103,WHITE)
            self.orb(0,-.454,1.083,.049,.044,.032,INK)
            for s in SIDES:
                self.bar((0,-.461,1.047),(s*.045,-.456,1.018),.009,INK)
                self.bar((s*.045,-.456,1.018),(s*.074,-.449,1.038),.009,INK)
        self.hat(kind)
        self.save(kind)


for role,fur,coat,scarf in [
    ("snap",NAVY,SEA,MANGO), ("map","#af9489",MANGO,BLUE), ("chef",WHITE,RED,MILK),
    ("master","#93a8c8",NAVY,SUN), ("keeper",GINGER,SUN,SEA), ("music",COCOA,BLUE,WHITE),
    ("loom",MILK,BERRY,SUN), ("spice","#f7b163",SEA,LEMON)]:
    Toy().friend(role,fur,coat,scarf)

p = Toy()
p.box(0,0,-.15,.52,.22,.305,NAVY)
p.box(0,0,.087,.54,.225,.064,MIST)
p.box(-.12,0,.14,.13,.16,.066,NAVY)
for r,y,c in [(.143,-.165,MIST),(.122,-.226,INK),(.086,-.232,BLUE),(.043,-.238,AQUA)]:
    p.bar((0,y+.066,0),(0,y,0),r,c,12)
p.dot(.171,-.116,.056,.033,SUN)
p.save("camera")

p = Toy()
for j in (-1,0,1):
    x = .237*j
    p.box(x,0,-.19,.235,.048,.38,MILK if j!=0 else LEMON)
    p.dot(x,-.027,.051*j,.096,SEA if j!=1 else MINT,.73)
    p.bar((x-.115,-.044,-.08*j-.041),(x+.115,-.044,-.08*j+.041),.008,BERRY)
p.dot(.22,-.065,-.08,.036,RED)
p.save("atlas")

p = Toy()
p.box(0,0,-.181,.78,.25,.36,RED)
for i in range(-4,5):
    p.box(i*.053,0,-.186,.032,.282,.377,NAVY)
for j in range(6):
    p.box(.338,-.137,-.151+.056*j,.116,.032,.049,WHITE)
    if j%3:
        p.box(.304,-.155,-.14+.056*j,.055,.018,.019,INK)
    p.dot(-.341+(j%2)*.04,-.131,-.137+j*.05,.016,LEMON)
p.save("bellows")

p = Toy()
p.orb(0,0,0,.088,.051,.066,NAVY)
p.box(.069,0,0,.033,.041,.256,NAVY)
p.bar((.066,0,.245),(.174,0,.197),.029,NAVY)
p.save("note")

p = Toy()
for j,c in enumerate((BLUE,BERRY,SEA)):
    p.box(0,0,-.126+.092*j,.55,.24,.092,c)
    for k in range(-3,4):
        p.diamond(k*.071,-.122,-.08+.092*j,.032,SUN if j%2 else WHITE)
p.save("bolts")

p = Toy()
p.pot(0,0,-.091,.196,.148,COCOA,1.37,10)
p.pot(0,0,.045,.275,.041,LEMON,n=10)
p.pot(0,0,.086,.24,.178,MANGO,.047,10)
p.save("saffron")

p = Toy()
for z,r,h,c in [(-.206,.132,.069,NAVY),(-.137,.119,.264,LEMON),(.124,.15,.064,BRASS)]:
    p.pot(0,0,z,r,h,c,n=6)
for k in range(3):
    x,y = .116*cos(tau*k/3), .116*sin(tau*k/3)
    p.pot(x,y,-.14,.017,.27,NAVY,n=4)
p.bar((0,0,.174),(0,0,.27),.038,NAVY)
p.save("lantern")

# Two wheels, painted panels and a striped scalloped awning for the maize grill.
p = Toy()
p.box(0,0,.29,1.77,.86,.65,SEA)
p.box(0,0,.88,1.94,.966,.076,LEMON)
for s in SIDES:
    p.pot(.825*s,.292,.89,.041,.987,BRASS)
    for c,r,y in [(NAVY,.32,-.52),(MANGO,.243,-.544),(MILK,.091,-.581)]:
        p.bar((s*.733,y+.12,.325),(s*.733,y,.325),r,c,12)
    p.box(.64*s,0,.939,.18,.28,.259,RED if s>0 else SUN)
    p.pot(.64*s,0,1.198,.077,.11,WHITE,.47)
p.pane(0,-.438,.399,.81,.399,RED)
for j in range(-2,3):
    p.diamond(.144*j,-.445,.601,.062,SUN if j%2 else WHITE)
p.box(0,0,.952,1.03,.747,.059,NAVY)
for j in range(-2,3):
    p.orb(j*.175,0,1.077,.077,.284,.075,SUN)
    for s in SIDES:
        p.leaf(j*.175,.19,1.045,pi*.5+.3*s,.169,.066,.108,SEA)
for j in range(-4,5):
    c = BERRY if j%2==0 else WHITE
    p.box(j*.24,0,1.83,.24,1.18,.105,c)
    p.orb(j*.24,-.555,1.832,.12,.066,.159,c)
    p.box(j*.24,0,1.921,.241,1.17,.27,c,.57)
p.save("grill")

p = Toy()
for j in (-1,0,1):
    p.orb(j*.194,0,.063*(j+1),.056,.065,.106,WHITE,6,3)
p.save("steam")

p = Toy()
p.pot(0,0,0,.208,.273,NAVY,.78)
p.pot(0,0,.27,.062,3.95,MILK)
p.pot(0,0,4.18,.108,.16,SUN,.49)
p.bar((0,0,4.19),(.141,0,.241),.014,BRASS)
p.save("mast")
p = Toy()
for j,c in enumerate((SEA,LEMON,BERRY)):
    for i in range(6):
        def pt(k,t):
            return (.06+k*.19, .106*sin(k*1.24), -t*.23+.065*sin(k*1.24))
        f = [pt(i,j+1),pt(i+1,j+1),pt(i+1,j),pt(i,j)]
        p.face(c,*f)
        p.face(c,*reversed(f))
p.save("colors")

# Bronze post birds sit on plinths in the two pools.
p = Toy()
p.pot(0,0,0,.444,.21,NAVY,n=8)
p.pot(0,0,.21,.363,.73,"#67afa0",.73)
p.pot(0,0,.94,.43,.109,BRASS)
p.orb(0,0,1.456,.429,.344,.458,SEA)
p.orb(.153,-.06,1.9,.292,.3,.312,SEA)
p.orb(-.122,-.289,1.45,.316,.111,.225,MINT)
p.dot(.198,-.366,1.947,.05,NAVY)
p.bar((.292,-.202,1.892),(.527,-.299,1.842),.075,BRASS)
p.save("statue")
p = Toy()
for s in SIDES:
    p.bar((s*.068,0,0),(s*.068,.005,.139),.018,MANGO)
    p.orb(s*.068,-.045,.016,.043,.091,.016,MANGO,6,3)
p.orb(0,0,.224,.185,.212,.172,"#95a4c0")
p.orb(0,-.053,.346,.156,.142,.099,SEA)
p.orb(0,-.088,.453,.155,.141,.157,NAVY)
for s in SIDES:
    p.dot(.067*s,-.225,.478,.026,WHITE)
p.orb(0,-.223,.412,.046,.065,.033,MANGO)
p.save("pigeon")
p = Toy()
p.orb(.127,0,0,.136,.199,.052,MIST)
p.orb(.213,.05,0,.061,.168,.057,NAVY)
p.save("wing")

# Air mail. The propeller spins about its own shaft, along local X.
p = Toy()
p.orb(0,0,0,1.62,.69,.7,LEMON,12,6)
for s in SIDES:
    p.box(-1.26,s*.455,-.06,.51,.71,.09,SEA,.81)
    p.bar((s*.464,0,-.465),(s*.312,0,-.906),.037,NAVY)
p.box(-1.399,0,.006,.479,.119,.842,RED,.62)
p.box(0,0,-1.115,.902,.578,.316,RED)
p.pane(0,-.297,-1.008,.748,.159,AQUA)
p.pane(0,-.71,-.334,1.02,.668,WHITE)
for s in SIDES:
    p.bar((s*.51,-.735,.322),(0,-.735,-.033),.031,BLUE)
    p.bar((s*.51,-.735,-.322),(s*.103,-.735,.007),.022,BLUE)
p.dot(0,-.76,-.042,.109,BERRY)
p.bar((1.46,0,0),(1.79,0,0),.13,RED)
p.save("airmail")
p = Toy()
p.orb(0,0,0,.069,.079,.671,SEA)
p.orb(0,0,0,.069,.671,.079,SEA)
p.save("propeller")

bpy.ops.export_scene.gltf(filepath=str(out), export_format="GLB", export_yup=True,
    export_texcoords=False, export_vertex_color="ACTIVE", export_materials="EXPORT",
    export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6)
print("BUILT", out, out.stat().st_size, "bytes,", len(bpy.data.objects), "parts")
