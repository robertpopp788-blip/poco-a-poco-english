"""Animal heads and tails. Each species is one function: it gets the half-built character and answers how its face sits.
critter() makes the head, runs the species, and draws eyes, cheeks and mouth on whatever came out."""
import math
import numpy as np
from toon import Toon, Ball, TAU, mix, rot
from parts import *

NOSE = "#e4607f"
EARPINK = "#ffb3bd"


def fan(t, c, r, col, bone, inner=None, flat=.32, tilt=0, n=2, seg=14):
    """A round ear: a soft disc with a lighter dish inside."""
    r = (r, r * flat, r) if isinstance(r, (int, float)) else (r[0], r[0] * flat, r[1])
    t.ball(c, r, col, bone, n=n, seg=seg, rings=9, r3=(0, tilt, 0))
    if inner:
        q = rot(0, tilt, 0) @ np.array([0, -r[1] * .55, -r[2] * .06])
        t.ball(np.array(c) + q, (r[0] * .68, r[1] * .62, r[2] * .7), inner, bone, n=n, seg=12, rings=8, r3=(0, tilt, 0), ao=.5)


def point(t, base, tip, r, col, bone, inner=None, tipc=None, s=1, flat=.5):
    """A pointed ear."""
    b, e = np.array(base, float), np.array(tip, float)
    m = b * .5 + e * .5 + np.array([s * r * .16, 0, 0])
    t.tube([b, m, e], [r, r * .72, r * .1], col, bone, seg=9, steps=5, flat_y=flat, bands=[(.62, col), (1, tipc)] if tipc else None)
    if inner:
        o = np.array([0, -r * flat * .62, 0])
        t.tube([b * .85 + e * .15 + o, m + o * .95, b * .2 + e * .8 + o * .5], [r * .6, r * .42, r * .06], inner, bone, seg=8, steps=4, flat_y=.4, ao=.5)


def brush(t, col, tip, r=.13, side=0.0, bands=None, path=None, y=.16):
    p = path or [(0, y, .34), (side * .3, y + .16, .3), (side * .7, y + .27, .44), (side, y + .25, .62), (side * .8, y + .17, .8)]
    t.tube(p, [r * .3, r * .8, r * 1.12, r * .95, r * .12], col, "tail", seg=12, steps=11, bands=bands or [(.68, col), (1, tip)])


def pom(t, r, col, z=.36, y=.24):
    t.ball((0, y, z), r, col, "tail", seg=11, rings=8)


def muzzle(t, w, h, d, z=.955, col=None, n=2.2):
    return t.ball((0, -t.head.r[1] * .8, z), (w, d, h), col or t.light, "head", n=n, seg=16, rings=10, front=True, ao=.6)


def nose(t, z, w=.036, h=.026, col=INK):
    t.lens(0, z, w, h, col, "head", h=.024, seg=12, power=2.6)
    t.lens(-w * .25, z + h * .4, w * .4, h * .28, WHITE, "head", h=.002, seg=7, lift=.022)


def snout(t, pts, rad, col, surf, tip, tip_r=.034, tipc=INK):
    t.tube(pts, rad, col, "head", seg=11, steps=5)
    t.surfaces.append(Ball(*surf))
    t.ball(tip, tip_r, tipc, "head", seg=10, rings=7, ao=.2)


# (rx, ry, rz, squareness) of the head, then the function
def bear(t):
    muzzle(t, .135, .1, .15); nose(t, 1.0, .043, .031)
    for s in t.ears: fan(t, (s * .27, .02, 1.325), .115, t.coat, "ear" + SIDE[s], mix(t.coat, t.light, .6))
    if t.tail: pom(t, .075, t.coat)
    return dict(mouth=dict(z=.925))


def rabbit(t):
    muzzle(t, .1, .068, .1, .95); nose(t, .99, .03, .021, NOSE)
    for s in t.ears:
        b = "ear" + SIDE[s]
        t.J[b] = np.array([s * .2, .02, 1.31])
        t.tube([(s * .17, .02, 1.33), (s * .33, .0, 1.38), (s * .43, -.03, 1.2), (s * .425, -.05, .98)], [.055, .08, .1, .06], t.coat, b, seg=10, steps=8, flat_y=.55)
        t.tube([(s * .43, -.07, 1.25), (s * .455, -.1, 1.14), (s * .445, -.105, 1.02)], [.03, .055, .03], EARPINK, b, seg=8, steps=4, flat_y=.4, ao=.5)
    if t.tail: pom(t, .09, t.light)
    return dict(mouth=dict(z=.945, w=.045, cat=True))


def hare(t):
    muzzle(t, .1, .068, .1, .95); nose(t, .99, .03, .021, NOSE)
    for s in t.ears:
        b = "ear" + SIDE[s]
        t.J[b] = np.array([s * .13, .02, 1.33])
        t.tube([(s * .12, .02, 1.32), (s * .15, .03, 1.52), (s * .2, .0, 1.72), (s * .225, -.03, 1.84)], [.062, .088, .078, .02], t.coat, b, seg=10, steps=8, flat_y=.55, bands=[(.72, t.coat), (1, t.dark)])
        t.tube([(s * .135, -.025, 1.42), (s * .165, -.03, 1.56), (s * .195, -.045, 1.7)], [.03, .052, .025], EARPINK, b, seg=8, steps=4, flat_y=.4, ao=.5)
    if t.tail: pom(t, .09, t.light)
    return dict(mouth=dict(z=.945, w=.045, cat=True))


def fox(t):
    for s in S:
        t.ball((s * .2, -.12, .93), (.19, .18, .14), t.light, "head", seg=14, rings=9, front=True, r3=(0, s * .25, 0), ao=.6)
    snout(t, [(0, -.24, .96), (0, -.36, .945), (0, -.41, .945)], [.11, .068, .04], t.coat, ((0, -.31, .945), (.075, .11, .065)), (0, -.445, .958), (.036, .028, .028))
    for s in t.ears: point(t, (s * .23, .02, 1.25), (s * .33, .03, 1.58), .13, t.coat, "ear" + SIDE[s], mix(t.coat, t.light, .7), t.dark, s)
    if t.tail: brush(t, t.coat, t.light, .15, side=.16)
    return dict(mouth=dict(z=.893, w=.045), eye=(.145, 1.05), cheek=(.25, .945, (.045, .03)), blush=BLUSH)


def squirrel(t):
    muzzle(t, .12, .08, .12, .95); nose(t, .99, .032, .023)
    for s in t.ears: point(t, (s * .2, .02, 1.28), (s * .27, .03, 1.54), .085, t.coat, "ear" + SIDE[s], mix(t.coat, t.light, .6), t.dark, s)
    if t.tail:
        c = mix(t.coat, t.light, .5)
        brush(t, t.coat, c, .19, path=[(0, .16, .32), (.12, .32, .3), (.3, .4, .5), (.36, .36, .82), (.44, .38, 1.08), (.6, .4, 1.06)], bands=[(.8, t.coat), (1, c)])
    return dict(mouth=dict(z=.94, w=.045, cat=True))


def mouse(t):
    muzzle(t, .095, .068, .13, .95); nose(t, .985, .031, .023, NOSE)
    for s in t.ears: fan(t, (s * .33, .04, 1.33), .2, t.coat, "ear" + SIDE[s], "#ffb9c4", flat=.25, tilt=s * .25)
    if t.tail: t.tube([(0, .15, .33), (.06, .32, .24), (.2, .4, .3), (.24, .42, .45), (.18, .42, .56)], [.03, .026, .022, .018, .012], "#f0a6a8", "tail", seg=7, steps=10)
    return dict(mouth=dict(z=.935, w=.04, cat=True))


def otter(t):
    muzzle(t, .15, .09, .13, .95); nose(t, 1.0, .047, .032)
    for s in S:
        if t.ears: fan(t, (s * .32, .02, 1.22), .062, t.dark, "ear" + SIDE[s])
        for i in (0, 1):
            t.stroke([(s * .1, .965 - i * .03), (s * .2, .975 - i * .05), (s * .27, .965 - i * .075)], .0055, t.light, "head", steps=4, lift=.012)
    if t.tail: t.tube([(0, .12, .33), (0, .3, .2), (0, .46, .1), (0, .62, .07)], [.11, .1, .07, .03], t.coat, "tail", seg=10, steps=8, flat_y=.8)
    return dict(mouth=dict(z=.935, w=.06, cat=True))


def cat(t):
    muzzle(t, .105, .062, .09, .95); nose(t, .985, .028, .02, "#f0899a")
    for s in t.ears: point(t, (s * .23, .02, 1.25), (s * .3, .02, 1.53), .125, t.coat, "ear" + SIDE[s], EARPINK, None, s)
    if t.tail: t.tube([(0, .15, .34), (.05, .36, .28), (.18, .44, .46), (.2, .42, .7), (.1, .42, .84)], [.05, .052, .05, .048, .04], t.coat, "tail", seg=9, steps=10, bands=[(.84, t.coat), (1, t.light)])
    return dict(mouth=dict(z=.94, w=.052, cat=True))


def badger(t):
    muzzle(t, .11, .08, .15, .95, WHITE); nose(t, 1.0, .043, .031)
    t.lens(0, 1.18, .055, .2, WHITE, "head", h=.006, seg=14, lift=.004)
    for s in S:
        t.lens(s * .13, 1.09, .068, .19, t.dark, "head", h=.005, seg=14, tilt=-s * .12, lift=.004)
        t.lens(s * .255, 1.02, .06, .13, WHITE, "head", h=.004, seg=12, tilt=-s * .1, lift=.003)
        if t.ears: fan(t, (s * .28, .03, 1.29), .08, t.dark, "ear" + SIDE[s], WHITE)
    if t.tail: t.ball((0, .25, .34), (.06, .1, .06), WHITE, "tail", seg=9, rings=7)
    return dict(mouth=dict(z=.925, w=.045), cheek=(.27, .92, (.04, .03)), blush=BLUSH, white=True, eye=(.13, 1.05, .036, .05))


def hedgehog(t):
    snout(t, [(0, -.2, .97), (0, -.35, .96), (0, -.41, .975)], [.12, .062, .034], t.light, ((0, -.3, .96), (.08, .12, .07)), (0, -.435, .985))
    t.lens(0, 1.0, .27, .2, t.light, "head", h=.004, seg=18)
    i = 0
    for a in (25, 52, 80, 108, 134):
        for b in range(0, 360, 45 if a > 30 else 90):
            i += 1
            a2, b2 = math.radians(a), math.radians(b + a * 1.3)
            d = np.array([math.sin(a2) * math.sin(b2), -math.sin(a2) * math.cos(b2), math.cos(a2)])
            if d[1] < -.35 and d[2] < .72:
                continue
            o, k = t.head.c + d * np.array([.3, .29, .28]), .18 + .03 * (i % 2)
            t.tube([o, o + d * .1 + np.array([0, .02, 0]), o + d * (k + .02) + np.array([0, .06, 0])], [.07, .045, .006], t.dark, "head", seg=5, steps=2, bands=[(.6, t.dark), (1, t.light)], caps=(False, False))
    for s in t.ears: fan(t, (s * .29, -.1, 1.17), .06, mix(t.coat, t.light, .4), "ear" + SIDE[s], EARPINK)
    return dict(mouth=dict(z=.9, w=.045), cheek=(.2, .94, (.045, .03)), eye=(.12, 1.05))


def walrus(t):
    for s in S:
        t.ball((s * .085, -.29, .955), (.115, .1, .085), t.light, "head", seg=14, rings=9, front=True, ao=.6)
        t.tube([(s * .075, -.36, .91), (s * .085, -.385, .83), (s * .08, -.375, .755)], [.028, .024, .008], WHITE, "head", seg=7, steps=5, ao=.4)
        for i in range(3): t.ball((s * (.07 + .045 * (i % 2)), -.39 + .012 * (i % 2), .985 - .03 * i), .008, t.dark, "head", seg=5, rings=3)
        if t.ears: fan(t, (s * .395, .02, 1.02), .04, t.dark, "ear" + SIDE[s])
    nose(t, 1.03, .05, .034)
    if t.tail: t.ball((0, .24, .3), (.13, .13, .05), t.coat, "tail", seg=10, rings=6)
    return dict(mouth=dict(z=.895, w=.035, d=.014), cheek=(.29, .97, (.05, .035)), eye=(.155, 1.1))


def raccoon(t):
    for s in S:
        t.lens(s * .155, 1.035, .115, .075, t.dark, "head", h=.004, seg=16, tilt=s * .3)
        t.lens(s * .17, 1.135, .09, .022, t.light, "head", h=.004, seg=12, tilt=s * .35)
        if t.ears: fan(t, (s * .27, .02, 1.31), .1, t.dark, "ear" + SIDE[s], t.light, flat=.4)
    muzzle(t, .105, .07, .13, .94); nose(t, .985, .04, .028)
    if t.tail: brush(t, t.coat, t.dark, .13, side=.18, bands=[(.3, t.coat), (.42, t.dark), (.54, t.coat), (.66, t.dark), (.78, t.coat), (1, t.dark)])
    return dict(mouth=dict(z=.92, w=.045, cat=True), cheek=(.25, .915, (.042, .028)), white=True, eye=(.13, 1.05, .037, .052))


def redpanda(t):
    for s in S:
        t.lens(s * .245, .965, .085, .12, t.light, "head", h=.006, seg=14, tilt=-s * .35)
        t.lens(s * .15, 1.19, .05, .03, t.light, "head", h=.004, seg=10, tilt=-s * .3)
        t.stroke([(s * .15, .98), (s * .17, .9), (s * .15, .84)], .02, mix(t.coat, t.dark, .7), "head", steps=5)
        if t.ears: point(t, (s * .25, .02, 1.24), (s * .34, .02, 1.5), .125, t.coat, "ear" + SIDE[s], t.light, None, s, .45)
    muzzle(t, .105, .07, .13, .94); nose(t, .985, .04, .028)
    c = mix(t.coat, t.light, .45)
    if t.tail: brush(t, t.coat, t.dark, .13, side=.18, bands=[(.3, t.coat), (.42, c), (.54, t.coat), (.66, c), (.78, t.coat), (1, t.dark)])
    return dict(mouth=dict(z=.92, w=.045, cat=True), cheek=(.25, .915, (.042, .028)))


def beaver(t):
    muzzle(t, .15, .095, .13, .95); nose(t, 1.0, .047, .034)
    t.box((0, -.395, .885), (.07, .03, .065), WHITE, "head", bevel=.3, ao=.3)
    for s in t.ears: fan(t, (s * .3, .02, 1.27), .07, t.dark, "ear" + SIDE[s])
    if t.tail: t.ball((0, .38, .22), (.15, .23, .035), t.dark, "tail", n=2.5, seg=14, rings=7, r3=(-.35, 0, 0))
    return dict(mouth=dict(z=.945, w=.07, d=.012))


def sheep(t):
    muzzle(t, .105, .075, .1, .945, mix(t.coat, t.light, .3)); nose(t, .985, .03, .02, "#c96a70")
    spots = [(0, 0)] + [(38, x) for x in range(0, 360, 60)] + [(72, x) for x in range(50, 311, 37)] + [(104, x) for x in range(75, 286, 35)] + [(134, x) for x in range(100, 261, 40)]
    for a, b in spots:
        a, b = math.radians(a), math.radians(b)
        d = np.array([math.sin(a) * math.sin(b), -math.sin(a) * math.cos(b), math.cos(a)])
        t.ball(t.head.c + d * np.array([.27, .25, .28]), (.135, .135, .125), WHITE, "head", seg=9, rings=7, zone="hair")
    for s in t.ears: t.tube([(s * .3, -.03, 1.08), (s * .42, -.03, 1.06), (s * .5, -.04, .99)], [.04, .062, .02], t.coat, "ear" + SIDE[s], seg=8, steps=5, flat_y=.6)
    if t.tail: pom(t, .09, WHITE)
    return dict(mouth=dict(z=.935, w=.045, cat=True))


def dog(t):
    muzzle(t, .125, .09, .17, .95); nose(t, 1.005, .046, .033)
    t.lens(-.135, 1.06, .1, .12, t.dark, "head", h=.004, seg=16, tilt=.2)
    for s in t.ears:
        b = "ear" + SIDE[s]
        t.J[b] = np.array([s * .28, .02, 1.27])
        t.tube([(s * .24, .02, 1.29), (s * .38, .0, 1.27), (s * .435, -.03, 1.1), (s * .42, -.04, .95)], [.06, .09, .105, .055], t.dark, b, seg=10, steps=7, flat_y=.5)
    if t.tail: t.tube([(0, .17, .36), (0, .32, .42), (0, .38, .58)], [.05, .05, .02], t.coat, "tail", seg=8, steps=5, bands=[(.7, t.coat), (1, t.light)])
    return dict(mouth=dict(z=.925, w=.05, cat=True))


def hamster(t):
    for s in S: t.ball((s * .15, -.2, .945), (.155, .14, .11), t.light, "head", seg=14, rings=9, front=True, ao=.6)
    nose(t, .995, .03, .021, NOSE)
    for s in t.ears: fan(t, (s * .27, .02, 1.31), .085, t.coat, "ear" + SIDE[s], "#ffb9c4")
    if t.tail: pom(t, .045, t.light, .34, .23)
    return dict(mouth=dict(z=.95, w=.04, cat=True), cheek=(.26, .94, (.05, .036)), blush=BLUSH)


def frog(t):
    for s in S:
        t.ball((s * .2, -.1, 1.29), (.135, .13, .135), t.coat, "head", seg=14, rings=10, front=True)
        t.lens(s * .2, 1.31, .088, .092, WHITE, "head", h=.008, seg=16)
        t.lens(s * .035, 1.045, .009, .012, t.dark, "head", h=.002, seg=7)
    t.lens(0, .92, .3, .1, t.light, "head", h=.004, seg=20)
    return dict(mouth=dict(z=.955, w=.15, d=.035, open_w=.085), cheek=(.28, 1.0, (.05, .034)), eye=(.2, 1.31))


def capybara(t):
    t.ball((0, -.24, .985), (.185, .2, .14), mix(t.coat, t.dark, .12), "head", n=2.8, seg=16, rings=11, front=True, ao=.6)
    for s in S:
        t.lens(s * .065, 1.05, .02, .015, INK, "head", h=.004, seg=8)
        if t.ears: fan(t, (s * .25, .05, 1.34), .065, t.dark, "ear" + SIDE[s], mix(t.coat, t.light, .4))
    return dict(mouth=dict(z=.93, w=.06, d=.018), cheek=(.265, 1.0, (.045, .032)), eye=(.205, 1.12))


def goat(t):
    muzzle(t, .105, .085, .16, .945); nose(t, .99, .034, .02, mix(t.dark, INK, .4))
    a, b2 = "#d9b58a", "#b38a63"
    for s in S:
        t.tube([(s * .1, -.02, 1.33), (s * .16, .02, 1.5), (s * .27, .1, 1.58), (s * .35, .14, 1.52)], [.055, .05, .036, .01], a, "head", seg=8, steps=9, bands=[((i + 1) / 9, a if i % 2 else b2) for i in range(9)])
        if t.ears:
            b = "ear" + SIDE[s]
            t.J[b] = np.array([s * .27, .02, 1.14])
            t.tube([(s * .27, .02, 1.15), (s * .4, .0, 1.12), (s * .49, -.01, 1.02)], [.045, .066, .015], t.coat, b, seg=8, steps=5, flat_y=.5)
    t.tube([(0, -.33, .87), (0, -.37, .79), (0, -.35, .7)], [.06, .05, .008], t.light, "head", seg=8, steps=5, zone="hair")
    if t.tail: t.ball((0, .23, .4), (.05, .06, .08), t.light, "tail", seg=8, rings=6)
    return dict(mouth=dict(z=.93, w=.04))


def llama(t):
    muzzle(t, .105, .085, .16, .945); nose(t, .99, .034, .02, mix(t.dark, INK, .4))
    for s in t.ears:
        b = "ear" + SIDE[s]
        t.J[b] = np.array([s * .15, .04, 1.3])
        t.tube([(s * .15, .04, 1.3), (s * .2, .03, 1.46), (s * .15, .01, 1.6)], [.045, .06, .012], t.coat, b, seg=8, steps=6, flat_y=.55)
        t.tube([(s * .16, -.0, 1.36), (s * .2, -.012, 1.46), (s * .165, -.02, 1.54)], [.02, .034, .01], "#ffb9c4", b, seg=7, steps=3, flat_y=.4, ao=.5)
    for x, y, z, r in ((0, -.13, 1.36, .13), (.11, -.09, 1.33, .1), (-.11, -.09, 1.33, .1), (0, .05, 1.38, .13), (.12, .05, 1.33, .1), (-.12, .05, 1.33, .1)):
        t.ball((x, y, z), r, t.light, "head", seg=10, rings=7, zone="hair")
    if t.tail: t.ball((0, .23, .4), (.05, .06, .08), t.light, "tail", seg=8, rings=6)
    return dict(mouth=dict(z=.93, w=.04))


def elephant(t):
    c, d = t.coat, t.dark
    t.tube([(0, -.26, 1.0), (0, -.4, .96), (0, -.47, .84), (0, -.5, .7), (0, -.57, .62), (0, -.66, .65)], [.1, .088, .072, .06, .052, .048], c, "head", seg=11, steps=12,
           bands=[(.4, c), (.43, d), (.52, c), (.55, d), (.64, c), (.67, d), (.94, c), (1, EARPINK)])
    for s in S:
        t.tube([(s * .1, -.31, .9), (s * .13, -.38, .85), (s * .135, -.43, .87)], [.026, .022, .008], WHITE, "head", seg=7, steps=4)
        if t.ears:
            b = "ear" + SIDE[s]
            t.J[b] = np.array([s * .3, .03, 1.1])
            fan(t, (s * .52, .05, 1.08), (.25, .27), c, b, "#ffb9c4", flat=.16, tilt=-s * .1, n=2.3, seg=16)
    if t.tail:
        t.tube([(0, .2, .4), (0, .3, .3), (.03, .31, .18)], [.02, .017, .015], c, "tail", seg=6, steps=4)
        t.ball((.03, .31, .165), .032, d, "tail", seg=7, rings=5)
    return dict(mouth=dict(z=.86, w=.03, d=.01, open_w=.03), eye=(.165, 1.07), cheek=(.255, .955, (.05, .036)))


BIRD = dict(mouth=None, cheek=(.24, .95, (.045, .032)), eye=(.145, 1.06))


def pelican(t):
    t.tube([(0, -.24, 1.0), (0, -.42, .985), (0, -.66, .93)], [.07, .055, .022], GOLD, "head", seg=9, steps=6, flat_y=.6)
    t.ball((0, -.4, .955), (.07, .2, .045), ORANGE, "head", seg=12, rings=8, r3=(.2, 0, 0))
    t.ball((0, -.4, .92), (.075, .2, .085), ORANGE, "open", seg=12, rings=8, r3=(.2, 0, 0))
    return BIRD


def stork(t):
    t.tube([(0, -.24, 1.0), (0, -.45, .98), (0, -.72, .93)], [.055, .04, .01], RED, "head", seg=8, steps=6)
    t.tube([(0, -.24, .965), (0, -.42, .93), (0, -.64, .89)], [.04, .03, .008], mix(RED, INK, .2), "open", seg=7, steps=4)
    return BIRD


def owl(t):
    for s in S:
        t.lens(s * .135, 1.05, .15, .15, t.light, "head", h=.006, seg=20)
        t.tube([(s * .19, .0, 1.33), (s * .29, .0, 1.41), (s * .37, .02, 1.5)], [.07, .05, .008], t.dark, "ear" + SIDE[s], seg=8, steps=4, flat_y=.6)
    t.ball((0, -.335, .985), (.042, .05, .055), GOLD, "head", seg=9, rings=7)
    t.ball((0, -.325, .945), (.03, .034, .022), ORANGE, "open", seg=8, rings=5)
    return {**BIRD, "eye": (.135, 1.06, .062, .072)}


def parrot(t):
    for s in S: t.lens(s * .15, 1.02, .13, .15, t.light, "head", h=.004, seg=18)
    t.tube([(0, -.27, 1.035), (0, -.4, 1.02), (0, -.445, .94), (0, -.42, .885)], [.075, .068, .045, .01], GOLD, "head", seg=10, steps=7)
    t.ball((0, -.35, .925), (.045, .06, .032), mix(GOLD, INK, .3), "open", seg=9, rings=6)
    return BIRD


def mole(t):
    snout(t, [(0, -.2, .98), (0, -.36, .985), (0, -.45, 1.0)], [.13, .075, .045], mix(t.coat, t.light, .25), ((0, -.3, .975), (.09, .13, .075)), (0, -.49, 1.005), (.05, .035, .04), "#f07f92")
    return dict(mouth=dict(z=.91, w=.045), eye=(.135, 1.06, .032, .04), cheek=(.23, .95, (.045, .032)))


def tortoise(t):
    t.lens(0, .93, .2, .09, t.light, "head", h=.004, seg=18)
    for s in S: t.lens(s * .025, 1.0, .008, .008, t.dark, "head", h=.002, seg=6)
    if t.tail: t.tube([(0, .2, .32), (0, .32, .25)], [.05, .01], t.coat, "tail", seg=7, steps=3)
    return dict(mouth=dict(z=.93, w=.075, d=.022), eye=(.14, 1.05))


def gills(t, k=1.0, o0=(.34, .06, 1.14), dz=.075, bone=True):
    """An axolotl's feathery gills."""
    for s in S:
        b = "ear" + SIDE[s]
        t.J[b] = np.array([s * (o0[0] + .02), o0[1], o0[2] - .06])
        for i, (dx, h, q) in enumerate(((.24, .27, 1), (.34, .06, 1.1), (.26, -.14, .85))):
            o = np.array([s * o0[0], o0[1], o0[2] - i * dz * k])
            e = o + np.array([s * dx, .02, h]) * .95 * k
            t.tube([o, o * .5 + e * .5 + np.array([0, 0, .03 * k]), e], [.036 * k, .034 * k, .012 * k], t.dark, b, seg=8, steps=5)
            n = np.array([-(e - o)[2], 0, (e - o)[0]])
            n /= np.linalg.norm(n)
            for j in range(4):
                for u in (1, -1):
                    t.ball(o + (e - o) * (.35 + j * .19) + n * u * .042 * q * k, (.026 * k, .02 * k, .034 * k), mix(t.dark, t.light, .22), b, seg=6, rings=5, ao=.5)


def axolotl(t):
    gills(t)
    t.lens(0, .92, .24, .085, t.light, "head", h=.004, seg=18)
    if t.tail:
        t.tube([(0, .1, .34), (0, .3, .26), (0, .5, .24), (0, .72, .3)], [.13, .11, .075, .015], t.coat, "tail", seg=11, steps=9)
        t.tube([(0, .16, .46), (0, .34, .42), (0, .52, .38), (0, .74, .36)], [.03, .07, .075, .01], t.dark, "tail", seg=7, steps=7)
    return dict(mouth=dict(z=.955, w=.085, d=.03, open_w=.06), eye=(.19, 1.06, .046, .06), cheek=(.29, .97, (.052, .036)))


HEAD = dict(bear=(.37, .33, .325, 2.4), rabbit=(.345, .315, .33, 2.3), fox=(.37, .315, .305, 2.2), squirrel=(.345, .315, .31, 2.3), mouse=(.34, .31, .305, 2.2),
            otter=(.365, .325, .3, 2.5), cat=(.365, .31, .305, 2.35), badger=(.355, .32, .315, 2.3), hedgehog=(.335, .32, .31, 2.2), hare=(.325, .305, .325, 2.3),
            walrus=(.4, .35, .33, 2.6), raccoon=(.37, .315, .305, 2.3), beaver=(.36, .325, .32, 2.5), sheep=(.315, .3, .31, 2.3), dog=(.35, .32, .32, 2.4),
            hamster=(.375, .325, .3, 2.4), redpanda=(.375, .315, .305, 2.3), frog=(.385, .315, .275, 2.4), capybara=(.345, .33, .33, 2.9), goat=(.325, .31, .325, 2.3),
            llama=(.3, .29, .29, 2.3), elephant=(.36, .33, .335, 2.4), pelican=(.315, .3, .31, 2.1), stork=(.29, .285, .29, 2.1), mole=(.34, .32, .31, 2.2),
            tortoise=(.31, .305, .29, 2.3), owl=(.375, .32, .335, 2.4), parrot=(.35, .325, .33, 2.15), axolotl=(.41, .33, .295, 2.4))


def face(t, x=.13, z=1.05, rx=.047, rz=.066, iris="#7a4a3a", lash=False, brow=None, mouth=None, cheek=(.235, .935, (.05, .035)), blush=None, white=False, smile_=True):
    """Eyes, cheeks and mouth, and the bones they hang from."""
    eyes(t, x, z, rx, rz, iris=iris, lash=lash, brow=brow, brow_z=rz + .04, white=white)
    cheeks(t, *cheek, col=blush or mix(t.coat, "#ff6f86", .5))
    if mouth is not None:
        m = {"z": .905, "w": .05, "d": .02, **mouth}
        smile(t, **m)
        t.J["mouth"] = t.J["open"] = np.array([0, t.skin_y(0, m["z"]) or -.33, m["z"]])
    else:
        t.J["open"] = np.array([0, -.25, .965])
    t.J["eyes"] = t.J["happy"] = np.array([0, t.skin_y(x, z) or -.3, z])


def critter(name, sp, coat, light=MILK, dark=None, iris="#7a4a3a", w=1.0, scale=1.0, lash=False, paws=None, brow=None, tail=True, ears=True):
    t = Toon(name, biped(ear=(.24, 0, 1.27)))
    t.scale, t.w, t.coat, t.light, t.dark = scale, w, coat, light, dark or mix(coat, INK, .62)
    t.paw, t.tail, t.ears = paws or coat, tail, S if ears else ()
    h = HEAD[sp]
    t.head = t.ball((0, 0, 1.055), h[:3], coat, "head", n=h[3], seg=20, rings=14, front=True, ao=.7)
    q = globals()[sp](t)
    eye = dict(zip(("x", "z", "rx", "rz"), q.get("eye", ())))
    face(t, **eye, iris=iris, lash=lash, brow=brow, mouth=q["mouth"], cheek=q.get("cheek", (.235, .935, (.05, .035))), blush=q.get("blush"), white=q.get("white", False))
    t.eye = (eye.get("x", .13), eye.get("z", 1.05))
    t.tube([(0, 0, .69), (0, 0, .82)], .1, coat, "head", seg=11, steps=1, caps=(False, False))
    return t
