// Downloads of models, without three.js: they start while the engine itself is still on its way.
import { own } from "../../core/asset.js";

/* A sign of life: something of the island arrived or got done. Without any for a while, index.js says so and offers a way on. */
export const life = { at: 0, beat() { life.at++; } };
/** Gives up on something that never answers. Time stands still while the phone sleeps. */
export function patient(job, seconds, what) {
  let n = 0, t; const late = new Promise((_, no) => { t = setInterval(() => { if (!document.hidden && ++n >= seconds) no(new Error(what + " doesn't load")); }, 1000); });
  return Promise.race([job, late]).finally(() => clearInterval(t));
}

/* Our models are packed as a whole (art3d/kit/slim.py), so they are small on every server. A packed file starts with "x". */
async function unpack(buffer) {
  const b = new Uint8Array(buffer); if (b[0] !== 0x78) return buffer;
  if (typeof DecompressionStream === "undefined") return (await import("./inflate.js")).inflate(b).buffer;
  return new Response(new Blob([buffer]).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer();
}
const url = f => /^(https?:|\/|blob:|data:)/.test(f) ? f : own(f);
const TRIES = 3, SILENCE = 10; // seconds without a single byte: this line is dead, ask again
const later = ms => new Promise(r => setTimeout(r, ms));

async function get(file, job) {
  const stop = new AbortController(); let quiet = 0;
  const watch = setInterval(() => { if (!document.hidden && ++quiet >= SILENCE) stop.abort(); }, 1000), alive = () => { quiet = 0; life.beat(); };
  try {
    const res = await fetch(url(file), { signal: stop.signal }); alive();
    if (!res.ok) throw Object.assign(new Error(`${file}: ${res.status}`), { missing: res.status === 404 });
    const total = +res.headers.get("content-length") || 0;
    if (!res.body) return unpack(await res.arrayBuffer());
    const parts = [], reader = res.body.getReader(); let n = 0;
    for (;;) { const { done, value } = await reader.read(); if (done) break; alive(); parts.push(value); n += value.length; if (total) { job.p = Math.min(1, n / total); for (const f of job.on) f(job.p); } }
    const out = new Uint8Array(n); let k = 0; for (const p of parts) { out.set(p, k); k += p.length; }
    return await unpack(out.buffer); // a file that was cut off fails here, and is asked for again
  } finally { clearInterval(watch); }
}
/** Start a download now and read it later: for a minute it is there for whoever asks next, so what was fetched ahead never comes twice. progress(0..1). A line that breaks or goes silent is tried again; then it fails, it never hangs. */
const flying = new Map();
export function fetchModel(file, progress, keep = false) {
  let job = flying.get(file);
  if (!job) {
    job = { on: new Set(), p: 0 };
    job.data = (async () => {
      for (let n = 1; ; n++) {
        try { return await get(file, job); } catch (e) { if (e.missing || n >= TRIES || navigator.onLine === false) throw e.name === "AbortError" ? new Error(file + " doesn't load") : e; }
        await later(n * n * 500);
      }
    })();
    job.data.then(() => keep || setTimeout(() => flying.get(file) === job && flying.delete(file), 60000), e => e.missing || flying.delete(file));
    flying.set(file, job);
  }
  if (progress) { job.on.add(progress); progress(job.p); }
  return job.data;
}
/** The model unpacker, fetched alongside. */
export const unpacker = () => Promise.all(["draco/draco_wasm_wrapper.js", "draco/draco_decoder.wasm"].map(f => fetchModel(f, null, true)));
