"""Makes a .glb small. Its text part: positions to the millimetre instead of 17 digits, nothing that is a default anyway, one entry for
things that are equal. Then the whole file is packed with zlib, so it is as small on a server that doesn't zip models (engine/fetch.js
unpacks it). The shapes stay untouched. Every export runs through it; also by hand (no Blender needed, twice does no harm):
  python next/art3d/kit/slim.py next/models/*.glb next/models/actors/*.glb
  python next/art3d/kit/slim.py --open next/models/en.glb out.glb        a plain .glb again, for Blender or a viewer"""
import json, struct, sys, zlib
from glob import glob
from math import ceil, floor

DEFAULT = {"translation": [0, 0, 0], "rotation": [0, 0, 0, 1], "scale": [1, 1, 1]}


def num(v, d=3):
    v = round(float(v), d)
    return int(v) if v == int(v) else v


def read(path):
    b = open(path, "rb").read()
    return zlib.decompress(b) if b[:1] == b"x" else b


def slim(path):
    was = len(open(path, "rb").read())
    b = read(path)
    n = struct.unpack("<I", b[12:16])[0]
    j, rest = json.loads(b[20:20 + n]), b[20 + n:]
    j["asset"] = {"version": "2.0"}
    for x in j.get("nodes", []):
        for k, plain in DEFAULT.items():
            if k in x:
                x[k] = [num(v, 5 if k == "rotation" else 4 if k == "scale" else 3) for v in x[k]]
                if x[k] == plain: del x[k]
        if "extras" in x: x["extras"] = {k: num(v, 4) if isinstance(v, float) else v for k, v in x["extras"].items()}
    for m in j.get("materials", []):
        p = m.get("pbrMetallicRoughness", {})
        for k in ("metallicFactor", "roughnessFactor"):
            if k in p: p[k] = num(p[k])
    for m in j.get("meshes", []):
        for p in m["primitives"]:
            if p.get("mode") == 4: del p["mode"]
    for s in j.get("scenes", []): s.pop("name", None)
    acc, seen, to = j.get("accessors", []), {}, {}
    out = []
    for i, a in enumerate(acc):
        if "min" in a and a["componentType"] == 5126 and "bufferView" not in a:
            a["min"], a["max"] = [num(floor(v * 1000) / 1000) for v in a["min"]], [num(ceil(v * 1000) / 1000) for v in a["max"]]
        if not a.get("normalized", True): del a["normalized"]
        key = json.dumps(a, sort_keys=True) if "bufferView" not in a else i
        if key not in seen: seen[key] = len(out); out.append(a)
        to[i] = seen[key]
    if acc:
        j["accessors"] = out
        for m in j.get("meshes", []):
            for p in m["primitives"]:
                p["attributes"] = {k: to[v] for k, v in p["attributes"].items()}
                if "indices" in p: p["indices"] = to[p["indices"]]
                for t in p.get("targets", []):
                    for k in t: t[k] = to[t[k]]
        for s in j.get("skins", []):
            if "inverseBindMatrices" in s: s["inverseBindMatrices"] = to[s["inverseBindMatrices"]]
        for a in j.get("animations", []):
            for s in a["samplers"]: s["input"], s["output"] = to[s["input"]], to[s["output"]]
    t = json.dumps(j, separators=(",", ":"), ensure_ascii=False).encode()
    t += b" " * (-len(t) % 4)
    new = struct.pack("<4sII", b"glTF", 2, 20 + len(t) + len(rest)) + struct.pack("<I4s", len(t), b"JSON") + t + rest
    new = min((_pack(new, k) for k in range(4)), key=len)
    if len(new) < was: open(path, "wb").write(new)
    return was, min(len(new), was)


def _pack(b, strategy):
    z = zlib.compressobj(9, zlib.DEFLATED, 15, 9, strategy)
    return z.compress(b) + z.flush()


if __name__ == "__main__":
    if sys.argv[1] == "--open": open(sys.argv[3], "wb").write(read(sys.argv[2])); sys.exit()
    A = B = 0
    files = [f for a in sys.argv[1:] for f in sorted(glob(a))]
    for f in files:
        a, b = slim(f); A += a; B += b
        if len(files) < 30: print(f"{f}: {a / 1024:.1f} -> {b / 1024:.1f} KB")
    print(f"together {A / 1024:.0f} -> {B / 1024:.0f} KB")
