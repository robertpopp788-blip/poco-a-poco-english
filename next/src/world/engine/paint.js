// The one material the whole world is painted with. It behaves like MeshLambertMaterial from the outside
// (color, map, opacity, skinning, instancing, clone) but the shading is ours: see glsl.js for the light.
import { Color, DoubleSide, MeshLambertMaterial, Vector4 } from "three";
import { U, COMMON, GROUND, SHADOW } from "./glsl.js";

const VERT = /* glsl */`
attribute vec4 fx;              // glow, leaf, gloss, 1 = a thing / 0 = ground (missing attribute reads 0,0,0,1)
varying vec3 vN, vW;
varying vec4 vFx;
varying float vDepth;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
void main() {
  #include <uv_vertex>
  #include <color_vertex>
  #if defined(PACKED) && defined(USE_COLOR)
    vColor *= vColor;           // merged scenery keeps square roots, so dark colours survive 16 bits
  #endif
  #include <morphinstance_vertex>
  #include <morphcolor_vertex>
  #include <beginnormal_vertex>
  #include <morphnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <defaultnormal_vertex>
  #include <begin_vertex>
  #include <morphtarget_vertex>
  #include <skinning_vertex>
  #include <project_vertex>
  vec4 w = vec4(transformed, 1.);
  #ifdef USE_INSTANCING
    w = instanceMatrix * w;
  #endif
  vW = (modelMatrix * w).xyz;
  vN = inverseTransformDirection(transformedNormal, viewMatrix);
  vFx = fx;
  vDepth = -mvPosition.z;
}`;

const FRAG = /* glsl */`
uniform vec3 diffuse, emissive;
uniform float opacity;
uniform vec4 uKind, uPlayer;
uniform float uGone, uRain, uWet;
uniform sampler2D uNoise;
varying vec3 vN, vW;
varying vec4 vFx;
varying float vDepth;
#include <common>
#include <uv_pars_fragment>
#include <color_pars_fragment>
#include <map_pars_fragment>
#include <alphatest_pars_fragment>
${COMMON}${GROUND}${SHADOW}
#ifdef CUT
float dots(vec2 p) { // ordered 4x4
  vec2 a = floor(mod(p, 4.)), b = floor(a * .5); a -= 2. * b;
  float x = mod(a.x + a.y, 2.) * 2. + a.y, y = mod(b.x + b.y, 2.) * 2. + b.y;
  return (x * 4. + y + .5) / 16.;
}
#endif
void main() {
  #ifdef CUT
    if (dots(gl_FragCoord.xy) < uGone) discard; // the whole thing fades (engine/veil.js)
  #endif
  vec4 diffuseColor = vec4(diffuse, opacity);
  #include <map_fragment>
  #include <color_fragment>
  #include <alphatest_fragment>
  vec4 k = clamp(vFx * vec4(1., 1., 1., 0.) + uKind, 0., 1.);
  vec3 base = diffuseColor.rgb;
  vec3 ray = vW - cameraPosition; float dist = length(ray); vec3 V = -ray / dist;
  vec3 n = normalize(vN);
  #ifdef DOUBLE_SIDED
    n *= gl_FrontFacing ? 1. : -1.;
  #endif
  #ifdef FLAT_PAINT
    gl_FragColor = finish(haze(base * mix(1., .82, uNight), ray, dist), diffuseColor.a);
    return;
  #endif
  vec2 uv = plan(vW);
  vec3 g = texture2D(uGround, uv).rgb;
  float inside = step(0., uv.x) * step(uv.x, 1.) * step(0., uv.y) * step(uv.y, 1.);
  float above = mix(9., vW.y - groundY(g.g), inside);

  // Sunlight: a soft roll-off instead of a hard terminator, softer still on leaves.
  float ndl = dot(n, uDir);
  float wrap = mix(.22, .5, k.y);
  float lit = clamp((ndl + wrap) / (1. + wrap), 0., 1.);
  lit = lit * lit * (3. - 2. * lit) * .35 + lit * .65;
  float free = 1.;
  #ifdef SHADOWS
    free = sunlit(vW, n);
    #ifndef ACTOR
      free *= uncast(vW, n);
    #endif
  #endif
  lit *= mix(free, mix(free, 1., .3), k.y);

  // Soft contact: ground darkens at the foot of things, things darken at their own foot.
  float thing = vFx.w;
  float foot = thing > .5 ? mix(.8, 1., smoothstep(-.05, .85, above)) : 1. - .5 * g.r * inside;
  #ifdef ACTOR
    foot = 1.;
  #endif
  vec3 ambient = mix(uBounce, uShade, n.y * .5 + .5) * foot;
  #ifdef ACTOR
    ambient += vec3(.27, .2, .14) * uNight * uPlayer.w; // faces stay clear at night
  #endif
  vec3 light = ambient + uSun * lit * mix(foot, 1., .55);
  // Light through leaves.
  light += uSun * k.y * .16 * max(0., dot(-V, uDir)) * free;

  // Warm lamps: a map of them seen from above, so any number costs the same.
  if (uNight > .01) {
    vec3 lamp = texture2D(uLamps, uv).rgb * inside;
    lamp *= smoothstep(4.6, .4, above) * (.62 + .38 * clamp(n.y + .3, 0., 1.)) * uNight * 1.75;
    vec3 to = uPlayer.xyz + vec3(0., 1.5, 0.) - vW; float r2 = dot(to, to);
    lamp += vec3(1., .8, .58) * uPlayer.w * uNight * .5 / (1. + r2 * .55) * clamp(dot(n, to) / sqrt(r2 + .01) * .6 + .5, 0., 1.);
    light += lamp;
  }
  #ifndef ACTOR
    float pool = 0., shore = 0.;
    if (uWet > .01 && thing < .02) {
      // Wet paths are darker, and here and there a round puddle stands where the ground is level. Grass and planks drink it.
      float bare = smoothstep(.955, .995, n.y) * smoothstep(.42, .6, vW.y) * smoothstep(-.03, .06, base.r - base.g * .93), wet = uWet * uWet;
      vec2 q = vW.xz / 3.1, cell = floor(q); q = (fract(q) - .5) * 3.1;
      vec3 h = fract(sin(vec3(dot(cell, vec2(12.99, 78.23)), dot(cell, vec2(39.35, 11.13)), dot(cell, vec2(73.16, 52.24)))) * 43758.55);
      q -= (h.xy - .5) * 1.3; float a = h.z * 40.; vec2 o = vec2(cos(a), sin(a)); q.y *= 1.25;
      float R = (.34 + .3 * fract(h.z * 7.)) * smoothstep(0., .75, uWet), d1 = length(q) - R, d2 = length(q - o * .5) - R * .72, d3 = length(q + o.yx * vec2(.42, -.42)) - R * .55;
      float d = -log(exp(-9. * d1) + exp(-9. * d2) + exp(-9. * d3)) / 9. + (h.z > .62 || R < .02 ? 9. : 0.);
      base *= 1. - bare * (.16 * wet + .2 * smoothstep(.22, .0, d) * uWet);
      pool = smoothstep(.02, -.02, d) * bare; shore = smoothstep(-.075, -.0, d);
    }
  #endif
  vec3 c = base * light;
  #ifndef ACTOR
    if (pool > .0) {
      vec3 up = normalize(vec3(texture2D(uNoise, vW.xz * .11 + uTime * .006).rg * .16 - .08, 1.).xzy), r = reflect(-V, up), m = skyAt(r);
      m += (uSun * .3 + uHorizon * .12) * smoothstep(.5, .72, texture2D(uNoise, r.xz * .22 + vW.xz * .05).r) * (1. - .7 * uRain); // a cloud in it
      c = mix(c, mix(c * .62, m, .42 + .4 * pow(1. - max(V.y, 0.), 2.)) + shore * uHorizon * .16 + (uSun * .25 + uHorizon * .3) * rings(vW.xz, uTime) * uRain, pool);
    }
  #endif

  // A thin bright rim where the sky catches an edge: shapes read against each other.
  float rim = pow(1. - max(dot(n, V), 0.), 3.) * clamp(n.y * .6 + .55, 0., 1.);
  #ifdef ACTOR
    c += rim * (uHorizon * .3 + uSun * .22) * (.35 + base * .65);
  #else
    c += rim * uHorizon * .12 * thing * foot;
  #endif
  // Glaze.
  if (k.z > .01) {
    vec3 h = normalize(V + uDir); float s = pow(max(dot(n, h), 0.), 48.);
    c += k.z * (uSun * s * .8 * free + skyAt(reflect(-V, n)) * .16 * (.25 + rim));
  }
  // Lit windows and lanterns.
  vec3 glow = base * (1.15 + .5 * max(dot(n, V), 0.));
  c = mix(c, glow, k.x * smoothstep(.12, .7, uNight));
  c += emissive;
  gl_FragColor = finish(haze(c, ray, dist), diffuseColor.a);
}`;

export const quality = { shadows: true };
const KIND = { matte: [0, 0, 0], leaf: [0, 1, 0], glow: [1, 0, 0], gloss: [0, 0, 1] };

export class Paint extends MeshLambertMaterial {
  constructor(o = {}) {
    super();
    const { kind = "matte", actor = false, cut = false, packed = false, ...rest } = o;
    this.kind = kind; this.actor = actor; this.cut = cut; this.packed = packed; this.gone = { value: 0 };
    this.fog = false;
    this.setValues(rest);
  }
  copy(m) { super.copy(m); for (const k of ["kind", "actor", "cut", "packed"]) this[k] = m[k]; return this; }
  onBeforeCompile(shader) {
    Object.assign(shader.uniforms, U, { uGone: this.gone, uKind: { value: new Vector4(...(KIND[this.kind] || KIND.matte), 0) } });
    const d = [this.actor && "ACTOR", this.cut && "CUT", this.packed && "PACKED", this.kind === "flat" && "FLAT_PAINT", quality.shadows && "SHADOWS"]
      .filter(Boolean).map(x => `#define ${x}\n`).join("");
    shader.vertexShader = d + VERT;
    shader.fragmentShader = d + FRAG;
  }
  customProgramCacheKey() { return [this.kind === "flat", this.actor, this.cut, this.packed, quality.shadows].map(Number).join(""); }
}

const shared = new Map();
/** One material per look, shared by everything that asks for the same. */
export function material({ kind = "matte", color = "#ffffff", map = null, actor = false, opacity = 1, vertexColors = false, side, alphaTest = 0 } = {}) {
  const c = new Color(color), key = [kind, c.getHexString(), map?.uuid, actor, opacity, vertexColors, side, alphaTest].join();
  if (!shared.has(key)) shared.set(key, Object.assign(new Paint({ kind, color: c, map, actor, opacity, transparent: opacity < 1, vertexColors, alphaTest, ...(side ? { side } : {}) }), { shared: true }));
  return shared.get(key);
}
export const kindOf = m => m.userData?.kind || (/^(leaf|glow|gloss|flat)/i.exec(m.name || "") || ["matte"])[0].toLowerCase();

/** Our paint for a loaded or handmade material. */
export function repaint(m, actor = false, colors = m.vertexColors) {
  if (m instanceof Paint) { if (m.actor === actor || !m.shared) return m; }
  const glow = m.emissive && m.emissive.r + m.emissive.g + m.emissive.b > 0.02 && !/^(leaf|gloss|flat)/i.test(m.name || "");
  return material({
    kind: m instanceof Paint ? m.kind : glow ? "glow" : kindOf(m), color: m.color || "#fff", map: m.map || null, actor, vertexColors: !!colors,
    opacity: m.transparent ? m.opacity : 1, side: m.side === DoubleSide ? DoubleSide : undefined, alphaTest: m.alphaTest || 0,
  });
}
/** Paint a whole model. actor: it moves, so it casts into the people's shadow map. */
export function paint(object, { actor = true, cast = true } = {}) {
  object.traverse(o => {
    if (!o.isMesh || o.userData.painted) return;
    o.userData.painted = true;
    const colors = !!o.geometry.attributes.color;
    o.material = Array.isArray(o.material) ? o.material.map(m => repaint(m, actor, colors)) : repaint(o.material, actor, colors);
    if (cast) o.layers.enable(actor ? 2 : 1);
  });
  return object;
}
