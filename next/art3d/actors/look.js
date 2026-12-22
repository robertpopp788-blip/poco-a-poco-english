// A contact sheet of models while building them: ?ids=girl,boy&angles=0,35,180&w=&h=
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
const q = new URLSearchParams(location.search), ids = q.get("ids").split(","), angles = (q.get("angles") || "0,40,180").split(",").map(Number);
const cell = +(q.get("cell") || 300), happy = q.get("happy") === "1", cols = +(q.get("cols") || angles.length), n = ids.length * angles.length, rows = Math.ceil(n / cols), zoom = +(q.get("zoom") || 1), cy = +(q.get("cy") || .74);
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
r.setSize(cols * cell, rows * cell * 1.15); r.setScissorTest(true); document.body.append(r.domElement);
const d = new DRACOLoader().setDecoderPath("/world/draco/"), l = new GLTFLoader().setDRACOLoader(d);
const cam = new THREE.PerspectiveCamera(22, 1 / 1.15, .1, 50);
const H = rows * cell * 1.15;
let k = 0;
for (const id of ids) {
  const g = await l.loadAsync(`/next/assets/actors/${id}.glb`);
  const s = new THREE.Scene(); s.background = new THREE.Color("#cfe6c8");
  s.add(new THREE.HemisphereLight("#fff8ee", "#b8a0a8", 2.1)); const sun = new THREE.DirectionalLight("#fff0d8", 2.0); sun.position.set(2, 4, 3); s.add(sun);
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  g.scene.traverse((o) => { if (o.isMesh) { o.material = mat; o.frustumCulled = false; } if (o.isBone) { if (o.name === (happy ? "eyes" : "happy") || o.name === (happy ? "mouth" : "open")) o.scale.setScalar(.001); } });
  s.add(g.scene);
  const f = new THREE.Mesh(new THREE.CircleGeometry(.6, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#b4d4ac" })); f.position.y = -.005; s.add(f);
  for (const a of angles) {
    const x = k % cols, y = Math.floor(k / cols); k++;
    r.setViewport(x * cell, H - (y + 1) * cell * 1.15, cell, cell * 1.15); r.setScissor(x * cell, H - (y + 1) * cell * 1.15, cell, cell * 1.15);
    const t = a * Math.PI / 180, D = 4.7 / zoom; cam.position.set(Math.sin(t) * D, cy + 1.0 / zoom, Math.cos(t) * D); cam.lookAt(0, cy, 0);
    r.render(s, cam);
  }
}
document.title = "done";
