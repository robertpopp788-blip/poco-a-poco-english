// Loads next/models/<glb>.glb and paints it close to the engine: matte, leaf, glow, gloss by material name.
/* our models are packed as a whole, see art3d/kit/slim.py */
async function open(url) {
  const r = await fetch(url), b = await r.arrayBuffer();
  return new Uint8Array(b)[0] === 0x78 ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer() : b;
}
export async function real({ T, GLTFLoader, DRACOLoader, time, mood, q, at, scene }) {
  const draco = new DRACOLoader().setDecoderPath("/world/draco/"), loader = new GLTFLoader().setDRACOLoader(draco);
  const night = time === "night", world = new T.Group(), cache = {};
  const mat = (n) => (cache[n] ||= n.startsWith("glow")
    ? new T.MeshLambertMaterial({ vertexColors: true, emissive: night ? "#ffab4a" : time === "gold" ? "#6b3a10" : "#000", emissiveIntensity: night ? 0.85 : 0.6 })
    : n.startsWith("gloss") ? new T.MeshPhongMaterial({ vertexColors: true, shininess: 50, specular: "#666" })
    : new T.MeshLambertMaterial({ vertexColors: true }));
  for (const part of (q.get("glb") || q.get("place")).split(",")) {
    const [name, x = 0, z = 0, yaw = 0, y = 0] = part.split(":"), g = (await loader.parseAsync(await open(`../../models/${name}.glb?${Math.random()}`), "")).scene;
    g.position.set(+x, +y, +z); g.rotation.y = +yaw; world.add(g);
    g.traverse((o) => {
      if (o.name.startsWith("lamp_") && night) { const l = new T.PointLight(o.userData.color || "#ffb060", 14, (o.userData.r || 5) * 1.4, 1.6); o.add(l); }
      if (o.name.startsWith("col_")) o.visible = false;
      if (!o.isMesh) return;
      o.material = mat(o.material.name); o.castShadow = !/^(ground|far)/.test(o.name); o.receiveShadow = true;
    });
    for (const h of (q.get("hide") || "").split(";").filter(Boolean)) g.getObjectByName(h) && (g.getObjectByName(h).visible = false);
  }
  const geo = new T.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), sea = new T.Mesh(geo, new T.MeshLambertMaterial({ color: mood.sea[1] }));
  sea.receiveShadow = true; scene.add(sea);
  if (!q.get("cam") || q.get("me")) {
    const m = nums(q.get("me")) || at, ray = new T.Raycaster(new T.Vector3(m[0], 40, m[1]), new T.Vector3(0, -1, 0));
    world.updateMatrixWorld(true);
    const g = []; world.traverse((o) => { if (o.isMesh && (o.name.startsWith("ground") || o.parent?.name.startsWith("ground"))) g.push(o); });
    const y = ray.intersectObjects(g, false)[0]?.point.y ?? 0, p = new T.Group(), c = (col) => new T.MeshLambertMaterial({ color: col });
    const body = new T.Mesh(new T.CapsuleGeometry(0.27, 0.35, 6, 14), c("#2b59ff")); body.position.y = 0.45;
    const head = new T.Mesh(new T.SphereGeometry(0.34, 18, 14), c("#f0b98c")); head.position.y = 0.95; const hair = new T.Mesh(new T.SphereGeometry(0.36, 18, 12, 0, 7, 0, 1.7), c("#4a2a22")); hair.position.y = 0.98; hair.rotation.x = -0.35;
    p.add(body, head, hair); p.position.set(m[0], y, m[1]); p.traverse((o) => (o.castShadow = true)); world.add(p);
  }
  return world;
}
const nums = (s) => s && s.includes(",") && s.split(",").map(Number);
