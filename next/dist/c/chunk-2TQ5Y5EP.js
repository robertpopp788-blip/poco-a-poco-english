import{Aa as z,Ad as V,Ua as H,de as A,ed as h,gd as P,n as D,na as U,nd as f,tf as E,ud as F,va as G,ya as I}from"./chunk-D4Z46KIG.js";var i=()=>({value:new P}),B={uTop:i(),uHorizon:i(),uSun:i(),uShade:i(),uBounce:i(),uShallow:i(),uDeep:i(),uSand:i(),uCloud:i(),uDir:i(),uOrb:i(),uNight:{value:0},uMoon:{value:0},uTime:{value:0},uIndoor:{value:0},uFog:{value:new h(30,.014)},uRect:{value:new f(-32,-32,64,64)},uGround:{value:null},uLamps:{value:null},uShadow:{value:null},uShadowM:{value:new F},uShadowT:{value:new h},uCast:{value:null},uCastM:{value:new F},uCastT:{value:new h},uPlayer:{value:new f(0,0,0,0)},uCut:{value:new f(0,0,0,0)},uNoise:{value:null},uGrade:{value:new h(1,1.06)},uFade:{value:1}},M=[-2,14],K=`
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
vec4 finish(vec3 c, float a) { return linearToOutputTexel(vec4(grade(c) * uFade, a)); }
`,j=`
uniform vec4 uRect;
uniform sampler2D uGround, uLamps;
vec2 plan(vec3 w) { return (w.xz - uRect.xy) / uRect.zw; }
float groundY(float g) { return g * ${(M[1]-M[0]).toFixed(1)} + (${M[0].toFixed(1)}); }
`,$=`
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
`;function ve(e=128){let t=new Uint8Array(e*e*2),a=7,r=()=>(a=a*16807%2147483647)/2147483647,o=(n,v)=>{let b=new Float32Array(e*e);for(let d=0,s=n,O=1;d<v;d++,s*=2,O*=.5){let Q=Float32Array.from({length:s*s},r);for(let w=0;w<e;w++)for(let y=0;y<e;y++){let R=y/e*s,W=w/e*s,p=R|0,m=W|0,k=R-p,T=W-m,C=k*k*(3-2*k),L=T*T*(3-2*T),S=(X,Z)=>Q[Z%s*s+X%s];b[w*e+y]+=O*((S(p,m)*(1-C)+S(p+1,m)*C)*(1-L)+(S(p,m+1)*(1-C)+S(p+1,m+1)*C)*L)}}let g=1/0,_=-1/0;for(let d of b)g=Math.min(g,d),_=Math.max(_,d);return b.map(d=>(d-g)/(_-g))},l=o(4,5),c=o(8,3);for(let n=0;n<e*e;n++)t[2*n]=l[n]*255,t[2*n+1]=c[n]*255;let u=new A(t,e,e,H,z);return u.wrapS=u.wrapT=U,u.magFilter=G,u.minFilter=I,u.generateMipmaps=!0,u.needsUpdate=!0,u}function pe(e=0,t=0,a=0,r=0){let o=new A(new Uint8Array([e,t,a,r]),1,1);return o.needsUpdate=!0,o}var le=`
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
}`,se=`
uniform vec3 diffuse, emissive;
uniform float opacity;
uniform vec4 uKind, uPlayer, uCut;
varying vec3 vN, vW;
varying vec4 vFx;
varying float vDepth;
#include <common>
#include <uv_pars_fragment>
#include <color_pars_fragment>
#include <map_pars_fragment>
#include <alphatest_pars_fragment>
${K}${j}${$}
#ifdef CUT
// A round window with a soft, dotted rim between the camera and the player.
float dots(vec2 p) { // ordered 4x4
  vec2 a = floor(mod(p, 4.)), b = floor(a * .5); a -= 2. * b;
  float x = mod(a.x + a.y, 2.) * 2. + a.y, y = mod(b.x + b.y, 2.) * 2. + b.y;
  return (x * 4. + y + .5) / 16.;
}
#endif
void main() {
  #ifdef CUT
    if (uCut.w > 0. && vDepth < uCut.w && (vFx.w > .5 || vW.y > uPlayer.y + 1.5)) {
      float d = length((gl_FragCoord.xy - uCut.xy) * vec2(1., .82)) / uCut.z;
      if (smoothstep(.62, 1.05, d) + .02 < dots(gl_FragCoord.xy) + smoothstep(uCut.w * .955, uCut.w, vDepth)) if (d < 1.05) discard;
    }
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
  vec3 c = base * light;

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
}`,q={shadows:!0},Y={matte:[0,0,0],leaf:[0,1,0],glow:[1,0,0],gloss:[0,0,1]},x=class extends E{constructor(t={}){super();let{kind:a="matte",actor:r=!1,cut:o=!1,packed:l=!1,...c}=t;this.kind=a,this.actor=r,this.cut=o,this.packed=l,this.fog=!1,this.setValues(c)}copy(t){super.copy(t);for(let a of["kind","actor","cut","packed"])this[a]=t[a];return this}onBeforeCompile(t){Object.assign(t.uniforms,B,{uKind:{value:new f(...Y[this.kind]||Y.matte,0)}});let a=[this.actor&&"ACTOR",this.cut&&"CUT",this.packed&&"PACKED",this.kind==="flat"&&"FLAT_PAINT",q.shadows&&"SHADOWS"].filter(Boolean).map(r=>`#define ${r}
`).join("");t.vertexShader=a+le,t.fragmentShader=a+se}customProgramCacheKey(){return[this.kind==="flat",this.actor,this.cut,this.packed,q.shadows].map(Number).join("")}},N=new Map;function ce({kind:e="matte",color:t="#ffffff",map:a=null,actor:r=!1,opacity:o=1,vertexColors:l=!1,side:c,alphaTest:u=0}={}){let n=new V(t),v=[e,n.getHexString(),a?.uuid,r,o,l,c,u].join();return N.has(v)||N.set(v,Object.assign(new x({kind:e,color:n,map:a,actor:r,opacity:o,transparent:o<1,vertexColors:l,alphaTest:u,...c?{side:c}:{}}),{shared:!0})),N.get(v)}var de=e=>e.userData?.kind||(/^(leaf|glow|gloss|flat)/i.exec(e.name||"")||["matte"])[0].toLowerCase();function J(e,t=!1,a=e.vertexColors){if(e instanceof x&&(e.actor===t||!e.shared))return e;let r=e.emissive&&e.emissive.r+e.emissive.g+e.emissive.b>.02&&!/^(leaf|gloss|flat)/i.test(e.name||"");return ce({kind:e instanceof x?e.kind:r?"glow":de(e),color:e.color||"#fff",map:e.map||null,actor:t,vertexColors:!!a,opacity:e.transparent?e.opacity:1,side:e.side===D?D:void 0,alphaTest:e.alphaTest||0})}function we(e,{actor:t=!0,cast:a=!0}={}){return e.traverse(r=>{if(!r.isMesh||r.userData.painted)return;r.userData.painted=!0;let o=!!r.geometry.attributes.color;r.material=Array.isArray(r.material)?r.material.map(l=>J(l,t,o)):J(r.material,t,o),a&&r.layers.enable(t?2:1)}),e}export{B as a,M as b,K as c,j as d,$ as e,ve as f,pe as g,x as h,ce as i,de as j,J as k,we as l};
