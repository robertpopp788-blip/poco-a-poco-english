"""Furniture for the cottage. Each stands on z = 0 (or hangs: centre at 0, its back against y = 0) and faces -y."""
from math import cos, pi, sin, tau

import numpy as np

from geo import *
from outdoor import fishes, heart
from palette import COZY as p
from parts import *
from plants import *
from props import *

W, W2, T, CREAM = p["wood"], p["wood2"], p["trim"], "#fff3e0"


def soft(w, d, h, c, r=.1): return box(w, d, h, c, r).grad(dark(c, .1), light(c, .12), 0, h)


def bed(quilt, dots, head, shape):
    g = box(1.7, 2.2, .3, W, .05).move(0, 0, .1)
    for x in (-.72, .72):
        for y in (-.98, .98): g += ball(.09, W2, 8).move(x, y, .08)
    g += soft(1.58, 2.06, .26, CREAM, .1).move(0, 0, .36) + shape.move(0, 1.06)
    q = box(1.72, 1.5, .3, quilt, .12).grad(dark(quilt, .12), light(quilt, .15), 0, .3).move(0, -.32, .4) + box(1.74, .3, .32, light(quilt, .6), .12).move(0, .44, .41)
    g += q
    for i in range(5):
        for j in range(4): g += dots((i * 7 + j * 3) % 5).move(-.66 + .33 * i, -.92 + .32 * j + .16 * (i % 2), .702)
    for x in (-.38, .38): g += soft(.62, .42, .2, "#ffffff", .09).turn(x=.25).move(x, .78, .6)
    return g


def i_bed():
    def berry(i): return ball(.05, "#ff6f8d", 7, squash=.6) + panel(circle(.025, 5), .01, p["leaf"], r=0).turn(x=-pi / 2).move(0, .04, .03)
    h = panel(arch(1.74, 1.3, 12, rise=.5), .14, p["roof"], r=.05, both=True) + panel(arch(1.4, 1.02, 12, rise=.4), .17, light(p["roof"], .35), r=.02).move(0, -.0, .1) + slab(heart(.24), .03, CREAM, r=.01).turn(x=pi / 2).move(0, -.09, .88)
    return bed("#ff9db2", berry, p["roof"], h)
def i_skybed():
    def dot(i): return (ball(.05, "#ffffff", 7, squash=.5) + ball(.035, "#ffffff", 6, squash=.5).move(.05, 0)) if i % 2 else slab(star(.05), .012, p["gold"], r=0)
    h = blob([(-.6, 0, .72, .3), (-.22, 0, .95, .38), (.25, 0, .92, .38), (.62, 0, .7, .3), (0, 0, .55, .45), (-.5, 0, .4, .32), (.5, 0, .4, .32)], "#ffffff", detail=.07, tris=420).scale(1, .4, 1)
    return bed("#a9c8f5", dot, p["roof5"], h)
def star(r, n=5): return [((r if i % 2 == 0 else r * .45) * sin(tau * i / (2 * n)), (r if i % 2 == 0 else r * .45) * cos(tau * i / (2 * n))) for i in range(2 * n)][::-1]


def seat(w, c, cush, n):
    g = soft(w, .92, .34, c, .1).move(0, 0, .14) + soft(w, .3, .95, c, .13).move(0, .34, .16)
    for s in (-1, 1): g += soft(.26, .92, .58, c, .12).move(s * (w / 2 - .06), 0, .14) + ball(.05, W2, 7).move(s * (w / 2 - .16), -.36, .06) + ball(.05, W2, 7).move(s * (w / 2 - .16), .36, .06)
    k = (w - .42) / n
    for i in range(n): x = -(w - .42) / 2 + k * (i + .5); g += soft(k - .02, .66, .2, light(c, .25), .08).move(x, -.08, .45) + soft(k - .04, .18, .5, light(c, .2), .08).turn(x=-.12).move(x, .2, .62)
    return g + soft(.36, .14, .36, cush, .07).turn(x=-.25, y=.12).move(w / 2 - .5, .04, .66)
def i_sofa(): return seat(2.2, "#8fd3bd", p["cloth"], 2)
def i_armchair(): return seat(1.24, "#f3a3b4", p["gold"], 1)
def i_beanbag():
    c = "#a893ea"; o = lambda r, x, y, z, *k: ball(r, c, 18, 11).move(0, 0, -r).scale(*k).move(x, y, z)
    g = join(o(.5, 0, -.05, .24, 1, 1, .5), o(.44, 0, .2, .46, 1, .62, .86), o(.2, .36, .0, .34, 1, 1.5, .8), o(.2, -.36, .0, .34, 1, 1.5, .8)).grad(dark(c, .16), light(c, .18), 0, .8)
    return g + ball(.05, p["gold"], 8).scale(1, 1, .6).move(0, .2, .82) + flower("#ffffff", .1, h=0).turn(x=pi / 2 - .25).move(.0, -.12, .6)


def i_table():
    g = table(p, .56, .62, cloth=p["cloth"]); z = .66
    pot = lathe([(.08, 0), (.14, .05), (.13, .14), (.06, .19), (0, .2)], CREAM, 14, soft=60) + ball(.025, p["gold"], 6).move(0, 0, .21) + tube([(.12, 0, .07), (.19, 0, .12), (.22, 0, .18)], [.03, .022, .018], CREAM, 6) + ring(.05, .014, CREAM, 10, 5).turn(x=pi / 2).move(-.16, 0, .1)
    cup = lathe([(.03, 0), (.06, .04), (.065, .08), (.055, .08), (.04, .03)], CREAM, 10) + slab(circle(.1, 12), .012, p["roof5"], r=0)
    return g + pot.move(.02, .1, z) + cup.copy().move(-.26, -.12, z) + cup.move(.27, -.16, z)


def i_bookshelf():
    g = box(1.5, .06, 1.9, W2, .02).move(0, .17)
    for x in (-.76, .76): g += box(.08, .42, 1.96, W, .02).move(x, 0)
    for z in (.02, .5, .98, 1.46, 1.92): g += box(1.56, .42, .06, W, .02).move(0, 0, z)
    R = np.random.default_rng(3); cs = [p["cloth"], p["roof3"], p["roof5"], p["gold"], p["roof2"], p["roof4"], CREAM]
    for r, z in enumerate((.56, 1.04, 1.52)):
        x = -.68
        while x < (.2 if r == 1 else .62):
            w = R.uniform(.06, .1); h = R.uniform(.26, .36); c = cs[int(R.integers(7))]
            g += box(w - .008, .26, h, c, .012).move(x + w / 2, -.03, z) + box(w, .264, .03, light(c, .5), 0).move(x + w / 2, -.03, z + h * .7); x += w + .006
    g += planter(p, .11, .15, p["roof4"]).move(.45, -.02, 1.04) + ball(.13, p["leaf"], 8).mat("leaf").move(.45, -.02, 1.27) + ball(.12, p["roof3"], 9).move(-.4, 0, .2) + box(.4, .28, .26, p["cloth2"], .03).move(.35, 0, .08)
    return g


def i_plantpot():
    g = planter(p, .28, .36, p["roof4"]); R = np.random.default_rng(1)
    for i in range(13):
        a = i * 2.4; t = i / 13; g += leaf(.62 - .1 * t, .15, [p["leaf"], p["leaf2"]][i % 2], droop=.5).turn(y=-.5 - .6 * t).turn(z=a).move(cos(a) * .04, sin(a) * .04, .36)
    return g


def i_floorlamp():
    return lathe([(.24, 0), (.25, .04), (.06, .08)], W2, 14) + cyl(.025, 1.35, W2, 7).move(0, 0, .06) + lathe([(.3, 1.28), (.2, 1.66), (.17, 1.66), (.27, 1.29)], p["glass"], 16, soft=30, close=False).mat("glow") + ring(.3, .02, p["gold"], 16, 5).move(0, 0, 1.28) + ball(.035, p["gold"], 6).move(0, 0, 1.7)


def i_desk():
    g = box(1.9, .85, .07, W, .025).move(0, 0, .74)
    for s in (-1, 1): g += box(.5, .72, .72, light(W, .15), .04).move(s * .66, 0, .02) if s > 0 else box(.08, .74, .74, light(W, .15), .03).move(s * .85, 0)
    for z in (.1, .33, .55): g += box(.42, .03, .17, light(W, .45), .02).move(.66, -.37, z) + ball(.025, p["gold"], 6).move(.66, -.4, z + .085)
    g += box(.62, .46, .012, "#ffffff", 0).turn(z=.1).move(-.2, -.06, .81) + slab(heart(.08), .006, p["cloth"], r=0).turn(z=.1).move(-.24, -.04, .823) + slab(circle(.05, 10), .006, p["roof5"], r=0).move(-.06, -.12, .823)
    g += lathe([(.06, 0), (.065, .14), (.055, .14), (.05, .02)], p["roof2"], 10).move(.36, .22, .81)
    for i, c in enumerate((p["cloth"], p["gold"], p["roof3"], p["roof5"])): g += tube([(0, 0, 0), (.02 * (i - 1.5), .015 * (i % 2), .24)], .013, c, 5).move(.36 + .02 * (i - 1.5), .22, .84)
    g += tube([(-.75, .28, .81), (-.75, .28, 1.12), (-.6, .15, 1.26)], .02, p["ink"], 6) + lathe([(.12, -.05), (.05, .07), (0, .09)], p["roof"], 10, close=False).turn(y=-.5).move(-.58, .13, 1.24)
    return g + stool(p, p["cloth"]).move(-.15, -.68)


def i_rug():
    g = slab(circle(1.25, 40), .03, "#e8708e", r=.012) + slab(circle(1.12, 38), .034, "#fff0e4", r=0) + slab(circle(1.06, 38), .038, "#f08aa4", r=0)
    for i in range(24): a = tau * i / 24; g += slab(rounded(.14, .045, .02, 2), .006, "#fff0e4", r=0).turn(z=a + pi / 2).move(cos(a) * .92, sin(a) * .92, .037)
    for i in range(8): g += slab(circle(.2, 12, .4, 0, ry=.11), .006, "#fffaf4", r=0).turn(z=tau * i / 8).move(0, 0, .037 + .0008 * i)
    return g + slab(circle(.17, 18), .012, p["gold"], r=.004).move(0, 0, .04)
def i_pondrug():
    g = slab(circle(1.5, 32, ry=1.2), .025, p["roof3"], r=.01) + slab(circle(1.36, 30, ry=1.06), .032, light(p["water"], .25), r=.005)
    for x, y, r, b in ((.55, .3, .4, 1), (-.6, -.3, .34, 0), (-.35, .5, .24, 1)):
        o = [(0, 0)] + [(cos(a) * r, sin(a) * r) for a in np.linspace(.35, tau - .1, 14)]; g += slab(o, .038, p["leaf"], r=.004).move(x, y)
        if b: g += slab(flower_outline(r * .55, 7, 3), .044, p["bloom2"], r=.004).move(x, y) + slab(circle(r * .16, 8), .048, p["gold"], r=0).move(x, y)
    return g


def frame(w, h, c): return box(w, .06, h, c, .025).move(0, -.03, -h / 2) + box(w - .16, .07, h - .16, "#fffaf2", .01).move(0, -.032, -h / 2 + .08)
def i_picture():
    g = frame(1.3, .95, W); f = lambda o, d, c: panel(o, .01, c, r=0).move(0, -.064 - d)
    g += f(rounded(1.02, .67, .02, 2), 0, "#bfe4f0") + f(circle(.09, 14, .3, .16), .003, p["gold"]) + f([(-.51, -.2), (.12, -.2), (-.2, .2)], .004, p["roof2"]) + f([(-.2, -.2), (.51, -.2), (.2, .1)], .006, p["roof5"]) + f([(-.51, -.335), (.51, -.335), (.51, -.16), (.2, -.12), (-.1, -.2), (-.51, -.13)], .008, p["grass2"])
    return g + f([(-.2, .2), (-.28, .1), (-.2, .06), (-.13, .11)][::1], .007, "#ffffff")
def i_portrait_flower():
    g = frame(.8, 1.0, p["gold"]) + panel(rounded(.54, .74, .02, 2), .01, "#ffe6ec", r=0).move(0, -.064)
    return g + box(.03, .012, .34, p["stem"], 0).move(0, -.078, -.33) + (slab(flower_outline(.18, 6, 5), .012, p["cloth"], r=0) + slab(circle(.07, 10), .018, p["gold"], r=0)).turn(x=pi / 2).move(0, -.066, .12)
def i_clock():
    g = cyl(.46, .1, p["roof3"], 28, bevel=.03).turn(x=pi / 2) + cyl(.37, .03, CREAM, 26, bevel=0).turn(x=pi / 2).move(0, -.085) + ring(.385, .025, dark(p["roof3"], .12), 28, 6).turn(x=pi / 2).move(0, -.1)
    for i in range(12): a = tau * i / 12; g += ball(.02 if i % 3 else .034, W2, 7, squash=.5).turn(x=pi / 2).move(cos(a) * .3, -.115, sin(a) * .3)
    return g + tube([(0, -.13, 0), (.0, -.13, .25)], .016, p["ink"], 5) + tube([(0, -.135, 0), (.16, -.135, .09)], .02, p["ink"], 5) + ball(.035, p["accent"], 9).move(0, -.14, -.035)
def sum_(gs): return join(*gs)


def i_fridge():
    c = "#a5dccb"; g = soft(1.05, .85, 1.95, c, .14).move(0, 0, .06)
    g += box(1.0, .03, .02, dark(c, .25), 0).move(0, -.425, 1.32) + box(.05, .06, .34, T, .02).move(-.38, -.45, 1.42) + box(.05, .06, .5, T, .02).move(-.38, -.45, .7)
    for x, z, k, col in ((.2, 1.7, 0, p["cloth"]), (.05, 1.02, 1, p["gold"]), (.32, .9, 0, p["roof2"])): g += slab(star(.07) if k else heart(.07), .02, col, r=0).turn(x=pi / 2).move(x, -.42, z)
    return g + box(.22, .01, .28, "#ffffff", 0).turn(y=.06).move(.22, -.43, 1.08) + ball(.06, p["ink"], 6).move(-.36, -.25, .04) + ball(.06, p["ink"], 6).move(.36, -.25, .04)
def i_stove():
    g = soft(1.15, .85, .92, CREAM, .08).move(0, 0, .04) + box(1.18, .88, .06, p["roof"], .02).move(0, 0, .94) + box(1.15, .1, .34, CREAM, .04).move(0, .38, .98)
    g += box(.8, .03, .48, p["roof"], .06).move(0, -.425, .2) + panel(rounded(.56, .26, .06, 3, 0, .42), .04, p["glass"], r=.01).mat("glow").move(0, -.43) + tube([(-.32, -.48, .74), (.32, -.48, .74)], .02, p["metal"], 6)
    for i in range(4): g += cyl(.04, .04, p["roof"], 8).turn(x=pi / 2).move(-.33 + .22 * i, -.42, .84)
    for x, y in ((-.28, -.15), (.28, -.15), (-.28, .18), (.28, .18)): g += ring(.13, .018, p["ink"], 14, 5).move(x, y, 1.0)
    pot = lathe([(.17, 0), (.18, .18), (.19, .2)], p["roof5"], 14) + lathe([(.19, .2), (.1, .26), (0, .27)], p["roof5"], 14) + ball(.03, p["gold"], 6).move(0, 0, .29)
    return g + pot.move(-.28, .12, 1.01)
def i_aquarium():
    g = box(1.45, .62, .62, light(W, .1), .05) + box(1.49, .66, .05, W2, .02).move(0, 0, .6)
    for x in (-.36, .36): g += box(.62, .03, .46, light(W, .4), .03).move(x, -.31, .08) + ball(.03, p["gold"], 6).move(x * .3, -.34, .34)
    g += box(1.36, .54, .74, "#a7e3ea", .05).move(0, 0, .65).mat("gloss") + box(1.4, .58, .07, W2, .02).move(0, 0, 1.38) + box(1.3, .545, .08, p["sand"], .02).move(0, -.003, .66)
    return g + fishes().scale(1.45, 1, 1.35).move(0, -.065, .02)
def i_dresser():
    c = "#ffc4a3"; g = soft(1.6, .62, .95, c, .06).move(0, 0, .08) + box(1.68, .68, .06, light(c, .35), .025).move(0, 0, 1.02)
    for x in (-.4, .4):
        for z in (.14, .43, .72): g += box(.72, .03, .25, light(c, .4), .03).move(x, -.31, z) + ball(.032, p["gold"], 6).move(x, -.34, z + .125)
    for x in (-.68, .68): g += cyl(.05, .1, W2, 7).move(x, -.2) + cyl(.05, .1, W2, 7).move(x, .2)
    g += (cyl(.36, .06, p["gold"], 22).turn(x=pi / 2) + cyl(.3, .02, p["pane"], 20, bevel=0).turn(x=pi / 2).move(0, -.06).mat("gloss")).move(0, .2, 1.46)
    return g + planter(p, .08, .12, p["roof2"]).move(-.55, 0, 1.08) + bunch().move(-.55, 0, 1.18) + box(.24, .16, .1, p["cloth"], .03).move(.5, 0, 1.08)
def bunch():
    g = Geo()
    for i in range(5): a = i * 2.4; g += flower(p["petals"][i], .075, h=.16).turn(x=.25).turn(z=a).move(cos(a) * .03, sin(a) * .03)
    return g
def i_toybox():
    g = box(1.15, .68, .56, p["roof5"], .05).grad(dark(p["roof5"], .12), light(p["roof5"], .15), 0, .56) + box(1.2, .72, .07, W, .02).move(0, 0, .02) + slab(star(.17), .03, p["gold"], r=.01).turn(x=pi / 2).move(0, -.34, .32)
    g += box(1.02, .55, .04, p["ink"], .01).move(0, 0, .54) + (box(1.2, .06, .7, light(p["roof5"], .15), .03).turn(x=-.28)).move(0, .36, .56)
    g += ball(.17, p["cloth"], 12).move(-.3, -.02, .66) + box(.2, .2, .2, p["gold"], .03).turn(z=.4, y=.2).move(.05, -.08, .58) + (blob([(0, 0, .12, .12), (0, -.02, .3, .1)], "#d9a57e", detail=.045, tris=200) + ball(.035, "#d9a57e", 6).move(-.07, 0, .39) + ball(.035, "#d9a57e", 6).move(.07, 0, .39) + ball(.012, p["ink"], 5).move(-.035, -.11, .32) + ball(.012, p["ink"], 5).move(.035, -.11, .32)).move(.34, .02, .55)
    return g


def i_counter():
    """The kitchen: a counter with a sink, a stove top and the cookbook. It finds its own free wall."""
    c = CREAM; g = soft(2.2, .8, .84, c, .05).move(0, 0, .06) + box(2.1, .7, .08, W2, .02) + box(2.3, .9, .08, W, .03).move(0, -.02, .9)
    for i in range(4): x = -.81 + .54 * i; g += box(.48, .03, .62, light(p["roof3"], .35), .04).move(x, -.4, .16) + ball(.028, p["gold"], 6).move(x + (.16 if i % 2 == 0 else -.16), -.43, .6)
    g += box(.62, .46, .012, p["metal"], .0).move(-.62, -.02, .978) + box(.52, .36, .012, dark(p["metal"], .3), 0).move(-.62, -.02, .984) + tube([(-.62, .3, .97), (-.62, .3, 1.24), (-.62, .12, 1.28), (-.62, .06, 1.2)], .025, p["metal"], 6)
    g += ring(.13, .02, p["ink"], 14, 5).move(.62, .1, .99) + (lathe([(.17, 0), (.18, .16), (.16, .16), (.15, .02)], p["roof"], 14) + cyl(.155, .01, "#ffb46b", 12, bevel=0).move(0, 0, .13) + tube([(.18, 0, .12), (.42, 0, .15)], .02, W2, 6)).move(.62, .1, 1.0)
    book = box(.46, .32, .03, p["accent"], .01) + sheet([[(-.21, y, .05), (-.1, y, .085), (0, y, .05), (.1, y, .085), (.21, y, .05)] for y in (.14, -.14)], "#fffaf0", two=True)
    return g + book.turn(x=.0, z=-.15).move(.05, -.14, .98) + lathe([(.07, 0), (.08, .16), (.07, .18), (.075, .2)], p["roof5"], 10).move(1.0, .22, .98) + tube([(1.0, .22, 1.1), (1.04, .22, 1.34)], .014, W, 5) + tube([(.98, .22, 1.1), (.95, .24, 1.32)], .014, W, 5)


FURNITURE = {k[2:]: v for k, v in dict(globals()).items() if k.startswith("i_")}
