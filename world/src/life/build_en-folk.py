"""Harbour residents. Run headless in Blender from the repository root."""
import sys
from math import pi, sin, cos
from pathlib import Path

sys.dont_write_bytecode = True
src = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(src))
from build_items import bpy, M, Model, box, cyl, sphere, rod, torus, flower, bake_models, FACE

ink, cream, peach, gold, wood, white = "#342439", "#ffedc8", "#ff9291", "#ffc143", "#824737", "#fffaf1"
teal, dark, leaf, red, blue, plum = "#168c85", "#253e68", "#80be50", "#e44961", "#528add", "#70488b"

# name, ears, coat, uniform, trim, accessory
cast = [
    ("Bun", "bear", "#cf753f", red, cream, "bread"),
    ("Dash", "fox", "#ee763a", blue, gold, "letters"),
    ("Pip", "cat", "#fcaf3f", teal, cream, "scarf"),
    ("Dot", "mouse", "#ae91ce", red, white, "bow"),
    ("Skiff", "otter", "#925038", gold, dark, "fish"),
    ("Pearl", "rabbit", "#f2e8d9", plum, peach, "pearls"),
    ("Oak", "bear", "#ac7d68", teal, gold, "specs"),
    ("Lyric", "cat", "#4b4163", red, gold, "guitar"),
    ("Fern", "mouse", "#f6b49d", teal, leaf, "water"),
    ("Kite", "rabbit", "#e68562", blue, white, "kite"),
    ("Wick", "panda", "#fff6e9", dark, gold, "light"),
    ("Dab", "otter", "#995b3b", plum, white, "paint")
]

def oval(x,y,z,a,b,c,col,n=8):
    sphere((x,y,z),(a,b,c),col,n,5 if n<11 else 8)

def bar(a,b,r,c):
    rod(a,b,r,c,v=7)

def cap(c):
    oval(0,0,1.69,.49,.41,.21,c,10)
    oval(0,-.34,1.62,.37,.25,.052,c)
    oval(0,-.41,1.73,.066,.043,.062,gold)

def inhabitant(name, ears, coat, shirt, trim, job):
    m=Model(name)
    sitting = job in ("pearls","specs")
    paws = ink if ears=="panda" else coat
    for side in [-1,1]:
        x=side*.16
        if sitting:
            bar((x,0,.49),(x,-.36,.44),.115,dark)
            bar((x,-.36,.44),(x,-.38,.18),.10,paws)
            oval(x,-.42,.17,.135,.165,.094,wood)
        else:
            bar((x,0,.44),(x,0,.15),.114,dark)
            oval(x,-.044,.134,.147,.198,.116,wood)
            oval(x,-.072,.081,.147,.193,.047,cream)
    oval(0,0,.61,.366,.304,.39,shirt,10)
    cyl((0,0,.49),.36,.082,trim,v=12,r2=.37)
    for z in [.62,.76]:
        oval(0,-.30,z,.034,.022,.034,gold)
    oval(0,0,.911,.36,.327,.116,trim,10)
    oval(0,.3,.5,.196,.203,.18,paws)
    oval(0,0,1.317,.556,.47,.498,coat,16)
    for s in [-1,1]:
        if ears=="rabbit":
            for d,c in [(1,coat),(.6,peach)]:
                sphere((s*.263,.044 if d==1 else -.033,1.87),(.137*d,.12*d,.404*d),c,9,6,(0,s*.21,0))
        elif ears in ("fox","cat"):
            cyl((s*.32,.0,1.723),.204,.46,paws,v=7,r2=.031,rot=(0,s*.38,0))
            cyl((s*.337,-.113,1.749),.099,.235,peach,v=7,r2=.018,rot=(0,s*.38,0))
        else:
            r={"mouse":.256,"otter":.134}.get(ears,.197)
            oval(s*.409,0,1.626,r,.116,r,paws,10)
            oval(s*.409,-.076,1.626,r*.68,.068,r*.68,peach if ears!="panda" else ink)
        if ears=="panda":
            oval(s*.214,-.407,1.372,.144,.067,.14,ink)
        if ears=="cat":
            for i in (0,1):
                bar((s*.349,-.351,1.214-i*.063),(s*.589,-.354,1.25-i*.113),.012,ink)
        oval(s*.208,-.441,1.37,.064,.045,.088,ink)
        oval(s*.19,-.485,1.409,.022,.015,.026,white)
        oval(s*.314,-.36,1.22,.083,.043,.044,peach)
        oval(s*.073,-.432,1.191,.124,.086,.087,cream)
        bar((0,-.519,1.172),(s*.047,-.519,1.184),.01,ink)
    oval(0,-.52,1.246,.064,.05,.043,ink)
    bar((-.287,0,.796),(-.437,-.18,.577),.111,shirt)
    oval(-.443,-.185,.563,.117,.106,.118,paws)
    if job=="bread":
        cyl((0,0,1.76),.42,.238,white,v=12,r2=.475)
        for j in range(-1,2):
            oval(j*.243,-.014,1.95,.242,.41,.21,white,10)
        box((0,-.281,.594),(.416,.074,.416),cream)
        bar((-.54,-.258,.417),(-.31,-.31,1.084),.105,"#d68939")
        for i in range(3):
            bar((-.474+i*.039,-.394,.696+.108*i),(-.374+i*.039,-.394,.653+.108*i),.021,cream)
    elif job=="letters":
        cap(dark)
        bar((.3,-.178,.902),(-.337,-.283,.54),.05,wood)
        box((-.277,-.354,.53),(.43,.175,.322),wood)
        box((-.277,-.453,.601),(.337,.018,.201),white,bevel=0)
        for s in [-1,1]:
            bar((-.278,-.477,.571),(-.278+.149*s,-.477,.695),.012,red)
    elif job=="scarf":
        for j in [-1,0,1]:
            bar((j*.133,-.36,1.545),(j*.128,-.28,1.675),.044,wood)
        bar((-.24,-.269,.933),(-.47,-.28,.758),.075,red)
    elif job=="bow":
        for s in [-1,1]:
            oval(.21+s*.111,-.315,1.717,.145,.076,.104,red)
        oval(.21,-.385,1.716,.078,.052,.077,gold)
        for s in [-1,1]:
            oval(s*.156,-.29,.732,.042,.023,.043,cream)
    elif job=="fish":
        cyl((0,0,1.772),.402,.248,gold,v=12,r2=.289)
        cyl((0,0,1.664),.59,.06,gold,v=12)
        bar((-.46,-.185,.372),(-.85,-1.24,2.14),.028,wood)
        bar((-.85,-1.24,2.14),(-.85,-1.24,.738),.007,cream)
        oval(-.85,-1.24,.72,.076,.072,.115,red)
        oval(-.85,-1.24,.665,.076,.072,.058,white)
    elif job=="pearls":
        flower(.395,-.18,1.681,.161,red)
        for i in range(-3,4):
            oval(.073*i,-.325+.009*i*i,.793+.016*i*i,.043,.047,.049,white)
    elif job=="specs":
        for s in [-1,1]:
            torus((s*.199,-.477,1.365),.144,.021,dark,FACE,12,5)
            oval(s*.097,-.496,1.134,.146,.056,.055,white)
        bar((-.052,-.488,1.37),(.052,-.488,1.37),.018,dark)
        cap(wood)
    elif job=="guitar":
        bar((-.17,-.359,.583),(-.762,-.338,.908),.065,wood)
        for i in (0,1):
            oval(.141-.241*i,-.378,.60+.105*i,.207-.054*i,.089,.202-.035*i,"#ffad4f",10)
        oval(.013,-.467,.659,.081,.022,.076,wood)
        for j in [-1,1]:
            bar((.202,-.482,.56+j*.022),(-.78,-.447,.941+j*.022),.008,white)
        oval(0,-.09,1.766,.36,.349,.102,teal)
        oval(.032,-.12,1.88,.063,.06,.062,gold)
    elif job=="water":
        cyl((0,0,1.746),.385,.218,gold,v=12,r2=.276)
        cyl((0,0,1.684),.611,.047,"#ffdb86",v=12)
        flower(.32,-.326,1.771,.105,white)
        cyl((-.476,-.302,.396),.145,.24,blue,v=10)
        bar((-.476,-.302,.34),(-.804,-.496,.558),.041,blue)
        oval(-.819,-.49,.568,.069,.065,.058,cream)
    elif job=="kite":
        bar((-.442,-.234,.552),(-.847,.225,2.13),.012,wood)
        for i,c in enumerate((red,blue)):
            box((-.845,.25+i*.025,2.21),(.54,.047,.54),c,rot=(0,pi/4,0),bevel=.01)
        box((-.845,.2,2.21),(.31,.035,.31),gold,rot=(0,pi/4,0),bevel=0)
    elif job=="light":
        cap(dark)
        cyl((-.45,-.202,.299),.139,.274,gold,v=6)
        for z in [.148,.458]:
            cyl((-.45,-.202,z),.164,.062,wood,v=6)
        bar((-.45,-.202,.424),(-.45,-.202,.581),.021,wood)
    elif job=="paint":
        oval(.096,0,1.77,.489,.412,.14,red,10)
        oval(.141,0,1.917,.059,.053,.061,ink)
        oval(-.39,-.292,.595,.237,.056,.155,cream)
        for i,c in enumerate((teal,red,blue,gold)):
            oval(-.392+.145*cos(i*1.55),-.354,.6+.083*sin(i*1.55),.046,.022,.046,c)
    m.moving((.282,0,.799))
    bar((.282,0,.799),(.492,-.124,.578),.11,shirt)
    oval(.492,-.124,.578,.12,.109,.114,paws)
    if job=="paint":
        bar((.536,-.218,.45),(.501,-.28,.984),.024,wood)
        oval(.501,-.28,.994,.052,.051,.119,teal)
    m.finish()

for person in cast:
    inhabitant(*person)

m=Model("Crumb")
oval(0,0,.174,.14,.202,.138,"#9faade")
oval(0,-.102,.296,.119,.127,.124,teal)
for s in [-1,1]:
    oval(s*.106,-.132,.319,.022,.028,.032,ink)
    oval(s*.114,.02,.179,.051,.137,.095,dark)
    bar((s*.061,0,.135),(s*.061,-.023,.029),.014,gold)
oval(0,-.224,.277,.048,.079,.041,gold)
m.finish()
m=Model("Tray")
box((0,0,.728),(1.32,.55,.12),wood)
for s in [-1,1]:
    box((s*.516,0,.36),(.132,.39,.72),wood)
for j in range(5):
    box((.254*(j-2),-.24,.612),(.255,.086,.317),white if j%2 else red,bevel=.012)
    oval(.242*(j-2),0,.831,.126,.18,.119,"#d6883d")
    for s in [-1,1]:
        bar((.242*(j-2)-.068,.07*s,.92),(.242*(j-2)+.067,.07*s,.92),.016,cream)
m.finish()
bake_models()
out = src.parent / "life" / "en-folk.glb"
out.parent.mkdir(exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(out),export_format="GLB",export_apply=True,export_yup=True,
    export_texcoords=False,export_vertex_color="ACTIVE",export_materials="EXPORT",
    export_draco_mesh_compression_enable=True,export_draco_mesh_compression_level=6)
print("BUILT",out,out.stat().st_size)
