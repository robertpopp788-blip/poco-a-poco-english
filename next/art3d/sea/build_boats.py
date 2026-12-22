import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../arch")]
sys.dont_write_bytecode = True
from solid import export, reset, to_blender
import boats
OUT = os.path.join(HERE, "../../models"); os.makedirs(OUT, exist_ok=True)
for name, make in (("ecocat", boats.ecocat), ("reina", boats.reina)):
    reset(); to_blender(make(), strength=.5); export(os.path.join(OUT, name + ".glb"))
