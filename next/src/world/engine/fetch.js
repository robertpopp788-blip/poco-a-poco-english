// Downloads of models, without three.js: they start while the engine itself is still on its way.
import { own } from "../../core/asset.js";

/* Our models are packed as a whole (art3d/kit/slim.py), so they are small on every server. A packed file starts with "x". */
async function unpack(buffer) {
  const b = new Uint8Array(buffer); if (b[0] !== 0x78) return buffer;
  if (typeof DecompressionStream === "undefined") return (await import("./inflate.js")).inflate(b).buffer;
  return new Response(new Blob([buffer]).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer();
}
const url = f => /^(https?:|\/|blob:|data:)/.test(f) ? f : own(f);

/** Start a download now and read it later. progress(0..1) */
const flying = new Map();
export function fetchModel(file, progress, keep = false) {
  let job = flying.get(file);
  if (!job) {
    job = { on: new Set(), p: 0 };
    job.data = (async () => {
      const res = await fetch(url(file));
      if (!res.ok) throw Object.assign(new Error(`${file}: ${res.status}`), { missing: res.status === 404 });
      const total = +res.headers.get("content-length") || 0;
      if (!res.body || !total) return unpack(await res.arrayBuffer());
      const parts = [], reader = res.body.getReader(); let n = 0;
      for (;;) { const { done, value } = await reader.read(); if (done) break; parts.push(value); n += value.length; job.p = Math.min(1, n / total); for (const f of job.on) f(job.p); }
      const out = new Uint8Array(n); let k = 0; for (const p of parts) { out.set(p, k); k += p.length; }
      return unpack(out.buffer);
    })();
    job.data.then(() => keep || flying.delete(file), e => e.missing || flying.delete(file));
    flying.set(file, job);
  }
  if (progress) { job.on.add(progress); progress(job.p); }
  return job.data;
}
/** The model unpacker, fetched alongside. */
export const unpacker = () => Promise.all(["draco/draco_wasm_wrapper.js", "draco/draco_decoder.wasm"].map(f => fetchModel(f, null, true)));
