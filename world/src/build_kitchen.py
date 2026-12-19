"""Build the home kitchen, twenty dishes and their album portraits."""
from math import pi, sin, cos
from pathlib import Path
import sys
sys.dont_write_bytecode = True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from build_farms import (drop, box, cyl, rod, torus, leaf, flower, ribbon, piece, copy_part,
                         edible, assets, angles, export, portrait, scene, studio, ICONS,
                         FACE, SIDES, RED, JADE, DARK, SKY, LIME, VIOLET, CLAY, TEAL,
                         CHOC, CERISE, PINE, PEACH, WHITE, VANILLA, INK, CREAM, GOLD, ORANGE, GLOW, HOTPINK,
                         BERRY, PINK, MINT, WATER, LEAF, SAGE, HONEY, WOOD, COCOA, CORAL)

DISHES = """salsa guacamole tamales pozole hot_chocolate cafe_de_olla fruit_cup pumpkin_pie
mushroom_soup berry_jam bouquet elote nopal_salad chiles_rellenos flan honey_bread
mango_smoothie corn_tortillas berry_pie herb_tea""".split()
AZUL, CARAMEL = "#2456a3","#cb5924"


def counter():
    # Turquoise cupboards, a turned brass rail and a hand-tiled backsplash.
    box((0,0,.499),(2.344,.914,.96),TEAL,bevel=.079)
    box((0,0,.986),(2.476,1.02,.126),VANILLA,bevel=.047)
    box((0,.412,1.337),(2.41,.123,.773),AZUL)
    for i in range(10):
        x=(i-4.5)*.233
        for j in range(3):
            z=1.151+j*.219
            box((x,.326,z),(.223,.051,.212),WHITE,bevel=.009)
            box((x,.291,z),(.118,.026,.118),AZUL if (i+j)%2 else TEAL,rot=(0,pi/4,0),bevel=.008)
            drop((x,.273,z),.033,GOLD,n=6)
    box((0,.384,1.727),(2.52,.222,.084),HONEY)
    for s in SIDES:
        box((-.579+s*.283,-.474,.495),(.526,.087,.789),MINT,bevel=.051)
        drop((-.579+s*.116,-.558,.671),.069,GOLD)
        flower(-.579+s*.284,-.536,.402,.13,WHITE,SKY)
    box((.578,-.476,.47),(1.027,.081,.784),CLAY,bevel=.063)
    box((.578,-.53,.407),(.841,.066,.435),CHOC,bevel=.077)
    box((.578,-.565,.407),(.713,.047,.309),INK,bevel=.046)
    for x in (.261,.573,.894):
        cyl((x,-.539,.795),.077,.079,CREAM,v=12,rot=FACE,bevel=.013)
    rod((.189,-.633,.627),(.949,-.633,.627),.038,GOLD,v=9)
    for x in (.302,.889):
        torus((x,-.088,1.073),.218,.034,INK,ms=14,mn=5)
    # Enamel stockpot, tiny pan, spoon jar, chopping board and loose tomato.
    drop((.321,-.079,1.272),(.295,.289,.225),RED,n=12)
    for s in SIDES: torus((.321+s*.296,-.085,1.321),.077,.027,CHOC,rot=FACE,ms=10,mn=5)
    torus((.321,-.079,1.416),.246,.026,WHITE,ms=16,mn=4)
    drop((.321,-.079,1.421),(.255,.255,.082),RED)
    drop((.321,-.079,1.51),.063,CHOC)
    cyl((.892,-.101,1.155),.206,.131,INK,v=13,r2=.241)
    drop((.892,-.1,1.213),(.185,.169,.031),WHITE)
    drop((.894,-.093,1.251),(.079,.079,.054),GOLD)
    rod((1.03,-.09,1.163),(1.32,-.091,1.268),.047,WOOD,v=7)
    cyl((-.969,.087,1.189),.133,.302,SKY,v=12,r2=.154)
    flower(-.965,-.061,1.189,.088)
    for s in SIDES:
        rod((-.967,.086,1.291),(-.967+s*.115,.083,1.623),.022,HONEY,v=6)
        drop((-.967+s*.115,.083,1.621),(.057,.042,.097),WOOD,(0,s*.302,0))
    box((-.487,-.187,1.08),(.756,.463,.068),HONEY,bevel=.044)
    copy_part("tomato",(-.589,-.187,1.206),.551)
    copy_part("chile",(-.307,-.17,1.171),.56,(.68,1.3,.74))


def plate(col=AZUL):
    cyl((0,0,.052),.411,.094,CREAM,v=24,bevel=.029,r2=.556)
    torus((0,0,.098),.532,.023,col,ms=24,mn=5)
    for a in angles(14):
        drop((.47*cos(a),.47*sin(a),.109),(.021,.046,.011),col,(0,0,a),6)


def bowl(col,fill):
    cyl((0,0,.174),.223,.321,col,v=20,bevel=.036,r2=.48)
    torus((0,0,.329),.464,.025,VANILLA,ms=22,mn=5)
    cyl((0,0,.339),.43,.019,fill,v=20)
    for i,a in enumerate(angles(13)):
        drop((.364*cos(a),.364*sin(a),.205),(.035,.049,.064),
             GLOW if i%2 else WHITE,(-.19,.73,a),6)


def garnish(x,y,z):
    for s in SIDES:
        leaf((x,y,z),(.151*s,.058,.099),.07,JADE if s<0 else SAGE)


def drink(k):
    chocolate=k=="hot_chocolate"
    tea=k=="herb_tea"
    color=RED if chocolate else TEAL if tea else CLAY
    fill=HONEY if tea else CHOC
    drop((0,0,.319),(.349,.349,.313),color,n=12)
    cyl((0,0,.419),.327,.253,color,v=20,r2=.342)
    torus((0,0,.55),.336,.02,CREAM,ms=20,mn=5)
    cyl((0,0,.553),.314,.022,fill,v=20)
    torus((.351,0,.343),.161,.049,color,FACE,ms=16,mn=6)
    flower(0,-.353,.319,.14,CREAM,GOLD)
    if tea:
        garnish(.04,0,.58)
        cyl((-.145,.074,.601),.148,.037,LIME,v=14,rot=(.246,0,0))
    else:
        for i in range(2):
            rod((-.144+i*.094,.122,.514),(-.231+i*.167,.166,.841),.048,COCOA,v=8)
        if chocolate:
            for a in angles(5):
                drop((.139*cos(a),.139*sin(a),.599),(.116,.116,.079),CREAM)
            drop((0,0,.676),(.147,.138,.113),WHITE)
            drop((.034,0,.769),(.071,.073,.066),WHITE)
        else:
            for a in angles(6): drop((.137*cos(a),.137*sin(a),.567),.027,HONEY,n=6)


def dish(k):
    if k in ("hot_chocolate","cafe_de_olla","herb_tea"):
        drink(k)
    elif k=="mango_smoothie":
        cyl((0,0,.382),.202,.738,GOLD,v=14,bevel=.043,r2=.296)
        torus((0,0,.745),.285,.026,WHITE)
        drop((0,0,.747),(.274,.274,.111),GLOW,n=10)
        rod((.056,0,.768),(.176,0,1.123),.027,CERISE,v=7)
        for i in range(4): drop((-.095,-.186,.296+i*.088),.033,ORANGE)
        copy_part("mango",(-.169,-.064,.797),.573,(.21,-.841,0))
        garnish(-.078,0,.835)
    elif k=="berry_jam":
        cyl((0,0,.274),.312,.55,CERISE,v=16,bevel=.061)
        cyl((0,0,.554),.337,.118,RED,v=16,bevel=.024)
        for i,a in enumerate(angles(14)):
            drop((.295*cos(a),.295*sin(a),.492),(.07,.083,.054),PINK if i%2 else WHITE,(0,0,a))
        torus((0,0,.627),.27,.019,WHITE)
        box((0,-.303,.243),(.37,.058,.261),CREAM,bevel=.054)
        copy_part("strawberry",(0,-.364,.251),.441)
    elif k=="bouquet":
        for i,p in enumerate([(-.267,0,.72),(.237,0,.756),(.02,.022,.953),(.016,-.203,.631),(-.185,-.143,.544)]):
            rod((-.42*p[0],0,.032),p,.026,JADE,v=7)
            copy_part(["marigold","tulip","sunflower_cut","marigold","tulip"][i],p,.824,(0,.39*(i%2-.5),0))
        for s in SIDES: leaf((0,0,.357),(s*.422,0,.316),.143,LEAF)
        ribbon(0,-.102,.304,.21,HOTPINK,GLOW)
    elif k in ("pumpkin_pie","berry_pie"):
        berry=k=="berry_pie"
        plate()
        cyl((0,0,.198),.381,.191,HONEY,v=20,r2=.448)
        cyl((0,0,.304),.402,.063,CERISE if berry else ORANGE,v=20)
        for a in angles(19):
            drop((.415*cos(a),.415*sin(a),.317),(.06,.082,.056),HONEY,(0,0,a))
        if berry:
            for s in SIDES:
                for i in range(-1,2):
                    box((i*.143,s*i*.143,.368),(.068,.796-i*i*.105,.042),GLOW,(0,0,s*pi/4))
            copy_part("blueberry",(.04,.062,.459),.541)
        else:
            for a in angles(6): drop((.087*cos(a),.087*sin(a),.392),.091,CREAM)
            drop((0,0,.47),(.111,.109,.097),WHITE)
    elif k in ("flan","honey_bread"):
        plate(TEAL)
        if k=="flan":
            cyl((0,0,.133),.422,.047,CARAMEL,v=20)
            cyl((0,0,.293),.36,.31,VANILLA,v=18,bevel=.042,r2=.283)
            cyl((0,0,.439),.294,.054,CARAMEL,v=18,bevel=.021)
            drop((-.054,-.284,.346),(.041,.035,.103),CARAMEL,(.26,0,0))
            drop((0,.024,.506),.089,RED)
            garnish(0,.042,.494)
        else:
            box((0,0,.262),(.75,.513,.317),WOOD,bevel=.125,seg=4)
            drop((0,0,.366),(.368,.268,.18),HONEY,n=12)
            for i in range(-2,3):
                drop((i*.117,0,.51-.012*i*i),(.045,.216,.026),GLOW,(0,0,-.31))
            box((0,0,.556),(.192,.156,.046),VANILLA,rot=(0,0,.5))
            drop((.041,-.245,.342),(.061,.057,.115),GOLD,(.35,0,0))
    elif k in ("corn_tortillas","elote","chiles_rellenos","tamales"):
        plate()
        if k=="corn_tortillas":
            for i in range(5):
                cyl((.015*sin(i),.02*cos(i),.141+.046*i),.417,.053,VANILLA if i%2 else GLOW,v=20,bevel=.012)
            for i in range(14):
                drop((.361*cos(i*2.43)*i/14,.361*sin(i*2.43)*i/14,.354),(.021,.043,.009),HONEY,n=6)
        elif k=="elote":
            copy_part("corn",(-.038,0,.293),1.51,(0,1.421,0))
            for i in range(-2,3):
                drop((i*.127,-.04,.473-.016*i*i),(.03,.12,.019),WHITE,(0,0,.37))
                drop((i*.126,-.09,.494-.016*i*i),.019,RED)
        elif k=="tamales":
            for i in (-1,0,1):
                box((i*.217,.036*i,.198),(.199,.56,.179),GLOW if i else HONEY,bevel=.063)
                for j in SIDES:
                    leaf((i*.217,0,.261),(.028*j,.432,.073),.083,VANILLA)
                box((i*.217,0,.201),(.207,.032,.177),WOOD)
        else:
            for s in SIDES:
                drop((0,.17*s,.22),(.364,.154,.115),PINE,n=10)
                drop((0,.17*s,.29),(.253,.073,.067),WHITE)
                for i in range(-1,2): drop((i*.132,.16*s,.353),.039,RED)
                rod((.32,.17*s,.231),(.438,.136*s,.276),.025,LEAF)
    else:
        color,fill={
            "guacamole": (INK,SAGE), "salsa": (AZUL,RED), "pozole": (CLAY,CARAMEL),
            "nopal_salad": (TEAL,JADE),"fruit_cup": (WATER,PINK),"mushroom_soup": (LEAF,PEACH)
        }[k]
        bowl(color,fill)
        if k=="fruit_cup":
            for i,a in enumerate(angles(6)):
                copy_part(("mango","orange","apple","strawberry","blueberry","mango")[i],(.259*cos(a),.26*sin(a),.431),.623)
            copy_part("strawberry",(0,0,.562),.761)
        elif k=="mushroom_soup":
            for i,a in enumerate(angles(3)):
                copy_part("mushroom_button",(.22*cos(a),.22*sin(a),.411),.661,(0,.49,i))
            garnish(0,0,.424)
        else:
            palette = {"pozole":(CREAM,WHITE,RED,LEAF),"nopal_salad":(SAGE,LEAF,WHITE,RED),
                       "salsa":(RED,CORAL,RED,LEAF),"guacamole":(LIME,SAGE,SAGE,RED)}[k]
            for i in range(24):
                a=i*2.4
                r=.335*(i/24)**.5
                if k=="pozole": drop((r*cos(a),r*sin(a),.365),.049,palette[i%4])
                else: box((r*cos(a),r*sin(a),.386),(.099,.099,.089),palette[i%4],rot=(.2,.15,a))
            garnish(0,0,.451)
            if k=="guacamole":
                for i in range(2):
                    cyl((i*.239-.179,.168,.556),.169,.036,GLOW,v=3,rot=(1.16,i*.52,0))
            if k=="pozole": cyl((-.199,.186,.427),.132,.036,LIME,v=14,rot=(.179,0,0))


if __name__=="__main__":
    for fruit in "chile tomato mango strawberry blueberry orange apple mushroom_button corn marigold sunflower_cut tulip".split():
        piece(fruit,edible,fruit)
    piece("kitchen_counter",counter)
    for k in DISHES: piece("dish_"+k,dish,k)
    keys=["kitchen_counter"]+["dish_"+k for k in DISHES]
    export("kitchen",keys)
    for obj in scene.objects: obj.hide_render=True
    studio()
    for key in keys: portrait([assets[key]],ICONS/(key+".png"),.37,.579 if key!="kitchen_counter" else .43)
