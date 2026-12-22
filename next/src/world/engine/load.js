// Models: one decoder, shared downloads, retry after a lost connection.
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { own } from "../../core/asset.js";

let draco, gltf;
function loader() {
  if (!gltf) { draco = new DRACOLoader().setDecoderPath(own("draco/")); draco.setWorkerLimit(2); gltf = new GLTFLoader().setDRACOLoader(draco); }
  return gltf;
}
const url = f => /^(https?:|\/|blob:|data:)/.test(f) ? f : own(f);

/** Start a download now and read it later. progress(0..1) */
const flying = new Map();
export function fetchModel(file, progress) {
  let job = flying.get(file);
  if (!job) {
    job = { on: new Set(), p: 0 };
    job.data = (async () => {
      const res = await fetch(url(file));
      if (!res.ok) throw Object.assign(new Error(`${file}: ${res.status}`), { missing: res.status === 404 });
      const total = +res.headers.get("content-length") || 0;
      if (!res.body || !total) return res.arrayBuffer();
      const parts = [], reader = res.body.getReader(); let n = 0;
      for (;;) { const { done, value } = await reader.read(); if (done) break; parts.push(value); n += value.length; job.p = Math.min(1, n / total); for (const f of job.on) f(job.p); }
      const out = new Uint8Array(n); let k = 0; for (const p of parts) { out.set(p, k); k += p.length; }
      return out.buffer;
    })();
    job.data.catch(() => {}).finally(() => flying.delete(file));
    flying.set(file, job);
  }
  if (progress) { job.on.add(progress); progress(job.p); }
  return job.data;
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
