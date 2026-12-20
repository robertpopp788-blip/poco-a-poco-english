import { BatchedMesh, Color, Group, Mesh, MeshLambertMaterial, Object3D, SphereGeometry } from "three";

// Farms are derived scenery. Respect all saved furniture, the dock path and the
// cottage first. Keep the rows lined up, shrinking the whole set on small lawns.
export function fieldSites(map, count) {
  if (!count) return [];
  const step = Math.min(1.17, .77 + (map.radius-7)*.049);
  let best = [];
  for (let scale = step; scale > .27; scale *= .91) {
    const w = 3.65*scale, d = 3.23*scale;
    const r = 1.85*scale, def = { r };
    for (const offset of [0,.45,-.48]) {
      const sites = [];
      const nx = Math.ceil(map.radius/w), nz = Math.ceil(map.radius/d);
      for (let j=-nz; j<=nz; j++) for (let i=-nx; i<=nx; i++) {
        const x = (i+.5)*w + Math.sign(i+.5)*.75 + .24;
        const z = (j+offset)*d + .88;
        if (map.allowed(x,z,def)) sites.push({ x, z, scale, r });
      }
      // Start by the front path. Keep the unoccupied space behind the house.
      const distance = p => Math.hypot(p.x-.24, (p.z-1.5)*1.12);
      sites.sort((a,b) => distance(a)-distance(b));
      if (sites.length >= count) return sites.slice(0,count);
      if (sites.length > best.length) best = sites;
    }
  }
  return best;
}

// The counter tucks against the back wall. A furnished room may need a
// different nook. A placed stove also opens the cookbook.
function counterSite(map) {
  for (const scale of [1,.79,.6]) {
    const r = 1.28*scale;
    for (let z=-4.5+r; z<4.5-r; z+=.5) for (let x=5-r; x>-5+r; x-=.5) {
      if (map.allowed(x,z,{r})) return { x,z,scale,r };
    }
  }
}

export function publicFields(view) {
  const out = {};
  for (const def of window.ISLAND_CATALOG?.farms || []) {
    const plots = view?.[def.key];
    if (!Array.isArray(plots)) continue;
    out[def.key] = plots.slice(0,def.maxPlots).map(p =>
      def.crops.some(c => c.id === p?.crop) && ["seed","sprout","growing","ready"].includes(p.stage)
        ? { crop: p.crop, stage: p.stage } : { crop:null, stage:"empty" });
  }
  return out;
}

export function fields({ scene, eco, visit, map, obstacles, load, reduce, entries, api }) {
  const indoor = !!map.rect, engine = window.POCO_CROPS;
  const group = new Group(), transform = new Object3D();
  const material = new MeshLambertMaterial({ vertexColors:true });
  const positions = new Map(), effects = [], homes = [];
  let models, batch, refs, loading, disposed = false;
  let effectGeometry;
  scene.add(group);

  function current() {
    if (indoor) return [{ key:"kitchen" }];
    if (!visit) return engine?.farms().filter(f => f.unlocked) || [];
    const view = publicFields(eco.fields || eco.land?.crops);
    return Object.entries(view).map(([key,plots]) => ({key,plots}));
  }
  function matrix(p) {
    transform.position.set(p.x,p.y,p.z);
    transform.scale.set(p.scale,p.height || p.scale,p.depth || p.scale);
    transform.rotation.y = p.yaw || 0;
    transform.updateMatrix();
    return transform.matrix;
  }
  function clear() {
    for (const home of homes) home.removeFromParent();
    homes.length = 0;
    positions.clear();
    if (batch) { batch.removeFromParent(); batch.dispose(); batch = null; }
  }
  // Build one instanced batch from the distinct meshes in use, including the
  // beds. A single draw on multi-draw GPUs, no separate meshes for seedlings.
  function draw() {
    clear();
    const records = [], geometry = new Map();
    let vertices = 0, indices = 0;
    const register = (name,p) => {
      const g = models.getObjectByName(name)?.geometry;
      if (!g) return;
      if (!geometry.has(g)) {
        geometry.set(g,geometry.size);
        vertices += g.attributes.position.count;
        indices += g.index.count;
      }
      records.push({ ...p, name, gid:geometry.get(g) });
    };
    for (const f of current()) {
      const site = sites.get(f.key);
      if (!site) continue;
      const {x,z,scale} = site;
      const name = indoor ? "kitchen_counter" : "farm_"+f.key;
      const home = models.getObjectByName(name)?.clone();
      if (!home) continue;
      home.position.set(x,0,z);
      home.scale.setScalar(scale);
      home.material = material;
      home.castShadow = home.receiveShadow = true;
      home.userData.farm = f.key;
      group.add(home); homes.push(home);
      if (indoor) continue;
      const pond = f.key==="pond", logs = f.key==="mushrooms";
      const n=f.plots.length, cols = n===4 ? 2 : Math.min(3,n), rows = Math.ceil(n/cols);
      const dz = 1.49/rows;
      f.plots.forEach((plot,i) => {
        const row=Math.floor(i/cols), width=Math.min(cols,n-row*cols);
        const dx=(i%cols-(width-1)/2) * (width===2 ? 1.11 : .877);
        const p = { farm:f.key, plot:plot.id, scale, x:x+dx*scale,
          z:z+(.292 + (row-(rows-1)/2)*dz)*scale, y:.184*scale };
        // Terraces keep low seedlings in the back row visible and tappable.
        const lift = pond ? 0 : (rows-1-row)*.177;
        if (!pond) register(logs ? "bed_log" : "bed_soil",{ ...p, depth:scale*Math.min(1,dz/.78),
          height:scale*(1+lift/(logs ? .326 : .242)), bed:true, wet:plot.watered });
        p.y = ((pond ? .218 : logs ? .467 : .395)+lift)*scale;
        if (plot.id) positions.set(plot.id,p);
        if (plot.crop) {
          const stage = plot.stage==="dead" ? "wilted" : plot.stage;
          const k = plot.stage==="dead" ? .53 : rows===3 ? .79 : .96;
          register("crop_"+plot.crop+"_"+stage,{ ...p, scale:k*scale });
        }
      });
      if (f.sprinkler>1) register("sprinkler"+f.sprinkler, { x:x+1.227*scale,z:z+.56*scale,y:.266*scale,scale,farm:f.key });
    }
    if (!records.length) return;
    batch = new BatchedMesh(records.length,vertices,indices,material);
    batch.name = "farm_plots";
    batch.receiveShadow = true;
    batch.sortObjects = false;
    for (const g of geometry.keys()) batch.addGeometry(g);
    refs = records;
    for (const p of records) {
      p.instance = batch.addInstance(p.gid);
      batch.setMatrixAt(p.instance,matrix(p));
      if (p.wet) batch.setColorAt(p.instance,new Color(.61,.66,.73));
    }
    group.add(batch);
  }

  // Recompute positions only on a layout change, not each time a plant grows.
  const sites = new Map();
  function layout() {
    const list = current();
    sites.clear();
    if (!list.length) { clear(); return; }
    const spots = indoor ? [counterSite(map)] : fieldSites(map,list.length);
    for (const [i,f] of list.entries()) {
      const site = spots[i];
      if (!site) continue;
      sites.set(f.key,site);
      const { x,z,r } = site;
      obstacles.push({x,z,r:r*.78+.22, footprint:r, field:true});
    }
    if (models) return draw();
    if (!loading) loading = load(indoor ? "kitchen.glb" : "farms.glb").then(asset => {
      if (disposed) return;
      models = asset.scene;
      draw();
    }).catch(err => { loading = null; console.warn("Farm art",err); });
  }

  function burst(at, type, name) {
    if (reduce || !at || !models) return;
    const model = name && models.getObjectByName(name);
    const root = new Group();
    root.position.set(at.x,at.y,at.z);
    root.scale.setScalar(at.scale);
    group.add(root);
    if (model) {
      const item = model.clone();
      item.material = material;
      item.scale.setScalar(1.2);
      root.add(item);
    }
    effectGeometry ||= new SphereGeometry(1,7,5);
    const water = type==="water", steam = type==="cook";
    const paint = new MeshLambertMaterial();
    paint.color.set(steam ? "#fff7e4" : water && at.farm!=="pond" ? "#4cbaff" : "#ffe269");
    for (let i=0; i<9; i++) {
      const m = new Mesh(effectGeometry,paint);
      root.add(m);
    }
    effects.push({root,paint,time:0,model,water,steam});
  }
  function tick(t,dt) {
    if (reduce || !group.visible) return;
    for (let i=effects.length-1;i>=0;i--) {
      const fx=effects[i], u=fx.time+=dt;
      if (u>=1) {
        fx.root.removeFromParent(); fx.paint.dispose(); effects.splice(i,1);
        continue;
      }
      fx.root.children.forEach((o,j) => {
        if (fx.model && !j) {
          o.position.y = .32 + 1.31*Math.sin(u*2.36);
          o.rotation.y = u*4;
          o.scale.setScalar(1.6*Math.min(1,4*(1-u)));
          return;
        }
        const a=j*2.4, v=Math.max(0,(u-j*.021)*1.21);
        const r = fx.water ? .34*(1-v) : .51*v;
        o.position.set(r*Math.cos(a), fx.water ? 1-v*v : .3+v*(1.18+.35*Math.sin(j)),r*Math.sin(a));
        o.scale.setScalar((fx.steam ? .105 : .048)*Math.max(0,Math.sin(v*Math.PI)));
        if (fx.water) o.scale.y *= 1.96;
      });
    }
  }
  function change(ev) {
    if (disposed || !group.parent) return;
    if (ev.type==="unlock") {
      for (let i=obstacles.length-1;i>=0;i--) if (obstacles[i].field) obstacles.splice(i,1);
      layout();
    } else if (models) {
      if (ev.type==="harvest") burst(positions.get(ev.plot),ev.type,ev.crop);
      if (ev.type==="water" && batch) {
        for (const [id,p] of positions) if (ev.plot ? ev.plot===id : ev.farm===p.farm) burst(p,ev.type);
        for (const p of refs) if (p.bed && p.farm===ev.farm && (!ev.plot || ev.plot===p.plot)) {
          batch.setColorAt(p.instance,new Color(.61,.66,.73));
        }
      } else {
        draw();
      }
      window.POCO_SHOP?.warning?.(document.querySelector("#isl"));
    }
  }
  const off = visit ? null : indoor ? window.POCO_KITCHEN?.onChange?.(ev => {
    if (ev.type!=="cook" || !homes.length) return;
    const {x,z,scale}=sites.get("kitchen");
    const dish=ev.dish || ev.id;
    burst({x:x+.32*scale,y:1.43*scale,z:z+.08*scale,scale},"cook",
      dish?.startsWith("dish_") ? dish : "dish_"+dish);
  }) : engine?.onChange(change);
  function pick(ray) {
    if (visit) return false;
    if (indoor) {
      const stoves=entries.filter(e => e.def.id==="stove").map(e => e.root);
      if (!window.POCO_KITCHEN?.page || !ray.intersectObjects([...homes,...stoves],true)[0]) return false;
      return kitchen(ray.intersectObjects([...homes,...stoves],true)[0].point);
    }
    const hit = ray.intersectObjects(batch ? [...homes,batch] : homes,false)[0];
    if (!hit) return false;
    const target=hit.object===batch ? refs[hit.batchId] : hit.object.userData;
    return field(target);
  }
  function kitchen(pos) {
    return {key:"kitchen",pos,label:api.two("Cook","Cocinar"),run:()=>window.POCO_KITCHEN.page()};
  }
  function nearby(add) {
    if (visit) return;
    for (const home of homes) add(indoor ? kitchen(home.position) : field(home.userData));
    for (const p of positions.values()) add(field(p));
  }
  function field(target) {
    const pos=target.plot ? positions.get(target.plot) : sites.get(target.farm);
    return {key:target.plot || target.farm, pos, range:2.6, penalty:target.plot ? 0 : .75,
      valid:()=>!!pos && (target.plot ? positions.get(target.plot) : sites.get(target.farm))===pos,
      label:()=>{
        const p=target.plot && engine.plot(target.plot);
        if (p?.ready) return api.two("Harvest","Cosechar");
        if (p?.crop && !p.watered && p.stage!=="dead") return p.kind==="fish" ? api.two("Feed","Alimentar") : api.two("Water","Regar");
        return api.two("Fields","Cultivos");
      },run:()=>tend(target)};
  }
  function tend(target) {
    const plot=target.plot && engine.plot(target.plot);
    if (plot?.ready) {
      const n=engine.harvest(plot.id);
      const produce=engine.produce.find(c => c.id===plot.crop);
      if (n && produce) api.toast("+"+n+" "+api.two(produce.en,produce.es));
    } else if (plot?.crop && !plot.watered && plot.stage!=="dead" && engine.water(plot.id)) {
      api.toast(plot.kind==="fish" ? api.two("Fish fed","Peces alimentados") : api.two("Watered","Regado"));
    } else window.POCO_SHOP?.fields?.(target.farm);
    return true;
  }
  function dispose() {
    disposed=true;
    if (off) off();
    clear();
    material.dispose();
    for (const fx of effects) fx.paint.dispose();
    effectGeometry?.dispose();
  }
  return { layout, tick, pick, nearby, dispose, edit(on) { group.visible=!on; } };
}
