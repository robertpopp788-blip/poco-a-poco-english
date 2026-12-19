"""Small, untextured inlays. Join each batch to the existing rigid part before export."""
import bpy
from math import sin, cos, pi, tau, hypot
from random import Random
from mathutils import Vector

IVORY, HONEY, ROSE, MINT, LEAF = "#fff8db", "#ffbb45", "#ed6286", "#59bc95", "#449b68"
BLUE, CLAY, WOOD, NAVY = "#2761a7", "#e57b47", "#965439", "#39558e"


class Paint:
    def __init__(self):
        self.vertices, self.faces, self.colors, self.slots = [], [], [], {}

    def face(self, color, *points):
        start = len(self.vertices)
        self.vertices.extend(points)
        self.faces.append(tuple(range(start, len(self.vertices))))
        self.colors.append(self.slots.setdefault(color, len(self.slots)))

    def finish(self, material):
        if not self.faces: return
        mesh = bpy.data.meshes.new("inlay")
        mesh.from_pydata(self.vertices, [], self.faces)
        for c in self.slots: mesh.materials.append(material(c))
        mesh.polygons.foreach_set("material_index", self.colors)
        bpy.context.collection.objects.link(bpy.data.objects.new("trim", mesh))

    def oval(self, x, y, z, w, h, c, n=8, front=False):
        self.face(c, *((x+w*cos(tau*i/n), y if front else y+h*sin(tau*i/n),
                        z+h*sin(tau*i/n) if front else z) for i in range(n)))

    def bar(self, p, q, r, c, n=5):
        a, b = Vector(p), Vector(q)
        rot = (b-a).to_track_quat("Z", "Y")
        ring = [rot @ Vector((r*cos(tau*i/n), r*sin(tau*i/n), 0)) for i in range(n)]
        for i, v in enumerate(ring):
            u = ring[i-1]
            self.face(c, a+u, a+v, b+v, b+u)
        self.face(c, *(b+v for v in ring))
        self.face(c, *(a+v for v in reversed(ring)))

    def band(self, x, y, z, radius, width, colors, n=32):
        for i in range(n):
            a, b = i*tau/n, (i+1)*tau/n
            self.face(colors[i%len(colors)], *((x+r*cos(t), y+r*sin(t), z)
                      for r,t in [(radius,a),(radius,b),(radius-width,b),(radius-width,a)]))

    def leaf(self, x, y, z, angle, length, width, rise, c):
        dx, dy = cos(angle), sin(angle)
        self.face(c, (x,y,z), (x+dx*length*.54+dy*width,y+dy*length*.54-dx*width,z+rise*.35),
                  (x+dx*length,y+dy*length,z+rise),
                  (x+dx*length*.54-dy*width,y+dy*length*.54+dx*width,z+rise*.35))

    def meadow(self, x, y, s, bloom=None):
        self.oval(x, y, .012, s*1.35, s*.79, "#93cf76", 7)
        for i in range(5):
            self.leaf(x, y, .02, 1.26*i+x, s*(1.3 if i%2 else .84), s*.28,
                      s*(.9 if i%2 else .53), ["#71bd6a","#a0d65d",LEAF][i%3])
        if bloom:
            for j in range(6):
                a = j*tau/6
                self.oval(x+s*.55*cos(a), y+s*.55*sin(a), s*.71+j*.002, s*.45, s*.45, bloom, 7)
            self.oval(x, y, s*.71+.018, s*.38, s*.38, HONEY if bloom!=HONEY else ROSE)

    def trail(self, segs, side):
        rnd = Random(392)
        light, dark = {"en":("#fff0da","#e6b78d"), "geo":("#fff2c5","#e7ae76"),
                       "es":("#fff0ce","#eba96f"), "home":("#fff8e5","#f3d7aa")}[side]
        for j, ((u,v),(x,y)) in enumerate(segs):
            d = hypot(x-u,y-v)
            if not d or (side!="home" and hypot(x,y)<2.86): continue
            nx, ny = (y-v)/d, (u-x)/d
            for k in [-1,1]:
                t = k*rnd.uniform(.44,.64)
                r = rnd.uniform(.05,.14)
                self.oval(x+nx*t,y+ny*t,.066 if side!="home" else .019,r,r*.72,
                          dark if (k+j)%3 else light,6)
                if (j+k)%4==0:
                    self.meadow(x+nx*k*.87,y+ny*k*.87,.16,IVORY if k==1 else None)
            if side!="home" and (j%2==0 or y < -3):
                t = .21*sin(j*2)
                self.oval(x+nx*t,y+ny*t,.068+j*.00004,.3,.2,light,8)
        if side=="home": return
        if side=="es":
            self.band(0,0,.069,2.76,.08,[CLAY,IVORY],64)
            self.band(0,0,.069,1.92,.1,[BLUE,IVORY],48)
            return
        # Inlaid flower at the workshop, eight-point compass at the Capitol.
        geo = side=="geo"
        self.band(0,0,.067,2.48,.13,([CLAY,IVORY] if geo else [IVORY, "#f3b895"]),48)
        self.band(0,0,.068,2.26,.048,[light])
        self.oval(0,0,.069,1.37,1.37,light,40)
        self.band(0,0,.071,1.34,.08,[MINT if geo else "#efa8a4"])
        for i in range(8):
            a = tau*i/8
            dx,dy = cos(a),sin(a)
            if geo:
                p = (dx*(1.95 if i%2==0 else 1.05),dy*(1.95 if i%2==0 else 1.05),.073)
                for k in [-1,1]:
                    q = (dx*.4-dy*.26*k,dy*.4+dx*.26*k,.073)
                    self.face([MINT,NAVY][k>0],(0,0,.073),*( (p,q) if k>0 else (q,p) ))
            else:
                self.oval(.76*dx,.76*dy,.074,.31,.31,["#ef9da9","#ffb89a"][i%2],10)
            self.oval(2.08*dx,2.08*dy,.076,.105,.105,IVORY,6)
        self.oval(0,0,.076,.43,.43,IVORY,16)
        self.oval(0,0,.078,.34,.34,HONEY,16)

    def door(self, y, w, h, z, frame):
        for k in [-2,-1,1,2]:
            x = w*k*.18
            self.bar((x,y-.102,z+.06),(x,y-.102,z+h-.03+(w*w*.25-x*x)**.5),.009,frame,4)
        for t in [.24,.73]:
            x = -w*.42
            self.bar((x,y-.112,z+t*h),(x+w*.23,y-.112,z+t*h),.029,frame)
            self.oval(x+w*.18,y-.145,z+t*h,.024,.024,HONEY,7,True)
        for k in range(9):
            a = pi*(k+.5)/9
            r = w*.5+.048
            self.oval(r*cos(a),y-.071,z+h+r*sin(a),.027,.027,HONEY,6,True)

    def garden(self, x, y, z):
        for j in range(5):
            u = x+.16*(j-2)
            v = z+.06+.09*sin(j*2)
            self.oval(u,y,v,.103,.077,LEAF,7,True)
            self.oval(u,y-.04,v+.08,.076,.076,[ROSE,HONEY,IVORY][j%3],7,True)
            self.oval(u,y-.05,v+.08,.029,.029,HONEY,6,True)
        self.bar((x-.37,y,z-.04),(x+.37,y,z-.04),.023,IVORY)

    def pavilion(self, x, y, z, r, top, height, palette, n=24, rows=4):
        # Overlapping strips follow the taper of the roof.
        for j in range(rows):
            for i in range(n):
                a,b = tau*(i+.5*(j%2))/n,tau*(i+1+.5*(j%2))/n
                def point(t,q):
                    d = r+(top-r)*q/rows + (.065 if q==j else .022)
                    return (x+d*cos(t),y+d*sin(t),z+height*q/rows+.022)
                self.face(palette[(i+2*j+i//3)%len(palette)],point(a,j),point(b,j),point(b,j+1),point(a,j+1))

    def workshop(self):
        for s in [-1,1]:
            x = s*1.1
            self.bar((x,-1.534,1.08),(x,-1.534,1.72),.03,IVORY)
            self.bar((x-.32,-1.534,1.4),(x+.32,-1.534,1.4),.03,IVORY)
            self.bar((s*1.58,-1.403,.16),(s*1.58,-1.403,2.31),.067,IVORY,6)
            for i in range(8):
                self.oval(s*1.53,-1.47,.3+i*.245,.082,.105,[MINT,LEAF][i%2],6,True)
                if i%3==1: self.oval(s*1.48,-1.5,.37+i*.245,.077,.077,ROSE,8,True)
            for j in range(5):
                for i in range(11):
                    u = -2+.4*i-.2*(j%2)
                    x1,x2 = max(-2,u+.006),min(2,u+.394)
                    if x2<=x1: continue
                    y = 1.7-j*.34
                    z = 2.35+j*.32
                    pts = [(x1,s*(y-.04),z+.1),(x1+.068,s*y,z+.062),(x2-.068,s*y,z+.062),
                           (x2,s*(y-.04),z+.1),(x2,s*(y-.34),z+.354),(x1,s*(y-.34),z+.354)]
                    self.face(["#ae92df","#c4a7f2","#cbb3f5","#bca2ec"][(j*3+i+i//4)%4],
                              *(pts if s<0 else reversed(pts)))
            self.bar((-2,s*1.69,2.36),(2,s*1.69,2.36),.071,IVORY,7)
        self.bar((-2,0,3.96),(2,0,3.96),.094,"#997acf",8)
        self.bar((-1.2,.5,3.59),(-1.2,.5,3.99),.248,IVORY,8)
        self.bar((-1.2,.5,3.96),(-1.2,.5,4.08),.315,ROSE,8)

    def capitol(self):
        for i in range(16):
            a = i*tau/16
            def radial(t,r,z): return (r*cos(t),r*sin(t),z)
            for k in range(7):
                def on_dome(t,j):
                    u = j*pi/14
                    return radial(t,1.114*cos(u),2.6+1.02*sin(u))
                self.face("#ecb55d",on_dome(a-.026,k),on_dome(a+.026,k),on_dome(a+.026,k+1),on_dome(a-.026,k+1))
            a+=pi/16
            self.face("#75abc2",*(radial(a+t,1.067,z) for t,z in [(-.086,2.12),(.086,2.12),(.086,2.39),(0,2.48),(-.086,2.39)]))
        self.bar((0,0,2.53),(0,0,2.64),1.167,"#ffcc72",32)
        self.bar((0,0,1.83),(0,0,1.979),1.13,IVORY,32)
        for i in range(4):
            x = -.75+i*.5
            for z in [.3,1.54]: self.bar((x,-1.25,z),(x,-1.25,z+.123),.175,"#f4c681",10)
        for s in [-1,1]:
            for x in [1.3,1.8]:
                self.bar((x*s-.18,-1.28,.67),(x*s+.18,-1.28,.67),.044,IVORY)
                self.bar((x*s,-1.28,.71),(x*s,-1.28,1.3),.027,IVORY)
            self.bar((s,-1.21,1.65),(2*s,-1.21,1.65),.069,HONEY)
        self.bar((-1.18,-1.49,1.76),(1.18,-1.49,1.76),.058,HONEY)
        self.oval(0,-1.51,1.94,.206,.206,NAVY,16,True)
        self.oval(0,-1.52,1.94,.146,.146,IVORY,16,True)
        for x,z in [(0,2.065),(.09,1.89)]: self.bar((0,-1.54,1.94),(x,-1.54,z),.019,NAVY)

    def talavera(self, d):
        for s in [-1,1]:
            self.garden(s*1.15,-d-.366,.8)
            self.bar((s*.73,-d-.2,1.23),(s*.73,-d-.2,1.54),.084,HONEY,6)
            self.bar((s*.73,-d-.2,1.52),(s*.73,-d-.2,1.6),.109,BLUE,6)
            for j in range(4):
                x = s*(.678+.278*j)
                self.oval(x,-d-.052,.22,.137,.149,IVORY,4,True)
                self.oval(x,-d-.058,.22,.07,.075,BLUE,4,True)
            for j in range(9):
                y = (j-4)*d*.21
                x = s*1.85
                self.face(IVORY,(x,y,.06),(x,y+.14*s,.22),(x,y,.38),(x,y-.14*s,.22))
        for i in range(8):
            a,b = i*pi/4,(i+1)*pi/4
            self.face(IVORY, (.53*cos(a),-d-.14,1.35+.53*sin(a)),
                      (.53*cos(b),-d-.14,1.35+.53*sin(b)),(.46*cos(b),-d-.14,1.35+.46*sin(b)),
                      (.46*cos(a),-d-.14,1.35+.46*sin(a)))

    def wharf(self, start, top):
        for j in range(9):
            y = start-.6*j
            for s in [-1,1]:
                self.oval(2+s*.727,y,top,.044,.044,WOOD)
                self.oval(2+s*.727,y,top+.004,.022,.022,HONEY,5)
                self.oval(2+s*.27*sin(j),y+.136*s,top,.36,.019,"#c48258",6)
            if j%3==0: self.oval(2+.37*cos(j),y,top,.109,.047,"#c48258")
        if start>-10: return
        for x in [1.05,2.95]:
            for i in range(3):
                y = -11.2-2.4*i
                self.bar((x,y,.304),(x,y,.392),.155,IVORY,10)
                if i==0:
                    self.bar((x,y,.49),(x,y,.904),.08,WOOD)
                    self.bar((x,y,.75),(x,y,1.08),.17,"#ffdf82",6)
                    self.bar((x,y,1.08),(x,y,1.16),.204,NAVY,6)
                if i==2: continue
                def rope(j): return (x,y-.4*j,.351-.222*sin(j*pi/6))
                for j in range(6): self.bar(rope(j),rope(j+1),.029,IVORY,4)


# Leave emissive or dynamically dyed material slots separate. Each rigid part
# can then use a single draw for all of its fixed colours.
def bake(obj, M, keep=()):
    if obj.type != "MESH" or len(obj.data.materials) < 2: return
    mesh = obj.data
    shaders = [m.node_tree.nodes.get("Principled BSDF") for m in mesh.materials]
    palette = [tuple(b.inputs["Base Color"].default_value) for b in shaders]
    separate = {i for i, b in enumerate(shaders) if b.inputs["Emission Strength"].default_value > 0 or mesh.materials[i].name in keep}
    paint = len(mesh.materials)
    mesh.materials.append(M("#ffffff"))
    colors = mesh.color_attributes.new(name="Color", type="FLOAT_COLOR", domain="CORNER")
    for face in mesh.polygons:
        if face.material_index in separate:
            color = (1, 1, 1, 1)
        else:
            color = palette[face.material_index]
            face.material_index = paint
        for i in face.loop_indices: colors.data[i].color = color
