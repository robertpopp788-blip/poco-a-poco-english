"""party-*.glb: what stands on the islands because of the day (src/world/actors/party.js puts it there).
holiday tree, ofrenda, market stalls, a string of lights, bunting in any colours, balloons, hearts, paper lanterns, petals."""
import sys
sys.dont_write_bytecode = True
from math import cos, pi, sin, tau
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "kit"))
import numpy as np
import scene
from geo import *
from palette import COZY, FIESTA, TALAVERA
from parts import vault
from plants import patch, pine
from props import crate

GOLD, WARM = "#ffc93c", "#ffcf7a"


def star(r, c, d=.09):
    return panel([(sin(tau * i / 10) * (r if i % 2 == 0 else r * .5), cos(tau * i / 10) * (r if i % 2 == 0 else r * .5)) for i in range(10)], d, c, r=.02, both=True).move(0, d / 2)


def present(w, h, c, bow):
    g = box(w, w, h, c, .03) + box(w * 1.03, w * .2, h * 1.02, bow, .01) + box(w * .2, w * 1.03, h * 1.02, bow, .01)
    for s in (-1, 1): g += ball(w * .16, bow, 8, 5).scale(1.3, .7, .8).move(s * w * .16, 0, h + w * .08)
    return g


def holiday():
    p, H, W = COZY, 3.7, 1.25; g = pine(p, 3, H, W)
    colors = ["#e8408f", GOLD, "#5aa9f0", "#fff3d8", "#ff7a4d"]; n = 0
    for i in range(4):
        r = W * (1 - i / 4 * .68); z = H * (.2 + .2 * i * (1 - .05 * i)); k = 8 - i
        for j in range(k):
            a = tau * j / k + i * .55; b = a + pi / k; n += 1
            g += ball(.095 - i * .008, colors[n % 5], 9, 6).mat("gloss").move(cos(a) * r * .97, sin(a) * r * .97, z - .05)
            g += ball(.045, "#ffe2a0", 6, 4).mat("glow").move(cos(b) * r * .74, sin(b) * r * .74, z + H * .12)
    g += star(.27, GOLD).mat("gloss").move(0, 0, H + .16)
    g += present(.44, .36, "#e8408f", "#fff3d8").at(.95, -.75, 0, .4) + present(.34, .26, "#5aa9f0", GOLD).at(.42, -1.12, 0, -.3) + present(.3, .4, GOLD, "#e8408f").at(-.8, -.95, 0, .2)
    return g


def candle(h=.2): return cyl(.045, h, "#fff6e4", 8, bevel=.01) + ball(.034, "#ffd070", 6, 5).scale(1, 1, 1.7).mat("glow").move(0, 0, h + .055)


def papel(w, h, c, holes, seed=0):
    """A sheet of cut paper with a scalloped hem."""
    o = [(-w / 2, 0), (w / 2, 0)]
    for i in range(4): o += [(w / 2 - w / 4 * (i + t), -h - .05 * sin(pi * t)) for t in (.0, .3, .5, .7)]
    o += [(-w / 2, -h)]
    g = panel(o[::-1], .012, c, r=0, both=True)
    for x, z, r in ((0, -h * .45, .062), (-w * .28, -h * .25, .032), (w * .28, -h * .25, .032), (-w * .28, -h * .72, .032), (w * .28, -h * .72, .032)):
        g += panel(circle(r, 6, x, z), .02, holes, r=0, both=True).move(0, -.004)
    return g


def frame(c, back):
    return box(.3, .05, .38, c, .02, floor=True) + box(.2, .06, .28, back, .005, floor=True).move(0, -.005, .05) + ball(.055, "#a9745a", 8, 6).scale(1, .4, 1).move(0, -.035, .22) + ball(.085, "#7d5be0", 8, 6).scale(1, .3, .7).move(0, -.03, .1)


def ofrenda():
    p = TALAVERA; g = Geo(); cloth = ["#e8408f", "#7d3fb5", "#ff8a2a"]
    for i, (w, d, h) in enumerate(((2.5, 1.5, .5), (2.1, 1.0, .95), (1.7, .5, 1.4))):
        y = .75 - d / 2; g += box(w, d, h, cloth[i], .04).move(0, y); front = y - d / 2
        for k in range(5): g += papel(w / 5 * .92, .26, ["#fff3d8", "#ffd166", "#7be0c3"][(k + i) % 3], cloth[i]).move(-w / 2 + w / 5 * (k + .5), front - .02, h)
    for x in (-1.0, -.55, .55, 1.0): g += candle(.16 + .06 * (abs(x) < .8)).move(x, -.5, .5)
    for x in (-.8, .8): g += candle(.24).move(x, .05, .95)
    g += frame("#f5b93c", "#cfe3f4").move(-.32, .5, 1.4) + frame("#2f7f7a", "#f7d98a").move(.32, .5, 1.4)
    # bread, a cup, oranges, sugar skull
    for x, y, z in ((-.25, -.42, .5), (.2, -.5, .5)):
        g += ball(.17, "#dd9a55", 12, 7).scale(1, 1, .62).move(x, y, z + .06)
        for a in (0, pi / 2): g += tube([(cos(a) * -.13, sin(a) * -.13, .1), (0, 0, .19), (cos(a) * .13, sin(a) * .13, .1)], .026, "#f0bd7c", 5).move(x, y, z)
    for i, (x, z) in enumerate(((-.36, .95), (-.2, .95), (-.28, 1.09))): g += ball(.085, "#ff9a2e", 9, 6).move(x, .12, z + .08)
    g += ball(.13, "#fffaf0", 12, 8).move(.28, .1, 1.1) + box(.15, .15, .08, "#fffaf0", .03).move(.28, .08, .97)
    for s in (-1, 1): g += ball(.034, "#e8408f", 6, 4).move(.28 + s * .05, -.015, 1.11)
    # an arch of marigolds, and pots of them on the ground
    R = np.random.default_rng(2)
    for i in range(27):
        a = pi * i / 26; g += ball(.135 * R.uniform(.85, 1.1), mix("#ff9a1f", "#ffc42e", R.random()), 7, 5).move(cos(a) * 1.22, .66 + R.uniform(-.03, .03), 1.15 + sin(a) * 1.25)
    for s in (-1, 1):
        g += tube([(s * 1.22, .66, 0), (s * 1.22, .66, 1.15)], .035, p["wood2"], 6)
        g += lathe([(.13, 0), (.2, .26), (.17, .26)], "#d9714b", 10, soft=30).move(s * 1.42, -.45)
        for j in range(6): g += ball(.105, mix("#ff9a1f", "#ffc42e", R.random()), 7, 5).move(s * 1.42 + cos(j * 1.05) * .12 * (j > 0), -.45 + sin(j * 1.05) * .12 * (j > 0), .34 + .07 * (j == 0))
    return g


def stall(colors, fills, seed=0):
    p = COZY; g = Geo(); W, D = 2.1, 1.0
    for x in (-1, 1):
        for y in (-1, 1): g += cyl(.05, 1.95, p["wood2"], 7).move(x * W / 2, y * D / 2)
    g += box(W + .1, D * .8, .1, light(p["wood"], .15), .03).move(0, -.08, .72) + box(W - .06, .05, .5, p["wood"], .02).move(0, -D / 2 + .04, .2)
    g += vault(W, D, .42, colors, stripes=7, z=1.92, hem=.17)
    for i, f in enumerate(fills): g += crate(p, .56, .26, f, seed + i).turn(x=.0).move((i - 1) * .66, -.16, .8)
    return g


def lights(L=6.0, h=2.75, n=13):
    g = Geo()
    for s in (-1, 1): g += cyl(.055, h, COZY["wood2"], 7).move(s * L / 2, 0) + ball(.09, GOLD, 8).move(s * L / 2, 0, h) + lathe([(.2, 0), (.2, .1), (.08, .16)], COZY["foot"], 10, soft=30).move(s * L / 2, 0)
    f = lambda t: ((t - .5) * L, 0, h - .08 - .5 * 4 * t * (1 - t))
    g += tube([f(t) for t in np.linspace(0, 1, 15)], .014, COZY["ink"], 4)
    for i in range(n): x, y, z = f((i + .5) / n); g += cyl(.022, .05, COZY["ink"], 5, bevel=0).move(x, y, z - .05) + ball(.065, WARM, 8, 6).scale(1, 1, 1.25).mat("glow").move(x, y, z - .12)
    return g


def flags(k, L=6.0, h=2.75, n=15):
    """Every third flag: three of these in three colours are one string."""
    f = lambda t: np.array(((t - .5) * L, 0, h - .08 - .45 * 4 * t * (1 - t))); g = Geo()
    for i in range(k, n, 3):
        a, b = f((i + .1) / n), f((i + .9) / n); m = (a + b) / 2 - (0, 0, .36)
        g += Geo([a, b, m], [(0, -1, .3)] * 3, np.ones((3, 3)), [(0, 2, 1), (0, 1, 2)], ["paint"] * 2)
    return g


def poles(L=6.0, h=2.75):
    g = Geo(); f = lambda t: ((t - .5) * L, 0, h - .08 - .45 * 4 * t * (1 - t))
    for s in (-1, 1): g += cyl(.055, h, "#fff6e8", 7).move(s * L / 2, 0) + ball(.09, GOLD, 8).move(s * L / 2, 0, h) + lathe([(.2, 0), (.2, .1), (.08, .16)], COZY["foot"], 10, soft=30).move(s * L / 2, 0)
    return g + tube([f(t) for t in np.linspace(0, 1, 15)], .014, "#fff6e8", 4)


def bunch(shape):
    g = lathe([(.15, 0), (.13, .16), (0, .2)], GOLD, 10, soft=40); cs = ["#ff6fa3", GOLD, "#6fb7f5", "#ff9166", "#8edbc0"]
    if shape == "heart": cs = ["#ff5d92", "#ffb3cd", "#e8335f", "#ffd3e0", "#ff7fa8"]
    for i, (x, y, z) in enumerate(((0, 0, 2.05), (-.34, .05, 1.78), (.34, .08, 1.74), (-.16, -.16, 1.5), (.2, -.14, 1.46))):
        g += tube([(0, 0, .18), (x * .35, y * .35, .9), (x, y, z - .24)], .008, "#fff6e8", 3, caps=False)
        if shape == "heart":
            o = [(.235 * 16 * sin(t) ** 3 / 16, .235 * (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t)) / 16) for t in np.linspace(0, tau, 22, endpoint=False)]
            b = panel(o, .16, cs[i], r=.06, both=True).move(0, .08)
        else: b = ball(.235, cs[i], 12, 9).scale(1, 1, 1.16) + lathe([(.03, -.31), (0, -.26)], cs[i], 6)
        g += b.mat("gloss").move(x, y, z)
    return g


def lantern():
    """A paper bag with a candle in it."""
    o = [(sin(tau * i / 8) * .13, cos(tau * i / 8) * .1) for i in range(8)]
    g = slab(o, .3, "#ffdf9e", r=0, side="#ffdf9e").mat("glow"); g += ring(.115, .014, "#fff3d8", 10, 4).move(0, 0, .3)
    return g + star(.055, "#e0813a", .02).move(0, -.11, .15)


def petals():
    g = Geo(); R = np.random.default_rng(5)
    for i in range(22):
        a, d = R.random() * tau, .62 * R.random() ** .6; x, y, r, t, z = cos(a) * d, sin(a) * d * .8, R.uniform(.05, .085), R.random() * tau, .012 + .003 * (i % 4)
        g += Geo([(x + cos(t + tau * k / 5) * r, y + sin(t + tau * k / 5) * r * .8, z) for k in range(5)], [(0, 0, 1)] * 5, np.tile(mix("#ff8f1a", "#ffc93c", R.random()), (5, 1)), [(0, 1, 2), (0, 2, 3), (0, 3, 4)], ["paint"] * 3)
    return g


P = dict(holiday=holiday(), ofrenda=ofrenda(), stall_a=stall(("#ff8ea6", "#fff6e8"), ("#e9574f", "#ffb03a", "#8cc963")), stall_b=stall(("#69bfae", "#fff6e8"), ("#f7d25a", "#a97fd6", "#ff8f5a"), 5),
         stall_c=stall(("#3b74d6", "#fff8ec"), ("#e9574f", "#ffcf3f", "#7fbf56"), 9), lights=lights(), flags_a=flags(0), flags_b=flags(1), flags_c=flags(2), poles=poles(), balloons=bunch("round"), hearts=bunch("heart"), lantern=lantern(), petals=petals())
# One file per kind, so a day brings only its own things (party.js: FILE)
FILES = dict(tree=["holiday"], ofrenda=["ofrenda"], stalls=["stall_a", "stall_b", "stall_c"], strings=["lights", "flags_a", "flags_b", "flags_c", "poles"], small=["balloons", "hearts", "lantern", "petals"])
for name, pieces in FILES.items():
    scene.reset(); s = scene.Scene("party_" + name)
    for k in pieces: s.asset(k, P[k], ao=0 if k in ("petals", "flags_a", "flags_b", "flags_c", "lantern") else .8); s.put(k, 0, 0, z=0, label=k)
    keep, s.copies = s.copies, []; s.bake(); s.copies = keep
    s.export(HERE.parent.parent / f"models/party-{name}.glb")
