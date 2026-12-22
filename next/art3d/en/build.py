"""The English island: a cosy bay. The path climbs from the pier to the round green and on to the old blossom tree.
Learning houses stand in an arc north of the green, all facing it. The south stays low and open."""
import sys
sys.dont_write_bytecode = True
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE.parent / "kit"), str(HERE)]
import scene
scene.reset()
from houses import *
from land import Land

coast = [(-5.04, -14.78), (-1.26, -13.27), (2.02, -13.1), (5.46, -13.78), (9.24, -15.29), (14.28, -14.78), (18.98, -11.42), (22.01, -5.88), (22.68, 0.42), (21.67, 6.22), (18.48, 11.26), (13.44, 15.29), (7.98, 18.82), (2.1, 20.16),
         (-4.2, 18.82), (-10.08, 17.3), (-15.96, 14.45), (-20.66, 9.74), (-23.18, 4.2), (-23.35, -2.02), (-21.17, -8.06), (-16.8, -12.94), (-10.92, -15.62)]
land = Land(coast, lawn=.85, sand=1.0, seed=4, blend=.45)
land.beach(14.28, -12.6, 8, 4.6).beach(-19.74, -9.66, 6, 3.6).beach(1.68, -13.1, 5, 1.8).beach(2.52, 20.16, 9, .4).beach(-20.16, 9.24, 6, .5).beach(20.16, 7.56, 7, .7)
TREE = (3.02, 13.1)
land.hill(*TREE, 8.4, 2.7, top=3.0, ry=7.4).hill(-16, 12.2, 5, .9, top=1).hill(18.5, 5.9, 5, .7, top=1.5)

CAFE, SHOPS, WORK, BOOK, MARKET = (-15.9, -1.9, .62), (-14.2, 8.0, .5), (-5.21, 11.42, .2), (11.59, 9.58, -.42), (16.46, 0.34, -.62)
HOME1, HOME2 = (19.32, 7.06, -.75), (-10.92, 14.28, .35)
FAIR, POND, BIKES = (-9.74, -8.57), (9.58, -6.22), (7.06, -10.58)


def local(b, x, y):
    return b[0] + x * cos(b[2]) - y * sin(b[2]), b[1] + x * sin(b[2]) + y * cos(b[2])


DOORS = dict(cafe=(CAFE, 0, -4.5), hardware=(SHOPS, -3.55, -3.0), furniture=(SHOPS, .55, -3.0), petshop=(SHOPS, 2.45, -3.0), grammar=(WORK, -.55, -3.1),
             translate=(BOOK, 0, -3.2), boards=(MARKET, 0, -3.3), home1=(HOME1, -.5, -2.2), home2=(HOME2, -.5, -2.2))
door_ = {k: local(*v) for k, v in DOORS.items()}
for b, r in ((CAFE, 4.4), (SHOPS, 4.8), (WORK, 3.6), (BOOK, 3.2), (MARKET, 4.4), (HOME1, 2.2), (HOME2, 2.2)): land.flat(b[0], b[1], r)
land.flat(*FAIR, 3.4).flat(*BIKES, 1.8)

# paths
land.plaza(0, 0, 3.6, 3.3)
land.path([(2.02, -13.44), (1.68, -9.24), (0.5, -5.88), (0, -2.52)], 2.3).path([(0, 2.52), (0.84, 5.38), (2.18, 7.9), (2.86, 10.58)], 2.0)
sh = local(SHOPS, 0, -3.4)
land.path([(-2.52, 0.34), (-6.72, -0.4), (-10.08, -2.9), door_["cafe"], local(CAFE, 0, -3.6)], 1.9)
land.path([(-2.86, 1.68), (-5.88, 3.36), (sh[0] + 1.4, sh[1] - .3), (sh[0] - 1.6, sh[1] - .9)], 1.8).path([local(SHOPS, -4, -3.2), local(SHOPS, 0, -3.3), local(SHOPS, 3.8, -3.2)], 1.9)
land.path([(-2.02, 2.52), (-3.36, 5.54), door_["grammar"], local(WORK, -.55, -2.3)], 1.8).path([(2.52, 2.18), (6.22, 4.03), door_["translate"], local(BOOK, 0, -2.3)], 1.8).path([(2.86, 0), (7.56, -0.84), local(MARKET, -1.2, -3.5), local(MARKET, 2.4, -3.1)], 1.9)
land.path([(1.0, -7.3), (-3.36, -7.7), (-7.4, -8.4)], 1.6).path([(.9, -7.0), (3.6, -8.0), (5.7, -9.6)], 1.6)
land.water(*POND, 2.7, 1.85)

s = scene.Scene("en", land)


def house(name, geo, b, blocks, r):
    s.add(name, geo, b[0], b[1], turn=b[2]); land.detail(b[0], b[1], r)
    for x, y, w, d in blocks: s.block(*local(b, x, y), w, d, b[2])


house("bld_cafe", teapot(), CAFE, [(0, 0, 5.0, 5.0), (0, -2.8, 1.9, 1.5), (3.6, 0, 1.4, 1), (-3.5, 0, 1.4, .8)], 3.2)
house("bld_shops", arcade(), SHOPS, [(0, 0, 9.2, 3.8)], 4.6)
house("bld_grammar", workshop(), WORK, [(0, 0, 5.5, 4.0), (2.9, .35, 1.2, 1.2)], 3)
house("bld_translate", book_house(), BOOK, [(0, 0, 4.9, 4.3)], 2.8)
house("bld_boards", market(), MARKET, [(0, .3, 7.6, 4.2)], 4)
house("bld_home1", cottage(p["wall2"], p["roof4"], 1), HOME1, [(0, 0, 3.2, 2.7)], 1.9)
house("bld_home2", cottage(p["wall4"], p["roof"], 2), HOME2, [(0, 0, 3.2, 2.7)], 1.9)

# grammar blocks by the workshop, two café tables
q = local(WORK, -2.0, -2.75)
s.add("blocks", block_letter("A", p["roof"]) + block_letter("B", p["roof5"]).turn(z=-.25).move(-.72, .1) + block_letter("C", p["gold"]).turn(z=.3).move(-.34, .04, .62), *q, turn=WORK[2]); s.wall(*q, .65)
q = local(CAFE, 3.9, -3.7); s.add("terrace", join(table(p, cloth=p["cloth"]), stool(p, p["roof2"]).move(-.75, .1), stool(p, p["roof2"]).move(.7, -.25)), *q); s.wall(*q, .5)
q = local(CAFE, -3.7, -3.6); s.add("terrace2", join(table(p, cloth=p["roof2"]), stool(p).move(-.7, -.2), stool(p).move(.75, .1), parasol(p, 1.2, 2.3)), *q); s.wall(*q, .5)

# the tree on the hill
s.add("landmark_tree", great_tree(), *TREE); s.wall(*TREE, 1.0); land.detail(*TREE, 1.6)
s.add("dyn_swing", swing(4.0), TREE[0] - 2.2, TREE[1] - .7)
for i, (dx, dy, z) in enumerate(((-3.2, -1.3, 4.5), (-1.2, -2.6, 4.2), (1.3, -2.5, 4.5), (3.1, -1.1, 4.2), (3.2, 1.0, 4.6))):
    zz = s.ground(*TREE) + z
    s.add(f"lantern_{i}", lantern([p["gold"], "#ff9fb0", "#ffd9a0"][i % 3], .5 + .2 * (i % 2)), TREE[0] + dx, TREE[1] + dy, z=zz, ao=0); s.lamp(TREE[0] + dx, TREE[1] + dy, zz - .9, r=4.5, color="#ffb274")
HB = (TREE[0] + 2.6, TREE[1] - 2.7)
s.add("bench_hill", bench(p), *HB, turn=-.2); s.block(*HB, 1.6, .6, -.2)

# the fair, bikes, zip line
base, spin = carousel(); s.add("carousel_base", base, *FAIR, scale=.86); s.add("dyn_carousel", spin, *FAIR, scale=.86); s.wall(*FAIR, 2.7); land.detail(*FAIR, 2.7); s.add("sign_carousel", post_name("CAROUSEL", .28, "#c2305f"), FAIR[0] + 1.9, FAIR[1] - 2.9, turn=.3); s.wall(FAIR[0] + 1.9, FAIR[1] - 2.9, .7)
s.add("bikes", bike_stand(), *BIKES, turn=-.35); s.block(*BIKES, 3.2, 1.6, -.35); land.detail(*BIKES, 1.6)
ZA, ZB = (-21.17, 5.21), (-19.32, -9.58); za, zb = land.z(*ZA), land.z(*ZB)
s.add("zip_tower", zip_tower(), *ZA, turn=.12); s.wall(*ZA, 1.15); land.detail(*ZA, 1)
s.add("zip_post", box(.2, .2, 2.6, p["wood2"], .04) + ball(.13, p["gold"], 8).move(0, 0, 2.6) + box(.8, .3, .5, p["foot"], .1), *ZB); s.wall(*ZB, .5)
s.add("zip_line", tube([(ZA[0], ZA[1] + .7, za + 5.5), ((ZA[0] + ZB[0]) / 2, (ZA[1] + ZB[1]) / 2, (za + 5.5 + zb + 2.4) / 2 - .35), (*ZB, zb + 2.4)], .025, p["ink"], 4, steps=10), z=0, ao=0)

# pond
s.add("pond", slab(circle(2.63, 32, ry=1.8), .02, p["water"], r=0).mat("gloss"), *POND, z=.52, ao=.3)
for i, (x, y) in enumerate(((1.2, .4), (.5, -.7), (-1.3, .3))): s.add(f"lily{i}", lily(p, i, .34, i != 1), POND[0] + x, POND[1] + y, z=.55, ao=0)
for i, (x, y, r) in enumerate(((-2.7, .8, .4), (2.6, -.9, .46), (1.9, 1.6, .3))): s.add(f"rock_p{i}", rock(p, i, r), POND[0] + x, POND[1] + y, up=-.08); s.wall(POND[0] + x, POND[1] + y, r * .8)
s.add("reeds0", reeds(p, 1), POND[0] - 2.0, POND[1] + 1.15, z=.62); s.add("reeds1", reeds(p, 2, 6, .7), POND[0] + 2.2, POND[1] + .8, z=.62)
for k in range(5): a = tau * k / 5; s.wall(POND[0] + 1.4 * cos(a), POND[1] + .8 * sin(a), .9)

# the green: one board, benches, a signpost
s.add("noticeboard", notice_board(p), -1.35, 5.7, turn=.12); s.block(-1.35, 5.7, 2.1, .4, .12)
for i, (x, y, t) in enumerate(((-4.5, -2.0, 1.1), (4.5, -2.3, -1.05), (POND[0] - .4, POND[1] + 2.9, 0))):
    s.add(f"bench{i}", bench(p, c=light(p["wood"], .15)), x, y, turn=t); s.block(x, y, 1.6, .6, t); land.detail(x, y, .7)
s.add("signpost", signpost(p), 2.5, -4.7); s.wall(2.5, -4.7, .2)
s.add("mailbox", mailbox(p), 3.6, 4.7); s.wall(3.6, 4.7, .25)
rose = slab(flower_outline(1.3, 6, 6), .03, p["stone2"], r=.02) + slab(circle(.5, 16), .05, p["stone"], r=.02)
for i in range(12): rose += slab(rounded(.62, .34, .12, 3), .03, p["stone"], r=.02).move(2.3, 0).turn(z=tau * i / 12)
s.add("green_rose", rose, 0, 0, z=land.z(0, 0) - .005)

# beach
for i, (x, y, c) in enumerate(((12.94, -11.93, (p["cloth"], p["cloth2"])), (16.3, -9.74, (p["roof3"], p["cloth2"])))):
    s.add(f"parasol{i}", join(parasol(p, 1.25, 2.2, c), box(.8, 1.7, .04, light(c[0], .35), .02).turn(z=.3).move(.9, -.5)), x, y); s.wall(x, y, .2)

# lamps along the paths and over the doors
s.asset("streetlamp", lamp_post(p))
for i, (x, y) in enumerate(((3.7, -11.9), (-1.3, -6.0), (-7.3, 1.4), (-4.7, 6.4), (8.2, 3.7), (9.4, 1.0), (4.1, 8.3))):
    s.put("streetlamp", x, y); s.wall(x, y, .16); s.lamp(x, y, 2.3, r=4.4, up=True)
for b, x, y, z in ((CAFE, -.72, -4.0, 1.7), (WORK, -.55, -2.6, 1.9), (BOOK, 0, -2.7, 1.9), (MARKET, 0, -1.4, 2.0), (SHOPS, 0, -2.8, 1.8)): s.lamp(*local(b, x, y), z, r=4, up=True)
s.lamp(*FAIR, 2.6, r=5, up=True, color="#ffc070")

# trees: a few kinds, many places. Tall behind, low in front.
kinds = {"oak0": tree(p, 1, 3.6, 1.35), "oak1": tree(p, 8, 3.1, 1.25), "bloom0": tree(p, 3, 3.0, 1.15, "bloom"), "gold0": tree(p, 5, 3.0, 1.15, "gold"), "pine0": pine(p, 1, 4.6, 1.3), "pine1": pine(p, 2, 3.7, 1.15, 3)}
for k, g in kinds.items(): s.asset(k, g)
T = [("pine0", -1.34, 17.64, 1.15), ("pine1", -3.28, 16.97, 1), ("pine0", -15.62, 12.94, 1.1), ("pine1", -17.56, 11.93, 1.05), ("oak0", -8.06, 15.79, 1.15), ("oak1", -18.31, 9.74, 1.1),
     ("pine0", 9.07, 16.13, 1.1), ("pine1", 10.75, 14.95, .95), ("oak0", 15.79, 12.1, 1.15), ("bloom0", 7.9, 13.1, 1), ("oak1", 20.16, 3.7, 1.05), ("gold0", 6.97, 8.32, .95),
     ("bloom0", -8.75, 8.9, .9), ("oak0", -20.66, 1.18, 1.05), ("gold0", -10.42, 11.26, 1.0), ("oak1", -18.14, -6.05, 1), ("bloom0", -14.28, -7.06, .9), ("oak0", 19.66, -4.7, 1.1),
     ("bloom0", 13.4, -4.6, .9), ("gold0", 14.62, 5.71, .9), ("oak1", -5.38, -12.1, .95), ("pine1", 21, -1.18, .9), ("oak1", 11.42, -9.74, .85)]
R = np.random.default_rng(7)
for k, x, y, sc in T: s.put(k, x, y, turn=R.random() * tau, scale=sc); s.wall(x, y, .38); land.detail(x, y, .5)

# bushes and flowers, in drifts beside doors and at bends, not everywhere
s.asset("bush0", bush(p, 1, .62)); s.asset("bush1", bush(p, 2, .55, flowers=9)); s.asset("bush2", bush(p, 3, .5, "bloom"))
for b, x, y, k in ((WORK, 1.6, -2.4, 1), (BOOK, -2.0, -2.5, 1), (BOOK, 2.1, -2.5, 2), (BOOK, 2.9, -1.2, 0), (CAFE, -2.6, -2.9, 0), (CAFE, 2.5, -3.0, 2), (MARKET, -4.5, -1.6, 1), (MARKET, 4.5, -1.8, 0),
                   (SHOPS, 5.1, -1.4, 2), (SHOPS, -5.2, -1.5, 1), (WORK, -3.3, -.6, 0)):
    q = local(b, x, y); s.put(f"bush{k}", *q, turn=R.random() * 6, scale=R.uniform(.85, 1.15)); s.wall(*q, .45)
for x, y, k in ((-4.6, 4.6, 0), (-1.43, 7.73, 1), (5.71, -8.06, 0), (-7.06, -11.26, 1), (-12.94, -9.74, 0), (12.26, -7.73, 1), (-19.66, 7.9, 0), (-5.88, 14.45, 2)):
    s.put(f"bush{k}", x, y, turn=R.random() * 6, scale=R.uniform(.9, 1.25)); s.wall(x, y, .45)
s.asset("daisies", patch(p, 1, .62, 9)); s.asset("tulips", patch(p, 2, .6, 9, "tulip")); s.asset("whites", patch(p, 4, .6, 8, colors=["#ffffff", "#fff0f4", p["petals"][3]])); s.asset("tuft", tuft(p, 1, .2, 5), ao=0)
solid = [(c[1], c[2], (c[3] if c[0] == "cyl" else max(c[3], c[4]) / 2) + .35) for c in s.cols]
near = lambda q: np.minimum(land.turf(q) - .35, 1.1 - land.turf(q))                   # along the path edges
for i, (x, y) in enumerate(land.points(20, near, 2.6, 3, solid)): s.put(("daisies", "tulips", "whites")[i % 3], x, y, turn=R.random() * 6, scale=R.uniform(.85, 1.1))
hill = lambda q: 5.5 - np.hypot(q[:, 0] - TREE[0], q[:, 1] - TREE[1])
for x, y in land.points(10, lambda q: np.minimum(hill(q), land.turf(q) - .4), 1.6, 5, solid): s.put("whites", x, y, turn=R.random() * 6)
for x, y in land.points(110, lambda q: land.turf(q) - .45, 1.6, 9, solid): s.put("tuft", x, y, turn=R.random() * 6, scale=R.uniform(.8, 1.3))
s.asset("petal", flower("#ffc2d2", .13, "#ffb0c4", h=0))
for x, y in land.points(46, lambda q: hill(q) - .2, .55, 8, [(*TREE, 1.3)]): s.put("petal", x, y, up=.012, turn=R.random() * 6, scale=R.uniform(.7, 1.1))

# rocks and shells at the waterline
s.asset("rock0", rock(p, 3, .8)); s.asset("rock1", rock(p, 6, .55))
for i, (x, y, sc) in enumerate(((2.52, 19.82, 1.5), (5.54, 19.32, 1.0), (-0.84, 19.91, 1.1), (-7.22, 18.14, 1.3), (10.42, 17.47, 1.2), (16.46, 13.44, 1.3), (-22.51, 6.38, 1.2), (-21.34, 9.58, 1.5), (22.34, 4.2, 1.2), (20.5, 9.24, 1.0), (22.68, -2.86, 1), (-5.71, -14.78, 1.1), (6.38, -14.28, .9))):
    s.put(f"rock{i % 2}", x, y, z=float(land.height(np.array([[x, y]]))[0]) - .1, turn=R.random() * 6, scale=sc); s.wall(x, y, .6 * sc)
s.asset("shell", lathe([(0, 0), (.1, .02), (.07, .07), (0, .1)], "#ffc9c2", 8))
s.asset("star", slab([((.17 if i % 2 == 0 else .075) * cos(tau * i / 10), (.17 if i % 2 == 0 else .075) * sin(tau * i / 10)) for i in range(10)], .05, "#ff9d86", r=.02))
for i, (x, y) in enumerate(((11.09, -13.1), (14.95, -12.26), (18.14, -9.24), (-18.82, -10.75), (-16.46, -12.43), (4.54, -12.77))): s.put(("star", "shell")[i % 2], x, y, turn=i)

# pier
PZ = .62
s.add("ground_dock", dock(p, 2.4, 8.3, 1.6), 2.0, -11.6, z=PZ)
for i, (x, y) in enumerate(((3.0, -19.6), (1.0, -15.4))): s.add(f"pierlamp{i}", lamp_post(p, 1.7), x, y, z=PZ); s.lamp(x, y, 2.4, r=5); s.wall(x, y, .14)

for n, g in land.build(p): s.add(n, g)
s.add("stones", land.stones(p, 80, 1.5), z=0)

# where things happen
FACE = dict(hardware=(-3.55, 0), furniture=(.55, 0), petshop=(2.45, 0))
for k, q in door_.items(): s.spot(k, *q, look=local(DOORS[k][0], *FACE.get(k, (DOORS[k][1], 0))))
for n, x, y, look in (("start", .4, -3.6, TREE), ("green", 0, -1.2, (0, 5)), ("guide", -2.2, -3.6, (.4, -8)), ("stage", 0, 2.0, (0, -6)), ("tree", 3.2, 12.2, TREE), ("swing", TREE[0] - 2.2, TREE[1] - 1.9, (TREE[0] - 2.2, TREE[1])),
                      ("carousel", FAIR[0] + 3.0, FAIR[1] + 1.9, FAIR), ("bikes", 7.5, -14.0, BIKES), ("zipline", ZA[0] + .6, ZA[1] - 1.9, ZA), ("zip_end", ZB[0] + .6, ZB[1] - 1.1, (ZB[0], ZB[1] - 5)),
                      ("noticeboard", -1.2, 4.2, (-1.35, 5.7)), ("mailbox", 3.4, 3.9, (3.6, 4.7)), ("pond", 6.6, -4.4, POND), ("bench_a", -3.9, -1.7, (0, 0)), ("bench_b", 3.9, -1.9, (0, 0)),
                      ("bench_pond", POND[0] - .4, POND[1] + 2.4, POND), ("bench_hill", HB[0] - .1, HB[1] - .6, (0, 0)), ("beach_a", 16.4, -12.4, (18, -18)), ("beach_b", -17.6, -10.9, (-24, -16))): s.spot(n, x, y, look=look)
q = local(CAFE, -2.5, -3.9); s.spot("shop_cafe", *q, look=local(CAFE, -3.7, -3.0))       # Clover Café sells at the table with the parasol; "cafe" is the lesson
for n, x, y, look in (("dock", 2, -18.2, (2, -8)), ("boat", 2, -18, (6, -18.6)), ("pier", 1.4, -19.2, (0, -23))): s.spot(n, x, y, look=look, z=PZ)
sandy = lambda q: np.minimum(land.shore(q) - .5, land.sandy(q) - land.shore(q) - .35)        # finds and fossils lie on the sand, clear of everything
for i, (x, y) in enumerate(land.points(8, sandy, 2.6, 21, [(c[1], c[2], max(c[3], c[4]) + .5) for c in s.cols])): s.spot(f"find_{i + 1}" if i < 6 else f"dig_{i - 5}", x, y, look=(0, 0))
s.shot("shops", *local(SHOPS, -.5, -4), r=4.5, dist=14, pitch=33, yaw=32); s.shot("start", .4, -3.0, r=3.5, dist=19, pitch=24, lift=2.6); s.shot("tree", 2.8, 10.4, r=4, dist=22, pitch=22, lift=2.6); s.shot("dock", 2, -17, r=6, dist=21, pitch=24, lift=1)
M = HERE.parent.parent / "models"
s.bake().export(M / "en.glb", later=(M / "en-more.glb", ("bld_boards", "oak1", "carousel", "dyn_carousel", "bikes", "zip_", "terrace", "parasol", "lily", "reeds", "rock", "shell", "star", "petal", "daisies", "tulips", "whites", "tuft", "blocks", "bench", "dyn_swing", "stones")))
