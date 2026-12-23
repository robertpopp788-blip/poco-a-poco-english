"""Geography island: a proud little harbour town. One axis from the dock, over the compass, up to Presidents' Hall."""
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
from geo import light, mix
from palette import FIESTA as P
from solid import Solid
from letters import sign
import buildings as B

plan = json.loads((HERE / "plan.json").read_text())
w = Island("geo", P, plan["coast"], lawn=.72, sand=1.2)
L = w.land
Q = .84                                                               # quay
TOP = 1.86                                                            # terrace
FAST = "--fast" in sys.argv

# ---------- ground ----------
L.beach(-15, -17.5, 6, 4).beach(18, -16.5, 6, 3.6).beach(-24, -4, 7, 2.6)
w.path([(0, 13), (0, 7), (0, 3)], 4)
w.path([(0, 3), (0, -5)], 4.6)
w.path([(0, 3), (-6, 2.6), (-11, .6), (-15, -2)], 2.4)
w.path([(0, 3), (5.4, 2), (9.6, .4), (13.4, .3)], 2.4)
w.path([(-11.6, -5.6), (-6, -5.4), (0, -5), (6, -5.4), (11.6, -5.6)], 2.4)
w.path([(-11.6, -5.6), (-13, -3.6), (-15, -2)], 2)
w.path([(-15, -2), (-15.8, 2.4), (-16.2, 6.6), (-16.4, 11.4)], 2)
w.path([(11.6, -5.6), (12.2, -2), (13, .4)], 2)
w.path([(6, 13.8), (12, 12.6), (14.6, 8.4), (14.4, 3.6), (13.4, .4)], 2.2)
w.path([(-6, 13.8), (-10, 12.6), (-16.4, 11.8)], 2)
w.plaza(0, 3, 5.4)
w.plaza(13.6, .5, 2.7)
w.plaza(-15.2, -2.2, 2.7)
w.plaza(-16.8, 12.0, 1.9)
w.plaza(14.8, 9.4, 2.4)
L.flat(0, -3, 6.2, .72, 2).flat(-7, -10, 2.6, .72, 2).flat(7, -10, 2.6, .72, 2).flat(0, -9, 3, .72, 2).flat(0, 5.5, 5, .72, 2).flat(-18, 6.6, 5, .72, 2).flat(-18.6, -10, 3, .72, 2).flat(-17.8, -8.4, 2.6, .72, 2).flat(15.4, 5.4, 5, .74, 2).flat(0, -14.5, 10, .72, 3)

# ---------- terrace and Hall ----------
tw, td, sw, run = 25, 14, 7.6, 2.52
w.level([(-tw / 2, -7.2), (tw / 2, -7.2), (tw / 2, -7.2 - td), (-tw / 2, -7.2 - td)], TOP)
w.raw("ground_terrace", B.terrace(tw, td, TOP - .72, sw, run).geo().move(0, 7.2, .72))
w.put("bld_rail", B.terrace_rail(tw, td, 0, sw), 0, -7.2, y=TOP)
w.put("bld_hall", B.hall(), 0, -14.6, y=TOP)
w.box(0, -15.4, 13.4, 7.5); w.box(0, -10.6, 7.2, 1.4)
for k in (-1, 1):
    w.box(k * (sw / 2 + .28 + (tw - sw) / 4), -7.3, (tw - sw) / 2, .4)
    w.box(k * (tw / 2), -7.2 - td / 2, .4, td); w.box(k * (sw / 2 + .28), -7.2 + run / 2, .56, run)
w.box(0, -7.2 - td, tw, .5)
w.spot("pres", 0, -9.0, (0, -14))

# Presidents' Walk: six bronze heads on the garden side of the terrace wall
for i, x in enumerate((-10.6, -8.1, -5.6, 5.6, 8.1, 10.6)):
    w.put(f"bld_bust{i + 1}", B.bust(i), x, -6.75, y=.78); w.circle(x, -6.75, .48); w.spot(f"bust{i + 1}", x, -5.4, (x, -7))
w.spot("walk", -6.8, -5.0, (-6, -7))

# ---------- landmarks ----------
TX, TZ, TY = -19.8, 9.6, .8                                          # the flag tower, at the corner of the harbour
w.put("bld_flags", B.tower(), TX, TZ, TY, clear=2.3); w.circle(TX, TZ, 2.2); w.box(TX, TZ, 1.7, .8, TY, 0, 2.0)
w.door("flags", TX, TZ, TY, 3.7)
MX, MZ, MY = -18.0, -6.6, .6                                          # the museum of the sea
w.put("bld_museum", B.museum(), MX, MZ, MY, clear=4.4); w.box(MX, MZ, 8.9, 5.3, MY); w.box(MX, MZ, 3.3, 1.5, MY, 0, 3.1); w.box(MX, MZ, 1.4, .9, MY, -2.75, 3.65)
w.door("museum", MX, MZ, MY, 5.0)
w.put("bld_maps", B.map_house(), 16, -4.6, yaw=-.5, clear=4.2); w.circle(16, -4.6, 4.1); w.box(16, -4.6, 3.1, 1.6, -.5, 0, 4.3)
w.door("maps", 16, -4.6, -.5, 6.5)
w.put("bld_world", B.armillary(), 10.9, 1.9); w.circle(10.9, 1.9, .75); w.spot("world", 12.2, 2.4, (10.9, 1.9))
LX = 6.1                                                              # near enough to the axis that the flag, the quiz and the atlas behind them show from the dock
w.put("bld_looks", B.twin(False), -LX, 9.6, clear=2.2); w.put("bld_looks2", B.twin(True), LX, 9.6, clear=2.2)
for k in (-1, 1): w.box(k * LX, 9.6, 4, 4)
w.spot("looks", -5.2, 12.6, (-LX, 9.6)); w.spot("looks2", 5.2, 12.6, (LX, 9.6))

# ---------- the town ----------
Y, T, V, C, O = P["wall5"], P["wall4"], "#d9c9f5", P["wall3"], P["wall2"]
def row(name, x, z, yaw, hs):
    total = sum(h["w"] for h in hs); at = -total / 2
    for i, h in enumerate(hs):
        ox = at + h["w"] / 2; at += h["w"]; oz = h.pop("oz", 0)
        g = B.house(d=3.4, **h)
        w.put(f"bld_{name}{i}", g, x + ox * cos(yaw) + oz * sin(yaw), z - ox * sin(yaw) + oz * cos(yaw), yaw)
        w.box(x, z, h["w"], 3.4, yaw, ox, oz)
row("east", 18.8, -11.6, -.95, [
    dict(w=2.8, h=4.1, wall=V, roof=P["roof5"], seed=3, front=True, dcol=P["roof4"]),
    dict(w=3.1, h=3.3, wall="#fff1d6", roof=P["roof"], seed=4, shop=("#ffc300", "#fff6e0"), oz=.2)])

# ---------- market, stage, harbour ----------
gl = B.globe_small(.24)
w.put("bld_fold", B.stall(("#2f63d6", "#fff6e0"), [B.scrolls(), gl], name="MAPS"), 17.4, 11.4, -.62); w.box(17.4, 11.4, 2.5, 1.5, -.62); w.door("fold", 17.4, 11.4, -.62, 1.9)
w.put("bld_zest", B.stall(("#f27a2c", "#ffe08a"), [B.spices(), B.spices()], name="SPICES"), 18.4, 7.4, -1.15); w.box(18.4, 7.4, 2.5, 1.5, -1.15); w.door("zest", 18.4, 7.4, -1.15, 1.9)
w.put("bld_twill", B.stall(("#e4007c", "#ffd3e2"), [B.postcards(), B.postcards(1)], name="SOUVENIRS"), 13.6, 13.7, -.12); w.box(13.6, 13.7, 2.5, 1.5, -.12); w.spot("twill", 14.2, 11.9, (13.6, 13.7))
w.put("bld_quiz", B.stage(), -8.2, -.6, .42, clear=2.1); w.circle(-8.2, -.6, 2.0)
for k, c in ((-1, "#e8383f"), (1, "#e8383f")): w.put(f"dyn_buzz{1 if k < 0 else 2}", B.buzzer(c), -8.2 + k * .82 * cos(.42) - .05 * sin(.42), -.6 - k * .82 * sin(.42) - .05 * cos(.42), .42, y=w.y(-8.2, -.6) + 1.19)
w.spot("quiz", -6.6, 2.4, (-8.2, -.6))
w.put("bld_pop", B.popcorn(), 7.6, 4.9, -.5); w.circle(7.6, 4.9, .62); w.spot("pop", 6.5, 5.9, (7.6, 4.9))
w.put("bld_signs", B.signpost(((1, "#22408f", "PARIS", "3,830 miles"), (-1, "#b8005f", "HONOLULU", "4,830 miles"), (1, "#00705f", "CAIRO", "5,810 miles"), (-1, "#a8460f", "JUNEAU", "2,830 miles"))), 3.6, -1.6); w.circle(3.6, -1.6, .2); w.spot("signs", 3.2, -.4, (3.6, -1.6))
pole = Solid("bld_flagpole"); pole.cyl(0, 0, 0, .5, .22, "#fff6e0", 16, b=.05); pole.cyl(0, .22, 0, .34, .16, "#ffc53d", 16, b=.04); pole.tube([(0, .3, 0), (0, 5.6, 0)], .07, "#fffaf0", 10, .045, kind="gloss"); pole.ball(0, 5.68, 0, .13, "#ffc53d", 12, 7, kind="gloss")
w.put("bld_flagpole", pole.geo() + B.two_lines("FLAG OF", "THE DAY", .2).move(0, -.07, 1.1), -10.1, 5.4); w.circle(-10.1, 5.4, .5)
w.put("dyn_balloon", B.balloon(), 20.3, 2.6, .3); w.circle(20.3, 2.6, .95); w.spot("balloon", 18.4, 2.6, (20.3, 2.6))

quay = Solid("quay"); qx = 9.6
quay.prism([(-qx, 12.7), (qx, 12.7), (qx, 17.7), (-qx, 17.7)], -.75, Q, light(B.STONE, .15), mix(B.STONE, "#d98d7c", .3), b=.05)
quay.prism([(-qx - .06, 17.1), (qx + .06, 17.1), (qx + .06, 17.8), (-qx - .06, 17.8)], Q - .1, Q + .045, "#fffaf0", "#fffaf0", b=.03)
for i in range(16):                                                   # big flagstones, a breath lighter and darker
    for j in range(4):
        c = (light(B.STONE, .4), light(B.STONE, .05), mix(B.STONE, "#f0b48c", .22))[(i * 5 + j * 7 + i * j) % 3]
        x0, z0 = -qx + .12 + i * 1.185, 12.84 + j * 1.05; quay.prism([(x0, z0), (x0 + 1.12, z0), (x0 + 1.12, z0 + .99), (x0, z0 + .99)], Q - .01, Q + .022, c, c)
quay.write("GEOGRAPHY ISLAND", -5.6, .12, 17.83, .42, B.NAVY)
w.raw("ground_dock_quay", quay)
dock = props.dock(P, 2.6, 7.6, 1.5, seed=3); w.s.add("ground_dock", dock, 0, -17.6, Q + .03)
w.level([(-qx, 12.7), (qx, 12.7), (qx, 17.8), (-qx, 17.8)], Q)
w.many("bollard", B.bollard(), [(x, 17.3, 0, 1) for x in (-8.6, -5.2, -2.2, 2.2, 5.2, 8.6)])
for x in (-8.6, -5.2, -2.2, 2.2, 5.2, 8.6): w.circle(x, 17.3, .22)
w.put("bld_knot", props.barrel(P), 8.4, 14.2, y=Q); w.put("bld_knot2", props.crate(P, .7, .42, "#ff9a2e"), 7.6, 14.0, .3, y=Q); w.circle(8.2, 14.1, .7); w.spot("knot", 6.9, 15.2, (8.2, 14.2))
w.spot("dock", 0, 16.0, (0, 10)); w.spot("boat", 0, 23.6, (4, 23)); w.spot("photo", 2.6, 6.2, (0, -10)); w.spot("waltz", -4.4, 5.2, (0, 3))
w.spot("spawn", 0, 9.4, (0, 0)); w.spot("guide", -2.0, 7.4, (0, 12)); w.spot("kayak", -12.6, 15.2, (-14, 18)); w.spot("bike", -10.4, 9.4, (-12, 8)); w.spot("fishing", -17.4, 14.2, (-19, 18)); w.spot("flagpole", -11.1, 4.4, (-10.1, 5.4))
w.raw("ground_compass", B.compass().geo().move(0, -3, .735))

# ---------- trees and flowers: few, on purpose ----------
pal = [plants.palm(P, s, h=h, lean=l) for s, h, l in ((1, 4.7, .5), (2, 4.1, .8))]
w.many("palm_a", pal[0], [(11.0, 15.4, .6, 1), (-22.4, 5.4, 2.9, 1.05), (22.4, 6.6, .2, 1)])
w.many("palm_b", pal[1], [(-14.9, 15.5, 1.6, 1.1), (22.2, -2.2, .4, 1.1), (-22.8, .2, 3, 1)])
rnd = [plants.tree(P, 3, 3.6, 1.35, lobes=7), plants.tree(P, 8, 3.2, 1.25, "gold")]
blo = plants.tree(P, 5, 3.5, 1.35, "bloom")
w.many("bloom", blo, [(-9.4, -9.6, 0, 1), (9.4, -9.6, 2.2, 1)])
w.many("round", rnd[0], [(-9.8, -14.2, 0, 1.15), (9.8, -14.4, 1.8, 1.15), (-9.6, -18.4, 3, 1.2), (9.6, -18.6, 4, 1.2), (-20.8, 1.6, 2, .95), (8.4, -2.4, 1, .95), (-19.6, -12.0, 5, 1.05), (21.0, -7.0, 5, .9)])
w.many("pine", plants.pine(P, 2, 4.6, 1.25), [(-6, -22, 0, 1), (-2, -22.6, 1, 1.15), (2.6, -22.4, 2, 1.05), (6.4, -21.8, 3, 1.1), (-14.6, -16.8, 1, 1.0), (14.4, -17.4, 2, 1.0)])
for x, z, r in ((11, 15.4, .3), (-22.4, 5.4, .3), (22.4, 6.6, .3), (-14.9, 15.5, .3), (22.2, -2.2, .3), (-22.8, .2, .3), (-9.4, -9.6, .35), (9.4, -9.6, .35), (-9.8, -14.2, .35), (9.8, -14.4, .35), (-9.6, -18.4, .35), (9.6, -18.6, .35),
                (-20.8, 1.6, .35), (8.4, -2.4, .35), (-19.6, -12, .35), (21, -7, .35)): w.circle(x, z, r)
beds = plants.patch(P, 1, .75, 12, colors=["#ff3f8e", "#ffc300", "#ffffff"]); beds2 = plants.patch(P, 2, .7, 11, colors=["#ff7a1a", "#ffc300", "#ff3f8e"])
w.many("bed_a", beds, [(-9.4, 7.4, 0, 1), (9.3, 7.2, 1, 1), (-11.6, -8.3, 0, 1), (11.6, -8.3, 0, 1), (-19.4, 4.6, 0, 1), (3.6, 9.0, 2, .7)])
w.many("bed_b", beds2, [(-3.6, 9.0, 0, .7), (12.8, -8.0, 0, 1), (19.8, -1.0, 0, 1.1), (-12.0, 3.0, 1, 1), (-5.6, -2.6, 1, .9), (6.0, -2.9, 0, .9)])
avoid = [(x, -z, r + .5) for x, z, r in ((0, -14, 14), (TX, TZ, 2.4), (16, -4.6, 5), (-LX, 9.6, 3), (LX, 9.6, 3), (-8.2, -.6, 2.2), (17.4, 11.4, 1.5), (18.4, 7.4, 1.5), (13.6, 13.7, 1.5), (MX, MZ, 5.6), (18.8, -11.6, 4.5), (-7, 15.4, 3.4), (-2, 15.4, 3.4), (3, 15.4, 3.4), (8, 15.4, 3.4))]
grass = L.points(70, lambda p: L.turf(p) - .5, 1.7, 5, avoid)
w.many("tuft", plants.tuft(P, 1), [(x, -y, x * 7 % 6, 1 + (y * 3 % 1) * .5) for x, y in grass])
w.many("rock", plants.rock(P, 1, .8, .7), [(-24.4, 6.6, 0, 1.2), (-23.6, 7.8, 2, .7), (23.8, 8.6, 1, 1.1), (21.6, -11.4, 2, 1.2), (-19.8, -14.2, 4, 1.1), (3.4, -23.2, 1, 1.2)])

lp = props.lamp_post(P, 2.5)
lamps = [(-3.3, 12.0), (3.3, 12.0), (-4.6, -3.3), (4.6, -3.3), (-12.2, -.9), (9.4, 2.6), (12.4, 10.4)]
w.many("post", lp, [(x, z, 0, 1) for x, z in lamps])
for x, z in lamps: w.circle(x, z, .2); w.lamp(x, w.y(x, z) + 2.3, z, 5.5)
w.lamp(0, 4.4, -8.2, 7); w.lamp(TX + 1.7, 2.6, TZ + 1.9, 4.5); w.lamp(MX + 2.2, 3.0, MZ + 3.6, 5.5); w.lamp(13.8, 3.2, -.4, 5)
w.many("bench", props.bench(P, 1.6), [(-3.6, -.9, -2.4 + pi, 1), (-4.9, 6.2, .9, 1)][:1])

w.shot(0, 3, 10, dist=25, pitch=24, lift=2.4); w.shot(0, 3, 3.4, dist=20, pitch=22, lift=2.2)
w.finish(stones=L.stones(P, 190, 1.05, size=(.22, .44)), rays=16 if FAST else 40,
         later=("bld_world", "bld_rail", "bld_signs", "bld_quiz", "dyn_buzz", "pine", "post", "bollard", "bld_east", "bld_fold", "bld_zest", "bld_twill", "bld_pop", "bld_bust", "bld_knot", "tuft", "bed_", "rock", "bench"))
