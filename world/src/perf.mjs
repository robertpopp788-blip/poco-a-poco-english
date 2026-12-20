import { createServer } from "node:http";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import puppeteer from "puppeteer-core";
// Run from the repo root. Use the reference build's artwork when available.
const [tag = "trial", gpu = "swift"] = process.argv.slice(2);
const dir = ".private/perf/" + tag;
await mkdir(dir, { recursive: true });
const mime = {
  html: "text/html",
  css: "text/css",
  js: "text/javascript",
  wasm: "application/wasm",
  glb: "model/gltf-binary",
  png: "image/png",
  jpg: "image/jpeg",
  json: "application/json",
};
let bytes = 0,
  requests = [];
const server = createServer(async (req, res) => {
  const path = new URL(req.url, "http://localhost").pathname;
  const file = path === "/" ? "/index.html" : path,
    ext = file.split(".").pop();
  if (!Object.hasOwn(mime, ext) || !/^\/[\w./-]+$/.test(file)) return res.writeHead(404).end();
  try {
    let data = await readFile((process.env.PERF_ROOT || ".") + file).catch((error) => {
      if (process.env.PERF_ROOT && error.code === "ENOENT" && /\.(png|jpg)$/.test(file))
        return readFile("." + file);
      throw error;
    });
    if (["html", "css", "js", "json", "wasm"].includes(ext)) {
      data = gzipSync(data);
      res.setHeader("Content-Encoding", "gzip");
    }
    res.setHeader("Content-Type", mime[ext]);
    res.setHeader("Cache-Control", "max-age=600");
    res.setHeader("Content-Length", data.length);
    res.end(data);
    bytes += data.length;
    requests.push([file, data.length]);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const url = "http://127.0.0.1:" + server.address().port + "/" +
  (process.env.ISLAND_TIME ? "?time=" + encodeURIComponent(process.env.ISLAND_TIME) : "");
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe",
  args: gpu === "swift" ? ["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist"] : [],
});
const report = { chrome: await browser.version(), network: process.env.QUICK ? "local" : "3g" };
async function save(name, result) {
  console.log(name, JSON.stringify(result));
  report[name] = result;
  await writeFile(dir + "/stats.json", JSON.stringify({ ...report, requests }, null, 2));
}
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(90000);
  page.on("pageerror", (e) => console.error(e));
  page.on("console", (msg) => {
    if (msg.type() === "error" && !msg.text().includes("Failed to load resource")) console.log(msg.text());
  });
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  // Apply throttling to both targets. Page-only throttling misses fetches from sw.js.
  const c = await page.createCDPSession();
  await c.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await c.send("Network.enable");
  await c.send("Network.setBlockedURLs", { urls: ["https://*"] });
  const network = {
    offline: false,
    latency: 150,
    downloadThroughput: 1600000 / 8,
    uploadThroughput: 750000 / 8,
    connectionType: "cellular3g",
  };
  if (!process.env.QUICK) await c.send("Network.emulateNetworkConditions", network);
  await page.evaluateOnNewDocument(() => {
    localStorage.setItem("pocoapoco.test", "1");
    window.tasks = [];
    new PerformanceObserver((l) => tasks.push(...l.getEntries().map((e) => Math.round(e.duration)))).observe({
      type: "longtask",
      buffered: true,
    });
    window.raf = () => new Promise(requestAnimationFrame);
    window.__THREE_DEVTOOLS__ = new EventTarget();
    __THREE_DEVTOOLS__.addEventListener("observe", ({ detail: r }) => {
      if (!r.isWebGLRenderer) return;
      window.renderer = r;
      window.samples = [];
      const render = r.render;
      r.render = (s, cam) => {
        const t = performance.now();
        render.call(r, s, cam);
        window.camera = cam;
        samples.push({ t, ms: performance.now() - t, draws: r.info.render.calls, tris: r.info.render.triangles });
      };
    });
  });
  browser.on("targetcreated", async (target) => {
    if (target.type() !== "service_worker") return;
    const worker = await target.createCDPSession();
    await worker.send("Network.enable");
    if (!process.env.QUICK) await worker.send("Network.emulateNetworkConditions", network);
  });
  const trace = async () => {
    const data = JSON.parse(Buffer.from(await page.tracing.stop()).toString()).traceEvents;
    const scripts = {};
    for (const e of data) {
      const u = e.args?.data?.url || e.args?.data?.fileName || e.args?.data?.scriptName;
      if (
        !u?.startsWith(url) ||
        !e.dur ||
        !["EvaluateScript", "v8.compile", "v8.compileModule", "v8.evaluateModule"].includes(e.name)
      )
        continue;
      const key = u.slice(url.length),
        s = (scripts[key] ??= {});
      s[e.name] = Math.round(((s[e.name] || 0) + e.dur / 1000) * 100) / 100;
    }
    return scripts;
  };
  const startTrace = () =>
    page.tracing.start({ categories: ["devtools.timeline", "v8", "disabled-by-default-v8.compile"] });
  const home = async (label) => {
    const was = bytes;
    await startTrace();
    await page.goto(url, { waitUntil: "domcontentloaded" });
    const data = await page.evaluate(async () => {
      document.querySelector(".side[data-v=en]")?.click();
      document.querySelector('[data-act=start][data-l="1"]')?.click();
      if (!document.querySelector("[data-act=myIsland]")) throw Error(app.innerText.slice(0, 150));
      await raf();
      await raf();
      return { ms: Math.round(performance.now()), tasks, sw: !!navigator.serviceWorker.controller };
    });
    await save(label, { ...data, bytes: bytes - was, scripts: await trace() });
  };
  await home("cold");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    while (!navigator.serviceWorker.controller) await raf();
  });
  await page.waitForNetworkIdle({ idleTime: 500 });
  await save("installedBytes", bytes);
  await home("warm");
  await page.waitForNetworkIdle({ idleTime: 500 });
  await save(
    "ui",
    await page.evaluate(async () => {
      const timings = {};
      for (const key of ["POCO_SHOP", "POCO_FRIENDS", "MISSIONS"]) {
        if (!window[key]?.page) continue;
        const times = [];
        for (let i = 0; i < 5; i++) {
          POCO_APP.home();
          await raf();
          await raf();
          tasks.length = 0;
          const t = performance.now();
          window[key].page();
          const js = performance.now() - t;
          await raf();
          await raf();
          times.push([Math.round(js), Math.round(performance.now() - t), tasks.slice()]);
        }
        timings[key] = times;
      }
      POCO_APP.home();
      return timings;
    }),
  );
  await page.waitForNetworkIdle({ idleTime: 500 });
  const open = async (world, key) => {
    const was = bytes;
    if (key === "en") await startTrace();
    const result = await page.evaluate(async (w) => {
      const sideStart = performance.now();
      if (w !== "home" && w !== POCO_APP.side()) {
        __poco.side(w);
        await window.POCO_LOAD?.side(w); // a side's files load when it opens
        await raf();
        document.querySelector('[data-act=start][data-l="1"]')?.click();
      }
      await raf();
      tasks.length = 0;
      const old = window.renderer,
        t = performance.now();
      POCO_APP.island({ home: w === "home" });
      while (!window.renderer || renderer === old || !samples.length) {
        if (performance.now() - t > 60000) throw Error("Island did not open: " + w);
        await raf();
      }
      await raf();
      const gl = renderer.getContext();
      return {
        switchMs: Math.round(t - sideStart),
        ms: Math.round(performance.now() - t),
        tasks: tasks.slice(),
        gpu: gl.getParameter(gl.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL),
      };
    }, world);
    await save(key + "Open", { ...result, bytes: bytes - was, ...(key === "en" ? { scripts: await trace() } : {}) });
  };
  async function sample(key, walk = false) {
    const stats = await page.evaluate(async (walk) => {
      // Island life mounts after the first paint (world.js populate); measure the island with it, as v83 did.
      for (const t = performance.now(); window.__isl && !__isl.life && performance.now() - t < 10000; ) await raf();
      // Let the resolution settle before collecting 24 intervals.
      for (let i = 0; i < 20; i++) await raf();
      if (walk) dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown" }));
      const start = samples.length;
      tasks.length = 0;
      while (samples.length < start + 25) await raf();
      if (walk) dispatchEvent(new KeyboardEvent("keyup", { key: "ArrowDown" }));
      const frames = samples.slice(start);
      function dist(arr) {
        arr.sort((a, b) => a - b);
        return [0.5, 0.95].map((q) => +arr[Math.floor(q * arr.length)].toFixed(1));
      }
      return {
        frames: dist(frames.slice(1).map((f, i) => f.t - frames[i].t)),
        submit: dist(frames.map((f) => f.ms)),
        draws: dist(frames.map((f) => f.draws)),
        tris: dist(frames.map((f) => f.tris)),
        ...renderer.info.memory,
        dpr: renderer.getPixelRatio(),
        tasks: tasks.slice(),
        p: __isl.p,
      };
    }, walk);
    await save(key, stats);
    if (!walk) {
      // Hide the greeting immediately, including its fade, for repeatable screenshots.
      await page.evaluate(() => (islBub.style.display = "none"));
      await page.screenshot({ path: dir + "/" + key + ".png" });
      await page.evaluate(() => (islBub.style.display = ""));
    }
  }
  await open("en", "en");
  await sample("en");
  await sample("walking", true);
  await page.evaluate(() => document.querySelector("[data-w=exit]").click());
  await open("en", "revisit");
  await page.evaluate(() => document.querySelector("[data-w=exit]").click());
  await home("reload");
  await open("en", "cached");
  for (const world of ["geo", "es", "home"]) {
    await page.evaluate(() => document.querySelector("[data-w=exit]").click());
    await open(world, world);
    await sample(world);
  }
  await page.evaluate(async () => {
    const q = camera.position.clone().set(0, 1.3, -2.25).project(camera);
    const cv = renderer.domElement;
    for (const type of ["pointerdown", "pointerup"])
      cv.dispatchEvent(
        new PointerEvent(type, { clientX: ((1 + q.x) * innerWidth) / 2, clientY: ((1 - q.y) * innerHeight) / 2 }),
      );
  });
  await page.waitForSelector("[data-w=open][data-k=cottage]", { visible: true });
  await page.evaluate(() => document.querySelector("[data-w=open][data-k=cottage]").click());
  await page.waitForFunction(() => camera.isOrthographicCamera);
  await sample("house");
  await save("totalBytes", bytes);
  if (process.env.OFFLINE) {
    server.close();
    server.closeAllConnections();
    await page.goto(url, { waitUntil: "domcontentloaded" });
    await page.evaluate(() => __poco.side("geo"));
    for (const region of ["us", "eu"]) {
      await page.$eval("[data-act=cmap][data-r=" + region + "]", (b) => b.click());
      await page.waitForSelector(".cm-map", { timeout: 8000 });
      await page.evaluate(() => POCO_APP.home());
    }
    await open("en", "offline");
    console.log("Both maps and the English island opened offline");
  }
} finally {
  await browser.close();
  server.close();
}
