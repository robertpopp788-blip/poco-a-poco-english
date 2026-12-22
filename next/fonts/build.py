"""Cuts the two open-licence fonts down to the letters the game uses. Needs: pip install fonttools brotli.
Usage: python build.py <folder with LondrinaSolid-Black.ttf and Gabarito.ttf from github.com/google/fonts>
The subset of Londrina Solid is renamed because its licence reserves the name."""
import sys, os
from fontTools import subset
from fontTools.ttLib import TTFont

src, out = sys.argv[1], os.path.dirname(os.path.abspath(__file__))
# Basic Latin, Latin-1 (Spanish), Latin Extended-A and the Romanian s/t (place names), quotes, dashes, arrows, stars, ticks
LETTERS = [*range(0x20, 0x7F), *range(0xA0, 0x180), 0x218, 0x219, 0x21A, 0x21B,
           0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2022, 0x2026, 0x2190, 0x2192, 0x2212, 0x00D7]

for name, file, family in [("display", "LondrinaSolid-Black.ttf", "Poco Display"), ("text", "Gabarito.ttf", None)]:
    f = TTFont(os.path.join(src, file))
    o = subset.Options()
    o.layout_features = ["kern", "liga", "mark", "mkmk", "ccmp", "locl", "tnum"]
    o.hinting = False
    o.name_IDs = ["*"] if family else [0, 1, 2, 3, 4, 5, 6, 13, 14]
    s = subset.Subsetter(o)
    s.populate(unicodes=LETTERS)
    s.subset(f)
    if family:
        for r in f["name"].names:
            if r.nameID in (1, 3, 4, 6, 16):
                r.string = family.replace(" ", "") if r.nameID in (3, 6) else family
    f.flavor = "woff2"
    path = os.path.join(out, name + ".woff2")
    f.save(path)
    print(name, os.path.getsize(path), "bytes,", len(f.getBestCmap()), "letters")
