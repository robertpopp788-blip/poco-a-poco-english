"""Clothes that fit every upright character. w = the character's width (1 = the players)."""
import math
import numpy as np
from toon import TAU, mix, spline
from parts import *


def split(lo=.46, hi=.54):
    """Below the waist follows the hips, above it the chest."""
    def w(p):
        k = max(0, min(1, (p[2] - lo) / (hi - lo)))
        return {"chest": k, "hips": 1 - k}
    return w


def frock(t, col, hem=None, w=1, z0=.2, flare=.3, stripes=(), waist=None, wave=.03, sy=.95, zone="dress"):
    """A dress, or a long skirt with its top."""
    prof = [(.1, z0 + .035), (flare * .95 * w, z0), (flare * w, z0 + .015), (flare * .94 * w, z0 + .08), (flare * .78 * w, .39),
            (.19 * w, .5), (.185 * w, .56), (.19 * w, .64), (.16 * w, .715), (.09, .745)]
    bands = [(z0 + .045, hem or col), *stripes, (9, col)] if hem or stripes else None
    wv = (lambda a, z: wave * math.cos(a * 8) * max(0, (.42 - z) / .24)) if wave else None
    t.lathe(prof, col, "chest", seg=24, steps=12, wave=wv, sy=sy, weights=split(), bands=bands, zone=zone)
    if waist:
        t.torus((0, 0, .505), .187 * w, .02, waist, "chest", seg=22, ring=5, sy=sy)


def shirt(t, col, w=1, z0=.36, hem=None, collar=None, sy=.9, belly=0, stripes=None, zone="dress", buttons=None):
    prof = [(.1, z0 + .02), (.215 * w, z0), (.226 * w + belly * .7, z0 + .03), (.222 * w + belly, .49), (.212 * w + belly * .4, .59),
            (.18 * w, .7), (.09, .745)]
    bands = None
    if stripes:
        n, c2 = stripes
        h = (.72 - z0) / n
        bands = [(z0 + h * (i + 1), c2 if i % 2 else col) for i in range(n)] + [(9, col)]
    t.lathe(prof, col, "chest", seg=22, steps=11, sy=sy, bands=bands, zone=zone)
    if hem:
        t.torus((0, 0, z0 + .018), .221 * w + belly * .3, .018, hem, "chest", seg=22, ring=5, sy=sy)
    if collar:
        for s in S:
            t.ball((s * .066, -.108 * w, .722), (.075, .055, .026), collar, "chest", n=2.6, seg=12, rings=6, r3=(.55, s * .25, s * .35))
    if buttons:
        for i in range(3):
            r = [.205, .222, .226][i] * w + belly * [.5, .9, .95][i]
            t.ball((0, -r * sy - .002, .64 - i * .095), (.017, .012, .017), buttons, "chest", seg=7, rings=4)


def trousers(t, col, w=1, length=.1, r=.09, sy=.9, cuff=None):
    x = .1 * w
    t.lathe([(.1, .27), (.18 * w, .265), (.205 * w, .32), (.2 * w, .42)], col, "hips", seg=20, steps=5, sy=sy)
    for s in S:
        t.tube([(s * x, 0, .35), (s * x * 1.03, 0, length)], [r, r * .98], col, "leg" + SIDE[s], seg=10, steps=2)
        if cuff:
            t.torus((s * x * 1.03, 0, length + .005), r * .96, .016, cuff, "leg" + SIDE[s], seg=12, ring=5)


def sheet(t, rows, angles, col, sy, weights=None, gap=False, n=12):
    """A cloth panel hugging the body. rows = (z, radius); angles(z) = half its width, or half the gap."""
    v, f = [], []
    for z, r in rows:
        a = angles(z)
        for j in range(n + 1):
            b = a + (TAU - 2 * a) * j / n if gap else -a + 2 * a * j / n
            v.append([math.sin(b) * r, -math.cos(b) * r * sy - (0 if gap else .006), z])
    for i in range(len(rows) - 1):
        for j in range(n):
            q = i * (n + 1) + j
            f.append((q, q + 1, q + n + 2, q + n + 1))
    t.add(v, f, col, "chest", weights=weights)


def apron(t, col, w=1, bib=True, z0=.25, trim=None, belly=0, pocket=None):
    rows = [(z0, .25 * w + belly * .6), (z0 + .1, .252 * w + belly), (.47, .237 * w + belly), (.5, .23 * w + belly * .9)]
    if bib:
        rows += [(.58, .224 * w + belly * .5), (.665, .21 * w + belly * .1)]
    sheet(t, rows, lambda z: 1.15 if z < .49 else 1.35 if z < .52 else .72, col, .93, split(.4, .5))
    t.torus((0, 0, .5), .236 * w + belly * .95, .017, trim or col, "chest", seg=22, ring=5, sy=.93)
    if pocket:
        t.ball((0, -(.254 * w + belly) * .93 - .004, .4), (.085, .012, .055), pocket, "chest", n=4, seg=12, rings=6)


def vest(t, col, trim, w=1, belly=0):
    """An open waistcoat."""
    rows = [(.37, .238 * w + belly * .8), (.49, .24 * w + belly), (.6, .225 * w + belly * .4), (.7, .19 * w)]
    gap = lambda z: .36 + (z - .37) * .9
    sheet(t, rows, gap, col, .92, gap=True, n=16)
    for s in S:
        t.tube([(math.sin(s * gap(z)) * r, -math.cos(gap(z)) * r * .92, z) for z, r in rows], .014, trim, "chest", seg=5, steps=5)


def scarf(t, col, w=1, z=.725, tail=1, dots=None, r=.056, bone="chest", zone="skin", y=0):
    t.torus((0, y, z), .15 * w, r, col, bone, seg=20, ring=7, zone=zone, r3=(.1, 0, 0), sy=.98)
    if tail:
        t.tube([(tail * .07, y - .17 * w, z - .02), (tail * .095, y - .235 * w, z - .1), (tail * .1, y - .245 * w, z - .22)], [.04, .058, .064], col, bone, seg=9, steps=5, flat_y=.42, zone=zone)
    if dots:
        for a, dz in ((-.9, .01), (-.35, -.012), (.25, .012), (.95, -.008), (1.7, .01), (-1.7, 0)):
            t.ball((math.sin(a) * (.15 * w + r), y - math.cos(a) * (.15 * w + r) * .98, z + dz), (.021, .021, .021), dots, bone, seg=7, rings=5)
        if tail:
            for q, h in ((.075, .13), (.118, .17), (.085, .21)):
                t.ball((tail * q, y - .262 * w, z - h), (.018, .012, .018), dots, bone, seg=6, rings=4)


def shawl(t, col, trim, w=1, long=.45):
    """A rebozo round the shoulders, with a fringe."""
    t.lathe([(.29 * w, long), (.3 * w, long + .02), (.255 * w, .62), (.17 * w, .715), (.12, .75)], col, "chest", seg=24, steps=8, sy=.9,
            bands=[(long + .035, trim), (long + .075, col), (long + .1, trim), (9, col)])
    for i in range(18):
        a = TAU * i / 18
        t.ball((math.sin(a) * .288 * w, -math.cos(a) * .288 * w * .9, long - .014), (.013, .013, .028), trim, "chest", seg=5, rings=3, ao=.4)


def poncho(t, cols, w=1, z0=.38):
    n = len(cols)
    bands = [(z0 + (.7 - z0) * (i + 1) / n, c) for i, c in enumerate(cols)][:-1] + [(9, cols[-1])]
    t.lathe([(.12, z0 + .05), (.315 * w, z0), (.32 * w, z0 + .015), (.29 * w, .52), (.22 * w, .66), (.14 * w, .725), (.1, .745)], cols[0],
            "chest", seg=26, steps=10, sy=.92, bands=bands)


def satchel(t, col, flap, side=1, w=1, strap=None, z=.36, paper=None):
    x = side * .275 * w
    t.ball((x, -.03, z), (.055, .13, .1), col, "chest", n=3.6, seg=14, rings=9)
    t.ball((x + side * .012, -.03, z + .045), (.058, .135, .062), flap, "chest", n=3.4, seg=14, rings=8)
    t.ball((x + side * .07, -.03, z + .005), (.012, .024, .024), GOLD, "chest", seg=8, rings=5)
    if paper:
        t.box((x, -.03, z + .12), (.07, .17, .09), paper, "chest", bevel=.35, r3=(.12, 0, 0))
    t.tube([(x * .95, -.1, z + .07), (side * .17 * w, -.215 * w, .56), (-side * .06, -.19 * w, .7), (-side * .13, -.02, .755),
            (-side * .05, .16 * w, .68), (side * .18 * w, .19 * w, .54), (x * .95, .05, z + .07)], .017, strap or col, "chest", seg=6, steps=16)


def belt(t, col, buckle=GOLD, w=1, z=.4, belly=0, sy=.9):
    r = .228 * w + belly * .95
    t.torus((0, 0, z), r, .02, col, "chest", seg=22, ring=5, sy=sy)
    t.box((0, -r * sy - .018, z), (.06, .022, .05), buckle, "chest", bevel=.3)


def spectacles(t, x=.127, z=1.03, r=.08, col=GOLD, thick=.0115):
    """Round frames just in front of the eyes."""
    h = t.head
    for s in S:
        y = min(t.skin_y(s * x, z) or -.3, t.skin_y(s * (x - r * .8), z) or -.3) - .035
        t.torus((s * x, y, z), r, thick, col, "head", r3=(math.pi / 2, 0, s * .16), seg=18, ring=5, ao=0)
        xe = h.c[0] + s * h.r[0] * .97
        t.tube([(s * (x + r), y + .012, z), (xe, h.c[1] - .12, z + .01), (xe, h.c[1] + .02, z)], thick * .85, col, "head", seg=5, steps=4)
    t.stroke([(-(x - r), z + .01), (0, z + .022), (x - r, z + .01)], thick * .9, col, "head", steps=4, lift=.03, ends=1)


def moustache(t, z, col, w=.09, h=.03):
    for s in S:
        t.ball((s * w * .52, (t.skin_y(s * w * .5, z) or -.3) - .012, z), (w * .62, .026, h), col, "head", seg=11, rings=7, r3=(0, s * .32, 0), zone="hair")
        t.ball((s * w * 1.05, (t.skin_y(s * w, z) or -.3) - .004, z + h * .1), (w * .28, .02, h * .55), col, "head", seg=8, rings=5, r3=(0, -s * .5, 0), zone="hair")
