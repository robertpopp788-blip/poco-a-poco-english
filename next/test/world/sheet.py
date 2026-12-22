# python next/test/world/sheet.py out.png a.png b.png ...   several shots side by side, for looking at them together
import sys, os
from PIL import Image
d = os.path.join(os.path.dirname(__file__), "../../shots/"); ims = [Image.open(d + f).convert("RGB") for f in sys.argv[2:]]
h = min(900, max(i.height for i in ims)); ims = [i.resize((round(i.width * h / i.height), h), Image.LANCZOS) for i in ims]
o = Image.new("RGB", (sum(i.width + 8 for i in ims), h), "white"); x = 0
for i in ims: o.paste(i, (x, 0)); x += i.width + 8
o.save(d + sys.argv[1])
