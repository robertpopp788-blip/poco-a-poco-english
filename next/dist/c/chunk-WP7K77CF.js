import{Aa as L,Ad as I,Ua as U,de as F,ed as h,gd as V,n as D,na as G,nd as m,tf as P,ud as A,va as q,ya as H}from"./chunk-AKIGGGKB.js";var i=()=>({value:new V}),B={uTop:i(),uHorizon:i(),uSun:i(),uShade:i(),uBounce:i(),uShallow:i(),uDeep:i(),uSand:i(),uCloud:i(),uDir:i(),uOrb:i(),uNight:{value:0},uMoon:{value:0},uTime:{value:0},uIndoor:{value:0},uFog:{value:new h(30,.014)},uRect:{value:new m(-32,-32,64,64)},uGround:{value:null},uLamps:{value:null},uShadow:{value:null},uShadowM:{value:new A},uShadowT:{value:new h},uCast:{value:null},uCastM:{value:new A},uCastT:{value:new h},uPlayer:{value:new m(0,0,0,0)},uRain:{value:0},uWet:{value:0},uBow:{value:0},uNoise:{value:null},uGrade:{value:new h(1,1.06)},uFade:{value:1}},N=[-2,14],E=`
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
`,j=`
uniform vec4 uRect;
uniform sampler2D uGround, uLamps;
vec2 plan(vec3 w) { return (w.xz - uRect.xy) / uRect.zw; }
float groundY(float g) { return g * ${(N[1]-N[0]).toFixed(1)} + (${N[0].toFixed(1)}); }
`,K=`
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
`;function pe(e=128){let t=new Uint8Array(e*e*2),a=7,o=()=>(a=a*16807%2147483647)/2147483647,r=(n,f)=>{let S=new Float32Array(e*e);for(let d=0,l=n,W=1;d<f;d++,l*=2,W*=.5){let Q=Float32Array.from({length:l*l},o);for(let w=0;w<e;w++)for(let y=0;y<e;y++){let O=y/e*l,M=w/e*l,v=O|0,p=M|0,_=O-v,T=M-p,b=_*_*(3-2*_),z=T*T*(3-2*T),k=(X,Z)=>Q[Z%l*l+X%l];S[w*e+y]+=W*((k(v,p)*(1-b)+k(v+1,p)*b)*(1-z)+(k(v,p+1)*(1-b)+k(v+1,p+1)*b)*z)}}let g=1/0,C=-1/0;for(let d of S)g=Math.min(g,d),C=Math.max(C,d);return S.map(d=>(d-g)/(C-g))},s=r(4,5),c=r(8,3);for(let n=0;n<e*e;n++)t[2*n]=s[n]*255,t[2*n+1]=c[n]*255;let u=new F(t,e,e,U,L);return u.wrapS=u.wrapT=G,u.magFilter=q,u.minFilter=H,u.generateMipmaps=!0,u.needsUpdate=!0,u}function he(e=0,t=0,a=0,o=0){let r=new F(new Uint8Array([e,t,a,o]),1,1);return r.needsUpdate=!0,r}var le=`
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
}`,ce=`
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
${E}${j}${K}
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
}`,$={shadows:!0},Y={matte:[0,0,0],leaf:[0,1,0],glow:[1,0,0],gloss:[0,0,1]},x=class extends P{constructor(t={}){super();let{kind:a="matte",actor:o=!1,cut:r=!1,packed:s=!1,...c}=t;this.kind=a,this.actor=o,this.cut=r,this.packed=s,this.gone={value:0},this.fog=!1,this.setValues(c)}copy(t){super.copy(t);for(let a of["kind","actor","cut","packed"])this[a]=t[a];return this}onBeforeCompile(t){Object.assign(t.uniforms,B,{uGone:this.gone,uKind:{value:new m(...Y[this.kind]||Y.matte,0)}});let a=[this.actor&&"ACTOR",this.cut&&"CUT",this.packed&&"PACKED",this.kind==="flat"&&"FLAT_PAINT",$.shadows&&"SHADOWS"].filter(Boolean).map(o=>`#define ${o}
`).join("");t.vertexShader=a+le,t.fragmentShader=a+ce}customProgramCacheKey(){return[this.kind==="flat",this.actor,this.cut,this.packed,$.shadows].map(Number).join("")}},R=new Map;function de({kind:e="matte",color:t="#ffffff",map:a=null,actor:o=!1,opacity:r=1,vertexColors:s=!1,side:c,alphaTest:u=0}={}){let n=new I(t),f=[e,n.getHexString(),a?.uuid,o,r,s,c,u].join();return R.has(f)||R.set(f,Object.assign(new x({kind:e,color:n,map:a,actor:o,opacity:r,transparent:r<1,vertexColors:s,alphaTest:u,...c?{side:c}:{}}),{shared:!0})),R.get(f)}var fe=e=>e.userData?.kind||(/^(leaf|glow|gloss|flat)/i.exec(e.name||"")||["matte"])[0].toLowerCase();function J(e,t=!1,a=e.vertexColors){if(e instanceof x&&(e.actor===t||!e.shared))return e;let o=e.emissive&&e.emissive.r+e.emissive.g+e.emissive.b>.02&&!/^(leaf|gloss|flat)/i.test(e.name||"");return de({kind:e instanceof x?e.kind:o?"glow":fe(e),color:e.color||"#fff",map:e.map||null,actor:t,vertexColors:!!a,opacity:e.transparent?e.opacity:1,side:e.side===D?D:void 0,alphaTest:e.alphaTest||0})}function ye(e,{actor:t=!0,cast:a=!0}={}){return e.traverse(o=>{if(!o.isMesh||o.userData.painted)return;o.userData.painted=!0;let r=!!o.geometry.attributes.color;o.material=Array.isArray(o.material)?o.material.map(s=>J(s,t,r)):J(o.material,t,r),a&&o.layers.enable(t?2:1)}),e}export{B as a,N as b,E as c,j as d,K as e,pe as f,he as g,x as h,de as i,fe as j,J as k,ye as l};
