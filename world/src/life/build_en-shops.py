"""blender -b --factory-startup --python world/src/life/build_en-shops.py
One painted mesh per pick target, with shared kits for the six cutaway shops.
"""
import sys
from pathlib import Path
from math import sin, cos, pi, radians

import bpy

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from build_items import (Model, box, cyl, sphere, torus, rod, flower, panel, FACE, M,
                         bake, sofa, armchair, bed, floorlamp, plantpot, fishing_rod,
                         aquarium, table, angles)

CREAM, MILK, INK, COCOA, OAK = "#ffedcf", "#fffaf0", "#39233f", "#844b46", "#c47a53"
GOLD, PEACH, ROSE, MINT, LEAF = "#ffbd25", "#ffad84", "#e35a83", "#80d5bf", "#368974"
BLUE, SEA, BERRY, ORANGE, LILAC = "#3858cf", "#008982", "#df006d", "#ff792e", "#b29adc"
SKY, WOOL, BRASS, METAL = "#83d8f3", "#ffd6da", "#d2933c", "#86a0bd"
SIDES = (-1, 1)


def part(name, draw, *args):
    model = Model(name)
    draw(model, *args)
    model.finish()


def shell(m, fiesta):
    color, trim, band = (SEA, BLUE, GOLD) if fiesta else (MINT, ROSE, WOOL)
    # 9 by 7, open toward the camera. The floor is picked separately.
    box((0, 3.58, 1.85), (9.28, .19, 3.7), CREAM, bevel=.06)
    box((-4.58, 0, 1.85), (.19, 7.1, 3.7), "#ffe3af" if fiesta else "#ffdccd", bevel=.06)
    for z, h, c in [(.52, 1.04, color), (1.03, .11, trim), (.1, .2, OAK), (3.66, .2, color)]:
        box((0, 3.45, z), (9.26, .19, h), c)
        box((-4.45, 0, z), (.19, 7.12, h), c)
    for i in range(18):
        x = (i-8.5)*.49
        box((x, 3.335, .56), (.045, .05, .77), MILK)
        z = 3.63 - .24*cos(x*.76)
        c = ([BLUE, ORANGE, BERRY, SEA] if fiesta else [MINT, WOOL, LILAC, PEACH])[i % 4]
        box((x, 3.13, z-.2), (.44, .04, .41), c)
        cyl((x, 3.13, z-.4), .22, .045, c, 12, FACE)
        box((x, 3.09, z-.28), (.16, .04, .16), MILK, (0, pi/4, 0), bevel=.01)
        if i: rod((x-.49, 3.13, prev), (x, 3.13, z), .025, BRASS)
        prev = z
    # Side window with crossbars, striped valance and a pair of tied curtains.
    for x, w, h, c in [(-4.44, 2.5, 2.06, OAK), (-4.38, 2.32, 1.92, SKY)]:
        box((x, 1.12, 2.1), (.11, w, h), c)
    for u in SIDES:
        box((-4.19, 1.12+u*1.02, 2.12), (.27, .47, 2), band, (.08*u, 0, 0), .13)
        box((-4.18, 1.12+u*1.06, 1.7), (.29, .52, .17), trim)
    box((-4.29, 1.12, 2.1), (.11, 2.37, .09), MILK)
    box((-4.29, 1.12, 2.1), (.11, .09, 1.98), MILK)
    box((-4.22, 1.12, 1.08), (.59, 2.57, .14), OAK)
    for i in range(7):
        sphere((-4.19, i*.37, 3.02), (.19, .26, .26), MILK if i%2 else trim, 10, 6)


def floor(m, fiesta):
    box((0, 0, -.22), (9.36, 7.29, .36), COCOA, bevel=.1)
    for i in range(14):
        c = ["#edb887", "#f9cb99", "#f6c08e"][i%3]
        box((0, i*.5-3.25, -.055), (9.18, .499, .11), c, bevel=.013)
    if fiesta:
        for i in range(18):
            x = (i-8.5)*.5
            for y in SIDES:
                box((x, y*3.24, .008), (.495, .49, .02), BLUE if i%2 else SEA, bevel=0)
                box((x, y*3.24, .022), (.23, .23, .02), MILK, (0, 0, pi/4), bevel=0)
    for i, c in enumerate([COCOA, MILK, BERRY if fiesta else ROSE, GOLD if fiesta else WOOL]):
        cyl((0, -.72, .01+i*.01), 1.62-i*.09, .015, c, 40)
    for a in angles(12):
        box((1.18*sin(a), -.72+1.18*cos(a), .052), (.16, .16, .014), MILK, (0, 0, .785-a), bevel=.006)
    for a in angles(8):
        sphere((.38*sin(a), -.72+.38*cos(a), .056), (.165, .33, .01), MILK, 8, 4, (0, 0, -a))
    cyl((0, -.72, .065), .25, .012, BERRY if fiesta else GOLD)


def exit_door(m):
    for x, w, h, c in [(0, 1.74, 2.78, MILK), (.06, 1.54, 2.66, COCOA), (.11, 1.38, 2.55, SEA)]:
        box((x, 0, h/2), (.15, w, h), c, bevel=.063)
    for r, c, x in [(.49, BRASS, .19), (.42, SKY, .22)]:
        cyl((x, 0, 1.76), r, .065, c, 24, (0, pi/2, 0))
    for s in SIDES:
        rod((.27, .26, 1.76), (.27, -.28, 1.76+s*.26), .048, MILK)
    rod((.27, .26, 1.76), (.27, -.28, 1.76), .049, MILK)
    sphere((.22, -.46, .91), .11, GOLD)
    box((.62, 0, .032), (1.12, 1.68, .064), ROSE)


def counter(m):
    box((0, 0, .48), (2.37, .86, .92), OAK, bevel=.09)
    for i in range(9):
        box(((i-4)*.25, -.43, .46), (.242, .08, .71), PEACH if i%2 else CREAM)
    box((0, 0, .98), (2.56, 1, .16), COCOA, bevel=.069)
    box((0, 0, 1.06), (2.54, .99, .085), CREAM)
    flower(0, -.54, .51, .34, ROSE)
    box((-.77, 0, 1.23), (.65, .57, .27), SEA, bevel=.08)
    box((-.77, .16, 1.43), (.64, .26, .3), SEA, bevel=.052)
    box((-.77, .02, 1.45), (.46, .032, .15), INK)
    for j in range(3):
        box((-.92+.15*j, -.115, 1.38), (.12, .16, .06), MILK)
    cyl((.83, -.1, 1.16), .19, .09, COCOA)
    sphere((.83, -.1, 1.22), (.17, .17, .156), GOLD)
    sphere((.83, -.1, 1.39), .048, COCOA)


def keeper(m, kind, fur, apron):
    # Flared work aprons, contrast piping, paws or wings and a nodding head.
    for s in SIDES:
        sphere((s*.19, -.05, .11), (.16, .23, .12), COCOA)
        sphere((s*.41, -.05, .7), (.16, .15, .295), fur, rot=(.4, -s*.55, 0))
    cyl((0, 0, .55), .431, .89, apron, r2=.31, bevel=.072)
    torus((0, 0, .27), .404, .033, MILK)
    flower(0, -.36, .83, .14, MILK)
    m.moving((0, 0, .92))
    if kind == 'hazel':
        sphere((0, .105, 1.33), (.684, .57, .65), COCOA)
        for a in angles(14):
            rod((.54*sin(a), .1, 1.33+.54*cos(a)), (.77*sin(a), .1, 1.33+.77*cos(a)), .18, COCOA, .02, 7)
    sphere((0, -.07, 1.31), (.57, .49, .526), fur, 16, 10)
    for s in SIDES:
        if kind in ('gus', 'pip', 'ines'):
            r = .15 if kind == 'gus' else .24
            rod((s*.37, 0, 1.59), (s*.51, 0, 1.81 if kind == 'gus' else 2.03), r, fur, .04)
            sphere((s*.427, -.117, 1.76), (.088, .057, r*.72), PEACH, rot=(0, s*.31, 0))
        if kind in ('ines', 'hazel'):
            sphere((s*.199, -.465, 1.35), (.249, .105, .255), CREAM)
        if kind in ('ines', 'marco'):
            torus((s*.202, -.578, 1.37), .17, .019, COCOA, FACE, 16)
        sphere((s*.2, -.572, 1.367), (.061, .036, .084), INK)
        sphere((s*.185, -.606, 1.394), .018, MILK)
        sphere((s*.316, -.487, 1.197), (.076, .025, .046), ROSE)
    if kind in ('mabel', 'marco', 'ines'):
        if kind == 'mabel':
            sphere((0, -.58, 1.19), (.19, .226, .085), ORANGE)
            sphere((0, -.58, 1.14), (.163, .199, .054), BRASS)
        else:
            rod((0, -.535, 1.223), (0, -.96 if kind == 'marco' else -.712, 1.08), .129, ORANGE, .015)
    else:
        if kind == 'gus':
            for s in SIDES:
                box((s*.044, -.603, 1.026), (.081, .09, .174), MILK)
        sphere((0, -.5, 1.167), (.217, .168, .155), CREAM)
        sphere((0, -.65, 1.21), (.1, .08, .076), INK)
    if kind == 'hazel':
        cyl((0, -.04, 1.88), .31, .25, MILK)
        for i in range(3):
            sphere(((i-1)*.22, -.055, 2.016), (.224, .284, .21), MILK)
    elif kind in ('gus', 'marco'):
        sphere((0, -.06, 1.73), (.49, .47, .24), apron)
        sphere((0, -.43, 1.744), (.431, .36, .05), apron)
    else:
        flower(.345, -.372, 1.676, .175, apron)


def espresso(m):
    box((0, 0, .51), (1.86, 1, 1.02), MINT, bevel=.09)
    box((0, 0, 1.04), (1.96, 1.06, .13), COCOA)
    box((0, .12, 1.62), (1.41, .59, 1.11), ROSE, bevel=.125)
    box((0, -.212, 1.534), (1.18, .11, .692), COCOA)
    box((0, -.31, 1.98), (1.43, .36, .38), ROSE, bevel=.079)
    box((0, -.31, 1.16), (1.38, .49, .13), METAL)
    for s in SIDES:
        x = s*.358
        cyl((x, -.51, 2), .12, .08, CREAM, 14, FACE)
        rod((x, -.554, 2), (x+.059, -.554, 2.067), .014, INK)
        cyl((x, -.375, 1.71), .1, .22, METAL)
        cyl((x, -.381, 1.38), .125, .27, MILK, r2=.162)
        torus((x+.15, -.38, 1.38), .078, .022, MILK, FACE)
        cyl((x, -.38, 1.52), .142, .01, COCOA)
        cyl((x, .02, 2.28), .18, .31, COCOA, r2=.242)
        cyl((x, .02, 2.45), .25, .042, GOLD)


def pastry(m):
    box((0, 0, .33), (2.04, .97, .66), ROSE, bevel=.09)
    box((0, .46, 1.08), (2, .08, 1), COCOA)
    for s in SIDES:
        box((s*.953, -.38, 1.09), (.078, .078, .99), BRASS)
    for i in range(3):
        h = .66+i*.48
        box((0, 0, h), (2.08, 1, .074), CREAM)
        for j in range(4):
            x = (j-1.5)*.441
            if i == 2:
                torus((x, 0, h+.136), .114, .081, OAK, ms=12)
                torus((x, 0, h+.18), .115, .065, [MINT, WOOL, GOLD, LILAC][j], ms=12)
            else:
                cyl((x, -.17, h+.13), .134, .19, WOOL if i else PEACH, 10, r2=.18)
                sphere((x, -.17, h+.236), (.191, .19, .129), COCOA if i else OAK)
                sphere((x, -.17, h+.36), .062, ROSE)


def stool(m):
    for a in angles(4):
        rod((.34*sin(a), .34*cos(a), 0), (.27*sin(a), .27*cos(a), .55), .055, OAK)
    torus((0, 0, .23), .31, .031, BRASS)
    cyl((0, 0, .52), .406, .17, ROSE, bevel=.062)
    cyl((0, 0, .61), .39, .096, WOOL, bevel=.039)


def tools(m):
    box((0, 0, 1.54), (4.14, .16, 2.4), COCOA, bevel=.06)
    box((0, -.1, 1.54), (3.97, .12, 2.23), "#d9a067")
    for i in range(13):
        for j in range(7):
            cyl(((i-6)*.297, -.165, .66+j*.296), .026, .02, COCOA, 6, FACE)
    for i in range(4):
        x = i*.411-1.64
        cyl((x, -.27, 1.79), .046, .86, OAK, 8)
        cyl((x, -.27, 1.422), .082, .372, [ROSE, MINT, GOLD, BLUE][i])
        if i%2:
            box((x, -.27, 2.243), (.39, .187, .19), METAL)
        else:
            box((x, -.27, 2.18), (.119, .072, .27), MILK)
    box((0, -.26, .51), (4.23, .65, .14), OAK)
    for i in range(3):
        box(((i-1)*.104-.95, -.31, .76+i*.15), (1.25, .285, .148), [MINT, GOLD, ROSE][i])


def net(m):
    cyl((0, 0, .87), .046, 1.74, OAK)
    cyl((0, 0, .33), .081, .64, SEA)
    torus((0, 0, 2), .414, .051, ROSE, FACE)
    for i in range(-2, 3):
        u = i*.135
        v = (.414**2-u*u)**.5
        rod((u, 0, 2-v), (u, 0, 2+v), .016, MILK)
        rod((-v, 0, 2+u), (v, 0, 2+u), .016, MILK)


def shovel(m):
    cyl((0, 0, 1.18), .065, 1.58, OAK)
    torus((0, 0, 2.03), .19, .062, SEA, FACE)
    box((0, 0, .444), (.51, .132, .472), METAL, bevel=.061)
    cyl((0, 0, .228), .25, .132, METAL, 12, FACE)
    cyl((0, -.08, .64), .068, .452, SEA)


def cans(m):
    box((0, 0, .34), (2.91, 1, .68), OAK, bevel=.07)
    box((0, 0, .68), (3, 1.03, .139), CREAM)
    for s in SIDES:
        x, c = .68*s, MINT if s>0 else ROSE
        cyl((x, 0, 1.04), .328, .592, c, r2=.29, bevel=.054)
        torus((x, 0, 1.314), .23, .044, c, FACE)
        torus((x-.3, 0, 1.04), .212, .047, c, FACE)
        rod((x+.21, 0, .878), (x+.582, 0, 1.31), .107, c, .068)
        rod((x+.582, 0, 1.31), (x+.672, 0, 1.412), .069, GOLD, .153)
        flower(x, -.303, 1.04, .14)


def cushion(m):
    sphere((0, 0, .171), (.884, .884, .176), LILAC)
    torus((0, 0, .304), .683, .186, ROSE)
    sphere((0, 0, .31), (.557, .557, .106), WOOL)


def toys(m):
    for i, a in enumerate(angles(3)):
        x, y = .35*sin(a), .35*cos(a)
        sphere((x, y, .28), .28, [GOLD, MINT, ROSE][i])
        torus((x, y, .28), .268, .03, MILK, (.7, i, 0))
    for i in range(3):
        torus((i*.26-.26, -.614, .18), .159, .054, [BLUE, SEA, ORANGE][i], (i*pi/2, 0, 0))


def treats(m):
    box((0, 0, .43), (2.15, .939, .86), MINT)
    box((0, 0, .86), (2.21, 1, .115), CREAM)
    for i in range(3):
        x = (i-1)*.65
        cyl((x, 0, 1.27), .277, .717, [GOLD, ROSE, SEA][i], bevel=.061)
        cyl((x, 0, 1.655), .268, .092, COCOA)
        box((x, -.284, 1.26), (.29, .073, .085), MILK)
        for s in SIDES:
            for t in SIDES:
                sphere((x+.139*s, -.28, 1.26+.05*t), .068, MILK)


def perch(m):
    cyl((0, 0, .086), .434, .171, SEA)
    cyl((0, 0, .712), .085, 1.37, OAK)
    rod((-.473, 0, 1.397), (.473, 0, 1.397), .073, COCOA)
    m.moving((0, 0, 1.416))
    sphere((0, 0, 1.784), (.34, .32, .4), GOLD)
    sphere((0, -.08, 2.087), (.357, .339, .335), SEA)
    for s in SIDES:
        sphere((s*.295, .079, 1.747), (.133, .242, .326), BLUE, rot=(.5, 0, 0))
        sphere((s*.153, -.367, 2.135), .082, MILK)
        sphere((s*.153, -.429, 2.135), .043, INK)
        sphere((s*.154, -.045, 1.478), (.1, .144, .078), ORANGE)
        sphere((s*.08, -.041, 2.402), (.067, .087, .2), ROSE, rot=(.64, .24*s, 0))
    rod((0, -.335, 2.061), (0, -.576, 1.94), .138, ORANGE, .045, 8)


def pedestal(m):
    cyl((0, 0, .376), .575, .741, SEA, 12, r2=.495)
    cyl((0, 0, .76), .675, .099, CREAM, 16)
    cyl((0, 0, .168), .596, .103, GOLD, 12)


# Hand-cut continent silhouettes in longitude and latitude, equirectangular.
LAND = [
    [(-169,65),(-151,71),(-119,70),(-90,73),(-82,58),(-60,55),(-77,39),(-81,25),
     (-91,30),(-96,19),(-79,9),(-84,7),(-109,20),(-127,50),(-141,62),(-162,56)],
    [(-81,9),(-61,10),(-49,1),(-34,-6),(-47,-23),(-57,-32),(-69,-55),(-75,-46),(-72,-19),(-81,-5)],
    [(-72,77),(-25,82),(-19,72),(-44,59),(-59,67)],
    [(-17,15),(-8,35),(11,37),(30,32),(44,12),(52,12),(42,-2),(34,-26),(20,-35),(12,-15),(7,4),(-9,5)],
    [(-10,36),(-6,47),(8,54),(4,61),(23,71),(40,61),(71,73),(97,75),(141,69),
     (174,62),(143,49),(132,35),(120,25),(105,18),(106,1),(94,14),(85,20),(77,7),
     (67,23),(55,27),(45,14),(36,31),(29,41),(15,38),(9,45)],
    [(113,-22),(131,-12),(138,-17),(144,-11),(154,-29),(146,-39),(130,-32),(116,-35)],
    [(130,32),(144,46),(142,36)], [(95,5),(125,-5),(112,-9)], [(48,-12),(50,-20),(44,-26)],
    [(168,-44),(179,-36),(174,-45)], [(-9,51),(-3,59),(1,51)]
]


def chart(m):
    box((0, 0, 1.75), (5.24, .127, 2.79), COCOA)
    box((0, -.08, 1.75), (5.1, .081, 2.635), GOLD)
    box((0, -.14, 1.75), (5, .05, 2.5), "#70d0ea")
    for i in range(-5, 6):
        box((i*5/12, -.167, 1.75), (.01, .01, 2.5), MILK, bevel=0)
    for i in range(-2, 3):
        box((0, -.167, 1.75+i*5/12), (5, .01, .01), MILK, bevel=0)
    for i, points in enumerate(LAND):
        panel([(lon/72, -.19, 1.75+lat/72) for lon, lat in points], [LEAF, SEA, MILK, ORANGE, "#6fa93f", ROSE][i%6])


def globe(m):
    cyl((0, 0, .047), .345, .093, COCOA)
    cyl((0, 0, .207), .063, .314, BRASS)
    torus((0, 0, .846), .64, .045, GOLD, FACE, 28)
    m.moving((0, 0, .846))
    sphere((0, 0, .846), .56, BLUE, 24, 14)
    for lat, lon, w, h in [(40,-104,.32,.25),(-17,-57,.21,.35),(8,16,.27,.32),
                            (47,64,.5,.25),(-27,134,.21,.15),(74,-36,.12,.17),(32,123,.17,.21)]:
        a, b = radians(lon), radians(lat)
        sphere((.488*cos(b)*sin(a), -.488*cos(b)*cos(a), .846+.488*sin(b)),
               (w, .108, h), MINT if lat>0 else GOLD, 12, 7, (-b, 0, a))


def flags(m):
    for i, palette in enumerate([(BLUE, MILK, "#e32440"), (LEAF, MILK, "#e32440"), (INK, GOLD, "#e32440")]):
        x = (i-1)*1.16
        cyl((x-.445, 0, .782), .03, 1.562, COCOA)
        sphere((x-.445, 0, 1.598), .057, GOLD)
        for j, c in enumerate(palette):
            box((x+(j-1)*.292, 0, 1.15), (.294, .058, .639), c, bevel=.004)


def landmarks(m):
    box((0, 0, .34), (3.25, 1.09, .68), SEA)
    box((0, 0, .694), (3.37, 1.17, .098), GOLD)
    for i in range(7):
        w = 1.1-.14*i
        box((-.84, 0, .815+i*.138), (w, w, .138), CREAM if i%2 else PEACH, bevel=.01)
    for s in SIDES:
        for t in SIDES:
            rod((.76+s*.44, t*.351, .742), (.76+s*.113, t*.092, 1.54), .078, COCOA)
    for z, w in [(1.252, .721), (1.537, .493), (2.003, .282)]:
        box((.76, 0, z), (w, w, .092), OAK)
    cyl((.76, 0, 1.931), .165, .825, COCOA, 4, r2=.025)


def charts(m):
    box((0, 0, .48), (2.46, 1.146, .96), OAK)
    box((0, 0, 1), (2.61, 1.226, .137), COCOA)
    box((-.347, 0, 1.083), (1.34, .927, .045), CREAM, (0, 0, .109))
    for i in range(9):
        cyl((-.8+i*.111, .17*cos(i*.78), 1.116), .035, .02, ROSE, 6)
    for i in range(3):
        x = .471+i*.263
        rod((x, -.504, 1.217), (x, .502, 1.217), .128, CREAM)
        rod((x, -.054, 1.217), (x, .042, 1.217), .139, BERRY)
        cyl((x, -.506, 1.217), .072, .014, OAK, 10, FACE)


def atlas(m):
    for i, c in enumerate([BLUE, BERRY, SEA]):
        box((0, 0, .112+i*.21), (1.023, .738, .222), c, (0, 0, i*.094))
        box((0, -.035, .112+i*.21), (.98, .72, .151), CREAM, (0, 0, i*.094))
    cyl((0, 0, .644), .241, .032, GOLD)
    for a in angles(4):
        box((.188*sin(a), .188*cos(a), .668), (.125, .293, .028), MILK, (0, 0, -a))


for fiesta in [True, False]:
    prefix = "fiesta" if fiesta else "cozy"
    part(prefix, shell, fiesta)
    part(prefix+"_floor", floor, fiesta)
for kind, fur, cloth in [('hazel', OAK, ROSE), ('gus', "#ad6038", SEA), ('mabel', MILK, LILAC),
                         ('pip', "#e99646", ROSE), ('marco', MILK, BLUE), ('ines', "#884950", GOLD)]:
    part(kind, keeper, kind, fur, cloth)
for draw in [exit_door, counter, plantpot, espresso, pastry, stool, table, tools, cans,
             shovel, net, armchair, sofa, bed, floorlamp, aquarium, toys, cushion, treats,
             perch, globe, chart, pedestal, flags, landmarks, charts, atlas]:
    part(draw.__name__, draw)
part("rod", lambda m: fishing_rod())
part("puff", lambda m: sphere((0, 0, 0), .105, MILK, 8, 5))
for obj in bpy.context.scene.objects:
    bake(obj, M)
out = Path(__file__).resolve().parents[2] / "life" / "en-shops.glb"
out.parent.mkdir(exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(out), export_format="GLB", export_apply=True,
                          export_yup=True, export_texcoords=False, export_vertex_color="ACTIVE",
                          export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6,
                          export_materials="EXPORT", export_cameras=False, export_lights=False)
print("BUILT", out.name, out.stat().st_size, "bytes")
