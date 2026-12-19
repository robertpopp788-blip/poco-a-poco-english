"""Original diorama crops, market houses, cookware and transparent inventory icons.
Run from the repository root as in build.sh. The field faces Blender -Y.
"""
import sys
from pathlib import Path
from math import sin, cos, pi, tau
import bpy
from mathutils import Matrix, Vector
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_items import (Model, scene, OUT, ICONS, M, bake, studio, portrait, sphere, cyl, box,
                         rod, torus, angles, flower, ribbon, panel, FACE, SIDES, WHITE, CREAM,
                         WOOD, HONEY, BROWN, COCOA, PINK, HOTPINK, BERRY, GOLD, ORANGE, GLOW,
                         INK, BLUE, LAV, MINT, WATER, LEAF, SAGE, SEA, CORAL, PEACH, STONE)

FARMS = {
    "garden": "tomato lettuce pumpkin",
    "orchard": "apple orange mango",
    "berries": "strawberry blueberry",
    "flowers": "sunflower_cut tulip marigold",
    "mushrooms": "mushroom_button mushroom_oyster mushroom_golden",
    "pond": "tilapia koi golden_carp",
    "agave": "nopal prickly_pear agave_heart",
    "milpa": "corn beans squash",
    "greenhouse": "chile tomatillo cilantro",
    "cacao": "cacao_pod coffee_cherry vanilla"
}
RED, JADE, DARK, SKY, LIME = "#f54c43", "#31996c", "#236453", "#428cc6", "#bbe457"
VIOLET, CLAY, TEAL, CHOC, SOIL = "#5854b5", "#ce6040", "#168e99", "#68373a", "#945039"
PINE, CERISE, VANILLA = "#236f53", "#db2e72", "#fff1b9"
PALETTE = {
    "garden": (RED, LEAF), "orchard": (JADE, GOLD), "berries": (CERISE, VIOLET),
    "flowers": (LAV, HOTPINK), "mushrooms": (CLAY, PINE), "pond": (TEAL, WATER),
    "agave": (ORANGE, TEAL), "milpa": (GOLD, CLAY), "greenhouse": (MINT, JADE),
    "cacao": (CHOC, CORAL)
}
assets = {}


def drop(p, scale, color, rot=(0,0,0), n=8):
    return sphere(p, scale, color, n, 5 if n <= 8 else 7, rot)


def leaf(p, direction, w, color):
    # Folded blade with a central ridge. Double sided even in the Lambert pass.
    axis = Vector(direction)
    side = axis.cross(Vector((0,0,1)))
    if side.length < .001: side = Vector((1,0,0))
    side.normalize()
    base = Vector(p)
    mid = base+axis*.48
    ridge = mid+side.cross(axis).normalized()*w*.54
    ring = [base, mid+side*w, base+axis, mid-side*w]
    mesh = bpy.data.meshes.new("blade")
    mesh.from_pydata([*ring, ridge, mid-side.cross(axis).normalized()*w*.24], [],
                     [(i, (i+1)%4, 4) for i in range(4)] + [((i+1)%4, i, 5) for i in range(4)])
    mesh.materials.append(M(color))
    bpy.context.collection.objects.link(bpy.data.objects.new("leaf", mesh))


def rosette(p, r, h, n=6, cols=(SAGE, JADE), width=.44):
    for i, a in enumerate(angles(n)):
        leaf(p, (r*cos(a),r*sin(a),h), width*r, cols[i%len(cols)])


def stem(top, r=.021, col=JADE):
    rod((0,0,0), top, r, col, r*.71, v=7)


def flower_head(k):
    if k == "tulip":
        for i,a in enumerate(angles(5)):
            drop((.097*cos(a),.097*sin(a),.154), (.086,.075,.177),
                 CERISE if i%2 else HOTPINK, (.19*sin(a),-.19*cos(a),a))
        drop((0,0,.156), (.117,.117,.167), PINK)
    elif k == "marigold":
        for i,a in enumerate(angles(9)):
            drop((.119*cos(a),.118*sin(a),.098+.04*sin(a)), (.104,.091,.107),
                 ORANGE if i%2 else "#ffb213")
        for a in angles(5):
            drop((.061*cos(a),.061*sin(a)-.043,.173),.087,GOLD)
        drop((0,-.056,.207), .067, ORANGE)
    else:
        for i,a in enumerate(angles(12)):
            drop((.176*sin(a), .036*cos(a), .171*cos(a)), (.069,.057,.129),
                 GOLD if i%2 else "#ffaf19", (-.23,a,0), 7)
        drop((0,-.04,0), (.155,.089,.155), CHOC, n=10)
        for a in angles(7): drop((.092*sin(a),-.111,.092*cos(a)), .017,HONEY,n=5)


def fish(k):
    col, fin = {"tilapia": (WATER, SKY), "koi": (WHITE, RED), "golden_carp": (GOLD, ORANGE)}[k]
    drop((0,0,0), (.16,.32,.152),col,n=10)
    for s in SIDES:
        drop((s*.113,-.186,.043),.044,INK)
        drop((s*.116,-.217,.058),.014,WHITE)
        drop((s*.164,.048,-.008),(.063,.135,.035),fin,(0,s*.4,s*.36))
        drop((s*.067,.346,.021),(.066,.148,.04),fin,(.24,0,-s*.55))
    drop((0,.029,.133),(.043,.131,.052),fin)
    drop((0,-.306,.008),(.057,.022,.03),CORAL)
    for a in (-.142,.127):
        drop((-.018,a,.108),(.102,.077,.041),fin)


def edible(k):
    if k in FARMS["pond"].split(): fish(k)
    elif k in FARMS["flowers"].split(): flower_head(k)
    elif k in ("tomato","apple","orange","mango","tomatillo"):
        col = dict(tomato=RED,apple="#eb3150",orange=ORANGE,mango=GOLD,tomatillo=LIME)[k]
        if k == "apple":
            for a in angles(5): drop((.072*cos(a),.072*sin(a),0),(.158,.158,.204),col)
        elif k == "mango":
            fruit=drop((0,0,0),(.207,.175,.277),col,(0,.4,0),12)
            fruit.data.materials.append(M("#ffa325"))
            for poly in fruit.data.polygons:
                if poly.center.z>.34: poly.material_index=1
        else: drop((0,0,0),(.23,.23,.194 if k=="tomato" else .223),col,n=12)
        if k == "tomatillo": rosette((0,0,-.22),.26,.32,5,(SAGE,LEAF),.53)
        if k == "tomato": rosette((0,0,.215),.187,-.078,6,(JADE,PINE))
        rod((0,0,.16),(.046,0,.31),.024,COCOA if k=="apple" else JADE,v=6)
        leaf((.026,0,.23),(-.212,-.032,.076),.078,JADE)
        drop((-.095,-.191,.081),(.027,.018,.043),VANILLA)
    elif k in ("pumpkin","squash"):
        for i,a in enumerate(angles(8)):
            col = (ORANGE,"#ffad28") if k=="pumpkin" else (JADE,"#84c54c")
            drop((.138*cos(a),.138*sin(a),0),(.145,.116,.196),col[i%2],(0,0,a))
        rod((0,0,.131),(.056,0,.261),.048,PINE,.029,6)
        leaf((.02,0,.21),(.157,-.098,.035),.084,LIME)
    elif k in ("lettuce","cilantro"):
        if k=="lettuce": drop((0,0,.125),(.197,.197,.205),LIME)
        for i,a in enumerate(angles(7)):
            x,y = cos(a),sin(a)
            if k=="lettuce":
                drop((.17*x,.17*y,.09),(.088,.134,.183),SAGE if i%2 else LEAF,
                     (0,.52,a))
            else:
                rod((0,0,-.178),(.15*x,.15*y,.204),.016,LEAF,v=5)
                for t in (-.5,0,.5):
                    drop((.157*x+t*.122*y,.157*y-t*.122*x,.19+t*.056),(.071,.054,.089),
                         JADE if i%2 else SAGE,n=6)
        if k=="cilantro": torus((0,0,-.047),.061,.021,GOLD,ms=10,mn=4)
    elif k in ("strawberry","blueberry","coffee_cherry"):
        if k == "strawberry":
            o=drop((0,0,0),(.199,.19,.236),RED,n=12)
            for v in o.data.vertices:
                v.co.x *= 1+.36*v.co.z
                v.co.y *= 1+.36*v.co.z
            rosette((0,0,.244),.22,-.115,7,(JADE,SAGE))
            for i in range(3):
                for a in angles(8):
                    r=[.136,.192,.196][i]
                    drop((r*cos(a+i),r*sin(a+i),(i-1)*.128),(.016,.016,.025),GLOW,n=5)
        else:
            for i,a in enumerate(angles(3)):
                x,y,z=.132*cos(a),.132*sin(a),i*.041
                drop((x,y,z),.147, (VIOLET if i!=1 else "#777bdd") if k=="blueberry" else (RED if i!=1 else CERISE))
                if k=="blueberry":
                    cyl((x,y-.067,z+.123),.06,.014,INK,v=6,rot=(.42,0,0))
                drop((x-.05,y-.108,z+.081),.023,WHITE)
            leaf((0,0,.13),(-.198,.07,.182),.093,JADE)
    elif k in ("mushroom_button","mushroom_golden","mushroom_oyster"):
        for i in range(3 if k=="mushroom_oyster" else 1):
            x,y,z= (.11*(i-1),.043*i,.082*i) if k=="mushroom_oyster" else (0,0,0)
            cyl((x,y,z-.043),.081,.26,CREAM,v=9,bevel=.031,r2=.065)
            cap=GOLD if k=="mushroom_golden" else WHITE if k=="mushroom_button" else HONEY
            drop((x,y,z+.089),(.206,.178,.157 if k!="mushroom_oyster" else .063),cap,n=10)
            if k=="mushroom_golden":
                for a in angles(5): drop((.109*cos(a),.104*sin(a),.218),.026,VANILLA)
    elif k in ("nopal","prickly_pear"):
        col = JADE if k=="nopal" else CERISE
        drop((0,0,0),(.176,.086 if k=="nopal" else .138,.24),col,n=10)
        for i in range(-1,2):
            for j in range(-1,2):
                drop((i*.091,(-.084 if k=="nopal" else -.134)+.019*(i*i+j*j),j*.119),.015,GLOW,n=5)
        if k=="nopal": flower(.04,0,.234,.078,HOTPINK)
        else: cyl((0,0,.215),.08,.047,ORANGE,v=7)
    elif k == "agave_heart":
        drop((0,0,0),(.194,.194,.236),VANILLA)
        for j in range(3):
            for a in angles(8):
                drop((.16*cos(a+j),.16*sin(a+j),j*.094-.113),(.057,.078,.077),
                     (JADE,MINT,SAGE)[j],(0,.22,a),6)
        rosette((0,0,.16),.11,.179,6,(TEAL,LEAF))
    elif k=="corn":
        drop((0,0,0),(.122,.122,.305),GOLD)
        for j in range(6):
            for a in angles(6):
                drop((.091*cos(a),.091*sin(a),-.155+.071*j),(.04,.043,.042),GLOW if j%2 else GOLD,n=6)
        rosette((0,0,-.31),.195,.352,5,(JADE,SAGE),.61)
    elif k=="beans":
        drop((0,.038,0),(.123,.049,.33),LEAF,(0,.46,0))
        for i in (-1,0,1): drop((i*.079,-.03,i*.154),(.078,.065,.087),BERRY)
        leaf((.116,0,.225),(-.161,0,.076),.061,LEAF)
    elif k=="chile":
        o=drop((0,0,0),(.116,.12,.288),RED,n=10)
        for v in o.data.vertices:
            v.co.x *= 1+.58*v.co.z
            v.co.y *= 1+.58*v.co.z
            v.co.x += min(0,v.co.z)**2
        rosette((0,0,.298),.104,-.089,5,(JADE,PINE))
        rod((0,0,.255),(-.066,0,.39),.032,JADE,v=7)
    elif k=="cacao_pod":
        for i,a in enumerate(angles(8)):
            drop((.091*cos(a),.091*sin(a),0),(.095,.07,.315),CLAY if i%2 else ORANGE,(0,0,a))
        rod((0,0,.266),(.041,0,.364),.033,COCOA,v=6)
        leaf((0,0,.291),(-.182,-.009,.082),.061,JADE)
    elif k=="vanilla":
        for i in (-1,0,1):
            drop((i*.068,0,0),(.038,.04,.36),CHOC if i else COCOA,(0,i*.15,0))
        flower(.061,-.049,.176,.143,VANILLA)


def piece(key, draw, *args):
    m=Model(key)
    draw(*args)
    assets[key]=m.finish()
    return assets[key]


def copy_part(key, p, scale=1, rot=(0,0,0)):
    obj=assets[key].copy()
    obj.data=assets[key].data.copy()
    obj.location=p
    obj.rotation_euler=rot
    obj.scale=(scale,)*3
    bpy.context.collection.objects.link(obj)
    return obj

def plant(k, farm, stage):
    tree = farm=="orchard" or k in ("cacao_pod","coffee_cherry")
    ready = stage=="ready"
    if farm=="pond":
        if stage=="seed":
            for i,a in enumerate(angles(3)):
                drop((.089*cos(a),.089*sin(a),.048),.086,PEACH if i else WHITE)
        elif stage=="wilted":
            copy_part(k,(0,0,.08),.61,(0,pi*.88,1.23))
        else:
            copy_part(k,(0,0,.071),dict(sprout=.47,growing=.77,ready=1.06)[stage],(0,0,1.22))
        return
    if stage=="seed":
        drop((0,0,.048),(.277,.224,.109),SOIL)
        for i,a in enumerate(angles(3)):
            drop((.096*cos(a),.086*sin(a),.151),(.061,.044,.034),VANILLA if i else HONEY,(0,.23,a))
    elif stage=="wilted" and tree:
        stem((0,0,.81),.071,COCOA)
        for s in SIDES:
            rod((0,0,.451),(s*.248,0,.638),.043,COCOA,v=6)
            drop((s*.17,0,.652),(.196,.239,.187),HONEY)
        drop((0,0,.861),(.277,.224,.237),"#caaa49")
    elif stage=="wilted":
        rod((0,0,0),(-.06,0,.34),.03,COCOA,v=6)
        rod((-.06,0,.34),(.131,0,.281),.023,BROWN,v=6)
        for s in SIDES: leaf((0,0,.235),(.241*s,-.044,-.163),.098,HONEY)
        drop((.148,-.018,.193),(.061,.053,.11),CLAY,(0,-.35,0))
    elif stage=="sprout":
        if farm=="mushrooms":
            for s in SIDES: copy_part(k,(s*.098,0,.071),.35)
        else:
            stem((0,0,.198))
            rosette((0,0,.147),.231,.16,3,(LEAF,LIME),.51)
            drop((0,0,.209),.056,SAGE)
    elif tree:
        h=1.34 if ready else .94
        stem((0,0,h*.8),.085,COCOA)
        for s in SIDES:
            rod((0,0,h*.39),(s*.226,0,h*.68),.043,BROWN,v=6)
            drop((s*.182,0,h*.71),(.26,.31,.277),LEAF if s>0 else JADE)
        drop((0,0,h*.9),(.341,.312,.32),SAGE if farm=="orchard" else JADE)
        if ready:
            for i,(x,y,z) in enumerate([(-.262,-.21,.96),(.06,-.308,1.17),(.287,-.207,.871),(-.19,.188,1.24),(.27,.21,1.09)]):
                copy_part(k,(x,y,z),.51 if k!="cacao_pod" else .469,(0,.19*(i%3-1),0))
    elif farm=="agave":
        if k=="agave_heart":
            for h,r in ((.381,.35),(.62,.23)):
                rosette((0,0,0),r,h,9,(JADE,TEAL,SAGE),.31)
            if ready: copy_part(k,(0,-.158,.347),.79)
        else:
            drop((0,0,.225),(.13,.108,.25),JADE)
            for s in SIDES:
                drop((s*.153,0,.367),(.116,.085,.194),LEAF,(0,s*.53,0))
                if ready: copy_part(k,(s*.239,0,.56),.59,(0,s*.48,0))
    elif farm=="mushrooms":
        for s in SIDES: copy_part(k,(s*.146,.031,.117),.55 if ready else .41)
        if ready: copy_part(k,(0,-.09,.244),.91)
    elif farm=="flowers":
        h=.64 if ready else .398
        stem((0,0,h),.029)
        rosette((0,0,.088),.245,.28,4)
        if ready: copy_part(k,(0,0,h),1.09)
        else: drop((0,0,h),(.076,.082,.127),SAGE)
    elif k in ("pumpkin","squash","lettuce","cilantro"):
        rosette((0,0,.04),.367,.149,7,(SAGE,JADE),.47)
        copy_part(k,(0,0,.229 if ready else .124),1.03 if ready else .55)
    else:
        h=(.96 if farm=="milpa" else .585) * (1 if ready else .71)
        if k in ("beans","vanilla"): cyl((0,.051,.442),.033,.882,WOOD,v=7)
        stem((0,0,h),.031)
        for j in range(2):
            rosette((0,0,h*(.21+.31*j)),.303-.056*j,.195,5,(JADE,SAGE),.35)
        if ready:
            if k=="corn":
                copy_part(k,(.079,-.081,.671),.829,(0,.251,0))
                rosette((0,0,.835),.092,.221,4,(GOLD,HONEY))
            else:
                for s in SIDES:
                    copy_part(k,(s*.132,-.119,h*(.756+s*.141)),.58 if k!="vanilla" else .71,(0,s*.19,0))
        else: drop((0,0,h),.078,LIME)


def plot(key):
    # Adaptable rows of slots under the eaves. Beds are separate from their plants.
    box((0,0,.051),(.855,.768,.102),HONEY,bevel=.048)
    box((0,0,.112),(.783,.701,.125),SOIL,bevel=.052)
    if key=="log":
        for i in range(2):
            cyl((0,i*.289-.142,.193),.144,.788,COCOA,v=9,rot=(0,pi/2,0))
            for s in SIDES:
                cyl((s*.398,i*.289-.142,.193),.111,.018,HONEY,v=10,rot=(0,pi/2,0))
    else:
        for i in range(3):
            drop((0,(i-1)*.208,.162),(.358,.108,.082),BROWN)


def sprinkler(big):
    cyl((0,0,.079),.154,.158,TEAL,v=9,bevel=.024)
    cyl((0,0,.277),.069,.366,WATER,v=10)
    for s in SIDES:
        rod((0,0,.431),(s*.197,0,.492),.046,SKY,v=7)
        cyl((s*.197,0,.495),.069,.092,GOLD if big else MINT,v=8)
    drop((0,0,.484),.105,GOLD if big else SEA)
    if big: torus((0,0,.265),.081,.022,GOLD,ms=10,mn=4)


def garland(y,z,width,colors):
    for i in range(7):
        a = (i-3)/3
        x = a*width*.43
        h = z+.146*a*a
        panel([(x-.108,y,h),(x+.108,y,h),(x,y-.018,h-.159)],colors[i%len(colors)])
        if i: rod(prev,(x,y,h),.013,CREAM,v=5)
        prev=(x,y,h)


def striped_awning(y,z,w,col):
    for i in range(7):
        x=(i-3)*w/7
        c=col if i%2==0 else VANILLA
        box((x,y,z),(w/7+.005,.589,.081),c,rot=(.328,0,0),bevel=.02)
        drop((x,y-.278,z-.116),(w/14,.066,.113),c)


def market(key):
    col,trim=PALETTE[key]
    # Turned posts with painted caps, a stone or wooden curb and inset bed.
    water=key=="pond"
    box((0,0,.076),(2.91,2.38,.152),STONE if water else HONEY,bevel=.074)
    box((0,0,.141),(2.796,2.273,.099),WATER if water else "#bb744c",bevel=.044)
    for s in SIDES:
        for t in SIDES:
            x,y=s*1.364,t*1.087
            box((x,y,.182),(.156,.156,.362),col,bevel=.037)
            drop((x,y,.383),.099,trim)
        if not water:
            box((s*1.412,0,.213),(.079,2.166,.152),CREAM)
        else:
            for a in range(4):
                drop((s*1.351,a*.53-.781,.182),(.117,.226,.129),STONE if a%2 else WHITE)
        flower(s*1.256,-1.151,.227,.113,trim)
    box((0,-1.145,.18),(2.78,.077,.141),col,bevel=.025)
    y=.8
    if key=="mushrooms":
        # Shady log house with a speckled cap and a miniature door.
        cyl((0,y,.568),.414,.81,CREAM,v=11,r2=.343)
        drop((0,y,1.01),(.805,.504,.416),RED,n=12)
        for i,a in enumerate(angles(8)):
            drop((.556*cos(a),y+.327*sin(a),1.289),(.105,.085,.057),CREAM)
        drop((0,y,1.398),(.163,.112,.049),WHITE)
        box((0,.401,.405),(.307,.084,.409),COCOA)
        cyl((0,.404,.61),.153,.074,COCOA,rot=FACE)
        drop((.083,.35,.452),.032,GOLD)
        for s in SIDES:
            rod((s*.83,y,.189),(s*.83,y,.936),.067,COCOA,v=7)
            drop((s*.873,y,.982),(.448,.313,.252),PINE)
            drop((s*1.17,y,.879),(.215,.201,.171),LEAF)
    elif key=="pond":
        # Vermilion footbridge, lanterns and lily pads.
        for i in range(-5,6):
            x=i*.201
            z=.468-.17*x*x
            box((x,y,z),(.201,.536,.084),WOOD,rot=(0,x*.32,0))
            if i%2==0:
                for t in SIDES:
                    cyl((x,y+.232*t,z+.162),.045,.352,RED,v=7)
                    drop((x,y+.232*t,z+.36),.059,GOLD)
                    if i>-4:
                        rod((x-.402,y+.232*t,.71-.17*(x-.402)**2),(x,y+.232*t,z+.242),.033,RED,v=6)
        for s in SIDES:
            cyl((s*1.162,y,.621),.044,.89,COCOA,v=7)
            drop((s*1.162,y,1.045),(.142,.132,.18),GLOW)
            cyl((s*1.162,y,1.223),.188,.127,TEAL,v=6,r2=.032)
            cyl((s*.92,.382,.209),.225,.034,JADE,v=10)
            flower(s*.92,.373,.274,.112,PINK)
    elif key=="greenhouse":
        for i in range(5):
            x=(i-2)*.44
            box((x,y,.711),(.413,.611,.972),WATER if i%2 else MINT)
            box((x,.473,.709),(.449,.056,.057),WHITE)
            for t in SIDES:
                box((x,y+t*.19,1.253),(.439,.51,.047),SEA if i%2 else MINT,rot=(-t*.561,0,0))
        for i in range(6):
            x=(i-2.5)*.44
            box((x,.472,.712),(.058,.079,1.016),WHITE)
            for s in SIDES: rod((x,y+s*.399,1.12),(x,y,1.392),.034,WHITE,v=6)
        box((0,.427,.633),(.383,.065,.823),TEAL)
        flower(0,.381,.836,.122,WHITE)
        box((0,y,1.411),(2.328,.09,.09),JADE)
    elif key in ("garden","berries","flowers"):
        for s in SIDES:
            cyl((s*1.037,y,.79),.054,1.23,WOOD,v=8)
            if key=="flowers":
                for i in range(4): flower(s*(1.038-.036*i),y-.031,.624+i*.23,.129,
                                          (HOTPINK,GLOW,CORAL,WHITE)[i])
        box((0,y,.391),(2.136,.502,.366),col,bevel=.039)
        box((0,y,.593),(2.26,.582,.081),CREAM)
        if key=="flowers":
            for i in range(11):
                a=i*pi/10
                drop((1.036*cos(a),y,1.219+.433*sin(a)),(.219,.169,.209),JADE)
                flower(1.036*cos(a),y-.16,1.222+.433*sin(a),.13,(PINK,GOLD,WHITE)[i%3])
        else:
            striped_awning(y,1.37,2.482,col)
        for i in range(5):
            x=(i-2)*.383
            prod=FARMS[key].split()
            copy_part(prod[i%len(prod)],(x,.746,.777),.68)
            if key=="flowers": cyl((x,.755,.679),.111,.179,trim,v=8,r2=.138)
        garland(.511,1.087,2.33,(trim,GLOW,CREAM))
    else:
        wall={"orchard":VANILLA,"milpa":PEACH,"cacao":CORAL,"agave":"#ff9764"}[key]
        box((0,y,.629),(1.73,.626,.892),wall,bevel=.051)
        for s in SIDES:
            box((s*.578,.471,.765),(.297,.061,.342),trim)
            box((s*.578,.431,.765),(.05,.034,.349),WHITE)
            box((s*.578,.438,.765),(.309,.034,.051),WHITE)
            box((s*.828,.461,.607),(.075,.083,.86),CREAM)
        box((0,.453,.506),(.451,.081,.622),COCOA)
        cyl((0,.453,.786),.221,.077,COCOA,rot=FACE)
        drop((.132,.391,.517),.043,GLOW)
        if key=="agave":
            box((0,y,1.084),(1.911,.764,.159),trim,bevel=.062)
            for i in (-1,0,1):
                box((i*.293,y,1.212),(.314,.681,.341 if not i else .193),wall)
            for s in SIDES:
                cyl((s*1.108,y,.49),.124,.636,JADE,v=7,bevel=.061)
                flower(s*1.11,y,.851,.101,CERISE)
        elif key=="milpa":
            for s in SIDES:
                cyl((s*.846,y,.715),.352,1.019,CLAY,v=10)
                cyl((s*.846,y,1.35),.478,.527,GOLD,v=10,r2=.049)
                torus((s*.846,y,1.231),.334,.037,ORANGE,ms=10,mn=4)
            box((0,y,1.124),(1.222,.731,.171),HONEY)
            copy_part("corn",(0,.389,1.102),.813,(0,.336,0))
        else:
            for s in SIDES:
                box((s*.49,y,1.243),(1.137,.918,.142),col,rot=(0,s*.387,0),bevel=.047)
                panel([(-.881,y+.314*s,1.017),(.881,y+.314*s,1.017),(0,y+.314*s,1.436)],wall)
            if key=="orchard":
                copy_part("apple",(0,.377,1.227),.863)
                for s in SIDES:
                    box((s*1.033,.659,.399),(.49,.419,.364),WOOD)
                    for i in SIDES: copy_part("orange",(s*1.034+i*.107,.622,.601),.507)
            else:
                cyl((.531,y,1.475),.132,.599,CHOC,v=8)
                cyl((.531,y,1.743),.172,.136,CLAY,v=8)
                copy_part("cacao_pod",(0,.379,1.203),.74,(0,.55,0))
                striped_awning(.481,1.033,1.756,CHOC)

def export(name, keys):
    bpy.ops.object.select_all(action="DESELECT")
    originals,shared={},{}
    for key in keys:
        obj=assets[key]
        originals[obj]=obj.data
        if obj.data in shared:
            obj.data=shared[obj.data]
        else:
            obj.data=obj.data.copy()
            # Preserve the full geometry for the icons. A seed viewed on an
            # island is only a few pixels across, even at the closest zoom.
            if len(obj.data.polygons)>180:
                bpy.context.view_layer.objects.active=obj
                mod=obj.modifiers.new("field scale","DECIMATE")
                mod.ratio=.48 if key.startswith("farm_") else .38
                bpy.ops.object.modifier_apply(modifier=mod.name)
            bake(obj,M)
            shared[originals[obj]]=obj.data
        obj.select_set(True)
    glb=OUT/(name+".glb")
    bpy.ops.export_scene.gltf(filepath=str(glb), export_format="GLB", export_apply=True, export_yup=True,
                             use_selection=True, export_texcoords=False, export_vertex_color="ACTIVE",
                             export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6,
                             export_materials="EXPORT", export_cameras=False, export_lights=False)
    for obj, mesh in originals.items(): obj.data=mesh
    print("BUILT", glb, glb.stat().st_size, "bytes", len(keys), "nodes")


def fields():
    common={}
    for key, names in FARMS.items():
        for k in names.split():
            piece(k,edible,k)
            for stage in ("seed","sprout","growing","ready","wilted"):
                node=f"crop_{k}_{stage}"
                # Named nodes share the same mesh while still germinating.
                shared = key!="pond" and (stage=="seed" or stage=="sprout" and key!="mushrooms"
                                          or stage=="wilted" and key not in ("orchard","cacao"))
                if shared and stage in common:
                    obj=common[stage].copy()
                    obj.name=node
                    bpy.context.collection.objects.link(obj)
                    assets[node]=obj
                else:
                    obj=piece(node,plant,k,key,stage)
                    if shared: common[stage]=obj
    for key in FARMS: piece("farm_"+key,market,key)
    for key in ("soil","log"): piece("bed_"+key,plot,key)
    for size in (3,7): piece("sprinkler"+str(size),sprinkler,size==7)
    export("farms",list(assets))


def icons():
    for obj in scene.objects: obj.hide_render=True
    studio()
    for name, obj in list(assets.items()):
        if name.startswith("bed_"): continue
        if name.startswith("farm_"):
            key=name[5:]
            examples=FARMS[key].split()
            parts=[]
            for i,k in enumerate(examples):
                x=(i-(len(examples)-1)/2)*.849
                if key!="pond":
                    parts.append(copy_part("bed_log" if key=="mushrooms" else "bed_soil",(x,-.416,.186)))
                parts.append(copy_part(f"crop_{k}_ready",(x,-.416,.22 if key=="pond" else .442),.79 if key in ("orchard","cacao") else .994))
            portrait([obj,*parts],ICONS/(name+".png"),.38,.61)
            for part in parts: bpy.data.objects.remove(part,do_unlink=True)
            continue
        angle=1.02 if name in FARMS["pond"].split() else .38
        elevation=.56 if name.startswith("dish_") else .37
        portrait([obj],ICONS/(name+".png"),angle,elevation)


if __name__=="__main__":
    fields()
    icons()
