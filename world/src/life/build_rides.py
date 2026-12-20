"""Build from repo root with Blender -b --factory-startup --python world/src/life/build_rides.py."""
import sys
from pathlib import Path
from math import cos, sin, pi, tau, hypot

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from build_items import (bpy, Model, M, OUT, bake, box, cyl, sphere, rod, torus, flower,
                         panel, angles, WHITE, BROWN, WOOD, CREAM, GOLD, PINK, PEACH, SIDES)

BLUE, TEAL, RED, DARK, INK = "#366ac2", "#17ac9c", "#ee476a", "#75444a", "#353452"
ORANGE, MINT, SUNNY = "#ff803e", "#96ead2", "#ffde68"
AXLE = (0, pi/2, 0)


def bike():
    m = Model("rack")
    for x in [-.5, 0, .5]:
        for s in SIDES:
            rod((x, .48*s, 0), (x, .48*s, .56), .055, TEAL)
        rod((x, -.48, .56), (x, .48, .56), .055, MINT)
    for s in SIDES:
        box((0, .48*s, .07), (1.36, .17, .14), DARK)
    m.finish()
    m = Model("bike")
    for s in SIDES:
        y = s*.54
        torus((0,y,.33), .276,.044, INK, AXLE)
        torus((0,y,.33), .237,.018, CREAM, AXLE, mn=4)
        for a in angles(8):
            rod((0,y,.33), (0,y+.24*cos(a), .33+.24*sin(a)), .011, WHITE, v=5)
        cyl((0,y,.33), .066,.16, GOLD, 10, AXLE)
    hub, fork, saddle = (0,.03,.36), (0,-.41,.81), (0,.17,.79)
    for a,b in [(hub,fork),(hub,saddle),(saddle,(0,.54,.33)),(hub,(0,.54,.33)),
                (saddle,fork),(fork,(0,-.54,.33)),(fork,(0,-.34,1.03))]:
        rod(a,b,.04,RED)
    rod((-.31,-.34,1.03),(.31,-.34,1.03),.032,TEAL)
    sphere((.2,-.34,1.09),.075,GOLD)
    sphere(saddle,(.16,.21,.06),DARK)
    box((0,.58,.69),(.45,.45,.09),TEAL)
    box((0,-.62,.87),(.42,.32,.27),WOOD,bevel=.06)
    box((0,-.62,.98),(.45,.35,.055),SUNNY)
    for x,col in [(-.12,RED),(.02,WHITE),(.13,GOLD)]:
        flower(x,-.68,1.04,.094,col)
    m.moving(hub)
    cyl(hub,.115,.23,GOLD,12,AXLE)
    for s in SIDES:
        rod((s*.12,.03,.36),(s*.12,.03,.36+s*.12),.022,DARK)
        box((s*.17,.03,.36+s*.12),(.14,.13,.038),INK)
    m.finish()


def cart():
    m = Model("cart")
    box((0,0,.42),(1.55,2.32,.37),TEAL,bevel=.14)
    box((0,0,.28),(1.59,2.36,.14),CREAM,bevel=.06)
    for s in SIDES:
        for t in SIDES:
            x,y = s*.76,t*.77
            cyl((x,y,.3),.283,.23,INK,16,AXLE,.044)
            cyl((x*1.16,y,.3),.165,.042,CREAM,14,AXLE)
            cyl((x*1.2,y,.3),.091,.044,GOLD,10,AXLE)
            rod((x*.9,y,.53),(x*.9,y,2.07),.035,DARK)
        sphere((s*.48,-1.13,.73),(.15,.08,.12),SUNNY)
        box((s*.5,1.14,.53),(.28,.12,.12),RED)
    box((0,-.91,.69),(1.43,.49,.42),MINT,bevel=.1)
    box((0,.25,.68),(1.32,.6,.2),GOLD,bevel=.07)
    box((0,.59,.9),(1.32,.14,.53),SUNNY,bevel=.065)
    rod((-.32,-.73,.74),(-.32,-.29,1.04),.048,DARK)
    torus((-.32,-.29,1.04),.2,.028,INK,(.67,0,0))
    box((0,.02,2.07),(1.72,2.01,.14),CREAM,bevel=.065)
    for x in [-.63,-.21,.21,.63]:
        box((x,.02,2.146),(.22,1.95,.03),TEAL)
    m.finish()


def canal():
    m = Model("trajinera")
    box((0,0,.1),(4.08,1.56,.26),TEAL,bevel=.125)
    box((0,0,.235),(3.92,1.44,.045),GOLD)
    for s in SIDES:
        box((0,.74*s,.31),(3.88,.085,.18),RED)
        box((s*.57,0,.375),(.78,.54,.24),BLUE)
        rod((s*1.26,.66,.25),(s*1.26,.66,1.73),.053,DARK)
    # A paper flower arch behind the passengers. The runtime paints the name board.
    for i in range(13):
        a = i*pi/12
        flower(1.24*cos(a),.62,1.72+sin(a)*.84,.205,[RED,ORANGE,WHITE][i%3])
    box((0,.618,1.94),(2.21,.125,.49),GOLD)
    box((0,.548,1.94),(2.07,.035,.4),BLUE)
    # Boatman, woven hat and sash.
    for s in SIDES:
        rod((-1.52+s*.15,0,.26),(-1.53+s*.08,0,.64),.078,INK)
    cyl((-1.53,0,.81),.22,.46,CREAM,10,r2=.165)
    cyl((-1.53,0,.65),.232,.11,RED,10)
    sphere((-1.53,0,1.23),.25,PEACH,10,6)
    for s in SIDES:
        sphere((-1.53+s*.09,-.23,1.22),.029,INK)
        rod((-1.53+s*.16,0,.95),(-1.52+s*.055,-.54,.86+s*.07),.063,PEACH)
    cyl((-1.53,0,1.4),.41,.066,GOLD)
    cyl((-1.53,0,1.46),.26,.2,WOOD,r2=.18)
    cyl((-1.53,0,1.46),.255,.07,TEAL)
    m.moving((-1.52,-.55,.86))
    rod((-1.52,-1.07,-.22),(-1.52,-.09,1.9),.041,BROWN)
    m.finish()


def balloon():
    m = Model("balloon")
    for i in range(5):
        box((0,0,.11+.135*i),(1.59+i*.046,1.02+i*.05,.15),[WOOD,BROWN,WOOD,BROWN,GOLD][i],bevel=.044)
    for s in SIDES:
        for t in SIDES:
            rod((s*.81,t*.56,.63),(s*.5,t*.48,2.7),.032,DARK)
        sphere((s*.87,0,.43),(.19,.2,.26),CREAM)
    cyl((0,0,2.3),.35,.19,INK)
    sphere((0,0,2.54),(.25,.25,.32),ORANGE)
    profile = [(2.56,.61),(3.12,.97),(4.21,1.93),(5.3,2.32),(6.3,2.13),(7.04,1.46),(7.46,.64),(7.53,.01)]
    for i in range(24):
        def at(j, ring):
            h,r = ring
            a = tau*j/24
            return r*cos(a),r*sin(a),h
        for k,(lo,hi) in enumerate(zip(profile,profile[1:])):
            col = [RED,ORANGE,GOLD,CREAM,TEAL,BLUE][i//2%6]
            panel([at(i,lo),at(i+1,lo),at(i+1,hi),at(i,hi)], CREAM if k in (0,5) else col)
        if not i%2:
            sphere(at(i,profile[2]),.124,SUNNY,8,5)
    cyl((0,0,2.57),.63,.13,DARK)
    m.finish()


def kayak():
    m = Model("kayak")
    sphere((0,0,.038),(.61,2.16,.26),ORANGE,16,8)
    sphere((0,0,.137),(.6,2.12,.18),GOLD,16,6)
    for s in SIDES:
        sphere((0,s*.61,.255),(.42,.58,.096),TEAL)
        box((0,s*.61+.32,.36),(.62,.13,.26),INK,bevel=.05)
    m.moving((0,-.92,.66))
    rod((-1.32,-.92,.66),(1.32,-.92,.66),.04,INK)
    for s in SIDES:
        sphere((s*1.24,-.92,.66),(.36,.067,.16),MINT,10,6)
    m.finish()


def zipline():
    m = Model("zipline")
    for z,h in [(0,5.4),(hypot(2.8,12.2),2.26)]:
        for s in SIDES:
            rod((s*.84,-z,0),(s*.84,-z,h),.11,WOOD)
            sphere((s*.84,-z,h+.1),.16,GOLD)
        box((0,-z,h),(2.12,.23,.17),RED)
        box((0,-z,h-2.14),(2.17,1.38,.2),BROWN)
    rod((0,0,5.4),(0,-hypot(2.8,12.2),2.26),.035,INK)
    m.finish()
    m = Model("harness")
    for x in [-.76,0,.76]:
        rod((x,0,0),(x,0,-1.52),.036,TEAL)
    box((0,0,-1.52),(1.59,.53,.12),GOLD)
    box((0,0,0),(1.72,.19,.17),BLUE)
    cyl((0,0,0),.17,.27,RED,12,AXLE)
    m.finish()


def fair():
    m = Model("carousel")
    for h,r,c in [(.09,2.39,TEAL),(.22,2.29,GOLD),(.29,2.19,CREAM)]:
        cyl((0,0,h),r,.14,c,32,bevel=.024)
    cyl((0,0,1.69),.42,2.73,RED,12)
    for h in [.53,1.64,2.72]:
        torus((0,0,h),.43,.06,GOLD)
    for i,a in enumerate(angles(20)):
        def rim(t):
            return (2.41*cos(t),2.41*sin(t),2.88)
        panel([rim(a),rim(a+tau/20),(0,0,3.91)], RED if i%2 else CREAM)
        sphere(rim(a),(.374,.374,.22),TEAL if i%2 else GOLD,8,5)
    sphere((0,0,3.92),.22,GOLD)
    rod((0,0,3.9),(0,0,4.73),.037,DARK)
    panel([(0,0,4.21),(0,0,4.7),(.82,0,4.46)],RED)
    for i,a in enumerate(angles(4)):
        def point(x,y,h):
            return ((x+1.52)*cos(a)-y*sin(a),(x+1.52)*sin(a)+y*cos(a),h)
        c = [MINT,PINK,CREAM,SUNNY][i]
        rod(point(0,-.45,.32),point(0,-.45,3.38),.046,GOLD)
        sphere(point(0,0,.99),(.31,.56,.29),c,10,6,(0,0,a))
        sphere(point(0,0,1.16),(.34,.31,.15),RED,10,6,(0,0,a))
        sphere(point(0,-.5,1.41),(.23,.34,.26),c,10,6,(0,0,a))
        for s in SIDES:
            sphere(point(.19*s,-.61,1.47),.044,INK)
            sphere(point(.135*s,-.4,1.67),(.071,.065,.14),c,8,5)
            for t in SIDES:
                rod(point(s*.15,t*.27,.92),point(s*.15,t*.46,.56),.076,c)
                sphere(point(s*.15,t*.46,.56),.084,DARK,8,5)
        rod(point(0,.39,1.12),point(0,.7,.73),.115,ORANGE)
        for j in range(3):
            sphere(point(0,-.27,1.2+j*.17),.149,ORANGE,8,5)
    m.finish()


for draw in (bike, cart, canal, balloon, kayak, zipline, fair):
    draw()
for obj in bpy.context.scene.objects:
    bake(obj, M)
out = OUT / "life" / "rides.glb"
out.parent.mkdir(exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(out), export_format="GLB", export_apply=True, export_yup=True,
    export_texcoords=False, export_vertex_color="ACTIVE", export_draco_mesh_compression_enable=True,
    export_draco_mesh_compression_level=6, export_cameras=False, export_lights=False)
print("BUILT", out.name, out.stat().st_size, "bytes")
