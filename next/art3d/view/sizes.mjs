// What is in a model:  node next/art3d/view/sizes.mjs geo [rows]    KB and triangles per mesh, largest first
import fs from "node:fs"; import { inflateSync } from "node:zlib";
const [name = "geo", rows = 24] = process.argv.slice(2), raw = fs.readFileSync(new URL(`../../models/${name}.glb`, import.meta.url)), b = raw[0] === 0x78 ? inflateSync(raw) : raw, n = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + n));
const use = {}; for (const o of j.nodes) if (o.mesh != null) use[o.mesh] = (use[o.mesh] || 0) + 1;
const out = j.meshes.map((m, i) => ({ name: m.name, copies: use[i], kb: 0, tris: 0, prims: m.primitives.length, p: m.primitives }));
for (const m of out) for (const p of m.p) { const d = p.extensions?.KHR_draco_mesh_compression; m.kb += d ? j.bufferViews[d.bufferView].byteLength / 1024 : 0; m.tris += j.accessors[p.indices].count / 3; }
const drawn = out.reduce((s, m) => s + m.tris * m.copies, 0);
console.log(`${name}: ${(raw.length / 1024).toFixed(0)} KB, ${(b.length / 1024).toFixed(0)} unpacked (JSON ${(n / 1024).toFixed(0)}), ${drawn} triangles, ${out.length} meshes, ${j.nodes.length} nodes`);
for (const m of out.sort((a, b) => b.kb - a.kb).slice(0, +rows)) console.log(`${m.name.padEnd(18)} ${m.kb.toFixed(1).padStart(6)} KB ${String(m.tris).padStart(6)} tris x${m.copies}`);
