"""The home island in its four sizes. v90 saves keep where every thing stands, so the lawn always covers v90's outline
(home/v90.json) and nothing new blocks it; whatever is new stands on the shore, on the capes or over the water.
Game coordinates in: x, z (south is +z). Blender: y = -z."""
import json
import sys
sys.dont_write_bytecode = True
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE.parent / "kit"), str(HERE)]
import scene
from houses import *
from houses import _crown
from land import Land

V90 = json.loads((HERE / "v90.json").read_text()); M = HERE.parent.parent / "models"
TREE = (2.44, 7.68)                                     # the home tree: a sapling at first, it grows with the island
FIELD_Y, STEP = -.5, 4.7                                # the field walk runs west from the shore
EAST_Y = .3                                             # the crew's walk runs east


def coast_of(t):
    """v90's lawn, wider by a beach, with capes of our own."""
    b = np.array(V90["tiers"][t - 1]["bounds"]) * (1, -1); R = V90["tiers"][t - 1]["r"]
    a = np.arctan2(b[:, 1], b[:, 0]); r = np.hypot(b[:, 0], b[:, 1]); i = np.argsort(a); a, r = a[i], r[i]
    n = 26 + 6 * t; q = np.linspace(-pi, pi, n, endpoint=False)
    rr = np.array([np.max(np.interp(np.linspace(x - .16, x + .16, 7), np.r_[a - tau, a, a + tau], np.r_[r, r, r])) for x in q]) + 1.75
    bump = lambda at, w, h: h * np.exp(-((np.angle(np.exp(1j * (q - at)))) / w) ** 2)
    rr += .35 * np.sin(3 * q + .6 + t) * (q > 0) + bump(1.27, .42, [2.3, 1.2, 1.5, 1.2][t - 1])                  # north: behind the cottage
    if t > 1: rr += bump(-.75, .3, 1.0 + .25 * t)                                                               # a beach, south-east
    if t > 2: rr += bump(2.3, .3, 1.6 + .5 * (t - 2))                                                           # a cape, north-west
    if t > 3: rr += bump(.72, .2, 4.2)                                                                          # the cape of the light
    return [(x * cos(k), x * sin(k)) for x, k in zip(rr, q)], R


def island(t):
    scene.reset(); coast, R = coast_of(t); tier = V90["tiers"][t - 1]
    land = Land(coast, lawn=.72, sand=1.05, seed=3 + t, blend=.4)
    at = lambda ang: next(r for r in np.arange(30, 1, -.05) if land.shore(np.array([[r * cos(ang), r * sin(ang)]]))[0] > .35)
    south = next(y for y in np.arange(-30, 0, .05) if land.shore(np.array([[2.0, y]]))[0] > .5)
    west = next(x for x in np.arange(-30, 0, .05) if land.shore(np.array([[x, FIELD_Y]]))[0] > .5)
    east = next(x for x in np.arange(30, 0, -.05) if land.shore(np.array([[x, EAST_Y]]))[0] > .5)
    land.hill(0, 3.9, 5.6, .5, top=1.7)
    if t > 2: land.hill(cos(2.3) * (R + 1.2), sin(2.3) * (R + 1.2), 4.2, 1.3, top=1.2)
    if t > 1: land.beach(cos(-.75) * R, sin(-.75) * R, 4.5, 2.2)
    land.beach(2, south, 2.6, 1.5)
    trail = [(0, 1.7), (.25, .2), (.95, -1.6), (1.75, -3.8), (2.05, -5.6)]
    land.path(trail + ([(2, (south - 5.6) / 2)] if south < -9 else []) + [(2, south - .4)], 1.45)
    land.path([(west - .4, FIELD_Y), (west + 1.6, FIELD_Y + .1)] + ([(-8.2, .35)] if t > 2 else []) + [(-5.2, .55), (-2.2, .05), (.4, -.3)], 1.05)
    s = scene.Scene(f"home-{t}", land); w = 1.6
    s.add("bld_cottage", cottage(t), 0, 3.5); s.block(0, 3.5, 3.4, 2.8); land.detail(0, 3.5, 2.1)
    s.wall(-.74, 1.85, .1); s.wall(.74, 1.85, .1)
    # the home tree
    if t == 1: g = tree(p, 3, 2.7, 1.05, "bloom")
    elif t == 2: g = tree(p, 3, 3.6, 1.5, "bloom", tris=1000)
    else:
        k = 1 if t == 3 else 1.22
        g = tube([(0, 0, -.3), (.08, 0, 1.0), (-.1, .04, 2.2)], [.5 * k, .32 * k, .26 * k], p["bark"], 10, steps=8, caps=False)
        for a in (.4, 2.5, 4.4): g += tube([(0, 0, 1.7), (cos(a) * .6 * k, sin(a) * .6 * k, 2.4 * k), (cos(a) * 1.3 * k, sin(a) * 1.3 * k, 2.9 * k)], [.2 * k, .16 * k, .1], p["bark"], 7, steps=5, caps=False)
        for a in (.3, 1.7, 3.1, 4.6): g += tube([(cos(a) * .15, sin(a) * .15, .45), (cos(a) * .6, sin(a) * .6, .05), (cos(a) * .95, sin(a) * .95, -.15)], [.18, .12, .05], p["bark"], 6, steps=4, caps=False)
        g.grad(p["bark2"], light(p["bark"], .1), 0, 2.4)
        balls = [(0, 0, 3.9 * k, 1.35 * k), (.1, .1, 4.8 * k, .95 * k)] + [(cos(tau * i / 7) * 1.55 * k, sin(tau * i / 7) * 1.4 * k, (3.35 + .25 * sin(i * 2.3)) * k, (.84 + .1 * cos(i * 1.7)) * k) for i in range(7)] + [(cos(tau * i / 5 + .4) * 1.0 * k, sin(tau * i / 5 + .4) * .95 * k, 4.4 * k, .74 * k) for i in range(5)]
        c = _crown(balls, mix(p["bloom_dark"], p["bloom"], .35), p["bloom"], light(p["bloom2"], .25), detail=.2 * k, tris=1700, smooth=2, k=.35)
        g += c + sprinkle(c, 44, ["#fff2f2", "#ffd9e2", "#ffc2d2"], 3, .13, up=-.1, centers="#ffcf7d")
    s.add("landmark_tree", g, *TREE); s.wall(*TREE, .5 if t > 1 else .3); land.detail(*TREE, .8)

    # everything that was solid in v90 stays where it was; most of it is a bush or a tree
    s.asset("bush0", bush(p, 1, .62)); s.asset("bush1", bush(p, 2, .55, flowers=9)); s.asset("bush2", bush(p, 3, .5, "bloom"))
    for x, y, k, sc in ((-2.32, 2.4, 1, .95), (2.32, 2.4, 1, 1.0), (-3.55, 3.1, 0, .85), (3.44, 3.35, 2, .85)): s.put(f"bush{k}", x, y, scale=sc, turn=x); s.wall(x, y, .42 * sc)
    kinds = dict(oak=tree(p, 1, 3.3, 1.2), gold=tree(p, 5, 2.8, 1.05, "gold"), bloom=tree(p, 7, 2.7, 1.0, "bloom"), pine=pine(p, 1, 4.2, 1.15), pine2=pine(p, 2, 3.3, 1.0, 3))
    for k, g in kinds.items(): s.asset(k, g)
    T = [("gold", -5.17, -.88, .8)] if t == 1 else [("gold", -5.17, -.88, .95)]
    if t > 1: T += [("oak", -6.46, -4.68, .9), ("bloom", 8.48, -.85, .95)]
    if t > 2: T += [("oak", -10.03, 5.3, 1.05), ("gold", 8.6, 6.45, 1.05), ("oak", 7.95, -7.06, .85), ("pine", -2.37, 10.36, 1.05)]
    if t > 3: T += [("gold", -12.92, -3.29, .95), ("pine", -8.43, 10.3, 1.1), ("oak", 6.23, 11.62, 1.15), ("bloom", 12.91, 3.22, 1.0), ("oak", -7.1, -10.81, .9)]
    out = lambda ang, k=.9: (cos(ang) * (at(ang) - k), sin(ang) * (at(ang) - k))     # on the rim, off v90's lawn
    T += [("pine", *out(1.62, 1.15), .95), ("pine2", *out(1.86, 1.1), 1.0)]
    if t == 1: T += [("pine2", *out(.95, 1.1), .85)]
    if t > 2: T += [("pine", *out(2.32, 1.9), 1.0), ("pine2", *out(2.18, 1.5), 1.05), ("bloom", *out(2.48, 1.7), .8)]
    rng = np.random.default_rng(5)
    for k, x, y, sc in T: s.put(k, x, y, turn=rng.random() * tau, scale=sc); s.wall(x, y, .36 * sc); land.detail(x, y, .5)
    if t > 3:
        L = (cos(.72) * (at(.72) - 2.1), sin(.72) * (at(.72) - 2.1)); land.flat(*L, 1.5)
        s.add("landmark_light", lighthouse(), *L, turn=-.35); s.wall(*L, 1.05); s.lamp(*L, 3.5, r=9, up=True, color="#ffd890"); s.spot("light", L[0] - .5, L[1] - 1.7, look=L)
        land.path([(L[0] - .4, L[1] - 1.2), (8.9, 4.9), (5.6, 2.4), (3.0, .3), (.9, -.5)], .95)
    if t > 1: s.add("rose_arch", arch_gate(), 2.0, south + 2.5); [s.wall(2 + x, south + 2.5, .14) for x in (-.95, .95)]

    # little flowers on the rim and by the walls, a few tufts; nothing a thing could not stand on
    s.asset("daisies", patch(p, 1, .55, 8)); s.asset("tulips", patch(p, 2, .5, 8, "tulip")); s.asset("whites", patch(p, 4, .55, 7, colors=["#ffffff", "#fff0f4", p["petals"][3]])); s.asset("tuft", tuft(p, 1, .2, 5), ao=0)
    solid = [(c[1], c[2], (c[3] if c[0] == "cyl" else max(c[3], c[4]) / 2) + .4) for c in s.cols]
    rim = lambda q: np.minimum(land.turf(q) - .4, 1.15 - (land.shore(q) - land.sandy(q)))
    for i, (x, y) in enumerate(land.points(6 + 3 * t, rim, 2.4, 3, solid)): s.put(("daisies", "tulips", "whites")[i % 3], x, y, turn=rng.random() * 6, scale=rng.uniform(.85, 1.1))
    for x, y in land.points(16 + 14 * t, lambda q: land.turf(q) - .4, 1.5, 9, solid): s.put("tuft", x, y, turn=rng.random() * 6, scale=rng.uniform(.8, 1.3))
    s.put("tulips", -1.2, 1.75, scale=.7); s.put("daisies", 1.25, 1.75, scale=.7)
    s.asset("rock0", rock(p, 3, .75)); s.asset("rock1", rock(p, 6, .5))
    for i, ang in enumerate((1.3, 2.75, .25, -2.2, -.35, 1.95, 3.3)[:3 + t]):
        x, y = cos(ang) * (at(ang) + .5), sin(ang) * (at(ang) + .5); s.put(f"rock{i % 2}", x, y, z=float(land.height(np.array([[x, y]]))[0]) - .1, turn=i, scale=1 + .3 * sin(i * 2)); s.wall(x, y, .5)
    s.asset("streetlamp", lamp_post(p, 2.0))
    for x, y in ((3.15, -4.9), (3.2, south + 1.2)) if t > 1 else ((3.05, south + 1.3),): s.put("streetlamp", x, y); s.wall(x, y, .13); s.lamp(x, y, 2.0, r=4.4, up=True)
    s.lamp(.62, 1.6, 1.6, r=4, up=True)

    # the dock, south
    DZ, DL = .55, 5.2
    s.add("ground_dock", dock(p, 2.0, DL, 1.5), 2, south + .35, z=DZ); end = south + .35 - DL
    s.put("streetlamp", 1.1, end + .35, z=DZ, scale=.8); s.wall(1.1, end + .35, .13); s.lamp(1.1, end + .35, 2.3, r=4)

    # rafts for the fields, in the order they are bought: the game shows as many as there are farms (see home.js)
    walk = 1.7
    for k in range(5):
        x0, x1 = (west + .5 if k == 0 else west - .35 - STEP * k), west - .35 - STEP * (k + 1); L = x0 - x1
        s.add(f"ground_dock_walk{k + 1}", deck(L + .02, walk, seed=k), (x0 + x1) / 2, FIELD_Y, z=DZ)
        for j, side in enumerate((1, -1)):
            n = 2 * k + j + 1; cx, cy = west - .35 - STEP * (k + .5), FIELD_Y + side * (walk / 2 + .22 + 1.75)
            s.put("raft", cx, cy, z=DZ + .04, turn=pi if n % 2 else 0, label=f"raft_{n}")
            s.spot(f"field_{n}", cx, FIELD_Y + side * .25, look=(cx, cy), z=DZ); s.spot(f"raft_{n}", cx, cy, look=(cx, cy - 5), z=DZ + .04)
    s.asset("raft", raft(2))
    s.put("streetlamp", west - .1, FIELD_Y + .68, z=DZ, scale=.85, label="walk1_lamp"); s.lamp(west - .1, FIELD_Y + .68, 2.2, r=4, tag="walk1_")

    # the crew's walk, east: tavern first, bunkhouse at the end
    tx, bx = east + 3.0, east + 8.9
    s.add("ground_dock_crew1", deck(5.7, walk, seed=7), east + 2.4, EAST_Y, z=DZ); s.add("ground_dock_crew2", deck(6.4, walk, seed=8), east + 8.45, EAST_Y, z=DZ)
    s.add("ground_dock_tavern", deck(4.7, 4.6, seed=9), tx, EAST_Y + walk / 2 + 2.3, z=DZ); s.add("bld_tavern", tavern(), tx, EAST_Y + 3.6, z=DZ); s.wall(tx, EAST_Y + 3.6, 2.05, "tavern_")
    s.spot("tavern", tx, EAST_Y + .9, look=(tx, EAST_Y + 4), z=DZ); s.lamp(tx + 1.28, EAST_Y + 1.2, 2.2, r=5, tag="tavern_")
    s.add("ground_dock_bunk", deck(5.0, 3.9, seed=10), bx, EAST_Y + walk / 2 + 1.95, z=DZ); s.add("bld_bunkhouse", bunkhouse(), bx, EAST_Y + 3.35, z=DZ); s.block(bx, EAST_Y + 3.35, 4.5, 3.0, 0, "bunk_")
    s.spot("bunkhouse", bx, EAST_Y + .75, look=(bx, EAST_Y + 4), z=DZ); s.lamp(bx, EAST_Y + 1.3, 2.4, r=5, tag="bunk_")

    for n, g in land.build(p): s.add(n, g)
    s.add("stones", land.stones(p, 12 + 9 * t, 1.1, size=(.16, .32)), z=0)
    s.spot("cottage", 0, 1.18, look=(0, 3.5)); s.spot("start", 1.15, -2.3, look=(0, 3.5)); s.spot("mailbox", 3.0, -3.3, look=(2, -3)); s.spot("tree", TREE[0] + .3, TREE[1] - 1.3, look=TREE)
    s.spot("dock", 2, end + 1.4, look=(2, 0), z=DZ); s.spot("boat", 2, end + 1.2, look=(6, end + 1), z=DZ); s.spot("pier", 2, end + .55, look=(2, end - 4), z=DZ); s.spot("reina", -1.4, end - .65, look=(-1.4, end - 4)); s.spot("kayak", 1.6, end + 2.4, look=(-3, end + 2), z=DZ)
    sandy = lambda q: np.minimum(land.shore(q) - .45, land.sandy(q) - land.shore(q) - .25)
    for i, (x, y) in enumerate(land.points(6, sandy, 2.2, 21, [(c[1], c[2], max(c[3], c[4]) + .4) for c in s.cols])): s.spot(f"find_{i + 1}" if i < 4 else f"dig_{i - 3}", x, y, look=(0, 0))
    s.shot("start", 1.2, -1.0, r=4.5, dist=15 + t, pitch=28, lift=1.5)
    # how the outline lies against v90's: every point of the old lawn is still ground
    b = np.array(tier["bounds"]) * (1, -1); inside = land.shore(b)
    print(f"NOTE home-{t}: old outline at least {inside.min():.2f} m from the sea; shore south {south:.1f}, west {west:.1f}, east {east:.1f}")
    s.bake().export(M / f"home-{t}.glb")


for t in ([int(a) for a in sys.argv[sys.argv.index("--") + 1:]] if "--" in sys.argv else []) or (1, 2, 3, 4): island(t)
