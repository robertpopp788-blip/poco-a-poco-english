"""Spanish Island. Coordinates here use Blender XY, north is +Y.
The scene is built in neighbourhood batches to cull off-camera geometry.
Only game doors and the Ecocat are separate pick targets.
"""
import bpy
from math import sin, cos, pi, tau, hypot, atan2, ceil
from random import Random
from details import Paint

RADIUS = 32
BUILDINGS = {"vocab": (-22, 4), "grammar": (-12, 12), "reading": (14, 10),
          "speaking": (-16, -7), "boards": (14, -10)}
BLUE, CLAY, SUN, JADE, PINK = "#1b4f9c", "#d9653b", "#ffc300", "#0f9d76", "#ed3681"
MILK, AZUL, WOOD, DARK, LEAF = "#fff4d8", "#40c1df", "#b66c42", "#723833", "#348363"
CORAL, PLUM, LIME = "#fa6458", "#9058c6", "#a4d654"
PALETTE = [JADE, PINK, SUN, BLUE, CLAY, PLUM]
BRIDGES = (-11, 2, 13)


class Barrio(Paint):
    """Append coloured faces in a local frame without thousands of Blender operators."""
    def place(self, x=0, y=0, angle=0, z=0):
        self.origin = (x, y, z)
        self.cs = cos(angle), sin(angle)
        return self

    def point(self, x, y, z):
        a, b, h = self.origin
        c, s = self.cs
        return a+c*x-s*y, b+s*x+c*y, h+z

    def face(self, color, *corners):
        super().face(color, *(self.point(*p) for p in corners))

    def join_rings(self, lower, upper, color):
        for i in range(len(lower)):
            c = color[i % len(color)] if isinstance(color, list) else color
            self.face(c, lower[i-1], lower[i], upper[i], upper[i-1])

    def block(self, x, y, bottom, width, depth, height, color, bevel=0):
        a, b = width/2, depth/2
        outline = [(-a,-b),(a,-b),(a,b),(-a,b)]
        if bevel:
            e = min(bevel, min(a,b)*.85)
            outline = [(-a+e,-b),(a-e,-b),(a,-b+e),(a,b-e),(a-e,b),(-a+e,b),(-a,b-e),(-a,-b+e)]
        top = [(x+u,y+v,bottom+height) for u,v in outline]
        self.join_rings([(x+u,y+v,bottom) for u,v in outline], top, color)
        self.face(color, *top)
        if bottom > .08:
            self.face(color, *((x+u,y+v,bottom) for u,v in reversed(outline)))

    def lathe(self, x, y, profile, color, n=10, stretch=1):
        last = None
        for z, r in profile:
            ring = [(x+r*cos(tau*i/n),y+stretch*r*sin(tau*i/n),z) for i in range(n)]
            if last: self.join_rings(last, ring, color)
            last = ring
        self.face(color[0] if isinstance(color, list) else color, *last)

    def ball(self, x, y, z, r, c, h=1, n=7, stretch=1):
        self.lathe(x, y, [(z-r*h,.14*r),(z-r*h*.38,.92*r),(z+r*h*.42,r*.93),
                          (z+r*h*.93,.42*r)], c, n, stretch)

    def panel(self, x, y, z, w, h, c):
        self.face(c, (x-w/2,y,z),(x+w/2,y,z),(x+w/2,y,z+h),(x-w/2,y,z+h))

    def arch(self, x, y, z, w, h, c):
        self.panel(x, y, z, w, h, c)
        self.face(c, *((x+w*.5*cos(a*pi/10),y,z+h+w*.5*sin(a*pi/10)) for a in range(11)))

    def lettering(self, label, x, y, z, size, color, material):
        bpy.ops.object.text_add(location=self.point(x,y,z), rotation=(pi/2,0,atan2(self.cs[1],self.cs[0])))
        obj = bpy.context.object
        obj.data.body, obj.data.size, obj.data.resolution_u = label, size, 2
        obj.data.align_x = obj.data.align_y = "CENTER"
        bpy.ops.object.convert(target="MESH")
        obj.data.materials.append(material(color))


def shore(p):
    # Low coves along the beach and higher, weathered edges behind the town.
    rows = [[] for _ in range(5)]
    for i in range(144):
        a = i*tau/144
        beach = max(0, -sin(a))**5
        r = RADIUS+(.68*sin(5*a+.4)+.6*sin(9*a)+.22*sin(17*a))*(1-beach**7)
        inner = r-1.32-beach*5.7+.55*cos(6*a)
        for row, d, h in zip(rows, (inner, inner+.41, r-.29, r, r+.73),
                             (0, -.012, -.018, -.21, -1.25)):
            row.append((d*cos(a),d*sin(a),h))
    for i,v in enumerate(rows[0]):
        p.face("#a7d978", (0,0,0), rows[0][i-1], v)
    for low, high, c in zip(rows[1:],rows,["#cce48c","#ffdfa3","#f5c481","#e49b63"]):
        p.join_rings(low, high, c)


def road(p, points, w=1.25, c="#ffdfa7"):
    p.streets.append([[round(x,2), round(-y,2)] for x,y in points])
    for (x,y),(u,v) in zip(points, points[1:]):
        d = hypot(u-x,v-y)
        p.place(x, y, atan2(v-y,u-x))
        p.face(c, (0,-w,.018),(d,-w,.018),(d,w,.018),(0,w,.018))
        for t in (0,d): p.oval(t,0,.018,w,w,c,16)
        for i in range(ceil(d/1.36)):
            t = (i+.5)*d/ceil(d/1.36)
            for side in (-1,1):
                p.oval(t, side*(w-.135), .023, .47, .094, "#edb374", 4)
            if i%2: p.oval(t,.31*sin(i),.026,.28,.19,"#fff0c3",6)
    p.place()


def streets(p, doors):
    p.streets = []
    for k, via in [("grammar",(-7,7)),("reading",(7,7)),("speaking",(-5,-6.54)),
                   ("boards",(7,-6.1))]:
        road(p, [(0,0),via,doors[k]])
    road(p, [(-18,0),doors["vocab"]])
    road(p, [(0,-4),(2,-11),(2,-30.8)], 1.54)
    road(p, [(0,0),(0,10.5)], 1.81)
    road(p, [(-24,0),(0,0),(24,0)], 1.34)
    road(p, [(-19,-13),(-11,-13),(2,-13),(13,-13),(19,-13)], 1.18)
    road(p, [(-18,-21.4),(-11,-21.4),(2,-21.4),(13,-21.4),(18,-21.4)], 1.08)
    for x in (-11,13): road(p, [(x,-21.4),(x,-13)])
    for s in (-1,1):
        road(p, [(s*19,-13),(s*21,-8),(s*19,0),(s*18,8),(s*13,17),(s*7,19),(0,18)], 1)
        road(p, [(s*11,-13),(s*11,-8),(s*9.6,-6.2)], 1.03)
        road(p, [(s*10,0),(s*10,8),(s*7,11),(s*7,19)], 1.03)
        road(p, [(s*18,8),(s*10,8),(0,7.8)], .98)
    for x,y,r in [(0,0,5.95),(-11,-10.7,2.44),(14,-9.8,4.22),(0,9.4,3.65)]:
        p.oval(x,y,.034,r,r,"#ffdeab",48)
        p.band(x,y,.04,r,.17,[CLAY,MILK],64)
        p.band(x,y,.045,r-.33,.065,[MILK],48)
    for r, w, cols in [(4.66,.3,[BLUE,MILK,JADE,MILK]), (4.25,.065,[CLAY]),
                       (2.85,.115,[JADE,MILK]),(2.02,.07,[BLUE])]:
        p.band(0,0,.046,r,w,cols,72)
    for i in range(24):
        a = i*pi/12
        p.place(3.56*cos(a),3.56*sin(a),a)
        for r,c,z in [(.52,MILK,.048),(.34,BLUE if i%2 else CLAY,.051),(.16,SUN,.054)]:
            p.oval(0,0,z,r,r*.72,c,4)
    p.place()


def cathedral(p, obstacles):
    p.place(0,13.65)
    p.block(0,0,0,7.7,5.8,4.35,"#ffd377",.22)
    p.block(0,0,4.3,7.99,6,.32,CLAY,.2)
    for x in (-2.4,0,2.4): obstacles.append((x,13.65,3.16))
    for i in range(3):
        p.block(0,-3.12-.31*i,0,3.9+i*.48,.77,.43-i*.13,"#f4b486",.09)
    # Stone portal, carved twin doors and radial rose window.
    for i, c in enumerate((CLAY,MILK,BLUE,DARK)):
        p.arch(0,-2.93-.028*i,.36,3.45-.47*i,1.67,c)
    p.panel(0,-3.03,.39,.055,2.57,WOOD)
    for s in (-1,1):
        for i in range(3): p.panel(s*.47,-3.04,.57+i*.54,.67,.37,WOOD)
        p.oval(s*.23,-3.05,1.32,.07,.07,SUN,8,True)
        p.block(s*1.91,-3,.35,.34,.32,3.64,MILK,.05)
    p.block(0,-2.6,3.9,5.18,1.04,1.38,"#ffd377",.08)
    p.block(0,-2.6,5.22,5.4,1.16,.21,MILK,.1)
    for i,(r,c) in enumerate([(1.32,MILK),(1.14,CLAY),(.96,MILK),(.83,BLUE)]):
        p.oval(0,-3.23-.019*i,4.81,r,r,c,32,True)
    for i in range(10):
        a = i*tau/10
        p.oval(.55*cos(a),-3.314,4.81+.55*sin(a),.142,.142,[AZUL,SUN][i%2],8,True)
    p.oval(0,-3.32,4.81,.31,.31,MILK,10,True)
    p.oval(0,-3.33,4.81,.21,.21,SUN,10,True)
    p.lathe(0,.5,[(4.55,2.48),(5.39,2.48),(5.54,2.62)],MILK,24)
    p.lathe(0,.5,[(5.54,2.54),(6.34,2.41),(7.18,1.92),(7.79,1.14),(7.99,.44)],
            [JADE,"#3ac6aa",JADE,BLUE],32)
    p.lathe(0,.5,[(7.92,.46),(8.56,.46),(8.93,.13)],SUN)
    p.block(0,.5,8.84,.12,.16,1.06,BLUE)
    p.block(0,.5,9.47,.68,.16,.13,BLUE)
    for x in (-3.31,3.31):
        p.block(x,-2.33,0,2.22,2.29,5.62,"#ffb24f",.1)
        for h in (.13,3.34,5.36,7.46):
            p.block(x,-2.33,h,2.42,2.49,.28,CLAY,.11)
            p.block(x,-2.33,h+.24,2.6,2.65,.15,MILK,.09)
        for z in (1,4.11):
            p.arch(x,-3.5,z,.98,.67,MILK)
            p.arch(x,-3.52,z+.12,.69,.57,BLUE)
            p.panel(x,-3.56,z+.13,.07,.89,SUN)
        for s in (-1,1):
            p.block(x+s*.89,-3.45,.5,.23,.21,4.83,MILK)
            for t in (-1,1):
                p.block(x+s*.88,-2.33+t*.88,5.73,.37,.37,1.8,MILK,.05)
                p.ball(x+s*1.05,-2.33+t*1.05,7.99,.19,SUN)
        p.lathe(x,-2.33,[(6.12,.63),(6.26,.62),(6.48,.41),(6.97,.33),(7.11,.15)],SUN,14)
        p.ball(x,-2.33,6.03,.15,CLAY)
        p.bar((x,-2.33,7.06),(x,-2.33,7.52),.075,DARK)
        p.lathe(x,-2.33,[(7.85,1.14),(8.42,1),(8.97,.53),(9.17,.14)],[BLUE,"#3776c6"],16)
        p.ball(x,-2.33,9.32,.19,SUN,1.35)
        obstacles.append((x,11.32,1.38))


def fountain(p, x, y, obstacles, r=1.5):
    p.place(x,y)
    p.lathe(0,0,[(0,r),(.21,r),(.36,r-.09),(.5,r)], [MILK,BLUE],20)
    p.band(0,0,.506,r,.2,[MILK,SUN],20)
    p.oval(0,0,.51,r-.2,r-.2,AZUL,20)
    p.lathe(0,0,[(.5,.4),(1.34,.19),(1.55,.86),(1.72,.86)],MILK,14)
    p.band(0,0,1.73,.86,.14,[BLUE,MILK],24)
    p.oval(0,0,1.74,.72,.72,AZUL,16)
    p.ball(0,0,1.95,.23,SUN)
    for j in range(6):
        a = tau*j/6
        for i in range(5):
            t,u = i/5,(i+1)/5
            def jet(d): return ((.79+.28*d)*cos(a),(.79+.28*d)*sin(a),1.75-1.21*d*d)
            p.bar(jet(t),jet(u),.049,"#79efff",4)
        p.oval(1.06*cos(a),1.06*sin(a),.523,.15,.13,MILK)
    obstacles.append((x,y,r))


def bunting(p, a, b):
    # Thin panels with a diamond cut out and a three-lobed hem, on a sagging cord.
    x, y = a
    d = hypot(b[0]-x,b[1]-y)
    p.place(x,y,atan2(b[1]-y,b[0]-x))
    n = round(d/.96)
    for t in (0,d):
        p.bar((t,0,0),(t,0,4.04),.071,WOOD)
        p.ball(t,0,4.12,.133,SUN)
    def sag(t): return 4-3.45*t*(1-t)
    for j in range(n):
        p.bar((d*j/n,0,sag(j/n)),(d*(j+1)/n,0,sag((j+1)/n)),.024,DARK,3)
        def point(u,h):
            t = (j+.5+u*.42)/n
            return (t*d,0,sag(t)-h)
        edge = [(0,0), (1,0),(1,.65),(.66,.77),(.33,.65),(0,.8),(-.33,.65),(-.66,.77),(-1,.65),(-1,0)]
        cut = [(0,.12),(.48,.36),(.23,.48),(.16,.51),(.1,.54),(0,.59),(-.1,.54),(-.16,.51),(-.23,.48),(-.48,.36)]
        for i in range(len(edge)):
            quad = [point(*pt) for pt in (edge[i-1],edge[i],cut[i],cut[i-1])]
            for side in (quad,quad[::-1]): p.face(PALETTE[(j+1)%6],*side)


def wayfinder(p, x, y, directions, material, obstacles):
    p.place(x,y)
    p.bar((0,0,0),(0,0,2.64),.083,WOOD,7)
    p.ball(0,0,2.73,.135,SUN)
    for i,(sign,s,c) in enumerate(directions):
        z = 2.26-.54*i
        p.block(0,0,z-.25,2.27,.18,.5,c,.046)
        pts = [(s*1.08,-.092,z-.25),(s*1.48,-.092,z),(s*1.08,-.092,z+.25)]
        p.face(c,*(pts if s>0 else reversed(pts)))
        p.lettering(sign,0,-.104,z,.335,MILK,material)
    obstacles.append((x,y,.18))


def casa(p, x, y, a, i, obstacles, material, sign=None):
    p.place(x,y,a)
    trim, wall = [(BLUE,"#ffb142"),(PINK,"#ffa3be"),(JADE,"#64dfc4"),
                  (CLAY,"#ff865a"),(PLUM,"#ceadff"),(BLUE,"#6ccbf1")][i%6]
    h = 2.58 + (i%3)*.28
    p.block(0,0,0,3.85,3.18,h,wall,.12)
    p.block(0,0,0,3.92,3.26,.39,trim,.15)
    p.block(0,0,h-.07,4.16,3.45,.22,MILK,.11)
    if i%3 == 1 and not sign:
        # A small rooftop terrace with a parapet, flower pots and a water tank.
        p.block(0,0,h+.14,4,3.38,.23,trim,.1)
        p.block(0,0,h+.36,3.72,3.09,.02,"#f9b577")
        p.lathe(.99,.5,[(h+.37,.52),(h+.96,.52),(h+1.16,.28)],BLUE)
        for u in (-1.48,-.94):
            p.lathe(u,-1,[(h+.38,.16),(h+.79,.26)],CLAY,7)
            p.ball(u,-1,h+.93,.24,JADE)
    else:
        for s in (-1,1):
            for j in range(12):
                l = j*.36-2.16
                c = ["#d15235","#ff8856","#ec6a40","#e7643c"][(j+i)%4]
                face = [(l,0,h+.99),(l,1.91*s,h+.12),(l+.36,1.91*s,h+.12),(l+.36,0,h+.99)]
                p.face(c,*(face if s<0 else reversed(face)))
            p.bar((-2.16,s*1.89,h+.1),(2.16,s*1.89,h+.1),.098,CLAY,6)
            p.face(trim,(2.02*s,-1.91*s,h+.12),(2.02*s,1.91*s,h+.12),(2.02*s,0,h+.99))
        p.bar((-2.2,0,h+1),(2.2,0,h+1),.122,CLAY,6)
        p.block(1.22,.69,h+.52,.52,.5,.9,wall)
        p.block(1.22,.69,h+1.4,.68,.66,.18,MILK)
    # Shutters, tiled doorstep and bougainvillea in the window boxes.
    p.arch(0,-1.655,.05,1.21,1.32,MILK)
    p.arch(0,-1.67,.06,.95,1.32,trim)
    p.oval(.31,-1.69,.8,.063,.063,SUN,7,True)
    p.block(0,-1.87,0,1.43,.61,.1,MILK)
    for s in (-1,1):
        u = 1.22*s
        p.arch(u,-1.607,.76,.93,.68,MILK)
        p.arch(u,-1.623,.82,.72,.61,BLUE)
        p.panel(u,-1.633,.82,.051,.99,MILK)
        p.panel(u,-1.643,1.4,.76,.052,MILK)
        p.block(u,-1.71,.62,.94,.28,.24,CLAY,.04)
        for k in (-1,0,1):
            p.oval(u+k*.26,-1.86,.92,.16,.14,LEAF,5,True)
            p.oval(u+k*.26,-1.87,1.01,.095,.097,[SUN,CORAL,PINK][k],6,True)
        p.place(x,y,a+s*pi/2)
        p.arch(0,-1.941,.91,1.26,.72,MILK)
        p.arch(0,-1.956,1.01,1.04,.62,trim)
        p.panel(0,-1.966,1.01,.074,1.14,MILK)
        p.panel(0,-1.971,1.58,1.03,.074,MILK)
        p.place(x,y,a)
    if sign:
        p.block(0,-1.79,2.07,3.49,.24,.75,MILK,.07)
        p.panel(0,-1.92,2.14,3.38,.61,BLUE)
        p.lettering(sign,0,-1.95,2.43,.429,MILK,material)
        for j in range(11):
            u = -2+j*.364
            c = MILK if j%2 else trim
            p.face(c,(u,-1.65,2.12),(u,-2.34,1.94),(u+.364,-2.34,1.94),(u+.364,-1.65,2.12))
            p.panel(u+.182,-2.34,1.81,.364,.14,c)
    else:
        for j in range(7):
            p.oval((j-3)*.48,-1.603,h-.42,.144,.16,MILK,4,True)
            if j%2: p.oval((j-3)*.48,-1.616,h-.42,.081,.091,trim,4,True)
    obstacles.append((x,y,2.18))


def tianguis(p, x, y, angle, i, obstacles):
    p.place(x,y,angle)
    c = [JADE,CLAY,PLUM,BLUE,PINK,SUN][i%6]
    p.block(0,0,0,2.76,1.58,.84,WOOD,.075)
    p.block(0,0,.84,2.88,1.72,.12,"#ffbf72")
    for s in (-1,1):
        for t in (-1,1):
            p.bar((s*1.26,t*.73,0),(s*1.26,t*.73,2.41),.067,DARK)
        for j in range(9):
            u = (j-4.5)*.36
            paint = c if j%2 == 0 else MILK
            face = [(u,0,2.78),(u,1.14*s,2.29),(u+.36,1.14*s,2.29),(u+.36,0,2.78)]
            p.face(paint,*(face if s<0 else face[::-1]))
            p.panel(u+.18,1.14*s,2.08,.36,.22,paint)
    for j in range(3):
        u = (j-1)*.84
        p.block(u,-.15,.96,.77,1,.13,CLAY)
        if i%2:
            p.lathe(u,-.2,[(1.08,.15),(1.31,.31),(1.56,.14),(1.67,.19)],[MILK,c],8)
        else:
            for l in range(4):
                p.lathe(u+(.18 if l%2 else -.18),-.36+.4*(l//2),[(1.09,.14),(1.26,.18),(1.4,.1)],
                        [LIME,SUN,CORAL,PINK,PLUM,JADE][(i+j)%6],5)
    for j in range(10):
        u = j*.26-1.17
        p.face(c,(u-.13,-.805,.8),(u,-.805,.43),(u+.13,-.805,.8))
    obstacles.append((x,y,1.45))


def kiosco(p):
    for z,r,c in [(0,1.68,CLAY),(.19,1.53,MILK),(.35,1.43,BLUE)]:
        p.lathe(0,0,[(z,r),(z+.18,r)],c,8)
    for i in range(8):
        a = (i+.5)*pi/4
        x,y = 1.19*cos(a),1.19*sin(a)
        p.bar((x,y,.45),(x,y,2.49),.084,JADE,8)
        for z in (.5,2.01):
            p.lathe(x,y,[(z,.15),(z+.31,.15),(z+.4,.09)],SUN,8)
        p.ball(x,y,1.95,.141,MILK)
        a -= pi/8
        p.bar((.28*cos(a),.28*sin(a),3.38),(1.93*cos(a),1.93*sin(a),2.48),.051,JADE)
        def diamond(u,t,h):
            q = a+pi/8
            d = (1.91-1.63*t)*cos(pi/8)+.02
            return (d*cos(q)-u*sin(q),d*sin(q)+u*cos(q),2.5+.88*t+h)
        for r,c,h in [(.31,MILK,.02),(.19,SUN,.045)]:
            p.face(c,*(diamond(u,t,h) for u,t in [(0,.42-r),(r,.42),(0,.42+r),(-r,.42)]))
    p.lathe(0,0,[(2.32,1.82),(2.51,1.82)],MILK,8)
    p.lathe(0,0,[(2.49,1.93),(3.37,.28)],BLUE,8)
    p.ball(0,0,3.52,.24,SUN)
    for i in range(32):
        a = i*pi/16
        p.ball(1.69*cos(a),1.69*sin(a),2.29,.108,PALETTE[i%6],1,5)


def waterline(x):
    return -17.15+.55*sin(.23*x+.33)


def canal(p, obstacles, rng):
    # Rounded ends and three gaps in the row of water obstacles for the bridges.
    for x in range(-20,21):
        y = waterline(x)
        if x in (-20,20): p.oval(x,y,.056,2.03,2.03,"#48cbd0",20)
        if x < 20:
            for lo, hi, c in [(-2,-1.67,"#73e2dc"),(-1.67,-1.29,"#47d4ce"),
                              (-1.29,1.29,"#2bbbc3"),(1.29,1.67,"#47d4ce"),(1.67,2,"#73e2dc")]:
                b = waterline(x+1)
                p.face(c,(x,y+lo,.055),(x+1,b+lo,.055),(x+1,b+hi,.055),(x,y+hi,.055))
            for s in (-1,1):
                if min(abs(x+.5-u) for u in BRIDGES) > 1.5:
                    p.block(x+.5,(y+b)/2+2.02*s,0,1.02,.32,.22,"#ffc77c" if x%2 else MILK,.04)
        for j in range(3):
            t = rng.uniform(-1.91,1.91)
            p.oval(x+rng.uniform(-.42,.42),y+t,.068,rng.uniform(.13,.41),.043,"#b0fff9",6)
            if abs(t)>1.5 and j==0:
                p.oval(x,y+t,.074,.26,.19,JADE,7)
                p.oval(x,y+t,.084,.094,.09,PINK,6)
    for a,b in [(-20,-14.55),(-7.45,-1.55),(5.55,9.45),(16.55,20)]:
        count = ceil((b-a)/1.46)
        for j in range(count+1):
            x = a+(b-a)*j/count
            obstacles.append((x,waterline(x),1.97))
    for x in BRIDGES:
        p.place(x,waterline(x))
        for i in range(14):
            p.block(0,(i-6.5)*.36,0,3.26,.338,.109,["#de9754","#eca968"][i%2],.033)
        for s in (-1,1):
            p.block(1.58*s,0,.45,.16,5.19,.13,CLAY)
            for j in range(-2,3):
                p.block(1.58*s,j*1.18,0,.21,.21,.77,BLUE,.04)
                p.ball(1.58*s,j*1.18,.8,.14,SUN,1,5)
    p.place()


def trajinera(p, color, second):
    # Local origin is the waterline. Twin arches of paper flowers, table and benches.
    p.block(0,0,0,4.38,1.57,.21,color,.31)
    p.block(0,0,.18,4.28,1.45,.08,SUN,.23)
    for s in (-1,1):
        p.block(0,s*.72,.23,3.99,.09,.23,second)
        p.block(0,s*.5,.23,2.42,.28,.31,JADE)
        for t in (-1,1):
            p.bar((1.29*s,t*.58,.22),(1.29*s,t*.58,1.57),.056,CLAY)
    p.block(0,0,.29,2.18,.54,.42,MILK)
    for j in range(7):
        p.block((j-3)*.45,0,1.57,.45,1.68,.15,[color,second,SUN][j%3])
    for side in (-1,1):
        for j in range(14):
            a,b = pi*j/14,pi*(j+1)/14
            p.bar((1.6*cos(a),side*.77,1.51+1.1*sin(a)),
                  (1.6*cos(b),side*.77,1.51+1.1*sin(b)),.149,[SUN,PINK,JADE][j%3],6)
        p.block(0,side*.77,1.69,1.88,.12,.45,color)
        for j in range(5):
            p.ball((j-2)*.38,side*.855,1.93,.122,[MILK,SUN][j%2],1,5)
    p.ball(0,0,2.62,.27,PINK)
    p.bar((-2.21,-.93,.1),(-1.46,.86,1.39),.045,DARK)


def jacaranda(p, x, y, s, obstacles, green=False):
    p.place(x,y)
    p.lathe(0,0,[(0,.33*s),(1.18*s,.2*s),(2.27*s,.15*s)],WOOD,7)
    for j in range(5):
        a = j*tau/5+x
        u, v = .94*s*cos(a),.94*s*sin(a)
        p.bar((0,0,1.14*s),(u,v,2.31*s),.11*s,WOOD,5)
        p.ball(u,v,(2.54+j%2*.35)*s,.97*s,["#4eb977","#70cc68"][j%2] if green else
               ["#a66be1","#bf81ec"][j%2],.81,7)
        p.oval(1.54*u,1.54*v,.062,.15,.09,LIME if green else PLUM,5)
    p.ball(0,0,3.24*s,1.28*s,"#89d85c" if green else "#d89bfa",.79,8)
    obstacles.append((x,y,.52*s))


def agave(p, x, y, z, s):
    for j in range(10):
        a = j*2.4+x
        r = s*(.95 if j<8 else .53)
        dx, dy = cos(a),sin(a)
        apex = (x+r*dx,y+r*dy,z+s*(.62 if j<8 else 1.12))
        for side in (-1,1):
            c = ["#168f85","#2eb3a1","#75d1a0"][(j+side)%3]
            pts = [(x,y,z),(x+dx*r*.41+dy*s*.17*side,y+dy*r*.41-dx*s*.17*side,z+.24*s),apex]
            p.face(c, *(pts if side>0 else pts[::-1]))


def cerro(p, x, y, r, h, obstacles):
    p.place(x,y)
    obstacles.append((x,y,r))
    for j in range(3):
        z, w = h*j/3, r*(1-j*.235)
        p.lathe(0,0,[(z,w),(z+.24*h,w-.36)],["#d7804d","#da935e","#c87647"],14,.94)
        p.lathe(0,0,[(z+.236*h,w-.29),(z+h/3,w-.44)],["#89c465","#a4d766","#bedc71"][j],14,.94)
        for i in range(6-j*2):
            a = i*tau/(6-j*2)+j*.31+x
            agave(p,(w-.84)*cos(a),(w-.84)*.93*sin(a),z+h/3, .76)
    agave(p,0,0,h,1.34)


def palmera(p, x, y, s, obstacles):
    p.place(x,y)
    for j in range(6):
        p.bar((.012*j*j,0,j*.57*s),(.012*(j+1)**2,0,(j+1)*.57*s),.19*s, [WOOD,"#d99352"][j%2],6)
    for j in range(9):
        a = j*tau/9+x
        def frond(d,w,h):
            return (.43+s*(d*cos(a)-w*sin(a)),s*(d*sin(a)+w*cos(a)),s*h)
        for side in (-1,1):
            c = ["#18a06a","#6ccd53","#b0dd5d"][(j+side)%3]
            pts = [frond(0,0,3.36),frond(1,0,3.97),frond(1,.42*side,3.76)]
            tip = [frond(1,0,3.97),frond(2.03,0,3.15),frond(1,.42*side,3.76)]
            for face in (pts,tip): p.face(c,*(face if side>0 else face[::-1]))
    for i in range(3): p.ball(.18+i*.26,-.2,3.29*s-.14*(i%2),.23,DARK)
    obstacles.append((x,y,.46))


def build(ctx):
    rng = Random(302)
    obstacles = ctx.colliders
    def begin():
        nonlocal group
        group = ctx.Group()
        return Barrio().place()

    def finish(p, name, origin=(0,0,0), turn=0):
        p.finish(ctx.M)
        group.done(name, origin, turn)

    group = None
    p = begin()
    shore(p)
    finish(p,"island")
    p = begin()
    streets(p, {k:ctx.door_at(k,.35) for k in BUILDINGS})
    plan = p.streets
    finish(p,"paths")

    p = begin()
    kiosco(p)
    obstacles.append((0,0,1.66))
    fountain(p,6.12,1.18,obstacles,1.42)
    # Sight lines through the south side stay open for the player and Ajo.
    for x,y,a in [(-4.45,2.1,.98),(-4.4,-2.1,2.16),(2.9,4.4,-.53),(4.16,-2.24,-2.12)]:
        p.place(x,y,a)
        p.block(0,0,.43,1.98,.51,.13,WOOD,.06)
        p.block(0,.21,.64,1.98,.13,.41,JADE,.05)
        for s in (-1,1): p.block(s*.78,0,0,.14,.42,.51,BLUE)
        obstacles.append((x,y,.82))
    wayfinder(p,-2.46,-5.8,[("Taller",-1,BLUE),("Café",-1,JADE)],ctx.M,obstacles)
    wayfinder(p,2.55,-5.84,[("Traducir",1,BLUE),("Mercado",1,CLAY)],ctx.M,obstacles)
    finish(p,"chunk_zocalo")
    p = begin()
    cathedral(p,obstacles)
    finish(p,"chunk_catedral")
    p = begin()
    bunting(p,(-3.68,5.41),(3.68,5.41))
    for s in (-1,1):
        for a,b in [((s*5.55,5.96),(s*13.18,6.6)), ((s*4.52,-5.66),(s*11.74,-6.12)),
                    ((s*12.5,.83),(s*19.2,-.6)),((s*4.6,-12.28),(s*9.65,-12.97))]:
            bunting(p,a,b)
    finish(p,"chunk_papel")

    # Fronts face the streets and the canal, leaving the radial lesson paths open.
    for name, houses in [
        ("poniente", [(-7.7,3.35,.25,1),(-15.48,3.64,0,0),
                      (-17.3,11.83,-.19,2),(-21.94,11.2,.28,4),(-24.68,-4.2,1.4,3)]),
        ("oriente", [(7.8,4.13,-.13,3),(16.48,3.49,-.12,4),
                     (21.86,4.1,-.25,1),(22.84,10,-.48,0),(20.33,13.97,-.56,5)]),
        ("norte", [(-13.6,20.58,.38,3),(-9.36,21.73,.04,2),(-3.9,21.46,.19,1),
                   (1,21.54,0,5),(6.11,22.14,-.13,0),(10.82,21.69,-.42,4),(15.1,19.52,-.62,3)]),
        ("cafe", [(-7.68,-2.86,-.08,0,"Panadería"),(-12.62,-2.74,.04,2,"Cantina"),
                  (-18.87,-2.72,-.06,5),(-6.67,-10.11,.07,4),
                  (-17.67,-11.66,.04,1),(-22.37,-10.47,.2,2)]),
        ("mercado", [(11.17,-3.11,.02,1),(15.58,-3.18,0,3),
                      (20.06,-3.2,-.12,2),(23.88,-6.23,-.85,4),(22.54,-10.79,-.31,0)])]:
        p = begin()
        for x,y,a,i,*nameplate in houses:
            casa(p,x,y,a,i,obstacles,ctx.M,*nameplate)
        finish(p,"chunk_"+name)

    p = begin()
    for i,(x,y,a) in enumerate([(5.9,-8.47,-.15),(9.06,-10.38,.1),(17.96,-10.91,0),
                                (18.54,-6.8,-.62),(-5.2,-23.52,.27),(7.96,-23.46,-.16)]):
        tianguis(p,x,y,a,i,obstacles)
    fountain(p,-11,-10.7,obstacles,1.33)
    wayfinder(p,4.41,-14.05,[("Ecocat",-1,BLUE)],ctx.M,obstacles)
    wayfinder(p,-.51,-20.54,[("Zócalo",1,JADE)],ctx.M,obstacles)
    finish(p,"chunk_puestos")

    p = begin()
    canal(p,obstacles,rng)
    finish(p,"chunk_canal")
    for j,x in enumerate((-16,-5.25,7.5,17.65)):
        p = begin()
        trajinera(p, [BLUE,JADE,PINK,PLUM][j], [PINK,CLAY,BLUE,JADE][j])
        finish(p,"idle_trajinera_"+str(j),(x,waterline(x),.068),(-1)**j*.073)

    for s, label in [(-1,"oeste"), (1,"este")]:
        p = begin()
        for x,y,r,h in [(25.1,13.31,3.42,3.4),(20.53,19.09,3.78,4.2),(13.76,24.53,3.42,2.82),
                        (5.34,26.7,4.26,4.66),(27.12,5.1,3.67,2.72)]:
            cerro(p,x*s,y,r,h,obstacles)
        finish(p,"chunk_cerros_"+label)
        p = begin()
        grove = [(4.24,6,False),(7.24,15.67,True),(14.4,15.41,False),
                 (19.13,6,False),(24.69,1.15,True)]
        if s < 0:
            grove.append((24.92,-9.05,True))
        grove.extend([(25.94,-13.95,False),(2.26,18.1,True),(17.66,-13.64,False)])
        for x,y,green in grove:
            jacaranda(p,s*x,y,rng.uniform(.83,1.13),obstacles,green)
        finish(p,"chunk_arboleda_"+label)
        p = begin()
        for x,y in [(3.94,-25.59),(12,-24.89),(16.42,-22.76),(21.4,-19.57),(24.05,-15.93)]:
            palmera(p,s*x,y,rng.uniform(.8,1.14),obstacles)
        for j in range(3):
            x,y = s*(7.42+j*4.03), -27.29+1.51*j
            if hypot(x,y)>29.76: continue
            p.place(x,y)
            p.bar((0,0,0),(0,0,2.14),.057,WOOD)
            p.lathe(0,0,[(1.83,1.52),(2.53,.124)],[[PINK,BLUE,JADE][j],MILK],12)
            p.ball(0,0,2.54,.15,SUN)
            obstacles.append((x,y,.24))
            for u in (-.67,.67):
                p.block(u,0,.04,.77,2.08,.045,MILK)
                for i in range(6): p.block(u,-.8+.31*i,.084,.77,.18,.011,[PINK,BLUE,JADE][j])
        finish(p,"chunk_playa_"+label)
        p = begin()
        for x,y in [(9,13.73),(17,15),(22.47,7.43),(26.64,-1.88),(26.32,-6),
                    (23,-13.23),(4.56,-11.46),(7.66,-19.93),(2.98,9.04),(6.35,6.6),
                    (9.02,1.67),(12.1,5.93),(16.85,6.22),(3.98,-8.49)]:
            p.place(s*x,y)
            agave(p,0,0,.035,.81)
            for j in range(3): p.meadow(.88*cos(j*2.1),.88*sin(j*2.1),.24,[SUN,PINK,MILK][j%3])
        finish(p,"detail_jardin_"+label)
    return {"streets":plan}
