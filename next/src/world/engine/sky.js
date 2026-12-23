// Sky and sea. Both draw after the land, so only the pixels that show are painted.
import { BufferGeometry, CircleGeometry, Float32BufferAttribute, Mesh, ShaderMaterial } from "three";
import { COMMON, GROUND, SHADOW, U } from "./glsl.js";

export function sky() {
  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const mat = new ShaderMaterial({
    uniforms: U, depthWrite: false,
    vertexShader: /* glsl */`varying vec3 vRay;
      void main() {
        vec4 v = inverse(projectionMatrix) * vec4(position.xy, 1., 1.);
        vRay = transpose(mat3(viewMatrix)) * (v.xyz / v.w);
        gl_Position = vec4(position.xy, 1., 1.);
      }`,
    fragmentShader: /* glsl */`varying vec3 vRay; uniform sampler2D uNoise; uniform float uRain;
      ${COMMON}
      float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      void main() {
        vec3 d = normalize(vRay);
        if (uIndoor > .5) { gl_FragColor = finish(mix(uHorizon, uTop, clamp(gl_FragCoord.y * .0006, 0., 1.)), 1.); return; }
        vec3 c = skyAt(d);
        float up = max(d.y, 0.);
        // Stars: one per cell of a dome, a few of them bright.
        if (uMoon > .01) {
          vec2 p = vec2(atan(d.x, -d.z) * 24., asin(clamp(d.y, -1., 1.)) * 30.), cell = floor(p);
          float h = hash(cell); vec2 o = vec2(hash(cell + 7.), hash(cell + 13.)) * .7 + .15;
          float r = length((p - cell - o) * vec2(max(.35, cos(asin(clamp(d.y, -1., 1.)))), 1.)), size = mix(.05, .14, pow(h, 7.));
          c += vec3(1., .95, .85) * smoothstep(size, size * .3, r) * step(.42, h) * smoothstep(.02, .3, up) * uMoon * (.35 + .65 * h);
        }
        // Sun or moon.
        float s = dot(d, uOrb);
        c = mix(c, vec3(1., .98, .9), smoothstep(.9988, .9992, s) * uMoon);
        c += vec3(.35, .42, .7) * pow(max(s, 0.), 180.) * uMoon;
        c = mix(c, vec3(1., .97, .86) * 1.15, smoothstep(.9982, .9988, s) * (1. - uMoon) * step(.001, uSun.r));
        // Big quiet clouds, flat below and round above. They don't move.
        vec2 q = vec2(atan(d.x, -d.z) * .56, d.y);
        float band = smoothstep(.015, .07, d.y) * smoothstep(.62, .2, d.y);
        if (band > 0.) {
          float n = texture2D(uNoise, vec2(q.x, q.y * 1.25 + .13)).r * .72 + texture2D(uNoise, vec2(q.x * 2.7, q.y * 4.2)).r * .28;
          float lo = texture2D(uNoise, vec2(q.x, (q.y - .035) * 1.25 + .13)).r * .72 + texture2D(uNoise, vec2(q.x * 2.7, (q.y - .035) * 4.2)).r * .28;
          float m = smoothstep(.5 - .2 * uRain, .575 - .1 * uRain, n) * band;
          vec3 cloud = mix(mix(uCloud, uHorizon, .45) * .94, uCloud * 1.05, smoothstep(-.06, .09, lo - n + .05));
          m *= 1. - .85 * smoothstep(.985, .9985, s);        // they part for the sun and the moon
          c = mix(c, cloud, m * mix(.88, .55, uMoon));
        }
        gl_FragColor = finish(c, 1.);
      }`,
  });
  const mesh = new Mesh(geo, mat);
  mesh.frustumCulled = false; mesh.renderOrder = 20; mesh.name = "sky"; mesh.raycast = () => {};
  return mesh;
}

export function sea() {
  const geo = new CircleGeometry(1, 40).rotateX(-Math.PI / 2);
  const mat = new ShaderMaterial({
    uniforms: U, defines: { SHADOWS: 1 },
    vertexShader: /* glsl */`varying vec3 vW;
      void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */`varying vec3 vW; uniform sampler2D uNoise; uniform vec3 uShallow, uDeep, uSand; uniform float uRain;
      ${COMMON}${GROUND}${SHADOW}
      void main() {
        vec3 ray = vW - cameraPosition; float dist = length(ray); vec3 V = -ray / dist;
        vec2 uv = plan(vW), e = smoothstep(vec2(0.), vec2(.06), uv) * smoothstep(vec2(0.), vec2(.06), 1. - uv);
        vec4 g = texture2D(uGround, uv);
        float far = mix(1., g.b, e.x * e.y);              // 0 at the beach, 1 out at sea
        float m = far * 16.;                      // metres from the shore
        float t = uTime;
        // Two sheets of the same soft noise sliding over each other.
        vec2 a = texture2D(uNoise, vW.xz * .045 + vec2(t * .006, t * .0045)).rg, b = texture2D(uNoise, vW.zx * .071 - vec2(t * .0075, -t * .004)).rg;
        float calm = 1. / (1. + dist * .028);
        vec3 n = normalize(vec3((a.r - b.g) * .34 * calm, 1., (b.r - a.g) * .34 * calm));
        float swell = a.r * .5 + b.r * .5;

        // Sand under clear water, turquoise, then the deep, with soft drifting patches between them.
        float d = m + (swell - .5) * 2.6 * smoothstep(.5, 4., m);
        vec3 c = mix(uSand, uShallow, smoothstep(.15, 2.3, d));
        c = mix(c, uDeep, smoothstep(2.6, 12.5, d) * .94);
        c *= .93 + .16 * smoothstep(.36, .7, swell);
        // Light through the shallows.
        float net = 1. - abs(a.g - b.g) * 5.; net = smoothstep(.62, 1., net);
        c += uSun * net * .07 * smoothstep(9., 1., m) * smoothstep(.1, 1.2, m) * calm * 1.6;

        float free = 1.;
        #ifdef SHADOWS
          free = sunlit(vW, vec3(0., 1., 0.));
          c *= mix(vec3(.62, .7, .86), vec3(1.), free);
        #endif

        // The sky on the surface, more of it toward the horizon.
        float f = pow(1. - max(dot(n, V), 0.), 4.2);
        vec3 r = reflect(-V, n); r.y = abs(r.y);
        c = mix(c, skyAt(r), clamp(f * .85, 0., .8));
        // Glints: a road of light under the sun or moon. Slow; at night only a faint shimmer with soft edges.
        vec3 h = normalize(V + uOrb);
        float road = pow(max(dot(normalize(vec3(n.x, 1., n.z)), h), 0.), mix(90., 46., uMoon));
        float bit = texture2D(uNoise, vW.xz * vec2(.21, .5) + vec2(t * .005, -t * .007)).g * .6 + texture2D(uNoise, vW.xz * vec2(.34, .83) - vec2(t * .006, t * .004)).g * .4;
        float edge = .76 - .24 * road, soft = mix(.06, .17, uMoon), spark = smoothstep(edge - soft, edge + soft, bit) * road * mix(1., .3, uMoon);
        c += (uSun * 1.1 + vec3(.5, .52, .6) * uMoon) * (spark * smoothstep(8., 26., dist) + road * mix(.12, .09, uMoon)) * free;

        if (uRain > .01) c += (uHorizon * .5 + .06) * rings(vW.xz * .8, t) * uRain * smoothstep(34., 12., dist);
        // Lamps on the shore light the water too.
        c += texture2D(uLamps, uv).rgb * uNight * .55 * (.6 + .8 * net);

        // Foam: a soft lip that breathes at the beach and one thin line drifting in.
        float wob = (a.r - .5) * 1.1 + (b.g - .5) * .5;
        float lip = .1 + .06 * sin(t * .55 + vW.x * .11 + vW.z * .07) + wob * .5 + (texture2D(uNoise, vW.xz * .31).r - .5) * .34;
        float foam = smoothstep(lip + .12, lip - .05, m);
        float phase = fract(t * .045 + (a.g - .5) * .25), at = mix(2.7, .5, phase);
        foam = max(foam, smoothstep(.17, .05, abs(m + wob * .75 - at)) * sin(phase * 3.1416) * smoothstep(.4, .62, b.r + .12) * .8);
        c = mix(c, mix(uSand, vec3(1.), .6) * mix(1., .78, uNight) * mix(.86, 1., free), foam * .82 * step(m, 4.));
        gl_FragColor = finish(haze(c, ray, dist), 1.);
      }`,
  });
  const mesh = new Mesh(geo, mat);
  mesh.scale.setScalar(420); mesh.frustumCulled = false; mesh.renderOrder = 10; mesh.name = "sea"; mesh.raycast = () => {};
  return mesh;
}
