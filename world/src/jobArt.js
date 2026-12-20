import { BoxGeometry, Color, CylinderGeometry, Float32BufferAttribute, Group, Mesh,
  MeshLambertMaterial, SphereGeometry, TorusGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// One vertex-coloured mesh per moving part. All coordinates are local to the pivot.
export function paint(parent, name, draw) {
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
  return tool;
}

// Furniture stays put while the companion takes its tools along.
export function workstation(root, job) {
  if (job === "accountant") return paint(root,"ledger",({box,oval}) => {
    for (const x of [-.37,.37]) box(wood,x,.145,.527,.091,.29,.305);
    box(biscuit,0,.321,.531,1,.089,.494);
    box(teal,0,.397,.54,.64,.081,.388);
    for (const s of [-1,1]) {
      box(paper,s*.147,.445,.54,.28,.03,.344,-.07*s);
      for (let i=0;i<3;i++) box(navy,s*.148,.465,.446+i*.079,.171,.009,.012,-.07*s);
    }
    oval(coral,-.41,.415,.561,.058);
  });
  return paint(root,job+"_station",({tub,loop,oval,box})=>{
    if (job === "well") {
      tub(0x88a8b9,0,.23,.73,.38,.44,.43);
      tub(0x4ccffa,0,.45,.73,.364,.025);
      loop(cream,0,.45,.73,.39,.053,Math.PI/2);
      for (const x of [-.34,.34]) box(wood,x,.72,.73,.062,.6,.062);
      box(coral,0,1.03,.73,.94,.1,.66);
      box(gold,0,1.1,.73,.65,.06,.51);
    } else if (job === "board") {
      box(wood,0,.55,.66,.106,1.1,.11);
      box(biscuit,0,.99,.66,.86,.62,.125);
      for (const side of [-1,1]) {
        box(teal,0,.99,.66+side*.072,.788,.54,.03);
        box(paper,0,.99,.66+side*.106,.43,.466,.043);
        for (let i=0;i<3;i++) box(navy,0,1.084-.082*i,.66+side*.136,.25,.022,.018);
        oval(coral,.102,.852,.66+side*.134,.071,.071,.021);
      }
    } else if (job === "crate") {
      box(wood,0,.17,.69,.75,.31,.5);
      for (const y of [.11,.272]) box(biscuit,0,y,.69,.81,.126,.543);
      for (const x of [-.22,0,.22]) oval(x ? coral : gold,x,.36,.7,.126);
    } else {
      const hot = job === "stove";
      box(hot ? navy : teal,0,.23,.64,.848,.441,.49);
      box(hot ? 0x446175 : biscuit,0,.47,.64,.908,.062,.54);
      for (const x of [-.226,.226]) oval(gold,x,.32,.38,.046);
      if (hot) {
        tub(coral,0,.51,.64,.199,.04);
        loop(gold,0,.551,.64,.155,.029,Math.PI/2);
        box(coral,0,.16,.39,.442,.111,.026);
      } else {
        box(cream,0,.519,.64,.56,.032,.375);
        for (const x of [-.12,0,.12]) oval(x ? coral : 0x8bc544,x,.58,.66,.069);
      }
    }
  });
}

export function workProps(root,job) {
  const parts = {};
  function make(name,draw) {
    const mesh = parts[name] = paint(root,job+"_"+name,draw);
    mesh.visible = mesh.castShadow = false;
    return mesh;
  }
  if (job === "gardener" || job === "farmhand" || job === "fisher") {
    const feed = job === "farmhand";
    make("spray",({oval})=>{
      for (let i=0;i<8;i++) {
        const p=i/8;
        oval(feed ? gold : 0x60dafa,Math.sin(i*4)*.052,.16+1.12*p-1.42*p*p,.81*p,.036,feed ? .036 : .056,.036);
      }
    });
  }
  if (job === "farmhand" || job === "harvester") {
    if (job === "farmhand") make("basket",({tub,loop,oval})=>{
      loop(wood,0,.084,0,.223,.025);
      tub(biscuit,0,0,0,.236,.189,.167);
      tub(wood,0,.089,0,.24,.026);
      for (const x of [-.084,.084]) oval(paper,x,.123,0,.071,.105,.071);
    });
    make("produce",({oval})=>{
      const egg = job==="farmhand";
      oval(egg ? paper : coral,0,0,0,.108,egg ? .15 : .112,.108);
      if (!egg) oval(0x71be31,.038,.107,0,.035,.071,.028,-.83);
    });
  }
  if (job === "fisher") {
    make("line",({tub})=>tub(navy,0,-.5,0,.009,1));
    make("float",({oval,tub})=>{
      oval(coral,0,0,0,.078,.122,.078); tub(paper,0,0,0,.08,.055);
    });
    make("fish",({oval,box})=>{
      oval(0x4ebfd9,0,0,0,.11,.132,.247);
      box(teal,0,0,-.252,.059,.182,.182,0,.785);
      for (const x of [-.078,.078]) oval(ink,x,.027,.119,.022);
      oval(cream,0,-.07,.048,.088,.066,.155);
    });
  }
  if (job === "cook") {
    make("pan",({tub,box})=>{
      tub(navy,0,0,0,.238,.077,.202);
      box(wood,0,-.01,-.307,.062,.053,.324);
    });
    make("pancake",({tub,oval})=>{
      tub(gold,0,0,0,.181,.044); oval(cream,0,.024,0,.056,.016,.056);
    });
    make("steam",({oval})=>{
      for (let i=0;i<4;i++) oval(paper,Math.sin(i*5)*.128,i*.118,0,.046+i*.009);
    });
  }
  if (job === "accountant") make("stamp",({box,oval})=>{
    box(coral,0,0,0,.193,.062,.152);
    oval(wood,0,.102,0,.074,.1,.074);
  });
  if (job === "manager") {
    make("clipboard",({box})=>{
      box(wood,0,0,0,.407,.48,.04); box(paper,0,0,.03,.353,.429,.028);
      box(gold,0,.203,.064,.192,.067,.064);
      for (const y of [-.124,-.072]) box(navy,0,y,.051,.21,.018,.013);
    });
    make("tick",({box})=>{
      box(teal,-.046,.013,0,.048,.112,.028,.78);
      box(teal,.039,.047,0,.048,.21,.028,-.72);
    });
  }
  return parts;
}
