"""The buildings of the English island. Each is known from afar by its shape: a teapot, a pencil, an open book, a striped market, three shop fronts."""
from math import cos, pi, sin, tau

import numpy as np

import letters
from geo import *
from palette import COZY as p
from parts import *
from plants import *
from plants import _crown
from props import *


INK, MILK = "#4a2b55", "#fffaf0"
def name(t, h=.36, board=INK, rim=None, c=MILK, **k): return letters.sign(t, h, c, board, rim or p["gold"], **k)
def post_name(t, h=.26, board=INK):
    """A name on two posts, for what has no wall."""
    g = name(t, h, board); w = letters.wide(t, h) / 2; return g.move(0, 0, 1.0) + join(*(cyl(.05, 1.1, p["wood2"], 7).move(s * w * .8, .02) for s in (-1, 1)))


def teapot():
    """Chat Café: a big teapot. Door to the south, terrace in front."""
    pink, pale = "#ffb3c1", "#ffe9e4"
    prof = [(2.35, 0), (2.5, .12), (2.95, .75), (3.18, 1.45), (3.1, 2.15), (2.75, 2.8), (2.2, 3.28), (1.75, 3.45)]
    zs = spline(prof, 18)
    g = lathe([(r, z) for r, z in zs], pink, 36, soft=60, close=False).grad(mix(pink, "#e5789d", .3), light(pink, .35), 0, 3.4)
    g += lathe([(2.45, 0), (2.62, .02), (2.62, .22), (2.4, .3)], p["foot"], 36, soft=40, close=False)
    b = [(r + .015, z) for r, z in zs if .95 < z < 2.25]                # a painted band of cream
    g += lathe([(b[0][0] - .02, b[0][1] - .01)] + b + [(b[-1][0] - .02, b[-1][1] + .01)], pale, 36, soft=60, close=False)
    for r0, z0 in (b[0], b[-1]): g += ring(r0 + .01, .045, p["gold"], 36, 4).move(0, 0, z0)
    g += lathe([(1.95, 3.4), (2.0, 3.5), (1.9, 3.62), (1.55, 3.95), (1.0, 4.25), (.42, 4.4), (.3, 4.42)], p["roof2"], 32, soft=45, close=False).grad(dark(p["roof2"], .1), light(p["roof2"], .3), 3.4, 4.4)
    g += ring(1.96, .06, p["gold"], 32, 6).move(0, 0, 3.52) + lathe([(.3, 4.38), (.16, 4.5), (.2, 4.6), (.36, 4.78), (.36, 4.95), (.2, 5.1), (0, 5.14)], p["gold"], 14, soft=60)
    # spout to the east, handle to the west
    g += tube([(2.6, 0, 1.0), (3.6, 0, 1.35), (4.05, 0, 2.3), (4.7, 0, 3.0)], [.72, .52, .36, .3], pink, 14, steps=12, caps=False).grad(mix(pink, "#e5789d", .25), light(pink, .35), .5, 3)
    g += lathe([(.3, 0), (.42, .06), (.42, .16), (.24, .16), (.22, .02)], p["gold"], 14, soft=40, close=False).turn(y=.72).move(4.62, 0, 2.93)
    g += tube([(-2.7, 0, 2.7), (-3.7, 0, 3.0), (-4.25, 0, 2.2), (-3.9, 0, 1.2), (-2.95, 0, .85)], [.24, .27, .27, .25, .22], p["roof2"], 12, steps=16, caps=False).grad(dark(p["roof2"], .1), light(p["roof2"], .25), .8, 3)
    # porch
    q = box(1.75, 1.3, 2.05, p["wall"], .06).grad(mix(p["wall"], "#e2a9b0", .22), p["wall"], 0, 1.4)
    q += (gable(1.3, 1.75, 2.05, .8, p["wall"], over=.25, sag=.06) + gable_roof(1.3, 1.75, .8, [p["roof2"], light(p["roof2"], .2)], over=.25, ends=.2, rows=4, tile=.42, sag=.06, z=2.05)).turn(z=pi / 2)
    g += q.move(0, -2.75) + door(p, .95, 1.6, p["roof3"], steps=1).move(0, -3.4) + lamp_wall(p).move(-.72, -3.4, 1.55)
    for a in (-.95, .95):                                              # round windows, following the wall
        g += window(p, .95, .95, "round", sill=False).move(0, 0, 1.1).move(0, -3.12).turn(z=a)
    cup = lathe([(.1, 0), (.3, .12), (.36, .4), (.33, .4), (.26, .14)], p["trim"], 14, soft=40, close=False) + ring(.13, .035, p["trim"], 10, 5).turn(x=pi / 2).move(.38, 0, .24)
    cup += cyl(.42, .04, p["cloth"], 16).move(0, 0, -.02) + cyl(.31, .01, "#a8714c", 12, bevel=0).move(0, 0, .33)
    return g + name("CHAT CAFÉ", .46, "#c2305f").move(0, -3.62, 2.72) + cup.scale(1.15).move(0, -3.3, 3.62)


def pencil(h=6.6, r=.52):
    o = [(r * cos(tau * i / 6 + pi / 6), r * sin(tau * i / 6 + pi / 6)) for i in range(6)]
    g = slab(o, h - 1.35, p["gold"], r=0, soft=1)
    for x, y in o: g += box(.05, .05, h - 1.4, light(p["gold"], .4), .02).move(x * .98, y * .98)
    g += lathe([(r * .97, h - 1.36), (r * .32, h - .42)], "#ffdcb0", 12, soft=1, close=False) + lathe([(r * .34, h - .45), (0, h)], p["ink"], 10, close=False)
    for i in range(6): g += panel([(-.22, 0), (.22, 0), (0, .3)], .02, p["gold"], r=0).move(0, -r * .86, h - 1.37).turn(z=tau * i / 6)
    return g + lathe([(r + .05, 0), (r + .05, .5), (r + .02, .55)], "#f2a0b5", 14, soft=40) + lathe([(r + .07, .5), (r + .07, .92)], p["metal"], 14, soft=40, close=False) + ring(r + .07, .035, p["trim"], 14, 5).move(0, 0, .71)


def block_letter(ch, c, s=.62):
    g = box(s, s, s, c, .06, top=light(c, .25)) + panel(rounded(s * .74, s * .74, .06, 3, 0, s / 2), .012, light(c, .72), r=0).move(0, -s / 2 + .002)
    return g + text(ch, s * .72, .03, dark(c, .35)).move(0, -s / 2 - .008, s * .26)


def workshop():
    """Grammar Workshop: a mint-roofed workshop with a giant pencil for a chimney."""
    w, d, h = 5.2, 3.8, 2.35; roofs = [p["roof3"], light(p["roof3"], .22)]
    g = walls(w, d, h, p["wall"], p["foot"], seed=1) + gable(w, d, h, 2.0, p["wall"]) + gable_roof(w, d, 2.0, roofs, z=h, rows=6, tile=.62)
    for x in (-w / 2 + .05, w / 2 - .05): g += box(.16, .12, h, p["wood"], .03).move(x, -d / 2 - .03)
    g += box(w + .04, .12, .16, p["wood"], .03, floor=True).move(0, -d / 2 - .03, h - .2)
    g += door(p, 1.7, 1.75, p["roof"], style="square", glass=False, steps=1).move(-.55, -d / 2)
    for i in (-1, 1): g += panel(rounded(.6, .5, .08, 3, 0, 1.35), .12, p["glass"], r=0).mat("glow").move(-.55 + i * .42, -d / 2)
    g += window(p, .95, 1.0, "square", bars=(2, 1), box_=True, seed=2).move(1.55, -d / 2, .85)
    q = box(1.3, 1.5, 1.1, p["wall"], .05).move(0, 0, h + .1)          # dormer
    q += (gable(1.5, 1.3, h + 1.2, .62, p["wall"], over=.2, sag=.05) + gable_roof(1.5, 1.3, .62, roofs, over=.2, ends=.16, rows=3, tile=.42, sag=.05, z=h + 1.2)).turn(z=pi / 2)
    g += (q.move(0, -.55) + window(p, .72, .72, "round", sill=False).move(0, -1.3, h + .42)).move(-.55, 0)
    return g + name("GRAMMAR", .42, "#1f6f62").move(-.55, -2.42, 2.0) + pencil(6.7).move(w / 2 + .25, .35)


def book_house():
    """Translate: a house whose roof is an open book, spine up, with a ribbon."""
    w, d, h = 4.6, 4.0, 2.25; g = walls(w, d, h, p["wall3"], p["foot"], seed=3)
    rise, L, W, blue, gold = 2.0, d / 2 + .42, w / 2 + .75, "#6f8fe0", p["gold"]
    f = lambda x, k=0: rise + .16 - abs(x) / W * (rise + .62) + .34 * sin(pi * min(1, abs(x) / W)) + k      # the pages belly out
    xs = np.linspace(-w / 2, w / 2, 17)
    prof = [(w / 2, -.2)] + [(x, f(x) - .1) for x in xs[::-1]] + [(-w / 2, -.2)]
    g += slab(prof, d, light(p["wall3"], .2), r=0, soft=1, bottom=True).turn(x=pi / 2).move(0, d / 2, h)
    for s in (-1, 1):                                                  # leaves of paper, then the cover on top
        for k, (inset, lo, hi, c, e) in enumerate(((.16, -.06, .10, "#fff1d4", .10), (.10, .10, .22, "#fffaf0", .05), (0, .22, .36, blue, 0))):
            xx = np.linspace(.02, W - inset, 9)
            o = [(s * x, f(x, hi)) for x in xx] + [(s * x, f(x, lo)) for x in xx[::-1]]
            g += slab(o, 2 * (L - e), c, r=.02 if k < 2 else .035, soft=30, bottom=True).turn(x=pi / 2).move(0, L - e, h)
        on = lambda u, v: np.array([s * u, v, h + f(u, .375)])
        for u0, v0, u1, v1 in ((.45, -L + .3, W - .3, -L + .3), (.45, L - .3, W - .3, L - .3), (.45, -L + .3, .45, L - .3), (W - .3, -L + .3, W - .3, L - .3)):
            g += tube([on(u0 + (u1 - u0) * t, v0 + (v1 - v0) * t) for t in np.linspace(0, 1, 7)], .028, gold, 5)
        st = slab([((.42 if i % 2 == 0 else .19) * cos(tau * i / 10 + pi / 2), (.42 if i % 2 == 0 else .19) * sin(tau * i / 10 + pi / 2)) for i in range(10)], .05, gold, r=.015)
        u = 1.6; a = np.arctan((f(u + .05) - f(u - .05)) / .1); g += st.turn(z=pi / 2).turn(y=-s * a).move(*on(u, 0))
    g += tube([(0, -L - .02, h + f(0, .2)), (0, L + .02, h + f(0, .2))], .24, blue, 14).grad(blue, light(blue, .3))          # the spine
    for y in (-L * .7, -L * .35, L * .35, L * .7): g += ring(.25, .035, gold, 14, 5).turn(x=pi / 2).move(0, y, h + f(0, .2))
    r = [[(x + .05 * sin(t * 5), -L - .1 - .05 * sin(t * 4), h + f(0) - 1.2 * t) for x in (.05, .33)] for t in np.linspace(0, 1, 7)]
    r[-1][0] = tuple(np.array(r[-1][0]) - (0, 0, .16)); g += sheet(r, p["accent"], two=True)
    g += door(p, 1.0, 1.65, p["roof"], steps=1).move(0, -d / 2)
    for x in (-1.55, 1.55): g += window(p, .72, .95, "arch", box_=True, seed=int(x + 3)).move(x, -d / 2, .8)
    for s, ch, c in ((-1, "A", p["cloth"]), (1, "Ñ", p["roof3"])):     # two speech bubbles
        q = panel(rounded(.92, .7, .26, 5), .1, light(c, .8), r=.03) + panel([(s * .1, -.3), (s * .42, -.3), (s * .5, -.56)], .09, light(c, .8), r=.01, both=True) + text(ch, .5, .05, dark(c, .1)).move(0, -.1, -.17)
        g += q.move(s * .54, -L - .02, h + .42)
    return g + name("STORY HOUSE", .36, "#2f55b0").move(0, -L - .12, 1.72)


def market():
    """Word Market: an open hall under a striped barrel roof, its name in letter tiles."""
    w, d, h = 7.2, 4.4, 2.3; wood = p["wood"]; g = slab(rounded(w + .7, d + .7, .5, 5), .16, p["stone"], r=.05, side=p["foot"])
    for x in (-w / 2 + .15, -w / 6, w / 6, w / 2 - .15):
        for y in (-d / 2 + .15, d / 2 - .15): g += box(.2, .2, h, light(wood, .25), .04).move(x, y, .14) + box(.34, .34, .2, p["foot"], .04).move(x, y, .14)
    for y in (-d / 2 + .15, d / 2 - .15): g += box(w + .1, .2, .24, light(wood, .2), .04, floor=True).move(0, y, h)
    g += vault(w, d, 1.75, ["#ffcf6e", "#fff8ec"], stripes=9, z=h + .2, over=.3)
    for s in (-1, 1): g += panel([((d / 2) * cos(a), 1.62 * sin(a)) for a in np.linspace(0, pi, 13)], .1, "#ffe9b8", r=.02, both=True).turn(z=s * pi / 2).move(s * (w / 2 - .02), 0, h + .22)
    g += box(w - .3, .12, h - .2, p["wall5"], .03).move(0, d / 2 - .2, .14)          # a board of picture tiles
    cs = [p["roof"], p["roof2"], p["roof3"], p["roof4"], p["roof5"], p["bloom"]]
    for i in range(8):
        for j in range(2): g += panel(rounded(.62, .62, .1, 3), .09, mix(cs[(i * 2 + j * 3) % 6], "#ffffff", .25), r=.03).move(-2.73 + i * .78, d / 2 - .26, 1.1 + j * .74)
    fruit = ["#f0718a", "#ffb347", "#8fcf6f", "#a98be0"]
    for i, x in enumerate((-2.35, 0, 2.35)):
        g += box(1.9, .8, .72, light(wood, .15 + .1 * (i % 2)), .05, top=light(wood, .45)).move(x, -d / 2 + .75, .14)
        for j in (-1, 1): g += crate(p, .72, .2, fruit[(i * 2 + (j > 0)) % 4], seed=i * 3 + j + 1).move(x + j * .45, -d / 2 + .72, .86)
    return g + name("WORD MARKET", .56, "#a8541e").move(0, -d / 2 - .36, h + .12)


def shop_front(w, h, wall, roof, awn, i, icon, called, board):
    """One narrow shop with its gable to the street."""
    d, rise = 3.6, 1.35 + .2 * (i % 2); g = walls(w, d, h, wall, p["foot"], seed=i + 5)
    g += (gable(d, w, h, rise, wall, over=.16, sag=.05) + gable_roof(d, w, rise, [roof, light(roof, .2)], over=.16, ends=.12, rows=4, tile=.62, sag=.05, z=h)).turn(z=pi / 2)
    x = -.55 if i % 2 == 0 else .55
    g += door(p, .8, 1.5, roof, style="arch", steps=1).move(x, -d / 2) + window(p, 1.1, 1.05, "square", bars=(1, 0)).move(-x * .95, -d / 2, .62)
    g += awning(w - .3, .72, .36, (awn, p["cloth2"]), 6).move(0, -d / 2, 2.02)
    if h > 3.2: g += window(p, .6, .8, "arch", box_=True, seed=i).move(0, -d / 2, 2.88)
    return g + panel(circle(.4, 20), .1, p["trim"], r=.03).move(0, -d / 2 - .02, h + .5) + icon.move(0, -d / 2 - .13, h + .5) + name(called, .34, board, fit=2.35).move(0, -d / 2 - .14, 2.02)


def hammer():
    return (box(.07, .05, .46, p["wood"], .02, floor=True).move(0, 0, -.27) + box(.32, .07, .15, p["metal"], .03, floor=True).move(0, 0, .12)).turn(y=.5)


def chair():
    c = p["roof"]; g = box(.34, .06, .16, c, .03, floor=True).move(0, 0, -.12) + box(.3, .05, .26, light(c, .2), .05, floor=True).move(0, .01, 0)
    for s in (-1, 1): g += box(.09, .08, .24, c, .03, floor=True).move(s * .19, 0, -.14)
    return g


def paw():
    c = p["roof2"]; g = ball(.13, c, 10).scale(1.15, .35, .9).move(0, 0, -.17)
    for x, z in ((-.17, .02), (-.06, .13), (.06, .13), (.17, .02)): g += ball(.06, c, 8).scale(1, .5, 1.1).move(x, 0, z - .05)
    return g


def arcade():
    """Three shops in one row: hardware, furniture, pets."""
    g = shop_front(3.0, 2.75, p["wall4"], p["roof5"], p["roof5"], 0, hammer(), "HARDWARE", "#27599c").move(-3.0, 0)
    return g + shop_front(3.0, 3.7, p["wall5"], p["roof"], p["cloth"], 1, chair(), "FURNITURE", "#b03a5e") + shop_front(3.0, 2.75, p["wall3"], p["roof2"], p["roof2"], 2, paw(), "PETS", "#6b4bb0").move(3.0, 0)


def cottage(wall, roof, seed=0):
    w, d, h = 3.0, 2.5, 1.9; g = walls(w, d, h, wall, p["foot"], seed=seed)
    g += gable(w, d, h, 1.5, wall) + gable_roof(w, d, 1.5, [roof, light(roof, .2)], z=h, rows=5, tile=.6) + chimney(p, .9, .36).move(.8, .5, h + .8)
    return g + door(p, .8, 1.42, p["roof3"]).move(-.5, -d / 2) + window(p, .66, .8, "arch", box_=True, seed=seed).move(.75, -d / 2, .72)


def great_tree():
    """The landmark: an old blossom tree."""
    g = tube([(0, 0, -.3), (.1, 0, 1.2), (-.12, .05, 2.6), (.15, 0, 4.1)], [1.15, .62, .52, .46], p["bark"], 14, steps=10, caps=False)
    for i in range(7):
        a = tau * i / 7 + .3; r = 1.5 + .35 * (i % 3)
        g += tube([(cos(a) * .3, sin(a) * .3, .75), (cos(a) * .85, sin(a) * .85, .2), (cos(a) * r, sin(a) * r, -.12)], [.34, .22, .08], p["bark"], 7, steps=5, caps=False)
    for a, L, z, up in ((.15, 2.7, 2.9, 1.5), (2.0, 2.5, 3.2, 1.7), (3.3, 2.8, 2.8, 1.5), (4.6, 2.2, 3.4, 1.6), (5.5, 2.4, 3.1, 1.8)):
        g += tube([(0, 0, z - .6), (cos(a) * L * .45, sin(a) * L * .45, z + up * .35), (cos(a) * L, sin(a) * L, z + up)], [.36, .27, .16], p["bark"], 8, steps=6, caps=False)
    g.grad(p["bark2"], light(p["bark"], .1), 0, 3.2)
    balls = [(0, 0, 6.2, 2.2), (.2, .2, 7.6, 1.6)]
    for i in range(9): a = tau * i / 9; balls.append((cos(a) * 2.95, sin(a) * 2.55, 5.0 + .5 * sin(i * 2.3), 1.28 + .18 * cos(i * 1.7)))
    for i in range(7): a = tau * i / 7 + .4; balls.append((cos(a) * 2.0, sin(a) * 1.8, 6.6 + .35 * cos(i * 2.1), 1.2 + .12 * sin(i * 1.9)))
    for i in range(3): a = tau * i / 3; balls.append((cos(a) * .9, sin(a) * .9, 8.1, .95))
    c = _crown(balls, mix(p["bloom_dark"], p["bloom"], .35), p["bloom"], light(p["bloom2"], .25), detail=.26, tris=3000, smooth=2, k=.4)
    return g + c + sprinkle(c, 90, ["#fff2f2", "#ffd9e2", "#ffc2d2"], 3, .17, up=-.1, centers="#ffcf7d")


def swing(h=4.1):
    g = box(.95, .32, .07, p["wood"], .02, floor=True).move(0, 0, .45)
    for s in (-1, 1): g += tube([(s * .36, 0, .5), (s * .36, 0, h)], .022, p["cloth2"], 5)
    return g


def lantern(c, drop=.9):
    g = tube([(0, 0, 0), (0, 0, -drop)], .012, p["ink"], 4)
    g += lathe([(.08, -drop - .5), (.2, -drop - .4), (.25, -drop - .24), (.2, -drop - .08), (.08, -drop)], c, 12, soft=180).mat("glow")
    return g + cyl(.09, .05, p["ink"], 8).move(0, 0, -drop - .02) + cyl(.09, .05, p["ink"], 8).move(0, 0, -drop - .53)


def pony(c, mane):
    g = blob([(0, .3, .78, .27), (0, 0, .76, .25), (0, -.3, .8, .27), (0, -.48, 1.02, .17), (0, -.6, 1.22, .17), (0, -.76, 1.16, .13)], c, detail=.075, tris=200, smooth=3).grad(dark(c, .1), light(c, .2))
    for x in (-.13, .13):
        for y, k in ((-.3, -.14), (.32, .16)): g += tube([(x, y, .7), (x, y + k * .6, .42), (x, y + k, .2)], [.1, .075, .06], c, 7) + cyl(.075, .1, mane, 8).move(x, y + k, .12)
        g += lathe([(.05, 0), (0, .13)], c, 6, close=False).move(x * .6, -.56, 1.36) + ball(.025, p["ink"], 6).move(x * 1.05, -.7, 1.22)
    for i in range(6): t = i / 5; g += ball(.09, mane, 7).move(0, -.5 + .36 * t, 1.42 - .42 * t)
    g += tube([(0, .52, .88), (0, .72, .82), (0, .74, .5)], [.09, .1, .04], mane, 7, steps=5)
    return g + box(.36, .34, .1, p["accent"], .04, floor=True).move(0, 0, 1.0)


def carousel():
    """-> (still base, turning part)."""
    base = lathe([(3.05, 0), (3.05, .2), (2.95, .28), (2.6, .28)], p["foot"], 36, soft=40) + ring(3.05, .05, p["gold"], 36, 5).move(0, 0, .22)
    g = cyl(2.85, .1, p["wall"], 36).move(0, 0, .28) + ring(1.9, .04, p["cloth"], 36, 4).scale(1, 1, .4).move(0, 0, .38)
    g += lathe([(.62, .3), (.62, .5), (.5, .6), (.5, 2.7), (.7, 2.95)], p["wall5"], 12, soft=20, close=False)
    for i in range(6): g += panel(rounded(.34, .9, .15, 3, 0, 1.65), .02, p["trim"], r=0).move(0, -.49).turn(z=tau * i / 6)
    cs = [("#fff6ee", p["roof"]), (p["wall3"], p["roof2"]), (p["wall4"], p["roof3"]), ("#ffe1ba", p["roof4"]), ("#fff6ee", p["roof5"]), ("#ffd0da", p["accent"])]
    for i, (c, m) in enumerate(cs):
        q = pony(c, m).move(0, 0, .12 * (i % 2) + .2) + tube([(0, 0, .3), (0, 0, 3.0)], .035, p["gold"], 6)
        g += q.turn(z=pi / 2).move(0, -1.95).turn(z=tau * i / 6)
    n = 12
    for i in range(n):
        a0, a1 = tau * i / n, tau * (i + 1) / n; c = p["cloth"] if i % 2 == 0 else p["cloth2"]
        q = sheet([[(3.1 * t * cos(a), 3.1 * t * sin(a), 4.15 - 1.15 * t ** .8) for a in np.linspace(a0, a1, 4)] for t in np.linspace(.02, 1, 6)], c)
        q.T = q.T if q.N[:, 2].mean() > 0 else q.T[:, ::-1]; q.smooth(); g += q
        u = q.copy().move(0, 0, -.06); u.T = u.T[:, ::-1]; u.N = -u.N; g += u.paint(light(p["wall5"], .1))
        am, hw = (a0 + a1) / 2, 3.1 * sin(pi / n)
        o = [(-hw, .06)] + [(-hw * cos(pi * k / 6), -.08 - .3 * sin(pi * k / 6)) for k in range(7)] + [(hw, .06)]
        g += panel(o, .05, light(c, .1) if i % 2 else p["gold"], r=.015, both=True, soft=60).move(0, -3.1 * cos(pi / n)).turn(z=am + pi / 2).move(0, 0, 3.0)
    return base, g + ball(.2, p["gold"], 12).move(0, 0, 4.1) + lathe([(.07, 4.4), (0, 4.8)], p["gold"], 8)


def zip_tower(h=3.2):
    g = Geo()
    for x, y in ((-.7, -.7), (.7, -.7), (.7, .7), (-.7, .7)): g += tube([(x * 1.15, y * 1.15, -.2), (x, y, h)], .09, p["wood2"], 7)
    g += planks(p, 1.8, 1.8, z=h - .05).move(0, -.9) + rail(p, [(-.85, -.85, h), (-.85, .85, h), (.85, .85, h), (.85, -.85, h)], .7)
    g += box(.2, .2, 2.6, p["wood2"], .04).move(0, .7, h) + ball(.13, p["gold"], 8).move(0, .7, h + 2.5)
    for i in range(9): g += box(.7, .08, .07, p["wood"], .02, floor=True).move(0, .95, .3 + i * .33)
    for s in (-1, 1): g += tube([(s * .36, .98, 0), (s * .36, .94, h + .5)], .045, p["wood2"], 6)
    return g + name("ZIP LINE", .3, "#c2305f").move(0, -.98, h - .1)


def bike(c):
    g = Geo()
    for y in (-.42, .42): g += ring(.27, .03, p["ink"], 18, 5).turn(y=pi / 2).move(0, y, .29) + ball(.05, p["metal"], 6).move(0, y, .25)
    for q in (((0, .42, .29), (0, .05, .3)), ((0, .05, .3), (0, -.3, .62)), ((0, .05, .3), (0, .16, .66)), ((0, .16, .6), (0, -.3, .64)), ((0, .42, .29), (0, .16, .6)), ((0, -.42, .29), (0, -.3, .78))): g += tube(q, .028, c, 6)
    g += tube([(-.22, -.24, .82), (0, -.31, .8), (.22, -.24, .82)], .022, p["ink"], 5) + box(.14, .24, .06, p["wood2"], .02, floor=True).move(0, .18, .66)
    return g + box(.3, .22, .2, p["wood"], .03, floor=True).move(0, -.52, .6)


def bike_stand():
    g = box(3.1, 1.5, .1, p["stone"], .03) + awning(3.3, 1.2, .4, (p["roof3"], p["cloth2"]), 8).move(0, .75, 2.2)
    for s in (-1, 1): g += box(.12, .12, 2.1, p["wood2"], .03).move(s * 1.4, .55)
    for i, c in enumerate((p["accent"], p["roof5"], p["gold"])): g += bike(c).turn(z=.16).move(-.95 + i * .85, .05, .1)
    return g + name("BIKES", .34, "#1f6f62").move(0, -.48, 1.98)
