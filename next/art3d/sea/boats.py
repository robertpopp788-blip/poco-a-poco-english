"""The Ecocat and La Reina. Bow toward +z, waterline at y = 0.

The Ecocat keeps the proportions of the real 23 m by 10 m charter catamaran: two slim hulls with a high straight sheer,
long stern steps, one flat deck from beam to beam, a low coachroof with raked dark glass, a rooftop terrace with red
cushions behind the mast, a blue sail cover on the boom and a furled blue-edged jib.
"""
from math import cos, pi, sin, tau

from solid import Solid, circle, dark, light
from arch_parts import text

WHITE, NAVY, SKY, RED, GLASS, TEAK, STEEL = "#fffdf7", "#1f4fa8", "#2f86cf", "#e2463f", "#27405c", "#cf9560", "#d5dee6"
HULL, DECK = 1.62, 1.12

def hull(s, cx):
    # station z, half width, keel depth, sheer height
    st = [(-4.8, .34, -.02, .2), (-4.2, .44, -.26, .42), (-3.2, .52, -.4, .8), (-2.5, .55, -.45, DECK), (-1, .57, -.5, DECK), (1, .55, -.5, DECK + .02),
          (2.8, .45, -.46, DECK + .07), (4, .26, -.34, DECK + .12), (4.55, .12, -.16, DECK + .15), (4.8, .03, .1, DECK + .17)]
    def sect(z, w, k, h):
        r = max(0, z - 4) * .22
        return [(cx - w, h, z), (cx - w * 1.03, h * .55, z - r * .3), (cx - w * .92, .12, z - r), (cx - w * .55, k * .62, z - r * 1.4), (cx, k, z - r * 1.7),
                (cx + w * .55, k * .62, z - r * 1.4), (cx + w * .92, .12, z - r), (cx + w * 1.03, h * .55, z - r * .3), (cx + w, h, z)]
    rows = [sect(*q) for q in st]
    for a, b in zip(rows, rows[1:]):
        for i in range(8): s.face([b[i], b[i + 1], a[i + 1], a[i]][::-1], "#2c5a94" if i in (2, 3, 4, 5) else WHITE)
        s.face([b[8], b[0], a[0], a[8]][::-1], WHITE)
    s.face(rows[0], WHITE)
    side = 1 if cx > 0 else -1
    for z in (-1.9, -1.1, -.3, .5, 1.3, 2.1):      # the row of small ports along the topsides
        x = cx + side * ((.57 if z < 1 else .53) * 1.035 + .012)
        q = [(x, .62, z + .13), (x, .62, z - .13), (x, .76, z - .13), (x, .76, z + .13)]
        s.face(q if side > 0 else q[::-1], GLASS)
    for i in range(5):                             # stern steps
        s.box(cx, DECK - .31 - i * .19, -2.75 - i * .42, .92 - i * .05, .28, .44, WHITE, b=.03, top="#e3edf2")

def ecocat():
    s = Solid("bld_ecocat")
    for k in (-1, 1): hull(s, k * HULL)
    s.prism([(-2.1, -2.7), (2.1, -2.7), (2.12, 1.9), (-2.12, 1.9)], .72, DECK + .02, "#f7f4ec", WHITE, b=.04)
    s.prism([(-1.35, 3.5), (1.35, 3.5), (1.35, 3.78), (-1.35, 3.78)], .85, DECK + .06, WHITE, WHITE, b=.05)
    s.box(0, .86, 2.75, .42, .26, 2.1, WHITE, b=.05)
    for k in (-1, 1):                              # forward nets
        s.box(k * .72, .98, 2.72, 1.0, .04, 1.6, "#cfe0ea", b=0)
        for i in range(7): s.box(k * .72, 1.021, 2.0 + i * .24, 1.0, .012, .04, "#9db9cc", b=0)
        for i in range(4): s.box(k * (.36 + i * .24), 1.022, 2.72, .035, .012, 1.6, "#9db9cc", b=0)
    # Coachroof: low, wide, raked glass all round
    lo = [(-1.62, .7), (-1.2, 1.5), (1.2, 1.5), (1.62, .7), (1.62, -1.75), (-1.62, -1.75)]
    def ring(k, y, dz=0): return [(x * k, y, z * k + dz) for x, z in lo]
    s.rings([ring(1, DECK), ring(.985, DECK + .16), ring(.9, DECK + .56, -.06), ring(.93, DECK + .6, -.06), ring(.93, DECK + .72, -.06), ring(.88, DECK + .76, -.06)],
            lambda i, j: GLASS if j == 1 else WHITE, cap1="#f7f4ec")
    for z in (-1.25, -.55, .15):
        for k in (-1, 1):
            q = [(k * 1.605, DECK + .16, z + .05), (k * 1.605, DECK + .16, z - .05), (k * 1.465, DECK + .57, z - .1), (k * 1.465, DECK + .57, z)]
            s.face(q if k > 0 else q[::-1], WHITE)
    top = DECK + .76
    # Terrace: red cushions, a helm under a blue awning
    for x, z, w, d in [(-.85, -1.2, .8, .62), (.85, -1.2, .8, .62), (-.85, -.52, .8, .5), (.85, -.52, .8, .5)]:
        s.box(x, top, z, w, .2, d, RED, b=.08); s.box(x, top + .16, z - d * .3, w * .9, .16, .16, light(RED, .12), b=.06)
    s.box(0, top, .15, .7, .44, .4, WHITE, b=.05); s.cyl(0, top + .42, .05, .2, .04, NAVY, 12)
    for x in (-.62, .62):
        for z in (-.35, .55): s.cyl(x, top, z, .03, 1.02, STEEL, 6, kind="gloss")
    s.lathe(0, top + 1.0, .1, [(.95, 0), (.9, .08), (.6, .2), (0, .27)], SKY, 14, sx=.95, sz=.75)
    s.lathe(0, top + .99, .1, [(0, 0), (.94, .01)], dark(SKY, .3), 14, sx=-.95, sz=.75, cap=False)
    for k in (-1, 1):                              # rails and lifebuoys
        s.tube([(k * 2.08, DECK, -2.4), (k * 2.1, DECK + .42, -2.4), (k * 2.12, DECK + .44, 0), (k * 2.08, DECK + .47, 2), (k * 1.9, DECK + .55, 3.7), (k * 1.62, DECK + .6, 4.6), (k * 1.36, DECK + .58, 3.8)], .022, STEEL, 5, kind="gloss")
        for x, z, h in [(2.12, -1.2, .43), (2.12, 0, .44), (2.1, 1.2, .45), (2.02, 2.7, .5), (1.86, 3.8, .55)]: s.cyl(k * x, DECK, z, .02, h, STEEL, 5, kind="gloss")
        for i in range(12):
            a, b = tau * i / 12, tau * (i + 1) / 12
            s.tube([(k * 1.6, DECK + .36 + .21 * sin(a), -1.52 + .21 * cos(a)), (k * 1.6, DECK + .36 + .21 * sin(b), -1.52 + .21 * cos(b))], .055, RED if i % 3 else WHITE, 6, cap=False)
    s.tube([(-1.36, DECK + .58, 3.66), (1.36, DECK + .58, 3.66)], .022, STEEL, 5, kind="gloss")
    # Mast, spreaders, stays, boom, furled jib with its blue edge
    mz = .85
    s.tube([(0, DECK, mz), (0, 10.4, mz - .25)], .085, WHITE, 8, .05)
    for y, w in [(5.0, .85), (7.4, .62)]: s.tube([(-w, y, mz - .22), (0, y + .06, mz - .12), (w, y, mz - .22)], .025, WHITE, 5)
    for k in (-1, 1): s.tube([(k * 2.05, DECK, mz - .5), (k * .85, 5.0, mz - .22), (k * .62, 7.4, mz - .22), (0, 10.2, mz - .25)], .011, "#6f8496", 4, cap=False)
    s.tube([(0, 10.3, mz - .25), (0, DECK + .3, -2.6)], .011, "#6f8496", 4, cap=False)
    s.tube([(0, top + 1.45, mz), (0, top + 1.62, -2.7)], .055, WHITE, 6)
    # The blue sail cover, lettered as in v90
    cover, jibs, sail = Solid("dyn_cover"), Solid("dyn_furled"), Solid("dyn_sails")
    jibs.tube([(0, DECK + .12, 3.66), (0, 9.9, mz - .1)], .055, SKY, 6, .03)
    y0 = top + 1.5
    rows = [[(.62 * x, y0 + .3 + (y - .0) * 1.05, z) for x, y in circle(0, 0, .24 + .05 * i, 10)] for i, z in enumerate((-2.55, -1.6, -.6, .3, .72))]
    cover.rings(rows, SKY, cap0=dark(SKY, .1), cap1=dark(SKY, .1))
    for k in (-1, 1):
        with cover.at(k * .19, y0 + .33, -.85, k * pi / 2): text(cover, "ECO CAT", .47, WHITE, .07)
    # Sails set: a full main with battens and an easy curve, and a genoa
    def cloth(f, n, m, col):
        g = [[f(i / n, j / m) for i in range(n + 1)] for j in range(m + 1)]
        for j in range(m):
            for i in range(n): sail.both([g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]], col(i, j), "leaf")
    def main(u, v):      # u from mast to leech, v upward
        z = mz - .12 - .2 * v - u * (3.35 * (1 - v) ** .8 + .1)
        return (.62 * sin(pi * min(1, u * .9)) * (1 - v * .75) + .25 * u, top + 1.62 + v * 6.7 + .1 * u, z)
    def jib(u, v):
        return (.7 * sin(pi * u * .85) * (1 - v) + .55 * u * (1 - v), DECK + .35 + 8.2 * v + .15 * u, 3.6 - 2.72 * v - u * (1 - v) * 2.75)
    cloth(main, 5, 9, lambda i, j: WHITE if j % 3 != 2 else "#e4edf3")
    cloth(jib, 5, 8, lambda i, j: SKY if i == 4 else WHITE)
    return [s, cover, jibs, sail]

def reina(name="bld_reina"):
    """La Reina, the day boat for deep-sea fishing: flared bow, open cockpit, upper helm, outriggers, fighting chair."""
    s = Solid(name)
    TEAL = "#00897f"
    st = [(-3.9, 1.22, -.32, .78), (-2.6, 1.34, -.4, .8), (-1, 1.4, -.45, .9), (.6, 1.36, -.45, 1.08), (2, 1.12, -.42, 1.32), (3.2, .66, -.3, 1.56), (3.9, .26, -.06, 1.72), (4.15, .04, .3, 1.78)]
    def sect(z, w, k, h):
        f, r = .78 if z > 0 else .9, max(0, z - 2) * .3
        return [(-w, h, z), (-w * (f + .08), h * .5, z - r * .4), (-w * f, .1, z - r), (-w * .5, k * .7, z - r * 1.3), (0, k, z - r * 1.5),
                (w * .5, k * .7, z - r * 1.3), (w * f, .1, z - r), (w * (f + .08), h * .5, z - r * .4), (w, h, z)]
    rows = [sect(*q) for q in st]
    for j, (a, b) in enumerate(zip(rows, rows[1:])):
        for i in range(8): s.face([b[i], b[i + 1], a[i + 1], a[i]][::-1], TEAL if i in (2, 5) else "#1d3f66" if i in (3, 4) else WHITE)
        if j >= 2: s.face([b[8], b[0], a[0], a[8]][::-1], "#fbf6ea")
        else:
            for k in (0, 8): s.both([a[k], b[k], (b[k][0] * .93, .42, b[k][2]), (a[k][0] * .93, .42, a[k][2])], WHITE)
    s.face(rows[0], WHITE); s.both([rows[0][0], rows[0][8], (1.13, .3, -3.86), (-1.13, .3, -3.86)], WHITE)
    # Cockpit in teak
    s.prism([(-1.14, -3.86), (1.14, -3.86), (1.25, -2.6), (1.31, -.9), (-1.31, -.9), (-1.25, -2.6)], .1, .42, TEAK, WHITE)
    for i in range(8): s.box(-1.05 + i * .3, .42, -2.35, .02, .008, 2.8, dark(TEAK, .25), b=0)
    for k in (-1, 1): s.tube([(k * 1.22, .8, -3.85), (k * 1.34, .82, -2.6), (k * 1.38, .92, -1)], .06, TEAK, 5, kind="gloss")
    s.tube([(-1.22, .8, -3.87), (1.22, .8, -3.87)], .06, TEAK, 5, kind="gloss")
    s.box(0, .4, -.99, 2.66, .52, .06, WHITE, b=0)      # step up from the cockpit to the side decks
    # Saloon with wraparound glass, flybridge, hard top, upper helm
    lo = [(-1.1, 1.0), (-.7, 2.1), (.7, 2.1), (1.1, 1.0), (1.12, -.95), (-1.12, -.95)]
    def ring(k, y, dz=0): return [(x * k, y, z * k + dz) for x, z in lo]
    s.rings([ring(1, .8), ring(1, 1.32), ring(.98, 1.36), ring(.86, 1.86, -.1), ring(.98, 1.9, -.1), ring(.98, 2.02, -.1), ring(.92, 2.06, -.1)], lambda i, j: GLASS if j == 2 else WHITE, cap1="#f3ead9")
    for x, z in [(-1.02, .02), (1.02, .02), (-1.04, 1.0), (1.04, 1.0)]: s.tube([(x * 1.03, 1.36, z), (x * .9, 1.88, z - .1)], .05, WHITE, 4)
    s.box(.1, .42, -.96, .66, 1.05, .06, GLASS, b=.02)
    s.box(0, 2.06, .55, 1.5, .4, .9, WHITE, b=.1); s.box(0, 2.42, .75, 1.35, .22, .1, GLASS, b=.02)
    s.box(0, 2.06, -.25, .9, .3, .4, TEAL, b=.08)
    for x in (-.82, .82):
        for z in (-.75, .95): s.tube([(x, 2.06, z), (x * .92, 3.2, z * .8)], .03, STEEL, 5, kind="gloss")
    s.box(0, 3.2, 0, 1.95, .1, 2.0, WHITE, b=.05, bottom=True, top=TEAL)
    s.box(0, 3.3, .25, .8, .28, .5, WHITE, b=.06)
    for k in (-1, 1): s.tube([(k * .3, 3.3, -.3), (k * .26, 4.3, -.1)], .025, STEEL, 5, kind="gloss")
    s.box(0, 4.3, 0, .9, .07, .8, WHITE, b=.03, bottom=True)
    for k in (-1, 1):                              # outriggers and two rods
        s.tube([(k * 1.1, 1.9, -.4), (k * 1.9, 4.2, -.9), (k * 2.7, 6.2, -1.6)], .03, STEEL, 5, .012, kind="gloss")
        s.tube([(k * .95, .85, -3.7), (k * 1.15, 2.6, -4.5)], .02, "#2a3a55", 4, .008); s.cyl(k * .95, 1.05, -3.75, .07, .08, "#ffc53d", 8, kind="gloss")
    s.cyl(0, .42, -2.4, .07, .4, STEEL, 8, kind="gloss"); s.box(0, .8, -2.4, .55, .1, .5, TEAK, b=.03); s.box(0, .88, -2.18, .5, .5, .08, TEAK, b=.03)
    s.box(0, .55, -2.85, .5, .06, .16, TEAK, b=.02)
    s.tube([(-1.2, 1.35, 1.8), (-1.05, 1.85, 2.2), (-.6, 2.05, 3.3), (0, 2.12, 4.1), (.6, 2.05, 3.3), (1.05, 1.85, 2.2), (1.2, 1.35, 1.8)], .022, STEEL, 5, kind="gloss")
    for k in (-1, 1): s.cyl(k * .62, 1.55, 3.2, .018, .5, STEEL, 5)
    s.tube([(0, 4.36, -.2), (0, 5.5, -.2)], .02, STEEL, 5)
    pennant = Solid("dyn_pennant"); pennant.both([(0, 5.45, -.2), (0, 5.05, -.2), (0, 5.2, -1.05)], RED)
    return [s, pennant]
