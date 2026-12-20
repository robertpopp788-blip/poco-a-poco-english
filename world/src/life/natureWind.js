import { Vector3 } from "three";

// The villages bake foliage and cloth into neighbourhoods. Keep those draws
// intact and chain the glass shader from daylight.js on the instance material.
const cloth = {
  en: `
    vec2 p=position.xz;
    bool row=(abs(p.x)<2.4 && (abs(p.y+5.6)<.03 || abs(p.y+13.)<.03))
      || (abs(p.x-2.)<2.4 && abs(p.y-21.)<.03)
      || (abs(abs(p.x)-14.)<2.4 && abs(p.y-5.)<.03);
    if(row) flutter=clamp((3.15+.73*pow(abs(mod(p.x+2.46-(p.y>15.?2.:p.y>0.?sign(p.x)*14.:0.),4.92)-2.46)/2.46,2.)-position.y)*2.,0.,1.);`,
  es: `
    // Only the cut-paper batch uses this material. Keep its cord fixed.
    vec2 p=position.xz;
    float x=abs(p.x);
    float u=p.y>10.?(x-4.6)/5.05:p.y>5.?(x-4.52)/7.22:p.y>-3.?(x-12.5)/6.7:x<4.?(p.x+3.68)/7.36:(x-5.55)/7.63;
    flutter=clamp((4.-3.45*u*(1.-u)-position.y)*1.4,0.,1.);`,
  geo: `
    vec2 p=position.xz;
    if(p.y>22. && abs(mod(p.y-22.83+1.18,2.36)-1.18)<.18) {
      float u=p.x-(p.x>2.?4.63:-.63);
      if(u>0. && u<1.28 && position.y>2.66) flutter=u*.7;
    }
    // The pennant tips hang 8 cm in front of each cord.
    vec2 q=p-vec2(-5.36,-5.61);
    if((abs(dot(q,vec2(.689,.725))-.08)<.014 && length(q)<2.27)
      || (abs(p.x-7.58)<.014 && abs(p.y+9.93)<2.23)
      || (abs(p.y-17.99)<.014 && abs(p.x-2.)<2.88)
      || (abs(p.x-22.24)<.014 && abs(p.y+.12)<1.84)
      || (abs(p.y+2.34)<.014 && abs(p.x+17.7)<2.73)) flutter=1.;`
};

export function breeze(ctx) {
  const pulse = { value:new Vector3() }, air = { value:new Vector3() };
  const copies = new Map(), restore = [];
  for (const node of ctx.world.children) {
    if (ctx.reduce || !node.isMesh || !node.name.startsWith("chunk_")) continue;
    const { island } = ctx, base = node.material;
    const fabric = island==="en" || /^(chunk_papel|chunk_gardens|chunk_harbour)$/.test(node.name);
    if (!fabric && (island==="es" && !/^chunk_(playa|arboleda)/.test(node.name) || node.name==="chunk_highlands")) continue;
    const key = base.id+"-"+fabric;
    if (!copies.has(key)) {
      const material = base.clone();
      material.customProgramCacheKey = () => base.customProgramCacheKey()+island+fabric;
      material.onBeforeCompile = (shader,r) => {
        base.onBeforeCompile(shader,r);
        shader.uniforms.shakeTree=pulse;
        shader.uniforms.breeze=air;
        shader.vertexShader="uniform vec3 shakeTree, breeze;\n"+shader.vertexShader.replace("#include <begin_vertex>",`
          #include <begin_vertex>
          if(shakeTree.z!=0. && position.y>.38) {
            vec2 offset=position.xz-shakeTree.xy;
            transformed.x+=shakeTree.z*min(1.,position.y*.42)*(1.-smoothstep(2.3,4.65,dot(offset,offset)));
          }
          ${fabric ? `if(position.y>2.27 && position.y<4.03) {
            float flutter=0.;
            ${cloth[island]}
            if(flutter>0.) {
              float wave=flutter*breeze.y*sin(breeze.x*4.3+position.x*1.9+position.z);
              transformed.z+=wave;
              transformed.x+=wave*.5;
              transformed.y+=wave*wave;
            }
          }` : ""}`);
      };
      copies.set(key,material);
    }
    node.material=copies.get(key);
    restore.push(()=>{node.material=base;});
  }
  return {
    tick(t,gust,tree,amount) {
      air.value.set(t,gust,0);
      pulse.value.set(tree?.x || 0,tree?.z || 0,amount);
    },
    dispose() {
      for (const undo of restore) undo();
      for (const m of copies.values()) m.dispose();
    }
  };
}
