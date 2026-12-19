import { BufferGeometry, Float32BufferAttribute, Mesh, ShaderMaterial, Vector2 } from "three";

// One translucent draw. Light pools sit on the ground. Bulbs and fireflies
// are depth-tested billboards, and the sky fades in above the distant roofs.
export function nightSky(style, layout, radius, tide, dark) {
  const pos = [], data = [], uv = [], indices = [];
  function quad(type, x, y, z, size, seed = 0) {
    const v = pos.length / 3;
    for (let i = 0; i < 4; i++) {
      pos.push(x, y, z);
      data.push(type, size, seed);
      uv.push(i === 0 || i === 3 ? -1 : 1, i < 2 ? -1 : 1);
    }
    indices.push(v,v+1,v+2,v,v+2,v+3);
  }
  // The same post locations and catenaries as the Blender village builders.
  const posts = style === "en" ? [[-4.6,1.52],[4.36,1.28],[-2.2,12],[2.2,12],[4,-25],[0,-25],[2.34,-7],[-2.34,-7],[-1,-16]] :
    style === "geo" ? [[-5.24,-2.39],[5.33,-2.45],[-5.81,4.25],[4.26,6.31],[-10,7.58],[-15,6.29],
      [-7.29,17.82],[4.96,12.07],[4.46,19.89],[19.9,8.13],[-7.32,-11],[-11.46,-18.24],[-3,-22.07],[8.11,-9.31],[8.41,-17]] : [];
  for (const [x,y] of posts) {
    quad(0,x,style === "en" ? 2.07 : 2.47,-y,1.01);
    quad(1,x,.095,-y,1.95);
  }
  for (const x of [1.05,2.95]) quad(0,x,.92,layout.dock[0][1],.68);
  if (style === "home") {
    for (const x of [-1.06,1.06]) quad(0,x,1.2,-2.12,1.02);
    quad(1,0,.105,-1.6,2.1);
  }
  function string(x,y,dx,dy,n,height) {
    for (let i=0;i<=n;i++) {
      const u=i/n;
      quad(2,x+dx*u,height(u),-y-dy*u,.38,i);
    }
  }
  if (style === "es") {
    const papel = (x,y,a,b) => string(x,y,a-x,b-y,Math.round(Math.hypot(a-x,b-y)/.96),u=>4-3.45*u*(1-u));
    papel(-3.68,5.41,3.68,5.41);
    for (const s of [-1,1]) {
      papel(s*5.55,5.96,s*13.18,6.6);
      papel(s*4.52,-5.66,s*11.74,-6.12);
      papel(s*12.5,.83,s*19.2,-.6);
      papel(s*4.6,-12.28,s*9.65,-12.97);
    }
  } else if (style === "en") {
    for (const [x,y] of [[0,5.6],[0,13],[2,-21],[-14,-5],[14,-5]])
      string(x-2.46,y,4.92,0,11,u=>3.15+.73*(2*u-1)**2);
  } else if (style === "geo") {
    for (const [x,y,a,w] of [[-5.36,5.61,.76,4.54],[7.5,9.93,Math.PI/2,4.46],[2,-17.91,0,5.76],[22.16,.12,Math.PI/2,3.67],[-17.7,2.42,0,5.46]]) {
      const dx=w*Math.cos(a), dy=w*Math.sin(a);
      string(x-dx/2,y-dy/2,dx,dy,Math.round(w/.59),u=>3.57-.626*Math.sin(Math.PI*u));
    }
  }
  // A few nearby fireflies even on the large islands. The rest follow the coast.
  for (let i=0;i<Math.ceil(radius*4);i++) {
    const a=i*2.4, r=2.3+(radius-2.7)*(i%31)/31;
    quad(3,r*Math.cos(a),.62+.38*Math.sin(i),r*Math.sin(a),.172,i*1.9);
  }
  quad(4,0,0,0,0);
  for (let i=0;i<39;i++) quad(5,(i*.618)%1,(i*17%39)/39*.172,0,i%5===0?4:1.75,i);
  quad(6,.78,.122,0,39);
  const geometry = new BufferGeometry();
  geometry.setAttribute("position",new Float32BufferAttribute(pos,3));
  geometry.setAttribute("uv",new Float32BufferAttribute(uv,2));
  geometry.setAttribute("fx",new Float32BufferAttribute(data,3));
  geometry.setIndex(indices);
  const uniforms = { tide, dark, viewport:{value:new Vector2()}, warmth:{value:0}, morning:{value:0}, indoors:{value:0} };
  const material = new ShaderMaterial({
    transparent:true, depthWrite:false, uniforms,
    vertexShader: `
      attribute vec3 fx;
      uniform float tide, dark, indoors;
      uniform vec2 viewport;
      varying vec2 p;
      varying float mode, pulse;
      void main() {
        mode=fx.x;
        p=uv;
        float seed=fx.z;
        pulse=.78+.22*sin(tide*1.7+seed);
        if (mode<3.5) {
          vec3 a=position;
          if(mode>2.5) {
            a+=vec3(.61*sin(tide*.61+seed),.31*cos(tide*1.27+seed),.47*cos(tide*.67+seed));
            pulse=pow(.5+.5*sin(2.*tide+seed),2.);
          }
          bool pool=mode==1.;
          if(pool) a.xz+=uv*fx.y;
          vec4 v=modelViewMatrix*vec4(a,1.);
          if(!pool) { v.xy+=uv*fx.y; v.z+=mode<.5?.34:.07; }
          gl_Position=projectionMatrix*v;
          if(indoors>.5 || dark<.015 || v.z < -57.) gl_Position=vec4(2.,2.,2.,1.);
        } else if(mode<4.5) {
          gl_Position=vec4(uv.x,.76+.24*uv.y,-.99,1.);
        } else {
          vec2 c=position.xy;
          if(mode>5.5) c.y=max(c.y, min(.29, 95./viewport.y));
          vec2 xy=vec2(c.x,1.-c.y)*2.-1.+uv*fx.y*2./viewport;
          gl_Position=vec4(xy,-.99,1.);
        }
      }`,
    fragmentShader: `
      uniform float dark, warmth, morning;
      varying vec2 p;
      varying float mode, pulse;
      void main() {
        float d=length(p), a=max(0.,1.-d);
        vec3 gold=vec3(1.,.69,.24);
        vec3 col=gold;
        float opacity=dark;
        if (mode<3.5) {
          if(mode==1.) opacity*=.52*a*a;
          else {
            float core=1.-smoothstep(.116,.22,d);
            col=mix(mode>2.5?vec3(.78,1.,.3):gold,vec3(1.,.99,.75),core);
            opacity*=(core+.74*a*a)*(mode<.5 ? 1. : pulse);
          }
        } else if(mode<4.5) {
          vec3 horizon=mix(vec3(1.,.44,.21),vec3(1.,.64,.76),morning);
          col=mix(horizon,vec3(.06,.057,.23),dark*(1.-warmth*.67));
          opacity=(.83*dark+.36*warmth)*pow(.5+.5*p.y,1.65);
        } else if(mode<5.5) {
          col=vec3(1.,.96,.81);
          opacity*=dark*pulse*(1.-smoothstep(.27,.94,abs(p.x)+abs(p.y)));
        } else {
          float shape=(1.-smoothstep(.392,.419,d))*smoothstep(.36,.39,length(p-vec2(.16,.13)));
          float moon=smoothstep(.56,.99,dark);
          float disk=1.-smoothstep(.334,.364,d);
          col=mix(vec3(1.,.72,.27),vec3(.9,.8,1.),moon);
          col=mix(col,vec3(1.,.96,.72),mix(disk,shape,moon));
          opacity=warmth*(1.-smoothstep(.29,.66,dark))*(disk+.82*a*a)+moon*(shape+.34*a*a);
        }
        gl_FragColor=vec4(col,clamp(opacity,0.,1.));
      }`
  });
  const mesh = new Mesh(geometry,material);
  mesh.name="evening";
  mesh.frustumCulled=false;
  mesh.renderOrder=2;
  return mesh;
}
