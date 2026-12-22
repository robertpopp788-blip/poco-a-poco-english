/* Takes the pictures of finds.js and goods.js:  node next/art3d/life/icons.mjs [id ...]
     -> next/art/life/<id>.webp (192 px) and, for fish, fish-<id>.webp (560 x 340, for the moment you land one)
   Also recolours v90's dress, scarf, wallpaper and floor pictures for the villages' colours. Needs next/node_modules and Chrome. */
import * as esbuild from "esbuild";
import { createRequire } from "node:module";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url)), NEXT = path.join(HERE, "../.."), OUT = path.join(NEXT, "art/life"), only = process.argv.slice(2);
const puppeteer = createRequire("C:/Users/rober/.t3/projects/poco-a-poco/dev/")("puppeteer-core");
const DYE = {
  dye_rose: ["dye_mint", "#f29bb5"], dye_coral: ["dye_mint", "#ff8f70"], dye_cream: ["dye_mint", "#fff0cf"], dye_berry: ["dye_mint", "#9a4f9e"], scarf_rose: ["scarf_sky", "#ef7fa1"], scarf_lilac: ["scarf_sky", "#b49cf0"],
  wall_peach: ["wall_mint", "#ffc9a8"], wall_cream: ["wall_mint", "#fff1cf"], wall_rose: ["wall_mint", "#f6b7c8"], floor_oak: ["floor_birch", "#d39a5a"], floor_slate: ["floor_birch", "#8b95a6"]
};
const js = await esbuild.build({ bundle: true, write: false, format: "iife", stdin: { resolveDir: HERE, contents: `
  import * as T from "three"; import { BEACH, FOSSILS, FISH } from "./finds.js"; import { GOODS } from "./goods.js";
  const MODELS = { ...BEACH, ...FOSSILS, ...FISH, ...GOODS };
  const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }), scene = new T.Scene();
  const key = new T.DirectionalLight(0xffefd9, 2.1); key.position.set(-4, 8, 5); scene.add(key, new T.HemisphereLight(0xfffbff, 0xffc2ae, 1.88));
  window.ids = Object.keys(MODELS); window.fish = Object.keys(FISH);
  window.shot = (id, w, h, side) => {
    r.setSize(w * 2, h * 2); const g = new T.Group(); g.add(MODELS[id]()); scene.add(g);
    const cam = new T.OrthographicCamera(-1, 1, 1, -1, .01, 40); cam.position.set(...(side ? [1.2, 1.1, 8] : [1.5, 2.2, 7])); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); g.updateMatrixWorld(true);
    const box = new T.Box3(), v = new T.Vector3();
    g.traverse((o) => { if (!o.isMesh) return; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) box.expandByPoint(v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).applyMatrix4(cam.matrixWorldInverse)); });
    const c = box.getCenter(new T.Vector3()), s = box.getSize(new T.Vector3()), k = Math.max(s.x / w, s.y / h) * .535;
    Object.assign(cam, { left: c.x - k * w, right: c.x + k * w, top: c.y + k * h, bottom: c.y - k * h }); cam.updateProjectionMatrix();
    r.setClearColor(0, 0); r.render(scene, cam); scene.remove(g);
    const q = document.createElement("canvas"); q.width = w; q.height = h; const x = q.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(r.domElement, 0, 0, w, h);
    return q.toDataURL("image/webp", .86).split(",")[1];
  };
  /* The same picture in another colour: keeps the light and dark, and leaves white and other hues alone. */
  window.dye = async (src, hex) => {
    const im = new Image(); im.src = src; await im.decode(); const q = document.createElement("canvas"); q.width = q.height = 128; const x = q.getContext("2d"); x.drawImage(im, 0, 0, 128, 128);
    const S = T.SRGBColorSpace, d = x.getImageData(0, 0, 128, 128), p = d.data, a = {}, b = {}, c = new T.Color(); new T.Color(hex).getHSL(b, S);
    let n = 0, L = 0, H = 0;
    for (let i = 0; i < p.length; i += 4) { c.setRGB(p[i] / 255, p[i + 1] / 255, p[i + 2] / 255, S).getHSL(a, S); if (p[i + 3] > 200 && a.s > .18) { n++; L += a.l; H += a.h; } } L /= n; H /= n;
    for (let i = 0; i < p.length; i += 4) {
      c.setRGB(p[i] / 255, p[i + 1] / 255, p[i + 2] / 255, S).getHSL(a, S); if (a.s < .14 || Math.abs(a.h - H) > .13) continue;
      c.setHSL(b.h, Math.min(1, b.s * .95), Math.min(.97, b.l * (.35 + .65 * a.l / L)), S); const o = c.getRGB({}, S); p[i] = o.r * 255; p[i + 1] = o.g * 255; p[i + 2] = o.b * 255;
    }
    x.putImageData(d, 0, 0); return q.toDataURL("image/webp", .88).split(",")[1];
  };` } });
const b = await puppeteer.launch({ executablePath: process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist"] });
try {
  const page = await b.newPage();
  page.on("pageerror", (e) => console.error(String(e))); page.on("console", (m) => m.type() === "error" && console.error(m.text()));
  await page.addScriptTag({ content: js.outputFiles[0].text }); await mkdir(OUT, { recursive: true });
  let n = 0; const save = (id, data) => { n++; return writeFile(path.join(OUT, id + ".webp"), Buffer.from(data, "base64")); };
  const fish = await page.evaluate(() => window.fish);
  for (const id of await page.evaluate(() => window.ids)) {
    if (only.length && !only.includes(id)) continue;
    const swims = fish.includes(id);
    await save(id, await page.evaluate((i, s) => window.shot(i, 192, 192, s), id, swims));
    if (swims) await save("fish-" + id, await page.evaluate((i) => window.shot(i, 560, 340, true), id));
  }
  for (const [id, [from, hex]] of Object.entries(DYE)) if (!only.length || only.includes(id)) await save(id, await page.evaluate((s, h) => window.dye(s, h), "data:image/png;base64," + (await readFile(path.join(NEXT, "../art/items", from + ".png"))).toString("base64"), hex));
  console.log(n + " pictures in next/art/life");
} finally { await b.close(); }
