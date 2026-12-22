"""The ten village shops from the inside: one room, other colours, other goods. Only pictures of them go into the game (art/shops/<id>.webp):
  bash next/art3d/build.sh shops && node next/art3d/shops/shoot.mjs        ONLY="cafe maps" for some
The .glb files land in next/shots/ (not in git); shoot.mjs puts the keeper behind the counter and takes the picture with the game's own light."""
import sys
sys.dont_write_bytecode = True
from math import cos, pi, sin, tau
from pathlib import Path
import numpy as np
HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE.parent / "kit"), str(HERE.parent / "things")]
import scene
from fields import CROPS
from geo import *
from indoor import i_armchair, i_beanbag, i_clock, i_floorlamp, i_plantpot
from palette import COZY, FIESTA, TALAVERA
from parts import *
from plants import *
from props import *

ONLY = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = HERE.parent.parent / "shots"; GOLD, CREAM = "#f5bd4f", "#fff6e6"
P5 = ["#ef8799", "#69bfae", "#f5b455", "#8e9be6", "#a6d27a"]


def pick(l, i): return l[i % len(l)]
def star(r, n=5): return [((r if i % 2 == 0 else r * .45) * sin(tau * i / (2 * n)), (r if i % 2 == 0 else r * .45) * cos(tau * i / (2 * n))) for i in range(2 * n)][::-1]
def up(o, d, c, r=.01): return panel(o, d, c, r=r)
def jar(c, lid, h=.26, r=.1): return lathe([(r * .9, 0), (r, .03), (r, h * .78), (r * .8, h * .9), (r * .8, h)], c, 12, soft=50).mat("gloss") + cyl(r * .86, .05, lid, 12, bevel=.015).move(0, 0, h - .01) + box(r * 1.1, .012, h * .32, CREAM, .003).move(0, -r * .97, h * .24)
def bowl(c, r=.13, h=.09): return lathe([(r * .55, 0), (r, h), (r * .88, h), (r * .5, h * .3)], c, 14, soft=50)
def plate(c=CREAM, r=.17): return lathe([(r * .5, 0), (r, .03), (r * .95, .04), (r * .4, .018)], c, 18, soft=50)
def stand(c=CREAM, r=.17, h=.14): return lathe([(.08, 0), (.02, .03), (.02, h), (r, h + .01), (r, h + .035), (0, h + .035)], c, 18, soft=40)
def folded(c, n=3): return join(*(box(.3, .24, .06, pick([c, light(c, .35), dark(c, .12)], i), .025).move(0, 0, i * .062) for i in range(n)))
def roll(c, L=.42, r=.05): return cyl(r, L, c, 12, bevel=.01) + cyl(r * .5, L + .012, CREAM, 10, bevel=0)
def book(c, h=.26, t=.06): return box(t, .2, h, c, .012) + box(t * .8, .19, h - .03, CREAM, 0).move(0, .012, .015) + box(t + .004, .02, .03, GOLD, 0).move(0, -.095, h * .7)
def ballpile(c, r, n=3): return join(*(ball(r, pick(c, i), 12, 8).move((i - (n - 1) / 2) * r * 2, 0, r) for i in range(n)), *(ball(r, pick(c, i + 2), 12, 8).move((i - (n - 2) / 2) * r * 2, 0, r * 2.72) for i in range(n - 1)))


# ---------- café and bakery ----------
def cup(c): return lathe([(.05, 0), (.085, .05), (.09, .11), (.078, .11), (.06, .04)], c, 12, soft=50) + ring(.035, .012, c, 8, 4).turn(x=pi / 2).move(.1, 0, .06) + slab(circle(.13, 14), .014, c, r=.004).move(0, 0, -.004)
def teapot(c): return lathe([(.08, 0), (.15, .07), (.14, .17), (.07, .23), (0, .24)], c, 14, soft=60) + ball(.025, GOLD, 6).move(0, 0, .25) + tube([(.12, 0, .09), (.2, 0, .13), (.23, 0, .2)], [.035, .025, .02], c, 6) + ring(.06, .016, c, 10, 5).turn(x=pi / 2).move(-.17, 0, .13)
def cake(c, top): return stand(CREAM, .2, .12) + cyl(.17, .15, c, 20, bevel=.03).move(0, 0, .155) + lathe([(.176, .24), (.178, .3), (.13, .32), (0, .32)], top, 20, soft=50) + join(*(ball(.028, "#e5455f", 7, 5).move(cos(tau * i / 7) * .12, sin(tau * i / 7) * .12, .33) for i in range(7)))
def muffins(c="#c98a55", top="#ff9fb9"): return plate() + join(*(lathe([(.05, 0), (.065, .07)], "#f3cf9a", 9).move(x, y, .03) + ball(.075, c, 10, 6, squash=.75).move(x, y, .11) + ball(.05, top, 8, 5, squash=.6).move(x, y, .155) for x, y in ((-.085, .03), (.085, .03), (0, -.08))))
def cookies(): return jar("#ffe6bd", GOLD, .3, .12) + join(*(slab(circle(.05, 10), .02, "#c98a55", r=.006).turn(x=pi / 2 - .2 * (i % 3)).move(-.05 + .05 * (i % 3), -.105, .08 + .05 * (i // 3)) for i in range(6)))
def tray(f, n=4, c="#c9cfe0"): return box(.62, .3, .025, c, .01) + join(*(f(i).move(-.225 + .15 * (i % 4), .07 if i // 4 else -.07, .025) for i in range(n)))
def concha(i): return ball(.075, "#d99a5c", 12, 7, squash=.62).move(0, 0, .02) + ball(.077, pick(["#ff9fb9", "#fff0d0", "#b9785a", "#ffd76e"], i), 12, 7, squash=.62).move(0, -.004, .028) + join(*(tube([(sin(a) * .015, -.02, .078), (sin(a) * .06, -.04, .052)], .005, "#fff6e6", 4, caps=False) for a in (-1.1, -.4, .4, 1.1)))
def bolillo(i): return ball(.07, "#e6ae69", 12, 7).scale(1.35, .8, .72).move(0, 0, .05) + box(.09, .012, .012, "#fff0d0", .004).move(0, -.02, .095)
def cuerno(i): return join(*(ball(.045 - .012 * abs(k), pick(["#e2a05a", "#d18c48"], k), 9, 6).move(k * .036, .012 * k * k, .042) for k in range(-3, 4)))
def rosca(): return plate(CREAM, .2) + ring(.125, .055, "#e0a05e", 24, 10).scale(1, 1, .8).move(0, 0, .08) + join(*(box(.05, .035, .02, pick(["#e5455f", "#7dbb6a", "#fff6e6"], i), .008).turn(z=tau * i / 9).move(cos(tau * i / 9) * .125, sin(tau * i / 9) * .125, .115) for i in range(9)))


# ---------- tools ----------
def bucket(c): return lathe([(.1, 0), (.14, .22), (.15, .23), (.13, .22), (.09, .02)], c, 14, soft=30).mat("gloss") + tube([(-.14, 0, .21), (0, 0, .34), (.14, 0, .21)], .01, "#8d8aa5", 6, steps=10)
def can(c): return cyl(.1, .2, "#cfd3e2", 14, bevel=.015).mat("gloss") + cyl(.108, .11, c, 14, bevel=0).move(0, 0, .045) + slab([(-.05, 0), (.03, 0), (.02, -.09), (-.02, -.06)][::-1], .008, c, r=0).turn(x=pi / 2).move(.02, -.103, .19)
def watering(c): return lathe([(.13, 0), (.14, .2), (.1, .23), (.1, .21)], c, 14, soft=40).mat("gloss") + tube([(.12, 0, .05), (.24, 0, .16), (.3, 0, .26)], [.03, .02, .018], c, 7) + ball(.045, GOLD, 9, 6, squash=.7).turn(y=.7).move(.31, 0, .27) + tube([(-.12, 0, .05), (-.24, 0, .16), (-.09, 0, .25)], .014, c, 6, steps=10)
def hammer(c): return tube([(0, 0, 0), (0, 0, .34)], .018, c, 7) + box(.2, .06, .07, "#8d8aa5", .015).move(.02, 0, .32).mat("gloss")
def saw(c): return up([(-.2, .02), (.18, .1), (.18, .2), (-.2, .2)], .012, "#d5d9e8", r=0) + up(rounded(.15, .19, .05, 4, .24, .15), .035, c, r=.01)
def toolbox(c): return box(.44, .2, .18, c, .03).mat("gloss") + box(.45, .21, .03, dark(c, .2), .01).move(0, 0, .17) + tube([(-.12, 0, .19), (-.12, 0, .27), (.12, 0, .27), (.12, 0, .19)], .014, "#54395f", 6)
def shovel(c): return tube([(0, 0, .2), (0, 0, 1.05)], .022, c, 7) + box(.17, .04, .04, "#54395f", .015).move(0, 0, 1.05) + up([(-.11, .24), (-.12, .1), (0, -.05), (.12, .1), (.11, .24)][::1], .02, "#c5cadb", r=.006)
def rod(c): return tube([(0, 0, 0), (.05, 0, .7), (.12, -.03, 1.35)], [.022, .014, .006], c, 7) + cyl(.045, .04, GOLD, 10).turn(y=pi / 2).move(.02, -.02, .25)


# ---------- pets, clothes, flowers ----------
def yarn(c): return ball(.1, c, 14, 10) + join(*(ring(.1, .007, light(c, .3), 18, 4).turn(x=.5 * i, y=.6 * i).move(0, 0, .1) for i in range(4)))
def pawbowl(c): return bowl(c, .15, .1).mat("gloss") + ball(.115, "#b9785a", 12, 6, squash=.35).move(0, 0, .08)
def cushion(c): return ball(.2, c, 14, 9, squash=.42).move(0, 0, .085) + ball(.025, GOLD, 6).move(0, 0, .17)
def sack(c, top, h=.34): return lathe([(.12, 0), (.16, .08), (.15, h - .06), (.12, h - .02), (.15, h + .03), (.12, h + .01)], c, 12, soft=50) + ball(.125, top, 10, 6, squash=.4).move(0, 0, h)
def food(c): return box(.24, .15, .36, c, .04) + up(circle(.08, 16, 0, .2), .086, CREAM, r=.004) + ball(.03, c, 7, 4, squash=.5).turn(x=pi / 2).move(0, -.09, .185) + join(*(ball(.014, c, 6, 4).move(x, -.09, z) for x, z in ((-.04, .22), (0, .24), (.04, .22))))
def hat(c, band): return cyl(.045, .16, "#9a6650", 8) + (lathe([(.2, 0), (.205, .015), (.11, .03), (.1, .12), (0, .15)], c, 18, soft=60) + ring(.105, .016, band, 18, 5).move(0, 0, .04)).move(0, 0, .15)
def spool(c): return cyl(.07, .02, CREAM, 12) + cyl(.055, .12, c, 12, bevel=.01).move(0, 0, .02) + cyl(.07, .02, CREAM, 12).move(0, 0, .14)
def bow(c): return box(.26, .2, .16, light(c, .55), .02) + join(*(ball(.07, c, 10, 6).scale(1.2, .5, .75).move(s * .075, -.02, .2) for s in (-1, 1))) + ball(.03, dark(c, .1), 7).move(0, -.04, .2) + box(.04, .206, .162, c, 0)
def blossom(c, r=.062, h=.3):
    """A round flower that looks at whoever comes in."""
    head = join(*(ball(r * .58, pick([c, light(c, .18)], i), 8, 5, squash=.55).move(cos(tau * i / 6) * r * .72, sin(tau * i / 6) * r * .72, 0) for i in range(6))) + ball(r * .42, GOLD, 8, 5, squash=.8).move(0, 0, r * .3)
    return tube([(0, 0, 0), (0, 0, h)], .011, "#6db36b", 4, caps=False) + head.turn(x=.95).move(0, -.015, h)
def flowers(pot, cs, n=9, h=.3):
    g = lathe([(.1, 0), (.13, .24), (.14, .25), (.12, .24)], pot, 13, soft=30).mat("gloss"); R = np.random.default_rng(n)
    for i in range(n): a, d = i * 2.4, .13 * (i / n) ** .5; g += blossom(pick(cs, i), h=h + R.uniform(-.05, .06)).turn(x=-.4 * sin(a), y=.4 * cos(a)).move(cos(a) * d, sin(a) * d, .16)
    for i in range(5): g += leaf(.2, .08, "#6db36b", droop=.4).turn(x=.7).turn(z=i * tau / 5 + .4).move(0, 0, .24)
    return g


# ---------- market, maps, souvenirs ----------
def globe(c="#7cc6df"): return lathe([(.09, 0), (.07, .03), (.015, .05), (.015, .1)], "#9a6650", 12) + ball(.12, c, 16, 11).move(0, 0, .08).mat("gloss") + join(*(ball(.05, "#8fcf7d", 8, 5).scale(1, .5, 1.1).turn(z=a).move(sin(a) * .1, -cos(a) * .1, .15 + z) for a, z in ((-.5, .03), (.6, -.02), (2.4, .03), (3.8, -.01)))) + ring(.135, .008, GOLD, 22, 5).turn(x=pi / 2, y=.4).move(0, 0, .2)
def snowglobe(c, roof): return cyl(.11, .07, c, 14, bevel=.02) + ball(.11, "#dff2fb", 14, 10).move(0, 0, .15).mat("gloss") + box(.07, .02, .06, CREAM, .005).move(0, -.105, .11) + up([(-.05, 0), (.05, 0), (0, .05)], .02, roof, r=0).move(0, -.1, .165)
def tower(c): return lathe([(.1, 0), (.045, .12), (.03, .26), (.012, .42)], c, 4, soft=0) + box(.12, .12, .018, dark(c, .15), .004).turn(z=pi / 4).move(0, 0, .13) + ball(.018, GOLD, 6).move(0, 0, .43)
def pyramid(c): return lathe([(.19, 0), (0, .24)], c, 4, soft=0) + lathe([(.075, .15), (0, .245)], light(c, .4), 4, soft=0)
def pennant(c, c2): return tube([(0, 0, 0), (0, 0, .42)], .009, "#9a6650", 6) + up([(0, .28), (.24, .28), (.24, .34), (0, .34)], .008, c, r=0) + up([(0, .34), (.24, .34), (.24, .4), (0, .4)], .008, c2, r=0) + cyl(.05, .03, "#9a6650", 10)
def cards(): return box(.3, .16, .05, "#cd9367", .01) + join(*(up(rounded(.17, .12, .01, 2, 0, .12), .006, pick(["#7cc6df", "#ffcf6e", "#ef8799", "#a6d27a"], i), r=0).turn(x=-.2).move(-.05 + .034 * i, -.05 + i * .035, .02 + .012 * i) for i in range(4)))
def scrolls(cs): return lathe([(.1, 0), (.12, .3), (.11, .3), (.09, .03)], "#b97a52", 12) + join(*(roll(pick(cs, i), .46, .032).turn(x=.12 * cos(i * 1.3), y=.12 * sin(i * 1.3)).move(cos(i * 1.3) * .05, sin(i * 1.3) * .05, .03) for i in range(5)))
def framed(w, h, c, paper, art): return up(rounded(w, h, .02, 2), .04, c, r=.01) + up(rounded(w - .09, h - .09, .01, 2), .05, paper, r=0) + art.move(0, -.052, 0)
def land_(o, c): return up(o, .006, c, r=0)
def worldmap(s=1): return join(*(land_([(x + a * s, z + b * s) for a, b in o], c) for x, z, o, c in ((-.28 * s, .06 * s, [(-.13, .05), (-.05, -.02), (0, -.07), (.09, .02), (.1, .1), (0, .13)], "#7dbb6a"), (-.18 * s, -.14 * s, [(-.05, .06), (0, -.09), (.06, .02), (.03, .07)], "#a6d27a"), (.06 * s, -.06 * s, [(-.07, .07), (0, -.12), (.07, .02), (.05, .09)], "#f5bd4f"), (.12 * s, .1 * s, [(-.12, .02), (0, -.05), (.17, -.03), (.2, .07), (.02, .09)], "#69bfae"), (.33 * s, -.15 * s, [(-.06, .0), (.02, -.05), (.07, .02), (0, .06)], "#ef8799"))))
def rose_(r): return up(circle(r, 28), .03, CREAM, r=.006) + ring(r, .02, GOLD, 28, 6).turn(x=pi / 2).move(0, -.02) + up([(x * r * .8, z * r * .8) for x, z in star(1, 4)], .045, "#e5455f", r=.004) + up([(x * r * .5, z * r * .5) for x, z in star(1, 4)], .055, "#3b74d6", r=.004).turn(y=pi / 4) + ball(.03, GOLD, 8).move(0, -.06)
def crop(id): return CROPS[id + "_ready"]()
def produce(id, c, n=6): return crate(COZY, .56, .24, c, n)
def chiles(c): return tube([(0, 0, 0), (0, 0, -.5)], .008, "#9a6650", 4) + join(*(ball(.03, c, 6, 5).scale(1, 1, 2.1).turn(y=.5 * cos(i * 2.4), x=.5 * sin(i * 2.4)).move(cos(i * 2.4) * .045, sin(i * 2.4) * .045, -.06 - .03 * i) for i in range(15)))
def loaf_rack(): return tray(concha, 4)


SHOPS = dict(
    cafe=dict(wall="#ffe3cf", wood="#c98a62", accent="#ef8799", sign=lambda: cup("#ffffff").scale(1.7).move(0, -.06, -.08), shelf=[teapot("#ef8799"), cup("#fff6e6"), cookies(), cup("#a99ce3"), jar("#c98a55", "#69bfae"), teapot("#69bfae"), cup("#ffc75e"), jar("#f6c45d", "#ef8799"), cup("#ef8799")],
              top=[(cake("#fff0d8", "#ff9fb9"), -1.15), (muffins(), -.62), (cake("#b9785a", "#fff6e6"), 1.2), (cookies(), .72)]),
    hardware=dict(wall="#d5e4ee", wood="#b97a52", accent="#83aee2", sign=lambda: hammer("#cd9367").scale(1.15).turn(y=.7).move(-.13, -.05, -.16) + hammer("#ef8799").scale(1.15).turn(y=-.7).move(.13, -.09, -.16), shelf=[can("#ef8799"), bucket("#83aee2"), can("#f5b455"), toolbox("#e5647f"), can("#69bfae"), watering("#a6d27a"), can("#8e9be6"), hammer("#cd9367"), bucket("#f5b455")],
                  top=[(toolbox("#69bfae"), -1.1), (watering("#ef8799"), 1.05), (can("#f5b455"), .62)], floor=[(shovel("#cd9367").turn(x=-.12), -3.0), (shovel("#b97a52").turn(x=-.1, y=.08), -2.7), (rod("#69bfae"), 2.75), (rod("#f5b455"), 3.05)]),
    furniture=dict(wall="#e3d8f2", wood="#bf8560", accent="#a99ce3", sign=lambda: up([(x * 1.0, z) for x, z in ((-.13, -.1), (.13, -.1), (.13, .0), (.09, .0), (.09, .14), (-.09, .14), (-.09, .0), (-.13, .0))], .05, "#ef8799", r=.015).move(0, -.03) + box(.03, .03, .07, "#9a6650", .005).move(-.09, -.05, -.17) + box(.03, .03, .07, "#9a6650", .005).move(.09, -.05, -.17), shelf=[folded("#ef8799"), cushion("#69bfae"), roll("#ffc9b0").turn(y=pi / 2).move(-.2, 0, .05) + roll("#fff0c8").turn(y=pi / 2).move(-.2, -.11, .05) + roll("#ffb6c6").turn(y=pi / 2).move(-.2, -.055, .14), folded("#83aee2"), cushion("#f5b455"), jar("#a99ce3", GOLD), folded("#a6d27a"), cushion("#ef8799")],
                   top=[(folded("#f5b455", 4), -1.1), (cushion("#a99ce3"), 1.1)], floor=[(i_armchair().scale(.85).turn(z=.5), -2.75), (i_floorlamp().scale(.95), 3.15)]),
    petshop=dict(wall="#d3efe4", wood="#c98a62", accent="#69bfae", sign=lambda: up(circle(.09, 18, 0, -.05), .05, "#ffffff", r=.01).move(0, -.03) + join(*(up(circle(.045, 12, x, z), .05, "#ffffff", r=.01).move(0, -.03) for x, z in ((-.12, .04), (-.045, .11), (.045, .11), (.12, .04)))), shelf=[food("#ef8799"), yarn("#8e9be6"), pawbowl("#69bfae"), food("#f5b455"), yarn("#ef8799"), cushion("#a99ce3"), pawbowl("#ef8799"), food("#69bfae"), yarn("#a6d27a")],
                 top=[(ballpile(["#ef8799", "#f5b455", "#69bfae"], .085), -1.1), (pawbowl("#8e9be6"), 1.0), (yarn("#f5b455"), .66)], floor=[(i_beanbag().scale(.8), -2.8), (sack("#f3cf9a", "#b9785a", .5).scale(1.35), 2.9)]),
    panaderia=dict(wall="#ffe0b8", wood="#a9693f", accent="#d9714b", sign=lambda: concha(0).scale(2.1).turn(x=1.1).move(0, -.06, -.02), shelf=[tray(concha), tray(bolillo), tray(cuerno), tray(lambda i: concha(i + 1)), tray(bolillo), tray(cuerno), tray(lambda i: concha(i + 2))], gap=.72,
                   top=[(rosca().scale(1.15), -1.1), (tray(concha, 8), 1.05)], floor=[(sack("#f3e2c0", "#fffaf0", .5).scale(1.4), -2.85), (sack("#f3e2c0", "#fffaf0", .42).scale(1.4), -2.4), (barrel(TALAVERA).scale(1.1), 2.95)]),
    floreria=dict(wall="#fbe3ee", wood="#8f5a45", accent="#d95fae", sign=lambda: up(flower_outline(.16, 6, 4), .05, "#ff8fae", r=.012).move(0, -.03) + ball(.05, GOLD, 9, squash=.6).turn(x=pi / 2).move(0, -.1), shelf=[flowers("#3b74d6", ["#ff8fae", "#ffd3dc"], 7, .2).scale(.86), bow("#d95fae"), flowers("#f5b93c", ["#ffffff"], 7, .2).scale(.86), spool("#69bfae"), flowers("#69bfae", ["#ffa53a", "#ffc93c"], 7, .2).scale(.86), jar("#cfe3f4", "#d95fae"), spool("#d95fae")],
                  top=[(flowers("#3b74d6", ["#e5455f", "#ff8fae"], 11), -1.15), (flowers("#fff8ec", ["#ffffff", "#ffe9a8"], 11), 1.15), (spool("#ef8799"), .7)], floor=[(flowers("#d9714b", ["#ffa53a", "#ffc93c"], 13, .5).scale(1.6), -2.75), (flowers("#3b74d6", ["#ffffff", "#ff8fae"], 13, .5).scale(1.6), 2.6), (flowers("#f5b93c", ["#a97fd6", "#d95fae"], 13, .42).scale(1.5), 3.2)]),
    boutique=dict(wall="#f3d9ef", wood="#a9693f", accent="#a83a86", sign=lambda: join(*(ball(.1, "#ffd45c", 10, 7).scale(1.2, .4, .8).move(s * .1, -.07, 0) for s in (-1, 1))) + ball(.045, "#f5b93c", 8).move(0, -.1), shelf=[hat("#f7dc9a", "#e5455f"), folded("#d95fae"), spool("#3b74d6"), hat("#ffffff", "#3b74d6"), folded("#69bfae"), bow("#d95fae"), hat("#c9a6d9", "#ffd45c"), folded("#f0a020"), spool("#e5533d")],
                  top=[(bow("#3b74d6"), -1.1), (hat("#f7dc9a", "#69bfae"), 1.1), (folded("#e5533d"), .65)], floor=[(join(tube([(0, 0, 0), (0, 0, 1.5)], .03, "#8f5a45", 8), cyl(.24, .05, "#8f5a45", 14), tube([(-.3, 0, 1.4), (0, 0, 1.52), (.3, 0, 1.4)], .025, "#8f5a45", 7), *(sheet([[(-.3 + k * .3 + d, -.02 - .04 * abs(d) * 10, z) for d in np.linspace(-.1, .1, 5)] for z in (1.42, 1.0, .62)], c, two=True) for k, c in enumerate(("#d95fae", "#3b74d6", "#f0a020")))), -2.8), (join(cyl(.26, .05, "#8f5a45", 14), tube([(0, 0, 0), (0, 0, .7)], .03, "#8f5a45", 8), lathe([(.34, .42), (.2, .8), (.13, .98), (.2, 1.18), (.16, 1.3), (.05, 1.34)], "#fff3e0", 16, soft=60), ring(.145, .03, "#d95fae", 16, 6).move(0, 0, .98)), 2.85)]),
    mercado=dict(wall="#ffe7ae", wood="#a9693f", accent="#2f7f7a", sign=lambda: up(circle(.1, 20), .06, "#f7a62a", r=.01).move(0, -.03) + join(*(up([(-.025, .12), (.025, .12), (0, .18)], .05, "#f7a62a", r=.004).turn(y=tau * i / 8).move(0, -.03) for i in range(8))), shelf=[produce("t", "#e5455f"), produce("l", "#a6d27a", 5), produce("m", "#ffb547", 4), produce("c", "#ffd45c", 3), produce("p", "#c94f8a", 2)], gap=.7,
                 top=[(sack("#f3e2c0", "#c0703a", .22), -1.35), (sack("#f3e2c0", "#e8a13a", .22), -1.0), (sack("#f3e2c0", "#7a3b2a", .22), -.65), (ballpile(["#ffb547", "#f7a62a", "#ffc93c"], .09, 4), 1.05)], floor=[(produce("w", "#7dbb6a", 8).scale(1.6), -2.8), (produce("r", "#e5533d", 9).scale(1.6), 2.8)], hang=[(chiles("#c23a2e"), -1.02), (chiles("#e0632a"), 1.02)]),
    souvenirs=dict(wall="#cfeaf3", wood="#b86f42", accent="#e4457a", sign=lambda: up(rounded(.3, .2, .02, 2), .05, "#ffffff", r=.006).move(0, -.03) + up(rounded(.07, .08, .008, 2, .09, .04), .056, "#e4457a", r=0).move(0, -.03) + box(.12, .01, .012, "#8d8aa5", 0).move(-.06, -.084, .0) + box(.12, .01, .012, "#8d8aa5", 0).move(-.06, -.084, -.04), shelf=[snowglobe("#e4457a", "#00998e"), tower("#8d8aa5"), pennant("#00998e", "#ffc300"), pyramid("#f0c27a"), snowglobe("#2f63d6", "#e4457a"), globe(), pennant("#e4457a", "#ffffff"), tower("#d98a4a"), cards()],
                   top=[(cards().scale(1.25), -1.1), (globe().scale(1.15), 1.15), (snowglobe("#f27a2c", "#2f63d6"), .7)], floor=[(barrel(FIESTA).scale(1.1) + pennant("#e4457a", "#ffc300").scale(1.5).move(-.08, 0, .55) + pennant("#2f63d6", "#ffffff").scale(1.5).turn(y=.15).move(.05, 0, .5), -2.85)]),
    maps=dict(wall="#e9dcc2", wood="#7f4637", accent="#2f63d6", sign=lambda: rose_(.19).move(0, -.03), shelf=[book("#e4457a") + book("#2f63d6", .3).move(.07) + book("#00998e", .24).move(.14) + book("#f27a2c", .28).move(.21), scrolls([CREAM, "#f3dcb0"]).scale(.72), globe(), jar("#f3dcb0", "#2f63d6"), book("#6a56c8", .3) + book("#ffc300", .25).move(.07) + book("#b86f42", .29).move(.14), scrolls(["#cfeaf3", CREAM]).scale(.72), globe("#f0d9a8")],
              top=[(globe().scale(1.35), -1.15), (join(slab([(-.36, -.2), (.36, -.2), (.36, .2), (-.36, .2)], .008, "#f7e6c0", r=0), roll("#f7e6c0", .4, .03).turn(x=pi / 2).move(-.36, .2, .03), roll("#f7e6c0", .4, .03).turn(x=pi / 2).move(.36, .2, .03), worldmap(.8).turn(x=-pi / 2 + .001).move(0, 0, -.036)), .95)], floor=[(scrolls([CREAM, "#cfeaf3", "#ffd9a0"]).scale(1.7), -2.8), (scrolls(["#f3dcb0", "#ffc9b0"]).scale(1.6), 2.9)]),
)


def interior(d):
    """Seen from the front: the back wall at y = 1.7, two shelves, the counter at y = -.1, the keeper between them."""
    wall, wood, acc = d["wall"], d["wood"], d["accent"]; g = {}
    b = box(9.4, .1, 3.5, wall, 0, floor=True).grad(dark(wall, .1), light(wall, .2), 0, 3.2).move(0, 1.75)
    for i in range(19): b += box(.03, .02, 2.2, light(wall, .3), .004).move(-4.5 + i * .5, 1.69, 1.0)
    for i in range(19): b += box(.47, .05, .9, mix(wood, light(wood, .14), i % 2), .02).move(-4.5 + i * .5, 1.68, .02)
    b += box(9.4, .12, .09, light(wood, .3), .03).move(0, 1.66, .94) + box(9.4, .16, .12, light(wood, .2), .03).move(0, 1.68, 3.05)
    g["wall"] = b
    f = Geo(); R = np.random.default_rng(4)
    for r in range(9): x = -4.7 - R.uniform(0, 1.2); f += join(*(box(1.55, .48, .04, mix(light(wood, .42), light(wood, .25), R.random()), .01, floor=True).move(x + 1.57 * k, -2.6 + r * .49, -.04) for k in range(8)))
    g["boards"] = f
    s = Geo(); L = 2.5
    for sx in (-1, 1):
        s += box(L + .16, .06, 1.95, dark(wood, .18), .02).move(sx * 2.05, 1.62, 1.0)
        for x in (-1, 1): s += box(.09, .42, 2.05, light(wood, .1), .025).move(sx * 2.05 + x * (L / 2 + .06), 1.44, .98)
        for z in (1.02, 1.6, 2.18): s += box(L + .1, .42, .055, light(wood, .16), .018).move(sx * 2.05, 1.44, z)
        s += box(L + .4, .5, .09, light(wood, .22), .03).move(sx * 2.05, 1.44, 2.98)
    g["shelves"] = s
    w = Geo(); k = 0; gap = d.get("gap", .42); n = max(3, int(L / gap)); goods = d["shelf"]
    for sx in (-1, 1):
        for j, z in enumerate((1.05, 1.63, 2.21)):
            for i in range(n): w += pick(goods, k + j * 2).copy().scale(1.22 if gap < .5 else 1).turn(z=.12 * sin(k * 2.1)).move(sx * 2.05 - L / 2 + L / n * (i + .5), 1.4, z); k += 1
    g["goods"] = w
    # the sign over the keeper's head, an awning over it in the shop's colour
    e = up(circle(.33, 30), .06, light(wood, .1), r=.02) + up(circle(.28, 30), .075, light(acc, .55), r=.006) + ring(.33, .03, GOLD, 30, 6).turn(x=pi / 2).move(0, -.04)
    g["sign"] = (e + d["sign"]().move(0, -.03)).move(0, 1.68, 2.3) + awning(9.0, .5, .2, (acc, CREAM), stripes=21, hem=.16).move(0, 1.3, 3.3)
    c = box(3.7, .62, .86, wood, .05).grad(dark(wood, .16), wood, 0, .8).move(0, -.1)
    for i in range(6): c += box(.53, .04, .56, light(wood, .22), .03).move(-1.525 + i * .61, -.42, .15) + up(rounded(.36, .38, .06, 3, 0, .43), .02, pick([acc, light(acc, .5)], i), r=.006).move(-1.525 + i * .61, -.435)
    c += slab([(x, y) for x, y in rounded(4.0, .86, .12, 4)], .09, light(wood, .3), r=.03).move(0, -.12, .86)
    # the bell
    c += (lathe([(.075, 0), (.075, .015), (.06, .03), (.05, .06), (0, .08)], GOLD, 14, soft=60) + ball(.014, GOLD, 6).move(0, 0, .085)).mat("gloss").move(.34, -.34, .95)
    for t, x in d["top"]: c += t.copy().move(x, -.12, .95)
    g["counter"] = c
    q = Geo()
    for t, x in d.get("floor", []): q += t.copy().move(x, -.15, 0)
    for t, x in d.get("hang", []): q += t.copy().move(x * .62, 1.5, 2.9)
    if len(q.P): g["floor"] = q
    return g


for name, d in SHOPS.items():
    if ONLY and name not in ONLY: continue
    scene.reset(); s = scene.Scene("shop_" + name)
    for k, geo in interior(d).items(): s.add("dyn_" + k, geo, 0, 0, z=0)
    s.bake(rays=48, reach=1.6, strength=.85).export(OUT / f"shop_{name}.glb")
