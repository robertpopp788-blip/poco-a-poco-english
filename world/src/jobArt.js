import { BoxGeometry, Color, CylinderGeometry, Float32BufferAttribute, Group, Mesh,
  MeshLambertMaterial, SphereGeometry, TorusGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// One vertex-coloured mesh per moving part. All coordinates are local to the pivot.
function paint(parent, name, draw) {
  const parts = [];
  function add(g, color, x, y, z, tilt = 0, pitch = 0) {
    g.rotateX(pitch).rotateZ(tilt).translate(x,y,z);
    g.deleteAttribute("uv");
    const rgb = new Color(color), count = g.attributes.position.count;
    const colors = new Float32BufferAttribute(new Float32Array(3*count), 3);
    for (let i = 0; i < count; i++) colors.setXYZ(i,rgb.r,rgb.g,rgb.b);
    g.setAttribute("color",colors);
    parts.push(g);
  }
  draw({
    oval: (c,x,y,z,w,h=w,d=w,a=0) => add(new SphereGeometry(1,w>.28 ? 18 : 10,10).scale(w,h,d),c,x,y,z,a),
    box: (c,x,y,z,w,h,d,a,b) => add(new BoxGeometry(w,h,d),c,x,y,z,a,b),
    tub: (c,x,y,z,r,h,base=r,a,b) => add(new CylinderGeometry(r,base,h,16),c,x,y,z,a,b),
    loop: (c,x,y,z,r,t,b) => add(new TorusGeometry(r,t,6,20),c,x,y,z,0,b)
  });
  const mesh = new Mesh(mergeGeometries(parts), new MeshLambertMaterial({vertexColors:true}));
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.name = name;
  mesh.userData.jobArt = true;
  parent.add(mesh);
  return mesh;
}

const ink = 0x352038, cream = 0xffefd1, fur = 0xbe673a, biscuit = 0xffb865;
const gold = 0xffb92e, teal = 0x118584, navy = 0x173655, coral = 0xf45550;
const wood = 0x99512e, mint = 0x65dfc3, paper = 0xfff9e9;

// A river otter with a double-breasted coat, brass spectacles and a sealed bill.
export function collector() {
  const root = new Group();
  root.name = "tax_collector";
  const body = paint(root, "collector_coat", ({oval,tub,loop,box}) => {
    oval(fur,0,.31,-.45,.18,.16,.53);
    oval(teal,0,.57,0,.46,.52,.385);
    tub(navy,0,.29,0,.394,.064,.38);
    oval(cream,0,.8,.28,.18,.23,.095);
    oval(coral,0,.7,.37,.062,.12,.036);
    for (const s of [-1,1]) {
      oval(wood,s*.2,.124,.052,.162,.129,.21);
      oval(teal,s*.415,.585,0,.145,.272,.16,s*.34);
      oval(fur,s*.49,.42,.065,.119,.135,.13);
      for (const y of [.41,.555]) oval(gold,s*.107,y,.37,.036);
      oval(fur,s*.52,1.55,0,.178,.186,.12);
      oval(biscuit,s*.54,1.57,.094,.106,.11,.042);
    }
    oval(fur,0,1.29,0,.65,.565,.535);
    oval(biscuit,0,1.15,.118,.63,.38,.45);
    for (const s of [-1,1]) {
      oval(0xff8769,s*.418,1.15,.446,.105,.054,.028);
      oval(ink,s*.261,1.315,.504,.053,.078,.04);
      oval(paper,s*.245,1.345,.539,.019);
      loop(navy,s*.239,1.308,.534,.175,.023);
      oval(cream,s*.099,1.105,.521,.157,.114,.113);
      for (const dy of [0,.064]) box(ink,s*.465,1.097-dy,.478,.18,.014,.013,s*(.11-dy*5));
    }
    box(navy,0,1.32,.548,.128,.035,.028);
    oval(ink,0,1.17,.604,.093,.058,.059);
    // Peaked cap with a sunburst pin.
    tub(navy,0,1.725,0,.49,.139,.445);
    oval(teal,0,1.84,-.023,.567,.182,.512);
    oval(navy,0,1.714,.362,.438,.047,.24);
    oval(gold,0,1.845,.493,.103,.103,.032);
    box(cream,0,1.845,.526,.085,.085,.014,.785);
  });
  const bill = paint(body,"sealed_bill",({box,oval}) => {
    box(cream,0,0,0,.42,.32,.045);
    box(paper,0,.043,.024,.42,.224,.012);
    box(coral,0,0,.039,.423,.045,.011);
    oval(coral,0,0,.05,.072,.072,.021);
    oval(gold,0,0,.071,.034,.034,.012);
    oval(fur,.013,-.124,-.026,.106,.077,.093);
  });
  bill.position.set(.455,.57,.362);
  return {root,body,bill};
}

export function equipment(root, job) {
  const tool = paint(root,job+"_tool",({oval,loop,box,tub}) => {
    if (job === "gardener") {
      loop(teal,-.172,.045,0,.127,.036);
      tub(mint,0,0,0,.153,.278,.173);
      tub(teal,0,.143,0,.162,.033);
      tub(teal,.249,.047,0,.034,.343,.063,-.99);
      tub(gold,.4,.151,0,.087,.066,.041,-.99);
      oval(paper,0,0,.164,.059,.058,.013);
    } else if (job === "farmhand") {
      box(wood,-.196,0,0,.37,.062,.073);
      tub(coral,.073,.009,0,.163,.141,.115);
      for (let i=0;i<7;i++) oval(gold,.073+.091*Math.sin(i),.091,.087*Math.cos(i),.042);
      oval(biscuit,.073,.119,0,.068);
    } else if (job === "harvester") {
      loop(wood,0,.067,0,.225,.023);
      tub(biscuit,0,0,0,.252,.217,.192);
      for (const y of [-.055,.04,.106]) tub(wood,0,y,0,.23+y*.31,.025);
      for (const s of [-1,0,1]) {
        oval(s===0 ? gold : coral,s*.134,s ? .15 : .18,s ? 0 : .087,.098);
        oval(0x5db439,s*.134+.033,s ? .248 : .28,.045,.03,.065,.024,-.77);
      }
    } else if (job === "fisher") {
      tub(wood,0,.397,.53,.021,1.88,.046,0,.928);
      tub(gold,0,.079,.103,.047,.17,.05,0,.928);
      oval(teal,.044,.037,.081,.071);
      tub(navy,0,-.323,1.28,.008,2.58);
      oval(coral,0,-1.555,1.28,.078,.122,.078);
      tub(paper,0,-1.563,1.28,.08,.055);
    } else if (job === "accountant") {
      // Brass pen
      tub(navy,0,.12,0,.027,.32,.029,-.42);
      tub(gold,.07,-.039,0,.032,.076,.002,-.42);
      oval(gold,-.065,.27,0,.036);
    } else if (job === "cook") {
      oval(coral,0,0,0,.284,.25,.068);
      box(paper,0,.078,.047,.336,.286,.051);
      oval(coral,0,.065,.076,.06,.06,.018);
      box(gold,0,-.085,.067,.217,.079,.022);
      tub(wood,.31,.149,.034,.023,.34,.026,-.31);
      oval(biscuit,.377,.363,.034,.085,.116,.051,-.31);
    }
  });
  if (job === "gardener") paint(tool,"water_drops",({oval}) => {
    for (const x of [.496,.548,.623]) oval(0x65d9ff,x,.45-x,.006,.028,.046,.031,-.71);
  });
  if (job === "accountant") paint(root,"ledger",({box,oval}) => {
    for (const x of [-.37,.37]) box(wood,x,.145,.527,.091,.29,.305);
    box(biscuit,0,.321,.531,1,.089,.494);
    box(teal,0,.397,.54,.64,.081,.388);
    for (const s of [-1,1]) {
      box(paper,s*.147,.445,.54,.28,.03,.344,-.07*s);
      for (let i=0;i<3;i++) box(navy,s*.148,.465,.446+i*.079,.171,.009,.012,-.07*s);
    }
    oval(coral,-.41,.415,.561,.058);
  });
  return tool;
}
