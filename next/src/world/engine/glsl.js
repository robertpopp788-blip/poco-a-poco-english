// Shared shader code and uniforms: one set of colours for land, sea, sky, haze and people.
import { DataTexture, Matrix4, RepeatWrapping, LinearFilter, LinearMipmapLinearFilter, RGFormat, UnsignedByteType, Vector2, Vector3, Vector4 } from "three";

const v3 = () => ({ value: new Vector3() });
export const U = {
  uTop: v3(), uHorizon: v3(), uSun: v3(), uShade: v3(), uBounce: v3(), uShallow: v3(), uDeep: v3(), uSand: v3(), uCloud: v3(),
  uDir: v3(), uOrb: v3(),                  // where the light comes from; where the sun or moon is drawn
  uNight: { value: 0 }, uMoon: { value: 0 }, uTime: { value: 0 }, uIndoor: { value: 0 },
  uFog: { value: new Vector2(30, 0.014) },  // where the haze starts, how thick
  uRect: { value: new Vector4(-32, -32, 64, 64) }, // the ground the top-down maps cover: x, z, width, depth
  uGround: { value: null },                // R contact shade, G ground height, B distance to the shore
  uLamps: { value: null },                 // warm light seen from above
  uShadow: { value: null }, uShadowM: { value: new Matrix4() }, uShadowT: { value: new Vector2() },
  uCast: { value: null }, uCastM: { value: new Matrix4() }, uCastT: { value: new Vector2() },
  uPlayer: { value: new Vector4(0, 0, 0, 0) },      // xyz, and how strongly she carries her own light
  uRain: { value: 0 }, uWet: { value: 0 }, uBow: { value: 0 },   // the weather: drops, wet ground, rainbow
  uNoise: { value: null }, uGrade: { value: new Vector2(1, 1.06) },
  uFade: { value: 1 },
};
export const HEIGHTS = [-2, 14]; // what G covers, metres

export const COMMON = /* glsl */`
uniform vec3 uTop, uHorizon, uSun, uShade, uBounce, uCloud, uDir, uOrb;
uniform float uNight, uMoon, uTime, uIndoor, uFade;
uniform vec2 uFog, uGrade;
vec3 skyAt(vec3 d) {
  float h = max(d.y, 0.);
  vec3 c = mix(uHorizon, uTop, 1. - exp(-h * 4.4));
  float s = max(dot(d, uOrb), 0.);
  // A glow around the sun, wider when it is low.
  return c + uSun * (pow(s, 24.) * .22 + pow(s, 5.) * .1) * (1. - .72 * uMoon) * (1. - uIndoor);
}
vec3 haze(vec3 c, vec3 ray, float dist) {
  float k = max(0., dist - uFog.x) * uFog.y;
  vec3 d = normalize(vec3(ray.x, .035, ray.z));
  return mix(c, skyAt(d), (1. - exp(-k * k)) * (1. - uIndoor));
}
vec3 grade(vec3 c) {
  c *= uGrade.x;
  float l = dot(c, vec3(.2126, .7152, .0722));
  c = max(vec3(0.), mix(vec3(l), c, uGrade.y));
  // Leave the painted colours alone, only roll off what would burn out.
  vec3 hi = .72 + .28 * (1. - exp(-(c - .72) / .34));
  return mix(c, hi, step(.72, c));
}
// Rings where drops fall, on puddles and near sea: how much light they catch.
float rings(vec2 p, float t) {
  float s = 0.;
  for (int i = 0; i < 2; i++) {
    vec2 q = p * 1.9 + float(i) * 3.7, c = floor(q); float h = fract(sin(dot(c, vec2(12.99, 78.23))) * 43758.5), k = fract(t * 1.15 + h * 7.);
    vec2 o = fract(q) - .5 - (vec2(h, fract(h * 13.7)) - .5) * .45; float d = length(o) - k * .3;
    s += smoothstep(.045, .0, abs(d)) * (1. - k) * (1. - k);
  }
  return s;
}
vec4 finish(vec3 c, float a) { return linearToOutputTexel(vec4(grade(c) * uFade, a)); }
`;

export const GROUND = /* glsl */`
uniform vec4 uRect;
uniform sampler2D uGround, uLamps;
vec2 plan(vec3 w) { return (w.xz - uRect.xy) / uRect.zw; }
float groundY(float g) { return g * ${(HEIGHTS[1] - HEIGHTS[0]).toFixed(1)} + (${HEIGHTS[0].toFixed(1)}); }
`;

export const SHADOW = /* glsl */`
uniform highp sampler2DShadow uShadow, uCast;
uniform mat4 uShadowM, uCastM;
uniform vec2 uShadowT, uCastT;
float edge(vec3 p) { vec2 e = smoothstep(vec2(0.), vec2(.03), p.xy) * smoothstep(vec2(0.), vec2(.03), 1. - p.xy); return e.x * e.y * step(p.z, 1.); }
float sunlit(vec3 w, vec3 n) {
  vec3 p = (uShadowM * vec4(w + n * uShadowT.y, 1.)).xyz;
  float r = uShadowT.x, e = edge(p);
  // A small rotated cross of hardware-filtered samples: soft, and no noise.
  float s = texture(uShadow, p) * .28
    + (texture(uShadow, p + vec3( r * 1.1,  r * .45, 0.)) + texture(uShadow, p + vec3(-r * .45,  r * 1.1, 0.))
    +  texture(uShadow, p + vec3(-r * 1.1, -r * .45, 0.)) + texture(uShadow, p + vec3( r * .45, -r * 1.1, 0.))) * .18;
  return mix(1., s, e);
}
float uncast(vec3 w, vec3 n) {
  vec3 p = (uCastM * vec4(w + n * uCastT.y, 1.)).xyz;
  float r = uCastT.x, e = edge(p);
  float s = (texture(uCast, p + vec3(r, r * .4, 0.)) + texture(uCast, p + vec3(-r * .4, r, 0.))
    + texture(uCast, p + vec3(-r, -r * .4, 0.)) + texture(uCast, p + vec3(r * .4, -r, 0.))) * .25;
  return mix(1., s, e);
}
`;

/** Soft tiling noise: R clouds of all sizes, G a finer one. Made here, so there is nothing to download. */
export function noise(size = 128) {
  const data = new Uint8Array(size * size * 2);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const layer = (first, octaves) => {
    const out = new Float32Array(size * size);
    for (let o = 0, cells = first, amp = 1; o < octaves; o++, cells *= 2, amp *= 0.5) {
      const g = Float32Array.from({ length: cells * cells }, rnd);
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        const u = x / size * cells, v = y / size * cells, i = u | 0, j = v | 0, a = u - i, b = v - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b);
        const at = (p, q) => g[(q % cells) * cells + (p % cells)];
        out[y * size + x] += amp * ((at(i, j) * (1 - s) + at(i + 1, j) * s) * (1 - t) + (at(i, j + 1) * (1 - s) + at(i + 1, j + 1) * s) * t);
      }
    }
    let lo = Infinity, hi = -Infinity; for (const v of out) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
    return out.map(v => (v - lo) / (hi - lo));
  };
  const r = layer(4, 5), g = layer(8, 3);
  for (let i = 0; i < size * size; i++) { data[2 * i] = r[i] * 255; data[2 * i + 1] = g[i] * 255; }
  const t = new DataTexture(data, size, size, RGFormat, UnsignedByteType);
  t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}
/** 1x1 stand-ins, so every material compiles before the real maps exist. */
export function blank(r = 0, g = 0, b = 0, a = 0) {
  const t = new DataTexture(new Uint8Array([r, g, b, a]), 1, 1); t.needsUpdate = true; return t;
}
