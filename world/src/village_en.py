"""English harbour village. Geometry is painted in neighbourhood batches."""
from math import cos, sin, tau, hypot, pi
from random import Random
from details import Paint

RADIUS = 30
BUILDINGS = dict(vocab=(-17, 11), grammar=(0, 20), reading=(17, 11),
                 speaking=(-16, -11), boards=(16, -11))

CREAM, WHITE, BUTTER = "#fff2d2", "#fffaf1", "#ffdd88"
WOOD, DARK, GOLD, ROSE = "#b7704d", "#77474c", "#ffba3a", "#ec5976"
MINT, SEA, INK = "#58bba1", "#367f8c", "#393554"
GRASS, LEAF = "#9dda78", "#5bad71"
WALLS = ["#ffd19c", "#ffe8bc", "#ffb8a8", "#b0e4d6", "#ffd977", "#fae0cc"]
ROOFS = [("#ce5265","#f47676"), ("#6175b1","#8099d5"), ("#d27a45","#f39a65"),
         ("#39968e","#61b8ac"), ("#ad5d91","#d579a6")]


def box(p, x, y, z, w, d, h, c):
    a, b = x-w/2, x+w/2
    f, g = y-d/2, y+d/2
    lo = [(a,f,z), (b,f,z), (b,g,z), (a,g,z)]
    hi = [(i,j,z+h) for i,j,_ in lo]
    for i in range(4):
        p.face(c, lo[i-1], lo[i], hi[i], hi[i-1])
    p.face(c, *hi)


def lathe(p, x, y, rings, colors, n=10, squash=1):
    prev = None
    for j, (z, r) in enumerate(rings):
        ring = [(x+r*cos(tau*i/n), y+r*squash*sin(tau*i/n), z) for i in range(n)]
        if prev:
            for i in range(n):
                p.face(colors[(j-1) % len(colors)], prev[i-1], prev[i], ring[i], ring[i-1])
        prev = ring
    p.face(colors[(len(rings)-2) % len(colors)], *ring)


def puff(p, x, y, z, r, c, h=None, n=7, squash=1):
    h = h or r
    lathe(p, x, y, [(z-h,.28*r),(z-h*.53,r*.87),(z+h*.16,r),(z+h*.77,r*.72),
                    (z+h,r*.31)], [c], n, squash)


def tree(p, x, y, s, kind):
    p.oval(x,y,.013,1.02*s,.79*s,"#78c373")
    p.bar((x,y,0),(x,y,2*s),.18*s,WOOD,6)
    if kind == 0:
        for j,c in enumerate(["#419d78","#64b97d","#86cc78"]):
            r = (1.13-.16*j)*s
            z = (1.1+.75*j)*s
            lathe(p,x,y,[(z,r*.7),(z+.14,r),(z+1.63*s,.07)],[LEAF,c],8)
    else:
        a,b = [("#ef8aa0","#ffb5c3"),("#58b778","#88d574"),("#f99772","#ffc369"),
               ("#5cb493","#75c894")][kind-1]
        puff(p,x,y,2.22*s,1.28*s,a,1.05*s,9)
        puff(p,x+.17*s,y,2.96*s,.93*s,b,.96*s,8)
        puff(p,x-.83*s,y-.33*s,2.03*s,.63*s,b)
        for j in range(4):
            u = j*1.52+x
            puff(p,x+1.17*s*cos(u),y+1.17*s*sin(u),(2.13+.27*sin(j*7))*s,
                 .143*s, WHITE if kind==1 else GOLD if kind==3 else ROSE, n=5)
        if kind == 1:
            for j in range(5):
                a = tau*j/5
                u,v = x+1.21*s*cos(a),y+1.21*s*sin(a)
                for k in range(5):
                    b = tau*k/5
                    p.oval(u+.15*cos(b)*s,v-.12*s,2.44*s+.15*sin(b)*s,.126*s,.126*s,CREAM,6,True)
                p.oval(u,v-.13*s,2.44*s,.12*s,.12*s,GOLD,7,True)


def house(p, x, y, i, shop=False, tower=False):
    c = WALLS[i%len(WALLS)]
    roof, tile = ROOFS[i%5]
    h = 4.75 if tower else 2.48 + (i%3)*.31
    w, d = (1.41,1.34) if tower else (1.81,1.42)
    f = y-d
    box(p,x,y,0,2*w,2*d,h,c)
    box(p,x,y,.03,2*w+.09,2*d+.09,.29,WOOD)
    for s in [-1,1]:
        box(p,x+w*s,f,.21,.13,.16,h-.21,CREAM)
        # Portholes on both ends of a terrace.
        for j in [-1,1]:
            a,b = x+s*(w+.04), y+j*.64
            box(p,a,b,.84,.08,.95,1.05,WHITE)
            box(p,a+s*.055,b,.95,.06,.73,.83,SEA)
            box(p,a+s*.09,b,.95,.05,.07,.84,CREAM)
    box(p,x,f-.06,.05,1.08,.18,1.61,CREAM)
    box(p,x,f-.17,.07,.82,.08,1.46,roof)
    p.oval(x,f-.218,1.14,.22,.22,BUTTER,10,True)
    p.oval(x+.25,f-.222,.67,.06,.06,GOLD,7,True)
    box(p,x,f-.34,.012,1.32,.49,.12,"#e9c398")
    for s in [-1,1]:
        a = x+s*(w-.68)
        box(p,a,f-.09,.73,.88,.11,1,WHITE)
        box(p,a,f-.16,.83,.69,.07,.81,SEA)
        box(p,a,f-.21,.83,.07,.045,.81,CREAM)
        box(p,a,f-.21,1.27,.69,.045,.07,CREAM)
        box(p,a,f-.29,.64,.97,.34,.2,WOOD)
        for j in range(4):
            p.oval(a-.34+j*.22,f-.47,.9+.04*(j%2),.14,.14,[ROSE,WHITE,GOLD][j%3],7,True)
    box(p,x,y,h-.16,2*w+.4,2*d+.42,.19,roof)
    if tower:
        for j in range(2):
            box(p,x,y,h-j*1.85,3.15,3.02,.17,WHITE)
        for r,col in [(1.02,WOOD),(.93,GOLD),(.83,CREAM)]:
            p.oval(x,f-.22+r*.06,h-1,r,r,col,24,True)
        for j in range(12):
            a = tau*j/12
            p.oval(x+.7*cos(a),f-.21,h-1+.7*sin(a),.056,.056,INK,6,True)
        for a in [.74,2.92]:
            p.bar((x,f-.24,h-1),(x+.54*cos(a),f-.24,h-1+.54*sin(a)),.047,INK)
        lathe(p,x,y,[(h+.1,1.78),(h+.53,1.3),(h+1.74,.38),(h+1.97,.29)], [roof,tile,roof],8)
        puff(p,x,y,h+2.1,.28,GOLD)
        p.bar((x,y,h+2),(x,y,h+3.04),.055,WOOD)
        p.face(ROSE,(x,y,h+2.48),(x+1.18,y,h+2.7),(x,y,h+3.04))
    elif shop and i%3 != 2:
        # Scalloped corner shops with a hip roof and an oval shop sign.
        for j in range(3):
            z = h+j*.33
            u,v = w+.22-.44*j,d+.26-.38*j
            a,b = u-.53,v-.46
            for s in [-1,1]:
                p.face(tile,(x-s*u,y-s*v,z),(x+s*u,y-s*v,z),(x+s*a,y-s*b,z+.39),(x-s*a,y-s*b,z+.39))
                p.face(roof,(x+s*u,y-s*v,z),(x+s*u,y+s*v,z),(x+s*a,y+s*b,z+.39),(x+s*a,y-s*b,z+.39))
        box(p,x,y,h+.98,1.64,1.08,.14,roof)
        box(p,x,y,h+1.09,1.4,.86,.13,tile)
        for r,c in [(.76,roof),(.65,CREAM)]:
            p.oval(x,f-.39+r*.12,h,r,r*.72,c,14,True)
        for j in range(5):
            p.oval(x+.215*cos(j*tau/5),f-.33,h+.215*sin(j*tau/5),.14,.14,ROSE,7,True)
        p.oval(x,f-.36,h,.157,.157,GOLD,9,True)
    else:
        top = h+1.37
        for s in [-1,1]:
            p.face(c, (x-s*w,y-s*d,h), (x+s*w,y-s*d,h), (x,y-s*d,top))
            for j in range(4):
                def corner(t,k):
                    return (x+s*(w+.23)*t,y+k*s*(d+.32),top+.11-1.38*t)
                p.face(tile if j%2 else roof, corner(j/4,-1),corner((j+1)/4,-1),
                       corner((j+1)/4,1),corner(j/4,1))
            p.bar((x,f-.34,top+.11),(x+s*(w+.23),f-.34,h+.04),.08,CREAM)
        p.oval(x,f-.04,h+.44,.34,.34,WHITE,12,True)
        p.oval(x,f-.07,h+.44,.24,.24,SEA,12,True)
        box(p,x+1.09,y+.54,h+.21,.43,.48,1.09,WOOD)
        box(p,x+1.09,y+.54,h+1.27,.6,.6,.19,CREAM)
    if shop:
        for j in range(9):
            a = x+(j-4)*.42
            cloth = WHITE if j%2 else tile
            p.face(cloth,(a-.21,f-1,1.93),(a+.21,f-1,1.93),(a+.21,f,2.45),(a-.21,f,2.45))
            p.oval(a,f-1,1.93,.21,.18,cloth,10,True)
            box(p,a,f-.98,1.89,.42,.05,.12,cloth)
    elif not tower:
        for s in [-1,1]:
            for j in range(5):
                box(p,x+s*(.88+.35*j),f-1.1,0,.18,.08,.65,WHITE)
            box(p,x+s*1.58,f-1.04,.24,1.7,.08,.13,CREAM)


def lantern(p,x,y):
    p.bar((x,y,0),(x,y,1.94),.074,DARK)
    lathe(p,x,y,[(1.78,.13),(1.85,.24),(2.29,.29),(2.36,.35),(2.61,.05)],
          [WOOD,BUTTER,DARK,SEA],6)


def sign(p,x,y,s):
    p.bar((x,y,0),(x,y,1.92),.09,WOOD)
    for j,col in enumerate([SEA,ROSE]):
        z = 1.33+.43*j
        s *= -1
        box(p,x,y,z-.18,1.27,.15,.36,col)
        a = x+s*.63
        p.face(col,(a,y-.078,z-s*.23),(a+s*.27,y-.078,z),(a,y-.078,z+s*.23))
        p.bar((x-.39,y-.1,z),(x+.39,y-.1,z),.04,WHITE)
        for k in [-1,1]:
            p.bar((x+s*.39,y-.1,z),(x+s*.23,y-.1,z+k*.12),.038,WHITE)
    puff(p,x,y,2,.14,GOLD)


def bunting(p,x,y,w):
    for s in [-1,1]:
        p.bar((x+w*s,y,0),(x+w*s,y,3.95),.076,WOOD)
        puff(p,x+w*s,y,4,.14,GOLD)
    def point(t):
        return x+t*w,y,3.15+t*t*.73
    for j in range(11):
        a,b = point(2*j/11-1),point(2*(j+1)/11-1)
        p.bar(a,b,.025,WOOD,4)
        p.face([ROSE,GOLD,MINT,WHITE][j%4],a,((a[0]+b[0])/2,y,a[2]-.52),b)


def gull(ctx, x, y, i):
    g = ctx.Group()
    p = Paint()
    puff(p,0,0,.28,.31,WHITE,.26,9)
    puff(p,0,-.18,.53,.265,WHITE,.25,9)
    for s in [-1,1]:
        puff(p,s*.255,0,.27,.11,"#92a4bd",.15,6,1.67)
        p.oval(s*.126,-.408,.57,.036,.05,INK,7,True)
        puff(p,s*.108,-.15,.082,.075,GOLD,.04,6,1.8)
    puff(p,0,-.45,.48,.106,GOLD,.06,7,1.46)
    p.finish(ctx.M)
    g.done("idle_gull"+str(i),(x,y,.066),sin(i*3.61)*1.24)


def build(ctx):
    rnd = Random(14)
    def emit(p,name):
        g = ctx.Group()
        p.finish(ctx.M)
        g.done(name)

    # A scalloped sand shelf, broad on the harbour side.
    p = Paint()
    rings = []
    for j in range(5):
        ring = []
        for i in range(144):
            a = i*tau/144
            wave = .34*sin(7*a)+.26*cos(3*a)
            r = [30+wave,30+wave,29.48+wave,28.7+wave,27.45+wave+min(0,sin(a))**3*2][j]
            ring.append((r*cos(a),r*sin(a),[-2,-.27,-.034,-.012,0][j]))
        if j:
            for i in range(144):
                p.face(["#e4ab81","#ffce93","#ffe5ad","#ffdda0"][j-1],
                       rings[-1][i-1],rings[-1][i],ring[i],ring[i-1])
        rings.append(ring)
    p.face(GRASS,*rings[-1])
    emit(p,"island")

    p = Paint()
    streets = [
        [(0,0),(0,16),(0,18.5)], [(0,0),(0,-10),(2,-17),(2,-28.3)],
        [(-21,0),(-11,0),(-6,-1),(0,0),(10,0),(21,0)],
        [(-14,-9),(-14,9),(-7,15),(0,16),(7,15),(14,9),(14,-9),
         (8,-16),(2,-17),(-7,-16),(-14,-9)],
        [(-23,7),(-21,0),(-21,-6),(-14,-9),(-8,-9),(0,-10),(8,-9),(14,-9),(21,-6),(21,0),(23,7)],
        [(-12,-22),(-6,-23),(2,-23),(10,-23),(15,-19)]]
    for key in ("reading","vocab","speaking","boards"):
        x,y = ctx.door_at(key,.28)
        streets.append([(0,0),(x*.52,y*.52),(x,y)])
    segments = [(a,b) for line in streets for a,b in zip(line,line[1:])]
    for a,b in segments:
        x,y = a
        u,v = b
        d = hypot(u-x,v-y)
        nx,ny = (v-y)/d,(x-u)/d
        def at(t,w,z):
            return (x+(u-x)*t+w*nx,y+(v-y)*t+w*ny,z)
        for w,z,col in [(1.13,.022,"#e6b585"),(1,.026,"#f9deb1")]:
            p.face(col,at(0,-w,z),at(0,w,z),at(1,w,z),at(1,-w,z))
            p.oval(u,v,z,w,w,col,14)
        n = max(1,int(d/.75))
        for j in range(n):
            for s in [-1,1]:
                p.face(CREAM if j%3 else "#efc59c",*(at((j+t)/n,w*s,.035) for t,w in
                    [(.06,.95),(.06,1.1),(.95,1.1),(.95,.95)][::s]))
            p.oval(*at((j+.5)/n,.23*sin(j*1.31),.039),.29,.20,"#ffedcc",7)
    for x,y,r in [(0,0,4.1),(0,16,2.75),(2,-17,2.8),(-21,0,2.4),(21,0,2.4),
                  (-14,9,2.7),(14,9,2.7),(-14,-9,2.7),(14,-9,2.7)]:
        p.oval(x,y,.045,r,r,"#f9d6aa",44)
        p.band(x,y,.048,r,.21,[CREAM,"#e99985"],48)
        p.band(x,y,.052,r-.37,.064,[CREAM],48)
    for x,y in [(0,16),(2,-17),(-14,9),(14,9),(-14,-9),(14,-9)]:
        for j in range(8):
            a = tau*j/8
            p.oval(x+1.83*cos(a),y+1.83*sin(a),.051,.15,.15,CREAM,6)
    p.trail([], "en")
    emit(p,"paths")

    chunks = {}
    def batch(x,y):
        return chunks.setdefault((int(x>0),int(y>0)),Paint())
    def solid(x,y,r):
        ctx.colliders.append((x,y,r))

    houses = [(-5.25,8),(5.5,8),(-10,11),(10,11),(-9,18),(8,19),(-4.6,21),(4.7,21),
              (-21,11),(21,11),(-18,5),(18,5),(-24,3),(24,3),
              (-18,-4),(18,-4),(-9,-5),(9,-5),(-6,-13),(6,-13),
              (-20,-12),(20,-12),(-13,-17),(14,-16),(-6,-20),(7,-20)]
    for i,(x,y) in enumerate(houses):
        # Pond gardens framed by cherry trees and a low stone bank.
        if i in [2,11,14,23]:
            p = batch(x,y)
            for r,z,c in [(2.14,.017,"#81be6f"),(1.88,.037,CREAM),(1.71,.05,"#66bdc6"),(1.52,.06,"#78d9e3")]:
                p.oval(x,y,z,r,r*.77,c,20)
            for j in range(7):
                a = tau*j/7
                u,v = x+1.13*cos(a),y+.82*sin(a)
                p.oval(u,v,.075,.32,.24,MINT,8)
                if j%2:
                    puff(p,u,v,.117,.165,"#ffafbb",.09,6)
                p.oval(x+.64*cos(a),y+.38*sin(a),.073,.16,.045,WHITE,6)
            solid(x,y,1.55)
            tree(p,x-1.38,y+.85,.91,1)
            continue
        if i in [6,7]:
            tree(batch(x,y),x,y,1.3,0)
            solid(x,y,.68)
            continue
        house(batch(x,y),x,y,i+1,i in (1,2,3,10,11,16,17,18,19,24,25),i==0)
        solid(x,y,1.93)
    for x,y in [(0,5.6),(0,13),(2,-21),(-14,-5),(14,-5)]:
        bunting(batch(x,y),x,y,2.46)
        for s in [-1,1]: solid(x+s*2.46,y,.13)
    for x,y in [(-4.6,1.52),(4.36,1.28),(-4,-2.9),(4,-2.9),(-2.2,12),(2.2,12),
                (11,7),(-11,7),(-11,-7),(11,-7),(11,-12),(-11,-12),(4,-25),(0,-25),
                (2.34,-7),(-2.34,-7),(5,-16),(-1,-16)]:
        p = batch(x,y)
        if abs(y) in [2.9,7,16] and abs(x)>3: sign(p,x,y,1 if x>0 else -1)
        else: lantern(p,x,y)
        solid(x,y,.14)
        for j in range(3): p.meadow(x+.36*cos(j*2.1),y+.31*sin(j*2.1),.23,[WHITE,ROSE,GOLD][j])

    # Picnic gardens, hillocks, orchards and the lighthouse at the bathing beach.
    for x,y,r,h in [(-13,20.6,4,3.2),(13.7,20.4,4.1,3.6),(-5,25.5,3.2,2),
                    (3.5,25.8,3.1,2.2),(-24,-7,3,2.6),(24,-7,3,2.2)]:
        p = batch(x,y)
        lathe(p,x,y,[(-.2,r),(h*.49,r*.87),(h*.84,r*.64),(h,r*.36)],
              ["#76b876","#8bcd6e","#b4df76"],12)
        solid(x,y,r)
    for x,y in [(-21,2.67),(21,2.67),(-10,-14),(10,-14)]:
        p = batch(x,y)
        box(p,x,y,.43,2.25,.66,.14,WOOD)
        box(p,x,y+.3,.62,2.25,.14,.47,WOOD)
        for s in (-1,1): box(p,x+s*.85,y,0,.14,.59,.52,DARK)
        solid(x,y,.85)
    p = batch(-10,-21)
    lathe(p,-10,-21,[(0,1.34),(.36,1.32),(1.45,1.1),(2.63,.99),(3.76,.87),
                      (4.69,.78),(4.74,1.06),(4.92,1.06),(4.94,.68),(5.85,.68),
                      (5.88,.94),(6.59,.14)], [SEA,WHITE,ROSE,CREAM,ROSE,DARK,SEA,DARK,BUTTER,SEA,ROSE],16)
    puff(p,-10,-21,6.74,.23,GOLD)
    for j in range(8):
        a = tau*j/8
        p.bar((-10+.67*cos(a),-21+.67*sin(a),4.88),(-10+.67*cos(a),-21+.67*sin(a),5.88),.048,DARK)
    solid(-10,-21,1.35)
    for x,y in [(-8,-26),(-4,-26.6),(7,-26),(11,-24)]:
        p = batch(x,y)
        box(p,x,y,.01,1.06,1.91,.03,CREAM)
        for j in range(5): box(p,x,y-.77+j*.36,.04,1.05,.13,.02,MINT if x<0 else ROSE)
        p.bar((x+.57,y+.56,0),(x+.57,y+.56,2),.058,WOOD)
        for j in range(12):
            def rim(a): return x+.57+1.15*cos(a),y+.56+1.15*sin(a),1.53
            p.face(WHITE if j%2 else ROSE if x<0 else SEA,rim(tau*j/12),rim(tau*(j+1)/12),(x+.57,y+.56,2.12))
        solid(x+.57,y+.56,.12)

    def clear(x,y,r):
        if hypot(x,y)>26.1 or hypot(x,y)<5.4: return False
        if any(hypot(x-a,y-b)<3.6+r for a,b in BUILDINGS.values()): return False
        if any(hypot(x-a,y-b)<r+s+.28 for a,b,s in ctx.colliders): return False
        return all(ctx.d_seg((x,y),a,b)>1.18+r for a,b in segments)

    # Planted avenues, including low rose bushes to frame the central square.
    for i,(x,y) in enumerate([(-3.79,3.25),(3.87,3.4),(-3.65,-6.6),(3.78,-6.64),
                               (-10,2.63),(10,2.68),(-10,-2.28),(10,-2.4),
                               (-8.3,-18.1),(10,-19),(4.1,13.64),(-4.1,13.6),
                               (19,15),(-19,15),(23,-1),(-23,-1),(0,24.2),
                               (-15,-19),(14,-19),(15,4.1),(-4,-16),(4,-18.7)]):
        p = batch(x,y)
        s = .76 if i<4 else rnd.uniform(.77,1.1)
        tree(p,x,y,s,[1,1,4,2,3,0][i%6])
        solid(x,y,.51)
        for j in range(6):
            a = tau*j/6
            p.meadow(x+.68*cos(a),y+.67*sin(a),.23,[WHITE,ROSE,GOLD][j%3])
    for i in range(16):
        a = tau*(i+.5)/16
        x,y = 4.82*cos(a),4.82*sin(a)
        if any(ctx.d_seg((x,y),u,v)<1.37 for u,v in segments): continue
        p = batch(x,y)
        for j in range(5):
            b = a+.078*(j-2)
            u,v = 4.76*cos(b),4.76*sin(b)
            puff(p,u,v,.23,.42,LEAF,.42,6)
            p.meadow(u,v-.39,.27,ROSE if j%2 else WHITE)
    for j in range(1000):
        x,y = rnd.uniform(-26,26),rnd.uniform(-24,26)
        if not clear(x,y,1.06): continue
        tree(batch(x,y),x,y,rnd.uniform(.72,1.16),rnd.randrange(5))
        solid(x,y,.57)
    for j in range(1250):
        x,y = rnd.uniform(-27,27),rnd.uniform(-26,27)
        if not clear(x,y,.23): continue
        p = batch(x,y)
        if j%7==0:
            puff(p,x,y,.27,.55,LEAF,.48)
            puff(p,x+.45,y-.13,.17,.35,"#87ca61",.33)
        p.meadow(x-.19,y-.28,rnd.uniform(.16,.32),rnd.choice([WHITE,GOLD,ROSE,None]))
    for j in range(135):
        a = j*2.399
        r = 28.06+.76*sin(j*1.6)
        x,y = r*cos(a),r*sin(a)
        if y < -23 and abs(x-2)<2: continue
        p = batch(x,y)
        if j%6==0 and y>-21:
            puff(p,x,y,-.05,.68,"#cdafaf",.62,7)
            puff(p,x+.55,y,-.04,.47,"#e4c6a9",.33,6)
        else:
            p.oval(x,y,.025,.18,.076,CREAM,6)
            p.oval(x+.25,y-.1,.026,.072,.058,"#efa577",5)
    for key,p in chunks.items():
        emit(p,"chunk_%d%d"%key)
    for i,(x,y) in enumerate([(2.6,.68),(-1.9,4.55),(-11,8),(11,-11),(-1,-26),(4,-27),(5,14)]):
        gull(ctx,x,y,i)
    return {"streets": [[[round(x,2),round(-y,2)] for x,y in line] for line in streets]}

