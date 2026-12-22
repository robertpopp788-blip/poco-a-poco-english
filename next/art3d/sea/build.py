"""Ecocat and La Reina, each its own file: they appear at the docks and on the open sea."""
import sys
from pathlib import Path
sys.dont_write_bytecode = True
sys.path[:0] = [str(Path(__file__).resolve().parent), str(Path(__file__).resolve().parent.parent / "arch")]
import world, scene, boats
for name, make in (("ecocat", boats.ecocat), ("reina", boats.reina)):
    scene.reset(); scene._M.clear(); s = scene.Scene(name)
    for part in make(): s.things.append([part.name, part.geo(), 1.0])
    s.bake(strength=.7).export(world.ROOT / f"models/{name}.glb")
import passage
scene.reset(); scene._M.clear(); s = scene.Scene("sea")
for part, soft in ((passage.arch(), 24), (passage.tail(), 60)): s.things.append([part.name, part.geo(soft), 1.0])
s.bake(strength=.5).export(world.ROOT / "models/sea.glb")
import rides
scene.reset(); scene._M.clear(); s = scene.Scene("rides")
for part in (rides.bike(), rides.kayak(), rides.paddle(), rides.ball()): s.things.append([part.name, part.geo(50), 1.0])
s.bake(strength=.4).export(world.ROOT / "models/rides.glb")
