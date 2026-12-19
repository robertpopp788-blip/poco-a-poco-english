# Mobile viewport performance measurements

Compared with 7d24c1f using Chrome/159.0.8154.107, 390 x 844 CSS pixels at DPR 3, mobile touch emulation and 4x CPU throttling. The loopback server gzips text and WASM, with third-party HTTPS requests blocked. CDP limits both the page and service worker to 150 ms latency, 1.6 Mbps down and 750 kbps up. These are local runs with variable host load. SwiftShader frame times are relative measurements only.

## Load and navigation

| Measurement | Before | After |
| --- | ---: | ---: |
| First English home (ms) | 4,050 | 3,654 |
| Home with service worker (ms) | 3,365 | 1,033 |
| First English island (ms) | 12,096 | 8,325 |
| Same-page island revisit (ms) | 867 | 624 |
| Island after reload (ms) | 8,411 | 1,968 |
| First Geography island (ms) | 8,678 | 7,839 |
| First Spanish island (ms) | 8,893 | 6,241 |
| First personal island (ms) | 23,317 | 10,074 |
| Spanish switch including first level selection (ms) | 5,629 | 1,220 |
| First home bytes at interaction | 638,514 | 530,117 |
| First English island bytes | 1,483,230 | 1,030,615 |
| English island bytes after reload | 1,298,784 | 0 |
| Full sequence bytes | 10,697,890 | 6,558,713 |
| All seven GLBs on disk (bytes) | 5,479,028 | 3,606,668 |

Home includes the automatic first language and level clicks and two animation frames. Warm home uses saved progress. Island times start at the open action and include the first render plus a frame. The full sequence covers installation, three navigations, local shop and friends, island visits, walking and entering the house. Bytes count response bodies sent by the server, including worker traffic, without headers.

## Rendering

Each cell shows before / after. The harness collects 24 intervals after 20 settling frames. Times are milliseconds. Frames use the gap between actual render calls. Draws and triangles include shadow passes when rendered. Geometry and texture totals come from renderer.info.memory. They do not measure bytes.

| SwiftShader | Median | p95 | Draws | Triangles | Geometries | Textures | DPR |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| en | 172 / 116.3 | 204.5 / 318.5 | 230 / 47 | 299,084 / 181,554 | 142 / 54 | 2 / 2 | 2 / 1.25 |
| walking | 178.2 / 111.6 | 381.8 / 242.5 | 230 / 95 | 299,084 / 316,412 | 142 / 54 | 2 / 2 | 2 / 1.25 |
| geo | 155 / 133.8 | 172.1 / 309.6 | 189 / 44 | 276,380 / 156,868 | 119 / 52 | 2 / 2 | 2 / 1.25 |
| es | 194.5 / 143.6 | 598.8 / 372.1 | 315 / 53 | 378,940 / 213,156 | 182 / 61 | 2 / 2 | 2 / 1.25 |
| home | 114 / 57.8 | 380.4 / 113.8 | 162 / 35 | 229,466 / 122,540 | 87 / 35 | 2 / 2 | 2 / 1.25 |
| house | 109.5 / 56.1 | 249.9 / 74.2 | 162 / 81 | 154,680 / 77,340 | 148 / 96 | 2 / 2 | 2 / 1.25 |

A separate cross-check used default GPU flags, NVIDIA GeForce RTX 5060, and an unthrottled network. The CPU and viewport settings are unchanged.

| Hardware | Median | p95 | DPR |
| --- | ---: | ---: | ---: |
| en | 11.9 / 8.3 | 51.6 / 8.8 | 2 / 2 |
| walking | 18 / 8.4 | 23.7 / 8.9 | 2 / 2 |
| geo | 9.3 / 8.4 | 29.9 / 9.1 | 2 / 2 |
| es | 17 / 8.5 | 20.4 / 9.3 | 2 / 2 |
| home | 14.1 / 8.3 | 18.4 / 9.1 | 2 / 2 |
| house | 12.5 / 8.3 | 15 / 12.1 | 2 / 2 |

The final hardware run kept full resolution throughout. An earlier hardware trial during competing workloads measured 11.8 / 14.6 ms walking and 10 / 19.3 ms at home. These short samples are sensitive to host load. SwiftShader p95 got worse on English and Geography despite lower medians. Physical phone testing is still needed.

## Main-thread responsiveness

| Page | Median handler ms | Median two-frame time ms | Long tasks across five opens |
| --- | ---: | ---: | ---: |
| SHOP | 60 / 1 | 155 / 129 | 4 / 3 |
| FRIENDS | 92 / 1 | 131 / 114 | 3 / 4 |

Friends used the signed-out view. This revision has no missions page. Long tasks are observed tasks of at least 50 ms, with asynchronous delivery around phase boundaries.

| Phase | Task count | Longest ms |
| --- | ---: | ---: |
| cold | 3 / 5 | 562 / 293 |
| warm | 1 / 1 | 326 / 244 |
| enOpen | 6 / 5 | 613 / 417 |
| cachedOpen | 6 / 5 | 234 / 427 |
| en | 5 / 6 | 195 / 240 |
| walking | 8 / 4 | 445 / 328 |
| geo | 2 / 15 | 88 / 236 |
| es | 10 / 14 | 418 / 309 |
| home | 6 / 1 | 121 / 145 |
| house | 4 / 1 | 226 / 50 |

## Chrome trace by script

Cold document and first world import in ms. V8 compile events measure foreground compile work. Streaming and background parsing are not fully represented. EvaluateScript includes nested work such as initialization and layout. Do not sum the columns. A dash means the script was absent from that path.

| Script | Compile before / after | Evaluate before / after |
| --- | ---: | ---: |
| words.js | 0.4 / 0.05 | 1.42 / 0.16 |
| words2.js | 0.2 / 0.04 | 0.6 / 0.13 |
| words3.js | 0.19 / 0.03 | 0.61 / 2.17 |
| data.js | 0.21 / 0.06 | 9.25 / 2.89 |
| paras.js | 0.03 / 0.03 | 0.12 / 0.2 |
| presidents.js | 0.02 / 0.02 | 0.06 / 0.06 |
| flags.js | 0.19 / 0.02 | 0.61 / 1.52 |
| usmap.js | 0.04 / - | 0.13 / - |
| euromap.js | 0.19 / - | 0.59 / - |
| boards.js | 0.18 / 0.03 | 0.38 / 0.65 |
| boards2.js | 0.18 / 0.04 | 0.39 / 0.3 |
| c1.js | 0.18 / 0.27 | 0.39 / 0.36 |
| es/vocab.js | 0.38 / 0.06 | 0.79 / 0.15 |
| es/boards.js | 0.18 / 0.02 | 0.4 / 0.08 |
| es/boards_lo.js | 0.03 / 0.02 | 0.57 / 6.11 |
| es/boards_hi.js | 0.19 / 0.41 | 0.41 / 1 |
| es/grammar.js | 0.2 / 0.05 | 0.79 / 0.29 |
| es/speaking.js | 1.47 / 0.59 | 2.38 / 1.02 |
| es/reading.js | 0.19 / 0.82 | 0.79 / 13.88 |
| es/paras.js | 0.03 / 0.04 | 0.56 / 0.19 |
| es/content.js | 0.19 / 0.71 | 7.05 / 6.15 |
| config.js | 0.02 / 0.02 | 0.37 / 0.05 |
| cloud.js | 0.18 / 0.02 | 1.6 / 0.32 |
| fixes.js | 0.03 / 0.01 | 0.37 / 0.04 |
| world/catalog.js | 0.18 / 0.04 | 0.29 / 0.14 |
| app.js | 0.59 / 0.09 | 559.48 / 289.17 |
| memory.js | 0.05 / 0.05 | 1.96 / 0.66 |
| shop.js | 0.19 / 0.03 | 0.42 / 0.08 |
| friends.js | 0.2 / 0.02 | 0.8 / 0.12 |
| world/world3d.js | 2.25 / 0.63 | 9.16 / 59.62 |

## Decisions and checks

- Bake flat paint into vertex colors per Blender object. English Island went from 138 glTF primitives to 38, keeping glowing windows separate. Each building still has a pick target. All seven GLBs retain their triangle and node counts and normals. Removing unused UVs alone got the English GLB to 596,296 bytes, then batching got it to 541,456. Broader batches can submit more triangles during walks because culling operates on whole objects.
- Reuse a Draco worker pool and cache in-flight and decoded scenes. Fetch optional 3D assets on first use and cache them for this service worker version. Automatic prefetch would spend about 1 MB even on a visit to the lesson list alone. Bump VERSION with the release to invalidate the shell and models together.
- Keep the 2048 shadow map, refresh it less often during ambient motion, and lower pixel ratio on sustained slow frames. The screenshots hide the greeting bubble. Buildings, controls, finishes and character colors matched across the five scenes. Moving poses vary and the slow path has slightly softer edges. Desktop GPU results were mixed. Reruns varied substantially with other work on this machine. These measurements cannot predict a phone frame rate.
- Limit paragraph regular expressions to plausible matches. Every sentence in the current English and Spanish data produced the same ordered vocabulary IDs as before. Geography maps stay in the offline install and execute on first use. Blanket script deferral lost two startup comparisons (5,276 vs 4,837 ms and 4,075 vs 3,901 ms), so the remaining scripts keep their original ordering.
- The smoke checks cover lessons, boards, memory and the house. The optional offline check stops the loopback server before reopening both capital maps and a previously visited English island.

## Reproduce

From the repository root with Chrome installed, install puppeteer-core alongside three and esbuild in world/src. Set CHROME if using a different executable. Use a fresh output label for each revision. To compare an earlier build, set PERF_ROOT to its directory. Both runs use the current artwork.

```sh
node world/src/perf.mjs after
node world/src/perf.mjs hardware native
```

The default run uses SwiftShader. Set QUICK=1 to disable network emulation for a rendering-only comparison, or OFFLINE=1 for the extra offline checks. The harness saves stats.json and five screenshots under `.private/perf/<label>/`. It excludes external services, so signed-in network latency and web font loading are outside this measurement.
