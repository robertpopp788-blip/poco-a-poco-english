"""The Spanish island: dock, flower beds, a bridge over the canal, the plaza with its fountain, the church above it all."""
import json
import sys
from math import cos, pi, sin
from pathlib import Path

sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent / "arch")]
import world
from world import Island

import numpy as np
import plants
import props
from arch_parts import bed, ribbon, stairs
from geo import Geo, blob, light, mix, tube
from palette import TALAVERA as P
from solid import Solid
import buildings as B

plan = json.loads((HERE / "plan.json").read_text())
w = Island("es", P, plan["coast"], lawn=.72, sand=1.1)
L = w.land
FAST = "--fast" in sys.argv
canal = plan["canal"]["pts"]; CW = plan["canal"]["w"]; Q = .86
L.canal([(x, -z) for x, z in canal], CW + .5, -.85)

# ---------- ground ----------
L.beach(-20, -16, 6, 3.8).beach(20, -17, 6, 3.4).beach(24, 4, 7, 2.4).beach(-23, 12, 6, 2.2)
w.path([(0, 21), (0, 16)], 3).path([(0, 8.4), (0, 4)], 3.2)
w.path([(-2.6, -3), (-6.4, -5.8)], 3.4).path([(3, -3), (7.4, -6.4), (13, -5.6), (17.4, -3.6), (18.4, -1)], 2.8)
w.path([(-5, 1.6), (-9.6, 1.4), (-13.4, .6)], 2.4).path([(6, 2.4), (10.4, 3.4), (13.8, 4.6), (14.6, 5.8)], 2.6)
w.plaza(0, 1, 7.0)
w.plaza(15.6, .6, 2.6).plaza(-13.8, .4, 2.1).plaza(14.4, 5.8, 1.8)
L.flat(0, -1, 7.4, .72, 2).flat(-6.8, 15, 8, .72, 3).flat(10, 10, 6, .72, 3).flat(-17, 3, 4.6, .72, 2).flat(18.8, -.4, 4.4, .72, 2)

# ---------- atrio and church ----------
A, TOP = [(-14.4, -8.4), (-.4, -8.4), (-.4, -22), (-14.4, -22)], 1.7
w.level(A, TOP)
s = Solid("atrio"); rise = TOP - .72; sx = -6.8
s.prism(A, .2, TOP, "#f6dfc0", mix("#f0cfa4", "#d98d6c", .25), b=.04)
for i in range(7):                                                   # broad clay and cream paving
    for j in range(6):
        c = ("#f3cfa8", "#fbead2", "#eab38c")[(i * 2 + j) % 3]; x, z = -14.1 + i * 1.95, -8.75 - j * 2.2; s.prism([(x, z), (x + 1.88, z), (x + 1.88, z - 2.12), (x, z - 2.12)], TOP - .02, TOP + .012, c, c)
stairs(s, sx, .72, -8.4 + 2.16, 5.6, rise, 2.16, 6, B.STONE)
w.raw("ground_atrio", s)
r = Solid("wall")
def atrio_wall(x0, z0, x1, z1):
    """Low white wall with round merlons, as round every old atrio."""
    n = max(1, round(np.hypot(x1 - x0, z1 - z0) / .78)); cx, cz = (x0 + x1) / 2, (z0 + z1) / 2; along = abs(x1 - x0) > abs(z1 - z0); l = abs(x1 - x0) + abs(z1 - z0)
    r.box(cx, TOP, cz, l if along else .3, .42, .3 if along else l, B.WHITE, b=.04)
    for i in range(n): t = (i + .5) / n; r.lathe(x0 + (x1 - x0) * t, TOP + .4, z0 + (z1 - z0) * t, [(.27, 0), (.25, .16), (.14, .3), (0, .36)], B.WHITE, 8, cap=False, sx=1 if along else .55, sz=.55 if along else 1)
atrio_wall(-14.25, -8.55, sx - 3.1, -8.55); atrio_wall(sx + 3.1, -8.55, -.55, -8.55); atrio_wall(-.55, -8.6, -.55, -15); atrio_wall(-14.25, -8.6, -14.25, -15)
for k in (-1, 1): r.box(sx + k * 2.98, .72, -7.35, .36, rise + .3, 2.3, B.WHITE, b=.05); r.box(sx + k * 2.98, TOP + .3, -7.35, .5, .1, 2.42, B.CLAY, b=.03, bottom=True); r.ball(sx + k * 2.98, TOP + .62, -6.4, .22, B.BLUE, 10, 7, kind="gloss")
w.raw("bld_atrio", r)
w.box((-14.25 + sx - 3.1) / 2, -8.45, sx - 3.1 + 14.25, .5); w.box((sx + 3.1 - .55) / 2, -8.45, -.55 - sx - 3.1, .5)
w.box(-.45, -15.2, .5, 13.6); w.box(-14.35, -15.2, .5, 13.6)
for k in (-1, 1): w.box(sx + k * 2.98, -7.35, .4, 2.4)
w.put("bld_church", B.church(), sx, -16.2, y=TOP); w.box(sx, -16.2, 7.5, 10.2)
w.put("bld_tower", B.tower(), -12.0, -13.0, y=TOP); w.box(-12.0, -13.0, 3.1, 3.1)
w.put("dyn_bell", B.bell(), -12.0, -13.0, y=TOP + 5.3 + .34 + .1 + .95)
w.spot("church", sx, -9.8, (sx, -16)); w.spot("bells", -11.6, -10.4, (-12, -13))

# ---------- round the plaza ----------
w.put("bld_fountain", B.fountain(), 0, 1, clear=2.3); w.circle(0, 1, 2.0); w.spot("fountain", 0, 4.2, (0, 1))
YAW = -.16
w.put("bld_reading", B.casa(), 4.0, -11.2, YAW, clear=3); w.box(4.0, -11.2, 5.8, 4.8, YAW); w.door("reading", 4.0, -11.2, YAW, 3.7)
kinds = ["cafe", "pan", "flor", "ropa"]; bw = 3.1; px, pz = 13.25, -9.55
houses, walk = B.portales(kinds, bw); w.put("bld_portales", houses, px, pz, YAW, y=.78, clear=6); w.put("roof_walk", walk, px, pz, YAW, y=.78); w.put("ground_portal", B.portal_floor(bw * 4), px, pz, YAW, y=.78)
w.box(px, pz, bw * 4 + .1, 3.2, YAW, 0, -1.1)
for i in range(9): w.box(px, pz, .42, .42, YAW, -bw * 2 + bw / 2 * i, 2.15)
for i, (k, n) in enumerate((("cafe", "speaking"), ("pan", "panaderia"), ("flor", "floreria"), ("ropa", "boutique"))): w.door(n, px, pz, YAW, 1.35, -bw * 1.5 + bw * i)
w.put("bld_grammar", B.workshop(), -17.6, -3.2, .62, clear=3.4); w.box(-17.6, -3.2, 5.8, 4.2, .62); w.door("grammar", -17.6, -3.2, .62, 3.2, -1.2)
w.put("bld_kiln", B.kiln(), -19.9, -7.4, .7); w.circle(-19.9, -7.4, 1.6)
def boug(at, seed, r=.36):
    """Bougainvillea spilling over a wall: one soft mass, small paper flowers, a few green leaves."""
    R = np.random.default_rng(seed); c = blob([(x, -z, y, r * R.uniform(.85, 1.25)) for x, y, z in at], detail=.11, tris=420, smooth=2).grad("#b01470", "#ff6fb5").mottle(.16, .22, seed).puffy(k=.35).mat("leaf")
    return c + plants.sprinkle(c, 26, ["#ff8fc6", "#e8208a", "#ffc4e0"], seed, r=.1, up=-.6) + plants.sprinkle(c, 9, ["#6fb25a"], seed + 1, r=.12, up=-.6, centers="#6fb25a")
w.put("bld_patio", B.patio(3.6), -13.2, -5.4, .1); w.box(-13.2, -5.4, 3.7, .4, .1)
b = boug([(-1.5, 1.5, .05), (-1.05, 1.75, .1), (-.5, 1.62, .16), (-1.35, 1.1, .3), (-.8, 1.15, .32), (.05, 1.5, .1), (-1.6, .7, .28)], 2)
w.put("bougainvillea", b, -13.2, -5.4, .1)
b = boug([(-2.75, 2.75, 1.9), (-2.7, 2.3, 2.1), (-2.3, 2.9, 2.05), (-2.85, 1.75, 2.05), (-2.6, 1.3, 2.2)], 5)
w.put("bougainvillea2", b, -17.6, -3.2, .62)
w.put("bld_boards", B.market(), 19.4, .2, -.95, clear=4); w.box(19.4, .2, 7.6, 5.6, -.95); w.door("boards", 19.4, .2, -.95, 4.0); w.door("mercado", 19.4, .2, -.95, 4.0, -2.3)

# ---------- the canal ----------
banks = Solid("banks")
c = ribbon(canal, CW, .8); m = len(c) // 2; sides = [c[:m], c[m:][::-1]]; outer = ribbon(canal, CW + 1.0, .8); outs = [outer[:m], outer[m:][::-1]]
for k in (0, 1):
    for i in range(m - 1):
        a, b, e, d = sides[k][i], sides[k][i + 1], outs[k][i + 1], outs[k][i]
        shore = L.shore(np.array([[(a[0] + b[0]) / 2, -(a[1] + b[1]) / 2]]))[0]
        if shore < .9: continue
        q = min(Q, .12 + shore * .42); col = (B.STONE, light(B.STONE, .4), mix(B.STONE, "#e3a98a", .3))[(i * 5) % 3]
        banks.prism([a, b, e, d], -1.0, q, col, mix(B.STONE, "#c98a78", .3), b=.03)
w.raw("ground_dock_bank", banks)
deck, rails = B.bridge(); w.put("ground_bridge", deck, 0, 12.2, y=Q - .02); w.put("bld_bridge", rails, 0, 12.2, y=Q - .02)
for k in (-1, 1): w.box(k * 1.62, 12.2, .34, 8.0)
for i, (c1, c2) in enumerate((("#e8408f", "#ffc93c"), ("#ff8a3c", "#45b39d"))):
    w.put(("bld_trajinera", "dyn_trajinera2")[i], B.trajinera(c1, c2, ("LUPITA", "")[i]), (9.9, 15.9)[i], (10.5, 9.6)[i], (pi / 2 + .22, pi / 2 - .02)[i], y=0)
w.spot("trajinera", 11.9, 6.9, (11, 10)); w.spot("canal", 12.6, 7.0, (12.6, 10))

# ---------- the dock and the flower beds ----------
quay = Solid("quay"); quay.prism([(-5.4, 18.6), (5.4, 18.6), (5.4, 21.7), (-5.4, 21.7)], -.75, .84, "#f8e2c2", mix(B.STONE, "#d98d7c", .3), b=.05); quay.prism([(-5.46, 21.2), (5.46, 21.2), (5.46, 21.8), (-5.46, 21.8)], .74, .885, B.WHITE, B.WHITE, b=.03)
for i in range(9):
    for j in range(2): c = (light(B.STONE, .4), "#eab38c", light(B.STONE, .1))[(i + 2 * j) % 3]; x0, z0 = -5.28 + i * 1.18, 18.72 + j * 1.22; quay.prism([(x0, z0), (x0 + 1.11, z0), (x0 + 1.11, z0 + 1.15), (x0, z0 + 1.15)], .83, .862, c, c)
quay.write("ISLA DE ESPAÑOL", -3.4, .1, 21.83, .42, B.DEEP, fit=3.7)
w.raw("ground_dock_quay", quay); w.level([(-5.4, 18.6), (5.4, 18.6), (5.4, 21.8), (-5.4, 21.8)], .86)
w.s.add("ground_dock", props.dock(P, 2.6, 7.4, 1.5, seed=5), 0, -21.6, .88)
w.spot("dock", 0, 20.2, (0, 12)); w.spot("boat", 0, 27.4, (4, 26))
for k in (-1, 1):
    b = Solid("bed"); bed(b, [(-1.7, -1.15), (1.7, -1.15), (1.7, 1.15), (-1.7, 1.15)], 0, rim=B.STONE, gap=.4, seed=k + 2)
    w.put(f"bed_{'w' if k < 0 else 'e'}", b.geo(75), k * 4.2, 16.9, k * .06); w.box(k * 4.2, 16.9, 3.5, 2.4, k * .06)
b = Solid("bed"); bed(b, [(-1.5, -1.0), (1.5, -1.0), (1.5, 1.0), (-1.5, 1.0)], 0, rim=B.STONE, gap=.4, seed=7, flowers=("#e8408f", "#ff8ac0")); w.put("bed_far", b.geo(75), 8.3, 16.0, .2); w.box(8.3, 16.0, 3.1, 2.1, .2)

# ---------- people's places ----------
w.put("bld_elote", B.elote(), 5.6, 3.9, -.5); w.circle(5.6, 3.9, .65); w.spot("elote", 4.6, 4.9, (5.6, 3.9))
w.put("bld_tamal", B.table_stand(), -5.9, 4.6, .6); w.circle(-5.9, 4.6, .8); w.spot("tamal", -4.7, 5.4, (-5.9, 4.6))
w.put("bld_loteria", B.loteria(), -9.8, 4.6); w.circle(-9.8, 4.6, .85); w.spot("loteria", -9.2, 6.0, (-9.8, 4.6))
w.many("stool", props.stool(P, "#e5533d"), [(-9.8 + 1.25 * cos(a), 4.6 + 1.25 * sin(a), 0, 1) for a in (-2.5, -.6, 3.0)])
w.put("bld_goal", B.goal(), -20.4, 4.4, 1.35); w.box(-20.4, 4.4, 2.5, .9, 1.35, 0, -.4); w.spot("futbol", -16.6, 5.2, (-20.4, 4.4))
w.many("cafe_table", props.table(P, .42, .7, cloth="#ef6fa0"), [(7.2, -5.2, 0, 1), (10.0, -4.1, 0, 1)])
w.many("cafe_chair", props.stool(P, "#2f7fc0"), [(6.4, -5.2, 0, 1), (7.5, -4.4, 0, 1), (9.2, -4.2, 0, 1), (10.4, -3.4, 0, 1)])
w.circle(7.2, -5.2, .5); w.circle(10, -4.1, .5)
w.spot("mariachi", 3.4, -4.0, (0, 1)); w.spot("singer", -9.6, -2.2, (-6, 0)); w.spot("knitter", -4.0, -2.6, (0, 1)); w.spot("bike", -10.6, -.4, (-12, -1)); w.spot("spawn", 0, 7.2, (0, 0)); w.spot("guide", -2.2, 6.2, (0, 10)); w.spot("fishing", 23.0, 8.4, (26, 9))

# ---------- trees ----------
lt = plants._crown([(1.0 * cos(a), 1.0 * sin(a), q, .5) for i in range(9) for q in (2.55, 3.05) for a in (i * 2 * pi / 9 + q,)] + [(.45 * cos(a), .45 * sin(a), 3.3, .55) for a in (0, 2.1, 4.2)] + [(0, 0, 2.7, .95)], P["leaf_dark"], "#58a55f", "#a5cf6b", tris=520)
lt += tube([(0, 0, -.1), (0, 0, .95)], .19, "#fdf6ea", 9, caps=False) + tube([(0, 0, .95), (.02, 0, 2.5)], [.17, .13], P["bark"], 9, caps=False)      # whitewashed foot, as in every plaza
spots = [(-5.0, -3.4), (5.0, -3.4), (-5.2, 5.6 + .2), (5.2, 6.0)]
w.many("laurel", lt, [(x, z, i * 1.3, 1) for i, (x, z) in enumerate(spots)])
for x, z in spots: w.circle(x, z, .32)
w.many("bench", B.iron_bench(), [(-3.7, -3.3, pi - .85 + pi, 1), (3.7, -3.3, .85 - pi + pi, 1), (-6.9, 1.9, pi / 2, 1), (6.9, .6, -pi / 2, 1)])
for x, z, a in ((-3.7, -3.3, .85), (3.7, -3.3, -.85), (-6.9, 1.9, pi / 2), (6.9, .6, -pi / 2)): w.box(x, z, 1.8, .6, a)
def willow(seed, h=5.4):
    """Ahuejote: the slim willow that holds the banks of the canals."""
    R = np.random.default_rng(seed); g = tube([(0, 0, -.2), (.03, 0, h * .3), (0, .02, h * .9)], [.17, .13, .05], P["bark"], 7, caps=False)
    c = blob([(R.uniform(-.1, .1), R.uniform(-.1, .1), h * q, .62 * k) for q, k in ((.3, .62), (.42, .95), (.55, 1.0), (.68, .88), (.8, .66), (.91, .42))], detail=.17, tris=380, smooth=2)
    c.grad(P["leaf_dark"], "#b5d977").puffy(k=.4).mottle(.1, .3, seed); return g + c.mat("leaf")
w.many("willow_a", willow(1), [(-6.4, 15.9, 2, .95), (-10.6, 16.2, 4, .95)])
w.many("willow_b", willow(4, 4.8), [(20.4, 14.0, 3, 1.05), (17.0, 15.2, 1, .95)])
jac = plants.tree(dict(P, bloom="#a78be8", bloom2="#d3c2ff", bloom_dark="#7357c0"), 6, 4.4, 1.75, "bloom", tris=760, lobes=8)
w.many("jacaranda", jac, [(-9.4, -4.4 + 1.6, 0, 1), (22.2, -7.6, 2, .95)]); w.circle(-9.4, -2.8, .4); w.circle(22.2, -7.6, .4)
w.many("round", plants.tree(P, 3, 3.5, 1.35), [(1.2, -17.8, 0, 1.1), (8.0, -17.0, 2, 1.2), (14.4, -15.0, 4, 1.1), (-21.6, 1.2, 1, .95), (-17.4, -12.0, 5, 1.15), (.9, -20.6, 3, 1)])
w.many("cypress", plants.cypress(P, 2, 4.6, .6), [(-1.7, -10.4, 0, 1), (-1.7, -13.4, 1, 1.08), (-13.2, -20.6, 2, 1.1), (-1.8, -20.4, 1, 1.05)])
w.many("palm", plants.palm(P, 2, 4.5, lean=.6), [(22.8, 6.0, .2, 1), (-12.4, 18.2, 2.4, 1), (12.6, 17.8, .4, 1), (-22.8, 9.8, 3, .95)])
for x, z in ((-6.4, 15.9), (-10.6, 16.2), (20.4, 14.0), (17.0, 15.2), (1.2, -17.8), (8, -17), (14.4, -15), (-21.6, 1.2), (-17.4, -12), (.9, -20.6), (-1.7, -10.4), (-1.7, -13.4), (22.8, 6), (-12.4, 18.2), (12.6, 17.8), (-22.8, 9.8)): w.circle(x, z, .32)
g = props.box(.2, .2, 2.7, P["wood"], .04); g += tube([(0, 0, 2.6), (1.7, 0, 2.9)], .08, P["wood"], 7); g += B.board("PIÑATA", .22, "#fffaf0", "#c21f6b", B.SUN).move(0, -.1, 1.5); w.put("bld_pinatapole", g, -14.6, 3.6); w.circle(-14.6, 3.6, .2)
w.put("dyn_pinata", B.pinata(), -13.0, 3.6, y=w.y(-14.6, 3.6) + 2.86); w.spot("pinata", -12.4, 5.0, (-13, 3.6))
w.many("agave", plants.agave(P, 1, .75), [(-15.4, -.6, 0, 1), (-21.4, -4.6, 1, 1.1), (15.6, -12.8 + 6.2, 2, .9)][:2])
w.many("patch_a", plants.patch(P, 1, .75, 11, colors=["#e8408f", "#ffffff", "#ffc93c"]), [(-8.0, 3.0 + 4.0, 0, .9), (8.6, 1.0, 1, 1), (-10.8, -6.8, 0, 1), (12.4, 1.2, 2, .9), (1.2, -7.6, 1, .8)])
pot = props.planter(P, .3, .42, "#2f6fd0", plants.bush(P, 3, .42, "bloom", tris=150)); w.many("pot", pot, [(1.0, -8.5, 0, 1), (5.9, -7.7, 1, 1), (-15.0, -.9 - 1.6, 0, 1)]); w.circle(1, -8.5, .35); w.circle(5.9, -7.7, .35); w.circle(-15.0, -2.5, .35)
avoid = [(x, -z, q) for x, z, q in ((-7.4, -15, 11), (4, -11.2, 4), (10, -10.4, 4), (15, -9.4, 4.6), (19.4, .2, 5), (-17.6, -3.2, 4), (-19.9, -7.4, 2), (0, 20, 6), (4.2, 16.9, 2.4), (-4.2, 16.9, 2.4), (8.3, 16, 2.2))]
w.many("tuft", plants.tuft(P, 1), [(x, -y, x * 7 % 6, 1 + (y * 3 % 1) * .5) for x, y in L.points(56, lambda p: np.minimum(L.turf(p), L.wet(p) - .6) - .5, 1.8, 5, avoid)])
w.many("rock", plants.rock(P, 1, .8, .7), [(-24.0, -1.0, 0, 1.1), (-23.2, .4, 2, .7), (23.4, -5.0, 1, 1.1), (-20.6, 13.4, 2, 1.0)])
lamps = [(-3.0, 7.6), (3.0, 7.6), (-8.0, -5.0), (6.9, -3.0), (-12.2, 2.2), (13.0, 2.2), (2.2, 17.9), (-2.2, 17.9)]
w.many("post", props.lamp_post(P, 2.6, "#22386e"), [(x, z, 0, 1) for x, z in lamps])
for x, z in lamps: w.circle(x, z, .2); w.lamp(x, w.y(x, z) + 2.4, z, 5.5)
w.lamp(sx, TOP + 2.8, -10.0, 7); w.lamp(9, 3.0, -7.6, 5); w.lamp(15, 3.0, -6.8, 5); w.lamp(16.2, 3, 2.4, 5); w.lamp(-15.4, 2.6, -.8, 4.5)
w.finish(stones=L.stones(P, 230, .98, size=(.24, .46)), rays=16 if FAST else 40,
         later=("bld_trajinera", "bld_bridge", "bld_atrio", "willow", "cypress", "post", "bld_elote", "bld_tamal", "bld_loteria", "bld_goal", "stool", "cafe_", "tuft", "patch", "rock", "agave", "pot", "bed_", "bench", "bougain", "dyn_pinata", "bld_pinata", "bld_kiln", "bld_grammar", "bld_patio"))
