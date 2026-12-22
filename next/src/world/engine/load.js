// Models: one decoder, shared downloads, retry after a lost connection.
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { fetchModel } from "./fetch.js";

export { fetchModel };

let draco, gltf;
function loader() {
  if (!gltf) { draco = new DRACOLoader().setDecoderPath("draco/"); draco.setWorkerLimit(2);
    draco._loadLibrary = (f, type) => fetchModel("draco/" + f.split("/").pop(), null, true).then(b => type === "text" ? new TextDecoder().decode(b) : b); // shares the early download
    gltf = new GLTFLoader().setDRACOLoader(draco); }
  return gltf;
}
/** A fresh scene graph every time: the caller owns it and disposes it. */
export async function model(file, progress) {
  const data = await fetchModel(file, progress);
  const { scene, animations } = await loader().parseAsync(data.slice ? data.slice(0) : data, "");
  scene.userData.animations = animations;
  return scene;
}
export function dispose(root) {
  root.traverse(o => {
    if (o.isMesh || o.isPoints || o.isLine) {
      if (!o.geometry.userData.keep) o.geometry.dispose();
      for (const m of [].concat(o.material)) if (m && !m.packed && !m.shared) { m.map?.dispose(); m.dispose(); }
    }
    o.isInstancedMesh && o.dispose();
    o.skeleton?.dispose?.();
  });
}
