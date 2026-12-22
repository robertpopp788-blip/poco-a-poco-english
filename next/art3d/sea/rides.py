"""Small things to ride and play with on both islands: a town bike, a kayak with its paddle, a football."""
from math import cos, sin, pi, tau
from solid import Solid, dark, light
from arch_parts import blob

def wheel(s, x, y, z, r, rim="#fff6e6"):
    ring = lambda q: [(x, y + q * sin(tau * i / 18), z + q * cos(tau * i / 18)) for i in range(18)]
    for i in range(18):
        a, b = ring(r)[i], ring(r)[(i + 1) % 18]; s.tube([a, b], .028, "#3b3550", 5, cap=False)
        a, b = ring(r - .045)[i], ring(r - .045)[(i + 1) % 18]; s.tube([a, b], .014, rim, 4, cap=False)
    for i in range(7): t = tau * i / 14; s.tube([(x, y + (r - .04) * sin(t), z + (r - .04) * cos(t)), (x, y - (r - .04) * sin(t), z - (r - .04) * cos(t))], .005, "#d5dee6", 3, cap=False)
    s.tube([(x - .05, y, z), (x + .05, y, z)], .03, "#d5dee6", 6)

def bike(c="#e2463f"):
    """Front wheel toward +z. The seat is at (0, .66, -.24)."""
    s = Solid("dyn_bike"); R = .27
    wheel(s, 0, R, .5, R); wheel(s, 0, R, -.5, R)
    crank, seat, head, neck = (0, .27, -.06), (0, .58, -.23), (0, .62, .3), (0, .72, .27)
    for a, b, r in ((crank, seat, .026), (seat, (0, .3, -.5), .016), (crank, (0, .27, -.5), .018), (crank, head, .028), ((0, .5, -.19), (0, .56, .32), .024), (neck, (0, .27, .5), .024)): s.tube([a, b], r, c, 6, kind="gloss")
    s.tube([seat, (0, .66, -.25)], .018, "#d5dee6", 5); s.tube([(0, .7, .27), (0, .84, .23)], .018, "#d5dee6", 5)
    s.box(0, .655, -.25, .17, .055, .26, "#7a4a33", b=.025)
    s.tube([(-.27, .86, .06), (-.24, .87, .16), (-.1, .85, .24), (.1, .85, .24), (.24, .87, .16), (.27, .86, .06)], .016, "#d5dee6", 5, kind="gloss")
    for k in (-1, 1): s.tube([(k * .27, .86, .1), (k * .275, .86, -.01)], .024, "#7a4a33", 6)
    for z in (.5, -.5):                            # mudguards
        pts = [(0, R + .31 * sin(t), z + .31 * cos(t)) for t in (pi * (.15 + .7 * i / 6) for i in range(7))]
        for a, b in zip(pts, pts[1:]): s.tube([a, b], .035, light(c, .2), 5, cap=False)
    s.tube([(-.1, .27, -.06), (.1, .27, -.06)], .02, "#8d98ab", 5); s.tube([(.1, .27, -.06), (.1, .15, 0)], .013, "#8d98ab", 4); s.tube([(-.1, .27, -.06), (-.1, .39, -.12)], .013, "#8d98ab", 4)
    for k, y, z in ((.15, .15, 0), (-.15, .39, -.12)): s.box(k, y - .012, z, .09, .025, .1, "#3b3550", b=.008)
    # a basket for the companion
    s.lathe(0, .66, .52, [(0, .02), (.15, 0), (.19, .2), (.205, .21), (.2, .24), (.18, .22)], "#d9a066", 12, sx=1.1, sz=.85, cap=False); s.lathe(0, .66, .52, [(.17, .2), (.13, .03), (0, .025)], dark("#d9a066", .3), 12, sx=1.1, sz=.85, cap=False)
    return s

def kayak(c="#ff9a2e", c2="#ffd23f"):
    """Bow +z, waterline y = 0, seats at (0, .16, -.45) and (0, .16, .75)."""
    s = Solid("dyn_kayak"); st = [(-2.25, .03, .3), (-1.9, .2, .25), (-1.2, .36, .22), (-.3, .42, .2), (.6, .41, .2), (1.4, .32, .23), (2.0, .16, .29), (2.3, .03, .36)]
    rows = [[(-w, h, z), (-w * .96, .06, z), (-w * .55, -.1, z), (0, -.14 + (.1 if abs(z) > 2 else 0), z), (w * .55, -.1, z), (w * .96, .06, z), (w, h, z), (w * .5, h + .06 * (w > .1), z), (-w * .5, h + .06 * (w > .1), z)] for z, w, h in st]
    s.rings([r[::-1] for r in rows], lambda i, j: c2 if i in (0, 1, 8) else c, kind="gloss", cap0=c, cap1=c)
    for z in (-.42, .78):
        s.lathe(0, .235, z, [(.27, 0), (.31, .05), (.27, .06), (.25, .02)], dark(c, .35), 14, sz=1.45, cap=False); s.flat([(.26 * sin(tau * i / 14), z + .37 * cos(tau * i / 14)) for i in range(14)], .272, "#5a3040")
        s.box(0, .27, z - .27, .34, .24, .06, "#5a3040", b=.025)
    return s
def paddle():
    s = Solid("dyn_paddle"); s.tube([(-.95, 0, 0), (.95, 0, 0)], .016, "#fff6e6", 6)
    for k in (-1, 1): s.at(k * 1.08, 0, 0, roll=0); s.ball(0, 0, 0, .1, "#e2463f", 8, 5, sx=1.7, sy=.9, sz=.18, kind="gloss"); s.at()
    return s
def ball():
    s = Solid("dyn_ball"); s.ball(0, .15, 0, .15, "#fffdf7", 12, 8)
    for a, y in ((0, .5), (2.1, .3), (4.2, .45), (1, -.4), (3.2, -.45), (5.2, -.3)):
        q = (1 - y * y) ** .5; s.ball(.112 * q * sin(a), .15 + .112 * y, .112 * q * cos(a), .048, "#3a3f6b", 6, 4)
    return s
