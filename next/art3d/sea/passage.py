"""What passes by on a trip: a sea arch of pale granite and the tail of a whale."""
import random
from math import cos, sin, pi, tau, hypot
from solid import Solid, mix, dark, light
ROCK, SUN, WET = "#e6cfb4", "#fff0d8", "#94786e"

def stone(p, n, k):
    """Warm where the sun looks, dark and damp at the water line."""
    c = mix(mix(ROCK, "#c9a48c", .5 + .5 * sin(p[1] * 1.9 + k)), SUN, max(0, min(1, .35 + .45 * n[1] + .25 * n[2] - .2 * n[0])))
    return mix(WET, c, max(0, min(1, (p[1] + .1) / 1.1)))
def rock(s, x, z, r, h, seed, n=9, lean=0):
    rnd = random.Random(seed); ph = [rnd.uniform(0, tau) for _ in range(4)]; rows, nor = [], []
    for j, (y, w) in enumerate(((-1.6, 1.12), (0, 1.0), (.3 * h, .94), (.62 * h, .8), (.88 * h, .5), (h, .16))):
        rows.append([(x + lean * max(0, y) + r * w * (1 + .16 * sin(2 * a + ph[0]) + .1 * sin(3 * a + ph[1] + y)) * sin(a), y + (.12 * h * sin(a + ph[2]) if 2 < j < 5 else 0), z + r * .8 * w * (1 + .14 * cos(2 * a + ph[3])) * cos(a)) for a in (tau * i / n for i in range(n))])
        nor.append([(sin(a) * (1 - j / 6), j / 6, cos(a) * (1 - j / 6)) for a in (tau * i / n for i in range(n))])
    for j in range(5):
        for i in range(n):
            q = [(j, i), (j, (i + 1) % n), (j + 1, (i + 1) % n), (j + 1, i)]
            s.face([rows[a][b] for a, b in q], [stone(rows[a][b], nor[a][b], seed) for a, b in q])
    s.face(rows[-1], [stone(p, (0, 1, 0), seed) for p in rows[-1]])

def arch():
    s = Solid("dyn_arch"); rnd = random.Random(4)
    # (x, y, half width along the arch's plane, half depth)
    line = [(-9.2, -1.8, 4.3, 3.7), (-9.0, .4, 3.9, 3.4), (-8.6, 3.4, 3.3, 3.0), (-7.7, 6.6, 2.9, 2.7), (-5.6, 9.5, 2.5, 2.4), (-2.6, 11.0, 2.0, 2.1), (.7, 11.1, 1.65, 1.9), (3.7, 9.6, 1.55, 1.75), (5.7, 6.9, 1.5, 1.7), (6.6, 3.7, 1.65, 1.8), (7.0, .6, 2.1, 2.1), (7.2, -1.8, 2.5, 2.4)]
    fine = []
    for k in range(len(line) - 1):
        for q in (0, .5): fine.append(tuple(a + (b - a) * q for a, b in zip(line[k], line[k + 1])))
    line = fine + [line[-1]]; n, rows, nor = 13, [], []
    ph = [rnd.uniform(0, tau) for _ in range(n)]
    for k, (x, y, w, d) in enumerate(line):
        a, b = line[max(0, k - 1)], line[min(len(line) - 1, k + 1)]; tx, ty = b[0] - a[0], b[1] - a[1]; l = hypot(tx, ty); ox, oy = -ty / l, tx / l
        row, nr = [], []
        for i in range(n):                         # big blocks: steps along the arch, joints between them
            t = tau * i / n; q = 1 + .12 * sin(2 * t + k * .5) + .1 * (1 if sin(k * 1.35 + ph[i]) > .1 else -1) * (.6 + .4 * sin(k + i)) + rnd.uniform(-.045, .045)
            row.append((x + ox * w * q * cos(t), y + oy * w * q * cos(t) + rnd.uniform(-.15, .15), d * q * sin(t))); nr.append((ox * cos(t), oy * cos(t), sin(t)))
        rows.append(row); nor.append(nr)
    for j in range(len(rows) - 1):
        for i in range(n):
            q = [(j, i), (j, (i + 1) % n), (j + 1, (i + 1) % n), (j + 1, i)][::-1]
            s.face([rows[a][b] for a, b in q], [stone(rows[a][b], nor[a][b], j * .6 + (i % 3)) for a, b in q])
    rock(s, -14.8, 1.6, 2.7, 3.6, 3, n=11); rock(s, -12.6, 4.2, 1.6, 1.5, 8); rock(s, 10.8, .6, 1.8, 4.2, 5, n=11, lean=.12); rock(s, 13.2, 2.2, 1.1, 1.2, 9)
    return s

def tail():
    """Flukes and the end of the back, as they stand for a moment before the dive. Turned from its foot."""
    s = Solid("dyn_tail"); SKIN, PALE = "#40597e", "#a9c3d6"
    rows = []
    for y, w, d, z in ((-2.6, .95, 1.15, -.9), (-1.2, .72, .9, -.45), (0, .5, .62, -.1), (1.1, .33, .38, .1), (1.9, .27, .24, .16)):
        rows.append([(w * sin(tau * i / 10), y, z + d * cos(tau * i / 10)) for i in range(10)])
    s.rings(rows, lambda i, j: mix(SKIN, "#5f7ea3", .2 + .15 * j), kind="gloss")
    # each fluke: leading edge out and up, trailing edge back to the notch
    lead = [(0, 1.75), (.75, 1.95), (1.65, 2.45), (2.45, 3.05), (2.95, 3.45)]; trail = [(0, 2.35), (.55, 2.65), (1.35, 2.95), (2.15, 3.25), (2.95, 3.45)]
    for k in (-1, 1):
        for face, col in ((1, SKIN), (-1, PALE)):
            for i in range(4):
                def P(e, i, thick): x, y = e[i]; return (k * x, y, .16 + .1 * x * x * .3 + face * thick)
                m = lambda i: [((lead[i][q] + trail[i][q]) / 2) for q in (0, 1)]
                mid = [m(q) for q in range(5)]
                for a, b, ta, tb in ((lead, mid, .0, .13), (mid, trail, .13, .0)):
                    q = [P(a, i, ta * (1 - i / 5)), P(a, i + 1, ta * (1 - (i + 1) / 5)), P(b, i + 1, tb * (1 - (i + 1) / 5)), P(b, i, tb * (1 - i / 5))]
                    if i == 3: q = q[:3]
                    s.face(q if k * face > 0 else q[::-1], mix(col, "#2c4162" if face > 0 else "#40597e", .0 if b is trail else .35), kind="gloss")
    return s
