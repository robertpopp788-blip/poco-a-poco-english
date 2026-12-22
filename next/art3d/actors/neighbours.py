"""The people of the Spanish island, in bright market clothes."""
import math
import numpy as np
from toon import TAU, mix, spline, rot
from parts import *
from clothes import *
from people import human, sockets, TAN, WARM, BROWN, PEACH
from animals import fist, guitar, corn, neckerchief

BLACK, DARK, CHEST, GREY, SILVER = "#2b1f26", "#3a2523", "#6b3f2a", "#a9a2ad", "#d9d4dc"
HENNA = "#8f3f2e"


def limbs(t, sleeve=None, cut=1, shoe=None, sole=None, trouser=None, boot=0, cuff=None, foot=(.08, .118, .058), sock=None, r=(.066, .06, .054)):
    for s in S:
        w = t.w
        sh, el, wr = (.19 * w, .66), (.19 * w + .075, .53), (.19 * w + .11, .425)
        t.J["arm" + SIDE[s]], t.J["fore" + SIDE[s]] = np.array([s * sh[0], 0, sh[1]]), np.array([s * el[0], 0, el[1]])
        limb(t, s, t.skin, t.skin, sleeve=sleeve, cut=cut, r=r, sho=sh, elb=el, wri=wr, cuff=cuff, zone="dress" if sleeve else "skin")
        x = .1 * w
        t.J["leg" + SIDE[s]] = np.array([s * x, 0, .34])
        leg(t, s, trouser or t.skin, x=x, shoe=shoe, sole=sole, boot=boot, foot=foot, sock=sock)


def person(name, skin, w=1.0, scale=1.0, **k):
    t = human(name, skin, **k)
    t.w, t.scale, t.coat = w, scale, skin
    return t


def finish(t, **k):
    return sockets(t, back=(0, .19 * t.w, .56), neck_s=t.w, **k)


# ---------- hair ----------
def short(t, col, shine, front=52, dip=12, dips=2.2, part=-.4, side=90, back=126, tufts=()):
    shell(t, t.head, hairline(front, side, back, dip=dip, dips=dips, part=part), col, grow=.032, seg=36, rings=8, shine=shine,
          bulge=lambda a, b: .05 * math.exp(-((a - .5) ** 2) * 2.4))
    for pts, r in tufts:
        lock(t, pts, r, col)


def long_hair(t, col, shine, front=54, dip=14, dips=1.75, part=.3, low=.86, w=.3):
    shell(t, t.head, hairline(front, 104, 128, dip=dip, dips=dips, part=part), col, grow=.036, seg=36, rings=8, shine=shine)
    t.ball((0, .12, low + .06), (w, .21, .22), col, "head", n=2.3, seg=18, rings=10, zone="hair")
    for s in S:
        lock(t, [(s * .27, -.17, 1.2), (s * .345, -.13, 1.07), (s * .34, -.11, .95), (s * .3, -.1, low)], .05, col)


def bun_hair(t, col, shine, at=(0, .12, 1.42), r=.13, front=58, dip=0):
    shell(t, t.head, hairline(front, 96, 128, dip=dip, dips=1.5 if dip else 0, sharp=.8), col, grow=.03, seg=36, rings=8, shine=shine)
    t.ball(at, (r, r * .95, r * .9), col, "head", seg=14, rings=9, zone="hair")
    t.torus((at[0], at[1] - .01, at[2] - r * .62), r * .62, .02, col, "head", seg=14, ring=5, zone="hair")


def straw(t, col="#f0cf8a", band=HOT, r=.54, h=.25, curl=.05):
    brim_hat(t, (0, .02, 1.245), .358, r, h, col, band, curl=curl, dome=.72, sy=.94, seg=28)


# ---------- the market and the square ----------
def beto():
    t = person("beto", WARM, w=1.1, brow=DARK)
    short(t, DARK, "#6b4638")
    trousers(t, "#4a6fa5", w=1.1, length=.12)
    shirt(t, "#ffd25e", w=1.1, belly=.045, collar=WHITE)
    apron(t, "#e4327c", w=1.1, belly=.05, trim=WHITE, pocket=WHITE)
    limbs(t, sleeve="#ffd25e", cut=.45, shoe=DARKWOOD, trouser="#4a6fa5")
    moustache(t, .952, DARK, .085, .026)
    straw(t, band=TEAL, r=.53)
    corn(t, fist(t) + (0, -.03, .1), "foreR", 1.1)
    return finish(t)


def luz():
    t = person("luz", BROWN, lash=True, brow=BLACK, scale=.98)
    bun_hair(t, BLACK, "#5f4650", at=(0, .1, 1.41))
    flower(t, (.17, -.05, 1.4), .075, HOT, "head", SUN, r3=(.3, 0, .6))
    frock(t, WHITE, hem=HOT, stripes=((.29, TEAL), (.33, HOT)))
    apron(t, TEAL, bib=False, trim=HOT, z0=.29)
    for i in range(7):
        a = (i - 3) * .3
        flower(t, (math.sin(a) * .2, -math.cos(a) * .19, .655 + .02 * abs(i - 3) * .5), .035, [HOT, ORANGE, BLUE][i % 3], "chest", SUN, r3=(0, 0, a), n=4)
    limbs(t, sleeve=WHITE, cut=.4, shoe=LEATHER)
    g = fist(t, 1)
    # A little steamer pot
    t.lathe([(.075, g[2] - .09), (.095, g[2] - .08), (.095, g[2] + .05)], "#b8c3cf", "foreL", c=(g[0] + .02, g[1] - .07), seg=14)
    t.lathe([(.105, g[2] + .05), (.09, g[2] + .075), (.0, g[2] + .09)], "#8d9aab", "foreL", c=(g[0] + .02, g[1] - .07), seg=14)
    t.ball((g[0] + .02, g[1] - .07, g[2] + .1), .018, INK, "foreL", seg=7, rings=5)
    return finish(t)


def charro(t, trim="#f3e9d6", tie=RED):
    """The mariachi's short jacket."""
    trousers(t, "#2f3a5f", length=.1, r=.088)
    for s in S:
        for i in range(3): t.ball((s * .19, -.02, .3 - i * .07), .013, SUN, "leg" + SIDE[s], seg=6, rings=4)
    shirt(t, WHITE)
    vest(t, "#2f3a5f", SUN)
    for s in S: t.ball((s * .185, 0, .69), (.07, .08, .028), SUN, "chest", seg=12, rings=6, r3=(0, s * .4, 0))
    ribbon(t, (0, -.195, .69), .1, tie, "chest")
    limbs(t, sleeve="#2f3a5f", cut=1, shoe=INK, trouser="#2f3a5f", cuff=SUN)


def sombrero(t, col="#2f3a5f", trim=SUN):
    brim_hat(t, (0, .02, 1.25), .358, .62, .3, col, trim, curl=.1, dome=.62, sy=.94, seg=30)
    t.torus((0, .02, 1.355), .612, .018, trim, "head", seg=28, ring=5, zone="hat")


def nico():
    t = person("nico", TAN, brow=DARK)
    short(t, DARK, "#6b4638", side=96)
    charro(t, tie=RED)
    sombrero(t)
    guitar(t, (.02, -.31, .5), 1.0, "#d98a3c")
    return finish(t)


def ines():
    t = person("ines", WARM, lash=True, brow=BLACK)
    long_hair(t, BLACK, "#5f4650", low=.8)
    charro(t, tie=HOT)
    flower(t, (-.25, -.17, 1.28), .09, RED, "head", SUN, r3=(.35, 0, -.9))
    h = fist(t)
    t.tube([h + (0, .06, .03), h + (0, -.2, .06), h + (0, -.3, .07)], [.014, .016, .02], SUN, "foreR", seg=7, steps=4)
    t.ball(h + (0, -.36, .075), (.07, .035, .07), SUN, "foreR", seg=12, rings=7)
    t.ball(h + (0, -.385, .075), (.05, .02, .05), "#a86a1a", "foreR", seg=10, rings=5)
    t.torus(h + (0, -.07, .03), .04, .012, "#e0a02a", "foreR", r3=(0, math.pi / 2, 0), seg=12, ring=5, sy=1.7)
    return finish(t)


def tono():
    t = person("tono", BROWN, brow=GREY, w=1.05)
    short(t, GREY, SILVER, front=46, dip=8)
    charro(t, tie=TEAL)
    moustache(t, .95, GREY, .095, .03)
    sombrero(t, "#7a3040")
    # The violin under the arm
    R = (0, .5, .3)
    c = np.array([.33, -.22, .5])
    t.ball(c + (0, 0, -.05), (.085, .034, .08), "#a8532c", "foreL", seg=12, rings=8, r3=R)
    t.ball(c + (.02, 0, .06), (.066, .032, .062), "#a8532c", "foreL", seg=12, rings=8, r3=R)
    t.tube([c + (.04, -.01, .1), c + (.13, -.03, .28)], .014, DARKWOOD, "foreL", seg=6, steps=1)
    return finish(t)


def kid(name, skin, **k):
    return person(name, skin, scale=k.pop("scale", .76), **k)


def lalo():
    t = kid("lalo", WARM, brow=DARK)
    short(t, DARK, "#6b4638", dip=16, dips=3, tufts=[([(0, .02, 1.38), (.04, .02, 1.48), (.14, .0, 1.5)], .055)])
    trousers(t, INK, length=.2, r=.088)
    shirt(t, LEAF, z0=.34, hem="#3f8a4c")
    limbs(t, sleeve=LEAF, cut=1, shoe=ORANGE, sole=WHITE, sock=WHITE, r=(.066, .062, .06))
    for s in S:
        h = fist(t, s)
        t.ball(h, (.08, .078, .088), ORANGE, "fore" + SIDE[s], seg=11, rings=8)
    t.ball((0, -.206, .52), (.05, .012, .06), WHITE, "chest", seg=10, rings=5, ao=.3)
    return finish(t)


def pili():
    t = kid("pili", TAN, lash=True, brow=CHEST)
    shell(t, t.head, hairline(56, 100, 124, dip=13, dips=2, part=.2), CHEST, grow=.034, seg=36, rings=8, shine="#a8704a")
    for s in S:
        b = "ear" + SIDE[s]
        t.J[b] = np.array([s * .32, .06, 1.24])
        t.ball((s * .34, .06, 1.24), .045, HOT, b, seg=9, rings=6)
        lock(t, [(s * .36, .06, 1.25), (s * .47, .08, 1.23), (s * .5, .08, 1.08), (s * .44, .06, .96)], .085, CHEST, b)
    trousers(t, WHITE, length=.2, r=.088)
    shirt(t, "#e4327c", z0=.34, hem=WHITE)
    limbs(t, sleeve="#e4327c", cut=.45, shoe=BLUE, sole=WHITE, sock=WHITE)
    t.ball((0, -.206, .52), (.05, .012, .06), SUN, "chest", seg=10, rings=5, ao=.3)
    return finish(t)


def chema():
    t = person("chema", TAN, brow=CHEST, w=1.02)
    short(t, CHEST, "#a8704a", front=48, side=88, tufts=[([(-.1, -.12, 1.36), (.0, -.25, 1.42), (.14, -.28, 1.38)], .075)])
    trousers(t, "#7a5a45", length=.12)
    shirt(t, "#4f86e8", stripes=(7, "#8fb6f7"), collar=WHITE)
    limbs(t, sleeve="#4f86e8", cut=.5, shoe=DARKWOOD, trouser="#7a5a45")
    spectacles(t, .127, 1.03, .082, INK)
    h = fist(t)
    # A fan of lotería cards: a sun, a moon and a heart of plain shapes
    for i, c in enumerate((TEAL, HOT, ORANGE)):
        a = (i - 1) * .42
        o = h + (-math.sin(-a) * .1, -.05 - i * .012, .1)
        t.box(o, (.1, .014, .15), WHITE, "foreR", bevel=.3, r3=(0, a, 0))
        t.ball(o + (0, -.012, 0), (.03, .008, .036), c, "foreR", seg=8, rings=5, r3=(0, a, 0), ao=.2)
    return finish(t)


def sol():
    t = person("sol", WARM, lash=True, brow=HENNA, scale=.98)
    long_hair(t, HENNA, "#d9704a", front=52, dip=15, part=-.35, low=.84)
    t.torus((0, -.01, 1.24), .335, .03, SUN, "head", seg=26, ring=6, sy=.93, r3=(-.35, 0, 0), zone="hat")
    frock(t, "#ffb02e", hem=WHITE, stripes=((.3, "#e8703a"),), waist="#e8703a")
    limbs(t, sleeve="#ffb02e", cut=.36, shoe="#e8703a")
    t.torus((0, -.02, .7), .17, .014, TEAL, "chest", seg=18, ring=5, r3=(.35, 0, 0))
    return finish(t)


def licha():
    t = person("licha", BROWN, lash=True, brow=SILVER, scale=.95, w=1.05)
    bun_hair(t, SILVER, WHITE, at=(0, .16, 1.38), r=.14)
    frock(t, "#6f58b0", hem="#513f88", w=1.04)
    limbs(t, sleeve="#6f58b0", cut=1, shoe="#513f88", cuff=WHITE)
    shawl(t, TEAL, SUN, w=1.02, long=.48)
    spectacles(t, .127, 1.03, .08, SUN)
    h, g = fist(t), fist(t, 1)
    t.ball(g + (.0, -.08, .0), .075, HOT, "foreL", seg=12, rings=9)
    for a in (-.5, .5): t.torus(g + (0, -.08, 0), .068, .012, "#ff8dbd", "foreL", r3=(a, 1.1, 0), seg=14, ring=5)
    t.tube([h + (0, .02, -.04), h + (.1, -.16, .12)], .011, SUN, "foreR", seg=5, steps=1)
    return finish(t)


def cata():
    t = person("cata", TAN, lash=True, brow=GREY, scale=.96, w=1.05)
    shell(t, t.head, hairline(56, 100, 126, dip=8, dips=1.6), GREY, grow=.034, seg=36, rings=8, shine=SILVER)
    for s in S:      # braids pinned over the crown, with a ribbon
        braid(t, [(s * .3, .02, 1.24), (s * .22, -.02, 1.38), (s * .02, -.04, 1.43)], .075, GREY, "head", n=4)
    ribbon(t, (0, -.09, 1.44), .1, HOT, "head", tails=False)
    frock(t, "#e8573f", hem=SUN, w=1.04, stripes=((.3, WHITE), (.34, SUN)))
    limbs(t, sleeve="#e8573f", cut=.5, shoe=LEATHER)
    shawl(t, "#ffcf5a", HOT, w=1.02, long=.52)
    h = fist(t)
    fan_ = [(0, -.02)] + [(math.sin(a) * .16, math.cos(a) * .16) for a in np.linspace(1.05, -1.05, 9)]
    t.plate(fan_, HOT, "foreR", c=h + (0, -.05, .03), thick=.016, back="#b8245f")
    return finish(t)


def chuy():
    t = person("chuy", WARM, w=1.08, brow=DARK)
    short(t, DARK, "#6b4638")
    trousers(t, WHITE, w=1.08, length=.14)
    shirt(t, WHITE, w=1.08, belly=.03, z0=.33)
    limbs(t, sleeve=WHITE, cut=.7, shoe=LEATHER, trouser=WHITE)
    t.torus((0, 0, .41), .262, .035, HOT, "chest", seg=22, ring=6, sy=.92)
    t.tube([(.14, -.23, .41), (.17, -.25, .3), (.16, -.25, .2)], [.035, .04, .045], HOT, "chest", seg=8, steps=4, flat_y=.4)
    neckerchief(t, HOT, 1.05)
    straw(t, band=HOT, r=.55)
    h = fist(t)
    t.tube([h + (0, 0, -.38), h + (0, -.01, 1.1)], [.02, .017], WOOD, "foreR", seg=6, steps=2)
    return finish(t)


# Shop keepers
def lupita():
    t = person("lupita", TAN, lash=True, brow=SILVER, w=1.12, scale=.97)
    bun_hair(t, SILVER, WHITE, at=(0, .06, 1.43), r=.125)
    frock(t, "#ff8f6b", hem=WHITE, w=1.08)
    apron(t, WHITE, w=1.14, belly=.03, trim=HOT, pocket=ROSE, z0=.27)
    limbs(t, sleeve="#ff8f6b", cut=.5, shoe="#a2446f")
    g = fist(t, 1)
    t.ball(g + (.03, -.08, .035), (.14, .11, .018), WOOD, "foreL", seg=16, rings=6)
    for i, c in enumerate((ROSE, "#ffe0a0", "#a8643c")):
        p = g + (-.035 + .065 * i, -.1 + .05 * (i % 2), .075)
        t.ball(p, (.05, .05, .036), c, "foreL", seg=11, rings=7)
    return finish(t)


def rosa():
    t = person("rosa", BROWN, lash=True, brow=BLACK, scale=.98)
    shell(t, t.head, hairline(56, 104, 128, dip=12, dips=1.75, part=0), BLACK, grow=.036, seg=36, rings=8, shine="#5f4650")
    for s in S:
        b = "ear" + SIDE[s]
        t.J[b] = np.array([s * .27, .06, .94])
        braid(t, [(s * .27, .05, .92), (s * .33, -.06, .78), (s * .3, -.17, .6)], .075, BLACK, b, n=4, tie=SUN)
    for i, c in enumerate((HOT, SUN, RED, WHITE, HOT)):
        a = (i - 2) * .42
        flower(t, (math.sin(a) * .3, -math.cos(a) * .18 - .02, 1.36 - .05 * abs(i - 2)), .075, c, "head", SUN if c != SUN else ORANGE, r3=(.6, a * .6, a * .4))
    frock(t, "#e35b86", hem=WHITE, stripes=((.3, "#8fdcc0"),))
    apron(t, "#5fb56a", bib=False, trim=WHITE, z0=.29)
    limbs(t, sleeve="#e35b86", cut=.4, shoe=LEATHER)
    g = fist(t, 1)
    t.lathe([(.02, g[2] - .12), (.08, g[2] + .06)], "#fff3df", "foreL", c=(g[0], g[1] - .05), seg=10, steps=2)
    for i, c in enumerate((ORANGE, SUN, ORANGE, HOT)):
        a = TAU * i / 4
        t.ball((g[0] + math.sin(a) * .045, g[1] - .05 - math.cos(a) * .045, g[2] + .1), .046, c, "foreL", seg=9, rings=7)
    return finish(t)


def valeria():
    t = person("valeria", TAN, lash=True, brow="#7a3b6b")
    H = "#8a3f7a"
    shell(t, t.head, hairline(54, 112, 134, dip=16, dips=1.6, part=-.5), H, grow=.05, seg=36, rings=8, shine="#c273b0")
    t.ball((0, .1, .99), (.335, .23, .17), H, "head", n=2.5, seg=20, rings=10, zone="hair")
    frock(t, "#2f7fc2", hem="#1f5c94", flare=.32, stripes=((.27, SUN),), waist=SUN)
    limbs(t, sleeve="#2f7fc2", cut=.36, shoe=HOT)
    t.tube([(-.1, -.21, .46), (-.12, -.21, .62), (-.12, -.05, .75), (.1, -.05, .75), (.13, -.21, .62), (.12, -.22, .52)], .017, SUN, "chest", seg=6, steps=14)
    for s in S: t.ball((s * .375, -.02, .93), .03, SUN, "head", seg=8, rings=6)
    h = fist(t)
    t.torus(h + (0, -.06, .07), .036, .012, "#8d97a5", "foreR", r3=(math.pi / 2, 0, 0), seg=10, ring=5)
    t.torus(h + (.05, -.06, .02), .036, .012, "#8d97a5", "foreR", r3=(math.pi / 2, 0, 0), seg=10, ring=5)
    t.tube([h + (-.02, -.06, .09), h + (-.1, -.06, .24)], [.014, .004], "#b8c3cf", "foreR", seg=5, steps=1)
    return finish(t)


def memo():
    t = person("memo", WARM, w=1.18, brow=GREY)
    short(t, GREY, SILVER, front=40, dip=0, dips=0, side=92)
    trousers(t, "#7a5a45", w=1.18, length=.12)
    shirt(t, WHITE, w=1.18, belly=.06, stripes=(8, "#8fdcc0"))
    apron(t, "#3f8a4c", w=1.18, belly=.065, bib=False, trim=SUN)
    limbs(t, sleeve=WHITE, cut=.5, shoe=DARKWOOD, trouser="#7a5a45")
    moustache(t, .95, GREY, .11, .036)
    straw(t, "#e8c27a", "#3f8a4c", r=.5, h=.21, curl=.0)
    g = fist(t, 1)
    t.ball(g + (.02, -.09, .06), (.07, .07, .085), "#ff9d3c", "foreL", seg=12, rings=9)
    t.tube([g + (.02, -.09, .14), g + (.05, -.09, .19)], [.012, .02], LEAF, "foreL", seg=6, steps=2, flat_y=.5)
    return finish(t)


MAKERS = {f.__name__: f for f in (beto, luz, nico, ines, tono, lalo, pili, chema, sol, licha, cata, chuy, lupita, rosa, valeria, memo)}
