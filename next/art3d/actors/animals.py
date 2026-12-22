"""The three island guides, the English village and the Geography village."""
import math
import numpy as np
from toon import TAU, mix, spline, rot
from parts import *
from clothes import *
from species import critter, fan
from people import sockets


def limbs(t, sleeve=None, cut=1, shoe=None, sole=None, r=(.066, .06, .056), trouser=None, boot=0, cuff=None, foot=(.08, .118, .058), wing=False):
    w = t.w
    for s in S:
        sh, el, wr = (.19 * w, .66), (.19 * w + .075, .53), (.19 * w + .11, .425)
        a, f = "arm" + SIDE[s], "fore" + SIDE[s]
        t.J[a], t.J[f] = np.array([s * sh[0], 0, sh[1]]), np.array([s * el[0], 0, el[1]])
        if wing:
            t.tube([(s * sh[0] * .8, 0, .67), (s * el[0], 0, .54), (s * (wr[0] + .02), .0, .36)], [.06, .085, .03], sleeve or t.coat, a, seg=9, steps=7, flat_y=.5,
                   zone="dress" if sleeve else "skin", bands=None if sleeve else [(.62, t.coat), (1, t.dark)])
            if sleeve:
                t.tube([(s * (wr[0] + .004), 0, .4), (s * (wr[0] + .03), 0, .31)], [.045, .02], t.coat, a, seg=8, steps=3, flat_y=.5)
        else:
            limb(t, s, t.coat, t.paw, sleeve=sleeve, cut=cut, r=r, sho=sh, elb=el, wri=wr, cuff=cuff, zone="dress" if sleeve else "skin")
        x = .1 * w
        t.J["leg" + SIDE[s]] = np.array([s * x, 0, .34])
        leg(t, s, trouser or t.coat, x=x, shoe=shoe or t.paw, sole=sole, boot=boot, foot=foot)


def body(t, belly=.03, col=None, front=None):
    """A bare, furry body."""
    w = t.w
    t.lathe([(.1, .2), (.2 * w, .23), (.235 * w + belly, .33), (.225 * w + belly * .8, .46), (.19 * w, .6), (.15 * w, .71), (.1, .745)], col or t.coat,
            "chest", seg=20, steps=10, sy=.93, weights=split())
    if front:
        prof = spline([(.2 * w, .23), (.235 * w + belly, .33), (.225 * w + belly * .8, .46), (.19 * w, .6), (.15 * w, .71)], 20)
        at = lambda z: float(np.interp(z, prof[:, 1], prof[:, 0]))
        lo, hi = .245, .62
        zs = [lo + (hi - lo) * (1 - math.cos(math.pi * i / 8)) / 2 for i in range(9)]
        sheet(t, [(z, at(z) + .007) for z in zs], lambda z: max(.02, .82 * math.sqrt(max(0, 1 - ((z - (lo + hi) / 2) / (hi - lo) * 2) ** 2))), front, .93, split())


def fist(t, s=-1):
    """Where the hand holds things (the right one by default)."""
    return np.array([s * (.19 * t.w + .118), -.03, .39])


def finish(t, **k):
    return sockets(t, back=(0, .19 * t.w, .56), neck_s=t.w, **k)


# ---------- the guides ----------
def guide_bunny():
    """The bunny in the polka-dot scarf, with her bag of letters."""
    t = critter("guide_bunny", "hare", "#ffe6d3", light=WHITE, dark="#ffc9b4", iris="#8a4a4a", lash=True)
    body(t, .035, front=WHITE)
    limbs(t, foot=(.088, .135, .06))
    scarf(t, "#d8447c", dots=WHITE, r=.06)
    satchel(t, "#f0b04d", "#e2953a", side=1, strap="#c97f35", paper=WHITE)
    flower(t, (.235, -.15, 1.31), .085, "#ff9ec1", "head", SUN, r3=(.3, 0, .8))
    return finish(t)


def guide_parrot():
    """The parrot captain: a sea coat and a hat with a compass star."""
    t = critter("guide_parrot", "parrot", "#e8453c", light=WHITE, dark="#2f6fe0", iris="#6a4420")
    trousers(t, CREAM, length=.12, r=.075)
    shirt(t, NAVY, z0=.3, buttons=SUN, belly=.02)
    t.torus((0, 0, .725), .13, .045, SUN, "chest", seg=20, ring=7)
    limbs(t, sleeve=NAVY, wing=True, shoe=GOLD, foot=(.09, .12, .045), trouser=GOLD)
    for s in S:
        t.ball((s * .185, 0, .69), (.075, .085, .03), SUN, "chest", seg=12, rings=6, r3=(0, s * .4, 0))
    for dx, c in ((-.07, "#2f6fe0"), (0, "#e8453c"), (.07, SUN)):
        t.tube([(dx * .4, .15, .36), (dx, .36, .26), (dx * 1.6, .6, .2)], [.04, .062, .03], c, "tail", seg=8, steps=6, flat_y=.4)
    shell(t, t.head, hairline(52, 62, 74), NAVY, grow=.05, zone="hat", rings=6, seg=26)
    t.torus((0, 0, 1.235), .325, .026, SUN, "head", seg=26, ring=6, sy=.93, r3=(-.13, 0, 0))
    t.ball((0, -.335, 1.29), (.21, .045, .085), NAVY, "head", n=2.4, seg=16, rings=9, zone="hat")
    t.plate(star_pts(.062, .42, 4), SUN, "head", c=(0, -.39, 1.3), thick=.024)
    for i, (c, k) in enumerate((("#e8453c", 1), ("#2f6fe0", .86), (SUN, .7))):
        t.tube([(.12 + i * .05, .06, 1.34), (.2 + i * .06, .1, 1.34 + .19 * k), (.32 + i * .07, .2, 1.36 + .22 * k)], [.03, .046, .012], c, "earL", seg=7, steps=5, flat_y=.5)
    return finish(t)


def guide_ajo():
    """Ajo, the axolotl of the canals: a straw hat, a serape and a flower."""
    t = critter("guide_ajo", "axolotl", "#ffb3cf", light="#ffe1ec", dark="#ee5f97", iris="#8a3a5a")
    body(t, .045, front="#ffe1ec")
    limbs(t, foot=(.088, .12, .055))
    poncho(t, ["#e4327c", SUN, TEAL, "#e4327c", WHITE, "#e4327c"], z0=.42, w=.95)
    brim_hat(t, (0, 0, 1.24), .22, .44, .2, "#f3cf86", HOT, dome=.78, curl=.05)
    flower(t, (.2, -.13, 1.315), .075, ORANGE, "head", SUN, r3=(.5, 0, .7))
    return finish(t)


# ---------- the English village ----------
def chef_hat(t, z=1.27, r=.21, h=.2):
    t.lathe([(r, z - .02), (r * 1.02, z + .1)], WHITE, "head", seg=18, steps=2, zone="hat")
    for i in range(7):
        a = TAU * i / 7
        t.ball((math.sin(a) * r * .72, -math.cos(a) * r * .72, z + h * .85), (r * .58, r * .58, r * .52), WHITE, "head", seg=11, rings=8, zone="hat")
    t.ball((0, 0, z + h), (r * .8, r * .8, r * .55), WHITE, "head", seg=12, rings=8, zone="hat")


def beret(t, col, z=1.31, x=.05, r=.3):
    t.ball((x, .01, z), (r, r * .95, .085), col, "head", seg=20, rings=10, r3=(0, .18, 0), zone="hat")
    t.tube([(x + .01, .01, z + .06), (x + .03, .01, z + .15)], .016, col, "head", seg=6, steps=2)


def neckerchief(t, col, w=1, z=.725):
    t.torus((0, 0, z), .145 * w, .043, col, "chest", seg=18, ring=6)
    t.plate([(-.1, .03), (0, -.12), (.1, .03)], col, "chest", c=(0, -.19 * w, z - .02), thick=.03, r3=(-.2, 0, 0))


def bun():
    t = critter("bun", "bear", "#c98350", light="#ffe7c8", iris="#5b3423", w=1.12)
    trousers(t, "#7d5a86", w=1.12, length=.12)
    shirt(t, "#e85d5a", w=1.12, belly=.04, z0=.32)
    apron(t, WHITE, w=1.12, belly=.045, trim="#e85d5a", pocket="#ffe0e0")
    limbs(t, sleeve="#e85d5a", cut=.55, shoe=DARKWOOD, trouser="#7d5a86")
    neckerchief(t, SUN, 1.1)
    chef_hat(t)
    h = fist(t)
    t.tube([h + (-.02, .13, -.03), h + (0, -.03, 0), h + (-.02, -.2, .03)], [.035, .062, .04], "#e09a4e", "foreR", seg=9, steps=6)
    for i in range(3): t.ball(h + (-.005, -.1 + i * .075, .055), (.045, .012, .012), "#f6c98a", "foreR", seg=6, rings=4, r3=(0, 0, .4))
    return finish(t, hat_dz=.02)


def dash():
    t = critter("dash", "fox", "#f07a3c", light=WHITE, dark="#5a3140", iris="#5b3423")
    trousers(t, NAVY, length=.13)
    shirt(t, BLUE, collar=WHITE, buttons=SUN)
    limbs(t, sleeve=BLUE, cut=.6, shoe=DARKWOOD, sole=WHITE, trouser=NAVY)
    satchel(t, "#b9713a", "#9a5a2c", side=1, paper=WHITE)
    cap(t, t.head, BLUE, NAVY, badge=SUN, front=56)
    return finish(t)


def pip():
    t = critter("pip", "squirrel", "#d9743f", light="#ffe9cc", iris="#4d6b34", scale=.74)
    trousers(t, "#4f6db3", length=.17, r=.092)
    shirt(t, WHITE, stripes=(6, TEAL))
    limbs(t, sleeve=WHITE, cut=.45, shoe=RED, sole=WHITE)
    for s in S: t.tube([(s * .12, -.2, .4), (s * .12, -.19, .62), (s * .13, -.02, .74), (s * .1, .18, .62), (s * .08, .19, .42)], .02, "#4f6db3", "chest", seg=6, steps=10)
    return finish(t)


def dot():
    t = critter("dot", "mouse", "#b9a7d6", light=WHITE, iris="#6b3f7d", lash=True, scale=.72)
    frock(t, "#ff7f8d", hem=WHITE, z0=.22, waist=WHITE)
    limbs(t, sleeve="#ff7f8d", cut=.36, shoe="#c2465e", sole=WHITE)
    for x, z in ((-.12, .34), (.05, .3), (.16, .38), (-.03, .42)):
        r = .285 - (z - .25) * .32
        t.ball((x, -math.sqrt(max(.01, r * r - x * x)) * .95 - .002, z), (.022, .01, .022), WHITE, "hips", seg=7, rings=4)
    ribbon(t, (.02, -.06, 1.37), .13, HOT, "head", tails=False)
    return finish(t)


def skiff():
    t = critter("skiff", "otter", "#94603f", light="#f5dcb8", iris="#3f2a20")
    trousers(t, "#f2b632", length=.2, r=.088)
    shirt(t, WHITE, stripes=(7, NAVY))
    t.lathe([(.1, .36), (.232, .35), (.236, .5), (.226, .535)], "#f2b632", "chest", seg=20, steps=5, sy=.92)
    for s in S: t.tube([(s * .13, -.19, .53), (s * .13, -.17, .66), (s * .13, -.02, .745), (s * .11, .17, .64), (s * .1, .2, .5)], .022, "#f2b632", "chest", seg=6, steps=10)
    limbs(t, sleeve=WHITE, cut=.5, shoe="#d9952a", trouser="#f2b632", boot=.19)
    brim_hat(t, (0, .02, 1.25), .25, .42, .17, "#efcf8c", TEAL, curl=-.02)
    h = fist(t)
    t.tube([h + (0, .1, -.12), h + (-.02, -.2, .35), h + (-.05, -.55, .95)], [.02, .015, .008], WOOD, "foreR", seg=6, steps=6)
    t.ball(h + (0, .02, -.02), (.03, .05, .04), RED, "foreR", seg=8, rings=6)
    return finish(t)


def pearl():
    t = critter("pearl", "rabbit", "#efe3da", light=WHITE, iris="#6b5a8a", lash=True, scale=.96)
    frock(t, "#8a78c9", hem="#6d5bb0", waist=None)
    limbs(t, sleeve="#8a78c9", cut=1, shoe="#5e4a86", cuff=WHITE)
    shawl(t, "#ffb9c9", WHITE, long=.5)
    for i in range(9):
        a = (i - 4) * .3
        t.ball((math.sin(a) * .185, -math.cos(a) * .2 - .02, .705 - .035 * math.cos(a)), .021, WHITE, "chest", seg=7, rings=5, ao=.3)
    spectacles(t, .13, 1.05, .078, "#d9952a")
    return finish(t)


def oak():
    t = critter("oak", "badger", "#8d8791", light=WHITE, dark="#4a4350", iris="#5b3423", w=1.06)
    trousers(t, "#7a5a45", w=1.06, length=.1)
    shirt(t, "#f3e3c4", w=1.06, belly=.03)
    vest(t, "#3f8f78", "#2f6d5c", w=1.06, belly=.035)
    limbs(t, sleeve="#f3e3c4", cut=1, shoe=DARKWOOD, trouser="#7a5a45")
    moustache(t, .94, WHITE, .1, .034)
    t.ball((0, .0, 1.31), (.31, .29, .1), "#c9743c", "head", n=2.3, seg=20, rings=10, zone="hat")
    t.ball((0, -.24, 1.285), (.2, .13, .03), "#a85c2c", "head", seg=14, rings=6, r3=(-.2, 0, 0), zone="hat")
    h = fist(t)
    t.tube([h + (0, -.02, -.36), h + (0, -.02, .1), h + (0, -.08, .19), h + (0, -.15, .15)], .021, DARKWOOD, "foreR", seg=7, steps=9)
    return finish(t)


def guitar(t, c, k=1, col="#e8963c", bone="chest"):
    R = rot(-.12, -.95, 0)
    o = np.array(c, float)
    q = lambda x, y, z: o + R @ (np.array([x, y, z]) * k)
    a = (-.12, -.95, 0)
    t.ball(q(0, 0, -.12), (.15 * k, .045 * k, .13 * k), col, bone, seg=16, rings=9, r3=a, n=2.4)
    t.ball(q(0, 0, .07), (.115 * k, .043 * k, .105 * k), col, bone, seg=14, rings=9, r3=a, n=2.4)
    t.ball(q(0, -.045, .0), (.045 * k, .008, .045 * k), INK, bone, seg=10, rings=5, r3=a, ao=.2)
    t.tube([q(0, -.03, .12), q(0, -.03, .46)], .024 * k, DARKWOOD, bone, seg=6, steps=2)
    t.box(q(0, -.03, .5), (.07 * k, .035 * k, .1 * k), WOOD, bone, r3=a, bevel=.3)
    t.box(q(0, -.05, -.15), (.09 * k, .02 * k, .02 * k), DARKWOOD, bone, r3=a, bevel=.3)


def lyric():
    t = critter("lyric", "cat", "#5a5078", light="#cfc3ea", iris="#2f8f7d", lash=True)
    trousers(t, "#e0574f", length=.1, cuff=SUN)
    shirt(t, "#ffd25e", collar=None)
    limbs(t, sleeve="#ffd25e", cut=.6, shoe=TEAL, sole=WHITE, trouser="#e0574f")
    neckerchief(t, TEAL)
    beret(t, "#e0574f", x=-.05)
    guitar(t, (.02, -.3, .5))
    return finish(t)


def fern():
    t = critter("fern", "hedgehog", "#c99a6e", light="#ffe9cf", dark="#6b4a3a", iris="#4d6b34", lash=True, scale=.94)
    trousers(t, "#4f8f6a", length=.18, r=.086)
    shirt(t, "#ffb347", z0=.38)
    t.lathe([(.1, .37), (.228, .36), (.236, .5), (.225, .56)], "#4f8f6a", "chest", seg=20, steps=5, sy=.92)
    for s in S: t.tube([(s * .12, -.19, .55), (s * .12, -.17, .67), (s * .12, -.02, .745), (s * .1, .17, .62)], .021, "#4f8f6a", "chest", seg=6, steps=8)
    limbs(t, sleeve="#ffb347", cut=.5, shoe="#e0574f", trouser="#4f8f6a", boot=.17)
    brim_hat(t, (0, -.03, 1.27), .22, .4, .16, "#f1d291", "#e0574f")
    flower(t, (-.17, -.17, 1.33), .07, WHITE, "head", SUN, r3=(.4, 0, -.7))
    h = fist(t)
    t.lathe([(.075, h[2] - .19), (.08, h[2] - .12), (.07, h[2] - .05)], "#5aa7d6", "foreR", c=(h[0] - .02, h[1]), seg=12, steps=3)
    t.tube([h + (-.02, -.06, -.16), h + (-.02, -.18, -.08), h + (-.02, -.24, -.02)], [.022, .018, .03], "#5aa7d6", "foreR", seg=7, steps=4)
    t.torus(h + (-.02, .02, -.05), .055, .013, "#3f86b3", "foreR", r3=(0, math.pi / 2, 0), seg=12, ring=5)
    return finish(t)


def kite():
    t = critter("kite", "hare", "#e59a6c", light="#fff0dc", dark="#b9603f", iris="#3f5c9a")
    trousers(t, "#efe0c2", length=.12)
    shirt(t, "#4aa3d9", collar=WHITE)
    limbs(t, sleeve="#4aa3d9", cut=.5, shoe=RED, sole=WHITE, trouser="#efe0c2")
    neckerchief(t, RED)
    # A big kite on the back, seen from everywhere.
    y, K = .27, 1.35
    d = lambda k: [(0, .3 * k * K), (-.24 * k * K, 0), (0, -.36 * k * K), (.24 * k * K, 0)]
    c = (-.36, y, .92)
    t.plate(d(1), RED, "chest", c=c, thick=.02, r3=(0, -.5, 0))
    t.tube([(-.36, y, .92), (-.2, y - .02, .6), (-.12, .2, .5)], .014, WOOD, "chest", seg=5, steps=4)
    for k, col, dy in ((.7, SUN, .016), (.4, "#4aa3d9", .03)):
        t.plate(d(k), col, "chest", c=(-.36, y + dy, .92), thick=.016, r3=(0, -.5, 0))
        t.plate(d(k), col, "chest", c=(-.36, y - dy * .6, .92), thick=.012, r3=(0, -.5, 0))
    for i, col in enumerate((SUN, TEAL, SUN)):
        ribbon(t, (-.14 - i * .03 * (i % 2), y + .01, .4 - i * .1), .055, col, "tail", tails=False)
    return finish(t)


def wick():
    t = critter("wick", "walrus", "#a97f74", light="#f3dccb", iris="#3f2a20", w=1.2)
    trousers(t, NAVY, w=1.2, length=.19, r=.09)
    shirt(t, "#f6c52f", w=1.2, z0=.24, belly=.05, buttons=NAVY)
    limbs(t, sleeve="#f6c52f", cut=1, shoe=NAVY, trouser=NAVY, boot=.18, r=(.076, .07, .064))
    t.torus((0, 0, .72), .17, .05, "#e3ad1c", "chest", seg=20, ring=7)
    shell(t, t.head, hairline(50, 66, 84), "#f6c52f", grow=.045, zone="hat", rings=6, seg=26)
    t.lathe([(.3, 1.235), (.44, 1.215), (.55, 1.17), (.555, 1.19), (.44, 1.25), (.36, 1.27)], "#e3ad1c", "head", seg=28, steps=7, sy=.92, r3=(-.1, 0, 0), pivot=(0, 0, 1.23), zone="hat")
    h = fist(t)
    lantern(t, h)
    return finish(t)


def lantern(t, h, col=DARKWOOD):
    x, y, z = h[0] - .01, h[1] - .01, h[2] - .06
    t.torus((x, y, z), .045, .01, col, "foreR", r3=(math.pi / 2, 0, 0), seg=12, ring=5)
    t.lathe([(.075, z - .24), (.08, z - .215), (.08, z - .2)], col, "foreR", c=(x, y), seg=10)
    t.lathe([(.055, z - .2), (.064, z - .14), (.055, z - .08)], "#ffe08a", "foreR", c=(x, y), seg=10, steps=4, ao=0)
    t.lathe([(.08, z - .085), (.07, z - .06), (.02, z - .035)], col, "foreR", c=(x, y), seg=10)


def dab():
    t = critter("dab", "raccoon", "#a89aa6", light=WHITE, dark="#5c4a5e", iris="#e4327c", lash=True)
    trousers(t, "#5b6fb5", length=.12)
    shirt(t, "#fdf1dd", z0=.3, belly=.02)
    limbs(t, sleeve="#fdf1dd", cut=.65, shoe="#e0574f", trouser="#5b6fb5")
    for x, z, c in ((-.1, .43, HOT), (.07, .37, TEAL), (.12, .52, SUN), (-.04, .55, BLUE)):
        t.ball((x, -math.sqrt(.24 ** 2 - x * x) * .91, z), (.03, .01, .024), c, "chest", seg=8, rings=4, ao=.3)
    neckerchief(t, HOT)
    beret(t, "#6f58b0")
    h = fist(t)
    t.tube([h + (0, .05, -.1), h + (0, -.05, .1), h + (0, -.1, .2)], .012, WOOD, "foreR", seg=5, steps=2)
    t.ball(h + (0, -.115, .235), (.022, .022, .045), HOT, "foreR", seg=8, rings=6)
    g = fist(t, 1)
    t.ball(g + (.02, -.05, .02), (.15, .1, .016), WOOD, "foreL", seg=16, rings=6)
    for i, c in enumerate((HOT, SUN, TEAL, BLUE)): t.ball(g + (-.04 + .05 * i, -.08 + .03 * (i % 2), .038), (.02, .02, .012), c, "foreL", seg=7, rings=4)
    return finish(t)


# Shop keepers
def hazel():
    t = critter("hazel", "hamster", "#d9a066", light="#fff3e0", iris="#5b3423", lash=True, w=1.06, scale=.95)
    frock(t, "#7ec4b5", hem=WHITE, w=1.06)
    apron(t, "#fff6e8", w=1.1, belly=.02, z0=.27, trim="#d9705f", pocket="#ffd9cf")
    limbs(t, sleeve="#7ec4b5", cut=.5, shoe="#a85c4a")
    shell(t, t.head, hairline(46, 74, 104), "#e8705f", grow=.04, zone="hat", rings=6, seg=26)
    ribbon(t, (0, -.17, 1.37), .1, "#e8705f", "head", knot="#c9503f", tails=False)
    return finish(t)


def gus():
    t = critter("gus", "beaver", "#9a6440", light="#efcfa2", dark="#5a3a2c", iris="#3f2a20", brow="#4a2c20", w=1.14)
    trousers(t, "#4a6fa5", w=1.14, length=.17, r=.088)
    shirt(t, "#d9503f", w=1.14, belly=.04, stripes=(8, "#b53f33"))
    t.lathe([(.12, .36), (.262, .35), (.3, .46), (.27, .56)], "#4a6fa5", "chest", seg=20, steps=5, sy=.93)
    for s in S: t.tube([(s * .14, -.23, .55), (s * .14, -.19, .67), (s * .14, -.02, .75), (s * .11, .19, .6)], .024, "#4a6fa5", "chest", seg=6, steps=8)
    limbs(t, sleeve="#d9503f", cut=.6, shoe="#c98a4a", trouser="#4a6fa5", boot=.16)
    belt(t, LEATHER, w=1.14, belly=.045, z=.38)
    shell(t, t.head, hairline(48, 60, 74), SUN, grow=.045, zone="hat", rings=6, seg=24)
    t.ball((0, -.2, 1.265), (.24, .2, .022), "#e8ac2c", "head", seg=16, rings=6, r3=(-.2, 0, 0), zone="hat")
    h = fist(t)
    t.tube([h + (0, .02, -.14), h + (0, -.03, .16)], .02, WOOD, "foreR", seg=6, steps=2)
    t.box(h + (0, -.035, .18), (.06, .17, .065), "#8d97a5", "foreR", bevel=.35, r3=(-.16, 0, 0))
    return finish(t)


def mabel():
    t = critter("mabel", "sheep", "#f1c9ae", light="#fff3e6", dark="#8c6a6a", iris="#6b5a8a", lash=True, w=1.05)
    frock(t, "#c98fc0", hem="#a86a9e", w=1.05, stripes=((.3, WHITE), (.33, "#a86a9e")))
    limbs(t, sleeve="#c98fc0", cut=.55, shoe="#7d5a86")
    spectacles(t, .13, 1.05, .076, "#a86a9e")
    # A tape measure round the neck and a pincushion on the wrist.
    t.tube([(-.1, -.215, .45), (-.12, -.21, .62), (-.12, -.05, .75), (.1, -.05, .75), (.13, -.21, .62), (.12, -.225, .5)], .017, SUN, "chest", seg=6, steps=14)
    t.ball((.3, -.03, .47), (.062, .062, .035), RED, "foreL", seg=10, rings=6)
    return finish(t)


def biscuit():
    t = critter("biscuit", "dog", "#f3cfa0", light=WHITE, dark="#a8643c", iris="#5b3423")
    trousers(t, "#5d7f58", length=.12)
    shirt(t, "#79b36c", collar=WHITE)
    apron(t, "#3f6b4a", trim="#2f5238", pocket="#79b36c")
    limbs(t, sleeve="#79b36c", cut=.45, shoe=DARKWOOD, trouser="#5d7f58")
    # A paw print on the bib
    for x, z, r in ((0, .59, .028), (-.034, .63, .013), (-.012, .645, .013), (.012, .645, .013), (.034, .63, .013)):
        t.ball((x, -.215, z), (r, .008, r), WHITE, "chest", seg=7, rings=4, ao=.2)
    return finish(t)


# ---------- the Geography village ----------
def click():
    t = critter("click", "redpanda", "#d9603a", light=WHITE, dark="#5a3140", iris="#5b3423")
    trousers(t, "#c9b48a", length=.12)
    shirt(t, "#8aa35a", collar="#6f8746")
    vest(t, "#c9b48a", "#a8926a")
    limbs(t, sleeve="#8aa35a", cut=.5, shoe=DARKWOOD, trouser="#c9b48a")
    # The camera on its strap
    t.box((0, -.29, .53), (.2, .09, .13), INK, "chest", bevel=.35)
    t.tube([(0, -.33, .525), (0, -.41, .525)], [.055, .05], "#6b7080", "chest", seg=12, steps=2)
    t.ball((0, -.415, .525), (.034, .012, .034), SKY, "chest", seg=10, rings=5)
    t.box((.05, -.29, .605), (.06, .05, .03), RED, "chest", bevel=.35)
    for s in S: t.tube([(s * .1, -.28, .56), (s * .13, -.21, .67), (s * .12, -.02, .75), (0, .13, .75)], .012, RED, "chest", seg=5, steps=8)
    t.ball((0, .0, 1.32), (.27, .25, .09), "#6f8746", "head", seg=18, rings=9, zone="hat", n=2.3)
    t.ball((0, -.22, 1.29), (.19, .12, .024), "#5d7139", "head", seg=14, rings=6, r3=(-.2, 0, 0), zone="hat")
    return finish(t)


def fold():
    t = critter("fold", "frog", "#7cc25e", light="#e6f5c2", dark="#4a8a3c", iris="#8a5a2a", w=1.04, scale=.96)
    trousers(t, "#b3764a", w=1.04, length=.14)
    shirt(t, "#f3e3c4", w=1.04, collar=WHITE, belly=.02)
    vest(t, "#d98a3c", "#b36a28", w=1.04, belly=.025)
    limbs(t, sleeve="#f3e3c4", cut=.5, shoe="#5f9e48", foot=(.1, .14, .045))
    # Rolled maps in a quiver on the back
    t.lathe([(.075, .4), (.085, .42), (.085, .66), (.09, .68)], LEATHER, "chest", c=(.0, .27), seg=12, steps=4, r3=(0, .35, 0), pivot=(0, .27, .5))
    for dx, h, c in ((-.03, .95, WHITE), (.03, 1.0, "#ffe6b0"), (.0, .9, SKY)):
        t.tube([(dx + .08, .27 + dx, .66), (dx + .32, .27 + dx, h + .14)], .038, c, "chest", seg=8, steps=1)
    return finish(t, hat_dz=.03)


def pop():
    t = critter("pop", "capybara", "#b9834f", light="#f0d2a4", dark="#6b4630", iris="#3f2a20", w=1.12)
    trousers(t, "#5b6fb5", w=1.12, length=.12)
    shirt(t, "#ffd25e", w=1.12, belly=.05)
    apron(t, "#e0574f", w=1.12, belly=.055, bib=True, trim="#b53f33")
    limbs(t, sleeve="#ffd25e", cut=.4, shoe=DARKWOOD, trouser="#5b6fb5")
    # A folded paper hat
    t.lathe([(.23, 1.31), (.24, 1.33), (.225, 1.5), (.0, 1.46)], WHITE, "head", seg=20, sy=.95, zone="hat")
    t.torus((0, 0, 1.335), .235, .018, "#e0574f", "head", seg=20, ring=5, sy=.95)
    h = fist(t)
    corn(t, h + (0, -.03, .1), "foreR")
    return finish(t)


def corn(t, c, bone, k=1):
    c = np.array(c, float)
    t.tube([c - (0, 0, .22 * k), c - (0, 0, .08 * k)], .012, WOOD, bone, seg=5, steps=1)
    t.tube([c - (0, 0, .08 * k), c + (0, 0, .02 * k), c + (0, 0, .13 * k)], [.045 * k, .055 * k, .022 * k], SUN, bone, seg=10, steps=5)
    for i in range(4):
        for j in range(6):
            a = TAU * (j + i * .5) / 6
            t.ball(c + (math.sin(a) * .05 * k, math.cos(a) * .05 * k, -.045 * k + i * .04 * k), .015 * k, "#ffdf7a", bone, seg=5, rings=3, ao=.3)
    for s in S: t.tube([c - (0, 0, .1 * k), c + (s * .06 * k, 0, -.05 * k), c + (s * .1 * k, 0, .01)], [.02 * k, .034 * k, .006], LEAF, bone, seg=6, steps=4, flat_y=.5)


def waltz():
    t = critter("waltz", "goat", "#cdbfb2", light=WHITE, dark="#7a6660", iris="#8a6a2a")
    trousers(t, "#4a3a5e", length=.1)
    shirt(t, WHITE, collar=WHITE)
    vest(t, "#a83a4a", SUN)
    limbs(t, sleeve=WHITE, cut=1, shoe=INK, trouser="#4a3a5e")
    # The accordion
    y, z = -.33, .5
    for s in S: t.box((s * .15, y, z), (.075, .16, .27), "#c23b4e", "chest", bevel=.3)
    for i in range(6): t.box((-.09 + i * .036, y, z), (.03, .15 - .01 * (i % 2), .255 - .02 * (i % 2)), "#fff3df" if i % 2 else "#4a3a5e", "chest", bevel=.3)
    for i in range(5): t.box((-.195, y - .03, z - .09 + i * .045), (.014, .08, .034), WHITE, "chest", bevel=.35, ao=.4)
    return finish(t)


def twill():
    t = critter("twill", "llama", "#f3e2cb", light=WHITE, dark="#9a7a66", iris="#6b5a8a", lash=True)
    frock(t, "#3f9a94", hem=SUN, stripes=((.29, "#e4327c"), (.33, SUN)), waist="#e4327c")
    limbs(t, sleeve="#3f9a94", cut=.6, shoe=LEATHER)
    poncho(t, ["#e4327c", SUN, "#4f86e8", WHITE, "#e4327c"], z0=.52, w=.9)
    # Bolts of cloth under one arm
    for i, c in enumerate((SKY, HOT, SUN)):
        t.tube([(.29 + .055 * (i % 2), -.2, .4 + i * .062), (.29 + .055 * (i % 2), .16, .4 + i * .062)], .042, c, "chest", seg=10, steps=1)
    return finish(t)


def zest():
    t = critter("zest", "elephant", "#9fb0cc", light="#dbe4f3", dark="#7e90b3", iris="#5b3423", lash=True, w=1.16)
    frock(t, "#ef8b34", hem="#c9503f", w=1.12, stripes=((.29, SUN), (.33, "#c9503f")))
    limbs(t, sleeve="#ef8b34", cut=.45, shoe="#7e90b3")
    shawl(t, "#c9374f", SUN, w=1.08, long=.56)
    t.ball((0, 0, 1.33), (.27, .26, .13), "#c9374f", "head", n=2.2, seg=20, rings=10, zone="hat")
    t.torus((0, 0, 1.285), .285, .035, SUN, "head", seg=22, ring=7, zone="hat")
    t.ball((0, -.3, 1.315), (.04, .03, .05), TEAL, "head", seg=9, rings=6)
    g = fist(t, 1)
    t.lathe([(.05, g[2] - .03), (.11, g[2] + .015), (.12, g[2] + .05)], WOOD, "foreL", c=(g[0], g[1] - .06), seg=14, steps=3)
    t.ball((g[0], g[1] - .06, g[2] + .05), (.105, .105, .06), SUN, "foreL", seg=12, rings=7)
    return finish(t)


def knot():
    t = critter("knot", "pelican", "#f7f1ea", light=WHITE, dark="#9fb0cc", iris="#2f4586", w=1.08)
    trousers(t, WHITE, w=1.08, length=.14, r=.08)
    shirt(t, NAVY, w=1.08, z0=.3, belly=.03, buttons=SUN)
    limbs(t, sleeve=NAVY, wing=True, shoe=ORANGE, trouser=ORANGE, foot=(.1, .13, .035))
    t.ball((0, .0, 1.32), (.3, .28, .085), WHITE, "head", seg=20, rings=9, zone="hat", n=2.4)
    t.torus((0, 0, 1.265), .275, .034, NAVY, "head", seg=22, ring=7, zone="hat")
    t.ball((0, -.27, 1.245), (.19, .11, .02), INK, "head", seg=14, rings=6, r3=(-.25, 0, 0), zone="hat")
    t.ball((0, -.3, 1.31), (.036, .025, .036), SUN, "head", seg=9, rings=6)
    t.ball((0, .24, .3), (.12, .16, .05), t.coat, "tail", seg=10, rings=6)
    return finish(t)


def flint():
    t = critter("flint", "mole", "#6d6480", light="#e3d3dd", dark="#453d56", iris="#7a4a3a", scale=.92)
    trousers(t, "#4a5a78", length=.17, r=.086)
    shirt(t, "#e9ddc6", stripes=(8, "#c9503f"))
    t.lathe([(.1, .28), (.25, .27), (.255, .42), (.235, .56), (.2, .69), (.13, .74)], "#3a6b7d", "chest", seg=22, steps=9, sy=.93, weights=split())
    limbs(t, sleeve="#3a6b7d", cut=1, shoe="#8a5a34", trouser="#4a5a78", boot=.16, cuff="#e9ddc6")
    for i in range(3): t.ball((.0, -.248 + .012 * i, .36 + i * .1), (.018, .012, .018), SUN, "chest", seg=7, rings=4)
    spectacles(t, .135, 1.06, .07, SUN)
    shell(t, t.head, hairline(46, 78, 100), "#c9503f", grow=.045, zone="hat", rings=6, seg=26)
    t.torus((0, 0, 1.235), .3, .042, "#e9ddc6", "head", seg=24, ring=7, zone="hat", r3=(-.12, 0, 0))
    t.ball((0, .0, 1.44), .06, "#e9ddc6", "head", seg=10, rings=7, zone="hat")
    lantern(t, fist(t))
    return finish(t)


def marco():
    t = critter("marco", "stork", "#fbf6ef", light=WHITE, dark=INK, iris="#2f4586")
    trousers(t, "#9a7a4a", length=.24, r=.075)
    shirt(t, "#e0574f", z0=.36, collar=WHITE)
    limbs(t, wing=True, shoe=RED, trouser=RED, foot=(.09, .12, .035))
    scarf(t, "#4f86e8", r=.05)
    # Leather flying helmet with goggles pushed up
    shell(t, t.head, hairline(44, 84, 108), "#8a5a34", grow=.035, zone="hat", rings=6, seg=26)
    for s in S:
        t.torus((s * .1, -.235, 1.24), .062, .017, SUN, "head", r3=(math.pi / 2 - .75, 0, s * .2), seg=14, ring=5)
        t.ball((s * .1, -.235, 1.24), (.052, .02, .052), SKY, "head", seg=10, rings=6, r3=(-.75, 0, s * .2), ao=.2)
    for dx in (-.05, .05): t.tube([(dx * .5, .14, .4), (dx, .3, .33), (dx * 1.4, .42, .3)], [.05, .06, .02], INK, "tail", seg=7, steps=4, flat_y=.5)
    return finish(t)


def vera():
    t = critter("vera", "tortoise", "#a9b86a", light="#eef0c0", dark="#66753a", iris="#5b3423", lash=True, scale=.95)
    frock(t, "#8a6fb0", hem="#6d5490")
    limbs(t, sleeve="#8a6fb0", cut=.6, shoe="#6d5490")
    # The shell, worn like a backpack
    t.ball((0, .2, .5), (.27, .17, .29), "#7a8a45", "chest", n=2.2, seg=18, rings=12)
    for x, z, r in ((0, .52, .1), (-.14, .64, .07), (.14, .64, .07), (-.15, .42, .07), (.15, .42, .07), (0, .32, .065), (0, .71, .055)):
        y = .2 + .17 * math.sqrt(max(.05, 1 - (x / .27) ** 2 - ((z - .5) / .29) ** 2))
        t.ball((x, y - .015, z), (r, .03, r), "#c5cf7f", "chest", seg=9, rings=6, n=2.4)
    t.torus((0, .17, .5), .27, .03, "#e3dca0", "chest", r3=(math.pi / 2, 0, 0), seg=22, ring=6, sy=1.08)
    spectacles(t, .14, 1.05, .078, "#8a5a34")
    beret(t, "#e0a33c", z=1.3, r=.25)
    h = fist(t)
    t.tube([h + (0, .16, -.02), h + (0, -.22, .02)], .038, "#ffeec4", "foreR", seg=10, steps=1)
    t.torus(h + (0, -.03, 0), .04, .012, RED, "foreR", r3=(math.pi / 2, 0, 0), seg=10, ring=5)
    return finish(t)


# ---------- people of other systems: the museum, the tax office, the boat, the tavern ----------
def alba():
    t = critter("alba", "owl", "#b98d62", light="#fff0d8", dark="#7d5638", iris="#e09a2a", lash=True)
    frock(t, "#2f7d78", hem=SUN, z0=.24, flare=.28)
    limbs(t, wing=True, shoe=GOLD, trouser=GOLD, foot=(.085, .11, .035))
    spectacles(t, .135, 1.06, .095, "#6f3f86")
    neckerchief(t, SUN)
    return finish(t)


def collector():
    t = critter("collector", "otter", "#7b6a66", light="#eadfd2", iris="#3f2a20", brow="#453a3a")
    trousers(t, "#3a3f57", length=.1)
    shirt(t, WHITE, collar=WHITE)
    vest(t, "#3a3f57", SUN)
    limbs(t, sleeve=WHITE, cut=1, shoe=INK, trouser="#3a3f57")
    ribbon(t, (0, -.2, .69), .075, HOT, "chest", tails=False)
    t.lathe([(.36, 1.24), (.37, 1.255), (.22, 1.265)], INK, "head", seg=22, sy=.95, zone="hat")
    t.lathe([(.225, 1.25), (.21, 1.4), (.215, 1.5), (0, 1.505)], INK, "head", seg=20, zone="hat")
    t.lathe([(.226, 1.27), (.222, 1.32)], HOT, "head", seg=20)
    g = fist(t, 1)
    t.box(g + (.0, -.07, .06), (.2, .05, .26), "#b9713a", "foreL", bevel=.3)
    t.box(g + (.0, -.1, .055), (.16, .02, .21), WHITE, "foreL", bevel=.3)
    return finish(t)


def captain():
    t = critter("captain", "bear", "#e9e4e0", light=WHITE, dark="#8c94a8", iris="#2f4586", w=1.14)
    trousers(t, WHITE, w=1.14, length=.1)
    shirt(t, "#2f7d9a", w=1.14, z0=.28, belly=.04, buttons=SUN)
    limbs(t, sleeve="#2f7d9a", cut=1, shoe=INK, trouser=WHITE, cuff=SUN)
    t.ball((0, .0, 1.335), (.32, .3, .09), WHITE, "head", seg=20, rings=9, zone="hat", n=2.4)
    t.torus((0, 0, 1.275), .295, .036, "#2f7d9a", "head", seg=22, ring=7, zone="hat")
    t.ball((0, -.29, 1.25), (.2, .12, .02), INK, "head", seg=14, rings=6, r3=(-.25, 0, 0), zone="hat")
    t.plate(star_pts(.045), SUN, "head", c=(0, -.345, 1.33), thick=.02)
    scarf(t, "#e0574f", w=1.05, r=.045, tail=0)
    return finish(t)


def barkeep():
    t = critter("barkeep", "badger", "#c08a5a", light=WHITE, dark="#6b4630", iris="#3f2a20", lash=True)
    trousers(t, "#5a3f63", length=.1)
    shirt(t, "#8f3f5e", collar=WHITE)
    apron(t, "#fdf1dd", bib=False, trim=SUN)
    limbs(t, sleeve="#8f3f5e", cut=.55, shoe=INK, trouser="#5a3f63")
    flower(t, (-.24, -.13, 1.28), .08, RED, "head", SUN, r3=(.3, 0, -.8))
    return finish(t)


_SKIP = {"critter", "finish", "limbs", "body", "fist", "sockets", "guitar", "corn", "lantern", "beret", "neckerchief", "chef_hat"}
MAKERS = {k: f for k, f in list(globals().items()) if callable(f) and getattr(f, "__module__", "") == __name__ and k not in _SKIP}
