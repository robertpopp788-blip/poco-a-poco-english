import {
  CanvasTexture, DoubleSide, DynamicDrawUsage, Float32BufferAttribute,
  InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial
} from "three";

// Paint once at load. Each 64px cell leaves a gutter so the mip levels stay clean.
function paint() {
  const canvas = document.createElement("canvas");
  canvas.width = 512; canvas.height = 256;
  const c = canvas.getContext("2d"), cells = {};
  const ink = "#3e3249", milk = "#fff9de", gold = "#ffb433", pink = "#ff6482";
  function cell(name) {
    const i = cells[name] = Object.keys(cells).length;
    c.setTransform(.9,0,0,.9,(i%8)*64+3,Math.floor(i/8)*64+3);
  }
  function oval(color,x,y,w,h=w,r=0) {
    c.fillStyle=color; c.beginPath(); c.ellipse(x,y,w,h,r,0,Math.PI*2); c.fill();
  }
  function shape(color,path) { c.fillStyle=color; c.fill(new Path2D(path)); }
  function eye(x,y) { oval(ink,x,y,3,3.7); oval("white",x+.7,y-1,1); }
  cell("rock");
  shape("#776686","M3 46L10 26 25 14 44 15 58 29 62 46 48 54 17 54Z");
  shape("#a49bb9","M3 46L10 26 25 14 44 15 58 29 49 44 20 49Z");
  shape("#e2d8dc","M10 26L25 14 44 15 51 22 32 31Z");
  shape("#c6bdcf","M10 26L32 31 20 49 3 46Z");
  oval("#eee6e5",37,34,3,2); oval("#eee6e5",42,30,2,1.5);
  cell("crab");
  for (const s of [-1,1]) {
    c.save(); c.translate(32,32); c.scale(s,1);
    for (let i=0;i<3;i++) oval("#b84245",16+i*3,17-i*4,6,2,.7);
    oval("#d9463d",21,3,3,10,-.56);
    shape("#ff653c","M15 -5Q9 -16 16 -22L21 -12L26 -22Q36 -8 24 -3Z");
    c.restore();
  }
  oval("#fa683c",32,39,19,13); oval("#ff9b58",32,41,14,8);
  for(const x of [24,40]) { oval(milk,x,28,6,7); eye(x,27); }
  oval(ink,32,39,3,1.6);
  cell("shell");
  for(let i=-3;i<=3;i++) {
    c.save(); c.translate(32,50); c.rotate(i*.32);
    oval(i%2 ? "#f28785" : "#ffaf90",0,-20,9,22);
    oval("#ffe2b4",0,-24,4,15); c.restore();
  }
  oval(milk,32,51,11,5);
  cell("bug");
  oval(ink,32,23,14,13); oval(ink,32,39,21,18);
  for (const s of [-1,1]) {
    oval("#ff5149",32+10*s,39,9,16,s*.2);
    oval(ink,32+11*s,34,3); oval(ink,32+8*s,45,3);
    oval(milk,32+6*s,19,3);
  }
  cell("fruit");
  oval("#ab573e",32,16,2.8,10,.2);
  oval("#399a5a",41,11,11,5,-.42);
  oval("#e54d53",32,37,22,21); oval("#ff8152",30,33,20,16); oval("#ffdf9c",22,28,6,3,-.7);
  cell("coconut");
  oval("#703f32",32,35,24); oval("#b26b40",30,31,21); oval("#d88c52",27,27,16);
  for (const x of [22,33,28]) oval("#633934",x,x===28?30:21,3.7);
  cell("bird");
  shape("#725fa0","M5 30L22 35 13 48Z");
  oval("#5c83ba",29,38,18,13,-.25); oval(milk,35,41,13,9);
  oval("#68a7cf",41,27,13); eye(45,25);
  shape(gold,"M52 26L62 31 51 34Z");
  cell("gull");
  shape("#5a698b","M6 37L23 39 12 49Z");
  for (const x of [25,36]) oval("#ea7841",x,53,3,6);
  oval("#fffaf2",31,39,18,14); oval("white",41,27,13); eye(44,25);
  shape(gold,"M52 26L63 31 51 34Z");
  cell("wing");
  shape("#596d92","M54 47Q21 54 4 13L39 21Q60 24 54 47Z");
  shape("#b6cedf","M54 45Q29 53 13 20L39 21Q60 24 54 45Z");
  cell("butterfly");
  for(const s of [-1,1]) {
    c.save(); c.translate(32,32); c.scale(s,1);
    oval("#793f73",14,-6,11,21,-.8); oval("#993e72",12,11,11,12,.3);
    oval("#ff9a38",13,-6,8,16,-.8); oval("#ff6591",10,10,8,9);
    oval(milk,19,-12,3); oval("#ffdf7c",13,12,4); c.restore();
  }
  oval(ink,32,33,3,14);
  cell("fish");
  shape("#ed7161","M21 33L2 17 5 32 2 50Z");
  oval("#1986bc",36,32,23,14); oval("#64dce2",36,35,22,10);
  oval(milk,38,40,15,5); eye(48,29);
  shape("#ef8156","M34 29L22 37 36 38Z");
  cell("grass");
  shape("#278760","M28 60Q24 36 4 19Q28 26 32 45Q28 18 41 4L38 51Q44 30 60 25L43 59Z");
  shape("#7dcf5b","M29 60L15 32 35 51 48 37 37 60Z");
  for(const [name,col] of [["daisy",milk],["blossom","#ff95bb"]]) {
    cell(name);
    for(let j=0;j<6;j++) {
      const a=j*Math.PI/3;
      oval(col,32+15*Math.cos(a),32+15*Math.sin(a),13,9,a);
    }
    oval("#ec8433",32,33,11); oval("#ffdc4d",32,30,9);
  }
  for(const [name,col] of [["leaf","#85bf4e"],["autumn","#f27637"],["petal","#ffb1d6"]]) {
    cell(name);
    shape(col,"M9 54Q6 10 55 10Q58 55 9 54Z");
    shape("#fff7acaa","M9 54L45 20 21 49Z");
  }
  cell("print"); oval("#b27753",32,47,13,11); oval("#b27753",32,24,16,17);
  cell("drop"); oval("#c8f5ff",32,32,7,28);
  cell("pool"); oval("#84cef2",32,32,30,26); oval("#cbf6ff",32,30,28,23);
  oval("#87d7f6",33,31,24,21); oval("white",20,22,7,3,-.6);
  cell("ripple");
  c.strokeStyle="#f0ffff"; c.lineWidth=4; c.beginPath(); c.arc(32,32,28,0,Math.PI*2); c.stroke();
  cell("rainbow");
  c.lineWidth=2.3;
  for(const [i,color] of ["#ff6578","#ffac4d","#ffea6a","#8beb92","#8aeaff","#a596ff"].entries()) {
    c.strokeStyle=color; c.beginPath(); c.arc(32,46,30-i*2,Math.PI,Math.PI*2); c.stroke();
  }
  cell("bulb");
  oval("#ffdb6244",32,32,31); oval("#ffb94499",32,32,21); oval("#fff5b5",32,32,13);
  cell("shade"); oval("#463649",32,32,27,21);
  return { cells, atlas:new CanvasTexture(canvas) };
}

export function natureBatch(root) {
  const { cells, atlas } = paint();
  const g = new InstancedBufferGeometry();
  g.setIndex([0,1,2,2,3,0]);
  g.setAttribute("position",new Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
  const capacity = 512;
  function data(name) {
    const a = new InstancedBufferAttribute(new Float32Array(capacity*4),4);
    g.setAttribute(name,a.setUsage(DynamicDrawUsage));
    return a;
  }
  const origin=data("origin"), frame=data("frame");
  const uniforms = { atlas:{value:atlas}, night:{value:0} };
  const mat = new ShaderMaterial({
    transparent:true, depthWrite:false, side:DoubleSide, uniforms,
    vertexShader:`
      attribute vec4 origin, frame;
      uniform float night;
      varying vec2 st;
      varying vec4 tint;
      void main(){
        float c=cos(frame.z), s=sin(frame.z);
        vec2 v=mat2(c,s,-s,c)*(position.xy*frame.xy*.5);
        vec4 point=modelViewMatrix*vec4(origin.xyz,1.);
        if(frame.w<0.) point+=modelViewMatrix*vec4(v.x,0.,v.y,0.);
        else point.xy+=v;
        gl_Position=projectionMatrix*point;
        float i=abs(frame.w)-1.;
        st=(vec2(mod(i,8.),3.-floor(i/8.))+.5+.48*position.xy)/vec2(8.,4.);
        tint=vec4(mix(vec3(1.),vec3(.48,.54,.8),night*step(origin.w,1.)),min(1.,origin.w));
      }`,
    fragmentShader:`
      uniform sampler2D atlas;
      varying vec2 st;
      varying vec4 tint;
      void main(){gl_FragColor=texture2D(atlas,st)*tint;}`
  });
  mat.forceSinglePass=true;
  const mesh = new Mesh(g,mat);
  mesh.name="nature";
  mesh.frustumCulled=false;
  mesh.renderOrder=1;
  root.add(mesh);
  let n=0;
  function draw(name,x,y,z,w,h=w,angle=0,alpha=1,ground=false) {
    if (n>=capacity || alpha<=0) return;
    origin.setXYZW(n,x,y,z,alpha);
    frame.setXYZW(n++,w,h,angle,(cells[name]+1)*(ground?-1:1));
  }
  function flush(dark) {
    uniforms.night.value=dark;
    g.instanceCount=n;
    for (const a of [origin,frame]) {
      a.clearUpdateRanges();
      if (n) a.addUpdateRange(0,n*4);
      a.needsUpdate=true;
    }
    n=0;
  }
  return { mesh, draw, flush, dispose(){
    mesh.removeFromParent(); g.dispose(); mat.dispose(); atlas.dispose();
  }};
}
