"""Builds the cast. blender -b --factory-startup --python next/art3d/actors/build.py -- [names...]
One small GLB per character in next/assets/actors/, and the list the game reads in next/src/world/actors/cast.json."""
import bpy
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(HERE))
OUT = HERE.parents[1] / "assets" / "actors"
CAST = HERE.parents[1] / "src" / "world" / "actors" / "cast.json"
from toon import export

want = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []


def all_makers():
    import people
    out = {"girl": people.girl, "boy": people.boy}
    for mod in ("neighbours", "animals", "pets", "wear"):
        try:
            m = __import__(mod)
        except ModuleNotFoundError as e:
            if e.name != mod:
                raise
            continue
        out.update(m.MAKERS)
    return out


def main():
    makers = all_makers()
    OUT.mkdir(parents=True, exist_ok=True)
    cast = json.loads(CAST.read_text()) if CAST.exists() else {}
    names = [n for n in makers if not want or n in want or any(w.endswith("*") and n.startswith(w[:-1]) for w in want)]
    for n in names:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        t = makers[n]()
        t.name = n
        t.build()
        export(OUT / (n + ".glb"))
        r = lambda x: round(float(x), 3)
        # Game axes: x the same, y up, z forward.
        sock = {k: [r(v[0]), r(v[2]), r(-v[1]), r(v[3]), r(v[5]), r(v[4])] for k, v in getattr(t, "sock", {}).items()}
        size = (OUT / (n + ".glb")).stat().st_size
        cast[n] = {"h": r(t.height), "w": r(t.size[0]), "tris": t.tris, "kb": round(size / 1024, 1), "sock": sock, **getattr(t, "info", {})}
        print("BUILT", n, t.tris, "tris", size, "bytes")
    cast = {k: cast[k] for k in makers if k in cast}
    CAST.write_text("{\n" + ",\n".join(json.dumps(k) + ": " + json.dumps(v, separators=(",", ":")) for k, v in cast.items()) + "\n}\n", newline="\n")


main()
