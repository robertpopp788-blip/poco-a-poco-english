import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Mesh, MeshBasicMaterial, MeshLambertMaterial } from "three";

// The sea is a fan of shallow colour bands. Interpolate the palette in the
// vertices so even at maximum zoom the water costs one Lambert draw.
export function coast(style, radius, workshop) {
  const [lagoon, ocean, haze, bounce] = {
    en:   [0x8ae7da, 0x65aeed, 0xd9f3ff, 0xcce5b3],
    home: [0x75e4cc, 0x549edf, 0xc3eaff, 0xc5e5ae],
    geo:  [0x58e3c3, 0x339fdb, 0xfff2d7, 0xffd4ad],
    es:   [0x60e0df, 0x4d98e6, 0xffe0da, 0xfcd3ba],
  }[style];
  const points = [], colors = [], indices = [];
  const count = 72, tau = 2 * Math.PI;
  const rows = [[.1, lagoon], [radius, 0xbaffea], [radius + 2, lagoon],
    [radius + 9, ocean], [Math.max(32, radius + 16), 0x8ac8f2], [Math.max(65, radius + 40), haze], [220, haze]];
  for (const [r, tint] of rows) {
    const color = new Color(tint);
    for (let i = 0; i < count; i++) {
      const a = tau * i / count, d = r * (1 + .025 * Math.sin(a * 7) + .04 * Math.cos(a * 3));
      const j = points.length / 3, k = i === count - 1 ? j - i : j + 1;
      points.push(d * Math.cos(a), -.9, d * Math.sin(a));
      colors.push(color.r, color.g, color.b);
      if (j >= count) indices.push(j - count, k, j, j - count, k - count, k);
    }
  }
  const water = new BufferGeometry();
  water.setAttribute("position", new Float32BufferAttribute(points, 3));
  water.setAttribute("color", new Float32BufferAttribute(colors, 3));
  water.setIndex(indices);
  water.computeVertexNormals();
  const sea = new Mesh(water, new MeshLambertMaterial({ vertexColors: true }));
  sea.receiveShadow = true;

  // One unlit, shadow-free batch for the breakers, glints, wings and smoke.
  // Geometry stays resident, only a time uniform changes between frames.
  const offsets = [], anchors = [], paint = [], motion = [];
  const tint = new Color();
  let origin, phase, mode;
  function at(x, y, z, type, seed) {
    origin = [x, y, z];
    phase = seed;
    mode = type;
  }
  function fan(color, ...corners) {
    tint.set(color);
    for (let i = 2; i < corners.length; i++) {
      offsets.push(...corners[0], ...corners[i - 1], ...corners[i]);
      for (let j = 0; j < 3; j++) {
        anchors.push(...origin);
        paint.push(tint.r, tint.g, tint.b);
        motion.push(mode, phase);
      }
    }
  }
  for (let i = 0; i < 235; i++) {
    const a = i * 2.4, r = radius + 1.1 + 19 * ((i * 137) % 235 / 235);
    at(Math.cos(a) * r, -.86, Math.sin(a) * r, 0, i * 4.2);
    const w = .23 + .22 * Math.sin(i) ** 2;
    fan(i % 3 ? 0xd4ffff : 0xaee7ff, [-w,0,0], [0,0,-.07], [w,0,0], [0,0,.07]);
    if (i % 7 === 0) fan(0xffffff, [0,0,-.27], [.068,0,0], [0,0,.27], [-.068,0,0]);
  }
  if (style !== "home") for (let i = 0; i < 144; i++) {
    const a = tau * i / 144, r = radius + .36 + .25 * Math.sin(7*a) + .21 * Math.cos(3*a);
    at(r*Math.cos(a), -.85, r*Math.sin(a), 1, a);
    const edge = (t, d) => [(r+d)*Math.cos(a+t)-origin[0], 0, (r+d)*Math.sin(a+t)-origin[2]];
    fan(i % 4 ? 0xf7ffff : 0xcbfffb, edge(-.023,-.69), edge(.023,-.69),
      edge(.023,0), edge(0,.07), edge(-.023,0));
  }
  for (const [x,z] of [[-2.7,2.5],[3.2,-2.2],[-2.8,-3.1],[3.6,4.5]]) {
    at(x, .89, z, 2, x + z);
    for (const s of [-1,1]) {
      fan(x < 0 ? 0xff7899 : 0xffb21f, [0,0,0], [.13*s,.04,-.155], [.19*s,.06,-.052], [.12*s,0,.05]);
      fan(0xffec9f, [0,0,0], [.13*s,0,.02], [.105*s,.036,.124], [.05*s,0,.1]);
    }
  }
  for (let i = 0; i < 3; i++) {
    at(-1.5 + i * 1.54, 2.35 + i*.28, -radius-3-Math.abs(i-1), 3, i*.71);
    for (const s of [-1,1]) {
      fan(0xfffdf4, [0,0,0], [.21*s,.13,0], [.48*s,.08,.06], [.2*s,.065,.105], [0,0,.12]);
      fan(0x6285ae, [.41*s,.098,.045], [.53*s,.047,.105], [.36*s,.055,.088]);
    }
  }
  if (style === "home" || style === "en") {
    for (let i = 0; i < 5; i++) {
      if (style === "home") at(1.04,3.93,-4.19,4,i/5);
      else at(workshop[0]-1.2,4.1,workshop[1]-.5,4,i/5);
      const circle = [];
      for (let j = 0; j < 9; j++) {
        const a = tau*j/9;
        circle.push([.21*Math.cos(a),.16*Math.sin(a),-.14*Math.sin(a)]);
      }
      fan(0xfff9ec, ...circle);
    }
  }
  // Short grass leans in the same breeze as adjacent clumps.
  for (let i = 0; radius <= 15 && i < 45; i++) {
    const a = i*2.4, r = radius - 1.6 - (i%3)*.47;
    const x = r*Math.cos(a), z = r*Math.sin(a);
    if (z > 0 && Math.abs(x-2)<1.6) continue;
    at(x, .012, z, 5, x*.95 + z*.38);
    for (const s of [-1,0,1]) {
      fan(s === 0 ? 0x73ba63 : 0x7dc96e, [s*.06-.038,0,0], [s*.06+.038,0,0],
        [s*.19,.34-Math.abs(s)*.1,-.044]);
    }
  }
  const sprites = new BufferGeometry();
  sprites.setAttribute("position", new Float32BufferAttribute(offsets, 3));
  sprites.setAttribute("anchor", new Float32BufferAttribute(anchors, 3));
  sprites.setAttribute("color", new Float32BufferAttribute(paint, 3));
  sprites.setAttribute("motion", new Float32BufferAttribute(motion, 2));
  const clock = { value: 0 };
  const dark = { value: 0 };
  const ink = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide });
  ink.onBeforeCompile = (shader) => {
    shader.uniforms.tide = clock;
    shader.uniforms.dark = dark;
    shader.vertexShader = `attribute vec3 anchor;
      attribute vec2 motion;
      uniform float tide;
      uniform float dark;
      ` + shader.vertexShader.replace("#include <begin_vertex>", `
        float p = motion.y;
        vec3 q = position;
        if (motion.x<1.5) vColor.rgb *= mix(vec3(1.),vec3(.11,.18,.32),dark);
        if (motion.x>1.5 && motion.x<3.5) q *= 1.-smoothstep(.17,.62,dark);
        if (motion.x>3.5) vColor.rgb *= 1.-.75*dark;
        if (motion.x < .5) {
          q *= .64 + .35 * sin(tide * 1.6 + p);
          q.z += .25 * sin(tide + p);
        } else if (motion.x < 1.5) {
          q.xz += vec2(cos(p), sin(p)) * (.14 * sin(tide * 1.2 + p*3.));
        } else if (motion.x < 2.5) {
          q.y += abs(q.x) * sin(tide * 14. + p);
          q += vec3(.66 * sin(tide + p), .32 * sin(tide * 1.82 + p), .48 * cos(tide * 1.2 + p));
        } else if (motion.x < 3.5) {
          q.y += abs(q.x)*.57*sin(tide*4. + p);
          q += vec3(sin(tide*.16)*9., .48*cos(tide+p), cos(tide*.22)*2.);
        } else if (motion.x < 4.5) {
          float age = fract(p + tide * .24);
          q *= sin(age * 3.14159);
          q += vec3(age*age + .08*sin(age*12.), age*2.1, 0.);
        } else {
          q.x += q.y * .32 * sin(tide * 2.2 + p);
        }
        vec3 transformed = anchor + q;
      `);
  };
  const life = new Mesh(sprites, ink);
  life.frustumCulled = false; // positions are relative to the shader's anchors
  sea.add(life);
  return { sea, clock, haze, bounce, dark };
}
