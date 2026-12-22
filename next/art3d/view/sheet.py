# python sheet.py out.jpg cols width a.png b.png ... : contact sheet, to judge several views at once
import sys
from PIL import Image
out, cols, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
ims = [Image.open(f).convert("RGB") for f in sys.argv[4:]]
ims = [i.resize((w, round(i.height * w / i.width)), Image.LANCZOS) for i in ims]
rows = [ims[i:i + cols] for i in range(0, len(ims), cols)]
H = [max(i.height for i in r) for r in rows]
s = Image.new("RGB", (w * cols, sum(H)), "white")
y = 0
for r, h in zip(rows, H):
    for k, i in enumerate(r): s.paste(i, (k * w, y))
    y += h
s.save(out, quality=90)
