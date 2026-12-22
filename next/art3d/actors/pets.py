"""The companions: small, on their own four feet (or two, or none), so nobody takes one for a guide or a villager.
They are drawn at the size of a person's head, hung over a little body, then dropped to the ground and scaled."""
import math
import numpy as np
from toon import TAU, mix, spline, rot
from parts import *
from species import critter, fan, HEAD
from people import sockets

HEAD.update(kitten=HEAD["cat"], puppy=(.36, .325, .32, 2.45), koala=(.37, .32, .31, 2.35), dragon=(.35, .32, .315, 2.4), unicorn=(.325, .32, .325, 2.35), penguin=(.345, .32, .32, 2.3),
            duckling=(.33, .315, .31, 2.15))


def pet(name, sp, coat, size=.56, drop=.38, tail_off=(0, .3, .38), **k):
    # The tails in species.py are made for somebody standing up: move them to the back of a four-legged body.
    import toon
    add = toon.Toon.add

    def moved(self, v, f, col, bone, *a, **q):
        if bone == "tail":
            v = np.array(v, float) + np.array(tail_off)
        return add(self, v, f, col, bone, *a, **q)
    toon.Toon.add = moved
    try:
        t = critter(name, sp, coat, scale=size, **k)
    finally:
        toon.Toon.add = add
    t.drop = drop
    t.J["tail"] = t.J["tail"] + np.array(tail_off)
    return t


def quad(t, belly=None, r=(.2, .3, .19), foot=(.082, .1, .055), legr=.072, sock=None, x=.12, long=0, back=None):
    """A small body along the ground with four short legs. Front legs hang on the arms' bones."""
    g, col = t.drop, t.coat
    cy, cz = .2, .7
    def w(p):
        k = max(0, min(1, (p[1] - .1) / .2))
        return {"hips": k, "chest": 1 - k}
    t.J["hips"], t.J["chest"], t.J["head"] = np.array([0, .3, .68]), np.array([0, .1, .7]), np.array([0, .02, .84])
    b = t.ball((0, cy, cz), r, back or col, "chest", n=2.4, seg=20, rings=13, weights=w)
    if belly:
        t.ball((0, cy - .035, cz - .025), (r[0] * .86, r[1] * .97, r[2] * .93), belly, "chest", n=2.4, seg=18, rings=11, weights=w)
    for s in S:
        for bone, fore, y in (("arm", "fore", .03), ("leg", None, .37)):
            a = bone + SIDE[s]
            t.J[a] = np.array([s * x, y, .62])
            if fore:
                t.J[fore + SIDE[s]] = np.array([s * x, y, g + .1])
            t.tube([(s * x * .9, y, .66), (s * x, y, .55), (s * x, y - .005, g + .06)], [legr * 1.25, legr * 1.05, legr], sock or col, a, seg=9, steps=4)
            t.ball((s * x, y - .03, g + foot[2] * .97), foot, t.paw, a, n=2.5, seg=12, rings=7)
    ex, ez = getattr(t, "eye", (.13, 1.05))
    sockets(t, back=(0, cy + .06, cz + r[2] * .97), neck=(0, .03, .82), neck_s=r[0] / .2)
    t.sock["face"] = [0, t.skin_y(0, ez), ez, ex / .13, 1, 1]
    t.sock["back"][3:] = [.78, .78, .78]
    t.info = {"pet": True, "stance": "quad", "eye": ez}
    return t


def upright(t, prof, belly=None, foot=(.085, .115, .03), footc=GOLD, wing=None, wingt=None, legs=True, sy=.95, x=.1):
    """Birds and sprites: two feet and an egg of a body."""
    g = t.drop
    w = lambda p: {"hips": 1.0} if p[2] < g + .1 else {"chest": 1.0}
    t.J["hips"], t.J["chest"], t.J["head"] = np.array([0, 0, g + .08]), np.array([0, 0, g + .16]), np.array([0, 0, .8])
    t.lathe([(.05, g + .035)] + [(r, z) for r, z in prof], t.coat, "chest", seg=20, steps=9, sy=sy, weights=w)
    if belly:
        from clothes import sheet
        p = spline(prof, 20)
        at = lambda z: float(np.interp(z, p[:, 1], p[:, 0]))
        lo, hi = g + .06, .84
        zs = [lo + (hi - lo) * i / 8 for i in range(9)]
        sheet(t, [(z, at(z) + .008) for z in zs], lambda z: max(.05, .95 * math.sqrt(max(0, 1 - ((z - lo) / (hi - lo) * 2 - 1) ** 2 * .9))), belly, sy, w)
    for s in S:
        a = "arm" + SIDE[s]
        t.J[a], t.J["fore" + SIDE[s]] = np.array([s * .2, 0, .75]), np.array([s * .26, 0, .64])
        if wing:
            t.tube([(s * .17, .0, .77), (s * .275, 0, .66), (s * .3, .01, .53)], [.05, .078, .02], wing, a, seg=9, steps=6, flat_y=.5, bands=[(.7, wing), (1, wingt or wing)])
        t.J["leg" + SIDE[s]] = np.array([s * x, 0, g + .1])
        if legs:
            t.ball((s * x, -.05, g + foot[2]), foot, footc, "leg" + SIDE[s], n=2.6, seg=12, rings=6)
    ex, ez = getattr(t, "eye", (.13, 1.05))
    sockets(t, back=(0, max(r for r, z in prof) * .9, .7), neck=(0, 0, .8), neck_s=.95)
    t.sock["face"] = [0, t.skin_y(0, ez), ez, ex / .13, 1, 1]
    t.sock["back"][3:] = [.72, .72, .72]
    t.info = {"pet": True, "stance": "biped", "eye": ez}
    return t


def stripe(t, x, z, w, h, col, tilt=0):
    t.lens(x, z, w, h, col, "head", h=.003, seg=10, tilt=tilt, lift=.003)


# ---------- the three the players begin with ----------
def bunny():
    """Cream, with its ears up: hanging brown ears looked like a puppy."""
    t = pet("bunny", "hare", "#ffeedb", light=WHITE, dark="#ffd3c4", iris="#6a3540", size=.55)
    t.paw = WHITE
    return quad(t, belly=WHITE, foot=(.085, .125, .055))


def parrot():
    t = pet("parrot", "parrot", "#3fae6a", light="#fff3c4", iris="#6a4420", tail=False, size=.52)
    for i, c in enumerate(("#ffa53a", "#ff8a1f", "#ffa53a")):
        t.tube([((i - 1) * .06, .06, 1.35), ((i - 1) * .09, .1, 1.47), ((i - 1) * .14, .19, 1.52)], [.04, .038, .01], c, "earL", seg=7, steps=4)
    t.J["earL"] = np.array([0, .05, 1.33])
    upright(t, [(.15, .43), (.225, .53), (.225, .66), (.19, .78), (.13, .86)], belly=SUN, wing="#16b8a6", wingt="#0f8f9c")
    for i, c in enumerate(("#16b8a6", "#2f8f56", "#ff8a1f")):
        t.tube([((i - 1) * .05, .15, .52), ((i - 1) * .08, .3, .46), ((i - 1) * .1, .46 - abs(i - 1) * .05, .42)], [.05, .05, .02], c, "tail", seg=8, steps=4, flat_y=.4)
    t.J["tail"] = np.array([0, .16, .53])
    return t


def ajo():
    t = pet("ajo", "axolotl", "#ffb3c4", light="#ffe9ee", dark="#e9668a", iris="#7a2f4a", size=.55, tail_off=(0, .3, .36))
    return quad(t, belly="#ffe9ee", r=(.21, .32, .17), x=.16, legr=.06)


# ---------- the fifteen ----------
def kitten():
    t = pet("kitten", "cat", "#f3b06a", light="#fff3e0", iris="#4d9a5a", size=.54)
    for x, h in ((0, .07), (.075, .05), (-.075, .05)):
        stripe(t, x, 1.265 - abs(x) * .2, .017, h, "#d9823c", x * 1.5)
    for s in S:
        for i in (0, 1): t.stroke([(s * .235, 1.0 - i * .045), (s * .3, 1.005 - i * .055)], .009, "#d9823c", "head", steps=3)
    t.paw = "#fff3e0"
    quad(t, belly="#fff3e0")
    for y in (.14, .26, .38):
        t.torus((0, y, .7), .186 if y != .26 else .197, .015, "#d9823c", "chest", r3=(math.pi / 2, 0, 0), sy=.96, seg=16, ring=5, arc=2.4, start=-1.2 + math.pi)
    return t


def puppy():
    t = pet("puppy", "dog", "#fff0dc", light=WHITE, dark="#b8763f", iris="#5a3a26", size=.57)
    quad(t, back="#fff0dc")
    t.ball((.06, .3, .8), (.13, .15, .1), "#b8763f", "hips", seg=12, rings=8)
    t.torus((0, .02, .815), .19, .025, RED, "chest", r3=(.5, 0, 0), seg=18, ring=6)
    t.ball((0, -.17, .72), (.035, .014, .035), SUN, "chest", seg=9, rings=6)
    return t


def fox():
    t = pet("fox", "fox", "#f07f3c", light="#fff1dc", dark="#6a3a34", iris="#6a4420", size=.55)
    t.paw = "#6a3a34"
    return quad(t, belly="#fff1dc", sock="#c9612c")


def panda():
    t = pet("panda", "bear", "#fffaf2", light="#fffaf2", dark="#3f3744", iris="#5a4a5a", size=.58, ears=False, tail=True)
    K = "#3f3744"
    for s in S:
        fan(t, (s * .27, .02, 1.325), .115, K, "ear" + SIDE[s])
        t.lens(s * .14, 1.035, .078, .098, K, "head", h=.002, seg=18, tilt=s * .45, lift=-.004)
    t.paw = K
    quad(t, r=(.22, .3, .2), sock=K, legr=.082, foot=(.09, .1, .06))
    t.torus((0, .06, .72), .175, .055, K, "chest", r3=(math.pi / 2 - .1, 0, 0), sy=.95, seg=18, ring=7)
    return t


def koala_head(t):
    t.ball((0, -.32, 1.0), (.052, .05, .078), "#4a4152", "head", seg=12, rings=9, front=True, ao=.3)
    t.lens(-.012, 1.045, .018, .012, WHITE, "head", h=.002, seg=7)
    for s in S:
        fan(t, (s * .36, .03, 1.22), (.18, .17), t.coat, "ear" + SIDE[s], "#ffd7dc", flat=.35, tilt=s * .2)
        for a in (-.5, 0, .5):
            t.ball((s * (.36 + .12 * math.cos(a)), -.02, 1.2 + .14 * math.sin(a)), (.05, .04, .045), WHITE, "ear" + SIDE[s], seg=8, rings=6)
        t.J["ear" + SIDE[s]] = np.array([s * .27, .03, 1.2])
    pom_ = t.ball((0, .24, .36), .05, t.coat, "tail", seg=8, rings=6)
    return dict(mouth=dict(z=.895, w=.04, d=.016), eye=(.15, 1.05))


def dragon_head(t):
    from species import muzzle
    muzzle(t, .15, .1, .13, .955)
    for s in S:
        t.lens(s * .045, 1.005, .012, .015, t.dark, "head", h=.002, seg=7)
        t.tube([(s * .13, .03, 1.33), (s * .18, .08, 1.46), (s * .16, .12, 1.56)], [.045, .036, .008], "#ffe3a3", "head", seg=8, steps=5)
        b = "ear" + SIDE[s]
        t.J[b] = np.array([s * .31, .03, 1.15])
        t.plate([(0, .05), (s * .2, .12), (s * .15, .02), (s * .19, -.07), (0, -.06)][::s], "#ff9f8a", b, c=(s * .31, .04, 1.15), thick=.03)
    for y, z, r in ((-.12, 1.375, .05), (.04, 1.4, .06), (.18, 1.36, .055)):
        t.tube([(0, y, z - .03), (0, y + .04, z + r * 1.5)], [r, r * .15], "#ff9f8a", "head", seg=7, steps=2, flat_y=1)
    t.tube([(0, .12, .33), (0, .28, .24), (0, .42, .26), (0, .52, .38)], [.12, .09, .055, .03], t.coat, "tail", seg=10, steps=8)
    t.plate([(0, .1), (-.07, .02), (0, -.05), (.07, .02)], "#ff9f8a", "tail", c=(0, .53, .42), thick=.03)
    return dict(mouth=dict(z=.93, w=.06), eye=(.15, 1.08))


def dragon():
    t = pet("dragon", "dragon", "#6fcfae", light="#fff3cf", dark="#2f8f7a", iris="#8a4a9a", size=.58)
    quad(t, belly="#fff3cf", foot=(.085, .1, .055))
    for s in S:      # wings on the fore-body, too small to be any use
        t.plate([(0, 0), (s * .1, .19), (s * .3, .2), (s * .24, .1), (s * .27, .0), (s * .15, -.02)][::s], "#ff9f8a", "chest", c=(s * .12, .16, .84), thick=.026, r3=(-.35, 0, s * .3))
    for y in (.16, .3): t.tube([(0, y, .87), (0, y + .05, .96)], [.05, .008], "#ff9f8a", "chest", seg=7, steps=2)
    t.sock["back"][1] += .02
    return t


def unicorn_head(t):
    from species import muzzle
    muzzle(t, .13, .1, .13, .945, "#ffe3ec")
    for s in S:
        t.lens(s * .04, .985, .01, .014, "#d98aa8", "head", h=.002, seg=7)
        b = "ear" + SIDE[s]
        t.J[b] = np.array([s * .2, .03, 1.3])
        t.tube([(s * .19, .03, 1.29), (s * .24, .03, 1.42), (s * .22, .02, 1.52)], [.05, .055, .01], t.coat, b, seg=8, steps=5, flat_y=.55)
        t.tube([(s * .2, -.0, 1.33), (s * .24, -.005, 1.42), (s * .225, -.008, 1.48)], [.022, .032, .008], "#ffb9cf", b, seg=6, steps=3, flat_y=.4, ao=.5)
    t.tube([(0, -.19, 1.31), (0, -.27, 1.6)], [.042, .008], SUN, "head", seg=9, steps=6, bands=[(i / 6, SUN if i % 2 else "#ffe9a8") for i in range(1, 7)])
    M = ("#ff9fc4", "#c5a5f2", "#8fd3f0", "#ffd98a")
    for i, p in enumerate(([(0, -.12, 1.37), (.12, -.27, 1.36), (.2, -.27, 1.24)], [(0, -.02, 1.39), (.13, .02, 1.43), (.3, -.02, 1.36)], [(0, .1, 1.38), (.04, .24, 1.38), (.02, .34, 1.22)],
                           [(0, .2, 1.3), (-.02, .36, 1.2), (0, .37, 1.0)], [(0, .27, 1.12), (.03, .36, .98), (0, .32, .84)])):
        lock(t, p, .085, M[i % 4], steps=6)
    for i, c in enumerate(M[:3]):
        t.tube([(0, .14, .36), ((i - 1) * .06, .32, .42), ((i - 1) * .1, .42, .28), ((i - 1) * .07, .46, .1)], [.03, .055, .06, .01], c, "tail", seg=8, steps=7)
    return dict(mouth=dict(z=.905, w=.04, d=.016), eye=(.16, 1.07))


def unicorn():
    t = pet("unicorn", "unicorn", "#fffaf5", light="#ffe3ec", iris="#7a5ab0", lash=True, size=.6, drop=.33)
    t.paw = SUN
    return quad(t, r=(.19, .3, .18), foot=(.07, .075, .06), legr=.065)


def cloudsheep():
    t = pet("cloudsheep", "sheep", "#8f86b8", light="#d9d2f0", iris="#3f3566", size=.57)
    t.paw = "#6f669a"
    quad(t, r=(.18, .27, .17), legr=.058, foot=(.068, .08, .05))
    for i, (x, y, z, r) in enumerate(((0, .05, .8, .13), (.13, .12, .76, .13), (-.13, .12, .76, .13), (.12, .3, .78, .14), (-.12, .3, .78, .14), (0, .22, .86, .15), (0, .42, .76, .14),
                                      (.16, .22, .66, .12), (-.16, .22, .66, .12), (.1, .44, .68, .11), (-.1, .44, .68, .11), (.1, .02, .68, .1), (-.1, .02, .68, .1))):
        t.ball((x, y, z), r, WHITE if i % 3 else "#eef4ff", "chest" if y < .2 else "hips", seg=10, rings=8)
    t.sock["back"][2] += .07
    return t


def penguin_head(t):
    from clothes import sheet
    for s in S: t.lens(s * .12, 1.0, .135, .165, t.light, "head", h=.004, seg=18)
    t.lens(0, .93, .12, .1, t.light, "head", h=.004, seg=16)
    t.tube([(0, -.29, .995), (0, -.4, .975)], [.05, .012], GOLD, "head", seg=8, steps=3, flat_y=.6)
    t.tube([(0, -.28, .965), (0, -.36, .95)], [.035, .01], ORANGE, "open", seg=7, steps=2)
    for s in (0, 1): t.tube([(0, .02, 1.36), (.03 + s * .05, .05, 1.46 - s * .03)], [.03, .008], t.coat, "head", seg=6, steps=2)
    return dict(mouth=None, cheek=(.22, .93, (.045, .03)), eye=(.13, 1.05))


def penguin():
    t = pet("penguin", "penguin", "#41567f", light="#fffaf0", iris="#5a4a3a", size=.55)
    upright(t, [(.17, .43), (.25, .53), (.245, .66), (.2, .78), (.13, .86)], belly="#fffaf0", wing="#41567f")
    t.tube([(0, .19, .5), (0, .29, .44)], [.06, .015], "#41567f", "tail", seg=7, steps=2)
    t.J["tail"] = np.array([0, .19, .5])
    return t


def duckling_head(t):
    t.ball((0, -.36, .985), (.1, .1, .028), ORANGE, "head", n=2.4, seg=14, rings=7)
    t.ball((0, -.34, .955), (.08, .085, .022), "#e0702c", "open", n=2.4, seg=12, rings=6)
    for i, (dx, h) in enumerate(((0, .14), (.06, .1), (-.05, .09))):
        t.tube([(0, .0, 1.35), (dx * .6, .0, 1.35 + h * .6), (dx * 1.6, .03, 1.35 + h)], [.035, .03, .008], t.coat, "head", seg=6, steps=3)
    return dict(mouth=None, cheek=(.215, .95, (.045, .032)), eye=(.135, 1.06))


def duckling():
    t = pet("duckling", "duckling", "#ffd95a", iris="#5a3a26", size=.48)
    upright(t, [(.15, .43), (.225, .52), (.23, .63), (.19, .76), (.12, .86)], belly="#fff0b3", wing="#f5bf3a", footc=ORANGE, foot=(.09, .12, .024))
    t.tube([(0, .17, .55), (0, .3, .6), (0, .34, .68)], [.1, .06, .01], "#ffd95a", "tail", seg=8, steps=4)
    t.J["tail"] = np.array([0, .18, .55])
    return t


def hamster():
    t = pet("hamster", "hamster", "#eab574", light="#fff5e6", iris="#4a2c2a", size=.47, drop=.45)
    t.lens(0, 1.21, .04, .1, "#fff5e6", "head", h=.004, seg=12, lift=.003)
    t.paw = "#ffb9c4"
    return quad(t, belly="#fff5e6", r=(.22, .27, .2), legr=.05, foot=(.055, .075, .035))


def frog():
    t = pet("frog", "frog", "#7cc45a", light="#f3f7c9", dark="#4f8f3c", iris="#8a5a1a", size=.5, drop=.42, tail=False)
    quad(t, belly="#f3f7c9", r=(.22, .27, .18), x=.17, legr=.055, foot=(.09, .11, .03))
    for s in S:
        t.ball((s * .2, .33, .6), (.1, .16, .12), "#7cc45a", "leg" + SIDE[s], seg=12, rings=8, r3=(-.3, 0, 0))
        t.ball((s * .09, .25, .86), (.035, .035, .015), "#5da544", "chest", seg=8, rings=5)
    return t


def redpanda():
    t = pet("redpanda", "redpanda", "#d9643a", light="#fff3e0", dark="#5a3436", iris="#4a2c2a", size=.56)
    t.paw = "#5a3436"
    return quad(t, belly="#5a3436", sock="#5a3436")


def koala():
    t = pet("koala", "koala", "#a9a6bd", light="#f1eef7", iris="#5a4a3a", size=.55)
    return quad(t, belly="#f1eef7", r=(.22, .28, .2), legr=.078, foot=(.085, .09, .055))


def jelly_eyes(t, col):
    from species import face
    t.light, t.coat, t.dark = WHITE, col, INK
    face(t, .12, 1.0, .042, .06, iris="#7a5ab0", mouth=dict(z=.905, w=.04, d=.016), cheek=(.2, .92, (.045, .03)), blush="#ff9fc4")
    t.eye = (.12, 1.0)


def starjelly():
    from toon import Toon
    t = Toon("starjelly", biped())
    C, D, G = "#b9a2f5", "#8f73dc", "#ffe08a"
    t.w, t.scale, t.drop = 1, .56, .25
    t.head = t.ball((0, 0, 1.05), (.36, .345, .32), C, "head", n=2.2, seg=22, rings=15, front=True, ao=.6)
    jelly_eyes(t, C)
    for i in range(10):          # the frill of the bell
        a = TAU * i / 10
        t.ball((math.sin(a) * .285, -math.cos(a) * .27, .845), (.095, .09, .07), "#d9ccff" if i % 2 else D, "chest", seg=9, rings=7)
    t.plate(star_pts(.105, .5), G, "head", c=(0, -.215, 1.31), thick=.045, r3=(-.75, 0, 0), back="#ffcf5a")
    for s in S:
        t.plate(star_pts(.04, .5), G, "head", c=(s * .26, -.15, 1.2), thick=.03, r3=(-.5, 0, s * 1.0))
    for i, b in enumerate(("legL", "tail", "legR", "armL", "armR")):
        a = TAU * i / 5 + .6
        x, y = math.sin(a) * .16, -math.cos(a) * .15
        t.J[b] = np.array([x, y, .84])
        if b.startswith("arm"): t.J["fore" + b[3]] = np.array([x * 1.2, y * 1.2, .62])
        t.tube([(x, y, .86), (x * 1.35, y * 1.35, .7), (x * .95, y * .95, .55), (x * 1.4, y * 1.4, .4)], [.05, .042, .036, .012], D if i % 2 else C, b, seg=8, steps=9)
        t.ball((x * 1.4, y * 1.4, .4), .026, G, b, seg=7, rings=5)
    t.J["hips"], t.J["chest"], t.J["head"] = np.array([0, 0, .8]), np.array([0, 0, .84]), np.array([0, 0, .88])
    sockets(t, back=(0, .3, .95), neck=(0, 0, .84), neck_s=1.35)
    t.sock["face"] = [0, t.skin_y(0, 1.0), 1.0, .92, 1, 1]
    t.sock["back"][3:] = [.72, .72, .72]
    t.info = {"pet": True, "stance": "float", "eye": 1.0}
    return t


def mushroom():
    from toon import Toon
    t = Toon("mushroom", biped())
    C, K = "#fff0dc", "#e4574f"
    t.w, t.scale, t.drop = 1, .56, .38
    t.head = t.ball((0, 0, 1.0), (.29, .275, .27), C, "head", n=2.3, seg=20, rings=14, front=True, ao=.7)
    jelly_eyes(t, C)
    t.dark = INK
    # The cap
    t.lathe([(.2, 1.12), (.42, 1.1), (.475, 1.14), (.45, 1.24), (.33, 1.4), (.16, 1.49), (0, 1.51)], K, "head", seg=26, steps=12, zone="hat", bands=[(1.125, "#ffd9c4"), (9, K)])
    for a, z, r, s_ in ((0, 1.27, .435, .08), (.95, 1.33, .385, .065), (-1.0, 1.35, .37, .075), (2.0, 1.27, .435, .075), (-2.1, 1.3, .41, .08), (3.1, 1.36, .36, .065), (.2, 1.455, .22, .055)):
        d = np.array([math.sin(a), -math.cos(a)])
        t.ball((d[0] * r, d[1] * r, z), (s_, s_ * .35, s_), WHITE, "head", seg=11, rings=7, r3=(-.7 - (z - 1.27) * 2.6, 0, a), zone="hat", ao=.3)
    t.coat = C
    upright(t, [(.13, .43), (.19, .5), (.185, .62), (.15, .76), (.1, .84)], footc="#a8643c", foot=(.08, .11, .05), x=.085)
    for s in S:
        t.tube([(s * .15, 0, .72), (s * .24, -.02, .64), (s * .28, -.04, .56)], [.045, .042, .05], C, "arm" + SIDE[s], seg=8, steps=5)
    t.torus((0, 0, .775), .14, .042, LEAF, "chest", seg=18, ring=6)
    t.tube([(.04, -.15, .78), (.09, -.21, .7), (.08, -.2, .62)], [.03, .045, .01], LEAF, "chest", seg=7, steps=4, flat_y=.4)
    t.sock["hat"] = [0, 0, 1.2, 1.12, 1.18, .98]
    t.sock["face"] = [0, t.skin_y(0, 1.0), 1.0, .92, 1, 1]
    return t


# The dogs of the Spanish island
def chispa():
    t = pet("chispa", "dog", "#d99a5a", light="#fff3e0", dark="#8a5230", iris="#4a2c2a", size=.66)
    t.paw = "#fff3e0"
    quad(t, belly="#fff3e0")
    t.torus((0, .02, .815), .19, .028, TEAL, "chest", r3=(.5, 0, 0), seg=18, ring=6)
    return t


def manchas():
    t = pet("manchas", "dog", WHITE, light=WHITE, dark="#4a4152", iris="#4a2c2a", size=.7)
    quad(t)
    for x, y, z, r in ((.13, .12, .78, .08), (-.12, .3, .8, .1), (.1, .4, .74, .08), (-.17, .12, .68, .06)):
        t.ball((x, y, z), (r, r, r * .8), "#4a4152", "chest", seg=10, rings=7)
    t.torus((0, .02, .815), .19, .028, HOT, "chest", r3=(.5, 0, 0), seg=18, ring=6)
    return t


def canela():
    t = pet("canela", "fox", "#b5673c", light="#f3c795", dark="#7a4028", iris="#4a2c2a", size=.62, tail=True)
    quad(t, belly="#f3c795")
    t.torus((0, .02, .815), .19, .028, SUN, "chest", r3=(.5, 0, 0), seg=18, ring=6)
    return t


import species
for _k, _f in dict(koala=koala_head, dragon=dragon_head, unicorn=unicorn_head, penguin=penguin_head, duckling=duckling_head).items():
    setattr(species, _k, _f)

MAKERS = {f.__name__: f for f in (bunny, parrot, ajo, kitten, puppy, fox, panda, penguin, hamster, frog, duckling, redpanda, koala, dragon, unicorn, cloudsheep, starjelly, mushroom,
                                  chispa, manchas, canela)}
