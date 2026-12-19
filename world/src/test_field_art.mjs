// Check all node and portrait names and fit every farm on each land tier.
import { readFile } from "node:fs/promises";
import { strict as assert } from "node:assert";
import { fields, fieldSites, publicFields } from "./fields.js";
import { terrain } from "./terrain.js";
import { Group } from "three";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

globalThis.window=globalThis;
await import(pathToFileURL(resolve(process.env.CROPS_DIR || ".", "world/catalog.js")));
const { farms } = ISLAND_CATALOG;
assert.equal(farms.length,10);
const layout=JSON.parse(await readFile("world/layout_home.json","utf8"));
const stages=["seed","sprout","growing","ready","wilted"];
const crops=farms.flatMap(f=>f.crops.map(c=>c.id));
assert.equal(new Set(crops).size,29);
const art=async file=>{
  const bytes=await readFile("world/"+file+".glb");
  const json=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)));
  const nodes=new Set(json.nodes.map(n=>n.name));
  assert.ok(json.meshes.every(m=>m.primitives.length===1 && m.primitives[0].attributes.COLOR_0!=null));
  return nodes;
};
const fieldArt=await art("farms"), kitchenArt=await art("kitchen");
for(const name of [...farms.map(f=>"farm_"+f.key), ...crops,...crops.flatMap(c=>stages.map(s=>"crop_"+c+"_"+s)),"sprinkler3","sprinkler7"]) {
  assert.ok(fieldArt.has(name),name);
}
assert.equal(kitchenArt.size,21);
assert.ok(kitchenArt.has("kitchen_counter"));
for(const name of [...fieldArt,...kitchenArt]) {
  if (name.startsWith("bed_")) continue;
  const file=await readFile("art/items/"+name+".png");
  assert.equal(file.readUInt32BE(16),128,name);
  assert.equal(file.readUInt32BE(20),128,name);
  assert.equal(file[25],3,name+" palette");
}
for(const tier of layout.tiers) {
  const obstacles=tier.colliders.map(([x,z,r])=>({x,z,r:r+.3}));
  const map=terrain(layout,obstacles,tier);
  for(let n=1;n<=10;n++) {
    const sites=fieldSites(map,n);
    assert.equal(sites.length,n);
    for(const [i,p] of sites.entries()) {
      assert.ok(map.allowed(p.x,p.z,p));
      for(const q of sites.slice(i+1)) {
        assert.ok(Math.abs(p.x-q.x)>2.91*p.scale || Math.abs(p.z-q.z)>2.38*p.scale);
      }
    }
  }
}
const plots=[{crop:"tomato",stage:"ready",watered:true},{crop:"tomato",stage:"dead"},{crop:"apple",stage:"ready"}];
const view=publicFields({garden:plots,private:["hello"]});
assert.deepEqual(view,{garden:[{crop:"tomato",stage:"ready"},{crop:null,stage:"empty"},{crop:null,stage:"empty"}]});
const visitor=fields({scene:new Group(),eco:{land:{crops:view}},visit:true,map:{},obstacles:[],entries:[]});
assert.equal(visitor.pick(null),false);
visitor.dispose();
console.log("All 10 farms, 145 growth models, 29 produce icons, kitchen, 20 dishes, 4 land tiers and read-only visitor plots OK");
