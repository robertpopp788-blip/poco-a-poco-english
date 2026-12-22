"""Makes the exported files small. Blender writes vertex colours as 16-bit RGBA, which is half of a file; we send
8-bit RGB. And every mesh gets as many position bits as its size asks for, not one number for all."""
import json
from math import ceil, log2
import numpy as np
from io_scene_gltf2.io.exp import draco
from io_scene_gltf2.io.exp.binary_data import BinaryData

STEP = .006                    # positions are exact to this, in metres (bigger things: see bits)
COLOR = 3                      # colours in steps of this (of 255): nobody sees it, and a file is 5% smaller
_plain = draco.__dict__["__encode_primitive"]


def _small(prim, dll, settings, done):
    if prim in done: return _plain(prim, dll, settings, done)
    c = prim.attributes.get("COLOR_0")
    if c is not None and c.buffer_view is not None and c.component_type == 5123:
        a = np.frombuffer(c.buffer_view.data, np.uint16).reshape(c.count, -1)[:, :3]
        a = (np.round(a / 65535 * 255 / COLOR) * COLOR).astype(np.uint8)
        c.component_type, c.type, c.normalized = 5121, "VEC3", True
        c.buffer_view = BinaryData(a.tobytes())
    p = prim.attributes["POSITION"]
    size = max(b - a for a, b in zip(p.min, p.max))
    keep = settings["gltf_draco_position_quantization"]
    settings["gltf_draco_position_quantization"] = int(min(13, max(7, ceil(log2(max(size, .02) / STEP)))))
    _plain(prim, dll, settings, done)
    settings["gltf_draco_position_quantization"] = keep


draco.__dict__["__encode_primitive"] = _small
