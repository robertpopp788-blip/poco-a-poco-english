// Renders a place the way the game does (same field of view and pitch), for judging the art.
// ?place=geo|es|sea&grey=1&time=day|gold|night&at=x,z&zoom=1  or  &cam=x,y,z&look=x,y,z  or &top=1
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { grey } from "./grey.js";
const q = new URLSearchParams(location.search), place = q.get("place") || "geo", time = q.get("time") || "day";
const nums = (k, d) => (q.get(k) ? q.get(k).split(",").map(Number) : d);
const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
r.setPixelRatio(devicePixelRatio); r.setSize(innerWidth, innerHeight); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
document.body.append(r.domElement);
const mood = { day: { sky: "#bfe6f5", sun: "#fff0d8", si: 2.6, dir: [-12, 22, 13], hs: "#e4f1ff", hg: "#e8cfae", hi: 1.5, sea: ["#6fdccb", "#2f97cf"] },
  gold: { sky: "#ffd2a8", sun: "#ffb066", si: 2.5, dir: [-22, 11, 9], hs: "#ffe0d0", hg: "#e0a98a", hi: 1.25, sea: ["#79cfc4", "#3b7fb8"] },
  night: { sky: "#2a3a6e", sun: "#a9c0ff", si: 1.0, dir: [-10, 22, 9], hs: "#8ea3e6", hg: "#5a4f86", hi: 1.05, sea: ["#2f6f92", "#1b3c78"] } }[time];
const scene = new T.Scene(); scene.background = new T.Color(mood.sky); scene.fog = new T.Fog(mood.sky, 45, 130);
scene.add(new T.HemisphereLight(mood.hs, mood.hg, mood.hi));
const sun = new T.DirectionalLight(mood.sun, mood.si); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 90 }); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.04; sun.shadow.radius = 3; scene.add(sun, sun.target);
const at = nums("at", [0, 3]), zoom = +(q.get("zoom") || 1), cam = new T.PerspectiveCamera(36, innerWidth / innerHeight, 0.3, 400);
if (q.get("cam")) { cam.position.set(...nums("cam")); cam.lookAt(...nums("look", [0, 2, 0])); }
else if (q.get("top")) { cam.position.set(0, 88, 0.01); cam.lookAt(0, 0, 0); scene.fog.far = 400; scene.fog.near = 300; }
else { cam.position.set(at[0], 12.5 * zoom, at[1] + 14.5 * zoom); cam.lookAt(at[0], 0.6, at[1]); }
sun.target.position.set(at[0], 0, at[1]); sun.position.set(at[0] + mood.dir[0], mood.dir[1], at[1] + mood.dir[2]).add(new T.Vector3(...mood.dir).multiplyScalar(0.6));
let world;
if (q.get("grey")) {
  world = grey(await (await fetch(`../${place}/plan.json`)).json());
  const sea = new T.Mesh(new T.CircleGeometry(220, 60).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ color: mood.sea[1] })); sea.position.y = -0.9; sea.receiveShadow = true; scene.add(sea);
  const p = new T.Mesh(new T.CapsuleGeometry(0.4, 0.75, 6, 12), new T.MeshLambertMaterial({ color: "#e4007c" })); p.position.set(at[0], 0.8, at[1]); p.castShadow = true; world.add(p);
} else { const m = await import(`./real.js`); world = await m.real({ T, GLTFLoader, DRACOLoader, place, time, mood, q, at, scene }); }
scene.add(world); r.render(scene, cam);
let tris = 0; world.traverse((o) => { if (o.isMesh) tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; });
window.__stats = { draws: r.info.render.calls, frameTris: r.info.render.triangles, tris }; window.__ready = true;
Object.assign(window, { scene, cam, r, T });
