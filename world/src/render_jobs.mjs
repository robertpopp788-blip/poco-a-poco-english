// Run from the repository root. Render the same original meshes used on the lawn.
import {build} from "esbuild";
import puppeteer from "puppeteer-core";
import sharp from "sharp";
import {fileURLToPath} from "node:url";

const bundle=await build({stdin:{resolveDir:fileURLToPath(new URL(".",import.meta.url)),contents:`
  import {WebGLRenderer,Scene,Group,HemisphereLight,DirectionalLight,OrthographicCamera,Box3,Vector3} from "three";
  import {equipment,collector,workstation,workProps} from "./jobArt.js";
  import {cantina,lodge} from "./crewArt.js";
  const scene=new Scene(), renderer=new WebGLRenderer({antialias:true,alpha:true});
  renderer.setSize(512,512);
  const key=new DirectionalLight(0xffefd9,2.1);
  key.position.set(-4,8,5);
  scene.add(key,new HemisphereLight(0xfffbff,0xffc2ae,1.88));
  window.icon=id=>{
    const root=new Group();
    scene.add(root);
    const job=id.slice(4);
    if (id==="tax_collector") root.add(collector().root);
    else if (id==="bunkhouse") root.add(lodge(6));
    else if (id==="tavern") root.add(cantina());
    else {
      const tool=equipment(root,job);
      if (job==="accountant") {
        workstation(root,job);
        tool.position.set(.04,.56,.55);
        tool.rotation.z=-.65;
      }
      if (job==="fisher") {
        root.rotation.y=1.35;
        const {fish}=workProps(root,job);
        fish.visible=true;
        fish.position.set(0,.18,.9);
        fish.scale.setScalar(1.28);
        fish.rotation.x=-.43;
      }
    }
    const cam=new OrthographicCamera(-1,1,1,-1,.01,30);
    cam.position.set(1.9,job==="accountant" ? 5.4 : id==="tax_collector" ? 1.35 : 2.8,7);
    cam.lookAt(0,0,0);
    cam.updateMatrixWorld();root.updateMatrixWorld();
    const box=new Box3(),v=new Vector3();
    root.traverseVisible(o=>{
      if(!o.isMesh)return;
      const pos=o.geometry.attributes.position;
      for(let i=0;i<pos.count;i++)box.expandByPoint(v.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld).applyMatrix4(cam.matrixWorldInverse));
    });
    const c=box.getCenter(new Vector3()),size=box.getSize(new Vector3()),r=Math.max(size.x,size.y)*.56;
    Object.assign(cam,{left:c.x-r,right:c.x+r,top:c.y+r,bottom:c.y-r});
    cam.updateProjectionMatrix();
    renderer.render(scene,cam);
    scene.remove(root);
    return renderer.domElement.toDataURL().split(",")[1];
  };`},bundle:true,write:false});
const browser=await puppeteer.launch({executablePath:process.env.CHROME||"C:/Program Files/Google/Chrome/Application/chrome.exe",
  args:["--enable-unsafe-swiftshader","--use-angle=swiftshader","--ignore-gpu-blocklist"]});
try {
  const page=await browser.newPage();
  await page.addScriptTag({content:bundle.outputFiles[0].text});
  for (const id of process.argv.length>2 ? process.argv.slice(2) : ["bunkhouse","tavern","job_gardener","job_harvester","job_farmhand","job_cook","job_accountant","job_fisher","tax_collector"]) {
    const data=await page.evaluate(id=>window.icon(id),id);
    await sharp(Buffer.from(data,"base64")).resize(128).png({palette:true,colours:256,effort:8}).toFile("art/items/"+id+".png");
  }
} finally {await browser.close();}
