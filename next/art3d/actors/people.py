"""People: the two players and the neighbours of the Spanish island."""
import math
import numpy as np
from toon import Toon, Ball, TAU, mix, spline
from parts import *

TAN, WARM, BROWN, PEACH = "#f0bd94", "#dc9d70", "#b9774c", "#f8cfae"


def human(name, skin=TAN, ears=True, eye_col="#7a4a3a", lash=False, brow="#4a2c2a", wide=1.0, eye=(.127, 1.03, .051, .073), cheek=BLUSH, nose=True, old=False):
    t = Toon(name, biped())
    head = t.ball((0, 0, 1.055), (.35 * wide, .318, .325), skin, "head", n=2.35, seg=22, rings=15, front=True, ao=.7,
                  taper=lambda z: 1 + .045 * math.sin(max(-1, min(1, z)) * -2.2))
    t.head = head
    t.skin = skin
    for s in S if ears else ():
        t.ball((s * .347 * wide, .02, 1.0), (.045, .06, .075), skin, "head", seg=10, rings=7)
        t.ball((s * .366 * wide, .004, 1.0), (.024, .036, .045), mix(skin, "#c65b4e", .35), "head", seg=8, rings=6, ao=.4)
    eyes(t, *eye, iris=eye_col, lash=lash, brow=brow)
    cheeks(t, .21 * wide, .94, (.052, .036), mix(skin, cheek, .62))
    if nose:
        t.lens(0, .972, .024, .018, mix(skin, "#c65b4e", .3), "head", h=.02, seg=10)
    smile(t, .915, .052, .022, col="#6b2f34")
    t.tube([(0, 0, .69), (0, 0, .8)], .085, skin, "head", seg=12, steps=2, caps=(False, False))
    return t


def sockets(t, back=(0, .19, .56), neck=(0, 0, .725), hat=1.0, hat_dz=0, neck_s=1.0):
    h = t.head
    y = t.skin_y(0, 1.03)
    t.sock = {"hat": [h.c[0], h.c[1], h.c[2] + hat_dz, h.r[0] / .35 * hat, h.r[1] / .318 * hat, h.r[2] / .325],
              "face": [0, y, 1.03, h.r[0] / .35, 1, 1], "back": [*back, 1, 1, 1], "neck": [*neck, neck_s, neck_s, 1],
              "hand": [-.31, -.03, .39, 1, 1, 1]}
    return t


def girl():
    t = human("girl", TAN, ears=False, eye_col="#8a5233", lash=True, brow="#4b2a26")
    H, D, SH = "#4b2a26", "#ff86b3", "#a2446f"
    # Hair: a soft fringe parted to one side, and one long braid over the shoulder.
    shell(t, t.head, hairline(56, 104, 128, dip=17, dips=1.75, part=.34), H, grow=.036, seg=40, rings=8, shine="#8a5140",
          bulge=lambda a, b: .035 * math.exp(-((a - .5) ** 2) * 2) + .03 * (math.cos(b) < -.2) * math.sin(a))
    lock(t, [(-.27, -.17, 1.2), (-.345, -.13, 1.07), (-.34, -.11, .93), (-.3, -.12, .85)], .05, H)
    lock(t, [(.27, -.17, 1.2), (.345, -.13, 1.07), (.34, -.12, .95)], .05, H)
    t.ball((0, .12, .93), (.3, .22, .2), H, "head", n=2.3, seg=18, rings=10, zone="hair")
    braid(t, [(.25, .06, .9), (.33, -.06, .78), (.315, -.16, .62), (.28, -.2, .47)], .085, H, "earL", n=5, tie=HOT)
    t.J["earL"] = np.array([.25, .06, .92])
    ribbon(t, (.283, -.225, .475), .075, HOT, "earL", tails=False)
    flower(t, (-.285, -.17, 1.215), .088, WHITE, "head", SUN, r3=(.35, 0, -.95), zone="hair")
    # The dress: a bell with an embroidered hem and puffed sleeves.
    wav = lambda a, z: .035 * math.cos(a * 9) * max(0, (.42 - z) / .24)
    t.lathe([(.1, .235), (.30, .2), (.318, .215), (.3, .28), (.245, .38), (.183, .5), (.178, .56), (.19, .63), (.165, .71), (.09, .745)], D, "chest", seg=30, steps=13, wave=wav,
            zone="dress", weights=lambda p: {"hips": 1.0} if p[2] < .46 else {"chest": 1.0} if p[2] > .54 else {"chest": (p[2] - .46) / .08, "hips": 1 - (p[2] - .46) / .08})
    for z, c, r in ((.262, WHITE, .0085), (.33, WHITE, .0085)):
        rr = .318 if z < .3 else .283
        t.torus((0, 0, z), rr, r, c, "hips", seg=30, ring=4)
    for i in range(12):
        a = TAU * i / 12
        t.ball((math.sin(a) * .306, -math.cos(a) * .306, .296), (.019, .012, .019), [SUN, WHITE, "#7ad0c4"][i % 3], "hips", seg=6, rings=4, r3=(0, 0, a), ao=.3)
    t.torus((0, 0, .505), .184, .021, WHITE, "chest", seg=28, ring=6)
    for s in S:
        t.ball((s * .07, -.115, .725), (.075, .05, .03), WHITE, "chest", n=2.6, seg=12, rings=6, r3=(.55, s * .25, s * .35))
        limb(t, s, TAN, TAN, sleeve=D, cut=.36, zone="dress", r=(.066, .056, .05))
        leg(t, s, TAN, shoe=SH, sole=WHITE, sock=WHITE)
        t.ball((s * .1, -.105, .1), (.03, .012, .012), SUN, "leg" + SIDE[s], seg=6, rings=4)
    ribbon(t, (0, .2, .52), .12, WHITE, "tail", r3=(0, 0, math.pi))
    t.J["tail"] = np.array([0, .18, .53])
    return sockets(t, back=(0, .175, .58))


def boy():
    t = human("boy", WARM, eye_col="#6d4a2a", brow="#2e1d1c")
    H, D = "#33211f", "#17a398"
    shell(t, t.head, hairline(50, 92, 126, dip=15, dips=2.4, part=-.5), H, grow=.034, seg=40, rings=8, shine="#6b4638",
          bulge=lambda a, b: .07 * math.exp(-((a - .45) ** 2) * 2.4) * (1 + .4 * math.cos(b - .5)))
    for pts, r in (([(.02, -.1, 1.37), (-.07, -.24, 1.42), (-.2, -.33, 1.35), (-.27, -.33, 1.24)], .085),
                   ([(.1, -.08, 1.38), (.1, -.24, 1.41), (.05, -.34, 1.33), (-.02, -.355, 1.22)], .08),
                   ([(.16, -.02, 1.36), (.25, -.17, 1.36), (.28, -.25, 1.25), (.25, -.27, 1.16)], .075),
                   ([(-.03, .05, 1.36), (.05, .08, 1.47), (.17, .07, 1.5), (.25, .04, 1.45)], .06),
                   ([(-.05, .1, 1.36), (-.13, .13, 1.46), (-.25, .12, 1.45)], .055)):
        lock(t, pts, r, H)
    t.ball((0, .13, .95), (.29, .2, .15), H, "head", n=2.3, seg=18, rings=10, zone="hair")
    # A hoodie with a sun on it, and short trousers.
    t.lathe([(.12, .3), (.2, .28), (.215, .33), (.2, .4)], NAVY, "hips", seg=24, steps=6, sy=.88)
    t.lathe([(.12, .385), (.225, .375), (.238, .41), (.232, .5), (.218, .6), (.185, .7), (.1, .745)], D, "chest", seg=28, steps=14, sy=.88, zone="dress")
    t.torus((0, 0, .4), .228, .021, mix(D, "#ffffff", .75), "chest", seg=28, ring=6, sy=.88)
    t.ball((0, .1, .73), (.19, .13, .085), D, "chest", n=2.4, seg=18, rings=10, zone="dress")
    t.torus((0, -.02, .735), .125, .045, D, "chest", seg=24, ring=8, zone="dress", r3=(.16, 0, 0))
    for s in S:
        t.tube([(s * .045, -.17, .7), (s * .05, -.2, .64), (s * .048, -.204, .585)], .0095, WHITE, "chest", seg=5, steps=4)
        limb(t, s, WARM, WARM, sleeve=D, cut=1, zone="dress", r=(.07, .064, .06), cuff=mix(D, "#ffffff", .75), hand_r=.066)
        t.tube([(s * .1, 0, .36), (s * .104, 0, .235)], [.092, .1], NAVY, "leg" + SIDE[s], seg=12, steps=3)
        leg(t, s, WARM, x=.104, r=.06, shoe=WHITE, sole=ORANGE, sock=WHITE, foot=(.084, .128, .062))
        t.ball((s * .104, -.12, .095), (.045, .03, .012), D, "leg" + SIDE[s], seg=8, rings=4)
    y = -.2
    t.ball((0, y - .004, .53), (.045, .018, .045), SUN, "chest", seg=12, rings=6, ao=.3)
    for i in range(8):
        a = TAU * i / 8
        t.ball((math.sin(a) * .068, y - .001 + .01 * abs(math.sin(a)), .53 + math.cos(a) * .068), (.0095, .012, .019), SUN, "chest", seg=6, rings=4, r3=(0, a, 0), ao=.3)
    return sockets(t, back=(0, .2, .56), hat=1.03, hat_dz=.045)
