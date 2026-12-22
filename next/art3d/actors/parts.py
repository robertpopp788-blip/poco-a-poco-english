"""Shared pieces: joints, heads, faces, hair shells, limbs, clothes and props."""
import math
import numpy as np
from toon import Toon, Ball, TAU, mix, spline

INK, WHITE, MILK, BLUSH = "#3a2230", "#fffdf8", "#fff3df", "#ff8f9c"
PINK, HOT, ROSE = "#ff7fae", "#e4327c", "#ffb7cf"
TEAL, MINT, LEAF = "#12918b", "#8fdcc0", "#5fb56a"
GOLD, SUN, CREAM = "#f5a623", "#ffcb45", "#fff0d2"
NAVY, SKY, BLUE = "#2f4586", "#8fc7f2", "#4f86e8"
RED, ORANGE, BRICK = "#e2503f", "#ff8a3d", "#b9503a"
WOOD, DARKWOOD, LEATHER = "#b9783f", "#7b4a30", "#96592f"
PLUM, LILAC = "#6f3f86", "#b79bea"
S = (1, -1)
SIDE = {1: "L", -1: "R"}


def biped(hip=.34, chest=.46, neck=.72, arm=(.19, .66), elbow=(.265, .53), leg=.1, tail=(0, .16, .36), ear=(.27, 0, 1.2), eye=1.03,
          mouth=.925, brow=(.125, 1.14), face_y=-.31, head_y=0):
    return {
        "hips": (0, 0, hip), "chest": (0, 0, chest), "head": (0, head_y, neck),
        "armL": (arm[0], 0, arm[1]), "foreL": (elbow[0], 0, elbow[1]), "armR": (-arm[0], 0, arm[1]), "foreR": (-elbow[0], 0, elbow[1]),
        "legL": (leg, 0, hip), "legR": (-leg, 0, hip), "tail": tail, "earL": ear, "earR": (-ear[0], ear[1], ear[2]),
        "eyes": (0, face_y, eye), "happy": (0, face_y, eye), "mouth": (0, face_y, mouth), "open": (0, face_y, mouth),
        "browL": (brow[0], face_y, brow[1]), "browR": (-brow[0], face_y, brow[1]),
    }


# ---------- faces ----------
def eyes(t, x=.125, z=1.03, rx=.047, rz=.068, iris="#7a4a3a", lash=False, brow=None, brow_z=.115, brow_w=.05, white=False, tilt=0, ink=INK):
    """Open eyes on the bone 'eyes', smiling arcs on 'happy' (the game keeps one of the two at size 0)."""
    for s in S:
        if white:
            t.lens(s * x, z, rx * 1.35, rz * 1.22, WHITE, "eyes", h=.006, seg=18)
        t.lens(s * x, z, rx, rz, ink, "eyes", h=.016, seg=18, lift=.008 if white else .002, tilt=s * tilt)
        t.lens(s * x, z - rz * .42, rx * .66, rz * .42, iris, "eyes", h=.004, seg=12, lift=.017 if white else .011)
        t.lens(s * x - rx * .28, z + rz * .38, rx * .36, rz * .3, WHITE, "eyes", h=.004, seg=10, lift=.021 if white else .015)
        t.lens(s * x + rx * .36, z - rz * .34, rx * .16, rz * .13, WHITE, "eyes", h=.002, seg=7, lift=.022 if white else .017)
        if lash:
            t.stroke([(s * (x + rx * .45), z + rz * .72), (s * (x + rx * 1.02), z + rz * .7), (s * (x + rx * 1.42), z + rz * 1.02)], .0085, ink, "eyes", steps=5, lift=.008)
            t.stroke([(s * (x + rx * .85), z + rz * .38), (s * (x + rx * 1.2), z + rz * .4), (s * (x + rx * 1.5), z + rz * .58)], .0065, ink, "eyes", steps=4, lift=.006)
        w = rx * 1.12
        t.stroke([(s * x - w, z - rz * .22), (s * x - w * .6, z + rz * .24), (s * x, z + rz * .42), (s * x + w * .6, z + rz * .24), (s * x + w, z - rz * .22)], .0125, ink, "happy", steps=9, lift=.006)
        if brow:
            t.stroke([(s * (x - brow_w), z + brow_z - .004), (s * x, z + brow_z + .012), (s * (x + brow_w * 1.05), z + brow_z - .008)], .0125, brow, "brow" + SIDE[s], steps=5, lift=.004)


def cheeks(t, x=.205, z=.945, r=(.05, .034), col=BLUSH):
    for s in S:
        t.lens(s * x, z, r[0], r[1], col, "head", h=.003, seg=14)


def smile(t, z=.925, w=.05, d=.02, r=.0095, col=INK, cat=False, open_w=None, open_z=None, lift=.004):
    """A closed smile on 'mouth' and an open, laughing mouth on 'open'."""
    if cat:
        for s in S:
            t.stroke([(0, z), (s * w * .28, z - d), (s * w * .72, z - d * .9), (s * w, z + d * .1)], r, col, "mouth", steps=7, lift=lift)
    else:
        t.stroke([(-w, z + d * .55), (-w * .5, z - d * .3), (0, z - d * .55), (w * .5, z - d * .3), (w, z + d * .55)], r, col, "mouth", steps=8, lift=lift)
    ow, oz = open_w or w * .95, open_z or z - d * .2
    half = lambda a: 1.0 if math.cos(a) < 0 else max(.18, 1 - .82 * math.cos(a) ** .6)
    t.lens(0, oz, ow, ow * .98, "#7c2436", "open", h=.004, seg=20, lift=lift + .002, shape=half)
    t.lens(0, oz - ow * .58, ow * .56, ow * .3, "#ff8b98", "open", h=.003, seg=12, lift=lift + .007)


# ---------- hair, hoods and caps: a shell that follows the head ----------
def shell(t, head, line, col, bone="head", grow=.03, seg=36, rings=9, zone="hair", bulge=None, lip=.55, c=(0, 0, 0), shine=None):
    """line(b) = how far down it reaches at bearing b (0 = the front, + = the character's left), as an angle from the top."""
    v, f = [], []
    r = head.r + grow
    def at(a, b, k=1.0):
        d = np.array([math.sin(a) * math.sin(b), -math.sin(a) * math.cos(b), math.cos(a)])
        q = (np.abs(d) ** head.n).sum() ** (-1 / head.n)
        d = d * q
        tp = head.taper(max(-1, min(1, d[2]))) if head.taper else 1
        e = 1 + (bulge(a, b) if bulge else 0)
        return head.c + np.array(c) + d * np.array([tp, tp, 1]) * (head.r + (r - head.r) * k) * (e if k == 1 else 1)
    v.append(at(0, 0))
    for j in range(1, rings + 1):
        for i in range(seg):
            b = TAU * i / seg
            v.append(at(line(b) * j / rings, b))
    for i in range(seg):                      # the lip turns under, into the head
        b = TAU * i / seg
        v.append(at(line(b) + .035, b, lip))
    for i in range(seg):
        b = TAU * i / seg
        v.append(at(line(b) - .02, b, -.35))
    f = [(0, 1 + i, 1 + (i + 1) % seg) for i in range(seg)]
    for j in range(rings + 1):
        a, b = 1 + j * seg, 1 + (j + 1) * seg
        f += [(a + i, b + i, b + (i + 1) % seg, a + (i + 1) % seg) for i in range(seg)]
    if shine:                                 # a soft ring of light, like a brush went over it
        o = head.c
        def paint(p):
            d = (p - o) / r
            a = math.degrees(math.atan2(math.hypot(d[0], d[1]), d[2]))
            w = 40 + 5 * math.sin(6 * math.atan2(d[0], -d[1]))
            return mix(col, shine, max(0, 1 - abs(a - w) / 13) ** 1.2)
        t.add(v, f, paint, bone, zone=zone)
    else:
        t.add(v, f, col, bone, zone=zone)


def hairline(front=62, side=100, back=138, dip=0, dips=0, part=0, sharp=1.0):
    """A hairline from degrees: front, over the ears, at the back; dips = locks of fringe, dip = how deep they are."""
    def line(b):
        b = math.atan2(math.sin(b), math.cos(b))
        x = abs(b)
        if x < math.pi / 2:
            u = (x / (math.pi / 2)) ** sharp
            u = u * u * (3 - 2 * u)
            deg = front + (side - front) * u
        else:
            u = (x - math.pi / 2) / (math.pi / 2)
            deg = side + (back - side) * u * u * (3 - 2 * u)
        if dips and x < 1.35:
            k = abs(math.sin((b - part) * dips))
            deg += dip * (k ** .7) * (1 - (x / 1.35) ** 4)
        return math.radians(deg)
    return line


def lock(t, pts, r, col, bone="head", steps=8, seg=8, flat_y=.75, zone="hair", tip=.12):
    """A tapered lock of hair or fur."""
    t.tube(pts, [r * .75, r, r * .9, r * .55, r * tip], col, bone, seg=seg, steps=steps, flat_y=flat_y, zone=zone)


def braid(t, pts, r, col, bone, n=5, zone="hair", tie=None, tuft=None):
    p = spline(pts, n)
    for i in range(n):
        a, b = p[i], p[i + 1]
        k = 1 - .28 * i / n
        for s in S:
            m = a * .5 + b * .5
            t.ball((m[0] + s * r * .34 * k, m[1], m[2]), (r * .72 * k, r * .78 * k, np.linalg.norm(b - a) * .66), col, bone, seg=9, rings=7, r3=(0, s * .5, 0), zone=zone)
    e = p[-1]
    d = p[-1] - p[-2]
    d /= np.linalg.norm(d)
    if tie:
        t.ball(e + d * .004, (r * .5, r * .5, r * .3), tie, bone, seg=10, rings=6)
    t.tube([e, e + d * r * 1.0, e + d * r * 1.9 + np.array([0, 0, 0])], [r * .4, r * .62, r * .1], tuft or col, bone, seg=9, steps=6, zone=zone)


# ---------- limbs ----------
def limb(t, s, col, hand, sleeve=None, cut=.5, r=(.062, .054, .05), sho=(.19, .66), elb=(.265, .53), wri=(.3, .425), y=(0, 0, -.02), hand_r=.062, cuff=None, thumb=True, zone="skin", seg=10):
    """An arm: sleeve down to `cut` (0..1), then skin or fur, with a bend at the elbow."""
    a, b = "arm" + SIDE[s], "fore" + SIDE[s]
    pts = [(s * sho[0] * .82, y[0], sho[1] + .01), (s * elb[0], y[1], elb[1]), (s * wri[0], y[2], wri[1])]
    ez = elb[1]
    def w(p):
        k = max(0, min(1, (p[2] - (ez - .05)) / .1))
        return {a: k, b: 1 - k}
    if sleeve and cut >= 1:
        t.tube(pts, r, sleeve, a, seg=seg, steps=9, weights=w, zone=zone)
    elif sleeve:
        q = spline(pts, 12)
        k = max(2, int(round(cut * 12)))
        t.tube(pts, [x * .86 for x in r], col, a, seg=seg, steps=9, weights=w)
        rr = [r[0] + (r[1] - r[0]) * u for u in np.linspace(0, 1, 4)]
        t.tube([q[0], q[k // 2], q[k]], [r[0] * 1.02, r[0] * 1.12, r[0] * 1.2], sleeve, a, seg=seg + 2, steps=5, weights=w, zone=zone)
    else:
        t.tube(pts, r, col, a, seg=seg, steps=9, weights=w)
    h = np.array([s * (wri[0] + .008), y[2] - .004, wri[1] - .035])
    if cuff:
        d = np.array(pts[2]) - np.array(pts[1])
        d /= np.linalg.norm(d)
        t.tube([np.array(pts[2]) - d * .03, np.array(pts[2]) + d * .012], r[2] * 1.16, cuff, b, seg=seg, steps=1)
    t.ball(h, (hand_r * .92, hand_r * .98, hand_r * 1.08), hand, b, seg=11, rings=8)
    if thumb:
        t.ball(h + np.array([-s * hand_r * .55, -hand_r * .72, hand_r * .25]), (hand_r * .4, hand_r * .52, hand_r * .42), hand, b, seg=7, rings=5)
    return h


def leg(t, s, col, x=.1, hip=.34, r=.066, shoe=None, sole=None, boot=0, foot=(.078, .118, .058), sock=None, y=0, toe=-.035):
    b = "leg" + SIDE[s]
    if boot:
        t.tube([(s * x, y, hip), (s * x, y, .07)], r, col, b, seg=10, steps=4)
        t.lathe([(r * 1.3, boot), (r * 1.34, boot - .02), (r * 1.18, .05)][::-1], shoe, b, c=(s * x, y), seg=12)
        t.torus((s * x, y, boot), r * 1.08, r * .24, sole or shoe, b, seg=12, ring=6)
    else:
        t.tube([(s * x, y, hip), (s * x, y, .06)], r, col, b, seg=10, steps=4, bands=[(1 - .3, col), (1, sock)] if sock else None)
    c = shoe or col
    t.ball((s * x, y + toe, foot[2] * .98), foot, c, b, n=2.5, seg=14, rings=8)
    if sole:
        t.ball((s * x, y + toe, .017), (foot[0] * 1.06, foot[1] * 1.05, .02), sole, b, n=3, seg=14, rings=6)


# ---------- small things ----------
def flower(t, c, r, col, bone, mid=SUN, r3=(0, 0, 0), n=5, zone="skin"):
    from toon import rot
    R = rot(*r3)
    c = np.array(c, float)
    for i in range(n):
        a = TAU * i / n
        t.ball(c + R @ np.array([math.sin(a) * r * .62, 0, math.cos(a) * r * .62]), (r * .46, r * .24, r * .46), col, bone, seg=8, rings=5, r3=r3, zone=zone)
    t.ball(c + R @ np.array([0, -r * .16, 0]), (r * .36, r * .26, r * .36), mid, bone, seg=8, rings=5, zone=zone)


def ribbon(t, c, r, col, bone, knot=None, r3=(0, 0, 0), tails=True, zone="skin"):
    from toon import rot
    R, c = rot(*r3), np.array(c, float)
    for s in S:
        pts = [(0, 0, 0), (s * r * .5, 0, r * .42), (s * r * 1.05, 0, r * .34), (s * r * 1.05, 0, -r * .2), (s * r * .5, 0, -r * .22)]
        t.ball(c + R @ np.array([s * r * .6, 0, r * .06]), (r * .55, r * .24, r * .42), col, bone, seg=10, rings=7, n=2.6, r3=(r3[0], r3[1] - s * .22, r3[2]), zone=zone)
        if tails:
            t.tube([c + R @ np.array(p) for p in ((0, 0, 0), (s * r * .3, 0, -r * .5), (s * r * .42, .01, -r * .95))], [r * .12, r * .2, r * .24], col, bone, seg=7, steps=4, flat_y=.4, zone=zone)
    t.ball(c + R @ np.array([0, -r * .1, 0]), (r * .22, r * .24, r * .26), knot or col, bone, seg=8, rings=6, zone=zone)


def star_pts(r, inner=.5, n=5, a0=0):
    return [((r if i % 2 == 0 else r * inner) * -math.sin(a0 + math.pi * i / n), (r if i % 2 == 0 else r * inner) * math.cos(a0 + math.pi * i / n)) for i in range(2 * n)]


def brim_hat(t, c, r_in, r_out, h, col, band, bone="head", tilt=0, zone="hat", dome=.8, sx=1, sy=1, curl=.02, seg=24):
    """A round hat with a brim. c = where the crown meets the head."""
    x, y, z = c
    crown = [(r_in * 1.02, z), (r_in * 1.0, z + h * .3), (r_in * dome, z + h * .8), (r_in * dome * .6, z + h * .97), (0, z + h)]
    brim = [(r_in * .9, z - .012), (r_out * .8, z - .016), (r_out, z + curl), (r_out * .985, z + curl + .022), (r_out * .8, z + .012), (r_in * .98, z + .02)]
    k = dict(c=(x, y), sx=sx, sy=sy, seg=seg, zone=zone, r3=(tilt, 0, 0), pivot=(x, y, z))
    t.lathe(crown, col, bone, steps=8, **k)
    t.lathe(brim, col, bone, steps=8, **k)
    if band:
        t.lathe([(r_in * 1.03, z + .012), (r_in * 1.045, z + .035), (r_in * 1.02, z + h * .3)], band, bone, **k)


def cap(t, head, col, brim, bone="head", grow=.05, front=58, badge=None):
    shell(t, head, hairline(front, 78, 88), col, bone, grow=grow, zone="hat", rings=7, seg=28)
    c = head.c + np.array([0, -head.r[1] * .88, head.r[2] * .58])
    t.ball(c, (head.r[0] * .72, head.r[1] * .52, .022), brim, bone, n=2.3, seg=18, rings=6, r3=(-.16, 0, 0), zone="hat")
    if badge:
        t.ball(head.c + np.array([0, -head.r[1] * .86 - grow, head.r[2] * .74]), (.05, .025, .05), badge, bone, seg=10, rings=6)
