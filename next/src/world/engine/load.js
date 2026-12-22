// Models: one decoder, shared downloads, retry after a lost connection.
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { fetchModel, life, patient } from "./fetch.js";

export { fetchModel };

let draco, gltf;
function loader() {
  if (!gltf) { draco = new DRACOLoader().setDecoderPath("draco/"); draco.setWorkerLimit(2);
    draco._loadLibrary = (f, type) => fetchModel("draco/" + f.split("/").pop(), null, true).then(b => type === "text" ? new TextDecoder().decode(b) : b); // shares the early download
    gltf = new GLTFLoader().setDRACOLoader(draco); }
  return gltf;
}
/** Start unpacking a model that will be asked for in a moment, and the unpackers with it. */
const ahead = new Map();
export function early(file) { loader(); draco.preload(); if (file && !ahead.has(file)) { const p = model(file); ahead.set(file, p); p.catch(() => {}); setTimeout(() => ahead.get(file) === p && ahead.delete(file) && p.then(dispose, () => {}), 20000); } }
/** A fresh scene graph every time: the caller owns it and disposes it. */
export async function model(file, progress) {
  const p = ahead.get(file); if (p) { ahead.delete(file); if (progress) fetchModel(file, progress).catch(() => {}); return p; }
  const data = await fetchModel(file, progress), read = () => loader().parseAsync(data.slice ? data.slice(0) : data, "");
  // An unpacker that doesn't answer (phones do stop workers) is replaced by a new one.
  const { scene, animations } = await patient(read(), 12, file).catch(e => { console.warn(e); const old = draco; gltf = null; setTimeout(() => old?.dispose(), 1000); return patient(read(), 20, file); }); life.beat();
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
