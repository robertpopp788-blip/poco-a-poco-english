"""Run from the project root with Blender -b --factory-startup --python world/src/life/build_es-folk.py."""
import sys
from math import sin, cos, pi, tau
from pathlib import Path

import bpy
from mathutils import Vector

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from village_es import Barrio, BLUE, CLAY, MILK, JADE, SUN, PLUM, PINK, WOOD, AZUL
from details import bake

bpy.ops.wm.read_factory_settings(use_empty=True)
OUT = Path(__file__).resolve().parents[2] / "life" / "es-folk.glb"
OUT.parent.mkdir(exist_ok=True)
INK, DARK, SNOW, GOLD, RED, MINT = "#302035", "#532d28", "#fffdf6", "#ffb731", "#ce174e", "#7add92"
SKIN = ["#cb7850", "#eba471", "#ffbc87", "#a85538"]
MATS = {}


def material(c):
    if c not in MATS:
        m = bpy.data.materials.new(c)
        m.use_nodes = True
        rgb = [int(c[i:i+2],16)/255 for i in (1,3,5)]
        m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (
            *(u/12.92 if u <= .04045 else ((u+.055)/1.055)**2.4 for u in rgb), 1)
        MATS[c] = m
    return MATS[c]


class Folk(Barrio):
    def __init__(self):
        super().__init__()
        self.place()

    def save(self, name):
        self.finish(material)
        obj = bpy.data.objects["trim"]
        obj.name = name
        bake(obj, material)

    def puff(self, x, y, z, w, d, h, c, n=7):
        self.lathe(x, y, [(z-h,.21*w),(z-.53*h,.87*w),(z+.19*h,w),
                          (z+.82*h,.68*w),(z+h,.24*w)], c, n, d/w)

    def dot(self, x, y, z, w, h, c, n=8):
        self.oval(x,y,z,w,h,c,n,True)

    def smile(self, x, y, z, r):
        for s in (-1,1):
            self.bar((x,y,z),(x+s*r,y,z+.48*r),.012,INK,4)

    def petal(self, x, y, z, r, c):
        for i in range(5):
            a = tau*i/5
            self.dot(x+cos(a)*r*.7,y,z+sin(a)*r*.7,r*.49,r*.49,c,6)
        self.dot(x,y-.005,z,r*.4,r*.4,SUN)


def villager(name, kind, tone, top, accent, hair, style):
    p = Folk()
    skin = SKIN[tone]
    elder, band = kind == "elder", kind == "band"
    # Seated figures have bent knees and hang their heels off the bench.
    for s in (-1,1):
        x = s*.122
        if elder:
            p.bar((x,0,.6),(x,-.31,.57),.104,top)
            p.bar((x,-.31,.57),(x,-.32,.26),.072,skin)
        else:
            p.bar((x,0,.45),(x,0,.1),.1,INK if band else BLUE,7)
            if band:
                for j in range(4):
                    p.dot(x+s*.053,-.085,.17+j*.067,.018,.021,MILK,5)
        p.puff(x,-.37 if elder else -.046,.24 if elder else .092,.122,.15,.088,
               DARK if band or elder else accent)
    hip = .54 if elder else .36
    p.lathe(0,0,[(hip,.25),(.8,.212),(.9,.155)],top,10,.84)
    p.lathe(0,0,[(hip,.257),(hip+.092,.249)],accent,10,.85)
    if kind == "vendor":
        p.panel(0,-.219,.4,.33,.3,MILK)
        p.petal(0,-.225,.55,.077,accent)
    if elder:
        p.block(0,-.16,.45,.54,.51,.23,top,.08)
        p.block(0,-.32,.43,.54,.17,.087,accent,.03)
        for i in range(6):
            p.dot((i-2.5)*.08,-.411,.47,.024,.026,MILK,4)
    if band or elder or kind == "boat":
        for s in (-1,1):
            p.face(accent,(0,-.22,.795),(s*.16,-.22,.795+.075*s),(s*.16,-.22,.795-.075*s))
        p.puff(0,-.224,.8,.057,.045,.058,GOLD)
        if band:
            for i in range(3):
                p.dot(0,-.217,.51+.075*i,.019,.02,GOLD)
    for s in (-1,1):
        if band:
            wrist = {"guitar": .618, "trumpet": .814, "violin": .748}[name]
            grip = (.287*s,-.316,wrist+.084*s) if name!="trumpet" else (.137*s,-.398,wrist)
            p.bar((s*.19,0,.78),(s*.299,-.147,.598),.09,top,7)
            p.bar((s*.299,-.147,.598),grip,.072,top,7)
            p.puff(*grip,.076,.072,.081,skin)
            continue
        reach = -.213 if elder else -.105
        p.bar((s*.19,0,.78),(s*.301,reach*.61,.592),.086,top,7)
        p.bar((s*.301,reach*.61,.592),(s*.29,reach,.54),.081,accent,7)
        p.puff(s*.286,reach,.526,.087,.083,.096,skin)
    # Heads use twelve sides so a flat front facet supports painted expressions.
    h = 1.187
    p.puff(0,0,h,.394,.333,.361,skin,12)
    p.lathe(0,.049,[(h-.128,.386),(h+.13,.417),(h+.31,.31),(h+.394,.121)],hair,12,.878)
    for s in (-1,1):
        p.puff(.367*s,0,h-.039,.076,.082,.09,skin)
        p.puff(.32*s,-.139,h+.121,.078,.115,.159,hair)
        p.dot(.146*s,-.316,h-.035,.047,.065,INK,10)
        p.dot(.146*s-.012,-.319,h-.012,.014,.017,SNOW,6)
        p.dot(.219*s,-.262,h-.112,.056,.026,"#ed765e",8)
        if elder:
            for j in range(10):
                a,b = j*tau/10,(j+1)*tau/10
                def rim(q):
                    return (.145*s+.103*cos(q),-.346,h-.033+.095*sin(q))
                p.bar(rim(a),rim(b),.011,INK,4)
            p.puff(.36*s,-.088,h-.142,.036,.037,.052,GOLD,6)
    if elder:
        p.bar((-.05,-.346,h-.026),(.05,-.346,h-.026),.01,INK)
    p.smile(0,-.305,h-.144,.058)
    for i in range(3):
        if style not in ("cap","headband"):
            p.puff((i-1)*.17,-.231,h+.227+.029*(i%2),.141,.098,.107+.041*(i==tone%3),hair)
    if style in ("bun","braids"):
        if style == "bun":
            p.puff(.072,.09,h+.38,.199,.195,.19,hair,9)
        else:
            for s in (-1,1):
                for i in range(3):
                    p.puff(s*(.388-i*.017),.055,h-.101-i*.11,.108,.104,.11,hair)
                p.puff(s*.362,.022,h-.36,.094,.087,.051,accent)
        p.petal(-.252,-.318,h+.213,.099,accent)
    elif style in ("cap","headband"):
        p.lathe(0,0,[(h+.138,.443),(h+.286,.392),(h+.418,.211)],top,12,.957)
        p.lathe(0,0,[(h+.147,.453),(h+.213,.436)],accent,12,.957)
        if style=="cap":
            p.puff(0,-.331,h+.154,.313,.219,.032,top,10)
    elif style == "hat":
        c = INK if band else "#ffce75"
        w = .61 if band else .514
        p.lathe(0,0,[(h+.231,w-.031),(h+.305,w),(h+.346,w-.017)],c,16,.91)
        p.lathe(0,0,[(h+.291,w+.005),(h+.326,w)],GOLD if band else accent,16,.91)
        p.lathe(0,0,[(h+.33,.356),(h+.51,.271),(h+.555,.188)],c,12,.92)
        p.lathe(0,0,[(h+.338,.356),(h+.406,.334)],accent,12,.92)
        if band:
            for i in range(12):
                a = i*tau/12
                p.oval(.475*cos(a),.428*sin(a),h+.347,.042,.037,GOLD,4)
    else:
        for j in range(5):
            p.puff((j-2)*.128,-.06,h+.289+.067*sin(j),.136,.18,.128,hair)
    p.save(name)


villager("elote","vendor",1,JADE,RED,DARK,"cap")
villager("tamal","vendor",3,PLUM,PINK,INK,"braids")
villager("guitar","band",0,INK,RED,DARK,"hat")
villager("trumpet","band",2,INK,AZUL,INK,"hat")
villager("violin","band",1,INK,JADE,DARK,"hat")
villager("keeper","kid",3,JADE,MILK,INK,"curls")
villager("striker","kid",2,RED,SUN,DARK,"braids")
villager("caller","kid",1,BLUE,AZUL,DARK,"cap")
villager("player","kid",0,PLUM,PINK,INK,"bun")
villager("knitter","elder",1,PLUM,PINK,"#f7ece6","bun")
villager("singer","elder",0,JADE,SUN,"#b2a2b2","braids")
villager("boatman","boat",0,MILK,RED,DARK,"hat")


def cart(name, color, corn):
    p = Folk()
    p.block(0,0,.27,1.17,.665,.5,color,.05)
    p.block(0,0,.743,1.27,.746,.084,MILK,.025)
    for s in (-1,1):
        p.bar((s*.49,.256,.8),(s*.49,.256,1.81),.036,WOOD)
        p.bar((s*.44,-.41,.249),(s*.44,-.27,.249),.235,INK,10)
        p.dot(.44*s,-.412,.249,.163,.163,SUN,10)
        p.dot(.44*s,-.418,.249,.056,.056,color)
        p.petal(.139*s,-.349,.536,.109,MILK)
    for j in range(7):
        x = (j-3)*.207
        c = color if j%2==0 else MILK
        p.block(x,0,1.76,.208,.936,.108,c)
        p.dot(x,-.469,1.752,.105,.123,c,10)
    if corn:
        for j in range(4):
            x = (j-1.5)*.244
            p.bar((x,0,.823),(x,0,1.16),.025,WOOD)
            p.puff(x,0,1.127,.097,.103,.212,SUN)
            for i in range(3):
                p.dot(x,-.101,1.074+i*.066,.052,.019,"#fff280",6)
            for side in (-1,1):
                p.face(JADE,(x-.049,-.105,.934),(x+.049,-.105,.934),(x+side*.13,-.105,1.102))
    else:
        p.lathe(-.136,0,[(.821,.299),(1.173,.305),(1.217,.326)],"#90bed5",12)
        p.lathe(-.136,0,[(1.18,.335),(1.223,.335)],"#cee8ea",12)
        for i in range(5):
            a = i*tau/5
            p.bar((-.14,0,1.195),(-.14+.21*cos(a),.21*sin(a),1.38+.099*(i%2)),.092,
                  ["#e9b75c","#fce1a2"][i%2],6)
        p.lathe(.392,0,[(.824,.133),(1.124,.137),(1.157,.097)],RED,8)
        p.lathe(.392,0,[(1.15,.104),(1.263,.07)],MILK,8)
    p.save(name)


cart("corn_cart",JADE,True)
cart("steamer",PINK,False)


def strings(name, size, tint):
    p = Folk()
    for x,r in [(-.16,.204),(.047,.142)]:
        p.bar((x,.063,0),(x,-.048,0),r*size,DARK,12)
        p.dot(x,-.05,0,(r-.01)*size,(r-.01)*size,tint,12)
    p.block(.27,.014,-.04,.58,.069,.081,DARK)
    p.block(.536,.014,-.065,.12,.069,.13,WOOD)
    p.dot(-.079,-.055,0,.071*size,.071*size,INK,10)
    for s in (-1,1):
        p.panel(.187,-.059,.016*s,.8,.008,MILK)
        for j in range(2):
            p.dot(.514+j*.052,-.029,.058*s,.023,.026,SUN)
    p.save(name)


strings("vihuela",1,"#f5a436")
strings("fiddle",.67,"#d66932")
p = Folk()
p.bar((0,0,-.29),(0,0,.287),.017,WOOD)
p.bar((.044,0,-.24),(.044,0,.287),.009,MILK)
p.bar((0,0,-.24),(.044,0,-.24),.019,DARK)
p.save("bow")
p = Folk()
# Small curled trumpet, with three valve buttons and a flared bell.
for z in (0,.108):
    p.bar((-.239,0,z),(.268,0,z),.038,SUN,7)
for x in (-.218,.24):
    p.bar((x,0,0),(x,0,.108),.037,GOLD)
for j in range(3):
    x = (j-1)*.068
    p.bar((x,0,-.032),(x,0,.168),.024,GOLD)
    p.bar((x,0,.164),(x,0,.179),.032,MILK)
p.bar((-.324,0,.104),(-.206,0,.104),.023,MILK)
p.place(.242,0,0,.103)
rings = [[(x,-r*cos(i*tau/12),r*sin(i*tau/12)) for i in range(12)]
         for x,r in [(0,.04),(.084,.073),(.157,.163),(.16,.13),(.12,.054)]]
for a,b,c in zip(rings,rings[1:],[GOLD,SUN,MILK,CLAY]):
    p.join_rings(b,a,c)
p.save("horn")

p = Folk()
p.puff(0,0,0,.221,.221,.221,MILK,10)
for j in range(5):
    a = tau*j/5
    p.bar((0,0,0),(.202*cos(a),.202*sin(a),.066),.079,INK,5)
    p.bar((0,0,0),(.147*cos(a+.628),.147*sin(a+.628),-.157),.078,INK,5)
p.oval(0,0,.224,.083,.083,INK,5)
p.save("balon")

p = Folk()
p.lathe(0,0,[(0,.23),(.08,.21),(.39,.1),(.415,.47),(.518,.47)],CLAY,10)
p.band(0,0,.52,.464,.058,[JADE,MILK],18)
for x in (-.126,.126):
    for y in (-.153,.153):
        p.block(x,y,.52,.213,.258,.016,MILK)
        p.oval(x,y,.54,.076,.094,[RED,AZUL][int(x>0)],5 if y>0 else 8)
        p.oval(x+.007,y,.541,.036,.036,SUN,4)
for i in range(3):
    p.puff(.31,.117*(i-1),.553,.04,.036,.021,DARK,5)
p.save("loteria")

p = Folk()
p.bar((0,0,0),(0,0,2.72),.051,WOOD)
p.bar((-.93,0,2.69),(.08,0,2.69),.054,WOOD)
p.bar((0,0,2.25),(-.4,0,2.69),.042,WOOD)
p.puff(0,0,2.81,.109,.11,.108,SUN)
p.lathe(0,0,[(0,.231),(.32,.18),(.374,.23)],CLAY,8)
p.save("post")
p = Folk()
# The pivot is the knot at the end of the arm, well above the seven points.
p.bar((0,0,0),(0,0,-1.149),.013,DARK)
p.puff(0,0,-1.141,.38,.341,.369,PINK,10)
for i,c in enumerate([JADE,SUN,BLUE,PINK,AZUL,PLUM,GOLD]):
    a = i*tau/7
    def ring(r,w):
        return [Vector((r*sin(a)+w*cos(q)*cos(a),w*sin(q),-1.141+r*cos(a)-w*cos(q)*sin(a)))
                for q in (j*tau/7 for j in range(7))]
    p.join_rings(ring(.273,.154),ring(.544,.079),c)
    p.join_rings(ring(.544,.079),ring(.599,.063),MILK)
    p.join_rings(ring(.599,.063),ring(.704,.013),c)
    for j in (-1,1):
        p.bar((.69*sin(a),0,-1.141+.69*cos(a)),(.76*sin(a)+j*.057,0,-1.26+.72*cos(a)),
              .023, [SUN,AZUL][int(j>0)],4)
p.petal(0,-.358,-1.141,.21,MILK)
p.save("pinata")

for i,(coat,ears,collar) in enumerate([("#db8441",DARK,JADE),(MILK,INK,PINK),("#724143",INK,SUN)]):
    p = Folk()
    for x in (-.113,.113):
        for y in (-.13,.165):
            p.bar((x,y,.072),(x,y,.282),.061,coat)
            p.puff(x,y-.031,.064,.072,.083,.061,MILK,6)
    p.puff(0,.032,.268,.181,.293,.167,coat)
    p.puff(0,-.151,.366,.169,.144,.065,collar)
    p.puff(0,-.194,.547,.249,.202,.206,coat,10)
    for s in (-1,1):
        x = s*.192
        if i==0:
            p.lathe(x,-.162,[(.599,.091),(.861,.028)],ears,6)
        else:
            p.puff(x,-.174,.559,.098,.122,.174,ears)
        if s<0 and i==1:
            p.dot(.099*s,-.389,.592,.09,.082,INK)
        p.dot(.099*s,-.394,.575,.031,.041,INK)
        p.dot(.099*s,-.398,.587,.012,.011,MILK)
    p.puff(0,-.391,.49,.124,.079,.084,MILK)
    p.dot(0,-.478,.518,.048,.031,INK)
    p.dot(0,-.467,.422,.036,.04,PINK)
    p.bar((0,.274,.28),(.122,.362,.456),.054,coat)
    p.bar((.122,.362,.456),(.181,.37,.485),.056,MILK)
    p.save("dog"+str(i))

bpy.ops.export_scene.gltf(filepath=str(OUT), export_format="GLB", export_apply=True, export_yup=True,
                          export_texcoords=False, export_vertex_color="ACTIVE", export_materials="EXPORT",
                          export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6,
                          export_cameras=False, export_lights=False)
print("BUILT", OUT.name, OUT.stat().st_size, "bytes", len(bpy.data.objects), "meshes")
