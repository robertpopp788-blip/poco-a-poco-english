"""Cuts the game's own display font into plain outlines for letters.py (letters.json). Only needed again when the font changes.
   pip install fonttools brotli; python next/art3d/kit/letters_cut.py"""
import json
from math import hypot
from pathlib import Path

from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib import TTFont

HERE = Path(__file__).resolve().parent
KEEP = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyzÁÉÍÓÚÜÑáéíóúüñ0123456789.,'’¡!¿?&-–:/"
f = TTFont(HERE.parent.parent / "fonts/display.woff2"); cmap, gs = f.getBestCmap(), f.getGlyphSet(); H = f["OS/2"].sCapHeight or 700


def thin(p, e):
    """Fewer points, none further than e from the line it leaves out."""
    if len(p) < 3: return p
    (x0, y0), (x1, y1) = p[0], p[-1]; l = hypot(x1 - x0, y1 - y0)
    d = [abs((x1 - x0) * (y0 - y) - (x0 - x) * (y1 - y0)) / l if l > 1e-9 else hypot(x - x0, y - y0) for x, y in p]; i = max(range(len(p)), key=lambda k: d[k])
    return thin(p[:i + 1], e)[:-1] + thin(p[i:], e) if d[i] > e else [p[0], p[-1]]


def loops(name):
    pen = DecomposingRecordingPen(gs); gs[name].draw(pen); out, at = [], None
    for op, a in pen.value:
        if op == "moveTo": out.append([a[0]])
        elif op == "lineTo": out[-1].append(a[0])
        elif op in ("qCurveTo", "curveTo"):
            p0 = out[-1][-1]; pts = [p0, *a]
            if op == "qCurveTo":
                on = []
                for i in range(1, len(pts) - 1): on.append((pts[i], pts[i + 1] if i == len(pts) - 2 else tuple((u + v) / 2 for u, v in zip(pts[i], pts[i + 1]))))
                for c, e in on: out[-1] += [tuple((1 - t) ** 2 * u + 2 * t * (1 - t) * v + t * t * w for u, v, w in zip(p0, c, e)) for t in (.25, .5, .75, 1)]; p0 = e
            else: out[-1] += [tuple((1 - t) ** 3 * p + 3 * t * (1 - t) ** 2 * q + 3 * t * t * (1 - t) * r + t ** 3 * s for p, q, r, s in zip(*pts)) for t in (.2, .4, .6, .8, 1)]
    res = []
    for p in out:
        if p[0] == p[-1]: p = p[:-1]
        far = max(range(len(p)), key=lambda i: hypot(p[i][0] - p[0][0], p[i][1] - p[0][1])); q = thin(p[:far + 1], 13)[:-1] + thin(p[far:] + p[:1], 13)[:-1]
        if len(q) > 2: res.append([[round(x / H, 3), round(y / H, 3)] for x, y in q])
    return res


data = {c: [round(f["hmtx"][cmap[ord(c)]][0] / H, 3), loops(cmap[ord(c)])] for c in KEEP + " " if ord(c) in cmap}
(HERE / "letters.json").write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf8")
print(len(data), "letters,", sum(len(l) for _, g in data.values() for l in g) / len(data), "points each, missing", [c for c in KEEP if c not in data], H)
