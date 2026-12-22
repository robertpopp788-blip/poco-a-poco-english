"""Building parts. Walls stand on z = 0 with the front at -y. Parts made for a wall (window, door, awning, sign...) are built
flat against y = 0 facing -y: move them to the wall face, turn them with .turn(z=...) for the other walls."""
from math import atan2, cos, hypot, pi, sin, tau

import numpy as np

from geo import (Geo, arch, ball, box, circle, cut, cyl, dark, flower_outline, join, lathe, light, mix, panel, ring, rounded, sheet,
                 slab, spline, sweep, text, tube, unit)


# ---------- walls ----------
def walls(w, d, h, c, foot=None, foot_h=.32, r=.09, seed=0):
    """A plastered box: a touch darker at the feet, with a low stone foot and points near the corners for soft shade."""
    g = box(w, d, h, c, r)
    g = cut(cut(cut(g, 2, (foot_h + .02, h * .5, h - .45)), 0, (-w / 2 + .5, w / 2 - .5)), 1, (-d / 2 + .5, d / 2 - .5))
    g.grad(mix(c, "#e2a9b0", .22), light(c, .12), 0, h * .7).mottle(.035, .9, seed)
    if foot: g += box(w + .12, d + .12, foot_h, foot, .06).mottle(.1, .35, seed)
    return g


def roof_line(d, rise, over=.35, sag=.12):
    """Height of a gabled roof above the wall top, by distance from the ridge. Eaves swing out; the wall never pokes through."""
    D = d / 2 + over; drop = rise / (d / 2) * over; lift = sag * sin(pi * (d / 2) / D) + .05
    return lambda y: rise + lift - (rise + drop) * (abs(y) / D) - sag * sin(pi * min(1, abs(y) / D))


def gable(w, d, h, rise, c, over=.35, sag=.12):
    """The wall under a gabled roof whose ridge runs along x. Use the same rise, over and sag as the roof."""
    f = roof_line(d, rise, over, sag)
    half = [(y, f(y) - .11) for y in np.linspace(d / 2, 0, 6)]
    prof = [(d / 2, -.2)] + half + [(-y, z) for y, z in half[-2::-1]] + [(-d / 2, -.2)]
    return sweep(prof, -w / 2, w / 2, light(c, .12), soft=1).move(0, 0, h)


def round_wall(r, h, c, foot=None, foot_h=.32, n=28, taper=0, seed=0):
    zs = [0, foot_h, h * .35, h * .7, h]
    g = lathe([(r - taper * z / h, z) for z in zs], c, n, close=False).grad(mix(c, "#e2a9b0", .22), light(c, .12), 0, h * .7).mottle(.035, .9, seed)
    if foot: g += lathe([(r + .07, 0), (r + .07, foot_h - .05), (r + .02, foot_h), (r - .1, foot_h)], foot, n, soft=40, close=False).mottle(.1, .35, seed)
    return g


# ---------- roofs ----------
def scales(S, rows, cols, colors, lift=.055, round_=.5, seed=0, stagger=True, steps=3):
    """Rounded tiles over any surface S(u, v) -> (x, y, z), u across 0..1, v from the top (0) to the eaves (1).
    cols is a number, or fn(row) -> number. colors is a list, picked in a gentle mix."""
    R = np.random.default_rng(seed); P, N, C, T = [], [], [], []
    def pt(u, v): return np.array(S(u, min(max(v, 0), 1)), float)
    def nrm(u, v):
        e = 1e-3; a = pt(min(u + e, 1), v) - pt(max(u - e, 0), v); b = pt(u, min(v + e, 1)) - pt(u, max(v - e, 0))
        n = np.cross(b, a); l = np.linalg.norm(n); return n / l if l > 1e-12 else np.array([0, 0, 1.])
    for i in range(rows):
        n = cols(i) if callable(cols) else cols
        v0, v1 = i / rows, (i + 1) / rows; ov = 1 / rows
        off = .5 if (stagger and i % 2) else 0
        for j in range(-1 if off else 0, n):
            u0, u1 = (j + off) / n, (j + 1 + off) / n
            a, b = max(u0, 0), min(u1, 1)
            if b - a < .02 / n: continue
            col = mix(colors[int(R.integers(len(colors)))], colors[0], R.uniform(.2, .8)); lo, hi = dark(col, .13), light(col, .1)
            k = len(P); m = nrm((a + b) / 2, (v0 + v1) / 2)
            pts = [(a, v0 - ov * .2, .012, hi), (b, v0 - ov * .2, .012, hi)]
            for q in range(steps + 1):
                t = q / steps; u = b + (a - b) * t; f = (u - u0) / (u1 - u0)
                drop = ov * round_ * max(0, 1 - (2 * f - 1) ** 2) ** .5 if round_ else ov * .12
                pts.append((u, v0 + ov * (1.12 - round_ * .6) + drop * .75, lift, lo if .15 < f < .85 else mix(lo, hi, .4)))
            for u, v, up, cc in pts:
                over = max(v - 1, 0)
                q = pt(u, v) + m * up
                if over: q = q + (pt(u, 1) - pt(u, .96)) / .04 * over
                P.append(q); N.append(m); C.append(cc)
            for q in range(1, len(pts) - 1): T.append((k, k + q + 1, k + q))
            # the thick lower lip
            e0 = len(P)
            for q in range(2, len(pts)):
                P.append(P[k + q]); P.append(P[k + q] - m * lift * .95); d = unit((P[k + q] - (P[k] + P[k + 1]) / 2)[None])[0]
                N += [d, d]; C += [dark(col, .1), dark(col, .3)]
            for q in range(steps):
                s = e0 + q * 2; T += [(s, s + 2, s + 3), (s, s + 3, s + 1)]
    g = Geo(P, unit(np.array(N)), C, T, ["paint"] * len(T))
    # face outward whatever way S runs
    f = g.face_normals(); bad = (f * g.N[g.T[:, 0]]).sum(1) < 0
    g.T[bad] = g.T[bad][:, ::-1]
    return g


def gable_roof(w, d, rise, colors, over=.35, ends=.3, rows=5, tile=.62, sag=.12, trim=None, seed=0, z=0, ridge=True):
    """A tiled roof, ridge along x, over walls w x d. The eaves swing out a little (sag) for a storybook line."""
    L, D = w / 2 + ends, d / 2 + over; g = Geo(); f = roof_line(d, rise, over, sag)
    def side(s):
        def S(u, v):
            return (-s * L * (2 * u - 1), s * D * v, f(D * v))          # u runs so that the tiles lie on the outside
        return S
    base = colors[0]
    for s in (-1, 1):
        n = max(3, round(2 * L / tile))
        g += scales(side(s), rows, n, colors, seed=seed + (s > 0))
        S = side(s); under = [[np.array(S(u, v)) - (0, 0, .1) for v in np.linspace(0, 1, 6)] for u in (0, 1)]
        q = sheet(under, dark(base, .3), two=True); g += q
    c = trim or light(base, .45)
    for x in (-L, L):                                          # barge boards
        for s in (-1, 1):
            S = side(s); line = [np.array(S(0, v)) * (0, 1, 1) + (x, 0, .0) for v in np.linspace(0, 1, 7)]
            g += tube(line, .075, c, 6)
    if ridge: g += tube([(-L - .03, 0, f(0) + .06), (0, 0, f(0) + .03), (L + .03, 0, f(0) + .06)], .1, c, 8, steps=6)
    return g.move(0, 0, z)


def cone_roof(r, h, colors, over=.3, rows=5, n=12, curve=.18, seed=0, top=0.0, tip=None, z=0):
    """A round tiled roof. curve > 0 swings the eaves out like a witch hat; < 0 makes a dome-ish bell. top = radius left flat."""
    R = r + over
    def S(u, v):
        rr = top + (R - top) * v; zz = h * (1 - v) - h * curve * sin(pi * v)
        a = tau * u; return (rr * cos(a), rr * sin(a), zz)
    g = scales(S, rows, lambda i: max(6, int(n * (.35 + .65 * (i + 1) / rows))), colors, seed=seed)
    g += lathe([(R - .02, -.07), (R - .3, .02)], dark(colors[0], .35), 24, close=False)
    g += lathe([(S(0, v)[0] - .04, S(0, v)[2] - .05) for v in np.linspace(1, .03, 7)], dark(colors[0], .3), 18, close=False)
    if tip: g += tip.copy().move(0, 0, h - .06)
    return g.move(0, 0, z)


def dome(r, h, colors, rows=7, n=16, seed=0, z=0, tiles=True, squash=1):
    def S(u, v):
        a = tau * u; t = v * pi / 2; return (r * sin(t) * cos(a), r * sin(t) * sin(a) * squash, h * cos(t))
    if not tiles: return lathe([(r * cos(t), h * sin(t)) for t in np.linspace(0, pi / 2 - .001, 8)], colors[0], 24, soft=180).move(0, 0, z)
    return scales(S, rows, lambda i: max(5, int(n * sin((i + .8) / rows * pi / 2))), colors, seed=seed).move(0, 0, z)


def vault(w, d, rise, colors, stripes=8, over=.25, z=0, t=.09, n=12, hem=.22):
    """A barrel roof of cloth or tin, ridge along x, in broad stripes, with a scalloped hem at both ends."""
    L = w / 2 + over; g = Geo(); sw = 2 * L / stripes
    for i in range(stripes):
        c = colors[i % len(colors)]; x0 = -L + i * sw
        prof = [((d / 2 + .12) * cos(a), rise * sin(a)) for a in np.linspace(0, pi, n + 1)]
        inn = [((d / 2 + .12 - t) * cos(a), (rise - t) * sin(a)) for a in np.linspace(pi, 0, n + 1)]
        g += sweep(prof + inn, x0, x0 + sw, c, soft=40, ends=i in (0, stripes - 1))
        for s in (-1, 1):
            o = [(x0, 0)] + [(x0 + sw / 2 - sw / 2 * cos(pi * k / 5), -hem * sin(pi * k / 5) - .03) for k in range(6)] + [(x0 + sw, 0)]
            p = panel(o, .05, c, r=.015, both=True, soft=60).move(0, -(d / 2 + .1))
            g += p if s < 0 else p.turn(z=pi).move(0, 0)
    return g.move(0, 0, z)


# ---------- openings ----------
def window(p, w=.7, h=.9, style="arch", frame=None, bars=(1, 1), box_=False, shutters=None, sill=True, seed=0, deep=.07, curtain=None):
    """A lit window. style: arch | square | round. The pane is the `glow` material."""
    f = frame or p["trim"]
    out = arch(w, h, 6) if style == "arch" else (circle(w / 2, 16, 0, w / 2) if style == "round" else [(-w / 2, 0), (w / 2, 0), (w / 2, h), (-w / 2, h)])
    if style == "round": h = w
    g = Geo(); t = .075
    big = [(x * (1 + 2 * t / w), (y - h / 2) * (1 + 2 * t / h) + h / 2) for x, y in out]
    g += panel(big, deep, f, r=.03)
    pane = panel(out, deep + .012, p["glass"], r=0).mat("glow"); pane.grad(mix(p["glass"], "#ffb87a", .35), light(p["glass"], .35), 0, h)
    g += pane
    nx, nz = bars
    for i in range(nx): g += box(.045, .05, h * .97 if style != "arch" else h * .96, f, .012).move(-w / 2 + w * (i + 1) / (nx + 1), -deep - .012, 0)
    for i in range(nz): g += box(w, .05, .045, f, .012).move(0, -deep - .012, h * (i + 1) / (nz + 1) - (.1 * h if style == "arch" else 0))
    if curtain:
        for s in (-1, 1): g += panel([(s * w / 2, 0), (s * w / 2, h * .8), (s * w * .12, h * .8), (s * w * .36, h * .3), (s * w * .33, 0)], deep + .02, curtain, r=.005).mat("glow")
    if sill: g += box(w + .3, .2, .08, f, .025).move(0, -.09, -.1)
    if shutters:
        for s in (-1, 1):
            q = panel([(x * .5, y) for x, y in [(-w / 2, .02), (w / 2, .02), (w / 2, h * .92), (-w / 2, h * .92)]], .05, shutters, r=.02)
            for k in range(3): q += box(w * .34, .02, .035, dark(shutters, .2), .008).move(0, -.055, h * (.2 + .24 * k))
            g += q.move(s * (w * .5 + t + w * .25 + .02), 0)
    if box_: g += flowerbox(p, w + .25, seed).move(0, -.02, -.14)
    return g


def flowerbox(p, w=1, seed=0, c=None):
    from plants import flower, bush
    R = np.random.default_rng(seed); g = box(w, .24, .2, c or p["wood"], .03, floor=True).move(0, -.13, -.2)
    b = Geo(); n = max(3, int(w / .24))
    for i in range(n):
        x = -w / 2 + .1 + (w - .2) * i / (n - 1)
        b += box(.27, .22, .13, p["leaf"], .06, top=p["leaf2"]).turn(z=.3 * (i % 2)).move(x, -.13, -.02)
        b += flower(p["petals"][(i + seed) % len(p["petals"])], .1, p["gold"], h=0).turn(x=.5 + R.uniform(-.2, .3)).move(x + R.uniform(-.03, .03), -.2 + R.uniform(-.02, .05), .1 + R.uniform(0, .06))
    return g + b


def door(p, w=.95, h=1.6, c=None, style="arch", frame=None, glass=True, steps=1, deep=.07):
    c = c or p["roof3"]; f = frame or p["trim"]; g = Geo()
    out = arch(w, h, 9) if style == "arch" else [(-w / 2, 0), (w / 2, 0), (w / 2, h), (-w / 2, h)]
    big = arch(w + .26, h + .13, 10) if style == "arch" else [(-w / 2 - .13, 0), (w / 2 + .13, 0), (w / 2 + .13, h + .13), (-w / 2 - .13, h + .13)]
    g += panel(big, deep, f, r=.03)
    g += panel(out, deep + .03, c, r=.02).grad(dark(c, .16), light(c, .08), 0, h)
    for i in (-1, 1): g += box(.03, .03, h * .72, dark(c, .25), .008).move(i * w * .17, -deep - .025, .06)
    if glass:
        q = circle(w * .2, 16, 0, h * .72); g += panel(circle(w * .27, 16, 0, h * .72), deep + .05, f, r=.02); g += panel(q, deep + .06, p["glass"], r=0).mat("glow")
    g += ball(.05, p["gold"], 8).move(w * .33, -deep - .07, h * .42)
    for i in range(steps): g += box(w + .5 + i * .35, .42 + i * .36, .13, light(p["foot"], .3), .04).move(0, -.24 - i * .18, .13 * (steps - 1 - i))
    if steps: g.P[:, 2] += 0
    return g


def awning(w, d=.8, drop=.42, colors=("#ff8ea6", "#fff6e8"), stripes=7, hem=.2):
    """A striped shade with a scalloped hem. Its back edge is at z = 0, y = 0."""
    g = Geo(); sw = w / stripes
    for i in range(stripes):
        c = colors[i % len(colors)]; x0 = -w / 2 + i * sw; rows = []
        for t in np.linspace(0, 1, 5): rows.append([(x0, -d * t, -drop * t ** 1.5), (x0 + sw, -d * t, -drop * t ** 1.5)])
        q = sheet(rows, c); q.T = q.T[:, ::-1]; q.smooth(); g += q
        u = q.copy().move(0, 0, -.03); u.T = u.T[:, ::-1]; u.N = -u.N; u.C = np.tile(dark(c, .3), (len(u.P), 1)); g += u
        o = [(x0, .02)] + [(x0 + sw / 2 - sw / 2 * cos(pi * k / 5), -hem * (.35 + .65 * sin(pi * k / 5))) for k in range(6)] + [(x0 + sw, .02)]
        g += panel(o, .035, c, r=.01, both=True, soft=60).move(0, -d + .02, -drop)
    return g


def chimney(p, h=.9, w=.42, c=None, cap=None):
    c = c or p["wall2"]; g = box(w, w, h, c, .05).grad(dark(c, .1), light(c, .1)); g += box(w + .14, w + .14, .14, cap or p["foot"], .04, floor=True).move(0, 0, h - .06)
    return g + cyl(w * .27, .2, p["wood2"], 10).move(0, 0, h + .06)


def lamp_wall(p, c=None):
    g = tube([(0, 0, 0), (0, -.18, .08), (0, -.28, 0)], .025, c or p["ink"], 6, steps=6)
    g += lathe([(.05, -.3), (.1, -.24), (.12, -.06)], p["glass"], 8, close=False).move(0, -.28, 0).mat("glow")
    return g + lathe([(.16, -.07), (.09, .02), (0, .07)], c or p["ink"], 8).move(0, -.28, 0)


def signboard(p, w=1.6, h=.5, c=None, face=None, shape="round", words=None, size=.3, ink=None):
    """A shop sign lying on a wall."""
    c = c or p["wood"]; o = rounded(w, h, h * .45 if shape == "round" else .08, 5)
    g = panel([(x, z) for x, z in o], .08, c, r=.03) + panel([(x * (1 - .14 / w), z * (1 - .14 / h)) for x, z in o], .1, face or p["wall"], r=.015)
    if words: g += text(words, size, .035, ink or p["ink"]).move(0, -.1, -size * .34)
    return g


def steps(w, n, run=.36, rise=.15, c="#e8d6df"):
    """Stairs going up toward +y, from y = 0. n steps."""
    g = Geo()
    for i in range(n): g += box(w, run + .02, rise * (i + 1), c, .035, top=light(c, .3)).move(0, run * (i + .5))
    return g


def ramp(w, L, h, c):
    """A plain sloping floor to put under stairs, so walking is smooth. Name it ground_*."""
    return Geo([(-w / 2, 0, 0), (w / 2, 0, 0), (w / 2, L, h), (-w / 2, L, h)], unit(np.array([[0, -h, L]] * 4, float)), np.tile(mix(c, c, 0), (4, 1)), [(0, 1, 2), (0, 2, 3)], ["paint"] * 2)
