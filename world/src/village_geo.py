"""Geography town. All coordinates are Blender XY, with the harbour to the south."""
from math import cos, hypot, pi, sin, tau
from random import Random

from details import Paint

MILK, LEMON, SUN, MANGO, CLAY = "#fff6dd", "#ffe9a1", "#ffc41b", "#ff973f", "#c96240"
BERRY, ROSE, SHELL, LILAC = "#ed366e", "#ff829b", "#ffbba2", "#af96ef"
INK, BLUE, SEA, MINT, FOAM = "#31456e", "#335dd5", "#009c91", "#60d4b6", "#b4f1de"
LEAF, FERN, LIME, BARK, WOOD = "#358c60", "#60ba6d", "#b5dd55", "#894b37", "#d0874f"
FLAGS = (BERRY, SUN, SEA, BLUE, ROSE, MANGO)
SIDES = (-1, 1)


class Block(Paint):
    """Batch whole streets in vertex colours. Draw in a local frame for each facade."""
    def __init__(self):
        super().__init__()
        self.at(0, 0)

    def at(self, x, y, angle=0, scale=1):
        self.x, self.y = x, y
        self.cos, self.sin, self.scale = cos(angle)*scale, sin(angle)*scale, scale
        return self

    def face(self, color, *points):
        super().face(color, *((self.x + x*self.cos - y*self.sin, self.y + x*self.sin + y*self.cos,
                                z*self.scale) for x, y, z in points))

    def rings(self, layers, color):
        for lo, hi in zip(layers, layers[1:]):
            for j in range(len(lo)):
                self.face(color, lo[j-1], lo[j], hi[j], hi[j-1])
        self.face(color, *layers[-1])

    def box(self, x, y, z, w, d, h, color, taper=1):
        self.rings([[(x+i*w*s/2, y+j*d*s/2, t) for i,j in ((-1,-1),(1,-1),(1,1),(-1,1))]
                    for t,s in ((z,1), (z+h,taper))], color)

    def pot(self, x, y, z, r, h, color, top=1, n=8):
        self.rings([[(x+cos(i*tau/n)*rr, y+sin(i*tau/n)*rr, t) for i in range(n)]
                    for t,rr in ((z,r), (z+h,top*r))], color)

    def puff(self, x, y, z, w, d, h, color, n=7):
        self.rings([[(x+cos(i*tau/n)*w*r, y+sin(i*tau/n)*d*r, z+h*t) for i in range(n)]
                    for t,r in ((-.88,.55), (0,1), (.7,.78), (1,.36))], color)

    def pane(self, x, y, z, w, h, color):
        self.face(color, (x-w/2,y,z), (x+w/2,y,z), (x+w/2,y,z+h), (x-w/2,y,z+h))

    def diamond(self, x, y, z, r, color):
        self.face(color, (x-r,y,z), (x,y,z-r), (x+r,y,z), (x,y,z+r))

    def banner(self, x, y, z, palette, w=.93):
        # Waving stripes, visible from either side of the street.
        self.pot(x,y,0,.042,z+.13,MILK,n=6)
        self.pot(x,y,z+.13,.08,.11,SUN,.52,6)
        for j, col in enumerate(palette):
            h = w*.61/len(palette)
            for i in range(3):
                def point(k, t):
                    return (x+w*k/3, y+.13*sin(k*2), z-h*t+.06*sin(k*2))
                corners = [point(i,j+1),point(i+1,j+1),point(i+1,j),point(i,j)]
                self.face(col, *corners)
                self.face(col, *reversed(corners))

    def sign(self, reverse=False):
        self.box(0,0,0,.16,.15,2.23,BARK)
        self.box(0,0,2.2,.25,.25,.19,SUN,.5)
        for j in range(2):
            s, z = (-1 if reverse else 1)*(-1)**j, 1.74-j*.5
            c = BLUE if j else SEA
            self.box(s*.1,-.12,z-.193,1.27,.12,.386,c)
            for face in [-1,1]:
                self.face(c, (s*.72,-.12+.06*face,z-.193*s*face),
                          (s*.97,-.12+.06*face,z), (s*.72,-.12+.06*face,z+.193*s*face))
            self.pane(.12*s,-.19,z-.033,.57,.066,MILK)
            self.face(MILK, (.39*s,-.19,z-.123*s), (.61*s,-.19,z), (.39*s,-.19,z+.123*s))
            self.diamond(-.32*s,-.19,z,.068,SUN)

    def medallion(self, r, colors, sides):
        # Sun, star and wheel motifs mark the centres of different districts.
        self.oval(0,0,.066,r,r,MILK,40)
        self.band(0,0,.073,r,.1,colors,2*sides)
        for i in range(sides):
            a = i*tau/sides
            self.face(colors[i%len(colors)], *((d*r*cos(t),d*r*sin(t),.077)
                      for d,t in ((.14,a),(.52,a-2.86/sides),(.85,a),(.52,a+2.86/sides))))
        self.oval(0,0,.08,.22*r,.22*r,SUN,12)

    def flowerbed(self):
        self.oval(0,0,.011,1.14,.62,FERN,12)
        for i in range(6):
            a = i*tau/6
            self.meadow(.79*cos(a),.35*sin(a),.21,[MILK,SUN,BERRY][i%3])
        self.meadow(0,0,.29,ROSE)

    def twin_flags(self):
        # A second walk-up counter on the seaward side. Keep the game door inland.
        for x in [-.95,-.48,0,.48,.95]:
            self.diamond(x,-.615,.57,.21,SUN if x else MILK)
            self.diamond(x,-.627,.57,.092,BERRY)
        for z in [.15,.98]:
            self.box(0,-.615,z,2.49,.07,.074,MILK)
        for x,c in [(-1.21,"#e0245e"),(.12,"#c8102e")]:
            self.banner(x,-.52,4.16,[c,MILK,c],1.12)

    def facade(self, wall, roof, floors=2, style="gable"):
        h = 1.46*floors+.56
        self.box(0,0,0,3.08,2.62,h,wall)
        self.box(0,0,.06,3.16,2.7,.22,MILK)
        self.box(0,0,h-.12,3.28,2.8,.17,MILK)
        if style == "gable":
            # Steep ridge, cap tiles and a little attic porthole.
            for s in SIDES:
                self.face(wall, (-1.54*s,-1.31*s,h),(1.54*s,-1.31*s,h),(0,-1.31*s,h+1.39))
                self.face(roof, (0,-1.52*s,h+1.54),(1.77*s,-1.52*s,h-.07),
                          (1.77*s,1.52*s,h-.07),(0,1.52*s,h+1.54))
                self.bar((0,-1.52,h+1.53),(1.77*s,-1.52,h-.08),.082,MILK,4)
                self.bar((1.77*s,1.52,h-.08),(1.77*s,-1.52,h-.08),.08,roof,4)
            self.bar((0,-1.56,h+1.56),(0,1.56,h+1.56),.094,roof,5)
            self.box(.89,.55,h+.32,.37,.39,1.07,CLAY)
            self.box(.89,.55,h+1.39,.47,.47,.13,MILK)
            for y,r,c in [(-1.33,.36,MILK),(-1.35,.27,INK),(-1.37,.19,SUN)]:
                self.oval(0,y,h+.51,r,r,c,10,True)
        elif style == "brick":
            self.box(0,0,h,3.42,2.96,.8,roof,.68)
            self.box(0,0,h+.8,2.38,2.08,.1,roof)
            self.box(1.08,.65,h,.39,.4,1.23,wall)
            self.box(1.08,.65,h+1.2,.53,.54,.14,MILK)
        else:
            self.box(0,0,h,3.18,2.72,.39,wall)
            for x in (-1.38,-.69,0,.69,1.38):
                self.box(x,-1.165,h+.32,.41,.41,.49,wall,.74)
                self.diamond(x,-1.377,h+.16,.126,roof)
            for x in (-1.26,-.42,.42,1.26):
                self.box(x,-1.46,h-.24,.105,.39,.115,BARK)
        self.pane(0,-1.364,.11,.88,1.59,MILK)
        self.pane(0,-1.386,.11,.68,1.49,roof)
        self.diamond(.21,-1.4,.77,.076,SUN)
        self.box(0,-1.49,.04,1.17,.5,.13,MILK)
        for j in range(floors):
            z = .68+1.5*j
            for x in ((-.99,.99) if j == 0 else (-.99,0,.99)):
                self.pane(x,-1.32,z,.661,.93,MILK)
                self.pane(x,-1.337,z+.08,.504,.781,INK)
                self.pane(x,-1.354,z+.12,.398,.58,LEMON)
                self.pane(x,-1.37,z+.38,.47,.061,INK)
                self.box(x,-1.386,z-.043,.75,.208,.103,roof)
            for s in SIDES:
                for y in [-.54,.54]:
                    for d,w,t,c in [(1.55,.62,0,MILK),(1.57,.47,.08,INK)]:
                        self.face(c, (s*d,y-s*w/2,z+t),(s*d,y+s*w/2,z+t),
                                  (s*d,y+s*w/2,z+.95-t),(s*d,y-s*w/2,z+.95-t))
        if floors > 1:
            self.box(0,0,1.915,3.15,2.69,.08,MILK)
        if style == "gable":
            self.awning(-1.32,1.92,roof,7,.33,.65)

    def awning(self, y, z, col, count, width, depth):
        for i in range(count):
            x, c = (i-(count-1)/2)*width, col if i%2==0 else MILK
            self.face(c, (x-width/2,y-depth,z-.32), (x+width/2,y-depth,z-.32),
                      (x+width/2,y,z), (x-width/2,y,z))
            self.pane(x,y-depth,z-.48,width,.16,c)
            self.oval(x,y-depth-.003,z-.48,width/2,.091,c,8,True)

    def stall(self, col, goods):
        for s in SIDES:
            self.box(1.27*s,.25,0,.12,.12,2.56,BARK)
            self.box(1.27*s,-1.06,0,.106,.106,2.25,WOOD)
        self.awning(.43,2.58,col,7,.42,1.71)
        self.box(0,-.41,0,2.65,1.31,.88,WOOD)
        self.box(0,-.41,.85,2.81,1.41,.12,LEMON)
        self.pane(0,-1.083,.15,2.58,.61,col)
        for i in range(-3,4):
            self.diamond(i*.368,-1.095,.46,.17,MILK)
            self.diamond(i*.368,-1.1,.46,.097,SUN)
        for i,c in enumerate(goods):
            x = (i-1)*.84
            self.pot(x,-.52,.97,.31,.215,BARK,1.31)
            self.pot(x,-.52,1.163,.423,.079,MANGO)
            self.pot(x,-.52,1.232,.387,.32+i*.047,c,.19)

    def canopy(self, color, kind):
        self.pot(0,0,0,.26,2.51,BARK,.61,7)
        if kind == "palm":
            for i in range(8):
                a, h = i*pi/4, .34 if i%2 else .97
                u,v = cos(a), sin(a)
                base = (0,0,2.47)
                tip = (1.75*u,1.75*v,1.91+h)
                mid = (.8*u,.8*v,2.64+h)
                for s in SIDES:
                    side = (.87*u-v*s*.39,.87*v+u*s*.39,2.43+h)
                    col = color if s==1 else LEAF
                    self.face(col, base, mid, side)
                    self.face(col, side, mid, tip)
                    self.face(col, side, mid, base)
                    self.face(col, tip, mid, side)
            for x in [-.23,.14]: self.pot(x,-.19,2.17,.17,.32,WOOD,.81,6)
        elif kind == "acacia":
            for s in SIDES:
                self.bar((0,0,1.32),(s*1.03,0,2.37),.13,BARK)
                self.puff(s*.98,0,2.49,1.26,1.35,.57,color)
            self.puff(0,0,2.91,1.73,1.41,.63,LIME)
        elif kind == "pine":
            for z,r in [(1,1.15),(1.85,.94),(2.63,.71)]:
                self.pot(0,0,z,r,1.79,color,.08)
        else:
            self.puff(0,0,2.47,1.37,1.21,1.54,color,9)
            self.puff(.83,-.07,2.19,.76,.79,.91,color)
            self.puff(-.72,.12,2.15,.93,.92,.98,color)

    def fountain(self):
        for z,r,h,c,t in [(0,1.68,.21,WOOD,1),(.21,1.56,.21,MILK,1.07),(.37,1.51,.071,"#56dcee",1),
                          (.44,.4,.73,SEA,.47),(1.12,.21,.33,SUN,4.1),(1.45,.85,.08,"#56dcee",1),
                          (1.53,.18,.35,SEA,.67),(1.88,.11,.18,SUN,2)]:
            self.pot(0,0,z,r,h,c,t,16)
        for i in range(8):
            u,v = cos(i*pi/4),sin(i*pi/4)
            self.bar((u*.72,v*.72,1.49),(u*.94,v*.94,1.36),.052,"#adf9ff",4)
            self.bar((u*.94,v*.94,1.36),(u*1.22,v*1.22,.43),.042,"#adf9ff",4)
            self.oval(u*1.22,v*1.22,.45,.148,.12,MILK)
        self.puff(0,0,2.12,.23,.23,.36,SUN)

    def seat(self):
        for x in SIDES:
            self.box(x*.71,0,0,.108,.53,.53,INK)
            self.box(x*.71,.21,.52,.111,.102,.58,INK)
        for j in range(3):
            self.box(0,j*.19-.23,.45,1.88,.165,.115,WOOD)
        for z in [.68,.94]: self.box(0,.146,z,1.88,.12,.215,WOOD)

    def lamp(self):
        self.pot(0,0,0,.197,.33,INK,.68)
        self.pot(0,0,.32,.072,1.92,INK,.81)
        self.pot(0,0,2.23,.182,.47,LEMON,1.34,6)
        self.pot(0,0,2.7,.318,.278,INK,.25,6)
        self.pot(0,0,2.97,.072,.134,SUN)

    def clock(self):
        self.box(0,0,0,2.24,2.24,5.65,CLAY)
        for h in [.17,2.87,3.21,5.44]:
            self.box(0,0,h,2.51,2.51,.166,MILK)
        for i in [-.9,.9]:
            self.box(i,-1.13,.17,.195,.12,5.37,SHELL)
        for i in [-.49,0,.49]:
            self.pane(i,-1.14,.54,.267,1.95,INK)
        for y,r,c in [(-1.134,.929,SUN),(-1.15,.838,INK),(-1.17,.712,MILK)]:
            self.oval(0,y,4.367,r,r,c,20,True)
        for i in range(12):
            self.diamond(.596*cos(i*pi/6),-1.18,4.367+.596*sin(i*pi/6),.053,CLAY)
        for x,z in [(-.32,.194),(.37,.349)]: self.bar((0,-1.21,4.367),(x,-1.21,4.367+z),.048,INK,5)
        self.box(0,0,5.61,2.84,2.84,1.84,SEA,.34)
        self.box(0,0,7.44,.98,.98,.21,SUN)
        self.box(0,0,7.65,1.1,1.1,1.23,SEA,.051)
        self.puff(0,0,8.87,.159,.159,.21,SUN)

    def tower(self):
        # Four flaring lattice feet, with braced bays below each observation deck.
        for z,h,r,t in [(0,2.51,1.73,.91),(2.51,1.87,.91,.52),(4.38,3.73,.52,.14)]:
            for i in SIDES:
                for j in SIDES:
                    a,b = (i*r,j*r,z),(i*t,j*t,z+h)
                    self.bar(a,b,.157 if r>1 else .097,INK,5)
                    self.bar(a,(-i*t,j*t,z+h),.057,BLUE,4)
                    self.bar(a,(i*t,-j*t,z+h),.057,BLUE,4)
            self.box(0,0,z+h,2*t+.67,2*t+.67,.18,INK)
            self.box(0,0,z+h+.18,2*t+.61,2*t+.61,.108,SUN)
        self.pot(0,0,8.37,.097,1.25,INK,.49)
        self.puff(0,0,9.57,.152,.152,.193,SUN)

    def lighthouse(self):
        for j in range(5):
            r = 1.43-j*.124
            self.pot(0,0,j*1.12,r,1.126,BERRY if j%2 else MILK,(r-.124)/r,12)
            self.oval(0,-r-.008,j*1.12+.54,.189,.27,INK,10,True)
        for z,r,h,c,t in [(5.6,1.26,.24,INK,1),(5.84,.81,.89,LEMON,.91),
                          (6.73,1.03,.78,BERRY,.14),(7.51,.1,.34,SUN,1)]:
            self.pot(0,0,z,r,h,c,t,12)
        for a in range(8):
            self.pot(.81*cos(a*pi/4),.81*sin(a*pi/4),5.83,.049,.94,INK)
        self.pane(0,-1.445,.023,.74,1.49,SEA)

    def skiff(self, col):
        self.rings([[(x*s,y*s,z) for x,y in [(-1.55,-.51),(1,-.61),(1.97,0),(1,.61),(-1.55,.51)]]
                    for s,z in [(.81,-1.03),(1,-.47)]],col)
        self.box(0,0,-.451,2.63,.85,.11,MILK)
        self.pot(0,0,-.41,.045,3.61,BARK)
        for s,c in [(-1,MILK),(1,col)]:
            points = [(.085*s,0,2.96),(.085*s,0,.037),(1.426*s,-.24,.095)]
            self.face(c,*points)
            self.face(c,*reversed(points))

    def bunting(self, w):
        for s in SIDES:
            self.pot(s*w/2,0,0,.082,3.72,BARK)
            self.pot(s*w/2,0,3.71,.121,.235,SUN,.25)
        n = round(w/.59)
        def point(i):
            return (w*(i/n-.5),0,3.57-.626*sin(pi*i/n))
        for i in range(n):
            a,b = point(i),point(i+1)
            self.bar(a,b,.019,BARK,3)
            c = FLAGS[i%len(FLAGS)]
            tip = ((a[0]+b[0])/2,-.08,a[2]-.527)
            self.face(c,b,a,tip)
            self.face(c,a,b,tip)

    def road(self, points, half, col):
        # A single ribbon between junctions. The verges carry alternating paving stones.
        for a,b in zip(points,points[1:]):
            x,y = a
            u,v = b[0]-x,b[1]-y
            length = hypot(u,v)
            def pt(t,d,z):
                return (x+u*t-v*d/length,y+v*t+u*d/length,z)
            self.face(col,pt(0,-half,.024),pt(1,-half,.024),pt(1,half,.024),pt(0,half,.024))
            self.oval(*a,.025,half,half,col,12)
            n = max(1,round(length/.87))
            for i in range(n):
                for s in SIDES:
                    d = s*(half-.063)
                    self.face(MILK if i%2 else "#edb374",pt(i/n,d-.078,.033),pt((i+.94)/n,d-.078,.033),
                              pt((i+.94)/n,d+.078,.033),pt(i/n,d+.078,.033))
                self.oval(*pt((i+.5)/n,.31*sin(i*5+x),.037),.245,.15,"#ffeabe",6)
        self.oval(*points[-1],.026,half,half,col,12)

RADIUS = 32
BUILDINGS = {"pres": (-16,11), "capus": (-5,16), "capeu": (12,12),
             "flags": (-13,-12), "looks": (13,-12)}

# Junctions between districts. Keep the guide on the grass west of the compass.
CENTRE, MALL, MARKET, QUAY = (0,0), (-9,10), (16,0), (2,-21)


def roads(ctx):
    doors = {k: ctx.door_at(k) for k in BUILDINGS}
    return [
        [CENTRE, (-4,5), MALL, doors["pres"]],
        [MALL, (-6,12), doors["capus"]],
        [CENTRE, (0,7), (3,10), (9,10), doors["capeu"]],
        [(0,7), (-4,8), MALL],
        [(9,10), (13,7), (16,4), MARKET, (15,-5), doors["looks"]],
        [CENTRE, (7,0), (10,1), MARKET, (22,0), (27,2)],
        [CENTRE, (-5,-5), (-9,-8), doors["flags"]],
        [(-9,-8), (-15,-5), (-18,0), (-18,5), doors["pres"]],
        [(7,0), (7,-5), doors["looks"]],
        [CENTRE, (1,-7), (2,-13), QUAY, ctx.DOCK[0]],
        [doors["flags"], (-9,-15), (-6,-20), QUAY, (9,-19), (13,-16), doors["looks"]],
        [(-6,-20), (-13,-20), (-18,-16), (-21,-10), (-18,0)],
        [(16,4), (21,7), (22,12), (18.6,17.78), (13.6,19.15), (6,19.42), (3,18), doors["capus"]],
        [(3,10), (3,18), (0,23), (-6,23), (-12.5,22.8), (-16,21.7), (-19,16), (-18,5)],
        [(15,-5), (21,-7), (21,-13), (13,-16)],
    ]


def build(ctx):
    rng = Random(126)
    streets = roads(ctx)
    batches = {}

    def finish(name, mesh):
        group = ctx.Group()
        mesh.finish(ctx.M)
        return group.done(name)

    def place(zone,x,y,r=0,a=0,s=1):
        if r: ctx.colliders.append((x,y,r*s))
        return batches.setdefault(zone,Block()).at(x,y,a,s)

    land = Block()
    outline = []
    for i in range(96):
        a = i*tau/96
        r = RADIUS + .73*sin(5*a+.4) + .67*cos(9*a) + .32*sin(16*a)
        if sin(a)<-.96: r = RADIUS
        outline.append((r*cos(a),r*sin(a)))
    for i,(x,y) in enumerate(outline):
        u,v = outline[i-1]
        # The inner rim stays just inside the turf. The harbour has a sandy beach.
        land.face(ctx.GRASS,(0,0,0),(u,v,0),(x,y,0))
        for z,d,t,e,c in [(0,1,-.18,1.008,"#96c762"),(-.18,1.008,-.51,1.009,"#df995f"),
                          (-.51,1.009,-.76,1.052,"#ffe39d"),(-.76,1.052,-1.2,1.058,"#f4bf80")]:
            land.face(c,(u*d,v*d,z),(u*e,v*e,t),(x*e,y*e,t),(x*d,y*d,z))
    finish("island",land)

    paving = Block()
    for i,street in enumerate(streets):
        paving.road(street,1.14 if i<11 else .87,ctx.SAND)
    for k,(x,y) in BUILDINGS.items():
        paving.oval(x,y,.031,3.37,3.37,ctx.SAND,28)
        paving.band(x,y,.048,3.32,.15,[MILK,SUN if k in ("flags","looks") else CLAY],48)
    for x,y,r in [(*CENTRE,2.86), (*MALL,2.23), (*MARKET,3.42), (*QUAY,2.71), (3,18,2.39)]:
        paving.oval(x,y,.053,r,r,ctx.SAND,32)
        paving.band(x,y,.058,r,.13,[MILK,"#e89e62"],40)
    paving.trail([], "geo")
    for centre, radius, colors, sides in [
        (MALL,1.54,[BLUE,BERRY],10), (MARKET,1.49,[SEA,MANGO,BERRY],12),
        (QUAY,1.98,[SEA,BLUE],8), ((3,18),1.53,[BERRY,CLAY],12)]:
        paving.at(*centre).medallion(radius,colors,sides)
    finish("paths",paving)

    # Capitol gardens. A miniature reflecting pool and a pale granite obelisk
    # anchor the tree-lined avenue between the two civic game buildings.
    us = "chunk_capitol"
    for x,y in [(-12.6,14.5),(-12.6,16.2),(-12.6,17.9)]:
        ctx.colliders.append((x,y,1.36))
    p = place(us,-12.6,16.2)
    p.box(0,0,.01,3.04,6.54,.19,MILK)
    p.box(0,0,.2,2.67,6.14,.025,"#4fc8df")
    for i in range(14):
        p.oval(rng.uniform(-1,1),rng.uniform(-2.85,2.85),.231,.17,.04,FOAM,6)
    p = place(us,-12.6,20.3,1.03)
    p.box(0,0,0,2.05,2.05,.29,INK)
    p.box(0,0,.29,1.77,1.77,.32,MILK,.81)
    p.box(0,0,.61,1.08,1.08,5.87,MILK,.64)
    p.box(0,0,6.48,.7,.7,.85,LEMON,.026)
    for x in [-15.41,-9.82]:
        for y in (13.6,16.4,19.2):
            place(us,x,y,.5,s=.81).canopy(ROSE if y!=16.4 else SHELL,"cherry")
    for i,(x,y) in enumerate([(-22.4,7),(-22.4,11),(-22.4,15),(-7.9,26.15),(-4.2,25.9),(-.5,27.68)]):
        place(us,x,y,1.91,pi/2 if i<3 else 0).facade([CLAY,LEMON,SHELL][i%3],INK,1+i%2,"brick")
    for x,y in [(-7.97,14.38),(-2.44,13.1),(-16.57,7.74),(-13.76,12.61)]:
        p = place(us,x,y,.21)
        p.banner(0,0,3.28,[BERRY,MILK]*3+[BERRY],1.15)
        p.pane(.21,-.138,2.967,.46,.326,BLUE)

    # European old town, around the World Capitals globe.
    old = "chunk_oldtown"
    for i,(x,y,a) in enumerate([(6.1,13.85,.03),(9.45,15.96,.04),(13.05,16.09,-.02),
                                (16.86,14.58,-.38),(19.04,11.35,-.88),(7.19,21.9,0),
                                (10.74,22.3,0),(14.25,21.84,-.1),(18,20.53,-.56)]):
        place(old,x,y,1.93,a).facade([LEMON,SHELL,MINT,LILAC,MILK][i%5],
                                       [BERRY,BLUE,CLAY,SEA][i%4],2 if i%4!=2 else 3)
    place(old,6.09,17.16,1.4).clock()
    place(old,.45,13.27,1.6,s=.75).fountain()
    place(old,2.85,24.75,2.28).tower()
    for x in [5.46,8.43,11.6]:
        place(old,x,7.14,.43,s=.77).canopy(FERN,"pine")

    # A textile and spice market, with earthen parapets, acacias and mosaic rugs.
    market = "chunk_market"
    for i,(x,y,a) in enumerate([(9.81,4.43,-.15),(16.36,7.63,-.09),(21.99,4.23,0),
                                (25.44,5.66,-.3),(25.14,-2.67,-1.12),(24.58,-6.19,-1.5)]):
        place(market,x,y,1.89,a).facade([MANGO,"#e48752","#ecab68"][i%3],
                                          [SEA,BLUE,BERRY][i%3],1+i%2,"earth")
    for i,(x,y,a) in enumerate([(13.31,2.21,0),(18.57,2.63,.02),(11.74,-2.16,-.37),
                                (20.03,-3.03,-.31),(17.87,-8.35,.25)]):
        p = place(market,x,y,1.38,a)
        p.stall(FLAGS[i], [SUN,CLAY,LEAF] if i%2 else [MANGO,BERRY,LILAC])
        p.box(0,-1.92,.065,2.27,1.46,.016,FLAGS[i])
        for k in range(-2,3):
            p.oval(.41*k,-1.91,.088,.202,.54,MILK,4)
            p.oval(.41*k,-1.91,.098,.13,.32,SUN,4)
    for x,y in [(9.03,3.61),(22.8,-3.7),(20.07,-10.12),(24.9,10.78),(27.9,-.9)]:
        place(market,x,y,.51).canopy(FERN,"acacia")
    for x,y,r in [(25,14.3,2.42),(27.7,10.61,1.77)]:
        p = place(market,x,y,r,.27)
        p.box(0,0,.02,2*r,2*r,2*r,"#efaa55",.16)
        p.box(0,0,.02+2*r,.32*r,.32*r,.38*r,SUN,.02)

    # South quay. Flags mark the boulevard to the ferry. Two small marinas
    # frame its approach while the centre of the sailing lane stays open.
    harbor = "chunk_harbour"
    kiosk = BUILDINGS["looks"]
    place(harbor,*kiosk,a=ctx.facing(kiosk)+pi).twin_flags()
    place(harbor,-9.45,-26.7,1.54).lighthouse()
    for i,(x,y) in enumerate([(-13,-32.8),(-5.6,-35.8),(14.6,-32.9),(23,-27)]):
        place(harbor,x,y,a=.23*(-1)**i,s=.91+i*.09).skiff(FLAGS[i])
    palettes = [(BLUE,MILK,BERRY),(BERRY,MILK),(FERN,MILK,BERRY),(SUN,BLUE,BERRY),
                (BERRY,SUN,FERN),(INK,BERRY,SUN),(MANGO,MILK,FERN),(MILK,BLUE)]
    for j in range(4):
        for s in SIDES:
            x,y = 2+s*2.63,-22.83-j*2.36
            place(harbor,x,y,.21).banner(0,0,3.53,palettes[2*j+(s==1)],1.26)
    for i,(x,y,a) in enumerate([(-6.16,-24,.27),(-3.06,-27.24,.41),(7.93,-25.7,-.38),
                                (11.54,-24.1,-.38),(14.89,-22.5,-.38),(18.23,-19.89,-.67)]):
        place(harbor,x,y,1.86,a).facade([MILK,MINT,LEMON][i%3],FLAGS[(i+2)%6],1,"brick")
    for i,(x,y) in enumerate([(-9.24,-22.9),(-14.56,-22.7),(-16.97,-19.55),(-12.36,-16.19),
                              (6.7,-21.94),(10.11,-21.54),(15.73,-18.49),(10.03,-13.64)]):
        place(harbor,x,y,.46,s=.95+i%3*.17).canopy(FERN,"palm")
    for i,(x,y) in enumerate([(-16.91,-12.4),(-16.63,-8.9),(16.36,-11.73),(17.86,-16.63)]):
        place(harbor,x,y,1.31,.14).stall([BLUE,SEA,BERRY,MINT][i],[MINT,LEMON,MANGO])

    # Compass garden, the meeting point. Bunting spans the approaches,
    # with a fountain, lamp posts and directional markers at the forks.
    park = "chunk_gardens"
    place(park,2.65,4.21,1.63,s=.78).fountain()
    for x,y,a in [(-6.66,.94,.27),(4.84,2.18,-.47),(-1.8,-4.93,.35),(4.2,-5,-.43),
                  (-9,4,.5),(-14.83,4.5,.23),(8.64,-15,-.22),(-6.11,-15,.27)]:
        place(park,x,y,.85,a).seat()
    for x,y,a,w in [(-5.36,5.61,.76,4.54),(7.5,9.93,pi/2,4.46),(2,-17.91,0,5.76),
                     (22.16,.12,pi/2,3.67),(-17.7,2.42,0,5.46)]:
        place(park,x,y,a=a).bunting(w)
        for s in SIDES: ctx.colliders.append((x+s*w*cos(a)/2,y+s*w*sin(a)/2,.135))
    for x,y in [(-4.93,2.06),(3.55,-2.59),(-8.19,12.67),
                (5.11,8.47),(14.26,-2.28),(4.15,-19.3),(-5.05,-17.79),(13.78,-13.93)]:
        place(park,x,y,.21).sign(x<0)
    for x,y in [(-5.24,-2.39),(5.33,-2.45),(-5.81,4.25),(4.26,6.31),(-10,7.58),
                (-15,6.29),(-7.29,17.82),(4.96,12.07),(4.46,19.89),(19.9,8.13),
                (-7.32,-11),(-11.46,-18.24),(-3,-22.07),(8.11,-9.31),(8.41,-17)]:
        place(park,x,y,.2).lamp()

    # West lake and wooded hills. Water and earth are always solid obstacles.
    hills = "chunk_highlands"
    p = place(hills,-11.86,-.45)
    for x in [-13.71,-10.04]: ctx.colliders.append((x,-.45,2.74))
    for z,w,h,c in [(.009,4.84,3.16,"#91c960"),(.014,4.47,2.89,LEMON),
                    (.023,4.25,2.69,"#65ddd2"),(.026,3.92,2.32,"#52bce0")]:
        p.oval(0,0,z,w,h,c,24)
    for i in range(15):
        a = i*tau/15
        x,y = 3.66*cos(a),2.15*sin(a)
        p.oval(x,y,.032,.36,.057,MILK,6)
        if i%3==1:
            p.oval(x,y,.041,.33,.26,LEAF)
            p.oval(x,y,.044,.17,.14,ROSE)
    for j in range(3):
        duck = place(hills,-12.71+j*1.09,.31-j*.58,a=-.52,s=1 if not j else .65)
        duck.puff(0,0,.18,.425,.283,.252,MILK if not j else SUN)
        duck.puff(-.25,0,.509,.217,.211,.236,MILK if not j else SUN)
        duck.box(-.481,0,.453,.26,.189,.086,MANGO)
        duck.oval(-.332,-.201,.546,.041,.048,INK,6,True)

    for i,(x,y,r,h) in enumerate([(-27.26,9,3.08,4.12),(-25.8,3.3,3.1,3.21),
                                  (-27.7,-2.6,3.77,4.78),(-26.6,-8.6,3.62,2.69),
                                  (-23.14,-15.64,3.23,4.18),(-18.6,23.17,2.36,3.35),
                                  (-12.61,26.4,2.52,2.64),(8.46,27.46,3.12,3.07),
                                  (26.61,-10.74,3.06,3.14),(22.33,-17.29,3.36,4.16)]):
        p = place(hills,x,y,r*.96)
        p.pot(0,0,-.17,r,h*.69,["#e19966","#efae72"][i%2],.76,10)
        p.pot(0,0,h*.69-.18,r*.79,.29,FERN,.94,10)
        p.pot(0,0,h*.69+.104,r*.75,h*.31,LIME,.57,10)
        for j in [-1,1]:
            p.pot(j*r*.21,j*.41,h,.71,1.55,LEAF,.15,7)
            p.pot(j*r*.21,j*.41,h+.83,.55,1.31,FERN,.05,7)
    for j,(x,y) in enumerate([(-21.17,2.94),(-21,-.85),(-22.05,-4.83),(-22.31,-8.73),
                                (-19.9,19.89),(-14.29,25),(-1.3,19.1),(-3.95,20.83),
                                (-7,-9.8),(-3.81,-11.41),(-2.56,-15.49),(4.71,-10.39),
                                (-6.78,-3.31),(-14.31,-3.48),(-11.23,4.53),(-6.54,2.91),
                                (7.16,4.15),(5.7,-6.9),(11.1,-7.12),(15.84,-8.4),
                                (18.48,17.91),(-9.78,-24),(17.82,-21.83)]):
        place("chunk_grove",x,y,.46,s=rng.uniform(.72,1.04)).canopy(
            [FERN,"#68cc97",LIME,ROSE][j%4],"pine" if j<8 else "palm" if j>16 else "round")

    # Flower borders beside the benches, flags and guide cushion.
    for j,(x,y) in enumerate([(-4.3,1.02),(-5.89,-.41),(4.87,1.33),(-1.71,-5.89),
                              (4.54,-6.05),(-8.3,3.38),(6.84,-10.87),(-10.67,6.52),
                              (-.42,-24.12),(4.74,-24.07),(-4.82,-14.21),(7.14,-15.34)]):
        place("detail_blooms",x,y,a=j*1.27,s=.78).flowerbed()

    # Sparse clumps of flowers and tiny stones, culled independently of buildings.
    blocked = ctx.colliders + [(x,y,3.54) for x,y in BUILDINGS.values()] + [(-3.24,-.1,1.4)]
    segments = [(a,b) for path in streets for a,b in zip(path,path[1:])]
    for i in range(595):
        x,y = rng.uniform(-30,30),rng.uniform(-30,30)
        if not 3.1 < hypot(x,y) < 30.29: continue
        if any(hypot(x-u,y-v) < r+.61 for u,v,r in blocked): continue
        if any(ctx.d_seg((x,y),a,b)<1.53 for a,b in segments): continue
        name = "detail_meadow_%d_%d" % (x>0,y>0)
        p = place(name,x,y,a=rng.random()*tau)
        if i%3==0:
            for j in [-1,1]:
                p.puff(j*.33,0,.164,.52,.377,.442,FERN if j<0 else LIME,5)
        else:
            p.meadow(0,0,.23,[MILK,SUN,BERRY][i%3] if i%4 else None)
            p.meadow(.36,.24,.136)
    for name,mesh in batches.items():
        finish(name,mesh)

    return {"streets": [[[round(x,2),round(-y,2)] for x,y in line] for line in streets],
            "bounds": [[round(x*.968,2),round(-y*.968,2)] for x,y in outline]}
