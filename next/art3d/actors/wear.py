"""Things to wear. Each is drawn on the pattern figure (a head at 1.055, a back at .56, a neck at .725) and the game
moves and stretches it to the sockets of whoever puts it on. Hats clear the girl's and the boy's hair."""
import math
import numpy as np
from toon import Toon, Ball, TAU, mix
from parts import *

REF = {"hat": (0, 0, 1.055), "face": (0, -.31, 1.05), "back": (0, .19, .56), "neck": (0, 0, .725), "hand": (-.31, -.03, .39)}


def piece(name, sock):
    t = Toon(name, biped())
    t.w = 1
    t.head = Ball((0, 0, 1.055), (.35, .318, .325), 2.35)
    t.surfaces.append(t.head)
    x, y, z = REF[sock]
    t.info = {"wear": sock, "ref": [x, z, -y]}
    return t


def sunhat():
    t = piece("wear_sunhat", "hat")
    brim_hat(t, (0, .02, 1.25), .355, .6, .25, "#f6d38a", HOT, dome=.74, curl=-.05, sy=.94, seg=30)
    flower(t, (.27, -.24, 1.31), .085, WHITE, "head", SUN, r3=(.2, 0, .8))
    return t


def crown():
    """A crown of flowers and leaves."""
    t = piece("wear_crown", "hat")
    n = 11
    at = lambda a, dr=0, dz=0: (math.sin(a) * (.345 + dr), -math.cos(a) * (.345 + dr) * .94, 1.315 + .035 * math.cos(a) + dz)
    t.torus((0, 0, 1.315), .34, .024, LEAF, "head", seg=26, ring=5, sy=.94, r3=(-.1, 0, 0))
    for i in range(n):
        a = TAU * i / n
        big = i % 2 == 0
        c = (HOT, WHITE, SUN, "#ff9ec1", WHITE, ORANGE, "#b79bea", WHITE, SUN, "#ff9ec1", WHITE)[i]
        flower(t, at(a, .02), .1 if big else .078, c, "head", SUN if c not in (SUN,) else ORANGE, r3=(-.25, 0, a))
        q = at(a + math.pi / n, .012, .02)
        t.ball(q, (.03, .016, .06), "#4f9f5c", "head", seg=7, rings=5, r3=(0, .7 * (-1) ** i, a))
    return t


def beanie():
    t = piece("wear_beanie", "hat")
    shell(t, t.head, hairline(58, 74, 92), "#4f86e8", grow=.066, zone="hat", rings=7, seg=30)
    # The turned-up edge
    v, seg, line = [], 30, hairline(58, 74, 92)
    for i in range(seg):
        b = TAU * i / seg
        a = line(b)
        d = np.array([math.sin(a) * math.sin(b), -math.sin(a) * math.cos(b), math.cos(a)])
        d = d * (np.abs(d) ** 2.35).sum() ** (-1 / 2.35)
        v.append(t.head.c + d * (t.head.r + .072))
    t.tube(v + [v[0]], .034, WHITE, "head", seg=8, steps=30, caps=(False, False))
    t.ball((0, .02, 1.485), .085, WHITE, "head", seg=12, rings=9)
    return t


def bow():
    t = piece("wear_bow", "hat")
    ribbon(t, (.17, -.12, 1.42), .16, HOT, "head", knot="#b8245f", r3=(-.15, .32, 0), tails=False)
    return t


def frames(name, col, round_=True):
    t = piece(name, "face")
    for s in S:
        t.torus((s * .13, -.355, 1.05), .088, .0135, col, "head", r3=(math.pi / 2, 0, s * .16), seg=20, ring=6, ao=0)
        t.tube([(s * .218, -.335, 1.055), (s * .35, -.2, 1.06), (s * .365, .0, 1.05)], .011, col, "head", seg=5, steps=4)
    t.tube([(-.045, -.36, 1.06), (0, -.372, 1.072), (.045, -.36, 1.06)], .012, col, "head", seg=5, steps=4)
    return t


def glasses(): return frames("wear_glasses", "#c9343f")
def pglasses(): return frames("wear_pglasses", "#2f5fbf")


def backpack():
    t = piece("wear_backpack", "back")
    t.ball((0, .3, .53), (.17, .11, .18), "#ff8a3d", "chest", n=3.2, seg=18, rings=12)
    t.ball((0, .315, .635), (.176, .115, .085), "#e2703a", "chest", n=3, seg=18, rings=9)
    t.ball((0, .395, .47), (.105, .045, .075), "#ffb05e", "chest", n=3, seg=14, rings=8)
    t.ball((0, .44, .58), (.022, .015, .03), SUN, "chest", seg=8, rings=6)
    t.torus((0, .24, .73), .045, .013, "#b8542c", "chest", r3=(math.pi / 2, 0, 0), seg=12, ring=5)
    for s in S:
        t.tube([(s * .1, .19, .7), (s * .115, .02, .745), (s * .125, -.13, .69), (s * .13, -.195, .57), (s * .17, -.12, .46), (s * .15, .16, .42)], .022, "#b8542c", "chest", seg=6, steps=11, flat_y=1)
    return t


def pbow():
    t = piece("wear_pbow", "hat")
    ribbon(t, (0, -.09, 1.42), .15, "#ff5f97", "head", knot=HOT, r3=(-.15, 0, 0), tails=False)
    return t


def ptophat():
    t = piece("wear_ptophat", "hat")
    k = dict(seg=24, zone="hat", r3=(0, .12, 0), pivot=(0, 0, 1.36))
    t.lathe([(.1, 1.345), (.23, 1.35), (.245, 1.37), (.23, 1.385), (.155, 1.385), (.15, 1.45), (.165, 1.62), (.155, 1.64), (0, 1.64)], "#4a3a5f", "head", **k)
    t.lathe([(.158, 1.387), (.16, 1.4), (.158, 1.44)], SUN, "head", **k)
    return t


def pbag():
    t = piece("wear_pbag", "back")
    t.ball((0, .28, .56), (.16, .1, .15), "#4fb0a0", "chest", n=3.2, seg=16, rings=11)
    t.ball((0, .3, .64), (.166, .1, .075), "#3a8f84", "chest", n=3, seg=16, rings=8)
    t.ball((0, .385, .58), (.022, .015, .03), SUN, "chest", seg=8, rings=6)
    return t


def scarf():
    t = piece("wear_scarf", "neck")
    W = "#ffffff"
    t.torus((0, 0, .735), .165, .058, W, "chest", seg=22, ring=8, zone="scarf")
    t.tube([(.09, -.16, .73), (.12, -.24, .64), (.12, -.25, .5)], [.05, .06, .066], W, "chest", seg=9, steps=5, flat_y=.45, zone="scarf")
    for i in range(3): t.tube([(.085 + i * .035, -.25, .51), (.085 + i * .035, -.255, .46)], [.014, .01], W, "chest", seg=5, steps=1, zone="scarf")
    return t


def rod():
    """The fishing rod, in the right hand."""
    t = piece("wear_rod", "hand")
    x, y, z = REF["hand"]
    t.tube([(x, y + .12, z - .1), (x, y - .12, z + .06)], .024, DARKWOOD, "foreR", seg=7, steps=2)
    t.tube([(x, y - .1, z + .05), (x, y - .5, z + .42), (x, y - 1.0, z + .72)], [.016, .011, .005], WOOD, "foreR", seg=6, steps=7)
    t.ball((x + .03, y - .06, z + .005), (.03, .035, .035), RED, "foreR", seg=9, rings=6)
    return t


MAKERS = {"wear_" + f.__name__: f for f in (sunhat, crown, beanie, bow, glasses, backpack, pbow, ptophat, pglasses, pbag, scarf, rod)}
